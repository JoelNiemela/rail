// node server.test.js    an online game from start to finish, over HTTP on a spare port (a few seconds)
const assert = require('assert'), { start } = require('./server.js'), R = globalThis.Rail;
(async () => {
  const server = await start({ port: 0, host: '127.0.0.1', botMs: 0 }), base = 'http://127.0.0.1:' + server.address().port;
  const post = async (path, body) => (await fetch(base + '/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
  const status = async path => (await fetch(base + path)).status;

  // files: the game's own pages and scripts, and nothing else
  assert.deepEqual([await status('/'), await status('/app.js'), await status('/style.css')], [200, 200, 200]);
  assert.deepEqual([await status('/.gitignore'), await status('/README.md'), await status('/.git/config'), await status('/..%2fserver.js'), await status('/api/rooms/NOPE2/events')], [404, 404, 404, 404, 404]);

  // rooms
  assert.match((await post('rooms', { seats: ['bot', 'bot'], map: 0 })).error, /at least one person/);
  assert.match((await post('rooms', { seats: ['human'], map: 0 })).error, /2 to 4/);
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: 99 })).error, /does not have that map/);
  assert.match((await post('rooms', { seats: ['human', 'bot'], map: { w: 9, h: 9, t: '..' } })).error, /terrain/);
  assert.equal((await post('rooms', { seats: ['human', 'bot'], map: 'r', rules: { races: 99, first: 30, nonsense: 1 } })).seat, 0);
  const made = await post('rooms', { seats: ['human', 'human', 'bot'], map: 0, rules: { races: 4 } }), room = made.room, keys = [made.token];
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
        assert(!('rng' in st.S) && !('seed' in st.S) && !('map' in st.S));
        for (const w of waiting.splice(0)) w();
      }
    }
  })().catch(() => {});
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

  console.log('ok online game: ' + moves + ' moves by two people, ' + st.S.round + ' building rounds, ' + st.S.ran + ' races, v' + st.v);
  process.exit(0);
})().catch(x => { console.error(x); process.exit(1); });
