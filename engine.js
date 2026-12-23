// Inkrail rules engine. No DOM: runs in the browser and in Node.
// Action functions change the state S and return '' if legal, or a sentence saying why not.
(root => {
const RULES = {
  target: 60, maxRounds: 60, startCoins: 10, startInk: 0, inkCap: 6,
  plain: 1, hill: 2, mountain: 4, ridge: 0, river: 1,
  fee: 1, lanes: 2, capacity: 2, openOrders: 5, linkBonus: 2, payFactor: 0.8
};
const RULE_TEXT = {
  target: 'Coins to win', maxRounds: 'Round limit', startCoins: 'Starting coins', startInk: 'Starting ink', inkCap: 'Ink kept between turns',
  plain: 'Ink: plain', hill: 'Ink: hill', mountain: 'Ink: mountain', ridge: 'Extra ink: mountain to mountain', river: 'Extra ink: river',
  fee: 'Fee per rival line', lanes: 'Lines per gap', capacity: 'Train capacity', openOrders: 'Open orders', linkBonus: 'First-link bonus', payFactor: 'Pay per ink of distance'
};
const NAMES = ['Red', 'Blue', 'Green', 'Violet'];
const CARGO = ['salt', 'timber', 'clocks', 'herring', 'bricks', 'tea', 'wool', 'lamps', 'pianos', 'cider'];
const TOWNS = ['Brambleford', 'Ostwick', 'Kettle Point', 'Marrowby', 'Tinholm', 'Sallow Quay', 'Dunmere', 'Pepperton', 'Larkhaven', 'Grausund', 'Fennick', 'Old Moss', 'Birchlow', 'Cinder Hill', 'Wrensea', 'Hobb', 'Quillby', 'Nettleport', 'Skarvik', 'Upper Dray', 'Loomis Cross', 'Tarn End', 'Yarrow', 'Plumstone'];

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
const townName = (m, i) => townAt(m, i)?.name || 'hex ' + i;

// ---------- Dijkstra ----------
function dijkstra(m, src, cost) {
  const nb = neighbours(m), n = nb.length, d = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1);
  const H = [[0, src]]; d[src] = 0;
  while (H.length) {
    const top = H[0], last = H.pop();
    if (H.length) {
      let i = 0; H[0] = last;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= H.length) break;
        if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
        if (H[c][0] >= H[i][0]) break;
        [H[c], H[i]] = [H[i], H[c]]; i = c;
      }
    }
    const [du, u] = top;
    if (du > d[u]) continue;
    for (const v of nb[u]) {
      if (v < 0) continue;
      const nd = du + cost(u, v);
      if (nd < d[v]) {
        d[v] = nd; prev[v] = u;
        let i = H.push([nd, v]) - 1;
        while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; }
      }
    }
  }
  return { d, prev };
}
function trace(prev, to) { const p = [to]; while (prev[p[0]] >= 0) p.unshift(prev[p[0]]); return p; }

// ---------- map ----------
const LAND = '.^M';
function inkCost(m, a, b, R = RULES) {
  const f = x => m.t[x] === '.' ? R.plain : m.t[x] === '^' ? R.hill : m.t[x] === 'M' ? R.mountain : Infinity;
  return Math.max(f(a), f(b)) + (m.t[a] === 'M' && m.t[b] === 'M' ? R.ridge || 0 : 0) + (m.riverSet || riverSet(m)).has(key(a, b)) * R.river;
}
const rivers = new WeakMap();
function riverSet(m) { let s = rivers.get(m); if (!s || s.src !== m.rivers) { s = new Set(m.rivers); s.src = m.rivers; rivers.set(m, s); } return s; }
const cloneMap = m => ({ name: m.name, ...(m.style && { style: m.style }), ...(m.starts && { starts: [...m.starts] }), ...(m.abroad && { abroad: m.abroad.map(r => [...r]) }), w: m.w, h: m.h, t: m.t, rivers: [...m.rivers], towns: m.towns.map(t => ({ ...t })) });

