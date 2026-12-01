/* MB STARLIGHT（starlight/ のページだけ）の動き。ライブラリなし。
   FV: 写真がゆっくり漂う（CSS）＋PC はマウスで奥行き、題字は文字が集まって細い線が引かれる。
   見出しの英字は画面に入るとデコード。カード・節はスクロールで表示。
   prefers-reduced-motion: reduce のときは何もしない（CSS 側でも止める）。 */
(() => {
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const col = document.querySelector('.sl-fv .sl-col');
  const shown = () => (col ? [...col.children].filter((s) => s.offsetParent !== null) : []);
  if ((mq && mq.matches) || !('IntersectionObserver' in window)) {
    root.classList.remove('sl-js');
    const s = shown()[0]; // 動きを減らす設定: 1枚だけ光ったまま止める
    if (s) { col.classList.add('lit'); s.classList.add('on'); }
    return;
  }

  // 見出しの英字のデコード: 一文字ずつ記号から元の文字に戻す（高さは固定してずれを防ぐ）
  const GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_-+=';
  const scramble = (el) => {
    if (el.dataset.scrOn) return;
    const txt = el.dataset.orig || (el.dataset.orig = el.textContent);
    el.dataset.scrOn = '1';
    el.style.height = `${el.offsetHeight}px`;
    el.classList.add('scr');
    const t0 = Date.now(), dur = Math.min(900, 260 + txt.length * 45);
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      const n = Math.floor(p * txt.length);
      el.textContent = [...txt].map((ch, i) => (i < n || ch === ' ' ? ch : GLY[(Math.random() * GLY.length) | 0])).join('');
      if (p < 1) setTimeout(step, 40);
      else { el.textContent = txt; el.classList.remove('scr'); el.style.height = ''; delete el.dataset.scrOn; }
    };
    step();
  };
  const scrEls = [...document.querySelectorAll('.sl-h > span')];

  // スクロールで表示（カード・枠・節）
  const RV = '.sl-fc, .sl-pc > a, .sl-art, .sl-slot, .sl-pts li, .sl-ser > div, .sl-ot > a, .sl-cta, .sl-ab-g > div, .sl-lab, .sl-h, .sl-ch';
  const rvEls = [...document.querySelectorAll(RV)];
  rvEls.forEach((el) => {
    el.classList.add('sl-rv');
    const sib = [...el.parentElement.children].filter((c) => c.matches(RV));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 7) * 70}ms`;
  });
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    setTimeout(() => { el.style.transitionDelay = ''; }, 1400); // 表示後はホバーの色変化を遅らせない
    if (el.matches('.sl-h > span')) scramble(el);
    io.unobserve(el);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  rvEls.forEach((el) => io.observe(el));
  scrEls.forEach((el) => io.observe(el));

  // FV の題字: ばらばらの位置から文字が集まる → 細い線が左から引かれる（CSS の .set → .go）
  const big = document.querySelector('.sl-fv .sl-big');
  if (big) {
    const ls = [...big.querySelectorAll('.ln i')];
    ls.forEach((l, k) => {
      const a = Math.random() * Math.PI * 2, d = 0.6 + Math.random() * 1.1;
      l.style.setProperty('--x', `${(Math.cos(a) * d).toFixed(2)}em`);
      l.style.setProperty('--y', `${(Math.sin(a) * d * 0.7).toFixed(2)}em`);
      l.style.setProperty('--r', `${((Math.random() - 0.5) * 50).toFixed(1)}deg`);
      l.style.setProperty('--dl', `${(k * 0.045 + Math.random() * 0.08).toFixed(3)}s`);
    });
    big.classList.add('set');
    void big.offsetWidth;
    setTimeout(() => { big.classList.remove('set'); big.classList.add('go'); }, 120);
  }

  // FV の写真: 表示＋PC だけマウスで奥行き（transform だけ。なめらかに追いかける）
  if (col) {
    setTimeout(() => col.classList.add('in'), 60);
    // かわるがわる光る: 2.5〜3.5秒ごとに、前回と違う1枚を選ぶ。タブが裏のときは止める
    let cur = null, timer = 0;
    const next = () => {
      if (mq && mq.matches) return; // 途中で「動きを減らす」にしたら、今の1枚を光らせたまま止める
      const list = shown().filter((s) => s !== cur);
      if (cur) cur.classList.remove('on');
      cur = list.length ? list[(Math.random() * list.length) | 0] : null;
      if (cur) { col.classList.add('lit'); cur.classList.add('on'); }
      timer = setTimeout(next, 2500 + Math.random() * 1000);
    };
    document.addEventListener('visibilitychange', () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(next, 1200);
    });
    if (!document.hidden) timer = setTimeout(next, 1600);
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      const fv = col.closest('.sl-fv');
      let tx = 0, ty = 0, x = 0, y = 0, run = false;
      const loop = () => {
        x += (tx - x) * 0.08; y += (ty - y) * 0.08;
        col.style.setProperty('--mx', x.toFixed(3));
        col.style.setProperty('--my', y.toFixed(3));
        if (Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002) requestAnimationFrame(loop); else run = false;
      };
      const kick = () => { if (!run) { run = true; requestAnimationFrame(loop); } };
      fv.addEventListener('pointermove', (e) => {
        const r = fv.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * -2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * -2;
        kick();
      });
      fv.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
    }
  }

  // 途中で「動きを減らす」に切りかえたら、すべて表示状態にする
  if (mq && mq.addEventListener) mq.addEventListener('change', (e) => { if (e.matches) { root.classList.remove('sl-js'); rvEls.forEach((el) => el.classList.add('in')); if (col) col.style.cssText = ''; } });
})();
