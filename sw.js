const CACHE = 'silent-camera-v4';
// 카메라 앱 파일만 다룹니다 (같은 사이트의 dibut-ai, zone-tag 등은 건드리지 않음)
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon.svg'];
const SCOPE = new URL('./', self.location).pathname;
const APP = new Set(['', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon.svg']);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('silent-camera') && x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(SCOPE)) return;
  if (!APP.has(u.pathname.slice(SCOPE.length))) return;
  // 최신 파일 우선, 인터넷이 느리면(3초) 저장해 둔 파일로 바로 열기
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))]);
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch (err) {
      return (await cache.match(e.request)) || fetch(e.request);
    }
  })());
});
