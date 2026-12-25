// Board drawing and hit-testing. All artwork is drawn here in code.
(root => {
const Q = Math.sqrt(3), R = root.Rail;
let cv, g, s = 20, W = 0, H = 0, pad = 0, C = {}, base = document.createElement('canvas'), spare = document.createElement('canvas'), lastMap = null, lastView = null;
// The canvas holds the part of the board in view and some way around it: `tile`, in CSS pixels of the board, at D canvas pixels each.
// Of that, only the blocks of CELL canvas pixels where something changed are painted again: `dirty`, one byte for each block.
const CELL = 64; let shape = '', tile = { x: 0, y: 0, w: 0, h: 0, W: 0, moved: true }, D = 1, cols = 0, rows = 0, dirty = new Uint8Array(0), was = new Map(), names = null;
// The land has its own canvas under the rest, `base`, and its own blocks to paint: `raw`. On a big board it takes long, so after a zoom or a move
// it is first stretched from what there is, and painted sharp a strip at a time: `later`. `whole` is a picture of all of it, taken when it was all in view.
let raw = dirty, later = null, whole = null, live = dirty, resting = 0;
const BIG = 4000, spoil = () => { dirty.fill(1); raw.fill(1); later = whole = null; };
const vars = ['sheet', 'ink', 'soft', 'tint', ...root.Rail.NAMES.map((_, i) => 'p' + i), 'sea', 'river', 'dot', 'grid'];
let grid = false; // stronger hex outlines
const setGrid = on => { grid = !!on; spoil(); };
const probe = document.createElement('i'); probe.hidden = true;
function colours() {
  document.body.append(probe);
  for (const v of vars) { probe.style.color = 'var(--' + v + ')'; C[v] = getComputedStyle(probe).color; }
  probe.remove(); names = null; spoil(); // the names: this is also called when a font has come
}
const xy = (m, i) => { const r = Math.floor(i / m.w); return [pad + s * Q * ((i % m.w) + 0.5 + (r & 1) / 2), pad + s * (1 + 1.5 * r)]; };
const hash = (a, b = 0) => { let t = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); t ^= t >>> 15; return (t >>> 0) / 4294967296; };
function side(m, a, b) { // ends of the side shared by two hexes
  const [x, y] = xy(m, a), [u, v] = xy(m, b), dx = (u - x) / (s * Q), dy = (v - y) / (s * Q), mx = (x + u) / 2, my = (y + v) / 2;
  return [mx - dy * s / 2, my + dx * s / 2, mx + dy * s / 2, my - dx * s / 2];
}
const HEX = Array.from({ length: 6 }, (_, i) => Math.PI / 3 * i + Math.PI / 6).map(a => [Math.cos(a), Math.sin(a)]);
function hexAt(c, x, y, k = 1) { HEX.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * s * k, y + b * s * k)); c.closePath(); }
function hexPath(c, x, y, k) { c.beginPath(); hexAt(c, x, y, k); }

