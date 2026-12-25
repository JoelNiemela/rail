// node engine.test.js          rules, then bot games (about 20 s)
// node engine.test.js rules    only the rules
// node engine.test.js 2|3|4    only bot games with that many players, to run side by side

require('./engine.js'); require('./bot-styles.js'); require('./bots.js'); require('./maps.js'); require('./fan-maps.js'); require('./real-maps.js'); require('./solo.js');
if (process.argv[2] === 'rules') require('./wip-maps.js'); // maps in progress must be sound, but play no test games
const assert = require('assert'), R = globalThis.Rail, P = R.PRESETS[0], arg = process.argv[2];
function rules() {
  // the map: every number from 11 to 66 once, the published starting cities
  const nos = P.map.towns.flatMap(t => t.nos).sort(); assert.equal(nos.length, 36); assert.equal(new Set(nos).size, 36);
  assert.deepEqual(P.map.starts.map(i => R.townName(P.map, i)), ['Chicago', 'Milwaukee', 'Memphis', 'New Orleans']);
  // every preset: sound, saveable, station numbers as their scheme allows, every city and start within reach by land or ferry
  assert.deepEqual(R.PRESETS.map(p => p.name).slice(0, 4), ['Western USA', 'South Sweden', 'France and Benelux', 'Germany']); assert(R.PRESETS.length >= 17);
  { // the map picker: every place hangs under Earth and can be drawn, every map is put in a place that exists
    require('./atlas.js'); require('./outline.js'); require('./regions.js'); const { PLACES, MAPS } = globalThis.ATLAS;
    for (const id in PLACES) { const [name, up, o] = PLACES[id]; assert(name && (o.box?.length === 4 || o.iso || o.shape), id); for (const k of (o.shape || '').split(' ').filter(Boolean)) assert(globalThis.REGIONS[k], id + ': no region ' + k); for (const k of (o.iso || '').split(' ').filter(Boolean)) assert(globalThis.OUTLINE[k], id + ': no outline ' + k); let p = id, n = 0; while (p !== 'earth') { p = PLACES[p][1].split(' ')[0]; assert(PLACES[p] && ++n < 12, id + ' is not under Earth'); } for (const u of up.split(' ')) assert(!u || PLACES[u], id); }
    for (const n in MAPS) assert(PLACES[MAPS[n]], n + ': no place ' + MAPS[n]);
    assert.deepEqual(R.PRESETS.filter(p => !p.place).map(p => p.name).filter(n => !MAPS[n]), ['Middle Earth'], 'maps with no place in atlas.js');
  }
  for (const { name, map: m } of R.PRESETS) {
    const a = m.towns.flatMap(t => t.nos), kinds = new Set(a.map(n => n > 1000 ? 's' : n > 100 ? 'c' : 'd')); assert.equal(kinds.size, 1, name);
    if (!m.pairs) assert.equal(new Set(a).size, a.length, name); if (kinds.has('d')) assert.equal(new Set(a).size, 36, name); assert(m.towns.every(t => t.nos.length), name);
    assert.deepEqual(R.mapProblems(m, 4), [], name); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(m))), m, name); assert.deepEqual(R.withStations(m), m, name);
    assert(!m.starts || m.starts.length && m.starts.every(i => R.townAt(m, i) || m.ports.some(p => p.at === i)), name);
    const seen = new Set([m.towns[0].at]), hop = {}; for (const f of m.ferries || []) { (hop[f.path[0]] ||= []).push(f.path.at(-1)); (hop[f.path.at(-1)] ||= []).push(f.path[0]); }
    for (const i of seen) { for (const j of R.neighbours(m)[i]) if (j >= 0 && m.t[j] !== '~' && !R.isAbroad(m, j)) seen.add(j); for (const j of hop[i] || []) seen.add(j); }
    assert.deepEqual(m.towns.filter(t => !seen.has(t.at)).map(t => t.name), [], name); assert((m.starts || []).every(i => seen.has(i)), name);
    for (const q of m.specials?.runs || []) assert(q.to.some(h => seen.has(h) || R.neighbours(m)[h].some(j => seen.has(j))), name + ': ' + q.name);
  }
  assert.deepEqual([24, 102, 211, 312, 413].map(R.stationName), ['24', '♣2', '♦J', '♥Q', '♠K']);
  { const m = R.generate(); assert.deepEqual([m.w, m.h, m.towns.length], [P.map.w, P.map.h, P.map.towns.length]); } // random maps are the size of the USA board
  // a strip: city, plain x3, mountain x2, plain, city; and a second row of plains
  const mk = (n = 2, more = {}) => {
    const m = R.blankMap(8, 6); m.t = '....MM..' + m.t.slice(8); m.rivers = ['1_2', '4_5']; m.towns = [{ at: 0, name: 'A', nos: [11] }, { at: 7, name: 'B', nos: [12] }, { at: 40, name: 'C', nos: [13] }, { at: 47, name: 'D', nos: [14] }];
    const S = R.newGame(m, { bots: Array(n).fill(false), rules: { leave: 0, ...more } }); return S;
  };
  let S = mk(); assert.equal(S.players[0].coins, 20);
  assert.equal(R.chooseHome(S, 0), ''); assert.equal(R.chooseHome(S, 0), ''); // sharing a start is allowed
  assert.equal(S.players[0].coins, 20); // and earns nothing
  // costs, as in the rulebook's examples
  const c = (a, b) => R.trackCost(S.map, a, b, S.rules);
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
  R.draw(S, 32, 40); assert.equal(S.players[0].coins, 26); S.map.abroad = [[33, 34]]; S.map = R.cloneMap(S.map);
  assert.equal(R.draw(S, 32, 33), ''); assert.match(R.draw(S, 33, 34), /border/); assert.match(R.draw(S, 33, 25), /border/); // a line ends on the first hex abroad
  // races: a straight line of 0..7 owned by both
  const race = (n, rules, lines) => { const S = mk(n, rules); for (let i = 0; i < n; i++) R.chooseHome(S, 0); S.lines = lines; S.linked = { 0: 0, 7: 0, 40: 0, 47: 0 }; S.phase = 'enter'; S.ran = 1;
    S.race = { from: 0, to: 7, nos: [11, 12], order: S.players.map((_, i) => i), i: 0, run: [], round: 0, fin: [] }; S.turn = 0; return S; };
  const line = who => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => [i + '_' + (i + 1), who(i)]));
  S = race(2, { races: 1 }, line(i => i < 5 ? [0] : [1]));
  let r = R.routes(S, 0); assert.equal(r.length, 1); assert.equal(r[0].moves, 8); assert.deepEqual(r[0].fees, { 1: 3 }); // 7 hexes and one climb; three hexes of rival track, the half hex too
  assert.deepEqual(R.routes(S, 1)[0].fees, { 0: 6 });
  assert(R.enter(S, [0, 1, 2])); assert.equal(R.enter(S, r[0].path), ''); assert.deepEqual(S.players.map(p => p.coins), [17, 23]);
  R.enter(S, null); assert.equal(S.phase, 'over'); assert.deepEqual(S.players.map(p => p.coins), [37, 23]); // alone: the prize is automatic
  assert.equal(R.routes(race(2, {}, line(() => [1])), 0).length, 0); // needs some track of your own
  assert.equal(R.routes(race(2, { runFeeCap: 4 }, line(i => i < 5 ? [0] : [1])), 1).length, 0); // the most one rival may be paid
  // a longer way round that uses own track is found when the direct line is all a rival's
  S = race(2, {}, { ...line(() => [1]), '0_8': [0], '1_8': [1] }); r = R.routes(S, 0); assert.equal(r.length, 1); assert.equal(r[0].path[1], 8); assert.deepEqual(r[0].fees, { 1: 8 });
  // ferries: bought from the account by whoever has a line at a port, then open to all for a fee
  const sea = (extra = {}) => R.checkMap({ name: 'Strait', w: 8, h: 6, t: '.~~.....' + '.'.repeat(40), rivers: [], towns: [{ at: 0, name: 'A', nos: [11] }, { at: 7, name: 'B', nos: [12] }, { at: 40, name: 'C', nos: [13] }, { at: 47, name: 'D', nos: [14] }], ferries: [{ name: 'A - Mainland', path: [0, 1, 2, 3] }, { name: 'bad', path: [0, 8, 3] }], ports: [[3, 'Landing'], [1, 'Wet']], ...extra });
  let fm = sea(); assert.equal(fm.ferries.length, 1); assert.deepEqual(fm.ports, [{ at: 3, name: 'Landing' }]); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(fm))), fm);
  S = R.newGame(fm, { bots: [false, false], rules: { leave: 0 } }); R.chooseHome(S, 0); R.chooseHome(S, 7); assert.match(R.buyFerry(S, 0), /while building/);
  S.force = [6, 0]; R.roll(S); assert.deepEqual(R.ferriesOnOffer(S), [0]); assert.equal(R.buyFerry(S, 0), ''); assert.equal(S.players[0].coins, 14); assert.equal(S.players[0].ink, 6); assert.match(R.buyFerry(S, 0), /owns/);
  assert.match(R.draw(S, 3, 4), /own network/); R.endTurn(S); assert.match(R.canBuyFerry(S, 0), /owns/); // the far port is no place to build on from
  S.lines = { '3_4': [0], '4_5': [1], '5_6': [1], '6_7': [1] }; S.linked = { 0: 0, 7: 1, 40: 0, 47: 0 }; S.phase = 'enter'; S.ran = 1;
  S.race = { from: 0, to: 7, nos: [11, 12], order: [0, 1], i: 0, run: [], round: 0, fin: [] }; S.turn = 0;
  r = R.routes(S, 0); assert.equal(r[0].moves, 9); assert.deepEqual(r[0].fees, { 1: 4 }); assert.deepEqual(R.routes(S, 1)[0].fees, { 0: 7 }); // 5 for the ferry and two hexes of track
  R.enter(S, r[0].path); R.enter(S, R.routes(S)[0].path); assert.equal(S.phase, 'run');
  S.force = [3, 0]; R.runRoll(S); R.runRoll(S); assert(S.players.every(p => p.at === 2)); R.runRoll(S); R.runRoll(S); assert(S.players.every(p => p.at === 3)); // embarking takes one, a turn begun at sea one, landing one
  // broad rivers cost more to bridge
  fm = R.checkMap({ ...sea(), desert: [[4, 5], [9, 3], 'x'] }); assert.deepEqual(fm.desert, [[4, 5]]); assert.deepEqual([R.trackCost(fm, 4, 5) - R.trackCost(sea(), 4, 5), R.trackCost(fm, 5, 6) - R.trackCost(sea(), 5, 6), R.trackCost(R.cloneMap(fm), 4, 5) - R.trackCost(sea(), 4, 5)], [2, 1, 2]); // desert: one more for each half hex
  fm = R.checkMap({ ...sea(), rivers: ['4_5', '5_6'], wide: ['5_6', '6_7'] }); assert.deepEqual(fm.wide, ['5_6']); assert.deepEqual([R.trackCost(fm, 4, 5), R.trackCost(fm, 5, 6), R.trackCost(fm, 6, 7)], [3, 5, 1]);
  fm = R.checkMap({ ...fm, costs: { river: 1, wide: 3, other: 9 } }); assert.deepEqual(fm.costs, { river: 1, wide: 3 }); assert.deepEqual([R.trackCost(fm, 4, 5), R.trackCost(R.cloneMap(fm), 5, 6)], [2, 4]); // a map may set its own river prices
  // where two ferry routes meet at sea nobody changes ship, and only the owner of the ferry used is paid
  { // A (0) and B (16) in the west, C (7) in the east; the ferries A-C and B-C share hexes 1 to 6. D (40) has track to B
    const x = R.checkMap({ name: 'Crossing', w: 8, h: 6, t: '.~~~~~~.' + '~~~~~~~~' + '.~~~~~~~' + '........'.repeat(3), rivers: [], towns: [{ at: 0, name: 'A', nos: [11] }, { at: 7, name: 'C', nos: [12] }, { at: 16, name: 'B', nos: [13] }, { at: 40, name: 'D', nos: [14] }], ferries: [{ name: 'A - C', path: [0, 1, 2, 3, 4, 5, 6, 7] }, { name: 'B - C', path: [16, 8, 1, 2, 3, 4, 5, 6, 7] }] });
    assert.equal(x.ferries.length, 2); const G = R.newGame(x, { bots: [false, false, false], rules: { leave: 0 } }), race = (from, to) => { G.race = { from, to, order: [0], i: 0, run: [], round: 0, fin: [] }; G.phase = 'enter'; G.turn = 0; };
    G.ferries = { 0: 1, 1: 2 }; for (const p of G.players) p.coins = 50; for (const [a, b] of [[40, 32], [32, 24], [24, 16]]) G.lines[R.key(a, b)] = [0];
    race(40, 7); let q = R.routes(G, 0); assert.equal(q.length, 1); assert.deepEqual(q[0].fees, { 2: G.rules.ferryFee }); assert.equal(q[0].moves, 3 + 8 + 2);
    assert.deepEqual(R.routes(G, 0, 4).map(o => o.path.join()), [q[0].path.join()]); // chosen by way of a hex at sea
    race(40, 0); q = R.routes(G, 0); assert.equal(q.length, 1); assert.deepEqual(q[0].path, [40, 32, 24, 16, 8, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]); // not straight from ship to ship at hex 1
    assert.equal(R.enter(G, [40, 32, 24, 16, 8, 1, 0]), 'That route is not allowed.');
  }
  // on some maps the owner of a ferry may build on from its far port
  S = R.newGame(sea({ ferryBuildOn: true }), { bots: [false, false], rules: { leave: 0 } }); R.chooseHome(S, 0); R.chooseHome(S, 7); S.force = [6, 0]; R.roll(S); assert.match(R.draw(S, 3, 4), /own network/); R.buyFerry(S, 0); assert.equal(R.draw(S, 3, 4), '');
  // special races end anywhere on a list of hexes, and come on top of the usual number
  let seen = 0;
  for (let seed = 1; seed <= 12; seed++) {
    S = R.newGame(sea({ specials: { per: [1, 2], runs: [{ roll: '1', name: 'the North', to: [5, 1] }] } }), { bots: [false, false], seed, rules: { leave: 0 } }); assert.equal(S.rules.races, 19); assert.deepEqual(S.map.specials.runs[0].to, [5]);
    R.chooseHome(S, 0); R.chooseHome(S, 0); S.lines = { ...line(() => [0, 1]) }; delete S.lines['0_1']; delete S.lines['1_2']; delete S.lines['2_3']; Object.assign(S.lines, { '0_8': [0, 1], '8_9': [0, 1], '9_10': [0, 1], '3_10': [0, 1] });
    S.linked = { 0: 0, 7: 0, 40: 0, 47: 0 }; S.phase = 'act'; S.late = [0]; S.ran = 1; R.endTurn(S);
    if (S.race?.name !== 'the North') continue;
    seen++; assert.deepEqual(S.race.tos, [5]); const o = R.routes(S)[0]; assert.equal(o.path.at(-1), 5); const before = S.players[0].coins + S.players[1].coins;
    R.enter(S, o.path); R.enter(S, R.routes(S)[0].path); S.force = [6, 0]; for (let k = 0; k < 6 && S.phase === 'run'; k++) R.runRoll(S);
    assert.equal(S.players[0].coins + S.players[1].coins, before + 30); assert.deepEqual(S.usedRuns, [0]);
  }
  assert(seen > 0);
  // on some maps all start in one city, or all in the others
  S = R.newGame(sea({ starts: [0, 7, 40], soloStart: 0 }), { bots: [false, false, false] }); R.chooseHome(S, 0); assert.match(R.chooseHome(S, 7), /Start in A/); assert.equal(R.chooseHome(S, 0), '');
  S = R.newGame(sea({ starts: [0, 7, 40], soloStart: 0 }), { bots: [false, false, false] }); R.chooseHome(S, 7); assert.match(R.chooseHome(S, 0), /Start in/); assert.equal(R.chooseHome(S, 40), '');
  // maps with very many stations number them 1, 2, 3, ...
  fm = sea(); fm.towns.forEach((t, i) => { t.nos = [1001 + i]; }); assert.deepEqual(R.withStations(R.checkMap(fm)).towns.map(t => t.nos[0]), [1001, 1002, 1003, 1004]); assert.equal(R.stationName(1002), '2');
  // more than 36 cities are too many for two dice: they are numbered 1, 2, 3, ... too, and the game plays to its end
  fm = R.withStations(R.generate({ seed: 3, w: 100, h: 50, sea: 40, towns: 110, rivers: 40 })); assert.equal(fm.towns.length, 110); assert.deepEqual(fm.towns.map(t => t.nos).flat().sort(), Array.from({ length: 110 }, (_, i) => 1001 + i)); assert.equal(new Set(fm.towns.map(t => t.name)).size, 110);
  assert.deepEqual(R.withStations(R.checkMap(JSON.parse(JSON.stringify(fm)))).towns, fm.towns);
  assert.equal(play(1, 6).players.length, 6); // up to six players
  // minor towns share a station number: 3 for the first there, and a race may start or end at either
  fm = sea({ pairs: true }); fm.towns[2].nos = [12]; fm = R.checkMap(fm); assert.deepEqual(R.withStations(fm).towns.map(t => t.nos[0]), [11, 12, 12, 14]);
  S = R.newGame(fm, { bots: [false, false] }); R.chooseHome(S, 0); R.chooseHome(S, 0); S.force = [6, 0]; R.roll(S); S.lines = { '3_4': [0], '4_5': [0], '5_6': [0] }; assert.equal(R.draw(S, 6, 7), ''); assert.equal(S.players[0].coins, 23);
  // Schmidt's rulebook: each player rolls, a last city gets two more rounds, building after a race only from its winnings
  S = mk(2, R.RULESETS.schmidt); assert.equal(S.rules.minRun, 6); R.chooseHome(S, 0); R.chooseHome(S, 7); S.force = [4, 0]; R.roll(S); assert.deepEqual(S.players.map(p => p.ink), [4, 0]);
  R.endTurn(S); assert.equal(S.phase, 'roll'); assert.equal(S.turn, 1); S.force = [2, 0]; R.roll(S); assert.deepEqual(S.players.map(p => p.ink), [0, 2]); R.endTurn(S); assert.equal(S.round, 2); assert.equal(S.turn, 1);
  S.linked = { 0: 0, 7: 1, 40: 0 }; S.lines = { '6_7': [1] }; S.force = [1, 0]; R.roll(S); assert.equal(R.draw(S, 7, 15), ''); assert.equal(S.lastAt, 4); assert.equal(S.phase, 'act');
  for (let k = 0; k < 30 && S.ran === 0; k++) { if (S.phase === 'roll') R.roll(S); R.endTurn(S); } assert.equal(S.round, 5); assert(S.ran > 0);
  S = race(2, { ...R.RULESETS.schmidt, minRun: 3, races: 5 }, line(() => [0, 1])); S.base = [20, 20]; S.players[0].coins = 27; R.enter(S, null); R.enter(S, null); assert.equal(S.phase, 'act'); assert.equal(S.turn, 0); assert.equal(S.players[0].ink, 7); assert.deepEqual(S.late, [0]);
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
  // drawn and generated maps: sound, survive saving, and every station number belongs to one city
  const full = m => { const a = m.towns.flatMap(t => t.nos).sort(); assert.equal(a.length, 36); assert.equal(new Set(a).size, 36); assert(m.towns.every(t => t.nos.length)); };
  for (let s = 1; s <= 40; s++) { const m = R.generate({ seed: s, towns: 3 + s % 22 }); assert.deepEqual(R.mapProblems(m, 3), [], 'seed ' + s); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(m))), m); assert(!m.t.includes('^')); full(R.withStations(m)); }
  assert.deepEqual(R.mapProblems(P.map, 4), []); assert.deepEqual(R.checkMap(JSON.parse(JSON.stringify(P.map))), P.map); assert.deepEqual(R.withStations(P.map), P.map);
  const ed = R.cloneMap(P.map); ed.towns.splice(26, 1); ed.towns.push({ at: 300, name: 'New' }, { at: 340, name: 'Newer' }, { at: 380, name: 'Newest' }, { at: 420, name: 'Last' }); full(R.withStations(ed));
  assert.equal(R.checkMap({ w: 6, h: 6, t: '^'.repeat(36) }).t, 'M'.repeat(36)); assert.throws(() => R.checkMap({ w: 9, h: 9, t: '..' }));
  { // single player: the score of small networks, worked out by hand
    const Z = globalThis.Solo, m = R.blankMap(8, 6); m.t = '....MM..' + m.t.slice(8); m.rivers = ['1_2']; m.towns = [{ at: 0, name: 'A' }, { at: 3, name: 'B' }, { at: 40, name: 'C' }];
    const G = Z.newSolo(m), is = (o, x) => { const q = Z.score(G); for (const k in o) assert.deepEqual(typeof o[k] === 'number' ? +q[k].toFixed(4) : q[k], o[k], k); assert.equal(q.score, Math.round(1e4 * q.connectivity * q.thrift)); };
    assert.equal(R.me(G).bot, false); is({ score: 0, connectivity: 0, thrift: 1, length: 0, joined: 0, cities: 3, par: 9 }); // A to B 4, round the river, and A to C 5
    for (const [a, b] of [[0, 1], [1, 2]]) assert.equal(Z.draw(G, a, b), ''); assert.match(Z.draw(G, 1, 0), /already/); assert.match(Z.draw(G, 0, 2), /neighbouring/); is({ score: 0, length: 4, joined: 0 }); // track that joins nothing
    Z.draw(G, 2, 3); is({ connectivity: .2667, thrift: .7826, length: 5, joined: 2, apart: [40] });
    for (const [a, b] of [[0, 8], [8, 16], [16, 24], [24, 32], [32, 40]]) Z.draw(G, a, b); const d = Z.survey(G.map).best[1 * 3 + 2]; is({ length: 10, thrift: .6429, joined: 3, apart: [], connectivity: +((4 / 5 + 1 + d / 10) / 3).toFixed(4) }); // B to C goes round by A
    const net = JSON.parse(JSON.stringify(Z.network(G))), full = Z.score(G); assert.equal(Z.erase(G, 1, 0), ''); assert.match(Z.erase(G, 0, 1), /no track/); is({ joined: 2, length: 9 }); Z.lay(G, net); assert.deepEqual(Z.score(G), full);
    Z.lay(G, { lines: ['0_1', '0_5', 'x', '7_99'], ferries: [0, 3] }); assert.deepEqual(Z.network(G), { lines: ['0_1'], ferries: [] }); // nonsense is left out
    // ferries go from port to port for their price; track does not cross the sea, and nobody passes through a hex abroad
    const F = Z.newSolo(sea()); F.map.towns.splice(2); Z.draw(F, 3, 4); Z.draw(F, 4, 5); Z.draw(F, 5, 6); Z.draw(F, 6, 7); assert.equal(Z.score(F).joined, 0); assert.match(Z.draw(F, 0, 1), /sea/);
    assert.equal(Z.ferry(F, 0), ''); { const q = Z.score(F); assert.deepEqual([q.length, q.joined, Z.ferryLength(F.map, 0)], [10, 2, 6]); } Z.ferry(F, 0); assert.equal(Z.score(F).length, 4); assert(Z.ferry(F, 9));
    const X = R.blankMap(8, 6); X.towns = [{ at: 0, name: 'A' }, { at: 2, name: 'B' }, { at: 40, name: 'C' }]; X.abroad = [[1, 1]]; const Y = Z.newSolo(X); assert.equal(Z.draw(Y, 0, 1), ''); Z.draw(Y, 1, 2); assert.equal(Z.score(Y).joined, 0); assert(Z.survey(Y.map).best[1] > 2);
    assert.equal(Z.mapKey(m), Z.mapKey({ ...R.withStations(m), name: 'Other' })); assert.notEqual(Z.mapKey(m), Z.mapKey({ ...m, rivers: [] }));
    for (let a = 0, n = 0; a !== 47; n++) { assert(n < 12); const b = Z.toward(m, a, 47); assert(R.adjacent(m, a, b)); a = b; }
    // the score makes a game: joining every city beats joining some, and beats track everywhere; on every map every trip is possible
    for (const name of ['Cambodia', 'Nordic Countries', 'Earth']) {
      const E = Z.newSolo(R.PRESETS.find(p => p.name === name).map), M = E.map, T = M.towns.length, all = { lines: [], ferries: (M.ferries || []).map((_, i) => i) };
      for (let a = 0; a < M.t.length; a++) for (const b of R.neighbours(M)[a]) if (b > a && !Z.allowed(M, a, b)) all.lines.push(a + '_' + b);
      Z.lay(E, all); const full = Z.score(E); assert.equal(full.joined, T); assert.equal(full.connectivity, 1); assert(full.score > 0 && full.score < 1500, name);
      const tree = (upTo) => { // grow from the first city, always to the nearest one left
        Z.lay(E, { lines: [], ferries: [] }); const on = new Set([M.towns[0].at]), left = new Set(M.towns.slice(1).map(t => t.at));
        while (T - left.size < upTo) {
          const d = {}, from = {}, B = [[...on]]; for (const i of on) d[i] = 0; let hit = -1;
          for (let x = 0; hit < 0; x++) for (const u of B[x] || []) { if (d[u] !== x) continue; if (left.has(u)) { hit = u; break; }
            const go = (v, c, f) => { if (x + c < (d[v] ?? Infinity)) { d[v] = x + c; from[v] = [u, f]; (B[x + c] ||= []).push(v); } };
            for (const v of R.neighbours(M)[u]) if (v >= 0 && !Z.allowed(M, u, v)) go(v, R.trackCost(M, u, v), -1); (M.ferries || []).forEach((f, i) => { const [p, q] = [f.path[0], f.path.at(-1)]; if (u === p) go(q, Z.ferryLength(M, i), i); if (u === q) go(p, Z.ferryLength(M, i), i); }); }
          left.delete(hit); on.add(hit); for (let v = hit; from[v]; v = from[v][0]) { on.add(v); if (from[v][1] < 0) Z.draw(E, from[v][0], v); else Z.ferry(E, from[v][1], true); }
        }
        return Z.score(E);
      };
      const half = tree(T >> 1), whole = tree(T); assert.equal(whole.joined, T, name); assert(whole.length <= whole.par * 1.05, name); assert(whole.score > 1.5 * half.score && whole.score > 2 * full.score && half.score > 0, name);
    }
  }
  huge(); networks(); stuck(); crimea(); console.log('rules ok');
}
function crimea() { // the picker's outlines come from data that puts Crimea in Russia: it is Ukraine
  require('./outline.js'); const has = (code, x, y) => globalThis.OUTLINE[code][1].some(r => { const n = r.match(/-?\d+/g).map(Number), p = []; let u = 0, v = 0, on = false; for (let i = 0; i < n.length; i += 2) p.push([(u += n[i]) / 20, (v += n[i + 1]) / 20]);
    p.forEach(([a, b], i) => { const [c, d] = p.at(i - 1); if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; }); return on; });
  for (const at of [[34.1, 44.95], [33.6, 44.6], [36.4, 45.3], [33.7, 46.1], [32.6, 46.65], [37.8, 48]]) { assert(has('UKR', ...at)); assert(!has('RUS', ...at)); } assert(has('RUS', 37.6, 55.75));
}
function networks() { // the same counters with others at the table: each player's own track and ferries only
  const Z = globalThis.Solo, m = R.PRESETS[0].map, S = R.newGame(m, { bots: [true, true, true], seed: 6 }); while (!S.ran) R.botStep(S);
  S.players.forEach((_, i) => { const G = Z.newSolo(m); Z.lay(G, { lines: Object.keys(S.lines).filter(k => S.lines[k].includes(i)), ferries: Object.keys(S.ferries).filter(f => S.ferries[f] === i).map(Number) }); assert.deepEqual(Z.score(S, i), Z.score(G)); assert(Z.score(S, i).score > 0); });
  const all = Z.score(S, -1), each = S.players.map((_, i) => Z.score(S, i)), G = Z.newSolo(m); Z.lay(G, Z.network(S)); // everybody's as one: joined as if one player had it all, and as long as all of it together
  assert.equal(all.length, each.reduce((s, x) => s + x.length, 0)); assert.equal(all.connectivity, Z.score(G).connectivity); assert(each.every(x => x.joined <= all.joined && x.connectivity < all.connectivity));
}
function stuck() { // One More Turn when nobody has joined two cities: each round still lets people build, instead of calling races for ever
  const S = R.newGame(R.PRESETS[0].map, { bots: [false, false], seed: 3, rules: { leave: 500, buildIncome: 1 } }), H = R.homes(S); R.chooseHome(S, H[0]); R.chooseHome(S, H.at(-1));
  Object.assign(S, { phase: 'over', winner: 0, ran: S.rules.races }); R.oneMoreTurn(S); for (let i = 0; i < 6; i++) R.endTurn(S); assert.equal(S.phase, 'act'); assert(R.me(S).ink > 0);
}
function huge() { // boards of 300 cities and more: two dice, more rounds and races; a ferry may cross the board's edge
  const m = R.PRESETS.find(p => p.map.wrap).map, S = R.newGame(m, { bots: [true, true], seed: 4 }), w = m.w;
  assert.equal(S.rules.dice, 2); assert(S.rules.rounds > 90 && S.rules.races > 21); assert.equal(R.newGame(R.PRESETS[0].map, { bots: [true, true] }).rules.dice, 1);
  assert(m.ferries.some(f => f.path.some((h, k) => k && f.path[k - 1] % w === 0 && h === f.path[k - 1] + w - 1 || k && h % w === 0 && f.path[k - 1] === h + w - 1)));
  assert.equal(R.checkMap({ ...m, wrap: undefined }).ferries.length < m.ferries.length, true);
  while (S.phase !== 'act') R.botStep(S); assert.equal(S.dice.length, 2); assert.equal(R.me(S).ink, S.dice[0] + S.dice[1]);
  // three dice for a train, and higher prizes and fees, unless the caller has numbers of its own; elsewhere as ever
  const of = (map, o) => { const r = R.newGame(map, { bots: [true, true], ...o }).rules; return [r.raceDice, r.runFeeCap, r.first, r.second, r.ferryCost].join(); }, small = R.PRESETS[0].map;
  for (const ruleset of ['laurin', 'schmidt', 'basic']) { assert.equal(of(m, { ruleset }), '3,30,40,20,10'); assert.equal(of(small, { ruleset }), '1,10,20,10,6'); }
  assert.equal(of(m, { rules: { first: 25, raceDice: 2 } }), '2,30,25,20,10'); assert.equal(of(m, { rules: { dice: 1 } }), '1,10,20,10,6'); assert.equal(of(small, { rules: { dice: 2 } }), '1,10,20,10,6');
  const way = Array.from({ length: 30 }, (_, i) => 41 + i), L = R.newGame({ ...R.blankMap(40, 6), towns: [41, 70, 150].map((at, i) => ({ at, name: 'ABC'[i] })) }, { bots: [false, false], rules: { raceDice: 3 } });
  const go = f => { L.players[0].at = way[0]; L.force = [f]; L.phase = 'run'; L.turn = 0; L.race = { from: way[0], to: way.at(-1), nos: [11, 12], order: [0, 1], i: 0, round: 1, fin: [], run: [0, 1].map(p => ({ p, path: way, k: 0, half: 0, left: -1 })) }; assert.equal(R.runRoll(L), ''); };
  go(4); assert.deepEqual(L.dice, [4, 4, 4]); assert.equal(L.race.run[0].k, 12); go(0); assert.equal(L.dice.length, 3); assert.equal(L.race.run[0].k, L.dice[0] + L.dice[1] + L.dice[2]);
}
function basic(seed, n, m) { // the basic game: numbers repeat, and a balance ends it
  const S = R.newGame(m, { bots: Array(n).fill(true), seed, ruleset: 'basic' }); let k = 0; while (S.phase !== 'over') { assert(++k < 20000, 'stuck'); R.botStep(S); }
  assert.equal(S.used.length, 0); assert(S.ran < 200 && S.ran > 2 && S.players[S.winner].coins >= S.rules.winAt, S.ran + ' races'); return S;
}
function play(seed, n, map = P.map, rules = {}) {
  let S = R.newGame(map, { bots: Array(n).fill(true), seed, rules }), k = 0, start = 0;
  while (S.phase !== 'over') {
    assert(++k < 5000, 'stuck'); R.botStep(S); if (S.ran && !start) { start = k; assert(Object.keys(S.linked).length >= map.towns.length - 3 || S.round > 60); }
    for (const p of S.players) assert(p.coins >= 0 && p.ink >= 0);
    if (k % 150 === 0) S = { ...JSON.parse(JSON.stringify({ ...S, map: 0 })), map: R.checkMap(JSON.parse(JSON.stringify(S.map))) }; // saving anywhere is safe
  }
  assert(S.ran <= S.rules.races && S.ran >= S.rules.races - 3); // a few short when the station numbers run out assert(new Set(S.used).size === S.used.length && S.used.length <= 2 * S.rules.races);
  for (const e in S.lines) { assert(e.split('_').some(i => !R.isAbroad(S.map, +i)) && e.split('_').every(i => S.map.t[i] !== '~')); assert.equal(new Set(S.lines[e]).size, S.lines[e].length); }
  // one more turn: the winner stands, races and building go on past the last station number, and it survives saving
  const won = S.winner, coins = S.players[won].coins; assert.equal(R.oneMoreTurn(S), ''); assert(R.oneMoreTurn(S)); assert.equal(S.phase, 'act'); let back = 0;
  for (let j = 0, u = S.used.length; S.ran < 45; j++) {
    assert(j < 5000, 'stuck playing on'); R.botStep(S); assert.notEqual(S.phase, 'over'); assert.equal(S.winner, won); if (S.used.length < u) back++; u = S.used.length;
    assert.equal(new Set(S.used).size, u); for (const p of S.players) assert(p.coins >= 0 && p.ink >= 0);
    if (j % 150 === 0) S = { ...JSON.parse(JSON.stringify({ ...S, map: 0 })), map: S.map };
  }
  assert(back >= 1 || S.map.towns.length > 90); // with very many stations the numbers last S.players[won].coins = coins;
  return S;
}
// node engine.test.js maps k/n   bot games on every preset under both rulebooks; part k of n, to run side by side
if (arg === 'maps') { const [k, n] = (process.argv[3] || '0/1').split('/').map(Number); R.PRESETS.forEach((p, i) => { if (i % n !== k) return; const t = Date.now(), a = play(1, 3, p.map), b = play(2, 3, p.map, R.RULESETS.schmidt); console.log('ok', p.name + ':', a.round, 'and', b.round, 'building rounds,', a.ran, 'and', b.ran, 'races,', Object.keys(a.ferries).length + Object.keys(b.ferries).length, 'ferries bought,', a.usedRuns.length + b.usedRuns.length, 'special races,', Date.now() - t, 'ms'); }); process.exit(0); }
if (!+arg) rules();
if (arg !== 'rules') for (const n of +arg ? [+arg] : [2, 3, 4]) { const t = Date.now(), g = [1, 2, 3, 4, 5].map(s => play(s, n)); if (n === 2) assert.equal(JSON.stringify(play(1, 2)), JSON.stringify(g[0])); for (const m of ['Germany', 'South Sweden']) basic(n, n, R.PRESETS.find(p => p.name === m).map); console.log('ok', n, 'players', g.length, 'games', Date.now() - t, 'ms; building rounds', g.map(x => x.round).join(), 'winning coins', g.map(x => x.players[x.winner].coins).join()); for (let s = 1; s <= 8; s++) play(s, n, R.generate({ seed: s })); console.log('ok', n, 'players on 8 generated maps'); }
