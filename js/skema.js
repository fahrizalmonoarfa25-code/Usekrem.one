/* =====================================================================
 * USEKREM One · skema.js
 * Satu sumber kebenaran untuk struktur formulir, sasaran, kategori
 * dashboard, dan seluruh rumus. Berkas yang sama dipakai di peramban
 * (js/skema.js) dan di server (Skema.gs, disalin oleh tools/bangun.js).
 * Hanya data + fungsi murni. Jangan memakai API Google atau DOM di sini.
 * ===================================================================== */
var SKEMA = (function () {
  'use strict';

  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var JENJANG = [{ id: 'SD', n: 'SD/MI' }, { id: 'SMP', n: 'SMP/MTs' }, { id: 'SMA', n: 'SMA/SMK/MA' }];
  var WILAYAH = ['Barat', 'Timur', 'Tengah'];
  var JENJANG_STR = [{ id: 'TK', n: 'TK/PAUD' }].concat(JENJANG.slice(0, 2), [{ id: 'SMA', n: 'SMA/MA' }]);
  var STRATA = [{ id: 'BS', n: 'Belum Terstratifikasi' }, { id: 'D', n: 'Dasar' }, { id: 'M', n: 'Madya' }, { id: 'U', n: 'Utama' }, { id: 'P', n: 'Paripurna' }];
  var ST_RTL = [{ id: 'D', n: 'Done', c: 'tv' }, { id: 'P', n: 'On Progress', c: 'mv' }, { id: 'N', n: 'Not Started', c: 'pp' }];
  var SUMBER_DANA = ['APBD', 'BOK', 'DAK', 'Lainnya'];
  var PROGRAM = [{ id: 'UKS', n: 'UKS (Usaha Kesehatan Sekolah)' }, { id: 'SPM', n: 'SPM (Standar Pelayanan Minimal)' }, { id: 'CKG', n: 'CKG (Cek Kesehatan Gratis)' }];

  /* Nama awal; Admin Dinas dapat mengubahnya di Manajemen Pengguna > Daftar Puskesmas. */
  var PUSKESMAS = ['Batudaa Pantai', 'Biluhu', 'Batudaa', 'Tabongo', 'Dungaliyo', 'Bongomeme', 'Tibawa', 'Buhu', 'Pulubala', 'Boliyohuto',
    'Bilato', 'Mootilango', 'Tolangohula', 'Asparaga', 'Limboto', 'Limboto Barat', 'Telaga', 'Telaga Biru', 'Tilango', 'Talaga Jaya',
    'Pilohayanga', 'Telaga Puncak', 'Lamahu'];

  var STATUS = {
    BD: { n: 'Belum Diisi', c: 'bd' }, DR: { n: 'Draf', c: 'dr' }, MV: { n: 'Menunggu Verifikasi', c: 'mv' },
    PP: { n: 'Perlu Perbaikan', c: 'pp' }, TV: { n: 'Terverifikasi', c: 'tv' }, TK: { n: 'Tidak Ada Kegiatan', c: 'tk' }
  };

  /* ---------- struktur formulir
   * grup.tipe: 'angka' = satu isian per indikator; 'lp' = tabel laki-laki/perempuan (kunci_L, kunci_P) */
  function a(k, l, o) { var x = { k: k, l: l }; if (o) for (var p in o) x[p] = o[p]; return x; }

  var UKS_BAGIAN = [
    { id: 'b1', huruf: 'A', n: 'Penjaringan', judul: 'Cakupan Penjaringan Sekolah & Peserta Didik', sub: 'Masukkan data agregat sekolah dan peserta didik yang dijaring pada bulan ini.', grup: [
      { id: 'jar', tipe: 'angka', field: [a('sek', 'Sekolah Dijaring', { wajib: true, sat: 'sekolah' }), a('dL', 'Peserta Didik Laki-laki', { wajib: true, sat: 'siswa' }), a('dP', 'Peserta Didik Perempuan', { wajib: true, sat: 'siswa' })] }] },
    { id: 'b2', huruf: 'B', n: 'Gizi & Stunting', judul: 'Status Gizi & Stunting (TB/U)', sub: 'Jumlah peserta didik berdasarkan pengukuran IMT/U dan TB/U pada bulan ini.', grup: [
      { id: 'gizi', n: 'Status Gizi (IMT/U)', tipe: 'angka', field: [a('gN', 'Normal'), a('gK', 'Kurus'), a('gSK', 'Sangat Kurus'), a('gG', 'Gemuk'), a('gO', 'Obesitas'), a('tbu', 'Risiko Stunting (TB/U)', { luar: true })] },
      { id: 'imun', n: 'Status Imunisasi', tipe: 'angka', field: [a('imL', 'Lengkap'), a('imT', 'Tidak Lengkap')] },
      { id: 'anem', n: 'Risiko Anemia', tipe: 'angka', field: [a('anL', 'Laki-laki (L)'), a('anP', 'Perempuan (P)')] }] },
    { id: 'b3', huruf: 'C', n: 'Gigi, Indera & Gaya Hidup', judul: 'Gigi, Indera & Risiko Gaya Hidup', sub: 'Jumlah peserta didik berdasarkan hasil pemeriksaan kesehatan pada bulan ini.', grup: [
      { id: 'gigi', n: 'Gigi & Gusi', tipe: 'lp', field: [a('giN', 'Normal'), a('giC', 'Caries')] },
      { id: 'mata', n: 'Penglihatan', tipe: 'lp', field: [a('maN', 'Normal'), a('maR', 'Kelainan Refraksi'), a('maV', 'Low Vision'), a('maB', 'Buta Warna'), a('maK', 'Kacamata')] },
      { id: 'teli', n: 'Pendengaran', tipe: 'lp', field: [a('teN', 'Normal'), a('teI', 'Infeksi'), a('teS', 'Serumen'), a('teG', 'Gangguan Pendengaran')] },
      { id: 'gaya', n: 'Risiko Gaya Hidup', tipe: 'lp', dari: 'dijaring', field: [a('gh', 'Jumlah ditemukan')] }] },
    { id: 'b4', huruf: 'D', n: 'SDQ, Belajar & Kebugaran', judul: 'Mental-Emosional (SDQ), Modalitas Belajar & Kebugaran', sub: 'Jumlah peserta didik berdasarkan hasil skrining pada bulan ini.', grup: [
      { id: 'sdq', n: 'Mental-Emosional (SDQ)', tipe: 'lp', dari: 'sd', field: [a('sd', 'Jumlah Diperiksa', { induk: true }), a('sE', 'Emosional (E)'), a('sC', 'Perilaku (C)'), a('sH', 'Hiperaktif (H)'), a('sP', 'Teman Sebaya (P)'), a('sR', 'Prososial (PR)')] },
      { id: 'bela', n: 'Modalitas Belajar', tipe: 'angka', separuh: true, field: [a('bV', 'Visual'), a('bA', 'Auditori'), a('bK', 'Kinestetik')] },
      { id: 'otak', n: 'Dominasi Otak', tipe: 'angka', separuh: true, field: [a('oL', 'Otak Kiri'), a('oR', 'Otak Kanan'), a('oS', 'Seimbang')] },
      { id: 'alat', n: 'Alat Bantu', tipe: 'angka', separuh: true, field: [a('ab', 'Memakai Kacamata / Alat Bantu Dengar', { sat: 'siswa' })] },
      { id: 'buga', n: 'Kebugaran Jasmani', tipe: 'angka', separuh: true, field: [a('fS', 'Baik Sekali'), a('fB', 'Baik'), a('fC', 'Cukup'), a('fK', 'Kurang')] }] }
  ];

  var JALUR = [{ id: 'sek', n: 'Sekolah (SD+SMP)', p: 'Sekolah' }, { id: 'pan', n: 'Panti/LKSA/Lapas/Posyandu Remaja', p: 'Panti/LKSA/Lapas/Posrem' }, { id: 'ppr', n: 'Posyandu Prima', p: 'Posyandu Prima' }, { id: 'pkm', n: 'Puskesmas', p: 'Puskesmas' }, { id: 'ukb', n: 'UKBM Lainnya', p: 'UKBM Lainnya' }];
  var SPM_BAGIAN = [{ id: 's1', n: 'Pelayanan', judul: 'Pelayanan Kesehatan Anak Usia Dasar 7–15 Tahun', sub: 'Jumlah pelayanan pada bulan ini per jalur. Angka ini jumlah pelayanan, bukan jumlah anak unik.', grup: [
    { id: 'jalur', tipe: 'lp', field: JALUR.map(function (j) { return a(j.id, j.n); }) }] }];
  var CKG_BAGIAN = [{ id: 'c1', n: 'Layanan', judul: 'Formulir Capaian Layanan CKG', sub: 'Masukkan jumlah layanan CKG bulan ini. Persentase dan kumulatif dihitung otomatis.', grup: [
    { id: 'lay', tipe: 'angka', field: [a('lay', 'Jumlah Layanan CKG Bulan Ini', { wajib: true, sat: 'peserta' })] }] }];
  var STR_BAGIAN = [{ id: 't1', n: 'Stratifikasi', judul: 'Stratifikasi UKS', sub: 'Jumlah sekolah menurut strata (posisi terkini, bukan penambahan bulan ini).', grup: JENJANG_STR.map(function (j) {
    return { id: j.id, n: j.n, tipe: 'angka', field: STRATA.map(function (x) { return a(j.id + '_' + x.id, j.n + ' · ' + x.n, { sat: 'sekolah' }); }) };
  }) }];

  var MODUL = {
    UKS: { id: 'UKS', n: 'UKS', pjg: 'Usaha Kesehatan Sekolah', bagian: UKS_BAGIAN, jenjang: true },
    STR: { id: 'STR', n: 'Stratifikasi UKS', pjg: 'Stratifikasi UKS', bagian: STR_BAGIAN },
    SPM: { id: 'SPM', n: 'SPM', pjg: 'Pelayanan Kesehatan Usia Pendidikan Dasar', bagian: SPM_BAGIAN },
    CKG: { id: 'CKG', n: 'CKG', pjg: 'Cek Kesehatan Gratis', bagian: CKG_BAGIAN },
    ANG: { id: 'ANG', n: 'Anggaran', pjg: 'Realisasi Anggaran', bagian: [] }
  };
  /* Laporan bulanan yang dipantau: kolom monitoring */
  var LAPOR = [{ m: 'UKS', j: 'SD', n: 'UKS SD/MI' }, { m: 'UKS', j: 'SMP', n: 'UKS SMP/MTs' }, { m: 'UKS', j: 'SMA', n: 'UKS SMA/SMK/MA' }, { m: 'STR', j: '', n: 'Stratifikasi' }, { m: 'SPM', j: '', n: 'SPM' }, { m: 'CKG', j: '', n: 'CKG' }, { m: 'ANG', j: '', n: 'Anggaran' }];

  /* ---------- sasaran (diisi Dinas; semua per tahun, hanya CKG yang punya rincian bulanan) */
  var SASARAN = { UKS: [{ k: 'tk_sek', n: 'Sekolah', j: 'TK' }], SPM: [{ k: 'L', n: 'Laki-laki' }, { k: 'P', n: 'Perempuan' }], CKG: [{ k: 'th', n: 'Tahunan' }] };
  JENJANG.forEach(function (j) { SASARAN.UKS.push({ k: j.id + '_sek', n: 'Sekolah', j: j.id }, { k: j.id + '_L', n: 'Siswa L', j: j.id }, { k: j.id + '_P', n: 'Siswa P', j: j.id }); });
  BULAN.forEach(function (b, i) { SASARAN.CKG.push({ k: 'b' + (i + 1), n: b.slice(0, 3) }); });

  /* ---------- kolom ringkas untuk dashboard: [kunci, [isian yang dijumlahkan]] */
  function lp(k) { return [k + '_L', k + '_P']; }
  var DASH = {
    UKS: [['sek', ['sek']], ['sis', ['dL', 'dP']], ['gN', ['gN']], ['gK', ['gK']], ['gSK', ['gSK']], ['gG', ['gG']], ['gO', ['gO']], ['tbu', ['tbu']],
      ['imL', ['imL']], ['imT', ['imT']], ['an', ['anL', 'anP']], ['giN', lp('giN')], ['giC', lp('giC')],
      ['maN', lp('maN')], ['maR', lp('maR')], ['maV', lp('maV')], ['maB', lp('maB')], ['maK', lp('maK')],
      ['teN', lp('teN')], ['teI', lp('teI')], ['teS', lp('teS')], ['teG', lp('teG')],
      ['bV', ['bV']], ['bA', ['bA']], ['bK', ['bK']], ['fS', ['fS']], ['fB', ['fB']], ['fC', ['fC']], ['fK', ['fK']]],
    STR: [],
    SPM: JALUR.map(function (j) { return [j.id, lp(j.id)]; }).concat([['L', JALUR.map(function (j) { return j.id + '_L'; })], ['P', JALUR.map(function (j) { return j.id + '_P'; })]]),
    CKG: [['lay', ['lay']]]
  };
  JENJANG_STR.forEach(function (j) { STRATA.forEach(function (x) { var k = j.id + '_' + x.id; DASH.STR.push([k, [k]]); }); });
  var KATEGORI = [
    { id: 'gizi', n: 'Status Gizi', seg: [['gN', 'Normal'], ['gK', 'Kurus'], ['gSK', 'Sangat Kurus'], ['gG', 'Gemuk'], ['gO', 'Obesitas']] },
    { id: 'gigi', n: 'Gigi & Gusi', seg: [['giN', 'Normal'], ['giC', 'Caries']] },
    { id: 'mata', n: 'Penglihatan', seg: [['maN', 'Normal'], ['maR', 'Kelainan Refraksi'], ['maV', 'Low Vision'], ['maB', 'Buta Warna'], ['maK', 'Kacamata']] },
    { id: 'teli', n: 'Pendengaran', seg: [['teN', 'Normal'], ['teI', 'Infeksi'], ['teS', 'Serumen'], ['teG', 'Gangguan Pendengaran']] },
    { id: 'buga', n: 'Kebugaran', seg: [['fS', 'Baik Sekali'], ['fB', 'Baik'], ['fC', 'Cukup'], ['fK', 'Kurang']] },
    { id: 'bela', n: 'Gaya Belajar', seg: [['bV', 'Visual'], ['bA', 'Auditori'], ['bK', 'Kinestetik']] }];
  var GIZI = ['gN', 'gK', 'gSK', 'gG', 'gO'];

  /* ---------- fungsi dasar */
  function angka(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function jumlah(o, ks) { var s = 0; (ks || []).forEach(function (k) { s += angka(o && o[k]); }); return s; }
  function persen(x, y) { return y > 0 ? x / y * 100 : null; }                 // penyebut nol → null (tampil N/A)
  function dua(n) { return ('0' + n).slice(-2); }

  function kunciGrup(g) {
    var out = []; g.field.forEach(function (x) { if (g.tipe === 'lp') out.push({ k: x.k + '_L', l: x.l + ' (L)' }, { k: x.k + '_P', l: x.l + ' (P)' }); else out.push({ k: x.k, l: x.l, wajib: x.wajib }); });
    return out;
  }
  function kunciBagian(b) { return b.grup.reduce(function (o, g) { return o.concat(kunciGrup(g)); }, []); }
  var _peta = {};
  function petaField(modul) {
    if (_peta[modul]) return _peta[modul];
    var o = {}; (MODUL[modul] ? MODUL[modul].bagian : []).forEach(function (b) { kunciBagian(b).forEach(function (x) { o[x.k] = x; }); });
    return (_peta[modul] = o);
  }

  /* ---------- pembersihan & validasi. Input = nilai bulan itu saja (bukan kumulatif). */
  function bilangan(v) {                       // '1.250' → 1250; kosong → null; tidak sah → NaN
    if (v === '' || v === null || v === undefined) return null;
    if (typeof v === 'number') return v;
    var s = String(v).trim(); if (!/^-?(\d+|\d{1,3}(\.\d{3})+)$/.test(s)) return NaN;   // '12.5' ditolak, bukan dibaca 125
    return Number(s.replace(/\./g, ''));
  }
  function bersihkan(modul, data) {
    var out = {}, galat = {}; data = data || {};
    if (modul === 'ANG') {                     // { idSub: { r: realisasi, o: keluaran, f: fisik %, k: kendala } }
      Object.keys(data).slice(0, 200).forEach(function (id) {
        var d = data[id] || {}, o = {}, r = bilangan(d.r), ko = bilangan(d.o), f = d.f === '' || d.f === null || d.f === undefined ? null : Number(String(d.f).replace(',', '.'));
        if (r !== null) { if (!(r >= 0) || r > 1e12) galat[id + '.r'] = 'Nilai tidak boleh negatif. Masukkan angka 0 atau lebih.'; else o.r = Math.round(r); }
        if (ko !== null) { if (!(ko >= 0) || ko > 1e9) galat[id + '.o'] = 'Nilai tidak boleh negatif. Masukkan angka 0 atau lebih.'; else o.o = ko; }
        if (f !== null) { if (!(f >= 0 && f <= 100)) galat[id + '.f'] = 'Kemajuan fisik harus 0 sampai 100.'; else o.f = Math.round(f * 10) / 10; }
        var k = String(d.k || '').trim().slice(0, 1000); if (k) o.k = k;
        if (Object.keys(o).length) out[id] = o;
      });
      return { data: out, galat: galat };
    }
    var peta = petaField(modul);
    Object.keys(peta).forEach(function (k) {
      var n = bilangan(data[k]); if (n === null) return;
      if (isNaN(n)) { galat[k] = 'Masukkan bilangan bulat, tanpa koma atau huruf.'; return; }
      if (n < 0) { galat[k] = 'Nilai tidak boleh negatif. Masukkan angka 0 atau lebih.'; return; }
      if (n > 1e7) { galat[k] = 'Angka terlalu besar.'; return; }
      out[k] = n;
    });
    return { data: out, galat: galat };
  }
  /* Semua isian wajib diisi (0 bila tidak ada). pagu dipakai untuk modul anggaran. */
  function kunciWajib(modul, pagu) {
    if (modul === 'ANG') return (pagu || []).reduce(function (o, p) { return o.concat([p.id + '.r', p.id + '.o', p.id + '.f']); }, []);
    return Object.keys(petaField(modul));
  }
  function wajibKosong(modul, data, pagu) {
    var out = {}; data = data || {};
    kunciWajib(modul, pagu).forEach(function (k) {
      var v; if (modul === 'ANG') { var p = k.split('.'); v = (data[p[0]] || {})[p[1]]; } else v = data[k];
      if (v === undefined || v === null || v === '') out[k] = 'Wajib diisi. Isi 0 bila tidak ada.';
    });
    return out;
  }
  /* Anomali: diberi warna merah, tidak memblokir dan tidak mengubah data.
   * o = { sas: sasaran Puskesmas, jenjang, lalu: [{bulan, data}] bulan sebelumnya (tahun sama), bulan, pagu }
   * → [{ k: [kunci isian], t: penjelasan }] */
  var DOMAIN_UKS = [['Status gizi', GIZI_(), 1], ['Risiko stunting', ['tbu']], ['Status imunisasi', ['imL', 'imT']], ['Risiko anemia', ['anL', 'anP']],
    ['Gigi & gusi', ['giN_L', 'giN_P', 'giC_L', 'giC_P']], ['SDQ diperiksa', ['sd_L', 'sd_P']], ['Modalitas belajar', ['bV', 'bA', 'bK']], ['Dominasi otak', ['oL', 'oR', 'oS']], ['Kebugaran', ['fS', 'fB', 'fC', 'fK']]];
  function GIZI_() { return ['gN', 'gK', 'gSK', 'gG', 'gO']; }
  function totalUtama(modul, d) {
    if (modul === 'UKS') return jumlah(d, ['dL', 'dP']);
    if (modul === 'SPM') return jumlah(d, Object.keys(d || {}));
    if (modul === 'CKG') return angka(d && d.lay);
    if (modul === 'ANG') return Object.keys(d || {}).reduce(function (s, k) { return s + angka(d[k] && d[k].r); }, 0);
    return 0;
  }
  function anomali(modul, d, o) {
    var w = []; d = d || {}; o = o || {}; var sas = o.sas || {}, lalu = (o.lalu || []).filter(function (x) { return x.bulan < o.bulan && !(x.data || {})._tk; });
    var tambah = function (k, t) { w.push({ k: k, t: t }); }, kum = function (ks) { return lalu.reduce(function (s, x) { return s + jumlah(x.data, ks); }, 0) + jumlah(d, ks); };
    if (d._tk) return w;
    if (modul === 'UKS') {
      var sis = jumlah(d, ['dL', 'dP']), j = o.jenjang, tsis = sasSiswa(sas, j).t, tsek = angka(sas[j + '_sek']);
      DOMAIN_UKS.forEach(function (x) { var v = jumlah(d, x[1]); if (v > sis) tambah(x[1], x[0] + ' (' + v + ') melebihi peserta didik dijaring (' + sis + ').'); });
      if (tsek && kum(['sek']) > tsek) tambah(['sek'], 'Sekolah dijaring sejak Januari (' + kum(['sek']) + ') melebihi sasaran (' + tsek + ').');
      if (tsis && kum(['dL', 'dP']) > tsis) tambah(['dL', 'dP'], 'Peserta didik dijaring sejak Januari (' + kum(['dL', 'dP']) + ') melebihi sasaran (' + tsis + ').');
    }
    if (modul === 'SPM') {
      var ts = sasSpm(sas), kl = JALUR.map(function (x) { return x.id + '_L'; }), kp = JALUR.map(function (x) { return x.id + '_P'; });
      if (ts.L !== null && ts.L && kum(kl) > ts.L) tambah(kl, 'Pelayanan laki-laki sejak Januari (' + kum(kl) + ') melebihi sasaran (' + ts.L + ').');
      if (ts.P !== null && ts.P && kum(kp) > ts.P) tambah(kp, 'Pelayanan perempuan sejak Januari (' + kum(kp) + ') melebihi sasaran (' + ts.P + ').');
      if (ts.L === null && ts.t && kum(kl.concat(kp)) > ts.t) tambah(kl.concat(kp), 'Pelayanan sejak Januari melebihi sasaran (' + ts.t + ').');
    }
    if (modul === 'CKG') {
      var th = angka(sas.th), bl = angka(sas['b' + o.bulan]);
      if (th && kum(['lay']) > th) tambah(['lay'], 'Layanan sejak Januari (' + kum(['lay']) + ') melebihi sasaran setahun (' + th + ').');
      else if (bl && angka(d.lay) > bl) tambah(['lay'], 'Layanan bulan ini (' + d.lay + ') melebihi sasaran bulan ini (' + bl + ').');
    }
    if (modul === 'STR') JENJANG_STR.forEach(function (j) {
      var ks = STRATA.map(function (x) { return j.id + '_' + x.id; }), t = angka(sas[(j.id === 'TK' ? 'tk' : j.id) + '_sek']), v = jumlah(d, ks);
      if (t && ks.some(function (k) { return d[k] !== undefined && d[k] !== ''; }) && v !== t) tambah(ks, j.n + ': jumlah sekolah (' + v + ') tidak sama dengan sasaran (' + t + ').');
    });
    if (modul === 'ANG') (o.pagu || []).forEach(function (p) {
      var k = lalu.reduce(function (s, x) { return s + angka((x.data[p.id] || {}).r); }, 0) + angka((d[p.id] || {}).r), g = paguBerlaku(p);
      if (k > g) tambah([p.id + '.r'], p.sub + ': realisasi kumulatif melebihi pagu berlaku.');
    });
    var tiga = lalu.filter(function (x) { return x.bulan >= o.bulan - 3; });
    if (modul !== 'STR' && tiga.length >= 2) {
      var rata = tiga.reduce(function (s, x) { return s + totalUtama(modul, x.data); }, 0) / tiga.length, ini = totalUtama(modul, d);
      if (rata > 0 && ini > 3 * rata) tambah(modul === 'UKS' ? ['dL', 'dP'] : modul === 'CKG' ? ['lay'] : [], 'Nilai bulan ini lebih dari 3 kali rata-rata bulan sebelumnya.');
    }
    return w;
  }

  /* sasaran peserta didik & SPM; angka lama (tanpa L/P) tetap terbaca */
  function sasSiswa(x, j) { x = x || {}; var ada = x[j + '_L'] !== undefined || x[j + '_P'] !== undefined; return ada ? { L: angka(x[j + '_L']), P: angka(x[j + '_P']), t: angka(x[j + '_L']) + angka(x[j + '_P']) } : { L: null, P: null, t: angka(x[j + '_sis']) }; }
  function sasSpm(x) { x = x || {}; return x.L !== undefined || x.P !== undefined ? { L: angka(x.L), P: angka(x.P), t: angka(x.L) + angka(x.P) } : { L: null, P: null, t: jumlah(x, JALUR.map(function (j) { return j.id; })) }; }

  /* ---------- periode: { j: 'B'|'T'|'Y', n: bulan 1–12 atau triwulan 1–4 } */
  function rentang(p) {
    if (p.j === 'T') return { dari: p.n * 3 - 2, sampai: p.n * 3 };
    if (p.j === 'Y') return { dari: 1, sampai: 12 };
    return { dari: p.n, sampai: p.n };
  }
  function namaPeriode(p, tahun) {
    var t = tahun ? ' ' + tahun : '';
    return p.j === 'T' ? 'Triwulan ' + ['I', 'II', 'III', 'IV'][p.n - 1] + t : p.j === 'Y' ? 'Tahun' + t : BULAN[p.n - 1] + t;
  }
  function namaKum(sampai) { return sampai === 1 ? 'Januari' : 'Januari–' + BULAN[sampai - 1]; }

  /* ---------- data dashboard ringkas
   * baris: [idPuskesmas, bulan, indeksJenjang(-1 bila tak ada), status, nilai…] */
  function susunDash(modul, laporan) {
    var f = DASH[modul], r = [];
    laporan.forEach(function (h) {
      if (h.modul !== modul || !(h.status === 'TV' || h.status === 'MV' || h.status === 'PP' || (h.status === 'TK' && modul !== 'STR'))) return;
      var ji = -1; JENJANG.forEach(function (j, i) { if (j.id === h.jenjang) ji = i; });
      r.push([h.pkm, Number(h.bulan), ji, h.status].concat(f.map(function (x) { return jumlah(h.data, x[1]); })));
    });
    return r;
  }
  /* agregasi. o: { pkm: id|{id:1}|null, j: indeks jenjang|null, dari, sampai, st: {TV:1,MV:1}, per: 'pkm'|'bulan'|'jenjang' } */
  function agregat(modul, baris, o) {
    var f = DASH[modul], st = o.st || { TV: 1, MV: 1, TK: 1 }, out = {}, nol = function () { var x = { _n: 0, _belum: 0 }; f.forEach(function (y) { x[y[0]] = 0; }); return x; };
    var satu = o.per ? null : nol();
    (baris || []).forEach(function (b) {
      if (!st[b[3]] || b[1] < o.dari || b[1] > o.sampai) return;
      if (o.pkm && (typeof o.pkm === 'object' ? !o.pkm[b[0]] : o.pkm !== b[0])) return;
      if (o.j !== null && o.j !== undefined && o.j !== b[2]) return;
      var t = satu; if (!t) { var k = o.per === 'pkm' ? b[0] : o.per === 'bulan' ? b[1] : b[2]; t = out[k] || (out[k] = nol()); }
      t._n++; if (b[3] !== 'TV' && b[3] !== 'TK') t._belum++;
      for (var i = 0; i < f.length; i++) t[f[i][0]] += b[4 + i];
    });
    return satu || out;
  }
  /* stratifikasi = posisi terkini: baris bulan terakhir (≤ sampai) tiap Puskesmas → { idPkm: {_bulan,_status,TK_BS…} } */
  function posisi(baris, sampai, st) {
    var f = DASH.STR, out = {}; st = st || { TV: 1, MV: 1 };
    (baris || []).forEach(function (b) {
      if (!st[b[3]] || b[1] > sampai || (out[b[0]] && out[b[0]]._bulan > b[1])) return;
      var o = { _bulan: b[1], _status: b[3] }; for (var i = 0; i < f.length; i++) o[f[i][0]] = b[4 + i]; out[b[0]] = o;
    });
    return out;
  }
  function jumStrata(pos, ids) {
    var o = { tot: 0, strata: {}, jenjang: {}, sel: {}, n: 0, belumVer: 0 };
    ids.forEach(function (id) {
      var x = pos[id]; if (!x) return; o.n++; if (x._status !== 'TV') o.belumVer++;
      JENJANG_STR.forEach(function (j) { STRATA.forEach(function (s) { var k = j.id + '_' + s.id, v = angka(x[k]); o.sel[k] = (o.sel[k] || 0) + v; o.strata[s.id] = (o.strata[s.id] || 0) + v; o.jenjang[j.id] = (o.jenjang[j.id] || 0) + v; o.tot += v; }); });
    });
    return o;
  }
  /* jumlah sasaran satu atau banyak Puskesmas. s = { idPuskesmas: {…} } */
  function jumSasaran(modul, s, ids, ji) {
    var o = { sek: 0, sis: 0, L: 0, P: 0, tk: 0, tot: 0, th: 0, b: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], str: {}, tanpaLP: 0 };
    ids.forEach(function (id) {
      var x = (s || {})[id]; if (!x) return;
      if (modul === 'UKS') {
        o.tk += angka(x.tk_sek); o.str.TK = (o.str.TK || 0) + angka(x.tk_sek);
        JENJANG.forEach(function (j, i) { o.str[j.id] = (o.str[j.id] || 0) + angka(x[j.id + '_sek']); if (ji === null || ji === undefined || ji === i) { var v = sasSiswa(x, j.id); o.sek += angka(x[j.id + '_sek']); o.sis += v.t; o.L += v.L || 0; o.P += v.P || 0; if (v.L === null && v.t) o.tanpaLP = 1; } });
      }
      if (modul === 'SPM') { var z = sasSpm(x); o.tot += z.t; o.L += z.L || 0; o.P += z.P || 0; if (z.L === null && z.t) o.tanpaLP = 1; }
      if (modul === 'CKG') { o.th += angka(x.th); for (var i = 0; i < 12; i++) o.b[i] += angka(x['b' + (i + 1)]); }
    });
    return o;
  }
  function jumBulan(arr, dari, sampai) { var s = 0; for (var i = dari; i <= sampai; i++) s += angka(arr[i - 1]); return s; }

  /* ---------- anggaran. pagu berlaku = pagu perubahan bila sudah ada, selain itu pagu awal */
  function paguBerlaku(p) { return p.pagu_ubah === '' || p.pagu_ubah === null || p.pagu_ubah === undefined ? angka(p.pagu_awal) : angka(p.pagu_ubah); }
  /* real: [{ pkm, bulan, status, data }] → { idSub: { kum, per, ini(bulan→nilai), o, f, k } }
   * realisasi & keluaran dijumlahkan; kemajuan fisik & kendala diambil dari bulan terakhir yang terisi. */
  function realisasi(real, dari, sampai, st) {
    var out = {}; st = st || { TV: 1, MV: 1 };
    (real || []).slice().sort(function (x, y) { return x.bulan - y.bulan; }).forEach(function (h) {
      if (!st[h.status] || h.bulan > sampai) return;
      Object.keys(h.data || {}).forEach(function (id) {
        var d = h.data[id], t = out[id] || (out[id] = { kum: 0, per: 0, o: 0, f: null, k: '', belum: 0 });
        t.kum += angka(d.r); if (h.bulan >= dari) t.per += angka(d.r); t.o += angka(d.o);
        if (d.f !== undefined) t.f = d.f; if (h.bulan >= dari && d.k) t.k = d.k; if (h.status !== 'TV') t.belum++;
      });
    });
    return out;
  }
  function rataFisik(pagu, real) {              // rata-rata sederhana antar subkegiatan yang sudah melaporkan fisik
    var s = 0, n = 0; pagu.forEach(function (p) { var r = real[p.id]; if (r && r.f !== null) { s += r.f; n++; } }); return { v: n ? s / n : null, n: n };
  }

  /* ---------- sasaran: satu versi berlaku per tahun = versi terbaru untuk tahun itu */
  function sasaranBulan(sCkg, bulan) { return { th: angka(sCkg && sCkg.th), b: angka(sCkg && sCkg['b' + bulan]) }; }
  function telat(tenggat, kirim) {              // hari terlambat; '' bila tenggat kosong
    if (!tenggat || !kirim) return 0;
    var x = Date.UTC(+tenggat.slice(0, 4), +tenggat.slice(5, 7) - 1, +tenggat.slice(8, 10)), y = Date.UTC(+kirim.slice(0, 4), +kirim.slice(5, 7) - 1, +kirim.slice(8, 10));
    return Math.max(0, Math.round((y - x) / 864e5));
  }
  function idLaporan(pkm, tahun, modul, jenjang, bulan) { return [pkm, tahun, modul + (jenjang ? jenjang : ''), dua(bulan)].join('-'); }

  var RUMUS = [
    { n: 'Cakupan penjaringan (UKS)', r: 'Peserta didik dijaring pada periode ÷ sasaran peserta didik setahun × 100%' },
    { n: 'Cakupan sekolah (UKS)', r: 'Sekolah dijaring pada periode ÷ sasaran sekolah setahun × 100%' },
    { n: 'Persentase per domain (UKS)', r: 'Jumlah per kategori ÷ peserta didik diperiksa pada domain itu × 100%' },
    { n: 'Pelayanan usia dasar (SPM)', r: 'Pelayanan Januari s.d. akhir periode ÷ sasaran setahun × 100% (Laki-laki, Perempuan, total)' },
    { n: 'Stratifikasi UKS', r: 'Posisi bulan terakhir yang terisi; Paripurna ÷ total sekolah × 100%' },
    { n: 'Layanan CKG periode', r: 'Layanan pada periode ÷ jumlah sasaran bulanan pada periode × 100%' },
    { n: 'Layanan CKG kumulatif', r: 'Layanan Januari s.d. akhir periode ÷ sasaran setahun × 100%' },
    { n: 'Realisasi anggaran', r: 'Realisasi Januari s.d. akhir periode ÷ pagu berlaku × 100%' },
    { n: 'Rata-rata kemajuan fisik', r: 'Rata-rata sederhana kemajuan fisik terakhir tiap subkegiatan' }];

  return {
    VERSI: '1.8.0', BERLAKU: '2026-12-30', BULAN: BULAN, JENJANG: JENJANG, WILAYAH: WILAYAH, SUMBER_DANA: SUMBER_DANA, PROGRAM: PROGRAM, PUSKESMAS: PUSKESMAS, STATUS: STATUS,
    MODUL: MODUL, LAPOR: LAPOR, JALUR: JALUR, SASARAN: SASARAN, DASH: DASH, KATEGORI: KATEGORI, GIZI: GIZI, JENJANG_STR: JENJANG_STR, STRATA: STRATA, ST_RTL: ST_RTL, RUMUS: RUMUS,
    angka: angka, jumlah: jumlah, persen: persen, dua: dua, kunciGrup: kunciGrup, kunciBagian: kunciBagian, petaField: petaField, bilangan: bilangan, bersihkan: bersihkan, wajibKosong: wajibKosong, kunciWajib: kunciWajib, anomali: anomali, sasSiswa: sasSiswa, sasSpm: sasSpm, posisi: posisi, jumStrata: jumStrata,
    rentang: rentang, namaPeriode: namaPeriode, namaKum: namaKum, susunDash: susunDash, agregat: agregat, jumSasaran: jumSasaran, jumBulan: jumBulan,
    paguBerlaku: paguBerlaku, realisasi: realisasi, rataFisik: rataFisik, sasaranBulan: sasaranBulan, telat: telat, idLaporan: idLaporan
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = SKEMA;
