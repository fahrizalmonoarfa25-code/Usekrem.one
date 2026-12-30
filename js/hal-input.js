/* =====================================================================
 * USEKREM One · hal-input.js — formulir laporan bulanan Puskesmas
 * Isian disimpan otomatis sebagai draf 1,5 detik setelah berhenti mengetik.
 * Nilai yang diisi adalah nilai bulan itu saja; kumulatif dihitung sistem.
 * ===================================================================== */
'use strict';
var SEMUA_ST = { TV: 1, MV: 1, PP: 1, DR: 1 };

/* ---------- penyimpan formulir: tetap hidup saat pindah menu, dan pulih setelah F5 */
var Form = {
  f: {},
  ambil: function (d, modul, jenjang, bulan) {
    var id = S.idLaporan(Sesi.me.pkm, ST.tahun, modul, jenjang, bulan), srv = d.lap.filter(function (x) { return x.id === id; })[0], x = this.f[id];
    if (!x || (!x.kotor && !x.kirim && srv && srv.rev !== x.rev)) x = this.f[id] = { id: id, modul: modul, jenjang: jenjang, bulan: bulan, tahun: ST.tahun, data: srv ? salin(srv.data) : {}, rev: srv ? srv.rev : 0, status: srv ? srv.status : 'BD', tk: !!(srv && srv.data && srv.data._tk), disimpan: srv ? srv.disimpan : '', catatan: srv ? srv.catatan : '', galat: {} };
    return x;
  },
  kunci: function (x) {              // alasan formulir tidak dapat diubah, atau ''
    if (x.status === 'MV') return 'Laporan sudah dikirim dan menunggu verifikasi Dinas Kesehatan.'; if (x.status === 'TV') return 'Laporan sudah terverifikasi. Hubungi Admin Dinas bila perlu dibuka kembali.';
    if (x.status === 'TK') return 'Ditandai tidak ada kegiatan bulan ini. Semua isian bernilai 0. Hapus centang untuk mengisi.';
    var p = periode(x.tahun, x.bulan); if (!p || p.s !== 'Buka') return 'Periode ' + S.BULAN[x.bulan - 1] + ' ' + x.tahun + ' belum dibuka atau sudah ditutup oleh Dinas Kesehatan.';
    if (!BOOT.set.modul[x.modul]) return 'Modul ini sedang dinonaktifkan oleh Dinas Kesehatan.'; return '';
  },
  set: function (x, k, v) { if (x.modul === 'ANG') { var p = k.split('.'); x.data[p[0]] = x.data[p[0]] || {}; x.data[p[0]][p[1]] = v; } else x.data[k] = v; x.kotor = true; x.disentuh = true; delete x.galat[k]; x.galat = Object.assign({}, S.bersihkan(x.modul, x.data).galat); this.jadwal(x); this.ingat(); },
  jadwal: function (x) { clearTimeout(x.t); var me = this; x.t = setTimeout(function () { me.simpan(x, true); }, 1500); },
  simpan: function (x, auto, kirim) {
    var me = this; clearTimeout(x.t);
    if (Object.keys(x.galat).length) { this.tanda(x); return Promise.reject(new ApiError('VALIDATION', 'Periksa isian yang ditandai.', x.galat)); }
    if (x.kirim) return x.kirim.then(function () { return x.kotor || kirim ? me.simpan(x, auto, kirim) : null; });
    var data = S.bersihkan(x.modul, x.data).data; x.kotor = false; x.gagal = ''; this.tanda(x);
    var p = T('laporan.simpan', { tahun: x.tahun, bulan: x.bulan, modul: x.modul, jenjang: x.jenjang, rev: x.rev, data: data, auto: auto ? 1 : 0, kirim: kirim ? 1 : 0 }, { diam: auto }).then(function (h) {
      x.kirim = null; x.rev = h.rev; x.status = h.status; x.disimpan = h.disimpan; tambalLap(x.tahun, h); me.ingat(); me.tanda(x); return h;
    }, function (er) {
      x.kirim = null; x.kotor = true; x.gagal = er.message; if (er.code === 'VALIDATION' && er.fields) x.galat = er.fields; me.ingat(); me.tanda(x);
      if (er.code === 'KONFLIK') tanya('Data lebih baru ditemukan', '<p>' + e(er.message) + ' Isian di layar ini akan diganti dengan data terbaru.</p>', 'Muat data terbaru', function () { Modal.tutup(); delete me.f[x.id]; me.ingat(); Data.usang(['pkm.data']); Router.gambar(true); });
      else if (er.code === 'JARINGAN' && auto) { x.t = setTimeout(function () { me.simpan(x, true).catch(function () { }); }, 15000); }
      throw er;
    }); x.kirim = p; if (auto) p.catch(function (er) { if (er.code !== 'JARINGAN' && er.code !== 'KONFLIK' && er.code !== 'VALIDATION') galatToast(er); }); return p;
  },
  adaKotor: function () { var f = this.f; return Object.keys(f).some(function (k) { return f[k].kotor || f[k].kirim; }); },
  tanda: function (x) {              // keterangan simpan & galat di layar, tanpa menggambar ulang
    var s = $('[data-simpan="' + x.id + '"]'); if (s) s.innerHTML = this.ket(x);
    $$('#isi .gl[data-g]').forEach(function (g) { var t = x.galat[g.dataset.g] || ''; g.textContent = t; var i = $('#isi [data-k="' + g.dataset.g + '"]'); if (i) i.setAttribute('aria-invalid', !!t); });
  },
  ket: function (x) { var n = Object.keys(x.galat).length; return n ? ik('error') + '<span class="mrh">' + n + ' isian perlu diperiksa</span>' : x.gagal ? ik('cloud_off') + '<span class="mrh">Belum tersimpan: ' + e(x.gagal) + '</span>' : x.kirim ? ik('refresh', 'putar') + 'Menyimpan…' : x.kotor ? ik('edit_note') + 'Menunggu selesai mengetik…' : x.disimpan ? ik('cloud_done') + 'Terakhir disimpan: ' + tgl(x.disimpan) + ' WITA' : ik('schedule') + 'Belum ada isian tersimpan'; },
  ingat: debounce(function () { try { var o = {}; Object.keys(Form.f).forEach(function (k) { var x = Form.f[k]; if (x.kotor) o[k] = { id: x.id, modul: x.modul, jenjang: x.jenjang, bulan: x.bulan, tahun: x.tahun, data: x.data, rev: x.rev, status: x.status, disimpan: x.disimpan, catatan: x.catatan, galat: {}, kotor: true }; }); if (Sesi.me) sessionStorage.setItem('uk_form', JSON.stringify(o)); } catch (z) { } }, 200),
  pulih: function () { if (Object.keys(this.f).length) return; try { this.f = JSON.parse(sessionStorage.getItem('uk_form') || '{}'); } catch (z) { } var me = this; Object.keys(this.f).forEach(function (k) { me.jadwal(me.f[k]); }); },
  bersih: function () { var f = this.f; Object.keys(f).forEach(function (k) { clearTimeout(f[k].t); }); this.f = {}; }
};
window.addEventListener('beforeunload', function (ev) { if (Form.adaKotor()) { ev.preventDefault(); ev.returnValue = ''; } });
/* hasil simpan langsung ditambal ke cache: dashboard & status ikut baru tanpa panggilan tambahan */
function tambalLap(tahun, h) { var p = { tahun: tahun }, d = Data.c[Data.k('pkm.data', p)]; if (!d) return; var l = d.d.lap.filter(function (x) { return x.id !== h.id; }); l.push(h); Data.ep++; Data.jalan = {}; Data.isi('pkm.data', p, Object.assign({}, d.d, { lap: l })); }

