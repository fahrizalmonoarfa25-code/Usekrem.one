/* =====================================================================
 * USEKREM One · ekspor.js — pembuat berkas .xlsx dan .pdf di peramban
 * Tanpa pustaka luar dan tanpa Google Drive: berkas langsung terunduh.
 * rilis (A4 tegak, margin 2,54 cm, Arial 11): docx() dan pdfRilis() memakai
 * r = { nama, judul, sub: [baris], isi: [{h}|{p}|{t:{kol,lebar,kanan,baris,tebal}}|{bar:[{n,p}]}], ttd: {atas:[baris], nama, nip} }
 * dok = { nama, judul, info: [teks], lembar: [{ n, kol: [{ t, l, a:'r', f:'rp'|'pct'|'n' }], baris: [[…]], total: […] }] }
 * ===================================================================== */
'use strict';
var Ekspor = (function () {
  function unduh(b, nama) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); }
  function x(s) { return String(s === null || s === undefined ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* ---------- zip tanpa kompresi */
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(berkas, jenis) {
    var en = new TextEncoder(), bag = [], pus = [], off = 0, n = 0;
    berkas.forEach(function (f) {
      var nm = en.encode(f[0]), d = typeof f[1] === 'string' ? en.encode(f[1]) : f[1], c = crc(d), kep = function (sig, ex) { var v = new DataView(new ArrayBuffer(ex ? 46 : 30)), o = 4; v.setUint32(0, sig, true); if (ex) { v.setUint16(4, 20, true); o = 6; } v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nm.length, true); if (ex) v.setUint32(42, off, true); return new Uint8Array(v.buffer); };
      bag.push(kep(0x04034b50), nm, d); pus.push(kep(0x02014b50, 1), nm); off += 30 + nm.length + d.length; n++;
    });
    var pl = pus.reduce(function (s, a) { return s + a.length; }, 0), ak = new DataView(new ArrayBuffer(22)); ak.setUint32(0, 0x06054b50, true); ak.setUint16(8, n, true); ak.setUint16(10, n, true); ak.setUint32(12, pl, true); ak.setUint32(16, off, true);
    return new Blob(bag.concat(pus, [new Uint8Array(ak.buffer)]), { type: jenis || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function kolom(i) { var s = ''; i++; while (i) { s = String.fromCharCode(65 + (i - 1) % 26) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xlsx(dok) {
    var gaya = { n: 4, rp: 5, pct: 6 };
    var sheet = function (L) {
      var r = 1, o = [], sel = function (v, c, st) { var a = kolom(c) + r; if (v === null || v === undefined || v === '') return '<c r="' + a + '" s="' + st + '"/>'; return typeof v === 'number' ? '<c r="' + a + '" s="' + st + '"><v>' + v + '</v></c>' : '<c r="' + a + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; };
      var brs = function (a) { o.push('<row r="' + r + '">' + a.join('') + '</row>'); r++; };
      brs([sel(dok.judul + ' · ' + L.n, 0, 1)]); dok.info.forEach(function (t) { brs([sel(t, 0, 2)]); }); r++; var kep = r; brs(L.kol.map(function (k, i) { return sel(k.t, i, 3); }));
      L.baris.forEach(function (b) { brs(b.map(function (v, i) { var f = L.kol[i].f; return sel(f === 'pct' && typeof v === 'number' ? v / 100 : v, i, typeof v === 'number' ? gaya[f] || 4 : 7); })); });
      if (L.total) brs(L.total.map(function (v, i) { var f = L.kol[i].f; return sel(f === 'pct' && typeof v === 'number' ? v / 100 : v, i, typeof v === 'number' ? { n: 8, rp: 9, pct: 10 }[f] || 8 : 11); }));
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="' + kep + '" topLeftCell="A' + (kep + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + L.kol.map(function (k, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (k.l || 14) + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + o.join('') + '</sheetData><pageMargins left="1" right="1" top="1" bottom="1" header="0.3" footer="0.3"/><pageSetup orientation="' + (dok.tegak ? 'portrait' : 'landscape') + '" paperSize="9" fitToWidth="1" fitToHeight="0"/></worksheet>';
    };
    var bd = '<border><left/><right/><top/><bottom style="thin"><color rgb="FFDCE8DC"/></bottom><diagonal/></border>', al = '<alignment vertical="center" wrapText="1"/>', xf = function (nf, fo, fi, b, a) { return '<xf numFmtId="' + nf + '" fontId="' + fo + '" fillId="' + fi + '" borderId="' + b + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + (a || '') + '</xf>'; };
    var st = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;Rp&quot;\\ #,##0"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FF1F4A40"/><name val="Arial"/></font><font><sz val="11"/><color rgb="FF6B7F70"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4A40"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDBFAF1"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + bd + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12">' + xf(0, 0, 0, 0) + xf(0, 1, 0, 0) + xf(0, 2, 0, 0) + xf(0, 3, 2, 1, al) + xf(3, 0, 0, 1) + xf(164, 0, 0, 1) + xf(165, 0, 0, 1) + xf(0, 0, 0, 1, al) + xf(3, 4, 3, 1) + xf(164, 4, 3, 1) + xf(165, 4, 3, 1) + xf(0, 4, 3, 1) + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    var L = dok.lembar, T0 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var f = [['[Content_Types].xml', T0 + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + L.map(function (_, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', T0 + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + RN + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', T0 + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + RN + '"><sheets>' + L.map(function (l, i) { return '<sheet name="' + x(l.n.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', T0 + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + L.map(function (_, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + RN + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rIdS" Type="' + RN + '/styles" Target="styles.xml"/></Relationships>'], ['xl/styles.xml', st]];
    L.forEach(function (l, i) { f.push(['xl/worksheets/sheet' + (i + 1) + '.xml', sheet(l)]); }); unduh(zip(f), dok.nama + '.xlsx');
  }

  /* ---------- PDF A4 mendatar, huruf Helvetica bawaan (lebar huruf per 1000) */
  var LB = {}, W1 = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' '); W1.forEach(function (w, i) { LB[String.fromCharCode(32 + i)] = +w; });
  function bersih(s) { return String(s === null || s === undefined ? '' : s).replace(/[–—−]/g, '-').replace(/·/g, '|').replace(/[≥]/g, '>=').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7e]/g, ' '); }
  function lebar(s, u, b) { var w = 0; for (var i = 0; i < s.length; i++) w += LB[s[i]] || 556; return w / 1000 * u * (b ? 1.06 : 1); }
  function potong(s, maks, u, b) { var kata = bersih(s).split(' '), o = [], c = ''; kata.forEach(function (k) { while (lebar(k, u, b) > maks && k.length > 1) { var i = k.length; while (i > 1 && lebar(k.slice(0, i), u, b) > maks) i--; if (c) { o.push(c); c = ''; } o.push(k.slice(0, i)); k = k.slice(i); } var t = c ? c + ' ' + k : k; if (lebar(t, u, b) > maks) { o.push(c); c = k; } else c = t; }); o.push(c); return o; }
  function pdf(dok) {
    var LW = 842, TH = 595, M = 32, hal = [], c, y;
    var tx = function (s, X, Y, u, b, w) { s = bersih(s).replace(/([\\()])/g, '\\$1'); c.push('BT /F' + (b ? 2 : 1) + ' ' + u + ' Tf ' + (w || '0.06 0.12 0.08') + ' rg ' + X.toFixed(1) + ' ' + Y.toFixed(1) + ' Td (' + s + ') Tj ET'); };
    var kotak = function (X, Y, w, h, r) { c.push(r + ' rg ' + [X, Y, w, h].map(function (n) { return n.toFixed(1); }).join(' ') + ' re f'); };
    dok.lembar.forEach(function (L) {
      var u = L.kol.length > 10 ? 7 : 8, jl = L.kol.reduce(function (s, k) { return s + (k.l || 14); }, 0), ws = L.kol.map(function (k) { return (k.l || 14) / jl * (LW - 2 * M); });
      var fmtS = function (v, k) { return v === null || v === undefined || v === '' ? '-' : typeof v !== 'number' ? v : k.f === 'rp' ? rp(v) : k.f === 'pct' ? pct(v) : _nf.format(v); };
      var kepala = function () { kotak(M, y - 18 - (tk - 1) * 9, LW - 2 * M, 18 + (tk - 1) * 9, '0.122 0.290 0.251'); var X = M; L.kol.forEach(function (k, i) { potong(k.t, ws[i] - 8, u, 1).forEach(function (s, z) { tx(s, k.a === 'r' ? X + ws[i] - 4 - lebar(s, u, 1) : X + 4, y - 12 - z * 9, u, 1, '1 1 1'); }); X += ws[i]; }); y -= 18 + (tk - 1) * 9; };
      var tk = Math.max.apply(null, L.kol.map(function (k, i) { return potong(k.t, ws[i] - 8, u, 1).length; }));
      var baru = function () { c = []; hal.push(c); y = TH - M; tx(dok.judul + ' | ' + L.n, M, y - 12, 14, 1, '0.122 0.290 0.251'); y -= 28; dok.info.forEach(function (t) { tx(t, M, y - 6, 8.5, 0, '0.42 0.5 0.44'); y -= 12; }); y -= 6; kepala(); };
      baru(); L.baris.concat(L.total ? [L.total] : []).forEach(function (b, bi) {
        var tot = bi === L.baris.length, isi = b.map(function (v, i) { return potong(fmtS(v, L.kol[i]), ws[i] - 8, u, tot); }), h = Math.max.apply(null, isi.map(function (a) { return a.length; })) * (u + 2) + 7;
        if (y - h < M + 14) baru(); if (tot) kotak(M, y - h, LW - 2 * M, h, '0.894 0.949 0.894'); var X = M; isi.forEach(function (a, i) { a.forEach(function (s, z) { tx(s, L.kol[i].a === 'r' ? X + ws[i] - 4 - lebar(s, u, tot) : X + 4, y - u - 3 - z * (u + 2), u, tot); }); X += ws[i]; }); y -= h; c.push('0.86 0.91 0.86 RG 0.5 w ' + M + ' ' + y.toFixed(1) + ' m ' + (LW - M) + ' ' + y.toFixed(1) + ' l S');
      });
      if (!L.baris.length) tx('Tidak ada data untuk pilihan ini.', M + 4, y - 14, 9);
    });
    hal.forEach(function (h, i) { c = h; tx('USEKREM One | Dinas Kesehatan Kabupaten Gorontalo', M, 18, 7.5, 0, '0.42 0.5 0.44'); var s = 'Halaman ' + (i + 1) + ' dari ' + hal.length; tx(s, LW - M - lebar(s, 7.5), 18, 7.5, 0, '0.42 0.5 0.44'); });
    var ob = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [' + hal.map(function (_, i) { return (5 + i * 2) + ' 0 R'; }).join(' ') + '] /Count ' + hal.length + ' >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
    hal.forEach(function (h, i) { var s = h.join('\n'); ob.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + LW + ' ' + TH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (6 + i * 2) + ' 0 R >>', '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream'); });
    var o = '%PDF-1.4\n', pos = []; ob.forEach(function (b, i) { pos.push(o.length); o += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; }); var xr = o.length; o += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + pos.map(function (p) { return ('0000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (ob.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    unduh(new Blob([o], { type: 'application/pdf' }), dok.nama + '.pdf');
  }
  function csv(nama, baris) { unduh(new Blob(['\ufeff' + baris.map(function (b) { return b.map(function (v) { v = String(v === null || v === undefined ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), nama + '.csv'); }
  function teksSel(v) { return v === null || v === undefined || v === '' ? '-' : String(v); }

  /* ---------- Word (.docx) */
  function docx(r) {
    return Promise.resolve().then(function () {
      var LEBAR = 9020, RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', T0 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
      var run = function (t, o) { o = o || {}; return '<w:r><w:rPr>' + (o.b ? '<w:b/>' : '') + (o.u ? '<w:u w:val="single"/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz * 2 + '"/><w:szCs w:val="' + o.sz * 2 + '"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; };
      var par = function (isi, o) { o = o || {}; return '<w:p><w:pPr>' + (o.keep ? '<w:keepNext/>' : '') + (o.garis ? '<w:pBdr><w:bottom w:val="double" w:sz="6" w:space="4" w:color="000000"/></w:pBdr>' : '') + '<w:spacing w:before="' + (o.atas || 0) + '" w:after="' + (o.bawah === undefined ? 80 : o.bawah) + '"/>' + (o.ind ? '<w:ind w:left="' + o.ind + '"/>' : '') + (o.rata ? '<w:jc w:val="' + o.rata + '"/>' : '') + '</w:pPr>' + isi + '</w:p>'; };
      var bingkai = function (ada) { var v = ada ? 'single" w:sz="4" w:color="555555' : 'nil'; return '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="' + v + '"/>'; }).join('') + '</w:tblBorders>'; };
      var sel = function (w, isi, latar) { return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (latar ? '<w:shd w:val="clear" w:color="auto" w:fill="' + latar + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>' + isi + '</w:tc>'; };
      var tabel = function (lebar, baris, garis, kepalaUlang) { return '<w:tbl><w:tblPr><w:tblW w:w="' + LEBAR + '" w:type="dxa"/>' + bingkai(garis) + '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + lebar.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' + baris.map(function (b, i) { return '<w:tr><w:trPr><w:cantSplit/>' + (kepalaUlang && !i ? '<w:tblHeader/>' : '') + '</w:trPr>' + b + '</w:tr>'; }).join('') + '</w:tbl>'; };
      var badan = par(run(r.judul, { b: 1, sz: 12 }), { rata: 'center', bawah: 0 }) + r.sub.map(function (t) { return par(run(t), { rata: 'center', bawah: 0 }); }).join('');
      r.isi.forEach(function (b) {
        if (b.h) badan += par(run(b.h, { b: 1 }), { atas: 200, keep: 1 });
        if (b.p) badan += par(run(b.p), { rata: 'both' });
        if (b.t) {
          var t = b.t, tot = t.lebar.reduce(function (a, c) { return a + c; }, 0), lb = t.lebar.map(function (w) { return Math.floor(w / tot * LEBAR); });
          var brs = function (a, kep, tebal) { return a.map(function (v, i) { return sel(lb[i], par(run(teksSel(v), { b: kep || tebal, sz: 9.5 }), { bawah: 0, rata: !kep && t.kanan[i] ? 'right' : 'left' }), kep ? 'DBFAF1' : ''); }).join(''); };
          badan += tabel(lb, [brs(t.kol, 1)].concat(t.baris.map(function (a, i) { return brs(a, 0, t.tebal && i === t.baris.length - 1); })), true, true) + par('', { bawah: 0 });
        }
        if (b.bar) badan += tabel([2200, 5820, 1000], b.bar.map(function (z) { var n = Math.round(Math.min(100, z.p || 0) / 100 * 40); return sel(2200, par(run(z.n, { sz: 9.5 }), { bawah: 0 })) + sel(5820, par('<w:r><w:rPr><w:color w:val="1F4A40"/><w:sz w:val="16"/></w:rPr><w:t>' + new Array(n + 1).join('\u2588') + '</w:t></w:r>', { bawah: 0 })) + sel(1000, par(run(z.p === null ? 'N/A' : pct(z.p), { sz: 9.5 }), { rata: 'right', bawah: 0 })); }), false) + par('', { bawah: 0 });
      });
      var T = r.ttd, ttd = function (t, o) { return par(run(t, o), { ind: 5000, rata: 'center', bawah: 0, keep: 1 }); };
      badan += par('', { atas: 240, keep: 1 }) + T.atas.map(function (t) { return ttd(t); }).join('') + ttd('') + ttd('') + ttd('') + ttd(T.nama || '______________________', { b: 1, u: !!T.nama }) + ttd('NIP. ' + (T.nip || ''));
      var doc = T0 + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="' + RN + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' + badan + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
      var f = [['[Content_Types].xml', T0 + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
        ['_rels/.rels', T0 + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + RN + '/officeDocument" Target="word/document.xml"/></Relationships>'],
        ['word/_rels/document.xml.rels', T0 + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="' + RN + '/styles" Target="styles.xml"/>' + '</Relationships>'],
        ['word/styles.xml', T0 + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>'],
        ['word/document.xml', doc]];
      unduh(zip(f, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'), r.nama + '.docx');
    });
  }

  /* ---------- PDF A4 tegak. Helvetica = padanan Arial (ukuran huruf sama) */
  function pdfRilis(r) {
    return Promise.resolve().then(function () {
      var LW = 595.28, TH = 841.89, M = 72, W = LW - 2 * M, hal = [], c, y;
      var tx = function (s, X, Y, u, b) { s = bersih(s).replace(/([\\()])/g, '\\$1'); c.push('BT /F' + (b ? 2 : 1) + ' ' + u + ' Tf 0 0 0 rg ' + X.toFixed(1) + ' ' + Y.toFixed(1) + ' Td (' + s + ') Tj ET'); };
      var baru = function () { c = []; hal.push(c); y = TH - M; };
      var perlu = function (h) { if (y - h < M) baru(); };
      var tengah = function (s, u, b) { potong(s, W, u, b).forEach(function (z) { perlu(u + 3); y -= u + 3; tx(z, M + (W - lebar(z, u, b)) / 2, y, u, b); }); };
      var garis = function (x1, y1, x2, y2, t) { c.push((t || 0.5) + ' w 0.3 0.3 0.3 RG ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' m ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' l S'); };
      baru();
      tengah(r.judul, 12, 1); r.sub.forEach(function (t) { tengah(t, 11, 0); });
      r.isi.forEach(function (b) {
        if (b.h) { y -= 10; perlu(60); y -= 13; tx(b.h, M, y, 11, 1); y -= 3; }
        if (b.p) { potong(b.p, W, 11, 0).forEach(function (z) { perlu(15); y -= 15; tx(z, M, y, 11); }); y -= 3; }
        if (b.t) {
          var t = b.t, u = t.kol.length > 7 ? 7.5 : 9, tot = t.lebar.reduce(function (a, v) { return a + v; }, 0), ws = t.lebar.map(function (v) { return v / tot * W; });
          var baris = function (a, kep, tebal) {
            var isi = a.map(function (v, i) { return potong(teksSel(v), ws[i] - 6, u, kep || tebal); }), h = Math.max.apply(null, isi.map(function (z) { return z.length; })) * (u + 2) + 5;
            if (y - h < M) { baru(); if (!kep) baris(t.kol, 1); }
            if (kep) c.push('0.859 0.980 0.945 rg ' + M + ' ' + (y - h).toFixed(1) + ' ' + W.toFixed(1) + ' ' + h.toFixed(1) + ' re f');
            var X = M; isi.forEach(function (z, i) { z.forEach(function (s, j) { tx(s, !kep && t.kanan[i] ? X + ws[i] - 3 - lebar(s, u, tebal) : X + 3, y - u - 2 - j * (u + 2), u, kep || tebal); }); garis(X, y, X, y - h); X += ws[i]; });
            garis(X, y, X, y - h); garis(M, y, M + W, y); garis(M, y - h, M + W, y - h); y -= h;
          };
          y -= 3; perlu(50); baris(t.kol, 1); t.baris.forEach(function (a, i) { baris(a, 0, t.tebal && i === t.baris.length - 1); }); y -= 6;
        }
        if (b.bar) b.bar.forEach(function (z) { perlu(14); y -= 14; tx(z.n, M, y, 9); c.push('0.122 0.290 0.251 rg ' + (M + 105) + ' ' + y.toFixed(1) + ' ' + Math.max(0, Math.min(100, z.p || 0) / 100 * (W - 160)).toFixed(1) + ' 8 re f'); var s = z.p === null ? 'N/A' : pct(z.p); tx(s, M + W - lebar(s, 9), y, 9); });
      });
      var T = r.ttd, cx = M + W - 110, ttd = function (s, b) { y -= 14; tx(s, cx - lebar(bersih(s), 11, b) / 2, y, 11, b); };
      perlu(150); y -= 18; T.atas.forEach(function (s) { ttd(s); }); y -= 48; ttd(T.nama || '______________________', !!T.nama); if (T.nama) garis(cx - lebar(bersih(T.nama), 11, 1) / 2, y - 2, cx + lebar(bersih(T.nama), 11, 1) / 2, y - 2); ttd('NIP. ' + (T.nip || ''));
      hal.forEach(function (h, i) { c = h; var s = 'Halaman ' + (i + 1) + ' dari ' + hal.length; tx(s, LW - M - lebar(s, 8), 40, 8); });
      /* rakit berkas biner */
      var en = function (s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
      var dasar = 5, obj = [];
      obj.push(['<< /Type /Catalog /Pages 2 0 R >>'], ['<< /Type /Pages /Kids [' + hal.map(function (_, i) { return (dasar + i * 2) + ' 0 R'; }).join(' ') + '] /Count ' + hal.length + ' >>'], ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'], ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>']);
      hal.forEach(function (h, i) { var s = h.join('\n'); obj.push(['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + LW + ' ' + TH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (dasar + 1 + i * 2) + ' 0 R >>'], ['<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream']); });
      var bag = [en('%PDF-1.4\n')], off = bag[0].length, pos = [], tambah = function (a) { bag.push(a); off += a.length; };
      obj.forEach(function (o, i) { pos.push(off); tambah(en((i + 1) + ' 0 obj\n')); o.forEach(function (z) { tambah(typeof z === 'string' ? en(z) : z); }); tambah(en('\nendobj\n')); });
      var xr = off; tambah(en('xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' + pos.map(function (p) { return ('0000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF'));
      unduh(new Blob(bag, { type: 'application/pdf' }), r.nama + '.pdf');
    });
  }
  return { xlsx: xlsx, pdf: pdf, pdfRilis: pdfRilis, docx: docx, csv: csv };
})();
