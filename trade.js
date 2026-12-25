// Trade: prototypes of games about money, apart from the race game in engine.js. No DOM: runs in the browser and in Node.
//   orders      an open list of orders. One that waits pays more every round, one that you have taken pays less.
//   market      cities make goods and buy others. A price falls with each load sold there and comes back slowly. A city that gets both goods it wants grows.
//   passengers  people travel between all cities by the cheapest way over everybody's track. You choose your fares and pay for upkeep.
// The game is a usual state S with S.trade added, so saving, undo and the board work as they are. Money is S.players[].coins.
// Every length is the engine's track cost (hills and rivers count extra), and a ferry counts as its price, as in single player.
(root => {
const R = root.Rail, Solo = root.Solo, { neighbours, key, isAbroad } = R, { rand } = R.inner, COST = R.RULES;
const MODES = {
  orders: { name: 'Orders', text: 'Deliver goods from city to city for whoever pays best. Orders that wait pay more; orders you have taken pay less each round.' },
  market: { name: 'Market', text: 'Carry goods from the cities that make them to the cities that want them. Prices fall as you sell and recover slowly.' },
  passengers: { name: 'Passengers', text: 'Join cities that people want to travel between, set your fares, and take the traffic from your rivals.' }
};
const GOODS = ['Grain', 'Timber', 'Ore', 'Machines', 'Cloth'];
// The numbers to play with. Money amounts marked "links" are times the usual length of a line between neighbouring cities, so that small and large maps play alike.
const TUNE = {
  start: 5, loan: 2, loans: 5, interest: .05, rent: .4, train: 3, trainStep: 1.8, trains: 5, rounds: { orders: 14, market: 14, passengers: 14 },
  orders: { pay: .85, rise: .1, most: 2, drop: .08, least: .5, hold: 2, extra: 4, near: 1, far: 6, stay: 10, back: .2 },
  market: { pay: .8, drop: .65, rise: .07, top: 1.3, grown: .3, stock: 2, far: 7, size: 4, first: 2 },
  passengers: { pay: .07, fall: .8, upkeep: .025, fares: [.75, 1, 1.3], most: 2.2, boom: 3, grow: 1.35, faster: .94, speed: .5, late: 1.2 }
};
const sum = a => a.reduce((x, y) => x + y, 0), me = S => S.players[S.turn], say = (S, who, text) => { S.log.push({ who, text }); if (S.log.length > 400) S.log.splice(0, 100); };
const ferryLength = Solo.ferryLength, name = (S, c) => S.map.towns[c].name, links = (S, x) => Math.max(1, Math.round(x * S.trade.link));

// ---------- the map ----------
const kept = new WeakMap();
function facts(m) { // what never changes on a map: lengths between cities, the price of every hex side, and which city stands where
  let f = kept.get(m); if (f) return f;
  const { best } = Solo.survey(m), n = m.towns.length, nb = neighbours(m), price = new Float32Array(m.t.length * 6).fill(Infinity), city = new Int32Array(m.t.length).fill(-1), sea = {};
  m.towns.forEach((t, i) => { city[t.at] = i; });
  for (let a = 0; a < m.t.length; a++) if (m.t[a] !== '~') nb[a].forEach((b, k) => { if (b >= 0 && !Solo.allowed(m, a, b)) price[a * 6 + k] = R.trackCost(m, a, b, COST); });
  (m.ferries || []).forEach((q, i) => { const a = q.path[0], b = q.path.at(-1); (sea[a] ||= []).push([b, i]); (sea[b] ||= []).push([a, i]); });
  const near = []; for (let i = 0; i < n; i++) { const a = []; for (let j = 0; j < n; j++) if (j !== i && best[i * n + j] < Infinity) a.push(best[i * n + j]); a.sort((x, y) => x - y); if (a.length) near.push((a[0] + (a[1] ?? a[0])) / 2); }
  f = { best, n, nb, price, city, sea, abroad: Uint8Array.from(m.t, (_, i) => isAbroad(m, i)), link: near.length ? sum(near) / near.length : 5, size: m.towns.map(t => Math.min(3, Math.max(1, t.nos?.length || 1))) };
  kept.set(m, f); return f;
}
const dist = (S, a, b) => { const f = facts(S.map); return f.best[a * f.n + b]; };
const lengthOf = (S, k) => { const [a, b] = k.split('_').map(Number); return R.trackCost(S.map, a, b, COST); };

// ---------- ways: over your own track for nothing, over a rival's for rent, and over new track for its price ----------
const cheapest = (S, L) => L.reduce((a, b) => S.players[b].coins < S.players[a].coins ? b : a); // where several rivals have track side by side, the poorest is paid
function reach(S, p, from, build = true, rentTimes = 1) { // the cheapest way from a hex to every other
  const m = S.map, f = facts(m), N = m.t.length, d = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), by = new Int32Array(N).fill(-1), track = new Map();
  for (const k in S.lines) { const [a, b] = k.split('_').map(Number), L = S.lines[k]; for (const [x, y] of [[a, b], [b, a]]) { let t = track.get(x); if (!t) track.set(x, t = new Map()); t.set(y, L); } }
  const hd = [], hv = [], push = (c, v) => { let i = hd.length; hd.push(c); hv.push(v); while (i) { const q = i - 1 >> 1; if (hd[q] <= c) break; hd[i] = hd[q]; hv[i] = hv[q]; i = q; } hd[i] = c; hv[i] = v; };
  const pop = () => { const v = hv[0], c = hd.pop(), w = hv.pop(), n = hd.length; if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && hd[q + 1] < hd[q]) q++; if (hd[q] >= c) break; hd[i] = hd[q]; hv[i] = hv[q]; i = q; } hd[i] = c; hv[i] = w; } return v; };
  d[from] = 0; push(0, from);
  while (hd.length) {
    const c0 = hd[0], u = pop(); if (c0 > d[u] || f.abroad[u] && u !== from) continue; const t = track.get(u), ns = f.nb[u];
    for (let k = 0; k < 6; k++) { const v = ns[k]; if (v < 0) continue; const len = f.price[u * 6 + k]; if (len === Infinity) continue; const L = t?.get(v);
      const c = L ? L.includes(p) ? len * .01 : Math.min(len * TUNE.rent * rentTimes, build ? len : Infinity) : build ? len : Infinity, q = d[u] + c; if (q < d[v]) { d[v] = q; prev[v] = u; by[v] = -1; push(q, v); } }
    for (const [v, i] of f.sea[u] || []) { const o = S.ferries[i], len = ferryLength(m, i), c = o === p ? len * .01 : o !== undefined ? len * TUNE.rent * rentTimes : build ? len : Infinity, q = d[u] + c; if (q < d[v]) { d[v] = q; prev[v] = u; by[v] = i; push(q, v); } }
  }
  return { p, d, prev, by, from, rentTimes };
}
function wayTo(S, g, to) { // that way, told step by step: { path, build, laid, ferries, rent: { player: coins }, fee, length }, or null
  if (g.d[to] === Infinity || to === g.from) return null;
  const path = [to], laid = [], ferries = [], rent = {}; let build = 0, length = 0;
  for (let v = to; v !== g.from; v = g.prev[v]) {
    const u = g.prev[v], i = g.by[v];
    if (i >= 0) { const len = ferryLength(S.map, i), o = S.ferries[i], q = S.map.ferries[i].path; length += len; if (o === undefined) { build += len; ferries.push(i); } else if (o !== g.p) rent[o] = (rent[o] || 0) + len * TUNE.rent; path.push(...(q[0] === v ? q : [...q].reverse()).slice(1)); continue; }
    const len = R.trackCost(S.map, u, v, COST), L = S.lines[key(u, v)]; length += len; path.push(u);
    if (!L || !L.includes(g.p) && TUNE.rent * g.rentTimes > 1) { build += len; laid.push([u, v]); } else if (!L.includes(g.p)) { const o = cheapest(S, L); rent[o] = (rent[o] || 0) + len * TUNE.rent; }
  }
  for (const o in rent) rent[o] = Math.max(1, Math.round(rent[o]));
  return { path: path.reverse(), build, laid: laid.reverse(), ferries: ferries.reverse(), rent, fee: sum(Object.values(rent)), length };
}
const plan = (S, p, a, b, build = true, times = 1) => wayTo(S, reach(S, p, S.map.towns[a].at, build, times), S.map.towns[b].at); // a and b: numbers of cities

