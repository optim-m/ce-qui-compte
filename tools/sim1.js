const load = require('./load.js');
function run(seed, style, verbose) {
  const { G, A1, Num } = load(seed);
  G.start();
  const S = G.S; const out = []; const T = () => (S.t / 60).toFixed(1).padStart(5);
  let last = 0, gaps = []; const mark = m => { const g = S.t - last; if (g > 100) gaps.push([(last/60).toFixed(1), Math.round(g), m]); last = S.t; if (verbose) out.push(`${T()} n${S.a1.night} ${m}`); };
  let tapAcc = 0, think = 0, dawnWait = 0, idle = 0;
  while (S.act === 1 && S.t < 3 * 3600) {
    const a = S.a1;
    G.tick(0.1);
    for (const e of G.q.splice(0)) if (['reveal', 'tier', 'tierdone'].includes(e.type)) mark(e.type + ' ' + e.data);
    if (a.phase === 'dawn') {
      dawnWait += 0.1; if (dawnWait > 8) { dawnWait = 0; S.t += 8;
        if (verbose) out.push(`${T()} --- fin nuit ${a.night} total ${Num.short(a.total)} min ${Num.short(a.min)} pic ${Num.short(a.peak)}/${A1.cap()} chiens ${a.dogs} berg ${a.shep} fcap ${Num.tiny(A1.fcap())} fsup ${Num.tiny(A1.fsup())} fm ${a.fm.toFixed(1)} V ${a.V} cap ${a.cap}`);
        A1.nextNight(style === 'opt' ? ['question', 'compte'] : ['compte', 'chanson']); }
      continue;
    }
    // tape
    const rate = S.t < 120 ? 3 : (a.dogs < 8 ? 1.5 : 0.25);
    tapAcc += rate * 0.1; while (tapAcc >= 1) { tapAcc--; A1.tap(); }
    if (a.dream && G.rnd() < 0.02) A1.catchDream();
    idle += 0.1; if (idle < 0.7) continue; idle = 0;
    // cadran : veut des pensées si idée visible hors de prix en pensées
    const vis = S.vis.map(i => G.ideaById[i]).filter(i => G.price(i).p);
    const needP = vis.some(i => G.price(i).p > a.pens);
    const wantD = needP ? 0.55 : 0.95;
    if (G.has('metro')) a.set = needP ? 0.6 : 1;
    else if (G.has('cadence')) a.cad = needP ? a.breath - 12 : a.breath;
    if (A1.calcReady() && a.clock > 100) A1.calcDone(G.rnd() < 0.55 ? 0 : 3);
    const id = S.vis.map(i => G.ideaById[i]).filter(i => G.canBuy(i)).sort((x, y) => (G.price(x).p || 0) - (G.price(y).p || 0))[0];
    if (id) { G.buyIdea(id.id); mark('idée ' + id.nom); if (id.id === 'passer') { mark('FIN'); break; } continue; }
    // achats
    if (S.got.dogs) {
      const opts = [];
      const T1 = A1.TIERS[a.tier];
      if (S.got.tiers && T1 && (a.tier === 0 || a.path >= A1.TIERS[a.tier - 1].cap * 0.99)) opts.push([T1.cost, () => { if (A1.buyTier()) mark('PALIER ' + a.tier); }, 0.5]);
      const F = Math.min(A1.fcap(), A1.fsup()), need = a.tier ? A1.cap() + 1 : 1.5;
      if (F < need * 1.02) {
        if (A1.fcap() <= A1.fsup() || !S.got.sup) { opts.push([A1.dogCost() / 0.25, () => A1.buyDog(), 1, A1.dogCost()]); if (G.has('berger')) opts.push([A1.shepCost() / 10, () => A1.buyShep(), 1, A1.shepCost()]); }
        else { opts.push([A1.flockCost(), () => A1.buyFlock(), 1]); opts.push([A1.tripCost(), () => A1.buyTrip(), 1]); }
      }
      if (a.offer && a.offer.cost < a.min * 0.6) A1.buyOffer();
      opts.sort((x, y) => x[0] - y[0]);
      for (const o of opts) if (o[1]() ) break;
    }
  }
  return { t: S.t / 60, total: S.a1.total, nights: S.a1.night, out, gaps, ideas: Object.keys(S.got).length, left: S.vis, stars: S.a1.stars };
}
const v = process.argv[2] === 'v';
if (v) { const r = run(1, 'my', true); console.log(r.out.join('\n')); console.log(r.gaps); }
else for (let s = 1; s <= 6; s++) { const r = run(s, s % 2 ? 'my' : 'opt'); console.log(s, r.t.toFixed(1), 'min', r.total.toExponential(2), 'nuits', r.nights, 'étoiles', r.stars, 'trous', JSON.stringify(r.gaps)); }
