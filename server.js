// Inkrail online server. No packages:  node server.js [port] [address]
// Serves the game's own files and keeps online games in memory. Each game is a room with a code.
// The server holds the game: players send actions, the server checks whose turn it is, runs the same
// engine as the browser, and sends the new state to everyone watching. Bots play here, not in the browser.
// The random seed never leaves the server, so nobody can work out the dice in advance.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os'), zlib = require('zlib'), { Worker, parentPort, workerData } = require('worker_threads');
if (workerData === 'bots') { // this file again, in a thread of its own: bots think here, so the server answers meanwhile. A game stays here from step to step, and comes anew when a person has moved
  for (const f of ['engine', 'bot-styles', 'bots']) require('./' + f + '.js');
  const games = new Map();
  parentPort.on('message', ({ id, map, S, gone }) => {
    if (gone) return games.delete(id);
    if (map) games.set(id, { map }); const g = games.get(id); if (S) g.S = { ...S, map: g.map };
    let error; try { globalThis.Rail.botStep(g.S); } catch (x) { error = String(x.stack || x); }
    const { map: _, ...rest } = g.S; parentPort.postMessage({ id, S: rest, error });
  });
  return;
}
// The maps, in the order index.html loads them: a browser asks for a map by its place in the list. Private maps, in ../rail-maps, come after these: they are not loaded here, and are served to this computer only.
for (const f of ['engine', 'bot-styles', 'bots', 'maps', 'fan-maps', 'real-maps', 'wip-maps']) require('./' + f + '.js');
const R = globalThis.Rail;

const LIMIT = { rooms: 200, body: 500000, watchers: 24, idle: 24 * 3600e3 };
const MIN = { plain: 1, mountain: 1, races: 1, buildEvery: 1 }; // the same bounds as the Test tools
const rooms = new Map();
let botMs = 260;

const newKey = () => crypto.randomBytes(16).toString('hex');
const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join('');
const cleanRules = r => Object.fromEntries(Object.keys(R.RULES).filter(k => Number.isFinite(r?.[k]))
  .map(k => [k, Math.min(k === 'races' ? 200 : 500, Math.max(MIN[k] || 0, Math.floor(r[k])))]));

