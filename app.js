// Inkrail interface: play controls, test tools and the map editor.
{
const R = globalThis.Rail, B = globalThis.Board, $ = s => document.querySelector(s), cv = $('#cv');
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const SAVE = 'inkrail-1', LIB = 'inkrail-maps-1';
let tab = 'play', S, draft, zoom = 1, tool = 'draw', brush = '^', brushSize = 1, gen = { seed: 7, sea: 32, rough: 35, towns: 12, rivers: 5, w: 22, h: 15 };
let setup = { seats: ['human', 'bot', 'bot'], seed: 7, rules: {} };
let hist = [], redo = [], mapHist = [], opt = { coords: false, costs: false, heat: false, holdBots: false, delay: 260, pen: 0, inspect: 'draw' };
let from = -1, hover = null, down = false, last = -1, riverMode = null, simHeat = null, via = -1, choice = 0, sim = null, timer = 0, moving = null, stroke = false;
const rail = () => S.mode === 'rail', ruleSet = () => rail() ? [R.RAIL_RULES, R.RAIL_TEXT] : [R.RULES, R.RULE_TEXT];
const MAPS = () => { try { return JSON.parse(localStorage.getItem(LIB)) || {}; } catch { return {}; } };

// ---------- saving ----------
const pack = () => { const { map, ...rest } = S; return { S: rest, map, draft, tab, opt, setup, gen }; };
let saveT; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SAVE, JSON.stringify(pack())); } catch {} }, 300); };
function unpack(d) {
  const map = R.checkMap(d.map), g = JSON.parse(JSON.stringify(d.S ?? null), (k, v) => typeof v === 'string' ? v.replace(/[<>&"']/g, '') : v);
  if (!g || !Array.isArray(g.players) || !g.players.length || g.players.length > 4 || !g.rules || !g.lines || !Array.isArray(g.orders)) throw Error('That is not a saved game.');
  const okAt = i => i === -1 || LANDAT(map, i);
  if (!g.players.every(p => okAt(p.at) && okAt(p.home)) || !Object.keys(g.lines).every(k => R.adjacent(map, ...k.split('_').map(Number)))) throw Error('The game does not fit its map.');
  g.players.forEach((p, i) => { p.name = R.NAMES[i]; }); g.log = (g.log || []).filter(l => g.players[l.who]);
  S = { ...g, map };
  if (d.draft) draft = R.checkMap(d.draft);
  if (d.setup) setup = d.setup; if (d.gen) gen = d.gen; if (d.opt) opt = { ...opt, ...d.opt };
}
const LANDAT = (m, i) => Number.isInteger(i) && i >= 0 && i < m.t.length && m.t[i] !== '~';

// ---------- board look: the viewer's own pictures, kept only in this browser ----------
const LOOK = 'inkrail-look-1';
let look = { on: false, x: 0, y: 0, w: 100, h: 100, marks: true, grid: false }, pics = { board: null, train: null };
try { look = { ...look, ...JSON.parse(localStorage.getItem(LOOK)) }; } catch {}
const store = (mode, f) => new Promise((ok, no) => {
  const q = indexedDB.open('inkrail-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => no(q.error);
  q.onsuccess = () => { const r = f(q.result.transaction('p', mode).objectStore('p')); r.onsuccess = () => { ok(r.result); q.result.close(); }; r.onerror = () => no(r.error); };
});
const toImage = blob => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => { URL.revokeObjectURL(u); i.width && i.height ? ok(i) : no(Error('empty')); }; i.onerror = () => { URL.revokeObjectURL(u); no(Error('unreadable')); }; i.src = u; });
function setLook(a) { look = { ...look, ...a }; try { localStorage.setItem(LOOK, JSON.stringify(look)); } catch {} B.setArt({ ...look, ...pics }); paint(); }
async function addPic(which, file) {
  if (!file) return;
  try { pics[which] = await toImage(file); } catch { say('That file is not a picture this browser can read.', true); return; }
  setLook({ on: true, preset: '' });
  try { await store('readwrite', s => s.put(file, which)); say('Picture loaded. It stays in this browser.'); } catch { say('Picture loaded, but this browser will not remember it.'); }
  render();
}
// Presets: pictures and alignment saved together under a name, in this browser only.
let presets = [];
const listPresets = async () => { try { presets = (await store('readonly', s => s.getAllKeys())).filter(k => String(k).startsWith('preset:')).map(k => k.slice(7)); } catch { presets = []; } };
async function savePreset(name) {
  name = name.trim().slice(0, 30);
  if (!name) return say('Give the preset a name first.', true);
  if (!pics.board && !pics.train) return say('Load a picture first.', true);
  try {
    const board = await store('readonly', s => s.get('board')), train = await store('readonly', s => s.get('train'));
    await store('readwrite', s => s.put({ look: { ...look, preset: name }, board, train }, 'preset:' + name));
    setLook({ preset: name }); await listPresets(); say('Saved preset ' + name + ' in this browser.');
  } catch { say('This browser could not save the preset.', true); }
  render();
}
async function usePreset(name) {
  try {
    const q = await store('readonly', s => s.get('preset:' + name)), next = {};
    for (const k of ['board', 'train']) { next[k] = q[k] ? await toImage(q[k]) : null; await store('readwrite', s => q[k] ? s.put(q[k], k) : s.delete(k)); }
    pics = next; setLook({ ...q.look, on: true, preset: name }); say('Using preset ' + name + '.');
  } catch { say('That preset could not be opened.', true); }
  render();
}
async function loadPics() {
  await listPresets();
  for (const k of ['board', 'train']) try { const f = await store('readonly', s => s.get(k)); if (f) pics[k] = await toImage(f); } catch {}
  setLook({}); panel();
}
const lookBox = () => `<section><details id="look"><summary>Board look</summary>
  <label>Artwork<select id="lk-on" data-in="lookOn">${opts([[0, 'Inkrail'], [1, 'My own pictures'], ...presets.map(n => ['p:' + n, n])], look.on ? presets.includes(look.preset) ? 'p:' + look.preset : 1 : 0)}</select></label>
  <label class="ck"><input type="checkbox" id="lk-grid" data-in="look" data-v="grid" ${look.grid ? 'checked' : ''}>Strong grid</label>
  ${look.on ? `<p class="soft">Use pictures you own or have the right to use. They stay in this browser and are not uploaded.</p>
  ${[['board', 'Board picture'], ['train', 'Train picture']].map(([k, t]) => `<label>${t}<input type="file" id="lk-f${k}" data-in="pic" data-v="${k}" accept="image/*" style="width:200px"></label>${pics[k] ? btn('dropPic', 'Remove ' + t.toLowerCase(), `data-v="${k}"`) : ''}`).join('')}
  ${pics.board ? [['x', 'Move across', -50, 50], ['y', 'Move down', -50, 50], ['w', 'Width', 50, 200], ['h', 'Height', 50, 200]].map(([k, t, a, b]) => `<label><span style="width:110px">${t}</span><input type="range" id="lk-${k}" data-in="look" data-v="${k}" min="${a}" max="${b}" step="0.5" value="${look[k]}"><output style="width:44px">${look[k]}</output></label>`).join('') + `<label class="ck"><input type="checkbox" id="lk-marks" data-in="look" data-v="marks" ${look.marks ? 'checked' : ''}>Show terrain marks on top</label>
  <p class="soft">The picture is only a backdrop. Ink costs come from the map, so set the size, terrain and towns to match in the Map editor.</p>` : ''}
  ${pics.board || pics.train ? `<label>Preset name<input id="lk-name" value="${esc(look.preset || '')}" maxlength="30" style="width:200px"></label><div class="row">${btn('savePreset', 'Save as preset')}${presets.includes(look.preset) ? btn('delPreset', 'Delete preset') : ''}</div>` : ''}` : ''}</details></section>`;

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
function undo() { const h = hist.at(-1); if (!h || (tab === 'play' && h.hard)) return; stopMove(); redo.push({ ...snap(), hard: h.hard }); restore(hist.pop()); from = -1; if (tab === 'test') opt.holdBots = true; say('Undone.'); render(); }
function redoIt() { const h = redo.pop(); if (!h) return; stopMove(); hist.push({ ...snap(), hard: h.hard }); restore(h); render(); }
const stopMove = () => { clearTimeout(moving); moving = null; };

function start(map, rules = setup.rules, mode) {
  const bad = R.mapProblems(map, setup.seats.length);
  if (bad.length) { say(bad[0], true); return; }
  stopMove(); S = R.newGame(R.cloneMap(map), { bots: setup.seats.map(x => x === 'bot'), seed: setup.seed | 0, rules, mode });
  hist = []; redo = []; from = -1; tab = 'play'; opt.holdBots = false; tool = 'draw'; render();
}
const human = () => S.phase !== 'over' && !S.players[S.turn].bot;
function prompt_() {
  const p = R.me(S), n = p.name;
  if (S.phase === 'over') return S.players[S.winner].name + ' wins with ' + S.players[S.winner].coins + ' coins.';
  if (p.bot) return n + (opt.holdBots ? ' is a bot, and bots are on hold in Test tools.' : ' is playing.');
  if (rail()) return { home: n + ': pick a starting city. Several players may share one.', roll: n + ': roll the die. Everyone builds with the same number.', act: n + ': drag from hex to hex to build track.',
    enter: n + ': choose a route, or click track to go a different way.', run: n + ': roll to move your train.' }[S.phase];
  return { home: n + ': pick your home town on the board.', roll: n + ': roll the dice.', assign: n + ': choose which die is ink. The other is steam.',
    act: tool === 'draw' ? n + ': drag from dot to dot to draw a line.' : n + ': pick a marked dot to drive there.' }[S.phase];
}
function botLoop() {
  clearTimeout(timer);
  if (S.phase === 'over' || !S.players[S.turn].bot || opt.holdBots || tab === 'map' || document.hidden || moving) return;
  timer = setTimeout(() => { act(() => { R.botStep(S); return ''; }, true); render(); }, opt.delay);
}
function driveTo(i) {
  const r = R.reach(S)[i]; if (!r) { if (i !== R.me(S).at) say('The train cannot get there this turn.', true); return; }
  const path = [...r.path];
  if (!act(() => R.drive(S, path.shift()))) return;
  const go = () => { moving = null; if (path.length) { R.drive(S, path.shift()); paint(); moving = setTimeout(go, 90); } else render(); };
  paint(); moving = setTimeout(go, 90);
}

// ---------- templates ----------
const pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = n => `<svg viewBox="0 0 44 44" aria-label="${n}"><rect x="2" y="2" width="40" height="40" rx="9" fill="var(--sheet)" stroke="var(--ink)" stroke-width="3"/>${pips[n].map(k => `<circle cx="${12 + k % 3 * 10}" cy="${12 + Math.floor(k / 3) * 10}" r="3.8" fill="var(--ink)"/>`).join('')}</svg>`;
const town = i => esc(R.townName(S.map, i));
const num = (id, v, min, max, step = 1) => `<input type="number" id="${id}" value="${v}" min="${min}" max="${max}" step="${step}">`;
const opts = (a, v) => a.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
const btn = (d, t, x = '') => `<button data-do="${d}" ${x}>${t}</button>`;

const scores = () => `<section><h2>${rail() ? S.ran ? `Race ${S.ran} <span class="soft">of ${S.rules.races}</span>` : `Building, round ${S.round} <span class="soft">${R.unlinked(S)} cities not linked, ends at ${S.rules.leave}</span>` : `Round ${S.round}${S.final ? ', the last' : ''} <span class="soft">first to ${S.rules.target} coins</span>`}</h2>${S.players.map((p, i) => `
  <div class="pl ${i === S.turn && S.phase !== 'over' ? 'on' : ''}" style="--c:var(--p${i})"><i></i><span>${p.name}${p.bot ? ' <span class="soft">bot</span>' : ''}</span><span class="soft">${rail() ? S.phase === 'act' && p.ink ? p.ink + ' to build' : '' : p.ink + ' ink'}</span><span><b>${p.coins}</b> coins</span>
  ${p.cargo.map(q => `<small>Carrying ${esc(q.cargo)} to ${town(q.to)} for ${q.pay}</small>`).join('')}</div>`).join('')}</section>`;
function railTurn(p) { // the parts of a turn that only the original rules have
  if (S.phase === 'home') return '<p>Pick a starting city: ' + R.homes(S).map(town).join(', ') + '.</p>';
  if (S.phase === 'roll') return btn('roll', 'Roll for everyone', 'class="go"');
  if (S.phase === 'act') return `<div class="dice">${S.dice ? die(S.dice[0]).replace('<svg', '<svg width="44"') : ''}<div class="stat"><b>${p.ink}</b>${S.late ? 'coins you may spend' : 'left to build'}</div></div>${btn('end', 'Done building', 'class="go"')}`;
  if (S.phase === 'run') return btn('raceRoll', 'Roll and move', 'class="go"');
  const o = R.routes(S, S.turn, via); choice = Math.min(choice, Math.max(0, o.length - 1));
  return `${o.length ? '<p>Your route:</p>' : '<p>No allowed route goes that way.</p>'}<div class="row">${o.map((x, i) => btn('route', `${x.moves} moves, ${x.fee ? 'pay ' + Object.entries(x.fees).map(([k, f]) => f + ' to ' + S.players[k].name).join(', ') : 'free'}`, `data-v="${i}" aria-pressed="${i === choice}"`)).join('')}</div>
    ${via >= 0 ? btn('viaOff', 'Forget the detour') : ''}<div class="row" style="margin-top:8px">${o.length ? btn('enter', 'Enter the race', 'class="go"') : ''}${btn('sitOut', 'Sit out')}</div>`;
}
const raceBox = () => { const q = S.race; return !q ? '' : `<section><h2>${town(q.from)} to ${town(q.to)}</h2><p class="soft">Stations ${q.nos.join(' and ')}. First gets ${S.rules.first}, second ${S.rules.second}.</p>${q.run.map(x => `<div class="ord"><span>${S.players[x.p].name}</span><b>${x.left >= 0 ? 'arrived' : x.path.length - 1 - x.k + ' hexes to go'}</b></div>`).join('') || '<p class="soft">Nobody has entered yet.</p>'}</section>`; };
function turnBox() {
  const p = R.me(S), mine = human(), last_ = hist.at(-1);
  let h = '';
  if (S.phase === 'over') h = `<p class="win">${S.players[S.winner].name} wins</p><p>${S.players.map(q => `${q.name}: ${q.delivered} ${rail() ? 'races won' : 'delivered'}, ${q.drawn} lines, ${q.fees} in fees`).join('<br>')}</p>${btn('again', 'Play again', 'class="go"')}`;
  else if (!mine) h = `<p>${p.name} is ${opt.holdBots ? 'on hold' : 'playing'}.</p>${opt.holdBots ? btn('release', 'Let bots play', 'class="go"') : ''}`;
  else if (rail()) h = railTurn(p);
  else if (S.phase === 'home') h = '<p>Pick your home town on the board. Your first line starts there.</p>';
  else if (S.phase === 'roll') h = btn('roll', 'Roll dice', 'class="go"');
  else if (S.phase === 'assign') h = `<p>Which die is ink? The other drives the train.</p><div class="dice">${[0, 1].map(k => `<button class="die" data-do="assign" data-v="${k}">${die(S.dice[k])}<span>${S.dice[k]} ink<br>${S.dice[1 - k]} steam</span></button>`).join('')}</div>`;
  else {
    const here = [...S.orders.filter(q => q.from === p.at).map(q => btn('load', `Load ${esc(q.cargo)} for ${town(q.to)}, pays ${q.pay}`, `data-v="${q.id}" ${p.cargo.length >= S.rules.capacity ? 'disabled' : ''}`)),
      ...p.cargo.filter(q => q.to === p.at).map(q => btn('deliver', `Deliver ${esc(q.cargo)}, +${q.pay} coins`, `data-v="${q.id}" class="go"`))];
    h = `<div class="dice"><div class="stat"><b>${p.ink}</b>ink</div><div class="stat"><b>${S.steam}</b>steam</div></div>${here.length ? `<div class="row" style="margin-bottom:8px">${here.join('')}</div>` : ''}${btn('end', 'End turn', 'class="go"')}`;
  }
  return `<section><h2>${S.phase === 'over' ? 'Game over' : p.name + '’s turn'}</h2>${h} ${mine && last_ && !last_.hard ? btn('undo', 'Undo') : ''}</section>`;
}
const orders = () => `<section><h2>Open orders</h2>${S.orders.map(q => `<div class="ord"><span>${esc(q.cargo[0].toUpperCase() + q.cargo.slice(1))}<br><span class="soft">${town(q.from)} to ${town(q.to)}</span></span><b>${q.pay}</b></div>`).join('') || '<p class="soft">None.</p>'}</section>`;
const log = () => `<section><h2>Log</h2><ol class="log">${S.log.slice(-60).reverse().map(l => `<li style="--c:var(--p${l.who})"><em>${S.players[l.who].name}</em> ${esc(l.text)}</li>`).join('')}</ol></section>`;
const railRules = r => `<section><details id="how"><summary>How to play</summary><ul>
  <li>Building: each round one die is rolled, and everyone builds with that number. What you do not use is lost.</li>
  <li>Track costs ${r.plain} on plains, ${r.mountain} into or out of mountains and ${r.mountain + r.ridge} from mountain to mountain. A river adds ${r.river}. You cannot build abroad, which is shaded grey.</li>
  <li>The first player to reach a city gets ${r.linkBonus} coins.</li>
  <li>Outside cities, joining or crossing a rival costs ${r.joinFee}, and building alongside costs ${r.sideFee} per half hex. You pay every rival there.</li>
  <li>Building ends when only ${r.leave} cities are not linked. Then there are ${r.races} races. Each station number is used once.</li>
  <li>The richest player decides first whether to race and by which route. It must use some of your own track. Rival track costs ${r.runFee} per hex, up to ${r.runFeeCap} to one rival.</li>
  <li>Each roll moves you that many hexes. Climbing into mountains takes ${r.climb} more. First gets ${r.first}, second ${r.second}, and ties share.</li>
  <li>After every ${r.buildEvery} races, poorest first, you may spend up to ${r.buildMax} coins on track.</li>
  <li>After the last race, the most coins wins.</li></ul></details></section>`;
const rulesText = () => { const r = S.rules; if (rail()) return railRules(r); return `<section><details id="how"><summary>How to play</summary><ul>
  <li>Roll two dice. One becomes ink, for drawing. The other becomes steam, for driving.</li>
  <li>A line between two dots costs ${r.plain} ink on plains, ${r.hill} in hills and ${r.mountain} in mountains. The dearer end counts,${r.ridge ? ` mountain to mountain adds ${r.ridge},` : ''} and a river adds ${r.river}.</li>
  <li>Draw from your home, your own lines or wherever your train stands. Up to ${r.lanes} players can share a gap. You keep up to ${r.inkCap} unused ink.</li>
  <li>One steam moves the train one line. On a rival’s line you pay them ${r.fee}.</li>
  <li>Load an order in its first town and deliver it to its second. Your train carries ${r.capacity}. Loading claims the order.</li>
  <li>The first player to link a town gets ${r.linkBonus} coins.</li>
  <li>When someone ends a turn with ${r.target} coins, finish the round. Most coins wins.</li></ul></details></section>`; };
const setupBox = () => `<section><details id="new"><summary>New game</summary>
  ${[0, 1, 2, 3].map(i => `<label>${R.NAMES[i]}<select id="seat${i}" data-in="seat" data-v="${i}">${opts([...(i < 2 ? [] : [['none', 'Empty']]), ['human', 'Person'], ['bot', 'Bot']], setup.seats[i] || 'none')}</select></label>`).join('')}
  <label>Game seed ${num('gseed', setup.seed, 1, 999999).replace('<input', '<input data-in="gseed"')}</label>
  <div class="row">${btn('again', 'Start on this map', 'class="go"')}${btn('random', 'Start on a random map')}</div>
  <p class="soft">Presets</p><div class="row">${R.PRESETS.map((p, i) => btn('preset', esc(p.name), `data-v="${i}"`)).join('')}</div></details></section>`;

function testPanel() {
  const T = S.map.towns.map(t => [t.at, t.name]), o = sim;
  return `<section><h2>Time</h2><div class="row">${btn('undo', 'Undo', hist.length ? '' : 'disabled')}${btn('redo', 'Redo', redo.length ? '' : 'disabled')}<span class="soft">${hist.length} steps back</span></div>
   <label class="ck"><input type="checkbox" id="hold" data-in="holdBots" ${opt.holdBots ? 'checked' : ''}>Hold bots</label>
   <div class="row">${btn('botStep', 'One action')}${btn('botTurn', 'One turn')}${btn('botGame', 'Play to the end')}</div>
   <label>Bot pause, ms<input type="range" id="delay" data-in="delay" min="0" max="1000" step="20" value="${opt.delay}"></label>
   <p class="soft">These buttons let the bot act for whoever’s turn it is, people included.</p></section>
  <section><h2>Board tools</h2><div class="row">${[['draw', 'Play normally'], ['ink', 'Free ink'], ['wipe', 'Wipe'], ['tele', 'Move train']].map(([k, t]) => btn('inspect', t, `data-v="${k}" aria-pressed="${opt.inspect === k}"`)).join('')}</div>
   <label>Acting as<select id="pen" data-in="pen">${opts(S.players.map((p, i) => [i, p.name]), opt.pen)}</select></label>
   <p class="soft">Free ink and Wipe work by dragging along dots, and ignore costs and connections.</p>
   ${[['coords', 'Show coordinates'], ['costs', 'Show ink costs'], ['heat', simHeat ? 'Show traffic from the simulation' : 'Show traffic in this game']].map(([k, t]) => `<label class="ck"><input type="checkbox" id="o-${k}" data-in="${k}" ${opt[k] ? 'checked' : ''}>${t}</label>`).join('')}</section>
  <section><h2>Next dice</h2><div class="row">${[0, 1].map(k => `<select id="f${k}" data-in="force" data-v="${k}" aria-label="Die ${k + 1}">${opts([[0, 'Random'], ...[1, 2, 3, 4, 5, 6].map(n => [n, n])], S.force[k])}</select>`).join('')}</div>
   <p class="soft">Stays fixed for every roll until set back to Random.</p></section>
  <section><h2>Players</h2><div class="pe soft"><span></span><span>Coins</span><span>Ink</span><span>Played by</span></div>${S.players.map((p, i) => `<div class="pe" style="--c:var(--p${i})"><i></i>${num('c' + i, p.coins, 0, 999).replace('<input', `<input data-in="coins" data-v="${i}" aria-label="${p.name} coins"`)}${num('i' + i, p.ink, 0, 99).replace('<input', `<input data-in="pink" data-v="${i}" aria-label="${p.name} ink"`)}<select id="b${i}" data-in="isBot" data-v="${i}" aria-label="${p.name} played by">${opts([['0', 'Person'], ['1', 'Bot']], +p.bot)}</select></div>`).join('')}
   ${S.phase === 'act' && !rail() ? `<label>Steam left ${num('steam', S.steam, 0, 99).replace('<input', '<input data-in="steam"')}</label>` : ''}
   ${S.phase !== 'home' && S.phase !== 'over' && !rail() ? `<label>Whose turn<select id="turn" data-in="turn">${opts(S.players.map((p, i) => [i, p.name]), S.turn)}</select></label>` : ''}</section>
  ${rail() ? '' : `<section><h2>Orders</h2><label>From<select id="of">${opts(T, T[0]?.[0])}</select></label><label>To<select id="ot">${opts(T, T[1]?.[0])}</select></label><label>Pay (0 = by distance) ${num('op', 0, 0, 99)}</label>
   <div class="row">${btn('addOrder', 'Add order')}${btn('reOrder', 'Replace all')}</div></section>`}
  <section><details id="rules"><summary>Rule numbers</summary>${Object.keys(ruleSet()[0]).map(k => `<label>${ruleSet()[1][k]} ${num('r-' + k, S.rules[k], 0, 500, k === 'payFactor' ? 0.1 : 1).replace('<input', `<input data-in="rule" data-v="${k}"`)}</label>`).join('')}
   <p class="soft">Changes apply to this game now, and to new games and simulations.</p>${btn('ruleReset', 'Reset rules')}</details></section>
  <section><h2>Simulate bot games</h2><label>Games ${num('sn', o?.n || 30, 1, 500)}</label><label>Players ${num('sp', o?.p || S.players.length, 2, 4)}</label>
   <div class="row">${o?.on ? btn('simStop', 'Stop') : btn('sim', 'Run on this map', 'class="go"')}</div>
   ${o?.done ? `<p style="margin-top:8px">${o.done} of ${o.n} games${o.on ? ' so far' : ''}. ${(o.rounds / o.done).toFixed(1)} rounds, ${(o.del / o.done / o.p).toFixed(1)} deliveries and ${(o.fees / o.done / o.p).toFixed(1)} fee coins per player, on average. ${o.cap} hit the round limit.</p><p class="soft">Wins by seat</p>${o.wins.map((w, i) => `<div class="bar" style="--c:var(--p${i})"><span>${R.NAMES[i]}</span><i style="width:${w / Math.max(...o.wins) * 100}%"></i><span>${Math.round(w / o.done * 100)}%</span></div>`).join('')}` : ''}</section>
  <section><details id="state"><summary>Save or load a position</summary><textarea id="sj" aria-label="Game as text" spellcheck="false"></textarea><div class="row">${btn('stateOut', 'Copy this game')}${btn('stateIn', 'Load from the box')}</div></details></section>${log()}`;
}
const BR = [['.', 'Plain'], ['^', 'Hill'], ['M', 'Mountain'], ['~', 'Sea'], ['river', 'River'], ['town', 'Town']];
function mapPanel() {
  const bad = R.mapProblems(draft, setup.seats.length), lib = Object.keys(MAPS());
  return `<section><h2>Brush</h2><div class="row">${BR.map(([k, t]) => btn('brush', t, `data-v="${k}" aria-pressed="${brush === k}"`)).join('')}</div>
   <label>Brush size<select id="bs" data-in="brushSize">${opts([[1, 'One hex'], [2, 'Seven hexes']], brushSize)}</select></label>
   <p class="soft">${brush === 'river' ? 'Drag along the sides between hexes. Start on a river to erase.' : brush === 'town' ? 'Click land to add a town. Click a town to remove it.' : 'Drag to paint.'}</p>
   <div class="row">${btn('mapUndo', 'Undo', mapHist.length ? '' : 'disabled')}${btn('blank', 'Clear')}${btn('fromGame', 'Copy map from game')}</div></section>
  <section><h2>Use this map</h2>${bad.map(b => `<p class="warn">${esc(b)}</p>`).join('')}<div class="row">${btn('playMap', 'Start a new game', `class="go" ${bad.length ? 'disabled' : ''}`)}${btn('push', 'Put into current game')}</div></section>
  <section><h2>Generate</h2>${[['seed', 'Seed', 1, 999], ['w', 'Width', 10, 32], ['h', 'Height', 8, 24], ['sea', 'Sea %', 0, 60], ['rough', 'High ground %', 0, 80], ['towns', 'Towns', 3, 24], ['rivers', 'Rivers', 0, 12]].map(([k, t, a, b]) => `<label><span style="width:110px">${t}</span><input type="range" id="g-${k}" data-in="gen" data-v="${k}" min="${a}" max="${b}" value="${gen[k]}"><output style="width:36px">${gen[k]}</output></label>`).join('')}<div class="row">${btn('gen', 'Generate')}${btn('genNext', 'Next seed')}</div></section>
  <section><h2>Name and towns</h2><label>Map name<input id="mn" data-in="mapName" value="${esc(draft.name)}" maxlength="40" style="width:200px"></label><details id="tn"><summary>${draft.towns.length} towns</summary>${draft.towns.map((t, i) => `<label>${t.at % draft.w},${Math.floor(t.at / draft.w)}<input id="t${i}" data-in="townName" data-v="${i}" value="${esc(t.name)}" maxlength="24" style="width:220px"></label>`).join('')}</details></section>
  <section><h2>Saved maps</h2><div class="row">${btn('libSave', 'Save in this browser')}</div>${lib.map(k => `<div class="ord"><span>${esc(k)}</span><span class="row">${btn('libLoad', 'Open', `data-v="${esc(k)}"`)}${btn('libDel', 'Delete', `data-v="${esc(k)}"`)}</span></div>`).join('')}
   <details id="mio"><summary>Map as text</summary><textarea id="mj" aria-label="Map as text" spellcheck="false"></textarea><div class="row">${btn('mapOut', 'Copy map')}${btn('mapIn', 'Load from the box')}</div></details></section>`;
}

// ---------- rendering ----------
let panelTab = '';
function panel() {
  const side = $('#side'), open = [...side.querySelectorAll('details[open]')].map(d => d.id), keep = {};
  if (panelTab === tab) for (const id of ['sj', 'mj', 'of', 'ot', 'op', 'sn', 'sp']) { const e = $('#' + id); if (e) keep[id] = e.value; }
  const foc = document.activeElement?.id, act_ = document.activeElement?.dataset?.do, top = side.querySelector('.log')?.scrollTop;
  side.innerHTML = tab === 'play' ? scores() + turnBox() + (rail() ? raceBox() : orders()) + setupBox() + lookBox() + rulesText() + log() : tab === 'test' ? scores() + turnBox() + (rail() ? raceBox() : '') + testPanel() : mapPanel() + lookBox();
  for (const id of open) { const d = document.getElementById(id); if (d) d.open = true; }
  for (const id in keep) { const e = $('#' + id); if (e && (e.tagName !== 'SELECT' || [...e.options].some(o => o.value === keep[id]))) e.value = keep[id]; }
  if (foc && foc !== 'cv') document.getElementById(foc)?.focus({ preventScroll: true }); else if (act_) side.querySelector(`[data-do="${act_}"]`)?.focus({ preventScroll: true });
  if (top) side.querySelector('.log').scrollTop = top;
  panelTab = tab;
}
function render() {
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  $('#tools').innerHTML = tab === 'map' ? '' : btn('tool', 'Draw', `data-v="draw" aria-pressed="${tool === 'draw'}"`) + (rail() ? '' : btn('tool', 'Drive', `data-v="drive" aria-pressed="${tool === 'drive'}"`));
  cv.style.touchAction = tab === 'map' || (tab === 'test' && opt.inspect !== 'draw') || (tool === 'draw' && S.phase === 'act' && human()) ? 'none' : 'auto';
  if (tab !== 'map' && !fresh) say(prompt_());
  fresh = false;
  panel(); fit(); persist(); botLoop();
}
let fitted = '';
function fit() {
  const m = tab === 'map' ? draft : S.map, w = $('#scroll').clientWidth, k = [w, zoom, m.w, m.h].join();
  if (k !== fitted) { fitted = k; B.size(cv, m, w, zoom); }
  paint();
}
function hintsFor(i) {
  if (i < 0 || !R.touches(S, S.turn, i)) return [];
  return R.neighbours(S.map)[i].filter(j => j >= 0 && S.map.t[j] !== '~' && !S.lines[R.key(i, j)]?.includes(S.turn)).map(j => ({ a: i, b: j, c: R.inkCost(S.map, i, j, S.rules), ok: !R.canDraw(S, i, j) }));
}
function paint() {
  if (tab === 'map') {
    const v = { map: draft, S: null };
    if (hover) { if (brush === 'river') v.edge = hover.lean >= 0 ? [hover.i, hover.lean] : null; else v.brush = area(hover.i); }
    return B.paint(v);
  }
  const p = R.me(S), mine = human() && S.phase === 'act' && !moving, plain = tab === 'play' || opt.inspect === 'draw', targets = {};
  if (S.phase === 'home' && human()) for (const i of rail() ? R.homes(S) : S.map.towns.map(t => t.at)) if (rail() || !S.players.some(q => q.home === i)) targets[i] = 1;
  if (S.race) targets[S.race.from] = targets[S.race.to] = 1;
  const routes = !S.race ? null : S.phase === 'enter' && human() ? [[S.turn, R.routes(S, S.turn, via)[choice]?.path || []]] : S.race.run.map(x => [x.p, x.path]);
  if (mine && !rail()) { for (const q of p.cargo) targets[q.to] = 1; if (p.cargo.length < S.rules.capacity) for (const q of S.orders) targets[q.from] = 1; }
  B.paint({ map: S.map, S, turn: S.turn, targets, routes, reach: mine && plain && tool === 'drive' ? R.reach(S) : null,
    hints: mine && plain && tool === 'draw' ? hintsFor(from >= 0 ? from : hover ? hover.i : rail() ? p.home : p.at) : null,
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
  if (opt.inspect === 'wipe' ? !L.length : L.includes(pen) || S.map.t[a] === '~' || S.map.t[b] === '~' || L.length >= S.rules.lanes) return;
  act(() => { if (opt.inspect === 'wipe') delete S.lines[k]; else R.putLine(S, a, b, pen); return ''; });
}
function press(h) {
  if (tab === 'map') { markMap(); paintMap(h, true); stroke = true; return paint(); }
  if (tab === 'test' && opt.inspect !== 'draw') {
    if (opt.inspect === 'tele') { if (S.map.t[h.i] === '~') return say('Trains stay on land.', true); if (S.phase === 'home') return say('Pick home towns first.', true); act(() => { S.players[opt.pen].at = h.i; return ''; }); return render(); }
    last = h.i; return;
  }
  if (!human()) return;
  if (S.phase === 'home') { if (act(() => R.chooseHome(S, h.i))) say(''); return render(); }
  if (S.phase === 'enter') { via = h.i; choice = 0; return render(); }
  if (S.phase !== 'act') return say(prompt_());
  if (tool === 'drive') { if (moving) return; say(''); return driveTo(h.i); }
  if (from >= 0 && R.adjacent(S.map, from, h.i)) { const a = from; last = from = h.i; if (!act(() => R.draw(S, a, h.i))) from = last = R.touches(S, S.turn, h.i) ? h.i : -1; else say(''); return render(); }
  if (R.touches(S, S.turn, h.i)) { from = last = h.i; say(prompt_()); } else { from = last = -1; say(rail() ? 'Build on from your own network.' : 'Start from your own line, your home town or your train.', true); }
  paint();
}
function dragTo(h) {
  if (tab === 'map') { const was = draft; paintMap(h, false); if (draft !== was) paint(); return; }
  if (!h.near || h.i === last || last < 0) return;
  if (tab === 'test' && opt.inspect !== 'draw') { testStroke(last, h.i); last = h.i; return paint(); }
  if (!human() || S.phase !== 'act' || tool !== 'draw' || !R.adjacent(S.map, last, h.i)) return;
  if (S.lines[R.key(last, h.i)]?.includes(S.turn)) { from = last = h.i; return paint(); } // retrace your own line freely
  if (act(() => R.draw(S, last, h.i))) { from = last = h.i; say(''); render(); }
}
cv.addEventListener('pointerdown', e => { if (e.button) return; const h = B.hit(tab === 'map' ? draft : S.map, e); if (!h) return; down = true; if (cv.style.touchAction === 'none') cv.setPointerCapture(e.pointerId); hover = h; press(h); });
cv.addEventListener('pointermove', e => {
  const h = B.hit(tab === 'map' ? draft : S.map, e), moved = h?.i !== hover?.i || h?.lean !== hover?.lean || h?.near !== hover?.near; hover = h;
  if (down && h) dragTo(h); if (moved && !moving) paint();
});
const lift = () => {
  if (down && tab === 'map' && mapHist.at(-1) === draft) mapHist.pop(); // the stroke changed nothing
  if (down && (stroke || last >= 0 && tab === 'test' && opt.inspect !== 'draw')) { stroke = false; last = -1; down = false; render(); } down = false; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('pointerleave', () => { if (!down) { hover = null; paint(); } });

// ---------- simulator ----------
function runSim() {
  const n = Math.min(500, Math.max(1, $('#sn').value | 0)), p = Math.min(4, Math.max(2, $('#sp').value | 0)), bad = R.mapProblems(S.map, p);
  if (bad.length) return say(bad[0], true);
  sim = { on: true, n, p, done: 0, rounds: 0, del: 0, fees: 0, cap: 0, wins: Array(p).fill(0) }; simHeat = {};
  const o = sim, map = S.map, rules = { ...S.rules };
  let g = null, drawn = 0;
  const work = () => {
    if (!o.on || sim !== o) return;
    const end = performance.now() + 40;
    while (performance.now() < end && o.done < n) {
      g ||= R.newGame(map, { bots: Array(p).fill(true), seed: 1000 + o.done, rules, mode: S.mode });
      for (let k = 0; k < 20 && g.phase !== 'over'; k++) R.botStep(g);
      if (g.phase !== 'over') continue;
      o.done++; o.rounds += g.round; o.cap += !g.final; o.wins[g.winner]++;
      for (const q of g.players) { o.del += q.delivered; o.fees += q.fees; }
      for (const k in g.use) simHeat[k] = (simHeat[k] || 0) + g.use[k];
      g = null;
    }
    if (o.done >= n) o.on = false;
    if (!o.on || performance.now() - drawn > 600) { drawn = performance.now(); if (tab === 'test' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) panel(); paint(); }
    if (o.on) setTimeout(work, 0); else if (tab === 'test') panel();
  };
  panel(); work();
}

// ---------- buttons ----------
async function copy(text, box) { $(box).value = text; try { await navigator.clipboard.writeText(text); say('Copied.'); } catch { $(box).select(); say('Copying was blocked. The text is in the box, selected.'); } }
const setSeats = () => { setup.seats = setup.seats.filter(x => x && x !== 'none'); };
const DO = {
  savePreset: () => { savePreset($('#lk-name').value); },
  delPreset: async () => { const n = look.preset; try { await store('readwrite', s => s.delete('preset:' + n)); } catch {} await listPresets(); setLook({ preset: '' }); say('Deleted preset ' + n + '.'); render(); },
  dropPic: v => { pics[v] = null; setLook({}); store('readwrite', s => s.delete(v)).catch(() => {}); },
  roll: () => act(() => R.roll(S), true), assign: v => { if (act(() => R.assign(S, +v))) { from = -1; say(''); } },
  load: v => act(() => R.load(S, +v), true), deliver: v => act(() => R.deliver(S, +v)),
  end: () => { if (moving) return; from = -1; act(() => R.endTurn(S), true); }, undo, redo: redoIt,
  tool: v => { tool = v; from = -1; if (tab === 'test') opt.inspect = 'draw'; }, inspect: v => { opt.inspect = v; last = from = -1; },
  zoomIn: () => { zoom = Math.min(3, zoom * 1.3); }, zoomOut: () => { zoom = Math.max(1, zoom / 1.3); },
  again: () => { setSeats(); start(S.map, rail() || S.map.style ? S.rules : setup.rules, S.mode); },
  preset: v => { const p = R.PRESETS[v]; setSeats(); start(p.map, p.rules, p.mode); say('Started ' + p.name + '.'); }, random: () => { setSeats(); const seed = 1 + Math.floor(Math.random() * 999); setup.seed = seed; start(R.generate({ ...gen, seed })); },
  raceRoll: () => act(() => R.runRoll(S), true), route: v => { choice = +v; }, viaOff: () => { via = -1; choice = 0; },
  enter: () => { const o = R.routes(S, S.turn, via)[choice]; via = -1; choice = 0; act(() => o ? R.enter(S, o.path) : 'Pick a route first.', true); }, sitOut: () => { via = -1; choice = 0; act(() => R.enter(S, null), true); },
  release: () => { opt.holdBots = false; },
  botStep: () => { act(() => { R.botStep(S); return ''; }, true); }, 
  botTurn: () => { act(() => { const t = S.turn, r = S.round, ph = S.phase === 'home'; let k = 0; do R.botStep(S); while (k++ < 400 && S.phase !== 'over' && S.turn === t && S.round === r && (S.phase === 'home') === ph); return ''; }, true); },
  botGame: () => { act(() => { let k = 0; while (S.phase !== 'over' && k++ < 40000) R.botStep(S); return ''; }, true); },
  addOrder: () => act(() => R.addOrder(S, { from: +$('#of').value, to: +$('#ot').value, pay: +$('#op').value | 0 }) ? '' : 'Pick two different towns.'),
  reOrder: () => act(() => { S.orders = []; while (S.orders.length < S.rules.openOrders && R.addOrder(S)); return ''; }),
  ruleReset: () => { act(() => { S.rules = { ...S.rules, ...ruleSet()[0] }; return ''; }); if (!rail()) setup.rules = {}; }, sim: runSim, simStop: () => { sim.on = false; },
  stateOut: () => copy(JSON.stringify({ S: pack().S, map: S.map }), '#sj'),
  stateIn: () => { const h = snap(); unpack(JSON.parse($('#sj').value)); hist.push(h); redo = []; opt.holdBots = true; say('Loaded. Bots are on hold.'); },
  brush: v => { brush = v; }, mapUndo: () => { draft = mapHist.pop() || draft; }, blank: () => { markMap(); draft = R.blankMap(gen.w, gen.h); say('Cleared. Undo brings the old map back.'); },
  fromGame: () => { markMap(); draft = R.cloneMap(S.map); }, playMap: () => { setSeats(); start(draft); },
  push: () => {
    const m = R.cloneMap(draft), at = i => R.townAt(m, i), bad = R.mapProblems(m, S.players.length);
    if (m.w !== S.map.w || m.h !== S.map.h) return say('The current game’s board is a different size.', true);
    if (bad.length) return say(bad[0], true);
    if (S.players.some(p => p.home >= 0 && !at(p.home) || p.at >= 0 && !LANDAT(m, p.at) || p.cargo.some(q => !at(q.to)))) return say('A home town, train or delivery in the current game would vanish. Put it back first.', true);
    act(() => { S.map = m; for (const k in S.lines) if (k.split('_').some(i => m.t[i] === '~')) delete S.lines[k]; S.orders = S.orders.filter(q => at(q.from) && at(q.to)); while (S.orders.length < S.rules.openOrders && R.addOrder(S)); return ''; }, true);
    tab = 'test'; opt.holdBots = true; say('The current game now uses this map. Bots are on hold.');
  },
  gen: () => { markMap(); draft = R.generate(gen); say('Editing ' + draft.name + '.'); }, genNext: () => { gen.seed = gen.seed % 999 + 1; DO.gen(); },
  libSave: () => { const l = MAPS(); l[draft.name] = draft; localStorage.setItem(LIB, JSON.stringify(l)); say('Saved ' + draft.name + '.'); },
  libLoad: v => { const m = R.checkMap(MAPS()[v]); markMap(); draft = m; }, libDel: v => { const l = MAPS(); delete l[v]; localStorage.setItem(LIB, JSON.stringify(l)); },
  mapOut: () => copy(JSON.stringify(draft), '#mj'), mapIn: () => { const m = R.checkMap(JSON.parse($('#mj').value)); markMap(); draft = m; say('Map loaded.'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; from = last = -1; hover = null; say(tab === 'map' ? 'Editing ' + draft.name + '. The current game is untouched.' : ''); return render(); }
  const f = DO[b.dataset.do]; if (!f) return;
  $('#msg').className = '';
  try { f(b.dataset.v); } catch (x) { say(x instanceof SyntaxError ? 'That text is not valid JSON.' : x.message, true); }
  render();
});
const clampN = (e, lo, hi) => { const v = Number(e.value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; };
const IN = {
  lookOn: e => { if (e.value.startsWith('p:')) usePreset(e.value.slice(2)); else setLook({ on: e.value === '1', preset: '' }); }, look: (e, v) => setLook({ [v]: e.type === 'checkbox' ? e.checked : +e.value }), pic: (e, v) => { addPic(v, e.files[0]); },
  seat: (e, v) => { while (setup.seats.length <= v) setup.seats.push('none'); setup.seats[v] = e.value; }, gseed: e => { setup.seed = clampN(e, 1, 999999) | 0; },
  holdBots: e => { opt.holdBots = e.checked; }, delay: e => { opt.delay = +e.value; }, pen: e => { opt.pen = +e.value; },
  coords: e => { opt.coords = e.checked; }, costs: e => { opt.costs = e.checked; }, heat: e => { opt.heat = e.checked; },
  force: (e, v) => act(() => { S.force[v] = +e.value; return ''; }), coins: (e, v) => act(() => { S.players[v].coins = clampN(e, 0, 999) | 0; return ''; }), pink: (e, v) => act(() => { S.players[v].ink = clampN(e, 0, 99) | 0; return ''; }),
  isBot: (e, v) => act(() => { S.players[v].bot = e.value === '1'; return ''; }), steam: e => act(() => { S.steam = clampN(e, 0, 99) | 0; return ''; }),
  turn: e => act(() => { S.turn = +e.value; S.phase = 'roll'; S.dice = null; S.steam = 0; return ''; }, true),
  rule: (e, v) => { const lo = { target: 1, maxRounds: 1, lanes: 1, capacity: 1, openOrders: 1, plain: 1, hill: 1, mountain: 1 }[v] || 0, x = clampN(e, lo, v === 'openOrders' ? 12 : 500), n = v === 'payFactor' ? x : x | 0; act(() => { S.rules = { ...S.rules, [v]: n }; return ''; }); if (!rail()) setup.rules = { ...S.rules }; else S.rules.hill = S.rules.mountain; },
  brushSize: e => { brushSize = +e.value; }, gen: (e, v) => { gen[v] = +e.value; }, mapName: e => { editMap({ name: e.value.trim() || 'Untitled' }); },
  townName: (e, v) => { markMap(); editMap({ towns: draft.towns.map((t, i) => i === +v ? { ...t, name: e.value.trim() || t.name } : t) }); }
};
document.addEventListener('change', e => { const f = IN[e.target.dataset?.in]; if (f) { f(e.target, e.target.dataset.v); render(); } });
document.addEventListener('input', e => { if (e.target.type === 'range') { const o = e.target.nextElementSibling; if (o?.tagName === 'OUTPUT') o.textContent = e.target.value; if (e.target.dataset.in === 'look') IN.look(e.target, e.target.dataset.v); } });
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA|SUMMARY/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (tab === 'map') { DO.mapUndo(); render(); } else if (e.shiftKey) { if (tab === 'test') redoIt(); } else undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || tab === 'map' || !human()) return;
  if (k === 'd' || k === 'v') { DO.tool(k === 'd' ? 'draw' : 'drive'); say(''); render(); }
  if (k === 'r' && S.phase === 'roll') { DO.roll(); say(''); render(); }
});
document.addEventListener('visibilitychange', botLoop);

// ---------- start ----------
function boot(d) {
  draft = R.generate(gen);
  try { d = d?.S ? d : JSON.parse(localStorage.getItem(SAVE)); } catch { d = null; }
  try { if (d) { unpack(d); if (['play', 'test', 'map'].includes(d.tab)) tab = d.tab; } } catch { S = null; }
  if (!S) S = R.newGame(R.cloneMap(draft), { bots: setup.seats.map(x => x === 'bot'), seed: setup.seed });
  B.colours(); B.setArt({ ...look, ...pics }); render(); loadPics();
  const ro = new ResizeObserver(() => fit()); ro.observe($('#scroll'));
  const theme = () => { B.colours(); paint(); };
  const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
  document.fonts?.ready.then(() => paint());
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => pack());
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
