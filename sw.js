/* Lưu sẵn giao diện để mở nhanh. Sửa bài (data.js) xong thì TĂNG số VERSION. */
var VERSION = 'v4';
var CACHE = 'helloschool-' + VERSION;
var FILES = ['./', 'index.html', 'style.css', 'app.js', 'match.js', 'data.js', 'config.js', 'cloud.js',
  'vendor/firebase/firebase-app-compat.js', 'vendor/firebase/firebase-auth-compat.js', 'vendor/firebase/firebase-database-compat.js',
  'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
// Có mạng: lấy bản mới nhất (bài thầy cô vừa sửa); mất mạng: dùng bản đã lưu
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // Firebase, Google: không can thiệp
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
