/* MB STORY（mbstory/）の動き。スクロールで少しずれて表示・見出し英字を1文字ずつ・波線を引く・写真の軽いパララックス。
   html に ms-js がある時だけ動く（動きを減らす設定では build.mjs の head で付けない）。starlight の sl.js とは独立 */
(() => {
  const d = document;
  if (!d.documentElement.classList.contains('ms-js') || !('IntersectionObserver' in window)) return;
  const $$ = (q) => [...d.querySelectorAll(q)];
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const t = e.target; t.classList.add('in'); io.unobserve(t);
    // 表示し終えたら ms-rv を外して、ホバーの動きを元に戻す
    if (t.classList.contains('ms-rv')) setTimeout(() => t.classList.remove('ms-rv'), 1400);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

  // 見出しの英字（.ms-h の span）を1文字ずつ
  $$('.ms-h>span').forEach((el) => {
    const e = (x) => x.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); const t = el.textContent; let n = 0;
    el.innerHTML = `<span class="ms-sr">${e(t)}</span><span aria-hidden="true">${t.split(' ').map((w) => `<span class="w">${[...w].map((c) => `<span class="ch" style="--i:${n++}">${e(c)}</span>`).join('')}</span>`).join(' ')}</span>`;
    el.classList.add('ms-chars'); io.observe(el);
  });
  // 波線を引く
  $$('.ms-wave').forEach((el) => { el.classList.add('ms-draw'); io.observe(el); });
  // カード・写真などを少しずつずらして表示
  $$('.ms-cc,.ms-art,.ms-back>a,.ms-ot>a,.ms-pages>a,.ms-body>.ms-fig,.ms-phg>.ms-fig,.ms-ab-g>*,.ms-sec .ms-range,.ms-sec .ms-btns,.ms-src').forEach((el) => {
    const sib = [...el.parentElement.children].filter((x) => x.tagName === el.tagName);
    el.style.setProperty('--d', `${(sib.indexOf(el) % 4) * 0.08}s`);
    el.classList.add('ms-rv'); io.observe(el);
  });
  $$('.ms-belt span').forEach((el, i) => el.style.setProperty('--i', i % 16));
  $$('.ms-fv2-v .ph,.ms-fv2-cv img').forEach((el, i) => el.style.setProperty('--i', i + 4));

  // 写真の軽いパララックス（トップ FV の写真・記事のアイキャッチ・号の表紙）。見えている時だけ計算する
  const px = $$('.ms-fv2-v .ph,.ms-eye,.ms-is-cv');
  if (!px.length) return;
  px.forEach((el, i) => { el._s = el.matches('.ms-fv2-v .ph') ? (i % 2 ? -1 : 1) * (0.03 + (i % 3) * 0.025) : -0.05; });
  const vis = new Set(); let busy = false;
  const po = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))) || upd());
  px.forEach((el) => po.observe(el));
  const upd = () => {
    busy = false; const h = innerHeight;
    vis.forEach((el) => { const r = el.parentElement.getBoundingClientRect(); el.style.translate = `0 ${((r.top + r.height / 2 - h / 2) * el._s).toFixed(1)}px`; });
  };
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();
