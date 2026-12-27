const load = require('./load.js');
function run(seed, verbose, slow = 1) {
  const { G, A2, Num } = load(seed);
  G.start(); G.S.a1.pens = 1000; G.S.a1.total = 1.2e9; G.S.legacy = { sheep: 1.2e9, min: 1e9, dogs: 80, nights: 9 };
  G.toAct(2); const S = G.S, a = S.a2, t0 = S.t; const out = []; let last = S.t; const gaps = [];
  const T = () => ((S.t - t0) / 60).toFixed(1).padStart(5);
  const mark = m => { if (S.t - last > 120) gaps.push([((last - t0) / 60).toFixed(1), Math.round(S.t - last), m]); last = S.t; if (verbose) out.push(`${T()} P ${Num.short(a.P)} K ${Num.short(a.K)} l ${Num.tiny(a.l)} (+${Num.tiny(a.rl || 0)}/s) p ${Math.round(a.p)} (+${(a.rp || 0).toFixed(1)}) H ${Num.short(a.H)} | ${m}`); };
  let acc = 0;
  const all = []; for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) for (let k = j; k < 5; k++) all.push('SDPAV'[i] + 'SDPAV'[j] + 'SDPAV'[k]);
  while (!a.last && S.t < 4 * 3600) {
    G.tick(0.2);
    for (const e of G.q.splice(0)) if (['reveal', 'watch', 'watchdone', 'last'].includes(e.type)) mark(e.type + ' ' + e.data);
    if (a.intro) continue;
    acc += 0.2; if (acc < slow) continue; acc = 0;
    const id = S.vis.map(i => G.ideaById[i]).find(i => G.canBuy(i));
    if (id) { G.buyIdea(id.id); mark('idée ' + id.nom); continue; }
    if (a.l > A2.packCost() * 1.5 && A2.buyPack()) { const p = a.posts; const k = ['r', 'a', 't'].sort((x, y) => p[x] - p[y])[0]; A2.post(k, 1); continue; }
    if (S.got.tonte && a.posts.t === 0) A2.post('t', 1), A2.post('t', 1);
    if (a.wolf === 1 && a.posts.g === 0 && !(a.open && A2.cur().id === 'loup')) A2.post('g', 1);
    const avail = all.filter(k => [...k].every(c => 'SDPAV'.indexOf(c) < a.threads));
    const W = A2.cur();
    if (a.slots) {
      const nk = avail.filter(k => !a.known[k]);
      const reserve = S.vis.map(i => G.price(G.ideaById[i])).some(c => c.l && c.l < a.l * 3);
      if (nk.length && a.l > A2.weaveCost() * (reserve ? 6 : 1.2)) { A2.weave(pickr(nk, G)); mark('rêve ' + a.order.length); }
      // programme : meilleure combinaison gloutonne
      const kn = Object.keys(a.known);
      if (!(a.open && ['infirmiere', 'dev'].includes(W.id))) {
        const cand = [];
        for (let t = 0; t < 40; t++) { const pr = []; for (let i = 0; i < a.slots; i++) pr.push(pickr(kn, G)); cand.push(pr); }
        if (kn.length) { const sc = pr => { const ef = A2.effects(pr); return A2.q(ef) * (1 + .22 * ef.e.P) * (1 + .22 * ef.e.D); }; cand.push(a.prog.length === a.slots ? a.prog : cand[0]); cand.sort((x, y) => sc(y) - sc(x)); a.prog = cand[0].slice(); }
      } else if (W.id === 'infirmiere') { const c = kn.filter(k => !k.includes('P')); if (c.length) a.prog = [c[0]]; }
      else if (W.id === 'dev') a.prog = [kn[0], kn[0]];
      if (a.open && W.id === 'critique') a.prog = [];
    }
    if (a.open && W) {
      if (W.id === 'loup') { while (a.posts.g > 0) A2.post('g', -1); }
      if ((W.type === 'mm' || W.type === 'non') && !a.wait && a.l > A2.sendCost()) {
        const hist = W.lag ? a.hist.filter(h => h[1] != null) : a.hist;
        const c = avail.filter(k => W.type === 'non' || (hist.every(h => A2.common(h[0], k) === h[1]) && !(a.pend === k)));
        if (c.length) A2.send(pickr(c, G));
      }
    } else if (A2.freePacks() > 0) A2.post('a', 1);
  }
  return { t: (S.t - t0) / 60, P: a.P, out, gaps, known: a.order.length, M: a.M };
}
const pickr = (a, G) => a[Math.floor(G.rnd() * a.length)];
if (process.argv[2] === 'v') { const r = run(1, true); console.log(r.out.join('\n')); console.log(r.gaps); }
else for (let s = 1; s <= 4; s++) { const r = run(s, false, s > 2 ? 5 : 1); console.log(s, r.t.toFixed(1), 'min P', r.P.toExponential(2), 'rêves', r.known, 'M', r.M, JSON.stringify(r.gaps)); }