// ---------- a new game ----------
function newTrade(map, { mode = 'orders', bots = [false, true], seed = 1, rounds = 0 } = {}) {
  const S = R.newGame(map, { bots: bots.map(b => !!b), seed }), f = facts(S.map);
  S.phase = 'trade'; S.dice = null; S.lead = 0; S.trade = { mode, rounds: rounds || TUNE.rounds[mode], link: f.link, ran: 0, sent: 0 };
  for (const p of S.players) Object.assign(p, { coins: links(S, TUNE.start), debt: 0, trains: TUNE[mode].first || 1, worth: [], got: 0, paid: 0, fare: 1 });
  if (mode === 'passengers') S.players.forEach((p, i) => { p.coins += Math.round(i * TUNE.passengers.late * f.link); }); // the best places go first
  MODE[mode].begin(S, S.trade, f); return S;
}
const over = S => S.phase === 'over', worth = p => p.coins - p.debt;

// ---------- what everybody may do in their turn ----------
const joined = (S, h) => facts(S.map).city[h] >= 0 || facts(S.map).nb[h].some(b => b >= 0 && S.lines[key(h, b)]) || (S.map.ferries || []).some((q, i) => S.ferries[i] !== undefined && (q.path[0] === h || q.path.at(-1) === h));
function draw(S, a, b) {
  const p = me(S), k = key(a, b), err = Solo.allowed(S.map, a, b); if (err) return err;
  if (S.lines[k]?.includes(S.turn)) return 'You already have track there.';
  if (!joined(S, a) && !joined(S, b)) return 'Start from a city, or from any track.';
  const c = lengthOf(S, k); if (c > p.coins) return 'That costs ' + c + ', and you have ' + p.coins + '.';
  p.coins -= c; (S.lines[k] ||= []).push(S.turn); return '';
}
function erase(S, a, b) { // only worth it where upkeep is paid
  const k = key(a, b), L = S.lines[k]; if (!L?.includes(S.turn)) return 'You have no track there.';
  if (L.length > 1) S.lines[k] = L.filter(i => i !== S.turn); else delete S.lines[k]; return '';
}
function ferry(S, i) {
  const q = S.map.ferries?.[i], p = me(S); if (!q) return 'There is no such ferry.';
  if (S.ferries[i] !== undefined) return S.ferries[i] === S.turn ? 'You already own that ferry.' : S.players[S.ferries[i]].name + ' owns that ferry.';
  if (!joined(S, q.path[0]) && !joined(S, q.path.at(-1))) return 'Bring track to one of its ports first.';
  const c = ferryLength(S.map, i); if (c > p.coins) return 'That ferry costs ' + c + ', and you have ' + p.coins + '.';
  p.coins -= c; S.ferries[i] = S.turn; say(S, S.turn, 'buys the ferry ' + q.name + ' for ' + c); return '';
}
function build(S, w) { // all new track of a planned way
  if (!w) return 'There is no way to build that.'; if (w.build > me(S).coins) return 'That costs ' + w.build + ', and you have ' + me(S).coins + '.';
  const p = me(S); p.coins -= w.build;
  for (const [a, b] of w.laid) (S.lines[key(a, b)] ||= []).push(S.turn);
  for (const i of w.ferries) { S.ferries[i] = S.turn; say(S, S.turn, 'buys the ferry ' + S.map.ferries[i].name); } return '';
}
const loanSize = S => links(S, TUNE.loan), credit = (S, p = me(S)) => Math.max(0, TUNE.loans * loanSize(S) - p.debt);
function borrow(S) { const p = me(S), c = Math.min(loanSize(S), credit(S)); if (!c) return 'The bank lends you no more.'; p.coins += c; p.debt += c; return ''; }
function repay(S) { const p = me(S), c = Math.min(loanSize(S), p.debt, p.coins); if (!p.debt) return 'You have no debt.'; if (c <= 0) return 'You have no money to pay with.'; p.coins -= c; p.debt -= c; return ''; }
const ownLength = (S, i) => { let c = 0; for (const k in S.lines) if (S.lines[k].includes(i)) c += lengthOf(S, k); for (const f in S.ferries) if (S.ferries[f] === i) c += ferryLength(S.map, f); return c; };
const trainPrice = (S, p = me(S)) => S.trade.mode === 'passengers' ? Math.round((links(S, 1) + ownLength(S, S.players.indexOf(p)) * TUNE.passengers.speed) * (1 + p.trains) / 2) : links( // faster trains for a whole network: the larger, the dearer
  S, TUNE.train * TUNE.trainStep ** (p.trains - (TUNE[S.trade.mode].first || 1)));
