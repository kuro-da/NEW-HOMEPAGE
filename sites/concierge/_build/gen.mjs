// MBコンシェル(sites/concierge/)の全ページを生成する。
// 実行: リポジトリのルートで `node sites/concierge/_build/gen.mjs`
// 元の WordPress コピー(コミット a108657 の時点)から実績・記事本文を読み出し、共通のヘッダー・フッター・CSS・JS で組み直す。
// 共通 CSS/JS: sites/concierge/common/mbc.css, mbc.js(このスクリプトが書き出す)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const BASE = path.join(ROOT, 'sites/concierge');
const SRC_REV = 'a108657';
const orig = (p) => execFileSync('git', ['show', `${SRC_REV}:sites/concierge/${p}`], { cwd: ROOT, maxBuffer: 1 << 26 }).toString();
const mainOf = (s) => (s.match(/<main[\s\S]*?<\/main>/) || [''])[0];
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const enc = (dir) => dir.split('/').map(encodeURIComponent).join('/');

const TEL = '055-268-2960', FAX = '055-268-2961', HOURS = '9:00-18:00(土日・祝日除く)';

// ---------- 案内役 ----------
const G = {
  homepage: { img: 19, name: 'アカネ', en: 'HOMEPAGE', c: '#E2412F', c2: '#F2B544', svc: 'ホームページ制作', short: 'HP制作', page: 'service/homepage/', role: '大きな筆で、会社の顔を描く担当', hello: 'ホームページのご相談は、わたしアカネが受け付けます。' },
  analytics: { img: 13, name: 'ミオ', en: 'ANALYTICS', c: '#1FA79E', c2: '#9FE7D8', svc: '解析・改善(SEO・AI検索)', short: '解析・改善', page: 'service/analytics/', role: '地図と虫めがねで、サイトの現在地を調べる担当', hello: '「アクセスはあるのに問い合わせが来ない」は、わたしミオが調べます。' },
  netshop: { img: 14, name: 'ゴウ', en: 'NET SHOP', c: '#D19A2A', c2: '#F6D77A', svc: 'ネットショップ構築・運用', short: 'ネットショップ', page: 'service/netshop/', role: 'そろばん片手に、売れる仕組みを考える担当', hello: 'ネットで売りたい、をかたちにします。ネットショップの相談はゴウへ。' },
  marketing: { img: 17, name: 'カイ', en: 'MARKETING', c: '#3F8E4A', c2: '#B9E08A', svc: 'Web集客(マップ・SNS・LINE)', short: 'Web集客', page: 'service/marketing/', role: '羅針盤で、進む方向を決める担当', hello: '何から始めればいいか迷ったら、わたしカイと方向を決めましょう。' },
  system: { img: 15, name: 'ソウ', en: 'SYSTEM', c: '#2E5FAE', c2: '#9CC0F5', svc: '業務のシステム化・保守', short: 'システム・保守', page: 'service/system/', role: '扇子ひとつで、裏側を涼しく整える担当', hello: '予約や受付の手間、保守やセキュリティの不安は、ソウにお任せください。' },
  dtp: { img: 16, name: 'シオン', en: 'DTP', c: '#8B5CC9', c2: '#D6BDF7', svc: '名刺・封筒・チラシ(DTP)', short: 'DTP制作', page: 'service/dtp/', role: '手紙とランタンで、紙のツールを届ける担当', hello: '名刺・封筒・チラシも、ホームページと同じトーンでそろえます。シオンへどうぞ。' },
};
const GK = Object.keys(G);
const RED = { c: '#DB1D16', c2: '#F2B544' };

// ---------- 共通部品 ----------
const nav = [
  ['index.html', 'ホーム'],
  ['service/index.html', 'サービス', [['service/index.html', 'サービス一覧'], ...GK.map((k) => [G[k].page + 'index.html', G[k].svc]), ['service/dtp/business-card/index.html', '名刺制作'], ['service/dtp/envelope/index.html', '封筒制作']]],
  ['works/index.html', '制作実績', [['works/index.html', '制作実績トップ'], ['web/index.html', 'ホームページ制作実績'], ['dtp/index.html', 'DTP制作実績']]],
  ['blog/index.html', 'お役立ち情報'],
  ['company/index.html', '運営会社'],
];

const header = (R, cur) => `<a class="skip" href="#main">本文へ移動</a>
<header class="hd" id="hd">
<a class="logo" href="${R}index.html"><img src="${R}assets/wp-content/uploads/2018/08/logo.jpg" alt="" width="36" height="36">MBコンシェル</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="gnav" aria-label="メニューを開く"><span></span><span></span></button>
<nav class="gnav" id="gnav" aria-label="メインメニュー"><ul class="gnav-l">
${nav.map(([h, t, sub]) => {
  const on = cur === h || (sub && sub.some(([s]) => s === cur));
  return `<li${sub ? ' class="has-sub"' : ''}><a href="${R}${h}"${on ? ' aria-current="page"' : ''}>${t}${sub ? '<i aria-hidden="true">▾</i>' : ''}</a>${sub ? `<ul class="sub">${sub.map(([s, st]) => `<li><a href="${R}${s}"${cur === s ? ' aria-current="page"' : ''}>${st}</a></li>`).join('')}</ul>` : ''}</li>`;
}).join('\n')}
</ul>
<div class="gnav-cta"><a class="tel-link" href="tel:${TEL.replace(/-/g, '')}">TEL ${TEL}</a><a class="cta" href="${R}contact/index.html">無料で相談する</a></div>
</nav>
</header>`;

const footer = (R) => `<section class="sol"><p class="sol-t">メディアブレインの課題解決</p><p><a href="${R}../../solutions/no-inquiry.html">HPから問い合わせが来ない</a> <a href="${R}../../solutions/hiring.html">採用・定着</a> <a href="${R}../../web.html">売れるHP</a> <a href="${R}../../inner-branding.html">インナーブランディング</a> <a href="${R}../../solutions.html">すべての課題を見る</a></p></section>
<footer class="ft">
<div class="wrap">
<div class="ft-cta"><p>ホームページ・ネットショップ・集客・システム・印刷物のこと、まとめてご相談ください。</p><div><a class="btn red" href="${R}contact/index.html">無料で相談する <span aria-hidden="true">→</span></a><a class="btn ghost" href="tel:${TEL.replace(/-/g, '')}">TEL ${TEL}</a></div><small>受付時間 ${HOURS}</small></div>
<div class="ft-grid">
<div><a class="logo" href="${R}index.html"><img src="${R}assets/wp-content/uploads/2018/08/logo.jpg" alt="" width="36" height="36" loading="lazy">MBコンシェル</a><p>山梨を中心に、ホームページ制作・ネットショップ・Web集客・業務のシステム化・DTP制作をお手伝いしています。</p>
<ul class="sns"><li><a href="https://twitter.com/mb_renecs" target="_blank" rel="noopener">X</a></li><li><a href="https://www.facebook.com/%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE%E3%83%A1%E3%83%87%E3%82%A3%E3%82%A2%E3%83%96%E3%83%AC%E3%82%A4%E3%83%B3-355346304531060/" target="_blank" rel="noopener">Facebook</a></li><li><a href="https://www.youtube.com/channel/UCflxncX5TEt5ttzU-7Cg0mg" target="_blank" rel="noopener">YouTube</a></li></ul></div>
<div><h3>SERVICE</h3><ul><li><a href="${R}service/index.html">サービス一覧</a></li>${GK.map((k) => `<li><a href="${R}${G[k].page}index.html">${G[k].svc}</a></li>`).join('')}</ul></div>
<div><h3>CONTENTS</h3><ul><li><a href="${R}index.html">ホーム</a></li><li><a href="${R}works/index.html">制作実績</a></li><li><a href="${R}web/index.html">ホームページ制作実績</a></li><li><a href="${R}dtp/index.html">DTP制作実績</a></li><li><a href="${R}blog/index.html">お役立ち情報</a></li><li><a href="${R}company/index.html">運営会社</a></li><li><a href="${R}contact/index.html">お問い合わせ</a></li></ul></div>
<div class="co"><h3>COMPANY</h3><p>運営会社</p><a href="${R}../../index.html"><img src="${R}assets/wp-content/uploads/2018/08/bnr_media05-300x161-300x161.jpg" alt="株式会社メディアブレイン" width="300" height="161" loading="lazy"></a><ul data-mb-link><li><a href="${R}../../solutions.html">メディアブレインで課題から探す</a></li><li><a href="${R}../../products.html">取り扱い商品・サービス</a></li></ul></div>
</div>
<p class="copy"><span>Copyright © MBコンシェル all right Reserved.</span><a href="#top">PAGE TOP ↑</a></p>
</div>
</footer>
<div class="fcta" id="fcta" aria-label="お問い合わせ"><a class="fcta-tel" href="tel:${TEL.replace(/-/g, '')}"><span aria-hidden="true">☎</span>電話する</a><a class="fcta-main" href="${R}contact/index.html"><span class="fcta-av" aria-hidden="true">${['homepage', 'marketing', 'dtp'].map((k) => `<img src="${R}chara/${G[k].img}-800.webp" alt="" width="28" height="28" loading="lazy">`).join('')}</span>無料で相談する</a></div>`;

