/* مصاريفي — أوفلاين + تحديث مضمون
   كل ملفات الكود (HTML/JS/JSON) بتيجي من الشبكة الأول وبتباين الكاش (no-store) عشان أي نسخة جديدة توصل فورًا،
   وبترجع للكاش بس لو مفيش نت. الصور من الكاش وبتتحدث في الخلفية.
   التثبيت بيمسك الكاش بتاعه من الشبكة مباشرةً (reload) وبيمسح أي كاش قديم وقت التنشيط. */
const CACHE = 'masareef-v31';
const SHELL = ['./', './index.html', './app3.js', './chat-engine.js', './classifier.js', './model-weights.js', './map.html', './map.js', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(async (u) => {
      try {
        const res = await fetch(new Request(u, { cache: 'reload' }));
        if (res && (res.ok || res.type === 'opaque')) await c.put(u, res);
      } catch (err) { /* ملف واحد مش موجود مايوقفش التحديث */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'skip-waiting') self.skipWaiting(); });

function isCode(req, url) {
  return req.mode === 'navigate' || url.pathname.endsWith('/') || /\.(?:html|js|json|webmanifest)$/i.test(url.pathname);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (isCode(req, url)) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => {
          c.put(req.url, copy).catch(() => {});
          if (req.mode === 'navigate') c.put('./index.html', res.clone()).catch(() => {});
        }).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match(req.url) || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy).catch(() => {})).catch(() => {});
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
