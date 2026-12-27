// non-régression des défauts trouvés à la relecture (logique pure)
const load = require('./load.js'), fs = require('fs'); const st = JSON.parse(fs.readFileSync(__dirname + '/../build/etats.json'));
let ok = 0, ko = 0; const T = (n, v, d) => { if (v) ok++; else { ko++; console.log('KO', n, d); } };
const X = k => { const x = load(7); x.G.S = x.G.decode(st[k]); return x; };
{ const x = load(1), f = x.Num.short; T('999 M', f(999996000) === '999\u00a0millions', f(999996000)); T('999 Md', /^999/.test(f(999.996e9)), f(999.996e9)); T('1 Md', /^1\u00a0milliard$/.test(f(1e9)), f(1e9)); }
// joueur passif : jamais bloqué
{ const x = load(3), { G, A1 } = x; G.start(null); let t = 0; const S = () => G.S; while (S().act === 1 && !S().goto && t < 3600 * 4) { G.tick(0.25); t += 0.25; if (t % 1 === 0) { const a = S().a1; if (a.phase === 'dawn') { A1.nextNight(a.kmax ? ['chemin', 'question'].slice(0, a.kmax) : []); continue; } if (t < 400 || a.dogs < 4) A1.tap(); for (const i of [...S().vis]) if (i !== 'calc' || 1) G.buyIdea(i); if (!A1.buyTier()) { if (A1.fcap() < A1.fsup()) { G.has('berger') && A1.buyShep(); if (a.dogs < 60) A1.buyDog(); } else { A1.flockCost() < A1.tripCost() ? A1.buyFlock() : A1.buyTrip(); } } a.set = 0.8; } } T('joueur passif', S().goto === 2, t / 60 + ' min nuit ' + S().a1.night + ' ' + S().a1.path); console.log('passif', (t / 60).toFixed(0), 'min, nuit', S().a1.night); }
// changement d'heure
// absence continue
for (const k of ['2c', '2w_loup']) if (st[k]) { const g = s => { const { G, A2 } = X(k); const l = G.S.a2.l; G.away(s); return G.S.a2.l - l; }; const a = g(590), b = g(610), c = g(1200); T('absence ' + k, b >= a * 0.98 && c >= b * 0.98, [a, b, c]); }
{ const g = s => { const { G } = X('1f'); const l = G.S.a1.total; const r = G.away(s); return G.S.a1.total - l; }; T('absence I', g(610) >= g(590), [g(590), g(610)]); }
// prix de la laine
{ const { G, A2 } = X('2c'); G.tick(0.1); const a = G.S.a2, c0 = A2.weaveCost(); a.posts.g += a.posts.t; a.posts.t = 0; G.tick(0.1); T('prix de la laine', A2.weaveCost() > c0 * 0.9, [c0, A2.weaveCost()]); }
// loup pendant l'absence
{ const { G, A2 } = X('2w_loup'); const g = G.S.a2.gate; G.away(900); T('loup, absence', G.S.a2.gate === g, G.S.a2.gate); }
// nouvelle partie avec quatre chiens
{ const { G, A1, A5 } = X('5r'); A5.again('chiens'); for (let i = 0; i < 30; i++) G.tick(0.1); T('quatre chiens', !G.S.got.pens && G.S.log[0][0].startsWith('23 h 47'), JSON.stringify(G.S.log)); }
// plongées
{ const { G, A3 } = X('3k'); const a = G.S.a3; if (a.dive) A3.surface(true); a.start = 0; a.pol = { t: 8, s: 0, z: 0 }; let s = 0, n = 60; for (let i = 0; i < n; i++) { A3.startDive(true); let q = 0; while (a.dive && q++ < 9999) G.tick(0.1); if (!a.last.ok) s++; } T('scaphandrier à 0 %', s < n / 2, s + '/' + n); a.pol.s = 15; s = 0; for (let i = 0; i < n; i++) { A3.startDive(true); let q = 0; while (a.dive && q++ < 9999) G.tick(0.1); if (!a.last.ok) s++; } T('scaphandrier à 15 %', s <= 2, s + '/' + n); console.log('échos auto', a.last.ec, 'étage', a.last.max);
  A3.startDive(); const d = a.dive; d.al = 999; d.k = 5; d.stab = 100; A3.setMove('up'); for (let i = 0; i < 14; i++) G.tick(0.1); A3.setMove('down'); T('demi-tour', d.mv === 0, d.mv); }
{ const { G, A3 } = X('3k'); const a = G.S.a3; if (a.dive) A3.surface(true); a.start = 0; a.metH = 1; let n5 = 0, v5 = 0, bad = 0; for (let i = 0; i < 80; i++) { A3.startDive(); const d = a.dive; for (let k = 1; k <= 11 && a.dive; k++) { d.stab = 100; A3.arrive(k); if (k === 5) { v5++; if (d.ev) n5++; } if (d.ev) { const k0 = d.k; const b = i % 2; A3.choose(b); if (d.k !== k0) k = d.k; } } if (a.dive) A3.surface(true); } T('étage −5', n5 === v5, n5 + '/' + v5); }
{ const { G, A3 } = X('3k'); const src = fs.readFileSync(__dirname + '/../src/act3.js', 'utf8'); T('évènements bornés', /<= 11\);/.test(src)); }
// ordinal
{ const { G, A4 } = X('4o'); const a = G.S.a4; a.c = [3, 5, 2, 0]; T('ordinal', A4.lire() === 'oméga au carré fois 2 plus oméga fois 5 plus 3', A4.lire()); }
// texte importé
{ const { G } = X('4h1'); const s = G.decode(JSON.stringify({ x: '<img src=x onerror=1>' })); T('balises', !/</.test(s.x), s.x); }
console.log('ok', ok, 'ko', ko);
