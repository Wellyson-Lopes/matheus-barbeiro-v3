// App instalável: busca sempre na internet e usa a cópia guardada só se estiver sem sinal.
const CACHE = 'matheus-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', e => {
  const r = e.request;
  // vídeos e outros sites passam direto
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range') || r.destination === 'video') return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.status === 200) { const copia = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(r, copia))); }
      return res;
    }).catch(() => caches.match(r).then(x => x || Response.error())),
  );
});
