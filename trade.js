// Passengers: a prototype of a game about money, apart from the race game in engine.js. No DOM: runs in the browser and in Node.
// Players join cities, set their fares, and live off the people who travel. After every round people choose how to travel, over everybody's track.
// The game is a usual state S with S.trade added, so saving, undo and the board work as they are. Money is S.players[].coins.
// Every length is the engine's track cost (hills and rivers count extra), and a ferry counts as its price, as in single player.
(root => {
const R = root.Rail, Solo = root.Solo, { neighbours, key, isAbroad } = R, { rand } = R.inner, COST = R.RULES;
// The numbers to play with. Those marked "links" are times the usual length of a line between neighbouring cities, so that small and large maps play alike.
const TUNE = {
  rounds: 14, start: 6, laps: 3, seats: 4, cities: 5, loan: 2, loans: 5, interest: .05, // start and loan: links. Before the first round everybody builds in so many laps, back and forth, with an equal part of the starting money for each.
  // seats: with fewer cities than this for each player, people travel more, so that a full table can live
  pay: .06, fall: .8, most: 2, // what two ordinary cities bring in a round, how that falls with distance, and how long a trip may feel, times the straight way, before nobody goes
  stop: .16, change: .5, // how much longer a trip feels for each city where the train stops, and for each change of company: links
  fares: [.75, 1, 1.3], price: .75, upkeep: .025, cross: 1, // cross: coins to a rival for each half hex where a new line meets theirs outside a city
  // price: how much of what a trip feels like is its fare; the rest is time
  regular: .04, years: 5, // a line feels this much shorter for each round it has run, for so many rounds
  room: .9, crowd: .5, worst: 2.5, double: 2.4, waves: 5, // how many fit, how much longer a full line feels, and how many times as many fit on double track. waves: travellers choose in so many waves
  trains: 5, faster: .92, speed: .3, // faster trains: steps, how much shorter each makes a trip feel, and the price for each length of track
  boom: 9, grow: 1.5, served: .06, limit: 3 // each round one city in so many (boom) grows so much busier; and every city by up to `served`, the better it is served, to `limit` times what it was
};
const sum = a => a.reduce((x, y) => x + y, 0), me = S => S.players[S.turn], say = (S, who, text) => { S.log.push({ who, text }); if (S.log.length > 400) S.log.splice(0, 100); };
const ferryLength = Solo.ferryLength, name = (S, c) => S.map.towns[c].name, links = (S, x) => Math.max(1, Math.round(x * S.trade.link));

// ---------- the map ----------
const kept = new WeakMap();
function facts(m) { // what never changes on a map: lengths between cities, the price of every hex side, and which city stands where
  let f = kept.get(m); if (f) return f;
  const { best } = Solo.survey(m), n = m.towns.length, nb = neighbours(m), price = new Float32Array(m.t.length * 6).fill(Infinity), city = new Int32Array(m.t.length).fill(-1), sea = {};
  m.towns.forEach((t, i) => { city[t.at] = i; });
  for (let a = 0; a < m.t.length; a++) if (m.t[a] !== '~') nb[a].forEach((b, k) => { if (b >= 0 && !Solo.allowed(m, a, b)) price[a * 6 + k] = R.trackCost(m, a, b, COST); });
  (m.ferries || []).forEach((q, i) => { const a = q.path[0], b = q.path.at(-1); (sea[a] ||= []).push([b, i]); (sea[b] ||= []).push([a, i]); });
  const near = []; for (let i = 0; i < n; i++) { const a = []; for (let j = 0; j < n; j++) if (j !== i && best[i * n + j] < Infinity) a.push(best[i * n + j]); a.sort((x, y) => x - y); if (a.length) near.push((a[0] + (a[1] ?? a[0])) / 2); }
  const out = Array.from({ length: n }, (_, i) => { let x = 0; for (let j = 0; j < n; j++) if (best[i * n + j] < Infinity) x += best[i * n + j]; return x; }), rank = new Int32Array(n); [...out.keys()].sort((a, b) => out[b] - out[a] || a - b).forEach((c, k) => { rank[c] = k; }); // the outermost city first
  f = { rank, best, n, nb, price, city, sea, abroad: Uint8Array.from(m.t, (_, i) => isAbroad(m, i)), link: near.length ? sum(near) / near.length : 5, size: m.towns.map(t => Math.min(3, Math.max(1, t.nos?.length || 1))) };
  kept.set(m, f); return f;
}
const lengthOf = (S, k) => { const [a, b] = k.split('_').map(Number); return R.trackCost(S.map, a, b, COST); };

// ---------- ways to build: over your own track for next to nothing, over new track for its price ----------
// A hex side holds a few lines side by side, each of another player, and nobody uses another's track. Where a new line meets a rival's outside a city, the rival is paid.
const lanes = S => Math.ceil(Math.sqrt(S.players.length)), of = (k, p) => k + ':' + p; // of: a player's own track on a hex side, in since and twice
function rivalsAt(S, h, p) { const f = facts(S.map), o = []; if (f.city[h] < 0) for (const b of f.nb[h]) if (b >= 0) for (const i of S.lines[key(h, b)] || []) if (i !== p && !o.includes(i)) o.push(i); return o; }
function ground(S, p) { // what lies on the board, for many searches by one player: on each hex side 1 is the player's own track and 2 is full; at each hex, what meeting the rivals there costs
  const f = facts(S.map), N = S.map.t.length, side = new Uint8Array(N * 6), who = new Int32Array(N), meet = new Float64Array(N), most = lanes(S);
  for (const k in S.lines) { const L = S.lines[k], z = L.includes(p) ? 1 : L.length < most ? 0 : 2, i = k.indexOf('_'), a = +k.slice(0, i), b = +k.slice(i + 1); let bits = 0; for (const q of L) if (q !== p) bits |= 1 << q; who[a] |= bits; who[b] |= bits; if (z) { side[a * 6 + f.nb[a].indexOf(b)] = z; side[b * 6 + f.nb[b].indexOf(a)] = z; } }
  for (let h = 0; h < N; h++) if (who[h] && f.city[h] < 0) { let n = 0; for (let x = who[h]; x; x &= x - 1) n++; meet[h] = n * TUNE.cross; }
  return { side, meet };
}
function reach(S, p, from, direct = false, G = ground(S, p), most = Infinity) { // the cheapest way from a hex to every other, up to a cost. direct: without passing through any city
  const m = S.map, f = facts(m), N = m.t.length, d = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), by = new Int32Array(N).fill(-1), { side, meet } = G;
  const hd = [], hv = [], push = (c, v) => { let i = hd.length; hd.push(c); hv.push(v); while (i) { const q = i - 1 >> 1; if (hd[q] <= c) break; hd[i] = hd[q]; hv[i] = hv[q]; i = q; } hd[i] = c; hv[i] = v; };
  const pop = () => { const v = hv[0], c = hd.pop(), w = hv.pop(), n = hd.length; if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && hd[q + 1] < hd[q]) q++; if (hd[q] >= c) break; hd[i] = hd[q]; hv[i] = hv[q]; i = q; } hd[i] = c; hv[i] = w; } return v; };
  d[from] = 0; push(0, from);
  while (hd.length) {
    const c0 = hd[0], u = pop(); if (c0 > most) break; if (c0 > d[u] || u !== from && (f.abroad[u] || direct && f.city[u] >= 0)) continue; const ns = f.nb[u], here = c0 + meet[u];
    for (let k = 0; k < 6; k++) { const v = ns[k], len = f.price[u * 6 + k], z = side[u * 6 + k]; if (v < 0 || len === Infinity || z === 2) continue; const q = z ? c0 + len * .01 : here + len + meet[v]; if (q < d[v]) { d[v] = q; prev[v] = u; by[v] = -1; push(q, v); } }
    for (const [v, i] of f.sea[u] || []) { const o = S.ferries[i], len = ferryLength(m, i), q = o === p ? c0 + len * .01 : o === undefined ? c0 + len : Infinity; if (q < d[v]) { d[v] = q; prev[v] = u; by[v] = i; push(q, v); } }
  }
  return { p, d, prev, by, from };
}
function wayTo(S, g, to) { // that way, told step by step: { path, build, laid, ferries, cross: { player: coins } }, or null
  if (g.d[to] === Infinity || to === g.from) return null; const path = [to], laid = [], ferries = [], cross = {}; let build = 0;
  for (let v = to; v !== g.from; v = g.prev[v]) {
    const u = g.prev[v], i = g.by[v];
    if (i >= 0) { const q = S.map.ferries[i].path; if (S.ferries[i] === undefined) { build += ferryLength(S.map, i); ferries.push(i); } path.push(...(q[0] === v ? q : [...q].reverse()).slice(1)); continue; }
    path.push(u); if (S.lines[key(u, v)]?.includes(g.p)) continue;
    build += R.trackCost(S.map, u, v, COST); laid.push([u, v]); for (const h of [u, v]) for (const o of rivalsAt(S, h, g.p)) { cross[o] = (cross[o] || 0) + TUNE.cross; build += TUNE.cross; }
  }
  return { path: path.reverse(), build, laid: laid.reverse(), ferries: ferries.reverse(), cross };
}
const plan = (S, p, a, b, direct = false) => { const T = S.map.towns; return wayTo(S, reach(S, p, T[a].at, direct), T[b].at); }; // a and b: numbers of cities
const withWay = (S, w) => { // the game as it would be with that line built: for looking ahead only
  const c = { ...S, lines: { ...S.lines }, ferries: { ...S.ferries }, trade: { ...S.trade, since: { ...S.trade.since } } }; for (const [a, b] of w.laid) { const k = key(a, b); c.lines[k] = [...(c.lines[k] || []), S.turn]; c.trade.since[of(k, S.turn)] = S.round; } for (const i of w.ferries) c.ferries[i] = S.turn; return c;
};

