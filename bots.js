// Computer players. Loaded after engine.js and bot-styles.js; Rail.botStep(S) does one action for whoever's turn it is.
// All styles share this base: it finds goals, prices them, and keeps a plan through the turn. What differs is in bot-styles.js.
// A bot sees only what a person at the table sees, never S.rng; its chances are drawn with rand(S), so a game replays from its seed.
(root => {
const R = root.Rail, I = R.inner, { rand, flat, step, nos, sail, ferryPrice } = I, { STYLES, neighbours, key } = R;
const SET = R.BOT_SET = { // the base's numbers, found by playing it against the bot before it
  fresh: 4, linked: 5, no: 2, base: 2, near: 3, lost: 7, build: 1.5, fee: .5, late: x => 1.3 + 3.5 / (x - 1), net: 0, keep: 5, less: 3, band: .15, moodBand: .25, kept: 1.1, spare: .75, cutsFrom: 4, start: .15, pay: 1, threat: 2, stage: 1, contest: 1, rush: 1, sight: 30, towns: 64, snipe: 1.5, close: 1.5, deny: .5, cluster: 3, main: 1, last: .5, far: 60, starts: 40
};
const NONE = { id: '', w: {}, start: [], habit: null, moods: [] }, styleOf = p => STYLES.find(s => s.id === p.bot) || STYLES[0] || NONE;

// ---------- looking at the board ----------
const xy = (m, i) => { const r = Math.floor(i / m.w); return [i % m.w - (r - (r & 1)) / 2, r]; };
const dist = (m, a, b) => { const [x, y] = xy(m, a), [u, v] = xy(m, b), dx = x - u, dy = y - v; return Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy)); };
function grow(S, pi, fw = () => 1, { from, most = Infinity, boats } = {}) { // cheapest building cost from the player's network (or one hex) to every hex; a coin of fees to q counts fw(q)
  const V = flat(S), { n, nb, cost, town, abroad, mask, net } = V, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), B = [[]], bit = 1 << pi, home = from ?? S.players[pi].home, { joinFee, sideFee, cityFee } = S.rules, F = S.players.map((_, q) => fw(q)), np = F.length;
  const put = (v, d, u) => { if (d < D[v]) { D[v] = d; P[v] = u; (B[Math.floor(d * 2)] ||= []).push(v); } };
  if (from !== undefined) put(from, 0, -1); else { for (let i = 0; i < n; i++) if (home === i || net[i] & bit) put(i, 0, -1); if (S.map.ferryBuildOn) for (const i in S.ferries) if (S.ferries[i] === pi) for (const h of [S.map.ferries[i].path[0], S.map.ferries[i].path.at(-1)]) put(h, 0, -1); }
  for (let k = 0; k < B.length && k <= most * 2; k++) for (const u of B[k] || []) {
    if (Math.floor(D[u] * 2) !== k || abroad[u]) continue; // a line ends on the first hex abroad
    for (let e = u * 6; e < u * 6 + 6; e++) {
      const v = nb[e], c = cost[e]; if (v < 0 || c === Infinity || mask[e] & bit) continue;
      let f = 0; if (!abroad[v]) { const join = !town[v] && home !== v && !(net[v] & bit) ? net[v] & ~bit : 0, side = mask[e] & ~bit; if (join || side) for (let q = 0; q < np; q++) { if (join >> q & 1) f += joinFee * F[q]; if (side >> q & 1) f += (town[u] && town[v] ? cityFee : sideFee * (2 - town[u] - town[v])) * F[q]; } }
      put(v, D[u] + c + f, u);
    }
    if (boats && V.port[u] && S.map.ferryBuildOn) for (const c of I.crossings(S.map, u)) if (S.ferries?.[c.i] === undefined) put(c.path.at(-1), D[u] + ferryPrice(S, c.i), u); // over by a ferry still for sale, and on from there
  }
  return { D, P, path: t => { const p = [t]; while (P[p[0]] >= 0) p.unshift(P[p[0]]); return p; } };
}
function web(S, V) { // the hexes with track, numbered, and who joins them: small enough to search from every city
  const { n, nb, mask, net, step: st } = V, id = new Int32Array(n).fill(-1), hexes = [], add = i => { if (id[i] < 0) { id[i] = hexes.length; hexes.push(i); } };
  for (let i = 0; i < n; i++) if (net[i]) add(i); if (S.map.ferries) for (const i in S.ferries) { add(S.map.ferries[i].path[0]); add(S.map.ferries[i].path.at(-1)); }
  const N = hexes.length, at = new Int32Array(N + 1), to = [], len = [], who = [], toll = [];
  hexes.forEach((h, k) => {
    for (let e = h * 6; e < h * 6 + 6; e++) if (mask[e]) { to.push(id[nb[e]]); len.push(st[e]); who.push(mask[e]); toll.push(0); }
    if (S.map.ferries) for (const c of I.sailing(S, h)) { to.push(id[c.path.at(-1)]); len.push(sail(S, c.path)); who.push(1 << S.ferries[c.i]); toll.push(1 + (S.map.ferries[c.i].fee ?? S.rules.ferryFee)); }
    at[k + 1] = to.length;
  });
  return { N, id, at, to: Int32Array.from(to), len: Int16Array.from(len), who: Int32Array.from(who), toll: Uint8Array.from(toll), D: new Int32Array(N * 2), mv: new Int16Array(N * 2), fee: new Uint16Array(N * 2), cnt: new Int32Array(N * 2), last: new Int8Array(N * 2) };
}
function ride(S, W, pi, src) { // moves and fees from src, [[node, moves, own track used]], to every numbered hex; state = node * 2, plus 1 once own track is used
  const { at, to, len, who, toll, D, mv, fee, cnt, last } = W, bit = 1 << pi, cap = Math.min(31, S.rules.runFeeCap), rf = S.rules.runFee, B = [], np = S.players.length, many = np > 6; D.fill(1e9);
  const slot = q => many ? 0 : q > pi ? q - 1 : q, held = (c, q) => c >> slot(q) * 6 & 63; // cnt: hexes of each rival's track, six bits a rival, so that two ways can be added; with more than six at the table, only those of the rival being ridden on
  const put = (t, d, m, f, c, l) => { if (d < D[t]) { D[t] = d; mv[t] = m; fee[t] = f; cnt[t] = c; last[t] = l; (B[d] ||= []).push(t); } };
  for (const [k, m, own] of src) put(k * 2 + own, m * 2, m, 0, 0, -1);
  for (let d = 0; d < B.length; d++) for (const s of B[d] || []) {
    if (D[s] !== d) continue; const u = s >> 1;
    for (let e = at[u]; e < at[u + 1]; e++) {
      const t = to[e] * 2, l = len[e], w = who[e], m = mv[s] + l;
      if (toll[e]) { const f = w & bit ? 0 : toll[e] - 1; put(t + (s & 1), d + l * 2 + f, m, fee[s] + f, cnt[s], -1); continue; }
      if (w & bit) { put(t + 1, d + l * 2, m, fee[s], cnt[s], -1); continue; }
      let q = last[s]; if (q < 0 || !(w >> q & 1)) { q = -1; for (let i = 0; i < np; i++) if (w >> i & 1 && (q < 0 || held(cnt[s], i) < held(cnt[s], q))) q = i; }
      const x = (last[s] === q ? 1 : 2), c = (many && x === 2 ? 0 : held(cnt[s], q)) + x; if (c * rf > cap) continue;
      put(t + (s & 1), d + l * 2 + x * rf, m, fee[s] + x * rf, many ? c : cnt[s] + x * (1 << slot(q) * 6), q);
    }
  }
}
const FAR = 999, BEAT = new Float32Array(256 * 64); for (let a = 0; a < 256; a++) for (let d = 0; d < 64; d++) BEAT[a * 64 + d] = 1 / (1 + Math.exp(-(d - 32) / (1.2 + Math.sqrt(a) * .55)));
const beat = (a, b) => b >= FAR ? 1 : BEAT[Math.min(255, a) * 64 + Math.max(0, Math.min(63, b - a + 32))]; // chance that a train with a moves to go is in before one with b

