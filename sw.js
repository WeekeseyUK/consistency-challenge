// Fresh from the network when online, last saved copy when offline.
const C = 'consistency-app-v2';
const FILES = ['./', 'app.js?v=2', 'manifest.webmanifest', 'icon-192.png', 'gabarito-latin-700-normal.woff2', 'nunito-latin-400-normal.woff2', 'nunito-latin-700-normal.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
// Only this app's old copies are removed: other sites can share this address.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('consistency-app-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => {
    const c = await caches.open(C);
    return (await c.match(e.request)) || (e.request.mode === 'navigate' && await c.match('./')) || Response.error();
  }));
});
