// Inkrail interface: play controls, test tools and the map editor.
{
const R = globalThis.Rail, B = globalThis.Board, Solo = globalThis.Solo, Think = globalThis.Think, Trade = globalThis.Trade, $ = s => document.querySelector(s), cv = $('#cv'), sheet = $('#sheet');
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const SAVE = 'inkrail-1', LIB = 'inkrail-maps-1';
let tab = 'play', S, draft, zoom = 1, brush = 'M', brushSize = 1, gen = { seed: 7, sea: 25, rough: 25, towns: 29, rivers: 14, w: 39, h: 35 };
let setup = { seats: ['human', 'random', 'random'], seed: 7, rules: {}, ruleset: 'schmidt' };
let hist = [], redo = [], mapHist = [], opt = { coords: false, costs: false, heat: false, holdBots: false, delay: 260, pen: 0, inspect: 'draw' };
let from = -1, hover = null, down = false, last = -1, riverMode = null, simHeat = null, via = -1, choice = 0, sim = null, timer = 0, stroke = false;
let net = null, offline = null; // online play: see below. The game on this screen waits in `offline` meanwhile.
const MAPS = () => { try { return JSON.parse(localStorage.getItem(LIB)) || {}; } catch { return {}; } };

// ---------- saving ----------
const pack = () => { const { map, ...rest } = offline || S; return { S: rest, map, draft, tab, opt, setup, gen }; };
let saveT = 0; const save = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(SAVE, JSON.stringify(pack())); } catch {} };
const persist = () => { if (net && tab !== 'map') return; /* online, only the map editor has anything new to keep */ saveT ||= setTimeout(save, 500); }; // not put off by the next move: bots may not pause for long
addEventListener('pagehide', () => { if (saveT) save(); });
function unpack(d) {
  const map = R.checkMap(d.map), g = JSON.parse(JSON.stringify(d.S ?? null), (k, v) => typeof v === 'string' ? v.replace(/[<>&"']/g, '') : v);
  if (!g || !Array.isArray(g.players) || !g.players.length || g.players.length > R.NAMES.length || !g.rules || !g.lines || !Array.isArray(g.used)) throw Error('That is not a saved game.');
  if (g.mode !== 'rail') throw Error('That game used the old Inkrail rules, which are gone.');
  const okAt = i => i === -1 || LANDAT(map, i);
  if (!g.players.every(p => okAt(p.at) && okAt(p.home)) || !Object.keys(g.lines).every(k => R.adjacent(map, ...k.split('_').map(Number)))) throw Error('The game does not fit its map.');
  g.players.forEach((p, i) => { p.name = R.NAMES[i]; p.won ??= p.delivered || 0; }); g.log = (g.log || []).filter(l => g.players[l.who]);
  if ((g.trade || g.phase === 'trade') && !Trade.check({ ...g, map })) throw Error('That is a Passengers game under older rules, or not a saved game.');
  S = { ...g, map }; if (S.phase === 'solo') Solo.lay(S, Solo.network({ lines: S.lines, ferries: S.ferries || {} }));
  if (d.draft) draft = R.checkMap(d.draft);
  if (d.setup) setup = { ruleset: 'schmidt', ...d.setup }; if (setup.rules?.target) setup.rules = {}; // rule numbers of the old game
  setup.seats = setup.seats.filter(x => x && x !== 'none').slice(0, R.NAMES.length).map(x => ['human', ...R.BOTS.map(b => b.id)].includes(x) ? x : 'random'); // there used to be only one bot
  if (d.gen && !(d.gen.w === 22 && d.gen.h === 15)) gen = d.gen; /* 22 x 15 was the old usual size */ if (d.opt) opt = { ...opt, ...d.opt };
}
const LANDAT = (m, i) => Number.isInteger(i) && i >= 0 && i < m.t.length && m.t[i] !== '~';

// ---------- board look ----------
const LOOK = 'inkrail-look-1';
let look = { grid: false };
try { look.grid = !!JSON.parse(localStorage.getItem(LOOK))?.grid; } catch {}
function setLook(a) { look = { ...look, ...a }; try { localStorage.setItem(LOOK, JSON.stringify(look)); } catch {} B.setGrid(look.grid); paint(); }
const lookBox = () => `<section><details id="look"><summary>Board look</summary>
  <label class="ck"><input type="checkbox" id="lk-grid" data-in="look" ${look.grid ? 'checked' : ''}>Strong grid</label></details></section>`;

// ---------- actions and history ----------
const snap = () => { const { map, ...rest } = S; return { j: JSON.stringify(rest), map }; };
const restore = h => { S = { ...JSON.parse(h.j), map: h.map }; };
let fresh = false; // a message stays up through the next render, then the prompt returns
const say = (t, bad) => { $('#msg').textContent = t; $('#msg').className = bad ? 'bad' : ''; fresh = !!t; };
function act(fn, hard = false) { // hard: Play mode cannot undo past it, because it revealed something
  const h = snap(), err = fn();
  if (err) { say(err, true); return false; }
  h.hard = hard; hist.push(h); if (hist.length > 400) hist.shift(); redo = []; return true;
}
function undo() { if (net) { if (net.undo && human()) go('undo'); return; } const h = hist.at(-1); if (!h || (tab === 'play' && h.hard)) return; redo.push({ ...snap(), hard: h.hard }); restore(hist.pop()); from = -1; if (tab === 'test') opt.holdBots = true; say('Undone.'); render(); }
function redoIt() { const h = redo.pop(); if (!h) return; hist.push({ ...snap(), hard: h.hard }); restore(h); render(); }

// ---------- online play: the server holds the game; this page sends moves and shows what comes back ----------
// net is null in a game on this screen. Otherwise: room code, this page's seat (-1 when only watching) and its secret,
// the version, seats and map last heard from the server, and the moves still on their way.
const NET = 'inkrail-net-1', NOSERVER = 'No answer from the game server. Online play needs it: run “node server.js” and open the address it prints.';
const seatKeys = () => { try { return JSON.parse(localStorage.getItem(NET)) || {}; } catch { return {}; } }; // { room: { seat: secret } }, to come back to a seat
function keepKey(room, seat, token) {
  const k = seatKeys(); if (token) (k[room] ||= {})[seat] = token; else if (k[room]) delete k[room][seat];
  for (const r of Object.keys(k).slice(0, -8)) delete k[r];
  try { localStorage.setItem(NET, JSON.stringify(k)); } catch {}
}
async function post(path, body) {
  let r; try { r = await fetch('api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw Error(NOSERVER); }
  const d = await r.json().catch(() => null);
  if (!d || typeof d !== 'object') throw Error(NOSERVER);
  return d;
}
async function api(path, body) { const d = await post(path, body); if (d.error) throw Object.assign(Error(d.error), { said: true }); return d; }
const fail = x => say(x.message, true);
const link = () => location.origin + location.pathname + '?room=' + net.room;
const remember = () => { try { sessionStorage.setItem(NET, JSON.stringify({ room: net.room, seat: net.seat })); } catch {} }; // this tab's seat, for a reload
let away = false; // the page is being left or reloaded: its stream closing then does not mean the game has ended
for (const t of ['beforeunload', 'pagehide']) addEventListener(t, () => { away = true; }); // the stream closes between these two
addEventListener('pageshow', e => { away = false; if (e.persisted && net?.es.readyState === 2) connect(net.room, net.seat); });
function connect(room, seat = -1) {
  const back = offline || S; if (net) net.es.close();
  offline = back; from = last = via = -1; choice = 0; if (tab === 'test') tab = 'play';
  const n = net = { room, seat: -1, token: null, v: -1, seats: [], host: -1, undo: false, map: null, raw: null, busy: 0, wait: false, held: null, dirty: false, chain: Promise.resolve() };
  try { history.replaceState(null, '', '?room=' + room); } catch {}
  n.es = new EventSource('api/rooms/' + room + '/events?parts=1');
  n.es.onmessage = e => { if (net === n) got(JSON.parse(e.data)); };
  n.es.onerror = () => {
    if (net !== n || away) return;
    if (n.es.readyState !== 2) return say('Connection lost. Trying again…', true); // the browser reconnects by itself
    leave(); say(location.protocol === 'file:' ? NOSERVER : n.v < 0 ? 'No online game has that code on this server.' : 'That online game has ended.', true); render();
  };
  if (seat >= 0) take(seat); else remember();
  render();
}
function leave() {
  if (!net) return;
  net.es.close(); net = null; S = offline; offline = null; from = last = via = -1; choice = 0;
  try { sessionStorage.removeItem(NET); history.replaceState(null, '', location.pathname); } catch {}
}
const clean = x => JSON.parse(JSON.stringify(x), (k, v) => typeof v === 'string' ? v.replace(/[<>&"']/g, '') : v);
function whole(n, m) { // the server sends all of its state, or only what changed since version `from`: n.raw is the newest whole one. Each change is [path, value], [path] for what is gone, or [path, n, more] for a list that lost its first n and grew at the end
  if (m.S && (!n.raw || m.v >= n.raw.v)) n.raw = { ...m, map: null, S: clean(m.S) };
  else if (m.p && m.from === n.raw?.v) {
    for (const [at, ...x] of clean(m.p)) { const k = at.pop(), t = at.reduce((t, k) => t[k], n.raw); if (!x.length) delete t[k]; else if (x.length > 1) t[k] = [...t[k].slice(x[0]), ...x[1]]; else t[k] = x[0]; }
    n.raw.v = m.v;
  }
  return m.S || m.p ? n.raw : null;
}
function got(m) {
  if (m.map) net.map = R.checkMap(m.map);
  m = whole(net, m); if (!m) return;
  if (net.busy) { if (!net.held || m.v >= net.held.v) net.held = m; } else if (m.v > net.v || net.dirty) adopt(m);
}
function adopt(m) { // the server's word replaces whatever this page had
  const g = JSON.parse(JSON.stringify(m.S)); // a copy, as a move may show here before the server has it
  g.players.forEach((p, i) => { p.name = R.NAMES[i]; });
  S = { ...g, map: net.map }; Object.assign(net, { v: m.v, seats: m.seats, host: m.host, undo: m.undo, dirty: false });
  if (!human() || S.phase !== 'act') from = last = -1;
  if (!human() || S.phase !== 'enter') { via = -1; choice = 0; }
  render();
}
function send(action, args = [], wait = true) { // moves go one at a time, in order; `wait` holds further moves until the answer
  const n = net; n.busy++; if (wait) n.wait = true;
  n.chain = n.chain.then(async () => {
    let d = null;
    try { d = await post('rooms/' + n.room + '/act', { token: n.token, action, args, have: n.raw?.v }); } catch (x) { n.dirty = true; if (net === n) fail(x); }
    if (net !== n) return;
    if (d?.error) say(d.error, true);
    if (d?.lost) { keepKey(n.room, n.seat); n.seat = -1; n.token = null; remember(); }
    d = d && whole(n, d); if (d && (!n.held || d.v >= n.held.v)) n.held = d;
    if (--n.busy) return;
    const h = n.held; n.held = null; n.wait = false;
    if (h) adopt(h); else render();
  });
}
// go: a move by name. On this screen it is played and kept for undo; online it is sent.
const go = (name, args = [], hard = true) => !net ? act(() => R[name](S, ...args), hard) : net.wait || net.seat < 0 ? false : (send(name, args), true);
function netDraw(a, b) { // track shows at once when nothing random can follow; the server's answer comes after
  if (net.wait) return false;
  const err = R.canDraw(S, a, b); if (err) { say(err, true); return false; }
  const ends = !S.late && R.unlinked(S) - [a, b].filter(i => R.townAt(S.map, i) && S.linked[i] === undefined).length <= S.rules.leave; // building would end, and a race is drawn
  if (!ends) { R.draw(S, a, b); net.undo = true; }
  send('draw', [a, b], ends); return true;
}
const drawLine = (a, b) => net ? netDraw(a, b) : act(() => R.draw(S, a, b));
async function take(i) { // sit down in an open seat, or come back to one this browser holds
  const n = net; i = +i; const old = seatKeys()[n.room]?.[i];
  try { const d = await api('rooms/' + n.room + '/join', { seat: i, token: old }); keepKey(n.room, i, d.token); if (net === n) { n.seat = i; n.token = d.token; } }
  catch (x) { if (old && x.said) keepKey(n.room, i); if (net === n) fail(x); }
  if (net === n) { remember(); render(); }
}
async function hostGame() {
  setSeats(); const v = newMap ?? inPlay();
  const own = v.startsWith('p:') && R.PRESETS[v.slice(2)], map = v === 'r' ? 'r' : own ? own.kind === 'private' ? own.map : +v.slice(2) /* the server has no private maps, so it is sent one */ : v.startsWith('s:') ? R.checkMap(MAPS()[v.slice(2)]) : S.map;
  const d = await api('rooms', { seats: setup.seats, map, mapName: Number.isInteger(map) ? R.PRESETS[map].name : '', rules: setup.rules, ruleset: setup.ruleset });
  keepKey(d.room, d.seat, d.token); connect(d.room, d.seat);
}
function onlineBox() {
  if (!net) return `<section><details id="net"><summary>Join an online game</summary>
  <label>Room code<input id="code" maxlength="5" autocomplete="off" autocapitalize="characters" style="width:110px;text-transform:uppercase"></label><div class="row">${btn('join', 'Join')}</div>
  <p class="soft">To host one, open New game and press Host online game.</p></details></section>`;
  const mine = seatKeys()[net.room] || {}, local = /^(localhost|127\.|\[::1\])/.test(location.host);
  const sit = net.seat >= 0 ? '' : net.seats.map((s, i) => s === 'open' ? btn('take', 'Play ' + R.NAMES[i], `data-v="${i}" class="go"`) : s === 'taken' && mine[i] ? btn('take', 'Carry on as ' + R.NAMES[i], `data-v="${i}" class="go"`) : '').join('');
  const open = net.seats.map((s, i) => s === 'open' ? R.NAMES[i] : '').filter(Boolean);
  const frees = net.seat < 0 || net.seat !== net.host ? '' : net.seats.map((s, i) => s === 'taken' && i !== net.host ? btn('free', 'Free ' + R.NAMES[i] + '’s seat', `data-v="${i}"`) : '').join(''); // the host's to give
  return `<section><h2>Online game <span class="soft">room ${net.room}</span></h2>
  ${net.seat < 0 && net.v >= 0 ? `<p>${sit ? 'Choose a colour to join.' : 'Every seat is taken. You are watching.'}</p><div class="row" style="margin-bottom:8px">${sit}</div>` : ''}
  ${open.length && net.seat >= 0 ? `<p>Waiting for someone to join as ${open.join(' and ')}.</p>` : ''}
  <label>Link to join<input id="lnk" readonly value="${esc(link())}" style="width:230px"></label>
  ${local ? '<p class="soft">On other devices, use this computer’s network address in place of localhost. The server prints it when it starts.</p>' : ''}
  <div class="row">${btn('copyLink', 'Copy link')}${btn('leave', 'Leave')}</div>
  ${frees ? `<p class="soft" style="margin-top:8px">If someone has gone for good, free their seat for another player.</p><div class="row">${frees}</div>` : ''}</section>`;
}

// ---------- single player: rules and scoring are in solo.js ----------
const BEST = 'inkrail-solo-1'; // { map: { score, lines, ferries } }, the best network drawn on each map, under Solo.mapKey
let tool = 'draw', soloAsk = false, soloNow = null, best = null, bestT, before = null, pan = null;
const solo = () => S.phase === 'solo';
const bests = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch { return {}; } };
function measure() { // the score now, and the best so far on this map
  soloNow = Solo.score(S);
  if (best?.map !== S.map) { const k = Solo.mapKey(S.map), b = bests()[k]; best = { map: S.map, key: k, score: +b?.score || 0, net: b && { lines: String(b.lines).split(' '), ferries: [].concat(b.ferries ?? []) } }; }
  if (soloNow.score <= best.score) return;
  best.score = soloNow.score; best.net = Solo.network(S); const { key, score, net } = best; clearTimeout(bestT);
  bestT = setTimeout(() => { const all = bests(); if (all[key]?.score >= score) return; delete all[key]; all[key] = { score, lines: net.lines.join(' '), ferries: net.ferries }; // the newest last; the oldest go when there are very many
    for (const k of Object.keys(all).slice(0, -200)) delete all[k]; try { localStorage.setItem(BEST, JSON.stringify(all)); } catch {} }, 200);
}
const pct = x => Math.round(100 * x) + '%';
const soloInfo = () => { const n = soloNow, top = n.score === best.score && n.score > 0; return `<h2>Single player <span class="soft">${esc(S.map.name)}</span></h2>
  <div class="dice"><div class="stat"><b>${n.score}</b>score</div><div class="stat"><b>${best.score}</b>your best</div></div>
  <div class="ord"><span>Connectivity<br><span class="soft">${n.joined} of ${n.cities} cities joined</span></span><b>${pct(n.connectivity)}</b></div>
  <div class="ord"><span>Thrift<br><span class="soft">Track length ${n.length}, par ${n.par}</span></span><b>${pct(n.thrift)}</b></div>
  ${soloAsk ? `<p>Take up all your track?${best.score ? ' Your best network is kept.' : ''}</p><div class="row">${btn('clearYes', 'Start over', 'class="go"')}${btn('clearNo', 'Keep it')}</div>`
    : `<div class="row">${btn('best', 'Bring back my best', top || !best.net ? 'disabled' : '')}${btn('clear', 'Start over', n.length || Object.keys(S.ferries).length ? '' : 'disabled')}</div>`}`; };
const soloFerries = () => S.map.ferries?.length ? `<section><details id="soloFerries"><summary>Ferries</summary>${S.map.ferries.map((f, i) => `<label class="ck"><input type="checkbox" id="sf${i}" data-in="soloFerry" data-v="${i}" ${S.ferries[i] !== undefined ? 'checked' : ''}>${esc(f.name)}, length ${Solo.ferryLength(S.map, i)}</label>`).join('')}</details></section>` : '';
const soloHow = () => { const r = R.RULES, n = soloNow; return `<section><details id="how"><summary>How to play</summary><ul>
  <li>Join the cities with as little track as you can. Draw anywhere, and take up what you do not need. There are no turns and no money.</li>
  <li>The score is connectivity times thrift, out of 10000.</li>
  <li>Connectivity: each trip between two cities counts 100% if your track goes the shortest way the map allows, 50% if it is twice as long, and 0 if you have not joined them. The average of all trips is your connectivity.</li>
  <li>Thrift: 100% with no track, 50% when your track is twice par, and less the more you build. Par, ${n.par} on this map, is the shortest way to join every city by lines from city to city.</li>
  <li>Length: ${r.plain} for each piece of track on plains, ${r.mountain} into or out of mountains and ${r.mountain + r.ridge} from mountain to mountain. A river adds ${S.map.costs?.river ?? r.river}${S.map.wide ? `, a broad river, drawn thicker, ${S.map.costs?.wide ?? r.wideRiver}` : ''}${S.map.costs ? ' (this map’s own price)' : ''}.${S.map.desert ? ` Desert or swamp, drawn yellow, adds ${r.desert ?? 1} for each half hex, but does not slow trains.` : ''} Trips are measured the same way.</li>${S.map.blocked?.length ? `
  <li>A double line between two hexes is water, a cliff or a closed border that nobody can build across.${S.map.ferries?.length ? ' Ferries may cross.' : ''}</li>` : ''}${S.map.ferries?.length ? `
  <li>Ferries: tap a dashed line at sea to take that ferry, or choose it in the list. It counts as length ${r.ferryCost} unless the list says otherwise, however far it sails, and goes from port to port.</li>` : ''}
  <li>Every city counts the same, small towns too. A dashed ring marks those outside your largest network.${S.map.abroad ? ' Abroad, shaded grey, a line may only end on the first hex across the border.' : ''}${S.map.specials ? ' Places off the map do not count here.' : ''}</li></ul></details></section>`; };
function soloTray() {
  $('#solo').hidden = !solo() || tab !== 'play'; if ($('#solo').hidden) return;
  $('#soloNow').innerHTML = `<b>${soloNow.score}</b> connectivity ${pct(soloNow.connectivity)}, track ${soloNow.length}`;
  for (const b of $('#solo').querySelectorAll('button')) { const d = b.dataset; if (d.do === 'tool') b.setAttribute('aria-pressed', d.v === tool); else b.disabled = !(d.do === 'undo' ? hist : redo).length; }
}
function soloLive() { measure(); soloTray(); $('#soloBox').innerHTML = soloInfo(); shown = []; paint(); persist(); } // while drawing: only what changes
function soloAct(fn) { soloAsk = false; return act(fn); }
function startSolo(map) {
  leave(); S = Solo.newSolo(R.cloneMap(map));
  hist = []; redo = []; from = last = -1; tab = 'play'; tool = 'draw'; soloAsk = false; if (newMap !== 'r') newMap = null; render();
}
function soloPress(h) {
  before = null; from = last = -1; if (tool === 'move') return;
  if (S.map.t[h.i] === '~') {
    const f = (S.map.ferries || []).map((f, i) => i).filter(i => S.map.ferries[i].path.includes(h.i));
    if (f.length > 1) say('Several ferries sail here. Choose one in the list of ferries.', true);
    else if (f.length && (S.ferries[f[0]] === undefined) === (tool === 'draw')) { const name = S.map.ferries[f[0]].name; if (soloAct(() => Solo.ferry(S, f[0]))) say(tool === 'draw' ? 'You take the ferry ' + name + '.' : 'You give up the ferry ' + name + '.'); }
    return render();
  }
  from = last = h.i; before = snap(); paint();
}
function soloDrag(h) { // one stroke is one step of undo
  if (tool === 'move' || !before) return;
  let done = 0, err = '';
  while (last !== h.i) {
    const to = Solo.toward(S.map, last, h.i), k = R.key(last, to), has = !!S.lines[k];
    if (tool === 'erase' ? has : !has) { err = Solo[tool](S, last, to); if (!err) done++; }
    last = err ? h.i : to; // at water the pen lifts, and goes down again where the hand is
  }
  from = S.map.t[last] === '~' ? -1 : last;
  if (err) say(err, true); else if (done) say('');
  if (done) { if (hist.at(-1) !== before) { hist.push(before); if (hist.length > 400) hist.shift(); redo = []; } soloAsk = false; soloLive(); } else paint();
}
const soloHints = () => { const i = tool !== 'draw' ? -1 : down ? from : hover ? hover.i : -1; return i < 0 ? [] : R.neighbours(S.map)[i].filter(j => j >= 0 && !S.lines[R.key(i, j)] && !Solo.allowed(S.map, i, j)).map(j => ({ a: i, b: j, c: R.trackCost(S.map, i, j), ok: true })); };

// ---------- Passengers (called trade here): a prototype of a game about money. Rules in trade.js, panel in trade-ui.js ----------
const trade = () => !!S.trade, TU = globalThis.TradeUI({ S: () => S, tip: () => hist.at(-1), hist: () => hist, act: (f, hard) => act(f, hard), snap: () => snap(), push: h => { hist.push(h); if (hist.length > 400) hist.shift(); redo = []; }, say: (t, bad) => say(t, bad), esc, btn: (...x) => btn(...x), render: () => render(), paint: () => paint(), pct: x => pct(x) });
let tradeT = 0;
function startTrade(map) {
  leave(); if (!seedSet) setup.seed = newSeed(); seedSet = false;
  S = Trade.newTrade(R.cloneMap(map), { bots: setup.seats.map(x => x !== 'human'), seed: setup.seed | 0, rounds: setup.tradeRounds | 0 });
  hist = []; redo = []; from = last = -1; tab = 'play'; TU.reset(); if (newMap !== 'r') newMap = null; render();
}
function tradeLoop() { // a bot plays its whole turn at once
  clearTimeout(tradeT); if (net || !trade() || Trade.over(S) || !S.players[S.turn].bot || tab === 'map' || document.hidden) return;
  const s = S, tip = hist.at(-1); tradeT = setTimeout(() => { if (S !== s || hist.at(-1) !== tip) return tradeLoop(); act(() => Trade.botTurn(S), true); render(); }, Math.max(60, opt.delay * 6 / Math.max(3, S.players.length)));
}

const newSeed = () => 1 + Math.floor(Math.random() * 999999); let seedSet = false; // a seed typed in counts for the next game; otherwise each game gets a new one
function start(map, alone = setup.solo) {
  const bad = R.mapProblems(map, alone ? 1 : setup.seats.length);
  if (bad.length) { say(bad[0], true); return; }
  if (alone) return startSolo(map); if (setup.trade) return startTrade(map);
  leave(); if (!seedSet) setup.seed = newSeed(); seedSet = false;
  S = R.newGame(R.cloneMap(map), { bots: botSeats(), seed: setup.seed | 0, rules: setup.rules, ruleset: setup.ruleset });
  hist = []; redo = []; from = -1; tab = 'play'; opt.holdBots = false; via = -1; choice = 0; if (newMap !== 'r') newMap = null; render(); ahead();
}
const botSeats = () => setup.seats.map(x => x !== 'human' && x);
const human = () => S.phase !== 'over' && (net ? net.v >= 0 && S.turn === net.seat : !S.players[S.turn].bot);
function prompt_() {
  if (trade()) return TU.prompt();
  const p = R.me(S), n = p.name;
  if (solo()) return { draw: 'Drag from hex to hex to draw track.' + (S.map.ferries?.length ? ' Tap a dashed line at sea to take that ferry.' : ''), erase: 'Drag along your track to take it up.', move: 'Drag to move the map.' }[tool];
  if (net && net.v < 0) return 'Joining the online game…';
  if (S.phase === 'over') return S.players[S.winner].name + ' wins with ' + S.players[S.winner].coins + ' coins.';
  if (net && S.turn !== net.seat) return p.bot ? n + ' is playing.' : net.seats[S.turn] === 'open' ? 'Waiting for someone to join as ' + n + '.' : 'Waiting for ' + n + '.';
  if (p.bot) return n + (opt.holdBots ? ' is a bot, and bots are on hold in Test tools.' : ' is playing.');
  return { home: n + ': pick a starting city. Several players may share one.', roll: n + (S.rules.ownDie ? ': roll the die to build.' : ': roll the die. Everyone builds with the same number.'), act: n + ': drag from hex to hex to build track.',
    enter: n + ': choose a route, or click track to go a different way.', run: n + ': roll to move your train.' }[S.phase];
}
// Bots think beside the page (think.js). `ask` is the question on its way: what comes of this state. Whatever changes the game meanwhile, or pushes to `hist`, makes the answer void.
let ask = null, told = null; // told: the state as last answered, and its text
const asked = () => ask.S === S && ask.tip === hist.at(-1);
function think(kind, now) { // now: by a button, whatever is on hold
  if (ask && asked() && ask.kind === kind) { if (ask.now) ask.more++; else ask.now = now; return; }
  const h = told?.S === S && told.tip === hist.at(-1) ? { j: told.j, map: S.map } : snap(), a = ask = { kind, now, more: 0, S, h, tip: hist.at(-1), at: performance.now(), j: '' };
  Think.bots.ask(kind, h.j, S.map, (j, err) => { if (ask !== a) return; if (err) { ask = null; return say(err, true); } a.j = j; botLoop(); });
}
function botLoop() {
  clearTimeout(timer);
  if (S.trade) { if (ask) { ask = null; Think.bots.stop(); } return tradeLoop(); }
  const off = net || S.phase === 'over' || !S.players[S.turn].bot || opt.holdBots || tab === 'map' || document.hidden;
  if (ask && (net || !asked() || off && !ask.now)) { ask = null; Think.bots.stop(); }
  if (!ask) { if (off) return; think('step'); }
  if (ask.j) timer = setTimeout(answer, ask.now ? 0 : ask.at + opt.delay * Math.min(1, 6 / S.players.length) - performance.now()); // quicker at a crowded table
}
function answer() {
  if (!ask || !asked()) return botLoop();
  const { kind, more, h, j } = ask; ask = null; h.hard = true; hist.push(h); if (hist.length > 400) hist.shift(); redo = [];
  S = { ...JSON.parse(j), map: h.map }; told = { S, tip: h, j }; if (more) { think(kind, true); ask.more = more - 1; } render();
}
// ---------- templates ----------
const pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = n => `<svg viewBox="0 0 44 44" aria-label="${n}"><rect x="2" y="2" width="40" height="40" rx="9" fill="var(--sheet)" stroke="var(--ink)" stroke-width="3"/>${pips[n].map(k => `<circle cx="${12 + k % 3 * 10}" cy="${12 + Math.floor(k / 3) * 10}" r="3.8" fill="var(--ink)"/>`).join('')}</svg>`;
const town = i => esc(R.townName(S.map, i));
const num = (id, v, min, max, step = 1) => `<input type="number" id="${id}" value="${v}" min="${min}" max="${max}" step="${step}">`;
const opts = (a, v) => a.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
const btn = (d, t, x = '') => `<button data-do="${d}" ${x}>${t}</button>`;

// A seat that was set to Random bot keeps its secret until somebody has won. Bots in games saved before there were several play as the first.
const hidden = p => p.secret && S.winner < 0, botName = p => hidden(p) ? 'Random bot' : (R.BOTS.find(b => b.id === p.bot) || R.BOTS[0]).name;
const seatTag = (p, i) => net ? i === net.seat ? 'you' : p.bot ? botName(p) : net.seats[i] === 'open' ? 'open seat' : '' : p.bot ? botName(p) : '';
const scores = () => `<section class="scores"><h2>${S.ran ? `Race ${S.ran} <span class="soft">${S.extra ? `${S.players[S.winner].name} won, playing on` : S.rules.winAt > 0 && S.rules.races >= 200 ? 'first to ' + S.rules.winAt + ' coins' : 'of ' + S.rules.races}</span>` : `Building, round ${S.round} <span class="soft">${R.unlinked(S)} cities not linked, ends at ${S.rules.leave}${S.lastAt !== undefined ? ', or after round ' + S.lastAt : ''}</span>`}</h2>${S.players.map((p, i) => `
  <div class="pl ${i === S.turn && S.phase !== 'over' ? 'on' : ''}" style="--c:var(--p${i})"><i></i><span>${p.name}${seatTag(p, i) && ` <span class="soft">${seatTag(p, i)}</span>`}</span><span class="soft">${S.phase === 'act' && p.ink ? p.ink + ' to build' : ''}</span><span><b>${p.coins}</b><span class="unit"> coins</span></span></div>`).join('')}</section>`;
// Just for fun: each network measured as in single player, by the player's own track and ferries. Counted again only when it has changed.
const nets = []; let netMap = null;
const netsNow = () => { if (netMap !== S.map) { netMap = S.map; nets.length = 0; sum = { k: '', v: NONE, ms: 0 }; } const k = S.players.map(() => ''); for (const e in S.lines) for (const i of S.lines[e]) k[i] += e + ' '; for (const f in S.ferries) k[S.ferries[f]] += f + ' ';
  return [...k.map((k, i) => !k ? NONE : nets[i]?.k === k ? nets[i].v : (nets[i] = { k, v: Solo.score(S, i) }).v), together(k.join('|'))]; };
let sum, sumT = 0; // everybody's track as one network: every piece laid changes it, so where it takes long it waits up to a second
function together(k) {
  if (k === sum.k) return sum.v; if (!/\d/.test(k)) return NONE;
  if (sum.ms > 5) sumT ||= setTimeout(() => { sumT = 0; sum.ms = 0; if (S.phase !== 'solo' && !S.trade) panel(); }, 1000);
  else { const t = performance.now(); sum = { k, v: Solo.score(S, -1) }; sum.ms = performance.now() - t; }
  return sum.v;
}
const NONE = { joined: 0, connectivity: 0, thrift: 1, score: 0 }, ahead = () => { const m = S.map; setTimeout(function more() { if (m === S.map && !Solo.survey(m, performance.now() + 8)) setTimeout(more, 8); }, 50); }; // the map is surveyed in small pieces, before anyone has track to measure
const netBox = () => { const now = netsNow(); return `<section id="nets"><h2>Networks <span class="soft">just for fun</span></h2><table><tr class="soft"><td></td><th scope="col">Cities</th><th scope="col">Connectivity</th><th scope="col">Thrift</th><th scope="col">Score</th></tr>${now.map((n, i) => { const p = S.players[i];
  return `<tr ${p ? `style="--c:var(--p${i})"` : 'class="all"'}><th scope="row">${p ? '<i></i>' + p.name : 'Combined'}</th><td>${n.joined}</td><td>${pct(n.connectivity)}</td><td>${pct(n.thrift)}</td><td>${n.score}</td></tr>`; }).join('')}</table><p class="soft">Measured as in single player, on each player’s own track and ferries, out of 10000. Combined counts everybody’s as one network. It does not affect who wins.</p></section>`; };
function turnActions(p) {
  if (S.phase === 'home') return '<p>Pick a starting city: ' + R.homes(S).map(town).join(', ') + '.</p>';
  if (S.phase === 'roll') return btn('roll', S.rules.ownDie ? 'Roll to build' : 'Roll for everyone', 'class="go"');
  if (S.phase === 'act') return `<div class="dice">${(S.dice || []).map(v => die(v).replace('<svg', '<svg width="44"')).join('')}<div class="stat"><b>${p.ink}</b>${S.late ? 'coins you may spend' : 'left to build'}</div></div>${R.ferriesOnOffer(S).map(i => btn('ferry', 'Buy the ferry ' + esc(S.map.ferries[i].name) + ' for ' + (S.map.ferries[i].cost ?? S.rules.ferryCost), `data-v="${i}"`)).join('')}${btn('end', 'Done building', 'class="go"')}`;
  if (S.phase === 'run') return btn('raceRoll', 'Roll and move', 'class="go"');
  const o = R.routes(S, S.turn, via); choice = Math.min(choice, Math.max(0, o.length - 1));
  return `${o.length ? '<p>Your route:</p>' : '<p class="keep">No allowed route goes that way.</p>'}<div class="row">${o.map((x, i) => btn('route', `${x.moves} moves, ${x.fee ? 'pay ' + Object.entries(x.fees).map(([k, f]) => f + ' to ' + S.players[k].name).join(', ') : 'free'}`, `data-v="${i}" aria-pressed="${i === choice}"`)).join('')}</div>
    ${via >= 0 ? btn('viaOff', 'Forget the detour') : ''}<div class="row" style="margin-top:8px">${o.length ? btn('enter', 'Enter the race', 'class="go"') : ''}${btn('sitOut', 'Sit out')}</div>`;
}
const raceBox = () => { const q = S.race; return !q ? '' : `<section><h2>${esc(R.raceName(S))}</h2><p class="soft">${q.name ? 'Special race. Finish on any marked hex. Station' : 'Stations'} ${q.nos.map(R.stationName).join(' and ')}. First gets ${S.rules.first}, second ${S.rules.second}.</p>${q.run.map(x => `<div class="ord"><span>${S.players[x.p].name}</span><b>${x.left >= 0 ? 'arrived' : x.path.length - 1 - x.k + ' hexes to go'}</b></div>`).join('') || '<p class="soft">Nobody has entered yet.</p>'}${S.phase === 'run' && S.dice ? `<div class="dice">${S.dice.map(v => die(v).replace('<svg', '<svg width="30"')).join('')}<span class="soft">last roll</span></div>` : ''}</section>`; };
function turnBox() {
  const p = R.me(S), mine = human(), last_ = hist.at(-1);
  let h = '';
  if (S.phase === 'over') h = `<p class="win">${S.players[S.winner].name} wins</p><p>${S.players.map(q => `${q.name}: ${q.won} races won, ${q.drawn} lines, ${q.fees} in fees${q.bot && q.secret ? `<br><span class="soft">Random bot: it was the ${botName(q)}</span>` : ''}`).join('<br>')}</p><div class="row">${!net || net.seat >= 0 ? btn('oneMore', 'One More Turn', 'class="go"') : ''}${net ? '' : btn('again', 'Play again')}</div>`;
  else if (net && !mine) h = `<p>${esc(prompt_())}</p>`;
  else if (!mine) h = `<p>${p.name} is ${opt.holdBots ? 'on hold' : 'playing'}.</p>${opt.holdBots ? btn('release', 'Let bots play', 'class="go"') : ''}`;
  else h = turnActions(p);
  return `<section class="now"><h2>${S.phase === 'over' ? 'Game over' : p.name + '’s turn'}</h2>${h} ${mine && (net ? net.undo : last_ && !last_.hard) ? btn('undo', 'Undo') : ''}</section>`;
}
const log = () => `<section><h2>Log</h2><ol class="log">${S.log.slice(-60).reverse().map(l => `<li style="--c:var(--p${l.who})"><em>${S.players[l.who].name}</em> ${esc(l.text)}</li>`).join('')}</ol></section>`;
const rulesText = () => { const r = S.rules; return `<section><details id="how"><summary>How to play</summary><p class="soft">Rules: ${esc(R.RULESET_NAMES[S.ruleset] || 'your own numbers')}. Choose the rulebook under New game.</p><ul>
  <li>Building: ${r.ownDie ? `each player rolls ${r.dice > 1 ? r.dice + ' dice' : 'a die'} on their turn and builds with that number` : `each round ${r.dice > 1 ? r.dice + ' dice are' : 'one die is'} rolled, and everyone builds with that number`}. What you do not use is lost.</li>
  <li>Track costs ${r.plain} on plains, ${r.mountain} into or out of mountains and ${r.mountain + r.ridge} from mountain to mountain. A river adds ${S.map.costs?.river ?? r.river}${S.map.wide ? `, a broad river, drawn thicker, ${S.map.costs?.wide ?? r.wideRiver}` : ''}${S.map.costs ? ' (this map’s own price)' : ''}.${S.map.desert ? ` Desert or swamp, drawn yellow, adds ${r.desert ?? 1} for each half hex, but does not slow trains.` : ''} Abroad, shaded grey, a line may only end on the first hex across the border, and no fees are paid there.</li>${S.map.blocked?.length ? `
  <li>A double line between two hexes is water, a cliff or a closed border that nobody can build across.${S.map.ferries?.length ? ' Ferries may cross.' : ''}</li>` : ''}
  <li>The first player to reach a city gets ${r.linkBonus} coins.${S.map.pairs ? ` Small towns that share a station number give ${r.minorBonus}; a race may start or end at either of them.` : ''}</li>${S.map.ferries?.length ? `
  <li>Ferries: with a line at one of its ports you may buy a ferry for ${r.ferryCost} coins from your account. It has one owner. ${S.map.ferryBuildOn ? 'Its owner may build on from the far port.' : 'You cannot build on from the far port.'} In a race anyone may sail: a rival pays the owner ${r.ferryFee}. Trains sail from port to port and cannot change ships at sea. Each sea hex is a move, embarking and landing take one more each${r.seaTurn ? `, and a turn begun at sea loses ${r.seaTurn}` : ''}.</li>` : ''}${S.map.specials ? `
  <li>Special races, about one in ${+(S.map.specials.per ? S.map.specials.per[1] / S.map.specials.per[0] : r.specialEvery).toFixed(1)}: from a drawn city to ${S.map.specials.runs.map(q => esc(q.name)).join(', ')}, each once. Finish on any of the marked hexes.</li>` : ''}
  <li>Outside cities, joining or crossing a rival costs ${r.joinFee}, and building alongside costs ${r.sideFee} per half hex. You pay every rival there.</li>
  <li>Building ends when ${r.leave ? 'only ' + r.leave + ' cities are' : 'no city is'} not linked${r.lastCity ? `, or ${r.lastCity} rounds after only ${r.leave + 1} ${r.leave ? 'are' : 'is'} left` : ''}. ${r.winAt > 0 && r.races >= 200 ? `Then come the races, at least ${r.minRun} hexes long, until someone has ${r.winAt} coins after a race` : `Then there are ${r.races} races, at least ${r.minRun} hexes long`}. ${r.repeat ? 'A station number can come up again and again.' : 'Each station number is used once.'}${r.winAt > 0 && r.races < 200 ? ` The game also ends when someone has ${r.winAt} coins.` : ''}</li>
  <li>After the last race, One More Turn plays on for as long as you like, just for fun: everyone builds, then ${r.buildEvery} more races, and so on. The winner stands, and used station numbers come back when they run out.</li>
  <li>The richest player decides first whether to race and by which route. It must use some of your own track. Rival track costs ${r.runFee} for every hex you use of it, a half hex too, up to ${r.runFeeCap} to one rival.</li>
  <li>${r.raceDice > 1 ? `Trains go by ${r.raceDice} dice, and each roll moves you as many hexes as they add up to.` : 'Each roll moves you that many hexes.'} Climbing into mountains takes ${r.climb} more. First gets ${r.first}, second ${r.second}, and ties share.</li>
  <li>After ${r.buildEvery > 1 ? 'every ' + r.buildEvery + ' races' : 'each race'}, poorest first, you may spend ${r.buildIncome ? 'what that race brought you' : 'up to ' + r.buildMax + ' coins'} on track.</li>
  <li>After the last race, the most coins wins.</li></ul></details></section>`; };
// New-game maps: '' is the one in play, 'p:' a preset, 'r' a random map, 's:' one saved in the map editor.
const roomFor = () => { const v = newMap ?? inPlay(), m = v.startsWith('p:') ? R.PRESETS[v.slice(2)].map : v === 'r' ? null : S.map; if (!m) return ''; const n = Trade.suggested(m), k = setup.seats.length; return `<p class="${k > n ? '' : 'soft'}" id="roomFor">Suggested for up to <b>${n}</b> players: ${m.towns.length} cities.${k > n ? ` With ${k}, some may be crowded out early.` : ''}</p>`; };
const mapCredit = () => { const v = newMap ?? inPlay(), c = v.startsWith('p:') && R.PRESETS[v.slice(2)].credit; return c ? `<p class="soft">${esc(c)}</p>` : ''; };
let newMap = null; // null until chosen, then follows the map in play
const layouts = new WeakMap(), layout = m => { let t = layouts.get(m); if (!t) layouts.set(m, t = JSON.stringify({ ...R.checkMap(m), name: '' })); return t; }; // worked out once for each map, as the panel asks at every move
const inPlay = () => { const i = R.PRESETS.findIndex(p => p.map.w === S.map.w && p.map.h === S.map.h && layout(p.map) === layout(S.map)); return i < 0 ? '' : 'p:' + i; };
const KINDS = [['official', 'Official maps'], ['fan', 'Fan-made maps'], ['made', 'Generated for this game'], ['wip', 'Work in progress'], ['private', 'Private maps']]; // a preset with no kind is official
const mapChoices = () => { const now = inPlay(), saved = Object.keys(MAPS()), v = newMap ?? now, P = R.PRESETS.map((p, i) => [p.kind || 'official', 'p:' + i, p.name]);
  return (now ? '' : opts([['', 'Current map: ' + S.map.name]], v)) + KINDS.map(([k, t]) => { const a = P.filter(p => p[0] === k).map(p => p.slice(1)); return a.length ? `<optgroup label="${t}">${opts(a, v)}</optgroup>` : ''; }).join('')
    + `<optgroup label="Other">${opts([['r', 'Random map'], ...saved.map(n => ['s:' + n, 'Saved: ' + n])], v)}</optgroup>`; };
const openAtlas = () => { const now = inPlay(), lib = MAPS();
  Picker.open([...R.PRESETS.map((p, i) => ({ value: 'p:' + i, name: p.name, kind: p.kind || 'official', place: p.place, credit: p.credit, map: p.map })), { value: 'r', name: 'Random map' },
    ...(now ? [] : [{ value: '', name: 'Current map: ' + S.map.name, map: S.map }]), ...Object.keys(lib).map(n => ({ value: 's:' + n, name: 'Saved: ' + n, map: R.checkMap(lib[n]) }))],
  newMap ?? now, v => { newMap = v; render(); $('[data-do=atlas]')?.focus(); }); };
const botList = () => R.BOTS.map(b => [b.id, b.name]);
const botTexts = () => { // each kind of bot chosen, once, below the seats
  const a = [{ id: 'random', name: 'Random bot', text: 'One of the five. Which one is told when the game is over; until then its play and the log are your clues.' }, ...R.BOTS].filter(b => setup.seats.includes(b.id));
  return `<div id="kinds" class="soft">${a.map(b => `<p><b>${esc(b.name)}</b>: ${esc(b.text.replace(/\.$/, ''))}.</p>`).join('')}</div>`; };
function seatCount(n) { // so many players: new ones are random bots, and the last leave first
  const a = setup.seats; while (a.length < n) a.push('random'); a.length = n;
}
const setupBox = () => `<section><details id="new"><summary>New game</summary>
  <div class="row" role="group" aria-label="Kind of game" style="margin-bottom:8px">${btn('alone', 'With others', `data-v="" aria-pressed="${!setup.solo && !setup.trade}"`)}${btn('alone', 'Single player', `data-v="1" aria-pressed="${!!setup.solo}"`)}${btn('alone', 'Passengers <span class="soft">prototype</span>', `data-v="trade" aria-pressed="${!!setup.trade}"`)}</div>
  ${setup.trade ? `<p>Join cities that people want to travel between, set your fares, and earn the most.</p><label>Rounds${num('tradeRounds', setup.tradeRounds || Trade.TUNE.rounds, 4, 60).replace('<input', '<input data-in="tradeRounds"')}</label>` : ''}
  ${setup.solo ? '<p>Join the cities with as little track as you can, and beat your best score.</p>' : `<label>Players${num('nPlayers', setup.seats.length, 2, R.NAMES.length).replace('<input', '<input data-in="count"')}</label>
  <div id="seats">${setup.seats.map((x, i) => `<label style="--c:var(--p${i})"><span><i></i>${R.NAMES[i]}</span><select id="seat${i}" data-in="seat" data-v="${i}" aria-describedby="kinds">${setup.trade ? opts([['human', 'Person'], ['random', 'Bot']], x === 'human' ? x : 'random') : opts([['human', 'Person'], ['random', 'Random bot'], ...botList()], x)}</select></label>`).join('')}</div>${setup.trade ? '' : botTexts()}
  <label>Game seed ${num('gseed', setup.seed, 1, 999999).replace('<input', '<input data-in="gseed"')}</label>${setup.trade ? '' : `
  <label>Rules<select id="ruleset" data-in="ruleset" style="max-width:220px">${opts(Object.entries(R.RULESET_NAMES), setup.ruleset)}</select></label>`}`}
  <label>Map<select id="newMap" data-in="newMap" style="max-width:220px">${mapChoices()}</select></label>${btn('atlas', 'Choose on the world map', 'style="width:100%;margin:4px 0 8px"')}${mapCredit()}${setup.trade ? roomFor() : ''}
  <div class="row">${btn('newGame', setup.solo ? 'Start single player' : setup.trade ? 'Start Passengers' : 'Start new game', 'class="go"')}${setup.solo || setup.trade ? '' : btn('host', 'Host online game')}</div>
  ${setup.solo ? '' : setup.trade ? '<p class="soft">Passengers is played on this screen: people take turns at it. It cannot be played online yet.</p>' : '<p class="soft">Online, each Person is a seat for someone on another device, and you take the first.</p>'}</details></section>`;

const kindBars = o => { const a = o.kinds.map(([n, w]) => n ? w / n : 0), top = Math.max(...a) || 1; return a.map((x, i) => `<div class="bar kind"><span>${esc(R.BOTS[i].name)}</span><i style="width:${x / top * 100}%"></i><span>${o.kinds[i][0] ? pct(x) : ''}</span></div>`).join(''); };
function testPanel() {
  const T = S.map.towns.map(t => [t.at, t.name]), o = sim;
  return `<section><h2>Time</h2><div class="row">${btn('undo', 'Undo', hist.length ? '' : 'disabled')}${btn('redo', 'Redo', redo.length ? '' : 'disabled')}<span class="soft">${hist.length} steps back</span></div>
   <label class="ck"><input type="checkbox" id="hold" data-in="holdBots" ${opt.holdBots ? 'checked' : ''}>Hold bots</label>
   <div class="row">${btn('botStep', 'One action')}${btn('botTurn', 'One turn')}${btn('botGame', 'Play to the end')}</div>
   <label>Bot pause, ms<input type="range" id="delay" data-in="delay" min="0" max="1000" step="20" value="${opt.delay}"></label>
   <p class="soft">These buttons let the bot act for whoever’s turn it is, people included.</p></section>
  <section><h2>Board tools</h2><div class="row">${[['draw', 'Play normally'], ['ink', 'Free track'], ['wipe', 'Wipe']].map(([k, t]) => btn('inspect', t, `data-v="${k}" aria-pressed="${opt.inspect === k}"`)).join('')}</div>
   <label>Acting as<select id="pen" data-in="pen">${opts(S.players.map((p, i) => [i, p.name]), opt.pen)}</select></label>
   <p class="soft">Free track and Wipe work by dragging from hex to hex, and ignore costs and connections.</p>
   ${[['coords', 'Show coordinates'], ['costs', 'Show track costs'], ['heat', simHeat ? 'Show traffic from the simulation' : 'Show traffic in this game']].map(([k, t]) => `<label class="ck"><input type="checkbox" id="o-${k}" data-in="${k}" ${opt[k] ? 'checked' : ''}>${t}</label>`).join('')}</section>
  <section><h2>Next roll</h2><div class="row">${[0].map(k => `<select id="f${k}" data-in="force" data-v="${k}" aria-label="Die ${k + 1}">${opts([[0, 'Random'], ...[1, 2, 3, 4, 5, 6].map(n => [n, n])], S.force[k])}</select>`).join('')}</div>
   <p class="soft">Stays fixed for every roll until set back to Random.</p></section>
  <section><h2>Players</h2><div class="pe soft"><span></span><span>Coins</span><span>To build</span><span>Played by</span></div>${S.players.map((p, i) => `<div class="pe" style="--c:var(--p${i})"><i></i>${num('c' + i, p.coins, 0, 999).replace('<input', `<input data-in="coins" data-v="${i}" aria-label="${p.name} coins"`)}${num('i' + i, p.ink, 0, 99).replace('<input', `<input data-in="pink" data-v="${i}" aria-label="${p.name} left to build"`)}<select id="b${i}" data-in="isBot" data-v="${i}" aria-label="${p.name} played by">${opts([['human', 'Person'], ...(hidden(p) ? [['random', 'Random bot']] : []), ...botList()], !p.bot ? 'human' : hidden(p) ? 'random' : p.bot === true ? R.BOTS[0].id : p.bot)}</select></div>`).join('')}
  </section>
  <section><details id="rules"><summary>Rule numbers</summary>${Object.keys(R.RULES).map(k => `<label>${R.RULE_TEXT[k]} ${num('r-' + k, S.rules[k], 0, 500).replace('<input', `<input data-in="rule" data-v="${k}"`)}</label>`).join('')}
   <p class="soft">Changes apply to this game now, and to new games and simulations.</p>${btn('ruleReset', 'Reset rules')}</details></section>
  <section><h2>Simulate bot games</h2><p class="soft">The bots take turns at the table and change seats.</p><label>Games ${num('sn', o?.n || 30, 1, 500)}</label><label>Players ${num('sp', o?.p || S.players.length, 2, R.NAMES.length)}</label>
   <div class="row">${o?.on ? btn('simStop', 'Stop') : btn('sim', 'Run on this map', 'class="go"')}</div>
   ${o?.done ? `<p style="margin-top:8px">${o.done} of ${o.n} games${o.on ? ' so far' : ''}. ${(o.rounds / o.done).toFixed(1)} building rounds, ${(o.del / o.done / o.p).toFixed(1)} race wins and ${(o.fees / o.done / o.p).toFixed(1)} fee coins per player, on average.</p><p class="soft">Wins by bot, of the games it played. An even share is ${Math.round(100 / o.p)}%.</p>${kindBars(o)}<p class="soft" style="margin-top:8px">Wins by seat</p>${o.wins.map((w, i) => `<div class="bar" style="--c:var(--p${i})"><span>${R.NAMES[i]}</span><i style="width:${w / Math.max(...o.wins) * 100}%"></i><span>${Math.round(w / o.done * 100)}%</span></div>`).join('')}` : ''}</section>
  <section><details id="state"><summary>Save or load a position</summary><textarea id="sj" aria-label="Game as text" spellcheck="false"></textarea><div class="row">${btn('stateOut', 'Copy this game')}${btn('stateIn', 'Load from the box')}</div></details></section>${log()}`;
}
const BR = [['.', 'Plain'], ['M', 'Mountain'], ['~', 'Sea'], ['river', 'River'], ['town', 'Town']];
function mapPanel() {
  const bad = R.mapProblems(draft, setup.solo ? 1 : setup.seats.length), lib = Object.keys(MAPS());
  return `<section class="now"><h2>Brush</h2><div class="row">${BR.map(([k, t]) => btn('brush', t, `data-v="${k}" aria-pressed="${brush === k}"`)).join('')}</div>
   <label>Brush size<select id="bs" data-in="brushSize">${opts([[1, 'One hex'], [2, 'Seven hexes']], brushSize)}</select></label>
   <p class="soft">${brush === 'river' ? 'Drag along the sides between hexes. Start on a river to erase.' : brush === 'town' ? 'Click land to add a town. Click a town to remove it.' : 'Drag to paint.'}</p>
   <div class="row">${btn('mapUndo', 'Undo', mapHist.length ? '' : 'disabled')}${btn('blank', 'Clear')}${btn('fromGame', 'Copy map from game')}</div></section>
  <section><h2>Use this map</h2>${bad.map(b => `<p class="warn">${esc(b)}</p>`).join('')}<div class="row">${btn('playMap', setup.solo ? 'Start single player' : 'Start a new game', `class="go" ${bad.length ? 'disabled' : ''}`)}${btn('push', 'Put into current game')}</div></section>
  <section><h2>Generate</h2>${[['seed', 'Seed', 1, 999], ['w', 'Width', 10, 150], ['h', 'Height', 8, 120], ['sea', 'Sea %', 0, 60], ['rough', 'Mountains %', 0, 80], ['towns', 'Towns', 3, 180], ['rivers', 'Rivers', 0, 100]].map(([k, t, a, b]) => `<label><span style="width:110px">${t}</span><input type="range" id="g-${k}" data-in="gen" data-v="${k}" min="${a}" max="${b}" value="${gen[k]}"><output style="width:36px">${gen[k]}</output></label>`).join('')}<div class="row">${btn('gen', 'Generate')}${btn('genNext', 'Next seed')}</div></section>
  <section><h2>Name and towns</h2><label>Map name<input id="mn" data-in="mapName" value="${esc(draft.name)}" maxlength="40" style="width:200px"></label><details id="tn"><summary>${draft.towns.length} towns</summary>${draft.towns.map((t, i) => `<label>${t.at % draft.w},${Math.floor(t.at / draft.w)}<input id="t${i}" data-in="townName" data-v="${i}" value="${esc(t.name)}" maxlength="24" style="width:220px"></label>`).join('')}</details></section>
  <section><h2>Saved maps</h2><div class="row">${btn('libSave', 'Save in this browser')}</div>${lib.map(k => `<div class="ord"><span>${esc(k)}</span><span class="row">${btn('libLoad', 'Open', `data-v="${esc(k)}"`)}${btn('libDel', 'Delete', `data-v="${esc(k)}"`)}</span></div>`).join('')}
   <details id="mio"><summary>Map as text</summary><textarea id="mj" aria-label="Map as text" spellcheck="false"></textarea><div class="row">${btn('mapOut', 'Copy map')}${btn('mapIn', 'Load from the box')}</div></details></section>`;
}

// ---------- full screen ----------
// The class `full` on the page gives the layout (style.css). The browser's own full screen comes on top where it works.
let full = false, folded = null, grip = false, back = null; // folded: the panel is down to its strip; grip: dragging moves the map; back: the view to return to
const moving = () => solo() && tab === 'play' ? tool === 'move' : full && grip;
function setFull(on) {
  if (on === full) return;
  const box = $('#scroll'), root = document.documentElement;
  if (on) { back = { zoom, x: box.scrollLeft, y: box.scrollTop, page: scrollY }; folded ??= matchMedia('(max-width:900px) and (orientation:portrait)').matches; }
  full = on; grip = false; pan = null; fingers.clear(); zoom = on ? 1 : back.zoom; if (on) box.tabIndex = 0; else box.removeAttribute('tabindex'); // the arrow keys move the map
  fullLook(); render();
  if (!on) { box.scrollTo(back.x, back.y); scrollTo(0, back.page); }
  $('#full').focus({ preventScroll: true });
  if (on) root.requestFullscreen?.().then(() => { if (!full) document.exitFullscreen(); }).catch(() => {}); // refused: the layout fills the window instead
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function fullLook() {
  const c = document.documentElement.classList; c.toggle('full', full); c.toggle('folded', full && folded); c.toggle('alone', !$('#solo').hidden);
  $('#full').textContent = full ? 'Leave full screen' : 'Full screen';
  const f = $('[data-do=fold]'), g = $('[data-do=grip]'); f.textContent = folded ? 'Show panel' : 'Hide panel'; f.setAttribute('aria-expanded', !folded);
  g.hidden = solo() && tab === 'play'; g.setAttribute('aria-pressed', grip); // single player has its own Move
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && full && !document.querySelector('dialog[open]')) setFull(false); }); // an open dialog closes first
const zoomMax = () => { const m = tab === 'map' ? draft : S.map; return full ? Math.max(6, 70 * m.w / fitWidth(m)) : 6; }; // large maps on small screens need more
function zoomTo(z, at) { zoom = Math.min(zoomMax(), Math.max(1, z)); fit(at); }
let wheel = null;
$('#scroll').addEventListener('wheel', e => { // Ctrl and the wheel, which is also what a pinch on a touchpad sends
  if (!full || !e.ctrlKey) return;
  e.preventDefault(); if (!wheel) { wheel = { z: zoom }; requestAnimationFrame(() => { const w = wheel; wheel = null; if (full) zoomTo(w.z, w.at); }); }
  wheel.z *= Math.exp(-Math.max(-30, Math.min(30, e.deltaY * (e.deltaMode ? 30 : 1))) / 100); wheel.at = [e.clientX, e.clientY];
}, { passive: false });
const fingers = new Map(); // in full screen, while moving the map: one finger moves it, two also zoom
const grasp = () => { const p = [...fingers.values()].slice(0, 2), mid = k => p.reduce((t, q) => t + q[k], 0) / p.length; return { at: [mid(0), mid(1)], wide: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0 }; };
function slide(e) {
  const was = grasp(); fingers.set(e.pointerId, [e.clientX, e.clientY]); const now = grasp();
  $('#scroll').scrollBy(was.at[0] - now.at[0], was.at[1] - now.at[1]);
  if (was.wide && now.wide) zoomTo(zoom * now.wide / was.wide, now.at);
}

// ---------- rendering ----------
let panelTab = '', shown = []; // the sections as last written: only those that differ are written again. Emptied when the page may show something else, as after typing in it
function panel() {
  const side = $('#side'), open = [...side.querySelectorAll('details[open]')].map(d => d.id), keep = {};
  if (panelTab === tab) for (const id of ['sj', 'mj', 'of', 'ot', 'op', 'sn', 'sp', 'code']) { const e = $('#' + id); if (e) keep[id] = e.value; }
  const foc = document.activeElement?.id, act_ = document.activeElement?.dataset?.do, top = side.querySelector('.log')?.scrollTop;
  const parts = (tab === 'play' && solo() ? [`<section id="soloBox">${soloInfo()}</section>`, soloFerries(), setupBox(), onlineBox(), lookBox(), soloHow()] : tab === 'play' && trade() ? [...TU.parts(), setupBox(), onlineBox(), lookBox(), TU.how(), log()] : tab === 'play' ? [scores(), turnBox(), raceBox(), netBox(), onlineBox(), net ? '' : setupBox(), lookBox(), rulesText(), log()] : tab === 'test' ? [scores(), turnBox(), raceBox(), testPanel()] : [mapPanel(), lookBox()]).filter(Boolean);
  if (panelTab === tab && tab !== 'test' && tab !== 'map' && parts.length === shown.length) { const was = [...side.children]; parts.forEach((h, i) => { if (h !== shown[i]) was[i].outerHTML = h; }); } else side.innerHTML = parts.join('');
  shown = parts;
  for (const id of open) { const d = document.getElementById(id); if (d) d.open = true; }
  for (const id in keep) { const e = $('#' + id); if (e && (e.tagName !== 'SELECT' || [...e.options].some(o => o.value === keep[id]))) e.value = keep[id]; }
  if (foc && foc !== 'cv') document.getElementById(foc)?.focus({ preventScroll: true }); else if (act_) side.querySelector(`[data-do="${act_}"]`)?.focus({ preventScroll: true });
  if (top) side.querySelector('.log').scrollTop = top;
  panelTab = tab;
}
function render() {
  if (solo()) { if (tab === 'test') tab = 'play'; measure(); } if (trade() && tab === 'test') tab = 'play';
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  cv.style.touchAction = full && moving() ? 'none' : tab === 'map' || (tab === 'test' && opt.inspect !== 'draw') || (S.phase === 'act' && human()) || trade() && TU.mine() || (solo() && tool !== 'move') ? 'none' : full ? 'pan-x pan-y' : 'auto';
  cv.style.cursor = moving() ? 'grab' : ''; soloTray(); if (full) fullLook();
  if (tab !== 'map' && !fresh) say(prompt_());
  fresh = false;
  panel(); fit(); persist(); botLoop();
}
let fitted = '', fittedMap = '';
const fitWidth = m => { const b = $('#scroll'); return full ? Math.max(100, Math.floor(Math.min(b.offsetWidth, b.offsetHeight / B.tall(m)))) : b.clientWidth; }; // in full screen, zoom 1 shows the whole map
function fit(at) { // at: the point of the window that stays put when the size changes, or else the middle
  const m = tab === 'map' ? draft : S.map, box = $('#scroll'), shape = m.w + 'x' + m.h, same = shape === fittedMap;
  if (full && !same) zoom = 1;
  const w = fitWidth(m), k = [w, zoom, shape, full].join();
  if (k !== fitted) {
    const b = box.getBoundingClientRect(), [x, y] = at || [b.left + b.width / 2, b.top + b.height / 2], o = sheet.getBoundingClientRect(), fx = (x - o.left) / o.width, fy = (y - o.top) / o.height;
    fitted = k; fittedMap = shape; B.size(cv, m, w, zoom, full ? 0 : undefined);
    if (same) { const n = sheet.getBoundingClientRect(); box.scrollBy(n.left + fx * n.width - x, n.top + fy * n.height - y); }
  }
  B.place(); paint();
}
$('#scroll').addEventListener('scroll', () => { if (B.place()) paint(); });
function hintsFor(i) {
  if (i < 0 || !R.touches(S, S.turn, i)) return [];
  return R.neighbours(S.map)[i].filter(j => j >= 0 && S.map.t[j] !== '~' && !S.lines[R.key(i, j)]?.includes(S.turn)).map(j => ({ a: i, b: j, c: R.trackCost(S.map, i, j, S.rules), ok: !R.canDraw(S, i, j) }));
}
function paint() {
  if (tab === 'map') {
    const v = { map: draft, S: null };
    if (hover) { if (brush === 'river') v.edge = hover.lean >= 0 ? [hover.i, hover.lean] : null; else v.brush = area(hover.i); }
    return B.paint(v);
  }
  if (trade()) return B.paint(TU.paint({ map: S.map, S, turn: S.turn, hover: hover ? hover.i : -1 }));
  const p = R.me(S), mine = human() && S.phase === 'act', plain = tab === 'play' || opt.inspect === 'draw', targets = {};
  if (S.phase === 'home' && human()) for (const i of R.homes(S)) targets[i] = 1;
  if (S.race) for (const h of [...R.raceStarts(S.race), ...R.raceEnds(S.race)]) targets[h] = 1;
  const routes = !S.race ? null : S.phase === 'enter' && human() ? [[S.turn, R.routes(S, S.turn, via)[choice]?.path || []]] : S.race.run.map(x => [x.p, x.path]);
  B.paint({ map: S.map, S, turn: S.turn, targets, routes, apart: solo() && soloNow.joined ? soloNow.apart : null,
    hints: solo() ? soloHints() : mine && plain ? hintsFor(from >= 0 ? from : hover ? hover.i : p.home) : null,
    coords: tab === 'test' && opt.coords, costs: tab === 'test' && opt.costs && S.rules, heat: tab === 'test' && opt.heat ? simHeat || S.use : null });
}

// ---------- board input ----------
const area = i => brushSize > 1 && brush !== 'town' ? [i, ...R.neighbours(draft)[i].filter(j => j >= 0)] : [i];
const editMap = m => { draft = { ...draft, ...m }; };
const markMap = () => { mapHist.push(draft); if (mapHist.length > 100) mapHist.shift(); };
function paintMap(h, first) {
  if (brush === 'river') {
    if (h.lean < 0) return; const k = R.key(h.i, h.lean), has = draft.rivers.includes(k);
    if (first) riverMode = !has;
    if (riverMode !== has) editMap({ rivers: has ? draft.rivers.filter(x => x !== k) : [...draft.rivers, k] });
  } else if (brush === 'town') {
    if (!first) return;
    if (R.townAt(draft, h.i)) editMap({ towns: draft.towns.filter(t => t.at !== h.i) });
    else if (draft.t[h.i] === '~') say('Towns stand on land.', true);
    else editMap({ towns: [...draft.towns, { at: h.i, name: R.TOWNS.find(n => !draft.towns.some(t => t.name === n)) || 'Town ' + (draft.towns.length + 1) }] });
  } else {
    const a = area(h.i), t = [...draft.t]; if (a.every(i => t[i] === brush)) return;
    for (const i of a) t[i] = brush;
    editMap({ t: t.join(''), towns: draft.towns.filter(q => t[q.at] !== '~') });
  }
}
function testStroke(a, b) {
  const k = R.key(a, b), L = S.lines[k] || [], pen = +opt.pen;
  if (!R.adjacent(S.map, a, b)) return;
  if (opt.inspect === 'wipe' ? !L.length : L.includes(pen) || S.map.t[a] === '~' || S.map.t[b] === '~') return;
  act(() => { if (opt.inspect === 'wipe') { delete S.lines[k]; R.forget(S); } else R.putLine(S, a, b, pen); return ''; });
}
function press(h) {
  if (tab === 'map') { markMap(); paintMap(h, true); stroke = true; return paint(); }
  if (tab === 'test' && opt.inspect !== 'draw') {
    last = h.i; return;
  }
  if (solo()) return soloPress(h); if (trade()) return TU.press(h);
  if (!human()) return;
  if (S.phase === 'home') { if (go('chooseHome', [h.i], false)) say(''); return render(); }
  if (S.phase === 'enter') { via = h.i; choice = 0; return render(); }
  if (S.phase !== 'act') return say(prompt_());
  if (from >= 0 && R.adjacent(S.map, from, h.i)) { const a = from; last = from = h.i; if (!drawLine(a, h.i)) from = last = R.touches(S, S.turn, h.i) ? h.i : -1; else say(''); return render(); }
  if (R.touches(S, S.turn, h.i)) { from = last = h.i; say(prompt_()); } else { from = last = -1; say('Build on from your own network.', true); }
  paint();
}
function dragTo(h) {
  if (tab === 'map') { const was = draft; paintMap(h, false); if (draft !== was) paint(); return; }
  if (trade()) return h.near && TU.drag(h);
  if (!h.near || h.i === last || last < 0) return;
  if (solo()) return soloDrag(h);
  if (tab === 'test' && opt.inspect !== 'draw') { testStroke(last, h.i); last = h.i; return paint(); }
  if (!human() || S.phase !== 'act' || !R.adjacent(S.map, last, h.i)) return;
  if (S.lines[R.key(last, h.i)]?.includes(S.turn)) { from = last = h.i; return paint(); } // retrace your own line freely
  if (drawLine(last, h.i)) { from = last = h.i; say(''); render(); }
}
cv.addEventListener('pointerdown', e => { if (e.button || solo() && tab === 'play' && !e.isPrimary && !(full && moving())) return; if (moving()) { if (full && e.pointerType !== 'mouse') { fingers.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); } else if (e.pointerType === 'mouse') { pan = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } return; } // a finger moves the map by itself
  const h = B.hit(tab === 'map' ? draft : S.map, e); if (!h) return; down = true; if (cv.style.touchAction === 'none') cv.setPointerCapture(e.pointerId); hover = h; press(h); });
cv.addEventListener('pointermove', e => {
  if (fingers.has(e.pointerId)) return slide(e);
  if (pan) { $('#scroll').scrollBy(pan[0] - e.clientX, pan[1] - e.clientY); pan = [e.clientX, e.clientY]; return; }
  if (solo() && tab === 'play' && !e.isPrimary) return;
  const h = B.hit(tab === 'map' ? draft : S.map, e), moved = h?.i !== hover?.i || h?.lean !== hover?.lean || h?.near !== hover?.near; hover = h;
  if (down && h) dragTo(h); if (moved) paint();
});
const lift = () => {
  pan = null; if (down && tab === 'play' && solo()) { down = false; from = last = -1; const drew = before && hist.at(-1) === before; before = null; return drew ? render() : paint(); }
  if (down && tab === 'play' && trade()) { down = false; TU.lift(); return render(); }
  if (down && tab === 'map' && mapHist.at(-1) === draft) mapHist.pop(); // the stroke changed nothing
  if (down && (stroke || last >= 0 && tab === 'test' && opt.inspect !== 'draw')) { stroke = false; last = -1; down = false; render(); } down = false; };
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (!fingers.delete(e.pointerId)) lift(); });
cv.addEventListener('pointerleave', () => { if (!down) { hover = null; paint(); } });

// ---------- simulator ----------
function runSim() {
  const n = Math.min(500, Math.max(1, $('#sn').value | 0)), p = Math.min(R.NAMES.length, Math.max(2, $('#sp').value | 0)), bad = R.mapProblems(S.map, p);
  if (bad.length) return say(bad[0], true);
  const o = sim = { on: true, n, p, done: 0, rounds: 0, del: 0, fees: 0, wins: Array(p).fill(0), kinds: R.BOTS.map(() => [0, 0]), heat: {}, rules: { ...S.rules } }; simHeat = {};
  Think.sims.ask('sim', JSON.stringify(o), S.map, (j, err) => { // news now and then, and at the end
    if (sim !== o || !o.on) return; if (err) { o.on = false; say(err, true); } else { Object.assign(o, JSON.parse(j)); simHeat = o.heat; }
    if (tab === 'test' && (!o.on || !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))) panel(); paint();
  });
  panel();
}

// ---------- buttons ----------
async function copy(text, box) { $(box).value = text; try { await navigator.clipboard.writeText(text); say('Copied.'); } catch { $(box).select(); say('Copying was blocked. The text is in the box, selected.'); } }
const setSeats = () => { setup.seats = setup.seats.filter(x => x && x !== 'none'); };
const DO = {
  roll: () => go('roll'),
  end: () => { from = -1; go('endTurn'); }, undo, redo: redoIt,
  host: () => { hostGame().catch(fail); }, take: v => { take(v); }, copyLink: () => copy(link(), '#lnk'),
  join: () => { const c = $('#code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!c) return say('Type the room code first.', true); connect(c); },
  free: v => { api('rooms/' + net.room + '/free', { token: net.token, seat: +v }).catch(fail); },
  leave: () => { const c = net.room; leave(); say('You left room ' + c + '. Your seat is kept for you: join again with that code.'); },
  inspect: v => { opt.inspect = v; last = from = -1; },
  zoomIn: () => { zoomTo(zoom * 1.3); }, zoomOut: () => { zoomTo(zoom / 1.3); }, wholeMap: () => { zoomTo(1); },
  full: () => setFull(!full), fold: () => { folded = !folded; }, grip: () => { grip = !grip; from = last = -1; },
  ferry: v => go('buyFerry', [+v], false),
  oneMore: () => go('oneMoreTurn'),
  again: () => { setSeats(); if (trade()) startTrade(S.map); else { setup.trade = ''; start(S.map, false); } }, ...TU.DO,
  alone: v => { setup.solo = v === '1'; setup.trade = v === 'trade' ? 'passengers' : ''; }, tool: v => { tool = v; from = last = -1; }, clear: () => { soloAsk = true; }, clearNo: () => { soloAsk = false; },
  clearYes: () => { soloAct(() => Solo.lay(S, { lines: [], ferries: [] })); }, best: () => { if (best.net && soloAct(() => Solo.lay(S, best.net))) say('This is your best network on this map.'); },
  newGame: () => {
    const v = newMap ?? inPlay(); setSeats();
    if (v === 'r') start(R.generate({ seed: 1 + Math.floor(Math.random() * 999) }));
    else start(v.startsWith('p:') ? R.PRESETS[v.slice(2)].map : v.startsWith('s:') ? R.checkMap(MAPS()[v.slice(2)]) : S.map);
  },
  raceRoll: () => go('runRoll'), route: v => { choice = +v; }, viaOff: () => { via = -1; choice = 0; },
  enter: () => { const o = R.routes(S, S.turn, via)[choice]; via = -1; choice = 0; if (o) go('enter', [o.path]); else say('Pick a route first.', true); }, sitOut: () => { via = -1; choice = 0; go('enter', [null]); },
  atlas: openAtlas, release: () => { opt.holdBots = false; },
  botStep: () => think('step', true), botTurn: () => think('turn', true), botGame: () => { think('game', true); say('Bots are playing to the end.'); },
  ruleReset: () => { act(() => { S.rules = { ...R.RULES }; return ''; }); setup.rules = {}; }, sim: runSim, simStop: () => { sim.on = false; Think.sims.stop(); },
  stateOut: () => copy(JSON.stringify({ S: pack().S, map: S.map }), '#sj'),
  stateIn: () => { const h = snap(); unpack(JSON.parse($('#sj').value)); hist.push(h); redo = []; opt.holdBots = true; say('Loaded. Bots are on hold.'); },
  brush: v => { brush = v; }, mapUndo: () => { draft = mapHist.pop() || draft; }, blank: () => { markMap(); draft = R.blankMap(gen.w, gen.h); say('Cleared. Undo brings the old map back.'); },
  fromGame: () => { markMap(); draft = R.cloneMap(S.map); }, playMap: () => { setSeats(); start(draft); },
  push: () => {
    if (net) return say('An online game keeps its map. Leave it first.', true); if (trade()) return say('A Passengers game keeps its map. Start a new game on this one instead.', true);
    const m = R.cloneMap(draft), at = i => R.townAt(m, i), bad = R.mapProblems(m, S.players.length);
    if (m.w !== S.map.w || m.h !== S.map.h) return say('The current game’s board is a different size.', true);
    if (bad.length) return say(bad[0], true);
    if (S.players.some(p => p.home >= 0 && !at(p.home) || p.at >= 0 && !LANDAT(m, p.at)) || S.race && !(at(S.race.from) && at(S.race.to))) return say('A starting city, train or race in the current game would vanish. Put it back first.', true);
    if (solo()) {
      const net_ = Solo.network(S), ends = (q, i) => { const p = q.ferries?.[i]?.path; return p && p[0] + '_' + p.at(-1); }, old = S.map; net_.ferries = net_.ferries.filter(i => ends(old, i) === ends(m, i));
      soloAct(() => { S.map = R.withStations(m); return Solo.lay(S, net_); }); tab = 'play'; return say('The current game now uses this map.');
    }
    act(() => { S.map = R.withStations(m); for (const p of S.players) delete p.mind; for (const k in S.lines) if (k.split('_').some(i => m.t[i] === '~')) delete S.lines[k]; return ''; }, true);
    tab = 'test'; opt.holdBots = true; say('The current game now uses this map. Bots are on hold.');
  },
  gen: () => { markMap(); draft = R.generate(gen); say('Editing ' + draft.name + '.'); }, genNext: () => { gen.seed = gen.seed % 999 + 1; DO.gen(); },
  libSave: () => { const l = MAPS(); l[draft.name] = draft; localStorage.setItem(LIB, JSON.stringify(l)); say('Saved ' + draft.name + '.'); },
  libLoad: v => { const m = R.checkMap(MAPS()[v]); markMap(); draft = m; }, libDel: v => { if (newMap === 's:' + v) newMap = null; const l = MAPS(); delete l[v]; localStorage.setItem(LIB, JSON.stringify(l)); },
  mapOut: () => copy(JSON.stringify(draft), '#mj'), mapIn: () => { const m = R.checkMap(JSON.parse($('#mj').value)); markMap(); draft = m; say('Map loaded.'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { if (net && b.dataset.tab === 'test') { say('Test tools are off in an online game.', true); return render(); } if (trade() && b.dataset.tab === 'test') { tab = 'play'; say('Test tools are for the usual game.', true); return render(); } if (solo() && b.dataset.tab === 'test') { tab = 'play'; say('Test tools are off in single player.', true); return render(); } tab = b.dataset.tab; from = last = -1; hover = null; say(tab === 'map' ? 'Editing ' + draft.name + '. The current game is untouched.' : ''); return render(); }
  const f = DO[b.dataset.do]; if (!f) return;
  $('#msg').className = '';
  try { f(b.dataset.v); } catch (x) { say(x instanceof SyntaxError ? 'That text is not valid JSON.' : x.message, true); }
  render();
});
const clampN = (e, lo, hi) => { const v = Number(e.value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; };
const IN = {
  soloFerry: (e, v) => soloAct(() => Solo.ferry(S, +v, e.checked)),
  look: e => setLook({ grid: e.checked }),
  tradeRounds: e => { setup.tradeRounds = clampN(e, 4, 60) | 0; },
  newMap: e => { newMap = e.value; }, ruleset: e => { setup.ruleset = e.value; }, seat: (e, v) => { setup.seats[v] = e.value; }, count: e => seatCount(clampN(e, 2, R.NAMES.length) | 0), gseed: e => { setup.seed = clampN(e, 1, 999999) | 0; seedSet = true; },
  holdBots: e => { opt.holdBots = e.checked; }, delay: e => { opt.delay = +e.value; }, pen: e => { opt.pen = +e.value; },
  coords: e => { opt.coords = e.checked; }, costs: e => { opt.costs = e.checked; }, heat: e => { opt.heat = e.checked; },
  force: (e, v) => act(() => { S.force[v] = +e.value; return ''; }), coins: (e, v) => act(() => { S.players[v].coins = clampN(e, 0, 999) | 0; return ''; }), pink: (e, v) => act(() => { S.players[v].ink = clampN(e, 0, 99) | 0; return ''; }),
  isBot: (e, v) => act(() => { const p = S.players[v]; if (e.value === 'random') return ''; p.bot = e.value !== 'human' && e.value; delete p.secret; delete p.mind; return ''; }),
  rule: (e, v) => { const n = clampN(e, { plain: 1, mountain: 1, races: 1, buildEvery: 1 }[v] || 0, v === 'races' ? 200 : 500) | 0; act(() => { S.rules = { ...S.rules, [v]: n }; return ''; }); setup.rules = { ...S.rules }; },
  brushSize: e => { brushSize = +e.value; }, gen: (e, v) => { gen[v] = +e.value; }, mapName: e => { editMap({ name: e.value.trim() || 'Untitled' }); },
  townName: (e, v) => { markMap(); editMap({ towns: draft.towns.map((t, i) => i === +v ? { ...t, name: e.value.trim() || t.name } : t) }); }
};
document.addEventListener('change', e => { const f = IN[e.target.dataset?.in]; if (f) { shown = []; f(e.target, e.target.dataset.v); render(); } });
document.addEventListener('input', e => { if (e.target.type === 'range') { const o = e.target.nextElementSibling; if (o?.tagName === 'OUTPUT') o.textContent = e.target.value; } });
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA|SUMMARY/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (tab === 'map') { DO.mapUndo(); render(); } else if (e.shiftKey) { if (tab === 'test' || solo()) redoIt(); } else undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || tab === 'map' || !human()) return;
  if (k === 'r' && S.phase === 'roll') { DO.roll(); say(''); render(); }
});
document.addEventListener('visibilitychange', botLoop);

// ---------- start ----------
function boot(d) {
  draft = R.generate(gen);
  try { d = d?.S ? d : JSON.parse(localStorage.getItem(SAVE)); } catch { d = null; }
  try { if (d) { unpack(d); if (['play', 'test', 'map'].includes(d.tab)) tab = d.tab; } } catch { S = null; try { draft = R.checkMap(d.draft); } catch {} } // an unusable game still leaves its map to edit
  if (!S) S = R.newGame(R.PRESETS[0].map, { bots: botSeats(), seed: setup.seed = newSeed(), ruleset: setup.ruleset });
  B.colours(); B.setGrid(look.grid); render();
  const room = new URLSearchParams(location.search).get('room')?.toUpperCase().replace(/[^A-Z0-9]/g, ''); // a link to an online game
  if (room) { let t = null; try { t = JSON.parse(sessionStorage.getItem(NET)); } catch {} connect(room, t?.room === room && t.seat >= 0 ? t.seat : -1); }
  const ro = new ResizeObserver(() => fit()); ro.observe($('#scroll'));
  const theme = () => { B.colours(); paint(); };
  const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
  document.fonts?.addEventListener('loadingdone', theme);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => pack());
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