function buyTrain(S) { const p = me(S), c = trainPrice(S); if (p.trains >= TUNE.trains) return 'You have as many trains as you may.'; if (c > p.coins) return 'That costs ' + c + ', and you have ' + p.coins + '.'; p.coins -= c; p.trains++; say(S, S.turn, (S.trade.mode === 'passengers' ? 'buys faster trains for ' : 'buys a train for ') + c); return ''; }
const tripsLeft = (S, p = me(S)) => p.trains - S.trade.sent;
function pay(S, coins, w, text) { // a load is delivered: the player is paid and pays rent
  const p = me(S); p.coins += coins - w.fee; p.got += coins - w.fee; p.won++; S.trade.sent++;
  for (const o in w.rent) { S.players[o].coins += w.rent[o]; S.players[o].fees += w.rent[o]; S.players[o].got += w.rent[o]; }
  say(S, S.turn, text + ' for ' + coins + (w.fee ? ', less ' + Object.entries(w.rent).map(([o, c]) => c + ' to ' + S.players[o].name).join(' and ') : ''));
}
function endTurn(S) {
  if (over(S)) return 'The game is over.'; const T = S.trade, n = S.players.length;
  MODE[T.mode].turnOver?.(S, T); T.sent = 0; S.acted++;
  if (S.acted < n) { S.turn = (S.turn + 1) % n; return ''; }
  MODE[T.mode].roundOver(S, T);
  for (const p of S.players) if (p.debt) { const c = Math.max(1, Math.round(p.debt * TUNE.interest)); p.coins -= c; p.got -= c; if (p.coins < 0) { p.debt -= p.coins; p.coins = 0; } } // who cannot pay owes more
  T.gains = S.players.map(p => p.got); for (const p of S.players) { p.worth.push(worth(p)); p.got = 0; }
  S.acted = 0;
  if (S.round >= T.rounds) { S.phase = 'over'; S.winner = S.players.map((_, i) => i).sort((a, b) => worth(S.players[b]) - worth(S.players[a]) || a - b)[0]; say(S, S.winner, 'wins with ' + worth(S.players[S.winner])); return ''; }
  S.round++; S.lead = (S.lead + 1) % n; S.turn = S.lead; return ''; // everybody is first in turn
}

