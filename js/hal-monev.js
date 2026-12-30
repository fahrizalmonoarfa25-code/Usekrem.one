/* =====================================================================
 * USEKREM One · hal-monev.js — status, verifikasi, monitoring, RTL
 * ===================================================================== */
'use strict';
var FM = { modul: '', st: '', pkm: '', vb: '', hal: 0, pil: {}, sel: '' };
function tahap(k, v) { FM[k] = v; FM.hal = 0; Router.gambar(true); }
function opPkm() { return [{ v: '', t: 'Semua Puskesmas' }].concat(pkmAktif().map(function (p) { return { v: p.id, t: 'Puskesmas ' + p.n }; })); }
function opSt() { return [{ v: '', t: 'Semua Status' }].concat(['MV', 'TV', 'PP', 'TK', 'DR'].map(function (k) { return { v: k, t: S.STATUS[k].n }; })); }
function obLap(a) { return { id: a[0], pkm: a[1], bulan: a[2], modul: a[3], jenjang: a[4], status: a[5], dikirim: a[6], telat: a[7], catatan: a[8], verifikator: a[9], diverifikasi: a[10], anomali: a[11], disimpan: a[12] }; }
function ketTelat(x) { return !x.dikirim ? '—' : x.telat ? '<span class="mrh">Terlambat ' + x.telat + ' hari</span>' : 'Tepat waktu'; }
function pilAnom(n) { return n ? '<span class="pil pp">' + ik('warning') + n + ' anomali</span>' : '<span class="ket">Normal</span>'; }
function laporAktif() { return S.LAPOR.filter(function (q) { return BOOT.set.modul[q.m]; }); }
function infoEkspor(per, wil, st) { return ['Periode: ' + per + ' · Cakupan: ' + wil, 'Status data: ' + st, 'Sumber: USEKREM One · Diekspor: ' + tgl(hariIni()) + ' oleh ' + Sesi.me.nama]; }
function jalankanEkspor(j, dok) {
  var nama = { xlsx: 'Excel', pdf: 'PDF', docx: 'Word' }[j];
  Promise.resolve().then(function () { return Ekspor[j](dok); }).then(function () { toast('Berkas ' + nama + ' diunduh.'); T('audit.ekspor', { nama: dok.nama + '.' + j }, { diam: true }).catch(function () { }); }, function (er) { console.error(er); toast('Berkas gagal dibuat.', 'galat'); });
}

