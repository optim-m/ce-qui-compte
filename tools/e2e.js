// partie complète dans un vrai navigateur, en accéléré, par de vrais éléments d'interface
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const robot = () => {
  const R = window.__R = { n: 0, log: [], bad: new Set(), clicks: 0, tapped: {}, stuck: 0 };
  const all = [...'SDPAV'].flatMap((a, i, A) => A.slice(i).flatMap((b, j) => A.slice(i + j).map(c => a + b + c)));
  const vis = e => e && !e.hidden && e.offsetParent !== null && !e.disabled;
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const hit = e => { R.clicks++; R.tapped[(e.textContent || '').replace(/[\d\u202f\s]+/g, ' ').slice(0, 26)] = 1; if (e.id === 'compter') { const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, clientX: r.left + r.width * Math.random(), clientY: r.top + r.height * Math.random() })); e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 })); } else { UI.lastLayout = 0; e.click(); } };
  const btn = t => q('button').find(b => b.textContent.startsWith(t));
  const tab = id => { if (UI.tab !== id) { const o = UI.tabs.find(x => x.t.id === id); if (o && o.t.vis()) { UI.lastCount = 0; o.b.click(); } } return UI.tab === id; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  R.check = () => { const t = document.body.innerText; const m = t.match(/.{0,30}(NaN|undefined|null|\[object|Infinity).{0,20}/); if (m) R.bad.add(m[0]); for (const e of q('#panneaux *, #stats *, #bas *, .voile *')) if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && !['jauge', 'gliss', 'val', 'zone'].some(c => e.classList.contains(c)) && getComputedStyle(e).overflowX !== 'visible') R.bad.add('déborde ' + e.className + ' ' + (e.textContent || '').slice(0, 40)); };
  let k = 0;
  R.step = () => {
    k++; const S = G.S; if (UI.hold) return; const v = document.querySelector('.voile:not(.sort)');
    if (v) {
      if (v._aube) { const N = [...v.querySelectorAll('.noeud')]; if (N.length && k % 3) return hit(pick(N)); }
      const c = v.querySelector('.cible'); if (c) { const P = [...v.querySelectorAll('.plaques .plaque:not(.vide)')]; if (Math.random() < 0.06) { const b = [...v.querySelectorAll('.pied .large')][0]; return b && b.click(); } return hit(Math.random() < 0.5 ? pick(P) : pick([...v.querySelectorAll('.ops .plaque')])); }
      if (v._h) { const b = v.querySelector('.pied .large'); if (b.textContent === 'Tenir') b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 3 })); else if (b.textContent === 'Lâcher') b.click(); return; }
      const b = [...v.querySelectorAll('.pied .large')].filter(vis)[0]; if (b) setTimeout(() => b.click(), 0); return;
    }
    const id = q('.idee.oui')[0];
    if (S.vis.some(i => G.canBuy(G.ideaById[i])) && !(S.act === 3 && S.a3.phase !== 'surface')) { if (S.act <= 3) tab('idees'); const b = q('.idee.oui').find(b => !b.textContent.startsWith('Le compte est bon')) || q('.idee.oui')[0]; if (b) return hit(b); }
    const c = $('compter');
    if (S.act === 1) {
      const a = S.a1; if (vis(c) && (S.t < 200 || Math.random() < 0.3)) hit(c);
      if (a.dream && Math.random() < 0.3) UI.sceneTap('dream'); if (Math.random() < 0.002) UI.sceneTap('black');
      const need = S.vis.length > 0; if (G.has('metro')) a.set = need ? 0.6 : 1; else if (G.has('cadence')) a.cad = need ? a.breath - 12 : a.breath;
      if (A1.calcReady() && k % 7 === 0) { tab('idees'); const b = btn('Le compte est bon'); if (b) return hit(b); }
      const T = A1.TIERS[a.tier]; if (S.got.tiers && T && a.min >= T.cost && (a.tier === 0 || a.path >= A1.cap())) { tab('voisins'); const b = q('.ach')[0]; if (b) hit(b); return; }
      if (T && a.tier && a.min < T.cost && Math.min(A1.fcap(), A1.fsup()) > A1.cap() * 1.05) return;
      if (tab('troupeau')) { const L = q('.ach:not(.non)'); if (L.length) hit(pick(L)); } return;
    }
    if (S.act === 2) {
      const a = S.a2, W = A2.cur(); if (vis(c)) return hit(c); if (a.intro || a.last) return;
      if (S.got.tonte && a.posts.t < 2) { tab('pre'); const r = q('.row').find(r => r.textContent.startsWith('Tondre')); if (r) return hit(r.querySelectorAll('.pas button')[1]); }
      if (a.M < 24 && S.got.tonte && a.l > A2.packCost() * 1.4) { tab('pre'); const b = q('.ach:not(.non)')[0]; if (b) return hit(b); }
      if (A2.freePacks() > 0) { tab('pre'); return hit(q('.pas button')[Math.random() < 0.5 ? 1 : 3]); }
      if (a.wolf === 1 && a.open && W.id === 'loup') { while (a.posts.g > 0) A2.post('g', -1); } else if (a.wolf === 1 && !a.posts.g) A2.post('g', 1);
      const av = all.filter(k => [...k].every(c => TORD.indexOf(c) < a.threads));
      if (a.open && W) {
        const kn = a.order; if (W.id === 'infirmiere') { const z = kn.filter(k => !k.includes('P')); if (z.length) a.prog = [z[0]]; } if (W.id === 'dev') a.prog = [kn[0], kn[0]]; if (W.id === 'critique') a.prog = [];
        if (W.type !== 'cond' && !a.wait && a.l > A2.sendCost()) { tab('veil'); const h = W.lag ? a.hist.filter(h => h[1] != null) : a.hist, z = av.filter(k => W.type === 'non' || h.every(x => A2.common(x[0], k) === x[1]) && a.pend !== k); if (z.length) { UI.compo = pick(z).split(''); UI.paint(); const b = btn('Lui envoyer'); if (b) hit(b); } return; }
      }
      if (a.slots && a.l > A2.weaveCost() * 1.5) { const nk = av.filter(k => !a.known[k]); if (nk.length) { tab('reves'); UI.compo = pick(nk).split(''); UI.paint(); const b = btn('Tisser'); if (b) return hit(b); } }
      if (a.slots && a.order.length && !(a.open && W.type === 'cond') && k % 5 === 0) { tab('reves'); const p = q('.puce').filter(b => b.closest('.puces').previousElementSibling?.tagName === 'H2'); if (p.length) { hit(pick(p)); const b = btn('L’ajouter') || btn('Le mettre'); if (b) { const s = pr => { const e = A2.effects(pr); return A2.q(e) * (1 + .22 * e.e.P) * (1 + .22 * e.e.D); }, o = a.prog.slice(), s0 = s(o); hit(b); if (o.length === a.slots && s(a.prog) < s0) a.prog = o; } } }
      if (k % 9 === 0) tab(pick(['pre', 'reves', 'veil', 'idees'])); if (Math.random() < 0.01) UI.acts[2].scene(); return;
    }
    if (S.act === 3) {
      const a = S.a3, d = a.dive; if (!d) {
        if (vis(c) && (a.phase !== 'surface' || a.C >= TWO53 && !a.gros || Math.random() < 0.1)) hit(c); if (a.phase !== 'surface' || !S.got.dive) return;
        tab('desc'); const u = q('.ach:not(.non)'); if (u.length) return hit(pick(u)); const s = btn('L’envoyer'); if (s && Math.random() < 0.15) return hit(s); const b = btn('Descendre'); if (b && b.classList.contains('large')) hit(b); else { const e = q('.large').find(x => x.textContent === 'Descendre'); e && hit(e); } return;
      }
      if (d.alt || d.ev) { const b = q('.choix .gros'); if (b.length) hit(d.alt ? b[d.stab > 60 ? 1 : 0] : pick(b)); return; } if (d.auto || d.st === 'up') return;
      const cl = A3.climb(), nx = A3.drain(d.k + 1) * 4 + A3.drain(Math.max(1, d.k)) * A3.downT(), go = t => { const b = q('#extra .gros').find(b => b.textContent.startsWith(t)); b && hit(b); };
      if (d.stab < cl + 12) go('Remonter'); else if (d.k && (d.at[d.k] || 0) < 10) { if (d.st !== 'hold') go('Rester'); } else if (d.stab > cl + nx + 6 && d.k < 12) { if (d.st !== 'down') go('Descendre'); } else if (d.stab <= cl + 14) go('Remonter'); return;
    }
    if (S.act === 4) {
      const a = S.a4; if (a.open) { const sol = [p => { p.b = 1; p.g[0].d = 1; }, p => { p.b = 10; }, p => { p.a = 2; p.b = -1; p.g[0].c = 2; p.g[0].d = 0; }, p => { p.a = 3; p.b = 1; p.g[0].c = 3; p.g[0].d = -1; p.g[1].c = 3; p.g[1].d = 0; p.g[2].d = 1; }, p => { p.card = 2; }]; if (k % 14 === 0) { sol[a.h](a.p); UI.paint(); } else if (Math.random() < 0.5) { const b = q('#panneaux .pas button, #panneaux .noeud'); if (b.length) hit(pick(b)); return; } const b = btn('Attribuer'); if (b) hit(b); return; }
      if (a.diag) { const b = q('.diag button.b'); if (b.length) return hit(b[0]); const z = btn('L’ajouter à'); if (z) hit(z); return; }
      const x = q('#extra .gros'); if (x.length && Math.random() < 0.3) return hit(pick(x)); if (vis(c) && Math.random() < 0.4) hit(c); return;
    }
    if (S.act === 5) { const a = S.a5; if (a.ask) { const b = q('.choix .gros'); if (b.length) hit(b[R.big ? 2 : Math.floor(Math.random() * 3)]); return; } if (vis(c)) { UI.lastStair = 0; return hit(c); } if (a.phase === 'zero' && a.gone && a.z > 3) { const n = $('n'), r = n.getBoundingClientRect(); n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 5 })); } }
  };
};
(async () => {
  const seed = process.argv[2] || '1', SP = process.argv[3] || path.join(require('os').tmpdir(), 'e2e'); fs.mkdirSync(SP, { recursive: true });
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +(process.env.W || 390), height: +(process.env.H || 700) }, hasTouch: true, isMobile: true }), p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await p.evaluate(robot); await p.tap('#commencer');
  // accélération : les minuteries de l'interface restent réelles, le moteur avance par paquets
  await p.evaluate(sp => { window.__sp = sp; const f = () => { try { if (Main.on && !UI.hold && !(G.S.act === 3 && G.S.a3.phase === 'dive' && UI.over)) { for (let i = 0; i < window.__sp && !G.S.goto && !(G.S.act === 1 && G.S.a1.phase === 'dawn'); i++) { G.tick(0.1); if (G.S.act === 3 && G.S.a3.dive && (G.S.a3.dive.alt || G.S.a3.dive.ev || G.S.a3.dive.h)) break; if (i % 6 === 5) __R.step(); } } __R.step(); if (__R.n++ % 5 === 0) __R.check(); } catch (e) { Main.errs.push(e.stack); } }; setInterval(f, 40); }, +(process.env.SPEED || 18));
  if (process.env.ETAT) await p.evaluate(s => { const o = G.decode(s); o.saved = Date.now(); Main.take(o, true); }, JSON.parse(fs.readFileSync(__dirname + '/../build/etats.json'))[process.env.ETAT]);
  const t0 = Date.now(); let lp = 0; let last = '', lt = 0, same = 0; const LIM = +(process.env.LIM || 520) * 1000;
  while (Date.now() - t0 < LIM) {
    await p.waitForTimeout(4000); const s = await p.evaluate(() => { const S = G.S; return { act: S.act, t: S.t, ph: (S['a' + S.act] || {}).phase, tot: $('n').innerText, last: S.log.length ? S.log[S.log.length - 1][0] : '', err: Main.errs, bad: [...__R.bad], hold: UI.hold, gen: S.gen, over: !!UI.over, x: S.act === 1 ? S.a1.night + ' ' + S.a1.tier : S.act === 2 ? S.a2.gate : S.act === 3 ? S.a3.deepest + ' ' + S.a3.dives : S.act === 4 ? S.a4.h : S.a5.step }; });
    const key = s.act + '|' + s.x + '|' + s.ph; if (key !== last) { if (s.act !== +last[0]) { console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', 'acte', s.act, (s.t / 60).toFixed(0) + ' min', s.ph || '', s.tot.replace(/\s+/g, ' ').slice(0, 40)); await p.screenshot({ path: `${SP}/a${s.act}.png` }); } last = key; same = 0; } else if (++same === 25) { console.log('IMMOBILE ?', JSON.stringify(s).slice(0, 400)); await p.screenshot({ path: SP + '/immobile.png' }); }
    if (Date.now() - lp > 20000) { lp = Date.now(); console.log('  ', ((lp - t0) / 1000).toFixed(0) + 's', s.act, s.x, (s.t / 60).toFixed(0) + ' min', s.tot.replace(/\s+/g, ' ').slice(0, 24), '|', s.last.slice(0, 50)); }
    if (s.err.length || s.bad.length || errs.length) { console.log('ERREURS', s.err.slice(0, 4), s.bad.slice(0, 12), errs.slice(0, 4)); if (s.err.length) break; await p.evaluate(() => { __R.bad.clear(); }); errs.length = 0; }
    if (s.act === 5 && s.ph === 'end') { console.log('FIN', (s.t / 60).toFixed(0) + ' min de jeu', s.tot); await p.waitForTimeout(12000); await p.screenshot({ path: SP + '/fin1.png' }); await p.waitForTimeout(42000); await p.screenshot({ path: SP + '/fin2.png' }); const e = await p.evaluate(() => [Main.errs, [...__R.bad], Object.keys(__R.tapped).length, __R.clicks]); console.log(JSON.stringify(e)); break; }
  }
  await b.close();
})();
