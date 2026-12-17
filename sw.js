/* Service worker Keuanganku: hanya menyimpan cangkang (logo, manifest, halaman pembuka).
   Data keuangan tetap diambil langsung dari Google Apps Script. */
const VERSI = 'keuanganku-v4';
const FILE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(FILE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(function (res) {
      const salin = res.clone();
      caches.open(VERSI).then(function (c) { c.put(r, salin); });
      return res;
    }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); })
  );
});
