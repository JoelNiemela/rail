// The panel and the board input of the Passengers game (rules: trade.js). app.js hands over what they share: see `a` below.
(root => {
const T = root.Trade, R = root.Rail, Solo = root.Solo;
root.TradeUI = a => { // a: { S(), tip(), act(fn, hard), hist, before(snap), say, esc, btn, opts, render, paint, pct }
  const { esc, btn, say } = a, S = () => a.S(), city = c => esc(S().map.towns[c].name), arrow = (x, y) => city(x) + ' – ' + city(y);
  let sel = null, erasing = false, traffic = true, last = -1, first = -1, before = null, drew = false, port = -1, asked = null, shade = null, memo = { tip: 0 };
  const mine = () => !T.over(S()) && !S().players[S().turn].bot;
  const once = (k, fn) => { const s = S(), tip = a.tip(); if (memo.s !== s || memo.tip !== tip || memo.turn !== s.turn || memo.lap !== s.trade.lap) memo = { s, tip, turn: s.turn, lap: s.trade.lap }; return k in memo ? memo[k] : (memo[k] = fn()); }; // worked out once until something changes
  const flows = () => once('flows', () => T.flows(S())), net = (F, i) => F.income[i] - F.upkeep[i];
  function chosen() { // what is picked, with the way there and what it would change
    if (!sel || sel.to < 0) return null;
    return once('plan' + [sel.from, sel.to, +!!sel.direct], () => { const s = S(), f = T.facts(s.map), D = f.best[sel.from * f.n + sel.to], w = T.plan(s, s.turn, sel.from, sel.to, !!sel.direct), q = { ...sel, way: w, felt: flows().feel(sel.from, sel.to) / D }; if (w) { const G = T.flows(T.withWay(s, w)); q.more = net(G, s.turn) - net(flows(), s.turn); q.then = G.feel(sel.from, sel.to) / D; } return q; });
  }
  let late = null; // ideas come from the worker (think.js); until they do, those before stand, if it is still the same turn
  function ideas() {
    once('asked', () => { const m = memo; a.ideas(x => { if (memo !== m) return; m.ideas = x; late = { s: m.s, turn: m.turn, x }; a.keep(); }); return true; }); // keep: the message stays
    return memo.ideas || (late && late.s.players === S().players && late.turn === S().turn ? late.x : null);
  }
  const crowded = () => flows().full.filter(x => x.p === S().turn && x.full >= .8).slice(0, 4);

  // ---------- the panel ----------
  const stage = () => { const s = S(), t = s.trade; return t.lap ? `Opening, lap ${t.lap} <span class="soft">of ${T.TUNE.laps}</span>` : `Passengers, round ${s.round} <span class="soft">of ${t.rounds}</span>`; };
  const scores = () => { const s = S(), t = s.trade; return `<section class="scores"><h2>${stage()}</h2>${s.players.map((p, i) => `
    <div class="pl ${i === s.turn && !T.over(s) ? 'on' : ''}" style="--c:var(--p${i})"><i></i><span>${p.name}${p.bot ? ' <span class="soft">bot</span>' : ''}</span><span class="soft">${p.debt ? 'owes ' + p.debt : ''}${t.last ? (p.debt ? ', ' : '') + (p.got < 0 ? '−' : '+') + Math.abs(p.got) + ' last round' : ''}</span><span><b>${p.coins}</b><span class="unit"> coins</span></span></div>`).join('')}</section>`; };
  function bank(p) {
    const s = S(), n = T.canBorrow(s), back = Math.min(T.loanSize(s), p.debt, p.coins);
    return `<div class="row">${n ? btn('tBorrow', 'Borrow ' + n) : ''}${back ? btn('tRepay', 'Pay back ' + back) : ''}${p.trains < T.TUNE.trains ? btn('tTrain', 'Faster trains for ' + T.trainPrice(s), T.trainPrice(s) > p.coins ? 'disabled' : '') : ''}</div>`;
  }
  const feels = r => r === Infinity ? 'cannot be made by train' : r > T.TUNE.most ? 'takes too long for anybody' : `feels ${a.pct(r)} as long as the straight way`;
  const from = h => (S().map.ferries || []).map((f, i) => i).filter(i => S().ferries[i] === undefined && [S().map.ferries[i].path[0], S().map.ferries[i].path.at(-1)].includes(h)); // ferries for sale at a port
  const sale = (ids, p) => ids.map(i => { const c = Solo.ferryLength(S().map, i); return btn('tFerry', esc(S().map.ferries[i].name) + ' for ' + c, `data-v="${i}" style="width:100%;margin-top:4px" ${c > p.coins ? 'disabled' : ''}`); }).join('');
  function pickBox() {
    const s = S(), p = s.players[s.turn], q = chosen();
    if (asked) return `<div class="job"><b>${asked.length > 1 ? 'Which ferry?' : 'Ferry for sale'}</b>${sale(asked, p)}${btn('tDrop', 'Close', 'style="margin-top:4px"')}</div>`;
    if (sel && sel.to < 0) return `<div class="job"><b>${city(sel.from)}</b><p>Draws ${s.trade.pull[sel.from].toFixed(1)} times as many travellers as an ordinary small city.</p><p class="soft">Tap another city to plan a line there.</p>${from(s.map.towns[sel.from].at).length ? '<p>Ferries from here:</p>' + sale(from(s.map.towns[sel.from].at), p) : ''}${btn('tDrop', 'Close')}</div>`;
    if (!q) return '';
    const w = q.way, kind = `<div class="row" role="group" aria-label="Kind of line">${btn('tDirect', 'Cheapest', `data-v="" aria-pressed="${!q.direct}"`)}${btn('tDirect', 'Direct, no stops', `data-v="1" aria-pressed="${!!q.direct}"`)}</div>`;
    if (!w) return `<div class="job"><b>${arrow(q.from, q.to)}</b>${kind}<p>No track can go all the way${q.direct ? ' without passing another city' : ''}.</p>${btn('tDrop', 'Close')}</div>`;
    const poor = w.build > p.coins, short = w.build - p.coins, fees = Object.entries(w.cross).map(([i, c]) => `${c} to ${s.players[i].name}`).join(' and ');
    return `<div class="job"><b>${arrow(q.from, q.to)}</b>${kind}<p>${w.build ? `New track ${w.build}${fees ? `, of that ${fees} for meeting their track` : ''}. The trip ${feels(q.felt)} now${Math.abs(q.then - q.felt) > .01 || q.then !== q.felt && q.felt === Infinity ? `, and then ${q.then === Infinity ? 'still not by train' : a.pct(q.then)}` : ''}.` : `You have a ${q.direct ? 'direct ' : ''}line here. The trip ${feels(q.felt)}.`}</p>${w.build ? `<p>Changes your income by about <b>${q.more >= 0 ? '+' : '−'}${Math.abs(q.more).toFixed(1)}</b> a round${q.more > .05 ? `, so it is paid for in ${Math.ceil(w.build / q.more)} round${w.build > q.more ? 's' : ''}` : ''}. ${s.trade.rounds - s.round + 1} rounds are left.</p>` : ''}
      <div class="row">${w.build ? btn('tBuild', 'Build for ' + w.build, `class="go" ${poor ? 'disabled' : ''}`) : ''}${btn('tDrop', 'Close')}</div>${poor ? `<p class="soft">You are ${short} short.${T.canBorrow(s) >= short ? ' The bank would lend you that.' : ''}</p>` : ''}</div>`;
  }
  const row = (d, title, right, note, on) => `<button class="offer" data-do="tPick" data-v="${d}" aria-pressed="${!!on}"><span>${title}</span><b>${right}</b><span class="soft">${note}</span></button>`;
  function ferries() { // those still for sale that can be bought now, the ones at the player's own track first
    const s = S(), all = s.map.ferries || []; if (!all.length) return ''; const own = new Set(Object.keys(s.lines).filter(k => s.lines[k].includes(s.turn)).flatMap(k => k.split('_').map(Number))), at = f => [f.path[0], f.path.at(-1)];
    const free = all.map((f, i) => ({ f, i, mine: at(f).filter(h => own.has(h)).length, c: Solo.ferryLength(s.map, i) })).filter(x => s.ferries[x.i] === undefined), can = free.filter(x => at(x.f).some(h => T.joined(s, h))).sort((x, y) => y.mine - x.mine || x.i - y.i), left = free.length - Math.min(6, can.length);
    return `<section><h2>Ferries for sale</h2>${can.slice(0, 6).map(x => `<button class="offer" data-do="tFerry" data-v="${x.i}" ${x.c > s.players[s.turn].coins ? 'disabled' : ''}><span>${esc(x.f.name)}</span><b>${x.c}</b><span class="soft">${x.c > s.players[s.turn].coins ? `${x.c - s.players[s.turn].coins} short; ` : ''}${x.mine > 1 ? 'your track reaches both ports' : x.mine ? 'your track reaches a port' : 'sails from a city'}</span></button>`).join('')}<p class="soft">${free.length ? `${left ? left + (can.length ? ' more' : '') + ' for sale. ' : ''}Tap a dashed line on the board, or drag from port to port. A port that is not a city needs your track first.` : 'All are sold.'}</p></section>`;
  }
  const end = h => { const c = T.facts(S().map).city[h]; return c >= 0 ? city(c) : 'junction'; };
  function list() {
    const s = S(), I = ideas(), is = x => sel && sel.from === x.from && sel.to === x.to && !!sel.direct === !!x.direct, full = crowded();
    return [`<section><h2>Lines worth a look</h2>${!I ? '<p class="soft">Looking…</p>' : I.filter(x => x.each >= .05).slice(0, 8).map(x => row([x.from, x.to, x.direct ? 1 : 0], arrow(x.from, x.to), '+' + x.each.toFixed(1), `a round, roughly; ${x.direct ? 'direct; ' : ''}new track ${x.way.build}`, is(x))).join('') || '<p class="soft">Nothing worth it is in reach.</p>'}<p class="soft">Tap any two cities on the board to plan another.</p></section>`, full.length ? `<section><h2>Your fullest lines</h2>${full.map((x, i) => `<button class="offer" data-do="tDouble" data-v="${i}" ${x.cost > s.players[s.turn].coins ? 'disabled' : ''}><span>${end(x.a)} – ${end(x.b)}</span><b>${a.pct(x.full)}</b><span class="soft">full; tap to lay a second track for ${x.cost}</span></button>`).join('')}</section>` : '', ferries()]; // each its own part: the page updates one box for each
  }
  const chart = () => { const s = S(), n = s.players[0].worth.length; if (n < 2) return ''; const all = s.players.flatMap(p => p.worth), lo = Math.min(0, ...all), hi = Math.max(1, ...all), x = i => 4 + i / (n - 1) * 292, y = v => 96 - (v - lo) / (hi - lo) * 90;
    return `<section><details id="tMoney" ${T.over(s) ? 'open' : ''}><summary>Money over time</summary><svg viewBox="0 0 300 100" role="img" aria-label="Coins less debt after each round, up to ${hi}" style="width:100%"><path d="M4 ${y(0)}H296" stroke="var(--rule)"/>${s.players.map((p, i) => `<polyline points="${p.worth.map((v, k) => x(k).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--p${i})" stroke-width="2.5"/>`).join('')}</svg><p class="soft">Coins less debt, after each round. The top is ${hi}.</p></details></section>`; };
  function turn() {
    const s = S(), t = s.trade, p = s.players[s.turn];
    if (T.over(s)) return `<section class="now"><h2>Game over</h2><p class="win">${s.players[s.winner].name} wins</p><p>${s.players.map(q => [T.worth(q), `${q.name}: ${T.worth(q)}`]).sort((x, y) => y[0] - x[0]).map(x => x[1]).join('<br>')}</p>${btn('again', 'Play again', 'class="go"')}</section>`;
    if (p.bot) return `<section class="now"><h2>${p.name}’s turn</h2><p>${p.name} is playing.</p></section>`;
    const F = flows();
    return `<section class="now"><h2>${p.name}’s turn</h2>${t.lap ? `<p>Everybody builds a little at a time before the first round. You get ${T.part(s)} coins in each lap, and may save them.</p>` : `<p>If the round ended now: fares <b>${Math.round(F.income[s.turn])}</b>, upkeep <b>${Math.round(F.upkeep[s.turn])}</b>.${p.trains > 1 ? ` Your trains are ${p.trains - 1} step${p.trains > 2 ? 's' : ''} faster.` : ''}</p>`}<div class="row" role="group" aria-label="Your fares">${['Low fares', 'Usual', 'High'].map((x, i) => btn('tFare', x, `data-v="${i}" aria-pressed="${p.fare === i}"`)).join('')}</div><div class="row">${btn('tErase', 'Take up track', `aria-pressed="${erasing}"`)}${btn('tTraffic', 'Show traffic', `aria-pressed="${traffic}"`)}</div>${bank(p)}${pickBox()}<div class="row">${btn('tEnd', 'End turn', sel ? '' : 'class="go"')}${a.hist().at(-1) && !a.hist().at(-1).hard ? btn('undo', 'Undo') : ''}</div></section>`;
  }
  const how = () => { const s = S(), U = T.TUNE, t = s.trade, pc = x => Math.round(x * 100) + '%'; return `<section><details id="how"><summary>How to play</summary><p class="soft">A prototype: the numbers may still change.</p><ul>
    <li>After ${t.rounds} rounds, whoever has the most coins, less debt, wins. Track is worth nothing then.</li>
    <li>First everybody builds in ${U.laps} short laps, in order, then backwards, then in order again. In round 1 the last player begins, and the start moves on by one player each round.</li>
    <li>Track costs 1 on plains, 3 into or out of mountains, 5 from mountain to mountain, 2 more over a river and 4 over a broad one. Start from any city, or from your own track. Nobody else can use your track or your ferries. Up to ${T.lanes(s)} players can have lines side by side on one stretch. Where your new track meets or follows a rival’s outside a city, you pay them ${U.cross} at each end of a stretch.</li>
    <li>After every round, people travel between all cities that are joined. They pay by the straight distance, whatever way they go, and the companies that carry them share it by length.</li>
    <li>They choose the trip that feels shortest. Detours, stops in cities on the way, a change of company, crowded trains and high fares make a trip feel longer. Faster trains make it feel ${pc(1 - U.faster)} shorter for each step, and a line gains regulars: ${pc(U.regular)} for each round since it was built, up to ${pc(U.regular * U.years)}. When a trip feels more than ${U.most} times the straight way, nobody goes.</li>
    <li>So a direct line can win a busy pair of cities from a rival whose trains stop on the way.</li>
    <li>A line that is full can have a second track, for the price of the first. It then holds ${U.double} times as many.</li>
    <li>Track costs ${pc(U.upkeep)} of its price in upkeep every round, double track twice that. You may take up track that does not pay, but get nothing back.</li>
    <li>Cities that are well served grow, up to ${U.limit} times. Each round some cities boom, most often badly served ones.</li>
    <li>From the first round, the bank lends ${T.loanSize(s)} once a turn, up to ${U.loans * T.loanSize(s)} in all. Interest is ${pc(U.interest)} a round.</li></ul></details></section>`; };
  const news = () => { const s = S(), t = s.trade; if (!t.last) return ''; return `<section><h2>Last round</h2><table><tr class="soft"><td></td><th scope="col">Fares</th><th scope="col">Upkeep</th></tr>${s.players.map((p, i) => `<tr style="--c:var(--p${i})"><th scope="row">${p.name}</th><td>${t.last.income[i]}</td><td>${t.last.upkeep[i]}</td></tr>`).join('')}</table><p class="soft">${t.booms?.length ? `Booming now: ${t.booms.map(city).join(', ')}.` : ''}</p></section>`; };

  // ---------- the board ----------
  const paint = v => {
    const s = S(), q = mine() && chosen(), t = {}; if (sel && mine()) { t[s.map.towns[sel.from].at] = 1; if (sel.to >= 0) t[s.map.towns[sel.to].at] = 1; }
    const x = { ...v, targets: t, routes: q?.way ? [[s.turn, q.way.path]] : null };
    if (traffic) { if (!drew || !shade) shade = flows().use; x.traffic = shade; } // not counted anew at every step of a stroke
    x.twice = s.trade.twice;
    if (mine() && v.hover >= 0 && s.map.t[v.hover] !== '~' && !erasing) x.hints = R.neighbours(s.map)[v.hover].filter(j => j >= 0 && !Solo.allowed(s.map, v.hover, j) && !s.lines[R.key(v.hover, j)]?.includes(s.turn) && !(s.lines[R.key(v.hover, j)]?.length >= T.lanes(s))).map(j => { const c = R.trackCost(s.map, v.hover, j); return { a: v.hover, b: j, c, ok: c <= s.players[s.turn].coins }; });
    return x;
  };
  function press(h) {
    if (!mine()) return; const s = S(); first = last = h.i; drew = false; before = null; port = -1;
    if (s.map.t[h.i] === '~') { last = -1; const by = hs => (s.map.ferries || []).map((_, i) => i).filter(i => s.map.ferries[i].path.some(x => hs.includes(x))), on = by([h.i]), all = on.length ? on : by(R.neighbours(s.map)[h.i].filter(x => x >= 0 && s.map.t[x] === '~')), free = all.filter(i => s.ferries[i] === undefined), f = free.length ? free : all; asked = null;
      if (free.length > 1) { asked = free; sel = null; say(free.length + ' ferries sail here: ' + free.map(i => s.map.ferries[i].name).join(', ') + '. Choose one in the panel.'); }
      else if (f.length) { const q = s.map.ferries[f[0]]; if (!free.length || a.act(() => T.ferry(S(), f[0]))) say(all.length > 1 && !free.length ? 'All ferries here are sold.' : q.name + (s.ferries[f[0]] === s.turn || free.length ? ' is yours.' : ' belongs to ' + s.players[s.ferries[f[0]]].name + '.')); } return a.paint(); } // lifting renders: twice would wipe the message
    asked = null; before = a.snap();
  }
  function drag(h) { // one stroke is one step of undo
    if (!mine() || last < 0 || !before) return; let err = '', done = 0; const s = S(), sea = s.map.t[h.i] === '~', ends = (f, x) => f.path[0] === x || f.path.at(-1) === x;
    if (port < 0 && sea && !erasing && s.map.ferries?.some(f => ends(f, last))) port = last;
    if (port >= 0) { // over the water from a port: the ferry is bought at the other one
      if (sea) return; const i = h.i === port ? -1 : s.map.ferries.findIndex(f => ends(f, port) && ends(f, h.i)); if (i < 0) { if (h.i === port) port = -1; return; }
      last = h.i; port = -1; const no = T.ferry(s, i); if (no) return say(no, true); if (!drew) { drew = true; a.push(before); } say(s.map.ferries[i].name + ' is yours. You have ' + s.players[s.turn].coins + ' coins left.'); return a.paint();
    }
    const hop = erasing || h.i === last ? -1 : s.map.ferries?.findIndex(f => f.path.length === 2 && ends(f, last) && ends(f, h.i)) ?? -1; // ports next to each other, where no track can cross
    if (hop >= 0 && Solo.allowed(s.map, last, h.i)) { const no = T.ferry(s, hop); if (no) return say(no, true); last = h.i; if (!drew) { drew = true; a.push(before); } say(s.map.ferries[hop].name + ' is yours. You have ' + s.players[s.turn].coins + ' coins left.'); return a.paint(); }
    while (last !== h.i) { const to = Solo.toward(s.map, last, h.i), own = s.lines[R.key(last, to)]?.includes(s.turn); if (erasing ? own : !own) { err = erasing ? T.erase(s, last, to) : T.draw(s, last, to); if (!err) done++; } last = err ? h.i : to; }
    if (err) say(err, true); else if (done) say('You have ' + s.players[s.turn].coins + ' coins left.'); if (done && !drew) { drew = true; a.push(before); } a.paint();
  }
  function lift() {
    const s = S(), h = first >= 0 && !drew && last === first && port < 0 ? first : -1, c = h < 0 ? -1 : T.facts(s.map).city[h]; if (drew) { drew = false; memo = { tip: 0 }; } first = last = -1; before = null; if (c < 0) { if (h >= 0 && mine() && from(h).length) { asked = from(h); sel = null; } return; }
    sel = !sel || sel.to >= 0 ? { from: c, to: -1 } : sel.from === c ? null : { from: sel.from, to: c };
  }

  const act = (fn, hard) => a.act(() => fn(S()), hard), withPlan = fn => { const q = chosen(); if (q?.way) return fn(q); };
  const DO = {
    tBorrow: () => act(T.borrow), tRepay: () => act(T.repay), tTrain: () => act(T.buyTrain), tFare: v => act(s => T.fare(s, +v)), tDirect: v => { sel = { ...sel, direct: !!v }; }, tDouble: v => { const x = crowded()[+v]; if (x) act(s => T.double(s, x.keys)); },
    tPick: v => { asked = null; const [from, to, d] = v.split(',').map(Number); sel = sel && sel.from === from && sel.to === to && !!sel.direct === !!d ? null : { from, to, direct: !!d }; },
    tDrop: () => { sel = null; asked = null; }, tFerry: v => { asked = null; if (act(s => T.ferry(s, +v))) say(S().map.ferries[+v].name + ' is yours.'); }, tErase: () => { erasing = !erasing; }, tTraffic: () => { traffic = !traffic; },
    tBuild: () => withPlan(q => act(s => T.build(s, q.way))),
    tEnd: () => { sel = null; asked = null; erasing = false; act(T.endTurn, true); }
  };
  const prompt = () => { const s = S(), p = s.players[s.turn]; if (T.over(s)) return s.players[s.winner].name + ' wins with ' + T.worth(s.players[s.winner]) + ' coins.'; if (p.bot) return p.name + ' is playing.'; return p.name + (erasing ? ': drag along your track to take it up.' : ': drag to build, or tap two cities to plan a line.'); };
  return { DO, paint, press, drag, lift, prompt, mine, reset: () => { sel = null; asked = null; erasing = false; }, parts: () => [scores(), turn(), ...(mine() ? list() : []), news(), chart()], how };
};
})(globalThis);
