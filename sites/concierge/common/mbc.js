// MBコンシェル 共通スクリプト(ヘッダー・メニュー・スクロール表示・追従相談ボタン・トップのスライダーと案内役タブ・光の軌跡・お問い合わせの相談内容)
(() => {
  const d = document, b = d.body;
  b.classList.remove('no-js'); d.documentElement.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header + floating CTA
  const hd = d.getElementById('hd'), first = d.querySelector('.hero, .ph'), fc = d.getElementById('fcta');
  const onS = () => {
    const lim = first ? first.offsetHeight - 80 : 10;
    hd.classList.toggle('solid', scrollY > lim);
    if (fc) fc.classList.toggle('on', scrollY > 300 && !d.querySelector('.cform'));
  };
  addEventListener('scroll', onS, { passive: true }); onS();
  const mb = d.querySelector('.menu-btn'), gn = d.getElementById('gnav');
  const setNav = (o) => { mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く'); gn.classList.toggle('open', o); hd.classList.toggle('navopen', o); b.classList.toggle('menu-open', o); b.style.overflow = o ? 'hidden' : ''; };
  mb.addEventListener('click', () => setNav(mb.getAttribute('aria-expanded') !== 'true'));
  gn.addEventListener('click', (e) => { if (e.target.closest('a') && gn.classList.contains('open')) setNav(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && gn.classList.contains('open')) { setNav(false); mb.focus(); } });

  // reveal
  const rvs = d.querySelectorAll('.rv');
  if (RM || !('IntersectionObserver' in window)) rvs.forEach((e) => e.classList.add('in'));
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rvs.forEach((e) => io.observe(e)); }

  // top: hero slider
  const hero = d.getElementById('hero');
  if (hero) {
    const sl = [...hero.querySelectorAll('.slide')], dots = [...hero.querySelectorAll('.dots button')], cnt = d.getElementById('cnt'), kick = d.getElementById('kick'), pz = hero.querySelector('.pause');
    let cur = 0, timer = null, paused = RM;
    const sched = () => { clearTimeout(timer); if (!paused) timer = setTimeout(() => go(cur + 1), 7000); };
    const go = (n) => { sl[cur].classList.remove('on'); dots[cur].classList.remove('on'); cur = (n + sl.length) % sl.length; sl[cur].classList.add('on'); void dots[cur].offsetWidth; dots[cur].classList.add('on'); cnt.textContent = '0' + (cur + 1) + ' / 0' + sl.length; kick.innerHTML = sl[cur].dataset.kick; sched(); };
    dots.forEach((x, i) => x.addEventListener('click', () => go(i)));
    const setP = (p) => { paused = p; hero.classList.toggle('paused', p); pz.textContent = p ? '▶' : 'II'; pz.setAttribute('aria-label', p ? 'スライドを再生' : 'スライドを一時停止'); sched(); };
    pz.addEventListener('click', () => setP(!paused));
    setP(paused); requestAnimationFrame(() => hero.classList.add('ready'));
  }

  // top: guide tabs + theme color
  const gs = d.getElementById('guides');
  if (gs) {
    const tabs = [...gs.querySelectorAll('[role=tab]')], panels = [...gs.querySelectorAll('[role=tabpanel]')];
    const pick = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      panels.forEach((p) => { const on = p.dataset.g === t.dataset.g; p.toggleAttribute('data-off', !on); p.classList.toggle('show', on && !RM); });
      gs.style.setProperty('--c', t.style.getPropertyValue('--c')); gs.style.setProperty('--c2', t.style.getPropertyValue('--c2'));
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); } }); });
  }

  // contact: topic from ?topic= and theme switch
  const form = d.querySelector('.cform');
  if (form) {
    const msg = d.getElementById('tp-msg');
    const apply = (r) => {
      const lab = r.closest('.tp'); const c = lab.style.getPropertyValue('--c'), c2 = lab.style.getPropertyValue('--c2');
      b.style.setProperty('--c', c); b.style.setProperty('--c2', c2);
      const who = lab.querySelector('small');
      msg.textContent = who ? who.textContent.replace('担当: ', '') + 'が担当します。お名前と連絡先だけでも送れます。' : (r.value === 'diag' ? 'ご相談内容に、今のホームページのURLをお書きください。' : 'まだ決まっていなくても大丈夫です。お気軽にどうぞ。');
    };
    const t = new URLSearchParams(location.search).get('topic');
    const pre = t && form.querySelector(`input[name=topic][value="${CSS.escape(t)}"]`);
    if (pre) pre.checked = true;
    form.querySelectorAll('input[name=topic]').forEach((r) => r.addEventListener('change', () => apply(r)));
    const cur = form.querySelector('input[name=topic]:checked'); if (cur) apply(cur);
  }

  // light trail (pointer devices only)
  if (!RM && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const pool = [], N = 18; let k = 0, last = 0;
    for (let i = 0; i < N; i++) { const s = d.createElement('span'); s.className = 'trail'; s.setAttribute('aria-hidden', 'true'); b.appendChild(s); pool.push(s); }
    d.querySelectorAll('[data-trail]').forEach((z) => z.addEventListener('pointermove', (e) => {
      const now = performance.now(); if (now - last < 24) return; last = now;
      const s = pool[k++ % N], cs = getComputedStyle(e.target.closest('[style*="--c"]') || z);
      s.style.setProperty('--c', cs.getPropertyValue('--c')); s.style.setProperty('--c2', cs.getPropertyValue('--c2'));
      s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
    }, { passive: true }));
  }
})();
