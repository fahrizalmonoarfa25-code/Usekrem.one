'use strict';
mulai();
/* PWA: berkas aplikasi disimpan di perangkat agar terbuka seketika. Data laporan tidak ikut disimpan. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () {
  var ada = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').then(function (r) { document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update().catch(function () { }); }); }).catch(function () { });
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (ada) toast('Versi baru aplikasi siap. Muat ulang halaman untuk memakainya.'); ada = true; });
});
