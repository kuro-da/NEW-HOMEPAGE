/* MB STARLIGHT（starlight/ のページだけ）の動き。ライブラリなし。
   文字のデコード（題字・見出しの英字）、FV 題字のグリッチ（ときどき・短く）、スクロールで表示、写真ホバー（CSS）。
   prefers-reduced-motion: reduce のときは何もしない（CSS 側でも表示状態に戻す）。 */
(() => {
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((mq && mq.matches) || !('IntersectionObserver' in window)) { root.classList.remove('sl-js'); return; }

  // 文字のデコード: 一文字ずつランダムな記号から元の文字に戻す（幅は固定して横はみ出しを防ぐ）
  const GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_-+=';
  const scramble = (el) => {
    if (el.dataset.scrOn) return;
    const txt = el.dataset.orig || (el.dataset.orig = el.textContent);
    el.dataset.scrOn = '1';
    el.style.height = `${el.offsetHeight}px`; // 入れかえ中に高さが変わらないように
    el.classList.add('scr');
    const t0 = performance.now(), dur = Math.min(900, 260 + txt.length * 45);
    let last = 0;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      if (t - last > 40 || p === 1) { // 25fps 程度で文字を入れかえる（点滅ではなく文字の変化）
        last = t;
        const n = Math.floor(p * txt.length);
        el.textContent = [...txt].map((ch, i) => (i < n || ch === ' ' ? ch : GLY[(Math.random() * GLY.length) | 0])).join('');
      }
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = txt; el.classList.remove('scr'); el.style.height = ''; delete el.dataset.scrOn; }
    };
    requestAnimationFrame(step);
  };
  const scrEls = [...document.querySelectorAll('[data-scr], .sl-h > span')];

  // スクロールで表示（カード・枠・節）
  const RV = '.sl-fc, .sl-pc > a, .sl-art, .sl-slot, .sl-pts li, .sl-ser > div, .sl-ot > a, .sl-cta, .sl-ab-g > div, .sl-lab, .sl-h, .sl-ch, .sl-col > span';
  const rvEls = [...document.querySelectorAll(RV)];
  rvEls.forEach((el) => {
    el.classList.add('sl-rv');
    const sib = [...el.parentElement.children].filter((c) => c.matches(RV));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 7) * 70}ms`;
  });
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    // FV の写真は切り抜き（clip-path）で隠しているので、親の格子が見えたら子をまとめて出す
    if (el.classList.contains('sl-col')) { [...el.children].forEach((c) => c.classList.add('in')); io.unobserve(el); return; }
    el.classList.add('in');
    setTimeout(() => { el.style.transitionDelay = ''; }, 1400); // 表示後はホバーの色変化を遅らせない
    if (el.matches('[data-scr], .sl-h > span')) scramble(el);
    io.unobserve(el);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  rvEls.forEach((el) => io.observe(el.matches('.sl-col > span') ? el.parentElement : el));
  scrEls.forEach((el) => io.observe(el));

  // FV 題字のグリッチ: 0.36秒だけ（変化は2回）、5〜9秒に1回。画面外・タブが裏のときはしない
  const gl = document.querySelector('.sl-gl');
  if (gl) {
    let vis = true;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(gl);
    const tick = () => {
      if (vis && !document.hidden && !gl.dataset.scrOn) {
        gl.classList.add('g');
        setTimeout(() => gl.classList.remove('g'), 360);
      }
      setTimeout(tick, 5000 + Math.random() * 4000);
    };
    setTimeout(tick, 2400);
  }

  // 途中で「動きを減らす」に切りかえたら、すべて表示状態にする
  if (mq && mq.addEventListener) mq.addEventListener('change', (e) => { if (e.matches) { root.classList.remove('sl-js'); rvEls.forEach((el) => el.classList.add('in')); } });
})();