// ---------- the three games ----------
const MODE = {};
const weighted = (S, w) => { let x = rand(S) * sum(w); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };

MODE.orders = {
  begin(S, T) { T.orders = []; T.next = 1; this.fill(S, T); for (const o of T.orders) o.pay = Math.round(o.pay * (1 + rand(S) * .3)); },
  fill(S, T) {
    const f = facts(S.map), U = TUNE.orders, want = S.players.length + U.extra; let tries = 0;
    while (T.orders.filter(o => o.by < 0).length < want && tries++ < 400) {
      const a = weighted(S, f.size), lo = U.near * f.link, hi = (U.far + tries / 40) * f.link, b = weighted(S, f.size.map((s, j) => { const d = f.best[a * f.n + j]; return j !== a && d >= lo && d <= hi ? s : 0; })), d = f.best[a * f.n + b];
      if (a === b || !(d >= lo && d <= hi) || T.orders.some(o => o.from === a && o.to === b)) continue;
      const base = Math.max(2, Math.round(U.pay * d * (.9 + rand(S) * .3) + f.link * .3)); T.orders.push({ id: T.next++, from: a, to: b, good: GOODS[Math.floor(rand(S) * GOODS.length)], base, pay: base, by: -1, age: 0 });
    }
  },
  take(S, id) {
    const T = S.trade, o = T.orders.find(o => o.id === id); if (!o) return 'That order is gone.'; if (o.by >= 0) return o.by === S.turn ? 'You have already taken it.' : S.players[o.by].name + ' has taken it.';
    if (T.orders.filter(o => o.by === S.turn).length >= TUNE.orders.hold) return 'You may hold ' + TUNE.orders.hold + ' orders.';
    o.by = S.turn; o.took = S.round; say(S, S.turn, 'takes the order ' + name(S, o.from) + ' to ' + name(S, o.to)); return '';
  },
  giveBack(S, id) {
    const T = S.trade, o = T.orders.find(o => o.id === id), p = me(S); if (!o || o.by !== S.turn) return 'You do not hold that order.';
    const c = Math.min(p.coins, Math.ceil(o.base * TUNE.orders.back)); p.coins -= c; p.got -= c; o.by = -1; say(S, S.turn, 'gives back the order ' + name(S, o.from) + ' to ' + name(S, o.to) + ' and pays ' + c); return '';
  },
  deliver(S, id) {
    const T = S.trade, o = T.orders.find(o => o.id === id); if (!o) return 'That order is gone.'; if (o.by >= 0 && o.by !== S.turn) return S.players[o.by].name + ' has taken it.';
    if (tripsLeft(S) < 1) return 'Your trains have made their trips this turn.'; const w = plan(S, S.turn, o.from, o.to, false); if (!w) return 'There is no track all the way yet.';
    T.orders = T.orders.filter(x => x !== o); pay(S, o.pay, w, 'delivers ' + o.good.toLowerCase() + ' from ' + name(S, o.from) + ' to ' + name(S, o.to)); return '';
  },
  turnOver(S, T) { this.fill(S, T); },
  roundOver(S, T) {
    const U = TUNE.orders; for (const o of T.orders) { o.age++; if (o.by < 0) o.pay = Math.min(Math.round(o.base * U.most), o.pay + Math.max(1, Math.round(o.base * U.rise))); else o.pay = Math.max(Math.round(o.base * U.least), o.pay - Math.max(1, Math.round(o.base * U.drop))); }
    T.orders = T.orders.filter(o => o.by >= 0 || o.age < U.stay); this.fill(S, T);
  },
  jobs: S => S.trade.orders.filter(o => o.by < 0 || o.by === S.turn).map(o => ({ from: o.from, to: o.to, pay: o.pay, times: 1, order: o.id, mine: o.by === S.turn, good: o.good })),
  run: (S, j) => MODE.orders.deliver(S, j.order)
};

