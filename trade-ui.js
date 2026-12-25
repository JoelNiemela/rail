// The panel and the board input of the trade games (rules: trade.js). app.js hands over what they share: see `a` below.
(root => {
const T = root.Trade, R = root.Rail, Solo = root.Solo;
root.TradeUI = a => { // a: { S(), tip(), act(fn, hard), hist, before(snap), say, esc, btn, opts, render, paint, pct }
  const { esc, btn, say } = a, S = () => a.S(), mode = () => S().trade.mode, city = c => esc(S().map.towns[c].name), arrow = (x, y) => city(x) + ' → ' + city(y), M = () => T.MODE[mode()];
  let sel = null, erasing = false, traffic = true, last = -1, first = -1, before = null, drew = false, memo = { tip: 0 };
  const mine = () => !T.over(S()) && !S().players[S().turn].bot;
  const once = (k, fn) => { const s = S(), tip = a.tip(); if (memo.s !== s || memo.tip !== tip || memo.turn !== s.turn) memo = { s, tip, turn: s.turn }; return k in memo ? memo[k] : (memo[k] = fn()); }; // worked out once until something changes
  const flows = () => once('flows', () => T.MODE.passengers.flows(S())), ideas = () => once('ideas', () => T.ideas(S(), 10));
  const net = (F, i) => F.income[i] - F.upkeep[i];
  function chosen() { // what is picked, with the way there
    if (!sel || sel.to < 0) return null;
    return once('plan' + [sel.from, sel.to, sel.order], () => {
      const s = S(), o = sel.order && s.trade.orders?.find(o => o.id === sel.order); if (sel.order && (!o || o.by >= 0 && o.by !== s.turn)) return null;
      const w = T.plan(s, s.turn, sel.from, sel.to, true, mode() === 'orders' ? 1 : 3), q = { ...sel, way: w, o };
      if (w && mode() === 'market') q.pay = M().value(s, sel.from, sel.to); if (o) q.pay = o.pay;
      if (w && mode() === 'passengers') { const c = { ...s, lines: Object.fromEntries(Object.entries(s.lines).map(([k, L]) => [k, [...L]])), ferries: { ...s.ferries } }; for (const [x, y] of w.laid) (c.lines[R.key(x, y)] ||= []).push(s.turn); for (const i of w.ferries) c.ferries[i] = s.turn; q.more = net(M().flows(c), s.turn) - net(flows(), s.turn); }
      return q; });
  }

  // ---------- the panel ----------
  const scores = () => { const s = S(), t = s.trade; return `<section class="scores"><h2>${T.MODES[t.mode].name}, round ${s.round} <span class="soft">of ${t.rounds}</span></h2>${s.players.map((p, i) => `
    <div class="pl ${i === s.turn && !T.over(s) ? 'on' : ''}" style="--c:var(--p${i})"><i></i><span>${p.name}${p.bot ? ' <span class="soft">bot</span>' : ''}</span><span class="soft">${p.debt ? 'owes ' + p.debt : ''}${t.gains ? (p.debt ? ', ' : '') + (t.gains[i] < 0 ? '−' : '+') + Math.abs(t.gains[i]) + ' last round' : ''}</span><span><b>${p.coins}</b><span class="unit"> coins</span></span></div>`).join('')}</section>`; };
  function bank(p) {
    const s = S(), n = Math.min(T.loanSize(s), T.credit(s)), back = Math.min(T.loanSize(s), p.debt, p.coins);
    return `<div class="row">${n ? btn('tBorrow', 'Borrow ' + n) : ''}${back ? btn('tRepay', 'Pay back ' + back) : ''}${p.trains < T.TUNE.trains ? btn('tTrain', (mode() === 'passengers' ? 'Faster trains for ' : 'Buy a train for ') + T.trainPrice(s), T.trainPrice(s) > p.coins ? 'disabled' : '') : ''}</div>`;
  }
  function pickBox() {
    const s = S(), p = s.players[s.turn], q = chosen();
    if (sel && sel.to < 0) return `<div class="job"><b>${city(sel.from)}</b>${cityText(sel.from)}<p class="soft">Tap another city to plan a line there.</p>${btn('tDrop', 'Close')}</div>`;
    if (!q) return '';
    if (!q.way) return `<div class="job"><b>${arrow(q.from, q.to)}</b><p>No track can go all the way.</p>${btn('tDrop', 'Close')}</div>`;
    const w = q.way, ready = !w.build, trips = T.tripsLeft(s), poor = w.build > p.coins, short = w.build - p.coins, able = !!q.pay && (q.o || s.trade.cities?.[q.from].stock > 0), cost = [w.build ? `new track ${w.build}` : 'track is ready', w.fee ? `rent ${w.fee} to ${Object.keys(w.rent).map(i => s.players[i].name).join(' and ')} each trip` : ''].filter(Boolean).join(', '), up = t => t[0].toUpperCase() + t.slice(1);
    let h = `<div class="job"><b>${arrow(q.from, q.to)}</b><p>${q.pay ? `Pays <b>${q.pay}</b>${q.o ? '' : ' a load'}, ${cost}` : up(cost)}.${mode() === 'market' && !q.pay ? ` ${city(q.to)} does not buy what ${city(q.from)} makes${T.dist(s, q.from, q.to) > T.TUNE.market.far * s.trade.link ? ' from so far away' : ''}.` : ''}${mode() === 'market' && q.pay && !able ? ` ${city(q.from)} has nothing left this round.` : ''}</p>`;
    if (mode() === 'passengers') h += w.build ? `<p>Changes your income by about <b>${q.more >= 0 ? '+' : '−'}${Math.abs(q.more).toFixed(1)}</b> a round${q.more > .05 ? `, so it is paid for in ${Math.ceil(w.build / q.more)} round${w.build > q.more ? 's' : ''}` : ''}. ${s.trade.rounds - s.round + 1} rounds are left.</p>` : '<p>These cities are joined already.</p>';
    h += '<div class="row">';
    if (able && trips > 0 && !(q.o && q.o.by >= 0 && q.o.by !== s.turn)) h += btn('tRun', ready ? `Deliver, earn ${q.pay - w.fee}` : `Build and deliver, ${q.pay - w.fee - w.build >= 0 ? 'earn ' + (q.pay - w.fee - w.build) : 'costs ' + (w.build + w.fee - q.pay)}`, `class="go" ${poor ? 'disabled' : ''}`);
    if (w.build) h += btn('tBuild', 'Only build, for ' + w.build, poor ? 'disabled' : '').replace('Only build, for', mode() === 'passengers' || !able ? 'Build for' : 'Only build, for');
    if (q.o) h += q.o.by < 0 ? btn('tTake', 'Take the order') : btn('tBack', 'Give it back, pay ' + Math.ceil(q.o.base * T.TUNE.orders.back));
    return h + btn('tDrop', 'Close') + '</div>' + (poor ? `<p class="soft">You are ${short} short.${T.credit(s) >= short ? ' The bank would lend you that.' : ''}</p>` : able && trips < 1 ? '<p class="soft">Your trains have made their trips this turn.</p>' : '') + '</div>';
  }
  function cityText(c) {
    const s = S(), t = s.trade;
    if (t.mode === 'market') { const q = t.cities[c]; return `<p>Makes ${T.GOODS[q.makes].toLowerCase()}: ${q.stock} waiting. Buys ${q.wants.map((g, k) => `${T.GOODS[g].toLowerCase()} at ${a.pct(q.price[k])}`).join(' and ')} of the usual price. Size ${q.size}${q.size < T.TUNE.market.size ? `, grows once it has had both (${q.wants.filter((_, k) => q.got[k]).map(g => T.GOODS[g].toLowerCase()).join() || 'none'} so far)` : ''}.</p>`; }
    if (t.mode === 'orders') { const o = t.orders.filter(o => o.from === c || o.to === c); return o.length ? `<p>${o.length} order${o.length > 1 ? 's' : ''} here.</p>` : ''; }
    return `<p>Draws ${t.pull[c].toFixed(1)} times as many travellers as an ordinary small city.</p>`;
  }
  const row = (d, title, right, note, on) => `<button class="offer" data-do="tPick" data-v="${d}" aria-pressed="${!!on}"><span>${title}</span><b>${right}</b><span class="soft">${note}</span></button>`;
  function list() {
    const s = S(), t = s.trade, I = ideas(), is = x => sel && sel.from === x.from && sel.to === x.to && (sel.order || 0) === (x.order || 0), way = x => x.ready ? (x.way.fee ? `ready, rent ${x.way.fee}` : 'ready') : `new track ${x.way.build}${x.way.fee ? `, rent ${x.way.fee}` : ''}`;
    if (t.mode === 'orders') {
      const at = new Map(I.map(x => [x.order, x])), hold = [...t.orders].sort((x, y) => (y.by === s.turn) - (x.by === s.turn) || (x.by >= 0) - (y.by >= 0) || y.pay - x.pay);
      return `<section><h2>Orders</h2>${hold.map(o => { const x = at.get(o.id), other = o.by >= 0 && o.by !== s.turn; return other ? `<div class="offer taken" style="--c:var(--p${o.by})"><span>${arrow(o.from, o.to)}</span><b>${o.pay}</b><span class="soft">taken by ${s.players[o.by].name}</span></div>` : row([o.from, o.to, o.id], arrow(o.from, o.to), o.pay, `${o.by === s.turn ? 'yours, falling' : o.pay >= o.base * T.TUNE.orders.most ? 'at its highest' : 'rising'}; ${o.good.toLowerCase()}; ${x ? way(x) : 'no way there'}`, is({ from: o.from, to: o.to, order: o.id })); }).join('')}</section>`;
    }
    if (t.mode === 'market') { const seen = I.slice(0, 12); return `<section><h2>Good trades now</h2>${seen.map(x => row([x.from, x.to, 0], arrow(x.from, x.to), x.pay, `${x.good.toLowerCase()}; ${way(x)}`, is(x))).join('') || '<p class="soft">Nothing worth it is in reach.</p>'}<p class="soft">Tap any two cities on the board to plan another.</p></section>`; }
    return `<section><h2>Lines worth a look</h2>${I.slice(0, 8).map(x => row([x.from, x.to, 0], arrow(x.from, x.to), '+' + x.each.toFixed(1), `a round, roughly; new track ${x.way.build}`, is(x))).join('') || '<p class="soft">Nothing worth it is in reach.</p>'}<p class="soft">Tap any two cities on the board to plan another.</p></section>`;
  }
  const chart = () => { const s = S(), n = s.players[0].worth.length; if (n < 2) return ''; const all = s.players.flatMap(p => p.worth), lo = Math.min(0, ...all), hi = Math.max(1, ...all), x = i => 4 + i / (n - 1) * 292, y = v => 96 - (v - lo) / (hi - lo) * 90;
    return `<section><details id="tMoney" ${T.over(s) ? 'open' : ''}><summary>Money over time</summary><svg viewBox="0 0 300 100" role="img" aria-label="Coins less debt after each round, up to ${hi}" style="width:100%"><path d="M4 ${y(0)}H296" stroke="var(--rule)"/>${s.players.map((p, i) => `<polyline points="${p.worth.map((v, k) => x(k).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--p${i})" stroke-width="2.5"/>`).join('')}</svg><p class="soft">Coins less debt, after each round. The top is ${hi}.</p></details></section>`; };
  function turn() {
    const s = S(), t = s.trade, p = s.players[s.turn];
    if (T.over(s)) return `<section class="now"><h2>Game over</h2><p class="win">${s.players[s.winner].name} wins</p><p>${s.players.map((q, i) => [T.worth(q), `${q.name}: ${T.worth(q)}${t.mode === 'passengers' ? '' : `, ${q.won} loads, ${q.fees} in rent`}`]).sort((x, y) => y[0] - x[0]).map(x => x[1]).join('<br>')}</p>${btn('again', 'Play again', 'class="go"')}</section>`;
    if (p.bot) return `<section class="now"><h2>${p.name}’s turn</h2><p>${p.name} is playing.</p></section>`;
    let h = '';
    if (t.mode === 'passengers') { const F = flows(); h = `<p>If the round ended now: fares <b>${Math.round(F.income[s.turn])}</b>, upkeep <b>${Math.round(F.upkeep[s.turn])}</b>.${p.trains > 1 ? ` Your trains are ${p.trains - 1} step${p.trains > 2 ? 's' : ''} faster.` : ''}</p><div class="row" role="group" aria-label="Your fares">${['Low fares', 'Usual', 'High'].map((x, i) => btn('tFare', x, `data-v="${i}" aria-pressed="${p.fare === i}"`)).join('')}</div><div class="row">${btn('tErase', 'Take up track', `aria-pressed="${erasing}"`)}${btn('tTraffic', 'Show traffic', `aria-pressed="${traffic}"`)}</div>`; }
    else h = `<p><b>${T.tripsLeft(s)}</b> of ${p.trains} ${p.trains > 1 ? 'trips' : 'trip'} left this turn.</p>`;
    return `<section class="now"><h2>${p.name}’s turn</h2>${h}${bank(p)}${pickBox()}<div class="row">${btn('tEnd', 'End turn', sel ? '' : 'class="go"')}${a.hist().at(-1) && !a.hist().at(-1).hard ? btn('undo', 'Undo') : ''}</div></section>`;
  }
  const how = () => { const s = S(), U = T.TUNE, t = s.trade, m = t.mode, pc = x => Math.round(x * 100) + '%'; return `<section><details id="how"><summary>How to play</summary><p class="soft">A prototype: the numbers may still change.</p><ul>
    <li>After ${t.rounds} rounds, whoever has the most coins, less debt, wins. Track is worth nothing then.</li>
    <li>In your turn, build as much as you can pay for. Track costs 1 on plains, 3 into or out of mountains, 5 from mountain to mountain, 2 more over a river and 4 over a broad one. Start from any city, or from anybody’s track. A ferry has one owner.</li>
    ${m === 'orders' ? `<li>An order pays once, for a load carried all the way. Each train makes one trip a turn.</li><li>An order nobody has taken pays ${pc(U.orders.rise)} more every round, up to double, and goes away after ${U.orders.stay} rounds. Anybody may deliver it.</li><li>You may take up to ${U.orders.hold}. Only you can deliver them, but each loses ${pc(U.orders.drop)} a round. Giving one back costs ${pc(U.orders.back)}.</li>`
    : m === 'market' ? `<li>Each city makes one kind of goods and buys two. The labels on the board show what it makes and how many loads wait, then what it buys. A darker letter means a better price. This is made up for the game, not the real trade of these places.</li><li>A load pays more the further it goes, up to ${U.market.far} times the usual distance between neighbours. Each load sold cuts that price by ${pc(1 - U.market.drop)}. It climbs back by ${pc(U.market.rise)} a round.</li><li>A city that has had both goods it wants grows: it makes more and pays better.</li><li>Each train makes one trip a turn.</li>`
    : `<li>After every round, people travel between all cities that are joined, by the cheapest way over everybody’s track, and may change between companies. You get your fare for every length of your track they ride.</li><li>More people travel between busy cities and short distances. A detour or a high fare makes some stay at home, and may send them to a rival.</li><li>Faster trains make all your track count as ${pc(1 - U.passengers.faster)} shorter to travellers, at the same fare: more of them come, and some leave your rivals. You may buy that ${U.trains - 1} times. It costs more each time, and more for a larger network.</li><li>Track costs ${pc(U.passengers.upkeep)} of its price in upkeep every round. You may take up track that does not pay, but get nothing back.</li><li>Whoever starts later has a little more money to begin with.</li><li>Every ${U.passengers.boom} rounds some city becomes busier.</li>`}
    ${m === 'passengers' ? '' : `<li>Over a rival’s track you pay ${pc(U.rent)} of its length in rent. The rent goes to its owner.</li>`}
    <li>The bank lends up to ${U.loans * T.loanSize(s)}. Interest is ${pc(U.interest)} a round.</li></ul></details></section>`; };
  const news = () => { const s = S(), t = s.trade; if (t.mode !== 'passengers' || !t.last) return ''; return `<section><h2>Last round</h2><table><tr class="soft"><td></td><th scope="col">Fares</th><th scope="col">Upkeep</th></tr>${s.players.map((p, i) => `<tr style="--c:var(--p${i})"><th scope="row">${p.name}</th><td>${t.last.income[i]}</td><td>${t.last.upkeep[i]}</td></tr>`).join('')}</table><p class="soft">${a.pct(t.last.served)} of all travel in the country went by train.${t.boom >= 0 ? ` ${city(t.boom)} is the latest city to become busier.` : ''}</p></section>`; };

  // ---------- the board ----------
  const paint = v => {
    const s = S(), q = mine() && chosen(), t = {}; if (sel && mine()) { t[s.map.towns[sel.from].at] = 1; if (sel.to >= 0) t[s.map.towns[sel.to].at] = 1; }
    const x = { ...v, targets: t, routes: q?.way ? [[s.turn, q.way.path]] : null };
    if (mode() === 'passengers' && traffic) x.traffic = flows().use;
    if (mode() === 'market') x.goods = once('goods', () => s.trade.cities.map((c, i) => ({ at: s.map.towns[i].at, makes: T.GOODS[c.makes][0], stock: c.stock, wants: c.wants.map((g, k) => [T.GOODS[g][0], Math.min(1, Math.max(0, (c.price[k] - .4) / .8))]) })));
    if (mine() && v.hover >= 0 && s.map.t[v.hover] !== '~' && !erasing) x.hints = R.neighbours(s.map)[v.hover].filter(j => j >= 0 && !Solo.allowed(s.map, v.hover, j) && !s.lines[R.key(v.hover, j)]?.includes(s.turn)).map(j => { const c = R.trackCost(s.map, v.hover, j); return { a: v.hover, b: j, c, ok: c <= s.players[s.turn].coins }; });
    return x;
  };
  function press(h) {
    if (!mine()) return; const s = S(); first = last = h.i; drew = false; before = null;
    if (s.map.t[h.i] === '~') { last = -1; const f = (s.map.ferries || []).map((_, i) => i).filter(i => s.map.ferries[i].path.includes(h.i)); if (f.length > 1) say('Several ferries sail here. Tap nearer one of the ports.', true); else if (f.length) { const q = s.map.ferries[f[0]]; if (s.ferries[f[0]] === undefined && !a.act(() => T.ferry(S(), f[0]))) return a.render(); say(q.name + (s.ferries[f[0]] === s.turn ? ' is yours.' : ' belongs to ' + s.players[s.ferries[f[0]]].name + '.')); } return a.render(); }
    before = a.snap();
  }
  function drag(h) { // one stroke is one step of undo
    if (!mine() || last < 0 || !before) return; let err = '', done = 0; const s = S();
    while (last !== h.i) { const to = Solo.toward(s.map, last, h.i), own = s.lines[R.key(last, to)]?.includes(s.turn); if (erasing ? own : !own) { err = erasing ? T.erase(s, last, to) : T.draw(s, last, to); if (!err) done++; } last = err ? h.i : to; }
    if (err) say(err, true); else if (done) say('You have ' + s.players[s.turn].coins + ' coins left.'); if (done && !drew) { drew = true; a.push(before); } a.paint();
  }
  function lift() {
    const s = S(), c = first >= 0 && !drew && last === first ? T.facts(s.map).city[first] : -1; first = last = -1; before = null; if (c < 0) return;
    sel = !sel || sel.to >= 0 ? { from: c, to: -1 } : sel.from === c ? null : { from: sel.from, to: c };
  }

  const act = (fn, hard) => a.act(() => fn(S()), hard), withPlan = fn => { const q = chosen(); if (q?.way) return fn(q); };
  const DO = {
    tBorrow: () => act(T.borrow), tRepay: () => act(T.repay), tTrain: () => act(T.buyTrain), tFare: v => act(s => T.MODE.passengers.fare(s, +v)),
    tPick: v => { const [from, to, order] = v.split(',').map(Number); sel = sel && sel.from === from && sel.to === to && (sel.order || 0) === order ? null : { from, to, ...(order && { order }) }; },
    tDrop: () => { sel = null; }, tErase: () => { erasing = !erasing; }, tTraffic: () => { traffic = !traffic; },
    tBuild: () => withPlan(q => act(s => T.build(s, q.way))), tTake: () => act(s => T.MODE.orders.take(s, sel.order)), tBack: () => act(s => T.MODE.orders.giveBack(s, sel.order)),
    tRun: () => withPlan(q => { const c = S().players[S().turn].coins; if (act(s => (q.way.build ? T.build(s, q.way) : '') || T.MODE[s.trade.mode].run(s, q))) { const d = S().players[S().turn].coins - c; say(arrowText(q) + ' delivered. You have ' + Math.abs(d) + (d < 0 ? ' less' : ' more') + ' than before.'); if (q.order) sel = null; } }),
    tEnd: () => { sel = null; erasing = false; act(T.endTurn, true); }
  };
  const arrowText = q => S().map.towns[q.from].name + ' to ' + S().map.towns[q.to].name;
  const prompt = () => { const s = S(), p = s.players[s.turn]; if (T.over(s)) return s.players[s.winner].name + ' wins with ' + T.worth(s.players[s.winner]) + ' coins.'; if (p.bot) return p.name + ' is playing.'; return p.name + (erasing ? ': drag along your track to take it up.' : ': drag to build, or tap two cities to plan a line.'); };
  return { DO, paint, press, drag, lift, prompt, mine, reset: () => { sel = null; erasing = false; }, parts: () => [scores(), turn(), mine() ? list() : '', news(), chart()], how };
};
})(globalThis);
