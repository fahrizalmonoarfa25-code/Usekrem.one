/* =====================================================================
 * USEKREM One · hal-dashboard.js — dashboard UKS, SPM, CKG, Stratifikasi
 * Seluruh filter dihitung di peramban dari data setahun. Hanya berisi data.
 * ===================================================================== */
'use strict';
var W_STRATA = ['#C5D1CC', '#8FD3C2', '#BDF296', '#3D691F', '#1F4A40'];

/* ---------- sumber data: sama bentuknya untuk Dinas dan Puskesmas */
function muatDash(ms, tambahan) { return dinas() ? ms.map(function (m) { return ['dash.data', { tahun: ST.tahun, modul: m }]; }).concat(tambahan || []) : [['pkm.data', { tahun: ST.tahun }]]; }
function bentukDash(ms, arg) {
  if (dinas()) return ms.map(function (m, i) { return arg[i]; });
  var d = arg[0], id = Sesi.me.pkm, l = d.lap.map(function (x) { return { pkm: id, bulan: x.bulan, modul: x.modul, jenjang: x.jenjang, status: x.status, data: x.data }; });
  return ms.map(function (m) { var s = {}; s[id] = d.sas[m === 'STR' ? 'UKS' : m]; return { r: S.susunDash(m, l), s: s }; });
}
function laporanRingkas(arg, i) {           // bentuk sama untuk daftar "laporan terbaru"
  if (dinas()) return arg[i].map(obLap);
  return arg[0].lap.map(function (x) { return { id: x.id, pkm: Sesi.me.pkm, bulan: x.bulan, modul: x.modul, jenjang: x.jenjang, status: x.status, dikirim: x.dikirim, diverifikasi: x.diverifikasi }; });
}
function subJudul() { var id = dinas() ? ST.d.pkm : Sesi.me.pkm; return e(id ? 'Puskesmas ' + namaPkm(id) : 'Seluruh Kabupaten') + ' · ' + e(S.namaPeriode(ST.per, ST.tahun)); }
function pilihPkm() { return dinas() ? pilih('dpkm', [{ v: '', t: 'Puskesmas: Semua' }].concat(pkmAktif().map(function (p) { return { v: p.id, t: 'Puskesmas ' + p.n }; })), ST.d.pkm, 'Puskesmas', 'kn') : ''; }
function segJenjang() { return '<div class="seg" role="group" aria-label="Jenjang">' + [{ v: '', t: 'Semua' }].concat(S.JENJANG.map(function (x, i) { return { v: i, t: x.n }; })).map(function (x) { return '<button type="button" data-a="jen" data-v="' + x.v + '" aria-pressed="' + (String(ST.d.j === null ? '' : ST.d.j) === String(x.v)) + '">' + e(x.t) + '</button>'; }).join('') + '</div>'; }
function idsDash() { return dinas() ? (ST.d.pkm ? [ST.d.pkm] : BOOT.pkm.map(function (p) { return p.id; })) : [Sesi.me.pkm]; }
function semuaId() { return BOOT.pkm.map(function (p) { return p.id; }); }
var UbahDash = { dpkm: function (v) { ST.d.pkm = v; Router.gambar(true); } };
var AksiDash = {
  kat: function (el) { ST.d.kat = el.dataset.v; Router.gambar(true); },
  jen: function (el) { ST.d.j = el.dataset.v === '' ? null : +el.dataset.v; Router.gambar(true); }, jal: function (el) { ST.d.jal = el.dataset.v; Router.gambar(true); }
};
function perPkm(f) { return pkmAktif().map(function (p) { var x = f(p.id) || {}; return { n: p.n, id: p.id, p: x.p === undefined ? null : x.p, t: x.t || '', aktif: p.id === ST.d.pkm }; }); }
function kosongAgr(m) { return S.agregat(m, [], { dari: 1, sampai: 1 }); }
function bulanAda(sampai) { return BLN3.slice(0, sampai); }
function deret(modul, baris, sampai, o, f) { var a = S.agregat(modul, baris, Object.assign({ dari: 1, sampai: sampai, per: 'bulan' }, o)), r = []; for (var b = 1; b <= sampai; b++) r.push(a[b] ? f(a[b]) : null); return r; }
function pilData(g) { return !g._n ? '<span class="pil bd">Belum ada laporan</span>' : g._belum ? '<span class="pil st-P" title="' + g._belum + ' dari ' + g._n + ' laporan belum diverifikasi">Sementara · ' + g._belum + ' belum diverifikasi</span>' : '<span class="pil tv">Terverifikasi</span>'; }
function tabelTerbaru(l) {
  l = l.filter(function (x) { return x.dikirim; }).sort(function (a, b) { return a.dikirim < b.dikirim ? 1 : -1; }).slice(0, 5);
  return kartu('Laporan terbaru', '', l.length ? '<div class="tbl"><table><thead><tr><th>' + (dinas() ? 'Puskesmas' : 'Laporan') + '</th><th>' + (dinas() ? 'Laporan' : 'Dikirim') + '</th><th>Periode</th><th class="r">Status</th></tr></thead><tbody>' + l.map(function (x) { return '<tr><td><b>' + e(dinas() ? namaPkm(x.pkm) : namaLap(x)) + '</b></td><td>' + (dinas() ? e(namaLap(x)) : tgl(x.dikirim)) + '</td><td>' + BLN3[x.bulan - 1] + ' ' + ST.tahun + '</td><td class="r">' + pil(x.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : kosong('Belum ada laporan terkirim'), '', '<small class="ket">' + l.length + ' entri terakhir</small>');
}
function kelengkapan(l, w) {
  var P = ST.d.pkm ? 1 : pkmAktif().length, K = S.LAPOR.filter(function (q) { return BOOT.set.modul[q.m]; }).length, tot = P * K * (w.sampai - w.dari + 1), ver = {}, mv = {};
  l.forEach(function (x) { if (x.bulan < w.dari || x.bulan > w.sampai || (ST.d.pkm && x.pkm !== ST.d.pkm) || !BOOT.set.modul[x.modul]) return; var k = [x.pkm, x.modul, x.jenjang, x.bulan].join(); if (x.status === 'TV' || x.status === 'TK') ver[k] = 1; else if (x.status === 'MV') mv[k] = 1; });
  var a = Object.keys(ver).length, b = Object.keys(mv).length, p = tot ? (a + b) / tot * 100 : 0;
  return kartu('Kelengkapan pelaporan', '', '<div class="angka-besar"><span class="ket">Status: ' + (p >= 90 ? 'Sangat baik' : p >= 75 ? 'Baik' : p >= 50 ? 'Cukup' : 'Kurang') + '</span><b>' + pct(p) + '</b></div><div class="tumpuk"><div style="grid-template-columns:1fr"><p><i style="width:' + (tot ? a / tot * 100 : 0) + '%;background:#1F4A40"></i><i style="width:' + (tot ? b / tot * 100 : 0) + '%;background:#BDF296"></i></p></div></div>' + legenda([{ n: 'Selesai', w: '#1F4A40', v: fmt(a) }, { n: 'Menunggu', w: '#BDF296', v: fmt(b) }, { n: 'Belum', w: '#EAF7F2', v: fmt(Math.max(0, tot - a - b)) }]));
}
function aktivitas(l) {
  var ev = [];
  l.forEach(function (x) {
    if (ST.d.pkm && x.pkm !== ST.d.pkm) return;
    if (x.dikirim) ev.push({ w: x.dikirim, i: x.status === 'TK' ? 'event_busy' : 'send', t: 'Puskesmas ' + namaPkm(x.pkm) + (x.status === 'TK' ? ' menandai tidak ada kegiatan ' : ' mengirim laporan ') + namaLap(x) });
    if (x.diverifikasi) ev.push({ w: x.diverifikasi, i: x.status === 'PP' ? 'undo' : 'verified', k: x.status === 'PP' ? 'pp' : '', t: 'Laporan ' + namaLap(x) + ' ' + namaPkm(x.pkm) + (x.status === 'PP' ? ' dikembalikan' : ' diverifikasi') });
  });
  ev.sort(function (a, b) { return a.w < b.w ? 1 : -1; });
  return kartu('Aktivitas terbaru', '', ev.length ? '<ul class="aktivitas">' + ev.slice(0, 4).map(function (x) { return '<li><i class="' + (x.k || '') + '">' + ik(x.i) + '</i><span>' + e(x.t) + '<small>' + tgl(x.w) + ' WITA</small></span></li>'; }).join('') + '</ul>' : kosong('Belum ada aktivitas'));
}
function kartuLP(judul, sp, sas, tot) {
  var b = function (n, i, v, t) { return '<div><span>' + n + ik(i) + '</span><b>' + fmt(v) + '</b><small>' + (t ? pct(S.persen(v, t)) + ' dari ' + fmt(t) + ' sasaran' : 'Sasaran belum diisi') + '</small></div>'; };
  return kartu(judul, '', '<div class="lp-kartu">' + b('Laki-laki', 'male', sp.L || 0, sas.L) + b('Perempuan', 'female', sp.P || 0, sas.P) + '</div>', '', '<small class="ket">Total: ' + fmt(tot) + '</small>');
}
function penjaga(sas) { return sas.tanpaLP ? '<span class="pil st-P" title="Admin Dinas perlu mengisi sasaran Laki-laki dan Perempuan">Sasaran L/P belum lengkap</span>' : ''; }

/* ================= UKS */
Halaman['dash-uks'] = {
  judul: 'Dashboard UKS', aksi: AksiDash, ubah: UbahDash, muat: function () { return muatDash(['UKS', 'SPM', 'STR'], [['adm.laporan', { tahun: ST.tahun }]]); },
  html: function () {
    var D = bentukDash(['UKS', 'SPM', 'STR'], arguments), d = D[0], lap = laporanRingkas(arguments, 3), w = S.rentang(ST.per), ids = idsDash(), one = ids.length === 1 ? ids[0] : null, j = ST.d.j, o = { dari: w.dari, sampai: w.sampai, j: j };
    var g = S.agregat('UKS', d.r, Object.assign({ pkm: one }, o)), sas = S.jumSasaran('UKS', d.s, ids, j), kat = S.KATEGORI.filter(function (k) { return k.id === ST.d.kat; })[0], ks = kat.seg.map(function (x) { return x[0]; }), tot = S.jumlah(g, ks), gz = S.jumlah(g, S.GIZI);
    var seg = kat.seg.map(function (x, i) { return { n: x[1], v: g[x[0]], w: WARNA[i] }; });
    var k4 = '<div class="kpi2">' + kpi('Sekolah dijaring', pct(S.persen(g.sek, sas.sek)), fmt(g.sek) + ' / ' + fmt(sas.sek) + ' sekolah', 'school') + kpi('Peserta didik dijaring', fmt(g.sis), 'dari ' + fmt(sas.sis) + ' sasaran', 'groups', { lencana: pct(S.persen(g.sis, sas.sis)) }) + kpi('Gizi normal', pct(S.persen(g.gN, gz)), fmt(g.gN) + ' / ' + fmt(gz) + ' diperiksa', 'nutrition') + kpi('Risiko stunting', pct(S.persen(g.tbu, gz)), fmt(g.tbu) + ' / ' + fmt(gz) + ' diperiksa', 'warning', { merah: g.tbu > 0 }) + '</div>';
    var kc = kartu(kat.n, '', cincin(seg, tot) + '<div class="legenda dua">' + seg.map(function (x) { return '<span><i style="background:' + x.w + '"></i>' + e(x.n) + '<b>' + pct(S.persen(x.v, tot)) + '</b></span>'; }).join('') + '</div><div class="legenda">' + chip('kat', S.KATEGORI.map(function (k) { return { v: k.id, t: k.n }; }), ST.d.kat) + '</div>', '', '<small class="ket">' + fmt(tot) + ' peserta</small>');
    var oj = { pkm: one, j: j };
    var gr = garis([{ n: 'Dijaring', w: '#8FCB62', v: deret('UKS', d.r, w.sampai, oj, function (x) { return x.sis; }) }, { n: 'Gizi normal', w: '#1F4A40', v: deret('UKS', d.r, w.sampai, oj, function (x) { return x.gN; }) }], bulanAda(w.sampai)), lg = legenda([{ n: 'Dijaring', w: '#8FCB62' }, { n: 'Gizi normal', w: '#1F4A40' }]);
    var kg = kartu('Penjaringan per bulan', 'Peserta didik dijaring dan gizi normal, tahun ' + ST.tahun, gr, '', lg);
    var sp = S.agregat('SPM', D[1].r, { dari: 1, sampai: w.sampai, pkm: one }), ssp = S.jumSasaran('SPM', D[1].s, ids), lp = kartuLP('Pelayanan SPM', sp, ssp, (sp.L || 0) + (sp.P || 0));
    var sk = S.jumStrata(S.posisi(D[2].r, w.sampai), ids), str = S.jumSasaran('UKS', d.s, ids).str, ts = 0, tt = 0;
    var bs = bilahDaftar(S.JENJANG.map(function (x) { var v = S.STRATA.slice(1).reduce(function (a, s) { return a + (sk.sel[x.id + '_' + s.id] || 0); }, 0), t = str[x.id] || 0; ts += v; tt += t; return { n: x.n, p: S.persen(v, t), t: fmt(v) + ' / ' + fmt(t) }; }));
    var kst = kartu('Sekolah terstratifikasi', '', bs + '<p class="ket" style="margin-top:12px">Total ' + fmt(ts) + ' dari ' + fmt(tt) + ' sekolah (SD–SMA) sudah berstrata.</p>');
    var head = kepala('Dashboard UKS', subJudul() + ' ' + pilData(g) + ' ' + penjaga(sas), pilihPeriode() + segJenjang() + pilihPkm());
    var pp = S.agregat('UKS', d.r, Object.assign({ per: 'pkm' }, o));
    if (dinas()) {
      var rt = S.persen(S.agregat('UKS', d.r, o).sis, S.jumSasaran('UKS', d.s, semuaId(), j).sis);
      var cak = kartu('Capaian per Puskesmas', 'Peserta didik dijaring terhadap sasaran setahun masing-masing', batang(perPkm(function (id) { var s = S.jumSasaran('UKS', d.s, [id], j).sis, x = (pp[id] || {}).sis || 0; return { p: S.persen(x, s), t: fmt(x) + ' dari ' + fmt(s) }; }), rt), '', '<small class="ket">Rata-rata: ' + pct(rt) + '</small>');
      return head + '<div class="dk"><div><div class="atas">' + k4 + kc + '</div>' + kg + '<div class="g2">' + tabelTerbaru(lap.filter(function (x) { return !one || x.pkm === one; })) + kst + '</div></div><div class="samping">' + kelengkapan(lap, w) + lp + aktivitas(lap) + '</div></div>' + cak;
    }
    var pj = S.agregat('UKS', d.r, { dari: w.dari, sampai: w.sampai, per: 'jenjang' });
    var rj = kartu('Capaian per jenjang', 'Peserta didik dijaring terhadap sasaran setahun', bilahDaftar(S.JENJANG.map(function (x, i) { var s = S.jumSasaran('UKS', d.s, ids, i).sis, v = (pj[i] || {}).sis || 0; return { n: x.n, p: S.persen(v, s), t: fmt(v) + ' / ' + fmt(s) }; })));
    return head + '<div class="atas" style="margin-bottom:12px">' + k4 + kc + '</div><div class="g3">' + kartu('Penjaringan per bulan', 'Tahun ' + ST.tahun, gr, 'dua', lg) + rj + '</div><div class="g3">' + tabelTerbaru(lap).replace('class="kartu ', 'class="kartu dua ') + kst + '</div>';
  }
};

/* ================= SPM: sasaran hanya tahunan (L/P), persentase selalu kumulatif */
Halaman['dash-spm'] = {
  judul: 'Dashboard SPM', aksi: AksiDash, ubah: UbahDash, muat: function () { return muatDash(['SPM']); },
  html: function () {
    var d = bentukDash(['SPM'], arguments)[0], w = S.rentang(ST.per), ids = idsDash(), one = ids.length === 1 ? ids[0] : null, jl = ST.d.jal, js = jl ? [jl] : S.JALUR.map(function (x) { return x.id; });
    var g = S.agregat('SPM', d.r, { dari: 1, sampai: w.sampai, pkm: one }), sas = S.jumSasaran('SPM', d.s, ids), v = S.jumlah(g, js), semua = S.jumlah(g, S.JALUR.map(function (x) { return x.id; }));
    var seg = S.JALUR.map(function (x, i) { return { n: x.p, v: g[x.id], w: WARNA[i] }; }), nl = jl ? S.JALUR.filter(function (x) { return x.id === jl; })[0].p : 'Semua jalur', kum = S.namaKum(w.sampai) + ' ' + ST.tahun;
    var head = kepala('Dashboard SPM', subJudul() + ' ' + pilData(g) + ' ' + penjaga(sas), pilihPeriode() + pilihPkm()) + '<div class="saring">' + chip('jal', [{ v: '', t: 'Semua Jalur' }].concat(S.JALUR.map(function (x) { return { v: x.id, t: x.p }; })), jl) + '</div>';
    var k4 = '<div class="kpi4">' + kpi('Jumlah layanan', pct(S.persen(v, sas.tot)), 'terhadap sasaran', 'percent') + kpi('Total pelayanan', fmt(v), kum, 'medical_services') + kpi('Sasaran SPM', fmt(sas.tot), 'Setahun ' + ST.tahun, 'groups') + kpi('Sisa sasaran', fmt(Math.max(0, sas.tot - v)), v > sas.tot && sas.tot ? 'Melebihi ' + fmt(v - sas.tot) : 'belum terlayani', 'pending_actions') + '</div>';
    var seri = deret('SPM', d.r, w.sampai, { pkm: one }, function (x) { return S.jumlah(x, js); });
    var kg = kartu('Pelayanan per bulan', e(nl) + ', tahun ' + ST.tahun, garis([{ n: 'Pelayanan', w: '#1F4A40', v: seri }], bulanAda(w.sampai)));
    var kd = kartu('Distribusi per jalur', kum, donat(seg, fmt(semua), 'pelayanan') + '<div class="legenda dua">' + seg.map(function (x) { return '<span><i style="background:' + x.w + '"></i>' + e(x.n) + '<b>' + pct(S.persen(x.v, semua)) + '</b></span>'; }).join('') + '</div>');
    var lp = kartuLP('Capaian Laki-laki & Perempuan', g, sas, semua);
    if (dinas()) {
      var pp = S.agregat('SPM', d.r, { dari: 1, sampai: w.sampai, per: 'pkm' }), rt = S.persen(S.jumlah(S.agregat('SPM', d.r, { dari: 1, sampai: w.sampai }), js), S.jumSasaran('SPM', d.s, semuaId()).tot);
      var l = perPkm(function (id) { var s = S.jumSasaran('SPM', d.s, [id]).tot, x = S.jumlah(pp[id], js); return { p: S.persen(x, s), t: fmt(x) + ' / ' + fmt(s) }; });
      return head + '<div class="dk"><div>' + k4 + kg + kartu('Persentase layanan per Puskesmas', e(nl) + ' terhadap sasaran setahun', batang(l, rt), '', '<small class="ket">Rata-rata: ' + pct(rt) + '</small>') + '</div><div class="samping">' + kd + lp + '</div></div>';
    }
    var pb = [], k = 0; seri.forEach(function (x, i) { k += x || 0; pb.unshift({ n: S.BULAN[i], p: S.persen(k, sas.tot), t: fmt(x || 0) }); });
    return head + '<div class="dk"><div>' + k4 + kg + kartu('Jumlah dan porsi layanan per jalur', 'Porsi terhadap total layanan', bilahDaftar(S.JALUR.map(function (x, i) { return { n: x.n, p: S.persen(g[x.id], semua), t: fmt(g[x.id]), w: WARNA[i] }; }))) + '</div><div class="samping">' + kd + lp + kartu('Capaian bulanan', 'Kumulatif terhadap sasaran setahun', bilahDaftar(pb, { gulir: 1 })) + '</div></div>';
  }
};

/* ================= CKG */
Halaman['dash-ckg'] = {
  judul: 'Dashboard CKG', aksi: AksiDash, ubah: UbahDash, muat: function () { return muatDash(['CKG']); },
  html: function () {
    var d = bentukDash(['CKG'], arguments)[0], w = S.rentang(ST.per), ids = idsDash(), one = ids.length === 1 ? ids[0] : null, sas = S.jumSasaran('CKG', d.s, ids), g = S.agregat('CKG', d.r, { dari: 1, sampai: w.sampai, pkm: one }), gp = S.agregat('CKG', d.r, { dari: w.dari, sampai: w.sampai, pkm: one }), sp = S.jumBulan(sas.b, w.dari, w.sampai);
    var np = S.namaPeriode(ST.per, ST.tahun), ns = ST.per.j === 'B' ? 'bulan ini' : ST.per.j === 'T' ? 'triwulan ini' : 'tahun ini', sisa = Math.max(0, sas.th - g.lay), seg = [{ n: 'Kumulatif', v: g.lay, w: '#1F4A40' }, { n: 'Sisa sasaran', v: sisa, w: '#BDF296' }];
    var head = kepala('Dashboard CKG', subJudul() + ' ' + pilData(g), pilihPeriode() + pilihPkm());
    var k4 = '<div class="kpi4">' + kpi('Sasaran tahunan', fmt(sas.th), 'Tahun ' + ST.tahun, 'groups') + kpi('Sasaran ' + ns, fmt(sp), np, 'calendar_month') + kpi('Layanan kumulatif', fmt(g.lay), S.namaKum(w.sampai), 'medical_services') + kpi('Persentase kumulatif', pct(S.persen(g.lay, sas.th)), 'dari sasaran tahunan', 'trending_up') + '</div>';
    var kg = kartu('Layanan dan sasaran per bulan', 'Tahun ' + ST.tahun, garis([{ n: 'Layanan', w: '#1F4A40', v: deret('CKG', d.r, w.sampai, { pkm: one }, function (x) { return x.lay; }) }, { n: 'Sasaran', w: '#8FCB62', putus: 1, v: sas.b.slice(0, w.sampai) }], bulanAda(w.sampai)), '', legenda([{ n: 'Layanan', w: '#1F4A40' }, { n: 'Sasaran', w: '#8FCB62' }]));
    var kc = kartu('Capaian kumulatif', 'Terhadap sasaran ' + ST.tahun, donat(seg, pct(S.persen(g.lay, sas.th)), 'tercapai') + legenda(seg.map(function (x) { return { n: x.n, w: x.w, v: fmt(x.v) }; })));
    if (dinas()) {
      var pp = S.agregat('CKG', d.r, { dari: 1, sampai: w.sampai, per: 'pkm' }), pq = S.agregat('CKG', d.r, { dari: w.dari, sampai: w.sampai, per: 'pkm' }), rt = S.persen(S.agregat('CKG', d.r, { dari: w.dari, sampai: w.sampai }).lay, S.jumBulan(S.jumSasaran('CKG', d.s, semuaId()).b, w.dari, w.sampai));
      var l = perPkm(function (id) { var s = S.jumBulan(S.jumSasaran('CKG', d.s, [id]).b, w.dari, w.sampai), x = (pq[id] || {}).lay || 0; return { p: S.persen(x, s), t: fmt(x) + ' / ' + fmt(s) }; });
      var rk = perPkm(function (id) { var s = S.jumSasaran('CKG', d.s, [id]).th, x = (pp[id] || {}).lay || 0; return { p: S.persen(x, s), t: fmt(x) }; }).filter(function (x) { return x.p !== null; }).sort(function (a, b) { return b.p - a.p; });
      return head + '<div class="dk"><div>' + k4 + kg + kartu('Persentase layanan ' + ns + ' per Puskesmas', e(np), batang(l, rt), '', '<small class="ket">Rata-rata: ' + pct(rt) + '</small>') + '</div><div class="samping">' + kc + kartu('Rekap capaian Puskesmas', 'Kumulatif terhadap sasaran tahunan', bilahDaftar(rk, { gulir: 1, nomor: 1 })) + '</div></div>';
    }
    var pc = S.persen(gp.lay, sp);
    return head + '<div class="dk"><div>' + k4 + kg + kartu('Persentase layanan ' + ns, e(np), '<div class="tiga"><div>Sasaran<b>' + fmt(sp) + '</b></div><div>Layanan<b>' + fmt(gp.lay) + '</b></div><div>Capaian<b>' + pct(pc) + '</b><div class="bl"><i style="width:' + Math.min(100, pc || 0) + '%"></i></div></div></div>') + '</div><div class="samping">' + kc + '</div></div>';
  }
};

/* ================= Stratifikasi UKS (Dinas, baca saja) */
Halaman['dash-str'] = {
  judul: 'Dashboard Stratifikasi UKS', aksi: AksiDash, ubah: UbahDash, muat: function () { return muatDash(['STR']); },
  html: function () {
    var d = bentukDash(['STR'], arguments)[0], w = S.rentang(ST.per), ids = idsDash(), pos = S.posisi(d.r, w.sampai), g = S.jumStrata(pos, ids), sas = S.jumSasaran('UKS', d.s, ids).str, ts = S.JENJANG_STR.reduce(function (a, j) { return a + (sas[j.id] || 0); }, 0);
    var st = g.tot - (g.strata.BS || 0), seg = S.STRATA.map(function (x, i) { return { n: x.n, v: g.strata[x.id] || 0, w: W_STRATA[i] }; }), tren = [];
    for (var b = 1; b <= w.sampai; b++) { var z = S.jumStrata(S.posisi(d.r, b), ids); tren.push(z.n ? z.strata.P || 0 : null); }
    var nama = S.STRATA.map(function (x) { return x.n; });
    var tb = pkmAktif().filter(function (p) { return ids.indexOf(p.id) >= 0; }).map(function (p) { var q = S.jumStrata(pos, [p.id]), x = pos[p.id]; return '<tr><td><b>' + e(p.n) + '</b></td>' + S.JENJANG_STR.map(function (j) { return '<td class="r">' + (x ? fmt(q.jenjang[j.id]) : '—') + '</td>'; }).join('') + '<td class="r"><b>' + (x ? fmt(q.tot) : '—') + '</b></td><td class="r pc">' + (x ? pct(S.persen(q.strata.P, q.tot)) : 'N/A') + '</td><td>' + (x ? BLN3[x._bulan - 1] + ' ' + pil(x._status) : pil('BD')) + '</td></tr>'; }).join('');
    return kepala('Stratifikasi UKS', subJudul() + ' · posisi terkini ' + (g.belumVer ? '<span class="pil st-P">' + g.belumVer + ' Puskesmas belum diverifikasi</span>' : ''), pilihPeriode() + pilihPkm()) +
      '<div class="kpi4">' + kpi('Total sasaran sekolah', fmt(ts), 'TK/PAUD s.d. SMA', 'school') + kpi('Sudah terstratifikasi', fmt(st), pct(S.persen(st, ts)) + ' dari sasaran', 'check_circle') + kpi('Belum terstratifikasi', fmt(g.strata.BS || 0), pct(S.persen(g.strata.BS, g.tot)) + ' dari terdata', 'pending_actions') + kpi('Paripurna', pct(S.persen(g.strata.P, g.tot)), fmt(g.strata.P || 0) + ' sekolah', 'verified') + '</div>' +
      '<div class="g3">' + kartu('Komposisi strata', '', donat(seg, fmt(g.tot), 'sekolah') + '<div class="legenda">' + seg.map(function (x) { return '<span><i style="background:' + x.w + '"></i>' + e(x.n) + ' <b>' + pct(S.persen(x.v, g.tot)) + '</b></span>'; }).join('') + '</div>') +
      kartu('Strata per jenjang', 'Jumlah sekolah', tumpuk(S.JENJANG_STR.map(function (j) { return { n: j.n, v: S.STRATA.map(function (x) { return g.sel[j.id + '_' + x.id] || 0; }) }; }), nama, W_STRATA), 'dua') + '</div>' +
      kartu('Tren sekolah Paripurna', 'Tahun ' + ST.tahun, garis([{ n: 'Paripurna', w: '#1F4A40', v: tren }], bulanAda(w.sampai), { tinggi: 170 })) +
      kartu('Rincian per Puskesmas', 'Jumlah sekolah terdata per jenjang', '<div class="tbl"><table><thead><tr><th>Puskesmas</th>' + S.JENJANG_STR.map(function (j) { return '<th class="r">' + j.n + '</th>'; }).join('') + '<th class="r">Total</th><th class="r">% Paripurna</th><th>Posisi</th></tr></thead><tbody>' + tb + '</tbody></table></div>');
  }
};