/* ================= Status Verifikasi (Puskesmas) */
var HAL_FORM = { UKS: 'in-uks', STR: 'in-str', SPM: 'in-spm', CKG: 'in-ckg', ANG: 'realisasi' };
Halaman.status = {
  judul: 'Status Verifikasi', muat: function () { return [['pkm.data', { tahun: ST.tahun }]]; }, masuk: function () { FM.st = ''; },
  html: function (d) {
    var ada = {}, l = [], h = { TV: 0, MV: 0, PP: 0, X: 0 }, akhir = ST.tahun < BOOT.set.tahun ? 12 : BOOT.set.bulan; d.lap.forEach(function (x) { ada[x.id] = x; });
    for (var b = akhir; b >= 1; b--) laporAktif().forEach(function (q) { var id = S.idLaporan(Sesi.me.pkm, ST.tahun, q.m, q.j, b), p = periode(ST.tahun, b); if (!ada[id] && (!p || p.s !== 'Buka')) return; l.push(ada[id] || { id: id, bulan: b, tahun: ST.tahun, modul: q.m, jenjang: q.j, status: 'BD', dikirim: '', catatan: '' }); });
    var kel = function (x) { return x.status === 'DR' || x.status === 'BD' ? 'X' : x.status === 'TK' ? 'TV' : x.status; }; l.forEach(function (x) { h[kel(x)]++; });
    var v = l.filter(function (x) { return !FM.st || kel(x) === FM.st; });
    return kepala(this.judul, 'Puskesmas ' + e(namaPkm(Sesi.me.pkm)) + ' · Tahun ' + ST.tahun, pilihTahun() + chip('st', [{ v: '', t: 'Semua' }, { v: 'PP', t: 'Perlu Perbaikan' }, { v: 'MV', t: 'Menunggu' }, { v: 'TV', t: 'Selesai' }, { v: 'X', t: 'Draf / Belum Diisi' }], FM.st)) +
      '<div class="kpi4">' + kpi('Terverifikasi', fmt(h.TV), 'termasuk tanpa kegiatan', 'check_circle') + kpi('Menunggu verifikasi', fmt(h.MV), 'di Dinas Kesehatan', 'hourglass_top') + kpi('Perlu perbaikan', fmt(h.PP), 'perlu dikirim ulang', 'edit_note', { merah: h.PP > 0 }) + kpi('Draf / belum diisi', fmt(h.X), 'belum dikirim', 'draft') + '</div>' +
      '<section class="kartu">' + (v.length ? '<div class="tbl"><table><thead><tr><th>Laporan</th><th>Periode</th><th>Status</th><th>Tanggal kirim</th><th>Catatan verifikator</th><th class="r">Aksi</th></tr></thead><tbody>' + v.map(function (x) { var isi = x.status !== 'TV' && x.status !== 'MV'; return '<tr><td><b>' + e(namaLap(x)) + '</b></td><td>' + S.BULAN[x.bulan - 1] + ' ' + x.tahun + '</td><td>' + pil(x.status) + (x.anomali ? ' ' + pilAnom(x.anomali) : '') + '</td><td>' + tgl(x.dikirim) + (x.telat ? '<small class="mrh">Terlambat ' + x.telat + ' hari</small>' : '') + '</td><td>' + e(x.catatan || '—') + '</td><td class="r"><button type="button" class="btn kecil' + (x.status === 'PP' ? ' utama' : '') + '" data-a="' + (isi ? 'isi' : 'lihat') + '" data-v="' + x.id + '" data-m1="' + x.modul + '" data-j="' + x.jenjang + '" data-b="' + x.bulan + '">' + ik(isi ? 'edit' : 'visibility') + (x.status === 'PP' ? 'Perbaiki Laporan' : x.status === 'TK' ? 'Buka' : isi ? 'Isi' : 'Lihat Detail') + '</button></td></tr>'; }).join('') + '</tbody></table></div>' : kosong('Tidak ada laporan ditemukan', 'Ubah filter status.')) + '</section>';
  },
  aksi: { st: function (el) { tahap('st', el.dataset.v); }, isi: function (el) { var q = el.dataset; ST.bulan = +q.b; if (q.j) ST.jenjang = q.j; Router.pergi(HAL_FORM[q.m1]); }, lihat: function (el) { lihatLaporan(el.dataset.v); } }
};

