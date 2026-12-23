// Board drawing and hit-testing. All artwork is drawn here in code.
(root => {
const Q = Math.sqrt(3), R = root.Rail;
let cv, g, s = 20, W = 0, H = 0, pad = 0, C = {}, base = document.createElement('canvas'), baseKey = '', mapId = 0, lastMap = null;
const vars = ['sheet', 'ink', 'soft', 'tint', 'p0', 'p1', 'p2', 'p3', 'sea', 'sealine', 'river', 'dot', 'grid', 'hill', 'hillbg', 'peak', 'peakbg'];
// The viewer's own pictures, if any. Position and size are percentages of the board.
let art = { on: false, board: null, train: null, x: 0, y: 0, w: 100, h: 100, marks: true, grid: false };
const setArt = a => { art = { ...art, ...a }; baseKey = ''; };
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

function size(canvas, m, width, zoom) {
  cv = canvas; g = cv.getContext('2d');
  W = Math.max(width, 620) * zoom; pad = W * 0.012;
  s = (W - 2 * pad) / (Q * (m.w + 0.5)); H = s * (1.5 * m.h + 0.5) + 2 * pad;
  const d = Math.min(devicePixelRatio || 1, 2);
  for (const c of [cv, base]) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; baseKey = '';
}
// The look of Rail: brown hatched mountains, wavy sea, black outlines, red city rings.
const RAIL = { hill: '#b5793a', line: '#1b1a17', city: '#c8201c' };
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
  const c = base.getContext('2d'), d = base.width / W, nb = R.neighbours(m), rail = m.style === 'rail', pic = art.on && art.board, marks = !pic || art.marks;
  c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = C.sheet; c.fillRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round';
  if (pic) c.drawImage(pic, W * art.x / 100, H * art.y / 100, W * art.w / 100, H * art.h / 100);
  for (let i = 0; i < m.t.length; i++) {
    const [x, y] = xy(m, i), t = m.t[i];
    hexPath(c, x, y, 1.01); if (!pic) { c.fillStyle = t === '~' ? C.sea : t === '^' ? C.hillbg : t === 'M' ? rail ? RAIL.hill : C.peakbg : C.sheet; c.fill(); }
    if (t !== '~') { hexPath(c, x, y); c.strokeStyle = art.grid ? C.soft : pic ? C.dot : C.grid; c.lineWidth = art.grid ? Math.max(1.2, s * .06) : 1; c.stroke(); }
  }
  if (marks) for (let i = 0; i < m.t.length; i++) { // coast, then relief
    const [x, y] = xy(m, i), t = m.t[i];
    if (rail) { if (R.isAbroad?.(m, i)) { hexPath(c, x, y, 1.01); c.fillStyle = C.soft; c.globalAlpha = .3; c.fill(); c.globalAlpha = 1; } railHex(c, m, i, nb[i]); continue; }
    if (t !== '~') for (const j of nb[i]) if (j >= 0 && m.t[j] === '~') { const e = side(m, i, j); c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[2], e[3]); c.strokeStyle = C.sealine; c.lineWidth = s * 0.13; c.stroke(); }
    if (t === '~' && hash(i) < 0.3) { c.beginPath(); c.moveTo(x - s * .45, y); c.quadraticCurveTo(x - s * .22, y - s * .22, x, y); c.quadraticCurveTo(x + s * .22, y + s * .22, x + s * .45, y); c.strokeStyle = C.sealine; c.lineWidth = s * 0.06; c.globalAlpha = .6; c.stroke(); c.globalAlpha = 1; }
    if (t === '^') { c.strokeStyle = C.hill; c.lineWidth = s * 0.07; const f = hash(i) < .5 ? 1 : -1; for (const [k, o] of [[.4, -.2], [.26, .36]]) { c.beginPath(); c.arc(x + f * o * s, y + s * .56, s * k, Math.PI, 0); c.stroke(); } }
    if (t === 'M') {
      const p = (dx, h, w) => {
        const bx = x + dx * s, by = y + s * .5, ty = by - h * s;
        c.beginPath(); c.moveTo(bx - w * s, by); c.lineTo(bx, ty); c.lineTo(bx + w * s, by); c.closePath(); c.fillStyle = C.sheet; c.fill();
        c.beginPath(); c.moveTo(bx, ty); c.lineTo(bx + w * s, by); c.lineTo(bx + w * s * .1, by); c.lineTo(bx - w * s * .15, by - h * s * .5); c.closePath(); c.fillStyle = C.peak; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
        c.beginPath(); c.moveTo(bx - w * s, by); c.lineTo(bx, ty); c.lineTo(bx + w * s, by); c.strokeStyle = C.peak; c.lineWidth = s * .07; c.stroke();
      };
      p(.27, .7, .38); p(-.2, 1.02, .48);
    }
  }
  c.strokeStyle = C.river; c.lineWidth = s * 0.2;
  if (marks) for (const k of m.rivers) {
    const [a, b] = k.split('_').map(Number), e = side(m, a, b), w = (hash(a, b) - .5) * s * .4;
    c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo((e[0] + e[2]) / 2 + (e[3] - e[1]) / s * w, (e[1] + e[3]) / 2 - (e[2] - e[0]) / s * w, e[2], e[3]); c.stroke();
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
function train(x, y, colour, cargo, on) {
  const z = s * .62; g.save(); g.translate(x, y - s * .28); g.lineJoin = 'round';
  g.fillStyle = C.ink; g.globalAlpha = .2; g.beginPath(); g.ellipse(0, z * .74, z * 1.15, z * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  const box = (a, b, w, h, r, f) => { g.beginPath(); g.roundRect(a * z, b * z, w * z, h * z, r * z); g.fillStyle = f; g.fill(); g.strokeStyle = C.sheet; g.lineWidth = s * .05; g.stroke(); };
  if (on) { g.strokeStyle = C.ink; g.lineWidth = s * .08; g.setLineDash([s * .2, s * .15]); g.beginPath(); g.arc(0, 0, z * 1.55, 0, 7); g.stroke(); g.setLineDash([]); }
  if (art.on && art.train) {
    const k = z * 2.3 / Math.max(art.train.width, art.train.height), w = art.train.width * k, h = art.train.height * k;
    g.beginPath(); g.ellipse(0, z * .62, z * 1.1, z * .3, 0, 0, 7); g.fillStyle = colour; g.fill(); // whose train it is
    g.drawImage(art.train, -w / 2, z * .7 - h, w, h);
    for (let i = 0; i < cargo; i++) box(-1.6 - i * .55, -.15, .45, .45, .05, C.ink);
    g.restore(); return;
  }
  box(.5, -.95, .28, .7, .05, colour); box(-.1, -.4, 1.15, .75, .2, colour); box(-1, -.95, .95, 1.3, .1, colour);
  box(-.8, -.72, .5, .42, .05, C.sheet); box(-1.1, .28, 2.25, .18, .05, C.ink);
  g.fillStyle = C.ink; for (const a of [-.7, 0, .65]) { g.beginPath(); g.arc(a * z, .55 * z, .24 * z, 0, 7); g.fill(); g.fillStyle = C.sheet; g.beginPath(); g.arc(a * z, .55 * z, .08 * z, 0, 7); g.fill(); g.fillStyle = C.ink; }
  for (let i = 0; i < cargo; i++) box(-1.6 - i * .55, -.15, .45, .45, .05, C.ink);
  g.restore();
}
// v: {map, S, reach, hover, hints, from, coords, costs, heat, targets, turn, hideGame}
function paint(v) {
  const m = v.map, d = cv.width / W;
  if (m !== lastMap) { lastMap = m; mapId++; }
  const k = mapId + '|' + W; if (k !== baseKey) { drawBase(m); baseKey = k; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  const S = v.S;
  if (S && !v.hideGame) for (const e in S.lines) { const [a, b] = e.split('_').map(Number), L = S.lines[e]; L.forEach((p, i) => marker(m, a, b, C['p' + p], L.length > 1 ? (i - (L.length - 1) / 2) * 1.5 : 0)); }
  for (const [p, path] of v.routes || []) { // declared or offered race routes
    g.beginPath(); path.forEach((i, k) => { const [x, y] = xy(m, i), o = (p - 1.5) * s * .12; k ? g.lineTo(x + o, y + o) : g.moveTo(x + o, y + o); });
    g.lineWidth = s * .5; g.strokeStyle = C['p' + p]; g.globalAlpha = .3; g.stroke(); g.globalAlpha = 1; g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .1, s * .35]); g.stroke(); g.setLineDash([]);
  }
  if (v.heat) { const top = Math.max(1, ...Object.values(v.heat)); g.strokeStyle = C.ink; for (const e in v.heat) { const [a, b] = e.split('_').map(Number), p = xy(m, a), q = xy(m, b); g.globalAlpha = .75; g.lineWidth = s * (.04 + .75 * v.heat[e] / top); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.globalAlpha = 1; }
  for (const h of v.hints || []) {
    const [x, y] = xy(m, h.a), [u, w] = xy(m, h.b); g.strokeStyle = h.ok ? C['p' + v.turn] : C.soft; g.globalAlpha = h.ok ? .9 : .4; g.lineWidth = s * .08; g.setLineDash([s * .15, s * .2]); g.beginPath(); g.moveTo(x, y); g.lineTo(u, w); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    g.font = '800 ' + s * .62 + 'px Overpass,sans-serif'; g.lineWidth = s * .2; g.strokeStyle = C.sheet; g.strokeText(h.c, x + (u - x) * .62, y + (w - y) * .62); g.fillStyle = h.ok ? C.ink : C.soft; g.fillText(h.c, x + (u - x) * .62, y + (w - y) * .62);
  }
  for (const i in v.reach || {}) { const [x, y] = xy(m, +i); g.beginPath(); g.arc(x, y, s * .3, 0, 7); g.fillStyle = C['p' + v.turn]; g.globalAlpha = .35; g.fill(); g.globalAlpha = 1; g.lineWidth = s * .07; g.strokeStyle = C['p' + v.turn]; g.stroke(); }
  for (const t of m.towns) {
    const [x, y] = xy(m, t.at), hot = v.targets?.[t.at];
    if (hot) { g.beginPath(); g.arc(x, y, s * .78, 0, 7); g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .22, s * .16]); g.stroke(); g.setLineDash([]); }
    if (m.style === 'rail') hexPath(g, x, y, .8); else { g.beginPath(); g.arc(x, y, s * .46, 0, 7); }
    g.fillStyle = C.sheet; g.fill(); g.lineWidth = s * (m.style === 'rail' ? .24 : .17); g.strokeStyle = m.style === 'rail' ? RAIL.city : C.ink; g.stroke();
    if (t.nos && m.style === 'rail' && s > 13) { g.font = '800 ' + s * (t.nos.length > 1 ? .42 : .7) + 'px Overpass,sans-serif'; g.fillStyle = C.ink; g.fillText(t.nos.length > 1 ? t.nos[0] + '-' + t.nos.at(-1) % 10 : t.nos[0], x, y + s * .04); continue; }
    const own = S && !v.hideGame ? S.players.findIndex(p => p.home === t.at) : -1;
    if (own >= 0) { g.beginPath(); g.arc(x, y, s * .25, 0, 7); g.fillStyle = C['p' + own]; g.fill(); }
  }
  if (S && !v.hideGame) {
    const n = {}; const order = S.players.map((_, i) => i).sort((a, b) => (a === S.turn) - (b === S.turn));
    for (const i of order) { const p = S.players[i]; if (p.at < 0) continue; const [x, y] = xy(m, p.at), k = n[p.at] = (n[p.at] || 0) + 1; train(x + (k - 1) * s * .35, y - (k - 1) * s * .4, C['p' + i], p.cargo.length, i === S.turn && S.phase !== 'over'); }
  }
  const fs = Math.max(11, s * .66); g.font = '800 ' + fs + 'px Overpass,sans-serif'; g.lineJoin = 'round';
  for (const t of m.towns) { const [x, y] = xy(m, t.at), hw = g.measureText(t.name).width / 2 + 3, X = Math.min(W - hw, Math.max(hw, x)), Y = y + s * .98; g.lineWidth = fs * .32; g.strokeStyle = C.sheet; g.strokeText(t.name, X, Y); g.fillStyle = C.ink; g.fillText(t.name, X, Y); }
  if (v.coords || v.costs) { g.font = '600 ' + s * .46 + 'px Overpass,sans-serif'; g.fillStyle = C.ink; for (let i = 0; i < m.t.length; i++) { const [x, y] = xy(m, i); g.fillText(v.costs ? ({ '.': v.costs.plain, '^': v.costs.hill, M: v.costs.mountain }[m.t[i]] ?? '') : (i % m.w) + ',' + Math.floor(i / m.w), x, y - s * .55); } }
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
root.Board = { size, paint, hit, colours, setArt };
})(globalThis);
