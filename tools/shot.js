// captures d'écran : node tools/shot.js dossier état[:onglet][:js] …
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const [dir, ...names] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const st = JSON.parse(fs.readFileSync(__dirname + '/../build/etats.json'));
  const b = await chromium.launch(); const W = +(process.env.W || 390), Hh = +(process.env.H || 700);
  await Promise.all(names.map(async n => {
    const [k, tab, js] = n.split('~'); const c = await b.newContext({ viewport: { width: W, height: Hh }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: 'fr-FR' }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    if (st[k]) await p.addInitScript(([s]) => { if (!localStorage.getItem('ce-qui-compte.0')) { const o = JSON.parse(s); o.saved = Date.now(); localStorage.setItem('ce-qui-compte.0', JSON.stringify(o)); } }, [st[k]]);
    await p.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(300);
    if (k !== 'boot') { await p.tap('#commencer'); await p.waitForTimeout(k === 'neuf' ? 6500 : 1500); }
    if (tab) await p.evaluate(t => UI.open(t), tab); if (js) await p.evaluate(js); await p.waitForTimeout(+(process.env.T || 700));
    await p.screenshot({ path: path.join(dir, n.replace(/[^\w]+/g, '_').slice(0, 40) + '.png') }); const e2 = await p.evaluate(() => Main.errs); if (errs.length || e2.length) console.log(n, errs.slice(0, 3), e2.slice(0, 3)); await c.close();
  })); await b.close();
})();
