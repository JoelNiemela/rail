// Bots think in a worker beside the page, so that the page never waits for them. This file is both sides: the page asks, the worker answers.
// It holds no rules: a job only calls R.botStep, or in Passengers what trade.js has for it. Load it before engine.js (see `source`). Where there is no worker, the same jobs run on the page, in pieces.
(function think(root) {
const now = () => performance.now(), FILES = ['engine.js', 'bot-styles.js', 'bots.js', 'solo.js', 'trade.js'];

// ---------- jobs: each is a function that goes on until a time, and says whether it is done ----------
const JOBS = {
  trade: S => () => { root.Trade.botTurn(S); return true; }, // a whole turn in Passengers
  ideas: S => () => { S.found = root.Trade.ideas(S, 10); return true; }, // lines worth a look, for a person
  step: S => () => { root.Rail.botStep(S); return true; },
  turn: S => { const t = S.turn, r = S.round, home = S.phase === 'home'; let k = 0;
    return end => { for (;;) { root.Rail.botStep(S); if (k++ >= 400 || S.phase === 'over' || S.turn !== t || S.round !== r || (S.phase === 'home') !== home) return true; if (now() > end) return false; } }; },
  game: S => { const to = S.extra ? S.ran + S.rules.buildEvery : Infinity; let k = 0;
    return end => { while (S.phase !== 'over' && S.ran < to && k++ < 40000) { root.Rail.botStep(S); if (now() > end) return false; } return true; }; },
  sim: (o, map) => { // o: { n games, p seats, rules } and what came of them, in the same object
    const R = root.Rail, K = R.BOTS.length, gcd = (a, b) => b ? gcd(b, a % b) : a, steps = R.BOTS.map((_, i) => i).filter(i => gcd(i, K) === 1);
    const kind = seat => (o.done + seat * steps[Math.floor(o.done / K) % steps.length]) % K; // every kind of bot takes every seat equally often, and meets every other
    let g = null;
    return end => {
      while (o.done < o.n) {
        g ||= R.newGame(map, { bots: o.wins.map((_, i) => R.BOTS[kind(i)].id), seed: 1000 + o.done, rules: o.rules });
        while (g.phase !== 'over') { R.botStep(g); if (now() > end) break; }
        if (g.phase !== 'over') return false;
        for (let i = 0; i < o.p; i++) { const w = o.kinds[kind(i)]; w[0]++; if (i === g.winner) w[1]++; }
        o.done++; o.rounds += g.round; o.wins[g.winner]++;
        for (const q of g.players) { o.del += q.won; o.fees += q.fees; }
        for (const k in g.use) o.heat[k] = (o.heat[k] || 0) + g.use[k];
        g = null; if (now() > end) break;
      }
      return o.done >= o.n;
    };
  }
};

// ---------- the answering side ----------
// A question is { id, kind, j, map }: j is the state without its map, as text, and the map comes only when it is another one. A newer question ends an older one.
function side(post) {
  let cur = 0, map = null, kept = null; // the state last answered with: usually the next question is about it, and what the engine remembers of it still holds
  return q => {
    cur = q.id; if (q.map) map = q.map; if (!q.kind) return;
    let job, S, told = now(); const sim = q.kind === 'sim';
    const work = () => {
      if (cur !== q.id) return;
      try {
        if (!job) { S = kept?.j === q.j ? kept.S : sim ? JSON.parse(q.j) : { ...JSON.parse(q.j), map }; kept = null; job = JOBS[q.kind](S, map); }
        const done = job(now() + 40);
        if (sim) { S.on = !done; if (done || now() - told > 600) { told = now(); post({ id: q.id, j: JSON.stringify(S) }); } }
        else if (done) { const { map: _, ...rest } = S; kept = { S, j: JSON.stringify(rest) }; post({ id: q.id, j: kept.j }); }
        if (!done) setTimeout(work, 0);
      } catch (x) { post({ id: q.id, error: x.message }); }
    };
    work();
  };
}

// ---------- the asking side ----------
// Opened from disk, Chrome lets no worker load a file, and no page read one. But a script that sets a property can be asked for by its setter, text and all.
const source = {};
function listen(o, name, then) {
  Object.defineProperty(o, name, { configurable: true, enumerable: true, get: () => undefined, set: function set(v) {
    try { source[name] = String(set.caller); } catch {}
    Object.defineProperty(o, name, { value: v, writable: true, configurable: true, enumerable: true }); then?.(v);
  } });
}
function hire() {
  if (root.location.protocol !== 'file:') return new Worker('think.js');
  const s = [source.Rail, source.STYLES, source.botStep, source.Solo, source.Trade]; if (!s.every(x => /^\(?root\)? *=>/.test(x))) return null;
  return new Worker(URL.createObjectURL(new Blob([...s, think].map(f => '(' + f + ')(globalThis);\n'), { type: 'text/javascript' })));
}
function desk() { // one worker, hired at the first question, and the question it is at
  let w, id = 0, map = null, open = null;
  const heard = a => { if (a.id !== open?.id) return; const { then } = open; if (a.error || open.kind !== 'sim') open = null; then(a.j, a.error); };
  const here = () => { const f = side(heard); return { postMessage: q => { setTimeout(f, 20, q); }, page: true }; }; // on the page, after it has been drawn
  const send = () => { const { then, map: m, ...q } = open; w.postMessage(m === map ? q : { ...q, map: m }); map = m; };
  const start = () => {
    try { w = hire(); } catch { w = null; } if (!w) { w = here(); return; }
    w.onmessage = e => heard(e.data);
    w.onerror = e => { e.preventDefault(); if (w.page) return; w.terminate(); w = here(); map = null; if (open) send(); };
  };
  return {
    ask(kind, j, m, then) { if (!w) start(); open = { id: ++id, kind, j, map: m, then }; send(); }, // then(j, error)
    stop() { if (!open) return; open = null; w.postMessage({ id: ++id }); },
    get where() { return !w ? '' : w.page ? 'page' : 'worker'; }
  };
}

if (root.document) { root.Think = { bots: desk(), sims: desk(), ideas: desk() }; if (root.location.protocol === 'file:') listen(root, 'Rail', R => { listen(R, 'STYLES'); listen(R, 'botStep'); }), listen(root, 'Solo'), listen(root, 'Trade'); }
else if (root.importScripts) { if (!root.Rail) root.importScripts(...FILES); root.onmessage = (f => e => f(e.data))(side(a => root.postMessage(a))); }
else root.Think = { side };
})(globalThis);
