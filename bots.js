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
// Searches go from the nearest hex to the farthest by way of numbered bins, each first in, first out. Working space is used again and again.
const Q = { head: new Int32Array(4096).fill(-1), tail: new Int32Array(4096), node: new Int32Array(4096), next: new Int32Array(4096) }, longer = (a, n) => { const b = new Int32Array(Math.max(n, a.length * 2)).fill(-1); b.set(a); return b; };
const bins = (b, n) => { if (b >= Q.head.length) { Q.head = longer(Q.head, b + 1); Q.tail = longer(Q.tail, b + 1); } if (n > Q.node.length) { Q.node = longer(Q.node, n); Q.next = longer(Q.next, n); } return Q; };
let desk = [], sheet = 0; const spare = n => { const i = sheet++ % 2; return desk[i]?.length >= n ? desk[i] : desk[i] = new Float64Array(n); }; // two sheets, for tables nobody keeps
function grow(S, pi, fw = () => 1, { from, most = Infinity, boats, D, P, ends } = {}) { // cheapest building cost from the player's network (or one hex) to every hex; a coin of fees to q counts fw(q). ends: enough once these are known
  const V = flat(S), { n, nb, cost, town, abroad, mask, net } = V, bit = 1 << pi, home = from ?? S.players[pi].home, { joinFee, sideFee, cityFee } = S.rules, F = S.players.map((_, q) => fw(q)), over = boats && S.map.ferryBuildOn;
  D ||= new Float64Array(n); D.fill(Infinity); P?.fill(-1); let { head, tail, node, next } = bins(0, n * 7 + 999), size = 0, top = -1;
  const put = (v, d, u) => { if (d < D[v]) { D[v] = d; if (P) P[v] = u; const b = Math.floor(d * 2); if (b > top) { top = b; if (b >= head.length) ({ head, tail } = bins(b, 0)); } if (size === node.length) ({ node, next } = bins(0, size + 1)); node[size] = v; next[size] = -1; if (head[b] < 0) head[b] = size; else next[tail[b]] = size; tail[b] = size++; } };
  if (from !== undefined) put(from, 0, -1); else { for (let i = 0; i < n; i++) if (home === i || net[i] & bit) put(i, 0, -1); if (S.map.ferryBuildOn) for (const i in S.ferries) if (S.ferries[i] === pi) for (const h of [S.map.ferries[i].path[0], S.map.ferries[i].path.at(-1)]) put(h, 0, -1); }
  for (let k = 0; k <= top && k <= most * 2; k++) {
    for (let i = head[k]; i >= 0; i = next[i]) {
      const u = node[i], d = D[u]; if (Math.floor(d * 2) !== k || abroad[u]) continue; // a line ends on the first hex abroad
      for (let e = u * 6; e < u * 6 + 6; e++) {
        const c = cost[e]; if (c === Infinity || mask[e] & bit) continue; const v = nb[e]; if (d + c >= D[v]) continue;
        let f = 0; if (!abroad[v]) { const join = !town[v] && home !== v && !(net[v] & bit) ? net[v] & ~bit : 0, side = mask[e] & ~bit; for (let m = join | side; m; m &= m - 1) { const q = 31 - Math.clz32(m & -m); if (join >> q & 1) f += joinFee * F[q]; if (side >> q & 1) f += (town[u] && town[v] ? cityFee : sideFee * (2 - town[u] - town[v])) * F[q]; } }
        put(v, d + c + f, u);
      }
      if (over && V.port[u]) for (const c of I.crossings(S.map, u)) if (S.ferries?.[c.i] === undefined) put(c.path.at(-1), d + ferryPrice(S, c.i), u); // over by a ferry still for sale, and on from there
    }
    if (ends && ends.every(t => D[t] * 2 < k)) break;
  }
  head.fill(-1, 0, top + 1);
  return { D, path: t => { const p = [t]; while (P[p[0]] >= 0) p.unshift(P[p[0]]); return p; } };
}
const trail = V => new Int32Array(V.n); // for grow, where the way is wanted too
function reachOf(S, V, q, most, fw, boats, k) { // the same for another player, kept until a line changes near what it reaches
  const id = q + '/' + most, home = S.players[q].home, log = V.log, F = S.map.ferryBuildOn && S.ferries || {}; let x = (V.reach ||= {})[id];
  if (x && x.k === k && x.home === home && Object.keys(x.fleet).every(i => F[i] === x.fleet[i])) {
    const D = x.D; let ok = true; for (const i in F) if (!(i in x.fleet)) { const { path } = S.map.ferries[i]; if (F[i] === q || D[path[0]] < Infinity || D[path.at(-1)] < Infinity) ok = false; } // no longer for sale
    for (let i = x.at; ok && i < log.length; i += 3) for (const v of [log[i], log[i + 1]]) if (D[v] > 0 && D[v] < Infinity) ok = false; else if (log[i + 2] === q && D[v] > 0) ok = false; x.at = log.length; x.fleet = { ...F }; if (ok) return D;
  }
  x = V.reach[id] = { k, home, at: log.length, fleet: { ...F }, D: grow(S, q, () => fw, { most, boats, D: x?.D }).D }; return x.D;
}
function web(S, V) { // the hexes with track, numbered, and who joins them: small enough to search from every city. A hex keeps its number
  const { n, nb, mask, net, step: st, port } = V, { id, hexes } = V.ids ||= { id: new Int32Array(n).fill(-1), hexes: [] }, add = i => { if (id[i] < 0) { id[i] = hexes.length; hexes.push(i); } };
  for (let i = 0; i < n; i++) if (net[i]) add(i); if (S.map.ferries) for (const i in S.ferries) { add(S.map.ferries[i].path[0]); add(S.map.ferries[i].path.at(-1)); }
  const N = hexes.length, at = new Int32Array(N + 1), to = [], len = [], who = [], toll = []; let span = 2;
  for (let k = 0; k < N; k++) {
    const h = hexes[k]; for (let e = h * 6; e < h * 6 + 6; e++) if (mask[e]) { to.push(id[nb[e]]); len.push(st[e]); who.push(mask[e]); toll.push(0); span = Math.max(span, st[e] * 2 + S.rules.runFee * 2); }
    if (port[h]) for (const c of I.sailing(S, h)) { const l = sail(S, c.path), t = 1 + (S.map.ferries[c.i].fee ?? S.rules.ferryFee); to.push(id[c.path.at(-1)]); len.push(l); who.push(1 << S.ferries[c.i]); toll.push(t); span = Math.max(span, l * 2 + t); }
    at[k + 1] = to.length;
  }
  if (!V.stop) { V.stop = new Uint8Array(n); for (let i = 0; i < n; i++) V.stop[i] = V.town[i] | port[i]; for (const q of S.map.specials?.runs || []) for (const h of q.to) V.stop[h] = 1; }
  const legs = new Int32Array(to.length * 4), here = new Int32Array(N); to.forEach((t, e) => { legs[e * 4] = t * 2; legs[e * 4 + 1] = len[e]; legs[e * 4 + 2] = who[e]; legs[e * 4 + 3] = toll[e]; }); // the same side by side, for ride
  const seen = new Uint8Array(N), q = []; for (let k = 0; k < N; k++) if (!seen[k]) { let all = 0; seen[k] = 1; q.length = 0; q.push(k); for (const u of q) for (let e = at[u]; e < at[u + 1]; e++) { all |= who[e]; if (!seen[to[e]]) { seen[to[e]] = 1; q.push(to[e]); } } for (const u of q) here[u] = all; } // here: who has track anywhere on the network joined to a hex
  return { N, id, at, span, legs, here, stop: Uint8Array.from(hexes, h => V.stop[h]), to: Int32Array.from(to), len: Int16Array.from(len), who: Int32Array.from(who), toll: Uint8Array.from(toll), D: new Int32Array(N * 2), mv: new Int16Array(N * 2), fee: new Uint16Array(N * 2), cnt: new Int32Array(N * 2), last: new Int8Array(N * 2) };
}
const VOID = 0x7fffffff;
function ride(S, W, pi, src) { // moves and fees from src, [[node, moves, own track used]], to every numbered hex; state = node * 2, plus 1 once own track is used
  const { at, legs, D, mv, fee, cnt, last } = W, bit = 1 << pi, cap = Math.min(31, S.rules.runFeeCap), rf = S.rules.runFee, np = S.players.length, many = np > 6; D.fill(VOID);
  const slot = q => many ? 0 : (q > pi ? q - 1 : q) * 6; // cnt: hexes of each rival's track, six bits a rival, so that two ways can be added; with more than six at the table, only those of the rival being ridden on
  let span = Math.ceil(W.span) + 1, left = 0, size = 0; for (const x of src) span = Math.max(span, x[1] * 2 + 1); const ring = 2 ** Math.ceil(Math.log2(span)), { head, tail, node, next } = bins(ring, legs.length / 2 + src.length), hold = ring - 1; // no step is longer than the ring, so its bins never mix
  for (const [k, m, own] of src) { const t = k * 2 + own, d = m * 2; if (d < D[t]) { D[t] = d; mv[t] = m; fee[t] = 0; cnt[t] = 0; last[t] = -1; const b = d & hold; node[size] = t; next[size] = -1; if (head[b] < 0) head[b] = size; else next[tail[b]] = size; tail[b] = size++; left++; } }
  let d = 0; for (; left; d++) { const b = d & hold; let i = head[b]; if (i < 0) continue; head[b] = -1;
    for (; i >= 0; i = next[i]) {
      left--; const s = node[i]; if (D[s] !== d) continue; const u = s >> 1, ms = mv[s], fs = fee[s], cs = cnt[s], was = last[s];
      for (let e = at[u] * 4, z = at[u + 1] * 4; e < z; e += 4) {
        const l = legs[e + 1], w = legs[e + 2]; let t = legs[e] | s & 1, x = d + l * 2, f = fs, c = cs, q = -1;
        if (legs[e + 3]) { const y = w & bit ? 0 : legs[e + 3] - 1; x += y; f += y; }
        else if (w & bit) t |= 1;
        else {
          if (x + rf >= D[t]) continue;
          q = was; if (q < 0 || !(w >> q & 1)) { if (many) q = 31 - Math.clz32(w & -w); else { q = -1; let least = 99; for (let m = w; m; m &= m - 1) { const r = 31 - Math.clz32(m & -m), h = cs >> slot(r) & 63; if (h < least) { least = h; q = r; } } } }
          const y = was === q ? 1 : 2, held = (many && y === 2 ? 0 : cs >> slot(q) & 63) + y; if (held * rf > cap) continue; x += y * rf; f += y * rf; c = many ? held : cs + (y << slot(q));
        }
        if (x < D[t]) { D[t] = x; mv[t] = ms + l; fee[t] = f; cnt[t] = c; last[t] = q; const b = x & hold; node[size] = t; next[size] = -1; if (head[b] < 0) head[b] = size; else next[tail[b]] = size; tail[b] = size++; left++; } // written out: this is where most of the time goes
      }
    }
  }
  W.far = d;
}
// A ride is kept until a new line could change it. low: its length to every state then; to a hex that had no track yet, and is no town or port, at most the length. New lines that only lead
// to such hexes change nothing at the towns, nor do those that are no shorter than a way already there. A length as short as the old one counts as a change: which of the two came first would matter.
const NO = 65535, work = [];
function holds(W, q, low, n0, stop, lines, rf) {
  const { at, to, len, who, toll } = W; if (n0 < 0 || W.N * 2 > low.length) return false;
  const pass = (u, e) => { const own = who[e] >> q & 1, v = to[e], by = toll[e], c = len[e] * 2 + (own ? 0 : by ? by - 1 : rf); for (let s = 0; s < 2; s++) { const d = low[u * 2 + s]; if (d === NO) continue; const t = v * 2 + (by ? s : s | own), x = d + c; if (x > low[t]) continue; if (v < n0 || stop[v]) return false; if (x < low[t]) { low[t] = x; work.push(v); } } return true; };
  work.length = 0; for (const [p, a, b, e, f] of lines) if ((p === q || toll[e] || !(who[e] >> q & 1)) && !(pass(a, e) && pass(b, f))) return false;
  while (work.length) { const u = work.pop(); for (let e = at[u]; e < at[u + 1]; e++) if (!pass(u, e)) return false; }
  return true;
}
const FAR = 999, BEAT = new Float32Array(256 * 64); for (let a = 0; a < 256; a++) for (let d = 0; d < 64; d++) BEAT[a * 64 + d] = 1 / (1 + Math.exp(-(d - 32) / (1.2 + Math.sqrt(a) * .55)));
const beat = (a, b) => b >= FAR ? 1 : BEAT[Math.min(255, a) * 64 + Math.max(0, Math.min(63, b - a + 32))]; // chance that a train with a moves to go is in before one with b

