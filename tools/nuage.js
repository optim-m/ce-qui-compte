// copie du compte, onglets, imports cassés : faux window.claude partagé entre plusieurs navigateurs
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const st = JSON.parse(fs.readFileSync(__dirname + '/../build/etats.json')); const U = process.env.URL_JEU || 'file://' + path.resolve(__dirname, '../dist/index.html');
const faux = () => {
  window.claude = { use: async n => {
    if (window.__lent) await new Promise(r => setTimeout(r, window.__lent));
    if (n === 'user') return { id: async () => 'u1' };
    const snap = v => ({ exists: !!v, data: () => v ? Object.freeze(JSON.parse(v)) : undefined, metadata: { fromCache: false } });
    return { doc: () => ({ get: async () => { const k = await window.__cache(); if (k) return { ...snap(k), metadata: { fromCache: true } }; const v = await window.__lire(); if (v === 'PANNE') throw new Error('réseau'); return snap(v); }, set: async o => { const r = await window.__ecrire(JSON.stringify(o)); if (r === 'PANNE') throw new Error('réseau'); }, onSnapshot: f => { let der = {}; const t = async () => { const v = await window.__lire(); if (v !== 'PANNE' && v !== der) { der = v; f(snap(v)); } }; t(); setInterval(t, 400); return () => {}; } }) };
  } };
};
(async () => {
  const b = await chromium.launch(); let ok = 0, ko = 0; const only = process.argv[2];
  const etat = (k, o = {}) => { const s = JSON.parse(st[k]); Object.assign(s, { id: 'A', old: [], saved: Date.now() }, o); return JSON.stringify(s); };
  const monde = (doc) => ({ doc, panne: false, n: 0 });
  const appareil = async (M, loc, { lent = 0, sansStock = false } = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });
    await c.exposeFunction('__cache', () => M.cache || null); await c.exposeFunction('__lire', () => M.panne ? 'PANNE' : M.doc); await c.exposeFunction('__ecrire', v => { if (M.panne) return 'PANNE'; M.doc = v; M.n++; });
    await c.addInitScript(l => { window.__lent = l; }, lent); await c.addInitScript(faux);
    if (sansStock) await c.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('non'); } }));
    if (loc) await c.addInitScript(s => { try { if (!localStorage.getItem('ce-qui-compte.0') && !localStorage.getItem('ce-qui-compte.1')) localStorage.setItem('ce-qui-compte.0', s); } catch (e) {} }, loc);
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(U); await p.waitForTimeout(300); return p;
  };
  const go = async p => { await p.tap('#commencer'); await p.waitForTimeout(700); };
  const E = (p, f, a) => p.evaluate(f, a); const D = M => M.doc ? JSON.parse(JSON.parse(M.doc).json) : null;
  const voile = p => E(p, () => { const v = document.querySelector('.voile:not(.sort):not(#boot)'); return v ? v.innerText.replace(/\s+/g, ' ') : ''; });
  const bouton = async (p, t) => { await p.waitForTimeout(1000); await p.locator('.voile:not(.sort) button', { hasText: t }).tap(); await p.waitForTimeout(600); const e = p.locator('.voile:not(.sort) button', { hasText: 'Toucher encore' }); if (await e.count()) await e.first().tap(); await p.waitForTimeout(700); };
  const enveloppe = j => JSON.stringify({ json: j, le: 1, par: 'autre' });
  const L = [];
  const T = (n, f) => { if (!only || n.includes(only)) L.push(async () => { let r; try { r = await f(); } catch (e) { r = 'EXC ' + e.message.slice(0, 300); } if (r === true) ok++; else { ko++; console.log('KO', n, r); } }); };
  T('nouvel appareil', async () => { const M = monde(enveloppe(etat('4o', { t: 9000 }))), p = await appareil(M); if (await p.innerText('#commencer') !== 'Reprendre') return 'bouton'; await go(p); return await E(p, () => G.S.act === 4) && D(M).act === 4 || 'acte'; });
  T('copie lente, puis question', async () => {
    const M = monde(enveloppe(etat('4o', { t: 9000, id: 'B' }))), p = await appareil(M, etat('1f', { t: 500 }), { lent: 1200 }); await go(p); await p.waitForTimeout(2500); const v = await voile(p); if (!/Deux parties/.test(v)) return 'voile ' + v;
    await E(p, () => { Save.push(true); Save.push(true); }); await p.waitForTimeout(300); if (D(M).act !== 4) return 'écrasée pendant la question'; await bouton(p, 'Prendre l’autre'); await E(p, () => Save.push(true)); await p.waitForTimeout(300); return await E(p, () => G.S.act === 4 && G.S.id === 'B') && D(M).act === 4 && D(M).t >= 9000 || 'prise';
  });
  T('garder celle-ci', async () => { const M = monde(enveloppe(etat('4o', { t: 9000, id: 'B' }))), p = await appareil(M, etat('1f', { t: 500 })); await go(p); await p.waitForTimeout(1800); await bouton(p, 'Garder celle-ci'); await p.waitForTimeout(300); return D(M).act === 1 && D(M).old.includes('B') || 'pas gardée ' + D(M).act; });
  T('deux appareils', async () => {
    const M = monde(null), a = await appareil(M, etat('1f', { t: 500 })); await go(a); await E(a, () => Save.push(true)); await a.waitForTimeout(200); if (D(M).act !== 1) return 'première écriture';
    const c = await appareil(M); await go(c); await E(c, s => { const id = G.S.id; Main.take(Object.assign(G.decode(s), { id }), true); }, etat('4o', { t: 9000 })); await c.waitForTimeout(400); if (D(M).act !== 4) return 'seconde écriture';
    await E(a, () => Save.push(true)); await a.waitForTimeout(2200); if (D(M).act !== 4) return 'écrasée par le premier appareil'; const v = await voile(a); if (!/Plus loin, ailleurs/.test(v)) return 'voile ' + v; await bouton(a, 'Reprendre la plus'); return await E(a, () => G.S.act === 4) || 'reprise';
  });
  T('deux onglets', async () => {
    const M = monde(null), a = await appareil(M, etat('1f', { t: 500 })); await go(a); const moi = await E(a, () => localStorage.getItem('ce-qui-compte.onglet')); const c = await a.context().newPage(); await c.goto(U); await c.waitForTimeout(300); await go(c); await E(c, s => Main.take(Object.assign(G.decode(s), { id: 'A' }), true), etat('4o', { t: 9000 })); await c.waitForTimeout(400);
    await a.waitForFunction(m => localStorage.getItem('ce-qui-compte.onglet') !== m, moi, { polling: 50 }); // propagation entre processus
    await E(a, () => { Save.local(); Save.local(); Save.push(true); }); await a.waitForTimeout(500); const l = await E(a, () => Save.load().act); if (l !== 4) return 'onglet : ' + l + JSON.stringify([await E(a, () => [localStorage.getItem('ce-qui-compte.onglet'), Save.all().map(x => [x[0], x[1].act, x[1].saved, x[1].id])]), await E(c, () => [G.S.act, G.S.saved, UI.hold, Main.on, Main.errs, Save.local(), Save.all().map(x => [x[0], x[1].act, x[1].saved, x[1].id])])]); if (D(M).act !== 4) return 'compte'; await a.bringToFront(); const v = await voile(a); if (!/autre onglet/.test(v)) return 'voile ' + v; await bouton(a, 'Reprendre ici'); if (!await E(a, () => G.S.act === 4)) return 'reprise'; await E(c, () => Save.local()); await c.waitForTimeout(200); return /autre onglet/.test(await voile(c)) || 'l’autre n’est pas prévenu';
  });
  T('recommencer hors ligne', async () => {
    const M = monde(enveloppe(etat('4o', { t: 9000 }))); M.panne = true; const p = await appareil(M, etat('4o', { t: 9000 })); await go(p); await E(p, () => Main.reset()); await p.waitForTimeout(6500); await E(p, () => { G.S.t = 7000; Save.local(); }); M.panne = false; await p.reload(); await p.waitForTimeout(500); if (!await E(p, () => G.S.act === 1)) return 'ancienne partie revenue ' + JSON.stringify(await E(p, () => [G.S.id, G.S.old, Main.errs, Save.all().map(x => [x[0], x[1].act, x[1].t, x[1].id])])); await go(p); await E(p, () => Save.push(true)); await p.waitForTimeout(300); return await voile(p) === '' && D(M).act === 1 || 'voile ou compte';
  });
  T('choix tenu ailleurs', async () => {
    const M = monde(enveloppe(etat('1b', { t: 360, id: 'N', old: ['A'] }))), c = await appareil(M, etat('3b', { t: 9000 })); await go(c); await c.waitForTimeout(1800); if (!/Deux parties/.test(await voile(c))) return 'pas de question'; await bouton(c, 'Garder celle-ci'); await c.waitForTimeout(400); if (D(M).act !== 3) return 'pas gardée';
    const a = await appareil(M, etat('1b', { t: 360, id: 'N', old: ['A'] })); await go(a); await a.waitForTimeout(1500); await E(a, () => Save.push(true)); await a.waitForTimeout(400); if (D(M).act !== 3) return 'écrasée en silence'; if (!/Deux parties/.test(await voile(a))) return 'premier appareil : pas de question'; await bouton(a, 'Prendre l’autre'); await E(a, () => Save.push(true)); await a.waitForTimeout(600); await E(c, () => Save.push(true)); await c.waitForTimeout(1200); const v = await voile(c); return D(M).act === 3 && !/Deux parties/.test(v) || 'question en boucle ' + v;
  });
  T('code collé avant la réponse du compte', async () => {
    const M = monde(enveloppe(etat('4o', { t: 9000, id: 'B' }))), p = await appareil(M, null, { lent: 1500, sansStock: true }); const c = JSON.parse(etat('1f', { t: 500, id: 'B' })); await p.tap('#aicode'); await p.waitForTimeout(600); await p.fill('.voile textarea', 'CQC1.' + Buffer.from(JSON.stringify(c)).toString('base64')); await p.waitForTimeout(3000);
    const b = p.locator('.voile:not(.sort) button', { hasText: 'Charger cette partie' }); await b.tap(); await p.waitForTimeout(300); if (await E(p, () => Main.on)) return 'sans confirmation'; if (D(M).act !== 4) return 'écrasée'; return /Remplacer/.test(await p.locator('.voile:not(.sort)').last().innerText()) || 'texte';
  });
  T('vieux code de la partie du compte', async () => {
    const M = monde(enveloppe(etat('4o', { t: 9000, id: 'B' }))), p = await appareil(M, null, { lent: 3000 }); const c = JSON.parse(etat('1f', { t: 500, id: 'B' })); await p.tap('#aicode'); await p.waitForTimeout(500); await p.fill('.voile textarea', 'CQC1.' + Buffer.from(JSON.stringify(c)).toString('base64')); await p.waitForTimeout(250);
    await p.locator('.voile:not(.sort) button', { hasText: 'Charger cette partie' }).tap(); await p.waitForTimeout(6500); await E(p, () => Save.push(true)); await p.waitForTimeout(300); return D(M).act === 4 && /Deux parties/.test(await voile(p)) || 'écrasée ' + D(M).act;
  });
  T('confirmation juste', async () => { const M = monde(enveloppe(etat('4o', { t: 9000, id: 'B' }))), p = await appareil(M, etat('1f', { t: 500 })); await go(p); await p.waitForTimeout(2800); const lit = async t => { await p.locator('.voile:not(.sort) button', { hasText: t }).tap(); await p.waitForTimeout(200); return p.locator('.voile:not(.sort) button', { hasText: 'Toucher encore' }).first().innerText(); }; const x = await lit('Prendre l’autre'); if (!/celle-ci/.test(x)) return x; await p.waitForTimeout(4300); const y = await lit('Garder celle-ci'); return /l’autre/.test(y) || y; });
  T('nouvelle partie contre vieille copie', async () => { const M = monde(enveloppe(etat('1f', { t: 300, gen: 1 }))), p = await appareil(M, etat('1f', { t: 500 }), { lent: 1500 }); await go(p); await p.waitForTimeout(3800); await E(p, () => Save.push(true)); await p.waitForTimeout(300); return D(M).gen === 1 && /Plus loin, ailleurs/.test(await voile(p)) || 'écrasée, gen ' + D(M).gen; });
  T('relecture périmée', async () => { const M = monde(null), p = await appareil(M, etat('1f', { t: 500 })); await go(p); await E(p, () => Save.push(true)); await p.waitForTimeout(200); M.cache = M.doc; await E(p, () => { UI.hold = 1; }); M.doc = enveloppe(etat('4o', { t: 9000 })); await E(p, () => Save.push(true)); await p.waitForTimeout(200); return D(M).act === 4 || 'écrasée'; });
  T('compte modifié pendant la minute', async () => { const M = monde(null), p = await appareil(M, etat('5r')); await go(p); await p.tap('#compter'); await p.waitForTimeout(700); if (await E(p, () => G.S.a5.phase) !== 'minute') return 'phase'; M.doc = enveloppe(etat('3b', { t: 9000, id: 'B' })); await p.waitForTimeout(3500); return await voile(p) === '' && D(M).act === 3 || 'voile'; });
  T('imports cassés', async () => {
    const p = await appareil(monde(null), etat('2c')); await go(p); const R = await E(p, () => { const o = []; for (const t of ['{"v":1,"act":1,"a1":{},"got":{},"log":[]}', '{"v":1,"act":2,"a2":{},"got":{},"log":[]}', '{"v":1,"act":3,"a3":{"dive":5,"phase":"dive"},"got":{},"log":[]}', '{"v":1,"act":4,"a4":{"c":7,"phase":"ord"},"got":{},"log":[]}', '{"v":1,"act":5,"a5":{"step":99},"got":{},"log":[1,null,"x"]}']) { const s = Save.read('CQC1.' + btoa(t)); let r = 'refusé'; if (s) { try { r = Main.take(s, true); } catch (e) { r = 'EXC ' + e.message; } } o.push(r); } return o; });
    if (R.some(x => String(x).startsWith('EXC'))) return JSON.stringify(R); await E(p, () => Save.local()); await p.reload(); await p.waitForTimeout(300); await go(p); await p.tap('#reglages'); await p.waitForTimeout(300); return /Réglages/.test(await voile(p)) || 'réglages inutilisables ' + JSON.stringify(R);
  });
  T('stockage cassé', async () => { const p = await appareil(monde(null), '{"v":1,"act":3,"a3":{"dive":{"k":"x"},"phase":"dive","up":null},"got":{},"log":[],"saved":5}'); await go(p); await p.waitForTimeout(6000); return await E(p, () => !!G.S && !!document.querySelector('#panneaux') && G.S.t > 0) || 'pas de jeu'; });
  T('code dans un import', async () => { const p = await appareil(monde(null), etat('4h1')); await go(p); await E(p, () => { const s = JSON.parse(G.encode(G.S)); if (s.a4.p && s.a4.p.g) s.a4.p.g[0].d = '<img src=x onerror="window.__mal=1">'; Main.take(Save.read('CQC1.' + btoa(unescape(encodeURIComponent(JSON.stringify(s))))), true); }); await p.waitForTimeout(500); return !(await E(p, () => window.__mal)) || 'exécuté'; });
  T('réseau perdu puis revenu', async () => { const M = monde(null), p = await appareil(M, etat('2c')); await go(p); M.panne = true; for (let i = 0; i < 8; i++) { await E(p, () => Save.push(true)); await p.waitForTimeout(60); } if (await E(p, () => Save.cloud) !== 2) return 'état affiché'; M.panne = false; const n = M.n; await E(p, () => Save.push(true)); await p.waitForTimeout(200); return M.n > n && await E(p, () => Save.cloud) === 1 || 'pas repris'; });
  T('stockage interdit', async () => { const M = monde(null), p = await appareil(M, null, { sansStock: true }); await go(p); await p.waitForTimeout(6000); await p.tap('#reglages'); await p.waitForTimeout(300); const v = await voile(p); return /refuse d’enregistrer/.test(v) || v.slice(0, 400); });
  T('absence depuis le compte', async () => { const M = monde(enveloppe(etat('1f', { t: 900, saved: Date.now() - 3600e3 }))), p = await appareil(M, null, { sansStock: true }); await go(p); await p.waitForTimeout(600); return await E(p, () => G.S.stats.away) > 0 || 'pas d’absence'; });
  T('fin, page rechargée', async () => {
    const s = JSON.parse(etat('5r')); s.a5.phase = 'end'; s.a5.dur = 60000; const p = await appareil(monde(null), JSON.stringify(s)); await go(p); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(300); await go(p); await p.waitForTimeout(11500); const t = await p.innerText('#noir'); return /Plus personne/.test(t) || 'texte : ' + t.slice(0, 100);
  });
  T('minute rechargée', async () => { const p = await appareil(monde(null), etat('5r')); await go(p); await p.tap('#compter'); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(300); await go(p); if (!await E(p, () => document.documentElement.dataset.min === '1')) return 'réglages visibles'; await E(p, () => $('journal').click()); return await voile(p) === '' || 'journal ouvert'; });
  let i = 0; await Promise.all(Array.from({ length: 5 }, async () => { while (i < L.length) await L[i++](); })); console.log('ok', ok, 'ko', ko); await b.close();
})();
