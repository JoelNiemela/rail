// node rail.test.js          rules, then bot games (about 20 s)
// node rail.test.js rules    only the rules
// node rail.test.js 2|3|4    only bot games with that many players, to run side by side
require('./engine.js'); require('./rail.js');
const assert = require('assert'), R = globalThis.Rail, P = R.PRESETS.find(p => p.mode === 'rail'), arg = process.argv[2];
function rules() {
  // the map: every number from 11 to 66 once, the published starting cities
  const nos = P.map.towns.flatMap(t => t.nos).sort(); assert.equal(nos.length, 36); assert.equal(new Set(nos).size, 36);
  assert.deepEqual(P.map.starts.map(i => R.townName(P.map, i)), ['Chicago', 'Milwaukee', 'Memphis', 'New Orleans']);
  // a strip: city, plain x3, mountain x2, plain, city; and a second row of plains
  const mk = (n = 2, more = {}) => {
    const m = R.blankMap(8, 6); m.t = '....MM..' + m.t.slice(8); m.rivers = ['1_2', '4_5']; m.towns = [{ at: 0, name: 'A', nos: [11] }, { at: 7, name: 'B', nos: [12] }, { at: 40, name: 'C', nos: [13] }, { at: 47, name: 'D', nos: [14] }];
    const S = R.newGame(m, { mode: 'rail', bots: Array(n).fill(false), rules: { leave: 0, ...more } }); return S;
  };
  let S = mk(); assert.equal(S.players[0].coins, 20);
  assert.equal(R.chooseHome(S, 0), ''); assert.equal(R.chooseHome(S, 0), ''); // sharing a start is allowed
  assert.equal(S.players[0].coins, 20); // and earns nothing
  // costs, as in the rulebook's examples
  const c = (a, b) => R.inkCost(S.map, a, b, S.rules);
  assert.deepEqual([c(0, 1), c(1, 2), c(3, 4), c(4, 5)], [1, 3, 3, 7]);
  // one roll for everybody, unused points are lost, the start player rotates
  S.force = [5, 0]; assert(R.draw(S, 0, 1)); R.roll(S); assert.deepEqual(S.players.map(p => p.ink), [5, 5]);
  R.draw(S, 0, 1); R.draw(S, 1, 2); assert.equal(S.players[0].ink, 1); assert(R.draw(S, 4, 3)); R.endTurn(S); assert.equal(S.players[0].ink, 0);
  // alongside: leaving a city costs 2 for the half hex outside it and 1 to join; a whole hex further on costs 5
  assert.equal(S.turn, 1); R.draw(S, 0, 1); assert.deepEqual(S.players.map(p => p.coins), [23, 17]);
  R.draw(S, 1, 2); assert.deepEqual(S.players.map(p => p.coins), [28, 12]);
  R.endTurn(S); assert.equal(S.turn, 1); assert.equal(S.phase, 'roll');
  // crossing costs 1, once
  S = mk(); R.chooseHome(S, 0); R.chooseHome(S, 40); S.lines = { '8_16': [0], '16_24': [0], '0_8': [0], '32_40': [1], '24_32': [1] }; S.force = [6, 0]; R.roll(S); R.endTurn(S);
  assert.equal(R.draw(S, 24, 25), ''); assert.equal(S.players[1].coins, 20); assert.equal(R.draw(S, 24, 17), ''); assert.equal(R.draw(S, 17, 16), ''); assert.equal(S.players[1].coins, 19);
  // first to a city, and no building abroad
  S = mk(); R.chooseHome(S, 0); R.chooseHome(S, 7); S.lines = { '0_8': [0], '8_16': [0], '16_24': [0], '24_32': [0] }; S.force = [6, 0]; R.roll(S);
  R.draw(S, 32, 40); assert.equal(S.players[0].coins, 26); S.map.abroad = [[33, 33]]; S.map = R.cloneMap(S.map); assert.match(R.draw(S, 32, 33), /abroad/);
  // races: a straight line of 0..7 owned by both
  const race = (n, rules, lines) => { const S = mk(n, rules); for (let i = 0; i < n; i++) R.chooseHome(S, 0); S.lines = lines; S.linked = { 0: 0, 7: 0, 40: 0, 47: 0 }; S.phase = 'enter'; S.ran = 1;
    S.race = { from: 0, to: 7, nos: [11, 12], order: S.players.map((_, i) => i), i: 0, run: [], round: 0, fin: [] }; S.turn = 0; return S; };
  const line = who => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => [i + '_' + (i + 1), who(i)]));
  S = race(2, { races: 1 }, line(i => i < 5 ? [0] : [1]));
  let r = R.routes(S, 0); assert.equal(r.length, 1); assert.equal(r[0].moves, 8); assert.deepEqual(r[0].fees, { 1: 2 }); // 7 hexes and one climb
  assert.deepEqual(R.routes(S, 1)[0].fees, { 0: 5 });
  assert(R.enter(S, [0, 1, 2])); assert.equal(R.enter(S, r[0].path), ''); assert.deepEqual(S.players.map(p => p.coins), [18, 22]);
  R.enter(S, null); assert.equal(S.phase, 'over'); assert.deepEqual(S.players.map(p => p.coins), [38, 22]); // alone: the prize is automatic
  assert.equal(R.routes(race(2, {}, line(() => [1])), 0).length, 0); // needs some track of your own
  assert.equal(R.routes(race(2, { runFeeCap: 4 }, line(i => i < 5 ? [0] : [1])), 1).length, 0); // the most one rival may be paid
  // stopping at the foot of a mountain, then arriving; a tie shares both prizes
  S = race(2, { races: 1 }, line(() => [0, 1])); R.enter(S, R.routes(S)[0].path); R.enter(S, R.routes(S)[0].path); assert.equal(S.phase, 'run');
  S.force = [4, 0]; R.runRoll(S); assert.equal(S.players[0].at, 3); assert.equal(S.race.run[0].half, 1); R.runRoll(S);
  S.force = [6, 0]; R.runRoll(S); assert.equal(S.phase, 'run'); R.runRoll(S); assert.deepEqual(S.players.map(p => p.coins), [35, 35]);
  // same round, more moves to spare wins
  S = race(2, { races: 1 }, line(() => [0, 1])); R.enter(S, R.routes(S)[0].path); R.enter(S, R.routes(S)[0].path);
  S.force = [4, 0]; R.runRoll(S); R.runRoll(S); S.force = [4, 0]; R.runRoll(S); S.force = [5, 0]; R.runRoll(S); assert.deepEqual(S.players.map(p => p.coins), [30, 40]);
  // three share second place 4, 3, 3 with the poorest ahead
  S = race(4, { races: 1 }, line(() => [0, 1, 2, 3])); S.players.forEach((p, i) => { p.coins = [20, 21, 19, 22][i]; }); for (let i = 0; i < 4; i++) R.enter(S, R.routes(S)[0].path);
  for (const x of S.race.run) { x.k = 6; } for (const p of [3, 1, 0, 2]) { assert.equal(S.turn, p); S.force = [p === 3 ? 6 : 2, 0]; R.runRoll(S); } assert.deepEqual(S.players.map(p => p.coins), [23, 24, 23, 42]);
  // after two races, poorest first, up to 10 coins, paid from the account
  S = race(2, { races: 3 }, line(() => [0, 1])); S.ran = 2; S.players[1].coins = 5; R.enter(S, null); R.enter(S, null);
  assert.equal(S.phase, 'act'); assert.equal(S.turn, 1); assert.equal(S.players[1].ink, 5); assert.equal(R.draw(S, 0, 8), ''); assert.equal(S.players[1].coins, 4); R.endTurn(S); assert.equal(S.players[0].ink, 10);
  // Inkrail's own games are untouched
  const I = R.newGame(R.generate({ seed: 3 }), {}); assert.equal(I.mode, undefined); assert.equal(I.rules.target, 60);
  console.log('rules ok');
}
function play(seed, n) {
  let S = R.newGame(P.map, { mode: 'rail', bots: Array(n).fill(true), seed }), k = 0, start = 0;
  while (S.phase !== 'over') {
    assert(++k < 5000, 'stuck'); R.botStep(S); if (S.ran && !start) { start = k; assert(Object.keys(S.linked).length >= 26); }
    for (const p of S.players) assert(p.coins >= 0 && p.ink >= 0);
    if (k % 150 === 0) S = { ...JSON.parse(JSON.stringify({ ...S, map: 0 })), map: R.checkMap(JSON.parse(JSON.stringify(S.map))) }; // saving anywhere is safe
  }
  assert.equal(S.ran, 18); assert(new Set(S.used).size === S.used.length && S.used.length <= 36);
  for (const e in S.lines) { assert(e.split('_').every(i => !R.isAbroad(S.map, +i) && S.map.t[i] !== '~')); assert.equal(new Set(S.lines[e]).size, S.lines[e].length); }
  return S;
}
if (!+arg) rules();
if (arg !== 'rules') for (const n of +arg ? [+arg] : [2, 3, 4]) { const t = Date.now(), g = [1, 2, 3, 4, 5].map(s => play(s, n)); if (n === 2) assert.equal(JSON.stringify(play(1, 2)), JSON.stringify(g[0])); console.log('ok', n, 'players', g.length, 'games', Date.now() - t, 'ms; building rounds', g.map(x => x.round).join(), 'winning coins', g.map(x => x.players[x.winner].coins).join()); }
