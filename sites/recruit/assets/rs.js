// メディアブレイン採用サイト（2026-12-03 一新）: ヒーローの写真の切り替え、表示のときの動き、数字のカウントアップ、スマホのメニュー
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ヒーロー: 写真をゆっくり切り替える
  var hero = document.querySelectorAll('.rs-hero-im img');
  if (hero.length > 1 && !reduce) {
    var i = 0;
    setInterval(function () { hero[i].classList.remove('on'); i = (i + 1) % hero.length; hero[i].classList.add('on'); }, 6000);
  }

  // スマホのメニュー: リンクを押したら閉じる
  var m = document.querySelector('.rs-m');
  if (m) m.addEventListener('click', function (e) { if (e.target.closest('a')) m.removeAttribute('open'); });

  // 表示のときの動き（見出し・カード）
  var targets = document.querySelectorAll('.rs-sh, .rs-job, .rs-art, .rs-why > div, .rs-biz > div, .rs-dc, .rs-team, .rs-band, .rs-wide, .rs-flow li');
  // 数字のカウントアップ（画面に入ったら0から数える）
  var nums = document.querySelectorAll('.rs-num[data-count]');
  var fmt = function (v, src) { var dec = (src.split('.')[1] || '').length; return v.toFixed(dec); };
  var count = function (el) {
    var src = el.getAttribute('data-count'), to = parseFloat(src), t0 = null, dur = 1500;
    var step = function (ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e, src); if (k < 1) requestAnimationFrame(step); else el.textContent = src; };
    requestAnimationFrame(step);
  };
  if (reduce || !('IntersectionObserver' in window)) return;
  targets.forEach(function (el) { el.classList.add('rv'); });
  nums.forEach(function (el) { el.textContent = fmt(0, el.getAttribute('data-count')); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      if (e.target.classList.contains('rs-num')) count(e.target); else e.target.classList.add('in');
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(function (el) { io.observe(el); });
  nums.forEach(function (el) { io.observe(el); });
})();
