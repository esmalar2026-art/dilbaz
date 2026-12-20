/* Dilbaz çevrimdışı önbellek: uygulama dosyaları önce ağdan, olmazsa önbellekten; yazı tipleri önbellekten. */
const V = 'dilbaz-v19';
const CORE = ['./', 'index.html', 'quran-data.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clients => self.clients.claim().then(() =>
        Promise.all(clients.map(client => client.navigate(client.url).catch(() => null)))
      ))
  );
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  if (font) { e.respondWith(caches.match(r).then(h => h || fetch(r).then(n => { const k = n.clone(); caches.open(V).then(c => c.put(r, k)); return n; }).catch(() => h))); return; }
  e.respondWith(fetch(r).then(n => { const k = n.clone(); caches.open(V).then(c => c.put(r, k)); return n; }).catch(() => caches.match(r).then(h => h || caches.match('index.html'))));
});