// ---------- rooms ----------
// room.keys[i] is the secret of whoever sits in seat i, or null for a bot or an open seat.
const SEATS = () => ['human', 'random', ...R.BOTS.map(b => b.id)];
function create({ seats, map, mapName, rules, ruleset = '' }) {
  if (rooms.size >= LIMIT.rooms) throw Error('The server is full. Try again later.');
  if (!Array.isArray(seats) || seats.length < 2 || seats.length > R.NAMES.length) throw Error('Choose 2 to ' + R.NAMES.length + ' players.');
  seats = seats.map(s => s === 'bot' ? 'random' : s); // pages from before there were several bots
  if (!seats.every(s => SEATS().includes(s))) throw Error('The server does not know that kind of player. Restart it, then reload this page.');
  if (!seats.includes('human')) throw Error('An online game needs at least one person.');
  if (ruleset !== '' && !(typeof ruleset === 'string' && Object.hasOwn(R.RULESETS, ruleset))) throw Error('The server does not know those rules.');
  if (Number.isInteger(map) && mapName && R.PRESETS[map]?.name !== mapName) throw Error('The server has another list of maps. Restart it, then reload this page.');
  const m = map === 'r' ? R.generate({ seed: crypto.randomInt(1, 1000) }) : Number.isInteger(map) ? R.PRESETS[map]?.map : R.checkMap(map);
  if (!m) throw Error('The server does not have that map.');
  const bad = R.mapProblems(m, seats.length);
  if (bad.length) throw Error(bad[0]);
  const S = R.newGame(R.cloneMap(m), { bots: seats.map(s => s !== 'human' && s), seed: crypto.randomInt(1, 2 ** 31 - 1), rules: cleanRules(rules), ruleset });
  let id; do id = newCode(); while (rooms.has(id));
  const host = seats.indexOf('human');
  // `sent`: what the bots' thread has of this game: 1 the map, 2 the state too
  const room = { id, S, keys: seats.map(() => null), host, v: 0, undo: [], watchers: new Set(), timer: null, used: Date.now(), last: null, patch: null, sent: 0, busy: false };
  room.keys[host] = newKey();
  rooms.set(id, room); tick(room);
  return { room: id, seat: host, token: room.keys[host] };
}
// What everyone may see: the game without its map (sent once), without the random seed, and without what bots have in mind or which one a random bot is, until somebody has won.
function view(room) {
  const { map, rng, seed, ...rest } = room.S;
  rest.players = rest.players.map(({ mind, ...p }) => p.secret && rest.winner < 0 ? { ...p, bot: 'random' } : p);
  return { v: room.v, S: rest, seats: room.keys.map((k, i) => room.S.players[i].bot ? 'bot' : k ? 'taken' : 'open'), host: room.host, undo: room.undo.length > 0 };
}
// What changed from one view to the next, as [path, value], [path] for what is gone, or [path, n, more] for a list that lost its first n and grew at the end.
function diff(a, b, at = [], out = []) {
  for (const k in a) if (b[k] === undefined) out.push([[...at, k]]);
  for (const k in b) {
    const u = a[k], v = b[k], p = [...at, k]; if (v === u || v === undefined) continue;
    if (!u || !v || typeof u !== 'object' || typeof v !== 'object' || Array.isArray(u) !== Array.isArray(v)) out.push([p, v]);
    else if (k === 'log') { const A = u.map(x => JSON.stringify(x)), B = v.map(x => JSON.stringify(x)); let n = 0; while (n < A.length && !(A.length - n <= B.length && A.slice(n).every((x, i) => x === B[i]))) n++; if (n || B.length > A.length) out.push([p, n, v.slice(A.length - n)]); }
    else if (Array.isArray(v) && v.length !== u.length) out.push([p, v]);
    else diff(u, v, p, out);
  }
  return out;
}
function apply(o, p) { // the same as in app.js
  for (const [at, ...x] of p) { const k = at.pop(), t = at.reduce((t, k) => t[k], o); if (!x.length) delete t[k]; else if (x.length > 1) t[k] = [...t[k].slice(x[0]), ...x[1]]; else t[k] = x[0]; }
}
function changed(room) {
  room.v++; room.used = Date.now(); room.patch = null;
  if (room.watchers.size) {
    const now = view(room), all = JSON.stringify(now); // written once for everybody
    if (room.last) {
      const p = JSON.stringify(diff(room.last, now)); apply(room.last, JSON.parse(p));
      if (JSON.stringify(room.last) === all) room.patch = p; else room.last = null; // only a patch that gives exactly the new view is sent
    }
    room.last ||= JSON.parse(all);
    const whole = 'data: ' + all + '\n\n', part = room.patch ? 'data: ' + answer(room, room.v - 1) + '\n\n' : whole;
    for (const w of room.watchers) w.out.write(w.parts ? part : whole);
  } else room.last = null;
  tick(room);
}
// The view as JSON for a page that has version `have`: what changed since, or all of it. `more` is an object to put with it.
function answer(room, have, more) {
  const t = have === room.v || have === room.v - 1 && room.patch ? `{"v":${room.v},"from":${have},"p":${have === room.v ? '[]' : room.patch}}` : JSON.stringify(view(room));
  return more ? t.slice(0, -1) + ',' + JSON.stringify(more).slice(1) : t;
}
let bots = null;
function think(room) { // one step by a bot, in the other thread
  if (!bots) {
    const w = bots = new Worker(__filename, { workerData: 'bots' }); w.unref();
    w.on('message', ({ id, S, error }) => {
      const room = rooms.get(id); if (!room?.busy) return;
      room.busy = false; if (error) { room.sent = 1; return console.error('Bot failed in room ' + id, error); }
      room.sent = 2; room.S = { ...S, map: room.S.map }; room.undo = []; changed(room);
    });
    w.on('error', x => { console.error('The bots stopped', x); bots = null; for (const room of rooms.values()) { room.sent = 0; if (room.busy) { room.busy = false; tick(room); } } });
  }
  const { map, ...S } = room.S; room.busy = true;
  bots.postMessage({ id: room.id, ...(!room.sent && { map }), ...(room.sent < 2 && { S }) });
}
function tick(room) { // bots take one action at a time, with a pause so people can follow
  const S = room.S;
  if (room.timer || room.busy || S.phase === 'over' || !S.players[S.turn].bot) return;
  room.timer = setTimeout(() => { room.timer = null; if (rooms.get(room.id) === room) think(room); }, botMs * Math.min(1, 6 / S.players.length)); // quicker at a crowded table
}
const seatOf = (room, token) => typeof token === 'string' && token ? room.keys.indexOf(token) : -1;
const humanSeat = (room, i) => Number.isInteger(i) && !!room.S.players[i] && !room.S.players[i].bot;

