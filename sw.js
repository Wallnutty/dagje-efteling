/* Bewaart de app zodat het plan ook zonder bereik opent. Wachttijden komen nooit uit de cache. */
const C = 'efteling-1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('efteling-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.themeparks.wiki') return;
  const keep = r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request.mode === 'navigate' ? './' : e.request, k)); } return r; };
  if (e.request.mode === 'navigate') {
    /* eerst het net, na 4 seconden de bewaarde versie */
    e.respondWith(Promise.race([fetch(e.request).then(keep), new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('./').then(r => r || fetch(e.request))));
  } else if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
  }
});
