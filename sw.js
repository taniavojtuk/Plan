const C = 'planer-1', FILES = ['./', './index.html', './manifest.json', './icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planer-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// спершу збережена версія, у фоні оновлення
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) return c.put(e.request, r.clone()).then(() => r); return r; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
