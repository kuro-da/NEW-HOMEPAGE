// Static page generator: `node build.mjs` writes *.html next to this file.
// Layout frame follows hakuhodo.co.jp (opening → hero slider → News cards → Pick up → Business tiles → sitemap footer);
// brand, copy and photos come from the current media-b.com (saved under ./assets).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = dirname(fileURLToPath(import.meta.url));
const TEL = '055-268-2960';
const A = (f) => `assets/${f}`;

const NAV = [
  ['e1000.html', 'ENTRE 1000', []],
  ['vision.html', 'ビジョン', [['vision.html#philosophy', '経営理念'], ['vision.html#kokoroe', 'メディアブレインの心得'], ['vision.html#brand', 'ブランドビジョン'], ['company.html', '会社概要']]],
  ['business.html', '事業案内', [['business-bp.html', 'ビジネスパートナー（OA卸）'], ['business-am.html', 'エリアマーケティング（直販）'], ['business-it.html', 'デジタルソリューション（ICT）'], ['business-food.html', '飲食事業部'], ['partner.html', 'ご販売店様へ（お取引のご案内）']]],
  ['service.html', 'サービス', [['service.html#k-sales', 'GROWTH PLUS+（営業にAIを）'], ['service.html#k-energy', '節電・アイグリーズ'], ['web.html', '売れるHP（ホームページ制作）'], ['service.html#k-people', 'カスハラ対策'], ['service.html#k-office', 'OA・複合機'], ['service.html#k-ict', 'ICT・セキュリティ'], ['service.html#k-place', '場づくり']]],
  ['works.html', '導入実績', []],
  ['news.html', 'お知らせ', []],
  ['recruit.html', '採用情報', []],
  ['company.html', '会社概要', []],
];

const SITE = 'https://www.media-b.com/';
// 採用サイト（mb-recruit.com）へのリンクの起点。プレビューではこの PC 内のコピー（sites/recruit/）を使う。
// 本番では 'https://mb-recruit.com/' に置き換える（ここ一か所で切り替え）。
// ※本番の mb-recruit.com 側で job_offer.html / job-*.html と同じパスで公開されることが前提。パスが変わる場合は RECRUIT_PAGES も直す。
const RECRUIT_BASE = 'sites/recruit/';
const RECRUIT_PAGES = { list: 'job_offer.html', entry: 'job_offer.html#entry', dealer: 'job-dealer-sales.html', consulting: 'job-office-consulting.html', ai: 'job-ai.html', support: 'job-sales-support.html' };
const RU = (k) => RECRUIT_BASE + RECRUIT_PAGES[k];
// 社内報（mb-recruit.com/newsletter/）。プレビューでは sites/newsletter/、本番では RECRUIT_BASE + 'newsletter/'。
const NEWSLETTER = RECRUIT_BASE.startsWith('http') ? RECRUIT_BASE + 'newsletter/' : 'sites/newsletter/';
const SNS = {
  Facebook: 'https://www.facebook.com/profile.php?id=100063789033779',
  X: 'https://twitter.com/mb_RENECS',
  Instagram: 'https://www.instagram.com/mediabrain_/',
  YouTube: 'https://www.youtube.com/channel/UCflxncX5TEt5ttzU-7Cg0mg/videos',
};
const PRIVACY = 'https://www.media-b.com/privacy_policy/';
const ORG = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Organization', name: '株式会社メディアブレイン', alternateName: 'mediaBRAIN',
  url: SITE, logo: `${SITE}assets/logo.png`, telephone: '+81-55-268-2960',
  address: { '@type': 'PostalAddress', postalCode: '400-0046', addressRegion: '山梨県', addressLocality: '甲府市', streetAddress: '下石田2-14-8', addressCountry: 'JP' },
  founder: { '@type': 'Person', name: '黒田 啓彰' }, foundingDate: '2008-05-12', sameAs: Object.values(SNS),
});
const sitemap = []; // filled by page(); written at the end
// per-service call to action: [button text, contact.html ?kind=]
const CTA = {
  sales: ['資料・無料デモを申し込む', 'trial'], energy: ['無料で導入効果を試算する', 'trial'], web: ['HP無料診断を申し込む', 'trial'],
  people: ['簡易対策リストを請求する', 'docs'], office: ['現状の見える化・お見積り', 'quote'], ict: ['無料の環境診断を受ける', 'trial'], place: ['現地確認・ご提案を依頼する', 'consult'],
};

const head = (title, desc, css = '', cls = '', file = '', noindex = false) => `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${noindex ? '<meta name="robots" content="noindex,nofollow">' : `
<link rel="canonical" href="${file === 'index.html' ? SITE : SITE + file}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="株式会社メディアブレイン"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${file === 'index.html' ? SITE : SITE + file}"><meta name="twitter:card" content="summary">${file === 'index.html' || file === 'company.html' ? `
<script type="application/ld+json">${ORG}</script>` : ''}
<link rel="icon" href="${A('icon-mb.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${css ? 'Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Anton&family=Cinzel:wght@700;900&family=Zen+Antique&family=Alfa+Slab+One&family=Poppins:wght@700;800&family=Zen+Kaku+Gothic+New:wght@700;900&family=Noto+Serif+JP:wght@900&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800' : 'Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800'}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">${css}</head><body${cls}>`;

const splash = `<div id="splash" aria-hidden="true"><div class="in"><img class="l" src="${A('logo.png')}" alt=""><div class="bar"><i></i></div><div class="tg">GRIT FOR THE CUSTOMER</div></div></div>`;

const header = (cur) => `<header><div class="wrap bar">
<a href="index.html" class="logo" aria-label="株式会社メディアブレイン"><img src="${A('logo.png')}" alt="mediaBRAIN Grit For The Customer"></a>
<nav id="nav"><ul>${NAV.map(([h, t, sub]) => `<li><a href="${h}"${h === cur || (h === 'business.html' && /^(business-|partner)/.test(cur)) || (h === 'works.html' && cur.startsWith('works/')) || (h === 'service.html' && cur.startsWith('products/')) ? ' class="on"' : ''}>${t}</a>${sub.length ? `<div class="sub">${sub.map(([sh, st]) => `<a href="${sh}">${st}</a>`).join('')}</div>` : ''}</li>`).join('')}</ul></nav>
<div class="hr"><a class="tel h" href="tel:${TEL}">${TEL}</a><a class="btn s" href="contact.html">お問い合わせ</a><button class="menu" id="menu" aria-label="メニュー" aria-controls="nav" aria-expanded="false">MENU</button></div></div></header><main>`;

const cta = `<section class="cta-band"><div class="wrap">
<small class="rv">CONTACT</small><h2 class="rv">その挑戦、一緒に楽しみましょう。</h2>
<p class="rv">OA機器・ICT・ホームページ・採用まで。まずはお気軽にご相談ください。</p>
<a class="btn white rv" href="contact.html">お問い合わせはこちら →</a>
<a class="tel rv" href="tel:${TEL}">TEL ${TEL}</a></div></section>`;

const footer = `</main><footer><div class="wrap">
<div class="cols"><div><a href="index.html" class="logo"><img src="${A('logo.png')}" alt="mediaBRAIN"></a>
<p>株式会社メディアブレイン<br>〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}</p>
<div class="sns">${[['Facebook', 'f'], ['X', 'X'], ['Instagram', 'ig'], ['YouTube', 'yt']].map(([n, s]) => `<a href="${SNS[n]}" target="_blank" rel="noopener" aria-label="${n}">${s}</a>`).join('')}</div></div>
<div><h4>ABOUT</h4><ul><li><a href="e1000.html">アントレプレナーシップ1000</a></li><li><a href="vision.html">ビジョン</a></li><li><a href="company.html">会社概要</a></li><li><a href="recruit.html">採用情報</a></li></ul></div>
<div><h4>BUSINESS</h4><ul><li><a href="business-bp.html">ビジネスパートナー</a></li><li><a href="business-am.html">エリアマーケティング</a></li><li><a href="business-it.html">デジタルソリューション</a></li><li><a href="business-food.html">飲食事業部</a></li><li><a href="partner.html">ご販売店様へ</a></li></ul></div>
<div><h4>SERVICE</h4><ul><li><a href="service.html">取扱商品・サービス</a></li><li><a href="web.html">売れるHP（ホームページ制作）</a></li><li><a href="works.html">導入実績</a></li></ul></div>
<div><h4>INFORMATION</h4><ul><li><a href="news.html">お知らせ</a></li><li><a href="blog.html">ブログ</a></li><li><a href="contact.html">お問い合わせ</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li></ul></div></div>
<div class="copy"><span>© Media Brain Inc. All rights reserved.</span><span>幸福の好循環スパイラル</span></div></div></footer>
<script src="app.js"></script></body></html>`;

const phero = (en, ja, lead) => `<div class="phero" data-en="${en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / ${ja}</div><div class="en-l">${en.toUpperCase()}</div><h1>${ja}</h1>${lead ? `<p class="lead" style="margin-top:16px">${lead}</p>` : ''}</div></div>`;

const sh = (en, ja, more) => `<div class="sh rv"><h2>${en}<small>${ja}</small></h2>${more ? `<a class="more" href="${more}">VIEW ALL</a>` : ''}</div>`;

