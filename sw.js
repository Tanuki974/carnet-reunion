// Garde l'application disponible sans réseau. La carte de l'île a son propre cache, géré par app.js.
const CACHE = 'carnet-v7';
const FICHIERS = ['./', 'style.css', 'app.js', 'vendor/leaflet.js', 'vendor/leaflet.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  ...['outfit-latin-wght', 'figtree-latin-wght', 'barlow-latin-400', 'barlow-latin-600', 'barlow-condensed-latin-600'].map(f => `polices/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('carnet-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/carte/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), copie = await cache.match(e.request, { ignoreSearch: true });
    // Sans « no-cache », le navigateur garde dix minutes l'ancienne version servie par GitHub Pages.
    const reseau = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; });
    if (!copie) return reseau;
    // Réseau trop lent ou absent : la copie du téléphone après 2,5 s.
    return Promise.race([reseau.then(r => r.ok ? r : copie, () => copie), new Promise(ok => setTimeout(ok, 2500, copie))]);
  })());
});
