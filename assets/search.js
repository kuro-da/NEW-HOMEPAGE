// サイト内検索（自前・外部送信なし）。索引は build.mjs が作る assets/search-index.json（[パス, タイトル, カテゴリ, 説明, 見出し, 本文]）。
// ヘッダーの .hs: 入力中に候補をドロップダウン表示、Enter で search.html?q= へ。search.html（#sr）では結果一覧を表示。
(() => {
  const me = document.currentScript;
  const BASE = new URL('../', me ? me.src : location.href);
  let DATA = null, loading = null;
  // 全角半角（NFKC）・大文字小文字・カタカナ→ひらがな をそろえる
  const n1 = (c) => c.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 0x60));
  const norm = (s) => n1(s || '').replace(/\s+/g, ' ');
  // 原文の位置を保ったまま正規化（ハイライト・抜粋用）
  const normMap = (s) => { let out = '', map = []; for (let i = 0; i < s.length; i++) { const n = n1(s[i]); for (let k = 0; k < n.length; k++) { out += n[k]; map.push(i); } } return { out, map }; };
  const terms = (q) => [...new Set(norm(q).split(' ').filter(Boolean))];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const load = () => DATA ? Promise.resolve(DATA) : (loading ||= fetch(new URL('assets/search-index.json', BASE)).then((r) => r.json()).then((j) => (DATA = j.map(([u, t, c, d, h, b]) => ({ u, t, c, d, h, b, nt: norm(t), nc: norm(c), nd: norm(d), nh: norm(h), nb: norm(b) })))));
  const search = (q) => {
    const ts = terms(q); if (!ts.length || !DATA) return [];
    const res = [];
    for (const r of DATA) {
      let sc = 0, ok = true;
      for (const t of ts) {
        let s = 0;
        if (r.nt.includes(t)) s += r.nt.startsWith(t) ? 30 : 20;
        if (r.nh.includes(t)) s += 6;
        if (r.nd.includes(t)) s += 4;
        if (r.nc.includes(t)) s += 3;
        if (r.nb.includes(t)) s += 1 + Math.min(4, r.nb.split(t).length - 2);
        if (!s) { ok = false; break; }
        sc += s;
      }
      if (ok) res.push([sc - (r.u.startsWith('sites/') ? 1 : 0), r]);
    }
    return res.sort((a, b) => b[0] - a[0] || a[1].u.length - b[1].u.length).map((x) => x[1]);
  };
  // 文字列の一致部分を <mark> で強調
  const hl = (s, ts) => {
    const { out, map } = normMap(s); const on = new Array(s.length).fill(false);
    for (const t of ts) { let i = out.indexOf(t); while (i >= 0) { for (let k = i; k < i + t.length; k++) on[map[k]] = true; i = out.indexOf(t, i + t.length); } }
    let h = '', open = false;
    for (let i = 0; i < s.length; i++) { if (on[i] !== open) { h += on[i] ? '<mark>' : '</mark>'; open = on[i]; } h += esc(s[i]); }
    return h + (open ? '</mark>' : '');
  };
  // 本文の該当部分の抜粋（なければ説明）
  const snip = (r, ts, len) => {
    for (const src of [r.b, r.d, r.h]) {
      if (!src) continue;
      const { out, map } = normMap(src);
      for (const t of ts) { const i = out.indexOf(t); if (i >= 0) { const p = map[i], a = Math.max(0, p - Math.floor(len / 3)); return (a ? '…' : '') + hl(src.slice(a, a + len), ts) + (a + len < src.length ? '…' : ''); } }
    }
    const s = r.d || r.b; return esc(s.slice(0, len)) + (s.length > len ? '…' : '');
  };
  const href = (r) => new URL(r.u, BASE).href;
  const resultsUrl = (q) => new URL('search.html?q=' + encodeURIComponent(q.trim()), BASE).href;

  // ---------- ヘッダーの検索 ----------
  const form = document.querySelector('header .hs');
  if (form) {
    const tg = form.querySelector('.hs-tg'), q = form.querySelector('.hs-q'), list = form.querySelector('.hs-list');
    let items = [], act = -1, tm;
    const setOpen = (o) => { form.classList.toggle('open', o); tg.setAttribute('aria-expanded', o); tg.setAttribute('aria-label', o ? 'サイト内検索を閉じる' : 'サイト内検索を開く'); if (o) { load(); setTimeout(() => q.focus(), 30); } else close(); };
    const close = () => { list.hidden = true; list.innerHTML = ''; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); items = []; act = -1; };
    const mark = (i) => { act = i; items.forEach((el, k) => el.setAttribute('aria-selected', k === i)); if (i >= 0) { q.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); } else q.removeAttribute('aria-activedescendant'); };
    const render = () => {
      const v = q.value.trim(); if (!v) return close();
      const ts = terms(v), all = search(v), top = all.slice(0, 7);
      list.innerHTML = top.map((r, i) => `<li role="option" id="hs-o${i}" aria-selected="false"><a href="${href(r)}" tabindex="-1"><span class="hs-c">${esc(r.c)}</span><b>${hl(r.t, ts)}</b><small>${snip(r, ts, 54)}</small></a></li>`).join('')
        + `<li role="option" id="hs-o${top.length}" class="hs-all" aria-selected="false"><a href="${resultsUrl(v)}" tabindex="-1">${all.length ? `「${esc(v)}」の検索結果をすべて見る（${all.length}件）` : `「${esc(v)}」に一致するページは見つかりませんでした`}</a></li>`;
      items = [...list.children]; list.hidden = false; q.setAttribute('aria-expanded', 'true'); act = -1;
    };
    tg.addEventListener('click', () => setOpen(!form.classList.contains('open')));
    q.addEventListener('focus', () => load().then(() => q.value.trim() && render()));
    q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => load().then(render), 80); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!items.length) return; e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; let x = act + d; if (x >= items.length) x = -1; else if (x < -1) x = items.length - 1; mark(x); }
      else if (e.key === 'Enter') { e.preventDefault(); if (act >= 0) location.href = items[act].querySelector('a').href; else if (q.value.trim()) location.href = resultsUrl(q.value); }
      else if (e.key === 'Escape') { if (!list.hidden) close(); else if (form.classList.contains('open')) { setOpen(false); tg.focus(); } }
    });
    list.addEventListener('mousedown', (e) => e.preventDefault());
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) { close(); if (getComputedStyle(tg).display !== 'none') setOpen(false); } });
    form.addEventListener('submit', (e) => { e.preventDefault(); if (q.value.trim()) location.href = resultsUrl(q.value); });
  }

  // ---------- search.html の結果一覧 ----------
  const sr = document.getElementById('sr');
  if (sr) {
    const v = (new URLSearchParams(location.search).get('q') || '').trim();
    const inp = document.getElementById('sr-q'), n = document.getElementById('sr-n'), ol = document.getElementById('sr-list');
    inp.value = v;
    if (!v) { n.textContent = 'キーワードを入力して検索してください。'; inp.focus(); return; }
    document.title = `「${v}」の検索結果 | 株式会社メディアブレイン`;
    n.textContent = '検索しています…';
    load().then(() => {
      const ts = terms(v), all = search(v);
      n.innerHTML = all.length ? `「<b>${esc(v)}</b>」の検索結果 <b>${all.length}</b>件` : `「<b>${esc(v)}</b>」に一致するページは見つかりませんでした。別のキーワードや、少し短いことばでお試しください。`;
      ol.innerHTML = all.map((r) => `<li><a href="${href(r)}"><span class="hs-c">${esc(r.c)}</span><h2>${hl(r.t, ts)}</h2><p>${snip(r, ts, 120)}</p><small>${esc(r.u)}</small></a></li>`).join('');
    }).catch(() => { n.textContent = '検索の準備ができませんでした。時間をおいてもう一度お試しください。'; });
  }
})();
