/* shazly — ثالثة ثانوي · الواجهة: الوضع الليلي، الاسم، درج الوحدات، الحركة */
(function () {
  'use strict';
  var K = 'shz3sec2:';
  var root = document.documentElement;

  /* ---------- الوضع الليلي ---------- */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(K + 'theme', t); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem(K + 'theme'); } catch (e) {}
  setTheme(saved || ((window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'));
  var tb = document.getElementById('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- الاسم ---------- */
  var nameInput = document.getElementById('studentName');
  var greet = document.getElementById('greet');
  function paintName(v) {
    if (!greet || !v) return;
    greet.textContent = 'أهلًا يا ' + v + '!';
  }
  var nm = '';
  try { nm = localStorage.getItem(K + 'name') || ''; } catch (e) {}
  if (nameInput) {
    nameInput.value = nm;
    paintName(nm);
    nameInput.addEventListener('input', function () {
      var v = nameInput.value.trim().slice(0, 40);
      try { v ? localStorage.setItem(K + 'name', v) : localStorage.removeItem(K + 'name'); } catch (e) {}
      if (v) { paintName(v); } else if (greet) { greet.textContent = 'أهلًا بيكم يا أبطال!'; }
    });
  }

  /* ---------- درج الوحدات ---------- */
  var sheet = document.getElementById('sheet');
  var back = document.getElementById('sheetBack');
  function openSheet(on) {
    if (!sheet || !back) return;
    sheet.classList.toggle('open', on);
    back.classList.toggle('open', on);
    document.body.style.overflow = on ? 'hidden' : '';
  }
  var ub = document.getElementById('btnUnits');
  if (ub) ub.addEventListener('click', function () { openSheet(true); });
  var sc = document.getElementById('sheetClose');
  if (sc) sc.addEventListener('click', function () { openSheet(false); });
  if (back) back.addEventListener('click', function () { openSheet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openSheet(false); });

  /* ---------- شريط التقدم + الظهور مع السكرول ---------- */
  var sp = document.getElementById('scrollProgress');
  function onScroll() {
    if (!sp) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    sp.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) { if (r.isIntersecting) { r.target.classList.add('rv-in'); io.unobserve(r.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('rv-anim'); io.observe(el); });
    setTimeout(function () {
      document.querySelectorAll('.rv-anim:not(.rv-in)').forEach(function (el) { el.classList.add('rv-in'); });
    }, 4000);
  } else {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('rv-in'); });
  }
})();

/* --- PDF + print helpers -------------------------------------------------
   Two silent failures on phones: an in-app browser (WhatsApp, Instagram,
   Facebook) cannot show a PDF and ignores the download attribute, and it
   ignores window.print(). Both used to look like a dead button, so say what
   happened instead. */
(function () {
  if (window.printPage) return;
  var ua = navigator.userAgent || '';
  var inApp = /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|MicroMessenger|Twitter/i.test(ua);

  function hint(msg) {
    var d = document.getElementById('pdfHint');
    if (!d) {
      d = document.createElement('div');
      d.id = 'pdfHint';
      d.style.cssText = 'position:fixed;inset-inline:12px;bottom:16px;z-index:9999;background:#241f2b;color:#fff;' +
        'padding:12px 16px;border-radius:14px;font:500 14px/1.7 Alexandria,system-ui,sans-serif;' +
        'box-shadow:0 12px 30px rgba(0,0,0,.35);direction:rtl;text-align:right;max-width:520px;margin:auto';
      document.body.appendChild(d);
    }
    d.textContent = msg;
    d.style.display = 'block';
    clearTimeout(d._t);
    d._t = setTimeout(function () { d.style.display = 'none'; }, 11000);
  }

  window.pdfHint = hint;
  window.printPage = function () {
    if (inApp) {
      hint('مربع الطباعة مش بيفتح جوه واتساب/انستجرام. اضغط ⋯ فوق واختار «فتح في المتصفح» ثم اطبع أو احفظ PDF.');
      return false;
    }
    try {
      window.print();
    } catch (e) {
      hint('مربع الطباعة مش متاح هنا. افتح الصفحة في المتصفح واطبع من هناك.');
    }
    return false;
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href$=".pdf"]') : null;
    if (a && inApp && !a.hasAttribute('download')) {
      hint('لو الـPDF مفتحش: اضغط ⋯ فوق واختار «فتح في المتصفح»، أو نزّل الملف من زرار «تحميل PDF».');
    }
  }, true);
})();
