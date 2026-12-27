// icônes et aperçu de la version web, dessinés avec les lutins du jeu : node tools/icone.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../src/scene.js'), 'utf8');
const dessin = src.slice(src.indexOf('  // ---- lutins ----'), src.indexOf('  function manBody')); // sprite, fleece, sheep
const cloture = src.slice(src.indexOf('  function fence('), src.indexOf('  // ---- sauteurs ----'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas></canvas>');
  for (const [nom, w, h, marge] of [['icone-180.png', 180, 180, 0], ['icone-192.png', 192, 192, 0], ['icone-512.png', 512, 512, 0], ['icone-masque-512.png', 512, 512, 1]]) {
    const url = await p.evaluate(([dessin, cloture, w, h, marge]) => {
      const cv = document.querySelector('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), TAU = Math.PI * 2;
      const f = new Function('c', 'TAU', 'w', 'h', 'marge', 'const spr = {};' + dessin.replace('k = 5;', 'k = 24;') + cloture + `
        c.save(); c.scale(w / 100, h / 100);
        const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#0f1f26'); g.addColorStop(1, '#23464c'); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
        c.save(); if (marge) { c.translate(50, 50); c.scale(.8, .8); c.translate(-50, -50); }
        c.save(); c.beginPath(); c.rect(0, 0, 100, 100); c.arc(80.4, 15.6, 7.6, 0, TAU); c.clip('evenodd'); c.fillStyle = '#e8c98a'; c.beginPath(); c.arc(84, 18, 8.5, 0, TAU); c.fill(); c.restore();
        c.restore();
        c.fillStyle = '#3b6a68'; c.beginPath(); c.moveTo(0, 82); c.bezierCurveTo(22, 70, 40, 74, 56, 80); c.bezierCurveTo(74, 86, 88, 80, 100, 74); c.lineTo(100, 100); c.lineTo(0, 100); c.fill();
        c.save(); if (marge) { c.translate(50, 50); c.scale(.8, .8); c.translate(-50, -50); }
        fence(52, 90, 34, '#a8794c', '#c08d5a');
        sheep(47, 66, 54, { air: 1, rot: -.2 });
        c.restore(); c.restore();`);
      f(c, TAU, w, h, marge); return cv.toDataURL('image/png');
    }, [dessin, cloture, w, h, marge]);
    fs.writeFileSync(path.join(__dirname, '../web', nom), Buffer.from(url.split(',')[1], 'base64'));
  }
  // écran de démarrage : la couleur du premier écran, pour éviter un éclair blanc
  fs.mkdirSync(path.join(__dirname, '../web/demarrage'), { recursive: true });
  for (const [w, h, d] of require('./build.js').ECRANS) { const url = await p.evaluate(([w, h]) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.fillStyle = '#0b1417'; c.fillRect(0, 0, w, h); return cv.toDataURL('image/png'); }, [w * d, h * d]); fs.writeFileSync(path.join(__dirname, '../web/demarrage', `${w * d}x${h * d}.png`), Buffer.from(url.split(',')[1], 'base64')); }
  await b.close();
})();