const tall = m => (1 - 2 * .012) / (Q * (m.w + 0.5)) * (1.5 * m.h + 0.5) + 2 * .012; // height of the drawn board for a width of 1
function size(canvas, m, width, zoom, least = 620) {
  cv = canvas; g = cv.getContext('2d');
  W = Math.max(width, least) * zoom; pad = W * 0.012;
  s = (W - 2 * pad) / (Q * (m.w + 0.5)); H = s * (1.5 * m.h + 0.5) + 2 * pad;
  cv.parentElement.style.width = W + 'px'; cv.parentElement.style.height = H + 'px'; tile.moved = true; names = null; if (m.w + 'x' + m.h !== shape) { shape = m.w + 'x' + m.h; whole = later = null; } place();
}
function place() { // lay the canvas where the board is in view, if it does not reach that far already; true if it moved
  const sheet = cv.parentElement, box = sheet.parentElement, o = sheet.getBoundingClientRect(), b = box.getBoundingClientRect(), x = b.left - o.left, y = b.top - o.top, w = box.clientWidth, h = box.clientHeight;
  const holds = (p, n, q, m, all) => q <= Math.max(0, p - n / 16) && q + m >= Math.min(all, p + n * 17 / 16) - 1; // the canvas reaches a little further than the view
  if (!tile.moved && holds(x, w, tile.x, tile.w, W) && holds(y, h, tile.y, tile.h, H)) return false;
  const span = (p, n, all) => { const m = 1.5 * n >= all ? all : Math.max(1, Math.ceil(1.5 * n)); return [m === all ? 0 : Math.round(Math.max(0, Math.min(all - m, p + (n - m) / 2))), m]; };
  const old = { ...tile, D }, [tx, tw] = span(x, w, W), [ty, th] = span(y, h, H);
  D = Math.min(devicePixelRatio || 1, 2, Math.sqrt((matchMedia('(pointer:coarse)').matches ? 1.6e7 : 3.2e7) / (tw * th))); // browsers refuse a canvas that is too large, phones first
  const cw = Math.round(tw * D), ch = Math.round(th * D); if (tw === W) D = cw / W;
  tile = { x: Math.round(tx * D) / D, y: Math.round(ty * D) / D, w: tw, h: th, W };
  [base, spare] = [spare, base]; for (const c of [cv, base]) if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  Object.assign(cv.style, { left: tile.x + 'px', top: tile.y + 'px', width: cw / D + 'px', height: (th === H ? H : ch / D) + 'px' });
  cols = Math.ceil(cw / CELL); rows = Math.ceil(ch / CELL); dirty = new Uint8Array(cols * rows).fill(1); raw = new Uint8Array(cols * rows).fill(1);
  if (whole) {
    const c = base.getContext('2d'), put = (img, t, z) => c.drawImage(img, (t.x * z - tile.x) * D, (t.y * z - tile.y) * D, t.w * z * D, t.h * z * D), z = W / old.W;
    c.setTransform(1, 0, 0, 1, 0, 0); put(whole.img, whole, W / whole.w); put(spare, old, z);
    if (z === 1 && old.D === D && !later) for (let i = 0; i < raw.length; i++) { const x = tile.x + i % cols * CELL / D, y = tile.y + Math.floor(i / cols) * CELL / D, e = CELL / D; if (x >= old.x && y >= old.y && Math.min(W, x + e) <= old.x + old.w && Math.min(H, y + e) <= old.y + old.h) raw[i] = 0; } // only moved: this is sharp already
    later = raw; raw = new Uint8Array(cols * rows); clearTimeout(resting); resting = setTimeout(() => { resting = 0; sharpen(); }, 80); // once the zooming stops
  }
  return true;
}
function sharpen() { // the next strip of land, those in view first
  if (!later) return;
  requestAnimationFrame(() => {
    if (resting || !later || !lastView) return;
    const box = cv.parentElement.parentElement.getBoundingClientRect(), o = cv.getBoundingClientRect(), a = block(box.top - o.top, rows), z = block(box.bottom - o.top, rows - 1), rest = [...Array(rows).keys()].filter(r => later.subarray(r * cols, (r + 1) * cols).includes(1));
    const r = rest.find(r => r >= a && r <= z) ?? rest[0];
    if (r === undefined) { later = null; return; }
    for (let i = r * cols; i < (r + 1) * cols; i++) if (later[i]) { raw[i] = dirty[i] = 1; later[i] = 0; }
    paint(lastView); sharpen();
  });
}
const block = (v, n) => Math.max(0, Math.min(n, Math.floor(v * D / CELL)));
function mark(x, y, u, v) { for (let r = block(y - tile.y, rows), z = block(v - tile.y, rows - 1); r <= z; r++) for (let c = block(x - tile.x, cols), e = block(u - tile.x, cols - 1); c <= e; c++) live[r * cols + c] = 1; } // this box is to be painted again
function seen(x, y, u, v) { for (let r = block(y - tile.y, rows), z = block(v - tile.y, rows - 1); r <= z; r++) for (let c = block(x - tile.x, cols), e = block(u - tile.x, cols - 1); c <= e; c++) if (live[r * cols + c]) return true; return false; } // does any of it have to be painted
const near = (m, i, k) => { const [x, y] = xy(m, i); k += 2 / s; return seen(x - k * s, y - k * s, x + k * s, y + k * s); };
const markHex = (m, i, k) => { const [x, y] = xy(m, i); k += 2 / s; mark(x - k * s, y - k * s, x + k * s, y + k * s); };
function clip(c) { // paint only the dirty blocks from here on
  if (!live.includes(0)) return; c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath();
  for (let r = 0; r < rows; r++) for (let a = 0; a < cols; a++) if (live[r * cols + a]) { const b = a; while (a + 1 < cols && live[r * cols + a + 1]) a++; c.rect(b * CELL, r * CELL, (a + 1 - b) * CELL, CELL); }
  c.clip();
}
const view = c => c.setTransform(D, 0, 0, D, -Math.round(tile.x * D), -Math.round(tile.y * D));
// The look of Rail: brown hatched mountains, wavy sea, black outlines, red city rings.
const RAIL = { hill: '#b5793a', sand: '#ecd48c', line: '#1b1a17', city: '#c8201c' };
// The land as paths, a set for each row of hexes and one for the rivers, in units of a hex's side, so that they serve at every zoom.
const lands = new WeakMap();
function land(m, old) { // old: the map this one was edited from; rows that are the same are taken from it
  let q = lands.get(m); if (q) return q;
  const was = lands.get(old), like = was && old.w === m.w && old.h === m.h && old.desert === m.desert && old.abroad === m.abroad, rows = (o, r) => o.t.slice(Math.max(0, r - 1) * m.w, (r + 2) * m.w), nb = R.neighbours(m), keep = [s, pad]; s = 1; pad = 0;
  q = { rows: Array.from({ length: m.h }, (_, r) => like && rows(m, r) === rows(old, r) ? was.rows[r] : landRow(m, r, nb)) };
  q.rivers = q.rows.map(() => [new Path2D(), new Path2D()]);
  for (const k of m.rivers) { const [a, b] = k.split('_').map(Number), e = side(m, a, b), w = (hash(a, b) - .5) * .4, p = q.rivers[Math.floor(a / m.w)][+R.isWide(m, a, b)]; p.moveTo(e[0], e[1]); p.quadraticCurveTo((e[0] + e[2]) / 2 + (e[3] - e[1]) * w, (e[1] + e[3]) / 2 - (e[2] - e[0]) * w, e[2], e[3]); }
  [s, pad] = keep; lands.set(m, q); return q;
}
function landRow(m, r, nb) {
  const p = {}; for (const k of ['sea', 'hill', 'sand', 'grid', 'shade', 'wave', 'coast', 'hatch', 'dot']) p[k] = new Path2D();
  const from = r * m.w, to = from + m.w, strip = (q, ok) => { // hexes side by side, as one shape a little larger than they are
    for (let i = from, a = -1; i <= to; i++) if (i < to && ok(i)) { if (a < 0) a = i; } else if (a >= 0) {
      const [x, y] = xy(m, a), n = i - a, h = Q / 2; q.moveTo(x - h * 1.01, y + .505); q.lineTo(x - h * 1.01, y - .505);
      for (let k = 0; k < n; k++) { q.lineTo(x + k * Q, y - 1.01); q.lineTo(x + k * Q + h * (k < n - 1 ? 1 : 1.01), y - .505); }
      for (let k = n; k--;) { q.lineTo(x + k * Q + h * (k < n - 1 ? 1 : 1.01), y + .505); q.lineTo(x + k * Q, y + 1.01); }
      q.closePath(); a = -1;
    }
  };
  strip(p.sea, i => m.t[i] === '~'); strip(p.hill, i => m.t[i] === 'M'); if (m.desert) strip(p.sand, i => R.isDesert(m, i)); if (m.abroad) strip(p.shade, i => R.isAbroad(m, i));
  for (let i = from; i < to; i++) {
    const [x, y] = xy(m, i), t = m.t[i];
    if (t !== '~') { hexAt(p.grid, x, y); p.dot.moveTo(x + .085, y); p.dot.arc(x, y, .085, 0, 7); }
    else for (const o of [-.4, 0, .4]) { p.wave.moveTo(x - .7, y + o); p.wave.bezierCurveTo(x - .3, y + o - .22, x + .3, y + o + .22, x + .7, y + o); }
    if (t !== '.') for (const j of nb[i]) if (j >= 0 && m.t[j] !== t && !(t === 'M' && m.t[j] === '~')) {
      const [a, b, u, v] = side(m, i, j); p.coast.moveTo(a, b); p.coast.lineTo(u, v);
      if (t === 'M') for (let k = .1; k < 1; k += .2) { const f = a + (u - a) * k, g = b + (v - b) * k; p.hatch.moveTo(f, g); p.hatch.lineTo(f + (x - f) * .28, g + (y - g) * .28); }
    }
  }
  return p;
}
function drawBase(m, old) {
  const c = base.getContext('2d'), q = land(m, old), on = (_, r) => { const y = pad + s * (1 + 1.5 * r); return seen(0, y - s * 1.2 - 2, W, y + s * 1.2 + 2); }, rows = q.rows.filter(on);
  c.save(); clip(c); view(c); c.fillStyle = C.sheet; c.fillRect(tile.x, tile.y, tile.w + 1, tile.h + 1); c.translate(pad, pad); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  const fill = (p, ink) => { c.fillStyle = ink; c.fill(p); }, line = (p, ink, w) => { c.strokeStyle = ink; c.lineWidth = w; c.stroke(p); };
  for (const p of rows) { fill(p.sea, C.sea); fill(p.hill, RAIL.hill); if (m.desert) fill(p.sand, RAIL.sand); c.lineJoin = 'miter'; if (grid) c.globalAlpha = .7; line(p.grid, grid ? C.soft : C.grid, grid ? Math.max(1.2 / s, .06) : 1 / s); c.globalAlpha = 1; c.lineJoin = 'round'; }
  for (const p of rows) { // coast, then relief
    if (m.abroad) { c.globalAlpha = .3; fill(p.shade, C.soft); c.globalAlpha = 1; }
    line(p.wave, RAIL.line, .05); line(p.coast, RAIL.line, .12); line(p.hatch, RAIL.line, .06);
  }
  for (const [p, wide] of q.rivers.filter(on)) { line(p, C.river, .2); line(wide, C.river, .36); }
  const wet = m.blocked?.length && new Set(m.rivers), S = s, P = pad; s = 1; pad = 0;
  for (const [ink, w] of [[1, .44], [0, .2]]) for (const k of m.blocked || []) { // sides nobody can build across: a double line, blue inside where it is water
    const e = side(m, ...k.split('_').map(Number)), p = new Path2D(); p.moveTo(e[0], e[1]); p.lineTo(e[2], e[3]); line(p, ink ? C.ink : wet.has(k) ? C.river : C.sheet, w);
  }
  s = S; pad = P;
  for (const p of rows) fill(p.dot, C.dot);
  c.restore(); raw.fill(0);
  if (!whole && !later && m.t.length > BIG && tile.w === W && tile.h === H) { const img = document.createElement('canvas'); img.width = base.width; img.height = base.height; img.getContext('2d').drawImage(base, 0, 0); whole = { img, x: 0, y: 0, w: W, h: H }; }
}
const sameTowns = (a, b) => a.towns.length === b.towns.length && a.towns.every((t, i) => t === b.towns[i]);
function edited(m, old) { // another map: mark what differs, or everything if that is more than land, rivers and towns
  const towns = !sameTowns(m, old);
  if (towns && (m.ports?.length || m.towns.length > 80 !== old.towns.length > 80) || Object.keys({ ...old, ...m }).some(k => m[k] !== old[k] && !['t', 'rivers', 'towns', 'name'].includes(k))) return spoil();
  if (m.t !== old.t) for (let i = 0; i < m.t.length; i++) if (m.t[i] !== old.t[i]) markHex(m, i, 1.2);
  if (m.rivers !== old.rivers) { const a = new Set(m.rivers), b = new Set(old.rivers); for (const [p, q] of [[a, b], [b, a]]) for (const k of p) if (!q.has(k)) for (const i of k.split('_')) markHex(m, +i, 1.2); }
  if (towns) { const a = new Set(m.towns), b = new Set(old.towns); for (const [p, q, n] of [[a, b, naming(m)], [b, a, naming(old)]]) for (const t of p) if (!q.has(t)) { markHex(m, t.at, 1.2); mark(...n.towns.get(t)); } }
}
function marker(m, a, b, colour, off, live) { // a felt-tip stroke: slightly bowed, overlapping at the dots
  let [x, y] = xy(m, a), [u, v] = xy(m, b); const L = Math.hypot(u - x, v - y), nx = -(v - y) / L, ny = (u - x) / L;
  const k = hash(a, b * 5 + off * 3), bow = (k - .5) * s * .22, o = off * s * .2, j = (hash(b, a) - .5) * s * .07;
  g.strokeStyle = colour; g.lineCap = 'round';
  const line = (w, al, q) => { g.lineWidth = s * w; g.globalAlpha = al; g.beginPath(); g.moveTo(x + nx * (o + q), y + ny * (o + q)); g.quadraticCurveTo((x + u) / 2 + nx * (o + bow + q), (y + v) / 2 + ny * (o + bow + q), u + nx * (o + j + q), v + ny * (o + j + q)); g.stroke(); };
  if (live) line(.22, .5, 0); else { line(.27, .72, 0); line(.13, .5, s * .05); }
  g.globalAlpha = 1;
}
const lanesOf = new WeakMap(); // ferries that sail the same water, side by side: { ferry: how far aside }
function lane(m, i) {
  let L = lanesOf.get(m.ferries); if (!L) { const used = new Map(), of = m.ferries.map(f => { const ks = f.path.slice(1).map((h, k) => Math.min(h, f.path[k]) + '_' + Math.max(h, f.path[k])); let n = 0; while (ks.some(k => used.get(k)?.has(n))) n++; for (const k of ks) { if (!used.has(k)) used.set(k, new Set()); used.get(k).add(n); } return n; }); lanesOf.set(m.ferries, L = of.map(n => n % 2 ? (n + 1) / 2 : -n / 2)); }
  return L[i] || 0;
}
function sail(m, path, o) { // like trace, but aside (at an angle that shows on all three ways across hexes) except at the ports
  const X = o * s * .36, Y = o * s * .21, z = path.length - 1; path.forEach((h, k) => { const [x, y] = xy(m, h), [u, v] = k ? xy(m, path[k - 1]) : [x, y], d = Math.abs(x - u) > 3 * s * Q ? Math.sign(u - x) * s * Q : 0, a = k && k < z ? 1 : 0, c = k > 1 ? 1 : 0;
    if (!k) g.moveTo(x, y); else { if (d) { g.lineTo(u + d + X * c, v + Y * c); g.moveTo(x - d + X * a, y + Y * a); } g.lineTo(x + X * a, y + Y * a); } });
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
const mid = (hw, x) => Math.min(W - hw, Math.max(hw, x));
function portNames(m, fs) { // where each port's name goes: below it, or above or beside it where a city or its name would cover it
  const at = new Map(), taken = [], wide = (t, size) => { g.font = size + 'px Overpass,sans-serif'; return g.measureText(t.name).width / 2 + 3; };
  if (m.ports?.length) for (const t of m.towns) { const [x, y] = xy(m, t.at), hw = wide(t, '800 ' + fs), X = mid(hw, x), Y = y + s * .98; taken.push([X - hw, Y - fs * .5, X + hw, Y + fs * .5], [x - s * .8, y - s * .8, x + s * .8, y + s * .8]); }
  for (const t of m.ports || []) {
    const [x, y] = xy(m, t.at), hw = wide(t, '600 ' + fs * .85), h = fs * .42, o = s * .5 + hw; let best = null;
    for (const [X, Y] of [[x, y + s * .8], [x, y - s * .8], [x + o, y], [x - o, y], [x + o * .8, y - s * .7], [x - o * .8, y - s * .7], [x + o * .8, y + s * .7], [x - o * .8, y + s * .7]]) {
      const cx = mid(hw, X), b = [cx - hw, Y - h, cx + hw, Y + h], bad = taken.reduce((n, q) => n + Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])), 0) / (4 * hw * h);
      if (!best || bad < best.bad - .05) best = { bad, b, X: cx, Y };
      if (best.bad < .05) break;
    }
    at.set(t, [best.X, best.Y, best.b]); taken.push(best.b);
  }
  return at;
}
function naming(m) { // the size of the names, and the box of each: worked out once for a map at a size
  if (names?.m === m) return names;
  if (names && names.m.ports === m.ports && sameTowns(m, names.m)) return Object.assign(names, { m });
  const fs = Math.max(m.towns.length > 80 ? 6.5 : 11, s * .66); // boards crowded with stations get smaller names
  g.font = '800 ' + fs + 'px Overpass,sans-serif'; const old = names?.fs === fs ? names.towns : new Map();
  const towns = new Map(m.towns.map(t => { if (old.has(t)) return [t, old.get(t)]; const [x, y] = xy(m, t.at), hw = g.measureText(t.name).width / 2 + 3, X = mid(hw, x), Y = y + s * .98; return [t, [X - hw, Y - fs, X + hw, Y + fs]]; }));
  return names = { m, fs, towns, ports: portNames(m, fs) };
}
// Everything that comes and goes during a game, as text with all its look depends on, and the hexes it covers with how far it reaches around them.
const inked = v => { if (v.S && !v.hideGame) for (const e in v.S.lines) return true; return false; }; // once there is track, dashes have round ends
function things(v) {
  const a = new Map(), { S } = v, G = !v.hideGame && S, m = v.map; if (inked(v)) a.set('inked', null);
  if (G) for (const e in S.lines) a.set(e + ':' + S.lines[e], e);
  if (G) for (const i in S.ferries) if (m.ferries?.[i]) a.set('ferry' + i + ':' + S.ferries[i], [m.ferries[i].path, 1.9]);
  for (const h in v.targets || {}) a.set('target' + h, [[+h], 1]);
  for (const [p, path] of v.routes || []) a.set('route' + p + ':' + path, [path, 1.2]);
  if (v.heat) { const top = Math.max(1, ...Object.values(v.heat)); for (const e in v.heat) a.set('heat' + e + ':' + v.heat[e] / top, [e.split('_').map(Number), .6]); }
  if (v.traffic) { const top = Math.max(1e-9, ...Object.values(v.traffic)); for (const e in v.traffic) a.set('traffic' + e + ':' + (v.traffic[e] / top).toFixed(2), [e.split('_').map(Number), 1]); }
  for (const e in v.twice || {}) a.set('twice' + e, [e.split(':')[0].split('_').map(Number), 1.5]);
  for (const h of v.hints || []) a.set(['hint', h.a, h.b, h.c, h.ok, v.turn].join(), [[h.a, h.b], 1]);
  for (const h of v.apart || []) a.set('apart' + h, [[h], 1.4]);
  if (G) S.players.forEach((p, i) => { a.set('home' + i + ':' + p.home, [p.home < 0 ? [] : [p.home], .5]); });
  if (G) for (const [i, k, on] of trains(S)) a.set(['train', i, S.players[i].at, k, on].join(), [[S.players[i].at], 1.4 + k * .4]);
  if (v.coords || v.costs) a.set('numbers' + (v.costs ? v.costs.plain + ',' + v.costs.mountain : ''), null);
  for (const i of v.brush || []) a.set('brush' + i, [[i], 1.1]);
  if (v.edge) a.set('edge' + v.edge, [v.edge, 1.2]);
  return a;
}
function trains(S) { // [player, how many stand below it on the same hex, to move], the one to move on top
  const n = {}; return S.players.map((_, i) => i).sort((a, b) => (a === S.turn) - (b === S.turn)).filter(i => S.players[i].at >= 0).map(i => { const h = S.players[i].at; n[h] = (n[h] ?? -1) + 1; return [i, n[h], i === S.turn && S.phase !== 'over']; });
}
// v: {map, S, routes, hover, hints, from, coords, costs, heat, targets, turn, hideGame}
function paint(v) {
  const m = v.map, now = things(v), old = lastMap; lastMap = m; lastView = v; live = raw;
  if (m !== old) { if (old?.w === m.w && old.h === m.h) edited(m, old); else spoil(); }
  if (raw.includes(1)) { for (let i = 0; i < raw.length; i++) if (raw[i]) { dirty[i] = 1; if (later) later[i] = 0; } drawBase(m, old); }
  live = dirty;
  for (const [p, q] of [[now, was], [was, now]]) for (const [k, x] of p) if (!q.has(k)) { if (!x) dirty.fill(1); else if (typeof x === 'string') for (const i of x.split('_')) markHex(m, +i, 1.1); else for (const i of x[0]) markHex(m, i, x[1]); }
  was = now; if (!dirty.includes(1)) return;
  const fresh = (hs, k) => hs.some(h => near(m, h, k));
  g.save(); clip(g); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); view(g); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineCap = inked(v) ? 'round' : 'butt';
  const S = v.S;
  if (v.traffic) { const top = Math.max(1e-9, ...Object.values(v.traffic)); g.save(); g.strokeStyle = C.ink; g.lineCap = 'round'; for (const e in v.traffic) { const [a, b] = e.split('_').map(Number); if (!near(m, a, 2.6)) continue; g.globalAlpha = .28; g.lineWidth = s * (.35 + 1.15 * Math.sqrt(v.traffic[e] / top)); g.beginPath(); g.moveTo(...xy(m, a)); g.lineTo(...xy(m, b)); g.stroke(); } g.restore(); } // how many travel, as a shade under the track
  if (S && !v.hideGame) for (const e in S.lines) { const [a, b] = e.split('_').map(Number), L = S.lines[e]; if (near(m, a, 2.9)) L.forEach((p, i) => marker(m, a, b, C['p' + p], L.length > 1 ? (i - (L.length - 1) / 2) * Math.min(1.5, 7.5 / (L.length - 1)) : 0)); }
  if (v.twice) { g.save(); g.strokeStyle = C.sheet; g.lineWidth = s * .1; for (const k in v.twice) { const [e, p] = k.split(':'), [a, b] = e.split('_').map(Number), L = S?.lines[e], i = L ? L.indexOf(+p) : -1; if (i < 0 || !near(m, a, 2.9)) continue; const A = xy(m, a), B = xy(m, b), z = Math.hypot(B[0] - A[0], B[1] - A[1]), o = (L.length > 1 ? (i - (L.length - 1) / 2) * Math.min(1.5, 7.5 / (L.length - 1)) : 0) * s * .2, x = -(B[1] - A[1]) / z * o, y = (B[0] - A[0]) / z * o; g.beginPath(); g.moveTo(A[0] + x, A[1] + y); g.lineTo(B[0] + x, B[1] + y); g.stroke(); } g.restore(); } // double track: a light line along the middle
  if (m.ferries) m.ferries.forEach((f, i) => { if (!fresh(f.path, 1.9)) return; // sea routes: dashed until bought, then in the owner's colour
    const o = S && !v.hideGame ? S.ferries?.[i] : undefined; g.beginPath(); sail(m, f.path, lane(m, i));
    g.lineJoin = 'round'; g.lineWidth = s * .34; g.strokeStyle = C.sheet; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1;
    g.lineWidth = s * (o === undefined ? .1 : .2); g.strokeStyle = o === undefined ? C.ink : C['p' + o]; g.setLineDash(o === undefined ? [s * .28, s * .22] : []); g.stroke(); g.setLineDash([]);
  });
  for (const p of m.ports || []) if (near(m, p.at, .5)) { const [x, y] = xy(m, p.at); g.beginPath(); g.arc(x, y, s * .34, 0, 7); g.fillStyle = C.sheet; g.fill(); g.lineWidth = s * .14; g.strokeStyle = RAIL.city; g.stroke(); g.beginPath(); g.arc(x, y, s * .1, 0, 7); g.fillStyle = RAIL.city; g.fill(); }
  for (const h in v.targets || {}) if (!R.townAt(m, +h)) { const [x, y] = xy(m, +h); g.beginPath(); g.arc(x, y, s * .6, 0, 7); g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .22, s * .16]); g.stroke(); g.setLineDash([]); }
  for (const [p, path] of v.routes || []) { // declared or offered race routes
    g.beginPath(); trace(m, path, (p % 6 - 1.5) * s * .12);
    g.lineWidth = s * .5; g.strokeStyle = C['p' + p]; g.globalAlpha = .3; g.stroke(); g.globalAlpha = 1; g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .1, s * .35]); g.stroke(); g.setLineDash([]);
  }
  if (v.heat) { const top = Math.max(1, ...Object.values(v.heat)); g.strokeStyle = C.ink; for (const e in v.heat) { const [a, b] = e.split('_').map(Number); if (!near(m, a, 2.4)) continue; const p = xy(m, a), q = xy(m, b); g.globalAlpha = .75; g.lineWidth = s * (.04 + .75 * v.heat[e] / top); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.globalAlpha = 1; }
  for (const h of v.hints || []) {
    const [x, y] = xy(m, h.a), [u, w] = xy(m, h.b); g.strokeStyle = h.ok ? C['p' + v.turn] : C.soft; g.globalAlpha = h.ok ? .9 : .4; g.lineWidth = s * .08; g.setLineDash([s * .15, s * .2]); g.beginPath(); g.moveTo(x, y); g.lineTo(u, w); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    g.font = '800 ' + s * .62 + 'px Overpass,sans-serif'; g.lineWidth = s * .2; g.strokeStyle = C.sheet; g.strokeText(h.c, x + (u - x) * .62, y + (w - y) * .62); g.fillStyle = h.ok ? C.ink : C.soft; g.fillText(h.c, x + (u - x) * .62, y + (w - y) * .62);
  }
  for (const t of m.towns) if (near(m, t.at, 1.1)) {
    const [x, y] = xy(m, t.at), hot = v.targets?.[t.at];
    if (hot) { g.beginPath(); g.arc(x, y, s * .78, 0, 7); g.lineWidth = s * .1; g.strokeStyle = C.ink; g.setLineDash([s * .22, s * .16]); g.stroke(); g.setLineDash([]); }
    hexPath(g, x, y, .8);
    g.fillStyle = C.sheet; g.fill(); g.lineWidth = s * .24; g.strokeStyle = RAIL.city; g.stroke();
    if (t.nos?.length && s > 13) { const n = t.nos.length; const N = Rail.stationName, a = t.nos[0], z = t.nos[n - 1]; g.font = '800 ' + s * (n > 1 ? .42 : N(a).length > 2 ? .5 : .7) + 'px Overpass,sans-serif'; g.fillStyle = C.ink; g.fillText(n > 1 ? N(a) + (z - a === n - 1 ? '-' + (z > 100 ? N(z).slice(1) : z % 10) : '+') : N(a), x, y + s * .04); continue; }
    const own = S && !v.hideGame ? S.players.findIndex(p => p.home === t.at) : -1;
    if (own >= 0) { g.beginPath(); g.arc(x, y, s * .25, 0, 7); g.fillStyle = C['p' + own]; g.fill(); }
  }
  if (v.apart) { g.lineWidth = Math.max(1.5, s * .13); g.strokeStyle = C.ink; g.setLineDash([s * .3, s * .22]); for (const h of v.apart) if (near(m, h, 1.4)) { const [x, y] = xy(m, h); g.beginPath(); g.arc(x, y, s * 1.18, 0, 7); g.stroke(); } g.setLineDash([]); } // single player: cities not joined yet
  if (S && !v.hideGame) {
    for (const [i, k, on] of trains(S)) { const [x, y] = xy(m, S.players[i].at); train(x + k * s * .35, y - k * s * .4, C['p' + i], on); }
  }
  const { fs, towns, ports } = naming(m); g.lineJoin = 'round';
  g.font = '600 ' + fs * .85 + 'px Overpass,sans-serif'; for (const [t, [X, Y, box]] of ports) if (seen(...box)) { g.lineWidth = fs * .3; g.strokeStyle = C.sheet; g.strokeText(t.name, X, Y); g.fillStyle = C.ink; g.fillText(t.name, X, Y); }
  g.font = '800 ' + fs + 'px Overpass,sans-serif';
  for (const [t, box] of towns) if (seen(...box)) { const X = (box[0] + box[2]) / 2, Y = (box[1] + box[3]) / 2; g.lineWidth = fs * .32; g.strokeStyle = C.sheet; g.strokeText(t.name, X, Y); g.fillStyle = C.ink; g.fillText(t.name, X, Y); }
  if (v.coords || v.costs) { g.font = '600 ' + s * .46 + 'px Overpass,sans-serif'; g.fillStyle = C.ink; for (let i = 0; i < m.t.length; i++) if (near(m, i, 1.5)) { const [x, y] = xy(m, i); g.fillText(v.costs ? ({ '.': v.costs.plain, M: v.costs.mountain }[m.t[i]] ?? '') : (i % m.w) + ',' + Math.floor(i / m.w), x, y - s * .55); } }
  if (v.brush) { g.lineWidth = s * .1; g.strokeStyle = C.ink; for (const i of v.brush) { const [x, y] = xy(m, i); hexPath(g, x, y, .92); g.stroke(); } }
  if (v.edge) { const e = side(m, ...v.edge); g.lineWidth = s * .3; g.strokeStyle = C.river; g.globalAlpha = .6; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.stroke(); g.globalAlpha = 1; }
  g.restore(); dirty.fill(0);
}
function hit(m, ev) { // nearest hex, its distance, and the neighbour the pointer leans towards
  const b = cv.parentElement.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top, r0 = Math.round(((y - pad) / s - 1) / 1.5), c0 = Math.round((x - pad) / s / Q - .75); let i = -1, bd = 1e9;
  for (let r = Math.max(0, r0 - 1); r < Math.min(m.h, r0 + 2); r++) for (let c = Math.max(0, c0 - 1); c < Math.min(m.w, c0 + 2); c++) { const k = r * m.w + c, [u, v] = xy(m, k), d = Math.hypot(u - x, v - y); if (d < bd) { bd = d; i = k; } }
  if (bd > s * 1.05) return null;
  let j = -1, nd = 1e9; for (const k of R.neighbours(m)[i]) if (k >= 0) { const [u, v] = xy(m, k), d = Math.hypot(u - x, v - y); if (d < nd) { nd = d; j = k; } }
  return { i, near: bd < s * .72, lean: j };
}
root.Board = { size, place, tall, paint, hit, colours, setGrid };
})(globalThis);