MODE.market = {
  begin(S, T, f) { // what is made where comes from the land around on the board and from chance: it is not the real trade of these places
    const m = S.map, round = i => { const a = new Set([i]); for (let r = 0; r < 2; r++) for (const h of [...a]) for (const b of f.nb[h]) if (b >= 0) a.add(b); return [...a].map(h => m.t[h]); };
    T.cities = m.towns.map((t, i) => { const land = round(t.at), hills = land.filter(x => x === 'M').length / land.length, flat = land.filter(x => x === '.').length / land.length;
      const makes = weighted(S, [flat * 1.2, .3 + hills, hills * 2.5, f.size[i] * .35, .45]), rest = GOODS.map((_, g) => g).filter(g => g !== makes), a = rest.splice(Math.floor(rand(S) * rest.length), 1)[0], b = rest[Math.floor(rand(S) * rest.length)];
      return { makes, wants: [a, b], price: [1, 1].map(() => .9 + rand(S) * .3), stock: 1 + Math.floor(rand(S) * 2), size: f.size[i], got: [0, 0] }; });
  },
  top: c => TUNE.market.top + TUNE.market.grown * (c.size - 1),
  value(S, a, b) { // what a load from a to b brings now, 0 if b does not want it
    const T = S.trade, k = T.cities[b].wants.indexOf(T.cities[a].makes); if (k < 0 || a === b) return 0; const d = dist(S, a, b); if (d > TUNE.market.far * T.link) return 0;
    return Math.max(1, Math.round((TUNE.market.pay * d + T.link * .4) * T.cities[b].price[k]));
  },
  ship(S, a, b) {
    const T = S.trade, A = T.cities[a], B = T.cities[b], v = this.value(S, a, b); if (!v) return name(S, b) + ' does not buy that' + (dist(S, a, b) > TUNE.market.far * T.link ? ' from so far away.' : '.'); if (A.stock < 1) return name(S, a) + ' has nothing left this round.';
    if (tripsLeft(S) < 1) return 'Your trains have made their trips this turn.'; const w = plan(S, S.turn, a, b, false); if (!w) return 'There is no track all the way yet.';
    const k = B.wants.indexOf(A.makes); A.stock--; B.price[k] *= TUNE.market.drop; B.got[k]++; pay(S, v, w, 'sells ' + GOODS[A.makes].toLowerCase() + ' from ' + name(S, a) + ' in ' + name(S, b));
    if (B.got[0] && B.got[1] && B.size < TUNE.market.size) { B.size++; B.got = [0, 0]; B.price = B.price.map(x => Math.min(this.top(B), x + .3)); say(S, S.turn, 'makes ' + name(S, b) + ' grow'); } return '';
  },
  roundOver(S, T) { for (const c of T.cities) { c.stock = Math.min(TUNE.market.stock + c.size - 1, c.stock + 1 + (c.size > 2)); c.price = c.price.map(x => Math.min(this.top(c), x + TUNE.market.rise)); } },
  jobs(S) { const a = [], n = S.map.towns.length; for (let i = 0; i < n; i++) if (S.trade.cities[i].stock > 0) for (let j = 0; j < n; j++) { const v = this.value(S, i, j); if (v) a.push({ from: i, to: j, pay: v, times: 3, good: GOODS[S.trade.cities[i].makes] }); } return a; },
  run: (S, j) => MODE.market.ship(S, j.from, j.to)
};

