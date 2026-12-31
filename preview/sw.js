/* سكوب المعاينة بس: مفيش كاش ومفيش تدخل — الصفحات دي بتتفتح من الشبكة على طول،
   عشان الـservice worker الأساسي بتاع التطبيق ميلمسهاش. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