/* ---------- isi detail laporan: angka utama, anomali, tabel, riwayat */
function angkaUtama(h) {
  var d = h.data, s = h.sas || {}, l = [], an = {}; (h.anomali || []).forEach(function (a) { a.k.forEach(function (k) { an[k] = 1; }); });
  var t = function (n, v, k) { l.push('<div' + ((k || []).some(function (x) { return an[x]; }) ? ' class="anom"' : '') + '><small>' + e(n) + '</small><b>' + v + '</b></div>'); };
  if (d._tk) return '';
  if (h.modul === 'UKS') { t('Sasaran peserta didik', fmt(S.sasSiswa(s, h.jenjang).t)); t('Peserta didik dijaring', fmt(S.jumlah(d, ['dL', 'dP'])), ['dL', 'dP']); t('Sekolah dijaring', fmt(d.sek) + ' / ' + fmt(S.angka(s[h.jenjang + '_sek'])), ['sek']); t('Diperiksa status gizi', fmt(S.jumlah(d, S.GIZI)), S.GIZI); }
  if (h.modul === 'SPM') { var z = S.sasSpm(s), ks = S.JALUR.map(function (j) { return j.id + '_L'; }), kp = S.JALUR.map(function (j) { return j.id + '_P'; }); t('Sasaran setahun', fmt(z.t)); t('Pelayanan bulan ini', fmt(S.jumlah(d, ks.concat(kp)))); t('Laki-laki', fmt(S.jumlah(d, ks)), ks); t('Perempuan', fmt(S.jumlah(d, kp)), kp); }
  if (h.modul === 'CKG') { t('Sasaran setahun', fmt(S.angka(s.th))); t('Sasaran bulan ini', fmt(S.angka(s['b' + h.bulan]))); t('Layanan bulan ini', fmt(d.lay), ['lay']); }
  if (h.modul === 'STR') S.JENJANG_STR.forEach(function (j) { var ks2 = S.STRATA.map(function (q) { return j.id + '_' + q.id; }); t(j.n + ' (terdata / sasaran)', fmt(S.jumlah(d, ks2)) + ' / ' + fmt(S.angka(s[(j.id === 'TK' ? 'tk' : j.id) + '_sek'])), ks2); });
  if (h.modul === 'ANG') { var r = 0, p = 0; (h.pagu || []).forEach(function (x) { p += S.paguBerlaku(x); r += S.angka((d[x.id] || {}).r); }); t('Pagu berlaku', rp(p)); t('Realisasi bulan ini', rp(r)); }
  return '<div class="angka-d">' + l.join('') + '</div>';
}
function isiDetail(h) {
  var K = { TV: 'Diterima', PP: 'Dikembalikan', BUKA: 'Dibuka kembali' };
  return angkaUtama(h) + htmlAnom(h.anomali || []) + tabelPratinjau(h.modul, h.data, h.pagu) + (h.riwayat && h.riwayat.length ? '<h3>Riwayat verifikasi</h3><ul class="garis">' + h.riwayat.map(function (r) { return '<li><b>' + K[r.k] + '</b><small>' + tgl(r.w) + ' oleh ' + e(r.o) + (r.c ? ' · ' + e(r.c) : '') + '</small></li>'; }).join('') + '</ul>' : '');
}
function lihatLaporan(id) {
  Modal.buka({ judul: 'Detail Laporan', lebar: 'lebar', isi: '<div class="rgk besar"></div>' });
  T('laporan.detail', { id: id }).then(function (h) {
    Modal.buka({ judul: namaLap(h) + ' · Puskesmas ' + namaPkm(h.pkm) + ' · ' + S.BULAN[h.bulan - 1] + ' ' + h.tahun, lebar: 'lebar',
      isi: '<p class="ket">' + pil(h.status) + ' Dikirim ' + tgl(h.dikirim) + ' · ' + ketTelat(h) + '</p>' + isiDetail(h),
      kaki: dinas() && h.status === 'TV' ? '<button type="button" class="btn" data-m="buka">' + ik('lock_open') + 'Buka Kembali</button><button type="button" class="btn utama" data-m="tutup">Tutup</button>' : '<button type="button" class="btn utama" data-m="tutup">Tutup</button>',
      aksi: { buka: function () { mintaCatatan([h.id], 'BUKA'); } } });
  }, function (er) { Modal.tutup(); galatToast(er); });
}
function mintaCatatan(ids, k) {
  var bk = k === 'BUKA'; Modal.buka({ judul: bk ? 'Buka Kembali Laporan' : 'Kembalikan untuk Perbaikan', isi: '<p class="ket">' + (bk ? 'Laporan yang sudah terverifikasi akan dapat diubah lagi oleh Puskesmas dan keluar dari data resmi sampai diverifikasi ulang.' : 'Catatan ini tampil di akun Puskesmas.') + '</p>' + area('catatan', bk ? 'Alasan' : 'Catatan verifikator', '', { wajib: 1 }), kaki: '<button type="button" class="btn" data-m="tutup">Batal</button><button type="button" class="btn bahaya" data-m="ya">' + (bk ? 'Buka Kembali' : 'Kembalikan') + '</button>',
    aksi: { ya: function () { var c = Modal.nilai().catatan.trim(); if (!c) return Modal.galat({ fields: { catatan: 'Wajib diisi.' } }); Modal.tutup(); putuskan(ids, k, c); } } });
}
/* layar berubah seketika; bila server menolak, daftar dikembalikan */
function putuskan(ids, k, c) {
  var p = { tahun: ST.tahun }, kk = Data.k('adm.laporan', p), lama = Data.c[kk], st = k === 'TV' ? 'TV' : 'PP', set = {}; ids.forEach(function (i) { set[i] = 1; });
  if (lama) Data.isi('adm.laporan', p, lama.d.map(function (a) { if (!set[a[0]]) return a; a = a.slice(); a[5] = st; a[8] = c; a[9] = Sesi.me.nama; return a; }));
  ids.forEach(function (i) { var d = Data.c[Data.k('laporan.detail', { id: i })]; if (d) d.d = Object.assign({}, d.d, { status: st }); });
  FM.pil = {}; if (set[FM.sel] && k !== 'BUKA') FM.sel = '';                 // lanjut ke laporan berikutnya
  Router.gambar(true);
  T('laporan.verifikasi', { ids: ids, keputusan: k, catatan: c }).then(function () { toast(k === 'TV' ? (ids.length > 1 ? ids.length + ' laporan diterima.' : 'Laporan diterima.') : k === 'PP' ? 'Laporan dikembalikan ke Puskesmas.' : 'Laporan dibuka kembali.'); Data.usang(['dash.data', 'ang.data', 'laporan.detail']); panas(); Router.gambar(true); }, function (er) { if (lama) Data.c[kk] = lama; Data.usang(['adm.laporan', 'laporan.detail']); Router.gambar(true); galatToast(er); });
}

