/* =====================================================================
 * USEKREM One · hal-rilis.js — Rilis Data: rangkuman otomatis, A4, Arial 11
 * ===================================================================== */
'use strict';
var FR = { wil: '', pkm: '', data: 'TV' };
var ST_DATA = { TV: { n: 'Hanya data terverifikasi (resmi)', st: { TV: 1, TK: 1 } }, ALL: { n: 'Semua yang sudah dikirim (sementara)', st: { TV: 1, MV: 1, PP: 1, TK: 1 } } };

function susunRilis(arg) {
  var D, ang, lap, rtl, w = S.rentang(ST.per), np = S.namaPeriode(ST.per, ST.tahun), st = ST_DATA[FR.data].st, kum = S.namaKum(w.sampai) + ' ' + ST.tahun;
  if (dinas()) { D = { UKS: arg[0], STR: arg[1], SPM: arg[2], CKG: arg[3] }; ang = arg[4]; lap = arg[5].map(obLap); rtl = arg[6]; }
  else {
    var z = bentukDash(['UKS', 'STR', 'SPM', 'CKG'], [arg[0]]); D = { UKS: z[0], STR: z[1], SPM: z[2], CKG: z[3] };
    ang = { pagu: arg[0].pagu.map(function (p) { return Object.assign({}, p, { pkm: Sesi.me.pkm }); }), real: arg[0].lap.filter(function (h) { return h.modul === 'ANG'; }) };
    lap = laporanRingkas(arg, 0).map(function (x) { return x; }); rtl = arg[1];
  }
  var P = dinas() ? pkmAktif().filter(function (p) { return (!FR.wil || p.w === FR.wil) && (!FR.pkm || p.id === FR.pkm); }) : BOOT.pkm.slice(0, 1), ids = P.map(function (p) { return p.id; }), set = {}; ids.forEach(function (i) { set[i] = 1; });
  var satu = P.length === 1, wil = satu ? 'Puskesmas ' + P[0].n : FR.wil ? 'Wilayah ' + FR.wil : 'Seluruh Kabupaten Gorontalo', o = { dari: w.dari, sampai: w.sampai, st: st, pkm: set }, ok = { dari: 1, sampai: w.sampai, st: st, pkm: set };
  var isi = [], H = function (t) { isi.push({ h: t }); }, Par = function (t) { isi.push({ p: t }); }, Tb = function (kol, lebar, kanan, baris, tebal) { isi.push({ t: { kol: kol, lebar: lebar, kanan: kanan, baris: baris, tebal: tebal } }); };
  var P1 = function (a, b) { return pct(S.persen(a, b)); }, F = fmt;

  var U = S.agregat('UKS', D.UKS.r, o), su = S.jumSasaran('UKS', D.UKS.s, ids, null), Sp = S.agregat('SPM', D.SPM.r, ok), ss = S.jumSasaran('SPM', D.SPM.s, ids), js = S.JALUR.map(function (x) { return x.id; }), spt = S.jumlah(Sp, js), Ck = S.agregat('CKG', D.CKG.r, ok).lay, Cp = S.agregat('CKG', D.CKG.r, o).lay, sc = S.jumSasaran('CKG', D.CKG.s, ids), scp = S.jumBulan(sc.b, w.dari, w.sampai);
  var A = barisAng(ang, ST.per, ids, '', st), ab = jp(A, function (x) { return x.b; }), ak = jp(A, function (x) { return x.k; });
  var pos = S.posisi(D.STR.r, w.sampai, st), str = S.jumStrata(pos, ids);

  H('1. Ringkasan');
  Par('Pada ' + np + ', ' + (satu ? 'Puskesmas ' + P[0].n : F(P.length) + ' Puskesmas') + ' menjaring ' + F(U.sis) + ' peserta didik (' + P1(U.sis, su.sis) + ' dari sasaran setahun ' + F(su.sis) + ') dan ' + F(U.sek) + ' sekolah dari ' + F(su.sek) + ' sasaran. Pelayanan SPM ' + kum + ' berjumlah ' + F(spt) + ' (' + P1(spt, ss.tot) + ' dari sasaran). Layanan CKG ' + kum + ' berjumlah ' + F(Ck) + ' (' + P1(Ck, sc.th) + ' dari sasaran tahunan). Realisasi anggaran ' + rp(ak) + ' dari pagu ' + rp(ab) + ' (' + P1(ak, ab) + ').');
  if (dinas() && !satu) {
    var pu = S.agregat('UKS', D.UKS.r, Object.assign({ per: 'pkm' }, o)), ps = S.agregat('SPM', D.SPM.r, Object.assign({ per: 'pkm' }, ok)), pc = S.agregat('CKG', D.CKG.r, Object.assign({ per: 'pkm' }, ok));
    Tb(['Puskesmas', 'UKS', 'SPM', 'CKG', 'Anggaran'], [34, 16, 16, 16, 18], [0, 1, 1, 1, 1], P.map(function (p) { var a = A.filter(function (x) { return x.p.pkm === p.id; }); return [p.n, P1((pu[p.id] || {}).sis || 0, S.jumSasaran('UKS', D.UKS.s, [p.id], null).sis), P1(S.jumlah(ps[p.id], js), S.jumSasaran('SPM', D.SPM.s, [p.id]).tot), P1((pc[p.id] || {}).lay || 0, S.jumSasaran('CKG', D.CKG.s, [p.id]).th), P1(jp(a, function (x) { return x.k; }), jp(a, function (x) { return x.b; }))]; }));
  }

  H('2. Usaha Kesehatan Sekolah (UKS)');
  var pj = S.agregat('UKS', D.UKS.r, Object.assign({ per: 'jenjang' }, o)), bar = [];
  Tb(['Jenjang', 'Sekolah dijaring', 'Sasaran sekolah', 'Peserta didik dijaring', 'Sasaran peserta', 'Capaian'], [24, 15, 15, 17, 17, 12], [0, 1, 1, 1, 1, 1], S.JENJANG.map(function (j, i) { var x = pj[i] || {}, s = S.jumSasaran('UKS', D.UKS.s, ids, i); bar.push({ n: j.n, p: S.persen(x.sis || 0, s.sis) }); return [j.n, F(x.sek || 0), F(s.sek), F(x.sis || 0), F(s.sis), P1(x.sis || 0, s.sis)]; }).concat([['Total', F(U.sek), F(su.sek), F(U.sis), F(su.sis), P1(U.sis, su.sis)]]), true);
  isi.push({ bar: bar });
  var gz = S.jumlah(U, S.GIZI), im = U.imL + U.imT, gi = U.giN + U.giC;
  Tb(['Indikator', 'Jumlah', 'Penyebut', 'Persentase'], [46, 18, 18, 18], [0, 1, 1, 1], [['Gizi normal', U.gN, gz], ['Kurus', U.gK, gz], ['Sangat kurus', U.gSK, gz], ['Gemuk', U.gG, gz], ['Obesitas', U.gO, gz], ['Risiko stunting (TB/U)', U.tbu, gz], ['Imunisasi lengkap', U.imL, im], ['Imunisasi tidak lengkap', U.imT, im], ['Risiko anemia', U.an, U.sis], ['Caries gigi', U.giC, gi], ['Kelainan refraksi', U.maR, U.sis], ['Gangguan pendengaran', U.teG, U.sis]].map(function (x) { return [x[0], F(x[1]), F(x[2]), P1(x[1], x[2])]; }));

  H('3. Stratifikasi UKS');
  Par(str.n ? 'Posisi terkini sampai ' + S.BULAN[w.sampai - 1] + ' ' + ST.tahun + ': ' + F(str.tot) + ' sekolah terdata, ' + F(str.strata.P || 0) + ' di antaranya Paripurna (' + P1(str.strata.P || 0, str.tot) + ').' : 'Belum ada data stratifikasi pada pilihan ini.');
  if (str.n) Tb(['Jenjang'].concat(S.STRATA.map(function (x) { return x.n; }), ['Total']), [20, 17, 12, 12, 12, 15, 12], [0, 1, 1, 1, 1, 1, 1], S.JENJANG_STR.map(function (j) { return [j.n].concat(S.STRATA.map(function (x) { return F(str.sel[j.id + '_' + x.id] || 0); }), [F(str.jenjang[j.id] || 0)]); }).concat([['Total'].concat(S.STRATA.map(function (x) { return F(str.strata[x.id] || 0); }), [F(str.tot)])]), true);

  H('4. Standar Pelayanan Minimal (SPM), ' + kum);
  Tb(['Jalur pelayanan', 'Jumlah pelayanan', 'Porsi'], [56, 24, 20], [0, 1, 1], S.JALUR.map(function (j) { return [j.n, F(Sp[j.id]), P1(Sp[j.id], spt)]; }).concat([['Total', F(spt), P1(spt, spt)]]), true);
  Tb(['Jenis kelamin', 'Pelayanan', 'Sasaran', 'Capaian'], [40, 20, 20, 20], [0, 1, 1, 1], [['Laki-laki', F(Sp.L), ss.tanpaLP ? '-' : F(ss.L), ss.tanpaLP ? 'N/A' : P1(Sp.L, ss.L)], ['Perempuan', F(Sp.P), ss.tanpaLP ? '-' : F(ss.P), ss.tanpaLP ? 'N/A' : P1(Sp.P, ss.P)], ['Total', F(spt), F(ss.tot), P1(spt, ss.tot)]], true);

  H('5. Cek Kesehatan Gratis (CKG)');
  Tb(['Ukuran', 'Layanan', 'Sasaran', 'Capaian'], [40, 20, 20, 20], [0, 1, 1, 1], [[np, F(Cp), F(scp), P1(Cp, scp)], ['Kumulatif ' + kum, F(Ck), F(sc.th), P1(Ck, sc.th)]]);

  H('6. Realisasi Anggaran, ' + kum);
  var sd = S.SUMBER_DANA.map(function (n) { var l = A.filter(function (x) { return x.p.sumber === n; }); return { n: n, b: jp(l, function (x) { return x.b; }), k: jp(l, function (x) { return x.k; }) }; }).filter(function (x) { return x.b; });
  if (!A.length) Par('Belum ada data pagu pada pilihan ini.');
  else {
    Tb(['Sumber dana', 'Pagu berlaku', 'Realisasi', 'Persentase', 'Sisa'], [16, 24, 23, 15, 22], [0, 1, 1, 1, 1], sd.map(function (x) { return [x.n, rp(x.b), rp(x.k), P1(x.k, x.b), rp(x.b - x.k)]; }).concat([['Total', rp(ab), rp(ak), P1(ak, ab), rp(ab - ak)]]), true);
    isi.push({ bar: sd.map(function (x) { return { n: x.n, p: S.persen(x.k, x.b) }; }) });
    if (satu) Tb(['Subkegiatan', 'Sumber', 'Pagu', 'Realisasi', 'Persentase'], [36, 10, 20, 20, 14], [0, 0, 1, 1, 1], A.map(function (x) { return [x.p.sub, x.p.sumber, rp(x.b), rp(x.k), pct(x.pc)]; }));
  }

  H('7. Status Pelaporan, ' + np);
  var K = laporAktif(), n = w.sampai - w.dari + 1, kirim = {}; lap.forEach(function (x) { if (set[x.pkm] && x.bulan >= w.dari && x.bulan <= w.sampai) kirim[[x.pkm, x.modul, x.jenjang, x.bulan].join()] = x.status; });
  var hit = function (id, f) { var j = 0; K.forEach(function (q) { for (var b = w.dari; b <= w.sampai; b++) if (f(kirim[[id, q.m, q.j, b].join()])) j++; }); return j; };
  var sudah = function (s) { return s === 'TV' || s === 'MV' || s === 'TK'; };
  if (satu) Tb(['Laporan'].concat(['Terverifikasi', 'Menunggu', 'Perlu perbaikan', 'Tidak ada kegiatan', 'Belum dikirim']), [30, 14, 14, 14, 14, 14], [0, 1, 1, 1, 1, 1], K.map(function (q) { var h = { TV: 0, MV: 0, PP: 0, TK: 0, X: 0 }; for (var b = w.dari; b <= w.sampai; b++) { var s = kirim[[ids[0], q.m, q.j, b].join()]; h[h[s] === undefined ? 'X' : s]++; } return [q.n, h.TV, h.MV, h.PP, h.TK, h.X]; }));
  else Tb(['Puskesmas', 'Terkirim', 'Seharusnya', 'Terverifikasi', 'Kelengkapan'], [36, 16, 16, 16, 16], [0, 1, 1, 1, 1], P.map(function (p) { var t = hit(p.id, sudah); return [p.n, t, K.length * n, hit(p.id, function (s) { return s === 'TV' || s === 'TK'; }), P1(t, K.length * n)]; }));

  H('8. Rencana Tindak Lanjut ' + ST.tahun);
  var R = rtl.filter(function (r) { return set[r.pkm || Sesi.me.pkm]; }), jm = function (s) { return R.filter(function (r) { return r.status === s; }).length; };
  Par(R.length ? F(R.length) + ' rencana tindak lanjut: ' + jm('D') + ' Done, ' + jm('P') + ' On Progress, ' + jm('N') + ' Not Started.' : 'Belum ada rencana tindak lanjut.');
  if (R.length) Tb((satu ? [] : ['Puskesmas']).concat(['Temuan/Masalah', 'Rencana Aksi', 'PIC', 'Status']), satu ? [34, 36, 16, 14] : [17, 29, 29, 13, 12], satu ? [0, 0, 0, 0] : [0, 0, 0, 0, 0], R.map(function (r) { return (satu ? [] : [namaPkm(r.pkm)]).concat([r.temuan, r.aksi, r.pic, (S.ST_RTL.filter(function (q) { return q.id === r.status; })[0] || { n: '-' }).n]); }));

  Par('Sumber: aplikasi USEKREM One. Status data: ' + ST_DATA[FR.data].n + '. Disusun ' + tgl(hariIni()) + ' oleh ' + Sesi.me.nama + '.');
  var p0 = P[0] || {}, ttd = dinas() ? { atas: ['Mengetahui,', 'Kepala Dinas Kesehatan'], nama: BOOT.set.kadis, nip: BOOT.set.kadisNip } : { atas: [(p0.kec || p0.n || 'Gorontalo') + ', ' + tgl(hariIni()), 'Kepala Puskesmas ' + (p0.n || '')], nama: p0.kep, nip: p0.nip };
  return { nama: 'Rilis Data ' + np + (satu || FR.wil ? ' ' + wil : ''), judul: 'RILIS DATA KESEHATAN SEKOLAH DAN REMAJA', sub: ['Periode ' + np, wil + (FR.data === 'ALL' ? ' · DATA SEMENTARA' : '')], isi: isi, ttd: ttd };
}
function htmlKertas(r) {
  var h = '<div class="kertas"><h2>' + e(r.judul) + '</h2>' + r.sub.map(function (t) { return '<p class="tengah" style="text-align:center;margin:0">' + e(t) + '</p>'; }).join('');
  r.isi.forEach(function (b) {
    if (b.h) h += '<h3>' + e(b.h) + '</h3>';
    if (b.p) h += '<p>' + e(b.p) + '</p>';
    if (b.t) h += '<table><thead><tr>' + b.t.kol.map(function (k) { return '<th>' + e(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.t.baris.map(function (a, i) { return '<tr' + (b.t.tebal && i === b.t.baris.length - 1 ? ' style="font-weight:700"' : '') + '>' + a.map(function (v, z) { return '<td' + (b.t.kanan[z] ? ' class="r"' : '') + '>' + e(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    if (b.bar) h += b.bar.map(function (z) { return '<div class="bk"><span>' + e(z.n) + '</span><span><i style="width:' + Math.min(100, z.p || 0) + '%"></i></span><span style="text-align:right">' + pct(z.p) + '</span></div>'; }).join('');
  });
  return h + '<div class="ttd"><div>' + r.ttd.atas.map(function (t) { return '<span style="display:block">' + e(t) + '</span>'; }).join('') + (r.ttd.nama ? '<u>' + e(r.ttd.nama) + '</u>' : '<span class="garis-ttd"></span>') + 'NIP. ' + e(r.ttd.nip || '') + '</div></div></div>';
}
function xlsxRilis(r) {                      // tiap tabel rilis menjadi satu lembar
  var bab = '', nama = {}, L = [];
  r.isi.forEach(function (b) { if (b.h) bab = b.h.replace(/^\d+\.\s*/, '').split(/[,(]/)[0].trim(); if (b.t) { var n = bab.slice(0, 26), i = 2; while (nama[n]) n = bab.slice(0, 26) + ' ' + i++; nama[n] = 1; L.push({ n: n, kol: b.t.kol.map(function (k, z) { return { t: k, l: Math.max(12, b.t.lebar[z]), a: b.t.kanan[z] ? 'r' : '' }; }), baris: b.t.baris }); } });
  return { nama: r.nama, judul: 'Rilis Data', info: r.sub, lembar: L, tegak: true };
}
Halaman.rilis = {
  judul: 'Rilis Data', masuk: function () { FR.wil = ''; FR.pkm = ''; FR.data = 'TV'; },
  muat: function () { var t = { tahun: ST.tahun }; return dinas() ? ['UKS', 'STR', 'SPM', 'CKG'].map(function (m) { return ['dash.data', { tahun: ST.tahun, modul: m }]; }).concat([['ang.data', t], ['adm.laporan', t], ['rtl.list', t]]) : [['pkm.data', t], ['rtl.list', t]]; },
  html: function () {
    var r = this.R = susunRilis([].slice.call(arguments));
    var f = dinas() ? pilih('wil', [{ v: '', t: 'Wilayah: Semua' }].concat(S.WILAYAH.map(function (w) { return { v: w, t: 'Wilayah ' + w }; })), FR.wil, 'Wilayah') + pilih('pkm', opPkm(), FR.pkm, 'Puskesmas') : '';
    return kepala(this.judul, 'Rangkuman otomatis · A4, margin 2,54 cm, Arial 11', pilihPeriode() + f + pilih('data', Object.keys(ST_DATA).map(function (k) { return { v: k, t: ST_DATA[k].n }; }), FR.data, 'Status data')) +
      '<div class="saring"><button type="button" class="btn utama" data-a="docx">' + ik('description') + 'Word</button><button type="button" class="btn" data-a="pdf">' + ik('picture_as_pdf') + 'PDF</button><button type="button" class="btn" data-a="xlsx">' + ik('table_view') + 'Excel</button><button type="button" class="btn" data-a="cetak">' + ik('print') + 'Cetak</button></div><div class="kertas-alas">' + htmlKertas(r) + '</div>';
  },
  aksi: {
    docx: function () { jalankanEkspor('docx', Halaman.rilis.R); },
    pdf: function () { var r = Halaman.rilis.R; Ekspor.pdfRilis(r).then(function () { toast('Berkas PDF diunduh.'); T('audit.ekspor', { nama: r.nama + '.pdf' }, { diam: true }).catch(function () { }); }, function (er) { console.error(er); toast('Berkas gagal dibuat.', 'galat'); }); },
    xlsx: function () { jalankanEkspor('xlsx', xlsxRilis(Halaman.rilis.R)); },
    cetak: function () { var c = $('#cetak') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cetak' })); c.innerHTML = htmlKertas(Halaman.rilis.R); document.body.classList.add('cetak'); window.print(); T('audit.ekspor', { nama: Halaman.rilis.R.nama + ' (cetak)' }, { diam: true }).catch(function () { }); }
  },
  ubah: { wil: function (v) { FR.wil = v; FR.pkm = ''; Router.gambar(true); }, pkm: function (v) { FR.pkm = v; Router.gambar(true); }, data: function (v) { FR.data = v; Router.gambar(true); } }
};
window.addEventListener('afterprint', function () { document.body.classList.remove('cetak'); });