// ---------- a new game ----------
const suggested = map => Math.max(2, Math.min(R.NAMES.length, Math.floor(map.towns.length / TUNE.cities))); // the most players who all find room, by test games
const part = S => Math.max(4, Math.round(TUNE.start * S.trade.link / TUNE.laps)); // the money for one lap of the opening
function newTrade(map, { bots = [false, true], seed = 1, rounds = 0 } = {}) {
  const S = R.newGame(map, { bots: bots.map(b => !!b), seed }), f = facts(S.map);
  S.phase = 'trade'; S.dice = null; S.lead = 0; // pull: how much each city is travelled to. since: the round each stretch was built. twice: double track
  S.trade = { rounds: rounds || TUNE.rounds, link: f.link, pull: f.size.map(s => +(s ** .8 * (.7 + rand(S) * .7)).toFixed(2)), twice: {}, since: {}, last: null, lap: 1, lent: 0, order: S.players.map((_, i) => i), busy: Math.max(1, S.players.length * TUNE.seats / f.n) };
  S.players.forEach((p, i) => Object.assign(p, { coins: part(S), debt: 0, trains: 1, worth: [], got: 0, fare: 1 }));
  return S;
}
const over = S => S.phase === 'over', worth = p => p.coins - p.debt;

// ---------- what a player may do in their turn ----------
const joined = (S, h) => facts(S.map).city[h] >= 0 || facts(S.map).nb[h].some(b => b >= 0 && S.lines[key(h, b)]?.includes(S.turn)) || (S.map.ferries || []).some((q, i) => S.ferries[i] === S.turn && (q.path[0] === h || q.path.at(-1) === h));
function draw(S, a, b) {
  const p = me(S), k = key(a, b), err = Solo.allowed(S.map, a, b), L = S.lines[k]; if (err) return err;
  if (L?.includes(S.turn)) return 'You already have track there.'; if (L?.length >= lanes(S)) return 'No more than ' + lanes(S) + ' lines fit side by side. Build beside them.';
  if (!joined(S, a) && !joined(S, b)) return 'Start from a city, or from your own track.';
  const met = [a, b].flatMap(h => rivalsAt(S, h, S.turn)), c = lengthOf(S, k) + met.length * TUNE.cross; if (c > p.coins) return 'That costs ' + c + ', and you have ' + p.coins + '.';
  p.coins -= c; for (const o of met) S.players[o].coins += TUNE.cross; (S.lines[k] ||= []).push(S.turn); S.trade.since[of(k, S.turn)] = S.round; return '';
}
function erase(S, a, b) { // to save its upkeep
  const k = key(a, b); if (!S.lines[k]?.includes(S.turn)) return 'You have no track there.'; S.lines[k] = S.lines[k].filter(i => i !== S.turn); if (!S.lines[k].length) delete S.lines[k]; delete S.trade.since[of(k, S.turn)]; delete S.trade.twice[of(k, S.turn)]; return '';
}
function ferry(S, i) {
  const q = S.map.ferries?.[i], p = me(S); if (!q) return 'There is no such ferry.';
  if (S.ferries[i] !== undefined) return S.ferries[i] === S.turn ? 'You already own that ferry.' : S.players[S.ferries[i]].name + ' owns that ferry.';
  if (!joined(S, q.path[0]) && !joined(S, q.path.at(-1))) return 'Bring track to one of its ports first.';
  const c = ferryLength(S.map, i); if (c > p.coins) return 'That ferry costs ' + c + ', and you have ' + p.coins + '.';
  p.coins -= c; S.ferries[i] = S.turn; say(S, S.turn, 'buys the ferry ' + q.name + ' for ' + c); return '';
}
function build(S, w) { // all new track of a planned way
  if (!w) return 'There is no way to build that.'; const p = me(S); if (w.build > p.coins) return 'That costs ' + w.build + ', and you have ' + p.coins + '.'; p.coins -= w.build;
  for (const o in w.cross) S.players[o].coins += w.cross[o];
  for (const [a, b] of w.laid) { const k = key(a, b); (S.lines[k] ||= []).push(S.turn); S.trade.since[of(k, S.turn)] = S.round; }
  for (const i of w.ferries) { S.ferries[i] = S.turn; say(S, S.turn, 'buys the ferry ' + S.map.ferries[i].name); } return '';
}
function double(S, keys) { // a second track beside your own, for the price of the first
  const p = me(S), T = S.trade, open = keys.filter(k => S.lines[k]?.includes(S.turn) && !T.twice[of(k, S.turn)]), c = sum(open.map(k => lengthOf(S, k))); if (!open.length) return 'There is no single track of yours there.';
  if (c > p.coins) return 'That costs ' + c + ', and you have ' + p.coins + '.'; p.coins -= c; for (const k of open) T.twice[of(k, S.turn)] = 1; say(S, S.turn, 'lays double track for ' + c); return '';
}
function fare(S, v) { if (!TUNE.fares[v]) return 'There are three fares.'; me(S).fare = v; return ''; }
const canBorrow = S => S.trade.lap || S.trade.lent ? 0 : Math.min(loanSize(S), credit(S)); // once a turn, and not in the opening
const loanSize = S => links(S, TUNE.loan), credit = (S, p = me(S)) => Math.max(0, TUNE.loans * loanSize(S) - p.debt);
function borrow(S) { if (S.trade.lap) return 'The bank opens after the opening.'; if (S.trade.lent) return 'The bank lends once a turn.'; const p = me(S), c = Math.min(loanSize(S), credit(S)); if (!c) return 'The bank lends you no more.'; p.coins += c; p.debt += c; S.trade.lent = 1; return ''; }
function repay(S) { const p = me(S), c = Math.min(loanSize(S), p.debt, p.coins); if (!p.debt) return 'You have no debt.'; if (c <= 0) return 'You have no money to pay with.'; p.coins -= c; p.debt -= c; return ''; }
const ownLength = (S, i) => { let c = 0; for (const k in S.lines) if (S.lines[k].includes(i)) c += lengthOf(S, k); for (const f in S.ferries) if (S.ferries[f] === i) c += ferryLength(S.map, f); return c; };
const trainPrice = (S, p = me(S)) => Math.round((links(S, 1) + ownLength(S, S.players.indexOf(p)) * TUNE.speed) * (1 + p.trains) / 2); // faster trains for a whole network: the larger, the dearer
function buyTrain(S) { const p = me(S), c = trainPrice(S); if (p.trains >= TUNE.trains) return 'Your trains are as fast as they get.'; if (c > p.coins) return 'That costs ' + c + ', and you have ' + p.coins + '.'; p.coins -= c; p.trains++; say(S, S.turn, 'buys faster trains for ' + c); return ''; }
function endTurn(S) {
  if (over(S)) return 'The game is over.'; const T = S.trade, n = S.players.length;
  T.lent = 0; if (++S.acted < n) { S.turn = T.order[S.acted]; return ''; }
  if (T.lap) { S.acted = 0; if (T.lap < TUNE.laps) { T.lap++; T.order.reverse(); S.players.forEach(p => { p.coins += part(S); }); S.turn = T.order[0]; return ''; } T.lap = 0; T.order.reverse(); S.turn = T.order[0]; return ''; }
  const F = flows(S); T.last = { income: F.income.map(Math.round), upkeep: F.upkeep.map(Math.round), served: F.served };
  S.players.forEach((p, i) => { p.got = T.last.income[i] - T.last.upkeep[i] - (p.debt && Math.max(1, Math.round(p.debt * TUNE.interest))); p.coins += p.got; if (p.coins < 0) { p.debt -= p.coins; p.coins = 0; } p.worth.push(worth(p)); }); // who cannot pay owes more
  T.first ||= [...T.pull]; T.pull = T.pull.map((x, i) => Math.max(x, +Math.min(T.first[i] * TUNE.limit, x * (1 + TUNE.served * F.share[i])).toFixed(3)));
  if (S.round < T.rounds) { // some cities boom, the likelier the worse they are served: there is always somewhere new to build
    T.booms = []; const left = T.pull.map((_, i) => i); for (let k = Math.ceil(T.pull.length / TUNE.boom); k > 0; k--) { const w = left.map(c => 1.1 - F.share[c]); let x = rand(S) * sum(w), q = 0; while (q < left.length - 1 && (x -= w[q]) > 0) q++; const [c] = left.splice(q, 1); T.pull[c] = +(T.pull[c] * TUNE.grow).toFixed(3); T.booms.push(c); }
  }
  S.acted = 0; if (S.round >= T.rounds) { S.phase = 'over'; S.winner = S.players.map((_, i) => i).sort((a, b) => worth(S.players[b]) - worth(S.players[a]) || a - b)[0]; say(S, S.winner, 'wins with ' + worth(S.players[S.winner])); return ''; }
  S.round++; if (TUNE.poor) T.order.sort((a, b) => worth(S.players[a]) - worth(S.players[b]) || a - b); else T.order.push(T.order.shift()); S.turn = T.order[0]; return ''; // the poorest begins
}

