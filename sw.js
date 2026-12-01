/* GastroApp – service worker
   - Primero busca la versión nueva en internet (así las actualizaciones llegan siempre).
   - Si no hay internet, abre la última versión guardada.
   - Nunca guarda ni toca los datos: las llamadas a Supabase pasan directo. */
const CACHE = 'gastroapp-v1';
const ARCHIVOS = ['./', './index.html', './config.js', './manifest.json', './logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Supabase y CDN: directo
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
        return res;
      })
      .catch(() => caches.match(r).then(h => h || caches.match('./index.html')))
  );
});
