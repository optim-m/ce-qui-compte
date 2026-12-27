// Garde une copie du jeu pour jouer hors connexion. En ligne, la page vient toujours du réseau.
const COPIE = 'ce-qui-compte', PAGE = './', FICHIERS = [PAGE, 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(COPIE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json')) return;
  const page = q.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname), cle = page ? PAGE : q;
  const reseau = fetch(page ? new Request(q.url, { cache: 'no-cache', credentials: 'same-origin' }) : q).then(async r => { if (r.ok && !r.redirected) { await r.clone().arrayBuffer(); try { const c = await caches.open(COPIE); await c.put(cle, r.clone()); } catch (x) { /* stockage plein : la page du réseau sert quand même */ } } return r; });
  e.waitUntil(reseau.catch(() => {}));
  // réseau lent, coupé ou en panne : la copie, si elle existe
  e.respondWith((async () => {
    const copie = await caches.match(cle, { cacheName: COPIE }); if (!copie) return reseau;
    const r = await Promise.race([reseau.catch(() => null), new Promise(f => setTimeout(f, page ? 3000 : 0, null))]); return r && r.ok ? r : copie;
  })());
});
