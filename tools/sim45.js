const load = require('./load.js');
const { G, A4, A5, Num } = load(3);
G.start(); G.S.legacy = {}; G.toAct(4); const S = G.S, a = S.a4; let t0 = S.t; const T = () => ((S.t - t0) / 60).toFixed(1);
const sol = { h1: p => { p.b = 1; p.g[0].d = 1; }, h2: p => { p.b = 10; }, h3: p => { p.a = 2; p.b = -1; p.g[0].c = 2; p.g[0].d = 0; }, h4: p => { p.a = 3; p.b = 1; p.g[0].c = 3; p.g[0].d = -1; p.g[1].c = 3; p.g[1].d = 0; p.g[2].d = 1; }, h5: p => { p.card = 2; } };
const HO = ['h1', 'h2', 'h3', 'h4', 'h5'];
let shown = 0;
while (S.act === 4 && S.t < t0 + 3600) {
  G.tick(0.1); if (S.goto) { G.toAct(S.goto); break; } while (shown < S.log.length) console.log(T(), S.log[shown++][0]);
  if (a.phase === 'inf') { if (G.rnd() < 0.1) A4.tap(); continue; }
  if (a.open) { const r0 = A4.check(); if (r0 && r0.ok) console.log('!! résolu sans rien faire', a.h); sol[HO[a.h]](a.p); S.t += 45; const r = A4.submit(); console.log(T(), 'hôtel', JSON.stringify(r)); continue; }
  const id = S.vis.map(i => G.ideaById[i]).find(i => G.canBuy(i)); if (id) { console.log(T(), 'IDÉE', id.nom); G.buyIdea(id.id); if (S.goto) G.toAct(S.goto); if (S.act !== 4) break; continue; }
  if (a.phase === 'ord' && G.rnd() < 0.1) { if (a.can >= 3 && G.rnd() < 0.2) A4.addBus(2); else if (a.can >= 2 && G.rnd() < 0.3) A4.addBus(1); else A4.tap(); if (G.rnd() < 0.1) console.log(T(), A4.html()); }
  if (a.diag) { if (a.diag.stage === 'play') { const i = a.diag.flip.findIndex(x => !x); A4.flip(i); S.t += 0.6; } else if (a.diag.stage === 'found') { const r = A4.row(); if (a.diag.g.some(q => q.every((v, i) => v === r[i]))) console.log('!! diagonale fausse'); S.t += 4; A4.addRow(); } }
}
const b = S.a5; t0 = S.t; let now = 1e6, one = 0;
while (b.phase !== 'end' && S.t < t0 + 3600) {
  G.tick(0.1); now += 100; while (shown < S.log.length) console.log(T(), S.log[shown++][0]);
  if (b.phase === 'down') { if (b.ask) A5.answer(b.ask === 'exp' ? 1000 : 1e9); else if (G.rnd() < 0.03) { A5.stepDown(); console.log(T(), A5.html()); } }
  if (b.phase === 'fall' && G.rnd() < 0.1) console.log(T(), A5.html());
  if (b.phase === 'zero' && b.z > 80) console.log('compteur touché', A5.touchCounter());
  if (b.phase === 'ready') { A5.begin(now); console.log(T(), 'minute'); }
  if (b.phase === 'minute') { if (now - b.last > 30000 && !one) { one = 1; console.log('poke', A5.poke(now), b.n); } A5.watch(now); }
}
console.log(T(), b.phase, b.n, G.S.ng.done);
const enc = G.encode(S), dec = G.decode(enc); console.log('sauvegarde', enc.length, G.valid(dec), dec.a3);
A5.again('plume'); console.log(G.S.act, G.S.gen, G.S.a1.V);