const page = ({ file, title, desc, cur, theme = RED, body, hero = '' }) => {
  const depth = file.split('/').length - 1;
  const R = '../'.repeat(depth);
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:locale" content="ja_JP">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:site_name" content="MBコンシェル">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${R}chara/18-1600.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}assets/wp-content/uploads/2018/08/logo.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,700;0,900;1,900&family=Noto+Sans+JP:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R}common/mbc.css">${hero}
</head>
<body class="no-js" id="top" style="--c:${theme.c};--c2:${theme.c2}">
${header(R, cur)}
<main id="main">
${body(R)}
</main>
${footer(R)}
<script src="${R}common/mbc.js" defer></script>
<script src="${R}../../assets/site-form.js" defer></script>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(path.join(BASE, file)), { recursive: true });
  fs.writeFileSync(path.join(BASE, file), html);
  written.push(file);
};
const written = [];

const btns = (R, k, topic) => `<div class="cta-row"><a class="btn red" href="${R}contact/index.html?topic=${topic || k || 'other'}">無料で相談する <span aria-hidden="true">→</span></a><a class="btn line" href="tel:${TEL.replace(/-/g, '')}">電話で相談 ${TEL}</a></div>`;

// 案内役からの相談ブロック(各ページ末)
const askGuide = (R, k, text) => {
  const g = G[k];
  return `<section class="ask" style="--c:${g.c};--c2:${g.c2}" data-trail><div class="wrap ask-in">
<div class="ask-fig rv"><img src="${R}chara/${g.img}-800.webp" alt="${g.svc}の案内役「${g.name}」" width="800" height="800" loading="lazy"></div>
<div class="ask-tx rv" style="--i:1"><p class="ask-en">CONSULT / ${g.en}</p><h2>${g.hello}</h2><p>${text || 'まだ内容が固まっていなくても大丈夫です。今の状況を伺って、何から始めるとよいかを一緒に整理します。'}</p>
<div class="cta-row"><a class="btn red" href="${R}contact/index.html?topic=${k}">${g.name}に相談する(無料) <span aria-hidden="true">→</span></a><a class="btn ghost" href="tel:${TEL.replace(/-/g, '')}">TEL ${TEL}</a></div><small>受付時間 ${HOURS}</small></div>
</div></section>`;
};

// 下層ページのヒーロー
const pHero = (R, { en, ja, lead, k, crumbs, img, cta = true, topic }) => {
  const g = k ? G[k] : null;
  const pic = img || (g ? `${R}chara/${g.img}-800.webp` : '');
  return `<section class="ph" data-trail>
<div class="ph-giant" aria-hidden="true">${en} — ${en} — </div>
<div class="wrap ph-in">
<div class="ph-tx">
<nav class="crumb" aria-label="パンくずリスト"><a href="${R}index.html">ホーム</a>${crumbs.map(([h, t]) => h ? ` / <a href="${R}${h}">${t}</a>` : ` / <span>${t}</span>`).join('')}</nav>
<p class="ph-en">${en}</p>
<h1>${ja}</h1>
${lead ? `<p class="ph-lead">${lead}</p>` : ''}
${cta ? `<div class="cta-row"><a class="btn red" href="${R}contact/index.html?topic=${topic || k || 'other'}">無料で相談する <span aria-hidden="true">→</span></a>${g ? `<a class="btn ghost" href="#ask">${g.name}に聞く</a>` : ''}</div>` : ''}
</div>
${pic ? `<figure class="ph-fig${g ? '' : ' wide'}"><img src="${pic}" alt="${g ? `${g.svc}の案内役「${g.name}」` : ''}" width="800" height="${g ? 800 : 500}">${g ? `<figcaption><b>${g.name}</b><span>${g.role}</span></figcaption>` : ''}</figure>` : ''}
</div>
</section>`;
};

const sh = (en, ja, p) => `<div class="sh"><h2><span class="sh-en rv">${en}</span><span class="sh-ja">${ja}</span></h2>${p ? `<p class="rv" style="--i:1">${p}</p>` : ''}</div>`;

// ---------- 元データの読み出し ----------
const parseArchive = (file) => {
  const m = mainOf(orig(file));
  return [...m.matchAll(/<article><a href="([^"]*)">\s*<figure><img src="([^"]*)" alt="([^"]*)">[\s\S]*?<\/figure>\s*<\/a>\s*<dl>([\s\S]*?)<\/dl>\s*<\/article>/g)].map(([, href, img, alt, dl]) => {
    const title = strip((dl.match(/<h3>([\s\S]*?)<\/h3>/) || [, alt])[1]);
    const url = (dl.match(/<span>URL：<\/span><a href="([^"]*)"/) || [])[1] || '';
    const field = (k) => strip((dl.match(new RegExp(`<span>${k}：<\\/span>([\\s\\S]*?)<\\/dd>`)) || [, ''])[1]);
    const tags = [...dl.matchAll(/<li>\s*([^<]*?)\s*<\/li>/g)].map((x) => x[1].trim()).filter(Boolean);
    const plain = [...dl.matchAll(/<dd>([^<]+)<\/dd>/g)].map((x) => strip(x[1])).filter(Boolean);
    return { href, img, alt, title, url, kind: field('制作'), scope: field('区分'), tags, plain };
  });
};