MODE.passengers = {
  begin(S, T, f) { T.last = null; T.pull = f.size.map(s => +(s ** .8 * (.7 + rand(S) * .7)).toFixed(2)); }, // how much each city is travelled to
  want: (S, i, j) => { const f = facts(S.map), d = f.best[i * f.n + j], U = TUNE.passengers; return d === Infinity ? 0 : U.pay * f.link * S.trade.pull[i] * S.trade.pull[j] * Math.min(1.5, (f.link / d) ** U.fall); }, // what the travellers between two cities would pay in a round for a straight way at the usual fare
  riders: r => Math.max(0, Math.min(1.6, (TUNE.passengers.most - r) / (TUNE.passengers.most - 1))), // how many still travel when the way costs r times that
  // Each step of faster trains makes a company's track count as a little shorter to the travellers, who pay the same.
  flows(S, fares = S.players.map(p => TUNE.passengers.fares[p.fare]), fast = S.players.map(p => p.trains)) { const feels = fares.map((x, i) => x * TUNE.passengers.faster ** (fast[i] - 1)); // where everybody travels: { income, upkeep, use: { hex side: coins }, ferryUse, served }
    const m = S.map, f = facts(m), n = f.n, id = new Map(), adj = [], node = h => { let i = id.get(h); if (i === undefined) { id.set(h, i = adj.length); adj.push([]); } return i; }, edges = [];
    const income = S.players.map(() => 0), upkeep = S.players.map(() => 0), use = {}, ferryUse = {}, add = (a, b, len, who, k, sea) => { const e = edges.length, low = Math.min(...who.map(p => feels[p])), own = who.filter(p => feels[p] === low); edges.push({ len, c: len * low, own, k, sea, sum: 0 }); a = node(a); b = node(b); adj[a].push([b, e]); adj[b].push([a, e]); };
    for (const k in S.lines) { const [a, b] = k.split('_').map(Number), len = lengthOf(S, k); add(a, b, len, S.lines[k], k); for (const p of S.lines[k]) upkeep[p] += len * TUNE.passengers.upkeep; }
    for (const i in S.ferries) { const q = m.ferries[i].path, len = ferryLength(m, i); add(q[0], q.at(-1), len, [S.ferries[i]], i, true); upkeep[S.ferries[i]] += len * TUNE.passengers.upkeep; }
    const N = adj.length, d = new Float64Array(N), from = new Int32Array(N), flow = new Float64Array(N), cityOf = new Int32Array(N).fill(-1), end = new Uint8Array(N); for (const [h, i] of id) { cityOf[i] = f.city[h]; end[i] = f.abroad[h]; } let served = 0, all = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all += this.want(S, i, j);
    for (let s = 0; s < N; s++) { const i = cityOf[s]; if (i < 0) continue;
      d.fill(Infinity); from.fill(-1); flow.fill(0); d[s] = 0; const order = [], heap = [[0, s]];
      while (heap.length) { const [c, u] = heap[0], z = heap.pop(); if (heap.length) { let x = 0; for (;;) { let q = 2 * x + 1; if (q >= heap.length) break; if (q + 1 < heap.length && heap[q + 1][0] < heap[q][0]) q++; if (heap[q][0] >= z[0]) break; heap[x] = heap[q]; x = q; } heap[x] = z; }
        if (c > d[u]) continue; order.push(u); if (end[u] && u !== s) continue;
        for (const [v, e] of adj[u]) { const q = c + edges[e].c; if (q < d[v] - 1e-9) { d[v] = q; from[v] = e * N + u; let x = heap.length; const it = [q, v]; heap.push(it); while (x) { const y = x - 1 >> 1; if (heap[y][0] <= q) break; heap[x] = heap[y]; x = y; } heap[x] = it; } } }
      for (let x = order.length - 1; x > 0; x--) { const v = order[x], j = cityOf[v]; if (j > i) { const D = f.best[i * n + j], r = d[v] / D, w = this.want(S, i, j) * this.riders(r); flow[v] += w / D; served += w; } if (!flow[v]) continue; const e = Math.floor(from[v] / N); edges[e].sum += flow[v]; flow[from[v] % N] += flow[v]; } // flow: travellers, so that times length and fare it is money
    }
    for (const e of edges) { const c = e.sum * e.len; if (!c) continue; for (const p of e.own) income[p] += c * fares[p] / e.own.length; if (e.sea) ferryUse[e.k] = c; else use[e.k] = e.sum; }
    return { income, upkeep, use, ferryUse, served: all ? served / all : 0 };
  },
  roundOver(S, T) {
    const F = this.flows(S); T.last = { income: F.income.map(Math.round), upkeep: F.upkeep.map(Math.round), served: F.served };
    S.players.forEach((p, i) => { const c = T.last.income[i] - T.last.upkeep[i]; p.coins += c; p.got += c; if (p.coins < 0) { p.debt -= p.coins; p.coins = 0; } });
    if (S.round % TUNE.passengers.boom === 0 && S.round < T.rounds) { const c = Math.floor(rand(S) * T.pull.length); T.pull[c] = +(T.pull[c] * TUNE.passengers.grow).toFixed(2); T.boom = c; }
  },
  fare(S, v) { if (![0, 1, 2].includes(v)) return 'There are three fares.'; me(S).fare = v; return ''; },
  jobs: () => []
};

