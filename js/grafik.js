/* =====================================================================
 * USEKREM One · grafik.js — kartu, KPI, dan grafik SVG buatan sendiri
 * ===================================================================== */
'use strict';
var WARNA = ['#1F4A40', '#BDF296', '#3D691F', '#6E7B76', '#BA1A1A', '#8FD3C2'];

function kartu(judul, sub, isi, k, kanan) { return '<section class="kartu ' + (k || '') + '">' + (judul ? '<div class="kj"><div><h2>' + e(judul) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (kanan || '') + '</div>' : '') + isi + '</section>'; }
/* o = { lencana, buruk, kecil (angka rupiah), merah } */
function kpi(l, v, ket, i, o) { o = o || {}; return '<div class="kartu kpi' + (o.merah ? ' merah' : '') + '"><div class="kl"><i>' + ik(i) + '</i><span>' + e(l) + '</span>' + (o.lencana ? '<em class="pil ' + (o.buruk ? 'pp' : 'tv') + '">' + e(o.lencana) + '</em>' : '') + '</div><div class="ka"><b' + (o.kecil ? ' class="kc"' : '') + '>' + v + '</b><small>' + (ket || '') + '</small></div></div>'; }
function legenda(l) { return '<div class="legenda">' + l.map(function (x) { return '<span><i style="background:' + x.w + '"></i>' + e(x.n) + (x.v !== undefined ? ' <b>' + x.v + '</b>' : '') + '</span>'; }).join('') + '</div>'; }

