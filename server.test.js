// node server.test.js    an online game from start to finish, over HTTP on a spare port (a few seconds)
const assert = require('assert'), { start, rooms } = require('./server.js'), R = globalThis.Rail;
(async () => {
  const server = await start({ port: 0, host: '127.0.0.1', botMs: 0 }), base = 'http://127.0.0.1:' + server.address().port;
  const post = async (path, body) => (await fetch(base + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  const status = async path => (await fetch(base + path)).status;

  // files: the game's own pages and scripts, and nothing else
  assert.deepEqual([await status('/'), await status('/app.js'), await status('/style.css')], [200, 200, 200]);
  assert.deepEqual([await status('/.gitignore'), await status('/README.md'), await status('/.git/config'), await status('/..%2fserver.js'), await status('/api/rooms/NOPE2/events')], [404, 404, 404, 404, 404]);

  // rooms
  assert.match((await post('rooms', { seats: ['bot', 'bot'], map: 0 })).error, /at least one person/);
  assert.match((await post('rooms', { seats: ['human'], map: 0 })).error, /2 to 30/);
  // seats: a person, a bot by its name, or 'random', which older pages call 'bot'; and what others may see of them
  for (const x of ['planer', '', true, null, ['scout'], 'toString']) assert.match((await post('rooms', { seats: ['human', x], map: 0 })).error, /kind of player/);
  assert.match((await post('rooms', { seats: ['random', 'scout'], map: 0 })).error, /at least one person/);
  {
    const ids = R.BOTS.map(b => b.id), d = await post('rooms', { seats: ['human', 'bot', 'random', ids[1]], map: 0 }), room = rooms.get(d.room), P = room.S.players;
    assert.deepEqual(P.map(p => !!p.secret), [false, true, true, false]); assert.equal(new Set(P.slice(1).map(p => p.bot)).size, 3); assert(P.slice(1).every(p => ids.includes(p.bot)));
    const seen = async () => { // what a watcher gets on joining, and what a player gets for an answer
      const res = await fetch(base + '/api/rooms/' + d.room + '/events'), rd = res.body.getReader(); let t = ''; while (!t.includes('data: ') || !t.slice(t.indexOf('data: ')).includes('\n\n')) t += new TextDecoder().decode((await rd.read()).value); await rd.cancel();
      const a = JSON.parse(t.slice(t.indexOf('data: ') + 6).split('\n\n')[0]), b = await post('rooms/' + d.room + '/act', { token: d.token, action: 'undo', args: [] }), c = await post('rooms/' + d.room + '/act', { token: 'x', action: 'roll', args: [] });
      for (const m of [a, b, c]) { assert(!JSON.stringify(m).includes('"mind"')); assert.equal(m.seats[1], 'bot'); }
      assert.deepEqual(b.S.players.map(p => p.bot), a.S.players.map(p => p.bot)); assert.deepEqual(c.S.players.map(p => p.bot), a.S.players.map(p => p.bot)); return a.S.players.map(p => p.bot);
    };
    P[1].mind = { plan: [1, 2] }; assert.deepEqual(await seen(), [false, 'random', 'random', ids[1]]); assert.deepEqual(P[1].mind, { plan: [1, 2] }); // hidden, not lost
    const { phase, turn } = room.S; Object.assign(room.S, { phase: 'over', winner: 0 }); assert.deepEqual(await seen(), P.map(p => p.bot)); Object.assign(room.S, { phase, turn, winner: -1 });
  }
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: 9999 })).error, /does not have that map/);
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: { w: 9, h: 9, t: '..' } })).error, /terrain/);
  assert.equal((await post('rooms', { seats: ['human', 'bot'], map: 'r', rules: { races: 99, first: 30, nonsense: 1 } })).seat, 0);
  // the browser and the server must have the same maps in the same order
  const page = await (await fetch(base + '/')).text(), scripts = [...page.matchAll(/<script src="([\w-]*maps\.js)"/g)].map(x => x[1]);
  assert.deepEqual(scripts, ['maps.js', 'fan-maps.js', 'real-maps.js', 'wip-maps.js']); assert.match(page, /\.\.\/rail-maps\/rail-maps\.js/); assert.equal(await status('/rail-maps/rail-maps.js'), require('fs').existsSync(__dirname + '/../rail-maps/rail-maps.js') ? 200 : 404); assert.equal(await status('/rail-maps/README.md'), 404);
  assert.equal((await fetch(base + '/rail-maps/rail-maps.js', { headers: { 'x-forwarded-for': '192.0.2.1' } })).status, 404);
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: 1, mapName: R.PRESETS[0].name })).error, /another list of maps/);
  assert(!(await post('rooms', { seats: ['human', 'bot'], map: R.PRESETS.length - 1, mapName: R.PRESETS.at(-1).name })).error);
  // both rulebooks, six players, and maps with ferries
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: 0, ruleset: 'toString' })).error, /those rules/);
  for (const ruleset of Object.keys(R.RULESETS)) {
    const d = await post('rooms', { seats: ['human', 'bot', 'bot', 'bot', 'bot', 'bot'], map: 0, ruleset }), g = rooms.get(d.room).S;
    assert.equal(g.players.length, 6); assert.equal(g.ruleset, ruleset); assert.deepEqual(g.rules, R.newGame(R.PRESETS[0].map, { ruleset, bots: Array(6).fill(true) }).rules);
  }
  {
    const map = { name: 'Two shores', w: 8, h: 8, t: '.'.repeat(24) + '~'.repeat(8) + '.'.repeat(32), towns: [0, 7, 40, 47].map((at, i) => ({ at, name: 'T' + i })), ferries: [{ name: 'Boat', path: [16, 24, 32] }] };
    const d = await post('rooms', { seats: ['human', 'human'], map, rules: { leave: 0 } }), room = rooms.get(d.room), say = (action, ...args) => post('rooms/' + d.room + '/act', { token: d.token, action, args });
    assert(!d.error, d.error); await say('chooseHome', 0); R.chooseHome(room.S, 7); await say('roll'); room.S.players[0].ink = 9;
    assert.match((await say('buyFerry', 0)).error, /Build a line/); assert.match((await say('buyFerry', 5)).error, /no such ferry/);
    const coins = room.S.players[0].coins, way = (a, to, seen = [a]) => { const q = [[a]]; for (const p of q) { if (p.at(-1) === to) return p; for (const v of R.neighbours(room.S.map)[p.at(-1)]) if (v >= 0 && v < 24 && !seen.includes(v)) { seen.push(v); q.push([...p, v]); } } }, p = way(0, 16);
    for (let k = 1; k < p.length; k++) assert(!(await say('draw', p[k - 1], p[k])).error);
    let r = await say('buyFerry', 0); assert(!r.error, r.error); assert.equal(r.S.ferries[0], 0); assert(r.S.players[0].coins < coins);
    r = await say('undo'); assert.equal(r.S.ferries[0], undefined); assert.equal(r.S.players[0].coins, coins); assert(r.undo); // the track is still there to undo
  }

  const made = await post('rooms', { seats: ['human', 'human', 'random'], map: 0, rules: { races: 4 } }), room = made.room, keys = [made.token];
  assert.match(room, /^[A-Z2-9]{5}$/); assert.equal(made.seat, 0);
  const act = (seat, action, args = []) => post('rooms/' + room + '/act', { token: keys[seat], action, args });

  // the stream: the map once, then states, and never the random seed
  let st = null, map = null; const waiting = [];
  const res = await fetch(base + '/api/rooms/' + room + '/events');
  (async () => {
    let buf = ''; const dec = new TextDecoder();
    for await (const c of res.body) {
      buf += dec.decode(c, { stream: true });
      for (let i; (i = buf.indexOf('\n\n')) >= 0; buf = buf.slice(i + 2)) {
        if (!buf.startsWith('data: ')) continue;
        st = JSON.parse(buf.slice(6, i)); if (st.map) map = R.checkMap(st.map);
        assert(!('rng' in st.S) && !('seed' in st.S) && !('map' in st.S)); assert(st.S.players.every(p => !('mind' in p))); assert.equal(st.S.players[2].bot === 'random', st.S.winner < 0); // secret until the game is over
        for (const w of waiting.splice(0)) w();
      }
    }
  })().catch(() => {});
  // the same as a page of today gets it: only what changed, put together by the page's own code, and always equal to the whole state
  const app = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), whole = Function(app.slice(app.indexOf('const clean ='), app.indexOf('function got(m)')) + 'return whole;')(), n = { raw: null }; let parts = 0, wholes = 0, same = 0;
  const res2 = await fetch(base + '/api/rooms/' + room + '/events?parts=1');
  (async () => {
    let buf = ''; const dec = new TextDecoder();
    for await (const c of res2.body) {
      buf += dec.decode(c, { stream: true });
      for (let i; (i = buf.indexOf('\n\n')) >= 0; buf = buf.slice(i + 2)) {
        if (!buf.startsWith('data: ')) continue;
        assert(!/"(mind|rng|seed)"/.test(buf.slice(6, i))); const m = JSON.parse(buf.slice(6, i)); if (m.p) parts++; else wholes++; whole(n, m); assert.equal(n.raw.v, m.v);
        const full = await until(s => s.v >= m.v); if (full.v === m.v) { same++; assert.deepEqual([n.raw.S, n.raw.seats, n.raw.host, n.raw.undo], [full.S, full.seats, full.host, full.undo]); }
      }
    }
  })().catch(x => { console.error(x); process.exit(1); });
  const until = async ok => { while (!st || !ok(st)) await new Promise(f => waiting.push(f)); return st; };
  await until(s => s.v >= 0);
  assert.equal(map.w, 39); assert.deepEqual(st.seats, ['taken', 'open', 'bot']); assert.equal(st.host, 0);

  // seats
  assert.match((await post('rooms/' + room + '/join', { seat: 2 })).error, /not open/);
  assert.match((await post('rooms/' + room + '/join', { seat: 0 })).error, /Someone else/);
  assert.equal((await post('rooms/' + room + '/join', { seat: 0, token: keys[0] })).token, keys[0]);
  keys[1] = (await post('rooms/' + room + '/join', { seat: 1 })).token; assert(keys[1] && keys[1] !== keys[0]);
  assert((await post('rooms/' + room + '/act', { token: null, action: 'roll', args: [] })).lost); // an open seat has no secret to guess
  assert((await post('rooms/' + room + '/act', { token: 'x', action: 'roll', args: [] })).lost);

  // turns and moves
  assert.match((await act(1, 'chooseHome', [map.starts[1]])).error, /not your turn/);
  assert.match((await act(0, 'chooseHome', [0])).error, /Pick a city/);
  assert.match((await act(0, 'chooseHome', ['length'])).error, /does not fit/);
  assert.match((await act(0, 'botStep')).error, /does not know/);
  assert(!(await act(0, 'chooseHome', [map.starts[0]])).error); assert(!(await act(1, 'chooseHome', [map.starts[1]])).error);
  await until(s => s.S.phase === 'roll'); // the bot chose by itself
  assert.match((await act(0, 'draw', [map.starts[0], map.starts[0] + 1])).error, /Roll/);
  let r = await act(0, 'roll'); assert(!r.error); assert.equal(r.S.players[1].ink, r.S.dice[0]);
  const local = s => ({ ...JSON.parse(JSON.stringify(s.S)), map, rng: 1 }); // the browser's copy; the made-up seed only matters to a bot
  const to = R.neighbours(map)[map.starts[0]].find(j => j >= 0 && !R.canDraw(local(r), map.starts[0], j)), k = R.key(map.starts[0], to), ink = r.S.players[0].ink;
  assert.match((await act(0, 'undo')).error, /nothing to undo/);
  r = await act(0, 'draw', [map.starts[0], to]); assert(!r.error && r.undo); assert.deepEqual(r.S.lines[k], [0]); assert(r.S.players[0].ink < ink);
  assert.match((await act(1, 'undo')).error, /not your turn/);
  r = await act(0, 'undo'); assert(!r.error && !r.undo); assert.equal(r.S.lines[k], undefined); assert.equal(r.S.players[0].ink, ink);

  // the host frees a seat: its old secret stops working, and someone else can sit down
  assert.match((await post('rooms/' + room + '/free', { token: keys[1], seat: 0 })).error, /Only the host/);
  assert.match((await post('rooms/' + room + '/free', { token: keys[0], seat: 'length' })).error, /cannot be freed/);
  assert(!(await post('rooms/' + room + '/free', { token: keys[0], seat: 1 })).error);
  assert((await act(1, 'endTurn')).lost); assert.equal((await until(s => s.seats[1] === 'open')).seats[1], 'open');
  keys[1] = (await post('rooms/' + room + '/join', { seat: 1 })).token;

  // the rest of the game: both people play as a bot would, one move at a time, through the server
  let moves = 0;
  for (;;) {
    const s = await until(s => s.S.phase === 'over' || !s.S.players[s.S.turn].bot);
    if (s.S.phase === 'over') break;
    const L = local(s), me = L.turn, ph = L.phase; let a;
    if (ph === 'roll') a = ['roll'];
    else if (ph === 'run') a = ['runRoll'];
    else if (ph === 'enter') a = ['enter', [R.routes(L)[0]?.path ?? null]];
    else { // let the bot build on the copy, and see what it did
      const had = new Set(Object.keys(L.lines).filter(e => L.lines[e].includes(me)));
      R.botStep(L);
      const e = Object.keys(L.lines).find(e => L.lines[e].includes(me) && !had.has(e));
      a = e ? ['draw', e.split('_').map(Number)] : ['endTurn'];
    }
    r = await act(me, ...a); assert(!r.error, a[0] + ': ' + r.error); moves++;
    await until(x => x.v >= r.v);
    assert(moves < 20000, 'the game does not end');
  }
  assert.equal(st.S.ran, 4); assert(st.S.winner >= 0); assert(st.S.players.every(p => p.drawn > 0));
  assert.match((await act(0, 'roll')).error, /over/);
  r = await act(1, 'oneMoreTurn'); assert(!r.error && r.S.extra); assert.notEqual(r.S.phase, 'over');

  await new Promise(f => setTimeout(f, 200)); assert.equal(n.raw.v, st.v); assert(parts > 100 && same > 100 && wholes < 6, [parts, same, wholes] + ' parts, compared, whole');
  const d = await post('rooms/' + room + '/act', { token: 'x', action: 'roll', args: [], have: st.v }); assert(d.lost && d.error && !d.S && d.p.length === 0);
  console.log('ok online game: ' + moves + ' moves by two people, ' + st.S.round + ' building rounds, ' + st.S.ran + ' races, v' + st.v);
  process.exit(0);
})().catch(x => { console.error(x); process.exit(1); });