/* ================= Verifikasi Pelaporan (Dinas): daftar di kiri, detail di kanan */
function saringVer(l) {
  return l.map(obLap).filter(function (x) { return x.status !== 'DR' && (!FM.modul || x.modul === FM.modul) && (!FM.pkm || x.pkm === FM.pkm) && (!FM.st || x.status === FM.st) && (!FM.vb || x.bulan === +FM.vb); }).sort(function (a, b) { return a.status === b.status ? (a.dikirim < b.dikirim ? 1 : -1) : a.status === 'MV' ? -1 : b.status === 'MV' ? 1 : a.status < b.status ? -1 : 1; });
}
function panelDetail(h) {
  if (!h) return kosong('Pilih laporan', 'Tekan salah satu baris untuk melihat isinya.');
  var mv = h.status === 'MV';
  return '<div class="kj"><div><p>Panel detail verifikasi</p><h2>Puskesmas ' + e(namaPkm(h.pkm)) + '</h2><p>' + e(namaLap(h) + ' · ' + S.BULAN[h.bulan - 1] + ' ' + h.tahun) + ' · ' + ketTelat(h) + '</p></div>' + pil(h.status) + '</div>' + isiDetail(h) +
    (mv ? '<div class="fld" style="margin-top:12px"><label for="vcat">Catatan verifikator</label><textarea id="vcat" rows="3" placeholder="Wajib diisi bila laporan dikembalikan"></textarea><small class="gl" data-g="vcat"></small></div><div class="tg jarak"><button type="button" class="btn utama" data-a="terima" data-v="' + h.id + '">' + ik('check_circle') + 'Terima (Verifikasi)</button><button type="button" class="btn bahaya" data-a="balik" data-v="' + h.id + '">' + ik('undo') + 'Kembalikan</button></div>' : h.status === 'TV' ? '<div class="tg jarak"><button type="button" class="btn" data-a="buka" data-v="' + h.id + '">' + ik('lock_open') + 'Buka Kembali</button></div>' : '');
}
Halaman.verifikasi = {
  judul: 'Verifikasi Pelaporan', muat: function () { var m = [['adm.laporan', { tahun: ST.tahun }]]; if (FM.sel) m.push(['laporan.detail', { id: FM.sel }]); return m; },
  masuk: function () { FM.st = 'MV'; FM.modul = ''; FM.pkm = ''; FM.vb = ''; FM.hal = 0; FM.pil = {}; FM.sel = ''; },
  jaga: function () { var c = $('#vcat'); return c && c.value; },
  html: function (l, det) {
    var N = 15, semua = l.map(obLap), v = saringVer(l), h = v.slice(FM.hal * N, FM.hal * N + N), n = Object.keys(FM.pil).length, mv = h.filter(function (x) { return x.status === 'MV'; }), jml = function (f) { return semua.filter(f).length; };
    var an = jml(function (x) { return x.status === 'MV' && x.anomali; });
    return kepala(this.judul, 'Tinjau kelengkapan dan anomali laporan · Tahun ' + ST.tahun, pilihTahun() + pilih('modul', [{ v: '', t: 'Modul: Semua' }].concat(Object.keys(S.MODUL).map(function (m) { return { v: m, t: S.MODUL[m].n }; })), FM.modul, 'Modul') + pilih('pkm', opPkm(), FM.pkm, 'Puskesmas') + pilih('vb', [{ v: '', t: 'Semua Bulan' }].concat(S.BULAN.map(function (b, i) { return { v: i + 1, t: b }; })), FM.vb, 'Periode') + pilih('st', opSt(), FM.st, 'Status') + '<button type="button" class="btn polos" data-a="reset">Reset</button>' + tombolEkspor('Ekspor Rekap')) +
      '<div class="kpi4">' + kpi('Menunggu verifikasi', fmt(jml(function (x) { return x.status === 'MV'; })), 'perlu tinjauan', 'hourglass_top') + kpi('Terverifikasi', fmt(jml(function (x) { return x.status === 'TV'; })), 'data resmi', 'verified') + kpi('Perlu perbaikan', fmt(jml(function (x) { return x.status === 'PP'; })), 'dikembalikan', 'edit_note') + kpi('Anomali terdeteksi', fmt(an), 'di antrean verifikasi', 'warning', { merah: an > 0 }) + '</div>' +
      '<div class="pisah"><section class="kartu"><div class="kj"><div><h2>Daftar laporan masuk</h2><p>' + fmt(v.length) + ' laporan</p></div>' + (n ? '<button type="button" class="btn utama" data-a="terimaPilih">' + ik('check') + 'Terima ' + n + ' terpilih</button>' : '') + '</div>' +
      (h.length ? '<div class="tbl"><table><thead><tr><th class="cb">' + (mv.length ? '<input type="checkbox" data-u="semua" aria-label="Pilih semua di halaman ini"' + (mv.every(function (x) { return FM.pil[x.id]; }) ? ' checked' : '') + '>' : '') + '</th><th>Puskesmas</th><th>Laporan</th><th>Periode</th><th>Waktu kirim</th><th>Status</th><th>Anomali</th></tr></thead><tbody>' + h.map(function (x) { return '<tr class="klik' + (x.id === FM.sel ? ' pilihan' : '') + '"><td class="cb">' + (x.status === 'MV' ? '<input type="checkbox" data-u="pil" data-v="' + x.id + '" aria-label="Pilih laporan"' + (FM.pil[x.id] ? ' checked' : '') + '>' : '') + '</td><td><button type="button" class="pl" data-a="pilihLap" data-v="' + x.id + '"><b>' + e(namaPkm(x.pkm)) + '</b></button></td><td>' + e(namaLap(x)) + '</td><td>' + BLN3[x.bulan - 1] + ' ' + ST.tahun + '</td><td>' + tgl(x.dikirim) + '</td><td>' + pil(x.status) + '</td><td>' + pilAnom(x.anomali) + '</td></tr>'; }).join('') + '</tbody></table></div>' + halaman(v.length, FM.hal, N) : kosong(FM.st === 'MV' ? 'Tidak ada laporan yang menunggu verifikasi' : 'Tidak ada laporan ditemukan', 'Ubah filter untuk melihat laporan lain.')) + '</section><section class="kartu" id="panel">' + panelDetail(det) + '</section></div>';
  },
  pasang: function (el) {
    if (!FM.sel) { var l = Data.intip('adm.laporan', { tahun: ST.tahun }), v = l && saringVer(l); if (v && v.length && window.innerWidth > 1150) { FM.sel = v[0].id; setTimeout(function () { if (Router.id === 'verifikasi') Router.gambar(true); }, 0); } }
    $$('tr.klik', el).forEach(function (r) { r.addEventListener('click', function (ev) { if (ev.target.closest('input,button')) return; var b = $('[data-a=pilihLap]', r); if (b) b.click(); }); });
  },
  aksi: {
    pilihLap: function (el) { FM.sel = el.dataset.v; Router.gambar(true); if (window.innerWidth <= 1150) setTimeout(function () { var p = $('#panel'); if (p) p.scrollIntoView(); }, 150); },
    terima: function (el) { putuskan([el.dataset.v], 'TV', ''); },
    balik: function (el) { var c = $('#vcat').value.trim(); if (!c) { $('#isi .gl[data-g=vcat]').textContent = 'Tulis alasan pengembalian terlebih dahulu.'; $('#vcat').focus(); return; } $('#vcat').value = ''; putuskan([el.dataset.v], 'PP', c); },
    buka: function (el) { mintaCatatan([el.dataset.v], 'BUKA'); },
    hlm: function (el) { FM.hal = +el.dataset.v; Router.gambar(true); }, reset: function () { FM.modul = FM.pkm = FM.vb = FM.st = ''; FM.hal = 0; Router.gambar(true); },
    eksporT: function () {
      var l = saringVer(Data.intip('adm.laporan', { tahun: ST.tahun }));
      jalankanEkspor('xlsx', { nama: 'Verifikasi Pelaporan ' + ST.tahun, judul: 'Verifikasi Pelaporan', info: infoEkspor('Tahun ' + ST.tahun, FM.pkm ? 'Puskesmas ' + namaPkm(FM.pkm) : 'Seluruh Kabupaten', 'Sesuai filter'), lembar: [{ n: 'Verifikasi', kol: [{ t: 'Puskesmas', l: 20 }, { t: 'Laporan', l: 20 }, { t: 'Periode', l: 14 }, { t: 'Waktu kirim', l: 20 }, { t: 'Status', l: 20 }, { t: 'Anomali', f: 'n', a: 'r', l: 9 }, { t: 'Catatan', l: 40 }], baris: l.map(function (x) { return [namaPkm(x.pkm), namaLap(x), S.BULAN[x.bulan - 1] + ' ' + ST.tahun, x.dikirim, S.STATUS[x.status].n, x.anomali, x.catatan]; }) }] });
    },
    terimaPilih: function () { var i = Object.keys(FM.pil); tanya('Terima ' + i.length + ' laporan?', '<p>Laporan yang diterima menjadi data resmi pada dashboard dan Rilis Data.</p>', 'Terima', function () { Modal.tutup(); putuskan(i, 'TV', ''); }); }
  },
  ubah: { tahun: function (v) { FM.sel = ''; UbahUmum.tahun(v); }, modul: function (v) { FM.sel = ''; tahap('modul', v); }, pkm: function (v) { FM.sel = ''; tahap('pkm', v); }, vb: function (v) { FM.sel = ''; tahap('vb', v); }, st: function (v) { FM.pil = {}; FM.sel = ''; tahap('st', v); }, pil: function (v, el) { if (v) FM.pil[el.dataset.v] = 1; else delete FM.pil[el.dataset.v]; Router.gambar(true); }, semua: function (v) { $$('#isi [data-u="pil"]').forEach(function (c) { if (v) FM.pil[c.dataset.v] = 1; else delete FM.pil[c.dataset.v]; }); Router.gambar(true); } }
};

