/* مصاريفي — أوفلاين + تحديث مضمون
   القشرة (HTML) بتيجي من الشبكة الأول عشان أي نسخة جديدة توصل، وبترجع للكاش لو مفيش نت.
   الأصول (أيقونات/مانيفست) من الكاش وبترجع تتحدث في الخلفية. */
const CACHE = 'masareef-v30';
const SHELL = ['./', './index.html', './app3.js', './chat-engine.js', './classifier.js', './model-weights.js', './map.html', './map.js', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'skip-waiting') self.skipWaiting(); });

function isShell(req, url) {
  return req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (isShell(req, url)) {
    e.respondWith(
      fetch(req).then(res => {
        const a = res.clone(), b = res.clone();
        caches.open(CACHE).then(c => { c.put(req, a); c.put('./index.html', b); }).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
