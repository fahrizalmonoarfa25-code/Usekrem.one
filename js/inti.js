/* =====================================================================
 * USEKREM One · inti.js — klien API, lapisan data, sesi, router, kerangka
 * Halaman hanya memakai Q()/T() dan tidak pernah memanggil fetch langsung.
 * ===================================================================== */
'use strict';
var S = SKEMA, VERSI_APP = '1.9.0';

/* ---------- pembantu tampilan */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function e(v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ik(n, k) { return '<svg class="ik ' + (k || '') + '" viewBox="0 -960 960 960" aria-hidden="true"><path d="' + (IKON[n] || '') + '"/></svg>'; }
var _nf = new Intl.NumberFormat('id-ID'), _n1 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function fmt(n) { return n === null || n === undefined || n === '' ? '—' : _nf.format(n); }
function pct(v) { return v === null || v === undefined ? 'N/A' : _n1.format(v) + '%'; }
function rp(n) { return n === null || n === undefined || n === '' ? '—' : (n < 0 ? '−' : '') + 'Rp ' + _nf.format(Math.abs(n)); }
var BLN3 = S.BULAN.map(function (b) { return b.slice(0, 3); }); BLN3[4] = 'Mei'; BLN3[7] = 'Agu';
function tgl(s) { if (!s) return '—'; return +s.slice(8, 10) + ' ' + BLN3[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4) + (s.length > 10 ? ', ' + s.slice(11, 16) : ''); }
function hariIni() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(new Date()); }
function pil(st, teks) { var x = S.STATUS[st] || S.STATUS.BD; return '<span class="pil ' + x.c + '">' + e(teks || x.n) + '</span>'; }
function opsi(daftar, nilai) { return daftar.map(function (x) { var v = x.v !== undefined ? x.v : x, t = x.t !== undefined ? x.t : x; return '<option value="' + e(v) + '"' + (String(v) === String(nilai) ? ' selected' : '') + '>' + e(t) + '</option>'; }).join(''); }
function pilih(aksi, daftar, nilai, label, kelas) { return '<label class="pilih ' + (kelas || '') + '"><span class="sr">' + e(label) + '</span><select data-u="' + aksi + '" aria-label="' + e(label) + '">' + opsi(daftar, nilai) + '</select>' + ik('expand_more') + '</label>'; }
function chip(aksi, daftar, nilai) { return daftar.map(function (x) { return '<button type="button" class="chip" data-a="' + aksi + '" data-v="' + e(x.v) + '" aria-pressed="' + (String(x.v) === String(nilai)) + '">' + e(x.t) + '</button>'; }).join(''); }
function kosong(t, sub) { return '<div class="kosong">' + ik('draft') + '<b>' + e(t) + '</b>' + (sub ? '<span>' + e(sub) + '</span>' : '') + '</div>'; }
function debounce(f, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { f.apply(s, a); }, ms); }; }
function salin(o) { return JSON.parse(JSON.stringify(o)); }

function toast(pesan, jenis) {
  var w = $('#toast'), d = document.createElement('div'); d.className = 'toast ' + (jenis || ''); d.innerHTML = ik(jenis === 'galat' ? 'error' : 'check_circle') + '<span>' + e(pesan) + '</span>';
  w.appendChild(d); while (w.children.length > 3) w.firstChild.remove(); setTimeout(function () { d.remove(); }, jenis === 'galat' ? 6000 : 3000);
}
function galatToast(er) { if (er && er.code !== 'AUTH_REQUIRED') toast(er.message || 'Terjadi kesalahan.', 'galat'); }

/* ---------- modal: o = { judul, isi, kaki, lebar, aksi:{nama:fn}, siap } */
var Modal = {
  buka: function (o) {
    this.tutup(); this.o = o; this.asal = document.activeElement;
    var d = document.createElement('div'); d.id = 'modal'; d.innerHTML = '<div class="mk ' + (o.lebar || '') + '" role="dialog" aria-modal="true" aria-label="' + e(o.judul) + '"><header><h2>' + e(o.judul) + '</h2><button type="button" class="ikb" data-m="tutup" aria-label="Tutup">' + ik('close') + '</button></header><div class="misi">' + o.isi + '</div>' + (o.kaki ? '<footer>' + o.kaki + '</footer>' : '') + '</div>';
    document.body.appendChild(d); var f = $('input,select,textarea,footer button', d); if (f) f.focus(); if (o.siap) o.siap(d);
  },
  tutup: function () { var d = $('#modal'); if (d) { d.remove(); if (this.asal && this.asal.focus) this.asal.focus(); } this.o = null; },
  nilai: function () { var o = {}; $$('#modal [name]').forEach(function (x) { o[x.name] = x.type === 'checkbox' ? x.checked : x.value; }); return o; },
  galat: function (er) { $$('#modal .gl').forEach(function (x) { x.textContent = ''; }); var f = er.fields || {}, ada = false; Object.keys(f).forEach(function (k) { var g = $('#modal .gl[data-g="' + k + '"]'); if (g) { g.textContent = f[k]; ada = true; } }); if (!ada) galatToast(er); }
};
function fld(nama, label, isi, o) { o = o || {}; return '<div class="fld ' + (o.k || '') + '"><label for="m_' + nama + '">' + e(label) + (o.wajib ? ' <i>*</i>' : '') + '</label>' + isi + '<small class="gl" data-g="' + nama + '" role="alert"></small></div>'; }
function inp(nama, label, v, o) { o = o || {}; return fld(nama, label, '<input id="m_' + nama + '" name="' + nama + '" type="' + (o.t || 'text') + '" value="' + e(v) + '"' + (o.a || '') + '>', o); }
function sel(nama, label, daftar, v, o) { return fld(nama, label, '<select id="m_' + nama + '" name="' + nama + '">' + opsi(daftar, v) + '</select>', o); }
function area(nama, label, v, o) { return fld(nama, label, '<textarea id="m_' + nama + '" name="' + nama + '" rows="3">' + e(v) + '</textarea>', o); }
function tanya(judul, isi, teksYa, fn, bahaya) { Modal.buka({ judul: judul, isi: isi, kaki: '<button type="button" class="btn" data-m="tutup">Batal</button><button type="button" class="btn ' + (bahaya ? 'bahaya' : 'utama') + '" data-m="ya">' + e(teksYa) + '</button>', aksi: { ya: fn } }); }

