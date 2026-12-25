// node think.test.js: a bot's move asked for through think.js is the move it makes on the page
const assert = require('assert'); for (const f of ['think', 'engine', 'bot-styles', 'bots', 'solo', 'trade', 'maps', 'real-maps']) require('./' + f + '.js');
const R = globalThis.Rail, { side } = globalThis.Think, text = S => { const { map, ...rest } = S; return JSON.stringify(rest); };
const ask = () => { let id = 0, map = null, ok; const s = side(a => ok(a)); return (kind, j, m) => new Promise(r => { ok = r; s({ id: ++id, kind, j, ...(m !== map && { map: map = m }) }); }); };
(async () => {
  for (const [name, seats, seed, most] of [[R.PRESETS[0].name, 3, 1, 1e5], [R.PRESETS[1].name, 6, 2, 1e5], ['Earth (huge)', 6, 3, 150]]) {
    const map = R.PRESETS.find(p => p.name === name).map, make = () => R.newGame(map, { bots: Array(seats).fill('random'), seed });
    const live = make(), S = make(), kept = ask(), anew = ask(); let a = text(S), n = 0; assert.equal(a, text(live));
    while (live.phase !== 'over' && n++ < most) {
      R.botStep(live); const b = a; a = (await kept('step', b, S.map)).j; assert.equal(a, text(live), name + ', step ' + n);
      if (n % 5 === 0) assert.equal((await anew('step', b, S.map)).j, a, name + ', step ' + n + ' from the saved state'); // as after undo or a reload: nothing remembered
    }
    if (live.phase === 'over') assert.equal((await ask()('game', text(S), S.map)).j, a, name + ' to the end');
    console.log('ok ' + name + ', ' + seats + ' bots, ' + n + ' steps');
  }
  { // Passengers: whole turns, and the ideas for a person, which change nothing
    const T = globalThis.Trade, map = R.PRESETS.find(p => p.name === 'Germany').map, make = () => T.newTrade(map, { bots: [true, true, true], seed: 4, rounds: 5 }), live = make(), S = make(), kept = ask(); let a = text(S), n = 0;
    while (!T.over(live)) { const want = JSON.stringify(T.ideas(live, 10)), q = JSON.parse((await ask()('ideas', a, S.map)).j); assert.equal(JSON.stringify(q.found), want); delete q.found; assert.equal(JSON.stringify(q), a); T.botTurn(live); a = (await kept('trade', a, S.map)).j; assert.equal(a, text(live), 'Passengers, turn ' + ++n); }
    console.log('ok Passengers, ' + n + ' turns');
  }
  const s = side(() => assert.fail('an answer nobody waits for')); const S = R.newGame(R.PRESETS[0].map, { bots: [true, true], seed: 5 }); s({ id: 1, kind: 'game', j: text(S), map: S.map }); s({ id: 2 });
  await new Promise(r => setTimeout(r, 300)); console.log('ok stopped');
})().catch(x => { console.error(x); process.exit(1); });
