// node bots.test.js          everything, one part after the other (a few minutes)
// node bots.test.js basics   the list of bots, 'random', and games checked move by move
// node bots.test.js 0/4      part 0 of 4 of the games: every bot under every rulebook with 2 to 6 players; run 0/4 to 3/4 side by side
require('./engine.js'); require('./bot-styles.js'); require('./bots.js'); require('./maps.js'); require('./fan-maps.js'); require('./real-maps.js');
const assert = require('assert'), R = globalThis.Rail, IDS = R.BOTS.map(b => b.id), arg = process.argv[2] || '';
const mapOf = name => { const p = R.PRESETS.find(p => p.name === name); assert(p, 'no map ' + name); return p.map; };
const text = S => { const { map, ...rest } = S; return JSON.stringify(rest); }, load = (t, map) => ({ ...JSON.parse(t), map });
const MIND = 5000; // the most characters a bot may keep in mind: it is saved, and copied for every step of undo

function sound(S) { // what must hold after every action
  for (const p of S.players) {
    assert(p.coins >= 0 && p.ink >= 0, 'a player owes money');
    if (p.mind !== undefined) { const t = JSON.stringify(p.mind); assert(t.length <= MIND, p.bot + ' has ' + t.length + ' characters in mind'); assert.deepEqual(JSON.parse(t), p.mind, 'a mind must be plain JSON'); }
  }
}
function finished(S) {
  assert.equal(S.phase, 'over'); assert(S.winner >= 0 && S.ran > 0);
  for (const e in S.lines) { const [a, b] = e.split('_').map(Number); assert(R.adjacent(S.map, a, b) && S.map.t[a] !== '~' && S.map.t[b] !== '~'); assert.equal(new Set(S.lines[e]).size, S.lines[e].length); }
  if (!S.rules.repeat) assert.equal(new Set(S.used).size, S.used.length);
  for (const p of S.players) assert(Object.values(S.lines).some(l => l.includes(S.players.indexOf(p))), p.bot + ' built nothing');
}
function play(map, o, each = () => {}) {
  const S = R.newGame(map, o); let k = 0;
  while (S.phase !== 'over') { assert(++k < 40000, 'the game does not end'); each(S, k); R.botStep(S); if (k % 25 === 0) sound(S); }
  sound(S); finished(S); return S;
}

// The same game twice: the second time saved and loaded before every action, with every action tried against the rules.
function checked(map, o) {
  let S = R.newGame(map, o), T = load(text(S), R.checkMap(JSON.parse(JSON.stringify(S.map)))), k = 0;
  while (S.phase !== 'over') {
    assert(++k < 40000, 'the game does not end');
    const was = text(T), seat = T.turn, L = load(was, T.map); R.botStep(S); T = load(was, T.map); R.botStep(T); const now = text(T);
    assert.equal(now, text(S), 'loading a saved game changed what the ' + S.players[seat].bot + ' does');
    assert.notEqual(now, was, 'an action without effect'); sound(T);
    const drawn = Object.keys(T.lines).filter(e => T.lines[e].includes(seat) && !L.lines[e]?.includes(seat)); assert(drawn.length < 2, 'two pieces of track in one action');
    for (const e of drawn) { const [a, b] = e.split('_').map(Number); assert(!R.canDraw(L, a, b) || !R.canDraw(L, b, a), e + ': ' + R.canDraw(L, a, b)); }
    const ran = L.phase === 'enter' && T.race && T.race.run.length > L.race.run.length && T.race.run.find(x => x.p === seat); if (ran) assert.equal(R.enter(L, ran.path), '');
  }
  finished(S);
}