/* donat: seg = [{n, v, w}] */
function donat(seg, tengah, ket) {
  var tot = seg.reduce(function (s, x) { return s + x.v; }, 0), r = 80, kl = 2 * Math.PI * r, pos = 0;
  var a = tot ? seg.filter(function (x) { return x.v > 0; }).map(function (x) { var p = x.v / tot * kl, o = '<circle cx="110" cy="110" r="80" stroke="' + x.w + '" stroke-dasharray="' + Math.max(0.01, p - 1.5) + ' ' + (kl - p + 1.5) + '" stroke-dashoffset="' + (-pos) + '" class="lk"><title>' + e(x.n) + ': ' + fmt(x.v) + '</title></circle>'; pos += p; return o; }).join('') : '';
  return '<div class="donat"><svg viewBox="0 0 220 220" role="img" aria-label="' + e(seg.map(function (x) { return x.n + ' ' + fmt(x.v); }).join(', ')) + '"><g transform="rotate(-90 110 110)" fill="none" stroke-width="28"><circle cx="110" cy="110" r="80" stroke="#EAF7F2"/>' + a + '</g></svg><div><b>' + tengah + '</b><span>' + e(ket) + '</span></div></div>';
}
/* cincin bertingkat: tiap kategori satu lingkar, panjangnya = porsi */
function cincin(seg, tot, tengah, ket) {
  var n = seg.length, teb = n > 4 ? 11 : 14, jar = teb + 4;
  var a = seg.map(function (x, i) { var r = 100 - i * jar, kl = 2 * Math.PI * r, p = tot ? x.v / tot : 0; return '<circle cx="110" cy="110" r="' + r + '" stroke="#E6F7F1" stroke-width="' + teb + '"/>' + (p > 0 ? '<circle cx="110" cy="110" r="' + r + '" stroke="' + x.w + '" stroke-width="' + teb + '" stroke-linecap="round" stroke-dasharray="' + Math.max(0.01, p * kl) + ' ' + kl + '" class="lk" style="animation-delay:' + i * 90 + 'ms"><title>' + e(x.n) + ': ' + fmt(x.v) + ' (' + pct(p * 100) + ')</title></circle>' : ''); }).join('');
  return '<div class="donat cincin"><svg viewBox="0 0 220 220" role="img" aria-label="' + e(seg.map(function (x) { return x.n + ' ' + fmt(x.v); }).join(', ')) + '"><g transform="rotate(-90 110 110)" fill="none">' + a + '</g></svg>' + (tengah !== undefined ? '<div><b>' + tengah + '</b><span>' + e(ket || '') + '</span></div>' : '') + '</div>';
}
function ringkasAngka(v) { return v >= 1e9 ? _n1.format(v / 1e9) + ' M' : v >= 1e6 ? _n1.format(v / 1e6) + ' jt' : v >= 1e4 ? _nf.format(Math.round(v / 100) / 10) + ' rb' : _nf.format(Math.round(v)); }
/* grafik garis halus: seri = [{n, w, v:[angka|null]}], label = ['Jan', …] */
var _gid = 0;
function garis(seri, label, o) {
  o = o || {}; var W = 640, H = o.tinggi || 210, x0 = 46, x1 = W - 14, y0 = 12, y1 = H - 26, n = label.length, id = 'g' + (++_gid);
  var maks = 0; seri.forEach(function (s) { s.v.forEach(function (v) { if (v > maks) maks = v; }); });
  if (!maks) return kosong('Belum ada data pada tahun ini');
  var p10 = Math.pow(10, Math.floor(Math.log(maks) / Math.LN10)), at = Math.ceil(maks / p10 * 2) / 2 * p10;
  var X = function (i) { return n > 1 ? x0 + 8 + i * (x1 - x0 - 16) / (n - 1) : (x0 + x1) / 2; }, Y = function (v) { return y1 - v / at * (y1 - y0); };
  var halus = function (t) { if (t.length < 2) return ''; var d = 'M' + t[0][0].toFixed(1) + ' ' + t[0][1].toFixed(1); for (var i = 1; i < t.length; i++) { var a = t[i - 1], b = t[i], c = (b[0] - a[0]) / 2; d += 'C' + (a[0] + c).toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + (b[0] - c).toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); } return d; };
  var g = [0, .25, .5, .75, 1].map(function (f) { var y = Y(at * f); return '<line class="gr" x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '"/><text x="' + (x0 - 7) + '" y="' + (y + 3.5) + '" text-anchor="end">' + ringkasAngka(at * f) + '</text>'; }).join('');
  var ujung = '', isi = seri.map(function (s, z) { var t = []; s.v.forEach(function (v, i) { if (v !== null) t.push([X(i), Y(v)]); }); var d = halus(t); var u = t[t.length - 1]; if (u && !s.putus) ujung += '<circle class="dg" cx="' + u[0] + '" cy="' + u[1] + '" r="4" fill="' + s.w + '"/><circle class="du" cx="' + u[0] + '" cy="' + u[1] + '" r="4" fill="' + s.w + '" stroke="#fff" stroke-width="1.5"/>'; return (d && !s.putus ? '<defs><linearGradient id="' + id + z + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.w + '" stop-opacity=".28"/><stop offset="1" stop-color="' + s.w + '" stop-opacity="0"/></linearGradient></defs><path d="' + d + 'L' + t[t.length - 1][0] + ' ' + y1 + 'L' + t[0][0] + ' ' + y1 + 'Z" fill="url(#' + id + z + ')"/>' : '') + (d ? '<path d="' + d + '" fill="none" stroke="' + s.w + '" stroke-width="2.4"' + (s.putus ? ' stroke-dasharray="6 5"' : '') + '/>' + (s.putus ? '' : '<path class="cahaya" pathLength="100" d="' + d + '" fill="none" stroke="' + (/^#1F4A40$/i.test(s.w) ? '#BDF296' : '#1F4A40') + '" stroke-width="3" stroke-linecap="round" style="animation-delay:-' + z * 1.6 + 's"/>') : ''); }).join('');
  var lebar = (x1 - x0) / Math.max(1, n), kol = label.map(function (l, i) {
    var x = X(i), bx = Math.min(Math.max(x - 75, x0), x1 - 150);
    var tip = '<g class="tip"><line class="gr" x1="' + x + '" x2="' + x + '" y1="' + y0 + '" y2="' + y1 + '"/>' + seri.map(function (s) { return s.v[i] === null ? '' : '<circle cx="' + x + '" cy="' + Y(s.v[i]) + '" r="4.5" fill="#fff" stroke="' + s.w + '" stroke-width="2.4"/>'; }).join('') + '<rect x="' + bx + '" y="0" width="150" height="' + (20 + seri.length * 15) + '" rx="8" class="kotak"/><text x="' + (bx + 9) + '" y="15" class="tj">' + e(l) + '</text>' + seri.map(function (s, z) { return '<text x="' + (bx + 9) + '" y="' + (30 + z * 15) + '">' + e(s.n) + ': ' + (s.v[i] === null ? '-' : fmt(s.v[i])) + '</text>'; }).join('') + '</g>';
    return '<g class="kol"><rect x="' + (x - lebar / 2) + '" y="0" width="' + lebar + '" height="' + H + '" fill="transparent"/><text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle">' + e(l) + '</text>' + tip + '</g>';
  }).join('');
  return '<svg class="garis-g" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e(seri.map(function (s) { return s.n + ': ' + s.v.map(function (v, i) { return label[i] + ' ' + (v === null ? '-' : v); }).join(', '); }).join('. ')) + '">' + g + '<g class="gi">' + isi + '</g><g class="gu">' + ujung + '</g>' + kol + '</svg>';
}
/* progres horizontal: l = [{n, p, t, w}] */
function bilahDaftar(l, o) {
  o = o || {}; if (!l.length) return kosong('Belum ada data pada periode ini');
  return '<ol class="bld' + (o.gulir ? ' gulir' : '') + '">' + l.map(function (x, i) { return '<li' + (x.aktif ? ' class="on"' : '') + '><div><span>' + (o.nomor ? (i + 1) + '. ' : '') + e(x.n) + '</span><b>' + (x.t ? '<small>' + x.t + '</small> ' : '') + pct(x.p) + '</b></div><div class="bl"><i style="width:' + Math.min(100, x.p || 0) + '%' + (x.w ? ';background:' + x.w : i % 2 ? ';background:#BDF296' : '') + '"></i></div></li>'; }).join('') + '</ol>';
}
/* batang per Puskesmas: hijau tua di atas rata-rata, hijau muda di bawahnya */
function batang(l, rata) {
  if (!l.some(function (x) { return x.p; })) return kosong('Belum ada data pada periode ini');
  var at = Math.max.apply(null, l.map(function (x) { return x.p || 0; }).concat([rata || 0])) * 1.12 || 1;
  return '<div class="btg"><div class="btg-dlm" style="min-width:' + l.length * 24 + 'px">' + (rata !== null ? '<u style="bottom:calc(64px + ' + (rata / at) + ' * (100% - 64px))"></u>' : '') + l.map(function (x, i) { return '<div class="' + ((x.p || 0) >= (rata || 0) ? 't' : 'r') + (x.aktif ? ' on' : '') + '" title="' + e(x.n) + ': ' + pct(x.p) + (x.t ? ' (' + x.t + ')' : '') + '"><p><i style="height:' + (x.p || 0) / at * 100 + '%;animation-delay:' + i * 28 + 'ms;--u:' + i + '"></i></p><span>' + e(x.n) + '</span></div>'; }).join('') + '</div></div>';
}
/* batang bertumpuk: l = [{n, v:[…]}], w = warna tiap bagian */
function tumpuk(l, nama, w) {
  return '<div class="tumpuk">' + l.map(function (x) { var t = x.v.reduce(function (a, b) { return a + b; }, 0); return '<div><span>' + e(x.n) + '</span><p>' + x.v.map(function (v, i) { return v ? '<i style="width:' + v / t * 100 + '%;background:' + w[i] + '" title="' + e(nama[i]) + ': ' + fmt(v) + '"></i>' : ''; }).join('') + '</p><b>' + fmt(t) + '</b></div>'; }).join('') + '</div>' + legenda(nama.map(function (n, i) { return { n: n, w: w[i] }; }));
}
