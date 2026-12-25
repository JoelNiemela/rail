// Board drawing and hit-testing. All artwork is drawn here in code.
(root => {
const Q = Math.sqrt(3), R = root.Rail;
let cv, g, s = 20, W = 0, H = 0, pad = 0, C = {}, base = document.createElement('canvas'), baseKey = '', mapId = 0, lastMap = null;
const vars = ['sheet', 'ink', 'soft', 'tint', ...root.Rail.NAMES.map((_, i) => 'p' + i), 'sea', 'river', 'dot', 'grid'];
let grid = false; // stronger hex outlines
const setGrid = on => { grid = !!on; baseKey = ''; };
const probe = document.createElement('i'); probe.hidden = true;
function colours() {
  document.body.append(probe);
  for (const v of vars) { probe.style.color = 'var(--' + v + ')'; C[v] = getComputedStyle(probe).color; }
  probe.remove(); baseKey = '';
}
const xy = (m, i) => { const r = Math.floor(i / m.w); return [pad + s * Q * ((i % m.w) + 0.5 + (r & 1) / 2), pad + s * (1 + 1.5 * r)]; };
const hash = (a, b = 0) => { let t = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); t ^= t >>> 15; return (t >>> 0) / 4294967296; };
function side(m, a, b) { // ends of the side shared by two hexes
  const [x, y] = xy(m, a), [u, v] = xy(m, b), dx = (u - x) / (s * Q), dy = (v - y) / (s * Q), mx = (x + u) / 2, my = (y + v) / 2;
  return [mx - dy * s / 2, my + dx * s / 2, mx + dy * s / 2, my - dx * s / 2];
}
function hexPath(c, x, y, k = 1) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; c.lineTo(x + Math.cos(a) * s * k, y + Math.sin(a) * s * k); } c.closePath(); }

