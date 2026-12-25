// Inkrail rules engine: the original rules of Rail / Dampfross / Railway Rivals (David Watts), from the English translation of the Dampfross rules.
// No DOM: runs in the browser and in Node. Action functions change the state S and return '' if legal, or a sentence saying why not.
(root => {
const RULES = {
  startCoins: 20, linkBonus: 6, plain: 1, mountain: 3, ridge: 2, river: 2,
  joinFee: 1, sideFee: 2, cityFee: 3, leave: 3,
  races: 18, dice: 1, raceDice: 1, rounds: 90, minRun: 3, runFee: 1, runFeeCap: 10, climb: 1, first: 20, second: 10, buildEvery: 2, buildMax: 10,
  ferryCost: 6, ferryFee: 5, seaTurn: 1, wideRiver: 4, desert: 1, specialEvery: 3.5, minorBonus: 3,
  ownDie: 0, lastCity: 0, buildIncome: 0, winAt: 0, repeat: 0
};
// The two rulebooks on offer. Laurin's (1993) is the base; Schmidt's (1984) is the one Alga's Rail was made from.
const RULESETS = { laurin: {}, schmidt: { leave: 0, lastCity: 2, minRun: 6, buildEvery: 1, buildIncome: 1, ownDie: 1, ferryFee: 3, seaTurn: 0, specialEvery: 4 } };
RULESETS.basic = { ...RULESETS.schmidt, races: 200, repeat: 1, winAt: -1 }; // the same rulebook's basic game: no fixed number of races, so any station can come up again
const goalFor = (n, towns, prizes = 1) => (n < 4 ? 250 : n === 4 ? 225 : 200) * prizes + 5 * Math.ceil(9 * Math.max(0, towns - 36) / n / 5); // its balance to reach; more on boards larger than any it was made for, where linking cities alone would reach it, and where prizes are higher
const RULESET_NAMES = { laurin: 'Laurin (1993)', schmidt: 'Schmidt and Alga (1984)', basic: 'Schmidt, basic game (1984)' };
const RULE_TEXT = {
  startCoins: 'Starting money', linkBonus: 'First to a city', plain: 'Track: plain', mountain: 'Track: into or out of mountains', ridge: 'Extra: mountain to mountain', river: 'Extra: river',
  joinFee: 'Fee: joining a rival', sideFee: 'Fee: alongside, per half hex', cityFee: 'Fee: alongside, city to city', leave: 'Cities left when building ends',
  dice: 'Dice for building', raceDice: 'Dice for a train', rounds: 'Last building round', races: 'Number of races', minRun: 'Shortest race, hexes', runFee: 'Fee per hex on rival track', runFeeCap: 'Most paid to one rival per race', climb: 'Extra move: climbing', first: 'First prize', second: 'Second prize', buildEvery: 'Races between building', buildMax: 'Most spent on building then',
  wideRiver: 'Extra: broad river', desert: 'Extra: each half hex of desert or swamp', ferryCost: 'Buying a ferry', ferryFee: 'Fee for using a rival ferry', seaTurn: 'Moves lost by a turn begun at sea', specialEvery: 'Races per special race', minorBonus: 'First to a minor town',
  ownDie: 'Each player rolls to build (1 = yes)', lastCity: 'Rounds left once one city remains (0 = off)', buildIncome: 'Building after races only from winnings (1 = yes)', winAt: 'Balance that ends the game (0 = off)', repeat: 'Station numbers can come up again (1 = yes)'
};
const NAMES = ['Red', 'Blue', 'Green', 'Violet', 'Orange', 'Grey', 'Pink', 'Teal', 'Lime', 'Navy', 'Gold', 'Maroon', 'Cyan', 'Olive', 'Magenta', 'Coral', 'Indigo', 'Mint', 'Plum', 'Tan', 'Slate', 'Rose', 'Forest', 'Rust', 'Lilac', 'Steel', 'Peach', 'Moss', 'Umber', 'Sky']; // as many as may play: below, a player is one bit of a number, which has room for 31
const TOWNS = ['Brambleford', 'Ostwick', 'Kettle Point', 'Marrowby', 'Tinholm', 'Sallow Quay', 'Dunmere', 'Pepperton', 'Larkhaven', 'Grausund', 'Fennick', 'Old Moss', 'Birchlow', 'Cinder Hill', 'Wrensea', 'Hobb', 'Quillby', 'Nettleport', 'Skarvik', 'Upper Dray', 'Loomis Cross', 'Tarn End', 'Yarrow', 'Plumstone', 'Eskerby', 'Low Withen', 'Gorsefield', 'Hallinge', 'Mossgate', 'Teasel Bridge', 'Corrand', 'Vinterby', 'Redmarsh', 'Appleholt', 'Stonewick', 'Farrowdale'];

// ---------- random numbers: the seed lives in the state, so games replay exactly ----------
function rand(o) {
  o.rng = (o.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(o.rng ^ (o.rng >>> 15), 1 | o.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rint = (o, n) => Math.floor(rand(o) * n);
const pick = (o, a) => a[rint(o, a.length)];

// ---------- hex grid: pointy top, odd rows shifted right ----------
const EVEN = [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
const ODD = [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];
const nbCache = {};
function neighbours(m) {
  const k = m.w + 'x' + m.h;
  return nbCache[k] ||= Array.from({ length: m.w * m.h }, (_, i) => {
    const r = Math.floor(i / m.w), c = i % m.w;
    return (r & 1 ? ODD : EVEN).map(([dc, dr]) => {
      const x = c + dc, y = r + dr;
      return x < 0 || y < 0 || x >= m.w || y >= m.h ? -1 : y * m.w + x;
    });
  });
}
const key = (a, b) => a < b ? a + '_' + b : b + '_' + a;
const adjacent = (m, a, b) => neighbours(m)[a]?.includes(b);
const townAt = (m, i) => m.towns.find(t => t.at === i);
const placeAt = (m, i) => townAt(m, i) || m.ports?.find(p => p.at === i);
const townName = (m, i) => placeAt(m, i)?.name || 'hex ' + i;

// ---------- map ----------
const LAND = '.M';
function trackCost(m, a, b, R = RULES) {
  const f = x => m.t[x] === '.' ? R.plain : m.t[x] === 'M' ? R.mountain : Infinity;
  if (m.blocked?.length && blockedSet(m).has(key(a, b))) return Infinity; // an estuary too wide to bridge
  return Math.max(f(a), f(b)) + (m.t[a] === 'M' && m.t[b] === 'M' ? R.ridge : 0) + (m.riverSet || riverSet(m)).has(key(a, b)) * (m.wide?.length && wideSet(m).has(key(a, b)) ? m.costs?.wide ?? R.wideRiver ?? 4 : m.costs?.river ?? R.river) + (m.desert ? (isDesert(m, a) + isDesert(m, b)) * (R.desert ?? 1) : 0);
}
const blocks = new WeakMap(), blockedSet = m => { let s = blocks.get(m); if (!s) { s = new Set(m.blocked); blocks.set(m, s); } return s; };
const wides = new WeakMap(), wideSet = m => { let s = wides.get(m); if (!s) { s = new Set(m.wide); wides.set(m, s); } return s; }; // river sides that are broad and cost more to bridge
const sands = new WeakMap(), isDesert = (m, i) => { if (!m.desert) return false; let s = sands.get(m); if (!s) { s = new Set(m.desert.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => a + k))); sands.set(m, s); } return s.has(i) && m.t[i] === '.'; }; // desert or swamp: dearer to build on, no slower to cross
const rivers = new WeakMap();
function riverSet(m) { let s = rivers.get(m); if (!s || s.src !== m.rivers) { s = new Set(m.rivers); s.src = m.rivers; rivers.set(m, s); } return s; }
const EXTRA = ['ports', 'ferries', 'specials', 'soloStart', 'notes', 'pairs', 'blocked', 'ferryBuildOn', 'wide', 'desert', 'costs', 'wrap'];
const cloneMap = m => ({ name: m.name, ...Object.fromEntries(EXTRA.filter(k => m[k] !== undefined).map(k => [k, JSON.parse(JSON.stringify(m[k]))])), ...(m.starts && { starts: [...m.starts] }), ...(m.abroad && { abroad: m.abroad.map(r => [...r]) }), w: m.w, h: m.h, t: m.t, rivers: [...m.rivers], towns: m.towns.map(t => ({ ...t, ...(t.nos && { nos: [...t.nos] }) })) });

function checkMap(x) {
  if (!x || typeof x !== 'object') throw Error('That is not a map.');
  const w = x.w | 0, h = x.h | 0;
  if (w < 6 || h < 6 || w > 250 || h > 250) throw Error('Map size must be from 6 × 6 to 250 × 250.');
  const t = typeof x.t === 'string' ? x.t.replace(/\^/g, 'M') : ''; // maps saved before hills were removed
  if (typeof x.t !== 'string' || x.t.length !== w * h || /[^.M~]/.test(t)) throw Error('The terrain text does not match the map size.');
  const m = { name: String(x.name || 'Untitled').slice(0, 40), w, h, t, rivers: [], towns: [] };
  for (const k of x.rivers || []) { const [a, b] = String(k).split('_').map(Number); if (adjacent(m, a, b)) m.rivers.push(key(a, b)); }
  const taken = new Set(); for (const t of x.towns || []) if (Number.isInteger(t.at) && LAND.includes(m.t[t.at] || '?') && !taken.has(t.at) && taken.add(t.at)) m.towns.push({ at: t.at, name: String(t.name || 'Town').slice(0, 24), ...(Array.isArray(t.nos) && { nos: t.nos.map(Number).filter(n => STATIONS.includes(n) || CARDS.includes(n) || SERIAL(n)).slice(0, 6) }) });
  // ports: named places without a station. ferries: sea routes between two land hexes. specials: races to places off the map.
  const land = i => Number.isInteger(i) && LAND.includes(m.t[i] || '?'), text = (v, n) => String(v ?? '').replace(/[<>&"']/g, '').slice(0, n).trim();
  if (Array.isArray(x.ports)) m.ports = x.ports.map(p => Array.isArray(p) ? { at: p[0], name: p[1] } : p).filter(p => p && land(p.at)).map(p => ({ at: p.at, name: text(p.name, 24) || 'Port' }));
  if (x.wrap) m.wrap = true; // a whole world: a ferry may leave the board on one side and come in on the other, in the same row
  const round = (a, b) => m.wrap && Math.abs(a - b) === w - 1 && Math.floor(a / w) === Math.floor(b / w);
  if (Array.isArray(x.ferries)) m.ferries = x.ferries.filter(f => f && Array.isArray(f.path) && f.path.length > 1 && land(f.path[0]) && land(f.path.at(-1)) && f.path.every((h, k) => (!k || adjacent(m, f.path[k - 1], h) || round(f.path[k - 1], h)) && (k === 0 || k === f.path.length - 1 || m.t[h] === '~')))
    .map(f => ({ name: text(f.name, 40) || 'Ferry', path: f.path.slice(), ...(f.cost >= 0 && { cost: +f.cost }), ...(f.fee >= 0 && { fee: +f.fee }) }));
  if (x.specials && Array.isArray(x.specials.runs)) {
    const runs = x.specials.runs.map(q => ({ name: text(q?.name, 120), roll: text(q?.roll, 6), to: (Array.isArray(q?.to) ? q.to : []).filter(land) })).filter(q => q.name && q.to.length), per = x.specials.per;
    if (runs.length) m.specials = { ...(Array.isArray(per) && per[0] > 0 && per[1] > per[0] && { per: [+per[0], +per[1]] }), runs };
  }
  if (townAt(m, x.soloStart)) m.soloStart = x.soloStart;
  if (Array.isArray(x.blocked)) { m.blocked = []; for (const k of x.blocked) { const [a, b] = String(k).split('_').map(Number); if (adjacent(m, a, b)) m.blocked.push(key(a, b)); } }
  if (Array.isArray(x.wide)) { m.wide = []; const all = new Set(m.rivers); for (const k of x.wide) { const [a, b] = String(k).split('_').map(Number); if (adjacent(m, a, b) && all.has(key(a, b))) m.wide.push(key(a, b)); } if (!m.wide.length) delete m.wide; }
  if (x.costs && typeof x.costs === 'object') { const c = Object.fromEntries(['river', 'wide'].filter(k => Number.isInteger(x.costs[k]) && x.costs[k] >= 0 && x.costs[k] <= 20).map(k => [k, x.costs[k]])); if (Object.keys(c).length) m.costs = c; } // the sheet's own extra for a river and a broad river
  if (Array.isArray(x.desert)) { m.desert = x.desert.filter(r => Array.isArray(r) && r.length === 2 && r.every(i => Number.isInteger(i) && i >= 0 && i < w * h) && r[0] <= r[1]).map(r => [r[0], r[1]]); if (!m.desert.length) delete m.desert; } // runs of hexes, first to last
  if (x.pairs) m.pairs = true;
  if (x.ferryBuildOn && m.ferries?.length) m.ferryBuildOn = true; // a ferry's owner may build on from its far port // minor towns share a station number, two by two
  if (Array.isArray(x.notes)) m.notes = x.notes.slice(0, 20).map(n => text(n, 400));
  if (Array.isArray(x.starts)) m.starts = x.starts.filter(i => townAt(m, i) || m.ports?.some(p => p.at === i));
  if (Array.isArray(x.abroad)) m.abroad = x.abroad.filter(r => Array.isArray(r) && r.every(i => Number.isInteger(i) && i >= 0 && i < w * h)).map(r => [r[0], r[1]]);
  return m;
}
function flood(m, from) { // land, and across by ferry: the hexes reached, in order, and a mark on each
  const seen = new Uint8Array(m.t.length), q = [from], nb = neighbours(m), hop = {}; for (const f of m.ferries || []) { (hop[f.path[0]] ||= []).push(f.path.at(-1)); (hop[f.path.at(-1)] ||= []).push(f.path[0]); }
  const go = v => { if (v >= 0 && !seen[v] && m.t[v] !== '~') { seen[v] = 1; q.push(v); } }; seen[from] = 1;
  for (const u of q) { for (const v of nb[u]) go(v); if (hop[u]) for (const v of hop[u]) go(v); }
  return { q, seen };
}
const landmass = (m, from) => new Set(flood(m, from).q);
function mapProblems(m, seats = 2) {
  const out = [];
  if (m.towns.length < Math.max(3, seats)) out.push('Needs at least ' + Math.max(3, seats) + ' towns.');
  if (m.towns.length) {
    const { seen } = flood(m, m.towns[0].at), cut = m.towns.filter(t => !seen[t.at]);
    if (cut.length) out.push('No land route from ' + m.towns[0].name + ' to ' + cut.map(t => t.name).join(', ') + '.');
  }
  return out;
}
function blankMap(w = 22, h = 15) { return { name: 'Blank board', w, h, t: '.'.repeat(w * h), rivers: [], towns: [] }; }

// The usual size is that of the western USA board.
function generate({ seed = 1, w = 39, h = 35, sea = 25, rough = 25, towns = 29, rivers: nr = 14 } = {}) {
  const o = { rng: seed * 7919 | 0 }, n = w * h, m = blankMap(w, h), nb = neighbours(m);
  m.name = 'Survey ' + seed;
  const noise = passes => { // blurred static
    let a = Array.from({ length: n }, () => rand(o));
    for (let k = 0; k < passes; k++) a = a.map((v, i) => { let s = v, c = 1; for (const j of nb[i]) if (j >= 0) { s += a[j]; c++; } return s / c; });
    const lo = Math.min(...a), hi = Math.max(...a);
    return a.map(v => (v - lo) / (hi - lo || 1));
  };
  const A = noise(Math.max(3, n / 110)), B = noise(3); // coasts grow with the map, hills stay small
  const H = A.map((v, i) => {
    const x = (i % w) / (w - 1) * 2 - 1, y = Math.floor(i / w) / (h - 1) * 2 - 1;
    return v - 0.55 * Math.max(Math.abs(x), Math.abs(y)) ** 3;
  });
  const cut = (a, q) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.max(0, Math.floor(a.length * q)))];
  const seaLine = sea ? cut(H, sea / 100) : -Infinity;
  const t = H.map(v => v < seaLine ? '~' : '.');
  const R = B.map((v, i) => v + 0.35 * H[i]);
  const landR = R.filter((_, i) => t[i] !== '~'), highLine = cut(landR, 1 - rough / 100);
  R.forEach((v, i) => { if (t[i] !== '~' && rough) t[i] = v >= highLine ? 'M' : '.'; });
  m.t = t.join('');
  // Rivers run downhill along hex sides, corner to corner, until the sea.
  const height = c => c.reduce((s, i) => s + (m.t[i] === '~' ? -1 : R[i]), 0);
  const corners = [];
  for (let i = 0; i < n; i++) for (let d = 1; d < 3; d++) { const a = nb[i][d], b = nb[i][(d + 1) % 6]; if (a >= 0 && b >= 0) corners.push([i, a, b]); }
  const high = corners.filter(c => c.every(i => m.t[i] !== '~') && c.some(i => m.t[i] !== '.'));
  const used = new Set();
  for (let k = 0, tries = 0; k < nr && tries < 80 && high.length; tries++) {
    let c = pick(o, high), path = [], seen = new Set(), done = false;
    while (path.length < 30) {
      seen.add([...c].sort().join());
      let best = null;
      for (const [a, b, x] of [[c[0], c[1], c[2]], [c[1], c[2], c[0]], [c[0], c[2], c[1]]]) {
        const y = nb[a].find(j => j >= 0 && j !== x && nb[b].includes(j));
        if (y === undefined) continue;
        const nc = [a, b, y];
        if (seen.has([...nc].sort().join())) continue;
        const v = height(nc) + rand(o) * 0.15;
        if (!best || v < best.v) best = { v, nc, e: key(a, b) };
      }
      if (!best) break;
      path.push(best.e); c = best.nc;
      if (used.has(best.e) || c.some(i => m.t[i] === '~')) { done = true; break; }
    }
    if (done && path.length >= 4) { path.forEach(e => used.add(e)); k++; }
  }
  m.rivers = [...used];
  // Towns stand on the largest landmass, spread out.
  let land = new Set();
  for (let i = 0; i < n; i++) if (m.t[i] !== '~' && !land.has(i)) { const l = landmass(m, i); if (l.size > land.size) land = l; }
  const pos = i => { const r = Math.floor(i / w); return [(i % w) + (r & 1) / 2, r * 0.866]; };
  const names = [...TOWNS], more = ['New ', 'Great ', 'Little ', 'North ', 'South '];
  const spots = [...land].filter(i => m.t[i] !== 'M' && i % w > 0 && i % w < w - 1 && i >= w && i < n - w);
  while (m.towns.length < towns && spots.length) {
    let best = -1, bv = -1;
    for (let k = 0; k < 10; k++) {
      const i = pick(o, spots), [x, y] = pos(i);
      const near = Math.min(6, ...m.towns.map(q => { const [a, b] = pos(q.at); return Math.hypot(a - x, b - y); }));
      const v = near + (nb[i].some(j => j >= 0 && m.t[j] === '~') ? 0.6 : 0);
      if (near >= 2 && v > bv) { bv = v; best = i; }
    }
    if (best < 0) break;
    if (!names.length && more.length) { const a = more.shift(); names.push(...TOWNS.map(n => a + n)); }
    m.towns.push({ at: best, name: names.splice(rint(o, names.length), 1)[0] || 'Town ' + (m.towns.length + 1) });
  }
  return m;
}

// Every station number from 11 to 66 belongs to one city. Fills in what a drawn or generated map leaves open.
// Maps with more than 36 cities, where two dice are too few, number them 1, 2, 3, ... instead.
// Maps with more than 36 stations name them by playing cards instead; those keep the cards they came with.
const STATIONS = [1, 2, 3, 4, 5, 6].flatMap(a => [1, 2, 3, 4, 5, 6].map(b => a * 10 + b));
const SERIAL = n => Number.isInteger(n) && n > 1000 && n < 2000; // plain station numbers 1 to 999, for maps with very many stations
const CARDS = [1, 2, 3, 4].flatMap(s => Array.from({ length: 12 }, (_, i) => s * 100 + i + 2));
const stationName = n => n > 1000 ? String(n - 1000) : n > 100 ? '♣♦♥♠'[Math.floor(n / 100) - 1] + (['J', 'Q', 'K'][n % 100 - 11] || n % 100) : String(n);
function withStations(map) {
  const m = cloneMap(map), T = m.towns, used = new Set(), shared = !!m.pairs || T.some(t => t.nos?.some(n => CARDS.includes(n))), serial = T.some(t => t.nos?.some(SERIAL)) || T.length > 36 && !shared, cards = serial || T.some(t => t.nos?.some(n => CARDS.includes(n))), ALL = serial ? Array.from({ length: 998 }, (_, i) => 1001 + i) : cards ? CARDS : STATIONS;
  const seen = {}; for (const t of T) t.nos = (t.nos || []).filter(n => ALL.includes(n) && (m.pairs ? (seen[n] = (seen[n] || 0) + 1) <= 12 && used.add(n) : !used.has(n) && used.add(n)));
  const free = ALL.filter(n => !used.has(n));
  if (!used.size) T.forEach((t, i) => { t.nos = free.splice(0, serial ? 1 : Math.ceil(free.length / (T.length - i))); });
  for (const t of T) if (!t.nos.length) { const big = T.reduce((a, b) => b.nos.length > a.nos.length ? b : a), n = free.shift() ?? (big.nos.length > 1 ? big.nos.pop() : 0); if (n) t.nos.push(n); }
  if (!cards && !m.pairs) for (const n of free) if (T.length) T.reduce((a, b) => b.nos.length < a.nos.length ? b : a).nos.push(n);
  for (const t of T) t.nos.sort();
  return m;
}

// Ready-made maps, filled in by maps.js: [{ name, map }]
const PRESETS = [];

// ---------- game ----------
// Phases: home, then roll and act (building), then enter and run (races), with act again after every second race.
const say = (S, who, text) => { S.log.push({ r: S.round, who, text }); if (S.log.length > 200) S.log.shift(); };
const me = S => S.players[S.turn];
const d6 = S => S.force[0] || 1 + Math.floor(rand(S) * 6);
const abroad = new WeakMap();
const isAbroad = (m, i) => { let s = abroad.get(m); if (!s) { s = new Set(); for (const [a, b] of m.abroad || []) for (let k = a; k <= b; k++) s.add(k); abroad.set(m, s); } return s.has(i); };
const nos = t => t.nos || [];
const sharing = (m, n) => m.towns.filter(t => nos(t).includes(n)).map(t => t.at); // the towns a station number stands for
const minor = (m, i) => !!m.pairs && nos(townAt(m, i) || {}).every(n => sharing(m, n).length > 1); // a town with no number of its own
const homes = S => { // the starting cities; on some maps all start in one city or all in the others
  const s = (S.map.starts || []).filter(i => placeAt(S.map, i)), all = s.length ? s : S.map.towns.map(t => t.at), solo = S.map.soloStart, first = S.players[0].home;
  return solo === undefined || first < 0 || !all.includes(solo) ? all : first === solo ? [solo] : all.filter(i => i !== solo);
};
// ferries: bought once, then open to every train
const ferryMaps = new WeakMap();
const ferryEdge = (m, a, b) => { let s = ferryMaps.get(m); if (!s) { s = new Map(); (m.ferries || []).forEach((f, i) => f.path.forEach((h, k) => { if (k) { const e = key(f.path[k - 1], h); s.set(e, [...(s.get(e) || []), i]); } })); ferryMaps.set(m, s); } return s.get(key(a, b)); }; // the ferries that sail between two hexes
// A ferry sails from port to port: nobody changes ship at sea, even where two routes meet. So a route takes each crossing as one hop.
const portMaps = new WeakMap();
const crossings = (m, h) => { let s = portMaps.get(m); if (!s) { s = new Map(); (m.ferries || []).forEach((f, i) => { for (const path of [f.path, [...f.path].reverse()]) s.set(path[0], [...(s.get(path[0]) || []), { i, path }]); }); portMaps.set(m, s); } return s.get(h) || []; }; // the ferries from a port, each with its hexes in the order sailed
const sailing = (S, h) => crossings(S.map, h).filter(c => S.ferries?.[c.i] !== undefined); // those that have an owner
const track = (S, a, b) => { const L = S.lines[key(a, b)]; return L?.length ? L : null; }; // whose track joins two hexes
const ferryPrice = (S, i) => S.map.ferries[i].cost ?? S.rules.ferryCost;
function canBuyFerry(S, i, pi = S.turn) {
  const f = S.map.ferries?.[i], p = S.players[pi];
  if (!f) return 'There is no such ferry.';
  if (S.phase !== 'act') return 'Ferries are bought while building.';
  if (S.ferries?.[i] !== undefined) return S.players[S.ferries[i]].name + ' owns that ferry.';
  if (!touches(S, pi, f.path[0]) && !touches(S, pi, f.path.at(-1))) return 'Build a line to one of its ports first.';
  if (p.coins < ferryPrice(S, i)) return 'That ferry costs ' + ferryPrice(S, i) + ' coins from your account.';
  return '';
}
function buyFerry(S, i) { // paid from the account, not from the die
  const err = canBuyFerry(S, i); if (err) return err;
  const f = S.map.ferries[i]; me(S).coins -= ferryPrice(S, i); (S.ferries ||= {})[i] = S.turn;
  for (const h of [f.path[0], f.path.at(-1)]) if (townAt(S.map, h)) S.linked[h] ??= S.turn; // no bonus for a city reached by sea
  say(S, S.turn, 'buys the ferry ' + f.name + ' for ' + ferryPrice(S, i));
  if (closing(S)) endBuilding(S);
  return '';
}
const ferriesOnOffer = (S, pi = S.turn) => (S.map.ferries || []).map((_, i) => i).filter(i => !canBuyFerry(S, i, pi));
const at = (S, i, pi) => (flat(S).net[i] >> pi & 1) === 1;
const landing = (S, pi, i) => !!S.map.ferryBuildOn && crossings(S.map, i).some(c => S.ferries?.[c.i] === pi); // a port of the player's own ferry, on maps that let them build on
const touches = (S, pi, i) => S.players[pi].home === i || at(S, i, pi) || landing(S, pi, i);
const unlinked = S => S.map.towns.filter(t => S.linked[t.at] === undefined);
const richest = (S, up) => S.players.map((_, i) => i).sort((a, b) => (S.players[b].coins - S.players[a].coins) * (up ? -1 : 1) || a - b);

function newGame(map, { bots = [false, true, true], seed = 1, rules = {}, ruleset = '' } = {}) {
  rules = { ...RULESETS[ruleset], ...rules };
  const r = { ...RULES, ...rules }, sp = map.specials, size = map.towns.length;
  if (!('dice' in rules)) r.dice = Math.max(1, Math.round(size / 200)); // boards of 300 cities and more: two dice to build with, more races, and time for two players to finish
  const huge = Math.round(size / 200) > 1 && r.dice > 1, set = (k, v) => { if (huge && !(k in rules)) r[k] = v; }; // ways are long there: trains go by more dice, and more may be paid and won
  set('raceDice', r.dice + 1); set('runFeeCap', 30); set('first', 40); set('second', 20); set('ferryCost', 10); // dearer ferries, so that nobody buys them all
  if (!('rounds' in rules)) r.rounds = Math.max(RULES.rounds, Math.ceil((huge && bots.length < 3 ? 1.5 : 1.3) * size / r.dice / bots.length));
  if (r.winAt < 0) r.winAt = goalFor(bots.length, size, huge ? (r.first + r.second) / (RULES.first + RULES.second) : 1);
  if (sp && !('races' in rules)) r.races = RULES.races + Math.ceil(Math.min(6, sp.runs.length) / 2) + Math.round(Math.max(0, size - 200) / 9); // a special race uses one station number, not two: 15 usual races and 6 special ones
  const S = {
    mode: 'rail', ruleset, map: withStations(map), rules: r, rng: seed | 0, seed, phase: 'home', turn: 0, round: 1, dice: null, force: [0],
    players: bots.map((bot, i) => ({ name: NAMES[i], bot, coins: r.startCoins, ink: 0, home: -1, at: -1, won: 0, fees: 0, drawn: 0 })),
    lines: {}, ferries: {}, usedRuns: [], linked: {}, winner: -1, log: [], use: {},
    lead: 0, acted: 0, late: null, ran: 0, used: [], race: null
  };
  for (const p of S.players) if (p.bot === 'random') { const ids = (root.Rail.BOTS || []).map(b => b.id), free = ids.filter(b => !S.players.some(q => q.bot === b)); p.bot = pick(S, free.length ? free : ids) || true; p.secret = true; } // one of the styles, kept secret until the end
  return S;
}

// ---------- building ----------
function chooseHome(S, i) {
  if (S.phase !== 'home') return 'Starting cities are already chosen.';
  if (!placeAt(S.map, i)) return 'Pick a city.';
  if (!homes(S).includes(i)) return 'Start in ' + homes(S).map(h => townName(S.map, h)).join(', ').replace(/, ([^,]*)$/, ' or $1') + '.';
  const p = me(S); p.home = p.at = i; if (townAt(S.map, i)) S.linked[i] ??= S.turn;
  say(S, S.turn, 'starts in ' + townName(S.map, i));
  if (S.turn + 1 < S.players.length) S.turn++; else { S.turn = S.lead = 0; S.phase = 'roll'; }
  return '';
}
function roll(S) { // one roll is everyone's budget for the round, or each player rolls their own
  if (S.phase !== 'roll') return 'You have already rolled.';
  const dice = Array.from({ length: S.rules.dice || 1 }, () => d6(S)), v = dice.reduce((a, b) => a + b, 0), own = S.rules.ownDie; S.dice = dice; if (!own || S.turn === S.lead) S.acted = 0; S.phase = 'act';
  for (const p of own ? [me(S)] : S.players) p.ink = v;
  say(S, S.turn, 'rolled ' + v + (own ? '' : ' for everyone'));
  return '';
}
function joinFees(S, a, b, pi = S.turn) { // [[rival, units]] for drawing from a, already in the network, to b
  const r = S.rules, L = S.lines[key(a, b)], out = []; if (isAbroad(S.map, a) || isAbroad(S.map, b)) return out; // no fees abroad
  const { net, town } = flat(S), join = !town[b] && S.players[pi].home !== b && !(net[b] >> pi & 1) ? net[b] : 0; if (!join && !L) return out;
  for (let q = 0; q < S.players.length; q++) {
    if (q === pi) continue;
    const f = (join >> q & 1 ? r.joinFee : 0) + (L?.includes(q) ? town[a] && town[b] ? r.cityFee : r.sideFee * (2 - town[a] - town[b]) : 0);
    if (f) out.push([q, f]);
  }
  return out;
}
const sum = f => f.reduce((s, x) => s + x[1], 0);
function canDraw(S, a, b, pi = S.turn) {
  if (S.phase !== 'act') return S.phase === 'over' ? 'The game is over.' : S.phase === 'roll' ? 'Roll for this round first.' : 'You cannot build during a race.';
  if (!adjacent(S.map, a, b)) return 'Track joins neighbouring hexes.';
  const c = trackCost(S.map, a, b, S.rules), p = S.players[pi];
  if (c === Infinity) return 'You cannot build across the sea.';
  if (S.lines[key(a, b)]?.includes(pi)) return 'You already have track there.';
  const A = touches(S, pi, a), B = touches(S, pi, b);
  if (!A && !B) return 'Build on from your own network.';
  const fa = isAbroad(S.map, a), fb = isAbroad(S.map, b); // a line may end on the first hex across a border
  if (fa && fb || fa && !B || fb && !A) return 'Abroad, a line ends on the first hex across the border.';
  if (c > p.ink) return 'That costs ' + c + ' and you have ' + p.ink + ' left to spend.';
  const f = sum(A ? joinFees(S, a, b, pi) : joinFees(S, b, a, pi));
  if (f + (S.late ? c : 0) > p.coins) return 'That needs ' + (f + (S.late ? c : 0)) + ' coins from your account.';
  return '';
}
function putLine(S, a, b, pi) {
  (S.lines[key(a, b)] ||= []).push(pi); add(S, a, b, pi);
  for (const i of [a, b]) if (townAt(S.map, i) && S.linked[i] === undefined) {
    const v = minor(S.map, i) ? S.rules.minorBonus ?? 3 : S.rules.linkBonus; S.linked[i] = pi; S.players[pi].coins += v;
    say(S, pi, 'is first to ' + townName(S.map, i) + ', +' + v + ' coins');
  }
}
function draw(S, a, b) {
  const err = canDraw(S, a, b); if (err) return err;
  if (!touches(S, S.turn, a)) [a, b] = [b, a];
  const p = me(S), c = trackCost(S.map, a, b, S.rules), fees = joinFees(S, a, b);
  p.ink -= c; if (S.late) p.coins -= c;
  for (const [q, f] of fees) { p.coins -= f; S.players[q].coins += f; S.players[q].fees += f; }
  if (fees.length) say(S, S.turn, 'paid ' + fees.map(([q, f]) => f + ' to ' + S.players[q].name).join(' and ') + ' for a junction');
  p.drawn++; putLine(S, a, b, S.turn);
  if (closing(S)) endBuilding(S);
  return '';
}
function endTurn(S) {
  if (S.phase !== 'act') return S.phase === 'roll' ? 'Roll for this round first.' : 'Nothing to end now.';
  const n = S.players.length; me(S).ink = 0;
  if (S.late) { S.late.shift(); if (S.late.length) lateTurn(S); else { S.late = null; nextRace(S); } return ''; }
  if (++S.acted < n) { S.turn = (S.turn + 1) % n; if (S.rules.ownDie) { S.phase = 'roll'; S.dice = null; } return ''; }
  S.round++;
  if (S.lastAt !== undefined && S.round > S.lastAt || S.round > (S.rules.rounds || 90)) { S.lead = (S.lead + 1) % n; S.turn = S.lead; return endBuilding(S); } // the last cities were given their rounds
  S.lead = (S.lead + 1) % n; S.turn = S.lead; S.dice = null; S.phase = 'roll';
  return '';
}
function lateTurn(S) { S.phase = 'act'; S.turn = S.late[0]; me(S).ink = Math.max(0, Math.min(S.rules.buildIncome ? income(S, S.turn) || (S.extra ? S.rules.buildMax : 0) : S.rules.buildMax, me(S).coins)); }
const income = (S, pi) => S.players[pi].coins - (S.base?.[pi] ?? S.players[pi].coins); // what the last race brought in
function endBuilding(S) { for (const q of S.players) q.ink = 0; say(S, S.turn, 'ends the building phase'); S.dice = null; S.lastAt = undefined; nextRace(S); return ''; }
function closing(S) { // true once building is over; with one city left the players may get a few more rounds
  if (S.late) return false; const left = unlinked(S).length, r = S.rules;
  if (left <= r.leave) return true;
  if (r.lastCity > 0 && left <= r.leave + 1 && S.lastAt === undefined) S.lastAt = S.round + r.lastCity;
  return false;
}

// ---------- the board as flat arrays: quicker for searches, kept up as lines are added ----------
// Every hex has six sides; side e = hex * 6 + direction. After changing S.lines by hand, other than with putLine, call forget(S).
const grounds = new WeakMap(), flats = new WeakMap(), PRICES = ['plain', 'mountain', 'ridge', 'river', 'wideRiver', 'desert', 'climb'];
function ground(S) { // what the lines do not change: neighbours, prices, steps, towns
  const m = S.map, R = S.rules; let g = grounds.get(m); if (g) { let same = true; for (let i = 0; i < 7; i++) if (g.k[i] !== R[PRICES[i]]) same = false; if (same) return g; }
  const n = m.t.length, N = neighbours(m), nb = new Int32Array(n * 6), cost = new Float64Array(n * 6), town = new Uint8Array(n), tid = new Int32Array(n).fill(-1), out = new Uint8Array(n), port = new Uint8Array(n), steps = new Uint8Array(n * 6), ways = new Map();
  m.towns.forEach((t, i) => { town[t.at] = 1; if (tid[t.at] < 0) tid[t.at] = i; }); for (const f of m.ferries || []) port[f.path[0]] = port[f.path.at(-1)] = 1;
  for (const [a, b] of m.abroad || []) for (let i = a; i <= b; i++) out[i] = 1;
  for (let i = 0; i < n; i++) for (let d = 0; d < 6; d++) nb[i * 6 + d] = N[i][d];
  const land = Uint8Array.from(m.t, c => c === '.' ? 1 : c === 'M' ? 2 : 0), sand = new Uint8Array(n), wet = new Uint8Array(n * 6); if (m.desert) for (const [a, b] of m.desert) for (let i = a; i <= b; i++) if (land[i] === 1) sand[i] = 1;
  const mark = (list, bit) => { for (const k of list || []) { const j = k.indexOf('_'), a = +k.slice(0, j), b = +k.slice(j + 1); if (a < b) for (const [x, y] of [[a, b], [b, a]]) for (let e = x * 6; e < x * 6 + 6; e++) if (nb[e] === y) wet[e] |= bit; } }; mark(m.rivers, 1); mark(m.wide, 2); mark(m.blocked, 4);
  const river = m.costs?.river ?? R.river, wide = m.costs?.wide ?? R.wideRiver ?? 4, desert = R.desert ?? 1, price = [Infinity, R.plain, R.mountain]; // the same sums as in trackCost and step
  for (let i = 0; i < n; i++) for (let e = i * 6; e < i * 6 + 6; e++) {
    const v = nb[e]; if (v < 0) { cost[e] = Infinity; continue; } const a = land[i], b = land[v];
    cost[e] = !a || !b || wet[e] & 4 ? Infinity : Math.max(price[a], price[b]) + (a === 2 && b === 2 ? R.ridge : 0) + (wet[e] & 1 ? wet[e] & 2 ? wide : river : 0) + (sand[i] + sand[v]) * desert;
    steps[e] = 1 + (!a !== !b ? 1 : b === 2 && a === 1 ? R.climb : 0);
  }
  grounds.set(m, g = { k: PRICES.map(x => R[x]), n, nb, cost, town, tid, port, abroad: out, step: steps, ways }); return g;
}
function flat(S) { // mask[side]: a bit per player with track there; net[hex]: a bit per player whose track touches it
  const g = ground(S); let v = flats.get(S.lines); if (v?.g === g) return v;
  const { n, nb } = g, mask = new Int32Array(n * 6), net = new Int32Array(n);
  for (const e in S.lines) { let b = 0; for (const q of S.lines[e]) b |= 1 << q; const j = e.indexOf('_'), x = +e.slice(0, j), y = +e.slice(j + 1); for (let d = 0; d < 6; d++) { if (nb[x * 6 + d] === y) mask[x * 6 + d] = b; if (nb[y * 6 + d] === x) mask[y * 6 + d] = b; } net[x] |= b; net[y] |= b; }
  v = { ...g, g, mask, net, bk: null, memo: null, look: null, log: [] }; flats.set(S.lines, v); return v;
}
const forget = S => { flats.delete(S.lines); };
function add(S, a, b, pi) { // one more line on a board already flat; log: the lines added since, for what is kept from turn to turn
  const v = flats.get(S.lines); if (!v) return; const { nb, mask, net } = v, bit = 1 << pi; for (let d = 0; d < 6; d++) { if (nb[a * 6 + d] === b) mask[a * 6 + d] |= bit; if (nb[b * 6 + d] === a) mask[b * 6 + d] |= bit; }
  net[a] |= bit; net[b] |= bit; v.log.push(a, b, pi); v.bk = v.memo = v.look = null;
}

// ---------- races ----------
const sea = (S, i) => S.map.t[i] === '~';
const step = (S, a, b) => 1 + (sea(S, a) !== sea(S, b) ? 1 : S.map.t[b] === 'M' && S.map.t[a] === '.' ? S.rules.climb : 0); // one more to climb, to embark and to land
const ends = q => q.tos || [q.to], starts = q => q.froms || [q.from];
const orList = (S, hs) => hs.map(h => townName(S.map, h)).join(' or ');
const raceName = (S, q = S.race) => orList(S, starts(q)) + ' to ' + (q.name || orList(S, ends(q)));
const sail = (S, path) => path.reduce((n, h, k) => k ? n + step(S, path[k - 1], h) : 0, 0); // moves along a row of hexes
let desk = null; // working space for searches, used again and again
const room = n => desk?.n >= n ? desk : desk = { n, D: new Float64Array(n * 2), P: new Int32Array(n * 2), by: new Int32Array(n * 2), done: new Uint8Array(n * 2) };
function sailed(S, V, c) { let n = V.ways.get(c); if (n === undefined) V.ways.set(c, n = sail(S, c.path)); return n; } // moves for a whole crossing
function gap(S, a, b) { // hexes along anyone's track or ferry, to b or to the nearest of several
  const V = flat(S), { nb, mask } = V, d = room(V.n).D.fill(Infinity, 0, V.n), T = new Set([].concat(b)), B = [[].concat(a)]; for (const h of B[0]) d[h] = 0; // B[n]: the hexes n away
  for (let n = 0; n < B.length; n++) for (const u of B[n] || []) {
    if (d[u] !== n) continue; if (T.has(u)) return n;
    for (let e = u * 6; e < u * 6 + 6; e++) if (mask[e] && !(d[nb[e]] <= n + 1)) { d[nb[e]] = n + 1; (B[n + 1] ||= []).push(nb[e]); }
    if (V.port[u]) for (const c of sailing(S, u)) { const v = c.path.at(-1), x = n + c.path.length - 1; if (!(d[v] <= x)) { d[v] = x; (B[x] ||= []).push(v); } }
  }
  return Infinity;
}
const spend = (S, ...ns) => { if (!S.rules.repeat) S.used.push(...ns); }; // a station number drawn is used up, unless the rules let it come again
function drawStation(S, not) { // two dice, read as tens and ones; rolled again if used up
  const used = new Set(S.used), open = []; for (const t of S.map.towns) for (const n of nos(t)) if (n !== not && !used.has(n)) open.push([n, t.at]);
  return open[Math.floor(rand(S) * open.length)];
}
function nextRace(S) {
  S.race = null;
  for (;;) {
    S.base = S.players.map(p => p.coins);
    if (S.extra) { if (!drawStation(S)) S.used = []; } // playing on: the numbers go back in when they run out
    else if (S.ran >= S.rules.races || !drawStation(S)) return finish(S);
    S.ran++;
    if (special(S)) return;
    const a = drawStation(S), link = i => S.linked[i] !== undefined, A = sharing(S.map, a[0]); let b = null, B = [];
    for (let k = 0; k < 300 && !b; k++) { const x = drawStation(S, a[0]); if (!x) break; B = sharing(S.map, x[0]); if (!B.some(h => A.includes(h)) && !(gap(S, A, B) < S.rules.minRun)) b = x; }
    spend(S, a[0]); if (b) spend(S, b[0]);
    const who = S.turn, fa = A.filter(link), fb = B.filter(link), T = b && orList(S, A) + ' to ' + orList(S, B);
    if (b && fa.length && fb.length && gap(S, fa, fb) < Infinity) {
      S.race = { from: fa[0], to: fb[0], ...(A.length > 1 && { froms: fa }), ...(B.length > 1 && { tos: fb }), nos: [a[0], b[0]], order: richest(S), i: 0, run: [], round: 0, fin: [] };
      S.phase = 'enter'; S.turn = S.race.order[0]; S.dice = null;
      say(S, who, 'sees race ' + S.ran + ' called: ' + T); skipIdle(S); 
      if (S.phase !== 'enter' || S.race) return;
      continue;
    }
    say(S, who, 'sees race ' + S.ran + ' cancelled: ' + (b ? T + ' is not connected' : 'no destination left'));
    if (afterRace(S)) return;
  }
}
function special(S) { // a race from a drawn city to somewhere off the map; true if one was held or called off
  const sp = S.map.specials, n = S.ran; if (!sp || S.extra) return false;
  const e = sp.per ? sp.per[1] / sp.per[0] : S.rules.specialEvery || 3.5; if (Math.floor(n / e) === Math.floor((n - 1) / e)) return false;
  if (S.rules.repeat && S.usedRuns?.length >= sp.runs.length) S.usedRuns = [];
  const open = sp.runs.map((_, i) => i).filter(i => !(S.usedRuns ||= []).includes(i)); if (!open.length) return false;
  const i = open[Math.floor(rand(S) * open.length)], run = sp.runs[i], a = drawStation(S), who = S.turn; S.usedRuns.push(i); spend(S, a[0]);
  const A = sharing(S.map, a[0]), fa = A.filter(h => S.linked[h] !== undefined), tos = run.to.filter(h => !A.includes(h) && !(gap(S, A, h) < S.rules.minRun)), T = orList(S, A) + ' to ' + run.name;
  if (fa.length && tos.length && gap(S, fa, tos) < Infinity) {
    S.race = { from: fa[0], to: tos[0], ...(A.length > 1 && { froms: fa }), tos, name: run.name, nos: [a[0]], order: richest(S), i: 0, run: [], round: 0, fin: [] };
    S.phase = 'enter'; S.turn = S.race.order[0]; S.dice = null;
    say(S, who, 'sees special race ' + n + ' called: ' + T); skipIdle(S);
    if (S.phase !== 'enter' || S.race) return true;
    return afterRace(S) || (nextRace(S), true);
  }
  say(S, who, 'sees special race ' + n + ' cancelled: ' + T + ' is not connected');
  return afterRace(S) || (nextRace(S), true);
}
function afterRace(S) { // true if something other than the next race follows
  if (!S.extra && (S.ran >= S.rules.races || S.rules.winAt > 0 && S.players.some(p => p.coins >= S.rules.winAt))) { finish(S); return true; }
  if (S.ran % S.rules.buildEvery) return false;
  let late = richest(S, true).filter(i => !S.rules.buildIncome || income(S, i) > 0); if (!late.length) { if (!S.extra) return false; late = richest(S, true); } // playing on without end: if nobody can race, let them build
  S.race = null; S.dice = null; S.late = late; lateTurn(S); return true;
}
function finish(S) {
  S.phase = 'over'; S.race = null; S.late = null; S.winner = richest(S)[0];
  say(S, S.winner, 'wins with ' + S.players[S.winner].coins + ' coins');
}
function search(S, pi, from, to, w, any = false) { // quickest path that uses some of the player's own track (or any path), when a unit of fees counts as w moves
  const V = flat(S), bk = S.rules.runFee + '|' + S.rules.ferryFee + JSON.stringify(S.ferries || 0); if (V.bk !== bk) { V.bk = bk; V.memo = new Map(); } // seats ask the same again and again: answers are kept until the board changes
  const k0 = pi + '|' + from + '|' + to + '|' + any, k = k0 + '|' + w; if (V.memo.has(k0)) return null; // no way at one weight, no way at any
  let x = V.memo.get(k); if (x === undefined) { x = seek(S, V, pi, from, to, w, any); V.memo.set(x ? k : k0, x); } return x;
}
function seek(S, V, pi, from, to, w, any) {
  const { nb, mask, step, port } = V, bit = 1 << pi, T = [].concat(to), { D, P, by, done } = room(V.n), top = V.n * 2, boats = [], fee = w * S.rules.runFee; let end = -1, size = 0;
  D.fill(Infinity, 0, top); done.fill(0, 0, top); P.fill(-1, 0, top); // a state is a hex, doubled, plus 1 once own track has been used
  // An open list of [length, state]. The shortest goes first, of equals the one that stands first in the list; the last then takes its place. heap[] holds the list's rows as a heap, where[] says where in the heap a row is.
  const len = [], what = [], heap = [], where = [], before = (a, b) => len[a] < len[b] || len[a] === len[b] && a < b;
  const up = (i, r) => { while (i) { const p = (i - 1) >> 1; if (!before(r, heap[p])) break; where[heap[i] = heap[p]] = i; i = p; } where[heap[i] = r] = i; };
  const down = (i, r) => { for (;;) { let c = 2 * i + 1; if (c >= size) break; if (c + 1 < size && before(heap[c + 1], heap[c])) c++; if (!before(heap[c], r)) break; where[heap[i] = heap[c]] = i; i = c; } where[heap[i] = r] = i; };
  const put = (s, x) => { len[size] = x; what[size] = s; up(size, size++); };
  for (const h of [].concat(from)) { D[h * 2] = 0; put(h * 2, 0); }
  while (size) {
    const k = heap[0], d = len[k], s = what[k], u = s >> 1, last = --size, r = heap[last]; if (last) down(0, r);
    if (k !== last) { len[k] = len[last]; what[k] = what[last]; up(where[last], k); }
    if (done[s]) continue; done[s] = 1; if ((any || s & 1) && T.includes(u)) { end = s; break; }
    for (let e = u * 6; e < u * 6 + 6; e++) { const L = mask[e]; if (!L) continue; const own = L & bit, t = nb[e] * 2 + (s & 1 || (own ? 1 : 0)), x = d + step[e] + (own ? 0 : fee); if (x < D[t]) { D[t] = x; P[t] = s; by[t] = -1; put(t, x); } }
    if (port[u]) for (const c of sailing(S, u)) { const t = c.path.at(-1) * 2 + (s & 1), x = d + sailed(S, V, c) + (S.ferries[c.i] === pi ? 0 : w * S.rules.ferryFee / 2); if (x < D[t]) { D[t] = x; P[t] = s; by[t] = boats.push(c) - 1; put(t, x); } }
  }
  if (end < 0) return null;
  const out = []; for (; P[end] >= 0; end = P[end]) { const s = end; if (by[s] < 0) out.push(s >> 1); else { const p = boats[by[s]].path; for (let i = p.length - 1; i; i--) out.push(p[i]); } }
  out.push(end >> 1); return out.reverse();
}
function price(S, pi, path) { // what a route costs, or null if the rules forbid it
  const q = S.race, r = S.rules, hexes = {}, boats = {}, fees = {}; let own = 0, moves = 0;
  if (!starts(q).includes(path[0]) || !ends(q).includes(path.at(-1))) return null;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], L = track(S, a, b);
    if (!L) { // a whole crossing, on the player's own ferry if there is one; a rival ferry costs its fee once
      const C = sailing(S, a).filter(c => c.path.every((h, k) => path[i - 1 + k] === h)), c = C.find(c => S.ferries[c.i] === pi) || C[0]; if (!c) return null;
      if (S.ferries[c.i] !== pi) (boats[S.ferries[c.i]] ||= new Set()).add(c.i);
      moves += sail(S, c.path); i += c.path.length - 2; continue;
    }
    moves += step(S, a, b);
    if (L.includes(pi)) { own++; continue; }
    const c = [...L].sort((x, y) => (hexes[x]?.size || 0) - (hexes[y]?.size || 0))[0]; (hexes[c] ||= new Set()).add(a).add(b); // every hex of rival track counts, a half hex too
  }
  for (const k in hexes) fees[k] = hexes[k].size * r.runFee;
  if (Object.values(fees).some(f => f > r.runFeeCap)) return null;
  for (const k in boats) for (const f of boats[k]) fees[k] = (fees[k] || 0) + (S.map.ferries[f].fee ?? r.ferryFee);
  const fee = Object.values(fees).reduce((a, b) => a + b, 0);
  return !own || fee > S.players[pi].coins ? null : { path, fees, fee, moves };
}
function routes(S, pi = S.turn, via = -1) { // legal routes on offer, quickest first
  const out = [], q = S.race; if (!q) return out; const T = ends(q), F = starts(q);
  for (const w of [0, .3, .7, 1.5, 4, 50]) {
    if (via >= 0 && sea(S, via)) { // by way of a hex at sea: on a ferry that passes it
      for (const h of new Set((S.map.ferries || []).flatMap(f => f.path.includes(via) ? [f.path[0], f.path.at(-1)] : []))) for (const c of sailing(S, h)) {
        if (!c.path.includes(via)) continue; const a = search(S, pi, F, h, w, true), b = search(S, pi, c.path.at(-1), T, w, true), path = a && b && [...a, ...c.path.slice(1), ...b.slice(1)];
        const o = path && new Set(path).size === path.length && !out.some(o => o.path.join() === path.join()) && price(S, pi, path); if (o) out.push(o);
      }
      continue;
    }
    let path = via >= 0 && !F.includes(via) && !T.includes(via) ? search(S, pi, F, via, w) : search(S, pi, F, T, w);
    if (path && !T.includes(path.at(-1))) { const b = search(S, pi, via, T, w); path = b && [...path, ...b.slice(1)]; }
    if (!path || out.some(o => o.path.join() === path.join())) continue;
    const o = price(S, pi, path); if (o) out.push(o);
  }
  return out.sort((a, b) => a.moves - b.moves || a.fee - b.fee).filter((o, i, a) => !a.slice(0, i).some(x => x.moves <= o.moves && x.fee <= o.fee));
}
function oneMoreTurn(S) { // play on without end; the winner stands
  if (S.phase !== 'over') return 'The game is not over yet.';
  S.extra = true; say(S, S.winner, 'has won, but play goes on: one more turn');
  S.dice = null; S.late = richest(S, true); lateTurn(S);
  return '';
}
function skipIdle(S) { // pass over anyone with no legal route, then start the race
  const q = S.race;
  while (q.i < q.order.length && !routes(S, q.order[q.i]).length) q.i++;
  if (q.i < q.order.length) { S.turn = q.order[q.i]; return; }
  if (q.run.length < 2) {
    if (q.run.length) prize(S, q.run[0].p, S.rules.first, 'runs alone'); 
    settle(S); return;
  }
  q.run.sort((a, b) => S.players[b.p].coins - S.players[a.p].coins || a.p - b.p);
  for (const x of q.run) S.players[x.p].at = x.path[0];
  q.i = 0; q.round = 1; S.phase = 'run'; S.turn = q.run[0].p;
}
function enter(S, path) { // path from routes(), or null to sit out
  if (S.phase !== 'enter') return 'No race is open.';
  const q = S.race, p = me(S);
  if (path) {
    const o = price(S, S.turn, path);
    if (!o) return 'That route is not allowed.';
    for (const k in o.fees) { p.coins -= o.fees[k]; S.players[k].coins += o.fees[k]; S.players[k].fees += o.fees[k]; }
    q.run.push({ p: S.turn, path: o.path, k: 0, half: 0, left: -1 });
    say(S, S.turn, 'enters, ' + o.moves + ' moves' + (o.fee ? ', paying ' + Object.entries(o.fees).map(([k, f]) => f + ' to ' + S.players[k].name).join(' and ') : ''));
  } else say(S, S.turn, 'sits out');
  q.i++; skipIdle(S);
  if (!S.race && S.phase === 'enter') nextRace(S);
  return '';
}
function prize(S, pi, n, why) { S.players[pi].coins += n; S.players[pi].won += why !== 'comes second'; say(S, pi, why + ', +' + n + ' coins'); }
function settle(S) { S.race = null; S.dice = null; S.phase = 'enter'; afterRace(S); }
function runRoll(S) { // one die, or several on very large boards, moves the train along its declared route
  if (S.phase !== 'run') return 'No race is running.';
  const q = S.race, x = q.run.find(y => y.p === S.turn), dice = Array.from({ length: S.rules.raceDice || 1 }, () => d6(S)), v = dice.reduce((a, b) => a + b, 0), p = me(S); let n = v - (sea(S, x.path[x.k]) ? S.rules.seaTurn || 0 : 0); // a turn begun at sea loses one
  while (n > 0 && x.k < x.path.length - 1) {
    const c = step(S, x.path[x.k], x.path[x.k + 1]) - x.half;
    if (n < c) { x.half += Math.max(0, n); n = 0; break; } // waits on the hex border
    n -= c; x.half = 0; x.k++; const e = key(x.path[x.k - 1], x.path[x.k]); S.use[e] = (S.use[e] || 0) + 1;
  }
  p.at = x.path[x.k]; S.dice = dice;
  if (x.k === x.path.length - 1) { n = Math.max(0, n); x.left = n; q.fin.push({ p: S.turn, round: q.round, left: n }); }
  say(S, S.turn, 'rolled ' + v + (x.left >= 0 ? ' and arrives in ' + (q.name || townName(S.map, x.path.at(-1))) + ' with ' + n + ' to spare' : ''));
  const next = q.run.slice(q.i + 1).findIndex(y => y.left < 0);
  if (next >= 0) { q.i += 1 + next; S.turn = q.run[q.i].p; return ''; }
  if (q.fin.length < Math.min(2, q.run.length)) { q.round++; q.i = q.run.findIndex(y => y.left < 0); S.turn = q.run[q.i].p; return ''; }
  // arrivals are ranked by round, then by moves to spare; ties share the prizes
  const rank = f => f.round * 100 - f.left, groups = {}; for (const f of q.fin) (groups[rank(f)] ||= []).push(f.p);
  const g = Object.keys(groups).map(Number).sort((a, b) => a - b).map(k => groups[k]), r = S.rules;
  const share = (ps, pot, why) => { ps.sort((a, b) => S.players[a].coins - S.players[b].coins || a - b).map((pi, i) => [pi, Math.floor(pot / ps.length) + (i < pot % ps.length)]).forEach(([pi, n]) => prize(S, pi, n, why)); };
  if (g[0].length > 1) share(g[0], r.first + r.second, 'ties for first'); else { share(g[0], r.first, 'wins the race'); if (g[1]) share(g[1], r.second, 'comes second'); }
  settle(S); if (S.phase === 'enter' && !S.race) nextRace(S);
  return '';
}

root.Rail = { PRESETS, RULES, RULE_TEXT, RULESETS, RULESET_NAMES, raceName, raceStarts: starts, NAMES, TOWNS, neighbours, key, adjacent, townAt, townName, trackCost, cloneMap, checkMap, mapProblems, blankMap, generate, withStations, stationName, oneMoreTurn, isDesert, isWide: (m, a, b) => !!m.wide?.length && wideSet(m).has(key(a, b)), canBuyFerry, buyFerry, ferriesOnOffer, ferryEdge, raceEnds: ends, newGame, homes, isAbroad, unlinked: S => unlinked(S).length, chooseHome, roll, touches, joinFees, canDraw, draw, putLine, endTurn, routes, enter, runRoll, me, forget };
root.Rail.inner = { rand, flat, search, gap, price, step, sail, sailing, crossings, income, unlinked, landing, minor, nos, sharing, placeAt, ends, starts, ferryPrice, richest, say, goalFor }; // for the computer players in bots.js
})(globalThis);
