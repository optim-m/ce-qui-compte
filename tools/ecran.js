// captures de la version web comme depuis l'icône, avec les marges d'un iPhone à îlot : node tools/ecran.js dossier état[~onglet[~js]] …
// état « neuf » : écran de départ ; NAV=1 : dans Safari plutôt que depuis l'icône ; W, H, T (haut), B (bas)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const D = path.join(__dirname, '../docs'), TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', webmanifest: 'application/manifest+json' };
const serveur = () => new Promise(r => { const s = http.createServer((q, a) => { let f = decodeURIComponent(q.url.split('?')[0]); if (!f.startsWith('/ce-qui-compte/')) { a.writeHead(404); return a.end(); } f = path.join(D, f.slice(15) || 'index.html'); if (!f.startsWith(D) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain', 'cache-control': 'max-age=600' }); a.end(fs.readFileSync(f)); }).listen(0, () => r({ s, url: `http://localhost:${s.address().port}/ce-qui-compte/` })); });
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
module.exports = { serveur, IPHONE };
if (require.main === module) (async () => {
  const [dir, ...noms] = process.argv.slice(2), st = JSON.parse(fs.readFileSync(__dirname + '/../build/etats.json')), E = process.env, W = +(E.W || 393), H = +(E.H || 852); fs.mkdirSync(dir, { recursive: true });
  const { s, url } = await serveur(), b = await chromium.launch();
  await Promise.all(noms.map(async (n, i) => {
    const [k, tab, js] = n.split('~'), c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(E.D || 1), hasTouch: true, isMobile: true, locale: 'fr-FR', userAgent: IPHONE }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); const cdp = await c.newCDPSession(p); if (!E.NAV) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: +(E.T || 59), bottom: +(E.B || 34) } });
    await p.addInitScript(([s, nav]) => { if (!nav) Object.defineProperty(navigator, 'standalone', { get: () => true }); if (s && !localStorage.getItem('ce-qui-compte.0')) { const o = JSON.parse(s); o.saved = Date.now(); localStorage.setItem('ce-qui-compte.0', JSON.stringify(o)); } }, [st[k], E.NAV]);
    await p.goto(url); await p.waitForTimeout(400); if (k !== 'neuf') { await p.tap('#commencer'); await p.waitForTimeout(1500); if (tab) await p.evaluate(t => UI.open(t), tab); }
    if (js) await p.evaluate(js); await p.waitForTimeout(900); await p.screenshot({ path: path.join(dir, String(i).padStart(2, '0') + '_' + n.replace(/[^\w]+/g, '_').slice(0, 30) + '.png') }); const e = await p.evaluate(() => Main.errs); if (errs.length || e.length) console.log(n, errs.slice(0, 3), e.slice(0, 3)); await c.close();
  })); await b.close(); s.close();
})();