/* ---------- klien API */
function ApiError(c, m, f) { this.code = c || 'SERVER'; this.message = m || 'Terjadi kesalahan.'; this.fields = f || null; }
var TULIS = /\.(simpan|ubah|hapus|reset|aktif|buatSemua|verifikasi|login|gantiSandi|profil|ekspor|batalTK)$/;
var _muat = 0; function bilah(n) { _muat = Math.max(0, _muat + n); document.documentElement.classList.toggle('memuat', _muat > 0); }
var API = {
  panggil: function (aksi, payload, o) {
    o = o || {}; var p = Object.assign({}, payload || {}); if (o.sesudah) p._sesudah = o.sesudah; if (o.tahunAktif) p._ta = 1;
    if (!/^https?:\/\/.+/.test(CONFIG.GAS_URL)) return Promise.reject(new ApiError('CONFIG', 'Konfigurasi belum lengkap. Isi GAS_URL di js/config.js.'));
    if (!o.diam) bilah(1);
    return this._kirim({ action: aksi, token: Sesi.token, payload: p }, 0).then(function (r) {
      if (!o.diam) bilah(-1); luring(false);
      if (r.tokenBaru) Sesi.setToken(r.tokenBaru);
      if (!r.ok) { API.cekSesi(r.error, aksi); throw new ApiError(r.error.code, r.error.message, r.error.fields); }
      return o.penuh ? r : r.data;
    }, function (er) { if (!o.diam) bilah(-1); if (er.code === 'JARINGAN') luring(true); throw er; });
  },
  cekSesi: function (er, aksi) { if (er && er.code === 'AUTH_REQUIRED' && aksi !== 'auth.login') Sesi.keluar(er.message); if (er && er.code === 'GANTI_SANDI') { Sesi.me.ganti = 1; mulai(); } },
  _kirim: function (req, coba) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 45000), baca = !TULIS.test(req.action), ulang = function () { return new Promise(function (ok) { setTimeout(ok, 700 * (coba + 1)); }).then(function () { return API._kirim(req, coba + 1); }); };
    return fetch(CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (s) { clearTimeout(t); return JSON.parse(s); })
      .then(function (r) { return !r.ok && r.error && r.error.code === 'SERVER_BUSY' && coba < 3 ? ulang() : r; },
        function (er) { clearTimeout(t); if (baca && coba < 2) return ulang(); throw new ApiError('JARINGAN', er instanceof SyntaxError ? 'Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.'); });
  }
};
var _luring = false; function luring(v) { if (_luring === v) return; _luring = v; document.documentElement.classList.toggle('luring', v); }