function look(S) { // everything worth knowing about this board, worked out when asked for; the same again after saving and loading
  const V = flat(S), k = [S.turn, S.round, S.ran, S.phase, !!S.late, S.used.length, Object.keys(S.linked).length, JSON.stringify(S.ferries || 0), S.usedRuns?.length, JSON.stringify(S.rules), S.map.towns.length, S.players.map(p => p.coins + '/' + p.home)].join();
  if (V.look?.k === k && V.look.S === S) return V.look;
  const m = S.map, T = m.towns, N = T.length, pi = S.turn, np = S.players.length, once = {}, memo = (id, f) => id in once ? once[id] : once[id] = f(), runs = (S.extra ? [] : m.specials?.runs || []), open = runs.map((_, i) => i).filter(i => !S.usedRuns?.includes(i) || S.rules.repeat), X = open.length, C = N + X, all = T.reduce((s, t) => s + nos(t).length, 0);
  const w = T.map(t => nos(t).filter(x => !S.used.includes(x)).length), sum = w.reduce((a, b) => a + b, 0), foes = S.players.map((_, q) => q).filter(q => q !== pi), leader = foes.reduce((a, b) => b < 0 || a >= 0 && S.players[a].coins >= S.players[b].coins ? a : b, -1);
  const by = Math.ceil(N / SET.towns), pick = i => w[i] && (i + S.round + S.ran) % by === 0, every = m.specials?.per ? m.specials.per[1] / m.specials.per[0] : S.rules.specialEvery || 3.5;
  const L = {
    redo() { for (const x in once) if (x === 'r' + pi || x[0] === 'n') delete once[x]; }, // my own way costs something else to me now
    k, S, pi, n: np, me: S.players[pi], late: !!S.late, rand: () => rand(S), w, leader, lead: leader < 0 ? 0 : S.players[pi].coins - S.players[leader].coins, used: all ? 1 - sum / all : 0,
    dist: (a, b) => dist(m, a, b), xy: i => { const r = Math.floor(i / m.w); return [i % m.w + (r & 1) / 2, r * .866]; },
    get races() { return memo('races', () => { if (S.extra) return 4; if (!S.rules.repeat) return Math.min(S.rules.races - S.ran, Math.floor(sum / 2)); const top = Math.max(...S.players.map(p => p.coins)); return Math.max(1, Math.min(S.rules.races - S.ran, (S.rules.winAt - top) / (4 + 26 * purse(S.rules) / np))); }); }, // in the basic game, until someone has the balance to reach
    get open() { return memo('open', () => Math.max(0, T.filter((_, t) => L.fresh(t)).length - S.rules.leave)); },
    get own() { return memo('own', () => T.map((_, t) => t).filter(t => V.net[T[t].at] >> pi & 1 || S.players[pi].home === T[t].at)); },
    fresh: t => S.linked[T[t].at] === undefined, on: t => S.players.map((_, q) => q).filter(q => V.net[T[t].at] >> q & 1),
    reach: q => memo('r' + q, () => { // of rivals only what is near; of my own way too on very large boards, if there is a new city in that
      const go = most => grow(S, q, q === pi && L.fw || (() => .5), { boats: true, most }); if (q !== pi) return go(SET.sight); if (V.n < 6000) return go(Infinity); const A = go(SET.far); return T.some((t, i) => L.fresh(i) && A.D[t.at] < Infinity) ? A : go(Infinity); }),
    near: t => memo('n' + t, () => { let foe = -1, cost = Infinity; for (const q of foes) { const d = L.reach(q).D[T[t].at]; if (d < cost) { cost = d; foe = q; } } return { mine: L.reach(pi).D[T[t].at], foe, cost }; }),
    heading: (q, k = 3) => memo('h' + q, () => { const D = L.reach(q).D; return T.map((_, t) => t).filter(t => L.fresh(t) && D[T[t].at] < Infinity).sort((a, b) => D[T[a].at] - D[T[b].at] || a - b); }).slice(0, k),
    centre: t => { const c = memo('c', () => { const P = T.map(t => L.xy(t.at)), x = P.reduce((s, p) => s + p[0], 0) / N, y = P.reduce((s, p) => s + p[1], 0) / N, d = P.map(p => Math.hypot(p[0] - x, p[1] - y)), top = Math.max(...d) || 1; return d.map(v => 1 - v / top); }); return c[t]; },
    hurt(q, path, by = pi) { // how much dearer the three best goals of q get
      if (q < 0 || path.length < 2) return 0; const E = memo('g' + q, () => grow(S, q, () => 1, { most: 40 }).D), best = memo('b' + q, () => T.map((_, t) => t).filter(t => E[T[t].at] > 0 && E[T[t].at] < Infinity && (L.fresh(t) || L.late && w[t])).sort((a, b) => E[T[a].at] - E[T[b].at] || a - b).slice(0, 3)); if (!best.length) return 0;
      const bit = 1 << by, back = []; for (let i = 1; i < path.length; i++) for (const [a, b] of [[path[i - 1], path[i]], [path[i], path[i - 1]]]) { for (let e = a * 6; e < a * 6 + 6; e++) if (V.nb[e] === b) { back.push([V.mask, e, V.mask[e]]); V.mask[e] |= bit; } back.push([V.net, a, V.net[a]]); V.net[a] |= bit; }
      const D = grow(S, q, () => 1, { most: 40 }).D; for (const [arr, i, v] of back.reverse()) arr[i] = v;
      return Math.min(8, best.reduce((s, t) => { const a = E[T[t].at], b = D[T[t].at]; return s + Math.max(0, Math.min(10, (b === Infinity ? 40 : b) - a)); }, 0) / best.length);
    },
    way: (i, j) => { // of the table's rows, or worked out for the two
      if (i > j) [i, j] = [j, i]; const M = L.table(pi).mv, k = L.web.id[T[i].at], x = pick(i) ? M[i * C + j] : by > 1 && pick(j) ? M[j * C + i] : k < 0 ? FAR : memo('y' + i, () => L.row(pi, [[k, 0, 0]], { mv: new Int16Array(C), fee: new Uint16Array(C), cnt: new Int32Array(C) }).mv)[j]; return x >= FAR ? Infinity : x; },
    pick: i => by < 2 || pick(i),
    get web() { return memo('web', () => web(S, V)); },
    row(q, src, out) { // moves and fees to every town and open special race, best over a race's exits
      const W = L.web; ride(S, W, q, src); const get = (h, j) => { const s = W.id[h] * 2 + 1; if (s < 0 || W.D[s] >= 1e9) return; if (W.mv[s] + W.fee[s] / 2 < out.mv[j] + out.fee[j] / 2) { out.mv[j] = W.mv[s]; out.fee[j] = W.fee[s]; out.cnt[j] = W.cnt[s]; } };
      out.mv.fill(FAR); for (let j = 0; j < N; j++) get(T[j].at, j); open.forEach((x, k) => { for (const h of runs[x].to) get(h, N + k); }); return out;
    },
    table: q => memo('t' + q, () => { // the same from every town; on boards with very many from some of them, others the next time
      const mv = new Int16Array(N * C).fill(FAR), fee = new Uint16Array(N * C), cnt = new Int32Array(N * C), W = L.web;
      for (let i = 0; i < N; i++) if (pick(i) && W.id[T[i].at] >= 0) L.row(q, [[W.id[T[i].at], 0, 0]], { mv: mv.subarray(i * C, i * C + C), fee: fee.subarray(i * C, i * C + C), cnt: cnt.subarray(i * C, i * C + C) });
      return { mv, fee, cnt };
    }),
    get odds() { return memo('odds', () => { // how often each pair may still be called
      const o = new Float32Array(N * C), r = L.races, sp = X ? Math.min(S.rules.repeat ? 99 : X, r / every) : 0, a = sum ? 2 * (r - sp) / (sum * sum) : 0, b = X && sum ? sp / X / sum : 0;
      for (let i = 0; i < N; i++) if (pick(i)) { for (let j = by > 1 ? 0 : i + 1; j < N; j++) if (j !== i && w[j] && dist(m, T[i].at, T[j].at) >= S.rules.minRun) o[i * C + j] = a * w[i] * w[j] * (by > 1 ? by / 2 : 1); for (let j = N; j < C; j++) o[i * C + j] = b * w[i] * by; }
      return o; }); },
    rivals: q => memo('f' + q, () => { // the two quickest others on every pair
      const a = new Int16Array(N * C).fill(FAR), b = new Int16Array(N * C).fill(FAR); for (let p = 0; p < np; p++) if (p !== q) { const { mv } = L.table(p); for (let x = 0; x < mv.length; x++) { const v = mv[x]; if (v < a[x]) { b[x] = a[x]; a[x] = v; } else if (v < b[x]) b[x] = v; } } return { a, b }; }),
    prize(q, x, m, fee) { const f = L.rivals(q), a = beat(m, f.a[x]), b = beat(m, f.b[x]), v = S.rules.first * a * b + S.rules.second * (a * (1 - b) + b * (1 - a)) - fee; return v > 0 ? v : 0; },
    worth: q => memo('w' + q, () => { const t = L.table(q), o = L.odds, v = new Float32Array(N * C); for (let x = 0; x < v.length; x++) if (o[x] && t.mv[x] < FAR) v[x] = L.prize(q, x, t.mv[x], t.fee[x]); return v; }),
    income: q => memo('i' + q, () => { const o = L.odds; return L.worth(q).reduce((s, v, x) => s + v * o[x], 0); }),
    ahead: () => foes.length ? L.me.coins + L.income(pi) - Math.max(...foes.map(q => S.players[q].coins + L.income(q))) : 0,
    gain(path) { // what this line adds to my income: every new way passes its last hex
      const W = L.web, src = []; let d = 0; for (let i = path.length - 1; i >= 0; i--) { if (i < path.length - 1) d += hop(S, V, path[i + 1], path[i]); if (W.id[path[i]] >= 0) src.push([W.id[path[i]], d, i < path.length - 1 ? 1 : 0]); }
      const at = path.at(-1), end = T.findIndex(t => t.at === at), row = L.row(pi, src, L.scratch ||= { mv: new Int16Array(C), fee: new Uint16Array(C), cnt: new Int32Array(C) }), o = L.odds, t = L.table(pi), now = L.worth(pi), { mv, fee, cnt } = row; let g = 0;
      if (path[0] === S.players[pi].home && W.id[path[0]] < 0) { const h = T.findIndex(t => t.at === path[0]); if (h >= 0) mv[h] = d; }
      if (end >= 0) { mv[end] = 0; fee[end] = 0; cnt[end] = 0; } open.forEach((x, k) => { if (runs[x].to.includes(at)) { mv[N + k] = 0; fee[N + k] = 0; cnt[N + k] = 0; } });
      for (let i = 0; i < N; i++) if (mv[i] < FAR && pick(i) && (by < 2 || i !== end)) for (let j = by > 1 ? 0 : i + 1; j < C; j++) { const x = i * C + j; if (!o[x] || mv[j] >= FAR) continue; const len = mv[i] + mv[j], f = fee[i] + fee[j]; if (len >= t.mv[x] && f >= t.fee[x]) continue; if (f > S.rules.runFeeCap && over(cnt[i] + cnt[j], S.rules)) continue; const v = L.prize(pi, x, len, f); if (v > now[x]) g += o[x] * (v - now[x]); }
      return g;
    }
  };
  L.runs = open.map(i => ({ i, to: runs[i].to })); V.look = L; return L;
}
const purse = r => (r.first + r.second) / 30; // prizes against the usual ones
const over = (c, r) => { for (let q = 0; q < 5; q++) if ((c >> q * 6 & 63) * r.runFee > r.runFeeCap) return true; return false; };
const crossing = (S, a, b) => I.crossings(S.map, a).filter(c => c.path.at(-1) === b).sort((x, y) => (S.ferries?.[x.i] === undefined ? 0 : 1) - (S.ferries?.[y.i] === undefined ? 0 : 1))[0];
const side = (V, a, b) => { for (let e = a * 6; e < a * 6 + 6; e++) if (V.nb[e] === b) return V.cost[e] < Infinity ? e : -1; return -1; }; // -1: only a ferry goes there
const hop = (S, V, a, b) => { const e = side(V, a, b); return e >= 0 ? V.step[e] : sail(S, crossing(S, a, b).path); };