/* ---------- komponen formulir */
function nl(v) { return v === undefined || v === null || v === '' ? '' : typeof v === 'number' ? _nf.format(v) : v; }
function isian(k, x, baca, o) { o = o || {}; return '<input data-k="' + k + '" inputmode="numeric" autocomplete="off" placeholder="0" value="' + e(nl(o.v !== undefined ? o.v : x.data[k])) + '"' + (baca ? ' disabled' : '') + ' aria-label="' + e(o.l || '') + '"' + (x.galat[k] ? ' aria-invalid="true"' : '') + '>'; }
function gl(k, x) { return '<small class="gl" data-g="' + k + '" role="alert">' + e(x.galat[k] || '') + '</small>'; }
function kotakAngka(q, x, baca) { return '<div class="fld"><label>' + e(q.l) + (q.wajib ? ' <i>*</i>' : '') + '</label><div class="sat">' + isian(q.k, x, baca, { l: q.l }) + '<span>' + e(q.sat || 'siswa') + '</span></div>' + gl(q.k, x) + '</div>'; }
function oto(id, l, ket) { return '<div class="fld oto"><label>' + e(l) + '</label><output data-o="' + id + '">0</output><small data-o="' + id + '_k">' + e(ket || '') + '</small></div>'; }
function n(x, k) { var v = S.bilangan(x.data[k]); return v > 0 ? v : 0; }
function nj(x, ks) { return ks.reduce(function (s, k) { return s + n(x, k); }, 0); }
function tulis(o) { Object.keys(o).forEach(function (k) { var el = $('#isi [data-o="' + k + '"]'); if (el) el.textContent = o[k]; }); }
function kepalaForm(judul, x, ekstra) { return kepala(judul, 'Puskesmas ' + e(namaPkm(Sesi.me.pkm)) + ' · Periode ' + S.BULAN[x.bulan - 1] + ' ' + x.tahun + ' ' + pil(x.status), pilihTahun() + pilihBulan() + (ekstra || '')); }
function tkKotak(x) {
  var p = periode(x.tahun, x.bulan), buka = p && p.s === 'Buka' && BOOT.set.modul[x.modul], boleh = buka && x.status !== 'MV' && x.status !== 'TV';
  return '<label class="tkcek"><input type="checkbox" data-u="tk"' + (x.status === 'TK' ? ' checked' : '') + (boleh ? '' : ' disabled') + '>Tidak ada kegiatan bulan ini</label>';
}
function infoForm(x) { var k = Form.kunci(x), o = ''; if (x.status === 'PP') o += '<div class="info pp">' + ik('edit_note') + '<div><b>Dikembalikan untuk diperbaiki</b><p>' + e(x.catatan) + '</p></div></div>'; if (k) o += '<div class="info">' + ik('lock') + '<div><p>' + e(k) + '</p></div></div>'; return o + '<div data-anom></div>'; }
function barAksi(x, kiri, kanan) { var b = Form.kunci(x); return '<div class="bar">' + (kiri || '') + (b ? '' : '<button type="button" class="btn" data-a="draf">Simpan Draf</button>') + '<span class="smp" data-simpan="' + x.id + '">' + Form.ket(x) + '</span><button type="button" class="btn polos" data-a="pratinjau">Pratinjau</button>' + (kanan || '') + '</div>'; }
function tblKirim(x) { return Form.kunci(x) ? '' : '<button type="button" class="btn utama" data-a="kirim">' + ik('send') + 'Kirim Laporan</button>'; }
/* ---------- anomali: warna merah, tidak memblokir */
function anomForm(x) {
  if (x.status === 'TK') return [];
  var d = dataPkm(), m = x.modul;
  return S.anomali(m, S.bersihkan(m, x.data).data, { bulan: x.bulan, jenjang: x.jenjang, sas: m === 'ANG' ? {} : d.sas[m === 'STR' ? 'UKS' : m], pagu: m === 'ANG' ? d.pagu : [], lalu: d.lap.filter(function (h) { return h.modul === m && h.jenjang === x.jenjang && h.bulan < x.bulan; }) });
}
function htmlAnom(l) { return l.length ? '<div class="info anomali">' + ik('warning') + '<div><b>' + l.length + ' data perlu diperiksa kembali</b><ul>' + l.map(function (a) { return '<li>' + e(a.t) + '</li>'; }).join('') + '</ul></div></div>' : ''; }
function tandaiAnom(x) {
  var l = anomForm(x), ks = {}; l.forEach(function (a) { a.k.forEach(function (k) { ks[k] = 1; }); });
  $$('#isi [data-k]').forEach(function (i) { i.classList.toggle('anom', !!ks[i.dataset.k]); });
  var b = $('#isi [data-anom]'); if (b) b.innerHTML = htmlAnom(l);
}
/* ---------- konfirmasi sebelum meninggalkan formulir yang sedang diisi */
function ringkasIsi(x) { var d = dataPkm(); return { kosong: Object.keys(S.wajibKosong(x.modul, S.bersihkan(x.modul, x.data).data, d.pagu)).length, anom: anomForm(x) }; }
function tanyaPindah(x, lanjut) {
  if (!x || !x.disentuh || Form.kunci(x)) return lanjut();
  var r = ringkasIsi(x);
  tanya('Tinggalkan formulir ' + namaLap(x) + '?', '<p>Laporan <b>belum dikirim</b>. Isian disimpan sebagai draf.</p><p>Kolom kosong: <b>' + r.kosong + '</b></p>' + htmlAnom(r.anom), 'Lanjut', function () { Modal.tutup(); x.disentuh = false; if (x.kotor) Form.simpan(x, true).catch(function () { }); lanjut(); });
  var b = $('#modal footer [data-m=tutup]'); if (b) b.textContent = 'Tetap di sini';
}
document.addEventListener('click', function (ev) {
  var a = ev.target.closest && ev.target.closest('a[href^="#/"]'); if (!a || !BOOT) return; var h = Halaman[Router.id];
  if (!h || !h.form || !dataPkm()) return; var x = h.form(); if (!x.disentuh || Form.kunci(x) || a.getAttribute('href') === '#/' + Router.id) return;
  ev.preventDefault(); ev.stopPropagation(); document.body.classList.remove('laci'); var t = a.getAttribute('href').slice(2); Modal.tutup(); tanyaPindah(x, function () { Router.pergi(t); });
}, true);
/* aksi bersama halaman input: ganti periode (dengan konfirmasi) dan centang tidak ada kegiatan */
function ubahForm(f) {
  var ganti = function (n) { return function (v) { var x = f(); Router.gambar(true); tanyaPindah(x, function () { UbahUmum[n](v); }); }; };
  return { bulan: ganti('bulan'), tahun: ganti('tahun'), tk: function (v) {
    var x = f(), selesai = function (h, pesan) { delete Form.f[x.id]; Form.ingat(); tambalLap(x.tahun, h); toast(pesan); Router.gambar(true); };
    Router.gambar(true);
    if (v) tanya('Tidak ada kegiatan bulan ini?', '<p>Laporan <b>' + e(namaLap(x)) + ' ' + S.BULAN[x.bulan - 1] + ' ' + x.tahun + '</b> dikirim dengan semua nilai 0 dan langsung terlihat oleh Dinas Kesehatan. Isian yang sudah diketik akan dikosongkan.</p>', 'Ya, kirim', function (b) {
      b.disabled = true; clearTimeout(x.t); (x.kirim || Promise.resolve()).then(function () { return T('laporan.simpan', { tahun: x.tahun, bulan: x.bulan, modul: x.modul, jenjang: x.jenjang, rev: x.rev, tk: 1, kirim: 1 }); }).then(function (h) { Modal.tutup(); selesai(h, 'Tercatat: tidak ada kegiatan.'); }, function (er) { Modal.tutup(); galatToast(er); });
    });
    else T('laporan.batalTK', { id: x.id }).then(function (h) { selesai(h, 'Tanda dibatalkan. Silakan isi laporan.'); }, function (er) { galatToast(er); Router.gambar(true); });
  } };
}
function dataPkm() { return Data.intip('pkm.data', { tahun: ST.tahun }); }
function tabelPratinjau(modul, data, pagu) {
  if (data && data._tk) return kosong('Tidak ada kegiatan', 'Puskesmas menyatakan tidak ada agenda pada bulan ini.');
  if (modul === 'ANG') return '<div class="tbl"><table><thead><tr><th>Subkegiatan</th><th class="r">Realisasi bulan ini</th><th class="r">Keluaran</th><th class="r">Fisik</th><th>Kendala</th></tr></thead><tbody>' + (pagu || []).map(function (p) { var d = data[p.id] || {}; return '<tr><td>' + e(p.sub) + '<small>' + e(p.program + ' · ' + p.sumber) + '</small></td><td class="r">' + rp(d.r) + '</td><td class="r">' + fmt(d.o) + ' ' + e(p.satuan) + '</td><td class="r">' + (d.f === undefined ? '—' : pct(d.f)) + '</td><td>' + e(d.k || '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  return S.MODUL[modul].bagian.map(function (b) { return b.grup.map(function (g) {
    var lp = g.tipe === 'lp'; return '<h3>' + e(g.n || b.judul) + '</h3><div class="tbl"><table><thead><tr><th>Indikator</th>' + (lp ? '<th class="r">L</th><th class="r">P</th>' : '') + '<th class="r">Jumlah</th></tr></thead><tbody>' + g.field.map(function (q) { return '<tr><td>' + e(q.l) + '</td>' + (lp ? '<td class="r">' + fmt(data[q.k + '_L']) + '</td><td class="r">' + fmt(data[q.k + '_P']) + '</td><td class="r"><b>' + fmt(S.jumlah(data, [q.k + '_L', q.k + '_P'])) + '</b></td>' : '<td class="r"><b>' + fmt(data[q.k]) + '</b></td>') + '</tr>'; }).join('') + '</tbody></table></div>';
  }).join(''); }).join('');
}
function kirimForm(x) {
  var d = dataPkm(), b = S.bersihkan(x.modul, x.data), kg = S.wajibKosong(x.modul, b.data, d.pagu);
  if (x.modul === 'ANG' && !d.pagu.length) return toast('Isi Pagu Awal terlebih dahulu, atau tandai tidak ada kegiatan.', 'galat');
  if (Object.keys(b.galat).length || Object.keys(kg).length) {
    x.galat = Object.assign({}, kg, b.galat); toast('Semua kolom wajib diisi (0 bila tidak ada). Periksa yang ditandai.', 'galat');
    if (x.modul === 'UKS') { var k0 = Object.keys(x.galat)[0]; S.MODUL.UKS.bagian.forEach(function (bg, i) { if (S.kunciBagian(bg).some(function (q) { return q.k === k0; })) ST.bag = i; }); }
    Router.gambar(true); var i = $('#isi [aria-invalid="true"]'); if (i) i.focus(); return;
  }
  var w = anomForm(x);
  tanya('Kirim laporan ' + namaLap(x) + '?', '<p>Laporan <b>' + S.BULAN[x.bulan - 1] + ' ' + x.tahun + '</b> akan dikirim ke Dinas Kesehatan dan tidak dapat diubah selama diverifikasi.</p><p>Kolom kosong: <b>0</b></p>' + htmlAnom(w), 'Kirim', function (el) {
    el.disabled = true; el.textContent = 'Mengirim…'; Form.simpan(x, false, true).then(function () { x.disentuh = false; Modal.tutup(); toast('Laporan terkirim. Status: Menunggu Verifikasi.'); Router.gambar(true); }, function (er) { if (er.code !== 'KONFLIK') { Modal.tutup(); galatToast(er); Router.gambar(true); } });
  });
}
function aksiForm(x) {
  return { draf: function () { var f = x(); Form.simpan(f).then(function () { toast('Draf tersimpan.'); }, function (er) { if (er.code !== 'KONFLIK') galatToast(er); }); }, kirim: function () { kirimForm(x()); },
    pratinjau: function () { var f = x(), d = dataPkm(); Modal.buka({ judul: 'Pratinjau ' + namaLap(f) + ' · ' + S.BULAN[f.bulan - 1] + ' ' + f.tahun, lebar: 'lebar', isi: tabelPratinjau(f.modul, S.bersihkan(f.modul, f.data).data, d && d.pagu), kaki: '<button type="button" class="btn utama" data-m="tutup">Tutup</button>' }); } };
}
/* pasang titik ribuan saat keluar dari isian */
document.addEventListener('focusout', function (ev) { var t = ev.target; if (t.matches && t.matches('#isi input[data-k]:not([data-des]),input[data-rb]')) { var v = S.bilangan(t.value); if (v !== null && v >= 0) t.value = _nf.format(v); } });
document.addEventListener('focusin', function (ev) { var t = ev.target; if (t.matches && t.matches('#isi input[data-k]')) t.select(); });
/* Enter = pindah ke isian berikutnya */
document.addEventListener('keydown', function (ev) { if (ev.key !== 'Enter' || !ev.target.matches('#isi input[data-k]')) return; ev.preventDefault(); var l = $$('#isi input[data-k]:not([disabled])'), i = l.indexOf(ev.target); if (l[i + 1]) l[i + 1].focus(); });

