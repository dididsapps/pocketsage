// PocketSage Academy — Service Worker v2
const CACHE = 'pocketsage-v223';
const ASSETS = [
  '/',
  '/index.html',
  '/js/jeux.js',
  '/css/jeux.css',
  '/css/premium-base.css',
  '/css/premium-arcade.css',
  '/css/premium-plateau.css',
  '/css/premium-mots.css',
  '/js/premium-art-arcade.js',
  '/js/premium-art-plateau.js',
  '/js/premium-art-mots.js',
  '/js/jeux-cerveau.js',
  '/js/coach-voix.js',
  '/js/carnet.js',
  '/js/quete.js',
  '/js/medailles.js',
  '/js/parents-plus.js',
  '/js/defi-famille.js',
  '/js/magie-data.js',
  '/js/magie.js',
  '/manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Compteur anonyme de réponses : jamais de cache
  if (e.request.method !== 'GET' || e.request.url.includes('/api/')) return;
  // Audio files: network first, cache fallback
  if (e.request.url.includes('/audio/') || e.request.url.includes('/data/')) {
    // Network first ; les fichiers data/ (ex. data/flash/*.json) sont gardés en cache
    // pour fonctionner hors-ligne après la première ouverture.
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200 && e.request.url.includes('/data/') && e.request.method === 'GET') {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  // Code de l'appli (page, js, css) : réseau d'abord (toujours la dernière version, page et
  // scripts ensemble), cache seulement hors ligne — évite « page neuve + vieux script ».
  const u = new URL(e.request.url);
  if (e.request.method === 'GET' && u.origin === self.location.origin &&
      (e.request.mode === 'navigate' || /\/(js|css)\/|\.html$|\/$/.test(u.pathname))) {
    e.respondWith(
      fetch(e.request, {cache: 'no-cache'}).then(res => {
        if (res && res.status === 200) { const clone = res.clone(); caches.open(CACHE).then(c => c.put(e.request, clone)); }
        return res;
      }).catch(() => caches.match(e.request, {ignoreSearch: true}))
    );
    return;
  }
  // Everything else: cache first
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (!res || res.status !== 200 || res.type === 'opaque') return res;
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      });
    })
  );
});