// ---------- the travellers ----------
const wanted = new WeakMap(); // worked out once for each round: the list of pulls is a new one after every round
function wants(S) { const n = S.trade.pull.length; let w = wanted.get(S.trade.pull); if (!w) { wanted.set(S.trade.pull, w = { n, of: new Float64Array(n * n), city: new Float64Array(n), all: 0 }); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = wantOf(S, i, j); w.of[i * n + j] = w.of[j * n + i] = x; w.all += x; w.city[i] += x; w.city[j] += x; } } return w; }
const want = (S, i, j) => wants(S).of[i * S.trade.pull.length + j]; // what the people between two cities would pay in a round for a straight way at the usual fare
const wantOf = (S, i, j) => { const f = facts(S.map), d = f.best[i * f.n + j]; return d === Infinity ? 0 : TUNE.pay * S.trade.busy * f.link * S.trade.pull[i] * S.trade.pull[j] * Math.min(1.5, (f.link / d) ** TUNE.fall); };
const riders = r => Math.max(0, Math.min(1.6, (TUNE.most - r) / (TUNE.most - 1))); // how many still travel when a trip feels r times the straight way
function stretches(S, p, extra) { // a player's lines (and an extra way, not built yet) from city or junction to the next: [{ a, b, len, keys }], and ferries: [{ a, b, len, ferry }]
  const f = facts(S.map), at = new Map(), done = new Set(), out = [], ports = new Set(), sea = i => { const q = S.map.ferries[i].path, a = q[0], b = q.at(-1); ports.add(a).add(b); out.push({ a, b, len: ferryLength(S.map, i), keys: [], ferry: +i }); }, line = (k, a, b) => { const e = { k, a, b, len: R.trackCost(S.map, a, b, COST) }; for (const h of [a, b]) { const l = at.get(h); if (l) l.push(e); else at.set(h, [e]); } };
  for (const i in S.ferries) if (S.ferries[i] === p) sea(i); if (extra) { extra.ferries.forEach(sea); for (const [a, b] of extra.laid) line(key(a, b), a, b); }
  for (const k in S.lines) if (S.lines[k].includes(p)) { const i = k.indexOf('_'); line(k, +k.slice(0, i), +k.slice(i + 1)); }
  const stop = h => f.city[h] >= 0 || at.get(h).length !== 2 || ports.has(h);
  for (const [h, es] of at) if (stop(h)) for (let e of es) { if (done.has(e)) continue; const keys = []; let u = h, len = 0; for (;;) { done.add(e); keys.push(e.k); len += e.len; u = u === e.a ? e.b : e.a; if (stop(u)) break; const t = at.get(u); e = t[0] === e ? t[1] : t[0]; } if (u !== h) out.push({ a: h, b: u, len, keys }); }
  return out;
}
// How a trip feels: its length, partly by the fare, and longer for every city where the train stops, for every change to another company, and on crowded track.
// Faster trains and lines that have run for some rounds feel shorter. People pay by the straight distance, whatever way they go, and the companies share
// that by length. They choose in waves, each knowing how full the lines have become, so that they spread over ways that are about as good.
function linesOf(S, p, extra) { // a player's stretches as the travellers find them, with their upkeep
  const U = TUNE, T = S.trade, year = k => Math.min(U.years, S.round - (T.since[of(k, p)] ?? S.round));
  return stretches(S, p, extra).map(q => { let old = 0, twice = 0, both = 0; for (const k of q.keys) { old += year(k); if (T.twice[of(k, p)]) { both++; twice += lengthOf(S, k); } } const z = q.keys.length; return { ...q, p, room: U.room * (z && both === z ? U.double : 1), old: 1 - U.regular * (z ? old / z : 0), up: U.upkeep * (q.len + twice), sum: 0 }; });
}
// The network that people travel on: each hex has a node for each company there, so that changing is a step of its own. In flat arrays, because it is searched thousands of times in a bot's turn.
function netOf(S, parts, feels) {
  const f = facts(S.map), id = new Map(), hex = [], edges = parts.flat(), E = edges.length, A = new Int32Array(E), B = new Int32Array(E), at = new Map();
  const node = (h, p) => { const k = h * 32 + p; let i = id.get(k); if (i === undefined) { id.set(k, i = hex.length); hex.push(h); const c = f.city[h]; if (c >= 0) { if (!at.has(c)) at.set(c, []); at.get(c).push(i); } } return i; };
  edges.forEach((e, i) => { A[i] = node(e.a, e.p); B[i] = node(e.b, e.p); });
  const N = hex.length, first = new Int32Array(N + 1), to = new Int32Array(2 * E), via = new Int32Array(2 * E); for (let i = 0; i < E; i++) { first[A[i] + 1]++; first[B[i] + 1]++; } for (let v = 0; v < N; v++) first[v + 1] += first[v];
  { const q = first.slice(); for (let i = 0; i < E; i++) { to[q[A[i]]] = B[i]; via[q[A[i]]++] = i; to[q[B[i]]] = A[i]; via[q[B[i]]++] = i; } }
  return { N, edges, first, to, via, id, at, feels, city: Int32Array.from(hex, h => f.city[h]), end: Uint8Array.from(hex, h => f.abroad[h]), len: Float64Array.from(edges, e => e.len), cost: new Float64Array(E), stop: TUNE.stop * f.link, change: TUNE.change * f.link,
    d: new Float64Array(N), long: new Float64Array(N), from: new Int32Array(N), by: new Int32Array(N), heap: new Int32Array(N + 1), place: new Int32Array(N), order: new Int32Array(N), rank: f.rank, got: new Int32Array(f.n) };
}
const feelOf = (e, feels) => { const q = e.sum / e.room; return e.len * feels[e.p] * e.old * (1 + Math.min(TUNE.worst, TUNE.crowd * q * q)); };
function search(M, i, starts, need = 0) { // the shortest trips from city i (or from nowhere: -1), in d, long, from and by. starts: [[node, how it feels to get there, length]]; the answer: how many nodes, in the order they are reached. need: stop after so many cities of a higher rank; got: the node where each was reached first
  const { d, long, from, by, heap, place, order, first, to, via, cost, len, city, end, at, stop, change, rank, got } = M, own = i < 0 ? -1 : rank[i]; let size = 0, done = 0; d.fill(Infinity); place.fill(-1); got.fill(-1);
  const up = v => { let x = place[v]; if (x < 0) x = size++; const c = d[v]; while (x) { const y = x - 1 >> 1, u = heap[y]; if (d[u] <= c) break; heap[x] = u; place[u] = x; x = y; } heap[x] = v; place[v] = x; };
  for (const [v, c, l] of starts) if (c < d[v]) { d[v] = c; long[v] = l; from[v] = -1; up(v); }
  while (size) {
    const u = heap[0], z = heap[--size]; if (size) { const c = d[z]; let x = 0; for (;;) { let q = 2 * x + 1; if (q >= size) break; if (q + 1 < size && d[heap[q + 1]] < d[heap[q]]) q++; const v = heap[q]; if (d[v] >= c) break; heap[x] = v; place[v] = x; x = q; } heap[x] = z; place[z] = x; }
    order[done++] = u; const c = d[u], t = city[u], on = t >= 0 && t !== i; if (from[u] >= 0) long[u] = long[from[u]] + (by[u] >= 0 ? len[by[u]] : 0); if (on && got[t] < 0) { got[t] = u; if (need && rank[t] > own && !--need) break; } if (on && end[u]) continue; const c1 = (on ? c + stop : c) + 1e-9;
    for (let q = first[u], z = first[u + 1]; q < z; q++) { const v = to[q], x = c1 + cost[via[q]]; if (x < d[v]) { d[v] = x - 1e-9; from[v] = u; by[v] = via[q]; up(v); } }
    if (on) { const all = at.get(t); if (all.length > 1) for (const v of all) if (c + change < d[v] - 1e-9) { d[v] = c + change; from[v] = u; by[v] = -1; up(v); } }
  }
  return done;
}
// o: { fares, fast, waves, quick, from, changed, extra, pairs }. from: an earlier answer, to start from how full its lines were; changed: the only player whose lines are others since then, and extra: a way of theirs to count as built.
// quick: without feel, share and full. pairs: a player, for `trial`.
function flows(S, o = {}) { // { income, upkeep, use: { hex side: how many }, full: [{ p, a, b, keys, full, cost }], served, share: [how well each city is served], feel(i, j), parts }
  const U = TUNE, T = S.trade, f = facts(S.map), n = f.n, fares = o.fares || S.players.map(p => U.fares[p.fare]), fast = o.fast || S.players.map(p => p.trains), feels = fares.map((x, i) => (1 - U.price + U.price * x) * U.faster ** (fast[i] - 1)), income = S.players.map(() => 0), upkeep = S.players.map(() => 0);
  const parts = S.players.map((_, p) => { const was = o.from?.parts[p]; if (was && o.changed !== p) return was.map(e => ({ ...e })); const L = linesOf(S, p, o.changed === p ? o.extra : null); if (was) loadFrom(L, was); return L; });
  const M = netOf(S, parts, feels), { N, edges, d, long, from, by, order, cost, city } = M, flow = new Float64Array(N), now = new Float64Array(edges.length), waves = o.waves || (n > 150 ? 3 : U.waves), felt = o.quick ? null : new Float64Array(n * n).fill(Infinity), goes = new Float64Array(n), W = wants(S), cities = [...M.at].sort((a, b) => f.rank[a[0]] - f.rank[b[0]]), P = o.pairs, own = P === undefined ? null : new Float64Array(N), D = own && new Float64Array(n * n).fill(Infinity), mine = own && new Float64Array(n * n); let served = 0;
  for (const e of edges) upkeep[e.p] += e.up;
  for (let wave = 1; wave <= waves; wave++) {
    let went = 0; edges.forEach((e, i) => { cost[i] = feelOf(e, feels); }); now.fill(0);
    for (let a = 0; a < cities.length - 1; a++) { // every pair once: the outermost cities first, so that later searches can stop early
      const [i, starts] = cities[a], done = search(M, i, starts.map(v => [v, 0, 0]), cities.length - 1 - a), row = i * n; flow.fill(0); if (own) for (let x = 0; x < done; x++) { const v = order[x]; own[v] = from[v] < 0 ? 0 : own[from[v]] + (by[v] >= 0 && edges[by[v]].p === P ? edges[by[v]].len : 0); }
      for (let b = a + 1; b < cities.length; b++) { const j = cities[b][0], v = M.got[j]; if (v < 0) continue; const w = W.of[row + j] * riders(d[v] / f.best[row + j]); if (felt && wave === waves) { felt[row + j] = felt[j * n + i] = d[v]; goes[i] += w; goes[j] += w; } if (own) { D[row + j] = D[j * n + i] = d[v]; mine[row + j] = mine[j * n + i] = w * own[v] / long[v]; } flow[v] += w / long[v]; went += w; }
      for (let x = done - 1; x >= 0; x--) { const v = order[x]; if (!flow[v] || from[v] < 0) continue; if (by[v] >= 0) now[by[v]] += flow[v]; flow[from[v]] += flow[v]; } // flow: money for each length of the way, at the usual fare
    }
    edges.forEach((e, i) => { e.sum += (now[i] - e.sum) / wave; }); served += (went - served) / wave;
  }
  for (const e of edges) income[e.p] += e.sum * e.len * fares[e.p]; if (o.quick) return { income, upkeep, parts, M, D, mine, fares };
  const use = {}; for (const e of edges) for (const k of e.keys) use[k] = (use[k] || 0) + e.sum;
  return { income, upkeep, parts, use, served: W.all ? served / W.all : 0, share: Array.from(goes, (x, i) => W.city[i] ? Math.min(1, x / W.city[i]) : 0), feel: (i, j) => felt[i * n + j], M, D, mine, fares,
    full: edges.filter(e => e.keys.some(k => !T.twice[of(k, e.p)])).map(e => ({ p: e.p, a: e.a, b: e.b, keys: e.keys, full: e.sum / e.room, cost: sum(e.keys.map(k => T.twice[of(k, e.p)] ? 0 : lengthOf(S, k))) })).sort((a, b) => b.full - a.full) };
}
function loadFrom(L, was) { // how full lines are, from how full they were
  const load = new Map(); for (const e of was) { if (e.ferry !== undefined) load.set('f' + e.ferry, e.sum); for (const k of e.keys) load.set(k, e.sum); }
  for (const e of L) { const k = e.ferry !== undefined ? 'f' + e.ferry : e.keys.find(k => load.has(k)); e.sum = load.get(k) || 0; }
}
// What a way not built yet would change in a player's income, by the trips that would use it: a few searches from the ends of the new track, not one from every city.
// Q: flows(S, { pairs: p }). The same as counting all travellers once more, but for lines that get a new junction, whose halves are taken to be as they were together.
function trial(S, p, w, Q) {
  const f = facts(S.map), n = f.n, { M, D, mine } = Q, fresh = new Set(w.laid.map(([a, b]) => key(a, b))), sea = new Set(w.ferries.map(Number)), L = linesOf(S, p, w); loadFrom(L, Q.parts[p]);
  const add = L.filter(e => e.ferry !== undefined ? sea.has(+e.ferry) : e.keys.some(k => fresh.has(k))), ends = [...new Set(add.flatMap(e => [e.a, e.b]))], k = ends.length, W = wants(S), served = new Set(M.at.keys()); if (!k) return 0;
  const pass = ends.map(h => f.city[h] < 0 ? 0 : f.abroad[h] ? Infinity : M.stop), C = Array.from({ length: k }, () => new Float64Array(k).fill(Infinity)), Cl = C.map(() => new Float64Array(k)), Co = C.map(() => new Float64Array(k)), own = new Float64Array(M.N);
  for (const h of ends) if (f.city[h] >= 0) served.add(f.city[h]); const cities = [...served], z = cities.length, reachD = [], reachL = [], reachO = [];
  ends.forEach((h, x) => { // from each end over the network as it is
    const c = f.city[h], v = M.id.get(h * 32 + p), starts = [], first = []; if (v !== undefined) starts.push([v, 0, 0]); if (c >= 0) for (const q of M.at.get(c) || []) if (q !== v) starts.push([q, M.change, 0]);
    if (c < 0 && v === undefined) for (const e of Q.parts[p]) { let u = e.a, l = 0; for (const q of e.keys) { const i = q.indexOf('_'), a = +q.slice(0, i), b = +q.slice(i + 1); l += lengthOf(S, q); u = u === a ? b : a; if (u === h) { const cost = feelOf(e, M.feels), i = M.id.get(e.a * 32 + p), j = M.id.get(e.b * 32 + p); starts.push([i, cost * l / e.len, l], [j, cost * (e.len - l) / e.len, e.len - l]); first.push(i, j); break; } } if (starts.length) break; }
    const done = search(M, c, starts), { d, long, from, by, order } = M; for (let y = 0; y < done; y++) { const u = order[y]; own[u] = from[u] < 0 ? long[u] : own[from[u]] + (by[u] >= 0 && M.edges[by[u]].p === p ? M.edges[by[u]].len : 0); }
    const rd = new Float64Array(z).fill(Infinity), rl = new Float64Array(z), ro = new Float64Array(z); cities.forEach((i, y) => { if (i === c) { rd[y] = 0; return; } for (const u of M.at.get(i) || []) if (d[u] + pass[x] < rd[y]) { rd[y] = d[u] + pass[x]; rl[y] = long[u]; ro[y] = own[u]; } }); reachD.push(rd); reachL.push(rl); reachO.push(ro);
    ends.forEach((g, y) => { if (g === h) return; const t = f.city[g], u = M.id.get(g * 32 + p); if (u !== undefined && d[u] < C[x][y]) { C[x][y] = d[u]; Cl[x][y] = long[u]; Co[x][y] = own[u]; } if (t >= 0) for (const q of M.at.get(t) || []) if (d[q] + M.change < C[x][y]) { C[x][y] = d[q] + M.change; Cl[x][y] = long[q]; Co[x][y] = own[q]; } });
  });
  for (const e of add) { const a = ends.indexOf(e.a), b = ends.indexOf(e.b), c = feelOf(e, M.feels); if (c < C[a][b]) { C[a][b] = C[b][a] = c; Cl[a][b] = Cl[b][a] = Co[a][b] = Co[b][a] = e.len; } }
  for (let y = 0; y < k; y++) for (let a = 0; a < k; a++) if (a !== y) for (let b = 0; b < k; b++) if (b !== a && b !== y) { const c = C[a][y] + pass[y] + C[y][b]; if (c < C[a][b]) { C[a][b] = c; Cl[a][b] = Cl[a][y] + Cl[y][b]; Co[a][b] = Co[a][y] + Co[y][b]; } }
  let more = 0; const gd = new Float64Array(k), gx = new Int32Array(k);
  for (let i = 0; i < z; i++) {
    let any = false; for (let y = 0; y < k; y++) { gd[y] = Infinity; for (let x = 0; x < k; x++) if (x !== y) { const c = reachD[x][i] + C[x][y]; if (c < gd[y]) { gd[y] = c; gx[y] = x; any = true; } } } if (!any) continue;
    const row = cities[i] * n; for (let j = 0; j < z; j++) { if (j === i) continue; let b = Infinity, y = -1; for (let q = 0; q < k; q++) { const c = gd[q] + reachD[q][j]; if (c < b) { b = c; y = q; } } const at = row + cities[j]; if (y < 0 || b >= D[at] - 1e-9) continue;
      const x = gx[y], long = reachL[x][i] + Cl[x][y] + reachL[y][j]; more += (W.of[at] * riders(b / f.best[at]) * (reachO[x][i] + Co[x][y] + reachO[y][j]) / long - mine[at]) / 2; } // both ways round come by: half each
  }
  return more * Q.fares[p];
}