/* ================= Input UKS: satu formulir empat bagian untuk tiap jenjang */
function fUks() { return Form.ambil(dataPkm(), 'UKS', ST.jenjang, ST.bulan); }
function kosongBag(x, i) { var d = S.bersihkan('UKS', x.data).data; return S.kunciBagian(S.MODUL.UKS.bagian[i]).filter(function (q) { return d[q.k] === undefined; }); }
function bagIsi(x, i) { return S.kunciBagian(S.MODUL.UKS.bagian[i]).some(function (q) { return S.bilangan(x.data[q.k]) !== null; }); }
function pindahBag(i) {                     // maju hanya bila bagian ini lengkap
  var x = fUks(); if (i > ST.bag && !Form.kunci(x)) { var k = kosongBag(x, ST.bag); if (k.length) { k.forEach(function (q) { x.galat[q.k] = 'Wajib diisi. Isi 0 bila tidak ada.'; }); Form.tanda(x); toast(k.length + ' kolom di bagian ini masih kosong.', 'galat'); var el = $('#isi [aria-invalid="true"]'); if (el) el.focus(); return; } }
  ST.bag = i; Router.gambar(true); window.scrollTo(0, 0);
}
Halaman['in-uks'] = {
  judul: 'Input Laporan Bulanan UKS', muat: function () { return [['pkm.data', { tahun: ST.tahun }]]; }, jaga: function () { return Form.adaKotor(); }, masuk: function () { ST.bag = 0; }, form: fUks,
  html: function (d) {
    var x = fUks(), baca = !!Form.kunci(x), B = S.MODUL.UKS.bagian, b = B[ST.bag], s = d.sas.UKS, jn = S.JENJANG.filter(function (j) { return j.id === ST.jenjang; })[0].n, ss = S.sasSiswa(s, ST.jenjang), no = 0, isi;
    if (b.id === 'b1') {
      var f = b.grup[0].field, ro = function (l, v) { return '<div class="fld oto"><label>' + l + '</label><output>' + (v === null ? '—' : fmt(v)) + '</output></div>'; };
      isi = '<div class="subs"><div class="sub separuh"><div class="subj">' + ik('lock') + '<h3>Data sasaran (baca saja)</h3></div><div class="isian satu">' + ro('Sasaran sekolah', S.angka(s[ST.jenjang + '_sek'])) + '</div><div class="isian" style="grid-template-columns:1fr 1fr;margin-top:12px">' + ro('Peserta didik (L)', ss.L) + ro('Peserta didik (P)', ss.P) + '</div><p class="ket" style="margin-top:12px">Total sasaran peserta didik: <b>' + fmt(ss.t) + '</b></p></div>' +
        '<div class="sub separuh"><div class="subj">' + ik('edit_note') + '<h3>Realisasi penjaringan (wajib diisi)</h3></div><div class="isian satu">' + kotakAngka(f[0], x, baca) + '</div><div class="isian" style="grid-template-columns:1fr 1fr;margin-top:12px">' + kotakAngka(f[1], x, baca) + kotakAngka(f[2], x, baca) + '</div><div class="isian" style="grid-template-columns:repeat(3,1fr);margin-top:12px">' + oto('sis', 'Total dijaring', '') + oto('cap', 'Capaian bulan ini', 'dari sasaran setahun') + oto('kum', 'Kumulatif tahun ini', '') + '</div></div></div>';
    } else {
      isi = '<div class="subs">' + b.grup.map(function (g) {
        no++; if (g.tipe === 'lp') return '<div class="sub"><div class="subj"><i>' + no + '</i><h3>' + e(g.n) + '</h3></div><div class="tbl"><table class="lp"><thead><tr><th>Indikator</th><th class="r">Laki-laki (L)</th><th class="r">Perempuan (P)</th><th class="r">Total</th><th class="r">%</th></tr></thead><tbody>' + g.field.map(function (q) { return '<tr' + (q.induk ? ' class="induk"' : '') + '><td>' + e(q.l) + gl(q.k + '_L', x) + gl(q.k + '_P', x) + '</td><td class="r">' + isian(q.k + '_L', x, baca, { l: q.l + ' laki-laki' }) + '</td><td class="r">' + isian(q.k + '_P', x, baca, { l: q.l + ' perempuan' }) + '</td><td class="r"><output data-o="t_' + q.k + '"></output></td><td class="r pc" data-o="p_' + q.k + '"></td></tr>'; }).join('') + '</tbody></table></div></div>';
        var ot = g.id === 'gizi' ? oto('gz', 'Total diperiksa', 'Otomatis') + oto('gzp', 'Gizi normal', '') + oto('tbp', 'Risiko stunting', '') : g.id === 'anem' ? oto('anT', 'Total', 'Otomatis') : '';
        return '<div class="sub ' + (g.separuh ? 'separuh' : '') + '">' + (g.n ? '<div class="subj"><i>' + no + '</i><h3>' + e(g.n) + '</h3></div>' : '') + '<div class="isian">' + g.field.map(function (q) { return kotakAngka(q, x, baca); }).join('') + ot + '</div></div>';
      }).join('') + '</div>';
    }
    return kepalaForm(this.judul, x, '<div class="seg kn" role="group" aria-label="Jenjang">' + S.JENJANG.map(function (j) { return '<button type="button" data-a="jenj" data-v="' + j.id + '" aria-pressed="' + (j.id === ST.jenjang) + '">' + e(j.n) + '</button>'; }).join('') + '</div>') + infoForm(x) +
      '<div class="kartu langkah">' + B.map(function (y, i) { var sl = i !== ST.bag && bagIsi(x, i) && !kosongBag(x, i).length; return '<button type="button" data-a="bag" data-v="' + i + '" class="' + (sl ? 'sl' : '') + '"' + (i === ST.bag ? ' aria-current="step"' : '') + '><i>' + (sl ? ik('check_circle') : i + 1) + '</i><span>' + e(y.n) + '<small>' + (i === ST.bag ? 'Sedang diisi' : sl ? 'Selesai' : bagIsi(x, i) ? 'Belum lengkap' : 'Belum diisi') + '</small></span></button>'; }).join('') + '</div>' +
      '<section class="kartu frm"><div class="kj"><div><h2>Bagian ' + (ST.bag + 1) + ': ' + e(b.judul) + ' (' + e(jn) + ')</h2><p>' + e(b.sub) + '</p></div>' + tkKotak(x) + '</div>' + isi + '</section>' +
      barAksi(x, ST.bag ? '<button type="button" class="btn" data-a="bag" data-v="' + (ST.bag - 1) + '">' + ik('arrow_back') + 'Kembali</button>' : '', ST.bag < 3 ? '<button type="button" class="btn utama" data-a="bag" data-v="' + (ST.bag + 1) + '">Lanjut ke Bagian ' + (ST.bag + 2) + ik('arrow_forward') + '</button>' : tblKirim(x));
  },
  pasang: function () { this.hitung(); },
  hitung: function () {
    var x = fUks(), d = dataPkm(), sis = nj(x, ['dL', 'dP']), s = S.sasSiswa(d.sas.UKS, ST.jenjang).t, lain = 0, gz = nj(x, S.GIZI), o = {};
    d.lap.forEach(function (l) { if (l.modul === 'UKS' && l.jenjang === ST.jenjang && l.id !== x.id && l.bulan < x.bulan) lain += S.jumlah(l.data, ['dL', 'dP']); });
    o.sis = fmt(sis); o.cap = pct(S.persen(sis, s)); o.kum = fmt(lain + sis); o.kum_k = pct(S.persen(lain + sis, s)) + ' dari sasaran'; o.gz = fmt(gz); o.gzp = pct(S.persen(n(x, 'gN'), gz)); o.gzp_k = 'Penyebut: ' + fmt(gz) + ' diperiksa'; o.tbp = pct(S.persen(n(x, 'tbu'), gz)); o.tbp_k = 'Penyebut: ' + fmt(gz) + ' diperiksa'; o.anT = fmt(nj(x, ['anL', 'anP']));
    S.MODUL.UKS.bagian[ST.bag].grup.forEach(function (g) { if (g.tipe !== 'lp') return; var tot = g.dari === 'dijaring' ? sis : g.dari ? nj(x, [g.dari + '_L', g.dari + '_P']) : g.field.reduce(function (t, q) { return t + nj(x, [q.k + '_L', q.k + '_P']); }, 0); g.field.forEach(function (q) { var v = nj(x, [q.k + '_L', q.k + '_P']); o['t_' + q.k] = fmt(v); o['p_' + q.k] = pct(S.persen(v, tot)); }); });
    tulis(o); tandaiAnom(x);
  },
  ketik: function (t) { if (!t.dataset.k) return; var x = fUks(); Form.set(x, t.dataset.k, t.value); Form.tanda(x); this.hitung(); },
  ubah: ubahForm(fUks),
  aksi: Object.assign({ jenj: function (el) { var v = el.dataset.v; if (v === ST.jenjang) return; tanyaPindah(fUks(), function () { ST.jenjang = v; ST.bag = 0; Router.gambar(true); }); }, bag: function (el) { pindahBag(+el.dataset.v); } }, aksiForm(fUks))
};

