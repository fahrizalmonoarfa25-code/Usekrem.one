/* =====================================================================
 * USEKREM One · gerak.js — gerakan halus sidebar dan ikon (tampilan saja)
 * Berdiri sendiri: hanya mengamati halaman, tidak menyentuh data, menu, atau rumus.
 * Semua gerakan memakai transform/opacity agar dikerjakan kartu grafis.
 * ===================================================================== */
'use strict';
/* iPhone/iPad mengubah latar transparan menjadi hitam, jadi khusus perangkat itu ikonnya memakai latar putih */
if (/iPhone|iPad|iPod/.test(navigator.userAgent)) { var lkApple = document.createElement('link'); lkApple.rel = 'apple-touch-icon'; lkApple.href = './ikon/uks-apple.png'; document.head.appendChild(lkApple); }
(function () {
  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!Element.prototype.animate) return;
  var LENTUR = 'cubic-bezier(.34,1.4,.5,1)', HALUS = 'cubic-bezier(.45,0,.25,1)';
  /* [bingkai kunci, lama ms, titik putar] */
  var POLA = {
    ayun: [['none', 'rotate(-13deg) scale(1.1)', 'rotate(10deg) scale(1.12)', 'rotate(-5deg) scale(1.05)', 'none'], 850, '50% 15%'],
    lompat: [['none', 'scale(1.1,.88)', 'translateY(-5px) scale(.96,1.08)', 'translateY(0) scale(1.07,.93)', 'none'], 750, '50% 100%'],
    putar: [['none', 'rotate(-25deg)', 'rotate(360deg)'], 850],
    detak: [['none', 'scale(1.24)', 'scale(1.02)', 'scale(1.18)', 'none'], 850],
    naik: [['none', 'translate(-2px,2px) scale(.95)', 'translate(3px,-3px) scale(1.14)', 'none'], 750],
    geser: [['none', 'translateX(-2px)', 'translateX(5px)', 'none'], 600],
    mundur: [['none', 'translateX(2px)', 'translateX(-5px)', 'none'], 600],
    turun: [['none', 'translateY(-2px)', 'translateY(4px)', 'none'], 650],
    tulis: [['none', 'rotate(-12deg) translate(-1px,1px)', 'rotate(7deg) translate(2px,-1px)', 'rotate(-6deg)', 'none'], 800, '30% 80%'],
    goyang: [['none', 'translateX(-2.5px) rotate(-5deg)', 'translateX(2.5px) rotate(5deg)', 'translateX(-1.5px)', 'none'], 600],
    balik: [['perspective(120px) rotateY(0)', 'perspective(120px) rotateY(180deg) scale(1.1)', 'perspective(120px) rotateY(360deg)'], 900],
    lembut: [['none', 'translateY(-1.5px) rotate(-7deg) scale(1.1)', 'translateY(0) rotate(4deg) scale(1.05)', 'none'], 1500],
    letup: [['none', 'scale(.88) rotate(-5deg)', 'scale(1.22) rotate(5deg)', 'scale(1)'], 700]
  };
  var JENIS = {
    ayun: 'school notifications menu_book campaign lightbulb nutrition medical_services',
    lompat: 'savings local_hospital layers location_city domain home_pin account_balance groups',
    putar: 'settings refresh restart_alt history schedule published_with_changes undo hourglass_top pending_actions percent',
    detak: 'health_and_safety shield_with_heart monitor_heart psychology shield',
    naik: 'trending_up analytics height directions_run dashboard send',
    geser: 'arrow_forward chevron_right logout assignment_returned', mundur: 'arrow_back chevron_left',
    turun: 'download expand_more save', tulis: 'edit edit_note edit_document draft', goyang: 'warning error delete event_busy',
    balik: 'payments account_balance_wallet description table_view'
  };
  var peta = {}, jalur = {};
  Object.keys(JENIS).forEach(function (j) { JENIS[j].split(' ').forEach(function (n) { peta[n] = j; }); });
  Object.keys(IKON).forEach(function (n) { jalur[IKON[n]] = n; });

  function mainkan(svg, kuat) {
    if (!svg || tenang.matches || svg._jalan) return;
    var d = svg.firstElementChild && svg.firstElementChild.getAttribute('d'), kotak = svg.closest('.kpi'), p = POLA[kotak ? 'lembut' : peta[jalur[d]] || 'letup'];
    svg._jalan = true; if (p[2]) svg.style.transformOrigin = p[2];
    var a = svg.animate(p[0].map(function (x) { return kotak ? { transform: x, easing: 'cubic-bezier(.37,0,.63,1)' } : { transform: x }; }), { duration: p[1] * (svg.closest('#sisi') ? .7 : 1), easing: kotak ? 'linear' : HALUS });
    a.onfinish = a.oncancel = function () { svg._jalan = false; };   // selalu tuntas, tidak terpotong saat kursor pergi
  }

  /* Ikon bergerak saat kursor atau jari melewatinya */
  var WADAH = '#sisi nav a, .kpi, .btn, .ikb, .aktivitas li, .pilih, .langkah > *, .pil, .chip, .kosong, .info, .cariG', dari = null;
  document.addEventListener('pointerover', function (e) {
    var w = e.target.closest && e.target.closest(WADAH); if (w === dari) return; dari = w; if (!w || w.disabled) return;
    var svg = w.matches('.ik') ? w : w.querySelector('.ik'); mainkan(svg);
    if (w.classList.contains('kpi') && !tenang.matches) { var i = w.querySelector('.kl > i'); if (i) i.animate([{ transform: 'scale(1)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .32, offset: .25 }, { transform: 'scale(1.75)', opacity: 0 }], { duration: 1500, easing: 'ease-out', pseudoElement: '::after' }); }
  }, { passive: true });

  /* Sidebar: latar menu aktif meluncur, bayangan kursor mengikuti */
  function pasang(sisi) {
    var nav = sisi.querySelector('nav'); if (!nav || nav._gerak) return; nav._gerak = true;
    var aktif = document.createElement('i'), bayang = document.createElement('i'), awal = true;
    aktif.className = 'luncur'; bayang.className = 'bayang'; aktif.setAttribute('aria-hidden', 'true'); bayang.setAttribute('aria-hidden', 'true');
    nav.insertBefore(aktif, nav.firstChild); nav.insertBefore(bayang, nav.firstChild); nav.classList.add('meluncur');
    function taruh(el, a) { el.style.height = a.offsetHeight + 'px'; el.style.transform = 'translate3d(0,' + a.offsetTop + 'px,0)'; }
    function pindah() {
      var a = nav.querySelector('a[aria-current]'); aktif.style.opacity = a ? 1 : 0; if (!a) return;
      if (awal) { aktif.style.transition = 'none'; taruh(aktif, a); aktif.offsetHeight; aktif.style.transition = ''; awal = false; return; }
      taruh(aktif, a); mainkan(a.querySelector('.ik'), true);
    }
    new MutationObserver(pindah).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
    var tampak = false;
    nav.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return; var a = e.target.closest('a'); if (!a) return;
      if (!tampak) { bayang.style.transition = 'opacity .2s'; taruh(bayang, a); bayang.offsetHeight; bayang.style.transition = ''; tampak = true; } else taruh(bayang, a);
      bayang.style.opacity = a.hasAttribute('aria-current') ? 0 : 1;
    });
    nav.addEventListener('pointerleave', function () { bayang.style.opacity = 0; tampak = false; });
    if (window.ResizeObserver) new ResizeObserver(function () { var a = nav.querySelector('a[aria-current]'); if (a) { aktif.style.transition = 'none'; taruh(aktif, a); aktif.offsetHeight; aktif.style.transition = ''; } }).observe(nav);
    if (!tenang.matches) Array.prototype.forEach.call(nav.querySelectorAll('h2, a'), function (x, i) { x.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: 30 + i * 10, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); });
    pindah();
  }
  function cari() { var s = document.getElementById('sisi'); if (s) pasang(s); }
  new MutationObserver(cari).observe(document.getElementById('app'), { childList: true }); cari();
})();
