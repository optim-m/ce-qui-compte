const load = require('./load.js');
function run(seed, verbose, style = 0) {
  const { G, A3, Num } = load(seed);
  G.start(); G.S.legacy = {}; G.toAct(3); const S = G.S, a = S.a3, t0 = S.t; const out = []; const T = () => ((S.t - t0) / 60).toFixed(1).padStart(5);
  let acc = 0, evs = 0, pauses = 0, d53 = 0;
  const log = m => verbose && out.push(T() + ' ' + m);
  G.fx.toact4 = () => { S.act = 4; };
  while (S.act === 3 && S.t < t0 + 3 * 3600) {
    try { G.tick(0.1); } catch (e) { if (S.act === 4) break; throw e; }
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
if (process.argv[2] === 'v') { const r = run(1, true); console.log(r.out.slice(0, 90).join('\n')); console.log(r.evs, r.pauses, r.inf); }
else for (let s = 1; s <= 6; s++) { const r = run(s, false, s % 2); console.log(s, r.t.toFixed(1), 'min', r.dives, 'plongées', r.evs, 'évts', r.pauses, 'réveils', r.inf); }