const POSTS = [
  ['figma-jamboard-～概要と使用例～', 'homepage'],
  ['無料で使えるpdf編集ツールを紹介', 'analytics'],
  ['知識だけではわからない。pcの不具合対応について', 'system'],
  ['【ご報告】robo-pat製品の資格を取得しました！', 'system'],
  ['ネットショップと量販店について', 'netshop'],
  ['itの壁', 'marketing'],
  ['これからのインターネットについて', 'marketing'],
  ['ホームページの更新ができない方へ', 'system'],
  ['プログラミングの義務教育化について', 'analytics'],
  ['デジタルブックは作れる！', 'dtp'],
].map(([dir, k]) => {
  const s = mainOf(orig(dir + '/index.html'));
  const title = strip((s.match(/<h1 class="entry-title">([\s\S]*?)<\/h1>/) || [])[1] || dir);
  const date = (s.match(/datetime="([\d-]+)"/) || [])[1] || '';
  const catRaw = strip((s.match(/fa-clone"><\/i><a[^>]*>([^<]*)<\/a>/) || [, ''])[1]);
  const cat = catRaw === '未分類' ? 'お知らせ' : catRaw;
  const thumb = ((s.match(/<div class="article-thumbnail">\s*<img[^>]*src="([^"]*)"/) || [])[1] || '').replace(/^\.\.\//, '');
  const a = s.indexOf('<section class="article-body">');
  const e = s.lastIndexOf('</section>', s.indexOf('</article>'));
  let body = s.slice(a + '<section class="article-body">'.length, e).replace(/<aside class="share-btn">[\s\S]*?<\/aside>/, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  const excerpt = strip(body).slice(0, 60);
  return { dir, k, title, date, cat, thumb, body, excerpt, href: enc(dir) + '/index.html' };
});
const fmt = (d) => d.replace(/-/g, '.').replace(/\.(\d)(?=\.|$)/g, '.0$1');

const webWorks = parseArchive('web/index.html');
const dtpWorks = parseArchive('dtp/index.html');
const NEW_POSTS = [['security-basics', '中小企業のサイバーセキュリティ、何から始める？まず押さえたい基本'], ['office-trouble-prepare', 'コピー機・電話・パソコンが止まったとき、慌てないための備え'], ['print-cost-check', '印刷・コピーのコストを見直す前に、確認したい5つのこと']];

// ---------- サービス内容(書き直し 2026-10-14。既存の MB サービス記述と矛盾しない範囲) ----------
const SV = {
  homepage: {
    lead: 'お客さまも求職者も、まずスマホで会社を調べます。「見つけてもらえる」「読んでもらえる」「問い合わせしやすい」ホームページを、目的から逆算してつくります。',
    pains: ['スマホで見ると文字が小さく、読みにくい', '問い合わせボタンが見つけにくい', '何年も更新が止まり、情報が古いまま', '採用ページがなく、求人の応募が少ない', '自分たちで更新できない'],
    what: [['目的と目標から設計', '「月に何件の問い合わせ・応募がほしいか」を最初に決め、必要なページと導線を設計します。'], ['スマホ前提のデザイン', 'パソコン・スマホ・タブレットのどれで見ても読みやすい、レスポンシブデザインでつくります。'], ['原稿づくりからお手伝い', '担当者が直接お話を伺い、事業の強みを言葉にします。文章が苦手でも大丈夫です。'], ['自分で更新できる', 'WordPress で制作するので、お知らせやブログはご自身で更新できます。'], ['採用ページ・LP', '求職者が知りたい情報をまとめた採用ページや、1つのサービスを伝えるLPもつくれます。'], ['AI検索にも伝わる情報整理', 'ChatGPT や Google の AI による要約は、ホームページの情報をもとに答えます。会社やサービスの情報を正しく、わかりやすく整えます。']],
    tags: ['企業サイト', '採用ページ', 'LP', 'WordPress', 'レスポンシブ', 'リニューアル'],
  },
  analytics: {
    lead: 'つくったあとが本番です。アクセス解析で「どこから来て、どこで離れているか」を確かめ、問い合わせにつながるホームページへ少しずつ改善します。',
    pains: ['アクセスはあるのに、問い合わせにつながらない', 'どのページが読まれているのか、わからない', '会社名やサービス名で検索しても見つからない', 'AI検索でどう紹介されているか気になる', 'リニューアルすべきか、直せばよいのか判断できない'],
    what: [['アクセス解析', 'どのページが読まれ、どこで離れているかを確認します。数字をもとに、直す場所の優先順位を決めます。'], ['検索で見つけてもらう(SEO)', 'お客さまが検索する言葉を調べ、ページの内容と見出しを整えます。'], ['AI検索への対応', '会社概要・サービス・料金の考え方・よくある質問など、AIが参照しやすい情報を整えます。'], ['導線の改善', '問い合わせボタンの位置や文言、フォームの入力項目など、問い合わせまでの道のりを見直します。'], ['定期レポートと打ち合わせ', 'アクセスの変化と次にやることを、わかりやすくまとめてお伝えします。']],
    tags: ['アクセス解析', 'SEO', 'AI検索', '改善提案', 'レポート'],
  },
  netshop: {
    lead: '店頭の商品を、ネットでも買えるように。ネットショップの立ち上げから、商品ページの見せ方、日々の運用まで一緒に考えます。',
    pains: ['お店の商品をネットでも売りたい', 'ショップはあるが、売上が伸びない', 'スマホで買い物しにくい', '商品登録や受注の作業に手が回らない', 'SNSやお店からショップへの流れがない'],
    what: [['ネットショップの構築', '扱う商品や運用の体制に合わせて、無理なく続けられるショップをつくります。'], ['商品ページの見せ方', '手に取れないからこそ、写真と説明文が大切です。伝わる見せ方をご提案します。'], ['スマホで買いやすく', 'カートまでの流れや入力項目を見直し、スマホでも迷わず買えるようにします。'], ['運用のご相談', '商品登録・受注・在庫など、日々の作業の進め方も一緒に整えます。'], ['お店・SNSとつなぐ', '店頭のPOPやチラシ、SNS、LINE公式アカウントからショップへ案内する流れをつくります。']],
    tags: ['ECサイト', '商品ページ', 'スマホ対応', '運用サポート'],
    works: 'さおり皮ふ科クリニック オンラインショップ の制作を担当しました。',
  },
  marketing: {
    lead: 'ホームページだけでなく、地図アプリ・SNS・LINE も、お客さまとの入口です。それぞれの役割を決めて、無理なく続く集客の仕組みをつくります。',
    pains: ['地図アプリで検索しても出てこない、情報が古い', 'SNSを始めたが、続かない', '一度来たお客さまが、リピートにつながらない', '何から手をつければいいかわからない', 'ホームページ・SNS・チラシの内容がバラバラ'],
    what: [['Googleビジネスプロフィールの整備', 'Googleマップに表示されるお店や会社の情報、写真、営業時間を整えます。'], ['SNS・ショート動画のご相談', '写真やショート動画で、お店や会社の魅力を発信する方法を一緒に考えます。'], ['LINE公式アカウント', 'お知らせやクーポンで、また来たくなる仕組みをつくります。'], ['入口の役割分担', 'ホームページ・SNS・チラシ・名刺の役割を決め、どこから来ても問い合わせにつながるようにします。'], ['ブランディング', '会社の考え方や強みを言葉とデザインにして、すべての発信のトーンをそろえます。']],
    tags: ['Googleマップ', 'SNS', 'ショート動画', 'LINE公式アカウント', 'ブランディング'],
    more: [['../../sites/growth-lab/index.html', 'お店のデジタル活用は Growth Lab へ'], ['../../web.html', 'メディアブレインの「売れるHP」']],
  },
  system: {
    lead: '電話と紙の予約受付、Excel の顧客管理、ホームページの保守。毎日の「手間」と「不安」を、システム化と保守で軽くします。',
    pains: ['予約や受付を、電話と紙で管理している', 'Excel での管理が限界になってきた', 'ホームページの保守・セキュリティが心配', '生成AIを業務に使いたいが、何から始めればいいかわからない', 'パソコンやネットワークの不調で、仕事が止まる'],
    what: [['予約・受付・顧客管理のシステム化', '業務に合わせて、予約や問い合わせ、顧客情報をまとめて管理できる仕組みをつくります。kintone の導入支援も行っています。'], ['生成AI・RPAで業務を効率化', '毎日のくり返し作業を、AIを活用した業務支援アプリやRPAで減らします。'], ['ホームページの保守・更新', 'サーバー・ドメインの管理、更新作業、不具合への対応をまとめてお任せいただけます。'], ['セキュリティ対策', 'サイトの更新漏れや社内ネットワークの対策など、中小企業が押さえたい基本から整えます。'], ['パソコン・ネットワークのIT相談', 'OA機器・ICTを扱うメディアブレインなので、社内のIT環境までまとめて見られます。']],
    tags: ['予約システム', 'kintone', '生成AI', 'RPA', '保守', 'セキュリティ'],
    more: [['../../sites/kintone/index.html', 'kintone 導入支援'], ['../../blog/security-basics.html', 'コラム: サイバーセキュリティ、何から始める？']],
  },
  dtp: {
    lead: '名刺・封筒・チラシ・パンフレットは、お客さまが手に取る「会社の顔」です。ホームページと同じトーンでそろえると、どこで会社に触れても同じ印象が伝わります。',
    pains: ['名刺・封筒・ホームページのデザインがバラバラ', '会社案内やパンフレットが古いまま', 'チラシをつくっても反応がわからない', '印刷物からホームページやLINEへつなげたい'],
    what: [['名刺制作', 'はじめての名刺づくりから、デザインの変更まで。会社の印象がそろう名刺をつくります。'], ['封筒制作', '長3・長3窓付き・角2など、用途に合わせてご提案します。'], ['チラシ・パンフレット・会社案内', 'チラシ、中綴じのパンフレット、折りパンフレットなど、目的に合わせて企画からお手伝いします。'], ['ポスター・懸垂幕', '店頭やイベントで目に留まる、大きなサイズの印刷物も承ります。'], ['QRコードでWebへ', '印刷物からホームページ・LINE公式アカウント・ネットショップへ案内し、反応を確かめられるようにします。']],
    tags: ['名刺', '封筒', 'チラシ', 'パンフレット', 'ポスター'],
  },
};

const FLOW = [['無料相談・HP無料診断', '今の状況やお悩みを伺います。ホームページがある場合は、集客・採用・スマホ対応の3つの観点で診断します。'], ['ヒアリング', '目的、ほしい問い合わせ・応募の件数、ご予算、スケジュールを伺い、構成とお見積りをご提案します。'], ['制作', '確認を取りながら、原稿・デザイン・構築を進めます。途中の画面を見ながら一緒に決めていきます。'], ['公開', 'デザインや文章に間違いがないことを確かめてから公開します。'], ['運用・改善', 'アクセス解析で効果を確かめ、更新と改善の提案を続けます。']];
const FAQ = [
  ['料金はいくらですか？', 'ページ数や機能、公開後の更新をどこまでお任せいただくかによって変わるため、ご要望に合わせてお見積りします。まずは無料診断・ご相談で、目的とご予算をお聞かせください。'],
  ['どれくらいの期間でできますか？', 'ページ数や原稿・写真の準備状況によって変わります。ヒアリングの際に、公開までのスケジュールをご提案します。'],
  ['原稿や写真が用意できていなくても大丈夫ですか？', '大丈夫です。ヒアリングをもとに、原稿づくりからお手伝いします。写真の用意の仕方もご相談ください。'],
  ['公開後の更新は、自分たちでできますか？', 'WordPress で制作するので、お知らせやブログはご自身で更新できます。更新をまとめて任せたい場合も、ご相談ください。'],
  ['今のホームページを活かしてリニューアルできますか？', 'できます。今のサイトの良いところは残し、問い合わせや応募につながりにくい部分から見直します。'],
  ['名刺やチラシだけの依頼もできますか？', 'はい。名刺・封筒・チラシ・パンフレットなど、印刷物だけのご依頼も承ります。'],
];
const PAINS = [
  ['ホームページから問い合わせが来ない', 'analytics'], ['スマホで見にくい・古いまま', 'homepage'], ['採用ページがほしい', 'homepage'], ['ネットで商品を売りたい', 'netshop'],
  ['地図アプリやSNSで見つけてもらいたい', 'marketing'], ['リピーターを増やしたい', 'marketing'], ['予約や受付の手間を減らしたい', 'system'], ['保守・セキュリティが心配', 'system'],
  ['名刺・封筒・チラシをそろえたい', 'dtp'], ['何から始めればいいかわからない', 'diag'],
];

const flowSec = () => `<section class="sec flow"><div class="wrap">${sh('FLOW', 'ご相談から公開まで', '最初のご相談とHP無料診断は無料です。公開してからがスタート。効果を確かめながら育てていきます。')}
<ol>${FLOW.map(([h, p], i) => `<li class="rv" style="--i:${i}"><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`;
const faqSec = (R) => `<section class="sec faq"><div class="wrap narrow">${sh('FAQ', 'よくあるご質問')}
${FAQ.map(([q, a]) => `<details class="rv"><summary>${q}</summary><p>${a}</p></details>`).join('')}
<p class="center">${btns(R, null, 'other')}</p></div></section>`;
const painPick = (R) => `<section class="sec pick" id="pick"><div class="wrap">${sh('ISSUES', 'お悩みから選ぶ', 'あてはまるものを選ぶと、担当の案内役とご相談の入口が開きます。')}
<ul class="pick-l">${PAINS.map(([t, k], i) => { const g = G[k]; const href = g ? `${R}${g.page}index.html` : `${R}contact/index.html?topic=diag`; return `<li class="rv" style="--i:${i % 4}"><a href="${href}" style="--c:${g ? g.c : RED.c};--c2:${g ? g.c2 : RED.c2}">${g ? `<img src="${R}chara/${g.img}-800.webp" alt="" width="48" height="48" loading="lazy">` : '<span class="pk-q" aria-hidden="true">?</span>'}<b>${t}</b><small>${g ? `${g.name}が案内 / ${g.short}` : 'まずはHP無料診断から'}</small></a></li>`; }).join('')}</ul></div></section>`;

// ---------- サービス詳細ページ ----------
const servicePage = (k, file, extra = '') => {
  const g = G[k], s = SV[k];
  page({ file, title: `${g.svc}｜MBコンシェル`, desc: s.lead, cur: g.page + 'index.html', theme: g,
    body: (R) => pHero(R, { en: g.en, ja: g.svc, lead: s.lead, k, crumbs: [['service/index.html', 'サービス'], [null, g.svc]] }) + `
<section class="sec"><div class="wrap">${sh('ISSUES', 'こんなお悩みはありませんか')}
<ul class="pains">${s.pains.map((p, i) => `<li class="rv" style="--i:${i % 3}">${p}</li>`).join('')}</ul>
<div class="mini-cta rv"><p>ひとつでもあてはまれば、${g.name}にご相談ください。</p><a class="btn red" href="${R}contact/index.html?topic=${k}">無料で相談する <span aria-hidden="true">→</span></a></div></div></section>
<section class="sec tint"><div class="wrap">${sh('WHAT WE DO', 'できること')}
<div class="cards">${s.what.map(([h, p], i) => `<article class="card rv" style="--i:${i % 3}"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
<p class="tags">${s.tags.map((t) => `<span>#${t}</span>`).join('')}</p>
${s.works ? `<p class="note rv">制作実績: ${s.works} <a href="${R}web/index.html">ホームページ制作実績を見る →</a></p>` : ''}
${s.more ? `<p class="more-l rv">${s.more.map(([h, t]) => `<a href="${R}${h}">${t} <span aria-hidden="true">→</span></a>`).join('')}</p>` : ''}
</div></section>
${extra ? extra(R) : ''}
${flowSec()}
${faqSec(R)}
<div id="ask">${askGuide(R, k)}</div>` });
};

// ================= ページ生成 =================
fs.mkdirSync(path.join(BASE, 'common'), { recursive: true });

// --- トップ ---
const NEWS = POSTS.map((p) => [fmt(p.date), p.cat, p.title, p.href, p.thumb]);
const homeWorks = webWorks.slice(0, 24);
page({ file: 'index.html', title: 'MBコンシェル｜山梨のホームページ制作・ネットショップ・Web集客の相談窓口', desc: '山梨を中心に、スマホで見やすいホームページ制作、ネットショップ、Googleマップ・SNS・LINEの集客、予約や業務のシステム化、名刺・封筒などのDTP制作までまとめてご相談いただけます。ご相談とHP無料診断は無料です。', cur: 'index.html',
  hero: '\n<link rel="preload" as="image" href="chara/12-1600.webp" imagesrcset="chara/12-800.webp 800w, chara/12-1600.webp 1586w" imagesizes="100vw">',
  body: (R) => `<section class="hero" id="hero" aria-label="メインビジュアル" data-trail>
<div class="slide on" data-kick="WEB &amp; DESIGN CONCIERGE"><img src="chara/12-1600.webp" srcset="chara/12-800.webp 800w, chara/12-1600.webp 1586w" sizes="100vw" alt="夜の竹林と月を背に、剣・巻物・大筆を手にした3人のキャラクター" width="1586" height="992" fetchpriority="high"></div>
<div class="slide" data-kick="CREATE / GROW / SUPPORT"><img src="chara/18-1600.webp" srcset="chara/18-800.webp 800w, chara/18-1600.webp 1586w" sizes="100vw" alt="月夜の水辺に並ぶ3人のキャラクター" width="1586" height="992" loading="lazy"></div>
<div class="giant" aria-hidden="true">MB CONCIERGE — MB CONCIERGE — </div>
<div class="hero-in">
<p class="hero-kicker" id="kick">WEB &amp; DESIGN CONCIERGE</p>
<h1><span class="ln"><span>ホームページのお悩み、</span></span><span class="ln"><span>まずは気軽にご相談ください。</span></span></h1>
<p class="hero-lead">スマホで見やすいホームページ、ネットショップ、Googleマップ・SNS・LINEでの集客、予約や業務のシステム化、名刺・封筒まで。山梨を中心に、6人の案内役がまとめてお手伝いします。</p>
<div class="hero-btns"><a class="btn red" href="contact/index.html">無料で相談する <span aria-hidden="true">→</span></a><a class="btn ghost" href="contact/index.html?topic=diag">HP無料診断を申し込む</a></div>
</div>
<div class="scroll-cue" aria-hidden="true">SCROLL</div>
<div class="hero-ctrl"><span id="cnt">01 / 02</span><div class="dots"><button type="button" class="on" aria-label="スライド1"></button><button type="button" aria-label="スライド2"></button></div><button class="pause" type="button" aria-label="スライドを一時停止">II</button></div>
</section>

<div class="news-strip"><div class="wrap"><b>NEWS</b><a href="${NEWS[0][3]}"><time datetime="${POSTS[0].date}">${NEWS[0][0]}</time><span>${NEWS[0][2]}</span></a><a class="more" href="blog/index.html">一覧へ</a></div></div>

${painPick(R)}

<section class="sec guides" id="guides" style="--c:${G.homepage.c};--c2:${G.homepage.c2}" data-trail>
<div class="wrap">
${sh('GUIDES', '案内役を選んで、サービスを見る', '6人の案内役が、それぞれの担当サービスをご紹介します。気になるキャラクターを選んでください。')}
<div class="gcs" role="tablist" aria-label="案内役とサービス">
${GK.map((k, i) => { const g = G[k]; return `<button class="gc rv" type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-g="${k}" style="--c:${g.c};--c2:${g.c2};--i:${i}">
<span class="gc-img"><img src="chara/${g.img}-800.webp" alt="" width="800" height="800" loading="lazy" decoding="async"></span>
<span class="gc-tx"><i>${String(i + 1).padStart(2, '0')} / ${g.en}</i><b>${g.name}</b><small>${g.svc}</small></span></button>`; }).join('\n')}
</div>
${GK.map((k, i) => { const g = G[k], s = SV[k]; return `<section class="gp" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}" data-g="${k}" style="--c:${g.c};--c2:${g.c2}"${i === 0 ? '' : ' data-off'}>
<div class="gp-fig"><img src="chara/${g.img}-800.webp" alt="${g.svc}を案内するキャラクター「${g.name}」" width="800" height="800" loading="lazy" decoding="async"><span class="gp-big" aria-hidden="true">${g.en}</span></div>
<div class="gp-tx"><p class="gp-who"><b>${g.name}</b> が案内します ── ${g.role}</p>
<h3>${g.svc}</h3><p class="gp-lead">${s.lead}</p>
<ul>${s.what.slice(0, 4).map(([h]) => `<li>${h}</li>`).join('')}</ul>
<p class="gp-links"><a class="go" href="${g.page}index.html">詳しく見る<span aria-hidden="true">→</span></a><a class="ask-b" href="contact/index.html?topic=${k}">この相談は${g.name}に(無料)<span aria-hidden="true">→</span></a></p></div></section>`; }).join('\n')}
</div>
</section>

<section class="sec about" id="about">
<div class="wrap">
${sh('ABOUT', 'MBコンシェルとは')}
<div class="about-grid">
<p class="about-catch rv">つくって終わりに<br><em>しない</em>、<br>Webの相談窓口。</p>
<div class="about-tx rv" style="--i:1">
<p>MBコンシェルは、山梨の株式会社メディアブレインが運営する、ホームページ制作・Webマーケティング・ブランディングの相談窓口です。</p>
<p>担当者が直接お会いしてご要望を伺い、ホームページだけでなく、ネットショップ、Googleマップ・SNS・LINEでの集客、予約や業務のシステム化、名刺やチラシなどの印刷物まで、<strong>まとめてご相談いただけます</strong>。</p>
<p>「安さ」を売りにするのではなく、お客さまの事業を一緒に考え、問い合わせや応募という<strong>結果につながるまで</strong>伴走することを大切にしています。</p>
${btns(R, null, 'other')}
</div>
</div>
</div>
</section>

${flowSec()}

<section class="sec works" id="works">
<div class="wrap">${sh('WORKS', 'ホームページ制作事例', '山梨を中心に、業種を問わずホームページを制作しています。')}</div>
<div class="mq"><ul>${homeWorks.slice(0, 12).map((w) => `<li><img src="${w.img.replace(/^\.\.\//, '')}" alt="${w.alt}" width="300" height="200" loading="lazy" decoding="async"><span>${w.title}</span></li>`).join('')}</ul><ul aria-hidden="true">${homeWorks.slice(0, 12).map((w) => `<li><img src="${w.img.replace(/^\.\.\//, '')}" alt="" width="300" height="200" loading="lazy" decoding="async"><span>${w.title}</span></li>`).join('')}</ul></div>
<div class="mq rev"><ul>${homeWorks.slice(12).map((w) => `<li><img src="${w.img.replace(/^\.\.\//, '')}" alt="${w.alt}" width="300" height="200" loading="lazy" decoding="async"><span>${w.title}</span></li>`).join('')}</ul><ul aria-hidden="true">${homeWorks.slice(12).map((w) => `<li><img src="${w.img.replace(/^\.\.\//, '')}" alt="" width="300" height="200" loading="lazy" decoding="async"><span>${w.title}</span></li>`).join('')}</ul></div>
<p class="center"><a class="btn ghost" href="works/index.html">制作実績を見る <span aria-hidden="true">→</span></a> <a class="btn red" href="contact/index.html?topic=homepage">制作について相談する <span aria-hidden="true">→</span></a></p>
</section>

<section class="sec blog" id="blog">
<div class="wrap">
${sh('COLUMN', 'お役立ち情報', '<a class="btn line" href="blog/index.html">一覧を見る <span aria-hidden="true">→</span></a>')}
<div class="posts">
${NEWS.slice(0, 6).map(([d, c, t, h, img], i) => `<a class="post rv" style="--i:${i % 3}" href="${h}"><figure>${img ? `<img src="${img}" alt="" loading="lazy" decoding="async">` : '<span aria-hidden="true">COLUMN</span>'}</figure><small><time>${d}</time><span>${c}</span></small><b>${t}</b></a>`).join('\n')}
</div>
</div>
</section>

${askGuide(R, 'homepage', 'どの案内役に相談すればいいかわからなくても大丈夫です。お問い合わせフォームは、お名前と連絡先だけで送れます。')}` });

// --- サービス一覧 ---
page({ file: 'service/index.html', title: 'サービス一覧｜MBコンシェル', desc: 'ホームページ制作、解析・改善、ネットショップ、Web集客、業務のシステム化・保守、名刺・封筒などのDTP制作。MBコンシェルのサービス一覧です。', cur: 'service/index.html', theme: G.homepage,
  body: (R) => pHero(R, { en: 'SERVICE', ja: 'サービス一覧', lead: '6人の案内役が、それぞれの担当サービスをご案内します。どこに相談すればいいかわからない場合は、そのまま「無料で相談する」からどうぞ。', crumbs: [[null, 'サービス']], img: `${R}chara/18-800.webp` }) + `
<section class="sec"><div class="wrap">${sh('LINEUP', '担当サービス')}
<div class="svc-l">${GK.map((k, i) => { const g = G[k]; return `<article class="svc rv" style="--c:${g.c};--c2:${g.c2};--i:${i % 2}" data-trail>
<a class="svc-fig" href="${R}${g.page}index.html"><img src="${R}chara/${g.img}-800.webp" alt="" width="800" height="800" loading="lazy"></a>
<div class="svc-tx"><p class="svc-en">${String(i + 1).padStart(2, '0')} / ${g.en}</p><h3><a href="${R}${g.page}index.html">${g.svc}</a></h3><p class="svc-who">案内: <b>${g.name}</b>(${g.role})</p><p>${SV[k].lead}</p>
<p class="tags">${SV[k].tags.map((t) => `<span>#${t}</span>`).join('')}</p>
<p class="svc-b"><a class="btn line" href="${R}${g.page}index.html">詳しく見る</a><a class="btn red" href="${R}contact/index.html?topic=${k}">${g.name}に相談する(無料)</a></p></div></article>`; }).join('\n')}</div></div></section>
${painPick(R)}
${flowSec()}
${faqSec(R)}` });

// --- サービス詳細 ---
servicePage('homepage', 'service/homepage/index.html', (R) => `<section class="sec works" data-trail><div class="wrap">${sh('WORKS', 'ホームページ制作実績', '業種を問わず、企画・デザイン・原稿づくりから、構築・スマホ対応まで担当しています。')}
<div class="wgrid3">${webWorks.slice(0, 6).map((w, i) => `<figure class="wk rv" style="--i:${i % 3}"><img src="${R}${w.img.replace(/^\.\.\//, '')}" alt="${w.alt}" width="600" height="400" loading="lazy"><figcaption><b>${w.title}</b><small>${w.kind}</small></figcaption></figure>`).join('')}</div>
<p class="center"><a class="btn ghost" href="${R}web/index.html">ホームページ制作実績をすべて見る <span aria-hidden="true">→</span></a></p></div></section>`);
servicePage('analytics', 'service/analytics/index.html');
servicePage('netshop', 'service/netshop/index.html');
servicePage('marketing', 'service/marketing/index.html');
servicePage('system', 'service/system/index.html');
servicePage('dtp', 'service/dtp/index.html', (R) => `<section class="sec"><div class="wrap">${sh('MENU', '印刷物のメニュー')}
<div class="cards two"><a class="card link rv" href="${R}service/dtp/business-card/index.html"><img src="${R}assets/wp-content/themes/mb-concierge/images/img_card02.png" alt="名刺のデザイン例" loading="lazy"><h3>名刺制作</h3><p>はじめての名刺から、デザインの変更まで。</p></a><a class="card link rv" style="--i:1" href="${R}service/dtp/envelope/index.html"><img src="${R}assets/wp-content/themes/mb-concierge/images/img_e1.png" alt="長3封筒" loading="lazy"><h3>封筒制作</h3><p>長3・長3窓付き・角2など、用途に合わせて。</p></a></div>
<p class="center"><a class="btn ghost" href="${R}dtp/index.html">DTP制作実績を見る <span aria-hidden="true">→</span></a></p></div></section>`);

// 名刺
page({ file: 'service/dtp/business-card/index.html', title: '名刺制作｜MBコンシェル', desc: 'はじめての名刺づくりから、デザインの変更まで。ホームページと同じトーンでそろえる名刺をつくります。', cur: 'service/dtp/business-card/index.html', theme: G.dtp,
  body: (R) => pHero(R, { en: 'BUSINESS CARD', ja: '名刺制作', lead: '名刺は消耗品でありながら、あなたの顔であり、相手に会社をイメージさせる「会社の顔」でもあります。', k: 'dtp', crumbs: [['service/index.html', 'サービス'], ['service/dtp/index.html', 'DTP'], [null, '名刺制作']] }) + `
<section class="sec"><div class="wrap narrow">${sh('FOR YOU', 'はじめて名刺をつくる方、デザインを変えたい方へ')}
<figure class="wide-img rv"><img src="${R}assets/wp-content/themes/mb-concierge/images/img_card02.png" alt="メディアブレインが制作した名刺のデザイン例" loading="lazy"></figure>
<div class="prose rv"><p>メディアブレインでは、ビジネス用からプライベート用まで、丁寧で早い対応を心がけて名刺をつくっています。デザインを大切にしながら、無理のない価格でお届けします。</p>
<p>ホームページや封筒と同じロゴ・色・書体でそろえると、どこで会社に触れても同じ印象が伝わります。ホームページや LINE 公式アカウントへの QR コードを入れる、といったご相談もどうぞ。</p></div>
<div class="mini-cta rv"><p>デザインの相談だけでも大丈夫です。</p><a class="btn red" href="${R}contact/index.html?topic=dtp">名刺について相談する(無料) <span aria-hidden="true">→</span></a></div></div></section>
${askGuide(R, 'dtp')}` });

// 封筒
const IM = (R, f) => `${R}assets/wp-content/themes/mb-concierge/images/${f}`;
page({ file: 'service/dtp/envelope/index.html', title: '封筒制作｜MBコンシェル', desc: '長3・長3窓付き・角2など、用途に合わせたオリジナル封筒をつくります。名刺やホームページとトーンをそろえて、会社の印象を高めます。', cur: 'service/dtp/envelope/index.html', theme: G.dtp,
  body: (R) => pHero(R, { en: 'ENVELOPE', ja: '封筒制作', lead: '取引先やお客さまに何度も届く封筒は、名刺と同じくらい会社の印象を左右するツールです。', k: 'dtp', crumbs: [['service/index.html', 'サービス'], ['service/dtp/index.html', 'DTP'], [null, '封筒制作']] }) + `
<section class="sec"><div class="wrap">${sh('MERIT', 'オリジナル封筒をつくると')}
<div class="cards">${[['会社の印象が上がる', 'きちんとつくられた封筒は、たくさんの郵便物の中でも目に留まり、「しっかりした会社だ」という印象で開けてもらえます。'], ['名前を覚えてもらえる', '色やデザインに会社らしさを加えると、封筒を見ただけで「あの会社だ」と思い出してもらえます。書類の保管にも使われるので、目に触れる機会が増えます。'], ['手間とミスが減る', '住所や会社名が印刷済みなので、手書きやプリンターでの印刷が不要に。印刷の向きや位置のミス、インクや封筒のむだも減らせます。']].map(([h, p], i) => `<article class="card rv" style="--i:${i}"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p></article>`).join('')}</div></div></section>
<section class="sec tint"><div class="wrap">${sh('TYPES', '封筒の種類とカラー')}
<div class="cards">${[['長3封筒', '社用封筒の中でも定番のサイズです。A4の用紙を三つ折りにすると、きれいに収まります。', 'img_e1.png', 'e_list01.png'], ['長3窓付き封筒', '請求書や納品書の送付によく使われる、宛名部分が透明な封筒です。宛名を書く手間が省けます。', 'img_e2.png', 'e_list02.png'], ['角2封筒', 'A4のクリアファイルがそのまま入る大きさです。チラシやカタログ、冊子の郵送に便利です。', 'img_e3.png', 'e_list03.png']].map(([h, p, a, b], i) => `<article class="card rv" style="--i:${i}"><img src="${IM(R, a)}" alt="${h}" loading="lazy"><h3>${h}</h3><p>${p}</p><p class="sub-h">カラーバリエーション</p><img src="${IM(R, b)}" alt="${h}のカラーバリエーション" loading="lazy"></article>`).join('')}</div>
<div class="prose rv"><p>封筒の種類・枚数・両面印刷など、ご希望に合わせてお見積りします。納品は校了から約7営業日(土・日・祝日除く)です。</p>
<p>※表記以外の封筒の色をご希望の場合も、お気軽にご相談ください。<br>※実際の封筒の色と画面の色は、表示する機器によって異なる場合があります。ご希望の方にはペーパーサンプルをご用意します。</p></div>
<div class="mini-cta rv"><p>種類や色に迷ったら、まずはご相談ください。</p><a class="btn red" href="${R}contact/index.html?topic=dtp">封筒について相談する(無料) <span aria-hidden="true">→</span></a></div></div></section>
${askGuide(R, 'dtp')}` });

// --- 制作実績 ---
const wcard = (R, w, i, dir) => {
  const local = /あすなろ工房/.test(w.title) ? `${R}web/${enc('あすなろ工房様')}/index.html` : /シラネ精工/.test(w.title) ? `${R}dtp/${enc('シラネ精工様')}/index.html` : '';
  const img = `<img src="${R}${w.img.replace(/^\.\.\//, '')}" alt="${w.alt}" width="600" height="400" loading="lazy">`;
  return `<article class="wk rv" style="--i:${i % 3}">${local ? `<a href="${local}">${img}</a>` : img}<div class="wk-tx"><h3>${local ? `<a href="${local}">${w.title}</a>` : w.title}</h3>${w.kind ? `<p>${w.kind}${w.scope ? ` / ${w.scope}` : ''}</p>` : ''}${w.plain.length && !w.kind ? `<p>${w.plain.join(' / ')}</p>` : ''}${w.tags.length ? `<p class="tags">${w.tags.map((t) => `<span>#${t}</span>`).join('')}</p>` : ''}${w.url ? `<a class="ext" href="${w.url}" target="_blank" rel="noopener">サイトを見る ↗</a>` : ''}</div></article>`;
};
page({ file: 'works/index.html', title: '制作実績｜MBコンシェル', desc: 'MBコンシェル(メディアブレイン)のホームページ制作・DTP制作の実績です。', cur: 'works/index.html', theme: G.homepage,
  body: (R) => pHero(R, { en: 'WORKS', ja: '制作実績', lead: '山梨を中心に、企業・店舗・医療福祉施設などのホームページと印刷物をつくってきました。', crumbs: [[null, '制作実績']], img: `${R}chara/12-800.webp`, topic: 'homepage' }) + `
<section class="sec"><div class="wrap">${sh('HOMEPAGE', 'ホームページ制作', '<a class="btn line" href="' + R + 'web/index.html">すべて見る →</a>')}
<div class="wgrid3">${webWorks.slice(0, 9).map((w, i) => wcard(R, w, i)).join('')}</div>
<div class="mini-cta rv" style="--c:${G.homepage.c}"><p>ホームページのご相談は、アカネが受け付けます。</p><a class="btn red" href="${R}contact/index.html?topic=homepage">無料で相談する <span aria-hidden="true">→</span></a></div></div></section>
<section class="sec tint" style="--c:${G.dtp.c};--c2:${G.dtp.c2}"><div class="wrap">${sh('DTP', 'チラシ・パンフレット・印刷物', '<a class="btn line" href="' + R + 'dtp/index.html">すべて見る →</a>')}
<div class="wgrid3">${dtpWorks.slice(0, 6).map((w, i) => wcard(R, w, i)).join('')}</div>
<div class="mini-cta rv"><p>印刷物のご相談は、シオンが受け付けます。</p><a class="btn red" href="${R}contact/index.html?topic=dtp">無料で相談する <span aria-hidden="true">→</span></a></div></div></section>` });

page({ file: 'web/index.html', title: 'ホームページ制作実績｜MBコンシェル', desc: 'MBコンシェル(メディアブレイン)のホームページ制作実績です。', cur: 'web/index.html', theme: G.homepage,
  body: (R) => pHero(R, { en: 'HOMEPAGE WORKS', ja: 'ホームページ制作実績', lead: 'どのサイトも、企画・デザイン・原稿づくりから、構築・スマホ対応までを担当しました。', k: 'homepage', crumbs: [['works/index.html', '制作実績'], [null, 'ホームページ']] }) + `
<section class="sec"><div class="wrap"><div class="wgrid3">${webWorks.map((w, i) => wcard(R, w, i)).join('')}</div></div></section>
<div id="ask">${askGuide(R, 'homepage')}</div>` });

page({ file: 'dtp/index.html', title: 'DTP制作実績｜MBコンシェル', desc: 'チラシ・カタログ・パンフレットなど、MBコンシェル(メディアブレイン)のDTP制作実績です。', cur: 'dtp/index.html', theme: G.dtp,
  body: (R) => pHero(R, { en: 'DTP WORKS', ja: 'チラシ・カタログ・パンフレット', lead: 'チラシ・パンフレット・ポスターなど、目的に合わせて企画からお手伝いしています。', k: 'dtp', crumbs: [['works/index.html', '制作実績'], [null, 'DTP']] }) + `
<section class="sec"><div class="wrap"><div class="wgrid3">${dtpWorks.map((w, i) => wcard(R, w, i)).join('')}</div></div></section>
<div id="ask">${askGuide(R, 'dtp')}</div>` });

const detail = (file, k, back, backT, en) => {
  const s = mainOf(orig(file));
  const title = strip((s.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '');
  const img = ((s.match(/<h2>[\s\S]*?<\/h2>\s*<img src="([^"]*)"/) || [])[1] || '');
  const dl = (s.match(/<dl>([\s\S]*?)<\/dl>/) || [, ''])[1];
  const url = (dl.match(/<a href="([^"]*)"/) || [])[1] || '';
  const rows = [...dl.matchAll(/<dd>([\s\S]*?)<\/dd>/g)].map((x) => x[1]).filter((x) => !/プラン：|<ul/.test(x)).map((x) => strip(x)).filter(Boolean);
  const tags = [...dl.matchAll(/<li>\s*([^<]*?)\s*<\/li>/g)].map((x) => x[1].trim());
  const g = G[k];
  page({ file, title: `${title}｜${backT}｜MBコンシェル`, desc: `${title}の${backT}です。`, cur: back, theme: g,
    body: (R) => pHero(R, { en, ja: title, lead: '', k, crumbs: [['works/index.html', '制作実績'], [back, backT], [null, title]], cta: false }) + `
<section class="sec"><div class="wrap narrow"><figure class="wide-img rv"><img src="${R}${img.replace(/^(\.\.\/)+/, '')}" alt="${title}" loading="lazy"></figure>
<dl class="spec rv">${rows.map((r) => { const [a, ...b] = r.split('：'); return b.length ? `<dt>${a}</dt><dd>${a === 'URL' ? `<a href="${url}" target="_blank" rel="noopener">${b.join('：')} ↗</a>` : b.join('：')}</dd>` : `<dt>内容</dt><dd>${r}</dd>`; }).join('')}${tags.length ? `<dt>技術</dt><dd>${tags.join(' / ')}</dd>` : ''}</dl>
<p class="center"><a class="btn line" href="${R}${back}">${backT}の一覧へ</a></p></div></section>
${askGuide(R, k)}` });
};
detail('web/あすなろ工房様/index.html', 'homepage', 'web/index.html', 'ホームページ制作実績', 'HOMEPAGE WORKS');
detail('dtp/シラネ精工様/index.html', 'dtp', 'dtp/index.html', 'DTP制作実績', 'DTP WORKS');

// --- ブログ ---
page({ file: 'blog/index.html', title: 'お役立ち情報｜MBコンシェル', desc: 'ホームページ・IT・印刷物に関するお役立ち情報です。', cur: 'blog/index.html', theme: G.analytics,
  body: (R) => pHero(R, { en: 'COLUMN', ja: 'お役立ち情報', lead: 'ホームページやITの困りごとに役立つ情報をまとめています。', k: 'analytics', crumbs: [[null, 'お役立ち情報']], topic: 'other' }) + `
<section class="sec"><div class="wrap">${sh('NEW', 'メディアブレインの新しい記事', 'メディアブレインのブログで、最新の記事を公開しています。')}
<ul class="nlist">${NEW_POSTS.map(([s, t]) => `<li><a href="${R}../../blog/${s}.html"><time>NEW</time><span>${t}</span></a></li>`).join('')}</ul></div></section>
<section class="sec tint"><div class="wrap">${sh('ARCHIVE', 'これまでの記事')}
<div class="posts">${POSTS.map((p, i) => { const g = G[p.k]; return `<a class="post rv" style="--i:${i % 3};--c:${g.c}" href="${R}${p.href}"><figure>${p.thumb ? `<img src="${R}${p.thumb}" alt="" loading="lazy">` : '<span aria-hidden="true">COLUMN</span>'}<em class="post-g"><img src="${R}chara/${g.img}-800.webp" alt="" width="32" height="32" loading="lazy">${g.name}</em></figure><small><time datetime="${p.date}">${fmt(p.date)}</time><span>${p.cat}</span></small><b>${p.title}</b><p>${p.excerpt}…</p></a>`; }).join('')}</div></div></section>
${askGuide(R, 'analytics', '記事を読んで気になったことがあれば、そのままご相談ください。ホームページ以外のITのことも伺います。')}` });

POSTS.forEach((p, i) => {
  const g = G[p.k];
  const nb = [POSTS[i + 1], POSTS[i - 1]];
  page({ file: p.dir + '/index.html', title: `${p.title}｜MBコンシェル`, desc: p.excerpt, cur: 'blog/index.html', theme: g,
    body: (R) => pHero(R, { en: 'COLUMN', ja: p.title, lead: `${fmt(p.date)} / ${p.cat}`, k: p.k, crumbs: [['blog/index.html', 'お役立ち情報'], [null, p.title]], cta: false }) + `
<article class="sec art"><div class="wrap narrow">
${p.date < '2024' ? `<p class="old-note">この記事は ${fmt(p.date)} に公開したものです。サービスや技術の情報は、現在と異なる場合があります。</p>` : ''}
${p.thumb ? `<figure class="wide-img"><img src="${R}${p.thumb}" alt="" loading="lazy"></figure>` : ''}
<div class="prose post-body">${p.body}</div>
<div class="mini-cta"><p>${g.hello}</p><a class="btn red" href="${R}contact/index.html?topic=${p.k}">${g.name}に相談する(無料) <span aria-hidden="true">→</span></a></div>
<nav class="pn" aria-label="前後の記事">${nb[0] ? `<a href="${R}${nb[0].href}"><small>← 前の記事</small>${nb[0].title}</a>` : '<span></span>'}<a class="pn-all" href="${R}blog/index.html">一覧へ</a>${nb[1] ? `<a href="${R}${nb[1].href}"><small>次の記事 →</small>${nb[1].title}</a>` : '<span></span>'}</nav>
</div></article>
${askGuide(R, p.k)}` });
});

// --- 運営会社 ---
const companyMain = mainOf(orig('company/index.html'));
const mapSrc = (companyMain.match(/<iframe src="([^"]*)"/) || [])[1] || '';
page({ file: 'company/index.html', title: '運営会社｜MBコンシェル', desc: 'MBコンシェルは、山梨県甲府市の株式会社メディアブレインが運営しています。', cur: 'company/index.html', theme: G.marketing,
  body: (R) => pHero(R, { en: 'COMPANY', ja: '運営会社', lead: 'MBコンシェルは、山梨県甲府市の株式会社メディアブレインが運営しています。', k: 'marketing', crumbs: [[null, '運営会社']], topic: 'other' }) + `
<section class="sec"><div class="wrap narrow">
<dl class="spec rv">
<dt>会社名</dt><dd>株式会社メディアブレイン</dd>
<dt>設立日</dt><dd>2008年5月12日</dd>
<dt>資本金</dt><dd>1,500万円(グループ合計)</dd>
<dt>連絡先</dt><dd>TEL <a href="tel:${TEL.replace(/-/g, '')}">${TEL}</a> / FAX ${FAX}<br>受付時間 ${HOURS}</dd>
<dt>所在地</dt><dd><p>本社オフィス<br>〒400-0046 山梨県甲府市下石田2-14-8</p>${mapSrc ? `<div class="map"><iframe src="${mapSrc}" width="600" height="450" style="border:0" loading="lazy" title="本社オフィスの地図" allowfullscreen></iframe></div>` : ''}<p>東京支店<br>〒101-0021 東京都千代田区外神田3丁目3-3 槇町ビル5階</p><p>名古屋支店<br>愛知県名古屋市南区中江2丁目5-30</p><p>物流センター<br>〒400-0043 山梨県甲府市国母4丁目-5-14</p></dd>
<dt>主要取引先</dt><dd>シャープビジネスソリューション株式会社<br>株式会社大塚商会<br>ダイワボウ情報システム株式会社<br>ハイブリッド・サービス株式会社<br>他150社</dd>
</dl>
<p class="center"><a class="btn line" href="${R}../../company.html">メディアブレインの会社情報 <span aria-hidden="true">→</span></a></p>
</div></section>
${askGuide(R, 'marketing')}` });

// --- お問い合わせ ---
const TOPICS = [...GK.map((k) => [k, G[k].svc, G[k]]), ['diag', 'HP無料診断', null], ['other', 'その他・まだ決まっていない', null]];
page({ file: 'contact/index.html', title: 'お問い合わせ・無料相談｜MBコンシェル', desc: 'ホームページ制作・ネットショップ・Web集客・システム化・DTP制作のご相談とHP無料診断のお申し込みはこちら。お名前と連絡先だけで送れます。', cur: 'contact/index.html', theme: RED,
  body: (R) => pHero(R, { en: 'CONTACT', ja: 'お問い合わせ・無料相談', lead: 'ご相談とHP無料診断は無料です。お名前と連絡先だけで送れます。内容が決まっていなくても大丈夫です。', crumbs: [[null, 'お問い合わせ']], img: `${R}chara/12-800.webp`, cta: false }) + `
<section class="sec"><div class="wrap ct-wrap">
<form class="cform" action="../form.php" method="post" data-site-form="concierge" data-thanks="../thanks/index.html">
<fieldset class="topics"><legend>ご相談内容 <small>選ぶと担当の案内役がつきます(任意)</small></legend>
<div class="tp-l">${TOPICS.map(([v, t, g]) => `<label class="tp" style="--c:${g ? g.c : RED.c};--c2:${g ? g.c2 : RED.c2}"><input type="radio" name="topic" value="${v}"${v === 'other' ? ' checked' : ''}><span>${g ? `<img src="${R}chara/${g.img}-800.webp" alt="" width="44" height="44" loading="lazy">` : `<i aria-hidden="true">${v === 'diag' ? '✓' : '?'}</i>`}<b>${t}</b>${g ? `<small>担当: ${g.name}</small>` : ''}</span></label>`).join('')}</div></fieldset>
<p class="tp-msg" id="tp-msg" aria-live="polite"></p>
<label class="fld">お名前 <em>必須</em><input type="text" name="name" autocomplete="name" required></label>
<label class="fld">メールアドレスまたは電話番号 <em>必須</em><input type="text" name="contact" autocomplete="email" required inputmode="email"></label>
<label class="fld">会社名・店名 <small>任意</small><input type="text" name="company" autocomplete="organization"></label>
<label class="fld">ご相談内容 <small>任意</small><textarea name="message" rows="5" placeholder="例: スマホで見やすいホームページにしたい / 今のサイトを診断してほしい"></textarea></label>
<p class="privacy">お送りいただいた情報は、お問い合わせへの回答のためにだけ使います。</p>
<button class="btn red big" type="submit">この内容で相談する(無料) <span aria-hidden="true">→</span></button>
</form>
<aside class="ct-side">
<div class="ct-box"><p class="ct-h">お電話でのご相談</p><a class="tel-big" href="tel:${TEL.replace(/-/g, '')}">${TEL}</a><p>FAX ${FAX}<br>受付時間 ${HOURS}</p></div>
<div class="ct-box"><p class="ct-h">HP無料診断</p><p>今のホームページを、集客・採用・スマホ対応の3つの観点で診断します。「ご相談内容」で「HP無料診断」を選んで、URLをお書きください。</p></div>
<div class="ct-box"><p class="ct-h">ご相談の流れ</p><ol class="ct-flow">${FLOW.slice(0, 3).map(([h]) => `<li>${h}</li>`).join('')}</ol></div>
</aside>
</div></section>` });

page({ file: 'thanks/index.html', title: '送信が完了しました｜MBコンシェル', desc: 'お問い合わせありがとうございます。', cur: 'contact/index.html', theme: G.dtp,
  body: (R) => pHero(R, { en: 'THANK YOU', ja: '送信が完了しました', lead: 'お問い合わせいただき、ありがとうございます。担当者から数日中にご連絡しますので、少しお待ちください。', k: 'dtp', crumbs: [[null, '送信完了']], cta: false }) + `
<section class="sec"><div class="wrap narrow center"><p>お急ぎの場合は、お電話でもどうぞ。<br><a class="tel-big" href="tel:${TEL.replace(/-/g, '')}">${TEL}</a><br><small>受付時間 ${HOURS}</small></p>
<p><a class="btn line" href="${R}index.html">トップへ戻る</a> <a class="btn line" href="${R}blog/index.html">お役立ち情報を読む</a></p></div></section>` });

// 共通 CSS/JS は sites/concierge/common/ を直接編集する
console.log('pages:', written.length);
