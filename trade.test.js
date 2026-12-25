// node trade.test.js [rules|play] [k/n]: the rules of Passengers hold, and bots play a whole game on every map. Without arguments: everything.
const assert = require('assert'); for (const f of ['engine', 'bot-styles', 'bots', 'solo', 'maps', 'fan-maps', 'real-maps', 'wip-maps', 'trade']) require('./' + f + '.js');
const R = globalThis.Rail, T = globalThis.Trade, Solo = globalThis.Solo, [only, part] = process.argv.slice(2), [k, n] = (part || '0/1').split('/').map(Number), copy = S => { const { map, ...rest } = S; return { ...JSON.parse(JSON.stringify(rest)), map }; };
const sum = a => a.reduce((x, y) => x + y, 0), near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, a + ' is not ' + b);
function sound(S) {
  for (const p of S.players) assert(Number.isInteger(p.coins) && p.coins >= 0 && Number.isInteger(p.debt) && p.debt >= 0 && p.trains <= T.TUNE.trains, S.map.name + ' ' + JSON.stringify(p));
  for (const e in S.lines) { const L = S.lines[e]; assert(L.length && L.length <= T.lanes(S) && new Set(L).size === L.length && Solo.allowed(S.map, ...e.split('_').map(Number)) === '' && L.every(p => S.trade.since[e + ':' + p] <= S.round)); }
  for (const e in S.trade.twice) { const [k, p] = e.split(':'); assert(S.lines[k].includes(+p)); } assert.deepEqual([...S.trade.order].sort((a, b) => a - b), S.players.map((_, i) => i)); assert(T.check(S));
}
function game(map, players, seed, rounds = 0) {
  const S = T.newTrade(map, { bots: Array(players).fill(true), seed, rounds }), all = (S.trade.rounds + T.TUNE.laps) * players; let turns = 0, slow = 0; sound(S);
  while (!T.over(S)) { const t = performance.now(); assert.equal(T.botTurn(S), ''); slow = Math.max(slow, performance.now() - t); sound(S); assert(++turns <= all); }
  assert.equal(turns, all); assert(S.players.every(p => T.worth(p) <= T.worth(S.players[S.winner]))); return { S, slow };
}
function rules() {
  const map = R.PRESETS.find(p => p.name === 'Germany').map, nb = R.neighbours(map), f = T.facts(map), fresh = (bots = [false, false]) => { const S = T.newTrade(map, { bots, seed: 3 }); S.players.forEach(p => { p.coins = 500; }); return S; };
  { // the opening goes there, back and there again with equal money, without loans; round 1 goes backwards, then the start moves on by one each round
    const S = T.newTrade(map, { bots: [false, false, false], seed: 3 }), seen = [], part = T.part(S); assert.match(T.borrow(S), /after the opening/); for (let i = 0; i < 18; i++) { seen.push(S.turn); T.endTurn(S); }
    assert.equal(seen.join(''), '012' + '210' + '012' + '210' + '102' + '021'); assert.equal(S.round, 4); assert(S.players.every(p => p.coins === 3 * part)); assert.equal(T.borrow(S), ''); assert.match(T.borrow(S), /once a turn/);
  }
  { // track starts at a city or at your own track and costs what it says; a stretch has one owner; who meets a rival's track pays them
    const S = fresh(), free = (a, b) => b >= 0 && !Solo.allowed(map, a, b), lone = [...map.t].findIndex((c, i) => c !== '~' && f.city[i] < 0 && nb[i].some(j => free(i, j) && f.city[j] < 0)), next = nb[lone].find(j => free(lone, j) && f.city[j] < 0); assert.match(T.draw(S, lone, next), /Start from/);
    const w = T.plan(S, 0, 0, 1); assert.equal(T.build(S, w), ''); assert.equal(S.players[0].coins, 500 - w.build); const [a, b] = w.laid[0]; assert.match(T.draw(S, a, b), /already/); { const C = copy(S), c = [0, 1, 2, 3].map(i => { C.players[i] ||= { ...copy(S).players[1] }; C.turn = i; return i ? T.draw(C, a, b) : ''; }); assert.equal(T.lanes(C), 2); assert.deepEqual(c.slice(0, 2), ['', '']); assert.match(c[2], /side by side/); assert.match(c[3], /side by side/); assert.deepEqual(C.lines[R.key(a, b)], [0, 1]); C.turn = 0; assert.equal(T.erase(C, a, b), ''); assert.deepEqual(C.lines[R.key(a, b)], [1]); } assert.deepEqual([2, 3, 4, 5, 9, 10, 16].map(n => T.lanes({ players: Array(n) })), [2, 2, 2, 3, 3, 4, 4]); S.turn = 1; const mid = w.path.slice(1, -1).find(h => f.city[h] < 0 && nb[h].some(j => free(h, j) && !S.lines[R.key(h, j)] && f.city[j] >= 0)) ?? -1;
    if (mid >= 0) { const c = nb[mid].find(j => free(mid, j) && !S.lines[R.key(mid, j)] && f.city[j] >= 0), had = S.players.map(p => p.coins); assert.equal(T.draw(S, c, mid), ''); assert.equal(S.players[0].coins, had[0] + T.TUNE.cross); assert.equal(S.players[1].coins, had[1] - T.TUNE.cross - R.trackCost(map, c, mid)); }
    S.turn = 0; assert.equal(T.erase(S, a, b), ''); assert.match(T.erase(S, a, b), /no track/);
  }
  { // everything travellers pay is received; a direct line beats one with stops; age, faster trains and double track help; high fares lose people
    const S = fresh(), D = (i, j) => f.best[i * f.n + j]; let trip = null; for (let i = 0; i < f.n && !trip; i++) for (let j = i + 1; j < f.n; j++) { const w = T.plan(S, 0, i, j), q = T.plan(S, 0, i, j, true); if (w && q && w.path.some((h, k) => k && k < w.path.length - 1 && f.city[h] >= 0) && q.path.slice(1, -1).every(h => f.city[h] < 0) && q.build < w.build * 1.6) { trip = [i, j]; break; } } assert(trip);
    const [i, j] = trip; T.build(S, T.plan(S, 0, i, j)); const slow = T.flows(S), paid = F => sum(F.income); let owed = 0; for (let x = 0; x < f.n; x++) for (let y = x + 1; y < f.n; y++) if (slow.feel(x, y) < Infinity) owed += T.want(S, x, y); assert(paid(slow) > 0 && paid(slow) <= owed * 1.6 + 1e-6);
    S.turn = 1; assert.equal(T.build(S, T.plan(S, 1, i, j, true)), ''); const both = T.flows(S); assert(both.feel(i, j) < slow.feel(i, j)); assert(both.income[1] > 0);
    const old = copy(S); old.round = 6; assert(T.flows(old).feel(i, j) < both.feel(i, j)); assert(T.flows(S, { fast: [1, 3] }).feel(i, j) < both.feel(i, j)); assert(T.flows(S, { fares: [1, 1.3] }).feel(i, j) > both.feel(i, j)); near(D(i, j), D(j, i));
    S.trade.pull = S.trade.pull.map(x => x * 12); const F = T.flows(S), x = F.full.find(x => x.p === 1), had = S.players[1].coins; assert(x.full > .8); assert.equal(T.double(S, x.keys), ''); assert.equal(S.players[1].coins, had - x.cost); assert(T.flows(S).income[1] > F.income[1]); assert.match(T.double(S, x.keys), /no single/);
  }
  { // looking ahead changes nothing, and the same seed gives the same game, also when saved and loaded halfway
    const S = fresh(), was = JSON.stringify(copy(S)); T.ideas(S); assert.equal(JSON.stringify(copy(S)), was); const A = T.newTrade(map, { bots: [true, true, true], seed: 9, rounds: 5 }); let B = copy(A); while (!T.over(A)) { T.botTurn(A); B = copy(B); T.botTurn(B); } assert.deepEqual(copy(A), copy(B));
  }
  { const S = fresh(), w = T.plan(S, 0, 0, 1); T.build(S, w); const k = R.key(...w.laid[0]); S.trade.since = { [k]: 1 }; S.trade.twice = { [k]: 1 }; assert(T.check(S)); assert.deepEqual(S.trade.twice, { [k + ':0']: 1 }); } // saved when each stretch had one owner
  { const S = copy(fresh()); delete S.trade.order; assert(!T.check(S)); } // saved under older rules
  console.log('passengers rules ok');
}
if (!only || only === 'rules') rules();
if (!only || only === 'play') R.PRESETS.forEach((p, i) => { if (i % n !== k) return; const big = p.map.towns.length > 150, t = performance.now(), { S, slow } = game(p.map, 2 + i % 5, i + 1, big ? 4 : 0); console.log(`ok ${p.name}: ${S.players.map(T.worth).join(' ')}, slowest turn ${slow.toFixed(0)} ms, ${(performance.now() - t).toFixed(0)} ms`); });