// ---------- ideas: what is worth building. The panel shows them, and the bots choose from them ----------
const networkOf = (S, p) => { // the cities a player's own track and ferries reach, in groups
  const f = facts(S.map), up = new Map(), find = x => { let r = x; while (up.get(r) !== r) r = up.get(r); while (up.get(x) !== r) { const y = up.get(x); up.set(x, r); x = y; } return r; }, join = (a, b) => { for (const x of [a, b]) if (!up.has(x)) up.set(x, x); up.set(find(a), find(b)); };
  for (const k in S.lines) if (S.lines[k].includes(p)) join(...k.split('_').map(Number)); for (const i in S.ferries) if (S.ferries[i] === p) join(S.map.ferries[i].path[0], S.map.ferries[i].path.at(-1));
  const g = new Map(); for (const h of up.keys()) if (f.city[h] >= 0) { const r = find(h); if (!g.has(r)) g.set(r, []); g.get(r).push(f.city[h]); } return [...g.values()].sort((a, b) => b.length - a.length);
};
function ideas(S, most = 12) { // [{ from, to, way, gain, ... }], best first. gain: what it should bring until the end, less what it costs now
  const p = S.turn, left = S.trade.rounds - S.round + 1, f = facts(S.map), out = [];
  if (S.trade.mode === 'passengers') {
    const nets = networkOf(S, p), mine = nets[0] || [], has = new Set(mine), U = TUNE.passengers, M = MODE.passengers, rival = S.players.flatMap((_, q) => q === p ? [] : networkOf(S, q).map(g => new Set(g))), want = (i, j) => M.want(S, i, j) * (rival.some(g => g.has(i) && g.has(j)) ? .3 : 1), value = c => { let v = 0; for (const j of mine) v += want(c, j); return v; }, net = (v, b) => v * .8 - b * U.upkeep;
    const starts = mine.length ? mine : [...f.size.keys()].sort((a, b) => S.trade.pull[b] - S.trade.pull[a]).slice(0, 25), tried = new Map();
    for (const a of starts) for (let b = 0; b < f.n; b++) { if (b === a || has.has(b)) continue; const d = f.best[a * f.n + b]; if (d > 4 * f.link) continue; const v = mine.length ? value(b) : want(a, b) + sum([...f.size.keys()].map(j => j !== a && j !== b ? .15 * (want(a, j) + want(b, j)) : 0)), q = v / (d + f.link / 2), was = tried.get(b); if (!was || q > was.q) tried.set(mine.length ? b : a + '-' + b, { from: a, to: b, v, q }); }
    const best = [...tried.values()].sort((a, b) => b.q - a.q).slice(0, most), from = new Map();
    for (const t of best) { let g = from.get(t.from); if (!g) from.set(t.from, g = reach(S, p, S.map.towns[t.from].at, true, 3)); const w = wayTo(S, g, S.map.towns[t.to].at); if (!w || !w.build) continue; const each = net(t.v, w.build) * (1 - .5 * (w.fee > 0)); out.push({ from: t.from, to: t.to, way: w, each, gain: each * left - w.build }); }
    return out.sort((a, b) => b.gain / (b.way.build + f.link) - a.gain / (a.way.build + f.link));
  }
  const jobs = MODE[S.trade.mode].jobs(S).sort((a, b) => b.pay * (1 + !!b.mine) - a.pay * (1 + !!a.mine)), from = new Map(), many = S.trade.mode === 'market' ? Math.max(12, most) : 40;
  if (S.trade.mode === 'market') { const own = new Set(networkOf(S, p).flat()); jobs.sort((a, b) => b.pay * (1 + own.has(b.from) + own.has(b.to)) / (dist(S, b.from, b.to) + f.link) - a.pay * (1 + own.has(a.from) + own.has(a.to)) / (dist(S, a.from, a.to) + f.link)); }
  for (const j of jobs) { let g = from.get(j.from); if (!g) { if (from.size >= many) continue; from.set(j.from, g = reach(S, p, S.map.towns[j.from].at, true, j.times)); } const w = wayTo(S, g, S.map.towns[j.to].at); if (!w) continue; const t = Math.min(j.times, left); out.push({ ...j, way: w, ready: !w.build, gain: (j.pay - w.fee) * (1 + (t - 1) * .75) - w.build * (left > 3 ? .7 : 1) }); }
  return out.sort((a, b) => b.gain / (b.way.build + f.link / 2) - a.gain / (a.way.build + f.link / 2)).slice(0, Math.max(most, 0) * 3);
}