// ---------- ideas: what is worth building. The panel shows them, and the bots choose from them ----------
const networkOf = (S, p) => { // the cities a player's own track and ferries reach, in groups
  const f = facts(S.map), up = new Map(), find = x => { let r = x; while (up.get(r) !== r) r = up.get(r); while (up.get(x) !== r) { const y = up.get(x); up.set(x, r); x = y; } return r; }, join = (a, b) => { for (const x of [a, b]) if (!up.has(x)) up.set(x, x); up.set(find(a), find(b)); };
  for (const k in S.lines) if (S.lines[k].includes(p)) join(...k.split('_').map(Number)); for (const i in S.ferries) if (S.ferries[i] === p) join(S.map.ferries[i].path[0], S.map.ferries[i].path.at(-1));
  const g = new Map(); for (const h of up.keys()) if (f.city[h] >= 0) { const r = find(h); if (!g.has(r)) g.set(r, []); g.get(r).push(f.city[h]); } return [...g.values()].sort((a, b) => b.length - a.length);
};
function ideas(S, most = 12, F = flows(S, { pairs: S.turn }), purse = Infinity) { // [{ from, to, way, gain, ... }], best first. gain: what it should bring until the end, less what it costs now
  const p = S.turn, left = S.trade.rounds - S.round + 1, f = facts(S.map), out = [];
  const mine = networkOf(S, p).flat(), has = new Set(mine), big = f.n > 150, copy = TUNE.copy === p;
  // what a pair of cities is worth to a new line: little where people travel well already, all of it where they cannot
  const open = (i, j) => { const x = F.feel(i, j), D = f.best[i * f.n + j]; return want(S, i, j) * (x === Infinity ? copy ? .3 : 1 : copy ? 2.5 : Math.min(.8, Math.max(.1, (x / D - .8) * .6))); };
  // from the own network to a city outside it, a short cut inside it, or a new start between any two cities: whoever is hemmed in goes elsewhere
  const busy = [...f.size.keys()].sort((a, b) => S.trade.pull[b] - S.trade.pull[a]).slice(0, big ? 25 : 40), starts = [...new Set([...mine, ...busy])], tried = new Map();
  for (const a of starts) for (let b = 0; b < f.n; b++) { const d = f.best[a * f.n + b]; if (b === a || d > 5 * f.link) continue; const from = has.has(a), inside = from && has.has(b), apart = !from && !has.has(b); if (inside && b < a || !from && has.has(b)) continue;
    let v = open(a, b) * (inside ? .8 : 1); if (inside) { if (F.feel(a, b) < 1.15 * d) continue; } else for (const j of apart ? busy : mine) if (j !== a && j !== b && (apart || f.best[b * f.n + j] < 6 * f.link)) v += open(b, j) * (apart ? .12 : .6);
    const q = v / (d + f.link / 2), k = inside || apart ? a + '-' + b : b, was = tried.get(k); if (!was || q > was.q) tried.set(k, { from: a, to: b, v, q, inside, apart }); }
  const all = [...tried.values()].sort((a, b) => b.q - a.q), few = big ? 2 : Math.ceil(most / 3), best = [...all.filter(t => !t.inside && !t.apart).slice(0, few * 2), ...all.filter(t => t.inside).slice(0, few), ...all.filter(t => t.apart).slice(0, mine.length ? few : few * 3)];
  // first every way there, then only the most promising ones are tried out on the travellers
  const ways = new Map(), tries = [], G0 = ground(S, p), far = Math.min(purse, Math.max(S.players[p].coins + loanSize(S), 9 * f.link)) + 1; for (const t of best) for (const direct of t.inside ? [true] : big ? [false] : [false, true]) {
    const k = t.from + ',' + direct; let g = ways.get(k); if (!g) ways.set(k, g = reach(S, p, S.map.towns[t.from].at, direct, G0, far)); const w = wayTo(S, g, S.map.towns[t.to].at); if (!w || !w.build || w.build > purse || direct && !t.inside && tries.at(-1)?.t === t && tries.at(-1).w.build === w.build) continue;
    tries.push({ t, w, direct, q: t.v / (w.build + f.link / 2) });
  }
  for (const { t, w, direct } of tries.sort((a, b) => b.q - a.q).slice(0, most)) {
    const more = trial(S, p, w, F) - (w.build - sum(Object.values(w.cross))) * TUNE.upkeep, each = more + .25 * Math.max(0, t.v * .8 - w.build * TUNE.upkeep - more) * !t.inside; out.push({ from: t.from, to: t.to, direct, way: w, more, each, gain: each * left - w.build });
  }
  return out.sort((a, b) => b.gain / (b.way.build + f.link) - a.gain / (a.way.build + f.link));
}

