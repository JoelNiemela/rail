// The map picker: a globe laid flat, zoomed from Earth to continent, country, region and city. Places come from atlas.js, outlines from outline.js and regions.js.
(root => {
const { PLACES, MAPS } = root.ATLAS, OUT = root.OUTLINE, REG = root.REGIONS, $ = q => dlg.querySelector(q);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { official: 'official', fan: 'fan-made', made: 'generated', wip: 'work in progress', private: 'private' };
const STYLES = [['official', 'Official'], ['fan', 'Fan-made'], ['made', 'Generated'], ['wip', 'Work in progress'], ['private', 'Private'], ['', 'Random and saved']], styleOf = c => KIND[c.kind] ? c.kind : '';
const MX = lon => lon, MY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI; // Mercator, so shapes hold at every zoom
const P = {}; // id -> { id, name, up: [ids], iso: [codes], box, kids: [ids], maps: [choices] }
const still = matchMedia('(prefers-reduced-motion: reduce)');
let dlg, here = 'earth', trail = [], pick = '', every = [], all = [], off = new Set(), done = null, view = null, frame = 0, wheelAt = 0, find = '';

const rings = {}; // code of a country or a state -> [[[x, y], ...], ...] in map units
const outlines = () => { for (const [from, per] of [[OUT, 20], [REG, 50]]) for (const k in from) rings[k] = from[k][1].map(r => { const n = r.match(/-?\d+/g).map(Number); let x = 0, y = 0; const a = []; for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; a.push([MX(x / per), MY(y / per)]); } return a; }); };
const line = k => rings[k].map(r => 'M' + r.map(p => p[0].toFixed(3) + ' ' + p[1].toFixed(3)).join('L') + 'Z').join('');
const boxOf = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const area = b => (b[2] - b[0]) * (b[3] - b[1]), join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
function landBox(iso) { // the main land of the countries and what lies near it, not their far islands
  const bs = iso.flatMap(k => rings[k] || []).map(boxOf).sort((a, b) => area(b) - area(a)), m = bs[0], w = (m[2] - m[0]) * .6, h = (m[3] - m[1]) * .6;
  return bs.filter(b => b[0] > m[0] - w && b[2] < m[2] + w && b[1] > m[1] - h && b[3] < m[3] + h).reduce(join);
}
let ready = false; // the outlines and places are worked out when the page is idle, or when the picker is first opened
function prepare() {
  if (ready) return; ready = true; outlines();
  for (const id in PLACES) { const [name, up, o] = PLACES[id], iso = (o.iso || '').split(' ').filter(Boolean), shape = (o.shape || '').split(' ').filter(Boolean), b = o.box; P[id] = { id, name, iso, shape, up: up.split(' ').filter(Boolean), box: b ? [MX(b[0]), MY(b[3]), MX(b[2]), MY(b[1])] : landBox([...iso, ...shape]), kids: [], maps: [] }; }
  for (const p of Object.values(P)) for (const u of p.up) P[u].kids.push(p.id);
}
(root.requestIdleCallback || (f => setTimeout(f, 1000)))(prepare, { timeout: 5000 });
const live = id => P[id].maps.length > 0 || P[id].kids.some(live);
const count = id => { const seen = new Set(), go = i => { P[i].maps.forEach(c => seen.add(c.value)); P[i].kids.forEach(go); }; go(id); return seen.size; };
const kids = id => P[id].kids.filter(live);
const small = ids => ids.sort((a, b) => P[a].iso.length - P[b].iso.length || area(P[a].box) - area(P[b].box))[0];
const placeOf = c => Object.keys(P).find(id => P[id].maps.includes(c));
const pathTo = id => { const a = []; for (let p = P[id]; p; p = P[p.up[0]]) a.unshift(p.id); return a; };
// a click on a country opens the smallest place here that has it, or else the smallest anywhere
const byCountry = k => { const has = i => i !== here && live(i) && P[i].iso.includes(k); return small(kids(here).filter(has)) || (P[here].iso.includes(k) && here !== 'earth' ? '' : small(Object.keys(P).filter(has))) || ''; };

function build() {
  dlg = document.createElement('dialog'); dlg.id = 'picker'; dlg.setAttribute('aria-label', 'Choose a map');
  dlg.innerHTML = `<div class="top"><nav aria-label="Where you are" id="crumbs"></nav><input id="mapFind" type="search" placeholder="Find a map or place" aria-label="Find a map or place"><button data-pk="close" aria-label="Close">✕</button></div>
    <fieldset id="styles"><legend>Show</legend><span id="boxes"></span><button data-pk="every" hidden>Show all</button></fieldset>
    <div class="two"><div class="globe"><svg preserveAspectRatio="xMidYMid slice" role="group" aria-label="World map. The same places are in the list."><g id="lands">${Object.keys(OUT).map(k => `<path data-iso="${k}" d="${line(k)}"/>`).join('')}</g><g id="marks"></g></svg>
      <canvas id="near" hidden aria-hidden="true"></canvas><button id="up" data-pk="up"></button><p id="tip" role="status"></p></div><div class="info"></div></div>`;
  document.body.append(dlg);
  dlg.addEventListener('click', e => {
    e.stopPropagation(); // the game's own click handler is not for these buttons
    if (e.target === dlg) return dlg.close();
    const b = e.target.closest('[data-pk]'); if (b) { const k = b.dataset.pk, v = b.dataset.v; return k === 'close' ? dlg.close() : k === 'up' ? up() : k === 'every' ? (off.clear(), boxes(), $('#styles input').focus(), sift(true)) : k === 'go' ? go(v) : k === 'pick' ? (pick = v, info()) : use(); }
    const m = e.target.closest('[data-place]'), c = e.target.closest('[data-iso]'); const to = m ? m.dataset.place : c && byCountry(c.dataset.iso);
    if (to) go(to); else if (c) tip(c.dataset.iso);
  });
  dlg.addEventListener('change', e => { e.stopPropagation(); if (e.target.id === 'variant') { pick = e.target.value; preview(); } else if (e.target.dataset.style !== undefined) { const k = e.target.dataset.style; if (e.target.checked) off.delete(k); else off.add(k); $('[data-pk=every]').hidden = !off.size; sift(true); } });
  dlg.addEventListener('input', e => { if (e.target.id === 'mapFind') { find = e.target.value.trim().toLowerCase(); info(); } });
  dlg.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Backspace' && e.target.tagName !== 'INPUT') up(); });
  const svg = $('svg');
  svg.addEventListener('pointermove', e => { const m = e.target.closest('[data-place]'), c = e.target.closest('[data-iso]'), to = m ? m.dataset.place : c ? byCountry(c.dataset.iso) : ''; mark(to); if (c || m) tip(c?.dataset.iso, to); else $('#tip').textContent = ''; });
  svg.addEventListener('pointerleave', () => { mark(''); $('#tip').textContent = ''; });
  svg.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaY) < 8 || e.timeStamp - wheelAt < 650) return; wheelAt = e.timeStamp;
    if (e.deltaY > 0) return up(); const m = e.target.closest('[data-place]'), c = e.target.closest('[data-iso]'), to = m ? m.dataset.place : c ? byCountry(c.dataset.iso) : ''; if (to && P[here].kids.includes(to)) go(to); }, { passive: false });
  const list = $('.info'); for (const t of ['pointerover', 'focusin']) list.addEventListener(t, e => mark(e.target.closest('[data-pk=go]')?.dataset.v || ''));
  new ResizeObserver(() => { if (dlg.open) { draw(); aim(P[here].box, false); } }).observe($('.globe'));
}
const tip = (k, to) => { const n = k ? OUT[k][0] : ''; $('#tip').textContent = to ? (n && n !== P[to].name ? n + ': open ' + P[to].name : 'Open ' + P[to].name) : n ? n + ': no closer map' : ''; };
const mark = id => { const s = new Set(id ? P[id].iso : []); dlg.querySelectorAll('#lands .hot, #marks .hot').forEach(n => n.classList.remove('hot')); if (!id) return;
  dlg.querySelectorAll('#lands path').forEach(n => s.has(n.dataset.iso) && n.classList.add('hot')); dlg.querySelectorAll(`#marks [data-place="${id}"]`).forEach(n => n.classList.add('hot')); };