// ---------- the bot: buys the best idea it can afford, as long as it should pay ----------
function botTurn(S) {
  const T = S.trade, p = me(S), left = T.rounds - S.round + 1, spend = c => { while (p.coins < c && credit(S)) if (borrow(S)) break; return p.coins >= c; };
  if (T.mode === 'passengers') {
    for (let k = 0; k < 6 && left > 2; k++) { const best = ideas(S, 8).filter(x => x.gain > x.way.build * .15 && x.way.build <= p.coins + credit(S)); const x = best[0]; if (!x || x.way.build > p.coins && x.each * left < x.way.build * 1.6 || !spend(x.way.build)) break; build(S, x.way); say(S, S.turn, 'builds from ' + name(S, x.from) + ' to ' + name(S, x.to) + ' for ' + x.way.build); }
    if (S.round % 3 === 1 && S.round > 1) { const now = S.players.map(q => TUNE.passengers.fares[q.fare]), v = [0, 1, 2].map(k => { const a = [...now]; a[S.turn] = TUNE.passengers.fares[k]; return MODE.passengers.flows(S, a).income[S.turn]; }), k = v.indexOf(Math.max(...v)); if (k !== p.fare) { p.fare = k; say(S, S.turn, 'now asks ' + ['low', 'usual', 'high'][k] + ' fares'); } }
    if (p.trains < TUNE.trains && p.coins >= trainPrice(S)) { const v = [0, 1].map(k => MODE.passengers.flows(S, undefined, S.players.map((q, i) => q.trains + k * (i === S.turn))).income[S.turn]); if ((v[1] - v[0]) * left > trainPrice(S) * 1.2) buyTrain(S); }
  } else {
    for (let k = 0; k < 12; k++) {
      const a = ideas(S, 12).filter(x => x.gain > 0), trips = tripsLeft(S), can = a.filter(x => x.way.build <= p.coins + credit(S)); if (!trips) break;
      const x = can[0]; if (!x) break; if (!spend(x.way.build)) break; if (x.way.build) say(S, S.turn, 'builds from ' + name(S, x.from) + ' to ' + name(S, x.to) + ' for ' + x.way.build);
      if (build(S, x.way) || MODE[T.mode].run(S, x)) break;
    }
    if (T.mode === 'orders' && left > 2) for (const x of ideas(S, 12)) if (!x.mine && x.gain > 0 && x.way.build <= p.coins + credit(S) + T.link && MODE.orders.take(S, x.order)) break;
    if (left > 5 && p.coins > trainPrice(S) * 1.6 && ideas(S, 12).filter(x => x.ready).length > p.trains) buyTrain(S);
  }
  while (p.debt && p.coins > T.link * 2.5 && !repay(S)); if (left === 1) while (p.debt && !repay(S));
  return endTurn(S);
}
const check = S => { const T = S.trade, n = S.map.towns.length, city = i => Number.isInteger(i) && i >= 0 && i < n; // a saved game that fits its map
  if (!MODES[T?.mode] || !(T.rounds > 0) || !(T.link > 0) || !S.players.every(p => [p.coins, p.debt, p.trains, p.fare].every(Number.isFinite) && Array.isArray(p.worth))) return false;
  if (T.mode === 'orders') return Array.isArray(T.orders) && T.orders.every(o => city(o.from) && city(o.to) && Number.isFinite(o.pay) && o.by < S.players.length);
  if (T.mode === 'passengers') return Array.isArray(T.pull) && T.pull.length === n && T.pull.every(x => x > 0);
  return T.mode !== 'market' || Array.isArray(T.cities) && T.cities.length === n && T.cities.every(c => GOODS[c.makes] && c.wants.every(g => GOODS[g])); };
root.Trade = { MODES, GOODS, TUNE, MODE, newTrade, facts, dist, reach, wayTo, plan, draw, erase, ferry, build, borrow, repay, credit, loanSize, buyTrain, trainPrice, tripsLeft, endTurn, ideas, networkOf, botTurn, worth, check, over };
})(globalThis);
