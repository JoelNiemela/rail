// Inkrail online server. No packages:  node server.js [port] [address]
// Serves the game's own files and keeps online games in memory. Each game is a room with a code.
// The server holds the game: players send actions, the server checks whose turn it is, runs the same
// engine as the browser, and sends the new state to everyone watching. Bots play here, not in the browser.
// The random seed never leaves the server, so nobody can work out the dice in advance.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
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
  const room = { id, S, keys: seats.map(() => null), host, v: 0, undo: [], watchers: new Set(), timer: null, used: Date.now() };
  room.keys[host] = newKey();
  rooms.set(id, room); tick(room);
  return { room: id, seat: host, token: room.keys[host] };
}
// What everyone may see: the game without its map (sent once), without the random seed, and without what bots have in mind or which one a random bot is, until somebody has won.
function view(room, withMap) {
  const { map, rng, seed, ...rest } = room.S;
  rest.players = rest.players.map(({ mind, ...p }) => p.secret && rest.winner < 0 ? { ...p, bot: 'random' } : p);
  return { v: room.v, S: rest, seats: room.keys.map((k, i) => room.S.players[i].bot ? 'bot' : k ? 'taken' : 'open'), host: room.host, undo: room.undo.length > 0, ...(withMap && { map }) };
}
function changed(room) {
  room.v++; room.used = Date.now();
  const data = 'data: ' + JSON.stringify(view(room)) + '\n\n';
  for (const res of room.watchers) res.write(data);
  tick(room);
}
function tick(room) { // bots take one action at a time, with a pause so people can follow
  const S = room.S;
  if (room.timer || S.phase === 'over' || !S.players[S.turn].bot) return;
  room.timer = setTimeout(() => {
    room.timer = null;
    if (rooms.get(room.id) !== room) return;
    try { R.botStep(room.S); } catch (x) { console.error('Bot failed in room ' + room.id, x); return; }
    room.undo = []; changed(room);
  }, botMs * Math.min(1, 6 / S.players.length)); // quicker at a crowded table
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
function act(room, { token, action, args }) {
  const S = room.S, seat = seatOf(room, token), hex = i => Number.isInteger(i) && i >= 0 && i < S.map.t.length;
  const no = (error, more) => ({ ...view(room), error, ...more });
  if (seat < 0) return no('That seat is not yours any more.', { lost: true });
  if (!Object.hasOwn(ARGS, action) || !Array.isArray(args) || args.length !== ARGS[action]) return no('The server does not know that move.');
  let err;
  if (action === 'oneMoreTurn') err = R.oneMoreTurn(S); // anyone at the table may ask
  else if (S.phase === 'over') err = 'The game is over.';
  else if (seat !== S.turn) err = 'It is not your turn.';
  else if (action === 'undo') { // only track built and ferries bought in this turn; a roll or a race cannot be taken back
    if (!room.undo.length) err = 'There is nothing to undo.';
    else room.S = { ...JSON.parse(room.undo.pop()), map: S.map };
    if (!err) { changed(room); return view(room); }
  }
  else if (action === 'enter' ? args[0] !== null && !(Array.isArray(args[0]) && args[0].length <= S.map.t.length && args[0].every(hex)) : !args.every(hex)) err = 'That move does not fit the board.';
  else {
    const { map, ...rest } = S, ran = S.ran, before = action === 'draw' || action === 'buyFerry' ? JSON.stringify(rest) : '';
    err = R[action](S, ...args);
    if (!err && before && S.turn === seat && S.phase === 'act' && S.ran === ran) { room.undo.push(before); changed(room); return view(room); }
  }
  if (err) return no(err);
  room.undo = []; changed(room);
  return view(room);
}

// ---------- http ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const json = (res, code, d) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); };
const PRIVATE = '/rail-maps/rail-maps.js', here = req => /^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress || '') && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '') && !req.headers['x-forwarded-for'] && !req.headers.forwarded; // a tunnel or proxy also calls from this computer
function file(name, req, res) { // only the game's own pages, scripts and styles, from this folder
  const own = name === PRIVATE && here(req);
  name = name === '/' ? 'index.html' : name.slice(1);
  const type = TYPES[path.extname(name)];
  if (req.method !== 'GET' || !type || !own && !/^[\w-][\w.-]*$/.test(name)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(__dirname, own ? '..' : '', name), (e, d) => {
    if (e) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); res.end(d);
  });
}
const read = req => new Promise((ok, no) => {
  let n = 0; const parts = [];
  req.on('data', c => { n += c.length; if (n > LIMIT.body) { no(Error('That is too much to send.')); req.destroy(); } else parts.push(c); });
  req.on('end', () => { try { const d = JSON.parse(Buffer.concat(parts).toString() || '{}'); ok(d && typeof d === 'object' ? d : {}); } catch { no(Error('That was not JSON.')); } });
  req.on('error', no);
});
function watch(room, req, res) { // a stream of states; anyone with the code may watch
  if (room.watchers.size >= LIMIT.watchers) return json(res, 503, { error: 'Too many people are watching this game.' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 2000\n\ndata: ' + JSON.stringify(view(room, true)) + '\n\n');
  room.watchers.add(res); req.on('close', () => room.watchers.delete(res));
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), p = url.pathname.split('/').filter(Boolean);
    if (p[0] !== 'api') return file(url.pathname, req, res);
    const room = p[1] === 'rooms' && p[2] ? rooms.get(p[2].toUpperCase()) : null;
    if (req.method === 'GET') return room && p[3] === 'events' ? watch(room, req, res) : json(res, 404, { error: 'No online game has that code.' });
    if (req.method !== 'POST') return json(res, 405, { error: 'Not allowed.' });
    const body = await read(req);
    if (p[1] === 'rooms' && p.length === 2) return json(res, 200, create(body));
    if (!room) return json(res, 404, { error: 'No online game has that code.' });
    const f = { act, join, free }[p[3]];
    if (!f || p.length !== 4) return json(res, 404, { error: 'Not found.' });
    json(res, 200, f(room, body));
  } catch (x) { if (!res.headersSent) json(res, 400, { error: String(x.message || 'That did not work.') }); else res.end(); }
});
const sweep = setInterval(() => { // keep streams open through proxies, and drop games nobody has touched for a day
  for (const room of rooms.values()) {
    if (Date.now() - room.used > LIMIT.idle) { clearTimeout(room.timer); for (const res of room.watchers) res.end(); rooms.delete(room.id); }
    else for (const res of room.watchers) res.write(': still here\n\n');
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