function checkMap(x) {
  if (!x || typeof x !== 'object') throw Error('That is not a map.');
  const w = x.w | 0, h = x.h | 0;
  if (w < 6 || h < 6 || w > 40 || h > 40) throw Error('Map size must be from 6 × 6 to 40 × 40.');
  if (typeof x.t !== 'string' || x.t.length !== w * h || /[^.^M~]/.test(x.t)) throw Error('The terrain text does not match the map size.');
  const m = { name: String(x.name || 'Untitled').slice(0, 40), w, h, t: x.t, rivers: [], towns: [] };
  if (x.style === 'rail') m.style = 'rail';
  for (const k of x.rivers || []) { const [a, b] = String(k).split('_').map(Number); if (adjacent(m, a, b)) m.rivers.push(key(a, b)); }
  for (const t of x.towns || []) if (Number.isInteger(t.at) && LAND.includes(m.t[t.at] || '?') && !townAt(m, t.at)) m.towns.push({ at: t.at, name: String(t.name || 'Town').slice(0, 24), ...(Array.isArray(t.nos) && { nos: t.nos.map(Number).filter(n => n > 10 && n < 67).slice(0, 6) }) });
  if (Array.isArray(x.starts)) m.starts = x.starts.filter(i => townAt(m, i));
  if (Array.isArray(x.abroad)) m.abroad = x.abroad.filter(r => Array.isArray(r) && r.every(i => Number.isInteger(i) && i >= 0 && i < w * h)).map(r => [r[0], r[1]]);
  return m;
}
function landmass(m, from) {
  const seen = new Set([from]), q = [from], nb = neighbours(m);
  for (const u of q) for (const v of nb[u]) if (v >= 0 && m.t[v] !== '~' && !seen.has(v)) { seen.add(v); q.push(v); }
  return seen;
}
function mapProblems(m, seats = 2) {
  const out = [];
  if (m.towns.length < Math.max(3, seats)) out.push('Needs at least ' + Math.max(3, seats) + ' towns.');
  if (m.towns.length) {
    const land = landmass(m, m.towns[0].at), cut = m.towns.filter(t => !land.has(t.at));
    if (cut.length) out.push('No land route from ' + m.towns[0].name + ' to ' + cut.map(t => t.name).join(', ') + '.');
  }
  return out;
}
function blankMap(w = 22, h = 15) { return { name: 'Blank board', w, h, t: '.'.repeat(w * h), rivers: [], towns: [] }; }

function generate({ seed = 1, w = 22, h = 15, sea = 32, rough = 35, towns = 12, rivers: nr = 5 } = {}) {
  const o = { rng: seed * 7919 | 0 }, n = w * h, m = blankMap(w, h), nb = neighbours(m);
  m.name = 'Survey ' + seed;
  const noise = () => { // blurred static
    let a = Array.from({ length: n }, () => rand(o));
    for (let k = 0; k < 3; k++) a = a.map((v, i) => { let s = v, c = 1; for (const j of nb[i]) if (j >= 0) { s += a[j]; c++; } return s / c; });
    const lo = Math.min(...a), hi = Math.max(...a);
    return a.map(v => (v - lo) / (hi - lo || 1));
  };
  const A = noise(), B = noise();
  const H = A.map((v, i) => {
    const x = (i % w) / (w - 1) * 2 - 1, y = Math.floor(i / w) / (h - 1) * 2 - 1;
    return v - 0.55 * Math.max(Math.abs(x), Math.abs(y)) ** 3;
  });
  const cut = (a, q) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.max(0, Math.floor(a.length * q)))];
  const seaLine = sea ? cut(H, sea / 100) : -Infinity;
  const t = H.map(v => v < seaLine ? '~' : '.');
  const R = B.map((v, i) => v + 0.35 * H[i]);
  const landR = R.filter((_, i) => t[i] !== '~'), hillLine = cut(landR, 1 - rough / 100), peakLine = cut(landR, 1 - rough / 250);
  R.forEach((v, i) => { if (t[i] !== '~' && rough) t[i] = v >= peakLine ? 'M' : v >= hillLine ? '^' : '.'; });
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
  const names = [...TOWNS];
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
    m.towns.push({ at: best, name: names.splice(rint(o, names.length), 1)[0] || 'Town ' + (m.towns.length + 1) });
  }
  return m;
}

