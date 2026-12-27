/* Version web seulement (page GitHub, icône de l'écran d'accueil) : hors connexion, plein écran, nouvelle version. */
const Web = (() => {
  const nav = navigator, icone = nav.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const iphone = /iPhone|iPad|iPod/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
  if (icone) document.documentElement.classList.add('icone');
  if ('serviceWorker' in nav && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { nav.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }
  // le numéro en ligne, ou null (hors connexion, ou même version)
  async function neuve() { try { const r = await fetch('version.json', { cache: 'no-store' }); if (!r.ok) return null; const v = await r.json(); return v && typeof v.n === 'string' && v.n !== VERSION.n ? v.n.slice(0, 12) : null; } catch (e) { return null; } }
  // écran de départ, dans le navigateur d'un iPhone : comment obtenir l'icône
  function accueil(neuf) {
    if (icone || !iphone) return null;
    return el('div', 'accueil', el('h2', '', 'En plein écran, avec une icône'),
      el('ol', '', el('li', '', 'Dans Safari, touchez « Partager ». S’il n’est pas affiché, il est dans le menu de la page.'), el('li', '', 'Choisissez « Sur l’écran d’accueil », et gardez « Ouvrir comme app web ».'), el('li', '', 'Jouez depuis l’icône.')),
      el('p', 'note', neuf ? 'L’icône garde sa propre partie, à part de celle de Safari.' : 'L’icône garde sa propre partie. Pour y emmener celle-ci, copiez son code dans les réglages, puis collez-le dans l’icône.'));
  }
  return { icone, iphone, neuve, accueil };
})();