const spans = new WeakMap(), between = m => { let d = spans.get(m); if (!d || d.of !== m.towns) { const T = m.towns, N = T.length; d = new Int16Array(N * N); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) d[i * N + j] = d[j * N + i] = dist(m, T[i].at, T[j].at); d.of = T; spans.set(m, d); } return d; }; // hexes between every two towns
function look(S) { // everything worth knowing about this board, worked out when asked for; the same again after saving and loading
  const V = flat(S), k = [S.turn, S.round, S.ran, S.phase, !!S.late, S.used.length, Object.keys(S.linked).length, JSON.stringify(S.ferries || 0), S.usedRuns?.length, JSON.stringify(S.rules), S.map.towns.length, S.players.map(p => p.coins + '/' + p.home)].join();
  if (V.look?.k === k && V.look.S === S) return V.look;
  const m = S.map, T = m.towns, N = T.length, pi = S.turn, np = S.players.length, once = {}, memo = (id, f) => id in once ? once[id] : once[id] = f(), runs = (S.extra ? [] : m.specials?.runs || []), open = runs.map((_, i) => i).filter(i => !S.usedRuns?.includes(i) || S.rules.repeat), X = open.length, C = N + X, all = T.reduce((s, t) => s + nos(t).length, 0);
  const used = new Set(S.used), w = T.map(t => nos(t).reduce((s, x) => s + !used.has(x), 0)), sum = w.reduce((a, b) => a + b, 0), foes = S.players.map((_, q) => q).filter(q => q !== pi), leader = foes.reduce((a, b) => b < 0 || a >= 0 && S.players[a].coins >= S.players[b].coins ? a : b, -1);
  const by = Math.ceil(N / SET.towns), pick = i => w[i] && (i + S.round + S.ran) % by === 0, every = m.specials?.per ? m.specials.per[1] / m.specials.per[0] : S.rules.specialEvery || 3.5;
  const slot = new Int32Array(N).fill(-1), rows = []; for (let i = 0; i < N; i++) if ((i + S.round + S.ran) % by === 0) { if (w[i]) slot[i] = rows.length; rows.push(i); } const P = rows.length, turn = (S.round + S.ran) % by; // tables have a row for each of these towns, empty when its numbers are used up
  const board = JSON.stringify(S.rules), reaches = [], nears = [], tables = [], paths = () => ({ P: trail(V) }), kept = board + open + '/' + turn, blank = () => ({ mv: new Int16Array(C), fee: new Uint16Array(C), cnt: new Int32Array(C) });
  let W = null; const L = {
    redo() { reaches[pi] = undefined; nears.length = 0; }, // my own way costs something else to me now
    k, S, pi, n: np, me: S.players[pi], late: !!S.late, rand: () => rand(S), w, leader, lead: leader < 0 ? 0 : S.players[pi].coins - S.players[leader].coins, used: all ? 1 - sum / all : 0,
    dist: (a, b) => dist(m, a, b), xy: i => { const r = Math.floor(i / m.w); return [i % m.w + (r & 1) / 2, r * .866]; },
    get races() { return memo('races', () => { if (S.extra) return 4; if (!S.rules.repeat) return Math.min(S.rules.races - S.ran, Math.floor(sum / 2)); const top = Math.max(...S.players.map(p => p.coins)); return Math.max(1, Math.min(S.rules.races - S.ran, (S.rules.winAt - top) / (4 + 26 * purse(S.rules) / np))); }); }, // in the basic game, until someone has the balance to reach
    get open() { return memo('open', () => Math.max(0, T.filter((_, t) => L.fresh(t)).length - S.rules.leave)); },
    get own() { return memo('own', () => T.map((_, t) => t).filter(t => V.net[T[t].at] >> pi & 1 || S.players[pi].home === T[t].at)); },
    fresh: t => S.linked[T[t].at] === undefined, on: t => S.players.map((_, q) => q).filter(q => V.net[T[t].at] >> q & 1),
    reach: q => reaches[q] ||= (() => { // of rivals only what is near; of my own way too on very large boards, if there is a new city in that
      const go = most => grow(S, q, q === pi && L.fw || (() => .5), { boats: true, most, ...paths() }); if (q !== pi) { let way; return { D: reachOf(S, V, q, SET.sight, .5, true, board), path: t => (way ||= go(SET.sight)).path(t) }; } if (V.n < 6000) return go(Infinity); const A = go(SET.far); return T.some((t, i) => L.fresh(i) && A.D[t.at] < Infinity) ? A : go(Infinity); })(),
    near: t => nears[t] ||= (() => { let foe = -1, cost = Infinity; for (const q of foes) { const d = L.reach(q).D[T[t].at]; if (d < cost) { cost = d; foe = q; } } return { mine: L.reach(pi).D[T[t].at], foe, cost }; })(),
    heading: (q, k = 3) => memo('h' + q, () => { const D = L.reach(q).D; return T.map((_, t) => t).filter(t => L.fresh(t) && D[T[t].at] < Infinity).sort((a, b) => D[T[a].at] - D[T[b].at] || a - b); }).slice(0, k),
    centre: t => { const c = memo('c', () => { const P = T.map(t => L.xy(t.at)), x = P.reduce((s, p) => s + p[0], 0) / N, y = P.reduce((s, p) => s + p[1], 0) / N, d = P.map(p => Math.hypot(p[0] - x, p[1] - y)), top = Math.max(...d) || 1; return d.map(v => 1 - v / top); }); return c[t]; },
    hurt(q, path, by = pi) { // how much dearer the three best goals of q get
      if (q < 0 || path.length < 2) return 0; const E = memo('g' + q, () => reachOf(S, V, q, 40, 1, false, board)), best = memo('b' + q, () => T.map((_, t) => t).filter(t => E[T[t].at] > 0 && E[T[t].at] < Infinity && (L.fresh(t) || L.late && w[t])).sort((a, b) => E[T[a].at] - E[T[b].at] || a - b).slice(0, 3)); if (!best.length) return 0;
      const bit = 1 << by, back = []; for (let i = 1; i < path.length; i++) for (const [a, b] of [[path[i - 1], path[i]], [path[i], path[i - 1]]]) { for (let e = a * 6; e < a * 6 + 6; e++) if (V.nb[e] === b) { back.push([V.mask, e, V.mask[e]]); V.mask[e] |= bit; } back.push([V.net, a, V.net[a]]); V.net[a] |= bit; }
      const D = grow(S, q, () => 1, { most: 40, D: spare(V.n), ends: best.map(t => T[t].at) }).D; for (const [arr, i, v] of back.reverse()) arr[i] = v;
      return Math.min(8, best.reduce((s, t) => { const a = E[T[t].at], b = D[T[t].at]; return s + Math.max(0, Math.min(10, (b === Infinity ? 40 : b) - a)); }, 0) / best.length);
    },
    way: (i, j) => { // of the table's rows, or worked out for the two
      if (i > j) [i, j] = [j, i]; const M = L.table(pi).mv, k = L.web.id[T[i].at], x = slot[i] >= 0 ? M[slot[i] * C + j] : by > 1 && slot[j] >= 0 ? M[slot[j] * C + i] : k < 0 ? FAR : memo('y' + i, () => L.row(pi, [[k, 0, 0]], blank()).mv)[j]; return x >= FAR ? Infinity : x; },
    pick: i => by < 2 || pick(i),
    get web() { return W ||= web(S, V); },
    row(q, src, out) { // moves and fees to every town and open special race, best over a race's exits
      const W = L.web; ride(S, W, q, src); const get = (h, j) => { const s = W.id[h] * 2 + 1; if (s < 0 || W.D[s] === VOID) return; if (W.mv[s] + W.fee[s] / 2 < out.mv[j] + out.fee[j] / 2) { out.mv[j] = W.mv[s]; out.fee[j] = W.fee[s]; out.cnt[j] = W.cnt[s]; } };
      out.mv.fill(FAR); for (let j = 0; j < N; j++) get(T[j].at, j); open.forEach((x, k) => { for (const h of runs[x].to) get(h, N + k); }); return out;
    },
    table: q => tables[q] ||= (() => { // the same from every town; on boards with very many from some of them, others the next time
      const W = L.web, all = V.tables ||= [], n = P * C, log = V.log; const spot = np > 8 ? q : q * by + turn; let t = all[spot]; if (t?.mv.length !== n) t = all[spot] = { mv: new Int16Array(n), fee: new Uint16Array(n), cnt: new Int32Array(n), has: new Uint8Array(P), n0: new Int32Array(P), low: [] };
      const F = S.ferries || {}, old = t.key === kept && Object.keys(t.fleet).every(i => F[i] === t.fleet[i]), lines = []; const tolls = (a, b) => { const out = []; for (let e = W.at[a]; e < W.at[a + 1]; e++) if (W.toll[e] && W.to[e] === b) out.push(e); return out; };
      if (old) for (const i in F) if (!(i in t.fleet)) { const { path } = m.ferries[i], a = W.id[path[0]], b = W.id[path.at(-1)]; for (const e of tolls(a, b)) for (const f of tolls(b, a)) lines.push([F[i], a, b, e, f]); }
      if (old) for (let i = t.at; i < log.length; i += 3) { const a = W.id[log[i]], b = W.id[log[i + 1]], find = (a, b) => { let e = W.at[a]; while (W.to[e] !== b || W.toll[e]) e++; return e; }; lines.push([log[i + 2], a, b, find(a, b), find(b, a)]); }
      t.key = kept; t.at = log.length; t.fleet = { ...F };
      rows.forEach((i, r) => {
        const k = W.id[T[i].at], a = r * C, z = a + C; if (old && w[i] && t.has[r] && holds(W, q, t.low[r], t.n0[r], W.stop, lines, S.rules.runFee)) return;
        const mv = t.mv.subarray(a, z), fee = t.fee.subarray(a, z).fill(0), cnt = t.cnt.subarray(a, z).fill(0); t.has[r] = w[i] && k >= 0 && W.here[k] >> q & 1; if (!t.has[r]) { mv.fill(FAR); return; } // no way without own track
        L.row(q, [[k, 0, 0]], { mv, fee, cnt }); const m = W.N * 2, D = W.D; let low = t.low[r]; if (!(low?.length >= m)) low = t.low[r] = new Uint16Array(m + 400); low.fill(NO, m); low.set(D); t.n0[r] = W.far < 65000 ? W.N : -1; // no way is NO there too: its lower half
      });
      return t;
    })(),
    get odds() { return memo('odds', () => { // how often each pair may still be called
      const o = new Float32Array(P * C), r = L.races, sp = X ? Math.min(S.rules.repeat ? 99 : X, r / every) : 0, a = sum ? 2 * (r - sp) / (sum * sum) : 0, b = X && sum ? sp / X / sum : 0;
      rows.forEach((i, r) => { for (let j = by > 1 ? 0 : i + 1; j < N; j++) if (j !== i && w[j] && miles[i * N + j] >= S.rules.minRun) o[r * C + j] = a * w[i] * w[j] * (by > 1 ? by / 2 : 1); for (let j = N; j < C; j++) o[r * C + j] = b * w[i] * by; });
      return o; }); },
    get best() { return memo('best', () => { // the three quickest on every pair, and who the first two are
      const n = P * C, a = new Int16Array(n).fill(FAR), b = new Int16Array(n).fill(FAR), c = new Int16Array(n).fill(FAR), one = new Int8Array(n).fill(-1), two = new Int8Array(n).fill(-1);
      for (let p = 0; p < np; p++) { const { mv, has } = L.table(p); for (let r = 0; r < P; r++) if (has[r]) for (let x = r * C, z = x + C; x < z; x++) { const v = mv[x]; if (v >= c[x]) continue; if (v < a[x]) { c[x] = b[x]; b[x] = a[x]; two[x] = one[x]; a[x] = v; one[x] = p; } else if (v < b[x]) { c[x] = b[x]; b[x] = v; two[x] = p; } else c[x] = v; } }
      return { a, b, c, one, two }; }); },
    rivals: q => memo('f' + q, () => { // the two quickest others on every pair
      const { a, b, c, one, two } = L.best, n = P * C, x = new Int16Array(n), y = new Int16Array(n); for (let i = 0; i < n; i++) if (one[i] === q) { x[i] = b[i]; y[i] = c[i]; } else { x[i] = a[i]; y[i] = two[i] === q ? c[i] : b[i]; } return { a: x, b: y }; }),
    prize(q, x, m, fee, f = L.rivals(q)) { const a = beat(m, f.a[x]), b = beat(m, f.b[x]), v = S.rules.first * a * b + S.rules.second * (a * (1 - b) + b * (1 - a)) - fee; return v > 0 ? v : 0; },
    worth: q => memo('w' + q, () => { const t = L.table(q), o = L.odds, f = L.rivals(q), v = new Float32Array(P * C); for (let r = 0; r < P; r++) if (t.has[r]) for (let x = r * C, z = x + C; x < z; x++) if (t.mv[x] < FAR && o[x]) v[x] = L.prize(q, x, t.mv[x], t.fee[x], f); return v; }),
    income: q => memo('i' + q, () => { const o = L.odds, v = L.worth(q); let s = 0; for (let x = 0; x < v.length; x++) if (v[x]) s += v[x] * o[x]; return s; }),
    ahead: () => foes.length ? L.me.coins + L.income(pi) - Math.max(...foes.map(q => S.players[q].coins + L.income(q))) : 0,
    gain(path) { // what this line adds to my income: every new way passes its last hex
      const W = L.web, src = []; let d = 0; for (let i = path.length - 1; i >= 0; i--) { if (i < path.length - 1) d += hop(S, V, path[i + 1], path[i]); if (W.id[path[i]] >= 0) src.push([W.id[path[i]], d, i < path.length - 1 ? 1 : 0]); }
      const at = path.at(-1), end = V.tid[at], row = L.row(pi, src, L.scratch ||= blank()), o = L.odds, f = L.rivals(pi), t = L.table(pi), now = L.worth(pi), { mv, fee, cnt } = row; let g = 0;
      if (path[0] === S.players[pi].home && W.id[path[0]] < 0) { const h = V.tid[path[0]]; if (h >= 0) mv[h] = d; }
      if (end >= 0) { mv[end] = 0; fee[end] = 0; cnt[end] = 0; } open.forEach((x, k) => { if (runs[x].to.includes(at)) { mv[N + k] = 0; fee[N + k] = 0; cnt[N + k] = 0; } });
      const J = []; for (let j = 0; j < C; j++) if (mv[j] < FAR) J.push(j);
      for (let r = 0; r < P; r++) { const i = rows[r]; if (mv[i] < FAR && (by < 2 || i !== end)) for (const j of J) { if (by < 2 && j <= i) continue; const x = r * C + j, len = mv[i] + mv[j], pay = fee[i] + fee[j]; if (!o[x] || len >= t.mv[x] && pay >= t.fee[x]) continue; if (pay > S.rules.runFeeCap && over(cnt[i] + cnt[j], S.rules)) continue; const v = L.prize(pi, x, len, pay, f); if (v > now[x]) g += o[x] * (v - now[x]); } }
      return g;
    }
  };
  const miles = L.miles = between(m); L.runs = open.map(i => ({ i, to: runs[i].to })); V.look = L; return L;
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
let steps = null;
function link(S, L, from, to, most) { // the cheapest line between two own cities, using old track where that is no detour
  const V = flat(S), bit = 1 << L.pi, { nb, cost, mask, net, town, abroad } = V, D = spare(V.n).fill(Infinity), P = steps?.length === V.n ? steps : steps = new Int32Array(V.n), B = [[from]]; P.fill(-1); D[from] = 0;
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
  const beyond = SET.cluster && !late ? T.map((t, i) => i).filter(i => L.fresh(i) && D[T[i].at] < Infinity) : [], far = beyond.map(u => 1 / (D[T[u].at] + 2)), pull = SET.cluster * W.fresh * 12; // new cities further on make a goal better
  for (const g of G) { g.v = first(g); if (g.t >= 0) for (let k = 0, row = g.t * T.length; k < beyond.length; k++) { const u = beyond[k]; if (u === g.t) continue; const x = 1 / (L.miles[row + u] * 1.3 + 2) - far[k]; if (x > 0) g.v += pull * x; } g.score = g.v / (g.far + SET.base); }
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
  const h = R.homes(S), here = h.map(i => S.players.filter(p => p.home === i).length), least = Math.min(...here), a = h.filter((_, k) => here[k] === least), /* spread out: no city gets one more before all have as many */ st = styleOf(S.players[S.turn]), M = memory(S, st), L = look(S), m = S.map, T = m.towns; weigh(L, st, M); const open = st.start.find(o => o.id === M.open);
  const V = flat(S), bare = !Object.keys(S.lines).length, near = i => { const f = bare && V.starts?.get(i); if (f) return f; const D = grow(S, S.turn, () => 0, { from: i, most: 36, D: spare(V.n) }).D, d = T.map(t => D[t.at]); (V.starts ||= new Map()).set(i, d); return d; }, taken = [...new Set(S.players.map(p => p.home).filter(i => i >= 0))].map(near);
  const most = SET.starts / (m.t.length > 6000 ? 2 : 1); if (a.length > most) { const v = new Map(a.map(at => [at, T.reduce((s, t) => s + Math.exp(-L.dist(at, t.at) / 10), 0)])); a.sort((x, y) => v.get(y) - v.get(x) || x - y).splice(most); } // on large boards only the likeliest
  const C = a.map(at => { const D = near(at), t = T.findIndex(t => t.at === at); let v = .01; T.forEach((_, i) => { const d = D[i]; if (d > 36) return; let c = 1; for (const f of taken) c *= 1 / (1 + Math.exp((d - Math.min(99, f[i])) / 4)) + .3; v += (6 + 2 * L.w[i]) * Math.exp(-d / 14) * c; }); return { at, score: v * (1 + .15 * L.weights.centre * (t < 0 ? 0 : L.centre(t))) * (open?.city?.(L, at) ?? 1) }; }).sort((a, b) => b.score - a.score || a.at - b.at);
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
