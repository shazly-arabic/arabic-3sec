/* shazly — امتحان حصة: الدرجة من بيانات الامتحان + الاسم + النتيجة على واتساب
   الدرجة النهائية = عدد الأسئلة × ٢ (بتتحسب من الصفحة نفسها، مش متثبتة على ٢٠) */
(function () {
  'use strict';
  var TEACHER_WHATSAPP = '201118930186';
  var NAME_KEY = 'shazly3sec.studentName';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var result = document.getElementById('kresult');
  var body = document.querySelector('.kbody');
  if (!result || !body) return;

  function num(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function setName(v) { try { v ? localStorage.setItem(NAME_KEY, v) : localStorage.removeItem(NAME_KEY); } catch (e) {} }
  function lessonName() {
    var t = document.querySelector('.kcover .kt');
    return t ? t.textContent.replace(/^امتحان حصة\s*—\s*/, '').trim() : 'النحو';
  }
  function waUrl(text) { return 'https://wa.me/' + TEACHER_WHATSAPP + '?text=' + encodeURIComponent(text); }
  function grade(pct) {
    if (pct >= 90) return 'ممتاز';
    if (pct >= 80) return 'جيد جدًا';
    if (pct >= 70) return 'جيد';
    if (pct >= 50) return 'مقبول';
    return 'محتاج ترجع للدرس تاني';
  }
  function stats() {
    var qzs = [].slice.call(document.querySelectorAll('.kbody .qz'));
    var right = 0, answered = 0;
    qzs.forEach(function (q) {
      if (!q.classList.contains('done')) return;
      answered++;
      if (!q.querySelector('.opt.wrong')) right++;
    });
    var total = qzs.length;
    return { right: right, total: total, answered: answered, marks: right * 2, max: total * 2, pct: total ? Math.round(right / total * 100) : 0 };
  }
  function message(name) {
    var m = stats();
    return ['نتيجة امتحان حصة — النحو · ' + lessonName(),
      'الصف الثالث الثانوي — من إعداد مستر محمد الشاذلي',
      'الاسم: ' + (name || 'بدون اسم'),
      'الدرجة: ' + m.marks + ' من ' + m.max,
      'الإجابات الصح: ' + m.right + ' من ' + m.total].join('\n');
  }

  /* اسم الطالب فوق الأسئلة */
  var card = document.createElement('div');
  card.className = 'qname-card';
  card.innerHTML = '<label for="studentName">اسمك (اختياري)</label>' +
    '<input class="qname-input" id="studentName" type="text" maxlength="40" placeholder="اكتب اسمك هنا" autocomplete="name" value="' + esc(getName()) + '">' +
    '<p class="qname-hint">لو كتبت اسمك، تقدر في آخر الامتحان تبعت نتيجتك للمعلم على واتساب بضغطة واحدة.</p>';
  var anchor = document.getElementById('q') || body.firstElementChild;
  anchor.parentNode.insertBefore(card, anchor.nextSibling);
  var nameInput = card.querySelector('#studentName');
  nameInput.addEventListener('input', function () { setName(nameInput.value.trim().slice(0, 40)); });

  function render() {
    var m = stats();
    if (!m.answered || m.answered < m.total) { result.classList.remove('on'); return; }
    result.innerHTML = '<div class="kr-top"><b>' + num(m.marks) + ' / ' + num(m.max) + '</b>' +
      '<span>الدرجة — ' + num(m.right) + ' صح من ' + num(m.total) + ' · ' + num(m.pct) + '٪</span></div>' +
      '<div class="kr-bar"><i style="width:' + m.pct + '%"></i></div>' +
      '<p><b>' + grade(m.pct) + '.</b> كل سؤال تحت إجابته سببها — اقرأ سبب السؤال اللي غلطت فيه قبل ما تعيد.</p>' +
      '<div class="qshare"><div class="qshare-name"><label for="resultName">اسمك</label>' +
      '<input class="qname-input" id="resultName" type="text" maxlength="40" placeholder="اكتب اسمك عشان يظهر في الرسالة" value="' + esc(getName()) + '" autocomplete="name"></div>' +
      '<div class="qshare-actions"><a class="qwa-btn" id="sendResult" href="' + waUrl(message(getName())) + '" target="_blank" rel="noopener">ابعت نتيجتك للمعلم على واتساب</a>' +
      '<button class="qcopy-btn" id="copyResult" type="button">انسخ النتيجة</button></div></div>';
    result.classList.add('on');
    var rn = result.querySelector('#resultName');
    var send = result.querySelector('#sendResult');
    rn.addEventListener('input', function () {
      var v = rn.value.trim().slice(0, 40); setName(v); send.href = waUrl(message(v));
    });
    result.querySelector('#copyResult').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(message((rn.value || '').trim()));
      var b = this; b.textContent = 'اتنسخت ✓';
      setTimeout(function () { b.textContent = 'انسخ النتيجة'; }, 2200);
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.opt')) setTimeout(render, 30);
    if (e.target.id === 'resetQ') setTimeout(function () { result.classList.remove('on'); result.innerHTML = ''; }, 40);
  });
  render();
})();