// ---------- presets: a map with its own look and rule numbers ----------
// Board layout read off the western USA map of Rail (Alga, 1986; David Watts). For private testing: do not ship it.
// Plays by the original rules in rail.js. Put changed rule numbers in `rules`; names and defaults are RAIL_RULES there.
// `nos` are station numbers, `starts` the starting cities, `abroad` runs of hexes nobody may build in.
const PRESETS = [{
  name: 'TESTING: Rail', mode: 'rail', rules: {},
  map: {
    name: 'TESTING: Rail', style: 'rail', w: 39, h: 35,
    t: [
      '~~...M..M.M............................',
      '~~.MM.M.M.M...................~........',
      '~~~.MM.M...M.......................~~~~',
      'MM~..M...M.MM...M..............M..~~~~~',
      '~....M....M.M.M....M..........M..~~~.~~',
      '~MM.MMM..MM.M.....M....................',
      '~~........MM.M....................M....',
      '~.......MMMM.MM.M.....................~',
      '~~M.M.MM..MM.MMM.M..MM................~',
      '~M.M.MM..MMM.MMM.MM.M.................~',
      '~M.M.MM...MMM.MM.M....................~',
      '.M.M.M.M.....MMM......M...............~',
      '~M.M.M.M.M.MM..MMMM....................',
      '.M.M.MMMM.M..M..M.M....................',
      '~M.M.M......~..MMM.....................',
      '.MM..........MMMMM.....................',
      '.M.M.M.M.M.M..MM.M...M.................',
      '.M.M..M.M.M.M...MM.....................',
      '~~..MM.MMMM..M.MM......................',
      '.~..MM.MMM..M...MMM..............M.....',
      '~....MMMMM.MMM.MM.M................M...',
      '~.M..M.MM..MMM.M.MM.M..................',
      '~~.M..M.M.MMMMMMM.M............M.MM....',
      '~~MM.M.M..MMMMMM.M.....................',
      '~~.MMM.M.M.....M...........M...........',
      '~~...MMM....MMMM....M...........MM.....',
      '~~~~~.M.M...MMMMM......................',
      '~~~~~.M.M....MMM.......................',
      '~~~~~~.M......M......M.................',
      '~~~~~~.M......M........................',
      '~~~~~~~.M~~..............M.............',
      '~~~~~~~.M~~.MM......M...MM.............',
      '~~~~~~~~.M~~.MM.M.M......M.............',
      '~~~~~~~~.M~~.MMM.....M.................',
      '~~~~~~~~~.M~~.MMM..............~~~~~~~~'
    ].join(''),
    rivers: '196_236 197_236 236_237 237_275 237_276 238_276 238_277 239_277 239_278 240_278 240_279 241_279 241_280 344_382 382_383 383_422 383_423 384_423 423_424 424_462 462_463 463_502 502_503 503_541 541_542 541_581 576_614 580_581 581_619 614_615 615_654 619_620 620_659 654_655 655_693 655_694 656_694 656_695 657_695 657_696 658_696 659_660 660_698 696_697 697_736 697_737 698_699 698_737 698_738 699_738 704_743 738_739 739_777 777_778 778_817 817_818 818_856 818_857 831_832 831_871 856_857 856_896 867_906 868_906 868_907 869_907 869_908 870_871 870_908 870_909 895_896 895_934 905_906 906_945 933_934 933_973 945_946 945_984 972_973 972_1011 983_984 984_1023 1010_1011 1011_1050 1023_1024 1023_1062 1050_1051 1050_1089 1061_1062 1062_1101 1088_1089 1089_1128 1101_1102 1101_1140 1128_1129 1128_1167 1139_1140 1149_1188 1163_1164 1164_1203 1164_1204 1165_1204 1166_1167 1166_1206 1188_1189 1189_1227 1204_1205 1205_1206 1205_1243 1205_1244 1206_1244 1227_1228 1228_1267 1244_1245 1245_1284 1245_1285 1246_1285 1267_1268 1268_1306 1270_1309 1271_1309 1271_1310 1272_1310 1280_1318 1285_1286 1286_1324 1286_1325 1306_1307 1307_1346 1307_1347 1308_1309 1308_1347 1308_1348 1310_1311 1311_1350 1318_1319 1350_1351'.split(' '),
    towns: [[120, 'Seattle', [11]], [125, 'Spokane', [12]], [276, 'Portland', [13]], [246, 'Butte', [14]], [250, 'Billings', [15]], [597, 'Salt Lake City', [16]], [705, 'Sacramento', [21]], [741, 'San Francisco', [22, 23]], [1019, 'Los Angeles', [24, 25]], [1098, 'San Diego', [26]], [643, 'Denver', [31]], [1064, 'Phoenix', [32]], [1148, 'El Paso', [33]], [925, 'Oklahoma City', [34]], [694, 'Kansas City', [35]], [913, 'Santa Fe', [36]], [1286, 'New Orleans', [41, 42]], [973, 'Memphis', [43]], [1313, 'San Antonio', [44]], [1279, 'Houston', [45]], [1121, 'Dallas', [46]], [575, 'Omaha', [51]], [538, 'Des Moines', [52]], [227, 'Duluth', [53]], [184, 'Fargo', [54]], [343, 'Minneapolis-St. Paul', [55, 56]], [506, 'Chicago', [61, 62, 63]], [738, 'St. Louis', [64, 65]], [427, 'Milwaukee', [66]]].map(([at, name, nos]) => ({ at, name, nos })),
    starts: [506, 427, 973, 1286], // Chicago, Milwaukee, Memphis, New Orleans
    abroad: [[2, 38], [70, 77], [110, 112], [150, 150], [1137, 1141], [1177, 1178], [1181, 1183], [1186, 1188], [1216, 1217], [1220, 1227], [1256, 1257], [1260, 1267], [1295, 1296], [1299, 1306], [1309, 1310], [1335, 1336], [1339, 1350]]
  }
}];