function join(room, { seat, token }) { // take an open seat, or come back to your own
  if (!humanSeat(room, seat)) throw Error('That seat is not open.');
  if (room.keys[seat]) { if (token !== room.keys[seat]) throw Error('Someone else has that seat.'); return { token }; }
  room.keys[seat] = newKey(); changed(room);
  return { token: room.keys[seat] };
}
function free(room, { token, seat }) { // the host opens a seat again, for when somebody has gone
  if (seatOf(room, token) !== room.host) throw Error('Only the host can free a seat.');
  if (!humanSeat(room, seat) || seat === room.host || !room.keys[seat]) throw Error('That seat cannot be freed.');
  room.keys[seat] = null; room.undo = []; changed(room);
  return {};
}

// ---------- actions ----------
const ARGS = { chooseHome: 1, roll: 0, draw: 2, buyFerry: 1, endTurn: 0, enter: 1, runRoll: 0, oneMoreTurn: 0, undo: 0 };
function act(room, { token, action, args, have }) { // the answer is JSON text
  const S = room.S, seat = seatOf(room, token), hex = i => Number.isInteger(i) && i >= 0 && i < S.map.t.length;
  const no = (error, more) => answer(room, have, { error, ...more });
  if (seat < 0) return no('That seat is not yours any more.', { lost: true });
  if (!Object.hasOwn(ARGS, action) || !Array.isArray(args) || args.length !== ARGS[action]) return no('The server does not know that move.');
  let err; room.sent = Math.min(room.sent, 1);
  if (action === 'oneMoreTurn') err = R.oneMoreTurn(S); // anyone at the table may ask
  else if (S.phase === 'over') err = 'The game is over.';
  else if (seat !== S.turn) err = 'It is not your turn.';
  else if (action === 'undo') { // only track built and ferries bought in this turn; a roll or a race cannot be taken back
    if (!room.undo.length) err = 'There is nothing to undo.';
    else room.S = { ...JSON.parse(room.undo.pop()), map: S.map };
    if (!err) { changed(room); return answer(room, have); }
  }
  else if (action === 'enter' ? args[0] !== null && !(Array.isArray(args[0]) && args[0].length <= S.map.t.length && args[0].every(hex)) : !args.every(hex)) err = 'That move does not fit the board.';
  else {
    const { map, ...rest } = S, ran = S.ran, before = action === 'draw' || action === 'buyFerry' ? JSON.stringify(rest) : '';
    err = R[action](S, ...args);
    if (!err && before && S.turn === seat && S.phase === 'act' && S.ran === ran) { room.undo.push(before); changed(room); return answer(room, have); }
  }
  if (err) return no(err);
  room.undo = []; changed(room);
  return answer(room, have);
}

