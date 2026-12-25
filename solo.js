// Single player: draw a network on your own and make its score as high as you can. No DOM: runs in the browser and in Node.
// Everything is measured in one length: the engine's track costs (hills and rivers count extra), and a ferry counts as its price.
//   connectivity  every trip between two cities scores the shortest length the map allows, divided by its length on your network; 0 if there is no way. The average, 0 to 1.
//   thrift        2 par / (2 par + your length): 1 with no track, 2/3 at par, a half at twice par. Par is the shortest set of city-to-city lines that joins every city.
//   score         10000 x connectivity x thrift
// The game is a usual state S with one player and the phase 'solo', so saving, undo and the board work as they are.
(root => {
const R = root.Rail, { key, neighbours, adjacent, isAbroad } = R, COST = R.RULES; // always the usual costs, whatever the rule numbers say, so that scores compare
const cost = (m, a, b) => R.trackCost(m, a, b, COST), ferryLength = (m, i) => m.ferries[i].cost ?? COST.ferryCost;

// ---------- shortest ways ----------
// A graph is a list of [a, b, length] between hexes. ways() gives the lengths between all cities as a flat table. Nobody travels on from a hex abroad.
// It is worked out city by city, with a pause after each for who wants one.
const finish = g => { let q; do q = g.next(); while (!q.done); return q.value; }, ways = (m, edges) => finish(waysBy(m, edges));
function* waysBy(m, edges) {
  const T = m.towns.map(t => t.at), n = T.length, id = new Int32Array(m.t.length).fill(-1), hexes = [], node = h => id[h] < 0 ? (id[h] = hexes.push(h) - 1) : id[h];
  T.forEach(node); for (const e of edges) { node(e[0]); node(e[1]); }
  const N = hexes.length, first = new Int32Array(N + 1), to = new Int32Array(edges.length * 2), len = new Float64Array(edges.length * 2);
  for (const [a, b] of edges) { first[id[a]]++; first[id[b]]++; }
  for (let i = 0, s = 0; i <= N; i++) { s += first[i]; first[i] = s; } // filled from the back below
  for (const [a, b, c] of edges) { let k = --first[id[a]]; to[k] = id[b]; len[k] = c; k = --first[id[b]]; to[k] = id[a]; len[k] = c; }
  const end = Uint8Array.from(hexes, h => isAbroad(m, h)), D = new Float64Array(n * n).fill(Infinity), d = new Float64Array(N);
  let longest = 1; for (const c of len) if (c > longest) longest = c;
  const wide = Math.max(1, longest / 1000), B = 2 << Math.log2(longest / wide + 2), top = new Int32Array(B), next = [], hv = [], hd = []; // lists of hexes to go on from, by their length so far: lengths are small whole numbers, so this beats a heap
  const from = s => {
    if (first[s] === first[s + 1]) { D[s * n + s] = 0; return; }
    d.fill(Infinity); d[s] = 0; let used = 1, left = 1; hv[0] = s; hd[0] = 0; next[0] = 0; top[0] = 1; // top and next: 1 more than a place in the lists, 0 for none
    for (let b = 0; left; b = b + 1 & B - 1) while (top[b]) {
      const e = top[b] - 1, u = hv[e], du = hd[e]; top[b] = next[e]; left--;
      if (du > d[u] || end[u] && u !== s) continue;
      for (let k = first[u]; k < first[u + 1]; k++) {
        const v = to[k], q = du + len[k]; if (q >= d[v]) continue; d[v] = q;
        const c = q / wide & B - 1; hv[used] = v; hd[used] = q; next[used] = top[c]; top[c] = ++used; left++;
      }
    }
    for (let j = 0; j < n; j++) D[s * n + j] = d[j];
  };
  for (let s = 0; s < n; s++) { from(s); yield; }
  return D;
}
const surveys = new WeakMap();
function survey(m, until = Infinity) { // what the map allows: the shortest ways between its cities, how many trips there are, and par. With a time to stop at, null while it is not ready
  let g = surveys.get(m); if (!g) surveys.set(m, g = { by: surveyBy(m) });
  while (!g.q) { const s = g.by.next(); if (s.done) { g.q = s.value; g.by = null; } else if (performance.now() > until) return null; }
  return g.q;
}
function* surveyBy(m) {
  const nb = neighbours(m), edges = [], n = m.towns.length;
  for (let a = 0; a < m.t.length; a++) for (const b of nb[a]) if (b > a && allowed(m, a, b) === '') edges.push([a, b, cost(m, a, b)]);
  (m.ferries || []).forEach((f, i) => edges.push([f.path[0], f.path.at(-1), ferryLength(m, i)]));
  const best = yield* waysBy(m, edges); let trips = 0, par = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (best[i * n + j] < Infinity) trips++;
  const near = Array(n).fill(Infinity), left = new Set(near.keys()); near[0] = 0; // par: the shortest tree with lines from city to city
  while (left.size) { let u = -1; for (const i of left) if (u < 0 || near[i] < near[u]) u = i; left.delete(u); if (near[u] < Infinity) par += near[u]; for (const i of left) near[i] = Math.min(near[i], best[u * n + i]); }
  return { best, trips, par };
}

// ---------- the game ----------
function newSolo(map) {
  const S = R.newGame(map, { bots: [false] });
  return Object.assign(S, { phase: 'solo', rules: { ...COST } });
}
function allowed(m, a, b) {
  if (!adjacent(m, a, b)) return 'Track joins neighbouring hexes.';
  if (m.t[a] === '~' || m.t[b] === '~') return 'Track cannot cross the sea.';
  if (cost(m, a, b) === Infinity) return 'The water is too wide to bridge here.';
  if (isAbroad(m, a) && isAbroad(m, b)) return 'Abroad, a line ends on the first hex across the border.';
  return '';
}
function draw(S, a, b) {
  const err = allowed(S.map, a, b); if (err) return err;
  if (S.lines[key(a, b)]) return 'You already have track there.';
  S.lines[key(a, b)] = [0]; return '';
}
function erase(S, a, b) {
  if (!S.lines[key(a, b)]) return 'There is no track there.';
  delete S.lines[key(a, b)]; return '';
}
function ferry(S, i, on = S.ferries[i] === undefined) { // take a ferry, or give it up
  if (!S.map.ferries?.[i]) return 'There is no such ferry.';
  if (on) S.ferries[i] = 0; else delete S.ferries[i]; return '';
}
const network = S => ({ lines: Object.keys(S.lines), ferries: Object.keys(S.ferries).map(Number) });
function lay(S, net) { // put a kept network on the board, leaving out what the map does not allow
  S.lines = {}; S.ferries = {};
  for (const k of net.lines) { const [a, b] = String(k).split('_').map(Number); if (allowed(S.map, a, b) === '') S.lines[key(a, b)] = [0]; }
  for (const i of net.ferries) if (S.map.ferries?.[i]) S.ferries[i] = 0;
  return '';
}
function score(S, who = 0) { // who: in a game with others, the player whose own track and ferries count; -1: everybody's as one network, where two tracks side by side cost twice
  const m = S.map, n = m.towns.length, { best, trips, par } = survey(m), edges = []; let length = 0, sum = 0, joined = 0, apart = m.towns.map(t => t.at);
  for (const k in S.lines) { const L = S.lines[k]; if (who >= 0 && !L.includes(who)) continue; const [a, b] = k.split('_').map(Number), c = cost(m, a, b); length += who < 0 ? c * L.length : c; edges.push([a, b, c]); }
  for (const i in S.ferries) { if (who >= 0 && S.ferries[i] !== who) continue; const f = m.ferries[i], c = ferryLength(m, i); length += c; edges.push([f.path[0], f.path.at(-1), c]); }
  if (edges.length) {
    const D = ways(m, edges);
    for (let i = 0; i < n; i++) { let c = 1; for (let j = 0; j < n; j++) if (j !== i && D[i * n + j] < Infinity) { c++; if (j > i) sum += D[i * n + j] ? best[i * n + j] / D[i * n + j] : 1; } if (c > 1 && c > joined) { joined = c; apart = m.towns.filter((_, j) => j !== i && D[i * n + j] === Infinity).map(t => t.at); } }
  }
  const connectivity = trips ? sum / trips : 0, thrift = par ? 2 * par / (2 * par + length) : 1;
  return { score: Math.round(10000 * connectivity * thrift), connectivity, thrift, length, par, joined, cities: n, apart }; // joined: the cities in the largest network; apart: the hexes of the others
}
function toward(m, a, b) { // the neighbour of a that lies nearest to b, to fill the gaps a quick hand leaves
  const at = i => { const y = Math.floor(i / m.w); return [i % m.w + (y & 1) / 2, y * Math.sqrt(3) / 2]; }, [x, y] = at(b); let best = -1, bd = Infinity;
  for (const j of neighbours(m)[a]) if (j >= 0) { const [u, v] = at(j), d = Math.hypot(u - x, v - y); if (d < bd) { bd = d; best = j; } }
  return best;
}
function mapKey(m) { // the same for every map that plays the same, whatever it is called
  const s = JSON.stringify([m.w, m.h, m.t, [...m.rivers].sort(), m.towns.map(t => t.at).sort((a, b) => a - b), (m.ferries || []).map((f, i) => [f.path[0], f.path.at(-1), ferryLength(m, i)]), [...(m.blocked || [])].sort(), [...(m.wide || [])].sort(), m.abroad || [], ...(m.desert ? [m.desert] : []), ...(m.costs ? [m.costs] : [])]);
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
root.Solo = { newSolo, allowed, draw, erase, ferry, network, lay, score, survey, toward, mapKey, ferryLength };
})(globalThis);