/* ================= Monitoring Pengisian (Dinas) */
function matriks(l) {
  var m = {}; l.forEach(function (a) { if (a[2] === ST.bulan) m[a[1] + a[3] + a[4]] = obLap(a); });
  return pkmAktif().map(function (p) { return { p: p, s: laporAktif().map(function (q) { var x = m[p.id + q.m + q.j]; return { x: x, st: x ? x.status : 'BD' }; }) }; });
}
function sudahLapor(s) { return s === 'TV' || s === 'MV' || s === 'TK'; }
Halaman.monitoring = {
  judul: 'Monitoring Pengisian', muat: function () { return [['adm.laporan', { tahun: ST.tahun }]]; },
  html: function (l) {
    var K = laporAktif(), M = matriks(l), h = { TV: 0, MV: 0, PP: 0, DR: 0, BD: 0, TK: 0 }, p = periode(ST.tahun, ST.bulan);
    var br = M.map(function (r) { var kir = 0; return '<tr><td><b>' + e(r.p.n) + '</b></td>' + r.s.map(function (c) { h[c.st]++; if (sudahLapor(c.st)) kir++; return '<td>' + (c.x && c.st !== 'DR' ? '<button type="button" class="pl" data-a="lihat" data-v="' + c.x.id + '">' + pil(c.st) + '</button>' : pil(c.st)) + '</td>'; }).join('') + '<td class="pc">' + kir + '/' + K.length + '</td></tr>'; }).join(''), T0 = M.length * K.length, t = h.TV + h.MV + h.TK;
    return kepala(this.judul, S.BULAN[ST.bulan - 1] + ' ' + ST.tahun + ' · ' + (p ? 'Periode ' + (p.s === 'Buka' ? 'dibuka' : 'ditutup') + (p.d ? ', tenggat ' + tgl(p.d) : '') : 'Periode belum diatur'), pilihTahun() + pilihBulan() + tombolEkspor('Ekspor Rekap')) +
      '<div class="kpi4">' + kpi('Laporan terkirim', pct(S.persen(t, T0)), fmt(t) + ' dari ' + fmt(T0), 'send') + kpi('Selesai', fmt(h.TV + h.TK), fmt(h.TK) + ' tanpa kegiatan', 'check_circle') + kpi('Menunggu / perbaikan', fmt(h.MV) + ' / ' + fmt(h.PP), 'verifikasi', 'hourglass_top') + kpi('Draf / belum diisi', fmt(h.DR + h.BD), fmt(h.DR) + ' draf', 'draft', { merah: h.BD + h.DR > 0 }) + '</div>' +
      kartu('Status pengisian per Puskesmas', 'Tekan status untuk melihat isi laporan', '<div class="tbl"><table class="mon"><thead><tr><th>Puskesmas</th>' + K.map(function (q) { return '<th>' + e(q.n) + '</th>'; }).join('') + '<th>Terkirim</th></tr></thead><tbody>' + br + '</tbody></table></div><div class="legenda">' + ['TV', 'MV', 'PP', 'TK', 'DR', 'BD'].map(function (s) { return pil(s); }).join(' ') + '</div>');
  },
  aksi: { lihat: function (el) { lihatLaporan(el.dataset.v); }, eksporT: function () {
    var K = laporAktif(), per = S.BULAN[ST.bulan - 1] + ' ' + ST.tahun;
    jalankanEkspor('xlsx', { nama: 'Monitoring Pengisian ' + per, judul: 'Monitoring Pengisian', info: infoEkspor(per, 'Seluruh Kabupaten', 'Semua status'), lembar: [{ n: 'Monitoring', kol: [{ t: 'Puskesmas', l: 20 }].concat(K.map(function (q) { return { t: q.n, l: 20 }; })), baris: matriks(Data.intip('adm.laporan', { tahun: ST.tahun })).map(function (r) { return [r.p.n].concat(r.s.map(function (c) { return S.STATUS[c.st].n; })); }) }] });
  } }
};