// ---------- goals ----------
function bill(S, path) { // what a path still costs: track, and coins for fees and ferries
  const V = flat(S), pi = S.turn, bit = 1 << pi; let ink = 0, pay = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], e = side(V, a, b); if (e < 0) { const c = crossing(S, a, b); if (S.ferries?.[c.i] !== pi) pay += ferryPrice(S, c.i); continue; } if (V.mask[e] & bit) continue; ink += V.cost[e];
    if (V.abroad[a] || V.abroad[b]) continue; const join = !V.town[b] && !(V.net[b] & bit) && S.players[pi].home !== b ? V.net[b] & ~bit : 0, by = V.mask[e] & ~bit; for (let q = 0; q < S.players.length; q++) pay += (join >> q & 1) * S.rules.joinFee + (by >> q & 1) * (V.town[a] && V.town[b] ? S.rules.cityFee : S.rules.sideFee * (2 - V.town[a] - V.town[b]));
  }
  return { ink, pay };
}
function link(S, L, from, to, most) { // the cheapest line between two own cities, using old track where that is no detour
  const V = flat(S), bit = 1 << L.pi, { nb, cost, mask, net, town, abroad } = V, D = new Float64Array(V.n).fill(Infinity), P = new Int32Array(V.n).fill(-1), B = [[from]]; D[from] = 0;
  for (let k = 0; k < B.length && k <= most * 2; k++) for (const u of B[k] || []) {
    if (Math.floor(D[u] * 2) !== k || abroad[u]) continue; if (u === to) { const p = [to]; while (P[p[0]] >= 0) p.unshift(P[p[0]]); return p; }
    for (let e = u * 6; e < u * 6 + 6; e++) { const c = cost[e], v = nb[e]; if (c === Infinity) continue; const d = D[u] + (mask[e] & bit ? .5 : c + .5 + (!town[v] && net[v] && !(net[v] & bit) ? 1 : 0) + (mask[e] ? 3 : 0)); if (d < D[v]) { D[v] = d; P[v] = u; (B[Math.floor(d * 2)] ||= []).push(v); } }
  }
  return null;
}
function cuts(S, L) { // own cities that lie close but run far apart
  const T = S.map.towns, own = L.own.filter(t => L.w[t]), out = [], seen = {}; if (L.own.length < SET.cutsFrom) return out; const A = [];
  for (const i of own) if (L.pick(i)) for (const j of own) if (j > i || !L.pick(j)) { const d = L.dist(T[i].at, T[j].at); if (d < 3) continue; const x = Math.min(60, L.way(i, j)); if (x > d * 1.5 + 1) A.push([L.w[i] * L.w[j] * (x - d) / (d + 3), i, j, d]); }
  for (const [, i, j, d] of A.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2])) { if (seen[i] && seen[j]) continue; seen[i] = seen[j] = 1; const p = link(S, L, T[i].at, T[j].at, d * 2 + 12); if (p) out.push({ kind: 'cut', at: T[j].at, t: j, fresh: false, path: p }); if (out.length >= 5) break; }
  return out;
}
function goals(S, L, st, M) { // everything worth heading for, best first
  const m = S.map, T = m.towns, pi = L.pi, W = L.weights, { D, path } = L.reach(pi), late = L.late, G = [], r = S.rules, dice = r.dice || 1, coins = L.me.coins;
  T.forEach((t, i) => { if (D[t.at] > 0 && D[t.at] < Infinity) G.push({ kind: 'town', at: t.at, t: i, fresh: L.fresh(i), path: null, far: D[t.at] }); });
  const places = (m.specials?.runs || []).map(q => q.to); // a special race's far ends
  const spot = (kind, hs, far) => { let h = -1; for (const i of hs) if (D[i] < (h < 0 ? Infinity : D[h])) h = i; return h; };
  for (const q of L.runs) if (!q.to.some(h => D[h] === 0)) { const h = spot('exit', q.to); if (h >= 0) G.push({ kind: 'exit', at: h, t: -1, fresh: false, path: null, far: D[h] }); }
  if (m.ferries) m.ferries.forEach((f, i) => { if (S.ferries?.[i] !== undefined || ferryPrice(S, i) + SET.keep > coins) return; const h = spot('boat', [f.path[0], f.path.at(-1)]); if (h < 0) return; const o = h === f.path[0] ? f.path.at(-1) : f.path[0]; if (I.minor(m, o) && D[o] < D[h] + ferryPrice(S, i)) return; const to = places.filter(q => q.includes(o)); if (to.length && !to.some(q => L.runs.some(x => x.to === q) && !q.some(h => D[h] === 0))) return; if (!late && !m.ferryBuildOn && L.own.length < 5) return; G.push({ kind: 'boat', at: o, t: T.findIndex(t => t.at === o), fresh: false, boat: i, path: [...path(h), o], far: D[h] + ferryPrice(S, i) }); });
  const first = g => { // worth before the races are counted
    if (g.kind !== 'town') return 4; const b = I.minor(m, g.at) ? r.minorBonus : r.linkBonus, no = SET.no * nos(T[g.t]).length; if (!g.fresh) return SET.linked + no; let v = (b + SET.fresh) * W.fresh + no; if (late) return v;
    const { cost } = L.near(g.t), mine = D[g.at]; if (SET.contest) { if (cost < mine - 1) v = SET.lost + no; else if (cost < mine + 8 * dice) v += SET.near; } if (S.map.towns.length * .08 + 2 >= L.open) v *= SET.rush; if (S.round > (r.rounds || 90) * .45) v *= 3; if (mine <= L.me.ink && cost <= 6 * dice) v *= SET.snipe; if (L.open <= 3 && L.ahead() > 10) v *= SET.close; if (W.crowd) v *= 1 + W.crowd * Math.exp(-Math.max(0, cost - 2) / 10) * .6; return v; };
  const beyond = SET.cluster && !late ? T.map((t, i) => i).filter(i => L.fresh(i) && D[T[i].at] < Infinity) : []; // new cities further on make a goal better
  for (const g of G) { g.v = first(g); if (g.t >= 0) for (const u of beyond) if (u !== g.t) { const x = 1 / (L.dist(g.at, T[u].at) * 1.3 + 2) - 1 / (D[T[u].at] + 2); if (x > 0) g.v += SET.cluster * W.fresh * 12 * x; } g.score = g.v / (g.far + SET.base); }
  G.sort((a, b) => b.score - a.score || a.at - b.at); let C = late ? G.slice(0, T.length > 100 ? 6 : 9) : G.slice(0, SET.build ? 9 : 14); for (const g of [...G].sort((a, b) => a.far - b.far || a.at - b.at).slice(0, 5)) if (!C.includes(g)) C.push(g); // a closer look at the likeliest
  for (const g of C) g.path ||= path(g.at);
  const old = M.last; if (old?.length > 1 && late && !C.some(g => g.at === old.at(-1))) { const i = T.findIndex(t => t.at === old.at(-1)); C.push({ kind: 'cut', at: old.at(-1), t: i, fresh: i >= 0 && L.fresh(i), path: old }); }
  if (late || S.round > 3) C.push(...cuts(S, L)); const more = st.habit?.goals?.(L, M); if (more) C.push(...more);
  for (const g of C) { Object.assign(g, bill(S, g.path)); g.gain = SET.build || late ? L.gain(g.path) * (g.kind === 'cut' ? W.short : 1) : 0; }
  C = C.filter(g => g.ink + g.pay > 0);
  if (late) {
    const K = SET.late(L.n) * W.late, B = r.buildIncome ? 24 * purse(r) / L.n : r.buildMax / r.buildEvery;
    for (const g of C) { const b = g.fresh && g.t >= 0 ? I.minor(m, g.at) ? r.minorBonus : r.linkBonus : 0, wait = Math.max(0, g.ink - L.me.ink) / B, f = Math.max(0, L.races - wait) / (L.races || 1); g.cost = g.ink + g.pay; g.net = (K * g.gain + b) * f - g.ink - g.pay * W.fees; if (wait && (!SET.stage || f < .5 || g.ink > 40)) g.net = -1; g.score = g.net > SET.net ? g.net / (g.cost + SET.less) : 0; }
    C = C.filter(g => g.score > 0);
  } else for (const g of C) { g.v ??= 0; g.cost = g.ink + g.pay; g.score = (g.v + SET.build * g.gain) / (g.ink + g.pay * SET.fee * W.fees + SET.base); }
  const habit = mood(st, M)?.habit || st.habit;
  for (const g of C) { if (!late && L.open <= 2 && g.ink > L.me.ink) g.score *= SET.last; if (g.kind === 'boat' && g.gain < 4 && !m.ferryBuildOn) g.score *= .15; if (habit) g.score *= habit(L, g, M); if (old?.length && g.at === old.at(-1)) g.score *= SET.kept; }
  C.sort((a, b) => b.score - a.score || a.at - b.at);
  if ((W.harm || W.guard) && C.length > 1) { // among goals nearly as good: the one that is dearest for the leader, or that a rival could spoil
    const top = C.filter(g => g.score > C[0].score * .8).slice(0, 4); for (const g of top) { let x = 0; if (W.harm) x += W.harm * L.hurt(L.leader, g.path); if (W.guard && g.t >= 0) { const { foe, cost } = L.near(g.t); if (foe >= 0 && cost < 12) x += W.guard * L.hurt(pi, L.reach(foe).path(g.at).slice(0, 7), foe); } g.score += x / (g.cost + SET.base) * .5; } C.sort((a, b) => b.score - a.score || a.at - b.at);
  }
  return C;
}

