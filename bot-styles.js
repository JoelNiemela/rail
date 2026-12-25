// Styles of the computer players: what each one likes, how it starts, its habit and its moods. Loaded after engine.js, before bots.js, which does the thinking.
//
// A style: { id, name, text, w, start, habit, moods }
//   w       weights, multiplied into the common base (1 = as the base has it): fresh = cities nobody is linked to, and such cities beyond a goal; short = short cuts between own cities; late = building between races;
//           fees = dislike of paying rivals, for track and in races; leader = extra dislike of paying whoever leads (0 = none); crowd = liking for new cities rivals are near too (- = avoids them);
//           harm = coins of value per coin the goal adds to the leader's way; guard = the same for what the nearest rival could cost this player; centre = pull of the middle when choosing a start.
//           Each game varies them by up to 15%.
//   start   openings, one drawn by chance: { id, line, city, begin }. city(L, at) multiplies the value of starting in hex `at`. begin(L, M) runs once, on the first building turn, and may keep things in M. line goes to the log.
//   habit   (L, g, M) => a factor for the goal g (1 = no opinion), or habit.goals(L, M) => more goals (see below). Keep factors between about .6 and 1.6.
//   moods   [{ id, when(L, M), turns, mult, line, habit }]: at the start of a turn the first mood whose `when` holds begins, lasts `turns` rounds or races (at least 3), then no mood for as long.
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
  w: { fresh: .9, short: 2.2, late: 1.25, guard: .2, harm: 0, fees: .8, leader: .2, crowd: 0, centre: 1 },
  start: [
    { id: 'across', line: 'plans a line across the map', begin: (L, M) => { // the city whose way there passes the most others
      const T = L.S.map.towns, h = L.me.home, far = Math.max(...T.filter(t => L.reach(L.pi).D[t.at] < Infinity).map(t => L.dist(h, t.at))); let best = null;
      T.forEach((t, i) => { const d = L.dist(h, t.at); if (d < far * .6 || !(L.reach(L.pi).D[t.at] < Infinity)) return; const v = T.reduce((s, u) => s + (L.dist(h, u.at) + L.dist(u.at, t.at) <= d + 3), 0) / (d + 6); if (!best || v > best.v) best = { v, i }; }); M.aims = best ? [best.i] : []; } },
    { id: 'around', line: 'plans a line around the map', begin: (L, M) => { // cities on the way round, away from the middle
      const T = L.S.map.towns, mid = [0, 1].map(k => T.reduce((s, t) => s + L.xy(t.at)[k], 0) / T.length), turn = at => { const [x, y] = L.xy(at); return Math.atan2(y - mid[1], x - mid[0]); }, a0 = turn(L.me.home), out = [];
      for (let k = 1; k < 5; k++) { let best = null; T.forEach((t, i) => { let d = Math.abs(turn(t.at) - a0 - k * Math.PI * .4) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d); const c = L.centre(i), v = -d * 2 - Math.abs(c - .4); if (!out.includes(i) && d < .7 && (!best || v > best.v)) best = { v, i }; }); if (best) out.push(best.i); } M.aims = out; } }
  ],
  habit: (L, g, M) => { // on the main line: nearer to its end without a detour
    if (g.kind === 'cut') return 1.1; const a = L.late ? undefined : aim(L, M); if (a === undefined || g.t < 0) return 1;
    const to = X(L, a), left = Math.min(...L.own.map(i => L.dist(X(L, i), to)), L.dist(L.me.home, to)), won = left - L.dist(g.at, to); return won > 0 ? 1 + .3 * Math.min(1, won / (g.ink + 1)) : .95;
  },
  moods: [
    { id: 'mending', turns: 4, mult: { short: 1.1, late: 1.15 }, line: 'sets out to fill a gap in its network', when: L => L.late && L.races > 4 && L.w.filter((w, t) => w > 0 && !L.own.includes(t)).length >= 3 && L.me.coins > 25, habit: (L, g) => g.t >= 0 && L.w[g.t] ? 1.2 : 1 },
    { id: 'express', turns: 4, mult: { fees: .8 }, line: 'takes the straight way, whatever the hills cost', when: (L, M) => !L.S.ran && M.open === 'across' && M.aims?.length > 0 && L.S.round > 2 && L.rand() < .12, habit: (L, g, M) => { const a = aim(L, M); return a === undefined || g.t < 0 ? 1 : g.t === a || L.dist(g.at, X(L, a)) < Math.min(...L.own.map(i => L.dist(X(L, i), X(L, a)))) - 2 ? 1.4 : .9; } }
  ]
};

// ---------- the others: weights only so far; habits and moods to come ----------
const sprinter = {
  id: 'sprinter', name: 'Sprinter', text: 'Races you to every city',
  w: { fresh: 1.4, short: .6, late: .9, guard: 0, harm: .2, fees: .7, leader: 0, crowd: .3, centre: .2 }, start: [], habit: null, moods: []
};
const homebody = {
  id: 'homebody', name: 'Homebody', text: 'Settles one region, keeps a way out open and avoids fees',
  w: { fresh: 1, short: .8, late: .9, guard: 1.2, harm: 0, fees: 1.5, leader: .2, crowd: -.2, centre: .2 }, start: [], habit: null, moods: []
};
const raider = {
  id: 'raider', name: 'Raider', text: 'Pushes into the leader’s region and takes the hubs and passes',
  w: { fresh: 1, short: .8, late: 1, guard: .2, harm: 1, fees: 1, leader: .6, crowd: .1, centre: .8 }, start: [], habit: null, moods: []
};
const scout = {
  id: 'scout', name: 'Scout', text: 'Watches where the others are going, then picks its place',
  w: { fresh: 1, short: .8, late: 1.1, guard: 0, harm: .3, fees: 1, leader: .4, crowd: -.5, centre: 0 }, start: [], habit: null, moods: []
};
root.Rail.STYLES = [planner, sprinter, homebody, raider, scout];
})(globalThis);