// ---------- game ----------
function newGame(map, { bots = [false, true, true], seed = 1, rules = {} } = {}) {
  const R = { ...RULES, ...rules };
  const S = {
    map, rules: R, rng: seed | 0, seed, phase: 'home', turn: 0, round: 1, dice: null, inkDie: 0, steam: 0, force: [0, 0],
    players: bots.map((bot, i) => ({ name: NAMES[i], bot, coins: R.startCoins, ink: R.startInk, home: -1, at: -1, cargo: [], delivered: 0, fees: 0, drawn: 0 })),
    lines: {}, linked: {}, orders: [], nextOrder: 1, final: false, winner: -1, log: [], use: {}
  };
  while (S.orders.length < R.openOrders && addOrder(S));
  return S;
}
const say = (S, who, text) => { S.log.push({ r: S.round, who, text }); if (S.log.length > 200) S.log.shift(); };
const me = S => S.players[S.turn];

const payCache = new WeakMap();
function orderPay(S, a, b) {
  let c = payCache.get(S.map);
  const rk = [S.rules.plain, S.rules.hill, S.rules.mountain, S.rules.ridge, S.rules.river].join();
  if (!c || c.rk !== rk) payCache.set(S.map, c = { rk });
  c[a] ||= dijkstra(S.map, a, (u, v) => inkCost(S.map, u, v, S.rules)).d;
  return c[a][b] === Infinity ? 0 : Math.max(3, Math.round(c[a][b] * S.rules.payFactor));
}
function addOrder(S, given) {
  const T = S.map.towns;
  if (given) {
    if (given.from === given.to || !townAt(S.map, given.from) || !townAt(S.map, given.to)) return false;
    S.orders.push({ id: S.nextOrder++, cargo: given.cargo || pick(S, CARGO), from: given.from, to: given.to, pay: given.pay || orderPay(S, given.from, given.to) || 1 });
    return true;
  }
  for (let k = 0; k < 60 && T.length > 1; k++) {
    const a = pick(S, T).at, b = pick(S, T).at;
    if (a === b || S.orders.some(q => q.from === a && (q.to === b || k < 30))) continue;
    const pay = orderPay(S, a, b);
    if (!pay) continue;
    S.orders.push({ id: S.nextOrder++, cargo: pick(S, CARGO), from: a, to: b, pay });
    return true;
  }
  return false;
}