/* ================= Input Stratifikasi UKS */
function fStr() { return Form.ambil(dataPkm(), 'STR', '', ST.bulan); }
Halaman['in-str'] = {
  judul: 'Input Stratifikasi UKS', muat: Halaman['in-uks'].muat, jaga: Halaman['in-uks'].jaga, form: fStr,
  html: function (d) {
    var x = fStr(), baca = !!Form.kunci(x), s = d.sas.UKS;
    return kepalaForm(this.judul, x) + infoForm(x) + '<div class="kpi4">' + kpi('Total sasaran sekolah', '<span data-o="ts"></span>', 'TK/PAUD s.d. SMA', 'school') + kpi('Sudah terstratifikasi', '<span data-o="su"></span>', 'Dasar s.d. Paripurna', 'check_circle') + kpi('Belum terstratifikasi', '<span data-o="be"></span>', 'sekolah', 'pending_actions') + kpi('Kesesuaian data', '<span data-o="ks"></span>', 'jenjang sama dengan sasaran', 'fact_check') + '</div>' +
      '<section class="kartu frm"><div class="kj"><div><h2>Jumlah sekolah menurut strata</h2><p>Isi posisi saat ini, bukan tambahan bulan ini.</p></div>' + tkKotak(x) + '</div><div class="tbl"><table class="lp"><thead><tr><th>Jenjang</th><th class="r">Sasaran sekolah</th>' + S.STRATA.map(function (q) { return '<th class="r">' + q.n + '</th>'; }).join('') + '<th class="r">Total</th></tr></thead><tbody>' +
      S.JENJANG_STR.map(function (j) { return '<tr><td><b>' + e(j.n) + '</b>' + S.STRATA.map(function (q) { return gl(j.id + '_' + q.id, x); }).join('') + '</td><td class="r">' + fmt(S.angka(s[(j.id === 'TK' ? 'tk' : j.id) + '_sek'])) + '</td>' + S.STRATA.map(function (q) { return '<td class="r">' + isian(j.id + '_' + q.id, x, baca, { l: j.n + ' ' + q.n }) + '</td>'; }).join('') + '<td class="r"><output data-o="t_' + j.id + '"></output></td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>Total</td><td class="r" data-o="ts2"></td>' + S.STRATA.map(function (q) { return '<td class="r" data-o="c_' + q.id + '"></td>'; }).join('') + '<td class="r" data-o="tt"></td></tr></tfoot></table></div></section>' + barAksi(x, '', tblKirim(x));
  },
  pasang: function () { this.hitung(); },
  hitung: function () {
    var x = fStr(), s = dataPkm().sas.UKS, o = {}, ts = 0, tt = 0, cocok = 0, c = {};
    S.JENJANG_STR.forEach(function (j) { var t = nj(x, S.STRATA.map(function (q) { return j.id + '_' + q.id; })), z = S.angka(s[(j.id === 'TK' ? 'tk' : j.id) + '_sek']); o['t_' + j.id] = fmt(t); ts += z; tt += t; if (t === z) cocok++; S.STRATA.forEach(function (q) { c[q.id] = (c[q.id] || 0) + n(x, j.id + '_' + q.id); }); });
    S.STRATA.forEach(function (q) { o['c_' + q.id] = fmt(c[q.id]); }); o.ts = o.ts2 = fmt(ts); o.tt = fmt(tt); o.su = fmt(tt - c.BS); o.be = fmt(c.BS); o.ks = cocok + ' / ' + S.JENJANG_STR.length; tulis(o); tandaiAnom(x);
  },
  ketik: function (t) { if (!t.dataset.k) return; var x = fStr(); Form.set(x, t.dataset.k, t.value); Form.tanda(x); this.hitung(); }, ubah: ubahForm(fStr), aksi: aksiForm(fStr)
};

/* ================= Input SPM */
function fSpm() { return Form.ambil(dataPkm(), 'SPM', '', ST.bulan); }
Halaman['in-spm'] = {
  judul: 'Input Laporan Bulanan SPM', muat: Halaman['in-uks'].muat, jaga: Halaman['in-uks'].jaga, form: fSpm,
  html: function (d) {
    var x = fSpm(), baca = !!Form.kunci(x), b = S.MODUL.SPM.bagian[0], s = S.sasSpm(d.sas.SPM);
    return kepalaForm(this.judul, x) + infoForm(x) + '<div class="kpi4">' + kpi('Sasaran SPM ' + x.tahun, fmt(s.t), s.L === null ? 'L/P belum diisi Dinas' : 'L ' + fmt(s.L) + ' · P ' + fmt(s.P), 'groups') + kpi('Layanan kumulatif', '<span data-o="k_"></span>', S.namaKum(x.bulan), 'medical_services') + kpi('Persentase capaian', '<span data-o="p_"></span>', '<span data-o="plp"></span>', 'percent') + kpi('Sisa sasaran', '<span data-o="ss"></span>', 'belum terlayani', 'pending_actions') + '</div>' +
      '<section class="kartu frm"><div class="kj"><div><h2>' + e(b.judul) + '</h2><p>' + e(b.sub) + '</p></div>' + tkKotak(x) + '</div><div class="tbl"><table class="lp"><thead><tr><th>Jalur pelayanan</th><th class="r">Laki-laki (L)</th><th class="r">Perempuan (P)</th><th class="r">Total bulan ini</th><th class="r">Kumulatif</th></tr></thead><tbody>' +
      S.JALUR.map(function (j) { return '<tr><td>' + e(j.n) + gl(j.id + '_L', x) + gl(j.id + '_P', x) + '</td><td class="r">' + isian(j.id + '_L', x, baca, { l: j.n + ' laki-laki' }) + '</td><td class="r">' + isian(j.id + '_P', x, baca, { l: j.n + ' perempuan' }) + '</td><td class="r"><output data-o="t_' + j.id + '"></output></td><td class="r" data-o="k_' + j.id + '"></td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>Total</td><td class="r" data-o="cL"></td><td class="r" data-o="cP"></td><td class="r" data-o="t_"></td><td class="r" data-o="k2"></td></tr></tfoot></table></div></section>' + barAksi(x, '', tblKirim(x));
  },
  pasang: function () { this.hitung(); },
  hitung: function () {
    var x = fSpm(), d = dataPkm(), o = {}, T1 = 0, K = 0, L = 0, P = 0, kL = 0, kP = 0, s = S.sasSpm(d.sas.SPM);
    S.JALUR.forEach(function (j) { var ks = [j.id + '_L', j.id + '_P'], v = nj(x, ks), k = v; L += n(x, ks[0]); P += n(x, ks[1]); d.lap.forEach(function (l) { if (l.modul === 'SPM' && l.bulan < x.bulan) { k += S.jumlah(l.data, ks); kL += S.jumlah(l.data, [ks[0]]); kP += S.jumlah(l.data, [ks[1]]); } }); o['t_' + j.id] = fmt(v); o['k_' + j.id] = fmt(k); T1 += v; K += k; });
    kL += L; kP += P; o.cL = fmt(L); o.cP = fmt(P); o.t_ = fmt(T1); o.k_ = o.k2 = fmt(K); o.p_ = pct(S.persen(K, s.t)); o.plp = s.L === null ? 'terhadap sasaran setahun' : 'L ' + pct(S.persen(kL, s.L)) + ' · P ' + pct(S.persen(kP, s.P)); o.ss = fmt(Math.max(0, s.t - K)); tulis(o); tandaiAnom(x);
  },
  ketik: function (t) { if (!t.dataset.k) return; var x = fSpm(); Form.set(x, t.dataset.k, t.value); Form.tanda(x); this.hitung(); }, ubah: ubahForm(fSpm), aksi: aksiForm(fSpm)
};

/* ================= Input CKG */
function fCkg() { return Form.ambil(dataPkm(), 'CKG', '', ST.bulan); }
Halaman['in-ckg'] = {
  judul: 'Input Laporan Bulanan CKG', muat: Halaman['in-uks'].muat, jaga: Halaman['in-uks'].jaga, form: fCkg,
  html: function (d) {
    var x = fCkg(), baca = !!Form.kunci(x), s = d.sas.CKG, q = S.MODUL.CKG.bagian[0], per = {}, kum = 0, nb = S.BULAN[x.bulan - 1], br = ''; d.lap.forEach(function (l) { if (l.modul === 'CKG') per[l.bulan] = l; });
    for (var b = 1; b <= x.bulan; b++) { var l = per[b], v = l ? S.angka(l.data.lay) : 0, sb = S.angka(s['b' + b]), ini = b === x.bulan; kum += v; br += '<tr' + (ini ? ' class="induk"' : '') + '><td>' + S.BULAN[b - 1] + ' ' + x.tahun + (ini ? ' (berjalan)' : '') + '</td><td class="r">' + fmt(sb) + '</td><td class="r"' + (ini ? ' data-o="rv"' : '') + '>' + fmt(v) + '</td><td class="r pc"' + (ini ? ' data-o="rp"' : '') + '>' + pct(S.persen(v, sb)) + '</td><td class="r"' + (ini ? ' data-o="rk"' : '') + '>' + fmt(kum) + '</td><td>' + pil(l ? l.status : 'BD') + '</td></tr>'; }
    return kepalaForm(this.judul, x) + infoForm(x) + '<div class="kpi4">' + kpi('Sasaran tahunan', fmt(S.angka(s.th)), 'Tahun ' + x.tahun, 'target') + kpi('Sasaran ' + nb, fmt(S.angka(s['b' + x.bulan])), 'Ditetapkan Dinas', 'calendar_month') + kpi('Persentase bulanan', '<span data-o="pb"></span>', 'terhadap sasaran ' + nb, 'percent') + kpi('Kumulatif', '<span data-o="ku"></span>', '<span data-o="pk"></span> dari sasaran tahunan', 'trending_up') + '</div>' +
      '<section class="kartu frm"><div class="kj"><div><h2>' + e(q.judul) + '</h2><p>' + e(q.sub) + '</p></div>' + tkKotak(x) + '</div><div class="isian">' + kotakAngka(q.grup[0].field[0], x, baca) + oto('ss', 'Sisa sasaran tahunan', 'Hingga Desember ' + x.tahun) + '</div></section>' +
      kartu('Riwayat input CKG', S.namaKum(x.bulan) + ' ' + x.tahun, '<div class="tbl"><table><thead><tr><th>Periode</th><th class="r">Sasaran bulanan</th><th class="r">Jumlah layanan</th><th class="r">Capaian</th><th class="r">Kumulatif</th><th>Status</th></tr></thead><tbody>' + br + '</tbody></table></div>') + barAksi(x, '', tblKirim(x));
  },
  pasang: function () { this.hitung(); },
  hitung: function () { var x = fCkg(), d = dataPkm(), v = n(x, 'lay'), s = d.sas.CKG, k = v, th = S.angka(s.th), sb = S.angka(s['b' + x.bulan]); d.lap.forEach(function (l) { if (l.modul === 'CKG' && l.bulan < x.bulan) k += S.angka(l.data.lay); }); var p = pct(S.persen(v, sb)); tulis({ pb: p, ku: fmt(k), pk: pct(S.persen(k, th)), ss: fmt(Math.max(0, th - k)), rv: fmt(v), rp: p, rk: fmt(k) }); tandaiAnom(x); },
  ketik: function (t) { if (!t.dataset.k) return; var x = fCkg(); Form.set(x, t.dataset.k, t.value); Form.tanda(x); this.hitung(); }, ubah: ubahForm(fCkg), aksi: aksiForm(fCkg)
};