/* ---------- lapisan data: tampil dulu dari cache, segarkan di latar, gabung permintaan */
var Data = {
  c: {}, jalan: {}, ep: 0, antre: null, SEGAR: 45000,
  k: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  intip: function (a, p) { var x = this.c[this.k(a, p)]; return x && !x.wajib ? x.d : undefined; },
  ambil: function (a, p, o) {
    var k = this.k(a, p), x = this.c[k]; o = o || {};
    if (x && !x.wajib && !o.paksa) { if (x.basi || Date.now() - x.t > this.SEGAR) this._net(a, p, k, true); return Promise.resolve(x.d); }
    return this._net(a, p, k, false, o.paksa);
  },
  _net: function (a, p, k, latar, paksa) {
    var me = this, ep = this.ep; if (this.jalan[k] && !paksa) return this.jalan[k];
    var pr = this._antre(a, paksa ? Object.assign({ _fresh: 1 }, p) : p, latar).then(function (d) {
      if (me.jalan[k] === pr) delete me.jalan[k];
      if (ep !== me.ep) { if (latar) return d; return me._net(a, p, k, false); }   // ada penulisan saat data ini diambil: ambil ulang
      var lama = me.c[k], j = JSON.stringify(d); me.c[k] = { d: d, t: Date.now(), j: j }; me.simpan();
      if (latar && (!lama || lama.j !== j)) Router.segar(k); return d;
    }, function (er) { if (me.jalan[k] === pr) delete me.jalan[k]; if (latar) return null; throw er; });
    return (this.jalan[k] = pr);
  },
  _antre: function (a, p, diam) { var me = this; return new Promise(function (ok, no) { if (!me.antre) { me.antre = []; setTimeout(function () { me._kirim(); }, 0); } me.antre.push({ a: a, p: p, ok: ok, no: no, diam: diam }); }); },
  _kirim: function () {
    var q = this.antre; this.antre = null;
    while (q.length) (function (g) {
      var diam = g.every(function (x) { return x.diam; });
      if (g.length === 1) { API.panggil(g[0].a, g[0].p, { diam: diam }).then(g[0].ok, g[0].no); return; }
      API.panggil('batch', { calls: g.map(function (x) { return { action: x.a, payload: x.p }; }) }, { diam: diam }).then(function (h) {
        g.forEach(function (x, i) { var r = h[i] || { error: {} }; if (r.ok) x.ok(r.data); else { API.cekSesi(r.error, x.a); x.no(new ApiError(r.error.code, r.error.message)); } });
      }, function (er) { g.forEach(function (x) { x.no(er); }); });
    })(q.splice(0, 10));
  },
  isi: function (a, p, d) { this.c[this.k(a, p)] = { d: d, t: Date.now(), j: JSON.stringify(d) }; this.simpan(); },
  /* sesudah menulis: tandai awalan tertentu wajib diambil baru, lalu langsung ambil di latar */
  usang: function (awalan) { var me = this; this.ep++; this.jalan = {}; Object.keys(this.c).forEach(function (k) { if (awalan.some(function (w) { return k.indexOf(w) === 0; })) me.c[k].wajib = true; }); },
  panaskan: function (l) { var me = this; l.forEach(function (x) { var k = me.k(x[0], x[1]), c = me.c[k]; if ((!c || c.wajib) && !me.jalan[k]) me._net(x[0], x[1], k, true); }); },
  bersih: function () { this.c = {}; this.jalan = {}; this.ep++; try { sessionStorage.removeItem('uk_data'); } catch (x) { } },
  simpan: debounce(function () { try { var o = {}; Object.keys(Data.c).forEach(function (k) { if (!Data.c[k].wajib) o[k] = Data.c[k].d; }); sessionStorage.setItem('uk_data', JSON.stringify({ u: Sesi.me && Sesi.me.id, c: o })); } catch (x) { try { sessionStorage.removeItem('uk_data'); } catch (y) { } } }, 1000),
  pulih: function () { try { var o = JSON.parse(sessionStorage.getItem('uk_data') || 'null'); if (o && o.u === Sesi.me.id) Object.keys(o.c).forEach(function (k) { Data.c[k] = { d: o.c[k], t: 0, basi: true, j: JSON.stringify(o.c[k]) }; }); } catch (x) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ---------- sesi (hanya sessionStorage: hilang saat tab ditutup) */
var Sesi = {
  token: '', me: null,
  baca: function () { try { var o = JSON.parse(sessionStorage.getItem('uk_sesi') || 'null'); if (o) { this.token = o.t; this.me = o.me; return true; } } catch (x) { } return false; },
  tulis: function () { try { sessionStorage.setItem('uk_sesi', JSON.stringify({ t: this.token, me: this.me })); } catch (x) { } },
  setToken: function (t) { this.token = t; this.tulis(); },
  masuk: function (d) { this.token = d.token; this.me = d.me; this.tulis(); },
  keluar: function (pesan) { this.token = ''; this.me = null; BOOT = null; if (typeof Form !== 'undefined') Form.bersih(); Data.bersih(); try { sessionStorage.clear(); } catch (x) { } Modal.tutup(); mulai(); if (pesan) toast(pesan, 'galat'); }
};
var BOOT = null;
function dinas() { return Sesi.me.peran === 'DINAS'; }
function pkmAktif() { return BOOT.pkm.filter(function (p) { return p.a; }); }
function namaPkm(id) { var p = BOOT.pkm.filter(function (x) { return x.id === id; })[0]; return p ? p.n : id; }
function periode(t, b) { return BOOT.periode.filter(function (p) { return p.t === t && p.b === b; })[0] || null; }
function daftarTahun() { var o = {}; BOOT.periode.forEach(function (p) { o[p.t] = 1; }); o[BOOT.set.tahun] = 1; o[ST.tahun] = 1; return Object.keys(o).map(Number).sort().reverse(); }

/* ---------- keadaan filter bersama */
var ST = { tahun: 0, per: { j: 'B', n: 1 }, bulan: 1, d: { j: null, kat: 'gizi', seg: 0, jal: '', pkm: '' }, jenjang: 'SD', bag: 0 };
function awalST() {
  var t = BOOT.set.tahun, tutup = 0; BOOT.periode.forEach(function (p) { if (p.t === t && p.s === 'Tutup' && p.b < BOOT.set.bulan) tutup = Math.max(tutup, p.b); });
  ST.tahun = t; ST.bulan = BOOT.set.bulan; ST.per = { j: 'B', n: tutup || Math.max(1, BOOT.set.bulan - 1) };
}
/* ---------- router: bila data sudah ada di cache, halaman digambar saat itu juga */
var Halaman = {}, Router = {
  seq: 0, id: '',
  pergi: function (id) { if (location.hash === '#/' + id) this.gambar(true); else location.hash = '#/' + id; },
  menu: function () { var o = []; MENU[Sesi.me.peran].forEach(function (g) { g.i.forEach(function (x) { o.push(x); }); }); return o; },
  gambar: function (tetap) {
    if (!BOOT) return; var ada = this.menu(), id = location.hash.slice(2), me = this; if (!ada.some(function (x) { return x[0] === id; })) id = ada[0][0];
    var h = Halaman[id], el = $('#isi'), seq = ++this.seq, ganti = id !== this.id; this.id = id; document.title = h.judul + ' · USEKREM One';
    if (ganti) { $$('#sisi a').forEach(function (a) { if (a.getAttribute('href') === '#/' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); document.body.classList.remove('laci'); if (h.masuk) h.masuk(); }
    var perlu = h.muat ? h.muat() : [], siap = perlu.map(function (x) { return Data.intip(x[0], x[1]); });
    var tampil = function (d) { if (seq !== me.seq) return; Radar.tutup(); var y = window.scrollY, main = (ganti || !me.diam) && /^(dash-|ang-rekap)/.test(id); me.diam = false; el.classList.toggle('gerak', /^(dash-|ang-rekap)/.test(id)); el.classList.toggle('hidup', main); el.classList.toggle('baru', main && ganti); el.innerHTML = h.html.apply(h, d); if (main) hitungNaik(el); el.classList.remove('redup'); if (h.pasang) h.pasang(el); window.scrollTo(0, ganti && !tetap ? 0 : y); lonceng(); };
    if (siap.every(function (x) { return x !== undefined; })) { tampil(siap); perlu.forEach(function (x) { Q(x[0], x[1]); }); return; }
    var tk = setTimeout(function () { if (seq === me.seq) { if (ganti || !el.children.length) el.innerHTML = kerangka(h); else el.classList.add('redup'); } }, 90);
    Promise.all(perlu.map(function (x) { return Q(x[0], x[1]); })).then(function (d) { clearTimeout(tk); tampil(d); }, function (er) {
      clearTimeout(tk); if (seq !== me.seq || er.code === 'AUTH_REQUIRED') return; Radar.tutup(); el.classList.remove('redup');
      el.innerHTML = '<div class="kartu galat-hal">' + ik('cloud_off') + '<b>Data belum dapat dimuat</b><p>' + e(er.message) + '</p><button type="button" class="btn utama" data-a="ulangi">Coba lagi</button></div>';
    });
  },
  /* data latar berubah: gambar ulang tanpa mengganggu orang yang sedang mengetik */
  /* hanya bila data yang berubah memang dipakai halaman ini; data menu lain tidak memicu gambar ulang */
  segar: function (k) { var h = Halaman[this.id]; lonceng(); if (h && h.muat && h.muat().some(function (x) { return Data.k(x[0], x[1]) === k; })) this._segar(); },
  _segar: debounce(function () { var h = Halaman[Router.id], a = document.activeElement; if (!BOOT || !h || $('#modal') || (h.jaga && h.jaga()) || (a && a.closest('#isi') && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return; Router.diam = true; Router.gambar(true); }, 120)
};
/* angka utama menghitung naik saat halaman dibuka; teks akhir selalu sama persis dengan aslinya */
var _naik = 0;
function hitungNaik(el) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var id = ++_naik, l = $$('.kpi .ka b,.angka-besar b,.donat>div>b,.lp-kartu b', el).filter(function (b) { return !b.children.length; }).map(function (b) { var t = b.textContent, m = t.match(/\d[\d.]*(,\d+)?/); return m ? { b: b, t: t, a: t.slice(0, m.index), z: t.slice(m.index + m[0].length), v: parseFloat(m[0].replace(/\./g, '').replace(',', '.')), d: (m[1] || ',').length - 1 } : null; }).filter(function (x) { return x && x.v; });
  l.forEach(function (x) { x.f = new Intl.NumberFormat('id-ID', { minimumFractionDigits: x.d, maximumFractionDigits: x.d }); });
  var t0 = performance.now(), akhir = function () { l.forEach(function (x) { x.b.textContent = x.t; }); };
  (function langkah(t) { if (id !== _naik) return akhir(); var p = Math.min(1, Math.max(0, (t - t0) / 800)), q = 1 - Math.pow(1 - p, 3); if (p >= 1) return akhir(); l.forEach(function (x) { x.b.textContent = x.a + x.f.format(x.v * q) + x.z; }); requestAnimationFrame(langkah); })(t0);
}
function kerangka(h) { return kepala(h.judul, 'Memuat data…', '') + '<div class="kpi4">' + Array(5).join('<div class="kartu rgk"></div>') + '</div><div class="kartu rgk besar"></div>'; }
function logo2(k) { return '<span class="logo2 ' + (k || '') + '"><img src="img/logo-kabgor.png" alt="Pemerintah Kabupaten Gorontalo"><img src="img/logo-uks.png" alt="TRIAS UKS"></span>'; }
function kepala(judul, sub, kanan) {
  var m = Sesi.me, nm = m.nama || m.username, ini = nm.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase() || 'U';
  return '<header class="kepala"><button type="button" class="ikb hp" data-a="laci" aria-label="Buka menu">' + ik('menu') + '</button><div class="jd"><h1>' + e(judul) + '</h1><p>' + sub + '</p></div>' +
    '<div class="cariG">' + ik('search') + '<input data-cg type="search" placeholder="' + (dinas() ? 'Cari menu atau Puskesmas…' : 'Cari menu…') + '" aria-label="Cari" autocomplete="off"><ul></ul></div>' +
    '<button type="button" class="ikb lonceng" data-a="notif" aria-label="Pemberitahuan">' + ik('notifications') + '<i hidden></i></button>' +
    '<div class="akun"><i aria-hidden="true">' + e(ini) + '</i><span><b>' + e(nm) + '</b><small>' + e(dinas() ? 'Admin Dinas Kesehatan' : 'Puskesmas ' + namaPkm(m.pkm)) + '</small></span><button type="button" class="ikb" data-a="keluar" aria-label="Keluar" title="Keluar">' + ik('logout') + '</button></div></header>' +
    '<div class="saring saring-kepala">' + (kanan || '') + '</div>';
}
/* pencarian: nama menu, dan (Dinas) nama Puskesmas */
document.addEventListener('input', function (ev) {
  var t = ev.target; if (!t.matches || !t.matches('[data-cg]')) return; var q = t.value.trim().toLowerCase(), ul = t.nextElementSibling;
  if (!q) { ul.innerHTML = ''; return; }
  var l = Router.menu().filter(function (x) { return x[1].toLowerCase().indexOf(q) >= 0; }).map(function (x) { return ['m', x[0], x[1]]; });
  if (dinas()) pkmAktif().forEach(function (p) { if (('puskesmas ' + p.n).toLowerCase().indexOf(q) >= 0) l.push(['p', p.id, 'Puskesmas ' + p.n]); });
  ul.innerHTML = l.slice(0, 8).map(function (x) { return '<li><button type="button" data-a="cari" data-j="' + x[0] + '" data-v="' + e(x[1]) + '">' + e(x[2]) + '</button></li>'; }).join('') || '<li><button type="button" disabled>Tidak ditemukan</button></li>';
});
function pilihTahun() { return pilih('tahun', daftarTahun().map(function (t) { return { v: t, t: 'Tahun: ' + t }; }), ST.tahun, 'Tahun'); }
function pilihBulan() { return pilih('bulan', S.BULAN.map(function (b, i) { return { v: i + 1, t: 'Bulan: ' + b }; }), ST.bulan, 'Bulan'); }
function pilihPeriode() {
  var p = ST.per; return pilihTahun() + pilih('jper', [{ v: 'B', t: 'Periode: Bulanan' }, { v: 'T', t: 'Periode: Triwulan' }, { v: 'Y', t: 'Periode: Tahunan' }], p.j, 'Jenis periode') +
    (p.j === 'B' ? pilih('nper', S.BULAN.map(function (b, i) { return { v: i + 1, t: 'Bulan: ' + b }; }), p.n, 'Bulan') : p.j === 'T' ? pilih('nper', ['I', 'II', 'III', 'IV'].map(function (b, i) { return { v: i + 1, t: 'Triwulan ' + b }; }), p.n, 'Triwulan') : '');
}
var AksiUmum = {
  cari: function (el) { var j = el.dataset.j, v = el.dataset.v; el.closest('ul').innerHTML = ''; if (j === 'm') Router.pergi(v); else { ST.d.pkm = v; Router.pergi('dash-uks'); } },
  daerah: function () { profilDaerah(); }, info: function (el) { halInfo(el.dataset.v); },
  ulangi: function () { Router.gambar(true); }, laci: function () { document.body.classList.toggle('laci'); },
  jper: function (el) { var j = el.dataset.v, p = ST.per; if (j === p.j) return; var b = p.j === 'B' ? p.n : p.j === 'T' ? p.n * 3 : BOOT.set.bulan; ST.per = { j: j, n: j === 'B' ? b : j === 'T' ? Math.ceil(b / 3) : 1 }; Router.gambar(true); },
  keluar: function () { var k = typeof Form !== 'undefined' && Form.adaKotor(); tanya('Keluar dari aplikasi?', '<p>' + (k ? 'Ada isian yang belum tersimpan ke server. Isian itu akan hilang bila Anda keluar sekarang.' : 'Anda perlu masuk kembali untuk melanjutkan.') + '</p>', 'Keluar', function () { Sesi.keluar(); }, k); },
  notif: function () { var l = pemberitahuan(); Modal.buka({ judul: 'Pemberitahuan', isi: l.length ? '<ul class="notif">' + l.map(function (x) { return '<li><a href="#/' + x.h + '" data-m="tutup">' + ik(x.i) + '<span><b>' + e(x.t) + '</b><small>' + e(x.s) + '</small></span></a></li>'; }).join('') + '</ul>' : kosong('Tidak ada pemberitahuan baru') }); }
};
var UbahUmum = { tahun: function (v) { ST.tahun = +v; Router.gambar(true); panas(); }, bulan: function (v) { ST.bulan = +v; Router.gambar(true); }, nper: function (v) { ST.per.n = +v; Router.gambar(true); } };
function pemberitahuan() {
  var o = [], t = BOOT.set.tahun, b = BOOT.set.bulan, g = BOOT.set.ingat || {};
  var sisa = function (d) { return Math.round((Date.parse(d) - Date.parse(hariIni())) / 864e5); };
  if (dinas()) {
    var l = Data.intip('adm.laporan', { tahun: t }) || [], n = l.filter(function (x) { return x[5] === 'MV'; }).length, lm = l.filter(function (x) { return x[7] > 0 && x[5] === 'MV'; }).length;
    if (n) o.push({ i: 'hourglass_top', t: fmt(n) + ' laporan menunggu verifikasi', s: 'Tahun ' + t, h: 'verifikasi' });
    if (g.telat && lm) o.push({ i: 'schedule', t: fmt(lm) + ' laporan menunggu verifikasi dikirim terlambat', s: 'Tahun ' + t, h: 'verifikasi' });
    if (g.telat && adaLaporan()) BOOT.periode.filter(function (p) { return p.t === t && p.s === 'Buka' && p.d && sisa(p.d) < 0 && p.b >= b - 2; }).forEach(function (p) {
      var sudah = {}; l.forEach(function (x) { if (x[2] === p.b && (x[5] === 'MV' || x[5] === 'TV' || x[5] === 'TK')) sudah[x[1] + x[3] + x[4]] = 1; });
      var kurang = pkmAktif().filter(function (k) { return S.LAPOR.some(function (q) { return BOOT.set.modul[q.m] && !sudah[k.id + q.m + q.j]; }); }).length;
      if (kurang) o.push({ i: 'warning', t: kurang + ' Puskesmas belum lengkap melapor ' + S.BULAN[p.b - 1], s: 'Tenggat ' + tgl(p.d) + ' sudah lewat', h: 'monitoring' });
    });
  } else {
    var d = Data.intip('pkm.data', { tahun: t });
    if (d) d.lap.filter(function (x) { return x.status === 'PP'; }).forEach(function (x) { o.push({ i: 'edit_note', t: namaLap(x) + ' perlu diperbaiki', s: S.BULAN[x.bulan - 1] + ' ' + x.tahun + ' · ' + x.catatan, h: 'status' }); });
    BOOT.periode.filter(function (p) { return p.s === 'Buka' && p.d && p.t === t; }).forEach(function (p) {
      var z = sisa(p.d); if (!((z > 1 && z <= 7 && g.h7) || (z === 1 && g.h1) || (z <= 0 && z >= -7 && g.h0))) return;
      var sudah = {}; (d ? d.lap : []).forEach(function (x) { if (x.bulan === p.b && (x.status === 'MV' || x.status === 'TV' || x.status === 'TK')) sudah[x.modul + x.jenjang] = 1; });
      var kurang = S.LAPOR.filter(function (q) { return BOOT.set.modul[q.m] && !sudah[q.m + q.j]; }).length;
      if (kurang) o.push({ i: 'schedule', t: (z < 0 ? 'Tenggat ' + S.BULAN[p.b - 1] + ' sudah lewat' : z === 0 ? 'Hari ini tenggat ' + S.BULAN[p.b - 1] : z + ' hari lagi tenggat ' + S.BULAN[p.b - 1]) + ' · ' + kurang + ' laporan belum dikirim', s: tgl(p.d), h: 'status', penting: z <= 1 });
    });
  }
  return o;
}
function adaLaporan() { return (Data.intip('adm.laporan', { tahun: BOOT.set.tahun }) || []).length > 0; }
function namaLap(x) { return x.modul === 'UKS' ? 'UKS ' + (S.JENJANG.filter(function (j) { return j.id === x.jenjang; })[0] || {}).n : (S.MODUL[x.modul] || { n: x.modul }).n; }
function lonceng() { var i = $('.lonceng i'); if (i) i.hidden = !pemberitahuan().some(function (x) { return x.i !== 'schedule' || x.penting; }); }

/* ---------- panel identitas & halaman informasi (baca saja) */
function profilDaerah() {
  var br = function (l) { return '<div class="tbl"><table><tbody>' + l.map(function (x) { return '<tr><td>' + e(x[0]) + '</td><td><b>' + e(x[1] || '—') + '</b></td></tr>'; }).join('') + '</tbody></table></div>'; };
  if (dinas()) { var W = S.WILAYAH.map(function (w) { return ['Wilayah ' + w, pkmAktif().filter(function (p) { return p.w === w; }).length + ' Puskesmas']; }); Modal.buka({ judul: 'Profil Daerah', isi: br([['Kabupaten', 'Gorontalo'], ['Instansi', 'Dinas Kesehatan'], ['Jumlah Puskesmas', String(pkmAktif().length)]].concat(W, [['Kepala Dinas', BOOT.set.kadis], ['NIP', BOOT.set.kadisNip]])) }); }
  else { var p = BOOT.pkm[0] || {}; Modal.buka({ judul: 'Profil Puskesmas', isi: br([['Puskesmas', p.n], ['Kecamatan', p.kec], ['Wilayah', p.w], ['Kepala Puskesmas', p.kep], ['NIP', p.nip], ['Kabupaten', 'Gorontalo']]) }); }
}
function halInfo(k) {
  var H = {
    panduan: ['Panduan UKS', '<ol><li>Buka menu Input Laporan Bulanan, lalu pilih bulan dan jenjang.</li><li>Isi semua kolom. Tulis 0 bila tidak ada.</li><li>Bila tidak ada agenda, centang <b>Tidak ada kegiatan bulan ini</b>.</li><li>Periksa kolom berwarna merah, lalu Kirim Laporan.</li><li>Pantau hasil verifikasi di menu Status Verifikasi.</li></ol>'],
    privasi: ['Kebijakan Privasi', '<p>USEKREM One hanya menyimpan data agregat. Tidak ada data peserta didik per orang atau per kasus. Data tersimpan di Google Sheets milik Dinas Kesehatan. Akun Puskesmas hanya dapat melihat datanya sendiri. Aktivitas penting dicatat di audit log.</p>'],
    bantuan: ['Bantuan Teknis', '<p>Lupa kata sandi atau akun terkunci: hubungi Admin Dinas Kesehatan Kabupaten Gorontalo. Bila data tidak muncul, periksa koneksi internet lalu muat ulang halaman.</p>']
  }[k];
  Modal.buka({ judul: H[0], isi: H[1] });
}

/* ---------- menu per peran */
var G_DASH = { n: 'Dashboard', i: [['dash-uks', 'UKS', 'school'], ['dash-spm', 'SPM', 'assignment_turned_in'], ['dash-ckg', 'CKG', 'medical_services']] };
var MENU = {
  DINAS: [
    { n: 'Dashboard', i: G_DASH.i.concat([['dash-str', 'Stratifikasi UKS', 'layers']]) },
    { n: 'Sasaran', i: [['sasaran', 'Input Sasaran & Target', 'target']] },
    { n: 'Anggaran', i: [['ang-rekap', 'Realisasi Anggaran', 'account_balance_wallet']] },
    { n: 'Monitoring dan Evaluasi', i: [['verifikasi', 'Verifikasi Pelaporan', 'fact_check'], ['monitoring', 'Monitoring Pengisian', 'checklist'], ['rtl', 'Rencana Tindak Lanjut', 'assignment'], ['rilis', 'Rilis Data', 'description']] },
    { n: 'Administrasi', i: [['pengguna', 'Manajemen Pengguna', 'manage_accounts'], ['audit', 'Audit Log', 'history'], ['akun', 'Pengaturan', 'settings']] }],
  PKM: [G_DASH,
    { n: 'Input Laporan Bulanan', i: [['in-uks', 'Input UKS', 'school'], ['in-str', 'Input Stratifikasi UKS', 'layers'], ['in-spm', 'Input SPM', 'assignment_add'], ['in-ckg', 'Input CKG', 'post_add']] },
    { n: 'Anggaran', i: [['pagu-awal', 'Pagu Awal', 'account_balance_wallet'], ['pagu-ubah', 'Pagu Perubahan', 'published_with_changes'], ['realisasi', 'Realisasi Anggaran', 'payments'], ['sisa', 'Sisa Anggaran', 'savings']] },
    { n: 'Monitoring dan Evaluasi', i: [['status', 'Status Verifikasi', 'fact_check'], ['rtl', 'Rencana Tindak Lanjut', 'assignment'], ['rilis', 'Rilis Data', 'description']] }]
};
function kerangkaApp() {
  var m = Sesi.me, nm = dinas() ? 'Dinas Kesehatan' : 'Puskesmas ' + namaPkm(m.pkm);
  $('#app').innerHTML = '<a class="lewati" href="#isi">Lewati ke isi</a><aside id="sisi" aria-label="Menu utama"><div class="merek"><span class="lgk uks"><img src="img/logo-uks.png" alt=""><i></i></span><div><b>USEKREM One</b><small>' + e(dinas() ? 'Kabupaten Gorontalo' : nm) + '</small></div></div><nav>' +
    MENU[m.peran].map(function (g) { return '<h2>' + e(g.n) + '</h2>' + g.i.map(function (x) { return '<a href="#/' + x[0] + '">' + ik(x[2]) + '<span>' + e(x[1]) + '</span></a>'; }).join(''); }).join('') +
    '</nav><div class="org"><div><span class="lgk kab"><img src="img/logo-kabgor.png" alt="Logo Kabupaten Gorontalo"><i></i></span><b>' + e(nm) + '</b></div><p>' + (dinas() ? 'Data kesehatan sekolah & remaja Kabupaten Gorontalo' : 'Pelaporan UKS & remaja Puskesmas') + '</p><button type="button" data-a="daerah">Profil Daerah</button></div></aside><div class="tirai" data-a="laci"></div><div id="utama"><main id="isi" tabindex="-1"></main><footer class="kaki"><span>© ' + hariIni().slice(0, 4) + ' USEKREM One · Dinas Kesehatan Kabupaten Gorontalo</span><span><button type="button" data-a="info" data-v="panduan">Panduan UKS</button><button type="button" data-a="info" data-v="privasi">Kebijakan Privasi</button><button type="button" data-a="info" data-v="bantuan">Bantuan Teknis</button></span></footer></div><div class="luring-bar" role="status">' + ik('cloud_off') + 'Tidak terhubung. Data yang tampil adalah data terakhir.</div>';
  Router.id = '';
}
/* Ambil lebih dulu semua data setahun saat senggang: setelah ini pindah menu tidak menunggu server. */
function panas() {
  var t = { tahun: ST.tahun }, d = function (m) { return ['dash.data', { tahun: ST.tahun, modul: m }]; }, l = dinas() ? [d('UKS'), d('SPM'), d('CKG'), d('STR'), ['adm.laporan', t], ['ang.data', t], ['sasaran.data', t], ['rtl.list', t], ['pengguna.list', {}]] : [['pkm.data', t], ['rtl.list', t]];
  setTimeout(function () { if (BOOT) Data.panaskan(l); }, 60);
}
function dataAwal(t, peran) { return peran === 'DINAS' ? [['dash.data', { tahun: t, modul: 'UKS' }], ['dash.data', { tahun: t, modul: 'SPM' }], ['dash.data', { tahun: t, modul: 'STR' }], ['adm.laporan', { tahun: t }]] : [['pkm.data', { tahun: t }]]; }

/* ---------- mulai */
/* tahun aktif diingat di perangkat (hanya angka tahun) agar login berikutnya langsung membawa data yang tepat */
function tahunTebak() { var t = 0; try { t = +localStorage.getItem('uk_tahun'); } catch (x) { } return t > 2000 && t < 2100 ? t : +hariIni().slice(0, 4); }
function pakaiBoot(b) { BOOT = b; Sesi.me = b.me; Sesi.tulis(); try { localStorage.setItem('uk_tahun', b.set.tahun); } catch (x) { } try { sessionStorage.setItem('uk_boot', JSON.stringify(b)); } catch (x) { } }
function mulai() {
  if (!Sesi.me && !Sesi.baca()) { Radar.tutup(); return halMasuk(); }
  if (Sesi.me.ganti) { Radar.tutup(); return halSandi(); }
  var b = null; try { b = JSON.parse(sessionStorage.getItem('uk_boot') || 'null'); } catch (x) { }
  var jalan = function () { awalST(); kerangkaApp(); if (typeof Form !== 'undefined') Form.pulih(); Router.gambar(); panas(); };
  if (b && b.me.id === Sesi.me.id) {                                 // muat ulang tab: gambar dari simpanan, periksa di latar
    pakaiBoot(b); Data.pulih(); jalan();
    API.panggil('auth.boot', {}, { diam: true }).then(function (n) { if (JSON.stringify(n) !== JSON.stringify(b)) { pakaiBoot(n); kerangkaApp(); Router.gambar(true); } }).catch(function () { });
  } else {
    Radar.buka();
    API.panggil('auth.boot').then(function (n) { pakaiBoot(n); jalan(); Radar.batas(); }, function (er) { Radar.tutup(); if (er.code !== 'AUTH_REQUIRED') { $('#app').innerHTML = '<div class="awal"><p>' + e(er.message) + '</p><button type="button" class="btn utama" data-a="mulai">Coba lagi</button></div>'; } });
  }
}
AksiUmum.mulai = mulai;
function halMasuk() {
  document.title = 'Masuk · USEKREM One';
  $('#app').innerHTML = '<div class="masuk hal-login"><section><i class="bul"></i><i class="bul b"></i>' + BUTIR + judulHuruf('USEKREM One') + '<p>Usaha Kesehatan Sekolah &amp; Remaja Terintegrasi</p><figure>' + ADEGAN + '</figure>' + GARIS_EKG + '<footer><span>Dinas Kesehatan Kabupaten Gorontalo</span><b>23 Puskesmas</b></footer></section><form id="fMasuk" novalidate>' + logoGerak() + '<h2>Selamat datang</h2><p class="ket">Masuk ke pusat kendali pelaporan 23 Puskesmas Kabupaten Gorontalo</p><div class="fld"><label for="un">Nama pengguna</label><input id="un" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="puskesmas.limboto"></div><div class="fld"><label for="pw">Kata sandi</label><div class="sandi"><input id="pw" name="password" type="password" autocomplete="current-password"><button type="button" class="ikb" data-a="lihatSandi" aria-label="Tampilkan kata sandi">' + ik('visibility') + '</button></div></div><p class="gl" id="glMasuk" role="alert"></p><button class="btn utama lebar">Masuk ' + ik('arrow_forward') + '</button><p class="ket">Login pertama? Anda akan diminta mengganti kata sandi sementara. Lupa kata sandi? Hubungi Admin Dinas Kesehatan.</p></form></div>';
  $('#un').focus(); if (/^https/.test(CONFIG.GAS_URL)) fetch(CONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { });   // bangunkan server selagi mengetik
}
AksiUmum.lihatSandi = function (el) { var i = el.parentNode.querySelector('input'), b = i.type === 'password'; i.type = b ? 'text' : 'password'; el.innerHTML = ik(b ? 'visibility_off' : 'visibility'); el.setAttribute('aria-label', b ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); };
function halSandi() {
  document.title = 'Ganti kata sandi · USEKREM One';
  $('#app').innerHTML = '<div class="masuk satu"><form id="fSandi" class="kartu" novalidate><h2>Buat kata sandi baru</h2><p class="ket">Kata sandi sementara hanya untuk masuk pertama kali. Minimal 8 karakter, memuat huruf dan angka.</p>' + [['lama', 'Kata sandi sementara', 'current-password'], ['baru', 'Kata sandi baru', 'new-password'], ['ulang', 'Ulangi kata sandi baru', 'new-password']].map(function (x) { return '<div class="fld"><label for="s_' + x[0] + '">' + x[1] + '</label><div class="sandi"><input id="s_' + x[0] + '" name="' + x[0] + '" type="password" autocomplete="' + x[2] + '"><button type="button" class="ikb" data-a="lihatSandi" aria-label="Tampilkan kata sandi">' + ik('visibility') + '</button></div><small class="gl" data-g="' + x[0] + '" role="alert"></small></div>'; }).join('') + '<button class="btn utama lebar">Simpan dan lanjutkan</button></form></div>'; $('#s_lama').focus();
}
function kirimSandi(f, selesai) {
  var g = function (k, t) { $$('.gl', f).forEach(function (x) { x.textContent = x.dataset.g === k ? t : ''; }); }; g();
  if (f.baru.value !== f.ulang.value) return g('ulang', 'Kata sandi tidak sama.');
  var b = $('button.utama', f); b.disabled = true;
  T('auth.gantiSandi', { lama: f.lama.value, baru: f.baru.value }).then(function (d) { Sesi.masuk(d); selesai(); }).catch(function (er) { b.disabled = false; var k = Object.keys(er.fields || {})[0]; if (k) g(k, er.fields[k]); else galatToast(er); });
}
document.addEventListener('submit', function (ev) {
  var f = ev.target; ev.preventDefault();
  if (f.id === 'fMasuk') {
    var b = $('button.utama', f), g = $('#glMasuk'); if (!f.username.value.trim() || !f.password.value) { g.textContent = 'Isi username dan kata sandi.'; return; }
    b.disabled = true; b.textContent = 'Memeriksa…'; g.textContent = ''; Radar.buka();
    var pk = /^admin/i.test(f.username.value.trim()) ? 'DINAS' : 'PKM', th = tahunTebak(), aw = dataAwal(th, pk);
    /* masuk + kerangka + data halaman pertama dalam satu perjalanan */
    T('auth.login', { username: f.username.value, password: f.password.value }, { penuh: true, tahunAktif: 1, sesudah: [['auth.boot', {}]].concat(aw) }).then(function (r) {
      if (r.tahun) aw = dataAwal(r.tahun, pk);                        // server mengganti tebakan dengan tahun aktif
      Data.bersih(); try { sessionStorage.clear(); } catch (x) { } Sesi.masuk(r.data); var s = r.sesudah || []; if (Sesi.me.ganti) { Radar.tutup(); return halSandi(); }
      if (s[0] && s[0].ok) { pakaiBoot(s[0].data); aw.forEach(function (q, i) { if (s[i + 1] && s[i + 1].ok) Data.isi(q[0], q[1], s[i + 1].data); }); awalST(); location.hash = '#/dash-uks'; kerangkaApp(); Router.gambar(); panas(); Radar.batas(); } else mulai();
    }).catch(function (er) { Radar.tutup(); b.disabled = false; b.innerHTML = 'Masuk ' + ik('arrow_forward'); g.textContent = er.message; f.classList.add('goyang'); setTimeout(function () { f.classList.remove('goyang'); }, 450); f.password.focus(); f.password.select(); });
  }
  if (f.id === 'fSandi') kirimSandi(f, function () { mulai(); });
  if (f.id === 'fGanti') kirimSandi(f, function () { toast('Kata sandi diperbarui.'); f.reset(); $('button.utama', f).disabled = false; });
});

/* ---------- peristiwa didelegasikan */
document.addEventListener('click', function (ev) {
  var m = ev.target.closest('[data-m]'); if (m && Modal.o) { var k = m.dataset.m; if (k === 'tutup') Modal.tutup(); else if (Modal.o.aksi && Modal.o.aksi[k]) Modal.o.aksi[k](m, ev); return; }
  if (ev.target.id === 'modal') return Modal.tutup();
  var a = ev.target.closest('[data-a]'); if (!a || a.disabled) return; var n = a.dataset.a, h = Halaman[Router.id]; if (BOOT && h && h.aksi && h.aksi[n]) h.aksi[n](a, ev); else if (AksiUmum[n]) AksiUmum[n](a, ev);
});
document.addEventListener('change', function (ev) { var a = ev.target.closest('[data-u]'); if (!a) return; var n = a.dataset.u, h = Halaman[Router.id], v = a.type === 'checkbox' ? a.checked : a.value; if (h && h.ubah && h.ubah[n]) h.ubah[n](v, a); else if (UbahUmum[n]) UbahUmum[n](v, a); else { var f = (h && h.aksi && h.aksi[n]) || AksiUmum[n]; if (f) f({ dataset: { v: v } }); } });
document.addEventListener('input', function (ev) { var h = Halaman[Router.id]; if (h && h.ketik && ev.target.closest('#isi')) h.ketik(ev.target, ev); });
document.addEventListener('keydown', function (ev) {
  if (ev.key === 'Escape') { if (Modal.o) Modal.tutup(); document.body.classList.remove('laci'); }
  if (ev.key === 'Tab' && Modal.o) { var f = $$('#modal button,#modal input,#modal select,#modal textarea,#modal a').filter(function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return; if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); } }
});
window.addEventListener('hashchange', function () { if (BOOT) { Modal.tutup(); Router.gambar(); } });
document.addEventListener('visibilitychange', function () { if (!document.hidden && BOOT) { var h = Halaman[Router.id]; if (h && h.muat) h.muat().forEach(function (x) { Q(x[0], x[1]).catch(function () { }); }); } });