/* ================= Rencana Tindak Lanjut: diisi Puskesmas, Dinas baca saja */
function pilRtl(s) { var x = S.ST_RTL.filter(function (q) { return q.id === s; })[0] || S.ST_RTL[2]; return '<span class="pil st-' + x.id + '">' + x.n + '</span>'; }
var KOL_RTL = [['temuan', 'Temuan/Masalah'], ['penyebab', 'Penyebab Masalah'], ['aksi', 'Rencana Aksi (RTL)'], ['target', 'Target/Output'], ['pic', 'PIC']];
function kirimRtl(aksi, isi, pesan, gagal) {
  return T(aksi, isi, { penuh: true, sesudah: [['rtl.list', { tahun: ST.tahun }]] }).then(function (r) { Data.usang(['rtl.list']); if (r.sesudah && r.sesudah[0].ok) Data.isi('rtl.list', { tahun: ST.tahun }, r.sesudah[0].data); Modal.tutup(); toast(pesan); Router.gambar(true); }, gagal);
}
function modalRtl(r) {
  r = r || {}; Modal.buka({ judul: r.id ? 'Ubah Rencana Tindak Lanjut' : 'Tambah RTL', lebar: 'lebar', isi: '<div class="isian satu">' + KOL_RTL.map(function (k) { return k[0] === 'pic' ? inp('pic', 'PIC (penanggung jawab)', r.pic, { wajib: 1 }) : area(k[0], k[1], r[k[0]], { wajib: 1 }); }).join('') + sel('status', 'Status', S.ST_RTL.map(function (s) { return { v: s.id, t: s.n }; }), r.status || 'N', { wajib: 1 }) + '</div>',
    kaki: '<button type="button" class="btn" data-m="tutup">Batal</button><button type="button" class="btn utama" data-m="simpan">' + ik('save') + 'Simpan</button>', aksi: { simpan: function (b) { b.disabled = true; kirimRtl('rtl.simpan', Object.assign(Modal.nilai(), { id: r.id, tahun: ST.tahun }), 'RTL tersimpan.', function (er) { b.disabled = false; Modal.galat(er); }); } } });
}
function cariRtl(id) { return Data.intip('rtl.list', { tahun: ST.tahun }).filter(function (r) { return r.id === id; })[0]; }
Halaman.rtl = {
  judul: 'Rencana Tindak Lanjut', muat: function () { return [['rtl.list', { tahun: ST.tahun }]]; }, masuk: function () { FM.st = ''; FM.pkm = ''; },
  html: function (a) {
    var l = a.filter(function (r) { return !dinas() || !FM.pkm || r.pkm === FM.pkm; }), v = l.filter(function (r) { return !FM.st || r.status === FM.st; }).sort(function (x, y) { return x.dibuat < y.dibuat ? 1 : -1; });
    var chips = [{ v: '', t: 'Semua', n: l.length }].concat(S.ST_RTL.map(function (s) { return { v: s.id, t: s.n, n: l.filter(function (r) { return r.status === s.id; }).length }; })).map(function (c) { return '<button type="button" class="chip' + (c.v ? ' st-' + c.v : '') + '" data-a="st" data-v="' + c.v + '" aria-pressed="' + (FM.st === c.v) + '">' + c.t + '<b>' + c.n + '</b></button>'; }).join('');
    return kepala(this.judul, dinas() ? '<span class="pil dr">' + ik('lock') + 'Mode baca saja</span> Diisi oleh Puskesmas · Tahun ' + ST.tahun : 'Puskesmas ' + e(namaPkm(Sesi.me.pkm)) + ' · Tahun ' + ST.tahun, pilihTahun() + (dinas() ? pilih('pkm', opPkm(), FM.pkm, 'Puskesmas') : '') + chips + (dinas() ? '' : '<button type="button" class="btn utama kn" data-a="tambah">' + ik('add') + 'Tambah RTL</button>')) +
      '<section class="kartu">' + (v.length ? '<div class="tbl"><table><thead><tr>' + (dinas() ? '<th>Puskesmas</th>' : '') + KOL_RTL.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '<th>Status</th>' + (dinas() ? '' : '<th class="r">Aksi</th>') + '</tr></thead><tbody>' + v.map(function (r) { return '<tr>' + (dinas() ? '<td><b>' + e(namaPkm(r.pkm)) + '</b></td>' : '') + KOL_RTL.map(function (k) { return '<td>' + e(r[k[0]]) + '</td>'; }).join('') + '<td>' + pilRtl(r.status) + '</td>' + (dinas() ? '' : '<td class="r aks"><button type="button" class="ikb" data-a="ubah" data-v="' + r.id + '" aria-label="Ubah" title="Ubah">' + ik('edit') + '</button><button type="button" class="ikb" data-a="hapus" data-v="' + r.id + '" aria-label="Hapus" title="Hapus">' + ik('delete') + '</button></td>') + '</tr>'; }).join('') + '</tbody></table></div>' : kosong('Belum ada rencana tindak lanjut', dinas() ? 'Puskesmas belum mengisi.' : 'Tekan Tambah RTL untuk mulai.')) + '</section>';
  },
  aksi: { st: function (el) { tahap('st', el.dataset.v); }, tambah: function () { modalRtl(); }, ubah: function (el) { modalRtl(cariRtl(el.dataset.v)); }, hapus: function (el) { var r = cariRtl(el.dataset.v); tanya('Hapus RTL?', '<p>' + e(r.temuan) + '</p>', 'Hapus', function (b) { b.disabled = true; kirimRtl('rtl.hapus', { id: r.id }, 'RTL dihapus.', function (er) { Modal.tutup(); galatToast(er); }); }, true); } },
  ubah: { pkm: function (v) { tahap('pkm', v); } }
};
