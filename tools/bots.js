// robots de jeu : une partie complète, avec prises d'état (hook) pour les essais d'interface
const load = require('./load.js');
const pickr = (a, G) => a[Math.floor(G.rnd() * a.length)];
function bot1(x, style, verbose, hook) {
  const { G, A1, Num } = x;
  const S = G.S; const out = []; const T = () => (S.t / 60).toFixed(1).padStart(5);
  let last = 0, gaps = []; const mark = m => { const g = S.t - last; if (g > 100) gaps.push([(last/60).toFixed(1), Math.round(g), m]); last = S.t; if (verbose) out.push(`${T()} n${S.a1.night} ${m}`); };
  let tapAcc = 0, think = 0, dawnWait = 0, idle = 0;
  while (S.act === 1 && S.t < 3 * 3600) {
    const a = S.a1;
    G.tick(0.1); hook && hook(S);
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
function bot2(x, verbose, slow, hook) {
  const { G, A2, Num } = x;
  const S = G.S, a = S.a2, t0 = S.t; const out = []; let last = S.t; const gaps = [];
  const T = () => ((S.t - t0) / 60).toFixed(1).padStart(5);
  const mark = m => { if (S.t - last > 120) gaps.push([((last - t0) / 60).toFixed(1), Math.round(S.t - last), m]); last = S.t; if (verbose) out.push(`${T()} P ${Num.short(a.P)} K ${Num.short(a.K)} l ${Num.tiny(a.l)} (+${Num.tiny(a.rl || 0)}/s) p ${Math.round(a.p)} (+${(a.rp || 0).toFixed(1)}) H ${Num.short(a.H)} | ${m}`); };
  let acc = 0;
  const all = []; for (let i = 0; i < 5; i++) for (let j = i; j < 5; j++) for (let k = j; k < 5; k++) all.push('SDPAV'[i] + 'SDPAV'[j] + 'SDPAV'[k]);
  while (!a.last && S.t < 4 * 3600) {
    G.tick(0.2); hook && hook(S);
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
function bot3(x, verbose, style, hook) {
  const { G, A3, Num } = x;
  const S = G.S, a = S.a3, t0 = S.t; const out = []; const T = () => ((S.t - t0) / 60).toFixed(1).padStart(5);
  let acc = 0, evs = 0, pauses = 0, d53 = 0;
  const log = m => verbose && out.push(T() + ' ' + m);
  while (S.act === 3 && !S.goto && S.t < t0 + 3 * 3600) {
    G.tick(0.1); hook && hook(S);
    for (const e of G.q.splice(0)) { if (e.type === 'surface') { const l = e.data; log(`plongée ${a.dives} ${l.ok ? 'ok ' : 'RÉVEIL'} max ${l.max} T ${l.T.toFixed(0)} s échos +${l.ec} (perdu ${l.lost}) E ${l.E.toFixed(1)} -> C 1e${a.E.toFixed(1)} éc ${a.ec} m${a.m} ${JSON.stringify(a.up)}`); S.t += 12; } if (e.type === 'act') log('ACTE ' + e.data); if (e.type === 'fond') log('FOND'); }
    acc += 0.1; if (acc < 0.3) continue; acc = 0;
    if (a.phase === 'human' || (a.phase === 'fond' && a.fs === 1)) { A3.tap(); continue; }
    if (a.phase === 'surface' && S.got.dive) {
      if (a.C >= 9007199254740992 && !a.gros) { A3.tap(); if (S.got.t53 && !d53) { d53 = 1; log('2^53'); } }
      const id = S.vis.map(i => G.ideaById[i]).sort((x, y) => G.price(x).e - G.price(y).e).find(i => G.canBuy(i));
      if (id) { G.buyIdea(id.id); log('idée ' + id.nom); S.t += 4; continue; }
      const ups = ['berc', 'lest', 'corde'].filter(k => A3.upCost(k) <= a.ec).sort((x, y) => A3.upCost(x) - A3.upCost(y));
      if (ups.length) { A3.buyUp(ups[0]); S.t += 2; continue; }
      A3.startDive(false); continue;
    }
    const d = a.dive; if (!d) continue;
    if (d.h) { S.t += 30; A3.horlDone(); continue; }
    if (d.alt) { S.t += 2; pauses++; A3.alarm(d.stab > 60 && style !== 1 ? 1 : 0); continue; }
    if (d.ev) { S.t += 7; evs++; A3.choose(G.rnd() < 0.5 ? 0 : 1); continue; }
    if (d.st === 'up') continue;
    const climbCost = (() => { let c = 0; for (let k = d.k; k > 0; k--) c += A3.drain(k) * 1.6 * 0.45; return c; })();
    const next = A3.drain(d.k + 1) * 4 + A3.drain(Math.max(1, d.k)) * A3.downT();
    if (d.stab < climbCost + (style === 1 ? 20 : 10)) A3.setMove('up');
    else if (d.k > 0 && (d.at[d.k] || 0) < 10) A3.setMove('hold');
    else if (d.stab > climbCost + next + 6 && d.k < 12) A3.setMove('down');
    else if (d.stab > climbCost + 14) A3.setMove('hold');
    else A3.setMove('up');
  }
  return { t: (S.t - t0) / 60, dives: a.dives, out, evs, pauses, inf: a.C, E: a.E };
}
function bot4(x, hook) {
  const { G, A4 } = x, S = G.S, a = S.a4, t0 = S.t, T = () => '';
  let shown = 0; const console = { log() {} };
const sol = { h1: p => { p.b = 1; p.g[0].d = 1; }, h2: p => { p.b = 10; }, h3: p => { p.a = 2; p.b = -1; p.g[0].c = 2; p.g[0].d = 0; }, h4: p => { p.a = 3; p.b = 1; p.g[0].c = 3; p.g[0].d = -1; p.g[1].c = 3; p.g[1].d = 0; p.g[2].d = 1; }, h5: p => { p.card = 2; } };
const HO = ['h1', 'h2', 'h3', 'h4', 'h5'];
while (S.act === 4 && S.t < t0 + 3600) {
  G.tick(0.1); hook && hook(S); if (S.goto) break; while (shown < S.log.length) console.log(T(), S.log[shown++][0]);
  if (a.phase === 'inf') { if (G.rnd() < 0.1) A4.tap(); continue; }
  if (a.open) { const r0 = A4.check(); if (r0 && r0.ok) console.log('!! résolu sans rien faire', a.h); sol[HO[a.h]](a.p); S.t += 45; const r = A4.submit(); console.log(T(), 'hôtel', JSON.stringify(r)); continue; }
  const id = S.vis.map(i => G.ideaById[i]).find(i => G.canBuy(i)); if (id) { console.log(T(), 'IDÉE', id.nom); G.buyIdea(id.id); if (S.goto) break; continue; }
  if (a.phase === 'ord' && G.rnd() < 0.1) { if (a.can >= 3 && G.rnd() < 0.2) A4.addBus(2); else if (a.can >= 2 && G.rnd() < 0.3) A4.addBus(1); else A4.tap(); if (G.rnd() < 0.1) console.log(T(), A4.html()); }
  if (a.diag) { if (a.diag.stage === 'play') { const i = a.diag.flip.findIndex(x => !x); A4.flip(i); S.t += 0.6; } else if (a.diag.stage === 'found') { const r = A4.row(); if (a.diag.g.some(q => q.every((v, i) => v === r[i]))) console.log('!! diagonale fausse'); S.t += 4; A4.addRow(); } }
}
}
module.exports = { bot4, load, bot1, bot2, bot3 };