function fit(b) { // the picture that just holds the box: x, y, width, height, and map units per pixel
  const r = $('.globe').getBoundingClientRect(), k = r.width / Math.max(1, r.height); let w = (b[2] - b[0]) * 1.12, h = (b[3] - b[1]) * 1.12; if (w / h < k) w = h * k; else h = w / k;
  return { k, wide: r.width, u: w / Math.max(1, r.width), v: [(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h] };
}
function aim(b, move) { // zoom there
  const { k, wide, v: to } = fit(b), from = view, t0 = performance.now(); cancelAnimationFrame(frame);
  const set = v => { view = v; $('svg').setAttribute('viewBox', v.join(' ')); $('svg').style.setProperty('--u', v[2] / Math.max(1, wide)); };
  if (!move || !from || still.matches) return set(to);
  const cx = v => v[0] + v[2] / 2, cy = v => v[1] + v[3] / 2;
  const step = t => {
    const q = Math.min(1, (t - t0) / 450), e = 1 - (1 - q) ** 3, W = from[2] * (to[2] / from[2]) ** e, H = W / k;
    const c = Math.abs(from[2] - to[2]) < 1e-3 * to[2] ? e : (from[2] - W) / (from[2] - to[2]); // the middle moves as fast as the frame shrinks
    if (q === 1) return set(to);
    set([cx(from) + (cx(to) - cx(from)) * c - W / 2, cy(from) + (cy(to) - cy(from)) * c - H / 2, W, H]); frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
const up = () => { if (trail.length > 1) go(trail.at(-2)); };
function go(id, move = true, keep = false) { // keep: do not swap the chosen map for this place's own
  const i = trail.indexOf(id); trail = i >= 0 ? trail.slice(0, i + 1) : P[id].up.includes(here) ? [...trail, id] : pathTo(id);
  here = id; find = ''; $('#mapFind').value = ''; if (!keep && P[id].maps.length && !P[id].maps.some(c => c.value === pick)) pick = P[id].maps[0].value;
  draw(); aim(P[id].box, move); if (dlg.open && !dlg.contains(document.activeElement)) $('#crumbs button:last-child').focus();
}
function labels(ids) { // names that would cover another move up or down a line or two, or are left to the list
  const { u } = fit(P[here].box), put = []; let h = '';
  for (const k of ids.sort((a, b) => area(P[b].box) - area(P[a].box))) {
    const one = [...P[k].iso, ...P[k].shape], b = one.length === 1 ? boxOf(rings[one[0]].reduce((a, r) => area(boxOf(r)) > area(boxOf(a)) ? r : a)) : P[k].box, x = (b[0] + b[2]) / 2, w = P[k].name.length * 7.6 * u / 2;
    for (const d of [0, 1, -1, 2, -2]) { const y = (b[1] + b[3]) / 2 + d * 14 * u; if (put.some(q => Math.abs(q[0] - x) < q[2] + w && Math.abs(q[1] - y) < 16 * u)) continue; put.push([x, y, w]); h += `<text data-place="${k}" x="${x}" y="${y}">${esc(P[k].name)}</text>`; break; }
  }
  return h;
}
function tints(ids) { // 1 to 5: each group of countries takes the tint whose nearest use is farthest off; single countries keep the plain one
  const mid = k => [(P[k].box[0] + P[k].box[2]) / 2, (P[k].box[1] + P[k].box[3]) / 2], out = {};
  for (const k of ids.sort((a, b) => P[a].box[0] - P[b].box[0])) { const far = t => Math.min(1e9, ...Object.keys(out).filter(o => out[o] === t).map(o => Math.hypot(mid(o)[0] - mid(k)[0], mid(o)[1] - mid(k)[1]))); out[k] = [1, 2, 3, 4, 5].reduce((a, b) => far(b) > far(a) ? b : a); }
  return out;
}
function draw() {
  const p = P[here], ks = kids(here), open = new Set(ks.flatMap(k => P[k].iso)), inside = new Set(p.iso), group = [...new Set([...open].map(byCountry))].filter(k => k && P[k].iso.length > 1), tint = tints(group); // places of several countries each get a tint
  dlg.querySelectorAll('#lands path').forEach(n => { const k = n.dataset.iso; const to = open.has(k) && byCountry(k); n.setAttribute('class', open.has(k) ? 'open' + (to && P[to].iso.length > 1 ? ' t' + tint[to] : '') : inside.has(k) ? 'in' : ''); });
  const wide = ks.filter(k => ks.some(o => o !== k && P[o].iso.length && P[o].iso.every(c => P[k].iso.includes(c)) && P[o].iso.length < P[k].iso.length)); // named in the list only, as smaller places share its ground
  $('#marks').innerHTML = (p.shape.length ? `<path class="self" d="${p.shape.map(line).join('')}"/>` : '') + [...ks].sort((a, b) => area(P[b].box) - area(P[a].box)).map((k, n) => { const q = P[k], b = q.box; return (q.iso.length ? '' : q.shape.length ? `<path data-place="${k}" class="${q.shape.length > 1 ? 't' + n % 4 : ''}" d="${q.shape.map(line).join('')}"/>` : `<rect data-place="${k}" x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}"/>`); }).join('')
    + labels(ks.filter(k => !wide.includes(k)));
  $('#crumbs').innerHTML = trail.map((t, i) => `<button data-pk="go" data-v="${t}" ${i === trail.length - 1 ? 'aria-current="location"' : ''}>${esc(P[t].name)}</button>`).join('<span aria-hidden="true">›</span>');
  const u = trail.at(-2); $('#up').hidden = !u; $('#up').textContent = u ? '− Out to ' + P[u].name : ''; info();
}
const boxes = () => { const has = STYLES.map(([k, t]) => [k, t, every.filter(c => styleOf(c) === k).length]).filter(x => x[2]);
  for (const k of [...off]) if (!has.some(x => x[0] === k)) off.delete(k); // a style with no maps has no box to tick again
  $('#boxes').innerHTML = has.map(([k, t, n]) => `<label><input type="checkbox" data-style="${k}" ${off.has(k) ? '' : 'checked'}>${t} <span class="soft">${n}</span></label>`).join(''); $('[data-pk=every]').hidden = !off.size; };
function sift(show) { // keep only the styles that are ticked, on the globe, in the lists and in the search
  all = every.filter(c => !off.has(styleOf(c))); for (const p of Object.values(P)) p.maps = [];
  for (const c of all) { const at = P[c.place || MAPS[c.name]]; if (KIND[c.kind] && at) at.maps.push(c); }
  if (!show) return; try { localStorage.setItem('inkrail-map-styles-off', JSON.stringify([...off])); } catch { }
  const q = $('#mapFind').value, f = find, to = all.length ? [...trail].reverse().find(live) || 'earth' : here, kept = all.some(c => c.value === pick && placeOf(c) === to); go(to, to !== here, kept); if (f) { $('#mapFind').value = q; find = f; info(); }
}
const placeBtn = id => `<button data-pk="go" data-v="${id}"><span>${esc(P[id].name)}</span><span class="soft">${count(id)} ${count(id) === 1 ? 'map' : 'maps'}</span></button>`;
const mapBtn = c => `<button data-pk="pick" data-v="${esc(c.value)}" aria-pressed="${c.value === pick}"><span>${esc(c.name)}</span><span class="soft">${KIND[c.kind] || ''}</span></button>`;
function info() {
  const p = P[here], ks = kids(here), loose = all.filter(c => !placeOf(c)); let h = '';
  if (find) {
    const ps = Object.keys(P).filter(i => live(i) && P[i].name.toLowerCase().includes(find)), ms = all.filter(c => c.name.toLowerCase().includes(find));
    h = `<h2>Found</h2>${ps.length + ms.length ? '' : `<p>No map or place has that name${off.size ? ' among the styles ticked' : ''}.</p>`}${ps.length ? `<h3>Places</h3><div class="list">${ps.map(placeBtn).join('')}</div>` : ''}${ms.length ? `<h3>Maps</h3><div class="list">${ms.map(mapBtn).join('')}</div>` : ''}<div id="shown"></div>`;
  } else {
    h = `<h2>${esc(p.name)}</h2>${p.maps.length ? '' : !all.length ? '<p>No style is ticked. Tick one above to see its maps.</p>' : off.size ? `<p>No map of all of ${esc(p.name)} in the styles ticked.${ks.length ? ' Look closer:' : ''}</p>` : `<p>No map of all of ${esc(p.name)} yet. Look closer:</p>`}${p.maps.length > 1 ? `<label>Variant<select id="variant">${p.maps.map(c => `<option value="${esc(c.value)}" ${c.value === pick ? 'selected' : ''}>${esc(c.name)} (${KIND[c.kind]})</option>`).join('')}</select></label>` : p.maps.length && p.maps[0].value !== pick ? `<div class="list">${mapBtn(p.maps[0])}</div>` : ''}<div id="shown"></div>
      ${ks.length ? `<h3>Look closer</h3><div class="list">${ks.map(placeBtn).join('')}</div>` : ''}${here === 'earth' && loose.length ? `<h3>Not on the globe</h3><div class="list">${loose.map(mapBtn).join('')}</div>` : ''}`;
  }
  $('.info').innerHTML = h; preview();
}
function preview() {
  // outlines are too coarse for a city, so there the map itself fills the picture
  const near = $('#near'), city = P[here].box[2] - P[here].box[0] < 2 && all.find(c => c.value === pick && placeOf(c) === here), r = $('.globe').getBoundingClientRect(); near.hidden = !city; if (city) thumb(near, city.map, r.width - 24, r.height - 24);
  const c = all.find(c => c.value === pick), box = $('#shown'); dlg.querySelectorAll('[data-pk=pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === pick));
  if (!c || !find && placeOf(c) !== here && (placeOf(c) || here !== 'earth')) { box.innerHTML = ''; return; }
  const m = c.map; box.innerHTML = `${m ? '<canvas role="img" aria-label="Small picture of the map"></canvas>' : ''}<p><b>${esc(c.name)}</b>${KIND[c.kind] ? `, ${KIND[c.kind]} map` : ''}${m ? `. ${m.towns.length} towns on ${m.w} by ${m.h} hexes.` : ''}</p>${c.credit ? `<details><summary>Sources</summary><p class="soft">${esc(c.credit)}</p></details>` : ''}<button class="go" data-pk="use">Use this map</button>`;
  if (m) thumb(box.querySelector('canvas'), m, 320, 230);
}
function thumb(cv, m, W, H0) { // a small picture of a map, at most W by H0
  const css = getComputedStyle(dlg), probe = document.createElement('i'), col = v => { probe.style.color = `var(--${v})`; return getComputedStyle(probe).color; }; dlg.append(probe);
  const d = Math.min(devicePixelRatio || 1, 2), Q = Math.sqrt(3), s = Math.min(W / (Q * (m.w + .5)), H0 / (1.5 * m.h + .5)), w = s * Q * (m.w + .5), h = s * (1.5 * m.h + .5), g = cv.getContext('2d');
  cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = col('sea'); g.fillRect(0, 0, w, h);
  const xy = i => { const r = Math.floor(i / m.w); return [s * Q * (i % m.w + .5 + (r & 1) / 2), s * (1 + 1.5 * r)]; }, abroad = new Set((m.abroad || []).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)));
  const fill = { '.': col('sheet'), M: '#b5793a' }, grey = col('dot'), six = [0, 1, 2, 3, 4, 5].map(k => [Math.cos(Math.PI / 3 * k + Math.PI / 6) * s * 1.05, Math.sin(Math.PI / 3 * k + Math.PI / 6) * s * 1.05]); let now = ''; // neighbours of one colour are filled together
  for (let i = 0; i < m.t.length; i++) if (m.t[i] !== '~') { const [x, y] = xy(i), c = abroad.has(i) ? grey : root.Rail.isDesert(m, i) ? '#ecd48c' : fill[m.t[i]]; if (c !== now) { if (now) g.fill(); g.fillStyle = now = c; g.beginPath(); } g.moveTo(x + six[0][0], y + six[0][1]); for (let k = 1; k < 6; k++) g.lineTo(x + six[k][0], y + six[k][1]); }
  if (now) g.fill();
  g.strokeStyle = col('river'); g.lineWidth = Math.max(1, s * .3); g.beginPath();
  for (const k of m.rivers) { const [a, b] = k.split('_').map(Number), [x, y] = xy(a), [u, v] = xy(b), dx = (u - x) / Q / 2, dy = (v - y) / Q / 2; g.moveTo((x + u) / 2 - dy, (y + v) / 2 + dx); g.lineTo((x + u) / 2 + dy, (y + v) / 2 - dx); } g.stroke();
  g.strokeStyle = col('ink'); g.lineWidth = 1; for (const f of m.ferries || []) { g.beginPath(); f.path.forEach(i => g.lineTo(...xy(i))); g.stroke(); }
  g.fillStyle = '#c8201c'; for (const t of m.towns) { const [x, y] = xy(t.at); g.beginPath(); g.arc(x, y, Math.max(1.8, s * .5), 0, 7); g.fill(); } probe.remove();
}
function use() { const v = pick; dlg.close(); done?.(v); }
// choices: [{ value, name, kind, credit, map }]; onPick gets the value of the one chosen
root.Picker = { open(choices, current, onPick) {
  prepare(); if (!dlg) build(); every = choices; done = onPick; pick = current; try { off = new Set(JSON.parse(localStorage.getItem('inkrail-map-styles-off')) || []); } catch { off = new Set(); }
  boxes(); sift();
  const c = all.find(c => c.value === pick), at = c && placeOf(c) || 'earth'; trail = []; here = ''; dlg.showModal(); go(at, false, true); $('#crumbs button:last-child').focus();
} };
})(window);