// ---------- memory, moods ----------
const mood = (st, M) => M.mood && st.moods.find(x => x.id === M.mood);
function memory(S, st) { // the bot's own notes; a person's seat gets blank ones that are thrown away after the turn
  const p = S.players[S.turn]; if (p.mind) return p.mind; const M = p.mind = {}; if (!p.bot) return M;
  M.k = Object.fromEntries(Object.keys(st.w).map(x => [x, Math.round(85 + rand(S) * 30) / 100])); if (st.start.length) M.open = st.start[Math.floor(rand(S) * st.start.length)].id; return M;
}
function wake(S, L, st, M) { // once a turn: moods come and go
  const t = S.round + '/' + S.ran + (S.phase === 'enter' ? 'e' : ''); if (M.turn === t) return; const same = M.turn?.replace('e', '') === t.replace('e', ''); M.turn = t; if (M.main || M.path) M.last = M.main || M.path; delete M.path; delete M.main; if (!S.players[S.turn].bot) return;
  if (S.phase === 'act' && !M.begun) { M.begun = 1; const o = st.start.find(o => o.id === M.open); if (o && S.round < 3 && !S.ran) { o.begin?.(L, M); if (o.line && !S.players[S.turn].secret) I.say(S, S.turn, o.line); } }
  if (same) return; if (M.left > 0) M.left--; if (M.left < 0) M.left++; if (M.left === 0 && M.mood) { delete M.say; M.left = -(mood(st, M)?.turns || 3); delete M.mood; } if (M.left) return;
  for (const x of st.moods) if (x.when(L, M)) { M.mood = x.id; M.left = Math.max(3, x.turns || 3); if (x.line) M.say = 1; return; } // the line waits for the first act that shows it
}
const LINES = 4; // of moods, a game: with the opening five
function words(S, L, st, M, g) { // what the log says of the mood if the bot now goes for g: nothing if g does not show it, or if it has been said before
  const x = M.say && mood(st, M); if (!x || (M.told ||= []).length >= LINES || x.shows && !x.shows(L, g, M)) return ''; return [].concat(typeof x.line === 'function' ? x.line(L, M) : x.line).find(s => s && !M.told.includes(s)) || '';
}
const BASE = { fresh: 1, short: 1, late: 1, guard: 0, harm: 0, fees: 1, leader: 0, crowd: 0, centre: 0 };
function weigh(L, st, M) { const x = mood(st, M)?.mult || {}, W = {}; for (const k in BASE) W[k] = (L.n === 2 && st.two?.[k] || (st.w[k] ?? BASE[k])) * (M.k?.[k] ?? 1) * (x[k] ?? 1); L.weights = W; const f = SET.fee * W.fees, top = L.leader, id = f + '/' + W.leader; if (L.fees !== id) L.redo(); L.fees = id; L.fw = q => (L.late ? 2 : 1) * f * (q === top && L.lead < 0 ? 1 + W.leader : 1); }

