// 네트워크 우선, 오프라인이면 캐시. 같은 도메인의 다른 게임 캐시는 건드리지 않는다
const CACHE = 'web-app-v1', FILES = ['./', 'app.bin'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(r, { cache: 'no-cache' });
      if (res.status === 200) e.waitUntil(c.put(r, res.clone()));
      return res;
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && await c.match('./'));
      if (hit) return hit;
      throw err;
    }
  })());
});
