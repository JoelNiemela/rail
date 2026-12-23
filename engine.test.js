// node engine.test.js        all bot games (about 10 s)
// node engine.test.js 2|3|4  only games with that many players, to run side by side
require('./engine.js');
const assert = require('assert'), R = globalThis.Rail;
// maps
for (let s = 1; s <= 40; s++) { const m = R.generate({ seed: s }); assert.deepEqual(R.mapProblems(m, 4), [], 'seed ' + s); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(m))), m); }
// presets: sound maps that survive saving, and keep their own costs
for (const p of R.PRESETS) { assert.deepEqual(R.mapProblems(p.map, 4), [], p.name); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(p.map))), p.map); assert.deepEqual(R.cloneMap(p.map), p.map); }
{ const m = R.PRESETS[0].map, old = { ...R.RULES }; delete old.ridge; assert.equal(R.inkCost(m, 5 * 39 + 5, 5 * 39 + 6, old), 4); } // games saved before ridge existed
assert.throws(() => R.checkMap({ w: 9, h: 9, t: '..' }));
// a hand-made strip: rules by the numbers
const m = R.blankMap(8, 6); m.t = '..^M~' + m.t.slice(5); m.rivers = ['0_1']; m.towns = [{ at: 0, name: 'A' }, { at: 2, name: 'B' }, { at: 47, name: 'C' }];
const S = R.newGame(m, { bots: [false, false] });
assert(R.roll(S)); assert.equal(R.chooseHome(S, 0), ''); assert(R.chooseHome(S, 0)); R.chooseHome(S, 47);
S.force = [6, 2]; R.roll(S); assert(R.draw(S, 0, 1)); R.assign(S, 0);
assert.equal(S.players[0].ink, 6); assert.equal(S.steam, 2);
assert(R.draw(S, 1, 2)); // not connected yet
assert.equal(R.draw(S, 0, 1), ''); assert.equal(S.players[0].ink, 4); // plain + river
assert(R.draw(S, 0, 1)); assert.equal(R.draw(S, 1, 2), ''); assert.equal(S.players[0].ink, 2); assert.equal(S.players[0].coins, 12);
assert(R.draw(S, 2, 3)); // mountain, too dear
assert.equal(R.inkCost(m, 3, 4), Infinity);
S.orders = []; R.addOrder(S, { from: 0, to: 2, pay: 9 });
assert.equal(R.load(S, S.orders[0].id), ''); assert.deepEqual(R.reach(S)[2].path, [1, 2]);
R.drive(S, 1); assert(R.deliver(S, S.players[0].cargo[0].id)); R.drive(S, 2); assert(R.drive(S, 1));
assert.equal(R.deliver(S, S.players[0].cargo[0].id), ''); assert.equal(S.players[0].coins, 21);
R.endTurn(S); R.roll(S); R.assign(S, 0); S.players[1].at = 0;
R.drive(S, 1); assert.equal(S.players[1].coins, 9); assert.equal(S.players[0].coins, 22); // fee
// full bot games always finish, coins and lines stay legal, same seed gives same game
function play(seed, n) {
  const S = R.newGame(R.generate({ seed }), { bots: Array(n).fill(true), seed }); let k = 0;
  while (S.phase !== 'over') { assert(++k < 30000, 'stuck'); R.botStep(S); for (const p of S.players) assert(p.coins >= 0 && p.ink >= 0 && p.cargo.length <= S.rules.capacity); }
  for (const e in S.lines) assert(S.lines[e].length <= S.rules.lanes && new Set(S.lines[e]).size === S.lines[e].length);
  return S;
}
assert.equal(JSON.stringify(play(5, 3)), JSON.stringify(play(5, 3)));
const t = Date.now(); let rounds = [], cap = 0, wins = [0, 0, 0, 0], N = 0;
const only = +process.argv[2];
for (let n = only || 2; n <= (only || 4); n++) for (let s = 1; s <= 20; s++) { const g = play(s, n); rounds.push(g.round); cap += !g.final; wins[g.winner]++; N++; }
console.log('ok', N, 'games', Date.now() - t, 'ms; rounds avg', rounds.reduce((a, b) => a + b) / N, 'min', Math.min(...rounds), 'max', Math.max(...rounds), 'hit cap', cap, 'wins by seat', wins);
