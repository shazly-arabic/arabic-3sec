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
