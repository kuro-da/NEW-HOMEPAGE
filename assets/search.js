// サイト内検索（自前・外部送信なし）。索引は build.mjs が作る assets/search-index.json（[パス, タイトル, カテゴリ, 説明, 見出し, 本文]）。
// ヘッダーの .hs: 入力中に候補をドロップダウン表示、Enter で search.html?q= へ。search.html（#sr）では結果一覧を表示。
(() => {
  const me = document.currentScript;
  const BASE = new URL('../', me ? me.src : location.href);
  // 本番（WordPress）では、このファイルがテーマの中（/wp-content/themes/…/site/）から読み込まれる（tools/deploy/production-files.py）。
  // そこのページは直接開けない（403）ので、リンク先は公開側の住所に直す
  const PUB = BASE.pathname.replace(/wp-content\/themes\/[^/]+\/site\/$/, ''), LIVE = PUB !== BASE.pathname;
  BASE.pathname = PUB;
  // 本番に送っていない専門サイト（production-files.py の UNPUBLISHED と同じ）は、本番の検索に出さない（404 になるため）
  const HIDE = /^sites\/(chiyo|growth-start|newsletter|work-sound|zukan)\//;
  let DATA = null, loading = null;
  // 全角半角（NFKC）・大文字小文字・カタカナ→ひらがな をそろえる
  // 記号（- ・ / . など）は無視する（wifi と Wi-Fi、e-mail と email をそろえる）
  const n1 = (c) => c.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 0x60)).replace(/[-‐‑‒–—―_・･/.,、，。'"’”]/g, '');
  const norm = (s) => n1(s || '').replace(/\s+/g, ' ');
  // 原文の位置を保ったまま正規化（ハイライト・抜粋用）
  const normMap = (s) => { let out = '', map = []; for (let i = 0; i < s.length; i++) { const n = n1(s[i]); for (let k = 0; k < n.length; k++) { out += n[k]; map.push(i); } } return { out, map }; };
  const terms = (q) => [...new Set(norm(q).split(' ').filter(Boolean))];
  // 言い換え（同じグループのことばは、どれで探しても互いに見つかる）。サイトに実際にある言い方へつなぐ
  const SYN = [
    ['複合機', 'コピー機', 'コピーき', 'ふくごうき', '複写機', 'MFP'],
    ['監視カメラ', '防犯カメラ', 'ネットワークカメラ', 'セキュリティカメラ', 'ネットワーク（監視）カメラ', 'カメラ'],
    ['Wi-Fi', '無線LAN', 'ワイファイ'],
    ['Instagram', 'インスタ', 'インスタグラム'],
    ['回線', '光回線', 'インターネット回線', 'ネット回線', 'プロバイダ'],
    ['ビジネスフォン', 'ビジネスホン', '電話機', 'PBX'],
    ['パソコン', 'PC', 'ピーシー', 'ノートパソコン'],
    ['ホームページ', 'HP', 'ウェブサイト', 'Webサイト', 'ホームページ制作', 'サイト制作'],
    ['プリンター', 'プリンタ'],
    ['トナー', 'インク', 'カートリッジ'],
    ['AI', '人工知能', '生成AI', 'ChatGPT', 'チャットGPT'],
    ['採用', '求人', '人材募集'],
    ['電気代', '電気料金', '節電', '省エネ'],
    ['カスハラ', 'カスタマーハラスメント', '通話録音'],
    ['セキュリティ', 'ウイルス', 'サイバー攻撃', '情報漏えい', '情報漏洩'],
    ['太陽光', 'ソーラー', '太陽光発電'],
    ['サイネージ', 'デジタルサイネージ', '電子看板'],
    ['オフィス家具', '家具', 'デスク', 'チェア'],
    ['オフィスデザイン', '内装', 'オフィスレイアウト', 'レイアウト'],
    ['動画', '映像', 'ムービー', 'YouTube'],
    ['エアコン', '空調'],
    ['電子黒板', 'インタラクティブホワイトボード'],
    ['リース', 'レンタル'],
    ['保守', 'メンテナンス', '修理', '故障'],
    ['kintone', 'キントーン'],
    ['補助金', '助成金'],
    ['チラシ', 'フライヤー'],
  ].map((g) => g.map(norm));
  const alts = (t) => { const out = [t]; for (const g of SYN) if (g.includes(t)) for (const w of g) if (!out.includes(w)) out.push(w); return out; };
  // 1語の点数（言い換えで当たったときは少し下げる）
  const score1 = (r, ws) => {
    let best = 0;
    ws.forEach((t, k) => {
      let s = 0;
      if (r.nt.includes(t)) s += r.nt.startsWith(t) ? 30 : 20;
      if (r.nh.includes(t)) s += 6;
      if (r.nd.includes(t)) s += 4;
      if (r.nc.includes(t)) s += 3;
      if (r.nb.includes(t)) s += 1 + Math.min(4, r.nb.split(t).length - 2);
      if (k) s *= t.length <= 3 ? 0.5 : 0.8; // 短い言い換え（カメラ など）は広く当たるので低めに
      if (s > best) best = s;
    });
    return best;
  };
  const hits = (t) => DATA.some((r) => r.nt.includes(t) || r.nh.includes(t) || r.nd.includes(t) || r.nc.includes(t) || r.nb.includes(t));
  // 1件も当たらないことばは、短くして当たる部分を探す（「監視カメラシステム」→「監視カメラ」など）。
  // 的外れを防ぐため、元のことばの半分以上の長さ（2文字以上）で、ページのタイトルか見出しにあるものだけ
  const shorten = (t) => {
    const inHead = (w) => DATA.some((r) => r.nt.includes(w) || r.nh.includes(w));
    // 先に、言い換え表のことばが中に入っていないかを見る（長いものから）
    const known = SYN.flat().filter((w) => w.length >= 2 && w !== t && t.includes(w)).sort((a, b) => b.length - a.length).find(hits);
    if (known) return [t.indexOf(known), known.length];
    for (let len = t.length - 1; len >= Math.max(2, Math.ceil(t.length / 2)); len--) for (let i = 0; i + len <= t.length; i++) { const sub = t.slice(i, i + len); if (inHead(sub)) return [i, len]; }
    return null;
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 索引の取得。失敗したら（途中で切れた・古いものが残っている など）ブラウザの保存分を使わずに取り直す
  const getIndex = (fresh) => fetch(new URL('assets/search-index.json' + (fresh ? '?t=' + Date.now() : ''), BASE), { cache: fresh ? 'reload' : 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => { if (!Array.isArray(j) || !j.length) throw new Error('empty'); return j; });
  const load = () => DATA ? Promise.resolve(DATA) : (loading = loading || getIndex().catch(() => getIndex(true)).catch((e) => { loading = null; throw e; }).then((j) => (DATA = (LIVE ? j.filter(([u]) => !HIDE.test(u)) : j).map(([u, t, c, d, h, b, th]) => ({ u, t, c, d, h, b, th: th || '', nt: norm(t), nc: norm(c), nd: norm(d), nh: norm(h), nb: norm(b) })))));
  // 戻り値は結果の配列。res.words（強調に使うことば）、res.near（言い換えた語 [元, 使った語]）、res.any（どれかの語に一致で出した）を付ける
  const search = (q) => {
    const ts = terms(q); const res = []; res.words = ts; res.near = []; res.any = false;
    if (!ts.length || !DATA) return res;
    // 表示用に、入力されたままの語（ひらがな化する前）も持っておく
    const raw = {}; for (const w of q.trim().split(/\s+/)) { const m = normMap(w); if (m.out && !raw[m.out]) raw[m.out] = { w, m }; }
    const groups = ts.map((t) => {
      let ws = alts(t);
      if (!ws.some(hits)) {
        const p = shorten(t);
        if (p) { const [i, len] = p, sub = t.slice(i, i + len), o = raw[t]; res.near.push([o ? o.w : t, o ? o.w.slice(o.m.map[i], o.m.map[i + len - 1] + 1) : sub]); ws = alts(sub); }
      }
      return ws;
    });
    res.words = [...new Set(groups.flat())];
    const run = (any) => {
      const out = [];
      for (const r of DATA) {
        let sc = 0, n = 0;
        for (const ws of groups) { const s = score1(r, ws); if (s) { sc += s; n++; } else if (!any) { n = -1; break; } }
        if (n > 0) out.push([sc + n * 10 - (r.u.startsWith('sites/') ? 1 : 0), r]);
      }
      return out.sort((a, b) => b[0] - a[0] || a[1].u.length - b[1].u.length).map((x) => x[1]);
    };
    let out = run(false);
    if (!out.length && groups.length > 1) { out = run(true); res.any = out.length > 0; }
    res.push(...out);
    return res;
  };
  // ヒカリ（app.js）の「質問を入力」から使う（2026-12-26。検索語は外部に送らない）
  window.mbSearch = { load, search: (q) => search(q).filter((r) => !/^(search|404|thanks|privacy).html$/.test(r.u)).slice(0, 5).map((r) => ({ url: new URL(r.u, BASE).href, title: r.t })) };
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
      const all = search(v), ts = all.words, top = all.slice(0, 7);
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

  // ---------- 課題（お困りごと）さがし: 検索結果の「解決の提案」と、トップの「お困りごとから探す」で使う ----------
  let SOLD = null;
  const loadSol = () => (SOLD ? Promise.resolve(SOLD) : fetch(new URL('assets/search-solutions.json', BASE), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).catch(() => []).then((j) => (SOLD = Array.isArray(j) ? j : [])));
  const U = (h) => new URL(h, BASE).href;
  const TH = (p, c, cls) => `<span class="${cls}">${p ? `<img src="${U(p)}" alt="" loading="lazy" decoding="async">` : `<i>${esc(c || 'MEDIA BRAIN')}</i>`}</span>`;
  const ask = (t) => U('contact.html' + (t ? '?topic=' + encodeURIComponent(t) : ''));
  const findSols = (all, ts, SOL) => {
    // 課題: ① 課題ページそのものが一致 → ② 一致した商品・サービスを「解決に使える」課題
    const byU = {}; SOL.forEach((s) => { byU['solutions/' + s[0] + '.html'] = s; });
    const sols = [], seen = {};
    const addS = (s) => { if (s && !seen[s[0]]) { seen[s[0]] = 1; sols.push(s); } };
    all.forEach((r) => addS(byU[r.u]));
    all.filter((r) => !byU[r.u]).slice(0, 30).forEach((r) => SOL.forEach((s) => { if (s[5].some(([h]) => h === r.u)) addS(s); }));
    // 検索語がそのまま書いてある課題を先に（課題名 > リード > 困りごと・商品名）
    const lit = (x, t) => (norm(x).indexOf(t) >= 0 ? 1 : 0);
    const sc = (q) => ts.reduce((p, t) => p + lit(q[1], t) * 6 + lit(q[2], t) * 3 + q[3].reduce((m, x) => m + lit(x, t), 0) * 2 + q[5].reduce((m, [, x]) => m + lit(x, t), 0) * 2, 0);
    sols.forEach((q, i) => { q.sc = sc(q); q.ix = i; }); sols.sort((x, y) => y.sc - x.sc || x.ix - y.ix);
    return sols;
  };
  // ---------- search.html の結果一覧 ----------
  const sr = document.getElementById('sr');
  if (sr) {
    window.mbSearchStarted = true;
    const P = new URLSearchParams(location.search), v = (P.get('q') || '').trim(), KADAI = P.get('type') === 'kadai';
    const inp = document.getElementById('sr-q'), n = document.getElementById('sr-n'), ol = document.getElementById('sr-list');
    inp.value = v;
    if (!v) { n.textContent = 'キーワードを入力して検索してください。'; inp.focus(); return; }
    document.title = `「${v}」の${KADAI ? 'お困りごと' : ''}検索結果 | 株式会社メディアブレイン`;
    n.textContent = '検索しています…';
    // 課題解決の提案用データ（assets/search-solutions.json）。無くても検索は動く
    Promise.all([load(), loadSol()]).then(([, SOL]) => {
      const all = search(v), ts = all.words, sols = findSols(all, ts, SOL);
      const note = [...all.near.map(([a, b]) => `「${esc(a)}」は見つからなかったため、「${esc(b)}」で探しました。`), all.any ? 'すべてのことばを含むページが無かったため、どれかを含むページを出しています。' : ''].filter(Boolean).join('');
      const KW = ['複合機', 'AI', 'ホームページ', '電気代', 'セキュリティ', 'パソコン', 'ビジネスフォン', '採用', 'kintone', 'オフィス家具'];
      const isSol = (r) => r.u.indexOf('solutions/') === 0;
      const PROD = /^(取扱商品|サービス|専門サイト|事業案内)$/, READ = /^(導入実績|ブログ|MB STARLIGHT|お知らせ)$/;
      const prods = all.filter((r) => !isSol(r) && PROD.test(r.c));
      const reads = all.filter((r) => !isSol(r) && READ.test(r.c));
      const rest = all.filter((r) => !isSol(r) && !PROD.test(r.c) && !READ.test(r.c));
      n.innerHTML = all.length || sols.length ? `「<b>${esc(v)}</b>」の検索結果 <b>${all.length}</b>件${note ? `<small class="sr-note">${note}</small>` : ''}`
        : `「<b>${esc(v)}</b>」に一致するページは見つかりませんでした。別のことばや、少し短いことばでお試しください。<span class="sr-kw"><small>よく探されることば</small>${KW.map((k) => `<a href="${resultsUrl(k)}">${esc(k)}</a>`).join('')}</span>`;
      const prop = (s, i) => `<article class="sp-card">
<div class="sp-top"><div class="sp-tx"><div class="sp-h"><span class="sp-no">PROPOSAL ${String(i + 1).padStart(2, '0')}</span>${s[7] ? `<span class="sp-cat">${esc(s[7])}</span>` : ''}</div>
<h3><a href="${U('solutions/' + s[0] + '.html')}">${hl(s[1], ts)}</a></h3>
<p class="sp-lead">${hl(s[2], ts)}</p></div><a class="sp-img" href="${U('solutions/' + s[0] + '.html')}" tabindex="-1" aria-hidden="true">${TH(s[8], s[7], 'sp-th')}</a></div>
<div class="sp-g">${s[3].length ? `<div class="sp-pain"><p class="sp-k">こんなお困りごとはありませんか</p><ul>${s[3].slice(0, 3).map((p) => `<li>${hl(p, ts)}</li>`).join('')}</ul></div>` : ''}${s[4].length ? `<div class="sp-steps"><p class="sp-k">解決の進め方</p><ol>${s[4].map((t, k) => `<li><b>STEP ${k + 1}</b><span>${esc(t)}</span></li>`).join('')}</ol></div>` : ''}</div>
${s[5].length ? `<div class="sp-means"><p class="sp-k">解決に使える商品・サービス</p><div>${s[5].map(([h, nm]) => `<a href="${U(h)}">${hl(nm, ts)}</a>`).join('')}</div></div>` : ''}
<div class="sp-act"><a class="sp-b1" href="${ask(s[6])}">この課題を相談する（無料）</a><a class="sp-b2" href="${U('solutions/' + s[0] + '.html')}">解決策をくわしく見る →</a></div>
</article>`;
      const card = (r) => `<li><a href="${href(r)}">${TH(r.th, r.c, 'sr-th')}<span class="hs-c">${esc(r.c)}</span><h4>${hl(r.t, ts)}</h4><p>${snip(r, ts, 70)}</p></a></li>`;
      const row = (r) => `<li><a href="${href(r)}">${TH(r.th, r.c, 'sr-th')}<span class="sr-rx"><span class="hs-c">${esc(r.c)}</span><h4>${hl(r.t, ts)}</h4><p>${snip(r, ts, 110)}</p><small>${esc(r.u)}</small></span></a></li>`;
      const more = (arr, f, k, cls) => `<ol class="${cls}">${arr.slice(0, k).map(f).join('')}</ol>` + (arr.length > k ? `<details class="sr-more"><summary>ほか ${arr.length - k} 件を見る</summary><ol class="${cls}">${arr.slice(k).map(f).join('')}</ol></details>` : '');
      if (KADAI) {
        // お困りごと検索: 課題の提案だけを出す（サイト全体の検索とは別）
        n.innerHTML = sols.length ? `「<b>${esc(v)}</b>」に関連するお困りごと <b>${sols.length}</b>件<a class="sr-alt" href="${resultsUrl(v)}">サイト全体から探す →</a>` : `「<b>${esc(v)}</b>」に合うお困りごとは見つかりませんでした。<a class="sr-alt" href="${resultsUrl(v)}">サイト全体から探す →</a>`;
        let k = '';
        if (sols.length) k += `<section class="sr-sec sr-prop" id="sr-s1"><p class="sr-en">SOLUTION</p><h2>「${esc(v)}」のお悩み、こう解決します</h2><p class="sr-sub">メディアブレインがお手伝いできる課題と、解決の進め方です。</p>${sols.slice(0, 5).map(prop).join('')}${sols.length > 5 ? `<div class="sp-more"><p class="sp-k">ほかにも関連する課題</p><ul>${sols.slice(5, 20).map((s) => `<li><a href="${U('solutions/' + s[0] + '.html')}">${TH(s[8], s[7], 'sr-th')}<span class="sr-rx">${s[7] ? `<span>${esc(s[7])}</span>` : ''}<b>${hl(s[1], ts)}</b></span></a></li>`).join('')}</ul></div>` : ''}</section>`;
        k += `<section class="sr-cta"><p class="sr-en">CONSULTATION</p><h2>${sols.length ? 'ぴったりの答えが見つからないときは' : 'お困りごとを、そのままご相談ください'}</h2><p>お悩みをそのままお聞かせください。課題を整理して、解決の進め方をご提案します。</p><div class="sp-act"><a class="sp-b1" href="${ask('')}">無料で相談する</a><a class="sp-b2" href="${U('solutions.html')}">課題の一覧を見る</a></div></section>`;
        ol.innerHTML = ''; const o0 = document.getElementById('sr-body'); if (o0) o0.remove();
        ol.insertAdjacentHTML('afterend', `<div id="sr-body">${k}</div>`);
        window.mbSearchDone = true; return;
      }
      const jump = [sols.length && ['sr-s1', '解決の提案', sols.length], prods.length && ['sr-s2', '商品・サービス', prods.length], reads.length && ['sr-s3', '事例・お役立ち情報', reads.length], rest.length && ['sr-s4', 'そのほか', rest.length]].filter(Boolean);
      let h = '';
      if (jump.length > 1) h += `<nav class="sr-jump" aria-label="検索結果の種類">${jump.map(([id, t, c]) => `<a href="#${id}">${t}<b>${c}</b></a>`).join('')}</nav>`;
      if (sols.length) h += `<section class="sr-sec sr-prop" id="sr-s1"><p class="sr-en">SOLUTION</p><h2>「${esc(v)}」のお悩み、こう解決します</h2><p class="sr-sub">メディアブレインがお手伝いできる課題と、解決の進め方です。</p>${sols.slice(0, 3).map(prop).join('')}${sols.length > 3 ? `<div class="sp-more"><p class="sp-k">ほかにも関連する課題</p><ul>${sols.slice(3, 15).map((s) => `<li><a href="${U('solutions/' + s[0] + '.html')}">${TH(s[8], s[7], 'sr-th')}<span class="sr-rx">${s[7] ? `<span>${esc(s[7])}</span>` : ''}<b>${hl(s[1], ts)}</b></span></a></li>`).join('')}</ul></div>` : ''}</section>`;
      if (prods.length) h += `<section class="sr-sec" id="sr-s2"><p class="sr-en">PRODUCTS &amp; SERVICES</p><h2>解決に使える商品・サービス</h2>${more(prods, card, 6, 'sr-grid')}</section>`;
      if (reads.length) h += `<section class="sr-sec" id="sr-s3"><p class="sr-en">CASES &amp; COLUMNS</p><h2>導入事例・お役立ち情報</h2>${more(reads, card, 6, 'sr-grid')}</section>`;
      if (rest.length) h += `<section class="sr-sec" id="sr-s4"><p class="sr-en">OTHERS</p><h2>そのほかのページ</h2>${more(rest, row, 5, 'sr-list')}</section>`;
      h += `<section class="sr-cta"><p class="sr-en">CONSULTATION</p><h2>${all.length ? 'ぴったりの答えが見つからないときは' : 'お探しの内容を、そのままご相談ください'}</h2><p>お悩みをそのままお聞かせください。課題を整理して、解決の進め方をご提案します。</p><div class="sp-act"><a class="sp-b1" href="${ask('')}">無料で相談する</a><a class="sp-b2" href="tel:055-268-2960">お電話 055-268-2960</a></div></section>`;
      ol.innerHTML = '';
      const old = document.getElementById('sr-body'); if (old) old.remove();
      ol.insertAdjacentHTML('afterend', `<div id="sr-body">${h}</div>`);
      window.mbSearchDone = true;
    }).catch(() => { window.mbSearchDone = true; n.innerHTML = '検索の準備ができませんでした。通信の状態をご確認のうえ、もう一度お試しください。<a class="sr-retry" href="' + resultsUrl(v) + '&r=' + Date.now() + '">もう一度検索する</a>'; });
  }
  const cx = document.querySelector('form.cx-q');
  if (cx) {
    const ci = cx.querySelector('input[name="q"]');
    const box = document.createElement('div'); box.className = 'cx-res'; box.setAttribute('aria-live', 'polite'); box.hidden = true; cx.after(box);
    let tm = 0, seq = 0;
    const kadaiUrl = (q) => resultsUrl(q) + '&type=kadai';
    const run = () => {
      const q = ci.value.trim(), my = ++seq;
      if (!q) { box.hidden = true; box.innerHTML = ''; return; }
      Promise.all([load(), loadSol()]).then(([, SOL]) => {
        if (my !== seq) return;
        const all = search(q), ts = all.words, sols = findSols(all, ts, SOL);
        box.hidden = false;
        box.innerHTML = sols.length ? `<p class="cx-rh">「${esc(q)}」に関連するお困りごと <b>${sols.length}</b>件</p><ul>${sols.slice(0, 6).map((s) => `<li><a href="${U('solutions/' + s[0] + '.html')}">${TH(s[8], s[7], 'sr-th')}<span class="sr-rx">${s[7] ? `<small>${esc(s[7])}</small>` : ''}<b>${hl(s[1], ts)}</b></span></a></li>`).join('')}</ul><p class="cx-rm"><a href="${kadaiUrl(q)}">解決の進め方もあわせて見る（${sols.length}件）→</a></p>`
          : `<p class="cx-rh">「${esc(q)}」に合うお困りごとは見つかりませんでした。ことばを変えるか、<a href="${resultsUrl(q)}">サイト全体から探す</a>／<a href="${ask('')}">そのまま相談する</a></p>`;
      }).catch(() => {});
    };
    ci.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 180); });
    cx.addEventListener('submit', (e) => { e.preventDefault(); if (ci.value.trim()) location.href = kadaiUrl(ci.value); });
  }
})();