// ---------- the bot: buys the best idea it can afford, as long as it should pay ----------
function botTurn(S) {
  const T = S.trade, p = me(S), i = S.turn, left = T.rounds - S.round + 1, spend = c => { while (p.coins < c && canBorrow(S)) if (borrow(S)) break; return p.coins >= c; }, big = facts(S.map).n > 150;
  let F = flows(S, { pairs: i, waves: 3 }); const guess = o => flows(S, { from: F, waves: 2, quick: true, ...o }).income[i], again = changed => { F = flows(S, { from: F, changed, waves: 2, pairs: i }); as = null; }, same = () => as ??= guess({}); let as = null; // same: as things are, for comparing
  for (let k = 0; k < (big ? 2 : 5) && left > 2 && (p.coins > 1 || canBorrow(S)); k++) { const none = !networkOf(S, i).length, x = ideas(S, 9, F, p.coins + canBorrow(S)).filter(x => (none ? x.each > 0 : x.gain > x.way.build * .15) && x.way.build <= p.coins + canBorrow(S))[0]; if (!x || !none && x.way.build > p.coins && x.each * left < x.way.build * 1.6 || !spend(x.way.build)) break; build(S, x.way); again(i); say(S, i, `builds ${x.direct ? 'a direct line ' : ''}from ${name(S, x.from)} to ${name(S, x.to)} for ${x.way.build}`); }
  if (F.income[i] && (S.round % 2 === 1 || F.income[i] < (T.last?.income[i] || 0) * .8)) { const now = S.players.map(q => TUNE.fares[q.fare]), v = TUNE.fares.map(x => guess({ fares: now.map((y, q) => q === i ? x : y) })), k = TUNE.copy === i ? 0 : v.indexOf(Math.max(...v)); if (k !== p.fare) { p.fare = k; say(S, i, 'now asks ' + ['low', 'usual', 'high'][k] + ' fares'); again(); } }
  for (let k = 0; k < 3; k++) { const x = F.full.find(x => x.p === i && x.full > .8 && x.cost <= p.coins); if (!x) break; const more = flows({ ...S, trade: { ...T, twice: { ...T.twice, ...Object.fromEntries(x.keys.map(e => [of(e, i), 1])) } } }, { from: F, changed: i, waves: 2, quick: true }).income[i] - same(); if ((more - x.cost * TUNE.upkeep) * left < x.cost * 1.2) break; double(S, x.keys); again(i); }
  if (p.trains < TUNE.trains && p.coins >= trainPrice(S) && (guess({ fast: S.players.map((q, k) => q.trains + (k === i)) }) - same()) * left > trainPrice(S) * 1.2) buyTrain(S);
  while (p.debt && p.coins > T.link * 2.5 && !repay(S)); if (left === 1) while (p.debt && !repay(S));
  return endTurn(S);
}
const check = S => { const T = S.trade, n = S.map.towns.length; for (const o of [T?.twice, T?.since]) for (const k in o || {}) if (!k.includes(':')) { if (S.lines[k]) o[of(k, S.lines[k][0])] = o[k]; delete o[k]; } // saved when each stretch had one owner
  // a saved game that fits its map
  return !!T && T.rounds > 0 && T.link > 0 && Array.isArray(T.order) && T.order.length === S.players.length && T.order.every(i => S.players[i]) && T.busy > 0 && Array.isArray(T.pull) && T.pull.length === n && T.pull.every(x => x > 0) && !!T.twice && !!T.since && S.players.every(p => [p.coins, p.debt, p.trains].every(Number.isFinite) && TUNE.fares[p.fare] > 0 && Array.isArray(p.worth)); };
root.Trade = { TUNE, newTrade, facts, reach, wayTo, plan, withWay, draw, erase, ferry, build, double, fare, borrow, repay, credit, trial, canBorrow, part, joined, lanes, suggested, loanSize, buyTrain, trainPrice, endTurn, want, flows, networkOf, ideas, botTurn, worth, check, over };
})(globalThis);
