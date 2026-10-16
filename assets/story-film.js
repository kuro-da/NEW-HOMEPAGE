/* 課題の物語版の動き（2026-10-16）: 表示の演出・動画の遅延読み込み・予告編・メニューの現在地・セルフチェック */
(function () {
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches, c = navigator.connection || {};
  var noVideo = matchMedia('(max-width:760px)').matches || c.saveData || /2g|3g/.test(c.effectiveType || '') || rm;
  var IO = 'IntersectionObserver' in window;
  function watch(els, fn, opt) { if (!IO || rm) { els.forEach(fn); return; } var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { o.unobserve(e.target); fn(e.target); } }); }, opt || { rootMargin: '0px 0px -12% 0px' }); els.forEach(function (e) { o.observe(e); }); }
  // タイトルを一文字ずつ
  var kv = document.querySelector('.kv'), h1 = kv && kv.querySelector('h1');
  if (h1) { var i = 0; h1.innerHTML = h1.innerHTML.split('<br>').map(function (t) { return Array.from(t).map(function (ch) { return '<span class="ch" style="--i:' + (i++) + '">' + ch + '</span>'; }).join(''); }).join('<br>'); setTimeout(function () { kv.classList.add('on'); }, 60); }
  watch([].slice.call(document.querySelectorAll('.rv,.clip')), function (e) { e.classList.add('on'); });
  // 動画: 画面に入ったら読み込んで再生、出たら止める（スマホ・データ節約・動きを減らす設定では写真のまま）
  function src(v) { var s = v.querySelector('source'); if (s && s.dataset.src && !s.src) { s.src = s.dataset.src; v.load(); } }
  var vids = [].slice.call(document.querySelectorAll('video[data-auto]'));
  if (!noVideo && IO) { var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { src(v); v.play().catch(function () {}); } else if (!v.paused) v.pause(); }); }, { rootMargin: '200px 0px' }); vids.forEach(function (v) { vo.observe(v); }); }
  // ヘッダー: キービジュアルを過ぎたら背景をつける・今いる章を示す
  var hd = document.querySelector('.hd'), links = [].slice.call(document.querySelectorAll('.hd nav a[href^="#"]'));
  function tick() { if (hd) hd.classList.toggle('solid', scrollY > innerHeight * 0.6); var cur = null; links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t && t.getBoundingClientRect().top < innerHeight * 0.4) cur = a; }); links.forEach(function (a) { a.classList.toggle('on', a === cur); }); }
  addEventListener('scroll', tick, { passive: true }); tick();
  // 予告編: 場面の映像（または写真）を字幕つきで順に流す
  [].slice.call(document.querySelectorAll('.tr')).forEach(function (tr) {
    var list = JSON.parse(tr.getAttribute('data-cuts') || '[]'), sub = tr.querySelector('.sub'), no = tr.querySelector('.no'), bar = tr.querySelector('.bar'), p = tr.querySelector('.p'), timer = null, k = 0;
    function show(n) {
      var cut = list[n]; sub.classList.remove('on');
      setTimeout(function () {
        if (!noVideo && cut.v) { p.innerHTML = '<video muted playsinline autoplay poster="' + cut.poster + '"><source src="' + cut.v + '" type="video/mp4"></video>'; var v = p.querySelector('video'); v.play().catch(function () {}); }
        else { p.innerHTML = '<img src="' + cut.poster + '" alt="">'; }
        sub.textContent = cut.t; sub.classList.add('on'); no.textContent = String(n + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
        bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = 'width 4.2s linear'; bar.style.width = '100%';
      }, 300);
    }
    function next() { if (k >= list.length) { stop(); return; } show(k++); timer = setTimeout(next, 4500); }
    function stop() { clearTimeout(timer); tr.classList.remove('playing'); k = 0; sub.classList.remove('on'); no.textContent = ''; bar.style.width = '0'; p.innerHTML = '<img src="' + tr.getAttribute('data-poster') + '" alt="">'; }
    tr.addEventListener('click', function () { if (tr.classList.contains('playing')) { stop(); return; } tr.classList.add('playing'); next(); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tr.click(); } });
  });
  [].slice.call(document.querySelectorAll('[data-trailer]')).forEach(function (b) { b.addEventListener('click', function () { var tr = document.getElementById('trailer'); tr.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' }); setTimeout(function () { if (!tr.querySelector('.tr').classList.contains('playing')) tr.querySelector('.tr').click(); }, rm ? 0 : 700); }); });
  // セルフチェック（結果の文は .ck の data-r）
  [].slice.call(document.querySelectorAll('.ck')).forEach(function (ck) { var R = JSON.parse(ck.getAttribute('data-r') || '[]'), res = ck.querySelector('.res');
    [].slice.call(ck.querySelectorAll('li button')).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); var n = ck.querySelectorAll('li button[aria-pressed=true]').length; res.style.opacity = 0; setTimeout(function () { res.innerHTML = R[n] || ''; res.style.opacity = 1; }, 200); }); }); });
})();