function basics() {
  assert(IDS.length >= 4 && new Set(IDS).size === IDS.length); for (const b of R.BOTS) { assert.match(b.id, /^[a-z]+$/); assert(b.name && b.text && b.text.length < 90); } assert(!IDS.includes('random') && !IDS.includes('human') && !IDS.includes('none') && !IDS.includes('bot'));
  const map = mapOf('Western USA'), made = (bots, seed) => R.newGame(map, { bots, seed }).players;
  // 'random': one of the bots, not one already at the table while others are free, and the same one for the same seed
  const seen = new Set();
  for (let s = 1; s <= 40; s++) {
    const a = made(['random', false, IDS[0], 'random'], s); assert.deepEqual(a.map(p => !!p.secret), [true, false, false, true]); assert.equal(a[1].bot, false); assert.equal(a[2].bot, IDS[0]);
    assert.equal(new Set([a[0].bot, a[2].bot, a[3].bot]).size, 3); assert(IDS.includes(a[0].bot) && IDS.includes(a[3].bot)); seen.add(a[0].bot);
    assert.deepEqual(made(['random', false, IDS[0], 'random'], s), a); assert.equal(new Set(made(Array(6).fill('random'), s).map(p => p.bot)).size, Math.min(6, IDS.length));
  }
  assert.equal(seen.size, IDS.length - 1); { const S = R.newGame(R.PRESETS[0].map, { bots: ['random', 'planner'], seed: 5 }); while (S.round < 3) R.botStep(S); const by = i => S.log.filter(l => l.who === i && /^plans |^races for|^settles|^wants|^heads for|^goes where|^watches/.test(l.text)).length; assert.equal(by(0), 0); assert.equal(by(1), 1); } // the opening would give a random bot away
  { const S = R.newGame(R.PRESETS.find(p => p.name === 'Germany').map, { bots: Array(R.NAMES.length).fill('random'), seed: 5 }); let k = 0; // a full table
    while (S.phase === 'home') R.botStep(S); { const c = {}; for (const p of S.players) c[p.home] = (c[p.home] || 0) + 1; const v = Object.values(c); assert(Math.max(...v) - Math.min(...v) < 2 && v.length > 1, 'starts are spread'); }
    assert.equal(R.NAMES.length, 30); assert.equal(new Set(R.NAMES).size, 30); while (S.round < 3) { assert(++k < 5000); R.botStep(S); assert(S.players.every(p => p.coins >= 0)); } assert(S.players.every(p => p.drawn > 0)); S.ran = S.rules.races - 2; S.rules.leave = 99; while (S.phase !== 'over') { assert(++k < 9000); R.botStep(S); } }
  console.log('ok random bots');
  // the same seed gives the same game, another seed another; saved and loaded before every action
  const o = { bots: IDS.slice(0, 3), seed: 5, rules: { races: 5 } }; assert.equal(text(play(map, o)), text(play(map, o))); assert.notEqual(text(play(map, o)), text(play(map, { ...o, seed: 6 })));
  Object.keys(R.RULESETS).forEach((ruleset, i) => checked(mapOf(['Germany', 'Western USA', 'Ireland'][i % 3]), { bots: IDS.map((_, k) => IDS[(k + i) % IDS.length]).slice(i % 2 * 2), seed: 3 + i, ruleset, rules: ruleset === 'basic' ? { winAt: 90 } : { races: 7 } })); console.log('ok saved and loaded before every action');
  // a bot whose memory is lost plays on
  play(map, { bots: IDS, seed: 8, rules: { races: 9 } }, (S, k) => { if (k % 7 === 0) for (const p of S.players) delete p.mind; });
  // bots act for people too, and for bots saved before there were several kinds; neither seat changes hands
  const S = play(map, { bots: [false, true, false], seed: 9 }); assert.deepEqual([S.players[0].bot, S.players[2].bot], [false, false]); assert(S.players[1].bot === true || S.players[1].bot === IDS[0]); console.log('ok lost memories and other seats');
}

// Every bot in the first seat once for each rulebook and number of players, on one map after another.
const MAPS = ['Western USA', 'Germany', 'South Sweden', 'Ireland', 'Scotland', 'Nordic Countries', 'Benelux', 'Cambodia', 'Switzerland', 'Italy', 'New England'];
function games(k, n) {
  let i = -1; const t = Date.now(), won = {}; let count = 0, worst = 0;
  Object.keys(R.RULESETS).forEach((ruleset, r) => { for (let players = 2; players <= 6; players++) for (let b = 0; b < IDS.length; b++) {
    if (++i % n !== k) continue;
    const name = MAPS[i % MAPS.length], bots = Array.from({ length: players }, (_, s) => IDS[(r + b + s) % IDS.length]);
    let at = 0; const slow = () => { if (at) worst = Math.max(worst, performance.now() - at); at = performance.now(); };
    try { const S = play(mapOf(name), { bots, seed: 100 + i, ruleset }, slow), w = S.players[S.winner].bot; won[w] = (won[w] || 0) + 1; count++; } catch (x) { x.message = [name, ruleset, bots.join(' '), 'seed ' + (100 + i)].join(', ') + ': ' + x.message; throw x; }
  } });
  console.log('ok part ' + k + '/' + n + ':', count, 'games,', Date.now() - t, 'ms, slowest action', Math.round(worst), 'ms; won by', JSON.stringify(won));
}
if (!arg || arg === 'basics') basics();
if (/^\d+\/\d+$/.test(arg)) games(...arg.split('/').map(Number)); else if (!arg) games(0, 1); else if (arg !== 'basics') throw Error('Say basics, or a part such as 0/4.');
