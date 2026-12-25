// Styles of the computer players: what each one likes, how it starts, its habit and its moods. Loaded after engine.js, before bots.js, which does the thinking.
//
// A style: { id, name, text, w, two, start, habit, moods }
//   w       weights, multiplied into the common base (1 = as the base has it): fresh = cities nobody is linked to, and such cities beyond a goal; short = short cuts between own cities; late = building between races;
//           fees = dislike of paying rivals, for track and in races; leader = extra dislike of paying whoever leads (0 = none); crowd = liking for new cities rivals are near too (- = avoids them);
//           harm = coins of value per coin the goal adds to the leader's way; guard = the same for what the nearest rival could cost this player; centre = pull of the middle when choosing a start.
//           Each game varies them by up to 15%. two: other weights for a game of two.
//   start   openings, one drawn by chance: { id, line, city, begin }. city(L, at) multiplies the value of starting in hex `at`. begin(L, M) runs once, on the first building turn, and may keep things in M. line goes to the log.
//   habit   (L, g, M) => a factor for the goal g (1 = no opinion), or habit.goals(L, M) => more goals (see below). Keep factors between about .6 and 1.6.
//   moods   [{ id, when(L, M), turns, mult, line, habit }]: at the start of a turn the first mood whose `when` holds begins, lasts `turns` rounds or races (at least 3), then no mood for as long.
//           shows(L, g, M): does going for goal g show the mood? The log tells it with the first act that does (any, if left out), never the same words twice, and at most four a game; line may be a list, the later ones for the next times.
//           mult: { weight: factor }. line: text, or (L, M) => text, for the log. habit: used instead of the style's own. Chance only through L.rand(), which draws from the game, and not in a habit.
//
// M is the bot's memory in the state: small plain JSON, may vanish at any time. In use: k (variation), open (opening's id), mood, left, turn, path, last. A style may add its own few numbers, e.g. M.aims.
//
// A goal: { kind: 'town' | 'exit' | 'cut' | 'boat', at: end hex, t: town's number in S.map.towns or -1, fresh, path: hexes from the own network, ink: track cost, pay: fees and ferries in coins, gain: coins of race income to come, score }.
//
// L = look(S), made once for a board and kept outside the state. Everything in it can be seen by a person at the table:
//   L.S, L.pi (whose turn), L.n (players), L.me (the player), L.late (building between races; false in a race: ask L.S.ran for whether the first building is over), L.rand()
//   L.reach(q).D[hex]     what it would cost player q to build there (Infinity = no way; for rivals also when it is more than about 30, on very large boards for me too beyond 60); L.reach(q).path(hex) the way
//   L.near(t)             { mine, foe, cost }: my cost to town number t, the rival nearest to it, and its cost
//   L.heading(q, k = 3)   the k town numbers q is nearest to and nobody is linked to: where it is likely going
//   L.fresh(t)            nobody is linked to it; L.on(t) = [players with track there]; L.open = how many cities can still be linked before building ends
//   L.w[t]                numbers of town t still to come up; L.races = races left, about; L.used = share of all numbers used, 0 to 1
//   L.income(q)           coins q can expect from the races left with the network as it is
//   L.leader              the rival with the most coins; L.lead = my coins less its coins; L.ahead() = the same with income counted
//   L.dist(a, b)          hexes as the crow flies; L.centre(t) 0 (edge) to 1 (middle of the cities); L.xy(hex) = [x, y]
//   L.pick(t)             on boards with more than 64 cities race money is worked out for some of them each round: is t one? Keep loops over pairs of cities out of habits there
//   L.own                 town numbers on my track; L.way(i, j) moves by rail for me between two towns (Infinity = no legal way)
//   L.hurt(q, path, by)   how many coins the best goals of q get dearer if player `by` (me, if left out) had track on that path; costs one search, so ask for few paths
(root => {
const X = (L, i) => L.S.map.towns[i].at;

// ---------- Planner: a line to a far city, or a ring of cities, then short cuts ----------
const aim = (L, M) => { while (M.aims?.length && (L.own.includes(M.aims[0]) || !(L.reach(L.pi).D[X(L, M.aims[0])] < Infinity))) M.aims.shift(); return M.aims?.[0]; };
const planner = {
  id: 'planner', name: 'Planner', text: 'Builds a straight main line, then short cuts between its cities',
  w: { fresh: 1.2, short: 3, late: 1.35, guard: .2, harm: 0, fees: .8, leader: .2, crowd: 0, centre: 1 },
  start: [
    { id: 'across', line: 'plans a line across the map', begin: (L, M) => { // the city whose way there passes the most others
      const T = L.S.map.towns, h = L.me.home, far = Math.max(...T.filter(t => L.reach(L.pi).D[t.at] < Infinity).map(t => L.dist(h, t.at))); let best = null;
      T.forEach((t, i) => { const d = L.dist(h, t.at); if (d < far * .6 || !(L.reach(L.pi).D[t.at] < Infinity)) return; const v = T.reduce((s, u) => s + (L.dist(h, u.at) + L.dist(u.at, t.at) <= d + 3), 0) / (d + 6); if (!best || v > best.v) best = { v, i }; }); M.aims = best ? [best.i] : []; } },
    { id: 'around', line: 'plans a line around the map', begin: (L, M) => { // cities on the way round, away from the middle
      const T = L.S.map.towns, mid = [0, 1].map(k => T.reduce((s, t) => s + L.xy(t.at)[k], 0) / T.length), turn = at => { const [x, y] = L.xy(at); return Math.atan2(y - mid[1], x - mid[0]); }, a0 = turn(L.me.home), out = [];
      for (let k = 1; k < 5; k++) { let best = null; T.forEach((t, i) => { let d = Math.abs(turn(t.at) - a0 - k * Math.PI * .4) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d); const c = L.centre(i), v = -d * 2 - Math.abs(c - .4); if (!out.includes(i) && d < .7 && (!best || v > best.v)) best = { v, i }; }); if (best) out.push(best.i); } M.aims = out; } }
  ],
  habit: (L, g, M) => { // on the main line: nearer to its end without a detour
    if (g.kind === 'cut') return L.late ? 1.3 : 1.1; const a = L.late ? undefined : aim(L, M); if (a === undefined || g.t < 0) return 1;
    const to = X(L, a), left = Math.min(...L.own.map(i => L.dist(X(L, i), to)), L.dist(L.me.home, to)), won = left - L.dist(g.at, to); return won > 0 ? 1 + .3 * Math.min(1, won / (g.ink + 1)) : .95;
  },
  moods: [
    { id: 'mending', turns: 4, mult: { short: 1.1, late: 1.15 }, line: ['sets out to fill a gap in its network', 'goes on filling gaps in its network'], shows: (L, g) => g.kind === 'cut' || g.t >= 0 && L.w[g.t] > 0, when: L => L.late && L.races > 4 && L.w.filter((w, t) => w > 0 && !L.own.includes(t)).length >= 3 && L.me.coins > 25, habit: (L, g) => g.t >= 0 && L.w[g.t] ? 1.2 : 1 },
    { id: 'express', turns: 4, mult: { fees: .8 }, line: 'takes the straight way, whatever the hills cost', shows: (L, g) => g.path.some(h => L.S.map.t[h] === 'M'), when: (L, M) => !L.S.ran && M.open === 'across' && M.aims?.length > 0 && L.S.round > 2 && L.rand() < .12, habit: (L, g, M) => { const a = aim(L, M); return a === undefined || g.t < 0 ? 1 : g.t === a || L.dist(g.at, X(L, a)) < Math.min(...L.own.map(i => L.dist(X(L, i), X(L, a)))) - 2 ? 1.4 : .9; } }
  ]
};

// ---------- the others share a few looks at the table ----------
const towns = L => L.S.map.towns, nameOf = (L, t) => towns(L)[t].name, who = (L, q) => L.S.players[q].name;
const cost = (L, q, t) => L.reach(q).D[X(L, t)]; // what city t would cost player q
const foes = L => L.S.players.map((_, q) => q).filter(q => q !== L.pi);
const laying = L => !L.S.ran; // before the first race; L.late is only true while building between races
const dice = L => L.S.rules.dice || 1; // thrown to build with
const near = L => foes(L).map(q => L.S.players[q].home).filter(h => h >= 0); // where the others started
const alone = (L, q) => towns(L).map((_, t) => t).filter(t => { const o = L.on(t); return o.length === 1 && o[0] === q; }); // cities only q has track to

// ---------- Sprinter: whatever city it can be first in, those others want above all ----------
const sprinter = {
  id: 'sprinter', name: 'Sprinter', text: 'Races you to every city',
  w: { fresh: 1.3, short: .5, late: .85, guard: 0, harm: .2, fees: .5, leader: 0, crowd: .2, centre: .2 },
  start: [
    { id: 'near', line: 'races for the nearest cities first', city: (L, at) => 1 + .02 * Math.min(6, towns(L).filter(t => t.at !== at && L.dist(t.at, at) <= 6).length) }, // where cities stand close
    { id: 'far', line: 'races for the far cities first, and leaves the near ones for later', city: (L, at) => 1 + .04 * near(L).filter(h => L.dist(h, at) < 12).length }
  ],
  habit: (L, g, M) => {
    if (g.kind !== 'town') return g.kind === 'cut' ? .8 : 1; if (!g.fresh) return L.late ? 1 : .7; if (L.late) return 1.5;
    const { mine, cost } = L.near(g.t), r = L.S.round; if (laying(L) && mine <= 5 * dice(L) && M.eye?.r !== r) M.eye = { r, t: [] }; if (laying(L) && mine <= 5 * dice(L) && !M.eye.t.includes(g.t)) M.eye.t.push(g.t); // could be there next turn
    let f = mine > cost + 1 ? .8 : cost < 9 ? 1.5 : cost < 14 ? 1.25 : cost > mine + 10 ? .8 : 1; if (M.mood === 'stung' && cost < 14) f *= 1.25;
    if (M.open === 'far' && !L.late && r <= 5) f *= g.ink < 5 ? .8 : 1.2; return f;
  },
  moods: [
    { id: 'stung', turns: 3, mult: { fresh: 1.2, fees: .7 }, when: (L, M) => { const t = laying(L) && M.eye && L.S.round - M.eye.r <= 1 ? M.eye.t.find(t => !L.fresh(t) && L.S.linked[X(L, t)] !== L.pi) : undefined; if (t === undefined) return false; M.lost = t; return true; }, line: (L, M) => 'lost ' + nameOf(L, M.lost) + ' by a turn and races for the next city', shows: (L, g) => g.fresh },
    { id: 'closing', turns: 4, mult: { fresh: 1.4, fees: .5 }, when: L => laying(L) && L.open <= 5 && L.ahead() > 0, line: 'hurries to finish the building', shows: (L, g) => g.fresh, habit: (L, g) => g.fresh ? 1.6 : .8 }
  ]
};

// ---------- Homebody: a region of its own, with one way out ----------
const settleIn = (L, M) => { // its region: the cities around its start that are nearer to it than to the others; its way out: the next city beyond, towards the most others
  const T = towns(L), h = L.me.home, F = near(L), R = T.map((t, i) => ({ i, d: L.dist(h, t.at), f: Math.min(99, ...F.map(x => L.dist(x, t.at))) })).filter(x => L.reach(L.pi).D[T[x.i].at] < Infinity).sort((a, b) => a.d - Math.min(6, a.f - a.d) / 3 - (b.d - Math.min(6, b.f - b.d) / 3) || a.i - b.i), k = Math.max(4, Math.min(13, Math.round(T.length / L.n) + 1));
  M.land = R.filter(x => x.d < x.f + 2).slice(0, k).map(x => x.i); if (M.land.length < 4) M.land = R.slice(0, 4).map(x => x.i); door(L, M);
};
const door = (L, M) => { const T = towns(L); let best = null; T.forEach((t, i) => { if (M.land.includes(i) || L.own.includes(i)) return; const d = Math.min(...M.land.map(j => L.dist(X(L, j), t.at))), n = T.reduce((s, u, j) => s + (!M.land.includes(j) && L.dist(u.at, t.at) <= 9), 0), v = n - d; if (d && (!best || v > best.v)) best = { v, i }; }); M.door = best ? best.i : -1; };
const homebody = {
  id: 'homebody', name: 'Homebody', text: 'Settles one region, keeps a way out open and avoids fees',
  w: { fresh: 1.5, short: 1.2, late: 1.35, guard: .4, harm: 0, fees: 1.4, leader: .2, crowd: .1, centre: .2 }, two: { harm: .8, late: 1.5, fees: 1.1 },
  start: [
    { id: 'open', line: 'settles the land around its first city', city: (L, at) => 1 + .006 * Math.min(12, ...near(L).map(h => L.dist(h, at))), begin: settleIn },
    { id: 'corridor', line: 'wants a way out of its region first', city: (L, at) => 1 + .004 * Math.min(12, ...near(L).map(h => L.dist(h, at))), begin: settleIn }
  ],
  habit: (L, g, M) => {
    if (!M.land) return 1; if (g.kind === 'cut') return L.late ? 1.3 : 2.5; if (g.t < 0) return .9; const inside = M.land.includes(g.t);
    if (g.t === M.door) return !L.late && (M.open === 'corridor' || L.own.length >= 4) ? 1.6 : 1.1;
    return inside ? 1.55 - .025 * Math.min(12, L.dist(L.me.home, g.at)) : L.late ? Math.min(...M.land.map(j => L.dist(X(L, j), g.at))) <= 6 ? 1.1 : .75 : Math.max(L.n > 3 ? .55 : .75, .94 - .055 * Math.min(...M.land.map(j => L.dist(X(L, j), g.at))));
  },
  moods: [
    { id: 'guard', turns: 3, line: (L, M) => 'secures its way out at ' + nameOf(L, M.door) + ', before ' + who(L, L.near(M.door).foe) + ' closes it', when: (L, M) => { if (!laying(L) || !M.land || L.own.length < 2) return false; if (M.door >= 0 && !L.own.includes(M.door) && !L.fresh(M.door)) door(L, M); if (!(M.door >= 0) || L.own.includes(M.door)) return false; const n = L.near(M.door); return n.foe >= 0 && n.cost <= 5 * dice(L) && n.mine <= Math.min(n.cost, 6 * dice(L)) + L.me.ink; }, shows: (L, g, M) => g.t === M.door && L.near(g.t).foe >= 0 && g.ink <= L.me.ink + 6 * dice(L), habit: (L, g, M) => g.t === M.door ? 4 : 1 },
    { id: 'sally', turns: 5, mult: { fees: .7, late: 1.2 }, line: ['leaves its region for new cities', 'builds further out from its region'], shows: (L, g, M) => g.t >= 0 && !M.land?.includes(g.t), when: (L, M) => M.land && (laying(L) ? M.land.every(t => !L.fresh(t)) : L.late && L.used >= .5 && L.me.coins > 30) && L.w.some((w, t) => w && !L.own.includes(t)), habit: (L, g, M) => g.t >= 0 && !M.land.includes(g.t) ? 1.25 : 1 }
  ]
};

// ---------- Raider: into the leader's country ----------
const beside = (L, at) => near(L).some(h => { const d = L.dist(h, at); return d > 3 && d < 11; }) ? 1.12 : 1; // close to somebody's start
const prey = (L, M) => { const q = M.prey, P = L.S.players; return M.prey = q >= 0 && q !== L.pi && P[q] && P[L.leader].coins < P[q].coins + 6 ? q : L.leader; }; // whoever leads; it does not turn round for a coin or two
const narrow = (L, path) => { // how much of a pass the line takes: cheap hexes with dear or closed ones around
  const V = root.Rail.inner.flat(L.S); let top = 0; for (const h of path.slice(0, 14)) { if (V.town[h]) continue; let n = 0, c = 9; for (let e = h * 6; e < h * 6 + 6; e++) { if (!(V.cost[e] < 2)) n++; c = Math.min(c, V.cost[e]); } if (c < 2) top = Math.max(top, n); } return top >= 3 ? Math.min(1, (top - 2) / 2) : 0; };
const raider = {
  id: 'raider', name: 'Raider', text: 'Pushes into the leader’s region and takes the hubs and passes',
  w: { fresh: 1.5, short: 1, late: 1.25, guard: 0, harm: 1, fees: .8, leader: .6, crowd: .1, centre: .8 }, two: { harm: .1, late: .9, fresh: 1.2 },
  start: [
    { id: 'hub', line: 'heads for the hubs', city: (L, at) => { const t = towns(L).findIndex(t => t.at === at); return beside(L, at) * (t < 0 ? 1 : 1 + .1 * Math.min(3, L.w[t] - 1)); } },
    { id: 'pass', line: 'heads for the passes and narrow places', city: beside }
  ],
  habit: (L, g, M) => {
    const q = prey(L, M); if (q < 0 || g.t < 0) return 1; const d = cost(L, q, g.t); let f = d === 0 ? (L.late ? 1.25 : .9) : d <= g.ink + 6 ? .8 + 1.1 * Math.exp(-d / 9) : .85;
    if (g.fresh && L.heading(q).includes(g.t) && g.ink <= d + 1) f *= 1.3; // the leader's next city
    if (g.fresh && !L.late) { const n = L.near(g.t); if (n.foe >= 0 && n.foe !== q && n.cost <= 6) f *= .85; } // it is after the leader, not after everybody
    if (!L.late) f *= M.open === 'hub' ? 1 + .08 * Math.min(3, L.w[g.t] - 1) + .1 * L.centre(g.t) : 1 + .15 * narrow(L, g.path); return f;
  },
  moods: [
    { id: 'settled', turns: 3, mult: { short: 1.6 }, line: 'joins up what it has', shows: (L, g) => g.kind === 'cut', when: L => L.late && L.lead > -8, habit: (L, g) => g.kind === 'cut' ? 1.4 : 1 },
    { id: 'raiding', turns: 5, mult: { late: 1.2, harm: 1.3, fees: .7 }, line: (L, M) => ['heads into ' + who(L, M.prey) + '’s region', 'pushes further into ' + who(L, M.prey) + '’s region'], shows: (L, g, M) => g.t >= 0 && L.on(g.t).includes(M.prey), when: (L, M) => { const won = L.me.won > (M.won || 0); M.won = L.me.won; if (L.leader < 0 || !laying(L) && !(L.late && L.me.coins > 25)) return false; if (!(L.lead <= -40 || !laying(L) && won && L.rand() < .1)) return false; M.prey = L.leader; return alone(L, M.prey).length > 0; }, habit: (L, g, M) => g.t < 0 ? .9 : L.on(g.t).includes(M.prey) ? 1.6 : cost(L, M.prey, g.t) <= 6 ? 1.3 : .8 }
  ]
};

// ---------- Scout: where nobody is going, and where somebody stopped short ----------
const short = (L, t) => { const n = L.near(t); return L.fresh(t) && n.foe >= 0 && n.cost > 0 && n.cost <= 6 * dice(L) && L.heading(n.foe, 2).includes(t); }; // a rival could be there next turn
const block = (L, q) => { const A = alone(L, q).filter(t => L.w[t] > 0); for (const a of A) { const B = A.filter(b => L.dist(X(L, a), X(L, b)) <= 8); if (B.length >= 3) return B; } return null; };
const scout = {
  id: 'scout', name: 'Scout', text: 'Watches where the others are going, then picks its place',
  w: { fresh: 1.2, short: .7, late: 1.25, guard: 0, harm: 0, fees: 1.3, leader: .4, crowd: -.6, centre: 0 }, two: { harm: .5, crowd: -.3, fees: 1 },
  start: [
    { id: 'own', line: 'goes where nobody else is', city: (L, at) => 1 + .025 * Math.min(14, ...near(L).map(h => L.dist(h, at))) },
    { id: 'shadow', line: 'watches the others, and keeps close enough to cut in', city: (L, at) => beside(L, at) }
  ],
  habit: (L, g, M) => {
    if (L.late && g.t >= 0) return g.fresh ? 1.4 : [1, 1.8, .8, .6][Math.min(3, L.on(g.t).length)]; // where one rival is alone
    if (g.t < 0 || !g.fresh) return 1; if (short(L, g.t) && g.ink <= L.me.ink) return 5; if (short(L, g.t) && g.ink <= L.me.ink + 4) return 1.5;
    const H = foes(L).flatMap(q => L.heading(q, 3)), d = Math.min(12, ...H.map(t => L.dist(X(L, t), g.at))); const n = L.near(g.t); if (H.includes(g.t)) return n.cost < g.ink ? .6 : M.open === 'shadow' ? 1.25 : 1; return (.9 + d * (M.open === 'own' ? .05 : .02)) * (.8 + .025 * Math.min(24, L.dist(L.me.home, g.at))); // it roams
  },
  moods: [
    { id: 'sly', turns: 3, line: (L, M) => 'slips in ahead of ' + who(L, L.near(M.at).foe) + ' at ' + nameOf(L, M.at), shows: (L, g, M) => g.t === M.at && g.ink <= L.me.ink && L.near(g.t).foe >= 0, when: (L, M) => { if (!laying(L)) return false; const t = towns(L).findIndex((_, t) => short(L, t) && L.near(t).cost <= 4 * dice(L) && L.near(t).mine <= L.me.ink); if (t < 0) return false; M.at = t; return true; }, habit: (L, g, M) => g.t === M.at && g.fresh ? 5 : scout.habit(L, g, M) },
    { id: 'hunt', turns: 5, mult: { late: 1.2 }, line: (L, M) => ['goes after ' + who(L, M.prey) + ', who is well ahead', 'keeps after ' + who(L, M.prey)], shows: (L, g, M) => g.t >= 0 && (L.on(g.t).includes(M.prey) || L.heading(M.prey).includes(g.t)), when: (L, M) => { M.prey = L.leader; return L.leader >= 0 && L.lead <= -35 && (laying(L) || L.late && L.me.coins > 25); }, habit: (L, g, M) => g.t >= 0 && (L.on(g.t).includes(M.prey) || L.heading(M.prey).includes(g.t)) ? 1.3 : 1 },
    { id: 'spoiling', turns: 4, mult: { late: 1.15 }, line: (L, M) => ['moves in on ' + who(L, M.prey) + '’s region', 'builds on into ' + who(L, M.prey) + '’s region'], shows: (L, g, M) => g.t >= 0 && L.on(g.t).includes(M.prey), when: (L, M) => { if (!L.late) return false; const q = foes(L).filter(q => block(L, q)).sort((a, b) => L.income(b) - L.income(a))[0]; if (q === undefined) return false; M.prey = q; return true; }, habit: (L, g, M) => g.t >= 0 && alone(L, M.prey).includes(g.t) ? 1.35 : 1 }
  ]
};
root.Rail.STYLES = [planner, sprinter, homebody, raider, scout];
})(globalThis);
