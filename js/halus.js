/* =====================================================================
 * USEKREM One · halus.js — perpindahan chart dan angka yang mengalir (tampilan saja)
 * Setelah halaman digambar, chart bergerak dari nilai yang sedang terlihat ke nilai baru.
 * Nilai akhir selalu persis seperti yang digambar grafik.js; data dan rumus tidak disentuh.
 * ===================================================================== */
'use strict';
(function () {
  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)'), isi = null, lama = {}, hal = '', jalan = 0, LAMA_PINDAH = 850, LAMA_MASUK = 1250;
  var K = function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p; };
  var ikut = function (p) { p = K(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };            // pindah nilai
  var mekar = function (p) { return 1 - Math.pow(1 - K(p), 4); };                                                     // pertama tampil
  var semua = function (q, el) { return Array.prototype.slice.call(el.querySelectorAll(q)); };
  var campur = function (a, b, p) { return a + (b - a) * p; };

  /* Setiap pembaca menghasilkan daftar { kunci, ke:[angka], nol:[angka], urut, tulis(angka[]), selesai() } */
  function bacaDonat(k, d) {
    var g = d.querySelector('svg > g'), L = [], c = semua('circle', g), bertingkat = d.classList.contains('cincin');
    if (!bertingkat) {
      c.filter(function (x) { return x.classList.contains('lk'); }).forEach(function (x, i) {
        var da = x.getAttribute('stroke-dasharray'), of = x.getAttribute('stroke-dashoffset'), p = parseFloat(da), o = parseFloat(of), kl = 160 * Math.PI;
        L.push({ kunci: k + x.getAttribute('stroke'), ke: [p, o], nol: [0.01, 0], urut: 0, el: x, wadah: g, tulis: function (v) { this.el.setAttribute('stroke-dasharray', Math.max(.01, v[0]) + ' ' + (kl - Math.max(.01, v[0]))); this.el.setAttribute('stroke-dashoffset', v[1]); }, selesai: function () { x.setAttribute('stroke-dasharray', da); x.setAttribute('stroke-dashoffset', of); }, pudar: function (v) { return [0.01, v[1]]; } });
      });
      return L;
    }
    var busur = {}; c.forEach(function (x) { if (x.classList.contains('lk')) busur[x.getAttribute('r')] = x; });
    c.filter(function (x) { return !x.classList.contains('lk'); }).forEach(function (t, i) {
      var b = busur[t.getAttribute('r')], r = +t.getAttribute('r'), w = +t.getAttribute('stroke-width'), da = b && b.getAttribute('stroke-dasharray'), f = b ? parseFloat(da) / (2 * Math.PI * r) : 0;
      L.push({ kunci: k + 'r' + i, ke: [f, r, w], nol: [0, r, w], urut: i, tulis: function (v) { t.setAttribute('r', v[1]); t.setAttribute('stroke-width', v[2]); if (b) { b.setAttribute('r', v[1]); b.setAttribute('stroke-width', v[2]); var kl = 2 * Math.PI * v[1]; b.setAttribute('stroke-dasharray', Math.max(.01, v[0] * kl) + ' ' + kl); } }, selesai: function () { t.setAttribute('r', r); t.setAttribute('stroke-width', w); if (b) { b.setAttribute('r', r); b.setAttribute('stroke-width', w); b.setAttribute('stroke-dasharray', da); } } });
    });
    return L;
  }
  function bacaGaris(k, s) {
    var dasar = +s.getAttribute('viewBox').split(' ')[3] - 26, W = +s.getAttribute('viewBox').split(' ')[2], L = [];
    semua('.gi path', s).forEach(function (x, i) {
      var d = x.getAttribute('d'), h = d.split(/[-\d.]+/), a = (d.match(/-?[\d.]+/g) || []).map(Number); if (!a.length) return;
      L.push({ kunci: k + 'p' + i, ke: a, nol: a.map(function (v, j) { return j % 2 ? dasar : v; }), garis: W, urut: 0, tulis: function (v) { var o = h[0]; for (var j = 0; j < v.length; j++) o += Math.round(v[j] * 100) / 100 + h[j + 1]; x.setAttribute('d', o); }, selesai: function () { x.setAttribute('d', d); } });
    });
    semua('.gu circle', s).forEach(function (x, i) { var a = [+x.getAttribute('cx'), +x.getAttribute('cy')]; L.push({ kunci: k + 'u' + i, ke: a, nol: [a[0], dasar], garis: W, urut: 0, tulis: function (v) { x.setAttribute('cx', v[0]); x.setAttribute('cy', v[1]); }, selesai: function () { this.tulis(a); } }); });
    return L;
  }
  function bacaPersen(k, q, sifat, akar) {
    return semua(q, akar).map(function (x, i) { var a = x.style[sifat], v = parseFloat(a) || 0; return { kunci: k + i, ke: [v], nol: [0], urut: i, tulis: function (n) { x.style[sifat] = n[0] + '%'; }, selesai: function () { x.style[sifat] = a; } }; });
  }
  function bacaAngka(el) {
    return semua('.kpi .ka b,.angka-besar b,.donat>div>b,.lp-kartu b', el).map(function (b, i) {
      if (b.children.length) return null; var t = b.textContent, m = t.match(/\d[\d.]*(,\d+)?/); if (!m) return null;
      var des = (m[1] || ',').length - 1, f = new Intl.NumberFormat('id-ID', { minimumFractionDigits: des, maximumFractionDigits: des }), a = t.slice(0, m.index), z = t.slice(m.index + m[0].length), v = parseFloat(m[0].replace(/\./g, '').replace(',', '.'));
      return { kunci: 'n' + i, ke: [v], nol: [0], urut: 0, tulis: function (n) { b.textContent = a + f.format(n[0]) + z; }, selesai: function () { b.textContent = t; } };
    }).filter(Boolean);
  }

  function mulai() {
    if (!isi || isi.querySelector('.rgk')) return;                       // kerangka: tunggu isi sebenarnya
    if (!isi.classList.contains('gerak')) { lama = {}; hal = ''; jalan++; return; }
    var pindah = hal === Router.id, L = bacaAngka(isi); hal = Router.id;
    semua('.donat', isi).forEach(function (d, i) { L = L.concat(bacaDonat('d' + i, d)); });
    semua('.garis-g', isi).forEach(function (s, i) { L = L.concat(bacaGaris('g' + i, s)); });
    semua('.btg', isi).forEach(function (s, i) { L = L.concat(bacaPersen('b' + i + '_', 'p i', 'height', s)); });
    semua('.tumpuk > div', isi).forEach(function (s, i) { L = L.concat(bacaPersen('t' + i + '_', 'p i', 'width', s)); });
    L = L.concat(bacaPersen('l', '.bl i', 'width', isi));
    var dulu = lama; lama = {};
    /* bagian donat yang hilang mengecil dulu, tidak lenyap mendadak */
    if (pindah) Object.keys(dulu).forEach(function (k) { var x = dulu[k]; if (!x.pudar || L.some(function (y) { return y.kunci === k; })) return; var d = semua('.donat', isi)[+k.slice(1).match(/^\d+/)], g = d && !d.classList.contains('cincin') && d.querySelector('svg > g'); if (!g) return; var c = x.el.cloneNode(false); g.appendChild(c); L.push({ kunci: k, hantu: true, ke: x.pudar(x.kini), nol: x.kini, urut: 0, el: c, tulis: x.tulis, selesai: function () { c.remove(); } }); });
    L = L.filter(function (x) {
      var o = pindah && dulu[x.kunci], cocok = o && o.kini.length === x.ke.length; x.dari = (cocok ? o.kini : x.nol).slice(); x.kini = x.dari.slice(); x.masuk = !cocok; if (!x.hantu) lama[x.kunci] = x;
      if (x.dari.every(function (v, j) { return Math.abs(v - x.ke[j]) < .005; })) { x.kini = x.ke.slice(); return false; } return true;
    });
    /* kilau yang terus berputar melanjutkan putarannya, tidak melompat ke awal */
    if (isi.getAnimations) isi.getAnimations({ subtree: true }).forEach(function (a) { var t = a.effect && a.effect.getTiming(); if (t && t.iterations === Infinity) a.startTime = 0; });
    var id = ++jalan; if (!L.length) return; var t0 = performance.now(); L.forEach(function (x) { x.tulis(x.kini); });
    requestAnimationFrame(function langkah(t) {
      if (id !== jalan) return; var sisa = false, dt = Math.max(0, t - t0);
      L.forEach(function (x) {
        if (x.usai) return; var lm = x.masuk ? LAMA_MASUK : LAMA_PINDAH, p = (dt - Math.min(x.urut * (x.masuk ? 30 : 12), 420)) / lm;
        if (x.garis && x.masuk) { x.kini = x.ke.map(function (v, j) { var q = x.ke[j - j % 2] / x.garis * .3; return campur(x.dari[j], v, mekar((p - q) / .7)); }); }
        else { var e = x.masuk ? mekar(p) : ikut(p); x.kini = x.ke.map(function (v, j) { return campur(x.dari[j], v, e); }); }
        if (p >= 1) { x.kini = x.ke.slice(); x.usai = true; x.selesai(); } else { sisa = true; x.tulis(x.kini); }
      });
      if (sisa) requestAnimationFrame(langkah);
    });
  }

  if (!tenang.matches) {
    document.documentElement.classList.add('halus');
    window.hitungNaik = function () { };                                 // angka kini ikut mengalir bersama chart
    var amat = new MutationObserver(mulai), pasang = function () { var el = document.getElementById('isi'); if (el === isi) return; isi = el; lama = {}; hal = ''; jalan++; amat.disconnect(); if (isi) { amat.observe(isi, { childList: true }); if (isi.children.length) mulai(); } };
    new MutationObserver(pasang).observe(document.getElementById('app'), { childList: true }); pasang();
  }
})();
