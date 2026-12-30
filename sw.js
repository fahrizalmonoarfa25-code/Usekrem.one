/* USEKREM One · service worker. Naikkan VERSI setiap kali berkas frontend berubah. */
var VERSI = 'usekrem-1.8.2';
var ASET = ['./', './index.html', './manifest.json', './css/style.css', './fonts/urbanist.woff2', './img/logo-kabgor.png', './img/logo-uks.png', './img/ilustrasi.webp', './js/grafik.js', './js/hal-rilis.js', './js/skema.js', './js/ikon.js', './js/inti.js', './js/hal-dashboard.js', './js/hal-input.js', './js/hal-anggaran.js', './js/ekspor.js', './js/hal-monev.js', './js/hal-admin.js', './js/mulai.js', './js/config.js', './ikon/ikon-192.png', './ikon/ikon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.all(ASET.map(function (a) { return fetch(new Request(a, { cache: 'reload' })).then(function (r) { if (!r.ok) throw new Error(a); return c.put(a, r); }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('usekrem-') === 0 && x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;          // API Google tidak pernah disimpan
  if (/\/js\/config\.js$/.test(u.pathname)) { e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var s = r.clone(); caches.open(VERSI).then(function (c) { c.put('./js/config.js', s); }); } return r; }).catch(function () { return caches.match('./js/config.js'); })); return; }
  e.respondWith(caches.open(VERSI).then(function (c) { return c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true }); }).then(function (r) { return r || fetch(e.request); }));
});
