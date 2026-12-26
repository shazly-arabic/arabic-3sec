/* shazly — محرك الامتحان التفاعلي
   نفس نظام المراجعة التفاعلية بتاع تالتة إعدادي: الطالب يكتب اسمه، يحل سؤال سؤال،
   يشوف الإجابة والشرح، وفي الآخر تظهر درجته ويقدر يبعت النتيجة للمعلم على واتساب.
   البيانات في <script id="examData" type="application/json"> جوه صفحة كل امتحان. */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];

  function ar(value) {
    return String(value).split('').map(function (c) {
      return AR[+c] !== undefined ? AR[+c] : c;
    }).join('');
  }
  function esc(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var root = document.getElementById('quizApp');
  var dataEl = document.getElementById('examData');
  if (!root || !dataEl) return;

  var EXAM = JSON.parse(dataEl.textContent);
  var TEACHER_WHATSAPP = EXAM.whatsapp || '201118930186';
  var NAME_KEY = 'shazly3sec.studentName';
  var KEY = 'shazly3sec.exam:' + (EXAM.id || 'exam');

  /* ——— تسطيح الأسئلة مع القسم بتاعها ——— */
  var items = [];
  (EXAM.blocks || []).forEach(function (block, blockIndex) {
    (block.questions || []).forEach(function (question) {
      items.push({ block: block, blockIndex: blockIndex, q: question });
    });
  });
  if (!items.length) return;

  var studentName = '';
  try { studentName = localStorage.getItem(NAME_KEY) || ''; } catch (e) { studentName = ''; }

  var answers = [];
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.answers && saved.answers.length === items.length) answers = saved.answers;
  } catch (e) { answers = []; }
  if (!answers.length) {
    answers = items.map(function () { return { choice: null, written: '', revealed: false }; });
  }

  var index = 0;
  var selected = null;
  var revealed = false;
  var reviewAll = false;

  /* ——— مؤقّت الامتحان ——— */
  var TIME_KEY = KEY + ':deadline';
  var deadline = 0;
  try { deadline = Number(localStorage.getItem(TIME_KEY)) || 0; } catch (e) { deadline = 0; }
  var timerHandle = null;
  function pad2(value) { return (value < 10 ? '٠' : '') + ar(value); }
  function timerText() {
    if (!deadline) return '';
    var left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
    var hours = Math.floor(left / 3600);
    var minutes = Math.floor((left % 3600) / 60);
    var seconds = left % 60;
    if (hours > 0) return ar(hours) + ':' + pad2(minutes) + ':' + pad2(seconds);
    return ar(minutes) + ':' + pad2(seconds);
  }
  function paintTimer() {
    var el = document.getElementById('quizTimer');
    if (!el) return;
    var left = deadline - Date.now();
    el.classList.toggle('is-out', left <= 0);
    el.innerHTML = left > 0 ? '<b>' + timerText() + '</b> الوقت المتبقي' : '<b>خلص الوقت</b>';
  }
  function startTimer() {
    if (!EXAM.minutes) return;
    if (!deadline || deadline < Date.now()) {
      deadline = Date.now() + EXAM.minutes * 60000;
      try { localStorage.setItem(TIME_KEY, String(deadline)); } catch (e) {}
    }
    clearInterval(timerHandle);
    timerHandle = setInterval(paintTimer, 1000);
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ answers: answers, at: Date.now() })); } catch (e) { /* التخزين مقفول */ }
  }
  function saveName(value) {
    studentName = String(value || '').trim().slice(0, 40);
    try {
      if (studentName) localStorage.setItem(NAME_KEY, studentName);
      else localStorage.removeItem(NAME_KEY);
    } catch (e) { /* التخزين مقفول */ }
  }
  function isGraded(q) { return q.correct !== null && q.correct !== undefined; }
  function isCorrect(q, answer) { return isGraded(q) && answer && answer.choice === q.correct; }
  function gradedCount() { return items.filter(function (it) { return isGraded(it.q); }).length; }
  function scoreOf() {
    return items.reduce(function (sum, it, i) {
      return sum + (isCorrect(it.q, answers[i]) ? 1 : 0);
    }, 0);
  }
  function missedList() {
    return items.map(function (it, i) {
      return { q: it.q, number: i + 1, label: it.block.label || '', ok: isCorrect(it.q, answers[i]) };
    }).filter(function (item) { return !item.ok && isGraded(item.q); });
  }
  function shortLabel(label) { return String(label || '').split('—')[0].trim() || String(label || ''); }

  function whatsappUrl(text) {
    return 'https://wa.me/' + TEACHER_WHATSAPP + '?text=' + encodeURIComponent(text);
  }
  function resultMessage(name) {
    var graded = gradedCount();
    var score = scoreOf();
    var missed = missedList();
    var lines = [];
    lines.push('نتيجة ' + (EXAM.title || 'الامتحان') + ' — الصف الثالث الثانوي');
    lines.push('الاسم: ' + (String(name || '').trim() || 'بدون اسم'));
    lines.push('الدرجة: ' + score + ' من ' + graded);
    if (missed.length) {
      lines.push('');
      lines.push('محتاج مراجعة (' + missed.length + '):');
      var shown = 0;
      for (var i = 0; i < missed.length; i++) {
        var item = missed[i];
        var body = String(item.q.text || '');
        var short = body.length > 70 ? body.slice(0, 70).trim() + '…' : body;
        var line = '• س' + item.number + ' (' + shortLabel(item.label) + '): ' + short;
        if (shown >= 10 || lines.join('\n').length + line.length > 1100) break;
        lines.push(line);
        shown++;
      }
      if (missed.length - shown > 0) lines.push('و' + (missed.length - shown) + ' أسئلة تانية.');
    } else {
      lines.push('');
      lines.push('كل الأسئلة صح ✓');
    }
    return lines.join('\n');
  }

  /* ——— شاشة البداية: الاسم وزر البدء ——— */
  function renderStart() {
    var answered = answers.filter(function (a) { return a.choice !== null || a.written || a.revealed; }).length;
    root.innerHTML = '<section class="screen exam-setup">' +
      '<div class="name-card"><label for="studentName">اسمك (اختياري)</label>' +
      '<input class="input-field" id="studentName" type="text" maxlength="40" placeholder="اكتب اسمك هنا" autocomplete="name" value="' + esc(studentName) + '">' +
      '<p class="name-hint">لو كتبت اسمك، تقدر في آخر الامتحان تبعت نتيجتك للمعلم على واتساب بضغطة واحدة.</p></div>' +
      '<div class="result-actions"><button class="primary-btn" id="startExam" type="button">' + (answered ? 'كمّل الامتحان' : 'ابدأ الامتحان') + '</button>' +
      (answered ? '<button class="secondary-btn" id="restartExam" type="button">ابدأ من الأول</button>' : '') + '</div>' +
      '</section>';
    var field = document.getElementById('studentName');
    field.addEventListener('input', function () { saveName(field.value); });
    document.getElementById('startExam').addEventListener('click', function () {
      saveName(field.value);
      index = 0;
      renderQuestion();
      window.scrollTo({ top: root.offsetTop - 80, behavior: 'smooth' });
    });
    var restart = document.getElementById('restartExam');
    if (restart) restart.addEventListener('click', function () {
      answers = items.map(function () { return { choice: null, written: '', revealed: false }; });
      save();
      try { localStorage.removeItem(TIME_KEY); } catch (e) {}
      deadline = 0;
      index = 0;
      renderStart();
    });
  }

  /* ——— شاشة السؤال ——— */
  function renderQuestion() {
    var item = items[index];
    var q = item.q;
    var answer = answers[index];
    selected = answer.choice !== null && answer.choice !== undefined ? answer.choice : null;
    revealed = reviewAll || Boolean(answer.revealed);
    var graded = isGraded(q);
    var block = item.block;

    var passage = '';
    if (block.passageHtml) {
      passage = '<article class="passage-card"><div class="eyebrow">' + esc(block.label || '') + '</div>' +
        '<h3>النص قبل أسئلته</h3><div class="passage-text">' + block.passageHtml + '</div></article>';
    }

    var options = '';
    if (graded && q.opts && q.opts.length) {
      options = '<div class="answers">' + q.opts.map(function (option, i) {
        var markCorrect = revealed && i === q.correct ? ' is-correct' : '';
        var markWrong = revealed && selected === i && i !== q.correct ? ' is-wrong' : '';
        return '<button class="answer' + (selected === i ? ' selected' : '') + markCorrect + markWrong + '" data-option="' + i + '" type="button">' +
          '<span class="answer-index">' + LETTERS[i] + '</span><span>' + esc(option) + '</span></button>';
      }).join('') + '</div>';
    } else if (!graded) {
      options = '<textarea class="input-field answer-field" id="writtenAnswer" rows="3" placeholder="اكتب إجابتك هنا (اختياري)">' + esc(answer.written || '') + '</textarea>';
    }

    var reveal = '';
    if (revealed) {
      reveal = '<div class="strict-warning answer-reveal"><h4>نموذج الإجابة</h4><p>' + esc(q.answer || '') + '</p></div>';
      if (q.explanation) {
        reveal += '<div class="explanation-box"><strong>الشرح</strong><p>' + esc(q.explanation) + '</p></div>';
      }
      if (!graded) {
        reveal += '<div class="self-check"><p>سؤال مقالي — قارن إجابتك بالنموذج، ومش داخل في حساب الدرجة.</p></div>';
      }
    }

    root.innerHTML = '<section class="screen">' +
      '<div class="quiz-head"><div><div class="quiz-kicker">' + esc(block.label || EXAM.title || '') + '</div>' +
      '<h2>' + esc(EXAM.title || '') + '</h2></div>' +
      '<div class="quiz-meta"><div class="question-count">السؤال ' + ar(index + 1) + ' من ' + ar(items.length) + '</div>' +
      (EXAM.minutes ? '<div class="quiz-timer" id="quizTimer"><b>' + timerText() + '</b> الوقت المتبقي</div>' : '') + '</div></div>' +
      '<div class="qbar"><span style="width:' + Math.round(((index + 1) / items.length) * 100) + '%"></span></div>' +
      passage +
      '<article class="question-card"><div class="question-text-wrap">' +
      '<p class="question-text">' + esc(q.text || '') + '</p>' +
      '<button class="hint-btn" id="showAnswer" type="button">' + (revealed ? 'إخفاء الإجابة' : 'إظهار الإجابة والشرح') + '</button></div>' +
      options + reveal +
      '<div class="quiz-actions"><button class="secondary-btn" id="examSummary" type="button">محتوى الامتحان</button>' +
      '<div class="question-nav"><button class="secondary-btn" id="previousQuestion" type="button"' + (index === 0 ? ' disabled' : '') + '>السابق</button>' +
      '<button class="primary-btn" id="nextQuestion" type="button">' + (index === items.length - 1 ? 'إنهاء الامتحان' : 'التالي') + '</button></div></div>' +
      '</article></section>';

    Array.prototype.forEach.call(root.querySelectorAll('[data-option]'), function (button) {
      button.addEventListener('click', function () {
        selected = Number(button.dataset.option);
        saveCurrent();
        renderQuestion();
      });
    });
    var written = document.getElementById('writtenAnswer');
    if (written) written.addEventListener('input', function () { saveCurrent(written.value); });
    document.getElementById('showAnswer').addEventListener('click', function () {
      if (reviewAll) reviewAll = false;
      revealed = !revealed;
      saveCurrent();
      renderQuestion();
    });
    document.getElementById('examSummary').addEventListener('click', renderStart);
    document.getElementById('previousQuestion').addEventListener('click', function () {
      if (index > 0) { index--; renderQuestion(); }
    });
    document.getElementById('nextQuestion').addEventListener('click', function () {
      saveCurrent();
      if (index < items.length - 1) { index++; renderQuestion(); }
      else { reviewAll = false; renderResult(); }
    });
    if (EXAM.minutes) { startTimer(); paintTimer(); }
    window.scrollTo({ top: Math.max(0, root.offsetTop - 70), behavior: 'smooth' });
  }

  function saveCurrent(written) {
    var current = answers[index] || {};
    if (selected !== null) current.choice = selected;
    if (written !== undefined) current.written = written;
    current.revealed = revealed;
    answers[index] = current;
    save();
  }

  /* ——— شاشة النتيجة ——— */
  function renderResult() {
    clearInterval(timerHandle);
    var graded = gradedCount();
    var score = scoreOf();
    var missed = missedList();
    var pct = graded ? Math.round((score / graded) * 100) : 0;

    var missedHtml;
    if (!missed.length) {
      missedHtml = '<div class="missed-box good"><h4>كل الأسئلة صح</h4><p>مفيش حاجة محتاجة مراجعة هنا.</p></div>';
    } else {
      var shown = missed.slice(0, 8).map(function (item) {
        return '<li><b>س' + ar(item.number) + '</b> (' + esc(shortLabel(item.label)) + '): ' + esc(item.q.text) + '</li>';
      }).join('');
      var more = missed.length > 8 ? '<p class="missed-more">و' + ar(missed.length - 8) + ' سؤالًا تاني محتاج مراجعة.</p>' : '';
      missedHtml = '<div class="missed-box"><h4>محتاج مراجعة (' + ar(missed.length) + ')</h4><ul>' + shown + '</ul>' + more + '</div>';
    }

    root.innerHTML = '<section class="screen"><div class="result-hero">' +
      '<h2 class="result-title">أحسنت في إنهاء الامتحان</h2>' +
      '<p>' + esc(EXAM.title || '') + '</p>' +
      '<div class="score-summary"><div class="score-ring" style="--pct:' + pct + '"><div>' +
      '<strong>' + ar(score) + '</strong><span>من ' + ar(graded) + '</span><em>اختيار من متعدد</em></div></div></div>' +
      '<p class="grading-note">الدرجة من أسئلة الاختيار من متعدد فقط؛ الأسئلة المقالية بتتقارن بالإجابة النموذجية.</p>' +
      '<div class="result-name"><label for="resultName">اسمك</label>' +
      '<input class="input-field" id="resultName" type="text" maxlength="40" placeholder="اكتب اسمك عشان يظهر في الرسالة" value="' + esc(studentName) + '" autocomplete="name"></div>' +
      '<div class="share-actions"><a class="wa-btn" id="sendResult" href="#" target="_blank" rel="noopener">ابعت نتيجتك للمعلم على واتساب</a>' +
      '<button class="ghost-btn" id="copyResult" type="button">انسخ النتيجة</button></div>' +
      missedHtml +
      '<div class="result-actions"><button class="primary-btn" id="restartExam" type="button">أعد الامتحان</button>' +
      '<button class="secondary-btn" id="reviewExam" type="button">مراجعة الأسئلة والإجابات</button></div>' +
      '</div></section>';

    var nameField = document.getElementById('resultName');
    var link = document.getElementById('sendResult');
    var update = function () { link.href = whatsappUrl(resultMessage(nameField ? nameField.value : studentName)); };
    if (nameField) nameField.addEventListener('input', function () { saveName(nameField.value); update(); });
    update();
    link.addEventListener('click', function () { saveName(nameField ? nameField.value : studentName); });
    document.getElementById('copyResult').addEventListener('click', function () {
      var text = resultMessage(nameField ? nameField.value : studentName);
      var done = function () {
        var button = document.getElementById('copyResult');
        button.textContent = 'اتنسخت ✓';
        setTimeout(function () { button.textContent = 'انسخ النتيجة'; }, 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) { /* مش متاح */ }
        document.body.removeChild(area);
        done();
      }
    });
    document.getElementById('restartExam').addEventListener('click', function () {
      answers = items.map(function () { return { choice: null, written: '', revealed: false }; });
      save();
      try { localStorage.removeItem(TIME_KEY); } catch (e) {}
      deadline = 0;
      index = 0;
      renderStart();
      window.scrollTo({ top: root.offsetTop - 80, behavior: 'smooth' });
    });
    document.getElementById('reviewExam').addEventListener('click', function () {
      index = 0;
      reviewAll = true;
      renderQuestion();
    });
    window.scrollTo({ top: Math.max(0, root.offsetTop - 70), behavior: 'smooth' });
  }

  renderStart();
})();
