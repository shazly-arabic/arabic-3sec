/* shazly — امتحان حصة: الدرجة والتقدير + إرسال النتيجة على واتساب المستر */
(function () {
  'use strict';
  var out = document.getElementById('kresult');
  if (!out) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var NAME_KEY = 'shz3sec2:name';
  var TEACHER_WHATSAPP = '201118930186';
  function ar(n) {
    return String(n).split('').map(function (c) { return AR[+c] !== undefined ? AR[+c] : c; }).join('');
  }
  var qzs = [].slice.call(document.querySelectorAll('.kbody .qz'));
  var total = qzs.length;
  var per = total ? 20 / total : 0;

  var nameInput = document.getElementById('studentName');
  function readName() {
    var v = '';
    try { v = localStorage.getItem(NAME_KEY) || ''; } catch (e) { v = ''; }
    return v;
  }
  function saveName(v) {
    v = String(v == null ? '' : v).trim().slice(0, 40);
    try { if (v) localStorage.setItem(NAME_KEY, v); else localStorage.removeItem(NAME_KEY); } catch (e) {}
    return v;
  }
  if (nameInput) {
    nameInput.value = readName();
    nameInput.addEventListener('input', function () { saveName(nameInput.value); });
  }

  function grade(pct) {
    if (pct >= 90) return 'ممتاز';
    if (pct >= 80) return 'جيد جدًا';
    if (pct >= 70) return 'جيد';
    if (pct >= 50) return 'مقبول';
    return 'محتاج ترجع للدرس تاني';
  }
  function head(sel, cut) {
    var el = document.querySelector(sel);
    if (!el) return '';
    var t = (el.textContent || '').trim();
    return cut && t.length > cut ? t.slice(0, cut) + '…' : t;
  }
  function state() {
    var answered = 0, right = 0, missed = [];
    qzs.forEach(function (q, i) {
      if (!q.classList.contains('done')) return;
      answered++;
      if (q.querySelector('.opt.wrong')) {
        var t = q.querySelector('.qt span:last-child');
        missed.push({ n: i + 1, text: t ? (t.textContent || '').trim() : '' });
      } else right++;
    });
    return { answered: answered, right: right, missed: missed };
  }
  function message(name) {
    var title = head('.kban .kt') || document.title;
    var cr = document.querySelectorAll('.crumb a');
    var section = cr.length > 1 ? (cr[1].textContent || '').trim() : '';
    var s = state();
    var marks = Math.round(s.right * per), max = Math.round(total * per);
    var lines = [];
    lines.push('نتيجة امتحان حصة — ' + title.replace(/^امتحان حصة — /, ''));
    lines.push('الصف الثالث الثانوي' + (section ? ' — ' + section : ''));
    lines.push('الاسم: ' + (String(name || '').trim() || 'بدون اسم'));
    lines.push('الدرجة: ' + ar(marks) + ' من ' + ar(max) + ' (' + ar(s.right) + ' صح من ' + ar(total) + ')');
    if (s.missed.length) {
      lines.push('');
      lines.push('محتاج مراجعة (' + ar(s.missed.length) + '):');
      var shown = 0;
      for (var i = 0; i < s.missed.length; i++) {
        var body = s.missed[i].text;
        var short = body.length > 70 ? body.slice(0, 70).trim() + '…' : body;
        var line = '• س' + ar(s.missed[i].n) + ': ' + short;
        if (shown >= 10 || lines.join('\n').length + line.length > 1100) break;
        lines.push(line);
        shown++;
      }
      if (s.missed.length - shown > 0) lines.push('و' + ar(s.missed.length - shown) + ' أسئلة تانية.');
    } else {
      lines.push('');
      lines.push('كل الأسئلة صح ✓');
    }
    return lines.join('\n');
  }
  function waUrl(name) {
    return 'https://wa.me/' + TEACHER_WHATSAPP + '?text=' + encodeURIComponent(message(name));
  }

  function paint() {
    var s = state();
    if (!s.answered || s.answered < total) { out.classList.remove('on'); return; }
    var marks = Math.round(s.right * per), max = Math.round(total * per);
    var pct = Math.round((s.right / total) * 100);
    out.innerHTML =
      '<div class="kr-top"><b>' + ar(marks) + ' / ' + ar(max) + '</b>' +
      '<span>الدرجة — ' + ar(s.right) + ' صح من ' + ar(total) + ' · ' + ar(pct) + '٪</span></div>' +
      '<div class="kr-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p><b>' + grade(pct) + '.</b> كل سؤال تحت إجابته سببها — اقرأ سبب السؤال اللي غلطت فيه قبل ما تعيد.</p>' +
      '<div class="kr-name"><label for="resultName">اسمك (عشان النتيجة تتبعت للمستر باسمك)</label>' +
      '<input class="kname-in" id="resultName" type="text" maxlength="40" placeholder="اكتب اسمك هنا" value="' +
      (readName().replace(/"/g, '&quot;')) + '" autocomplete="name"></div>' +
      '<div class="kr-acts"><a class="kbtn" id="sendResult" href="' + waUrl(readName()) + '" target="_blank" rel="noopener">ابعت نتيجتك للمستر على واتساب</a>' +
      '<button class="kbtn ghost" id="copyResult" type="button">انسخ النتيجة</button></div>' +
      '<p class="kr-note">الدرجة بتتحسب على الجهاز، والإرسال بيفتح واتساب على رقم مستر محمد الشاذلي وانت اللي بتضغط إرسال.</p>';
    out.classList.add('on');
    var ri = document.getElementById('resultName');
    var send = document.getElementById('sendResult');
    if (ri && send) {
      ri.addEventListener('input', function () { send.href = waUrl(ri.value); });
    }
    if (send) send.addEventListener('click', function () { if (ri) { saveName(ri.value); if (nameInput) nameInput.value = ri.value; } });
    var copy = document.getElementById('copyResult');
    if (copy) copy.addEventListener('click', function () {
      var txt = message(ri ? ri.value : readName());
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        copy.textContent = 'اتنسخت ✓';
        setTimeout(function () { copy.textContent = 'انسخ النتيجة'; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          copy.textContent = 'اتنسخت ✓';
          setTimeout(function () { copy.textContent = 'انسخ النتيجة'; }, 2500);
        }, fallback);
      } else fallback();
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.opt')) setTimeout(paint, 0);
    if (e.target.id === 'resetQ') setTimeout(function () { out.classList.remove('on'); out.innerHTML = ''; }, 0);
  });
})();
