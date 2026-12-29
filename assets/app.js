/* shazly — ثالثة ثانوي · تفاعل الصفحات */
(function () {
  'use strict';

  /* theme */
  var K = 'shz3sec2:';
  var root = document.documentElement;
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(K + 'theme', t); } catch (e) {}
    var b = document.getElementById('themeBtn');
    if (b) b.textContent = t === 'dark' ? '☀' : '☾';
  }
  var saved = null;
  try { saved = localStorage.getItem(K + 'theme'); } catch (e) {}
  setTheme(saved || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  var tb = document.getElementById('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* widget: pick the odd/wrong word in a sentence */
  document.querySelectorAll('[data-widget="pick"]').forEach(function (w) {
    var target = w.getAttribute('data-answer');
    var out = w.querySelector('.hint');
    w.querySelectorAll('.wchip').forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.getAttribute('data-k') === target) {
          c.classList.add('ok'); c.classList.remove('no');
          if (out) out.textContent = c.getAttribute('data-why') || 'صح كده.';
        } else {
          c.classList.add('no');
          if (out) out.textContent = c.getAttribute('data-why') || 'لأ، جرّب تاني — بص في الكلمة دي تاني.';
        }
      });
    });
  });

  /* widget: chips that flip */
  document.querySelectorAll('[data-widget="flip"]').forEach(function (w) {
    w.querySelectorAll('.flipchip').forEach(function (c) {
      c.addEventListener('click', function () { c.classList.toggle('on'); });
    });
  });

  /* widget: sort words into bins */
  document.querySelectorAll('[data-widget="sort"]').forEach(function (w) {
    var picked = null;
    w.querySelectorAll('.pool button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (picked === b) { b.classList.remove('used'); picked = null; return; }
        if (picked) picked.classList.remove('used');
        picked = b; b.classList.add('used');
      });
    });
    w.querySelectorAll('.bin').forEach(function (bin) {
      bin.addEventListener('click', function () {
        if (!picked) return;
        var want = bin.getAttribute('data-bin');
        var got = picked.getAttribute('data-bin');
        var out = w.querySelector('.hint');
        if (want === got) {
          var s = document.createElement('span');
          s.textContent = picked.textContent;
          bin.querySelector('.items').appendChild(s);
          picked.remove(); picked = null;
          if (out) out.textContent = 'تمام — كمّل.';
        } else {
          if (out) out.textContent = 'مش المكان ده. فكّر: ' + (picked.getAttribute('data-why') || '');
        }
      });
    });
  });

  /* widget: step reveal */
  document.querySelectorAll('.step button').forEach(function (b) {
    b.addEventListener('click', function () {
      b.parentElement.classList.toggle('open');
    });
  });

  /* quiz */
  var qzs = [].slice.call(document.querySelectorAll('.qz'));
  var scoreEl = document.getElementById('score');
  var total = qzs.length, right = 0, answered = 0;
  function paint() {
    if (scoreEl) scoreEl.innerHTML = '<b>' + right + '</b> / ' + total + ' <span style="color:var(--muted);font-size:12.5px">— ' + answered + ' اتحلّ</span>';
  }
  paint();
  qzs.forEach(function (q) {
    var ans = +q.getAttribute('data-a');
    q.querySelectorAll('.opt').forEach(function (o, i) {
      o.addEventListener('click', function () {
        if (q.classList.contains('done')) return;
        q.classList.add('done');
        answered++;
        if (i === ans) { o.classList.add('right'); right++; }
        else {
          o.classList.add('wrong');
          q.querySelectorAll('.opt')[ans].classList.add('right');
        }
        paint();
      });
    });
  });
  var reset = document.getElementById('resetQ');
  if (reset) reset.addEventListener('click', function () {
    qzs.forEach(function (q) {
      q.classList.remove('done');
      q.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('right', 'wrong'); });
    });
    right = 0; answered = 0; paint();
  });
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