// ---------- one action ----------
function next(S, path) { // the next missing piece of a path: '' if laid, 'done' if none, or why not
  const V = flat(S), pi = S.turn, bit = 1 << pi, on = h => V.net[h] & bit || R.touches(S, pi, h);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], e = side(V, a, b); if (e < 0) { const c = crossing(S, a, b); if (!c) return 'no way'; if (S.ferries?.[c.i] === pi) continue; return R.buyFerry(S, c.i); }
    if (V.mask[e] & bit || !on(a) && !on(b)) continue; return R.draw(S, a, b);
  }
  return 'done';
}
function choose(S, C, band, even) { // one of the goals nearly as good as the best, by chance; the better the likelier, or all alike
  const top = C.filter(g => g.score >= C[0].score * (1 - band)); if (top.length < 2 || !S.players[S.turn].bot) return C[0];
  const p = top.map(g => Math.exp((g.score / C[0].score - 1) / band * (even ? 0 : 1.5))); let x = rand(S) * p.reduce((a, b) => a + b, 0); return top.find((_, i) => (x -= p[i]) < 0) || top[0];
}
function build(S) {
  const st = styleOf(S.players[S.turn]), p = R.me(S), M = memory(S, st), pi = S.turn, r = S.round; let L = look(S); weigh(L, st, M); wake(S, L, st, M); weigh(L, st, M); // a mood may change the weights
  const end = () => { if (M.main || M.path) M.last = M.main || M.path; delete M.path; delete M.main; if (M.last?.length > 60) delete M.last; if (!p.bot) delete p.mind; R.endTurn(S); return 'end'; }, go = path => { const boats = Object.keys(S.ferries || {}).length, x = next(S, path); return x || (Object.keys(S.ferries || {}).length > boats ? 'ferry' : 'draw'); };
  const did = x => x === 'draw' || x === 'ferry';
  if (M.path) { const x = go(M.path); if (did(x)) return x; if (x !== 'done' && SET.main) M.main ||= M.path; delete M.path; }
  if (p.ink <= 0) return end();
  const C = goals(S, L, st, M).filter(g => !L.late || p.coins - g.pay - Math.min(g.ink, p.ink) >= SET.keep); if (!C.length) return end();
  let L2 = C; if (M.tag === M.turn) L2 = C.filter(g => g.score >= C[0].score * SET.spare); // ink left over goes towards another good goal, or nowhere
  while (L2.length) { const g = choose(S, L2, mood(st, M) ? SET.moodBand : SET.band), s = words(S, L, st, M, g), last = S.log.at(-1), x = go(g.path); if (did(x)) { if (s) { S.log.splice(S.log.lastIndexOf(last) + 1, 0, { r, who: pi, text: s }); if (S.log.length > 200) S.log.shift(); M.told.push(s); delete M.say; } if (S.players[pi].mind === M && S.phase === 'act' && S.turn === pi) { M.tag = M.turn; M.path = g.path.length <= 60 ? g.path : g.path.slice(0, 60); } return x; } L2 = L2.filter(y => y !== g); }
  return end();
}
const runs = {}, pairs = {};
function arrive(M, dice) { // [[round * 100 - moves to spare, chance]] for a train with M moves to go and so many dice a turn
  const id = M + '/' + dice; if (runs[id]) return runs[id]; let ways = [1]; for (let k = 0; k < dice; k++) { const w = Array(ways.length + 6).fill(0); ways.forEach((x, i) => { for (let v = 1; v < 7; v++) w[i + v] += x; }); ways = w; }
  const all = 6 ** dice, top = ways.length - 1, out = []; let at = new Float64Array(M + 1), some = true; if (M < 1) at = [1]; else at[0] = 1;
  for (let r = 1; some; r++) { const nx = new Float64Array(M + 1), end = new Float64Array(top + 1); some = false; for (let i = 0; i < Math.max(1, M); i++) if (at[i] > 0) for (let v = dice; v <= top; v++) { const p = at[i] * ways[v] / all, s = i + v; if (s >= M) end[s - M] += p; else { nx[s] += p; some = true; } } for (let l = top; l >= 0; l--) if (end[l]) out.push([r * 100 - l, end[l]]); at = nx; }
  return runs[id] = out;
}
const beats = (a, b, dice = 1) => pairs[a + '_' + b + '_' + dice] ??= (() => { const A = arrive(a, dice), B = arrive(b, dice); let p = 0, i = 0, less = 0; for (const [y, py] of B) { while (i < A.length && A[i][0] < y) less += A[i++][1]; p += py * (less + (A[i]?.[0] === y ? A[i][1] / 2 : 0)); } return p; })(); // a is in before b; a tie counts half
const chances = b => [b.reduce((x, y) => x * y, 1), b.reduce((s, x, i) => s + b.reduce((a, c, j) => a * (i === j ? 1 - c : c), 1), 0)]; // of first and of second place
function join(S) { // expected prize against fees; a rival still to choose sits out if it would lose money
  const q = S.race, r = S.rules, dice = r.raceDice || 1, pi = S.turn, mine = R.routes(S), st = styleOf(S.players[pi]), M = memory(S, st), L = look(S); weigh(L, st, M); wake(S, L, st, M); weigh(L, st, M);
  const inn = q.order.filter(i => i !== pi).map(i => { const x = q.run.find(x => x.p === i); if (x) return { m: x.path.reduce((s, h, k, a) => k ? s + step(S, a[k - 1], h) : 0, 0), in: 1 }; if (q.order.indexOf(i) < q.i) return null; const A = R.routes(S, i); return A.length ? { m: A[0].moves, in: 1, A } : null; }).filter(Boolean);
  for (const f of inn) if (f.A) { const others = inn.filter(g => g !== f).map(g => g.m).concat(mine[0]?.moves ?? []); let e = -99; for (const x of f.A) { const [a, b] = chances(others.map(m => beats(x.moves, m, dice))), v = r.first * a + r.second * b - x.fee; if (v > e) { e = v; f.m = x.moves; } } f.in = e > -1; }
  const foes = inn.filter(f => f.in); let best = null;
  const top = Math.max(...S.players.map(p => p.coins)), near = q => { const c = S.players[q].coins, end = r.winAt ? Math.max(0, Math.min(1, (c / r.winAt - .6) / .4)) : Math.max(0, 1 - L.races / 6); return ((c === top ? .1 + L.weights.leader : 0) + (c >= top - 10 * purse(r) ? SET.threat * end : 0)) / (L.n - 1); }; // what a coin to q costs beyond itself: more to the leader, most when the game is about to be won
  const theirs = m => foes.reduce((s, f) => { const [a, b] = chances(foes.filter(g => g !== f).map(g => beats(f.m, g.m, dice)).concat(m === undefined ? [] : beats(f.m, m, dice))); return s + r.first * a + r.second * b; }, 0), alone = SET.deny && theirs(); // what the others take
  for (const o of mine) { const [a, b] = chances(foes.map(f => beats(o.moves, f.m, dice))), ev = (SET.deny ? SET.deny * (alone - theirs(o.moves) - o.fee) / (L.n - 1) : 0) + r.first * a + r.second * b - o.fee * Math.max(SET.pay, .7 + .3 * L.weights.fees) - Object.keys(o.fees).reduce((s, q) => s + o.fees[q] * near(+q), 0); if (!best || ev > best.ev) best = { ev, o }; }
  if (!S.players[pi].bot) delete S.players[pi].mind; R.enter(S, best && best.ev > 0 ? best.o.path : null); return 'enter';
}
function settle(S) { // a start with cities near, less those a rival's start reaches as cheaply
  const h = R.homes(S), free = h.filter(i => !S.players.some(p => p.home === i)), a = [...(free.length ? free : h)], st = styleOf(S.players[S.turn]), M = memory(S, st), L = look(S), m = S.map, T = m.towns; weigh(L, st, M); const open = st.start.find(o => o.id === M.open);
  const near = i => grow(S, S.turn, () => 0, { from: i, most: 36 }).D, taken = [...new Set(S.players.map(p => p.home).filter(i => i >= 0))].map(near);
  const most = SET.starts / (m.t.length > 6000 ? 2 : 1); if (a.length > most) { const v = new Map(a.map(at => [at, T.reduce((s, t) => s + Math.exp(-L.dist(at, t.at) / 10), 0)])); a.sort((x, y) => v.get(y) - v.get(x) || x - y).splice(most); } // on large boards only the likeliest
  const C = a.map(at => { const D = near(at), t = T.findIndex(t => t.at === at); let v = .01; T.forEach((t, i) => { const d = D[t.at]; if (d > 36) return; let c = 1; for (const f of taken) c *= 1 / (1 + Math.exp((d - Math.min(99, f[t.at])) / 4)) + .3; v += (6 + 2 * L.w[i]) * Math.exp(-d / 14) * c; }); return { at, score: v * (1 + .15 * L.weights.centre * (t < 0 ? 0 : L.centre(t))) * (open?.city?.(L, at) ?? 1) }; }).sort((a, b) => b.score - a.score || a.at - b.at);
  const at = choose(S, C, SET.start * (m.t.length > 6000 ? 1.7 : 1), true).at; if (!S.players[S.turn].bot) delete S.players[S.turn].mind; R.chooseHome(S, at); return 'home';
}
function botStep(S) {
  if (S.phase === 'over') return '';
  if (S.phase === 'home') return settle(S);
  if (S.phase === 'roll') { R.roll(S); return 'roll'; }
  if (S.phase === 'act') return build(S);
  if (S.phase === 'enter') return join(S);
  R.runRoll(S); return 'run';
}
R.BOTS = STYLES.map(({ id, name, text }) => ({ id, name, text })); R.botStep = botStep; R.look = look;
})(globalThis);
