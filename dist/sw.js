// Offline support: caches the app shell and the dated demo snapshot.
// Live API responses (/api/*) are never cached, so search locations are not stored.
const CACHE = 'att-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'national.js', 'i18n.js', 'resources.js', 'nlsearch.js', 'pdf.js', 'tracker.js', 'icon.svg', 'manifest.webmanifest', 'data/snapshot-90808.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // network first (fresh code when online), cache fallback (offline demo)
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); if (res.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