// ---------- http ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const zips = req => /\bgzip\b/.test(req.headers['accept-encoding'] || '');
function json(req, res, code, d) { // d: an object, or JSON text
  if (typeof d !== 'string') d = JSON.stringify(d);
  const head = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (d.length < 1400 || !zips(req)) { res.writeHead(code, head); return res.end(d); }
  zlib.gzip(d, { level: 1 }, (e, z) => { res.writeHead(code, e ? head : { ...head, 'Content-Encoding': 'gzip' }); res.end(e ? d : z); });
}
const PRIVATE = '/rail-maps/rail-maps.js', here = req => /^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress || '') && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '') && !req.headers['x-forwarded-for'] && !req.headers.forwarded; // a tunnel or proxy also calls from this computer
function file(name, req, res) { // only the game's own pages, scripts and styles, from this folder
  const own = name === PRIVATE && here(req);
  name = name === '/' ? 'index.html' : name.slice(1);
  const type = TYPES[path.extname(name)];
  if (req.method !== 'GET' || !type || !own && !/^[\w-][\w.-]*$/.test(name)) { res.writeHead(404); return res.end('Not found'); }
  const at = path.join(__dirname, own ? '..' : '', name);
  fs.stat(at, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const zip = zips(req), tag = `W/"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, head = { 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: tag, Vary: 'Accept-Encoding' }; // the browser keeps it, and asks each time whether it is still the same
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    const send = d => { res.writeHead(200, zip ? { ...head, 'Content-Encoding': 'gzip' } : head); res.end(d); };
    if (zip && zipped.get(at)?.tag === tag) return send(zipped.get(at).d);
    fs.readFile(at, (e, d) => {
      if (e) { res.writeHead(404); return res.end('Not found'); }
      if (!zip) return send(d);
      zlib.gzip(d, (e, z) => { if (e) { res.writeHead(500); return res.end(); } zipped.set(at, { tag, d: z }); send(z); });
    });
  });
}
const zipped = new Map(); // file -> { tag, d }
const read = req => new Promise((ok, no) => {
  let n = 0; const parts = [];
  req.on('data', c => { n += c.length; if (n > LIMIT.body) { no(Error('That is too much to send.')); req.destroy(); } else parts.push(c); });
  req.on('end', () => { try { const d = JSON.parse(Buffer.concat(parts).toString() || '{}'); ok(d && typeof d === 'object' ? d : {}); } catch { no(Error('That was not JSON.')); } });
  req.on('error', no);
});
function watch(room, req, res, parts) { // a stream of states; anyone with the code may watch. parts: this page can put changes together
  if (room.watchers.size >= LIMIT.watchers) return json(req, res, 503, { error: 'Too many people are watching this game.' });
  const zip = zips(req), out = zip ? zlib.createGzip({ flush: zlib.constants.Z_SYNC_FLUSH, windowBits: 14, memLevel: 7 }) : res, w = { out, parts };
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no', ...(zip && { 'Content-Encoding': 'gzip' }) });
  if (zip) out.pipe(res);
  out.write('retry: 2000\n\ndata: ' + JSON.stringify(view(room)).slice(0, -1) + ',"map":' + JSON.stringify(room.S.map) + '}\n\n');
  room.watchers.add(w); req.on('close', () => { room.watchers.delete(w); if (zip) out.destroy(); });
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), p = url.pathname.split('/').filter(Boolean);
    if (p[0] !== 'api') return file(url.pathname, req, res);
    const room = p[1] === 'rooms' && p[2] ? rooms.get(p[2].toUpperCase()) : null;
    if (req.method === 'GET') return room && p[3] === 'events' ? watch(room, req, res, url.searchParams.has('parts')) : json(req, res, 404, { error: 'No online game has that code.' });
    if (req.method !== 'POST') return json(req, res, 405, { error: 'Not allowed.' });
    const body = await read(req);
    if (p[1] === 'rooms' && p.length === 2) return json(req, res, 200, create(body));
    if (!room) return json(req, res, 404, { error: 'No online game has that code.' });
    const f = { act, join, free }[p[3]];
    if (!f || p.length !== 4) return json(req, res, 404, { error: 'Not found.' });
    json(req, res, 200, f(room, body));
  } catch (x) { if (!res.headersSent) json(req, res, 400, { error: String(x.message || 'That did not work.') }); else res.end(); }
});
const sweep = setInterval(() => { // keep streams open through proxies, and drop games nobody has touched for a day
  for (const room of rooms.values()) {
    if (Date.now() - room.used > LIMIT.idle) { clearTimeout(room.timer); for (const w of room.watchers) w.out.end(); rooms.delete(room.id); bots?.postMessage({ id: room.id, gone: true }); }
    else for (const w of room.watchers) w.out.write(': still here\n\n');
  }
}, 25000);
sweep.unref();

// start({ port, host, botMs }) returns the listening server; stop it with .close() after .closeAllConnections()
function start({ port = 8000, host, botMs: ms } = {}) {
  if (ms !== undefined) botMs = ms;
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, host, () => ok(server)); });
}
module.exports = { start, rooms };

if (require.main === module) {
  const port = Number(process.argv[2] || process.env.PORT) || 8000, host = process.argv[3] || process.env.HOST || undefined;
  start({ port, host }).then(() => {
    console.log('Inkrail is at http://localhost:' + port);
    if (!host) for (const list of Object.values(os.networkInterfaces())) for (const a of list) if (a.family === 'IPv4' && !a.internal) console.log('On your network: http://' + a.address + ':' + port);
    console.log('Online games live in memory, and end when this server stops.');
  }, x => { console.error(x.code === 'EADDRINUSE' ? 'Port ' + port + ' is in use. Try: node server.js ' + (port + 1) : x.message); process.exit(1); });
}
