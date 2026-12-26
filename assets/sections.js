/* shazly — امتحانات وأقسام: مؤقت الامتحان وحفظ إجابة التعبير */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).split('').map(function (c) { return AR[+c] !== undefined ? AR[+c] : c; }).join(''); }

  var body = document.querySelector('.kbody[data-exam]');
  var timer = document.getElementById('kexTimer');
  if (body && timer) {
    var mins = parseInt(body.getAttribute('data-exam'), 10) || 180;
    var left = mins * 60;
    function paint() {
      var m = Math.floor(left / 60), s = left % 60;
      timer.textContent = ar(m) + ':' + (s < 10 ? '٠' : '') + ar(s);
      if (left <= 0) { timer.textContent = 'خلص الوقت'; clearInterval(t); }
    }
    paint();
    var t = setInterval(function () { left--; paint(); }, 1000);
    window.addEventListener('beforeunload', function () { clearInterval(t); });
  }

  /* حفظ إجابة التعبير على الجهاز */
  var ta = document.querySelector('.kessay-input');
  if (ta) {
    var key = 'shz3sec2:essay:' + location.pathname;
    try { var v = localStorage.getItem(key); if (v) ta.value = v; } catch (e) {}
    ta.addEventListener('input', function () {
      try { localStorage.setItem(key, ta.value); } catch (e) {}
    });
  }
})();