const page = (file, title, desc, body, { noCta = false, splashOn = false, css = '', cls = '', noindex = false } = {}) => {
  if (!noindex) sitemap.push(file);
  let html = head(`${title} | 株式会社メディアブレイン`, desc, css, cls, file, noindex) + (splashOn ? splash : '') + header(file) + body + (noCta ? '' : cta) + footer;
  // pages in a subfolder (e.g. blog/<slug>.html): prefix relative links with ../
  const up = '../'.repeat(file.split('/').length - 1);
  if (up) {
    html = html.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/|\.\.\/)/g, `$1${up}`).replace(/url\((?!['"]?(?:[a-z]+:|\/))/g, `url(${up}`);
    mkdirSync(join(OUT, dirname(file)), { recursive: true });
  }
  writeFileSync(join(OUT, file), html);
};

// ---------- data (from current media-b.com) ----------
// ---------- body helpers (blog & news) ----------
// body の書き方: 1行＝1段落。'## ' 見出し / '### ' 小見出し / '- ' 箇条書き / '![画像の説明](ファイル名)' 画像 / **太字** / [文字](URL) リンク
//   '| セル | セル' 表の1行 / '[![画像の説明](ファイル名)](URL)' リンク付き画像
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const BA = (f) => (/^(https?:|\/)/.test(f) || f.includes('/') ? f : `assets/blog/${f}`);
const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
const md = (body, IA = BA) => {
  const out = []; let ul = [], tr = [];
  const flush = () => { if (ul.length) out.push(`<ul>${ul.join('')}</ul>`); if (tr.length) out.push(`<div class="tbl"><table>${tr.join('')}</table></div>`); ul = []; tr = []; };
  for (const l of body.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const im = l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    const lim = l.match(/^\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)\s]+)\)$/);
    if (l.startsWith('- ')) { if (tr.length) flush(); ul.push(`<li>${inl(l.slice(2))}</li>`); continue; }
    if (l.startsWith('| ')) { if (ul.length) flush(); tr.push(`<tr>${l.slice(2).split(' | ').map((c) => `<td>${inl(c)}</td>`).join('')}</tr>`); continue; }
    flush();
    if (lim) out.push(`<figure><a href="${lim[3]}"${/^https?:/.test(lim[3]) ? ' target="_blank" rel="noopener"' : ''}><img src="${IA(lim[2])}" alt="${esc(lim[1])}" loading="lazy"></a></figure>`);
    else if (im) out.push(`<figure><img src="${IA(im[2])}" alt="${esc(im[1])}" loading="lazy"></figure>`);
    else if (l.startsWith('### ')) out.push(`<h3>${inl(l.slice(4))}</h3>`);
    else if (l.startsWith('## ')) out.push(`<h2>${inl(l.slice(3))}</h2>`);
    else out.push(`<p>${inl(l)}</p>`);
  }
  flush(); return out.join('\n');
};
const plain = (p) => (p.desc || (p.body.split('\n').find((l) => l.trim() && !/^(#|!\[|- |\| |\[!\[)/.test(l.trim())) || p.title)).replace(/\*\*|\[|\]\([^)]*\)/g, '').slice(0, 110);

// ---------- News (moved from media-b.com の「お知らせ」。本文は現行サイトの原文のまま) ----------
// 記事の追加方法: 下の newsPosts に1件足して `node build.mjs`。並び順は date の新しい順に自動でそろう。
//   slug : 英小文字・数字・ハイフン（URL は news/<slug>.html）   date : 公開日 'YYYY-MM-DD'
//   cat  : 'お知らせ' / 'プレスリリース' / 'メディア掲載'（一覧のタブ）   title: 記事タイトル
//   thumb: 一覧と記事上部の画像。assets/news/ のファイル名（省略可）   tags : 一覧に出すタグ（省略可）
//   src  : 移行元の URL（記録用）   draft: true の記事は生成しない   body : 上の「body の書き方」と同じ
//   画像は assets/news/ に置く。500KB を超える画像は、同じ名前の '-1200.jpg'（幅1200px程度の縮小版）があれば自動でそちらを使う。
const newsPosts = [
  { slug: "2026-10-shikishima-jhs-lecture", tags: ["起業","講演"], date: "2026-10-06", cat: "メディア掲載", title: "【メディア掲載】山梨県甲斐市立敷島中学校3年生の皆さんを対象に、弊社代表・黒田が講演しました。", thumb: "2026-10-shikishima-jhs-lecture-3.jpg", src: "https://www.media-b.com/uncategorized/甲斐市立敷島中学校3年生の皆さんを黒田が講演/", body: `
今回の講演では、「山梨で起業しよう！」を大きなテーマに仕事とは何か、働くことの意味、そして会社を経営するうえで大切にしていることについてお話ししました。
「起業」という言葉だけを聞くと、少し遠い世界のように感じるかもしれません。
そこで、実際の仕事やこれまでの経験を交えながら、自分の「好き」や「やってみたい」という気持ちを大切にすること。失敗を恐れず一歩踏み出すことの大切さをお伝えしました。
また、メディアブレインが大切にしている「人を大切にする経営」についても紹介し、会社はそこで働く「人」によってつくられるもの。
一人ひとりの個性や可能性を尊重し、互いに支え合いながら成長していくことが、より良い会社や社会につながっていくという想いをお話ししました。
講演を通じて、生徒の皆さんが「将来どんな仕事をしたいか」「どんな大人になりたいか」「山梨でどんなことができるか」を考えるきっかけになれば嬉しく思います。
未来をつくるのは、これからを担う皆さんです。メディアブレインはこれからも、地域の子どもたち・若者たちとの交流を大切にし山梨の未来を一緒につくる企業として、地域社会への貢献に取り組んでまいります。
このような機会を与えていただいた敷島中学校の関係各所皆様へ感謝申し上げます。
本件に関する取材・登壇に関するお問い合わせは随時受け付けております。
ご希望の際は、お気軽にご連絡ください。
お問い合わせ窓口：
055-268-2960 広報担当者宛
[info@media-b.com](mailto:info@media-b.com?subject=取材依頼・問い合せ) 件名に「取材依頼・登壇問い合せ」とご記載ください
![](2026-10-shikishima-jhs-lecture-1.jpg)
![](2026-10-shikishima-jhs-lecture-2.jpg)
` },
  { slug: "2026-09-bizhint", tags: ["経営","DX"], date: "2026-09-17", cat: "メディア掲載", title: "【メディア掲載】「Biz Hint」に代表 黒田が掲載されました。", thumb: "2026-09-bizhint-1.png", src: "https://www.media-b.com/uncategorized/【メディア掲載】bizhintに代表黒田が掲載されました/", body: `
企業経営者・経営幹部・人事担当者などに向けて、経営・組織づくり・人材・DX・生産性向上など企業が抱える課題の解決に役立つ情報を発信するビジネスメディア
「Biz Hint」に代表 黒田の記事が掲載されました。
記事では、インタビューを通じて組織が変わる唯一の順番や「社員のために働く」を形にした在り方の変化、社内の環境整備について目指していく未来と共にご紹介いただいています。
私たちはこれからも、地域や企業、人の「挑戦」を支え、ともに新しい価値を生み出せる会社を目指してまいります。どうぞご覧ください。
本件に関する取材・お問い合わせは随時受け付けております。
ご希望の際は、当社までお気軽にご連絡ください。
お問い合わせ窓口：TEL 055-268-2960広報担当者宛
[info@media-b.com](mailto:info@media-b.com?subject=取材依頼・問い合せ)件名に「取材依頼・問い合せ」とご記載ください
▼「Biz Hint」掲載記事はこちら
[https://bizhint.jp/report/1390633](https://bizhint.jp/report/1390633)
※本記事は無料会員登録で全文を拝見することができます。
![](2026-09-bizhint-1.png)
` },
  { slug: "2026-09-mb-story", tags: ["社内報","採用"], date: "2026-09-10", cat: "お知らせ", title: "【デジタル社内報】MB STORY2026年9月号掲載しました", thumb: "2026-09-mb-story-2.webp", src: "https://www.media-b.com/uncategorized/デジタル社内報mb-story2026年9月号掲載しました/", body: `
![](2026-09-mb-story-2.webp)
デジタル社内報MB STORY2026年9月号掲載しました！
【今号の掲載内容】
- メディアブレイン第19期初回ランチ会開催！
- メディアブレイン黒田社長誕生日MB Pick UP
- ビジネスパートナーチーム　雨宮 絢夕さん紹介
- キッチンカー　第38回神明の花火大会に出店
- メディアブレインアグリエール　2026年シーズン山梨県産ぶどう販売開始
中身を詳しく知りたい方は下のバナーをクリックしてください！ 以前発行された社内報も見えます！
[![](2026-09-mb-story-1.png)](https://mb-recruit.com/newsletter/)
` },
  { slug: "2026-09-diamond-keieisha-club", tags: ["書籍","経営"], date: "2026-09-02", cat: "メディア掲載", title: "出版社ダイヤモンド社が運営する経営者ネットワーク 「ダイヤモンド経営者倶楽部」 にて 代表・黒田がダイヤモンド社から発刊した著書と共に紹介されました！", thumb: "2026-09-diamond-keieisha-club-1.png", src: "https://www.media-b.com/uncategorized/ダイヤモンド経営者倶楽部/", body: `
[ダイヤモンド経営者倶楽部様：ホームページ](https://www.dfc.ne.jp/voice/media-b/)
同倶楽部は、各業界を代表する経営者が参画し、
企業経営・組織づくりに関する知見共有を目的とした場として広く知られています。
当社は今後も、社員一人ひとりの挑戦を尊重し、
地域とともに成長する企業文化の醸成に努めてまいります。
本件に関する取材・お問い合わせは随時受け付けております。
ご希望の際は、当社までお気軽にご連絡ください。
お問い合わせ窓口：055-268-2960　広報担当者宛
info@media-b.com
件名に「取材依頼・問い合せ」とご記載ください
![](2026-09-diamond-keieisha-club-1.png)
` },
  { slug: "2026-08-saposute-lecture", tags: ["講演"], date: "2026-08-28", cat: "お知らせ", title: "2026年8月吉日 やまなし若者サポートステーション様で弊社代表 黒田が講演会「職業人講話」にて登壇させていただきました！！", thumb: "2026-08-saposute-lecture-1.jpg", src: "https://www.media-b.com/uncategorized/やまなし若者サポートステーション/", body: `
[やまなし若者サポートステーション様：ホームページ](https://ycca.jp/yss/)
弊社代表　黒田がやまなし若者サポートステーション様での講演会「職業人講話」にて出版した書籍の内容を基に、自身の生い立ちから
ひとを大切にする経営をなぜ実践しているか？についてみなさんへお話させていただきました。
ディスカッションではサポートステーションの利用者の皆さんへ自身の過去の経験を惜しみなく飾らないリアルなストーリーを伝える機会となりました。
改めてこのような機会をいただいた皆様に感謝申し上げます。
![](2026-08-saposute-lecture-1.jpg)
![やまなし若者サポートステーション(厚生労働省委託事業) 総括コーディネーター　長谷川様との記念撮影](2026-08-saposute-lecture-2.jpg)
やまなし若者サポートステーション(厚生労働省委託事業)
総括コーディネーター　長谷川様との記念撮影
` },
  { slug: "2026-08-kigyo-meikan", tags: ["メディア"], date: "2026-08-19", cat: "メディア掲載", title: "【メディア掲載】「企業名鑑」に株式会社メディアブレインが掲載されました", thumb: "2026-08-kigyo-meikan-1.jpg", src: "https://www.media-b.com/uncategorized/企業名鑑にメディアブレインが掲載されました/", body: `
### このたび、全国の企業や経営者の想いを紹介するメディア「企業名鑑」に、株式会社メディアブレインの記事が掲載されました。
記事では、代表取締役 黒田啓彰のインタビューを通じて、
メディアブレイン創業の背景や、
「自らルールを創り、挑戦者を応援する」という私たちの想い、
そしてこれから目指していく未来についてご紹介いただいています。
私たちはこれからも、地域や企業、人の「挑戦」を支え、
ともに新しい価値を生み出せる会社を目指してまいります。
どうぞご覧ください。
▼「企業名鑑」掲載記事はこちら
[https://kigyo-meikan.com/archives/media-b/](https://kigyo-meikan.com/archives/media-b/)
![企業名鑑にリリースされました](2026-08-kigyo-meikan-1.jpg)
` },
  { slug: "2026-08-medicos-ninja-japan-cup", tags: ["グループ"], date: "2026-08-10", cat: "お知らせ", title: "グループ会社の株式会社メディコスのニュースです！", thumb: "2026-08-medicos-ninja-japan-cup-1.png", src: "https://www.media-b.com/uncategorized/24653/", body: `
## 8月2日（日）すみだフットサルアリーナ（東京都墨田区横川1丁目1-10すみだパークプレイス）にて2026忍ジャパンカップ全国大会が開催されメディコスの生徒が大健闘しました！
[メディコス：ホームページ](https://mb-medicos.com/)
[Instagramアカウント：@ninja9_yamanashi](https://www.instagram.com/ninja9_yamanashi?igsh=em5ibmoxYnlkMTN1&igsi=em5ibmoxYnlkMTN1&utm_source=qr)
### 忍者ナイン　担当コーチ石坂より以下報告させていただきます。
いつも応援ありがとうございます！
メディコス石坂です。
今回の全国大会は予選で行われたサーキットコースのタイムアタックタイムの
上位8名が全国大会に出場ができることが条件なので
生徒たちは3位以内を目指し、1ヶ月練習しました。
大会が行われるために色々な人が動いてくれてるので
感謝の気持ちを忘れずに最後まで諦めないで取り組むことを約束して今回の大会に臨みました。
◎個人成績
年中　間々瀬　瑶さん　269人中4位
小2 長田　勘汰さん　634人中1位
小4 佐藤　新さん　　394人中2位
小5 熊野　智成さん　277人中3位
素晴らしい結果を出した生徒たち、そして支えてくれている保護者の皆様に
改めて感謝の気持ちでいっぱいです。
今後ともどうぞよろしくお願いします。
株式会社メディコス　石坂
![](2026-08-medicos-ninja-japan-cup-1.png)
![](2026-08-medicos-ninja-japan-cup-2.jpg)
![](2026-08-medicos-ninja-japan-cup-3.jpg)
![](2026-08-medicos-ninja-japan-cup-4.jpg)
![](2026-08-medicos-ninja-japan-cup-5.jpg)
![](2026-08-medicos-ninja-japan-cup-6.jpg)
` },
  { slug: "2026-08-nikkei-top-leader", tags: ["書籍"], date: "2026-08-04", cat: "メディア掲載", title: "『日経トップリーダー』7月号の書籍紹介コーナーに、弊社代表・黒田啓彰の著書『ズバ抜けて働きがいのある職場を作った』をご紹介いただきました。", thumb: "2026-08-nikkei-top-leader-1.png", src: "https://www.media-b.com/uncategorized/『日経トップリーダー』7月号の書籍紹介コーナー/", body: `
『日経トップリーダー』7月号の書籍紹介コーナーに、
弊社代表・黒田啓彰の著書『ズバ抜けて働きがいのある職場を作った』を
ご紹介いただきました。
[【日経トップリーダー 2026年7月号 (発売日2026年07月01日) 】](https://www.fujisan.co.jp/product/1281679709/b/2799356/)
掲載のお知らせ
このたび、『日経トップリーダー』7月号の書籍紹介コーナーに、
弊社代表・黒田啓彰の著書
『ズバ抜けて働きがいのある職場を作った』をご紹介いただきました。
本書では、倒産危機という苦境を乗り越えながら、
「社員が幸せに働ける会社づくり」に向き合い続けた実体験をご紹介しています。
■週休3日制度
■副業・兼業OK
■年間休日152日
■離職率ほぼ0
働く人を大切にする経営を目指し、一つひとつ改革を積み重ねてきた歩みが、
「日本でいちばん大切にしたい会社」大賞の受賞へとつながりました。
『日経トップリーダー』は、中堅・中小企業の経営者や起業家、
経営革新に取り組むビジネスパーソンへ向けて、仕事に役立つ情報を発信する月刊誌です。
このような機会をいただけたことに感謝申し上げます。
『日経トップリーダー』7月号とあわせて、本書もお手に取ってご覧ください。
![](2026-08-nikkei-top-leader-1.png)
` },
  { slug: "2026-07-summer-holiday", tags: ["休業"], date: "2026-07-06", cat: "お知らせ", title: "2026年 夏季休業のお知らせ", thumb: "2026-07-summer-holiday-2.webp", src: "https://www.media-b.com/uncategorized/2026年-夏季休業のお知らせ/", body: `
## 夏季休業日のお知らせ
2026年8月13日（木）～2026年8月14日（金）
※8月17日（月）より通常発送となります。
商品により受付締日が異なります。事前にご確認願います。
![夏季休業日のお知らせ](2026-07-summer-holiday-1.webp)
☆夏季休業前のご注文の際には、着日の記載にご協力ください。着日のご指定がないご注文につきましては、平日最短でのお手配となります。
☆外注商品につきましては商品手配が異なりますので、納期について弊社営業担当までご相談ください。
また休業前後は運送便の混雑が予想され、遅延にて納品日に若干の変更が発生する可能性がございますので、余裕をもってご注文ください。
休業期間中にいただいたお問い合わせにつきましては、営業再開後に順次対応させていただきます。
ご不便をおかけいたしますが、何卒ご了承のほどよろしくお願い申し上げます。
` },
  { slug: "2026-07-uty-sugoroku-news", date: "2026-07-02", cat: "メディア掲載", title: "【テレビ放送のお知らせ】UTYテレビ山梨 スゴろくニュースにて弊社の取り組みが紹介されました", thumb: "2026-07-uty-sugoroku-news-1.png", src: "https://www.media-b.com/uncategorized/【テレビ放送のお知らせ】utyテレビ山梨にて弊社/", body: `
2026年6月30日（火）、UTYテレビ山梨　スゴろくニュースにて、弊社代表・黒田啓彰と弊社の働き方への取り組みが紹介されました。
週休3日制度やパラレルワーク、副業・兼業OKといった「社員が働きがいを感じられる職場づくり」への挑戦を、
社員へのインタビューも交えてご紹介いただきました。
![UTYテレビ山梨 スゴろくニュースにてメディアブレインが特集されました](2026-07-uty-sugoroku-news-1.png)
▼ 放送タイトル
「自分が社員のいろんなものを奪っていた」
週休3日にパラレルワークを実現した社長
きっかけは自身の慢心による失敗　山梨・メディアブレイン
放送を見逃した方は、以下よりご覧いただけます。
▼ UTYテレビ山梨公式チャンネル（動画）
[▶ YouTubeで視聴する](https://www.youtube.com/watch?v=b1oqswGc7tc)
▼ UTY NEWS DIG（記事ページ）
[記事を読む →](https://newsdig.tbs.co.jp/articles/uty/2769164?display=1)
引き続き、社員とともに「働きがいのある会社づくり」に挑戦してまいります。
今後ともメディアブレインをよろしくお願いいたします。
` },
  { slug: "2026-06-rogetsudo-ranking-2", date: "2026-06-29", cat: "お知らせ", title: "朗月堂書店様：週間ランキング【2週連続の第1位獲得です！】", thumb: "2026-06-rogetsudo-ranking-2-3.png", src: "https://www.media-b.com/uncategorized/朗月堂書店様：週間ランキング【2週連続の第1位獲/", body: `
朗月堂書店様の週間ベストセラーランキングにて、
弊社代表・黒田啓彰の著書『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』（ダイヤモンド社）が、
2週連続の第1位獲得です。
日頃より応援してくださる皆さまのおかげです。心より感謝申し上げます。
■朗月堂書店様：[週間ベストセラーランキング（2026年6月20日〜2026年6月26日）](https://rogetsudo.co.jp/ranking12270102/)
本書は、倒産危機というどん底の状況から、「社員が幸せに働ける会社づくり」へ挑戦し続けた実体験をまとめた一冊です。
- 週休3日制度
- 副業・兼業OK
- 年間休日152日
- 離職率ほぼ0
さまざまな改革を通じて会社を再生し、「日本でいちばん大切にしたい会社」大賞受賞へとつながった取り組みや想いを紹介しています。
経営や組織づくりに悩む方、これからの働き方について考えたい方に、ぜひ手に取っていただけたら嬉しいです。
2週連続第1位という大きな励みを胸に、
これからも「人を大切にする会社づくり」に挑戦し続けてまいります。
改めまして、応援してくださる皆さまへ。
本当にありがとうございます。
▼ Amazonでご購入はこちら
[Amazonで購入する →](https://www.amazon.co.jp/dp/4478123098/)
▼ 書籍特設ページ（LP）はこちら
[書籍特設ページを見る →](sites/book/index.html)
![朗月堂書店 週間ランキング第1位](2026-06-rogetsudo-ranking-2-1.jpg)
![ランキング表示](2026-06-rogetsudo-ranking-2-2.jpg)
これからも応援をよろしくお願いいたします！
` },
  { slug: "2026-06-rogetsudo-ranking", date: "2026-06-24", cat: "お知らせ", title: "【週間ランキング第1位】朗月堂書店様ベストセラーにランクイン！", thumb: "2026-06-rogetsudo-ranking-3.png", src: "https://www.media-b.com/uncategorized/【週間ランキング第1位】朗月堂書店様ベストセラ/", body: `
週間ランキング第1位、ありがとうございます！
このたび、朗月堂書店様の週間ベストセラーランキングにて、弊社代表・黒田啓彰の著書
『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』（ダイヤモンド社）が、第1位にランクインいたしました。
日頃より応援してくださる皆さまのおかげです。心より感謝申し上げます。
本書は、倒産危機というどん底の状況から、「社員が幸せに働ける会社づくり」へ挑戦し続けた実体験をまとめた一冊です。
- 週休3日制度
- 副業・兼業OK
- 年間休日152日
- 離職率ほぼ0
さまざまな改革を通じて会社を再生し、「日本でいちばん大切にしたい会社」大賞受賞へとつながった取り組みや想いを紹介しています。
経営や組織づくりに悩む方、これからの働き方について考えたい方に、ぜひ手に取っていただけたら嬉しいです。
▼ Amazonでご購入はこちら
[Amazonで購入する →](https://www.amazon.co.jp/dp/4478123098/)
▼ 書籍特設ページ（LP）はこちら
[書籍特設ページを見る →](sites/book/index.html)
![朗月堂書店 週間ランキング第1位](2026-06-rogetsudo-ranking-1.jpg)
![ランキング表示](2026-06-rogetsudo-ranking-2.jpg)
これからも応援をよろしくお願いいたします！
` },
  { slug: "2026-05-book-release", date: "2026-05-12", cat: "お知らせ", title: "【書籍発売のお知らせ】 『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』", thumb: "2026-05-book-release-1.jpg", src: "https://www.media-b.com/uncategorized/【書籍発売のお知らせ】-『「人生」も「会社」も/", body: `
![『人生』も『会社』も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた 書籍表紙](2026-05-book-release-1.jpg)
2026年5月12日、株式会社メディアブレインは創立18周年を迎えました。
そしてこの節目の日に、代表取締役社長・黒田啓彰による初の著書
『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』
（ダイヤモンド社 刊）が発売となりました。
10年連続黒字経営からの倒産危機、人もお金も離れていく中で、それでも「社員とその家族のしあわせ」を諦めなかった実話をもとに、“働きがいのある会社づくり”の裏側を綴った一冊です。
年間休日
152日
週休3日制度
離職率
ほぼ0
副業・兼業OK
グループ
9社
経営の多角化
受賞
「日本でいちばん
大切にしたい会社」
大賞
## ■ 人生のどん底を味わい、社員から見放されても、会社を絶対につぶさなかった会社再生の方法
「週休3日制度」「5連休制度」の導入で、年間152日の休日取得を達成。副業や新規事業の推進で、個々のスキルはレベルアップ。離職率はほぼゼロになり、経営の多角化に成功。地域経済の発展に寄与し、現在グループ会社9社を経営。さらに、社員のために起こした企業改革が評価され、「日本でいちばん大切にしたい会社」大賞で受賞しました。
こんな問題を解決する１冊です
- 採用しても人が定着しない。人がどんどん辞めていく
- 経営者の言葉が届かず、社員が言うことを聞かない
- 社員の意欲や帰属意識を高めようとしてもうまくいかない
- 社員との関係がうまく築けていない
## ■ 社員に無視され、ジャイアン扱いされた著者が会社復活のために始めたこと
10期連続黒字からの投資の失敗、M&Aの失敗が続き、債務超過の危機に。毎日のようにかかってくる返済の催促、資金繰りに奔走しながらも、不治の病で長期離脱。人生の底に突き落とされた著者は、自分の人生に残ってくれた社員のために働こうと再起を図ります。最初に始めたのが、全社員面談。「会社を私物化するな」「誰もあなたの話を聞いていない」「あなたはジャイアンです」ときつい言葉の応酬。それでも、社員の大事な家族も愛そうと構造改革に着手しました。
## ■ 会社再生の「裏側」を知った瞬間から、組織が劇的に変わる！
| 週休3日制度 | 「与えられる休み」ではなく「社員自身が獲得する報酬」として設計
| 5連休制度 | 特定のキーパーソンがいなくても業務が回る組織体制を目指し導入
| Family制度 | 「社員とその家族のしあわせの追求」のために年間１万円相当の支援
| 副業・新規事業チャレンジ | 兼業・副業を解禁。社員の新規事業の立ち上げを支援
| パート社員の時短社員化 | パラレルワークの実現により、離職率ほぼゼロ・主体性ある組織へ
## ■ 目次
| 第１章 | 10年連続増収増益から、まさかの倒産危機に！？ 人もお金も離れていく中で、「日本でいちばん大切にしたい会社」大賞での受賞までに何をしたのか？
| 第２章 | 社員に無視されても、経営者なら愛せよ。赤字真っただ中で社員を守るために徹底的にしたこと
| 第３章 | 離職率ほぼゼロまでに復活！ 人が辞めない、自ら働きたくなる仕組み
| 第４章 | 社長の言葉は届かないのが当たり前。社員の心に届くコミュニケーションの秘訣
| 第５章 | どんなにダメになっても人は言葉で変われる。「もう無理だ」と思ったときに支えてくれた言葉、出来事
## ■ 著者プロフィール
![黒田啓彰](2026-05-book-release-2.webp)
黒田啓彰（くろだ・ひろあき）
株式会社メディアブレイン　代表取締役社長
2008年にオフィス機器専門商社として株式会社メディアブレインを設立。トナーカートリッジのベンダー事業を皮切りに、オフィスソリューション・コンサルティング・Webデザイン・DTPなど、幅広い分野へ事業を拡大。
10期連続黒字を達成したのち、新規事業の失敗により倒産危機に直面。さらに1型糖尿病を発症し長期入院する中、「社員とその家族のしあわせ」を軸に会社改革へ着手。
「週休3日制度」「5連休制度」などの導入が評価され、2025年「日本でいちばん大切にしたい会社」大賞を受賞。現在はグループ9社を経営し、地域活性化や人財育成にも取り組んでいる。
## ■ 編集者コメント
— ダイヤモンド社　ブランディング出版編集部
「あなたの人生、なにも終わっていない！」、それはある人の言葉でした。10期連続黒字の中、社長の独断による投資の失敗が地獄の始まりでした。著者の思惑は外れ、湯水のごとく出ていくお金、それにあきれる社員たち。倒産の危機を目の前にしたさなか、1型糖尿病で緊急入院。「会社も人生も終わった」と自暴自棄になっていた時に、かけられたのが冒頭の言葉。社員のために働こうと一念発起し、見事再生を果たした、日本の中小企業の話です。社員のために起こした企業改革が評価され、「日本でいちばん大切にしたい会社」大賞を受賞。「うちには無理だから」とあきらめている経営者の皆さんにぜひ読んでほしい１冊です。
## ■ 書籍情報
| 書名 | 『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』
| 著者 | 黒田啓彰
| 定価 | 1,760円（税込）
| 発売日 | 2026年5月12日
| 発行 | 株式会社ダイヤモンド社
| 判型 | 46判並製・256ページ
[Amazonで購入する →](https://www.amazon.co.jp/dp/4478123098/)
※ リリース内の画像・写真は、本書籍に関わる報道を目的とした使用に限ります。
【本リリースに関する報道お問い合わせ先】
株式会社ダイヤモンド社　ブランディング出版編集部　担当編集：武井
〒150-8409　東京都渋谷区神宮前6-12-17
MAIL：[takei21@diamond.co.jp](mailto:takei21@diamond.co.jp)
` },
  { slug: "2026-04-grow-labo", date: "2026-04-28", cat: "プレスリリース", title: "新サービス「Growth Lab」を公開しました", thumb: "2026-04-grow-labo-1.png", src: "https://www.media-b.com/uncategorized/新サービス「grow-labo」を公開しました/", body: `
山梨県の飲食店様向けに、デジタルを活用した集客・ブランディング支援サービス
「Growth Lab」 を公開いたしました。
[![Growth Lab 山梨の飲食応援支援](2026-04-grow-labo-1.png)](sites/growth-lab/index.html)
SNS運用・Web集客・店舗の魅力発信など、飲食店の成長をサポートする取り組みです。
集客や情報発信にお悩みの方は、ぜひ詳細ページをご覧ください。
[Growth Labの詳細を見る](sites/growth-lab/index.html)
` },
  { slug: "2026-04-marimo-yamanashi-eiwa", date: "2026-04-15", cat: "お知らせ", title: "山梨英和大学様にて「marimocafe&dining」が出店いたしました", thumb: "2026-04-marimo-yamanashi-eiwa-1.png", src: "https://www.media-b.com/uncategorized/山梨英和大学様にて「marimocafedining」が出店いたしました/", body: `
株式会社メディアブレインが運営する飲食事業
「marimocafe&dining」
は、山梨英和大学様の学内にて出店を開始いたしました。
山梨英和大学様において、学生の皆様の「食」を支える環境における課題が生じている中で、
安定した食の提供体制の構築が求められていました。
そのような中で、地域に根ざした飲食事業を展開する当社として、
またアグリエールやセンヨフーズなどを通じて地元の「食」に向き合ってきた企業として、
未来を担う学生の皆様の力になりたいという想いから、
本取り組みに参画させていただく運びとなりました。
2026年4月より、まずは事前予約制のお弁当販売という形で提供を開始しております。
![山梨英和大学様での販売の様子](2026-04-marimo-yamanashi-eiwa-1.png)
![提供しているお弁当の様子](2026-04-marimo-yamanashi-eiwa-2.jpg)
短期間での準備となりましたが、山梨英和大学ご担当者様に密にご連絡・ご調整をいただいたこと、
また資材や仕入れの面でご協力いただいた地元企業の皆様のお力添えにより、
地域の「食」をつなぐ取り組みとしてスタートすることができました。
今後も、学生の皆様に安心してご利用いただける食の提供を通じて、
地域社会への貢献を続けてまいります。
` },
  { slug: "2026-04-gw-holiday", date: "2026-04-07", cat: "お知らせ", title: "2026年 GW休業日についてのお知らせ", thumb: "2026-04-gw-holiday-1.webp", src: "https://www.media-b.com/uncategorized/2026年-gw休業日についてのお知らせ/", body: `
## ゴールデンウィーク休業日
2026年5月2日（土）～2026年5月6日（水）
※4月30日（木）、5月1日（金）は通常営業となります。
商品により受付締日が異なります。事前にご確認願います。
![ゴールデンウィーク休業日のお知らせ](2026-04-gw-holiday-1.webp)
☆ゴールデンウィーク休業中に業務が見込まれる場合は、事前に弊社営業担当にご相談ください。
☆ゴールデンウィーク前のご注文の際には、着日の記載にご協力ください。納品指定日のないご注文書については、休業期間を除いた平日最短のご手配となります。
また運送便の混雑が予想され、遅延にて納品日に若干の変更が発生する可能性がございますので、余裕をもってご注文ください。
休業期間中にいただいたお問い合わせにつきましては、営業再開後に順次対応させていただきます。
ご不便をおかけいたしますが、何卒ご了承のほどよろしくお願い申し上げます。
` },
  { slug: "2026-03-marimo-cafe-dining", date: "2026-03-11", cat: "お知らせ", title: "「Marimo Café & Dining」事業参画のお知らせ", thumb: "2026-03-marimo-cafe-dining-1.jpg", src: "https://www.media-b.com/uncategorized/「marimo-cafe-dining」事業参画のお知らせ/", body: `
このたび、山梨県笛吹市石和町にある
「Marimo Café & Dining」
が、メディアブレイングループの一員として新たな歩みを始めることとなりましたので、お知らせいたします。
Marimo Café & Dining は、石和温泉エリアにほど近い場所で、長く地域の皆さまに親しまれてきたカフェ＆ダイニングです。
訪れる方それぞれにとって心地よい時間が自然に流れることを大切にし、お一人で静かに過ごす時間も、ご家族やご友人など大切な方とともに過ごすひとときも、かけがえのないものとして育んできました。日常から少し離れ、落ち着いた空間の中で食事や会話を楽しめる場として、多くの方に愛されてきたお店です。
お料理には山梨県産の食材を積極的に取り入れ、ひとつひとつ丁寧に手づくりしています。華やかさだけでなく、安心感のある味わいと、何度でも足を運びたくなる親しみやすさを大切にしてきました。店内でのお食事に加え、テイクアウトやデリバリー、お弁当の提供など、日々の暮らしに寄り添う形でご利用いただけることも、このお店の魅力のひとつです。
![Marimo Café & Dining 外観](2026-03-marimo-cafe-dining-1.jpg)
![Marimo Café & Dining 店舗風景](2026-03-marimo-cafe-dining-2.jpg)
私たちメディアブレインは、事業やサービスを通じて、人の時間や選択がより豊かになることを目指しています。
Marimo Café & Dining がこれまで大切にしてきた空間や想いは、私たちの考え方とも自然に通じるものがあります。日常の延長線上にありながら、心が少し満たされる。そんな体験を、これからも地域の皆さまへお届けしてまいります。
今回の事業参画を機に、メディアブレイングループとして、これまで培ってきたブランディングや情報発信の知見を活かしながら、Marimo Café & Dining の魅力をより丁寧に磨いてまいります。店舗としての在り方や価値を大切にしつつ、地域にとって、そして訪れる一人ひとりにとって、心に残る場所であり続けられるよう努めてまいります。
今後とも Marimo Café & Dining ならびにメディアブレイングループをよろしくお願い申し上げます。
店舗情報
Marimo Café & Dining（マリモカフェ&ダイニング）
〒406-0021 山梨県笛吹市石和町松本829-3
OPEN：11:00 – 19:00（時間変更あり）
CLOSE：木曜日
駐車場：20台
ホームページ
[https://www.marimocafe.com/](https://www.marimocafe.com/)
WEB注文サイト
[https://marimo-delivery.com/](https://marimo-delivery.com/)
Instagram
[https://www.instagram.com/marimo.cafe.dining/](https://www.instagram.com/marimo.cafe.dining/)
![](2026-03-marimo-cafe-dining-3.jpg)
![](2026-03-marimo-cafe-dining-4.jpg)
![](2026-03-marimo-cafe-dining-5.jpg)
![](2026-03-marimo-cafe-dining-6.jpg)
` },
  { slug: "2025-12-kiwifruit", date: "2025-12-26", cat: "お知らせ", title: "【メディアブレインアグリエール】キウイフルーツ販売開始のお知らせ", thumb: "2025-12-kiwifruit-1.webp", src: "https://www.media-b.com/uncategorized/【メディアブレインアグリエール】キウイフルー/", body: `
![](2025-12-kiwifruit-2.webp)
## メディアブレイングループ【メディアブレインアグリエール】では、
毎年ご好評をいただいておりますキウイフルーツの販売を、今年も開始いたしました。
今年は、定番で安定した美味しさの【ヘイワード】に加え、なかなか市場に出回らない“幻のキウイ”とも呼ばれる希少品種【香緑（こうりょく）】を、数量限定でご用意しております。【香緑】は、一玉一玉が大玉で、果肉はやわらかく、濃厚で深みのある甘さが特徴です。ひと口食べると、しっかりとした食べ応えと自然の甘みが口いっぱいに広がり、贈り物としても、ご自宅用としても大変おすすめのキウイフルーツです
![:キウイフルーツ:](2025-12-kiwifruit-3.png)
自然の恵みと、私たちの想いをたっぷり詰め込んだキウイを、ぜひこの機会にご賞味ください。ご注文は下記URLより承っております。
[https://mb-musubi.net/](https://mb-musubi.net/)※香緑は数量限定のため、なくなり次第終了となりますので、お早めにどうぞ
![:ピカピカ:](2025-12-kiwifruit-4.png)
[![](2025-12-kiwifruit-1.webp)](https://mb-musubi.net/)
` },
  { slug: "2025-12-delivery-delay", date: "2025-12-23", cat: "お知らせ", title: "【一部商品の遅延について（2025/12/23更新）】", thumb: "", src: "https://www.media-b.com/uncategorized/一部商品の遅延について（2025-12-23更新）/", body: `
一部商品の遅延について（2025/12/23更新）
現在、アスクル社のシステム障害に伴う物流量の大幅な増加の影響により、一部地域において 7～10営業日程度の遅延 が発生しております。お待ちいただいているお客様には、
多大なるご不便・ご迷惑をおかけしておりますこと、心よりお詫び申し上げます。
遅延解消に向け、順次発送・配達を進めておりますが、配送状況の影響により、ご注文のタイミングや商品によっては、年明けのお届けとなる可能性もございます。
最善・最短でお届けできるよう引き続き尽力してまいりますので、何卒ご理解賜りますようお願い申し上げます。
また、上記遅延に伴い、通常ご案内している納期回答につきましては、当面の間、「着日」のご案内を控え、出荷日のみの記載とさせていただきます。
ご不明な点やご相談がございましたら、お気軽にお問い合わせください。
` },
  { slug: "2025-12-branding-seminar", date: "2025-12-18", cat: "お知らせ", title: "ブランディングセミナー「人材不足の正体とは？」", thumb: "2025-12-branding-seminar-4.webp", src: "https://www.media-b.com/uncategorized/ブランディングセミナー「人材不足の正体とは？/", body: `
![](2025-12-branding-seminar-2.webp)
## 人材不足の正体とは？
山梨県初「日本でいちばん大切にしたい会社」大賞受賞企業の実践から見えた真実をお伝えします
「求人を出しても応募が来ない」「せっかく採用しても、すぐに辞めてしまう」「給与を上げても、人が集まらない」
こうした人材に関する悩みは、今や多くの中小企業が直面している共通課題です。しかし、その原因は本当に「給与」や「待遇」だけなのでしょうか。
本セミナーでは、山梨県内外で数多くの企業支援を行ってきた株式会社メディアブレインが、**「人材不足の本当の原因」**を、実際の企業事例とともに紐解いていきます。
## 今、行動しなければならない理由
2026年以降、人材不足はさらに深刻化すると予測されています。2030年には、全国で約644万人の労働力不足が見込まれており、多くの中小企業が「人材確保」を最重要課題として挙げています。また、中途採用にかかるコストも年々上昇し、1人あたり80〜100万円が必要になるケースも珍しくありません。
こうした環境下で求められるのは、条件競争ではなく、「選ばれる会社」になるための本質的な取り組みです。
## 本セミナーで得られること
### 1. 人材不足の本当の原因がわかる
表面的な問題にとどまらず、組織の内側に潜む根本原因を明らかにします。
### 2. 「選ばれる会社」になるための具体的な方法
社内の在り方から社外への伝え方まで、人と組織の両面から、実践的な考え方と戦略をご紹介します。
### 開催概要
日時：2025年1月29日（木）16：00〜17：00（受付 15：30〜）
会場：山梨県立図書館交流ルーム 101 （甲府市）
対象：経営者・管理職・リーダー
参加費：無料（要事前申込）
定員：会場30名（事前申込制）／ オンライン配信あり
### 講師紹介
![](2025-12-branding-seminar-3.png)
### 保坂 実範（ほさか みのり）
株式会社メディアブレイン
ブランドマーケティングチーム リーダー
山梨県内の介護施設や有名小売店などのコンサルティングの実績を持つ
ヒトと事業両軸のブランディングを担当
### 申し込みフォーム
![](2025-12-branding-seminar-1.webp)
` },
  { slug: "2025-11-winter-holiday", date: "2025-11-20", cat: "お知らせ", title: "2025冬期休暇のお知らせ", thumb: "2025-11-winter-holiday-2.png", src: "https://www.media-b.com/uncategorized/2025冬期休暇のお知らせ/", body: `
冬期休業日
令和7年12月27日（土）～令和8年1月4日（日）
### ※１２月２６日(金)のご注文は１２時３０分までの受付とさせていただきます。
商品により受付締日が異なります。事前に御確認願います。
[冬期休暇案内 2025 (2)](assets/news/2025-11-winter-holiday-1.pdf)
☆冬期休業中に業務が見込まれる場合は、事前に弊社営業担当にご相談ください。
☆冬期休業前のご注文の際には、着日の記載にご協力下さい。納品指定日のない注文書については、休業期間を除いた平日最短のご手配となります。
また運送便の混雑が予想され、遅延にて納品日に若干の変更が発生する可能性がございますので余裕をもってご注文ください。
年末における会計処理の関係で、12 月 25 日（木）までにご入金頂けますようお願い申し上げます。
弊社の支払日は 12 月 26 日（金）となります。弊社支払日について要望がございましたら、12 月 5 日（金）までにご一報いただけますようお願い申し上げます。
` },
  { slug: "2025-10-branding-seminar", date: "2025-10-27", cat: "お知らせ", title: "【終了いたしました】ブランディングセミナー「人を大切にする経営が未来をつくる」", thumb: "2025-10-branding-seminar-1.webp", src: "https://www.media-b.com/uncategorized/【参加費無料】【zoom参加可能】ブランディングセ/", body: `
![](2025-10-branding-seminar-1.webp)
## 山梨初の「日本でいちばん大切にしたい会社大賞」大賞受賞企業が実践する、事業と経営を成長させる両軸のブランディングとは？
山梨県で初となる「日本でいちばん大切にしたい会社」大賞受賞企業の取り組みを題材に、事業と経営の両面から成長を促す”人をたいせつにするブランディング”を解説するセミナーを開催します。
本セミナーでは、県内の商店や小規模事業者への支援実績をもつ当社スタッフが登壇し、地域企業が直面する「採用・定着・売上」の課題に対して、実際に成果を出した取り組みをもとに、実務に役立つ具体的な視点をお届けします。
### 開催概要
日時：2025年８月21日（木）・26日（火）14：00～15：00（受付 13：30～）
会場：山梨県立図書館交流ルーム 101 （甲府市）※オンライン配信あり
対象：経営者・管理職・リーダー
参加費：無料（要事前申込）
定員：会場30名（事前申込制）／ オンラインは無制限
### 講師紹介
![](2025-10-branding-seminar-2.png)
### 保坂 実範（ほさか みのり）
株式会社メディアブレイン
ブランドマーケティングチーム リーダー
山梨県内の介護施設や有名小売店などのコンサルティングの実績を持つ
ヒトと事業両軸のブランディングを担当
` },
  { slug: "2025-09-youth-yell", date: "2025-09-11", cat: "お知らせ", title: "ユースエール認定企業に認定されました！", thumb: "2025-09-youth-yell-1.jpg", src: "https://www.media-b.com/uncategorized/youth-ale/", body: `
ユースエール認定企業とは、若年層（新卒者を含む若者）の採用・育成に積極的であり、雇用管理や職場環境などの面で優良と判断された
中小企業に対して与えられるものです。
山梨労働局 印刷用／ユースエール認定企業一覧
![](2025-09-youth-yell-1.jpg)
メディアブレインでは、以下の取り組みに力を入れてまいりました。
・新卒、若手社員が安心して働き、成長できる教育や研修の機会を設けること・DX、ICTを活用した業務の効率化による残業時間の低減・休暇を取りやすい環境づくりと福利厚生の充実
上記取り組みを評価いただき、山梨県で14番目のユースエール認定企業として令和7年8月27日に認定いただきました。9月11日には弊社1階スペースにて甲府公共職業安定所や山梨労働局の方をお招きし、認定書交付式を開催いたしました。
弊社代表コメント
若年層に優良な企業、として認定をいただき、大変光栄に思います。名だたる企業様に続いて山梨県で14番目とのことですが、全国平均で見ると山梨はまだまだ認定企業が少ない地方だと思います。
この度の認定を受けて、より一層地域の皆様とともに山梨の発展に貢献し続ける企業でありたいと考えております。社員一人ひとりが活き活きと働ける職場づくりを推進し成長を続けていきたいと考えておりますので、どうぞ今後ともご指導・ご支援を賜りますようお願い申し上げます。
[002185591](assets/news/2025-09-youth-yell-2.pdf)
` },
  { slug: "2025-09-solution-fair-2025", date: "2025-09-02", cat: "お知らせ", title: "【参加費無料】SolutionFair2025開催！", thumb: "2025-09-solution-fair-2025-2.jpg", src: "https://www.media-b.com/uncategorized/mbfair2025/", body: `
## メディアブレイン主催 Solustion Fiar2025開催！
![](2025-09-solution-fair-2025-2.jpg)
### 詳細はこちら
![](2025-09-solution-fair-2025-1.jpg)
### 開催概要
日時：2025年9月9日（火）10：00～16：00
会場：山梨県立図書館イベントブース
参加費：無料（事前申込にて特典あり）
### 出店ご協力予定企業様
シャープ株式会社
株式会社ナカヨ
ダイワボウ情報システム
T3works合同会社
株式会社メディコス
### お申込み・お問い合わせはこちら↓↓↓
(このイベントは終了しました)
※予定定員に達し次第受付終了となります。
` },
  { slug: "2025-08-newsletter", date: "2025-08-12", cat: "お知らせ", title: "【 社内報 】2025年6,7月発行！", thumb: "2025-08-newsletter-2.webp", src: "https://www.media-b.com/uncategorized/【-社内報-】2025年6-7月発行！/", body: `
![](2025-08-newsletter-2.webp)
2025年6,7月、社内報が発行されました！
今月のトピックは以下になります！
- 社員の「やってみたい」を形に
- 農業の未来へ、種をまこう！
- MB pick UP
- 「人をたいせつにする経営」が未来をつくる。
- 一人ひとりのしあわせを、空気で支える。
中身を詳しく知りたい方は下のバナーをクリックしてください！ 以前発行された社内報も見えます！
[![](2025-08-newsletter-1.png)](https://mb-recruit.com/newsletter/)
` },
  { slug: "2025-07-summer-holiday", date: "2025-07-02", cat: "お知らせ", title: "2025年 夏季休業日のお知らせ", thumb: "", src: "https://www.media-b.com/uncategorized/2025年-夏季休業日のお知らせ/", body: `
夏季休業日
令和7年8月13日（水）～令和7年8月15日（金）
アイテムにより受付締日が異なります。事前に御確認をお願い致します。
拝啓　盛夏の候、貴社ますますご盛栄のこととお慶び申し上げます。
平素は格別のご高配を賜り、厚く御礼申し上げます。
さて、誠に勝手ながら、弊社では以下の期間を夏季休業とさせて頂きます。
皆様にはご不便をおかけしますが、何卒ご了承の程宜しくお願い申し上げます。
引き続き倍旧のご厚情を賜りたく、切にお願い申し上げます。
休業日：令和7年8月13日（水）～令和7年8月15日（金）
【8/18(月)より通常発送となります。】
アイテムにより受付締日が異なります。事前に御確認願います。
※夏季休業前のご注文の際には、着日の記載にご協力下さい。
※外注商品につきましては商品手配が異なりますので、納期について担当営業にご相談ください。
※休業前後の混雑が予想されます。また、運送便等の遅延にて納品日に若干の変更も発生する
可能性もございます。御迷惑をお掛け致しますが御了承をお願い申し上げます。
` },
  { slug: "2025-06-sannichi-ice-slurry", date: "2025-06-12", cat: "お知らせ", title: "山日新聞へ掲載されました！「アイススラリー」とは？", thumb: "2025-06-sannichi-ice-slurry-1.png", src: "https://www.media-b.com/uncategorized/山日新聞へ掲載されました！「アイススラリー」/", body: `
![](2025-06-sannichi-ice-slurry-1.png)
2025年6月12日掲載
[アイススラリー説明資料はコチラから！](assets/news/2025-06-sannichi-ice-slurry-2.pdf)
` },
  { slug: "2025-04-sdgs-kids", date: "2025-04-21", cat: "お知らせ", title: "こども達と考えるSDGｓのカタチ", thumb: "2025-04-sdgs-kids-2.jpg", src: "https://www.media-b.com/uncategorized/こども達と考えるsdgｓのカタチ/", body: `
![](2025-04-sdgs-kids-1.jpg)
3月22日（土）に開催された「おしごとたいけんクイズラリー」に出展し、当社のSDGsへの取り組みや事業活動についてご紹介しました。
準備段階からはリモート勤務のメンバーも含め、全社員が一体となってプロジェクトを進行。当日は多くのこどもたちにブースへお越しいただき、にぎわいのある一日となりました。
他社の展示からも多くの刺激を受け、今後のSDGs活動に活かせるヒントを得る貴重な機会となりました。
「何かが起きてから対応する」のではなく、事前の備えや予防の視点を持つことの大切さを再認識し、安全・安心につながる仕組みづくりや、エコ素材の活用、使用済み資材の見直しなど、さまざまなアイデアが生まれました。
今回の取り組みをきっかけに、次年度以降はさらに前向きで実りある活動へとつなげていけるよう、社内でも継続して工夫やチャレンジを重ねていきます！
![](2025-04-sdgs-kids-2.jpg)
` },
  { slug: "2025-04-gw-holiday", date: "2025-04-15", cat: "お知らせ", title: "2025年 GW休業日についてのお知らせ", thumb: "", src: "https://www.media-b.com/uncategorized/2025年-gw休業日/", body: `
GW休業日
5月3日（土）～5月6日（火）
アイテムにより受付締日が異なります。事前に御確認をお願い致します。
| 4月26日 | 4月27日 | 4月28日 | 4月29日 | 4月30日 | 5月1日 | 5月2日
| 土 | 日 | 月 | 火 | 水 | 木 | 金
| 休み | 休み | 通常営業 | 休み | 通常営業 | 通常営業 | 通常営業
| 5月3日 | 5月4日 | 5月5日 | 5月6日 | 5月7日 | 5月8日 | 5月9日
| 土 | 日 | 月 | 火 | 水 | 木 | 金
| 休み | 休み | 休み | 休み | 通常営業 | 通常営業 | 通常営業
GW期間の注文
※自社倉庫商品の場合
5月 2 日 14：00までの 受注　5月 2 日　発送
①休業前後の混雑により、運送便等の遅延により納品日に若干の変更が生じる可能性もございます。ご不便をおかけいたしますが、何卒ご了承いただけますようお願い申し上げます。なお、ゴールデンウィーク休業前のご注文につきましては、着日の記載にご協力いただけますようお願い申し上げます。
②弊社の山梨倉庫の商品については、通常通りの出荷対応となります。納期指定がある場合は注文書に記載いただけますようお願いいたします。なお、仕入先商品やメーカー直送商品などにつきましては、〆時間や納期が通常と異なる可能性がございます。
③ゴールデンウィーク期間の流通も混雑する恐れがございますので、お早目のご注文をお待ちしております。ご不明な点がございましたら、担当営業までお問い合わせください。
` },
  { slug: "2025-04-newsletter", date: "2025-04-03", cat: "お知らせ", title: "【 社内報 】2025年4月発行！", thumb: "2025-04-newsletter-2.webp", src: "https://www.media-b.com/uncategorized/【-社内報-】2025年4月発行！/", body: `
2025年4月、社内報が発行されました！
今月のトピックは以下になります！
- 山梨県初！「日本でいちばん大切にしたい会社大賞」受賞！
- メディアブレイン全グループ紹介
- 福利厚生ルール電子化！
- 2月度の表彰者 ご紹介
中身を詳しく知りたい方は下のバナーをクリックしてください！ 以前発行された社内報も見えます！
[![](2025-04-newsletter-1.png)](https://mb-recruit.com/newsletter/)
` },
];
const newsList = newsPosts.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
const NA = (f) => { if (/^(https?:|\/)/.test(f) || f.includes('/')) return f; const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/news/${existsSync(join(OUT, 'assets/news', r)) ? r : f}`; };
// 社内報へのリンクは、プレビューでは PC 内のコピー（NEWSLETTER）へ向ける
const nbody = (p) => (NEWSLETTER.startsWith('http') ? p.body : p.body.split('https://mb-recruit.com/newsletter/').join(NEWSLETTER));
const ncard = (p) => `<a href="news/${p.slug}.html" class="ncard nw rv" data-c="${esc(p.cat)}"><div class="im">${p.thumb ? `<img src="${NA(p.thumb)}" alt="" loading="lazy">` : `<img class="logo-ph" src="${A('logo.png')}" alt="" loading="lazy">`}</div><div class="meta"><time datetime="${p.date}">${p.date.replace(/-/g, '.').slice(2)}</time><span class="ct">${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3>${p.tags ? `<div class="tg">${p.tags.map((x) => '#' + x).join(' ')}</div>` : ''}</a>`;
// 記事下の導線: 内容に合わせた関連ページ（最大3つ）＋お問い合わせ
const nrel = (p) => {
  const t = p.title + p.body; const r = [];
  if (/GROW|飲食|marimo|キッチンカー/i.test(t)) r.push(['sites/growth-lab/index.html', 'Growth Lab（飲食店のデジタル支援）'], ['business-food.html', '飲食事業部']);
  if (/社内報|MB STORY/.test(t)) r.push([NEWSLETTER, 'デジタル社内報 MB STORY']);
  if (/書籍|著書|講演|講話/.test(t)) r.push(['e1000.html', 'アントレプレナーシップ1000']);
  if (/休業|休暇|遅延|ご注文/.test(t)) r.push(['business-bp.html', 'ビジネスパートナー（OA卸）']);
  if (/BIGPAD|ビッグパッド|Solution|セミナー|ブランディング|アイススラリー/i.test(t)) r.push(['service.html', '取扱商品・サービス']);
  if (/ユースエール|健康優良|大切にしたい会社|採用/.test(t)) r.push(['recruit.html', '採用情報']);
  const u = [...new Map(r.map((x) => [x[0], x])).values()].slice(0, 3);
  if (!u.length) u.push(['service.html', '取扱商品・サービス']);
  return `<div class="post-cta"><p>取材・講演のご依頼や、商品・サービスについてのご相談は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p><a class="btn" href="contact.html">お問い合わせ →</a>${u.map(([h, x]) => `<a class="btn line" href="${h}">${x}</a>`).join('')}</div>`;
};


// 取扱商品の一覧（service.html の「Means」と business-am.html のチップ）。5番目はリンク先（商品の詳細ページ products/<slug>.html。下の products を参照）。
const services = [
  ['ホームページ・DTPデザイン制作', '専門チームがWebデザイン、ホームページ、ECサイトを制作します。', 'Web', 's-web.jpg', 'web.html'],
  ['複合機（SHARP）', '最新機種から中古まで。カラー・モノクロ両対応でご提案します。', 'OA', 's-copy.jpg', 'products/copy.html'],
  ['Gプリ | GiftPrinter', '本体・保守・トナーなどのプリンターコストをまとめて最適化。', 'OA', 's-gprint.jpg', 'products/gift-printer.html'],
  ['レーザープリンター', 'CANON・EPSONなど各メーカーを、業務に合わせてご提案。', 'OA', 's-laser.jpg', 'products/laser-printer.html'],
  ['トナー・インクカートリッジ', '純正・汎用・リサイクル品から、ご要望に合わせて選べます。', 'OA', 's-toner.jpg', 'products/toner-ink.html'],
  ['コピー機・プリンター修理', '不具合・故障時の修理とメンテナンスに対応します。', 'OA', 's-repair.jpg', 'products/maintenance.html'],
  ['OA機器レンタル', '会議やイベントにも。必要な期間だけレンタルできます。', 'OA', 's-rental.jpg', 'products/oa-rental.html'],
  ['パソコン・その他機器', '毎日使うパソコンを、用途と予算に合わせてご提案。', 'ICT', 's-pc.jpg', 'products/pc.html'],
  ['ビジネスフォン', '移転・増設・入替まで。通話環境をトータルで整えます。', 'ICT', 'products/phone-hero.jpg', 'products/business-phone.html'],
  ['オフィス家具', 'デスク・イス・書庫まで、移転や老朽化の入替をサポート。', 'Office', 's-furniture.jpg', 'products/office-furniture.html'],
  ['オフィスセキュリティ', '複雑化するサイバー攻撃に、統合的なセキュリティで備えます。', 'ICT', 's-security.jpg', 'products/security.html'],
  ['デジタルサイネージ', '店頭・施設の映像表示で、集客と情報発信を支援します。', 'Digital', 's-signage.jpg', 'products/digital-signage.html'],
  ['ビッグパッド', 'ペーパーレス会議や遠隔会議に。プレゼンの説得力を高めます。', 'Digital', 's-bigpad.jpg', 'products/bigpad.html'],
  ['空気清浄機', 'SHARP プラズマクラスター搭載の業務用空気清浄機。', 'Office', 's-air.jpg', 'products/air-cleaner.html'],
];
// service.html の各「コト」のタグ → 商品の詳細ページ
const TAG_PD = { '複合機': 'copy', 'Gプリ': 'gift-printer', 'トナー・インク': 'toner-ink', '修理・保守': 'maintenance', 'OAレンタル': 'oa-rental', 'ビジネスフォン': 'business-phone', 'パソコン': 'pc', 'セキュリティ': 'security', 'デジタルサイネージ': 'digital-signage', 'ビッグパッド': 'bigpad', 'オフィス家具': 'office-furniture', '空気清浄機': 'air-cleaner' };
// 導入実績は下の cases（works/<slug>.html を生成）にまとめた。旧 works 配列の11件はすべて cases に移行済み。
// ---------- 導入実績（works/<slug>.html）。本文は現行 media-b.com の /case/caseNN/ と事例記事の原文（取材当時の内容） ----------
// 事例の追加方法: cases に1件足して `node build.mjs`。画像は assets/works/ に置く（500KB超は '-1200.jpg' の縮小版があれば自動でそちらを使う）。
//   biz: 関連する事業（'bp' / 'am' / 'it' / 'food'）。事業の詳細ページの「関連する導入実績」に出る。 topic: お問い合わせの関心分野（contact.html?topic=）
const WK = (f) => { const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/works/${existsSync(join(OUT, 'assets/works', r)) ? r : f}`; };
const cases = [
  { slug: 'fortis', src: 'https://www.media-b.com/case/case16/', name: 'FORTIS フォルティス 様', area: '山梨県中巨摩郡昭和町', ind: '自動車内外装パーツ販売・取付／カスタム／カーオーディオ／カーセキュリティ／ボディケア／ナビゲーションなど電装品 他', chips: ['ホームページ', '流通・小売業'], biz: ['it', 'am'], topic: 'web',
    summary: '見た目や運用の仕方を見直し、ホームページをリニューアル。', catch: '更新のしやすさやデザイン一新を目指して、ホームページをリニューアル', purpose: '自社での更新・デザインの一新', service: 'ホームページ＆コンサル', site: ['https://www.fortis-136.com/', 'FORTIS フォルティス Webサイト'],
    imgs: ['fortis-1.jpg', 'fortis-2.jpg', 'fortis-3.jpg', 'fortis-4.jpg'],
    about: ['車のカスタム、セキュリティー、オーディオ、ナビゲーション、ボディケアなど、大切なクルマをトータルでサポート', '平成19年にオープンし、平成25年から現在地に移転し、気軽に立ち寄れるカーショップとして大人気のフォルティス。カーショップというと車好きのマニアが集まるというイメージがあるが、フォルティスでは、インターネットで購入したパーツや部品の取り付けや車に詳しくない人からの相談にも気軽に応じてくれる。また、既製品にはない箇所へのパーツ取り付けなども行っているので、自分だけの便利で使いやすい車に仕上げることも可能。車に乗っている全ての人にとって頼りになるショップだ。'],
    issue: ['コスト負担の少ないホームページ制作の提案を受け、リニューアルを決意。', 'ホームページで最も更新頻度が高いのが施工事例のページですが、以前のホームページでは自社更新が複雑で業者に頼んでいました。とても不便でしたし、長年運用してきたサイトなので見た目も若干古く感じていた時にメディアブレインさんから補助金を使ったホームページのリニューアルの提案をいただきました。コスト的に負担も少なく、更新も簡単、見た目も綺麗なホームページに生まれ変わって大変嬉しく思いました。'],
    result: ['公開後のフォローがとても助かりました。お客様からの評判もとてもいいです。', 'ホームページをリニューアルしてから一番ありがたいのは、公開してからの相談に気軽にのってくれることです。初めの頃は、分からない事があった時、1日に何回も連絡したこともありました（笑）今では、更新作業も簡単にできるようになりましたし、リアルタイムで情報を更新できるのは本当に助かります。お客様からの評判も良く、問い合わせの数も格段に増えました。'] },
  { slug: 'iris-ryuo', src: 'https://www.media-b.com/case/case15/', name: 'アイリス調剤薬局 竜王店 様', area: '山梨県甲斐市', ind: '調剤薬局業務（お薬処方・服薬指導・健康、生活に関するアドバイス等）', chips: ['看板・デジタルサイネージ', '医療・福祉'], biz: ['am', 'it'], topic: 'place',
    summary: '新店舗オープンにつき看板とTVを設置。', catch: '新店舗オープンにつき、看板とTVを設置', purpose: '快適な待ち時間の提供と、店舗名と場所の認知度アップ', service: 'LED内照式自立サイン看板＆40型TV',
    imgs: ['iris-ryuo-1.jpg', 'iris-ryuo-2.jpg', 'iris-ryuo-3.jpg', 'iris-ryuo-4.jpg'],
    about: ['「薬局体験に『優しさ』を」をモットーに2020年オープン', '2020年に甲斐市に県内4店舗目としてオープンしたアイリス調剤薬局竜王店。もっと便利に気軽に薬局を利用してもらえるよう、来店前に処方箋を送信しておいて待ち時間を短縮したり、タブレットを使用した服薬指導や生活アドバイス、各種キャッシュレス対応など、ただ薬を処方するだけではない新しいスタイルの調剤薬局を目指している。'],
    issue: ['今までも色々な制作物をお願いしていたので、新店舗の看板もお願いすることにしました。', 'メディアブレインさんというとOA機器のイメージがあったんですが、チラシなどのデザインもやっていることを知り、パンフレットや封筒、名刺、チラシなどのデザインをお願いしていました。今回新しく店舗をオープンするにあたって、色々なものを制作してもらっているので、信頼感もあり看板の制作をお願いしました。ほとんどデザイン系はお願いしているので全体の統一感が図れて、ブランディングにも役立っています。'],
    result: ['打ち合わせから納品後のフォローまで、全て任せられるので本当にありがたいです。', 'もともとロゴを制作してもらい、そのイメージに合わせて全ての印刷物や制作物に統一感を持たせながら制作してもらっています。案件によって、どのようなデザインにしたらいいのかを良く分かっているので、何でも相談できるところが助かります。価格もお手頃で、導入がしやすく、取り付けなども行ってくれるのも嬉しいです。また、納品後もこまめに顔を出し様子を聞いてくれます。ここまで手厚くフォローしてくれるところはあまりないと思います。'] },
  { slug: 'tokyo-fukko', src: 'https://www.media-b.com/case/case14/', name: '東京福幸株式会社 様', area: '山梨県南巨摩郡富士川町', ind: '建築物内外塗装材・床材・防水材など建築材製造および工事土木資材・三井化学㈱加工品・工業薬品などの製造と販売', chips: ['ホームページ', '不動産・建設業'], biz: ['it', 'am'], topic: 'web',
    summary: '見た目や運用の仕方を見直し、ホームページをリニューアル。', catch: '見た目や運用の仕方を見直し、ホームページをリニューアル', purpose: 'デザイン性のアップと効果的な運用', service: 'ホームページ＆コンサル', site: ['https://tokyofukko.co.jp/', '東京福幸株式会社 Webサイト'],
    imgs: ['tokyo-fukko-1.jpg', 'tokyo-fukko-2.jpg', 'tokyo-fukko-3.jpg'],
    about: ['舗装材から外壁や内装壁など、多彩なジャンルのラインナップ', '『自然』をテーマに土や砂から造るエコな商品を目指す建築資材メーカーである東京福幸株式会社。意匠性や素材の特性を活かしながら、居心地の良い空間を創造し、優しく穏やかな質感にこだわりながら温かみの伝わる伝統や、新しく斬新な商品開発に取り組んでいる。'],
    issue: ['自分で作成し運用してきたホームページを、もっと便利にかつ有効に活用できるようリニューアルしました。', '今までのホームページは自分で作成し、更新作業等も1人で行っていました。しかし、何を伝えたいかが曖昧で、見た目や見やすさも見直したくてホームページのリニューアルを検討していました。メディアブレインさんにお願いしたところ、デザインや見やすさが向上しただけでなく、有効な運用の仕方のアドバイスなどもしてくれるのでとても助かっています。'],
    result: ['新規のお客様からの問い合わせがすごく増えました。', '今まで、業者様からの問い合わせがメインだったんですが、リニューアル後は一般のお客様からの問い合わせが増え、少し驚いています。「ホームページを見て一目ぼれした」との嬉しいお言葉もいただいたこともあります。ホームページのアクセス解析を元に更新やSEO対策のアドバイスもしてくれるので、これからもっと充実したホームページに育てていこうと思っています。'] },
  { slug: 'rehabilidou', src: 'https://www.media-b.com/case/case13/', name: 'デイサービス リハビリ道 様', area: '山梨県甲斐市', ind: '1日型・地域密着型デイサービス', chips: ['ホームページ・チラシ', '医療・福祉'], biz: ['it', 'am'], topic: 'web',
    summary: '新規オープンに合わせて、認知度アップと集客を目指してホームページとチラシを作成。', catch: '新規オープンに合わせて、認知度アップと集客を目指してホームページとチラシを作成', purpose: '認知度アップ・集客', service: 'ホームページ・チラシ（ロゴ・名刺も制作）',
    imgs: ['rehabilidou-1.jpg', 'rehabilidou-2.jpg', 'rehabilidou-3.jpg', 'rehabilidou-4.jpg'],
    about: ['理学療法士が立ち上げた、「歩行」と「趣味活動」を応援する地域密着型の1日型デイサービス', 'リハビリ道は「いつまでも自分の足で歩きたい」「大好きな趣味をこれからも楽しみたい」そんな何気ない日常を快適に過ごせるよう、理学療法士の資格を持ったスタッフを中心に誠心誠意、利用者様に接しているデイサービス。マシンだけに頼らず、個人個人のペースに合わせて無理のない範囲で行える、趣味活動を通してのリハビリや仲間と一緒に和気あいあいと行えるリハビリなど、楽しく長く続けることのできるメニューを提案している。もちろん、リハビリ病院などで行うような本格的なリハビリも行える。'],
    issue: ['まずは名刺の作成を依頼。その流れでホームページやチラシの作成をお願いしました。', 'オープン準備を始める段階で名刺を安く作ってくれる業者を探していたところメディアブレインさんにたどり着きました。いろいろな案件の窓口を1本化したいと考えていたんですが、最初に会社に訪問して打ち合わせをさせて頂いた時に、担当者の対応が丁寧で素晴らしかったのですぐにお願いをしました。その際にロゴ作成やホームページ、チラシの作成もやっていることを知り、オープンに向けて作成を依頼しました。'],
    result: ['作りっぱなしではなく、その後の反響やサイトの更新に関してなど、気にかけてもらい助かっています。', '最初にロゴ作成を依頼して、それを使ったチラシとホームページの作成を行いました。新聞折込の反響が0.01％～と言われる中で、12,000部新聞に折り込んで5件の反響を得ることができました。また、ホームページに関しても、更新の大切さを教えてもらい日々努力した結果、上位表示されるようになったのはとても嬉しく思います。今後も幅広く展開していきたいと考えているので、その際のPRに関してもメディアブレインさんにお願いしようと思っています。'] },
  { slug: 'tsukada', src: 'https://www.media-b.com/case/case11/', name: 'のりもの工房 ツカダ 様', area: '山梨県中央市', ind: '新車・中古車販売、車検・点検整備', chips: ['感染対策', 'サービス業'], biz: ['am'], topic: 'place',
    summary: '有効な補助金・助成金の情報提供から、感染対策商品の導入までをサポート。', catch: '補助金や助成金の情報提供に感謝。コスト負担をかけずに、コロナ対策ができました。', purpose: 'コロナ感染対策に向けた社内環境の整備', service: 'アクリル板、アクリルスタンド、加湿機能付空気清浄機',
    imgs: ['tsukada-1.jpg', 'tsukada-2.jpg', 'tsukada-3.jpg'],
    about: ['新車・中古車販売、車検、点検整備。バイクから自転車まで、乗り物のことなら何でもおまかせ', '新車や中古車の販売や車検、点検整備など自動車だけでなく、バイク、自転車等乗り物の事なら何でも気軽に相談できるお店。より良いサービスを提供するために一切の妥協をしない、地域に密着したお店だ。現在、体操の内村航平選手でお馴染みの『JOYCAL～ジョイカル～』と業務提携し、新車の販売も順調に増加している。中でも車両価格・車検整備費用・税金類、半年ごとのオイル交換が7年分コミコミ定額で乗れる7MAXは大好評。'],
    issue: ['ほとんど知らなかった補助金や助成金の情報提供に感謝。軽い負担で感染予防対策を実現。', 'コロナウイルスが猛威を振るい始めてから、従業員やお客様に対する感染予防対策に頭を悩ませていたところ、メディアブレインさんから有効な補助金や助成金の情報を教えてもらい、すぐに加湿機能付き空気清浄機とアクリル板パーティション、消毒用アルコールスタンドを購入しました。JOYCALに加盟してから来客での商談も増えてきたのでとてもいいタイミングでいい情報をもらうことができました。低コストでのコロナ対策ができ、とても満足しています。'],
    result: ['空気を綺麗にするだけでなく、加湿機能もついていてとても重宝しています。', '空気清浄機を導入するまでは窓を開けての換気がメインだったんですが、冷房・暖房の効きが悪くお客様にも迷惑をかけていました。今は窓を閉めた状態で空気の浄化ができるのでとても助かっています。また、冬場には空気が乾燥するのが悩みでしたが、加湿機能が付いているので加湿器としても利用しています。アクリル板も全ての商談スペースに設置したので安心してお話ができ、お客様にも大変喜んで頂いています。'] },
  { slug: 'yamamoto', src: 'https://www.media-b.com/case/case12/', name: 'やまもと整骨院 様', area: '山梨県韮崎市', ind: '整骨院', chips: ['ホームページ', '医療・福祉'], biz: ['it', 'am'], topic: 'web',
    summary: 'ホームページ制作を検討する中で、メディアブレインをお選びいただきました。', catch: 'コストとデザイン性で制作を依頼。スマホサイトも標準装備で大満足。', purpose: '認知度アップと集客を目的としたホームページの作成', service: 'ホームページ',
    imgs: ['yamamoto-1.jpg', 'yamamoto-2.jpg', 'yamamoto-3.jpg', 'yamamoto-4.jpg'],
    about: ['地元に根付いた整骨院。身体の矯正だけでなく、EMSや自律神経治療、交通事故治療でも人気', 'やまもと整骨院は『Science of pain』を企業理念におき、平成28年4月1日設立した整骨院です。院内は落ち着いた雰囲気で患者さんがいつ来院されてもリラックスして治療にあたれるよう、スタッフ一同取り組んでいる。「身体の調子が悪いな」と感じたら、どんな小さなことでも気軽に相談できる地域に密着した整骨院だ。'],
    issue: ['オープン時のチラシ以外に広報活動はなし。順調に伸びてきた利用者様をもっと増やそうと、ホームページ制作を検討。', '平成27年の4月にオープンして以来、順調にご利用者様も増え、認知度も少しずつ向上しているのを実感していました。しかし広報活動はオープンの時のチラシしかやっていなかったため、3年ほど経った頃から少し頭打ちになってきました。そこで集客と認知度UPを目的にホームページの作成を考えていたところ、タイミングよくメディアブレインさんに出会いました。'],
    result: ['リーズナブルなコストとデザイン性の良さで、すぐにメディアブレインさんにお願いしました。', 'ホームページ制作を検討しているときは正直、いろいろな制作会社を調べていました。でも値段がすごく高かったり、デザイン的にピンとこなかったりと、どこに頼めばいいか悩んでいました。そんな時タイミングよく提案に来てくれたのがメディアブレインさんでした。見積りをもらって価格的にはOKで、制作実績を見ても他の制作会社さんよりも自分のイメージとピッタリだったので、すぐにメディアブレインさんにお願いしました。スマホサイトも標準で付いていて、更新作業も自分たちで簡単にできるので、とても助かっています。また、SEO対策にも効果的なやり方や何か困った時のアドバイスも的確でスピーディーなのもありがたいです。'] },
  { slug: 'shirane-nas', src: 'https://www.media-b.com/case/case07/', name: '有限会社シラネ精工 様', area: '山梨県南アルプス市', ind: '精密機器組立、業務用機器製造業 他', chips: ['セキュリティ・NAS', '製造・メーカー'], biz: ['it', 'am'], topic: 'ict',
    summary: '「COCORO NAS」導入で、外部からも社内資料にアクセスできる環境を実現。', catch: '社外に出るスタッフも多く「COCORO NAS」を導入。外部からアクセスできるようになり、タイムラグが解消されました。', purpose: '社外にいる社員の、社内資料へのリモートアクセス', service: 'COCORO NAS（ネットワーク接続ストレージサービス）',
    imgs: ['shirane-nas-1.jpg', 'shirane-nas-2.jpg', 'shirane-nas-3.jpg'],
    about: ['部材の発注から納品までの一貫生産で、細かなニーズにも対応する山梨の地元企業', '山梨県内・県外を問わず精密機器の製作、ハーネス製作、電気機械ユニット製作、制御盤製作等の業務を担うシラネ精工。部材の発注から納品までを一貫生産することでコストを抑え、技術、経験が必要な製品でも作業工程を細かく分けること（独自の工程細分化法）によって生産性をあげ、『短納期』『コスト削減』『量産対応』へのスピードを実現している。また、時代の流れと共に変化するお客様の細かいニーズにも迅速に対応できるのもシラネ精工の強みだ。'],
    issue: ['どこからでも、社内の資料を閲覧できるように', '以前から社内の共有資料を社内にいればどのパソコンからも閲覧することはできたのですが、社外に出るスタッフも多く外部からも社内資料を見ることができれば便利だと思っていました。メディアブレインさんに相談したところ、COCORO NASというアイテムを提案してもらいすぐに導入を決めました。外部からアクセスできるようになったことでタイムラグが解消され仕事の効率が大幅にUPしました。'],
    result: ['まだ使いこなし切れていない機能もたくさん。これからが楽しみです。', '現在、外部からのアクセスができるようになり便利になりましたが、ネット環境下でノートパソコンを使ってのアクセスがメインになっています。また、スマートフォンでのアクセス、閲覧も可能とのことなので今後さらに使いこなしていけばもっともっと便利になると思います。今、アナログからデジタルへの移行を積極的に進めているので、これからも便利な商品やサービスをどんどん提案して欲しいです。'] },
  { slug: 'shirane-bigpad', src: 'https://www.media-b.com/case/case06/', name: '有限会社シラネ精工 様', area: '山梨県南アルプス市', ind: '精密機器組立、業務用機器製造業 他', chips: ['ビッグパッド', '製造・メーカー'], biz: ['am'], topic: 'place',
    summary: '生産工程管理表などの「見える化」をBigPadで実現。会議資料が不要に。', catch: '生産工程管理表など必要な資料の「見える化」をBigPadで実現。会議資料の準備にかける時間が大幅に減りました。', purpose: '生産工程管理', service: 'ビッグパッド（BigPad）',
    imgs: ['shirane-bigpad-1.jpg', 'shirane-bigpad-2.jpg', 'shirane-bigpad-3.jpg'],
    about: ['部材の発注から納品までの一貫生産で、細かなニーズにも対応する山梨の地元企業', '山梨県内・県外を問わず精密機器の製作、ハーネス製作、電気機械ユニット製作、制御盤製作等の業務を担うシラネ精工。部材の発注から納品までを一貫生産することでコストを抑え、技術、経験が必要な製品でも作業工程を細かく分けること（独自の工程細分化法）によって生産性をあげ、『短納期』『コスト削減』『量産対応』へのスピードを実現している。'],
    issue: ['生産工程管理表など、必要な資料の「見える化」を実現。', '今までは必要な資料などを紙ベースで1枚1枚プリントし各自持ち寄って打ち合わせを行っていましたが、コストも手間もかかり生産性や効率化の面でとても大変な思いをしていました。BigPadを導入してからは、パソコン内の資料も簡単に全員で共有することができ、会社の課題でもあった資料の見える化が実現できました。若いスタッフからベテランの職人まで簡単に操作することで無駄な時間を削りスピーディーに業務を進めることができるようになりました。'],
    result: ['会議の時間も大幅に短縮。', '会議資料なども1人につき何枚も用意していた会議資料が必要なくなり、準備にかける時間が大幅にカットされました。BigPadは画面に表示した資料にホワイトボードのように書き込めて、それを保存しておくこともできるので資料の保管場所も取らずに大変助かっています。'] },
  { slug: 'medicos', src: 'https://www.media-b.com/case/case01/', name: '株式会社メディコス 様', area: '山梨県南アルプス市', ind: 'スポーツ施設・健康増進施設運営 他', chips: ['ホームページ', 'サービス業'], biz: ['it'], topic: 'web', note: 'メディコスは、メディアブレインのグループ会社です。',
    summary: '施設の認知度アップと会員獲得を目指し、ホームページをリニューアル。', catch: '施設の認知度アップと会員様の獲得増加を目指して、ホームページをリニューアルしました。', purpose: '施設の認知度アップと会員様の獲得増加', service: 'ホームページ＆コンサルティング',
    imgs: ['medicos-1.jpg', 'medicos-2.jpg', 'medicos-3.jpg', 'medicos-4.jpg'],
    about: ['それぞれのなりたい姿、やりたいことの基礎作りをしっかりとサポートする施設', 'メディコスは、人がイキイキと生きていくために、本来の自分を知り、心身共に心地よさを感じながらスポーツ活動、日常生活を送っていただきたい。そのために、ご自身の「からだ」の状態を知っていただき、みなさまがイキイキ気持ちよく活動していくための次のアクションへつながるお手伝いをしている施設です。'],
    issue: ['施設の認知向上と会員様獲得のために、ホームページをリニューアル', '以前からメディコスのPRと会員様の獲得のためにホームページをはじめとしたさまざまな広報活動は行っていましたがなかなか思うような反響が見えず、まずホームページの見直しを検討していたんです。今までのホームページはメディコスの事業の紹介ページで終わっていたんですが、メディアブレインさんの提案もあり、検索しやすく伝わりやすいランディングページにリニューアルしました。ただ、制作するだけでなくホームページへの滞在率やSEO対策などもアドバイスしてもらい、今でも月に1回くらいのペースでホームページの解析を行い、より反響が出るように共同作業でカスタマイズしています。'],
    result: ['さらに効果の期待できるホームページへ', 'おかげさまで当社で展開している子どもの運動能力を育てる「忍者ナイン」への2021年2月の新規会員獲得数が全国326校中第4位という好成績を上げるまでになりました。スポーツ施術を利用される高校生のアスリートの方も徐々に増加しており、確実に以前よりもホームページが機能し始めていると実感しています。これからもいろんなアドバイスをもらいながら、さらに効果の期待できるホームページに仕上げていこうと思っています。'] },
  { slug: 'sakakikai', src: 'https://www.media-b.com/case-industory/medical_welfare/brand_2021_sakakikai/', name: '社会福祉法人さかき会 様', area: '山梨県南アルプス市', ind: '社会福祉', chips: ['CI・ブランディング', '医療・福祉'], biz: ['it'], topic: 'web', kind: 'CI施策支援',
    summary: '【CI施策支援】「ともに生きる豊かな社会を創る」', catch: '「競争社会」から「共創社会」へ。ともに生きる豊かな社会を創る。', purpose: '次代に向けた新しいブランド・アイデンティティの構築', service: 'CI策定支援／20周年記念誌制作／オフィシャルサイト制作', site: ['https://sakakikai.com/', '社会福祉法人さかき会 オフィシャルサイト'],
    imgs: ['sakakikai-1.jpg', 'sakakikai-2.jpg', 'sakakikai-3.jpg'], labels: ['お客様について', '支援の内容', '支援を通して'],
    about: ['しあわせの創造を地域と共に', '南アルプス市に拠点を置く「さかき会」様は『しあわせの創造を地域と共に』を理念に、社会福祉の分野で地域の皆さまとともに多くの人たちと手を繋ぎ、暮らせる取り組みを進めていらっしゃいます。福祉施策は今に至るまで、措置の時代から変化をし続けていますが、私どもが感銘をうけたのが、【その人らしい「しあわせ」を創る】ことをご利用者様と同じ目線で“伴走”、伴に歩みながら支援されていることです。'],
    issue: ['CI策定から20周年記念誌、オフィシャルサイトまで', '次代に向けた新しいブランド・アイデンティティの構築を目的に、CI策定支援、20周年記念誌の制作、オフィシャルサイトの制作をお手伝いしました。'],
    result: ['あなたらしく、生きるしあわせ。', '私どもは制作の支援をさせていただく中で、「あなたらしく、生きるしあわせ。」を学びました。これからの時代は生き方や、カラダ、心、価値観の違いをお互いに認め合い、考え方だけでなく社会に関わることで「経済的」にもみんながそれぞれの豊かさを築いていく。社会福祉の分野で時代を先進的に切り開く「さかき会」様とより良い社会を築くことができるよう、これからも伴に歩んでいきたいと思います。'] },
  { slug: 'kiyosato-jam', src: 'https://www.media-b.com/case-industory/agriculture_forestry/brand_2021_kiyosatojam/', name: '農業生産法人 清里ジャム 様', area: '山梨県北杜市清里', ind: 'ジャム等の製造・販売、スモールフルーツの栽培', chips: ['リーフレット・ホームページ', '農林・水産業'], biz: ['it'], topic: 'web', kind: '制作支援',
    summary: '【制作支援】「幸せをビンに詰めて」', catch: '「幸せをビンに詰めて」。想いや情熱を形にする制作をお手伝いしました。', purpose: '新規開発商品のPR・販路拡大', service: 'リーフレット制作 及び オフィシャルサイトリニューアル', site: ['https://kiyosatojam.com/', '農業生産法人 清里ジャム オフィシャルサイト'],
    imgs: ['kiyosato-jam-1.jpg', 'kiyosato-jam-2.jpg', 'kiyosato-jam-3.jpg'], labels: ['お客様について', '支援の内容', '理念'],
    about: ['スモールフルーツに特化し、農家と連携した6次産業化を推進', '清里ジャム様は山梨県北杜市清里で、希少価値の高いカシスなどの「スモールフルーツ」を、ペクチンを使わない「低糖度ジャム」などの独自の製法に特化した「ジャム」製品や、コンフィチュール、ラスク、ビスコッティーなども手掛ける農業生産法人様です。また、耕作放棄地を再生し自社の農園でカシス類などのスモールフルーツを栽培、農家の皆さんと協力した製品づくりを行い、6次産業化も進めています。'],
    issue: ['新商品のPRと販路拡大のために', '新規開発商品のPR・販路拡大を目的に、リーフレットの制作とオフィシャルサイトのリニューアルをお手伝いしました。'],
    result: ['幸せをビンに詰めて', '理念は「幸せをビンに詰めて」。食や農を通じ、消費者の皆様と農家のみなさん、そして作り手の全ての「幸せ」を願う気持ちを「ジャム」に込める。今回は企業様の優しさあふれる想いや情熱を形にする制作のお手伝いをさせていただきました。'] },
];
const wcard = (c) => `<a href="works/${c.slug}.html" class="card rv"><div class="im"><img src="${WK(c.imgs[0])}" alt="${esc(c.name)}" loading="lazy"></div><h3>${esc(c.name)}</h3><p>${esc(c.summary)}</p><div class="chips">${c.chips.map((x) => `<span>${x}</span>`).join('')}</div></a>`;

const card = (h, p, chips, img, href = '#') => `<a href="${href}" class="card rv"><div class="im"><img src="${A(img)}" alt="${h}" loading="lazy"></div><h3>${h}</h3><p>${p}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></a>`;

const biz = [
  ['BUSINESS PARTNER', 'OA機器卸売販売事業', 'オフィスサプライ品を幅広く取り揃え、独自の販売管理システムを構築。南アルプス市の物流センターから全国へ発送します。', 'business-bp.html', 'biz-bp.webp', '全国の販売店様の「売れる」を、支える。'],
  ['AREA MARKETING', 'OA機器・IT直販事業', '「売る」のではなく「お客様の役に立つ」を一番に。今必要な商品・サービスを的確に提案します。', 'business-am.html', 'biz-am.webp', 'お客様の「役に立つ」を、形にする。'],
  ['DIGITAL SOLUTION', 'ICTソリューション・ベンダー事業', 'ITをフル活用し、「実行支援」「現場関与」の高い施策でお客様の問題解決を支援します。', 'business-it.html', 'biz-it.webp', 'お客様の課題を、実行まで伴走する。'],
  ['FOOD SERVICE', '飲食事業部', 'キッチンカー、焼肉店、カフェ＆ダイニング。食を通じて、人と地域をつなぎます。', 'business-food.html', 'biz-food.webp', '人が集まり、地域がつながる場をつくる。'],
];
const tiles = `<div class="tiles">${biz.map(([en, ja, p, h, img, koto]) => `<a href="${h}" class="tile rv"><div class="im"><img src="${A(img)}" alt="${ja}" loading="lazy"></div><small>${en} ／ ${ja}</small><h3>${koto}</h3><p>${p}</p><span class="more">MORE</span></a>`).join('')}</div>`;

const quad = `<div class="quad">
<div class="rv"><b>01</b><h4>社員とその家族の<br>しあわせの追求</h4></div>
<div class="rv"><b>02</b><h4>お客様の<br>しあわせの追求</h4></div>
<div class="rv"><b>03</b><h4>持続可能な<br>地域社会の実現</h4></div>
<div class="rv"><b>04</b><h4>事業の<br>永続性と発展性</h4></div></div>`;

// ---------- pages ----------



// ---------- Vision: follows the previous HP (media-b.com/brand-vision/): red/white alternation, circle badges, line-art, value tabs ----------
// Copy is verbatim from media-b.com/company/ , /brand-vision/ and the 心得 poster.
const kokoroe = ['思いあう', '明るく', '感謝', '素直', '気持ちのいい挨拶', 'やりぬく', 'まずやってみる', '笑顔を絶やさない'];
const brandValues = [
  ['感謝の輪', 'thanks', ['私たちが「ありがとう」と言葉にすることで、', 'お客様も「この会社に出会えてよかった」と思ってくれる。', 'そのお客様も、その先でまた誰かに感謝される', '出来事を生むかもしれません。', 'そして巡り巡って――', '私たちの知らないところで、', '誰かの「ありがとう」が、スパイラルとなり', '私たちの力となる。', 'それが【感謝の輪】です。']],
  ['しあわせのストーリー', 'happiness', ['メディアブレインはお客様と共に未来を描く', '“しあわせの共創者”であり続けます。', '私たちの未来に繋がる、しあわせのストーリーを', '提供することが私たちの使命です。']],
  ['不屈と挑戦', 'illustrat_indomitable', ['失敗や困難を恐れずに挑み、', 'うまくいかない日も、一歩ずつ進み続けること。', 'それが私たちの姿勢であり、', 'お客様にとっても「メディアブレインは頼れる」と思っていただける理由になります。']],
  ['彩とリズム', 'illustrat_color', ['一人ひとりの個性、感性、アイデア。', '彩を加え、心地よいリズムでお客様と繋がり続けます。', '小さな積み重ねが商品そのもの以上の体験を生み出し、', '私たちのサービスはもっと心に残るものになります。']],
];
const spirit = ['わたしはあなたを応援する', 'どんな状況でも明るく楽しむことを忘れずに', 'まず前進行動でやってみよう', '失敗ウェルカム！チャレンジした素直な証。', '先陣を行く者こそ相手を思いあい、笑顔を届けよう　― Let’s Keep Smiling ―', '少しでも上を目指すべく、一人ひとりの豊かな想像力でKAIZENを忘れない', '困難を超えろ・期待を超えろ・自分を超えろ'];

// short version used on home + company
const vtrioSec = `<section class="soft"><div class="wrap">
${sh('Philosophy', '経営理念・心得・ブランドビジョン', 'vision.html')}
<div class="trio">
<a href="vision.html#philosophy" class="rv"><small>PHILOSOPHY ／ 経営理念</small><h3>しあわせの好循環<br>スパイラルの構築</h3><p>社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること。そこから、お客様・地域・社会のしあわせへ。</p><span class="more">VIEW</span></a>
<a href="vision.html#kokoroe" class="rv red"><small>MB SPIRIT ／ メディアブレインの心得</small><ul>${kokoroe.map((k) => `<li>${k}</li>`).join('')}</ul><span class="more">VIEW</span></a>
<a href="vision.html#brand" class="rv dark"><small>BRAND VISION</small><h3>あなたとつくる、<br>いまとミライ</h3><p>人と想いを輝く未来へ共に創造する挑戦者。<b>1000社1000人の志の創出</b>を。</p><span class="more">VIEW</span></a>
</div></div></section>`;

const badge = (en, ja, desc) => `<div class="bdg rv"><b>${en}</b><small>${ja}</small><hr><p>${desc}</p></div>`;

page('vision.html', 'ビジョン｜経営理念・心得・ブランドビジョン', '経営理念「しあわせの好循環スパイラルの構築」、メディアブレインの心得、ブランドビジョン「あなたとつくる、いまとミライ」。', phero('Vision', '経営理念・心得・ブランドビジョン', '私たちが働く「なぜ？」と、私たちの在り方。') + `
<section style="padding-block:40px 0"><div class="wrap"><div class="qchips rv"><a href="#philosophy"><b>01</b>経営理念</a><a href="#kokoroe"><b>02</b>メディアブレインの心得</a><a href="#brand"><b>03</b>ブランドビジョン</a></div></div></section>

<section class="ob" id="philosophy"><div class="wrap ob-g">
<div class="ob-l">${badge('PHILOSOPHY', '経営理念', '私たちが働く<br>「なぜ？」が凝縮されています')}</div>
<div class="ob-r">
<h2 class="ob-t rv">しあわせの好循環<br>スパイラルの構築</h2>
<div class="pv-g">
<div class="pv-i rv"><img src="${A('p-riren.png')}" alt="経営理念：しあわせの好循環スパイラル。01 社員とその家族のしあわせの追求、02 お客様のしあわせの追求、03 持続可能な地域社会の実現、04 事業の永続性と発展性" loading="lazy"></div>
<div class="pv-p">
<p class="phr rv">しあわせの好循環スパイラルとは、私たちが働く【なぜ？】が凝縮されています。私たちが定義する企業における社員のしあわせの土台は、<b>【社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること】</b>です。そのような企業を作っていく覚悟を持ち、そこから様々なしあわせが派生していくと考えております。</p>
<p class="phr rv">しかしながら、私【個人】と、私たち【企業】がより良くなっていくためには、私たちを取り巻く方々・お客様・環境・地域など（ステークホルダー）も共に良くなっていくことが必要不可欠です。何故なら私たちはそれらステークホルダーと繋がり存在しているからです。時代の大転換期において、これから求められる企業の意義は、目に見えない多くの価値をリソースとして社会貢献・社会の課題を解決することにあると考えます。</p>
<p class="phr rv">私たちメディアブレインを公器と捉え、地域の皆様、企業、団体、行政などと繋がり、コミュニティーの力で地域の持続可能を実現させていきます。それらの要素が、私たち企業の持続可能性にもつながり、より世の中から求められる企業へと成長していくと確信しております。そして<b>このスパイラルが螺旋的に進化し大きくなる</b>ことを目指していきます。</p></div></div>
<p class="ob-q rv"><small>みなさまと一緒に歩む100年</small>私たちはこれからも「幸福の好循環スパイラルの構築」という使命の下、社員とその家族、お客様、地域の皆様、そして社会に貢献する企業であり続けます。</p>
</div></div></section>

<section class="ob red" id="kokoroe"><div class="wrap ob-g">
<div class="ob-l">${badge('KOKOROE', 'メディアブレインの心得', 'To The Same Direction.<br>皆共に、同じ方向へ')}</div>
<div class="ob-r">
<h2 class="ob-t rv" style="font-family:var(--en);font-style:italic;letter-spacing:-.02em">To The Same Direction.</h2>
<p class="ob-sub rv">皆共に、同じ方向へ</p>
<ol class="kk-g">${kokoroe.map((k, i) => `<li class="rv"><i>${String(i + 1).padStart(2, '0')}</i><b>${k}</b></li>`).join('')}</ol>
<p class="kk-s rv">― Let’s Keep Smiling ―　<span>TEAM FIRST</span></p>
</div></div></section>

<section class="ob-hero" id="brand"><div class="wrap">
<div class="obh-h rv"><small>ブランドビジョン</small><b>BRAND VISION</b></div>
<h2 class="obh-t rv">あなたとつくる、いまとミライ</h2>
<img class="obh-s rv" src="${A('bv-text--LivingAsNature.svg')}" alt="Living as nature." loading="lazy">
<div class="obh-g">
<div class="obh-st"><h3 class="rv">ブランドステートメント</h3>
<p class="rv ln-big">誰もが人生の主人公。その主観を大切にしたい<br>1人1人の、わたしの、かけがえのないものをあなたと共にミライへ</p>
<p class="rv">わたしたちメディアブレインは多様性を認め合い<br>あなたらしさを大切にしていきたい</p>
<p class="rv">共に生きる人生の主人公たちが<br>お互いに光り輝くことができる光源として<br>わたしたちは存在してゆきます</p>
<p class="rv">歓喜しあって、感動しあって、心が揺さぶられる<br>たくさんの主人公たちの<br>壮大な物語が永きにわたり語り継がれてゆくように<br>一隅を照らす光となって歩んでゆきます</p></div>
<img class="obh-i rv" src="${A('bv-illustrat_vision.webp')}" alt="" loading="lazy"></div>
</div></section>

<section class="ob" id="mission"><div class="wrap ob-g">
<div class="ob-l">${badge('MISSION', 'ミッション', '企業が果たすべき使命や<br>存在意義')}</div>
<div class="ob-r">
<h3 class="ob-m rv">人と想いを輝く未来へ<br>共に創造する挑戦者<br><span>～Living as nature～</span></h3>
<div class="ob-mg"><div class="ob-mp">
<p class="rv">目に見えないたくさんの【大切】のために<br>わたしたちは目指します</p>
<p class="rv">ひとりの力は小さいけれど<br>たくさんの仲間たちとともに</p>
<p class="rv hl"><b>1000社1000人の志の創出</b>を<br>応援で溢れる地域づくりを実現し</p>
<p class="rv">共感と調和を通じて<br>歓喜と感動に満ちた未来を<br>共に形創る挑戦を続けていきます</p>
<a class="btn rv" href="e1000.html">アントレプレナーシップ1000 →</a></div>
<img class="rv" src="${A('bv-illustrat_mission.webp')}" alt="" loading="lazy"></div>
</div></div></section>

<section class="ob red" id="value"><div class="wrap ob-g">
<div class="ob-l">${badge('VALUE', '提供する価値', '企業が大切にしている<br>基本的な考えや信条')}</div>
<div class="ob-r">
<h3 class="ob-m rv" style="font-size:clamp(18px,2.4vw,28px)">私たちが提供することのできる「4つの価値」</h3>
<div class="vt-w rv"><div class="vt" role="tablist">${brandValues.map(([t], i) => `<button role="tab" data-i="${i}"${i ? '' : ' class="on" aria-selected="true"'}>${t}</button>`).join('')}</div>
<div class="vp-w">${brandValues.map(([t, im, ls], i) => `<div class="vp${i ? '' : ' on'}" data-i="${i}"><div><h4>${t}</h4>${ls.map((l) => `<p>${l}</p>`).join('')}</div><img src="${A('bv-' + (im === 'thanks' ? 'illustrat_thanks' : im) + '.webp')}" alt="" loading="lazy"></div>`).join('')}</div></div>
</div></div></section>

<section class="ob" id="spirit"><div class="wrap ob-g">
<div class="ob-l">${badge('SPIRIT', 'スピリット', '企業文化や働くメンバー<br>の心構え')}</div>
<div class="ob-r">
<h3 class="ob-m rv" style="font-size:clamp(18px,2.6vw,32px)">仲間と共に実現したい地域づくりと明るい未来へ</h3>
<div class="ob-mg"><ul class="sp-l">${spirit.map((t) => `<li class="rv">${t}</li>`).join('')}</ul><img class="rv" src="${A('bv-illustrat_spirit.webp')}" alt="" loading="lazy"></div>
<p class="sp-f rv">わたしたちの本気で感動を創り出し 幸せが、また次の幸せへ<br><b>それが MB Spirit！！！</b></p>
</div></div></section>`);

page('business.html', '事業案内｜OA機器卸・ICT・飲食', 'メディアブレインの4事業を紹介。OA機器卸売（ビジネスパートナー）、エリアマーケティング（直販）、デジタルソリューション（ICT）、飲食事業部。', phero('Business', '事業案内', 'モノを売る会社ではなく、お客様のコトを起こす会社として。4つの事業で、挑戦する人と地域を支えます。') + `
<section><div class="wrap">${tiles}</div></section>
${biz.map(([en, ja, p, h, img], i) => `<section${i % 2 ? '' : ' class="soft"'} id="${['bp', 'am', 'it', 'food'][i]}"><div class="wrap split"><div class="im rv"><img src="${A(img)}" alt="${ja}" loading="lazy" style="aspect-ratio:1;max-height:520px"></div><div class="rv"><div class="en-l" style="font-family:var(--en);color:var(--red);font-weight:700;letter-spacing:.24em;font-size:12px">${en}</div><h2 style="font-size:clamp(24px,3vw,38px);font-weight:900;margin:8px 0 16px">${ja}</h2><p class="lead">${p}</p><a class="btn" style="margin-top:28px" href="${h}">${ja}を詳しく見る →</a></div></div></section>`).join('')}`);

// ---------- 事業の詳細ページ（business-*.html） ----------
// 内容の根拠: 現行 media-b.com の /works/（BP）、/area-marketing-team/（AM）、/business/ と /outline/（ICT）、/事業案内-飲食事業部/（飲食）。
// 根拠のない数字・実績は載せない。不足している情報は todo（【要確認】の枠）に書く。画像は assets/business/（500KB超は '-1200.jpg' の縮小版を自動で使う）。
const BZ = (f) => { if (!f.includes('/') && !existsSync(join(OUT, 'assets/business', f))) return A(f); const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/business/${existsSync(join(OUT, 'assets/business', r)) ? r : f}`; };
const todoBox = (items) => (items.length ? `<section class="soft"><div class="wrap"><div class="todo rv"><h3>【要確認】公開前に確認が必要な点</h3><ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul><p>この枠は確認用です（公開前に外します）。</p></div></div></section>` : '');
const bizPages = [
  { id: 'bp', file: 'business-bp.html', en: 'Business Partner', short: 'ビジネスパートナー', ja: 'OA機器卸売販売事業<br>（ビジネスパートナー）', title: 'ビジネスパートナー｜OA機器・サプライ品の卸売', desc: '全国のOAディーラー様・販売店様向けのOA機器・オフィスサプライ品の卸売。独自の受発注・販売管理システムと、山梨県南アルプス市の自社物流センターから全国へ発送します。',
    img: 'biz-bp.webp', team: 'bp-team.jpg', catch: '全国の販売店様の「売れる」を、支える。',
    lead: ['メディアブレインは、OA機器・オフィスサプライ・デジタル・ICTの総合商社です。ビジネスパートナーグループでは、全国の事務機器系販売店様（OAディーラー様）、商社様、量販店様、官公庁などに向けて、OA機器やオフィスサプライ品を卸売販売しています。', '事務機器系販売店様にとって必要な、安定したOAマーケットの構築を「市場」「供給」「物流」の面からサポートします。オフィスサプライ品を幅広く取り揃えて独自の販売管理システムを構築し、山梨県南アルプス市の自社物流センターから全国へ発送しています。'],
    nums: [['約150', '社', '仕入先（OA機器メーカー様・サプライヤー様など）'], ['約3,000', '社', '納品先（販売店様・商社様・量販店様・官公庁など）'], ['200〜300', '社', '毎日の受注・発注・発送手配'], ['1,000', 'アイテム以上', '全国へ発送']],
    offers: [['OA機器', '複合機／レーザープリンター／インクジェットプリンター 等'], ['OAサプライ品', 'トナーカートリッジ／ドラムカートリッジ／インクカートリッジ 等'], ['オフィス機器', 'パソコン（ノートPC・デスクトップPC）／液晶モニター／ネットワーク機器（Wi-Fiルーター等）'], ['その他のOA関連商品', 'オフィス家電・家具（空気清浄機など）／セキュリティー機器（UTMなど）／情報家電（プロジェクターなど）']],
    strengths: [['お客様ごとの専属チーム', '見積依頼から在庫確認、商品の確保、発送日確定、納品日のご連絡まで、ご依頼ごとに専属のスタッフが営業と連携し、納品完了までサポートします。'], ['BPチーム（OAディーラー法人営業）', '全国のOAディーラー様へ、提案型の法人営業を行っています。プリンター消耗品や SHARP 製品など、様々な商品・サービスをご提案します。'], ['CSチーム（受発注・配送管理センター）', '独自の受発注・販売管理システムで、受注から納期対応、発送手配まで一貫して対応。毎日200〜300社、1,000アイテム以上の受注・発注・発送手配を行っています。'], ['自社の物流センター', '山梨県南アルプス市に自社の物流センターを設け、ご注文に対してスピーディで確実なお届けを実現しています。']],
    extra: `<section><div class="wrap split"><div class="im rv"><img src="${BZ('bp-model.png')}" alt="ビジネスパートナーグループの体制図（供給・物流・OA市場）" loading="lazy" style="background:#fff"></div><div class="rv">${sh('Network', '取引先・納品先')}
<h3 class="bz-h">主要取引先（敬称略）</h3><p class="bz-p">シャープビジネスソリューション株式会社／キヤノンマーケティングジャパン株式会社／株式会社大塚商会／ダイワボウ情報システム株式会社／カメイ株式会社　他 150社</p>
<h3 class="bz-h">主要納品先（敬称略）</h3><p class="bz-p">防衛省／農林水産省／内閣府／衆議院／特許庁／甲州市／韮崎市／北杜市／中央市／甲斐市／南アルプス市／笛吹市／甲府市／全日本不動産協会／やまなし産業支援機構　他</p>
<h3 class="bz-h">法人営業窓口</h3><p class="bz-p">山梨本社　〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}／FAX 055-268-2961<br>物流センター　山梨県南アルプス市</p></div></div></section>`,
    services: [['partner.html', 'ご販売店様へ', 'お取引の流れと窓口のご案内'], ['service.html#k-office', 'OA・複合機', '複合機・プリンター・トナー・保守修理・レンタル'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'サイネージ・ビッグパッド・空気清浄機']],
    news: (p) => /休業|休暇|遅延/.test(p.title), noWorks: 'ご販売店様向けの事例は、現在準備中です。直販・ICTの事例は導入実績の一覧からご覧いただけます。',
    cta: ['ご販売店様のお取引・お見積りを相談する', 'partner', 'office'],
    todo: ['数字（仕入先 約150社・納品先 約3,000社・毎日200〜300社・1,000アイテム以上）と主要納品先は、現行サイトの事業ページ（2024年10月更新）の記載です。最新の数字と、官公庁名などの掲載可否をご確認ください。', '主要取引先のシャープの社名が、現行の事業ページ（シャープマーケティングジャパン）と会社概要（シャープビジネスソリューション）で違います。今回は会社概要（2025年10月更新）に合わせました。', '2021年の旧ページにあった東京支店の記載は載せていません。現在も拠点がある場合はお知らせください。', 'チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。', 'ご販売店様向けの導入事例・お客様の声で、掲載できるものがあれば追加します。'] },

  { id: 'am', file: 'business-am.html', en: 'Area Marketing', short: 'エリアマーケティング', ja: 'OA機器・IT直販事業<br>（エリアマーケティング）', title: 'エリアマーケティング｜山梨のOA機器・IT直販', desc: '山梨県を中心に、複合機・OA機器・Gプリ・ホームページ制作などを直接ご提案するエリアマーケティングチーム。「売る」のではなく「お客様の役に立つ」を一番に。',
    img: 'biz-am.webp', team: 'am-team.jpg', catch: 'お客様の「役に立つ」を、形にする。',
    lead: ['メディアブレインの業績の多くを担っているのが、営業グループのエリアマーケティングチームです。主な仕事は、お客様が今必要としている商品やサービスを把握し、的確に提案していくこと。「売る」のではなく「お客様の役に立つ」ことを一番に考えて行動しています。', '山梨県を中心に、様々な業種の会社様にご提案しています。複合機の販売・修理、オフィス機器をはじめ、Webサイト・ECサイトの制作やDTPのデザイン制作、マーケティングなど、多岐にわたってお客様のお役に立てるよう活動しています。'],
    offers: [['OA機器', 'レーザープリンターやビジネスフォンなど、会社のオフィスに欠かせないものはなんでも取り扱っています。その中から、お客様に合ったものをご提案します。', 'am-oa.jpg', 'service.html#k-office'], ['Gプリ（GiftPrinter）', '本体費用と導入費用が無料で、初期費用0円で導入できる「Gプリ」（導入には一部条件があります）。複数のマシンメーカーから認定を受けたエンジニアが在籍しているため、トラブルにも迅速に対応できます。用途に合わせて、オフィスにぴったりの機種をご提案します。', 'am-gprint.jpg', 'service.html#k-office'], ['ホームページ・DTPデザイン', '専門のチームが、Webデザインやホームページ・ECサイト等を制作しています。テンプレートではなく、お客様のイメージに合わせて1から制作。ヒアリングを重ね、ご要望を形にします。', 'am-web.jpg', 'web.html']],
    items: true,
    strengths: [['幅広い提案力', 'コピー機・パソコンなどのオフィス商品から、ホームページ制作・広告制作まで、お客様の目的に合った商材をご提案します。お客様の日常がよりよいものになるよう、お客様の目線に立つことを忘れずに取り組んでいます。', 'am-s1.png'], ['お客様対応力', '迅速で丁寧な対応を心がけています。営業（AM）チームだけでなく、業務・IT・修理など社内の様々なチームが協力して問題を解決します。同じ問題が起きないよう、会社全体で共有して事前の対策もしています。', 'am-s2.webp'], ['問題解決力', 'お客様との会話から問題を見つけ、チームで共有し、解決案をつくってご提案し、実際に解決する。段階を踏みながら、チーム全員で迅速な問題解決に取り組みます。', 'am-s3.webp']],
    services: [['service.html#k-office', 'OA・複合機', '複合機・プリンター・トナー・保守修理・レンタル'], ['service.html#k-energy', '節電', '電気代を減らす（アイグリーズ）'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'サイネージ・ビッグパッド・オフィス家具'], ['web.html', '売れるHP', '問い合わせ・応募が来るホームページ']],
    news: (p) => ['2025-09-solution-fair-2025', '2025-06-sannichi-ice-slurry'].includes(p.slug),
    cta: ['導入のご相談・お見積りを依頼する', 'consult', 'office'],
    todo: ['チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。'] },

  { id: 'it', file: 'business-it.html', en: 'Digital Solution', short: 'デジタルソリューション', ja: 'ICTソリューション・ベンダー事業<br>（デジタルソリューション）', title: 'デジタルソリューション｜IT・Web・DTP・ICTの伴走支援', desc: 'ITをフル活用し、お客様の問題解決を「実行支援」「現場関与」で伴走。ホームページ・EC制作、ITツール導入、SFA・CRM・MA、AI活用、デジタルサイネージ、印刷・デザインまで。',
    img: 'biz-it.webp', team: 'it-team.jpg', catch: 'お客様の課題を、実行まで伴走する。',
    lead: ['ITをフル活用し、お客様の「問題解決」や「顧客要求」を実現します。Web制作、DTP関連のデザイン・制作・印刷まで行っています。', 'IT専門家チームによる伴走型支援で、「経営効果」の高い、持続可能なプロジェクトを推進します。企業様の「課題解決」に必要な様々な実行プロセスを専門家がファシリテーションし、「実行支援」「現場関与」の高い施策をともに進めます。'],
    offers: [['IT活用・DX支援', '', '', '', ['Webマーケティング', 'ITコンサルティング', '各種ITツール導入支援', 'SFA（営業支援システム）、CRM（顧客関係管理）の構築', 'MA（マーケティングオートメーション）の構築', 'AIを活用した業務支援アプリケーションの導入・開発支援', '中小企業のDX推進支援']], ['ホームページ・インターネット', '', '', 'web.html', ['ホームページ制作及び保守', 'ECサイト制作', 'モバイルサイト制作', 'レンタルサーバー、ホスティングサービス', 'ネットワーク環境の構築']], ['デジタルサイネージ', '', '', 'service.html#k-place', ['デジタルサイネージの導入、運用及び保守', '映像コンテンツの開発、運用', 'デジタルサイネージによるコンサルティング']], ['印刷・デザイン', '', '', '', ['カタログ・パンフレット・リーフレット・ポスター・カードなど、各種印刷媒体のレイアウト・デザイン', 'イラスト、CIロゴ、マークの制作・加工', '各種印刷媒体の企画', '印刷各種']], ['運用・保守', '', '', 'service.html#k-ict', ['コンサルティング（経営、情報システム）、業務システムの運用と保守', '情報システムの運用と保守（システム運用、メンテナンス、監視サービス、ヘルプデスク）', 'プリントコストコンサルティングシステムの運用']], ['人材育成・組織づくり', '', '', 'sites/pcs/index.html', ['人材育成・組織づくりに関するコンサルティング', '各種セミナーの開催', 'ビジネスイベントの開催']]],
    strengths: [['専門家チームが伴走', '広告戦略・セールスプロモーションや、インナー・アウターブランディングなどの専門家が在籍。課題解決に必要な実行プロセスを、専門家がファシリテーションします。'], ['「実行支援」と「現場関与」', '計画づくりで終わらせず、現場に関わりながら、実行までお客様と一緒に進めます。'], ['ひとつの窓口で、まとめて', 'OA機器・ネットワークから、ホームページ・印刷物のデザインまで。分野をまたぐご相談も、まとめてお受けします。']],
    extra: `<section><div class="wrap">${sh('Specialty Sites', '専門サイト')}
<div class="grid4">${[['sites/concierge/index.html', 'MBコンシェル', 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティングのご相談'], ['sites/kintone/index.html', 'kintone 導入支援', '専門家と一緒に進める「支援型導入」で、はじめてでも安心'], ['sites/pcs/index.html', 'COMMUNIA', '人と組織の可能性をひらく人財育成プロジェクト'], ['sites/growth-lab/index.html', 'Growth Lab', '山梨の飲食店を、デジタルで育てる']].map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>`,
    services: [['service.html#k-sales', 'GROWTH PLUS+', '営業にAIを。営業が育ち、売上が伸びる'], ['web.html', '売れるHP', '問い合わせ・応募が来るホームページ'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'デジタルサイネージ・ビッグパッド'], ['service.html#k-people', 'カスハラ対策', '働く人を守る仕組みづくり']],
    news: (p) => ['2026-04-grow-labo', '2025-12-branding-seminar', '2025-10-branding-seminar'].includes(p.slug),
    cta: ['ICT・IT活用の環境診断を相談する', 'consult', 'ict'], cta2: ['HP無料診断を申し込む', 'trial', 'web'],
    todo: ['旧ページに載っていた専門スタッフの紹介（氏名・経歴・資格）は、今回は載せていません。載せる場合は、本人の了承と最新の情報をご確認ください。', 'チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。'] },

  { id: 'food', file: 'business-food.html', en: 'Food Service', short: '飲食事業部', ja: '飲食事業部', title: '飲食事業部｜キッチンカー・焼肉・カフェ＆ダイニング', desc: 'メディアブレインの飲食事業部。キッチンカー「肉処 千代」、焼肉店「肉処 千与」（昭和町）、marimo café & dining（笛吹市石和町）。食を通じて、人と人、人と地域をつなぎます。',
    img: 'biz-food.webp', wide: 'food-hero.webp', catch: '食を通じて笑顔と感動をお届けし、感謝の輪を広げていきます。',
    lead: ['メディアブレインは「しあわせの好循環スパイラル」を理念に掲げ、OA機器・ICTの総合商社として、お客様や地域とともに歩んできました。その歩みの先に生まれたのが、飲食事業部です。', '地域の生産者や食材の魅力を活かし、安全・安心にこだわった一皿を。食は、人を笑顔にし、人と人とをつなぎ、地域を元気にする力を持っています。私たちは「食」という新しいかたちで、これからも地域に寄り添い、笑顔と感動を届けていきます。'],
    strengths: [['笑顔と感動を', '食を通じて、心に響くひとときをお届けします。'], ['地域とともに', '山梨の生産者・食材の魅力を活かします。'], ['安全・安心へ', 'こだわりの食材で、確かなおいしさを。']], strengthsTitle: ['Why Food', 'なぜ、私たちが「食」なのか'],
    extra: `<section id="stores"><div class="wrap">${sh('Our Restaurants', '飲食事業部の店舗')}
${[
  ['kitchencar', '01 キッチンカー', 'にくどころ せんよ', '肉処 千代', '心に響く一品を。肉料理メインのキッチンカー', '合同会社センヨフーズ（直営店：とことん871）が手がける、肉料理がメインのキッチンカー。富士山の伏流水で育った山梨県産「富士ヶ嶺ポーク」を使ったメンチカツをはじめ、厳選した肉の旨みを活かした一品を、イベントや地域のさまざまな場所でお届けします。', [['出店', '山梨県内のイベント・各所に出店'], ['運営', '株式会社メディアブレイン 飲食事業部']], [['https://www.instagram.com/foodtruck_senyo_kuro/', '最新の出店情報（Instagram）']]],
  ['yakiniku', '02 焼肉', 'にくどころ せんよ', '肉処 千与', '大切な人と過ごす、特別なひととき', '山梨・昭和町の焼肉店。全18席の落ち着いた空間で、記念日や接待、ご家族での食事などにご利用いただけます。グループ会社センヨフーズが手がける銘柄豚「富士ヶ嶺ポーク」、神戸ビーフ、山梨県産の黒毛和牛「甲州牛」を、3つのコースと単品メニューで味わえます。ランチは、国産牛の焼肉定食などのランチ専用メニューです。', [['住所', '〒409-3853 山梨県中巨摩郡昭和町河西1632-5'], ['営業', 'ランチ 11:30〜13:30（L.O. 13:00）／ディナー 18:00〜21:30（L.O. 21:00）'], ['定休', '毎週月・火曜日（その他不定休あり）'], ['コース', 'カジュアル 5,500円／スタンダード 8,800円／スペシャル 11,000円（税込）'], ['ランチ', '国産牛 焼肉定食／秘伝のタレ ハラミ定食（各1,600円・税込）'], ['席数', '18席（個室なし・貸切は相談可）'], ['駐車場', '約10台'], ['予約', 'スタンダードとお席のみは当日も可。カジュアル・スペシャルは1週間前まで'], ['電話', '055-225-3185（店舗直通）'], ['運営', '株式会社メディアブレイン']], [['https://yakiniku-senyo.media-b.com/', '公式サイト'], ['https://yakiniku-senyo.media-b.com/menu/', 'メニュー（公式サイト）'], ['https://yakiniku-senyo.media-b.com/reserve/', 'ご予約（公式サイト）'], ['https://www.instagram.com/yakiniku_senyo/', 'Instagram'], ['sites/senyo/index.html', '公式サイトのコピー（確認用）', 1]], ['food-senyo-1.webp', 'food-senyo-2.webp', 'food-senyo-3.webp']],
  ['marimo', '03 カフェ＆ダイニング', 'マリモ カフェ アンド ダイニング', 'marimo café &amp; dining', 'あなたにとって、ちょうどいい居心地を', '瓦屋根が印象的な、ログハウス風の一軒家カフェ＆ダイニング。お店の裏にある「marimo garden」で低農薬で育てた採れたての野菜や果物、それを使った自家製のジャムやソース、山梨県産の食材で、カフェごはんをつくっています。おひとりでも、友人やご家族とでも、ゆったり過ごせます。Webからの注文にも対応しています。2026年4月からは、山梨英和大学様の学内で事前予約制のお弁当販売も始めました。', [['住所', '〒406-0021 山梨県笛吹市石和町松本829-3-2'], ['営業', '平日 11:00〜17:00／土日 11:00〜19:00'], ['定休', '毎週木曜日'], ['駐車場', '20台'], ['電話', '055-298-6458']], [['https://marimocafe.com/', '公式サイト'], ['https://marimo-delivery.com/', 'Web注文サイト'], ['https://www.instagram.com/marimo.cafe.dining/', 'Instagram'], ['sites/marimo/index.html', '公式サイトのコピー（確認用）', 1]], ['food-marimo-1.jpg', 'food-marimo-2.jpg', 'food-marimo-3.jpg']],
].map(([k, no, kana, name, h, p, dl, links, photos], i) => `<article class="store rv${i % 2 ? ' rev' : ''}"><div class="im"><img src="${BZ(`food-${k}.webp`)}" alt="${name}" loading="lazy"></div><div class="tx"><small>${no}</small><img class="lg" src="${BZ(`food-${k}-logo.webp`)}" alt="" loading="lazy"><p class="kana">${kana}</p><h3>${name}</h3><h4>${h}</h4><p>${p}</p>${photos ? `<div class="ph" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:16px">${photos.map((f) => `<img src="${BZ(f)}" alt="${name}の写真（公式サイトより）" loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover">`).join('')}</div>` : ''}<dl>${dl.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl><div class="lk">${links.map(([u, t, local]) => (local ? `<a href="${u}">${t} →</a>` : `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`)).join('')}</div></div></article>`).join('')}
<div style="margin-top:72px">${sh('Group', '食に関わるグループ会社')}
<div class="grid3"><div class="bz-of rv"><h3>合同会社センヨフーズ</h3><p>山梨県昭和町の精肉店「とことん871」の運営。</p></div><div class="bz-of rv"><h3>合同会社メディアブレインアグリエール</h3><p>山梨の魅力的な果物・農作物の栽培、卸売り。</p></div></div></div></div></section>`,
    services: [['sites/growth-lab/index.html', 'Growth Lab', '山梨の飲食店を、デジタルで育てる'], ['web.html', '売れるHP', '問い合わせ・予約が来るホームページ']],
    news: (p) => /marimo|キッチンカー|千与|千代|飲食|GROW|アグリエール/i.test(p.title + p.body), noWorks: '飲食事業部の取り組みは、下の「関連するお知らせ」でご紹介しています。',
    cta: ['飲食事業部に問い合わせる', 'other', 'food'],
    todo: ['キッチンカーの出店予定（日程・場所）は、現行サイトに情報がないため載せていません。今は Instagram へのリンクで案内しています。', 'キッチンカー「肉処 千代」と marimo café &amp; dining の運営会社の表記（メディアブレイン飲食事業部か、グループ会社か）をご確認ください。焼肉店「肉処 千与」は、公式サイトの記載どおり「運営：株式会社メディアブレイン」としています。', 'marimo café &amp; dining のメニュー・価格は、公式サイトに載っていないため載せていません。載せる場合は、おすすめメニューと価格をご提供ください。', '焼肉店の「2025年1月オープン」は現行サイトの記載で、公式サイトには記載がないため、今回は載せていません。載せる場合はご確認ください。', '焼肉店のコース・ランチの価格は、公式サイト（2026年10月時点）の記載です。価格が変わったときは、このページも更新が必要です。', '「公式サイトのコピー（確認用）」のリンクは社内確認用です。公開前に外すか、本番の公式サイトへのリンクだけにします。', '今後の出店・新店舗の予定があれば、載せるかどうかをご指示ください。'] },
];

bizPages.forEach((b) => {
  const rel = cases.filter((c) => c.biz.includes(b.id));
  const nw = newsList.filter(b.news).slice(0, 4);
  const offer = ([h, p, img, href, list]) => `<${href ? `a href="${href}"` : 'div'} class="bz-of rv">${img ? `<div class="im"><img src="${BZ(img)}" alt="${h}" loading="lazy"></div>` : ''}<h3>${h}</h3>${p ? `<p>${p}</p>` : ''}${list ? `<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${href ? '<span class="more">MORE</span>' : ''}</${href ? 'a' : 'div'}>`;
  page(b.file, b.title, b.desc, `<div class="phero" data-en="${b.en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="business.html">事業案内</a> / ${b.short}</div><div class="en-l">${b.en.toUpperCase()}</div><h1>${b.ja}</h1><p class="lead" style="margin-top:16px">${b.catch}</p></div></div>
${b.wide ? `<div class="bz-wide rv"><img src="${BZ(b.wide)}" alt="" ></div>` : ''}
<section><div class="wrap split"><div class="im rv"><img src="${BZ(b.img)}" alt="${b.short}" loading="lazy" style="aspect-ratio:1"></div><div class="rv">${sh('About', b.id === 'food' ? '食を通じて、人と人、人と地域をつなぐ。' : '事業について')}${b.lead.map((t) => `<p class="bz-p">${t}</p>`).join('')}
<div class="gp-cta" style="margin-top:28px"><a class="btn" href="contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}">${b.cta[0]} →</a>${b.id === 'food' ? '<a class="btn line" href="#stores">店舗を見る</a>' : ''}</div></div></div></section>
${b.nums ? `<section class="band"><div class="wrap"><div class="bz-nums">${b.nums.map(([v, u, l]) => `<div class="rv"><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join('')}</div></div></section>` : ''}
${b.offers ? `<section class="soft"><div class="wrap">${sh('What we do', '提供内容')}<div class="bz-offers">${b.offers.map(offer).join('')}</div>
${b.items ? `<div class="chips rv" style="margin-top:32px">${services.map((s) => `<a href="${s[4]}">${s[0]}</a>`).join('')}</div>` : ''}</div></section>` : ''}
<section${b.offers ? '' : ' class="soft"'}><div class="wrap">${sh(...(b.strengthsTitle || ['Strength', '私たちの強み']))}
<div class="bz-st">${b.strengths.map(([h, p, img], i) => `<div class="rv">${img ? `<img src="${BZ(img)}" alt="" loading="lazy">` : ''}<b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
${b.team ? `<div class="bz-team rv"><img src="${BZ(b.team)}" alt="${b.short}のメンバー" loading="lazy"></div>` : ''}</div></section>
${b.extra || ''}
<section class="soft"><div class="wrap">${sh('Service', '関連サービス', 'service.html')}
<div class="grid4">${b.services.map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Case Study', '関連する導入実績', 'works.html')}
${rel.length ? `<div class="grid3">${rel.map(wcard).join('')}</div>` : `<p class="lead rv">${b.noWorks}</p>`}</div></section>
${nw.length ? `<section class="soft"><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${todoBox(b.todo)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>${b.short}へのご相談は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p><a class="btn" href="contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}">${b.cta[0]} →</a>${b.cta2 ? `<a class="btn line" href="contact.html?kind=${b.cta2[1]}&amp;topic=${b.cta2[2]}">${b.cta2[0]} →</a>` : ''}<a class="btn line" href="business.html">事業案内の一覧へ</a></div></div></section>`);
});

// ---------- Service: sell the "koto" (outcome), products are the means ----------
// Source of the hook products: internal talk books (GROWTH PLUS+ / AIテレアポ / アイグリーズ / 売れるHP / カスハラ対策).

const GROWTH_URL = 'https://www.media-b.com/growth/';
const gpBlock = `<div class="gp rv" id="growth-plus">
<div class="gp-top"><div class="gp-tx">
<span class="gp-pill">「日本でいちばん大切にしたい会社」がつくった。</span>
<h3>営業にAIを実装する仕組みで<br>企業の成長発展と社員の<em>しあわせ</em>が<br>両立する社会を実現する</h3>
<p class="gp-en">GROW PEOPLE. GROW BUSINESS.</p>
<p class="gp-lead">社員の幸せと営業成果を両立させる『成長支援アプリケーション』。<span class="gp-tag">GROWTH PLUS+</span> は、数字を管理するのではなく、一人ひとりの<b>成長を支える</b>アプリです。</p>
<div class="gp-cta"><a class="gb1" href="https://www.media-b.com/growth/" target="_blank" rel="noopener">資料をダウンロード（無料）</a><a class="gb2" href="https://www.media-b.com/growth/" target="_blank" rel="noopener">無料デモを申し込む</a></div></div>
<div class="gp-ph"><img src="${A('gp-photo-hero.png')}" alt="手でハートを作り微笑む社員" loading="lazy"></div></div>
<div class="gp-lg"><img src="${A('gp-logo-horizontal.png')}" alt="GROWTH PLUS+ AI MANAGEMENT PARTNER" loading="lazy"></div>
<div class="gp-3">
<div><img src="${A('gp-value-1-ai.png')}" alt="" loading="lazy"><b>1</b><h5>AI×個性理解</h5><span>一人ひとりに合わせた、成長の声掛け</span><p>AIが社員の個性や価値観を理解し、最適なフィードバックを提供。人を変えるのではなく、人の可能性を引き出す。</p></div>
<div><img src="${A('gp-value-2-pdca.png')}" alt="" loading="lazy"><b>2</b><h5>朝・昼・夜の高速PDCA</h5><span>昨日の自分を超える習慣</span><p>朝の宣言、昼の進捗、夜の振り返り。日々の習慣が、小さな成長を積み重ねていく。</p></div>
<div><img src="${A('gp-value-3-people.png')}" alt="" loading="lazy"><b>3</b><h5>日本一の哲学を実装</h5><span>人を大切にする経営思想</span><p>従業員とその家族の幸せを願い、業績を伸ばしてきたメディアブレインの成功ノウハウをシステム化。</p></div></div>
<div class="gp-scr">
<figure><img src="${A('gp-screen-dashboard.png')}" alt="GROWTH PLUS+ 売上ダッシュボード" loading="lazy"><figcaption><i>DASHBOARD</i>チーム全員の進捗を、目標比で一目で。</figcaption></figure>
<figure><img src="${A('gp-screen-1on1.png')}" alt="GROWTH PLUS+ 1on1記録" loading="lazy"><figcaption><i>1on1 SUPPORT</i>AIが下書きする、納得できる1on1。</figcaption></figure></div>
<p class="gp-note">SFA／CRMが「数値の管理」を目的とするのに対し、GROWTH PLUS+ は「行動習慣の形成と人の成長」が目的。ランキングや監視ではなく、「詰める」ためではなく「育てる」ために使います。</p>
<div class="gp-r"><div><b>2.7倍</b><span>個人の案件創出額（先月比）</span></div><div><b>0→80%</b><span>1on1実施率</span></div><small>導入現場の声より。効果は組織・運用により異なります。</small></div>
<div class="gp-cta"><a class="gb1" href="https://www.media-b.com/growth/" target="_blank" rel="noopener">GROWTH PLUS+ の詳細ページへ →</a><span>最短2週間で運用開始。目標の初期設定は弊社が伴走します。</span></div>
</div>`;
const kotos = [
  { n: '01', id: 'sales', en: 'SALES GROWTH', short: '営業が育たない', koto: '営業が育ち、<br>売上が伸びる会社をつくる。',
    pain: ['営業が社長やエースの個人技頼みになっている', '採用しても育たない・定着しない', '営業リストは眠ったまま。アポ取りは誰もやりたがらない'],
    how: '「GROWTH PLUS+」は、数字を管理するのではなく、一人ひとりの成長を支える営業の成長支援アプリケーション。AIが個性に合わせて声をかけ、朝・昼・夜の短いサイクルで行動を習慣に変えます。さらに「AIテレアポ」が一次架電を24時間代行し、見込みのある相手だけを人につなぎます。入口（商談数）と出口（受注率）を、まとめて整えます。',
    formula: ['売上', '商談数', '受注率', '単価'], proof: 'AIテレアポは、メディアブレイン自身が日々のアポ獲得に使っているツールです。',
    first: '「組織診断」結果報告書＋改善提案1点を、無償で48時間以内にお届け', tags: ['GROWTH PLUS+', 'AIテレアポ'], img: 'p-two.webp', feature: true },
  { n: '02', id: 'energy', en: 'COST DOWN', short: '電気代が重い', koto: '一番大きな固定費、<br>電気代を止めずに減らす。',
    pain: ['電気代が年々重くなっている', '空調は止められない。我慢もさせたくない', '大がかりな工事は避けたい'],
    how: '業務用エアコンの室外機に制御機器を後付けし、空調をピンポイントでデマンド制御する節電システム「アイグリーズ」。無線とソーラー給電で配線工事はほぼ不要、営業を止めずに短期間で導入できます。室温を保ったまま、基本料金と使用量料金の両方を下げ、約3年での投資回収を見込めます。',
    first: '無料の導入効果試算（1年分の電気請求書と、室外機の型番一覧だけでOK）', tags: ['アイグリーズ', '空調デマンド制御'], img: '' },
  { n: '03', id: 'web', en: 'INQUIRY & HIRING', short: '問い合わせが来ない', koto: '見た目で終わらない。<br>問い合わせと応募が来るHPに。',
    pain: ['ホームページが3年以上前のまま', '採用に苦戦している（求職者は必ずHPを見ます）', '紹介頼みで、新しいお客様が増えない'],
    how: 'デザインではなく、「月◯件の問い合わせ・応募」を目的に設計し直すホームページ制作・運用。どこで離脱されているかを見える化し、スマホ対応から採用導線まで整えます。',
    first: 'HP無料診断レポート（集客・採用・スマホ対応の3観点）を48時間以内に', tags: ['売れるHP', 'ホームページ・DTP制作'], img: 's-web.jpg', page: ['web.html', '制作実績と進め方を見る'] },
  { n: '04', id: 'people', en: 'PEOPLE FIRST', short: '従業員が疲弊している', koto: '働く人を守り、<br>辞めない職場にする。',
    pain: ['窓口・電話対応で、従業員が疲弊している', 'カスハラにどう対応するか、決まっていない', '対応の記録が残っていない'],
    how: 'カスタマーハラスメント対策の「方針づくり」「対応フロー」「記録の仕組み」をパッケージで整備。現場が迷わず、守られていると感じられる状態をつくります。',
    first: '厚生労働省の指針に沿った「今すぐできる簡易対策リスト」を無料で進呈', tags: ['カスハラ対策'], img: '' },
  { n: '05', id: 'office', en: 'KEEP IT RUNNING', short: '機器・コストが読めない', koto: '毎日の業務を止めずに回し、<br>ムダを減らす。',
    pain: ['機器が止まると、仕事が止まる', '保守・消耗品のコストが読めない', 'メーカーや拠点がバラバラで管理しきれない'],
    how: '複合機・プリンター・トナー・保守修理・レンタル。本体・保守・消耗品のコストをまとめて最適化する「Gプリ（GiftPrinter）」まで、OAの専門家が現場に合わせて整えます。',
    first: '現状の台数・コストの見える化（お見積り）', tags: ['複合機', 'Gプリ', 'トナー・インク', '修理・保守', 'OAレンタル'], img: 's-copy.jpg' },
  { n: '06', id: 'ict', en: 'SAFE & CONNECTED', short: 'ICTが不安', koto: 'つながり続け、守り抜く。<br>ICTを安心して使える状態に。',
    pain: ['電話・パソコンの入替や移転が不安', 'サイバー攻撃が心配', '誰に相談すればいいか分からない'],
    how: 'ビジネスフォン、パソコン、ネットワーク、統合セキュリティ（UTM）。移転・増設・入替から日々の運用まで、「実行支援」と「現場関与」で伴走します。',
    first: '現状環境のヒアリングと診断', tags: ['ビジネスフォン', 'パソコン', 'セキュリティ'], img: 's-security.jpg' },
  { n: '07', id: 'place', en: 'A PLACE PEOPLE LIKE', short: '場に魅力がない', koto: '人が集まり、伝わり、<br>居心地のいい「場」をつくる。',
    pain: ['店頭・受付で、伝えたいことが伝わらない', '会議が長く、資料ばかり増える', '移転やレイアウト変更を控えている'],
    how: 'デジタルサイネージ、ビッグパッド、オフィス家具、業務用空気清浄機（プラズマクラスター）。お客様にも社員にも、「居たくなる場」へ。',
    first: '現地確認とご提案', tags: ['デジタルサイネージ', 'ビッグパッド', 'オフィス家具', '空気清浄機'], img: 's-signage.jpg' },
];

page('service.html', 'サービス一覧｜営業支援AI・節電・HP・OA・ICT', 'GROWTH PLUS+（営業にAI）、節電、売れるHP、カスハラ対策、複合機・OA、ICTセキュリティなど、お客様の課題から選べる山梨のサービス。', phero('Service', 'お客様の「こうなりたい」から、つくる。', '私たちは「モノ」を売る会社ではありません。営業が育つ、固定費が減る、問い合わせが来る、人が辞めない。そんな「コト」を実現する会社です。商品は、そのための手段にすぎません。') + `
<section style="padding-block:56px 0"><div class="wrap">
<div class="sh rv"><h2>Find<small>お困りごとから探す</small></h2></div>
<div class="qchips rv">${kotos.map((k) => `<a href="#k-${k.id}"><b>${k.n}</b>${k.short}</a>`).join('')}</div></div></section>

${kotos.map((k, i) => `<section class="kz${i % 2 ? ' soft' : ''}" id="k-${k.id}"><div class="wrap kz-g">
<div class="kz-n rv"><b>${k.n}</b><span>${k.en}</span></div>
<div class="kz-b">
<h2 class="rv">${k.koto}</h2>
<div class="kz-c">
<div class="rv"><h4>こんなお悩みはありませんか</h4><ul class="pain">${k.pain.map((p) => `<li>${p}</li>`).join('')}</ul></div>
${k.img ? `<div class="kz-im rv"><img src="${A(k.img)}" alt="" loading="lazy"></div>` : ''}</div>
<div class="rv"><h4>私たちがつくるコト</h4><p class="how">${k.how}</p>
${k.formula ? `<div class="fml"><span>${k.formula[0]}</span><i>＝</i><span class="hl">${k.formula[1]}</span><i>×</i><span class="hl">${k.formula[2]}</span><i>×</i><span>${k.formula[3]}</span><small>AIテレアポで「数」を、GROWTH PLUS+で「率」を。両輪で売上は跳ねます。</small></div>` : ''}
${k.proof ? `<p class="proof">${k.proof}</p>` : ''}${k.feature ? gpBlock : ''}</div>
<div class="kz-f rv"><div class="first"><small>最初の一歩</small><b>${k.first}</b></div>
<div class="chips">${k.tags.map((t) => (TAG_PD[t] ? `<a href="products/${TAG_PD[t]}.html">${t}</a>` : `<span>${t}</span>`)).join('')}</div>
<a class="btn" href="contact.html?kind=${(CTA[k.id] || [])[1] || 'consult'}&amp;topic=${k.id}">${(CTA[k.id] || [])[0] || 'このコトを相談する'} →</a>${k.page ? `<a class="btn line" href="${k.page[0]}">${k.page[1]} →</a>` : ''}</div>
</div></div></section>`).join('\n')}

<section class="band"><div class="wrap">
${sh('How we work', '進め方')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>診る（無償）</h4><p>まず現状を診断し、結果を数字と言葉でお返しします。売り込みは、その後です。</p></div>
<div class="rv"><b>02</b><h4>決める</h4><p>「どうなりたいか」から逆算して、必要な手段だけをご提案します。</p></div>
<div class="rv"><b>03</b><h4>やり切る</h4><p>導入して終わりにしません。「実行支援」と「現場関与」で、成果が出るまで伴走します。</p></div></div></div></section>

<section id="means"><div class="wrap">
${sh('Means', 'コトを支える、モノ・サービス一覧')}
<p class="lead rv" style="margin:-16px 0 32px">お客様のコトを実現するための「手段」として、取り扱う商品・サービスの一覧です。</p>
<div class="grid4">${services.map(([h, p, c, img, href]) => card(h, p, [c], img, href)).join('')}</div></div></section>`);

page('works.html', '導入実績｜山梨の企業・店舗の事例', 'OA機器、ICT、ホームページ、サイネージなどの導入事例。導入いただいた山梨の企業・店舗の取り組みを紹介します。', phero('Case Study', '導入実績（コトの実績）', 'お客さまとともに、パートナーシップの精神をもって取り組んだ事例をご紹介します。') + `
<section><div class="wrap"><div class="grid3">${cases.map(wcard).join('')}</div>
<p class="note rv" style="margin-top:40px">掲載している内容は、取材当時のものです。</p></div></section>`);

// ---------- works/<slug>.html（導入実績の詳細） ----------
const BIZ_NAME = { bp: ['business-bp.html', 'ビジネスパートナー（OA卸）'], am: ['business-am.html', 'エリアマーケティング（直販）'], it: ['business-it.html', 'デジタルソリューション（ICT）'], food: ['business-food.html', '飲食事業部'] };
const TOPIC_PAGE = { web: ['web.html', '売れるHP（ホームページ制作）'], place: ['service.html#k-place', '場づくり（サイネージ・ビッグパッド・空気清浄機）'], ict: ['service.html#k-ict', 'ICT・セキュリティ'], office: ['service.html#k-office', 'OA・複合機'] };
cases.forEach((c, i) => {
  const [l1, l2, l3] = c.labels || ['お客様について', '課題と導入の経緯', '導入後の効果'];
  const fig = (f) => (f ? `<figure><img src="${WK(f)}" alt="${esc(c.name)}" loading="lazy"></figure>` : '');
  const others = cases.filter((x) => x !== c && x.biz.some((b) => c.biz.includes(b))).slice(0, 3);
  const nb = [cases[i - 1], cases[i + 1]];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: `${c.name}｜導入実績`, image: [SITE + WK(c.imgs[0])], mainEntityOfPage: `${SITE}works/${c.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン', logo: { '@type': 'ImageObject', url: `${SITE}assets/logo.png` } } });
  const cta = CTA[c.topic] || ['このコトを相談する', 'consult'];
  page(`works/${c.slug}.html`, `${c.name}（${c.service.split(/[（／＆]/)[0]}）｜導入実績`, esc(`${c.name}（${c.area}）の導入実績。目的: ${c.purpose}。導入: ${c.service}。`), `<div class="phero" data-en="Case Study"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="works.html">導入実績</a> / ${esc(c.name)}</div><div class="en-l">CASE STUDY${c.kind ? ` ／ ${c.kind}` : ''}</div><h1 style="font-size:clamp(26px,3.6vw,44px)">${esc(c.name)}</h1>
<p class="lead" style="margin-top:16px">${esc(c.catch)}</p><div class="chips" style="margin-top:16px;position:relative">${c.chips.map((x) => `<span>${x}</span>`).join('')}</div></div></div>
<div class="bz-wide rv"><img src="${WK(c.imgs[0])}" alt="${esc(c.name)}"></div>
<section><div class="wrap">
<dl class="co rv wk-dl"><dt>お客様</dt><dd>${esc(c.name)}</dd><dt>所在地</dt><dd>${c.area}</dd><dt>業種</dt><dd>${esc(c.ind)}</dd><dt>目的・課題</dt><dd>${esc(c.purpose)}</dd><dt>導入したもの</dt><dd>${esc(c.service)}</dd>${c.site ? `<dt>Webサイト</dt><dd><a href="${c.site[0]}" target="_blank" rel="noopener" style="color:var(--red);text-decoration:underline">${c.site[1]} ↗</a></dd>` : ''}</dl>
<article class="post" style="margin-top:64px">
<p class="wk-l">${l1}</p><h2>${esc(c.about[0])}</h2><p>${esc(c.about[1])}</p>${fig(c.imgs[1])}
<p class="wk-l">${l2}</p><h2>${esc(c.issue[0])}</h2><p>${esc(c.issue[1])}</p>${c.imgs[2] ? `<div class="wk-figs">${fig(c.imgs[2])}${fig(c.imgs[3])}</div>` : ''}
<p class="wk-l">${l3}</p><h2>${esc(c.result[0])}</h2><p>${esc(c.result[1])}</p>
${c.note ? `<p class="note">${c.note}</p>` : ''}<p class="note">掲載している内容は、取材当時のものです。</p>
</article>
<div class="post-cta"><p>同じようなお悩みはありませんか。まずはお気軽にご相談ください。</p><a class="btn" href="contact.html?kind=${cta[1]}&amp;topic=${c.topic}">${cta[0]} →</a>${TOPIC_PAGE[c.topic] ? `<a class="btn line" href="${TOPIC_PAGE[c.topic][0]}">${TOPIC_PAGE[c.topic][1]}</a>` : ''}${c.biz.map((b) => `<a class="btn line" href="${BIZ_NAME[b][0]}">${BIZ_NAME[b][1]}</a>`).join('')}</div>
<nav class="pnav" aria-label="前後の事例">${nb[0] ? `<a href="works/${nb[0].slug}.html">← ${esc(nb[0].name)}</a>` : '<span></span>'}<a href="works.html">一覧へ</a>${nb[1] ? `<a href="works/${nb[1].slug}.html">${esc(nb[1].name)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>
${others.length ? `<section class="soft"><div class="wrap">${sh('More Cases', 'ほかの導入実績', 'works.html')}<div class="grid3">${others.map(wcard).join('')}</div></div></section>` : ''}`);
});

// ---------- products/<slug>.html（取扱商品の詳細） ----------
// 内容の根拠: 現行 media-b.com の /service/<商品>/（2026年9月更新）。写真も同ページのもの（assets/products/。500KB超は '-1200.jpg' の縮小版を自動で使う）。
// ルール: 価格は載せない（すべて「お見積り」）。現行ページに根拠のない数字・実績は書かない。不足は todo（【要確認】の枠）へ。
//   koto: service.html の該当セクション（office / ict / place）   cases: 関連する導入実績の slug   news: 関連するお知らせの slug
//   cta: [ボタンの文言, contact.html の kind]（1つ目が主ボタン）   links: メーカーの公式ページなど（外部リンク）
const PD = (f) => { const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/products/${existsSync(join(OUT, 'assets/products', r)) ? r : f}`; };
const PD_WIN = { oc: '株式会社メディアブレイン OCチーム', am: '株式会社メディアブレイン エリアマーケティンググループ' };
const KOTO_LINK = { office: ['service.html#k-office', 'OA・複合機', '毎日の業務を止めずに回し、ムダを減らす'], ict: ['service.html#k-ict', 'ICT・セキュリティ', 'ICTを安心して使える状態に'], place: ['service.html#k-place', '場づくり', '人が集まり、伝わる「場」をつくる'] };
const products = [
  { slug: 'copy', name: '複合機（SHARP）', en: 'Multifunction Machine', src: 'https://www.media-b.com/service/copy/', img: 'copy-hero.jpg', koto: 'office', win: 'oc',
    catch: '最新機種から中古機まで。カラー・モノクロの両方から、用途に合わせてご提案します。',
    lead: ['メディアブレインでは、SHARP の複合機を取り扱っています。最新の機種から中古の複合機まで、カラー機・モノクロ機の両方をご用意しています。', 'お使いになる用途に合わせて、機種と契約方式をご提案します。'],
    features: [['選べる契約方式', '一括買取、リース契約、短期・長期のレンタル契約など。ご事情に合わせた方式で導入できます。'], ['新品も中古も', '最新機種から中古機まで取り扱っているので、ご予算や使い方に合わせて選べます。'], ['自社のメンテナンスチーム', '自社のメンテナンス担当が、万が一のトラブルにも早めに対応します（対応時間は平日 9:30〜18:00）。']],
    forWho: ['複合機の入れ替えや、新規の導入を考えている', '買取・リース・レンタルを比べて決めたい', '故障したときに、すぐ相談できる会社に任せたい'],
    figs: [['maintenance-team.jpg', '自社のメンテナンス担当が対応します']], links: [['https://jp.sharp/business/print/', 'SHARP 複合機の製品一覧（シャープ公式サイト）']],
    related: ['gift-printer', 'toner-ink', 'maintenance'], news: ['2025-09-solution-fair-2025'],
    cta: [['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった SHARP 複合機のカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。', '取り扱い機種・中古機の在庫など、具体的なラインナップは現行ページに記載がないため載せていません。'] },

  { slug: 'gift-printer', name: 'Gプリ | GiftPrinter', en: 'Gift Printer', src: 'https://g-pri.com/', img: 'gprint-hero.jpg', koto: 'office', win: 'am',
    // 内容の根拠: Gプリ公式サイト https://g-pri.com/（トップ・サービスの特長・製品情報・サポート、2026年10月確認）。公式にない条件・数字は書かない。料金は載せない（お見積り）。
    catch: 'プリンターの本体費用・保守費用がかからない、プリンターのサービスです（導入には一部条件があります）。',
    lead: ['プリンターには、本体の費用、保守の料金、用紙やトナーなど、導入時と使い続けるための費用がかかります。', 'Gプリ（ジープリ）は、費用の負担が大きいプリンター本体と保守の費用を0円にしたサービスです。販売店様向けの卸売事業で得たスケールメリットと、複数のマシンメーカーから認定を受けたエンジニアのメンテナンス力を活かしています。', '導入には一部条件があります。詳しくはお問い合わせください。担当者からご案内します。サービスの内容は <a href="https://g-pri.com/" target="_blank" rel="noopener">Gプリ公式サイト ↗</a> でもご覧いただけます。'],
    features: [['本体費用0円で導入できる', 'プリンター本体と導入の費用が無料なので、初期費用0円で導入できます。トナーなどの消耗品も OA の総合商社ならではの価格でご提供するので、毎月の出力コストを下げられます。複合機と併用すれば、ムダな経費を抑えられます。'], ['保守費用がかからない', '紙詰まりや印字不良など、導入後のトラブルにもすぐ対応します。メンテナンスは無料なので、出力量の多い会社様にも安心してお使いいただけます。'], ['寿命を迎えたら新しい本体に', 'メンテナンスで問題が解決できない場合や、プリンターが寿命を迎えたときは、新しい本体をお持ちします。業務への影響を小さく抑えられます。'], ['ニーズに合わせて機種を選べる', '国内メーカーの A4 モノクロ機から A3 カラー機、A4 カラー複合機まで、5機種をご用意しています。業務に合わせて、オフィスに合う機種をご提案します。']],
    forWho: ['プリンターの本体・保守の費用を見直したい', '印刷枚数が多く、保守の費用が気になっている', '複合機と使い分けて、ムダな経費を減らしたい'],
    figs: [['gprint-compare.png', '従来型とGプリのコスト構成のイメージ。Gプリでは本体代・設置費・保守代がかからず、用紙代とトナー代のみになります（導入には一部条件があります）'], ['gprint-4.png', 'A4カラー機・A3カラー機・A4カラー複合機などから選べます']], links: [['https://g-pri.com/', 'Gプリ | GiftPrinter 公式サイト']],
    related: ['copy', 'toner-ink', 'laser-printer'], news: [],
    cta: [['導入のお見積りを依頼する', 'quote'], ['Gプリの資料を請求する', 'docs']],
    note: 'すでにご購入済みの製品についてのお問い合わせは、お電話でサポート窓口までお願いします。',
    todo: ['「導入には一部条件があります」の具体的な内容は、Gプリ公式サイトにも記載がないため書いていません。条件を載せる場合は内容をお知らせください。', 'Gプリ公式サイトの窓口は「ソリューショングループ（ジープリ担当窓口）・月〜金 9:00〜18:00」です。このページは事業案内に合わせて「エリアマーケティンググループ・9:30〜18:00」のままにしています。どちらに合わせるかご確認ください。'] },

  { slug: 'laser-printer', name: 'レーザープリンター', en: 'Laser Printer', src: 'https://www.media-b.com/service/laser_printer/', img: 'laser-hero.jpg', koto: 'office', win: 'oc',
    catch: 'Canon・EPSON など各メーカーのレーザープリンターを、業務に合わせてご提案します。',
    lead: ['メディアブレインでは、Canon や EPSON など、各メーカーのレーザープリンターを取り扱っています。', '業務に合わせたプリンティングの仕組みをご提案しますので、ご要望があればお気軽にご相談ください。'],
    features: [['各メーカーから選べる', 'Canon・EPSON をはじめ、複数のメーカーから業務に合う機種を選べます。'], ['業務に合わせたご提案', '印刷する量や用紙、カラーの要否など、使い方をうかがってから機種をご提案します。'], ['消耗品・保守までまとめて', 'トナーの手配や修理・メンテナンスも、同じ窓口でご相談いただけます。']],
    makers: ['Canon', 'EPSON'],
    forWho: ['今のプリンターが古くなり、入れ替えを考えている', '業務に合う機種がどれか分からない', 'プリンターと消耗品の窓口をひとつにしたい'],
    links: [['https://canon.jp/business/solution/business-printer/satera', 'Canon Satera（サテラ）の製品一覧（キヤノン公式サイト）']],
    related: ['gift-printer', 'toner-ink', 'maintenance'], news: [],
    cta: [['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった Canon Satera のカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。', '「消耗品・保守までまとめて」は、トナー・修理の各ページの内容をもとにした書き方です。レーザープリンターでも同じ対応でよいかご確認ください。'] },

  { slug: 'toner-ink', name: 'トナー・インクカートリッジ', en: 'Toner / Ink Cartridge', src: 'https://www.media-b.com/service/toner_ink_cartridge/', img: 'toner-hero.jpg', koto: 'office', win: 'oc',
    catch: '純正品・汎用品・リサイクル品から、ご要望と使い方に合わせてご提案します。',
    lead: ['トナー・インクカートリッジには、メーカーの純正品、汎用品、リサイクルメーカーが製造しているリサイクル品があります。', 'お客様のご要望・使い方に合わせて、合ったトナー・インクをご提案します。'],
    features: [['3つの種類から選べる', '純正品・汎用品・リサイクル品から、コストと安心感のバランスで選べます。'], ['主要メーカーに対応', 'SHARP・Canon・EPSON・RICOH・Brother など、主なメーカーの製品を取り扱っています。'], ['販売後のアフターサービス', 'リサイクル品は不具合が多いという印象があるかもしれません。自社のメンテナンス担当による、プリンターの無料清掃や不具合への対応の体制を整えています（山梨県内のみ）。']],
    makers: ['SHARP', 'Canon', 'EPSON', 'FUJIFILM', 'NEC', 'OKI', 'RICOH', 'Brother', 'KYOCERA'],
    table: { head: ['', '純正品', '汎用品', 'リサイクル品'], rows: [['コスト', '定価並', '価格安', '最安'], ['不具合', '少', '中', '多']] },
    forWho: ['トナー・インクのコストを下げたい', '純正品とリサイクル品のどちらがいいか迷っている', 'リサイクル品を使いたいが、不具合が心配'],
    related: ['maintenance', 'gift-printer', 'laser-printer'], news: ['2025-12-delivery-delay'],
    cta: [['トナー・インクのお見積りを依頼する', 'quote'], ['価格表を請求する', 'docs']],
    todo: ['現行ページの「価格表配信申し込み・見積もり依頼」フォームは、新サイトのお問い合わせフォーム（資料請求・お見積り依頼）に置きかえました。価格表の配信方法（メール・FAXなど）をご確認ください。'] },

  { slug: 'maintenance', name: 'コピー機・プリンター修理・メンテナンス', en: 'Repair & Maintenance', src: 'https://www.media-b.com/service/maintenance/', img: 'maintenance-team.jpg', koto: 'office', win: 'oc',
    catch: 'コピー機・プリンターの不具合は、メディアブレインのメンテナンス担当にご相談ください。',
    lead: ['仕事にコピー機・プリンターは欠かせません。不調が起きると、業務に大きな影響が出ます。', 'メーカーや保守会社に連絡しても対応に時間がかかったり、思ったより費用がかかったりした経験はありませんか。突然のトラブルのときは、一度メディアブレインにご相談ください。できる限り即日で、修理にうかがいます。'],
    features: [['できる限り即日で対応', '自社のメンテナンス担当が、できる限りその日のうちに修理にうかがいます。保守の契約も承っています。'], ['清掃で不具合を防ぐ', '複合機やプリンターの不具合は、こまめなメンテナンスで防げる場合があります。リサイクルトナーなどを使う場合は特に、清掃の有無で不具合の起きやすさが変わります。弊社で導入いただいた複合機の清掃も行っています。'], ['山梨県内で対応', '対応地域は山梨県内です。都留市・大月市・富士吉田市など一部の地域では、当日の対応が難しい場合があります。その際は日程を調整してご案内します。']],
    forWho: ['コピー機・プリンターが急に動かなくなった', '修理の依頼先や保守の契約を見直したい', '紙詰まりや印字のかすれが続いている'],
    info: [['対応時間', '平日 9:30〜18:00'], ['対応地域', '山梨県内（都留市・大月市・富士吉田市など一部の地域は、日程を調整してご案内します）']],
    links: [['https://www.youtube.com/watch?v=HLTWEM394Z8', '動画「ドラム」の故障について（YouTube）']],
    related: ['copy', 'toner-ink', 'gift-printer'], news: [],
    cta: [['修理・保守を依頼する（お見積り）', 'quote'], ['保守契約の資料を請求する', 'docs']],
    todo: ['現行ページの「格安料金にて」は、価格を載せない方針に合わせて外しました。', '保守契約の内容（対象機種・メニュー）は、現行ページに記載がないため載せていません。'] },

  { slug: 'oa-rental', name: 'OA機器レンタル', en: 'OA Equipment Rental', src: 'https://www.media-b.com/service/oa_rental/', img: 'rental-hero.jpg', koto: 'office', win: 'oc',
    catch: '会議やイベントにも。必要な期間だけ、OA機器をレンタルできます。',
    lead: ['OA機器のレンタルを行っています。', 'レンタルのコピー機は、社内会議をはじめ、各種イベントなどでも幅広く使われています。そのほかの OA 機器のレンタルも承っていますので、お気軽にご相談ください。'],
    features: [['複合機・プリンター', '印刷物や FAX を多く扱う事務所では欠かせない機器です。決まった期間だけ使いたい方は、ぜひご検討ください。'], ['ビッグパッド', 'プレゼン資料や会議室での資料の共有、オンライン会議などに使われています。パソコンとつないで画面を共有するなど、幅広く使えます。まずは一度、試してみることをおすすめしています。'], ['そのほかの OA 機器も', 'ここにない機器のレンタルも承っています。用途と期間をお知らせください。']],
    forWho: ['イベントや繁忙期など、決まった期間だけ機器を使いたい', '購入の前に、ビッグパッドを一度試してみたい', '仮事務所・移転のあいだの機器を用意したい'],
    related: ['copy', 'bigpad', 'maintenance'], news: [],
    cta: [['レンタルのお見積りを依頼する', 'quote'], ['資料を請求する', 'docs']],
    todo: ['レンタルの期間・料金・対象機種の一覧は、現行ページに記載がないため載せていません（料金は掲載しない方針）。', '現行ページの「弊社導入実績はコチラ」（複合機カテゴリ）に当たる事例が、新サイトの導入実績にはまだありません。'] },

  { slug: 'pc', name: 'パソコン・その他機器', en: 'PC & Devices', src: 'https://www.media-b.com/service/pc_otherequipment/', img: 'pc-hero.jpg', koto: 'ict', win: 'oc',
    catch: '毎日使うパソコンを、使う環境・用途・ご予算に合わせてご提案します。',
    lead: ['パソコンは、ほとんど毎日使うものです。どのパソコンを買えばいいか、そもそもどんなパソコンがあるのか、買ったあとの設定は自分でできるか。考えることはたくさんあります。', 'メディアブレインでは、お客様の環境や使い方、ご予算に合わせたパソコンをご提供しています。'],
    features: [['環境・用途・予算に合わせて', '使う場所や仕事の内容、ご予算をうかがってから、合うパソコンをご提案します。'], ['パソコンの困りごとに対応', 'パソコンが遅い、起動しない、ネットにつながらない。そんなご相談にも対応しています。'], ['毎月の特価表をご案内', '月に1度、取り扱いパソコンの特価表をご案内しています。ご希望の方はお申し込みください。']],
    forWho: ['どのパソコンを選べばいいか分からない', '希望のスペックやご予算が決まっていて、合う機種を探している', 'パソコンが遅い・起動しない・ネットにつながらない'],
    related: ['security', 'business-phone', 'oa-rental'], cases: ['shirane-nas'], news: [],
    cta: [['パソコンの特価表を請求する', 'docs'], ['お見積りを依頼する', 'quote']],
    todo: ['「その他機器」に含まれる商品（周辺機器・ネットワーク機器など）の具体的な一覧は、現行ページに記載がないため載せていません。', '関連する導入実績として、シラネ精工様の「COCORO NAS」の事例を出しています。パソコン・その他機器の事例として扱ってよいかご確認ください。'] },

  { slug: 'business-phone', name: 'ビジネスフォン', en: 'Business Phone', src: 'https://www.media-b.com/service/business-phone/', img: 'phone-hero.jpg', koto: 'ict', win: 'oc',
    catch: '毎日の電話を、使いやすく。業務に合ったビジネスフォンをご提案します。',
    lead: ['仕事に電話は欠かせません。だからこそ、ちょっとした不具合や使いにくさがストレスになり、仕事の効率にも影響します。', '使いやすく、コストの見直しも期待できるビジネスフォンで、会社の毎日の業務を支えます。'],
    features: [['使いやすさを見直す', '今の電話で不便に感じていることをうかがい、業務に合う機種と使い方をご提案します。'], ['コストの見直しも', '機器の入れ替えにあわせて、電話まわりのコストも一緒に見直せます。'], ['同じ窓口で相談できる', '複合機・パソコン・ネットワークなど、オフィスの機器をまとめて相談できます。']],
    forWho: ['電話機が古く、不具合や使いにくさが気になる', '移転や増設にあわせて、電話を入れ替えたい', '電話まわりのコストを見直したい'],
    links: [['https://www.nyc.co.jp/products/nyc-x/', '取り扱い機種の例: NYC-X（ナカヨ公式サイト）']],
    related: ['pc', 'security', 'office-furniture'], news: ['2025-09-solution-fair-2025'],
    cta: [['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった NYC-X のカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。', '取り扱いメーカー・機種は、現行ページのリンク先（ナカヨ NYC-X）しか記載がありません。ほかの取り扱いがあればお知らせください。', '特長の「同じ窓口で相談できる」は、サービス案内全体の内容をもとにした書き方です。'] },

  { slug: 'office-furniture', name: 'オフィス家具', en: 'Office Furniture', src: 'https://www.media-b.com/service/office-furniture/', img: 'furniture-hero.jpg', koto: 'place', win: 'oc',
    catch: 'デスク・イス・書庫・戸棚まで。移転や入れ替えのときは、ご相談ください。',
    lead: ['事務所の移転や家具の老朽化などで、オフィスの家具が必要になったときも、メディアブレインにご相談ください。', 'デスクやイス、書庫や戸棚まで、コストを抑えてご提供できます。いらなくなった家具の引き取りも行っています。お見積りは無料ですので、まずはお気軽にご相談ください。'],
    features: [['デスク・イスから書庫まで', 'オフィスで使う家具を、まとめてご用意できます。'], ['いらなくなった家具の引き取り', '入れ替えで不要になった家具は、お引き取りします。'], ['お見積りは無料', 'レイアウトや数量をうかがって、お見積りをお出しします。']],
    makers: ['アイリスチトセ'],
    forWho: ['事務所の移転・レイアウト変更を控えている', 'デスクやイスが古くなってきた', '不要になった家具の処分に困っている'],
    links: [['https://www.irischitose.co.jp/', 'アイリスチトセ 公式サイト']],
    related: ['business-phone', 'air-cleaner', 'digital-signage'], news: [],
    cta: [['無料のお見積りを依頼する', 'quote'], ['カタログを請求する', 'docs']],
    todo: ['取り扱いメーカーは、現行ページのリンク先（アイリスチトセ）のみ記載しています。ほかのメーカーの取り扱いがあればお知らせください。', '家具の引き取りの条件（費用・対象）は、現行ページに記載がないため載せていません。'] },

  { slug: 'security', name: 'オフィスセキュリティ', en: 'Office Security', src: 'https://www.media-b.com/service/security/', img: 'security-hero.jpg', koto: 'ict', win: 'oc',
    catch: '複雑になるサイバー攻撃に、統合的なセキュリティ対策で備えます。',
    lead: ['企業をねらったサイバー攻撃は、日々複雑に、巧妙になっています。', 'ネットワークを守るには、いくつもの脅威に対して、まとめてセキュリティ対策を行うことが必要です。メディアブレインでは、統合脅威管理（UTM）の機器を取り扱っています。'],
    features: [['まとめて守る', 'ひとつの機器で、複数の脅威への対策をまとめて行えます。'], ['今の環境に合わせて', '今のネットワーク環境をうかがってから、合う対策をご提案します。'], ['同じ窓口で相談できる', 'パソコン・ビジネスフォン・複合機など、オフィスの機器とあわせてご相談いただけます。']],
    makers: ['SHARP（UTM）'],
    forWho: ['サイバー攻撃やウイルスへの対策が心配', 'セキュリティを何から始めればいいか分からない', 'パソコンやネットワークの入れ替えにあわせて見直したい'],
    links: [['https://smj.jp.sharp/bs/utm/', 'SHARP UTM（シャープ公式サイト）']],
    related: ['pc', 'business-phone', 'copy'], news: [],
    cta: [['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった UTM のカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。', '特長の2つ目・3つ目は、現行ページの説明とサービス案内全体の内容をもとにした書き方です。導入後の保守・運用サポートの有無は記載がないため書いていません。'] },

  { slug: 'digital-signage', name: 'デジタルサイネージ', en: 'Digital Signage', src: 'https://www.media-b.com/service/digital_signage/', img: 'signage-hero.jpg', koto: 'place', win: 'oc',
    catch: '店頭・施設・社内で、伝えたい情報を映像で届けます。',
    lead: ['デジタルサイネージは、屋外や店頭などに設置した液晶ディスプレイなどの映像表示装置で、近くにいる人や通りがかった人に、案内や広告を表示して伝えるものです。', '紙のポスターやロールスクリーンの看板に比べて目にとまりやすく、広告の効果が期待できます。広告や販促だけでなく、施設の案内板や、学校・会社・地域でのコミュニケーションにも使えます。'],
    features: [['目にとまりやすい', '動きのある映像で、紙のポスターより情報が目にとまりやすくなります。'], ['広告・販促に', '店頭での商品のご案内や、キャンペーンの告知に使えます。'], ['案内板・社内の情報共有に', '施設の案内板や、学校・会社・地域でのお知らせにも使えます。']],
    forWho: ['店頭や受付で、伝えたいことが伝わっていない', '紙のポスターの貼り替えに手間がかかっている', '施設の案内や社内のお知らせを分かりやすくしたい'],
    related: ['bigpad', 'office-furniture', 'air-cleaner'], cases: ['iris-ryuo'], news: ['2025-09-solution-fair-2025'],
    cta: [['現地確認・お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった SHARP ディスプレイのカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。', '取り扱いメーカー・機種と、映像コンテンツの制作・運用の対応範囲は、現行ページに記載がないため載せていません（事業案内 ICT のページには「映像コンテンツの開発、運用」の記載があります）。'] },

  { slug: 'bigpad', name: 'ビッグパッド', en: 'BIG PAD', src: 'https://www.media-b.com/service/big_pad/', img: 'bigpad-hero.jpg', koto: 'place', win: 'oc',
    catch: 'プレゼン、ペーパーレス会議、遠隔会議に。大人数で使えるタッチディスプレイです。',
    flag: 'デモ受付中',
    lead: ['BIG PAD（ビッグパッド）は、大人数での打ち合わせや共同作業を助けるタッチディスプレイです。', '説得力のあるプレゼンテーション、タブレット端末と連携したペーパーレス会議、離れた拠点を結んだテレビ会議、教育機関でのアクティブラーニングなどに使われています。', '<strong>ただいまデモを受け付けています。</strong>導入の前に、実際の使い心地をお試しください。'],
    features: [['プレゼンテーションに', '大きな画面で資料を見せながら、分かりやすく説明できます。'], ['ペーパーレス会議に', 'タブレット端末と連携して、紙の資料を減らせます。'], ['遠隔会議・教育に', '離れた拠点とのテレビ会議や、教育機関でのアクティブラーニングにも使えます。']],
    makers: ['SHARP'],
    forWho: ['会議の資料づくり・印刷に時間がかかっている', '離れた拠点との打ち合わせを増やしたい', '購入の前に、一度試してみたい（デモ受付中です。レンタルもあります）'],
    related: ['oa-rental', 'digital-signage', 'copy'], cases: ['shirane-bigpad'], news: ['2025-09-solution-fair-2025'],
    cta: [['デモを申し込む', 'trial'], ['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['現行ページにあった BIG PAD のカタログ（PDF、2023年6月掲載）は移していません。資料請求で最新のカタログをお送りする形にしました。'] },

  { slug: 'air-cleaner', name: '空気清浄機', en: 'Air Cleaner', src: 'https://www.media-b.com/service/air_cleaner/', img: 'air-hero.jpg', koto: 'place', win: 'oc',
    // 機種一覧の根拠: SHARP 法人向けプラズマクラスター（https://jp.sharp/business/pci/ ・ラインアップ、2026年10月確認）。機種名・適用床面積・特長は SHARP 公式の記載どおり。SHARP の画像は使わない。
    catch: 'SHARP の法人向けプラズマクラスター空気清浄機を、最新のラインナップからご提案します。',
    lead: ['メディアブレインでは、SHARP の法人向けプラズマクラスター空気清浄機を販売しています。', '事務所や店舗、待合室など、広さや使い方に合わせて機種をご提案します。下の機種のほか、SHARP の除電器や、空調ダクト収納型のイオン発生ユニットもご相談いただけます。'],
    features: [['広さに合わせて選べる', '空気清浄の適用床面積の目安が 〜38㎡ から 〜200㎡ まで。お部屋の広さに合う機種を選べます。'], ['加湿タイプ・水道直結型も', '加湿機能つきの機種や、水道直結で給水の手間を減らせる機種もあります。'], ['導入のご相談から', '設置する場所や使い方をうかがってから、台数と機種をご提案します。']],
    makers: ['SHARP'],
    modelsTitle: '取り扱い機種（SHARP 法人向けプラズマクラスター空気清浄機）',
    models: [[null, 'KI-M1800', '水道直結型 加湿空気清浄機', '空気清浄適用床面積の目安 〜200m²（121畳）', '大容量の加湿と空気清浄を1台で。自動給排水で、お手入れの手間を減らせます。', 'https://jp.sharp/business/pci/products/kim1800/'],
      [null, 'FU-M1400', '床置き型 空気清浄機', '空気清浄適用床面積の目安 〜107m²（65畳）', 'HEPAフィルターを搭載。広い空間にプラズマクラスターを放出します。陰圧環境にも設置できます。', 'https://jp.sharp/business/pci/products/fum1400/fum1400.html'],
      [null, 'FU-M1200', '床置き型 空気清浄機', '空気清浄適用床面積の目安 〜87m²（53畳）', '広い空間を清浄する大風量と、コンパクトなサイズを両立したモデルです。', 'https://jp.sharp/business/pci/products/fum1200/'],
      [null, 'KI-M851', '床置き型 加湿空気清浄機', '空気清浄適用床面積の目安 〜63m²（38畳）', 'プラズマクラスター25000を搭載。両面パネルのデザインで、置く場所を選びにくい機種です。', 'https://jp.sharp/business/pci/products/kim851/'],
      [null, 'KC-M511', '床置き型 加湿空気清浄機', '空気清浄適用床面積の目安 〜38m²（23畳）', 'スリムで省スペースなスタンダードモデル。壁に寄せて設置できます。', 'https://jp.sharp/business/pci/products/kcm511/']],
    modelsNote: '機種名・適用床面積は SHARP 公式サイトの記載です（2026年10月時点）。適用床面積は目安で、測定の条件は各機種のページ（シャープ公式サイト）をご確認ください。',
    forWho: ['事務所・店舗・待合室の空気環境を整えたい', '窓を開けての換気だけでは、冷暖房の効きが気になる', '広さに合う業務用の機種を知りたい'],
    links: [['https://jp.sharp/business/pci/lineup/', 'SHARP 法人向けプラズマクラスター機器の全製品一覧（シャープ公式サイト）'], ['https://jp.sharp/business/pci/', 'SHARP 法人向け空気清浄機（シャープ公式サイト）']],
    related: ['office-furniture', 'digital-signage', 'bigpad'], cases: ['tsukada'], news: ['2025-09-solution-fair-2025'],
    cta: [['お見積りを依頼する', 'quote'], ['カタログ・資料を請求する', 'docs']],
    todo: ['空気清浄機の効果（ウイルス・菌・においなど）は、メーカーの表現に関わるため書いていません。載せる場合は、メーカーの表記どおりに引用します。', 'FU-M1400 は、SHARP 公式の製品一覧で「在庫僅少」と表示されています。掲載を続けるかご確認ください。'] },
];
const PDN = Object.fromEntries(products.map((p) => [p.slug, p]));
products.forEach((p) => {
  const rel = (p.cases || []).map((s) => cases.find((c) => c.slug === s)).filter(Boolean);
  const nw = (p.news || []).map((s) => newsList.find((n) => n.slug === s)).filter(Boolean);
  const kl = KOTO_LINK[p.koto];
  const btns = (cls = '') => p.cta.map(([t, k], i) => `<a class="btn${i ? ' line' : ''}${cls}" href="contact.html?kind=${k}&amp;topic=${p.koto}">${t} →</a>`).join('');
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], [p.name, `${SITE}products/${p.slug}.html`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  page(`products/${p.slug}.html`, `${p.name}｜取扱商品・サービス`, esc(`${p.name}。${p.catch} 山梨県甲府市のメディアブレイン。お見積り・資料請求はお気軽に。`), `<div class="phero" data-en="${p.en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="service.html#means">取扱商品</a> / ${esc(p.name)}</div><div class="en-l">${p.en.toUpperCase()}</div><h1>${esc(p.name)}</h1>${p.flag ? `<p class="pd-flag">${p.flag}</p>` : ''}<p class="lead" style="margin-top:16px">${p.catch}</p></div></div>
<section><div class="wrap split"><div class="im pd-im rv"><img src="${PD(p.img)}" alt="${esc(p.name)}"></div><div class="rv">${sh('About', '商品・サービスについて')}${p.lead.map((t) => `<p class="bz-p">${t}</p>`).join('')}
<div class="pd-cta">${btns()}</div></div></div></section>
<section class="soft"><div class="wrap">${sh('Feature', '特長')}
<div class="bz-st">${p.features.map(([h, t], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>
${p.figs ? `<div class="pd-figs">${p.figs.map(([f, c]) => `<figure class="rv"><img src="${PD(f)}" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join('')}</div>` : ''}</div></section>
${p.makers || p.models || p.table || p.links ? `<section><div class="wrap">${sh('Lineup', '取り扱いメーカー・ラインナップ')}
${p.makers ? `<h3 class="bz-h rv">${p.slug === 'toner-ink' ? '主な取り扱いメーカー' : '取り扱いメーカー'}</h3><div class="pd-mk rv">${p.makers.map((m) => `<span>${m}</span>`).join('')}</div>` : ''}
${p.models ? `<h3 class="bz-h rv" style="margin-top:36px">${p.modelsTitle || '取り扱い機種の例'}</h3><div class="pd-models rv">${p.models.map(([f, n, s, d, t, u]) => `<${u ? `a href="${u}" target="_blank" rel="noopener"` : 'div'}>${f ? `<img src="${PD(f)}" alt="${n}" loading="lazy">` : ''}${d ? `<i>${s}</i>` : ''}<b>${n}</b><span>${d || s}</span>${t ? `<p>${t}</p>` : ''}${u ? '<em>SHARP 公式サイトで見る ↗</em>' : ''}</${u ? 'a' : 'div'}>`).join('')}</div>${p.modelsNote ? `<p class="note rv">${p.modelsNote}</p>` : ''}` : ''}
${p.table ? `<h3 class="bz-h rv" style="margin-top:36px">トナー・インクの種類</h3><table class="pd-tbl rv"><thead><tr>${p.table.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map((r) => `<tr><th>${r[0]}</th>${r.slice(1).map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
${p.links ? `<div class="pd-lk rv">${p.links.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join('')}</div>` : ''}
<p class="note rv">価格は、台数・機種・ご契約の方式によって変わるため、掲載していません。お見積りをご依頼ください。</p></div></section>` : ''}
<section${p.makers || p.models || p.table || p.links ? ' class="soft"' : ''}><div class="wrap split" style="align-items:start"><div class="pd-for rv"><h3>こんな方に</h3><ul class="pain">${p.forWho.map((t) => `<li>${t}</li>`).join('')}</ul></div>
<div class="rv">${sh('Contact', 'お問い合わせ窓口')}<dl class="co"><dt>窓口</dt><dd>${PD_WIN[p.win]}</dd><dt>電話</dt><dd><a href="tel:${TEL}">${TEL}</a>（FAX 055-268-2961）</dd><dt>受付時間</dt><dd>月〜金 9:30〜18:00</dd>${(p.info || []).map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>${p.note ? `<p class="note">${p.note}</p>` : ''}</div></div></section>
${rel.length ? `<section><div class="wrap">${sh('Case Study', '関連する導入実績', 'works.html')}<div class="grid3">${rel.map(wcard).join('')}</div></div></section>` : ''}
<section class="soft"><div class="wrap">${sh('Related', '関連するサービス・商品', 'service.html')}
<div class="grid4"><a href="${kl[0]}" class="bz-link rv"><b>${kl[1]}</b><span>${kl[2]}</span><i>VIEW</i></a>${p.related.map((s) => PDN[s]).filter(Boolean).map((r) => `<a href="products/${r.slug}.html" class="bz-link rv"><b>${esc(r.name)}</b><span>${r.catch}</span><i>VIEW</i></a>`).join('')}</div></div></section>
${nw.length ? `<section><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${todoBox(p.todo || [])}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>${esc(p.name)}のお見積り・資料請求は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p>${btns()}<a class="btn line" href="service.html#means">取扱商品の一覧へ</a></div>
<script type="application/ld+json">${ld}</script></div></section>`);
});

// ご販売店様向けの窓口ページ。事業の説明は business-bp.html にまとめ、ここはお取引の流れと窓口の案内に絞る。
page('partner.html', 'ご販売店様へ｜お取引のご案内', '全国のOAディーラー様・販売店様向け。メディアブレイン ビジネスパートナーグループとのお取引の流れと窓口のご案内。', phero('Business Partner', 'ご販売店様へ', '全国のOAディーラー様・販売店様との、お取引のご案内です。') + `
<section><div class="wrap split"><div class="im rv"><img src="${BZ('bp-team.jpg')}" alt="ビジネスパートナーグループのメンバー" loading="lazy" style="aspect-ratio:1"></div><div class="rv">${sh('Flow', 'お取引の流れ')}
<p class="bz-p">お客様ごとに専属のチームを組み、ご依頼ごとに専属のスタッフが営業と連携して、納品完了までサポートします。</p>
<ol class="flow">${['お見積りのご依頼', '在庫の確認', '商品の確保', '発送日の確定', '納品日のご連絡・納品'].map((t, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b>${t}</li>`).join('')}</ol>
<div class="gp-cta" style="margin-top:28px"><a class="btn" href="contact.html?kind=partner&amp;topic=office">お取引・お見積りを相談する →</a><a class="btn line" href="business-bp.html">事業の詳細を見る</a></div></div></div></section>
<section class="soft"><div class="wrap">${sh('Contact', 'ビジネスパートナーグループ 法人営業窓口')}
<dl class="co rv"><dt>山梨本社</dt><dd>〒400-0046 山梨県甲府市下石田2-14-8</dd><dt>TEL / FAX</dt><dd>TEL <a href="tel:${TEL}">${TEL}</a>／FAX 055-268-2961</dd><dt>物流センター</dt><dd>山梨県南アルプス市</dd><dt>受付時間</dt><dd>月～金 9:30～18:00（土日祝日・年末年始・夏期休暇を除く）</dd></dl></div></section>
${(() => { const nw = newsList.filter((p) => /休業|休暇|遅延/.test(p.title)).slice(0, 4); return nw.length ? `<section><div class="wrap">${sh('Notice', '休業・納期のお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''; })()}
<section class="soft"><div class="wrap">${sh('Group', 'グループ会社')}<div class="grid3"><a href="https://mb-medicos.com/" target="_blank" rel="noopener" class="card rv"><div class="im"><img src="${WK('medicos-1.jpg')}" alt="" loading="lazy"></div><h3>株式会社メディコス ↗</h3><p>スポーツ施設・健康増進施設の運営を行うグループ会社。</p></a></div></div></section>`);

page('company.html', '会社概要', '山梨県甲府市下石田に本社を置く株式会社メディアブレインの会社概要。代表者、創立2008年、事業内容、2025健康優良法人認定、グループ会社を掲載。', phero('Company', '会社概要', '') + vtrioSec + `
<section><div class="wrap"><dl class="co rv">
<dt>会社名</dt><dd>株式会社メディアブレイン（mediaBRAIN）</dd>
<dt>所在地</dt><dd>〒400-0046 山梨県甲府市下石田2-14-8</dd>
<dt>TEL</dt><dd>${TEL}</dd>
<dt>代表者</dt><dd>代表取締役　黒田 啓彰</dd>
<dt>創立</dt><dd>2008年5月12日（2026年5月で創立18周年、第19期）</dd>
<dt>事業内容</dt><dd>OA機器卸売販売事業（BP）／OA機器・IT直販事業（AM）／ICTソリューション・デジタルサービス／飲食事業</dd>
<dt>物流センター</dt><dd>山梨県南アルプス市</dd>
<dt>認定</dt><dd>2025 健康優良法人</dd>
<dt>グループ会社</dt><dd>株式会社メディコス</dd></dl>
<div class="grid3" style="margin-top:56px"><div class="im rv"><img src="${A('office1f.jpg')}" alt="本社1F" loading="lazy" style="aspect-ratio:3/4;object-fit:cover;width:100%"></div><div class="im rv" style="grid-column:span 2"><img src="${A('team.jpg')}" alt="" loading="lazy" style="aspect-ratio:16/10;object-fit:cover;width:100%"></div></div></div></section>`);

page('news.html', 'お知らせ', 'お知らせ・プレスリリース・メディア掲載。', phero('News', 'お知らせ', '') + `
<section><div class="wrap"><div class="tabs">${['ALL', 'お知らせ', 'プレスリリース', 'メディア掲載'].map((t, i) => `<button data-f="${t}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
<div class="ncards">${newsList.map(ncard).join('')}</div></div></section>`);

page('recruit.html', '採用情報｜山梨・甲府で働く', 'メディアブレインの採用情報。「ズバ抜けて働きがいのある職場」で、1000社1000人の志の創出に一緒に挑戦しませんか。', phero('Recruit', '採用情報', 'ズバ抜けて働きがいのある職場で、一緒に挑戦しませんか。') + `
<section><div class="wrap">${sh('Why MB', 'メディアブレインで働く魅力')}
<div class="grid4">${[
  ['休みを取りやすい', '完全週休2日制（土・日）と祝日に加え、5連休制度・バースデー休暇があります。週休3日制も試験導入中です（使う場合の年間休日は152日）。'],
  ['転勤なし・甲府で働く', '勤務地は山梨県甲府市の本社です。転勤・出向はありません。'],
  ['未経験から始められる', '各種研修と資格取得の補助があり、営業が初めての方も先輩から学びながら成長できます。'],
  ['健康優良法人 2025', '社員が長く元気に働けるよう、健康づくりに取り組んでいます。インフルエンザワクチン接種の補助もあります。'],
].map(([h, p]) => `<div class="rv"><h3 style="font-size:17px;font-weight:900;margin:0 0 8px;border-top:3px solid var(--red);padding-top:14px">${h}</h3><p style="font-size:14px;line-height:1.9;color:var(--mute)">${p}</p></div>`).join('')}</div></div></section>
<section class="soft" id="jobs"><div class="wrap">${sh('Open Positions', '募集中の職種', RU('list'))}
<div class="grid4">${[
  ['dealer', '内勤営業（ディーラー営業）', '全国のOA機器販売店へ、消耗品やSHARP製品、IT商材を提案する内勤の法人営業です。', ['正社員', '未経験歓迎'], 'biz-bp.webp'],
  ['consulting', 'オフィスコンサルティング', '仕事内容・待遇は、採用サイトの募集要項でご覧いただけます。', ['募集中'], 'biz-am.webp'],
  ['ai', 'AI開発', '仕事内容・待遇は、採用サイトの募集要項でご覧いただけます。', ['募集中'], 'biz-it.webp'],
  ['support', 'セールスサポート', '受注・発注、見積書の作成、営業アシスタントで営業チームを支える仕事です。', ['募集中'], 'team.jpg'],
].map(([k, h, p, chips, img]) => `<a href="${RU(k)}" class="card rv"><div class="im"><img src="${A(img)}" alt="${h}" loading="lazy"></div><h3>${h}</h3><p>${p}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></a>`).join('')}</div>
<div class="gp-cta" style="margin-top:40px"><a class="btn" href="${RU('entry')}">気軽にエントリー →</a><a class="btn line" href="${RU('list')}">採用サイトで詳しく見る</a></div>
<p class="note" style="margin-top:14px;font-size:12.5px;color:var(--mute)">応募は採用サイトのエントリーフォームで受け付けています。職種が決まっていない方は「まずは話を聞いてみたい」を選んでください。</p></div></section>
<section><div class="wrap split"><div class="im rv"><img src="${A('n-story.webp')}" alt="MB STORY" loading="lazy"></div><div class="rv"><div class="sh"><h2>MB STORY<small>デジタル社内報</small></h2></div><p class="lead">毎月発行のデジタル社内報で、社内の様子や社員をご紹介しています。</p><div class="gp-cta" style="margin-top:28px"><a class="btn" href="${NEWSLETTER}">社内報を読む →</a><a class="btn line" href="contact.html?kind=other">採用について問い合わせる</a></div></div></div></section>`);

// ---------- entry / contact forms (posted to send.php, which mails info@media-b.com) ----------
const consent = `<label class="agree"><input type="checkbox" name="agree" value="1" required><span><a href="${PRIVACY}" target="_blank" rel="noopener">個人情報の取扱いについて</a>に同意します<small>必須</small></span></label>`;
const hp = `<div class="hp" aria-hidden="true"><label>website<input name="website" tabindex="-1" autocomplete="off"></label></div><input type="hidden" name="ts" value="">`;
const opt = (list) => list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');

page('entry.html', 'エントリー｜採用', 'メディアブレインへのエントリーはこちら。新卒・中途・インターン、まずは話を聞いてみたい方もお気軽にどうぞ。', phero('Entry', 'エントリー', 'まずは気軽に、お話ししませんか。応募前の質問・見学のご希望も歓迎です。') + `
<section><div class="wrap"><p>お電話でのご相談　<a class="tel" href="tel:${TEL}">${TEL}</a></p>
<form data-form="entry" novalidate>
<label>ご希望の区分<small>必須</small><select name="kind" required><option value="">選択してください</option>${opt([['new', '新卒'], ['mid', '中途'], ['intern', 'インターン'], ['talk', 'まずは話を聞いてみたい']])}</select></label>
<label>お名前<small>必須</small><input name="name" data-l="お名前" autocomplete="name" required></label>
<label>フリガナ<input name="kana" data-l="フリガナ"></label>
<label>メールアドレス<small>必須</small><input name="email" data-l="メール" type="email" autocomplete="email" required></label>
<label>電話番号<input name="tel" data-l="電話" type="tel" autocomplete="tel"></label>
<label>現在の状況<select name="status" data-l="現在の状況"><option value="">選択してください</option>${opt([['student', '在学中'], ['working', '在職中'], ['off', '離職中'], ['other', 'その他']])}</select></label>
<label>ひとこと・ご質問<textarea name="msg" data-l="ひとこと"></textarea></label>
${consent}${hp}
<button class="btn" type="submit" style="justify-self:start">エントリーする →</button><p class="fs" role="status" aria-live="polite"></p></form></div></section>`, { noCta: true, noindex: true }); // 応募は採用サイトのフォームに一本化。entry.html は残すがリンクを外し、noindex・サイトマップ対象外

page('contact.html', 'お問い合わせ｜OA機器・ICT・HPのご相談', 'OA機器・複合機、ICT、ホームページ、採用のご相談はこちら。電話 055-268-2960。山梨県甲府市のメディアブレイン。', phero('Contact', 'お問い合わせ', 'OA機器・ICT・ホームページ・採用など、お気軽にご相談ください。') + `
<section><div class="wrap"><p>お電話でのお問い合わせ　<a class="tel" href="tel:${TEL}">${TEL}</a></p>
<p class="note">受付時間 月～金 9:30～18:00。土日祝日・年末年始・夏期休暇中は、翌営業日以降の対応となります。内容によっては、メール以外の方法でご回答する場合があります。法人のお客様向けのフォームです（個人のお客様への直接販売は行っておりません）。</p>
<form data-form="contact" novalidate>
<label>お問い合わせ種別<small>必須</small><select name="kind" required><option value="">選択してください</option>${opt([['docs', '資料請求'], ['trial', '無料診断・無料試算・無料デモの申し込み'], ['quote', 'お見積り依頼'], ['consult', '導入のご相談'], ['partner', 'ご販売店様（卸）のご相談'], ['other', 'その他']])}</select></label>
<label>ご関心のあるコト<select name="topic" data-l="関心分野"><option value="">選択してください</option>${opt([['sales', '営業が育ち、売上が伸びる（GROWTH PLUS+・AIテレアポ）'], ['energy', '電気代を減らしたい（節電・アイグリーズ）'], ['web', '問い合わせ・応募が来るHP'], ['people', 'カスハラ対策'], ['office', '複合機・プリンター・OA機器'], ['ict', 'ビジネスフォン・PC・セキュリティ'], ['place', 'デジタルサイネージ・ビッグパッド・オフィス家具'], ['food', '飲食事業（キッチンカー・店舗）'], ['other', 'その他']])}</select></label>
<label>会社名<small>必須</small><input name="company" data-l="会社名" autocomplete="organization" required></label>
<label>ご担当者名<small>必須</small><input name="name" data-l="お名前" autocomplete="name" required></label>
<label>メールアドレス<small>必須</small><input name="email" data-l="メール" type="email" autocomplete="email" required></label>
<label>電話番号<input name="tel" data-l="電話" type="tel" autocomplete="tel"></label>
<label>お問い合わせ内容<textarea name="msg" data-l="内容"></textarea></label>
${consent}${hp}
<button class="btn" type="submit" style="justify-self:start">送信する →</button><p class="fs" role="status" aria-live="polite"></p></form></div></section>`, { noCta: true });

page('thanks.html', '送信ありがとうございました', 'フォームの送信が完了しました。', phero('Thanks', '送信ありがとうございました', '') + `
<section><div class="wrap"><p class="lead" style="max-width:720px">内容を受け付けました。担当者より、営業日にあわせてご連絡いたします。土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります。お急ぎの場合は、お電話ください。</p>
<p style="margin-top:20px"><a class="tel" href="tel:${TEL}">${TEL}</a></p>
<p style="margin-top:32px"><a class="btn" href="index.html">トップページへ戻る</a></p></div></section>`, { noCta: true, noindex: true });

// ---------- ENTREPRENEURSHIP 1000 (manifesto; text from 「私たちが本気でやろうとしていることは」) ----------
const ln = (...t) => t.map((x) => `<span class="rv">${x}</span>`).join('');
page('e1000.html', 'ENTREPRENEURSHIP 1000', '1000社。1000人のアントレプレナー。私たちが本気でやろうとしていること。', `
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
<filter id="aged" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="7" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="7" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="3" seed="11" result="grain"/>
<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 0 0 0 -2.2" result="wear"/>
<feComposite in="rough" in2="wear" operator="in" result="worn"/>
<feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="stain"/>
<feColorMatrix in="stain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.1 0 0 0 0.42" result="stainA"/>
<feComposite in="worn" in2="stainA" operator="in"/>
</filter>
<filter id="aged2" x="-3%" y="-6%" width="106%" height="112%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="9" result="grain"/>
<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 0 0 0 -2.2" result="wear"/>
<feComposite in="rough" in2="wear" operator="in"/>
</filter></defs></svg>
<section class="e-hero"><div class="bgp" aria-hidden="true"></div><div class="wall-wrap" aria-hidden="true"><div class="wall-fly"><div class="wall" id="wall"></div></div></div><div class="wall-v" aria-hidden="true"></div><div class="hud tl" aria-hidden="true">Media Brain<i></i>Entrepreneurship 1000</div><div class="hud tr" aria-hidden="true">One Thousand<i></i>2026</div><div class="hud bl" aria-hidden="true">Yamanashi, Japan<i></i>Since 2008</div><div class="hud br" aria-hidden="true"><span>Scroll</span><b></b></div><div class="wrap e-c">
<div class="lock"><div class="e-title"><span class="jp">アントレプレナーシップ</span><div class="ttl" data-chars data-to="1">Entrepreneurship</div></div>
<div class="big1000"><div class="zap" data-text="1000" aria-label="1000"><span>1000</span></div></div></div>
<div class="e-after">
<h1 data-chars data-to=".92">1000社。1000人のアントレプレナー。</h1>
<p data-chars data-to=".72">私たちが本気でやろうとしていることは、
ただの事業拡大でも、成功者を増やすことでもない。</p></div>
<div class="e-scroll">SCROLL</div></div></section>

<div class="e-marq" aria-hidden="true"><div>${'<span>ONE THOUSAND ENTREPRENEURS</span><span>1000 COMPANIES</span><span>1000 CHALLENGES</span><span>RUN THE CIRCLE OF LIFE POWER</span>'.repeat(2)}</div></div>

<section class="ch ph" style="--bg:url(assets/p-mind.jpg)"><div class="wrap">
<div class="no rv">01 ／ MANIFESTO</div>
<h2 class="rv">それは単なる数字ではない。</h2>
<h2 class="rv hot-t">“生き方の選択肢”を、<br>この社会に取り戻すための挑戦だ。</h2>
<div class="txt">${ln('誰かがつくったルールの中で、誰かが決めた正解に従いながら、文句を言い、諦め、流されていく人生じゃなくていい。')}
${ln('「この街をこうしたい」「こんな未来を残したい」そう思った人間が、自分の意思で立ち上がり、自分の手で現実を変えていく。')}</div></div></section>

<section class="ch ph" style="--bg:url(assets/c-tokyo.jpg)"><div class="wrap">
<div class="no rv">02 ／ 当事者</div>
<h2 class="rv">行政に期待する前に、<br>自分たちが、<em>この街の当事者</em>になる。</h2>
<p class="rv">それが、私たちの考えるまちづくりだ。私たちは、行政に不平不満を言う側には立たない。「誰かがやるだろう」ではなく、自分たちが、この街の当事者になる。</p></div></section>

<section class="ch ph" style="--bg:url(assets/c-medicos.jpg)"><div class="wrap">
<div class="no rv">03 ／ PROFIT</div>
<h2 class="rv xl">利益は目的ではない。<br><em>手段である。</em></h2>
<p class="rv">私たちは、事業を通じて利益を追うことを否定しない。むしろ、価値を生み出した結果として、利益を得ることは当然だ。しかし、私たちは知っている。その利益を、どこに使うのか。誰のために使うのか。そこに、企業の存在価値が問われる。</p>
<p class="rv">私たちは、自らの意思で稼ぎ、自らの意思で、この街に投資する。</p></div></section>

<section class="ch"><div class="wrap">
<div class="no rv">04 ／ THE POWER OF 1000</div>
<h2 class="rv">一社では小さな一歩。<br>1000社集まれば、<em>数千万円規模の意思</em>。</h2>
<p class="rv">たとえば、各社が生み出した利益の中から、毎月わずか数万円を街づくりに使う。</p>
<div class="calc rv">
<div class="ctl">
<label>参加する会社の数<output id="o-n">1000</output>社<input id="r-n" type="range" min="1" max="1000" value="1000"></label>
<label>1社あたりの毎月の拠出<output id="o-m">3</output>万円<input id="r-m" type="range" min="1" max="10" value="3"></label>
<small>※ イメージ試算です。実際の拠出額・方法を定めるものではありません。</small></div>
<div class="res"><span>毎月、街に回る意思</span><b id="o-r">3,000万円</b><span id="o-y">年間 3億6,000万円</span></div></div>
<div class="chain rv"><span>一社の小さな一歩</span><i>→</i><span>1000社の意思</span><i>→</i><span>新たな事業</span><i>→</i><span>新たな雇用</span><i>→</i><span>次の誰かが、この街に関わる理由</span></div></div></section>

<section class="ch ph reveal" style="--bg:url(assets/p-job.png)"><div class="wrap">
<div class="no rv">05 ／ REDEFINE FAILURE</div>
<h2 class="rv">事業が終わること。会社が解散すること。<br>それは、この社会では「失敗」と呼ばれる。</h2>
<h2 class="rv hot-t" style="margin-top:.6em">しかし、私たちはそうは考えない。</h2>
<div class="txt">${ln('もちろん、すべてがうまくいくわけではない。むしろ、うまくいかないことの方が多いかもしれない。時代は変わる。価値観も変わる。必要とされていた事業が、ある日突然、役目を終えることもある。', '挑戦した人間の価値は、決して失われない。', '終わりは、必ず訪れる。だが、それは“終焉”ではない。')}</div>
<div class="quote rv"><b>私たちには、1000の仲間がいる。<br>1000の挑戦がある。</b><p>一つが終わってもいい。<em>終わらせなければいい。</em><br>別の場所で、別の形で、また価値を生み出せばいい。<br>その人の価値は、絶対に消えない。</p></div></div></section>

<section class="ch ph" style="--bg:url(assets/p-intern.jpg)"><div class="wrap">
<div class="no rv">06 ／ BREAK THE STRUCTURE</div>
<h2 class="rv xl">「失敗したら終わり」という<br><em>構造を壊す。</em></h2>
<div class="pillars">
<div class="rv"><b>01</b><h3>挑戦した人間が、<br>報われる社会。</h3></div>
<div class="rv"><b>02</b><h3>倒れても、<br>また立ち上がれる環境。</h3></div>
<div class="rv"><b>03</b><h3>人が、夢を<br>諦めなくていい仕組み。</h3></div></div>
<p class="rv" style="margin-top:40px">そのために、<b style="color:#fff">1000の会社</b>を生み出す。これは理想論ではない。綺麗ごとでもない。私たちの出発点であり、どれだけ時代が変わっても変わることのない根拠である。</p></div></section>

<section class="ch ph" style="--bg:url(assets/stock.jpg)"><div class="wrap cyc-w">
<div><div class="no rv">07 ／ CIRCLE OF LIFE POWER</div>
<h2 class="rv">私たちが目指すのは、<br><em>「生きる力が循環する社会」</em>。</h2>
<p class="rv">一人の挑戦が、誰かを支え、その支えが、また次の挑戦を生む。この循環を、社会の中に実装する。</p></div>
<div class="cyc rv" aria-hidden="true"><i class="r1"></i><i class="r2"></i><span class="c1">一人の挑戦</span><span class="c2">誰かを支える</span><span class="c3">次の挑戦を生む</span><b>生きる力</b></div></div></section>

<section class="ch ph" style="--bg:url(assets/p-6910.jpg)"><div class="wrap">
<div class="no rv">FINAL QUESTION</div>
<h2 class="rv xl">その事業は、<br>その挑戦は、<br><em>生きる力を回しているか。</em></h2>
<p class="rv">この問いに、真正面から向き合い続ける。それが、私たちの経営である。</p>
<p class="rv" style="margin-top:20px;color:#9d9da6;font-size:13px">メディアブレインのミッション ― 「1000社1000人の志の創出を、応援で溢れる地域づくりを実現し、共感と調和を通じて、歓喜と感動に満ちた未来を共に形創る」（<a href="vision.html#brand" style="border-bottom:1px solid #666">ブランドビジョン</a>）</p>
<div class="rv" style="display:flex;gap:14px;flex-wrap:wrap;margin-top:36px"><a class="btn" href="contact.html">1000のうちの一人になる →</a><a class="btn line-w" href="vision.html">経営理念を見る</a></div></div></section>`, { css: '<link rel="stylesheet" href="e1000.css">', cls: ' class="e"', noCta: true });

page('index.html', '山梨のOA機器・ICT総合商社（甲府市）', '山梨県甲府市のOA機器・複合機・ICT・Web制作の総合商社。2008年創立。「モノを売る会社から、コトを起こす会社へ」。ENTREPRENEURSHIP 1000 に挑戦中。', `
<h1 class="sr">山梨のOA・ICT総合商社 メディアブレイン ― モノを売る会社から、コトを起こす会社へ</h1><div class="slider">
<div class="slides">
<a class="slide on" href="vision.html" data-label="メディアブレイングループは、地域・企業様と互いに手を取り合い、持続可能な社会を目指します。"><picture><source media="(max-width:760px)" srcset="${A('hero-sp.webp')}"><img src="${A('hero1.png')}" alt="メディアブレイングループは、地域・企業様と互いに手を取り合い持続可能な社会を目指します。"></picture></a>
<a class="slide gp-s" href="service.html#k-sales" data-label="GROWTH PLUS+ ― 営業にAIを実装する仕組みで、企業の成長発展と社員のしあわせが両立する社会を実現する"><div class="wrap gp-in"><div class="gp-in-t"><img class="gl" src="${A('gp-logo-horizontal.png')}" alt="GROWTH PLUS+ AI MANAGEMENT PARTNER"><span class="gp-pill">「日本でいちばん大切にしたい会社」がつくった。</span><b class="t">営業にAIを実装する仕組みで<br>企業の成長発展と社員の<em>しあわせ</em>が<br>両立する社会を実現する</b><span class="en">GROW PEOPLE. GROW BUSINESS.</span><span class="go">サービスの詳細はこちら →</span></div><img class="ph" src="${A('gp-photo-hero.png')}" alt=""></div></a>
<a class="slide" href="news.html" data-label="『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』発売"><img src="${A('hero2.webp')}" alt="書籍のご案内"></a>
<a class="slide dark" href="company.html" data-label="仲間と共に、同じ方向へ。"><img src="${A('team.jpg')}" alt="仲間と共に、同じ方向へ"><div class="cap"><span>OUR TEAM</span><b>仲間と共に、同じ方向へ。</b></div></a>
</div></div>
<div class="ctrl"><div class="wrap"><div class="dots"><button aria-label="1"><i></i></button><button aria-label="2"><i></i></button><button aria-label="3"><i></i></button><button aria-label="4"><i></i></button></div>
<div class="arrows"><button class="prev" aria-label="前へ">←</button><button class="next" aria-label="次へ">→</button></div>
<div class="tx"><b>PICK UP</b><span id="cap"></span></div></div></div>

<section><div class="wrap">
${sh('News', 'お知らせ', 'news.html')}
<div class="tabs rv">${['ALL', 'お知らせ', 'プレスリリース', 'メディア掲載'].map((t, i) => `<button data-f="${t}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
<div class="ncards">${newsList.slice(0, 8).map(ncard).join('')}</div></div></section>

<section class="soft"><div class="wrap">
${sh('Pick up', '注目のコンテンツ')}
<div class="pick">
<a class="pcard hotc rv" href="e1000.html"><div class="hn" aria-hidden="true">1000</div><div class="tx"><small>ENTREPRENEURSHIP 1000</small><b>1000社。1000人のアントレプレナー。<br>私たちが本気でやろうとしていること。</b></div></a>
<div class="pcol"><a class="pcard gpc rv" href="service.html#k-sales"><img class="gl" src="${A('gp-logo-horizontal.png')}" alt="GROWTH PLUS+"><div class="tx"><small>NEW SERVICE</small><b>営業にAIを実装する。<br><span>社員の幸せと営業成果を、両立させる。</span></b></div></a>
<a class="pcard rv" href="news.html"><img src="${A('team.jpg')}" alt=""><div class="tx"><small>BOOK</small><b>「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた</b></div></a></div>
</div></div></section>

<section class="mf"><div class="wrap"><div class="mf-grid">
<div class="mf-n rv" aria-hidden="true">1000</div>
<div><small class="rv">ENTREPRENEURSHIP 1000 ／ ONE THOUSAND</small>
<h2 class="rv">モノを売る会社から、<br><em>コトを起こす会社</em>へ。</h2>
<p class="rv">私たちが本気でやろうとしていることは、ただの事業拡大でも、成功者を増やすことでもない。<b>1000社。1000人のアントレプレナー。</b>それは単なる数字ではない。“生き方の選択肢”を、この社会に取り戻すための挑戦だ。</p>
<div class="mf-kt rv"><span>モノより、コト。</span><span>利益は目的ではなく、手段。</span><span>失敗したら終わり、を壊す。</span></div>
<a class="btn rv" href="e1000.html" style="margin-top:32px">マニフェストを読む →</a></div></div></div></section>

<section><div class="wrap">
${sh('Our Business', '私たちが届けるコト', 'business.html')}
${tiles}</div></section>

${vtrioSec}

<section class="soft"><div class="wrap">
${sh('Case Study', 'コトの実績（導入実績）', 'works.html')}
<div class="grid3">${cases.slice(0, 6).map(wcard).join('')}</div></div></section>

<section><div class="wrap split">
<div class="im rv"><img src="${A('office1f.jpg')}" alt="メディアブレイン本社 1F" loading="lazy" style="aspect-ratio:3/4;max-height:620px"></div>
<div><div class="sh rv"><h2>Entrepreneurship<small>起業家・黒田啓彰の経営</small></h2></div>
<p class="lead rv" style="max-width:none">「人生」も「会社」も一度ぜんぶ失ったからこそ、見えたものがある。代表・黒田啓彰の著書（ダイヤモンド社）は『日経トップリーダー』や「ダイヤモンド経営者倶楽部」でも紹介されました。山梨の次世代に向けて「山梨で起業しよう！」と講演活動も行っています。</p>
<div class="nums"><div class="num rv"><strong data-to="19">0<small>期目</small></strong><span>2008年創立</span></div>
<div class="num rv"><strong data-to="4">0<small>事業</small></strong><span>卸・直販・ICT・飲食</span></div>
<div class="num rv"><strong data-to="1000">0<small>社</small></strong><span>目指す、アントレプレナーの数</span></div>
<div class="num rv"><strong data-to="1">0<small>冊</small></strong><span>ダイヤモンド社より発売</span></div></div></div></div></section>

<section class="soft"><div class="wrap">
${sh('Service', 'お客様のコトから選ぶ', 'service.html')}
<p class="lead rv" style="margin:-16px 0 32px">私たちが売るのは「モノ」ではなく、お客様が「こうなる」コトです。</p>
<div class="hs">${kotos.map((k) => `<a href="service.html#k-${k.id}" class="card kc rv"><span class="kn">${k.n}</span><h3>${k.koto}</h3><div class="chips">${k.tags.slice(0, 3).map((t) => `<span>${t}</span>`).join('')}</div><span class="more">MORE</span></a>`).join('')}</div></div></section>

<section class="recruit"><img src="${A('team.jpg')}" alt="" loading="lazy"><div class="wrap">
<small>RECRUIT / INTERNSHIP</small><h2>ズバ抜けて働きがいのある職場で、<br>一緒に挑戦しませんか。</h2>
<a class="btn white" href="recruit.html">インターン・リクルート →</a></div></section>`, { splashOn: true });

// ---------- Blog (moved from mb-concierge.com; new posts will be written by AI and checked by a person) ----------
// 記事の追加方法（AI・人 共通）: 下の blog 配列に1件足して `node build.mjs`。並び順は date の新しい順に自動でそろう。
//   slug  : 英小文字・数字・ハイフン（URL は blog/<slug>.html）    date : 公開日 'YYYY-MM-DD'
//   cat   : カテゴリ名（一覧のタブになる）                          title: 記事タイトル
//   desc  : 検索結果用の要約（省略すると本文の最初の段落を使う）     thumb: 一覧と記事上部の画像。assets/blog/ に置いたファイル名（省略可）
//   draft : true の記事は生成しない（一覧・サイトマップにも出ない）。人が内容を確認してから false にして公開する。
//   body  : 1行＝1段落。'## ' 見出し / '### ' 小見出し / '- ' 箇条書き / '![画像の説明](ファイル名)' 画像 / **太字** / [文字](URL) リンク
//   書き方のルール: 現代の自然な日本語で。古めかしい・大げさな言い回しは使わない。料金・社内の数字・個人情報・お客様の非公開情報は書かない。
const blog = [
  { slug: "figma-jamboard", date: "2024-11-15", cat: "お役立ち情報", title: "Figma Jamboard ～概要と使用例～", thumb: "figma-jamboard-0.jpg", draft: true, src: 'mb-concierge', body: `
## Figma Jamboard（ジャムボード）とは
![](figma-jamboard-0.jpg)
## ずばり、何ができる？
![](figma-jamboard-1.jpg)
## どのデバイスでもアクセルできる！
![](figma-jamboard-2.jpg)
## 使用例①　書類の訂正
![](figma-jamboard-3.jpg)
## 使用例②　付箋として使用
![](figma-jamboard-4.jpg)
## 使用例-2.5　付箋内容は共有できる
![](figma-jamboard-5.jpg)
## 使用例-3　目標管理（リーダー格向け）
![](figma-jamboard-6.jpg)
## 余談 リアクション、スタンプ、コメント機能
![](figma-jamboard-7.jpg)
` },
  { slug: "free-pdf-tools", date: "2024-10-30", cat: "便利なツール", title: "無料で使えるPDF編集ツールを紹介", thumb: "free-pdf-tools-0.jpg", draft: false, src: 'mb-concierge', body: `
## PDFをデータとして活用したいときありませんか？
PDF同士で文字の違いを検出したり、文字データとして読み込んでコピぺしたいなどなど
PDFが活用されているからこそもっと活用できるようになるとストレスなくPDFを使えます！
## PDF24Tools
[PDF24 Tools: 無料で使いやすいオンラインPDFツール](https://tools.pdf24.org/ja/)
ダウンロード不要ですぐに使える便利なツールです
有名なところではIlovePDF、adobe acrobatなどありますがこのツールは回数制限や費用が掛からず
みなさんのちょっとした楽を提供してくれます。
## PDF比較
![](free-pdf-tools-1.png)
![](free-pdf-tools-2.jpg)
## PDFからWordへ
![](free-pdf-tools-3.jpg)
![](free-pdf-tools-4.png)
![](free-pdf-tools-5.png)
![](free-pdf-tools-6.png)
## PDFをOCR
![](free-pdf-tools-7.png)
![](free-pdf-tools-8.jpg)
![](free-pdf-tools-9.png)
![](free-pdf-tools-10.jpg)
![](free-pdf-tools-11.png)
` },
  { slug: "pc-trouble", date: "2021-08-20", cat: "WEB制作", title: "知識だけではわからない。PCの不具合対応について", thumb: "pc-trouble-0.jpg", draft: false, src: 'mb-concierge', body: `
## PCの不具合ってどうやって直していますか？
![エラー](pc-trouble-1.jpg)
みなさんはパソコンを使っていて困ったことはありますか？
私は多々あります。ネットワークにつながらなかったり、動作がとても遅くなったり、時にはフリーズしたり・・・
そんなときにどうやって直しますか？まずは再起動ですかね。
それで直らなかったときにどうしていますか？
## ネットで検索
いまはみなさんネットで直し方を調べますよね？
調べてみると知らない単語や画面がいっぱい出てくる・・・
同じことしたけど表示画面とサイトの画面が違ったり、どうしていいかわからなくなります。
## 経験値が必要！
度の設定が怪しいのか、過去どうやって直ったのか、ネットの記事と照らしてどうか
症状を見極めて修正にたどり着くには多くの経験が必要です！
部品交換して初期化されて修理ではユーザは困ります。
そのためにも個人、もしくは業者にて修理や修復などは経験を積んでいきましょう。
専門家に依頼するのも手ですが、できれば自分で直せるようにまずは症状を確認して調べてみまょう
簡単な設定等は知っておいて損はないです。快適なＰＣライフを目指しましょう！
` },
  { slug: "robo-pat-license", date: "2021-07-20", cat: "お知らせ", title: "【ご報告】Robo-Pat製品の資格を取得しました！", thumb: "robo-pat-license-1.png", draft: false, src: 'mb-concierge', body: `
### RPA製品のRobo-Patの資格を取得しました！
![](robo-pat-license-1.png)
ロボパットマスター認定の研修をうけ、弊社担当2名が取得いたしました！
内容としてはそうやったら業務が効率化できるか、どういう考えで行うべきなのかなどの思考と
実際に自動化するにあたっての組立の方法などを理解しているという資格になります！
みなさんのお困りごとにより対応できるように日々行動をしています！
` },
  { slug: "netshop-and-store", date: "2021-07-01", cat: "お役立ち情報", title: "ネットショップと量販店について", thumb: "netshop-and-store-0.jpg", draft: true, src: 'mb-concierge', body: `
## 量販店とネットショップ
![](netshop-and-store-1.jpg)
実店舗はネットショップより優れるところは、商品を自分の手で確認したり、試しに使ってみたりすることでしょう。他方、ネットショップでは、場所や時間に制限されずにショッピングすることでしょう。
ネットショップの優れたところはそれ以外にもあります。それは関連商品をキーワードで検索できることです。欲しい商品はもう決まったり、商品の名前はもう知っていたりするなど、事前に商品の情報がわかるなら特に困ったりはしません。ただ、ぼんやり商品の特徴や名前を覚える場合は非常に困ります。パソコンやスマホなど新しいテクノロジーを探したいときには特にそうでしょう。
それと関連する、筆者が困ったエピソードをシェアしたいと思います。
## 家電量販店に行って困ったこと
![](netshop-and-store-2.jpg)
そのとき感じた筆者はある日、スピーカーの接触不良によって、家電量販店で1階のパソコン関連コーナーで両端が3.5mmのコードを探しに行きました。見つからないので店員さんに聞いてみたら3階のオーディオコーナーにあるそうです。
ことは「なぜスピーカーにも使われるもの（3.5mmのコード）なのに、パソコンコーナーにはないのか」ということです。
それは多分、日本は3C製品という概念がないからです。パソコンもスマホも家電も別々のコーナーになっています。自然に、店で商品をコーナーごとに並ぶのが普通です。
## 3C製品とは？
![](netshop-and-store-3.jpg)
3C製品とは主に海外（台湾など中華圏）で多用されるコンピュータ（Computer）、通信（Communication、現在はスマートフォンを含む携帯電話などを主に指す）、家電（Consumer Electronics）の3つの機器に対する総称です。
そのような言葉が流行ったおかげで、中華圏は3C製品の周辺器材（イヤホン、ブルートゥーススピーカーなど）が一緒に並ぶことが多いです。パソコン、家電、スマホ、それらを別々にするのではなく、3C製品というコーナーでまとまっています。
筆者にとって、実店舗は3C製品の概念を使って、関連する商品を一緒に並ぶほうが、非常にありがたいことです。ただ、それだけでは足りないような気がします。
今の時代では、商品の並び方で勝負するのが難しいです。もちろんそれも重要ですが、それ以外の戦略も考えなければなりません。そこで、検索コーナーの設置をおすすめします。
## まとめ
![](netshop-and-store-4.jpg)
検索コーナーは一回設置するだけで終わりになります。機械なら疲れることもないし、他の機械とシフト制にする必要がありません。
また、コロナのなか、お客様を案内して商品を説明するとき、スタッフにとっても、お客様にとっても、やはり不安を感じるでしょう。両者の不安を取り除くために、検索コーナーを設置する必要があると感じます。
ネットショッピングが主流の現在、ECサイトの設立と実店舗での活動の両方を駆使して
お客様に利用してもらうべきだと思います。ITとアナログの組み合わせを意識すべきです。
弊社ではECサイトの構築とその活用方法等もご相談に対応しておりますのでぜひご相談ください！
` },
  { slug: "it-barrier", date: "2021-06-29", cat: "地方共創", title: "ITの壁", thumb: "it-barrier-0.jpg", draft: false, src: 'mb-concierge', body: `
## ITって難しそう
![エラー](it-barrier-1.jpg)
みなさまはIT業界のイメージはどんなものでしょうか？
私が社会人になるときのイメージはこれからずっと使われる業界程度にしか思いませんでした。
社会人になり痛感していることはITを使えない人はずっと現状を維持しようとすることです。
理由は皆さん一緒で「わからないから」これでした。
## 何が難しいと思われるのか？
![](it-barrier-2.jpg)
IT技術は難しい。それは確かに思います。ですが、コードを書いて生活している人や開発をしているひとなどほんとに一部の人ですよね？
一般の方であればパソコンが遅い、印刷ができない、ネットにつながらない、OFFICE使って仕事などが身近だと思います。
そういったものはインターネットの検索をすれば、基本誰かが解決方法の記事を書いてくれています。
ITを嫌う人方はネット検索を行わない人だと私は思っています。
### まとめ
私の意見としてはまず困ったらネットで検索するという習慣がないかたはITの進化に取り残されていってしまいます
情報をいち早く集めて対処していく力があれば専門的な開発のコードであっても学習できていくと思います。
もしみなさまの周りに困ったら人に聞くしか行動がとれないひとがいればネット検索を一度してもらうように勧めてみてください！
もちろん、人に聞くのが悪いというわけではないですし、人から聞くことでわかることももちろん多くあります！
両方使えるべきことだと思っています。
` },
  { slug: "future-of-internet", date: "2021-06-15", cat: "お役立ち情報", title: "これからのインターネットについて", thumb: "future-of-internet-0.jpg", draft: true, src: 'mb-concierge', body: `
### 本日の記事はインターンで来ている大学生の書いた記事になります。
## 最新の通信技術！SpaceXのスターリンク！
![論理的思考](future-of-internet-1.jpg)
### SpaceXとはそもそも何か？
スペースX（SpaceX）とは、スペース・エクスプロレーション・テクノロジーズ（英: Space Exploration Technologies Corp.）です。
Elon Musk（イーロン・マスク）が率いる宇宙開発企業です。
### スターリンク（Starlink）とは何か？
1000を超える小型衛星を軌道に送り出して、衛星コンステレーションを形成して地上にインターネットアクセスを提供する衛星インターネットサービスです。
今はすでに100／20Mbps以上の速度を実現しているそうです。もしこれからより多くの衛星を打ち上げれば、より速いスピードを期待できます
## いつから使えるの？
![スマホ・男性](future-of-internet-2.jpg)
今はまだベータテストしていますが、今年の夏は衛星コンステレーションが完成予定です。
実現までにはまだまだかかるみたいです。
### まとめ
インターネットは無線に発展したとしても、人はよりいいものを探そうとしています。スターリンクはその最先端のテクノロジーと言っても良いでしょう。
今後もさまざまな技術が発展していくでしょう！
` },
  { slug: "website-update", date: "2021-06-10", cat: "ホームページ", title: "ホームページの更新ができない方へ", thumb: "website-update-0.jpg", draft: false, src: 'mb-concierge', body: `
## ホームページの更新をしたいが何を書いていいのかわからない
![ITツール](website-update-1.jpg)
みなさまはホームページの更新内容に詰まったことはありませんか？
毎日投稿している方はとくにネタに困るかと思います。
そんなときは周りのHPの投稿を参考にしましょう！
もちろんそのままコピーなどしてはいけません。どんな書き方、内容を普段載せているかなどを参考にして
自分に置き換えて考えてみてください！
迷ったときは一人で考えすぎないようにしましょう！
## そもそも更新は必要なの？
![](website-update-2.jpg)
ホームページの更新は必ずしましょう！
ホームページは生き物だと思ってください。お世話しないと動かなくなってしまいます。
動いていないホームページの情報はユーザーに不信感を与えるのと、検索上位に上がらないデメリットがあります。
### まとめ
ホームページは生き物です。みんなで大切に世話をしてあげてください。
つくって終わっているホームページは意味がありません。
いまからでもホームページの更新を定期的に続けてください！
` },
  { slug: "programming-education", date: "2021-06-08", cat: "地方共創", title: "プログラミングの義務教育化について", thumb: "programming-education-0.jpg", draft: false, src: 'mb-concierge', body: `
## プログラミングの義務教育はどんな効果がある？
![プログラミング](programming-education-1.jpg)
2020年からプログラミング教育が小学校で必修化されましたね。
この目的はなんでしょうか？全員がITエンジニアになれるように必修にしたのでしょうか？
今回の必修化の目的は大きく分けて二つだと思います。
### ・コンピュータを積極的に使う力を習得する
### ・論理的思考を手に入れるため
上記の２つになると思います。コンピュータの使い方はイメージができると思います。現在も業務等で多くの人が使用していますね。
論理的思考はなぜ必要なのか？そもそもどういうものなのでしょうか？
## 論理的思考の必要性
![論理的思考](programming-education-2.jpg)
論理的思考とはそもそも何なのか？
簡単にまとめると「順序を考えて物事を解決に向かって行動していく思考」です。
プログラムを作る際には、完成イメージに向かって必要なコマンドやコードを組み合わせて完成させていきます。
その完成までのプロセスを組み立てて実行するのが論理的思考です。これはプログラム以外にも活用されています。
プログラミング必修化はこの論理的思考の獲得が目的だと私は考えています。
### まとめ
論理的思考は問題解決にとても有効な考え方です。
これからの子供たちがこの思考を持ってくれるとまた社会は大きく変わっていくと思います。
最近だとプログラミングをしていくゲームが人気が出てきています。
あたらしく発売もされていますね。より、子供たちの周りにプログラミングが身近な存在となっています。
これからのITの進化についていくためにも私たちも勉強していかなければいけませんね。
` },
  { slug: "digital-book", date: "2021-06-02", cat: "WEB制作", title: "デジタルブックは作れる！", thumb: "digital-book-0.jpg", draft: false, src: 'mb-concierge', body: `
今回の記事はメディアブレインにインターンで来てくれている大学生が書いています！
## ファイル１つでできます！
![デジタルブック](digital-book-1.jpg)
ホームページ等にパンフや紹介冊子をデジタルブックで公開していることが今は多いです。
「デジタルブックはどこで作れるの？時間がかかりそう・・・」と思う人がいるかもしれませんが、あまり時間はかかりません！
## もととなる掲載データがもっとも重要
制作会社の指定のファイルで作成する大元の掲載データがなければ元も子もありません。
できれば一緒に掲載データも考えてくれる制作会社だとスムーズに掲載できますね。
フリーソフトも公開されていますが使い方がわからなかったり、修正等に対応していなかったりがあります。
せっかく作るのならばプロと一緒に納得のいくものを作ってください！
いっそデザインを含めて業者さんに依頼することも一考してみる価値はあります
フリーソフトや無料公開のソフトでも作成はデータの取り込みをするだけなので皆様がプログラムを
変更や修正をすることはありません。一度試してみてもいいと思います。
## まとめ
電子書籍の作成は難しいそうに見えますが、実は制作方法を決めればそれに沿ったものを準備すればいいことです。
あたらしい技術はどんどん活用していきましょう！
` },
];
const posts = blog.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
const bcard = (p) => `<a href="blog/${p.slug}.html" class="ncard rv" data-c="${esc(p.cat)}"><div class="im">${p.thumb ? `<img src="${BA(p.thumb)}" alt="" loading="lazy">` : `<img class="logo-ph" src="${A('logo.png')}" alt="" loading="lazy">`}</div><div class="meta"><time>${p.date.replace(/-/g, '.').slice(2)}</time><span class="ct">${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3></a>`;

// ---------- 売れるHP (web.html): MBコンシェル (mb-concierge.com) merged into the corporate site. No prices on this page. ----------
const WEB_CTA = 'contact.html?kind=trial&amp;topic=web';
// [name, industry, kind, image in assets/works-web/] — from the MBコンシェル works list (all: direction, design, copy, WordPress/EC, responsive)
const webWorks = [
  ['なとり巻き爪矯正院 様', '医療・ヘルスケア', 'コーポレートサイト', 'natori.jpg'],
  ['アイリス調剤薬局 様', '調剤薬局', 'コーポレートサイト', 'iris.jpg'],
  ['こうの内科クリニック 様', 'クリニック', 'コーポレートサイト', 'kohno.jpg'],
  ['FORTIS 様', '流通・小売業', 'コーポレートサイト', 'fortis.jpg'],
  ['平賀建設有限会社 様', '建設業', 'コーポレートサイト', 'hiraga.jpg'],
  ['さおり皮ふ科クリニック 様', 'クリニック', 'ECサイト（オンラインショップ）', 'saori.jpg'],
  ['東京福幸株式会社 様', '不動産・建設業', 'コーポレートサイト', 'tokyofukko.jpg'],
  ['昭和総合警備保障株式会社 様', '警備業', 'コーポレートサイト', 'showa.jpg'],
  ['相川プレス工業 様', '製造業', 'コーポレートサイト', 'aikawa.jpg'],
  ['JAフルーツ山梨 様', '農産物の直販', 'ECサイト', 'jafruits.jpg'],
  ['すみれ韮崎保育園 様', '保育園', '園のサイト', 'sumire.jpg'],
  ['道の駅甲斐大和 様', '道の駅・観光', '施設サイト', 'michinoeki.jpg'],
];
const dtpWorks = [
  ['株式会社HIRO ever ぴぃす薬局 様', 'チラシ', 'A4サイズ・両面カラー', 'dtp-peace.jpg'],
  ['研SO-KEN 様', 'パンフレット', '12ページ中綴じ・仕上がりA4', 'dtp-soken.jpg'],
  ['東京福幸 様', 'パンフレット', '仕上がりA4・2つ折り', 'dtp-tokyofukko.jpg'],
  ['東甲府医院 様', 'パンフレット', '展開A4・3つ折り', 'dtp-higashikofu.jpg'],
  ['柔道整復師会 様', 'ポスター', 'A3サイズ', 'dtp-judo.jpg'],
  ['フードバンク 様', '懸垂幕', '1,200mm×3,600mm', 'dtp-foodbank.jpg'],
];
const moreWorks = ['永井庭園', 'M.A.C.Orchard', 'SAZARE', '社会福祉法人和告福祉会', '株式会社アレン', '有薗整体院', '若彦神経リハビリセンター', '株式会社KFKファクトリー', 'Conne', '上野石材店', 'リハビリ道', '山梨生コンクリート', '合同会社Aoi', '協同組合山梨県柔道整復師会', '有限会社衣川ウレタン', '社会福祉法人さかき会', '美容室Pure', 'ワンライフ', '三吹生コン株式会社', '中部食品株式会社', '有限会社タチカワ', '有限会社シラネ精工', 'Sweet mom', '公益社団法人山梨県柔道整復師会', 'ときわ台接骨院', '長野県クラブユースサッカー連盟', 'はりきゅう整骨院マハロハ', '株式会社KO-NO', 'あすなろ工房', 'のりもの工房ツカダ', 'サン・グローバル総合研究所', 'フードバンク山梨', 'Uスポーツクラブ', '株式会社寺田ニット', 'エアフォルク'];
const W = (f) => `assets/works-web/${f}`;
const webFaq = [
  ['料金はいくらですか？', 'ページ数や機能、公開後の更新をどこまでお任せいただくかによって変わるため、ご要望に合わせてお見積りします。まずは無料診断・ご相談で、目的とご予算をお聞かせください。'],
  ['どれくらいの期間でできますか？', 'ページ数や原稿・写真の準備状況によって変わります。ヒアリングの際に、公開までのスケジュールをご提案します。'],
  ['原稿や写真が用意できていなくても大丈夫ですか？', '大丈夫です。ヒアリングをもとに、原稿づくりからお手伝いします。写真の用意の仕方もご相談ください。'],
  ['公開後の更新は、自分たちでできますか？', 'WordPress で制作するので、お知らせやブログはご自身で更新できます。更新をまとめて任せたい場合も、ご相談ください。'],
  ['スマホで見やすいサイトになりますか？', 'はい。パソコン・スマホ・タブレットのどれで見ても読みやすい、レスポンシブデザインで制作します。'],
  ['今のホームページを活かしてリニューアルできますか？', 'できます。今のサイトの良いところは残し、問い合わせや応募につながりにくい部分から見直します。'],
  ['名刺やチラシだけの依頼もできますか？', 'はい。名刺・封筒・チラシ・パンフレットなど、印刷物だけのご依頼も承ります。'],
];

page('web.html', '売れるHP｜山梨のホームページ制作・DTP・IT相談', '問い合わせと応募が来るホームページを、山梨のメディアブレインが制作・運用。名刺・封筒・チラシなどのDTP、パソコンや業務効率化のIT相談まで。HP無料診断を受付中。', `<div class="phero" data-en="Web"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / 売れるHP</div><div class="en-l">WEBSITE THAT WORKS ／ 売れるHP</div><h1>問い合わせと応募が来る、<br>ホームページを。</h1>
<p class="lead" style="margin-top:16px">見た目を整えるだけで終わらせません。「月に何件の問い合わせ・応募がほしいか」から逆算して設計し、公開後の運用まで一緒に進めます。山梨の企業・店舗・医療福祉施設などのホームページを手がけてきました。</p></div></div>` + `
<section style="padding-block:40px 0"><div class="wrap"><div class="gp-cta rv" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><a class="btn" href="${WEB_CTA}">HP無料診断を申し込む →</a><a class="btn line" href="#works">制作実績を見る</a><span class="note" style="margin:0">集客・採用・スマホ対応の3つの観点で、今のHPを無料で診断します。</span></div></div></section>

<section class="kz" id="pain"><div class="wrap kz-g">
<div class="kz-n rv"><b>01</b><span>PROBLEM</span></div>
<div class="kz-b"><h2 class="rv">こんなお悩みは<br>ありませんか。</h2>
<div class="kz-c"><div class="rv"><ul class="pain">${['ホームページはあるのに、問い合わせがほとんど来ない', '何年も更新しておらず、情報が古いままになっている', 'スマホで見ると文字が小さく、読みにくい', '求人を出しても応募が少ない（求職者は必ずHPを見ています）', '更新したいけれど、何を書けばいいか・どう直せばいいかがわからない', '名刺・チラシ・HPのデザインがバラバラで、会社の印象がそろわない'].map((p) => `<li>${p}</li>`).join('')}</ul></div>
<div class="kz-im rv"><img src="${A('s-web.jpg')}" alt="" loading="lazy"></div></div>
<p class="how rv">ホームページは、お客様や求職者が最初に会社を知る場所です。だからこそ「つくって終わり」にせず、問い合わせ・応募という結果につながるまで、一緒に育てていきます。</p></div></div></section>

<section class="soft" id="what"><div class="wrap">
${sh('What we do', '私たちがつくるコト')}
<div class="grid3">
<div class="card rv"><div class="im"><img src="${W('natori.jpg')}" alt="ホームページ制作の例" loading="lazy"></div><h3>ホームページ制作・運用</h3><p>目的と目標（問い合わせ・応募の件数）を最初に決め、構成・原稿・デザイン・WordPress での構築・スマホ対応までまとめて担当します。公開後はアクセス解析をもとに、改善の提案と更新のお手伝いを続けます。</p><div class="chips"><span>企業サイト</span><span>採用ページ</span><span>ECサイト</span><span>アクセス解析</span></div></div>
<div class="card rv"><div class="im"><img src="${W('card.png')}" alt="名刺デザインの例" loading="lazy" style="object-fit:contain;background:#fff"></div><h3>DTP（名刺・封筒・チラシ）</h3><p>名刺・封筒・チラシ・パンフレット・ポスターまで。HPと同じトーンでそろえると、どこで会社に触れても同じ印象が伝わります。封筒は長3・長3窓付き・角2など、用途に合わせてご提案します。</p><div class="chips"><span>名刺</span><span>封筒</span><span>チラシ</span><span>パンフレット</span></div></div>
<div class="card rv"><div class="im"><img src="${A('s-pc.jpg')}" alt="" loading="lazy"></div><h3>IT相談</h3><p>パソコンの不調、ネットワーク、AIを使った業務の効率化など、HP以外のITの困りごとも相談できます。OA機器・ICTを扱うメディアブレインなので、社内のIT環境までまとめて見られます。</p><div class="chips"><span>パソコン</span><span>ネットワーク</span><span>RPA</span><span>業務効率化</span></div></div>
</div></div></section>

<section class="band"><div class="wrap">
${sh('Why us', '「売れるHP」の3つの約束')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>件数から逆算する</h4><p>デザインの好みより先に、「月に何件の問い合わせ・応募がほしいか」を決めます。そのために必要なページと導線を設計します。</p></div>
<div class="rv"><b>02</b><h4>会って、話を聞く</h4><p>担当者が直接お会いして、事業の強みやお客様のことを伺います。原稿づくりもお手伝いするので、文章が苦手でも大丈夫です。</p></div>
<div class="rv"><b>03</b><h4>公開してからが本番</h4><p>アクセス解析で、どのページが読まれ、どこで離れているかを確認。数字をもとに改善を続けます。</p></div></div></div></section>

<section id="works"><div class="wrap">
${sh('Works', '制作実績')}
<p class="lead rv" style="margin:-16px 0 32px">山梨を中心に、業種を問わず制作しています。どのサイトも、企画・デザイン・原稿づくりから、構築・スマホ対応までを担当しました。</p>
<div class="grid4">${webWorks.map(([h, ind, kind, img]) => `<div class="card rv"><div class="im"><img src="${W(img)}" alt="${h} のホームページ" loading="lazy"></div><h3>${h}</h3><p>${kind}の制作（ディレクション・デザイン・原稿・${/EC/.test(kind) ? 'ネットショップ構築' : 'WordPress 構築'}・スマホ対応）</p><div class="chips"><span>${ind}</span></div></div>`).join('')}</div>
<h3 class="rv" style="font-size:18px;font-weight:900;margin:64px 0 24px">チラシ・パンフレットなど（DTP）</h3>
<div class="grid3">${dtpWorks.map(([h, kind, spec, img]) => `<div class="card rv"><div class="im"><img src="${W(img)}" alt="${h} の${kind}" loading="lazy" style="object-fit:contain;background:var(--soft)"></div><h3>${h}</h3><p>${kind}（${spec}）</p><div class="chips"><span>${kind}</span></div></div>`).join('')}</div>
<div class="rv" style="margin-top:56px;border-top:1px solid var(--line);padding-top:24px"><h4 style="font-size:13px;font-weight:700;color:var(--red);letter-spacing:.14em;margin-bottom:12px">このほかの制作実績（一部・敬称略）</h4><p style="font-size:13px;color:var(--mute);line-height:2">${moreWorks.join('／')}</p></div>
</div></section>

<section class="band"><div class="wrap">
${sh('Process', '進め方')}
<div class="quad" style="grid-template-columns:repeat(5,1fr)">
<div class="rv"><b>01</b><h4>無料診断・ご相談</h4><p>今のHPを、集客・採用・スマホ対応の3つの観点で診断します。HPがない場合も、ご相談からどうぞ。</p></div>
<div class="rv"><b>02</b><h4>ヒアリング</h4><p>目的、ほしい問い合わせ・応募の件数、ご予算、スケジュールを伺い、構成とお見積りをご提案します。</p></div>
<div class="rv"><b>03</b><h4>制作</h4><p>確認を取りながら、原稿・デザイン・構築を進めます。途中の画面を見ながら一緒に決めていきます。</p></div>
<div class="rv"><b>04</b><h4>公開</h4><p>デザインや文章に間違いがないことを確かめてから公開します。</p></div>
<div class="rv"><b>05</b><h4>運用・改善</h4><p>アクセス解析で効果を確かめ、更新と改善の提案を続けます。</p></div></div></div></section>

<section class="soft" id="faq"><div class="wrap">
${sh('FAQ', 'よくあるご質問')}
<div class="faq">${webFaq.map(([q, a]) => `<details class="rv"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>

<section><div class="wrap">
${sh('Blog', 'お役立ちブログ', 'blog.html')}
<div class="ncards">${posts.slice(0, 4).map(bcard).join('')}</div></div></section>

<section class="cta-band"><div class="wrap">
<small class="rv">FREE CHECK</small><h2 class="rv">まずは、今のHPを<br>無料で診断します。</h2>
<p class="rv">集客・採用・スマホ対応の3つの観点で、改善のポイントをレポートでお返しします。HPをこれからつくる方のご相談も歓迎です。</p>
<a class="btn white rv" href="${WEB_CTA}">HP無料診断を申し込む →</a>
<a class="tel rv" href="tel:${TEL}">TEL ${TEL}</a></div></section>`, { noCta: true });

// ---------- blog.html + blog/<slug>.html ----------
const cats = [...new Set(posts.map((p) => p.cat))];
page('blog.html', 'ブログ｜ホームページ・ITのお役立ち情報', 'ホームページの運用、ITツール、パソコンの困りごとなど、山梨の中小企業に役立つ情報をメディアブレインがお届けします。', phero('Blog', 'ブログ', 'ホームページの運用やITツールなど、仕事に役立つ情報をお届けします。') + `
<section><div class="wrap"><div class="tabs">${['ALL', ...cats].map((t, i) => `<button data-f="${esc(t)}"${i ? '' : ' class="on"'}>${esc(t)}</button>`).join('')}</div>
<div class="ncards">${posts.map(bcard).join('')}</div></div></section>`);

posts.forEach((p, i) => {
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, url: `${SITE}blog/${p.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン' }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン' } });
  const nb = [posts[i + 1], posts[i - 1]];
  page(`blog/${p.slug}.html`, `${p.title}｜ブログ`, esc(plain(p)), `<div class="phero" data-en="Blog"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="blog.html">ブログ</a></div><div class="en-l">BLOG</div><h1 style="font-size:clamp(24px,3.4vw,40px)">${esc(p.title)}</h1>
<p class="bmeta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time><span>${esc(p.cat)}</span></p></div></div>
<section><div class="wrap"><article class="post">
${p.thumb && !p.body.includes(`(${p.thumb})`) ? `<figure><img src="${BA(p.thumb)}" alt="" loading="lazy"></figure>` : ''}
${md(p.body)}
</article>
<div class="post-cta"><p>ホームページの集客・採用・スマホ対応が気になったら、無料診断をご利用ください。</p><a class="btn" href="${WEB_CTA}">HP無料診断を申し込む →</a><a class="btn line" href="web.html">売れるHPについて</a></div>
<nav class="pnav" aria-label="前後の記事">${nb[0] ? `<a href="blog/${nb[0].slug}.html">← ${esc(nb[0].title)}</a>` : '<span></span>'}<a href="blog.html">一覧へ</a>${nb[1] ? `<a href="blog/${nb[1].slug}.html">${esc(nb[1].title)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>`);
});

// ---------- news/<slug>.html ----------
newsList.forEach((p, i) => {
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, datePublished: p.date, image: [SITE + (p.thumb ? NA(p.thumb) : 'assets/logo.png')], mainEntityOfPage: `${SITE}news/${p.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン', logo: { '@type': 'ImageObject', url: `${SITE}assets/logo.png` } } });
  const nb = [newsList[i + 1], newsList[i - 1]];
  const body = nbody(p);
  page(`news/${p.slug}.html`, `${esc(p.title)}｜お知らせ`, esc(plain(p)), `<div class="phero" data-en="News"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="news.html">お知らせ</a> / ${esc(p.cat)}</div><div class="en-l">NEWS</div><h1 style="font-size:clamp(22px,3vw,36px)">${esc(p.title)}</h1>
<p class="bmeta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time><span>${esc(p.cat)}</span></p></div></div>
<section><div class="wrap"><article class="post">
${p.thumb && !body.includes(`(${p.thumb})`) ? `<figure><img src="${NA(p.thumb)}" alt="" loading="lazy"></figure>` : ''}
${md(body, NA)}
</article>
${nrel(p)}
<nav class="pnav" aria-label="前後の記事">${nb[0] ? `<a href="news/${nb[0].slug}.html">← ${esc(nb[0].title)}</a>` : '<span></span>'}<a href="news.html">一覧へ</a>${nb[1] ? `<a href="news/${nb[1].slug}.html">${esc(nb[1].title)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>`);
});

console.log('built');

// ---------- sitemap.xml (every indexable page; lab.html and thanks.html are excluded) ----------
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((f) => `<url><loc>${f === 'index.html' ? SITE : SITE + f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