function chooseHome(S, i) {
  if (S.phase !== 'home') return 'Home towns are already chosen.';
  if (!townAt(S.map, i)) return 'Pick a town.';
  if (S.players.some(p => p.home === i)) return 'That town is taken.';
  const p = me(S); p.home = p.at = i; S.linked[i] = S.turn;
  say(S, S.turn, 'starts in ' + townName(S.map, i));
  if (S.turn + 1 < S.players.length) S.turn++; else { S.turn = 0; S.phase = 'roll'; }
  return '';
}
function roll(S) {
  if (S.phase !== 'roll') return 'You have already rolled.';
  S.dice = [0, 1].map(k => { const v = 1 + rint(S, 6); return S.force[k] || v; });
  S.phase = 'assign';
  say(S, S.turn, 'rolled ' + S.dice.join(' and '));
  return '';
}
function assign(S, k) { // die k becomes ink, the other becomes steam
  if (S.phase !== 'assign') return 'Roll the dice first.';
  S.inkDie = k; me(S).ink += S.dice[k]; S.steam = S.dice[1 - k]; S.phase = 'act';
  return '';
}
const touches = (S, pi, i) => {
  const p = S.players[pi];
  return p.home === i || p.at === i || neighbours(S.map)[i].some(j => j >= 0 && S.lines[key(i, j)]?.includes(pi));
};
function canDraw(S, a, b, pi = S.turn) {
  if (S.phase !== 'act') return S.phase === 'over' ? 'The game is over.' : 'Roll and share out the dice first.';
  if (!adjacent(S.map, a, b)) return 'Lines join neighbouring dots.';
  const c = inkCost(S.map, a, b, S.rules), L = S.lines[key(a, b)] || [];
  if (c === Infinity) return 'You cannot draw across the sea.';
  if (L.includes(pi)) return 'You already have a line there.';
  if (L.length >= S.rules.lanes) return 'That gap is full.';
  if (!touches(S, pi, a) && !touches(S, pi, b)) return 'Start from your own line, your home town or your train.';
  if (c > S.players[pi].ink) return 'That needs ' + c + ' ink and you have ' + S.players[pi].ink + '.';
  return '';
}
function putLine(S, a, b, pi) {
  (S.lines[key(a, b)] ||= []).push(pi);
  for (const i of [a, b]) if (townAt(S.map, i) && S.linked[i] === undefined) {
    S.linked[i] = pi; S.players[pi].coins += S.rules.linkBonus;
    say(S, pi, 'is first to ' + townName(S.map, i) + ', +' + S.rules.linkBonus + ' coins');
  }
}
function draw(S, a, b) {
  const err = canDraw(S, a, b);
  if (err) return err;
  const c = inkCost(S.map, a, b, S.rules);
  me(S).ink -= c; me(S).drawn++;
  putLine(S, a, b, S.turn);
  return '';
}
function stepFee(S, a, b, pi = S.turn) { // null: no line here
  const L = S.lines[key(a, b)];
  return !L?.length ? null : L.includes(pi) ? 0 : S.rules.fee;
}
function drive(S, to) {
  if (S.phase !== 'act') return 'Roll and share out the dice first.';
  const p = me(S), a = p.at, fee = adjacent(S.map, a, to) ? stepFee(S, a, to) : null;
  if (fee === null) return 'There is no line that way.';
  if (S.steam < 1) return 'Out of steam.';
  if (p.coins < fee) return 'You cannot pay the fee.';
  if (fee) { const q = S.players[S.lines[key(a, to)][0]]; p.coins -= fee; q.coins += fee; q.fees += fee; }
  S.steam--; p.at = to; S.use[key(a, to)] = (S.use[key(a, to)] || 0) + 1;
  return '';
}
function reach(S) { // hexes the train can get to now, each with its cheapest path
  if (S.phase !== 'act') return {};
  const p = me(S), nb = neighbours(S.map), best = { [p.at]: { fee: 0, path: [] } };
  let front = { [p.at]: best[p.at] };
  for (let s = 0; s < S.steam; s++) {
    const next = {};
    for (const u in front) for (const v of nb[u]) {
      if (v < 0) continue;
      const f = stepFee(S, +u, v);
      if (f === null) continue;
      const fee = front[u].fee + f;
      if (fee > p.coins || (next[v] && next[v].fee <= fee) || (best[v] && best[v].fee <= fee)) continue;
      next[v] = { fee, path: [...front[u].path, v] };
    }
    for (const v in next) best[v] = next[v];
    front = next;
  }
  delete best[p.at];
  return best;
}
function load(S, id) {
  if (S.phase !== 'act') return 'You can load only during your turn.';
  const p = me(S), k = S.orders.findIndex(q => q.id === id), q = S.orders[k];
  if (!q) return 'That order is gone.';
  if (p.at !== q.from) return 'Drive to ' + townName(S.map, q.from) + ' to load this.';
  if (p.cargo.length >= S.rules.capacity) return 'Your train is full.';
  S.orders.splice(k, 1); p.cargo.push(q);
  if (S.orders.length < S.rules.openOrders) addOrder(S);
  say(S, S.turn, 'loaded ' + q.cargo + ' in ' + townName(S.map, q.from));
  return '';
}
function deliver(S, id) {
  if (S.phase !== 'act') return 'You can deliver only during your turn.';
  const p = me(S), k = p.cargo.findIndex(q => q.id === id), q = p.cargo[k];
  if (!q) return 'You are not carrying that.';
  if (p.at !== q.to) return 'Drive to ' + townName(S.map, q.to) + ' to deliver this.';
  p.cargo.splice(k, 1); p.coins += q.pay; p.delivered++;
  say(S, S.turn, 'delivered ' + q.cargo + ' to ' + townName(S.map, q.to) + ', +' + q.pay + ' coins');
  return '';
}
function endTurn(S) {
  if (S.phase !== 'act') return 'Roll and share out the dice first.';
  const p = me(S);
  p.ink = Math.min(p.ink, S.rules.inkCap); S.steam = 0; S.dice = null;
  if (S.players.some(q => q.coins >= S.rules.target) && !S.final) { S.final = true; say(S, S.turn, 'ends a turn with the target reached: last round'); }
  if (S.turn + 1 < S.players.length) { S.turn++; S.phase = 'roll'; return ''; }
  if (S.final || S.round >= S.rules.maxRounds) {
    S.phase = 'over';
    S.winner = S.players.map((q, i) => i).sort((a, b) => S.players[b].coins - S.players[a].coins || S.players[b].delivered - S.players[a].delivered || a - b)[0];
    say(S, S.winner, 'wins with ' + S.players[S.winner].coins + ' coins');
    return '';
  }
  S.turn = 0; S.round++; S.phase = 'roll';
  return '';
}

