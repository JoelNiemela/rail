// The original rules of Rail / Dampfross / Railway Rivals (David Watts). No DOM. Load after engine.js.
// Follows the English translation of the Dampfross rules. Games with S.mode === 'rail' use these functions; others are untouched.
// Phases: home, then roll and act (building), then enter and run (races), with act again after every second race.
(root => {
const R = root.Rail, { key, neighbours, townAt, townName, rand, say } = R;
const RAIL_RULES = {
  startCoins: 20, linkBonus: 6, plain: 1, mountain: 3, ridge: 2, river: 2,
  joinFee: 1, sideFee: 2, cityFee: 3, leave: 3,
  races: 18, minRun: 3, runFee: 1, runFeeCap: 10, climb: 1, first: 20, second: 10, buildEvery: 2, buildMax: 10
};
const RAIL_TEXT = {
  startCoins: 'Starting money', linkBonus: 'First to a city', plain: 'Track: plain', mountain: 'Track: into or out of mountains', ridge: 'Extra: mountain to mountain', river: 'Extra: river',
  joinFee: 'Fee: joining a rival', sideFee: 'Fee: alongside, per half hex', cityFee: 'Fee: alongside, city to city', leave: 'Cities left when building ends',
  races: 'Number of races', minRun: 'Shortest race, hexes', runFee: 'Fee per hex on rival track', runFeeCap: 'Most paid to one rival per race', climb: 'Extra move: climbing', first: 'First prize', second: 'Second prize', buildEvery: 'Races between building', buildMax: 'Most spent on building then'
};
const me = S => S.players[S.turn];
const d6 = S => S.force[0] || 1 + Math.floor(rand(S) * 6);
const abroad = new WeakMap();
const isAbroad = (m, i) => { let s = abroad.get(m); if (!s) { s = new Set(); for (const [a, b] of m.abroad || []) for (let k = a; k <= b; k++) s.add(k); abroad.set(m, s); } return s.has(i); };
const nos = t => t.nos || [];
const homes = S => S.map.starts?.length ? S.map.starts : S.map.towns.map(t => t.at);
const at = (S, i, pi) => neighbours(S.map)[i].some(j => j >= 0 && S.lines[key(i, j)]?.includes(pi));
const touches = (S, pi, i) => S.players[pi].home === i || at(S, i, pi);
const unlinked = S => S.map.towns.filter(t => S.linked[t.at] === undefined);
const richest = (S, up) => S.players.map((_, i) => i).sort((a, b) => (S.players[b].coins - S.players[a].coins) * (up ? -1 : 1) || a - b);

function newGame(map, { bots = [false, true, true], seed = 1, rules = {} } = {}) {
  const r = { ...RAIL_RULES, ...rules }; r.hill = r.mountain; r.lanes = 9;
  return {
    mode: 'rail', map, rules: r, rng: seed | 0, seed, phase: 'home', turn: 0, round: 1, dice: null, steam: 0, force: [0, 0],
    players: bots.map((bot, i) => ({ name: R.NAMES[i], bot, coins: r.startCoins, ink: 0, home: -1, at: -1, cargo: [], delivered: 0, fees: 0, drawn: 0 })),
    lines: {}, linked: {}, orders: [], final: false, winner: -1, log: [], use: {},
    lead: 0, acted: 0, late: null, ran: 0, used: [], race: null
  };
}

// ---------- building ----------
function chooseHome(S, i) {
  if (S.phase !== 'home') return 'Starting cities are already chosen.';
  if (!townAt(S.map, i)) return 'Pick a city.';
  if (!homes(S).includes(i)) return 'Start in ' + homes(S).map(h => townName(S.map, h)).join(', ').replace(/, ([^,]*)$/, ' or $1') + '.';
  const p = me(S); p.home = p.at = i; S.linked[i] ??= S.turn;
  say(S, S.turn, 'starts in ' + townName(S.map, i));
  if (S.turn + 1 < S.players.length) S.turn++; else { S.turn = S.lead = 0; S.phase = 'roll'; }
  return '';
}
function roll(S) { // one roll is everyone's budget for the round
  if (S.phase !== 'roll') return 'You have already rolled.';
  const v = d6(S); S.dice = [v]; S.acted = 0; S.phase = 'act';
  for (const p of S.players) p.ink = v;
  say(S, S.turn, 'rolled ' + v + ' for everyone');
  return '';
}
function joinFees(S, a, b, pi = S.turn, on = (i, q) => at(S, i, q)) { // [[rival, units]] for drawing from a, already in the network, to b
  const r = S.rules, L = S.lines[key(a, b)] || [], A = townAt(S.map, a), B = townAt(S.map, b), out = [];
  for (let q = 0; q < S.players.length; q++) {
    if (q === pi) continue;
    let f = 0;
    if (!B && on(b, q) && S.players[pi].home !== b && !on(b, pi)) f += r.joinFee;
    if (L.includes(q)) f += A && B ? r.cityFee : r.sideFee * (!A + !B);
    if (f) out.push([q, f]);
  }
  return out;
}
const sum = f => f.reduce((s, x) => s + x[1], 0);
function canDraw(S, a, b, pi = S.turn) {
  if (S.phase !== 'act') return S.phase === 'over' ? 'The game is over.' : S.phase === 'roll' ? 'Roll for this round first.' : 'You cannot build during a race.';
  if (!R.adjacent(S.map, a, b)) return 'Track joins neighbouring hexes.';
  const c = R.inkCost(S.map, a, b, S.rules), p = S.players[pi];
  if (c === Infinity) return 'You cannot build across the sea.';
  if (isAbroad(S.map, a) || isAbroad(S.map, b)) return 'You cannot build abroad.';
  if (S.lines[key(a, b)]?.includes(pi)) return 'You already have track there.';
  const A = touches(S, pi, a), B = touches(S, pi, b);
  if (!A && !B) return 'Build on from your own network.';
  if (c > p.ink) return 'That costs ' + c + ' and you have ' + p.ink + ' left to spend.';
  const f = sum(A ? joinFees(S, a, b, pi) : joinFees(S, b, a, pi));
  if (f + (S.late ? c : 0) > p.coins) return 'That needs ' + (f + (S.late ? c : 0)) + ' coins from your account.';
  return '';
}
function draw(S, a, b) {
  const err = canDraw(S, a, b); if (err) return err;
  if (!touches(S, S.turn, a)) [a, b] = [b, a];
  const p = me(S), c = R.inkCost(S.map, a, b, S.rules), fees = joinFees(S, a, b);
  p.ink -= c; if (S.late) p.coins -= c;
  for (const [q, f] of fees) { p.coins -= f; S.players[q].coins += f; S.players[q].fees += f; }
  if (fees.length) say(S, S.turn, 'paid ' + fees.map(([q, f]) => f + ' to ' + S.players[q].name).join(' and ') + ' for a junction');
  p.drawn++; R.putLine(S, a, b, S.turn);
  if (!S.late && unlinked(S).length <= S.rules.leave) {
    for (const q of S.players) q.ink = 0;
    say(S, S.turn, 'ends the building phase'); S.dice = null; nextRace(S);
  }
  return '';
}
function endTurn(S) {
  if (S.phase !== 'act') return S.phase === 'roll' ? 'Roll for this round first.' : 'Nothing to end now.';
  const n = S.players.length; me(S).ink = 0;
  if (S.late) { S.late.shift(); if (S.late.length) lateTurn(S); else { S.late = null; nextRace(S); } return ''; }
  if (++S.acted < n) { S.turn = (S.turn + 1) % n; return ''; }
  S.round++; S.lead = (S.lead + 1) % n; S.turn = S.lead; S.dice = null; S.phase = 'roll';
  return '';
}
function lateTurn(S) { S.phase = 'act'; S.turn = S.late[0]; me(S).ink = Math.max(0, Math.min(S.rules.buildMax, me(S).coins)); }

// ---------- races ----------
const step = (S, a, b) => 1 + (S.map.t[b] !== '.' && S.map.t[a] === '.' ? S.rules.climb : 0);
function gap(S, a, b) { // hexes along anyone's track
  const d = { [a]: 0 }, q = [a], nb = neighbours(S.map);
  for (const u of q) { if (u === b) return d[u]; for (const v of nb[u]) if (v >= 0 && d[v] === undefined && S.lines[key(u, v)]?.length) { d[v] = d[u] + 1; q.push(v); } }
  return Infinity;
}
function drawStation(S, not) { // two dice, read as tens and ones; rolled again if used up
  const open = S.map.towns.flatMap(t => nos(t).map(n => [n, t.at])).filter(x => !S.used.includes(x[0]) && x[0] !== not);
  return open[Math.floor(rand(S) * open.length)];
}
function nextRace(S) {
  S.race = null;
  for (;;) {
    if (S.ran >= S.rules.races || !drawStation(S)) return finish(S);
    S.ran++;
    const a = drawStation(S), link = i => S.linked[i] !== undefined; let b = null;
    for (let k = 0; k < 300 && !b; k++) { const x = drawStation(S, a[0]); if (!x) break; if (x[1] !== a[1] && !(gap(S, a[1], x[1]) < S.rules.minRun)) b = x; }
    S.used.push(a[0]); if (b) S.used.push(b[0]);
    const T = b && townName(S.map, a[1]) + ' to ' + townName(S.map, b[1]);
    const who = S.turn;
    if (b && link(a[1]) && link(b[1]) && gap(S, a[1], b[1]) < Infinity) {
      S.race = { from: a[1], to: b[1], nos: [a[0], b[0]], order: richest(S), i: 0, run: [], round: 0, fin: [] };
      S.phase = 'enter'; S.turn = S.race.order[0]; S.dice = null;
      say(S, who, 'sees race ' + S.ran + ' called: ' + T); skipIdle(S); 
      if (S.phase !== 'enter' || S.race) return;
      continue;
    }
    say(S, who, 'sees race ' + S.ran + ' cancelled: ' + (b ? T + ' is not connected' : 'no destination left'));
    if (afterRace(S)) return;
  }
}
function afterRace(S) { // true if something other than the next race follows
  if (S.ran >= S.rules.races) { finish(S); return true; }
  if (S.ran % S.rules.buildEvery) return false;
  S.race = null; S.dice = null; S.late = richest(S, true); lateTurn(S); return true;
}
function finish(S) {
  S.phase = 'over'; S.final = true; S.race = null; S.late = null; S.winner = richest(S)[0];
  say(S, S.winner, 'wins with ' + S.players[S.winner].coins + ' coins');
}
function search(S, pi, from, to, w) { // quickest path when a unit of fees counts as w moves
  const nb = neighbours(S.map), D = { [from]: 0 }, P = {}, H = [[0, from]], done = new Set();
  while (H.length) {
    let k = 0; for (let i = 1; i < H.length; i++) if (H[i][0] < H[k][0]) k = i;
    const [d, u] = H[k]; H[k] = H.at(-1); H.pop();
    if (done.has(u)) continue; done.add(u); if (u === to) break;
    for (const v of nb[u]) {
      const L = v >= 0 && S.lines[key(u, v)]; if (!L?.length) continue;
      const x = d + step(S, u, v) + (L.includes(pi) ? 0 : w * S.rules.runFee);
      if (!(D[v] <= x)) { D[v] = x; P[v] = u; H.push([x, v]); }
    }
  }
  if (D[to] === undefined) return null;
  const p = [to]; while (p[0] !== from) p.unshift(P[p[0]]); return p;
}
function price(S, pi, path) { // what a route costs, or null if the rules forbid it
  const q = S.race, r = S.rules, fees = {}; let own = 0, moves = 0;
  if (path[0] !== q.from || path.at(-1) !== q.to) return null;
  for (let i = 1; i < path.length; i++) {
    const L = S.lines[key(path[i - 1], path[i])]; if (!L?.length) return null;
    moves += step(S, path[i - 1], path[i]);
    if (L.includes(pi)) own++; else { const c = [...L].sort((a, b) => (fees[a] || 0) - (fees[b] || 0))[0]; fees[c] = (fees[c] || 0) + r.runFee; }
  }
  const fee = Object.values(fees).reduce((a, b) => a + b, 0);
  return !own || fee > S.players[pi].coins || Object.values(fees).some(f => f > r.runFeeCap) ? null : { path, fees, fee, moves };
}
function routes(S, pi = S.turn, via = -1) { // legal routes on offer, quickest first
  const out = [], q = S.race; if (!q) return out;
  for (const w of [0, .3, .7, 1.5, 4, 50]) {
    let path = via >= 0 && via !== q.from && via !== q.to ? search(S, pi, q.from, via, w) : search(S, pi, q.from, q.to, w);
    if (path && path.at(-1) !== q.to) { const b = search(S, pi, via, q.to, w); path = b && [...path, ...b.slice(1)]; }
    if (!path || out.some(o => o.path.join() === path.join())) continue;
    const o = price(S, pi, path); if (o) out.push(o);
  }
  return out.sort((a, b) => a.moves - b.moves || a.fee - b.fee).filter((o, i, a) => !a.slice(0, i).some(x => x.moves <= o.moves && x.fee <= o.fee));
}
function skipIdle(S) { // pass over anyone with no legal route, then start the race
  const q = S.race;
  while (q.i < q.order.length && !routes(S, q.order[q.i]).length) q.i++;
  if (q.i < q.order.length) { S.turn = q.order[q.i]; return; }
  if (q.run.length < 2) {
    if (q.run.length) prize(S, q.run[0].p, S.rules.first, 'runs alone'); 
    settle(S); return;
  }
  q.run.sort((a, b) => S.players[b.p].coins - S.players[a.p].coins || a.p - b.p);
  for (const x of q.run) S.players[x.p].at = q.from;
  q.i = 0; q.round = 1; S.phase = 'run'; S.turn = q.run[0].p;
}
function enter(S, path) { // path from routes(), or null to sit out
  if (S.phase !== 'enter') return 'No race is open.';
  const q = S.race, p = me(S);
  if (path) {
    const o = price(S, S.turn, path);
    if (!o) return 'That route is not allowed.';
    for (const k in o.fees) { p.coins -= o.fees[k]; S.players[k].coins += o.fees[k]; S.players[k].fees += o.fees[k]; }
    q.run.push({ p: S.turn, path: o.path, k: 0, half: 0, left: -1 });
    say(S, S.turn, 'enters, ' + o.moves + ' moves' + (o.fee ? ', paying ' + Object.entries(o.fees).map(([k, f]) => f + ' to ' + S.players[k].name).join(' and ') : ''));
  } else say(S, S.turn, 'sits out');
  q.i++; skipIdle(S);
  if (!S.race && S.phase === 'enter') nextRace(S);
  return '';
}
function prize(S, pi, n, why) { S.players[pi].coins += n; S.players[pi].delivered += why !== 'comes second'; say(S, pi, why + ', +' + n + ' coins'); }
function settle(S) { S.race = null; S.dice = null; S.phase = 'enter'; afterRace(S); }
function runRoll(S) { // one die moves the train along its declared route
  if (S.phase !== 'run') return 'No race is running.';
  const q = S.race, x = q.run.find(y => y.p === S.turn), v = d6(S), p = me(S); let n = v;
  while (n > 0 && x.k < x.path.length - 1) {
    const c = step(S, x.path[x.k], x.path[x.k + 1]) - x.half;
    if (n < c) { x.half += n; n = 0; break; } // waits on the hex border
    n -= c; x.half = 0; x.k++; const e = key(x.path[x.k - 1], x.path[x.k]); S.use[e] = (S.use[e] || 0) + 1;
  }
  p.at = x.path[x.k]; S.dice = [v];
  if (x.k === x.path.length - 1) { x.left = n; q.fin.push({ p: S.turn, round: q.round, left: n }); }
  say(S, S.turn, 'rolled ' + v + (x.left >= 0 ? ' and arrives in ' + townName(S.map, q.to) + ' with ' + n + ' to spare' : ''));
  const next = q.run.slice(q.i + 1).findIndex(y => y.left < 0);
  if (next >= 0) { q.i += 1 + next; S.turn = q.run[q.i].p; return ''; }
  if (q.fin.length < Math.min(2, q.run.length)) { q.round++; q.i = q.run.findIndex(y => y.left < 0); S.turn = q.run[q.i].p; return ''; }
  // arrivals are ranked by round, then by moves to spare; ties share the prizes
  const rank = f => f.round * 100 - f.left, groups = {}; for (const f of q.fin) (groups[rank(f)] ||= []).push(f.p);
  const g = Object.keys(groups).map(Number).sort((a, b) => a - b).map(k => groups[k]), r = S.rules;
  const share = (ps, pot, why) => { ps.sort((a, b) => S.players[a].coins - S.players[b].coins || a - b).map((pi, i) => [pi, Math.floor(pot / ps.length) + (i < pot % ps.length)]).forEach(([pi, n]) => prize(S, pi, n, why)); };
  if (g[0].length > 1) share(g[0], r.first + r.second, 'ties for first'); else { share(g[0], r.first, 'wins the race'); if (g[1]) share(g[1], r.second, 'comes second'); }
  settle(S); if (S.phase === 'enter' && !S.race) nextRace(S);
  return '';
}

// ---------- bot ----------
function buildPlan(S) { // cheapest worthwhile city to head for, from anywhere on the network
  const pi = S.turn, p = me(S), m = S.map, nb = neighbours(m), n = m.t.length, D = new Float64Array(n).fill(Infinity), C = new Float64Array(n), P = new Int32Array(n).fill(-1), B = [[]];
  const net = S.players.map(() => new Set()); for (const e in S.lines) for (const i of e.split('_')) for (const q of S.lines[e]) net[q].add(+i);
  const on = (i, q) => net[q].has(i);
  const put = (i, d) => { (B[Math.round(d * 2)] ||= []).push(i); };
  for (let i = 0; i < n; i++) if (p.home === i || on(i, pi)) { D[i] = 0; put(i, 0); }
  for (let k = 0; k < B.length; k++) for (const u of B[k] || []) { // costs are whole or half numbers
    if (Math.round(D[u] * 2) !== k) continue;
    for (const v of nb[u]) {
      if (v < 0 || isAbroad(m, v) || S.lines[key(u, v)]?.includes(pi)) continue;
      const c = R.inkCost(m, u, v, S.rules); if (c === Infinity) continue;
      const d = D[u] + c + sum(joinFees(S, u, v, pi, on)) * (S.late ? 1 : .5);
      if (d < D[v]) { D[v] = d; P[v] = u; put(v, d); }
    }
  }
  const goals = [];
  for (const t of m.towns) {
    if (!(D[t.at] > 0 && D[t.at] < Infinity)) continue;
    const fresh = S.linked[t.at] === undefined, v = (fresh ? S.rules.linkBonus + 6 : 5) + 2 * nos(t).length;
    const path = [t.at]; while (P[path[0]] >= 0) path.unshift(P[path[0]]);
    goals.push({ score: v / (D[t.at] + 2), cost: D[t.at], path });
  }
  return goals.sort((a, b) => b.score - a.score);
}
function botBuild(S) {
  const p = me(S), goals = p.ink > 0 ? buildPlan(S) : [];
  for (const g of goals) {
    if (S.late && (g.cost > p.ink || p.coins - g.cost < 12 || S.rules.races - S.ran < 4 || g.score < .8)) continue; // finish what is paid for
    if (!draw(S, g.path[0], g.path[1])) return 'draw';
  }
  endTurn(S); return 'end';
}
function botEnter(S) { // expected prize against fees, judging rivals by their own best route
  const q = S.race, r = S.rules, mine = routes(S);
  const foes = q.order.filter(i => i !== S.turn).map(i => q.run.find(x => x.p === i)?.path.reduce((s, h, k, a) => k ? s + step(S, a[k - 1], h) : 0, 0) ?? (q.order.indexOf(i) > q.i ? routes(S, i)[0]?.moves : undefined)).filter(x => x !== undefined);
  let best = null;
  for (const o of mine) {
    const beat = foes.map(f => 1 / (1 + Math.exp(-(f - o.moves) / (1.2 + Math.sqrt(o.moves) * .55))));
    const all = beat.reduce((a, b) => a * b, 1), one = beat.reduce((s, b, i) => s + beat.reduce((a, c, j) => a * (i === j ? 1 - c : c), 1), 0);
    const ev = r.first * all + r.second * one - o.fee;
    if (!best || ev > best.ev) best = { ev, o };
  }
  enter(S, best && best.ev > 0 ? best.o.path : null); return 'enter';
}
function botStep(S) {
  if (S.phase === 'over') return '';
  if (S.phase === 'home') { const h = homes(S), free = h.filter(i => !S.players.some(p => p.home === i)), a = free.length ? free : h; chooseHome(S, a[Math.floor(rand(S) * a.length)]); return 'home'; }
  if (S.phase === 'roll') { roll(S); return 'roll'; }
  if (S.phase === 'act') return botBuild(S);
  if (S.phase === 'enter') return botEnter(S);
  runRoll(S); return 'run';
}

// ---------- games in this mode use the functions above; every other game keeps the engine's own ----------
const own = { chooseHome, roll, canDraw, draw, endTurn, botStep, reach: () => ({}), drive: () => 'Trains move only in races.', load: () => 'Rail has no orders.', deliver: () => 'Rail has no orders.', addOrder: () => false, assign: () => 'Rail uses one die for building.' };
for (const k in own) { const base = R[k]; R[k] = (S, ...a) => S.mode === 'rail' ? own[k](S, ...a) : base(S, ...a); }
const t0 = R.touches, n0 = R.newGame;
R.touches = (S, pi, i) => S.mode === 'rail' ? touches(S, pi, i) : t0(S, pi, i);
R.newGame = (map, o = {}) => o.mode === 'rail' ? newGame(map, o) : n0(map, o);
Object.assign(R, { RAIL_RULES, RAIL_TEXT, unlinked: S => unlinked(S).length, homes, isAbroad, joinFees, routes, enter, runRoll });
})(globalThis);