const tall = m => (1 - 2 * .012) / (Q * (m.w + 0.5)) * (1.5 * m.h + 0.5) + 2 * .012; // height of the drawn board for a width of 1
function size(canvas, m, width, zoom, least = 620) {
  cv = canvas; g = cv.getContext('2d');
  W = Math.max(width, least) * zoom; pad = W * 0.012;
  s = (W - 2 * pad) / (Q * (m.w + 0.5)); H = s * (1.5 * m.h + 0.5) + 2 * pad;
  const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt((matchMedia('(pointer:coarse)').matches ? 1.6e7 : 3.2e7) / (W * H))); // browsers refuse a canvas that is too large, phones first
  for (const c of [cv, base]) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; baseKey = '';
}
// The look of Rail: brown hatched mountains, wavy sea, black outlines, red city rings.
const RAIL = { hill: '#b5793a', sand: '#ecd48c', line: '#1b1a17', city: '#c8201c' };
function railHex(c, m, i, nb) {
  const [x, y] = xy(m, i), t = m.t[i]; if (t !== 'M' && t !== '~') return;
  c.strokeStyle = RAIL.line;
  if (t === '~') for (const o of [-.4, 0, .4]) { c.beginPath(); c.moveTo(x - s * .7, y + o * s); c.bezierCurveTo(x - s * .3, y + (o - .22) * s, x + s * .3, y + (o + .22) * s, x + s * .7, y + o * s); c.lineWidth = s * .05; c.stroke(); }
  for (const j of nb) if (j >= 0 && m.t[j] !== t && !(t === 'M' && m.t[j] === '~')) {
    const [a, b, u, v] = side(m, i, j); c.beginPath(); c.moveTo(a, b); c.lineTo(u, v); c.lineWidth = s * .12; c.stroke();
    if (t === 'M') { c.beginPath(); for (let k = .1; k < 1; k += .2) { const p = a + (u - a) * k, q = b + (v - b) * k; c.moveTo(p, q); c.lineTo(p + (x - p) * .28, q + (y - q) * .28); } c.lineWidth = s * .06; c.stroke(); }
  }
}
function drawBase(m) {
  const c = base.getContext('2d'), d = base.width / W, nb = R.neighbours(m);
  c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = C.sheet; c.fillRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < m.t.length; i++) {
    const [x, y] = xy(m, i), t = m.t[i];
    hexPath(c, x, y, 1.01); c.fillStyle = t === '~' ? C.sea : t === 'M' ? RAIL.hill : R.isDesert(m, i) ? RAIL.sand : C.sheet; c.fill();
    if (t !== '~') { hexPath(c, x, y); c.strokeStyle = grid ? C.soft : C.grid; c.lineWidth = grid ? Math.max(1.2, s * .06) : 1; c.stroke(); }
  }
  for (let i = 0; i < m.t.length; i++) { // coast, then relief
    const [x, y] = xy(m, i), t = m.t[i];
    if (R.isAbroad(m, i)) { hexPath(c, x, y, 1.01); c.fillStyle = C.soft; c.globalAlpha = .3; c.fill(); c.globalAlpha = 1; } 
    railHex(c, m, i, nb[i]);
  }
  c.strokeStyle = C.river; c.lineWidth = s * 0.2;
  for (const k of m.rivers) {
    const [a, b] = k.split('_').map(Number), e = side(m, a, b), w = (hash(a, b) - .5) * s * .4; c.lineWidth = s * (R.isWide(m, a, b) ? .36 : .2);
    c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo((e[0] + e[2]) / 2 + (e[3] - e[1]) / s * w, (e[1] + e[3]) / 2 - (e[2] - e[0]) / s * w, e[2], e[3]); c.stroke();
  }
  for (const [ink, w] of [[1, .44], [0, .2]]) for (const k of m.blocked || []) { // sides nobody can build across: a double line, blue inside where it is water
    const [a, b] = k.split('_').map(Number), e = side(m, a, b); c.strokeStyle = ink ? C.ink : m.rivers.includes(k) ? C.river : C.sheet; c.lineWidth = s * w; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.stroke();
  }
  c.fillStyle = C.dot;
  for (let i = 0; i < m.t.length; i++) if (m.t[i] !== '~') { const [x, y] = xy(m, i); c.beginPath(); c.arc(x, y, s * .085, 0, 7); c.fill(); }
}
function marker(m, a, b, colour, off, live) { // a felt-tip stroke: slightly bowed, overlapping at the dots
  let [x, y] = xy(m, a), [u, v] = xy(m, b); const L = Math.hypot(u - x, v - y), nx = -(v - y) / L, ny = (u - x) / L;
  const k = hash(a, b * 5 + off * 3), bow = (k - .5) * s * .22, o = off * s * .2, j = (hash(b, a) - .5) * s * .07;
  g.strokeStyle = colour; g.lineCap = 'round';
  const line = (w, al, q) => { g.lineWidth = s * w; g.globalAlpha = al; g.beginPath(); g.moveTo(x + nx * (o + q), y + ny * (o + q)); g.quadraticCurveTo((x + u) / 2 + nx * (o + bow + q), (y + v) / 2 + ny * (o + bow + q), u + nx * (o + j + q), v + ny * (o + j + q)); g.stroke(); };
  if (live) line(.22, .5, 0); else { line(.27, .72, 0); line(.13, .5, s * .05); }
  g.globalAlpha = 1;
}
function trace(m, path, o = 0) { // a line through hexes; one that leaves the board on one side comes in on the other
  path.forEach((h, k) => { const [x, y] = xy(m, h), [u, v] = k ? xy(m, path[k - 1]) : [x, y], d = Math.abs(x - u) > 3 * s * Q ? Math.sign(u - x) * s * Q : 0;
    if (!k) g.moveTo(x + o, y + o); else { if (d) { g.lineTo(u + d + o, v + o); g.moveTo(x - d + o, y + o); } g.lineTo(x + o, y + o); } });
}
function train(x, y, colour, on) { // a plain wooden block, as in the box
  const z = s * .62; g.save(); g.translate(x, y - s * .2); g.lineJoin = 'round';
  if (on) { g.strokeStyle = C.ink; g.lineWidth = s * .08; g.setLineDash([s * .2, s * .15]); g.beginPath(); g.arc(0, 0, z * 1.55, 0, 7); g.stroke(); g.setLineDash([]); }
  const face = (pts, shade) => { g.beginPath(); for (const [a, b] of pts) g.lineTo(a * z, b * z); g.closePath(); g.fillStyle = colour; g.fill(); g.fillStyle = shade; g.fill(); g.strokeStyle = C.sheet; g.lineWidth = s * .05; g.stroke(); };
  face([[-1, -.3], [.7, -.3], [.7, .55], [-1, .55]], '#0000'); face([[-1, -.3], [-.65, -.7], [1.05, -.7], [.7, -.3]], '#fff5'); face([[.7, -.3], [1.05, -.7], [1.05, .15], [.7, .55]], '#0004');
  g.restore();
}
function portNames(m, fs) { // where each port's name goes: below it, or above or beside it where a city or its name would cover it
  const at = new Map(), taken = [], mid = (hw, x) => Math.min(W - hw, Math.max(hw, x)), wide = (t, size) => { g.font = size + 'px Overpass,sans-serif'; return g.measureText(t.name).width / 2 + 3; };
  if (m.ports?.length) for (const t of m.towns) { const [x, y] = xy(m, t.at), hw = wide(t, '800 ' + fs), X = mid(hw, x), Y = y + s * .98; taken.push([X - hw, Y - fs * .5, X + hw, Y + fs * .5], [x - s * .8, y - s * .8, x + s * .8, y + s * .8]); }
  for (const t of m.ports || []) {
    const [x, y] = xy(m, t.at), hw = wide(t, '600 ' + fs * .85), h = fs * .42, o = s * .5 + hw; let best = null;
    for (const [X, Y] of [[x, y + s * .8], [x, y - s * .8], [x + o, y], [x - o, y], [x + o * .8, y - s * .7], [x - o * .8, y - s * .7], [x + o * .8, y + s * .7], [x - o * .8, y + s * .7]]) {
      const cx = mid(hw, X), b = [cx - hw, Y - h, cx + hw, Y + h], bad = taken.reduce((n, q) => n + Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])), 0) / (4 * hw * h);
      if (!best || bad < best.bad - .05) best = { bad, b, X: cx, Y };
      if (best.bad < .05) break;
    }
    at.set(t, [best.X, best.Y]); taken.push(best.b);
  }
  return at;
}
// v: {map, S, routes, hover, hints, from, coords, costs, heat, targets, turn, hideGame}
function paint(v) {
  const m = v.map, d = cv.width / W;
  if (m !== lastMap) { lastMap = m; mapId++; }
  const k = mapId + '|' + W; if (k !== baseKey) { drawBase(m); baseKey = k; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  const S = v.S;
  if (S && !v.hideGame) for (const e in S.lines) { const [a, b] = e.split('_').map(Number), L = S.lines[e]; L.forEach((p, i) => marker(m, a, b, C['p' + p], L.length > 1 ? (i - (L.length - 1) / 2) * Math.min(1.5, 7.5 / (L.length - 1)) : 0)); }
  if (m.ferries) m.ferries.forEach((f, i) => { // sea routes: dashed until bought, then in the owner's colour
    const o = S && !v.hideGame ? S.ferries?.[i] : undefined; g.beginPath(); trace(m, f.path);
    g.lineJoin = 'round'; g.lineWidth = s * .34; g.strokeStyle = C.sheet; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1;
    g.lineWidth = s * (o === undefined ? .1 : .2); g.strokeStyle = o === undefined ? C.ink : C['p' + o]; g.setLineDash(o === undefined ? [s * .28, s * .22] : []); g.stroke(); g.setLineDash([]);
  });
  for (const p of m.ports || []) { const [x, y] = xy(m, p.at); g.beginPath(); g.arc(x, y, s * .34, 0, 7); g.fillStyle = C.sheet; g.fill(); g.lineWidth = s * .14; g.strokeStyle = RAIL.city; g.stroke(); g.beginPath(); g.arc(x, y, s * .1, 0, 7); g.fillStyle = RAIL.city; g.fill(); }
  for (const h in v.targets || {}) if (!R.townAt(m, +h)) { const [x, y] = xy(m, +h); g.beginPath(); g.arc(x, y, s * .6, 0, 7); g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .22, s * .16]); g.stroke(); g.setLineDash([]); }
  for (const [p, path] of v.routes || []) { // declared or offered race routes
    g.beginPath(); trace(m, path, (p % 6 - 1.5) * s * .12);
    g.lineWidth = s * .5; g.strokeStyle = C['p' + p]; g.globalAlpha = .3; g.stroke(); g.globalAlpha = 1; g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .1, s * .35]); g.stroke(); g.setLineDash([]);
  }
  if (v.heat) { const top = Math.max(1, ...Object.values(v.heat)); g.strokeStyle = C.ink; for (const e in v.heat) { const [a, b] = e.split('_').map(Number), p = xy(m, a), q = xy(m, b); g.globalAlpha = .75; g.lineWidth = s * (.04 + .75 * v.heat[e] / top); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.globalAlpha = 1; }
  for (const h of v.hints || []) {
    const [x, y] = xy(m, h.a), [u, w] = xy(m, h.b); g.strokeStyle = h.ok ? C['p' + v.turn] : C.soft; g.globalAlpha = h.ok ? .9 : .4; g.lineWidth = s * .08; g.setLineDash([s * .15, s * .2]); g.beginPath(); g.moveTo(x, y); g.lineTo(u, w); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    g.font = '800 ' + s * .62 + 'px Overpass,sans-serif'; g.lineWidth = s * .2; g.strokeStyle = C.sheet; g.strokeText(h.c, x + (u - x) * .62, y + (w - y) * .62); g.fillStyle = h.ok ? C.ink : C.soft; g.fillText(h.c, x + (u - x) * .62, y + (w - y) * .62);
  }
  for (const t of m.towns) {
    const [x, y] = xy(m, t.at), hot = v.targets?.[t.at];
    if (hot) { g.beginPath(); g.arc(x, y, s * .78, 0, 7); g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .22, s * .16]); g.stroke(); g.setLineDash([]); }
    hexPath(g, x, y, .8);
    g.fillStyle = C.sheet; g.fill(); g.lineWidth = s * .24; g.strokeStyle = RAIL.city; g.stroke();
    if (t.nos?.length && s > 13) { const n = t.nos.length; const N = Rail.stationName, a = t.nos[0], z = t.nos[n - 1]; g.font = '800 ' + s * (n > 1 ? .42 : N(a).length > 2 ? .5 : .7) + 'px Overpass,sans-serif'; g.fillStyle = C.ink; g.fillText(n > 1 ? N(a) + (z - a === n - 1 ? '-' + (z > 100 ? N(z).slice(1) : z % 10) : '+') : N(a), x, y + s * .04); continue; }
    const own = S && !v.hideGame ? S.players.findIndex(p => p.home === t.at) : -1;
    if (own >= 0) { g.beginPath(); g.arc(x, y, s * .25, 0, 7); g.fillStyle = C['p' + own]; g.fill(); }
  }
  if (v.apart) { g.lineWidth = Math.max(1.5, s * .13); g.strokeStyle = C.ink; g.setLineDash([s * .3, s * .22]); for (const h of v.apart) { const [x, y] = xy(m, h); g.beginPath(); g.arc(x, y, s * 1.18, 0, 7); g.stroke(); } g.setLineDash([]); } // single player: cities not joined yet
  if (S && !v.hideGame) {
    const n = {}; const order = S.players.map((_, i) => i).sort((a, b) => (a === S.turn) - (b === S.turn));
    for (const i of order) { const p = S.players[i]; if (p.at < 0) continue; const [x, y] = xy(m, p.at), k = n[p.at] = (n[p.at] || 0) + 1; train(x + (k - 1) * s * .35, y - (k - 1) * s * .4, C['p' + i], i === S.turn && S.phase !== 'over'); }
  }
  const fs = Math.max(m.towns.length > 80 ? 6.5 : 11, s * .66); // boards crowded with stations get smaller names g.font = '800 ' + fs + 'px Overpass,sans-serif'; g.lineJoin = 'round';
  const spots = portNames(m, fs);
  g.font = '600 ' + fs * .85 + 'px Overpass,sans-serif'; for (const t of m.ports || []) { const [X, Y] = spots.get(t); g.lineWidth = fs * .3; g.strokeStyle = C.sheet; g.strokeText(t.name, X, Y); g.fillStyle = C.ink; g.fillText(t.name, X, Y); }
  g.font = '800 ' + fs + 'px Overpass,sans-serif';
  for (const t of m.towns) { const [x, y] = xy(m, t.at), hw = g.measureText(t.name).width / 2 + 3, X = Math.min(W - hw, Math.max(hw, x)), Y = y + s * .98; g.lineWidth = fs * .32; g.strokeStyle = C.sheet; g.strokeText(t.name, X, Y); g.fillStyle = C.ink; g.fillText(t.name, X, Y); }
  if (v.coords || v.costs) { g.font = '600 ' + s * .46 + 'px Overpass,sans-serif'; g.fillStyle = C.ink; for (let i = 0; i < m.t.length; i++) { const [x, y] = xy(m, i); g.fillText(v.costs ? ({ '.': v.costs.plain, M: v.costs.mountain }[m.t[i]] ?? '') : (i % m.w) + ',' + Math.floor(i / m.w), x, y - s * .55); } }
  if (v.brush) { g.lineWidth = s * .1; g.strokeStyle = C.ink; for (const i of v.brush) { const [x, y] = xy(m, i); hexPath(g, x, y, .92); g.stroke(); } }
  if (v.edge) { const e = side(m, ...v.edge); g.lineWidth = s * .3; g.strokeStyle = C.river; g.globalAlpha = .6; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.stroke(); g.globalAlpha = 1; }
}
function hit(m, ev) { // nearest hex, its distance, and the neighbour the pointer leans towards
  const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; let i = -1, bd = 1e9;
  for (let k = 0; k < m.t.length; k++) { const [u, v] = xy(m, k), d = Math.hypot(u - x, v - y); if (d < bd) { bd = d; i = k; } }
  if (bd > s * 1.05) return null;
  let j = -1, nd = 1e9; for (const k of R.neighbours(m)[i]) if (k >= 0) { const [u, v] = xy(m, k), d = Math.hypot(u - x, v - y); if (d < nd) { nd = d; j = k; } }
  return { i, near: bd < s * .72, lean: j };
}
root.Board = { size, tall, paint, hit, colours, setGrid };
})(globalThis);