// ---------- bot: weighs coins per turn for each order, then follows the cheapest route ----------
function botPlan(S) {
  const p = me(S), PER = 3.5;
  const cost = noPay => (a, b) => {
    const L = S.lines[key(a, b)] || [];
    if (L.includes(S.turn)) return 1 / PER;
    const c = inkCost(S.map, a, b, S.rules);
    const fresh = L.length < S.rules.lanes ? (0.5 + c) / PER : Infinity;
    return Math.min(fresh, L.length && !noPay ? 1 / PER + S.rules.fee * 0.22 : Infinity);
  };
  const plan = noPay => {
    const f = cost(noPay), D = dijkstra(S.map, p.at, f);
    let best = null;
    const consider = (v, to, act, id) => { if (v > 0 && (!best || v > best.v)) best = { v, to, act, id }; };
    for (const q of p.cargo) consider(q.pay / (D.d[q.to] + 0.5), q.to, 'deliver', q.id);
    if (p.cargo.length < S.rules.capacity) for (const q of S.orders)
      consider(q.pay / (D.d[q.from] + dijkstra(S.map, q.from, f).d[q.to] + 1), q.from, 'load', q.id);
    if (!best) return null;
    best.path = trace(D.prev, best.to); best.kind = []; best.ink = 0; best.toll = 0;
    for (let i = 1; i < best.path.length; i++) {
      const a = best.path[i - 1], b = best.path[i], L = S.lines[key(a, b)] || [];
      const c = inkCost(S.map, a, b, S.rules);
      const k = L.includes(S.turn) ? 'own' : L.length && !noPay && (L.length >= S.rules.lanes || 1 / PER + S.rules.fee * 0.22 <= (0.5 + c) / PER) ? 'pay' : 'new';
      best.kind.push(k);
      if (k === 'new') best.ink += c;
      if (k === 'pay') best.toll += S.rules.fee;
    }
    return best;
  };
  const a = plan(false);
  return a && a.toll > p.coins ? plan(true) || a : a;
}
const plans = new WeakMap();
function botStep(S) { // one action; returns a word saying what it did
  const p = me(S);
  if (S.phase === 'over') return '';
  if (S.phase === 'home') {
    const free = S.map.towns.filter(t => !S.players.some(q => q.home === t.at));
    const score = t => S.map.towns.reduce((s, u) => s + (u.at === t.at ? 0 : 1 / (1 + orderPay(S, t.at, u.at))), 0) + rand(S) * 0.15;
    const best = free.map(t => [score(t), t]).sort((a, b) => b[0] - a[0])[0];
    chooseHome(S, best[1].at); return 'home';
  }
  if (S.phase === 'roll') { roll(S); return 'roll'; }
  let P = plans.get(p);
  if (S.phase === 'assign') {
    P = botPlan(S); plans.set(p, P);
    const [x, y] = S.dice, hi = x >= y ? 0 : 1;
    assign(S, P && P.ink > p.ink + Math.min(x, y) ? hi : 1 - hi); return 'assign';
  }
  if (!P || P.path.indexOf(p.at) < 0) { P = botPlan(S); plans.set(p, P); }
  if (!P) { endTurn(S); return 'end'; }
  if (p.at === P.to) {
    plans.delete(p);
    if (!(P.act === 'load' ? load(S, P.id) : deliver(S, P.id))) return P.act;
    P = botPlan(S); plans.set(p, P);
    if (!P || P.to === p.at) { endTurn(S); return 'end'; }
  }
  const i = P.path.indexOf(p.at);
  for (let k = i + 1; k < P.path.length; k++) {
    const a = P.path[k - 1], b = P.path[k];
    if (P.kind[k - 1] === 'new' && !S.lines[key(a, b)]?.includes(S.turn)) { if (!draw(S, a, b)) return 'draw'; break; }
  }
  if (!drive(S, P.path[i + 1])) return 'drive';
  plans.delete(p); endTurn(S); return 'end';
}

root.Rail = { PRESETS, RULES, RULE_TEXT, NAMES, CARGO, TOWNS, rand, neighbours, key, adjacent, townAt, townName, inkCost, cloneMap, checkMap, mapProblems, blankMap, generate, newGame, addOrder, chooseHome, roll, assign, canDraw, draw, putLine, stepFee, drive, reach, load, deliver, endTurn, botStep, touches, me, say };
})(globalThis);
