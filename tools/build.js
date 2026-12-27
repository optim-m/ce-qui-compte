// assemble le jeu en une seule page : dist/ (page seule, pour claude.ai) et docs/ (site web, avec icône et hors connexion)
const fs = require('fs'), path = require('path'), ici = (...p) => path.join(__dirname, '..', ...p), R = f => fs.readFileSync(ici('src', f), 'utf8');
const MODULES = ['num', 'core', 'act1', 'act2', 'act3', 'act4', 'act5', 'audio', 'scene', 'save', 'ui', 'ui1', 'ui2', 'ui3', 'ui4', 'main'];
const V = new Function(R('version.js') + ';return VERSION;')();
const ECRANS = [[375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3]];
const DESC = 'Un jeu incrémental en français, à jouer sur téléphone en mode portrait. On compte des moutons pour endormir quelqu’un, et le compteur monte.';
function page(web) {
  const js = ['version', ...(web ? ['web'] : []), ...MODULES].map(f => R(f + '.js').replace(/^if \(typeof module.*$/m, '')).join('\n');
  if (/<\/script/i.test(js)) throw new Error('balise script dans le code');
  const tete = web ? `<meta name="description" content="${DESC}">
<meta property="og:title" content="Ce qui compte">
<meta property="og:description" content="${DESC}">
<meta property="og:image" content="https://optim-m.github.io/ce-qui-compte/icone-512.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icone-192.png">
<link rel="apple-touch-icon" href="icone-180.png">
<meta name="apple-mobile-web-app-title" content="Ce qui compte">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
${ECRANS.map(([w, h, d]) => `<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)" href="demarrage/${w * d}x${h * d}.png">`).join('\n')}`
    : `<meta name="claude:search" content="Ce qui compte : un jeu incrémental en français, à jouer sur téléphone en mode portrait. On compte des moutons pour endormir quelqu'un, et le compteur monte. Cinq actes, plusieurs heures, sauvegarde automatique.">`;
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Ce qui compte</title>
${tete}
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0f1c20">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="format-detection" content="telephone=no">
<style>
${R('fonts.css')}
${R('style.css')}</style>
</head>
<body>
${R('shell.html')}<script>
'use strict';
${js}
</script>
</body>
</html>
`;
}
const ecrire = (d, html) => { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), html); console.log(path.relative(ici(), d) + '/index.html', (html.length / 1024).toFixed(0) + ' Ko', 'version ' + V.n); };
ecrire(process.env.OUT || ici('dist'), page(false));
if (!process.env.OUT) {
  const D = ici('docs'); ecrire(D, page(true));
  fs.cpSync(ici('web'), D, { recursive: true }); fs.writeFileSync(path.join(D, 'version.json'), JSON.stringify(V) + '\n'); fs.writeFileSync(path.join(D, '.nojekyll'), '');
}
module.exports = { ECRANS };
