// node trade.test.js [orders|market|passengers] [k/n]: bots play whole games on the maps, and the rules hold. Without arguments: everything.
const assert = require('assert'); for (const f of ['engine', 'bot-styles', 'bots', 'solo', 'maps', 'fan-maps', 'real-maps', 'wip-maps', 'trade']) require('./' + f + '.js');
const R = globalThis.Rail, T = globalThis.Trade, [only, part] = process.argv.slice(2), [k, n] = (part || '0/1').split('/').map(Number), copy = S => { const { map, ...rest } = S; return { ...JSON.parse(JSON.stringify(rest)), map }; };
function sound(S) {
  for (const p of S.players) assert(Number.isInteger(p.coins) && p.coins >= 0 && Number.isInteger(p.debt) && p.debt >= 0 && p.trains <= T.TUNE.trains, S.map.name + ' ' + JSON.stringify(p));
  for (const e in S.lines) { const L = S.lines[e]; assert(L.length && new Set(L).size === L.length && globalThis.Solo.allowed(S.map, ...e.split('_').map(Number)) === ''); }
  assert(T.check(S));
}
function game(map, mode, players, seed, rounds = 0) {
  const S = T.newTrade(map, { mode, bots: Array(players).fill(true), seed, rounds }); let turns = 0, slow = 0; sound(S);
  while (!T.over(S)) { const t = performance.now(); assert.equal(T.botTurn(S), ''); slow = Math.max(slow, performance.now() - t); sound(S); assert(++turns <= S.trade.rounds * players); }
  assert.equal(turns, S.trade.rounds * players); assert(S.players.every(p => T.worth(p) <= T.worth(S.players[S.winner]))); return { S, slow };
}
function rules() {
  const map = R.PRESETS.find(p => p.name === 'Germany').map, at = (S, c) => S.map.towns[c].at;
  { // a rival's track costs rent, which goes to its owner, and nothing appears or vanishes
    const S = T.newTrade(map, { mode: 'orders', bots: [false, false], seed: 3 }), o = S.trade.orders[0]; S.players.forEach(p => { p.coins = 500; }); assert.match(T.MODE.orders.deliver(S, o.id), /no track/);
    assert.equal(T.build(S, T.plan(S, 0, o.from, o.to)), ''); T.endTurn(S); const w = T.plan(S, 1, o.from, o.to), pay = o.pay, [a, b] = S.players.map(p => p.coins); assert.equal(w.build, 0); assert(w.rent[0] > 0);
    assert.equal(T.MODE.orders.deliver(S, o.id), ''); assert.equal(S.players[0].coins, a + w.fee); assert.equal(S.players[1].coins, b + pay - w.fee); assert.match(T.MODE.orders.deliver(S, S.trade.orders[0].id), /trips/);
    const q = S.trade.orders.find(x => x.by < 0), was = q.pay; assert.equal(T.MODE.orders.take(S, q.id), ''); T.endTurn(S); assert.equal(S.round, 2); assert(q.pay < was); assert.equal(S.turn, 1); assert.match(T.MODE.orders.take(S, q.id), /already taken/);
  }
  { // track starts at a city or at track, and costs what it says; loans have a limit
    const S = T.newTrade(map, { mode: 'market', bots: [false, false], seed: 3 }), nb = R.neighbours(S.map), f = T.facts(S.map), lone = S.map.t.split('').findIndex((c, i) => c !== '~' && f.city[i] < 0 && nb[i].every(j => j < 0 || f.city[j] < 0) && nb[i].some(j => j >= 0 && !globalThis.Solo.allowed(S.map, i, j) && f.city[j] < 0)), next = nb[lone].find(j => j >= 0 && !globalThis.Solo.allowed(S.map, lone, j));
    assert.match(T.draw(S, lone, next), /Start from/); const c = at(S, 0), d = nb[c].find(j => j >= 0 && !globalThis.Solo.allowed(S.map, c, j)), had = S.players[0].coins; assert.equal(T.draw(S, c, d), ''); assert.equal(S.players[0].coins, had - R.trackCost(S.map, c, d)); assert.match(T.draw(S, c, d), /already/);
    let k = 0; while (!T.borrow(S)) assert(++k < 20); assert.equal(k, T.TUNE.loans); const j = T.MODE.market.jobs(S)[0], v = j.pay; S.players[0].coins += 500; T.build(S, T.plan(S, 0, j.from, j.to)); assert.equal(T.MODE.market.ship(S, j.from, j.to), ''); assert(T.MODE.market.value(S, j.from, j.to) <= v);
  }
  { // passengers: two companies side by side share the traffic, the dearer one loses it, and all that is paid is received
    const S = T.newTrade(map, { mode: 'passengers', bots: [false, false], seed: 3 }), M = T.MODE.passengers; S.players.forEach(p => { p.coins = 500; }); const w = T.plan(S, 0, 0, 1); T.build(S, w); const one = M.flows(S).income[0]; assert(one > 0);
    for (const [a, b] of w.laid) S.lines[R.key(a, b)].push(1); const two = M.flows(S).income; assert(Math.abs(two[0] - one / 2) < 1e-6 && Math.abs(two[1] - one / 2) < 1e-6); S.players[1].fare = 2; assert(Math.abs(M.flows(S).income[0] - one) < 1e-6 && M.flows(S).income[1] === 0);
    S.players[0].trains = 2; S.players[1].fare = 1; assert.equal(M.flows(S).income[1], 0); assert(M.flows(S).income[0] > one); S.players[0].trains = 1; S.players[1].fare = 0; assert.equal(M.flows(S).income[0], 0); assert.equal(T.erase(S, ...w.laid[0]), ''); assert.match(T.erase(S, ...w.laid[0]), /no track/);
  }
  for (const mode in T.MODES) { // the same seed gives the same game, also when saved and loaded halfway
    const A = T.newTrade(map, { mode, bots: [true, true, true], seed: 9, rounds: 6 }); let B = copy(A); while (!T.over(A)) { T.botTurn(A); B = copy(B); T.botTurn(B); } assert.deepEqual(copy(A), copy(B));
  }
  assert(!T.check({ ...T.newTrade(map, { mode: 'market' }), trade: { mode: 'market', rounds: 5, link: 3 } })); console.log('trade rules ok');
}
if (!only || only === 'rules') rules();
R.PRESETS.forEach((p, i) => { if (i % n !== k || only === 'rules') return; const big = p.map.towns.length > 200;
  for (const mode of only ? [only] : Object.keys(T.MODES)) { const t = performance.now(), { S, slow } = game(p.map, mode, 2 + i % 4, i + 1, big ? 4 : 0); console.log(`ok ${mode} on ${p.name}: ${S.players.map(T.worth).join(' ')}, slowest turn ${slow.toFixed(0)} ms, ${(performance.now() - t).toFixed(0)} ms`); } });
