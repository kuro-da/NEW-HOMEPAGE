// Static page generator: `node build.mjs` writes *.html next to this file.
// Layout frame follows hakuhodo.co.jp (opening → hero slider → News cards → Pick up → Business tiles → sitemap footer);
// brand, copy and photos come from the current media-b.com (saved under ./assets).
import { STOCK_ALT, STOCK_DEDUP_PAGES } from './data/stock-alt.mjs';
import { writeFileSync, mkdirSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newsPosts } from './data/news.mjs';
import { cases } from './data/works.mjs';
import { products } from './data/products.mjs';
import { blog } from './data/blog.mjs';
import { solutions } from './data/solutions.mjs';
import { SCATS, PCATS, lineup, services as svcList, SITES } from './data/catalog.mjs';
import { officeItems } from './data/office-items.mjs';
import { stories } from './data/stories.mjs';
import { dealerLineup, bizPlus } from './data/bizplus.mjs';
import { storyModes } from './data/story-mode.mjs';
// 追加課題のストーリー（data/stories.mjs）を合わせる。src のない photo（写真の条件メモだけ）は表示しない
// 2026-10-17 追加課題27件の物語（data/stories2.mjs・stories3.mjs。無ければ読まない）
for (const [f, k] of [['stories2', 'stories2'], ['stories3', 'stories3'], ['stories4', 'stories4']]) if (existsSync(join(dirname(fileURLToPath(import.meta.url)), `data/${f}.mjs`))) Object.assign(stories, (await import(`./data/${f}.mjs`))[k] || {});
solutions.forEach((s) => { const st = stories[s.slug]; if (!s.story && st) s.story = { ...st, chapters: st.chapters.map((c) => (c.photo && !c.photo.src ? { ...c, photo: undefined } : c)) }; });
import { jindo, JINDO_CATCH } from './data/jindo.mjs';
import { nlIssues, NL_HIDE } from './data/newsletter.mjs';
import { slPosts } from './data/starlight.mjs';
import { KK_INTRO, KK_WORDS, KK_THANKS, KK_VOICES } from './data/kokoroe.mjs';
import { FOOD } from './data/food.mjs';
import { VSTORY_INTRO, VSTORIES } from './data/vstories.mjs';
import { NEW_JOBS, JOB_NOTES, MID_JOBS, SUPPORT_JOB, JOB_DATE, JOB_PAGE, jobKey, jobSummary, jobPosting } from './data/jobs.mjs';
const OUT = dirname(fileURLToPath(import.meta.url));
// assets/search.js を直したらブラウザに残った古い版を使わせない（中身から版を作る）
const SEARCH_V = (await import('node:crypto')).createHash('md5').update(readFileSync(join(OUT, 'assets', 'search.js'))).digest('hex').slice(0, 8);
const TEL = '055-268-2960';
const A = (f) => `assets/${f}`;
// TOPスライド: 業種ごとの「こうなりたい」→ 各業種ページへ [リンク, 写真, 位置, 英字, 業種, 一言, ボタン]
const HERO_FIELDS = [
  ['industry/care.html', 'jp-care2', '50% 35%', 'MEDICAL &amp; CARE', '医療・介護の現場', '記録・連絡・人手不足。ケアに向き合う時間を、ITとAIで取り戻す。', '医療・介護の課題解決を見る'],
  ['industry/office.html', 'pk-teamtalk-1', '50% 35%', 'BUSINESS', '企業', '複合機からAI・営業支援・人財育成まで。経営と働く人を、まるごと支える。', '一般オフィスの課題解決を見る'],
  ['industry/retail.html', 'pk-shop-3', '50% 30%', 'FOOD &amp; RETAIL', '飲食店・お店', '予約・注文・集客・人手。お店の「もっと」を、仕組みで支える。', '飲食・小売の課題解決を見る'],
  ['industry/edu.html', 'edu-tablet-class', '82% 40%', 'SCHOOL &amp; EDUCATION', '学校・教育の現場', 'ICT環境から校務の効率化まで。先生が子どもと向き合える学校へ。', '学校・教育の課題解決を見る'],
  ['industry/public.html', 'pk-counter-1', '50% 35%', 'PUBLIC SECTOR', '自治体・公共機関', '窓口・書類・情報発信。住民サービスをDXで、もっとやさしく。', '自治体・公共の課題解決を見る'],
];
const MBM = (cls = '') => `<img class="mbm${cls ? ' ' + cls : ''}" src="assets/mb-mark-w.png" alt="" aria-hidden="true" width="256" height="256">`; // 白の四角ロゴ（MB四角ロゴ_白）
// 社内の写真（assets/office-2026/。2026-10-14 黒田さん提供・掲載許可済み）。office-<番号>-1600/800.webp。人物の名前・役職は書かない
const OF = (n, w = 1600) => `assets/office-2026/office-${n}-${w}.webp`;
const ofi = (n, alt = '', pos = '', sizes = '(max-width:760px) 100vw, 50vw', lazy = true) => `<img src="${OF(n)}" srcset="${OF(n, 800)} 800w, ${OF(n)} 1600w" sizes="${sizes}" alt="${alt}"${lazy ? ' loading="lazy"' : ''}${pos ? ` style="object-position:${pos}"` : ''}>`;
const ofStrip = (list, cls = '') => `<div class="ofs rv${cls ? ' ' + cls : ''}">${list.map(([n, cap, pos]) => `<figure>${ofi(n, cap || '', pos, '(max-width:760px) 50vw, 25vw')}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`).join('')}</div>`;

// 法人／個人のお客様のメニュー（上のメニューでは展開せず、hojin.html・kojin.html の「すべてのメニュー」で全部出す）。'#h' は見出し
const HOJIN_MENU = [['#h', '探す'], ['hojin.html', '法人のお客様トップ'], ['sharp.html', 'SHARP 製品 特設ページ<small class="sub-note">複合機・サイネージ・UTM・電話</small>'], ['service.html', 'サービス一覧'], ['solutions.html', '課題から探す'], ['products.html', '商品・サービスから探す'], ['solutions.html#industry', '業種から探す'], ['works.html', '導入実績'], ['selfcheck.html', 'かんたんセルフチェック'], ['#h', 'GROWTH 360'], ['growth360.html', 'GROWTH 360 シリーズ'], ['sites/growth/index.html', 'GROWTH PLUS+'], ['sites/growth-lab/index.html', 'GROWTH LAB'], ['products/gift-printer.html', 'GROWTH PRINTER（Gプリ）'], ['growth-cyber-protect.html', 'GROWTH CYBER PROTECT'], ['newsletter-service.html', 'GROWTH MEDIA（社内報）'], ['studio.html', 'GROWTH STUDIO（動画生成AI）<small class="sub-note">Coming soon・概要を見る</small>'], ['#h', 'AI・DX'], ['ai-dev.html', 'AIアプリ開発'], ['ai-teleapo.html', 'AIテレアポ'], ['sites/kintone/index.html', 'kintone 導入支援'], ['service.html#k-ict', 'ICT・セキュリティ'], ['#h', 'Web・ブランディング'], ['web.html', '売れるHP'], ['sites/concierge/index.html', 'MBコンシェル（HP・Web制作）'], ['branding.html', 'ブランディング'], ['#h', '人と組織'], ['sites/pcs/index.html', 'COMMUNIA（人財育成）'], ['consulting.html', '代表によるコンサルティング'], ['women.html', '特集：女性が活躍する職場'], ['service.html#k-people', 'カスハラ対策'], ['#h', 'オフィス・環境'], ['service.html#k-office', 'OA・複合機'], ['office-design.html', 'オフィスづくり（レイアウト・家具）'], ['products.html#pc-device', 'パソコン周辺機器'], ['products/network.html', 'ネットワーク・Wi-Fi'], ['products.html#pc-supply', '事務機器・オフィス用品'], ['service.html#k-energy', '節電・アイグリーズ'], ['service.html#k-place', '場づくり']];
// 2026-12-23 黒田さん指示: 個人のお客様のメニューは、前回の飲食LPのコンセプト（一皿で、人と地域をつなぐ。）を踏襲。焼肉・カフェ・キッチンカーと GROWTH STUDIO を入れる。グループの取り組みは kojin.html で KOJIN_GROUP から足す
const KOJIN_MENU = [['#h', '飲食事業（焼肉・カフェ・キッチンカー）'], ['business-food.html', '飲食事業のコンセプト<small class="sub-note">一皿で、人と地域をつなぐ。</small>'], ['business-food.html#yakiniku', '肉処 千与<small class="sub-note">焼肉・ご予約</small>'], ['business-food.html#marimo', 'marimo café &amp; dining<small class="sub-note">カフェ＆ダイニング</small>'], ['business-food.html#kitchencar', '肉処 千代<small class="sub-note">キッチンカー・メンチカツ・バーガー</small>'], ['#h', 'GROWTH STUDIO'], ['studio.html', 'GROWTH STUDIO<small class="sub-note">アーティスト・クリエイター必見（Coming soon・概要を見る）</small>'], ['#h', '本・読みもの'], ['book.html', '代表の著書<small class="sub-note">ダイヤモンド社刊</small>'], ['starlight/index.html', 'MB STARLIGHT（読みもの）'], ['kojin.html', '個人のお客様トップ']];

const NAV = [
  // 2026-12-23 黒田さん指示: メニューの一番最初に「私たちが目指すこと」（経営理念・ビジョン・心得・ENTRE 1000）。並びは 目指すこと→法人→個人→採用
  ['vision.html', '私たちが目指すこと', [['vision.html#philosophy', '経営理念<small class="sub-note">しあわせの好循環スパイラル</small>'], ['vision.html#brand', 'ビジョン<small class="sub-note">あなたとつくる、いまとミライ</small>'], ['vision.html#kokoroe', '心得<small class="sub-note">メディアブレインの心得</small>'], ['e1000.html', 'ENTRE 1000<small class="sub-note">1000社。1000人のアントレプレナー。</small>'], ['vision-story.html', '<span class="sub-child">ビジョンが、かたちになったストーリー</span>']]],
  // 2026-12-23 黒田さん指示: シャープ（corporate.jp.sharp）のように、上のメニューを「個人のお客様／法人のお客様」の入り口に。事業案内は会社情報へ、導入実績は法人へ
  // 2026-12-23 黒田さん指示: 事業案内をメニューに復活（各事業ページから 法人／個人のお客様 へもリンク）
  ['business.html', '事業案内', [['business.html', '事業案内（一覧）'], ['business-bp.html', 'ビジネスパートナー事業（BP）'], ['business-am.html', 'オフィスコンサルティング事業（OC）'], ['business-food.html', '飲食事業']]],
  // 2026-12-23 黒田さん指示: 法人／個人のお客様はメニューで展開しない。各ページ（hojin.html・kojin.html）の「すべてのメニュー」でもれなく展開する
  ['hojin.html', '法人のお客様', []],
  ['kojin.html', '個人のお客様', []],
  ['recruit.html', '採用情報', [['recruit.html', '採用情報（トップ）'], ['recruit-data.html', '数字で見るメディアブレイン<small class="sub-note">休日・残業・有給・女性管理職・男女比</small>'], ['recruit-shinsotsu.html', '新卒採用'], ['sites/work-gallery/index.html', 'MB WORK GALLERY<small class="sub-note">社員の仕事と素顔を写真で</small>'], ['recruit.html#jobs', '募集中の職種'], ['sites/recruit/index.html', '採用サイト（エントリー）']]],
  ['company.html', '会社情報', [['company.html', '会社概要'], ['group.html', 'MBグループ'], ['jindo.html', '人道（代表のブログ）']]],
  ['news.html', 'お知らせ', [['news.html', 'お知らせ'], ['awards.html', '受賞歴・メディア掲載・登壇'], ['mbstory/index.html', 'MB STORY（社内報）'], ['blog.html', 'ブログ']]],
];

const SITE = 'https://www.media-b.com/';
// 採用サイト（mb-recruit.com）へのリンクの起点。プレビューではこの PC 内のコピー（sites/recruit/）を使う。
// 本番では 'https://mb-recruit.com/' に置き換える（ここ一か所で切り替え）。
// ※本番の mb-recruit.com 側で job_offer.html / job-*.html と同じパスで公開されることが前提。パスが変わる場合は RECRUIT_PAGES も直す。
const RECRUIT_BASE = 'sites/recruit/';
const RECRUIT_PAGES = { list: 'job_offer.html', entry: 'job_offer.html#entry', dealer: 'job-dealer-sales.html', consulting: 'job-office-consulting.html', ai: 'job-ai.html', support: 'job-sales-support.html' };
const RU = (k) => RECRUIT_BASE + RECRUIT_PAGES[k];
// 社内報のデジタルブック。2026-12-03 黒田さん指示「MBストーリーに作ってあるからMBストーリーを載せましょう」: 旧 sites/newsletter/ ではなく MB STORY（mbstory/）のデジタルブックへ
const NEWSLETTER = 'mbstory/index.html#digitalbook';
const SNS = {
  Facebook: 'https://www.facebook.com/profile.php?id=100063789033779',
  X: 'https://twitter.com/mb_RENECS',
  Instagram: 'https://www.instagram.com/mediabrain_/',
  YouTube: 'https://www.youtube.com/channel/UCflxncX5TEt5ttzU-7Cg0mg/videos',
};
const PRIVACY = 'privacy.html';
// AIコンシェルジュ「ヒカリ」の入口（右下の浮きボタン・お問い合わせページ・課題ページ末）。URL はここ1か所。
// 空文字 '' にすると入口がすべて消える（公開のときに本番の URL へ切り替える）。今は社内LANでの試験用（2026-11-29）
// ヒカリは HP上の軽いチャット窓（app.js）。リンク先はJSが使えない時の受け皿（お問い合わせページ）。空にすると入口は全部消える
const HIKARI_URL = 'contact.html';
// 入口のリンク: 新しいタブで開き、?from=<ページのパス> でヒカリ側に入口ページを知らせる（ヒカリの assist.js が受ける）。クリックは app.js が cta_click（position: hikari）で数える
const hkLink = (file, cls, inner, label) => HIKARI_URL ? `<a class="${cls}" href="${HIKARI_URL}" data-hikari${label ? ` aria-label="${label}"` : ''}>${inner}</a>` : '';
// 紹介文はヒカリのページに書いてあることだけ（価格・契約はお約束しない、もヒカリのページの記載どおり）
const HK_LEAD = 'コピー機・パソコン・トナーから、セキュリティ・ホームページ・AIまで。法人のお客様向けのAIご相談窓口「ヒカリ」がご要望を伺い、担当におつなぎします（価格や契約のお約束はしません）。';
// 企業定義文（トップのキャッチコピーの下と Organization の description で共用。事業名はサイト内に実在するもののみ）
const CO_DEF = '株式会社メディアブレインは、山梨県甲府市に本社を置く、企業の経営課題を解決するOA・ICT総合商社です。AIアプリ開発、DX支援、営業支援、ホームページ制作、カスタマーハラスメント対策、人財育成、インナーブランディングなどを通じて、中小企業の成長と働く人の幸せを支援しています。「日本でいちばん大切にしたい会社」大賞 審査員特別賞を受賞しています。';
const ORG_ID = `${SITE}#organization`;
const ORG = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': ORG_ID, name: '株式会社メディアブレイン', alternateName: 'mediaBRAIN',
  url: SITE, logo: `${SITE}assets/logo.png`, telephone: '+81-55-268-2960',
  address: { '@type': 'PostalAddress', postalCode: '400-0046', addressRegion: '山梨県', addressLocality: '甲府市', streetAddress: '下石田2-14-8', addressCountry: 'JP' },
  founder: { '@type': 'Person', name: '黒田 啓彰' }, foundingDate: '2008-05-12', sameAs: Object.values(SNS),
  // 以下は会社概要・トップに掲載している事実のみ（2026-11 LLMO対応）
  description: CO_DEF, faxNumber: '+81-55-268-2961',
  award: '第15回「日本でいちばん大切にしたい会社」大賞 審査員特別賞（2025年3月）',
  knowsAbout: ['OA機器・複合機', 'ICTソリューション', 'AIアプリ開発', 'DX支援', '営業支援', 'ホームページ制作', 'カスタマーハラスメント対策', '人財育成', 'インナーブランディング'],
});
// 代表者（会社概要の「代表者」「役員」欄と同じ）
const PERSON = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: '黒田 啓彰', jobTitle: '代表取締役社長', worksFor: { '@type': 'Organization', '@id': ORG_ID, name: '株式会社メディアブレイン', url: SITE }, url: `${SITE}company.html` });
// 全ページ共通の Organization（index・company の ORG と同じ @id。値は ORG と同じ事実のみ）
const ORG_REF = (() => { const o = JSON.parse(ORG); return JSON.stringify({ '@context': o['@context'], '@type': o['@type'], '@id': o['@id'], name: o.name, alternateName: o.alternateName, url: o.url, logo: o.logo, telephone: o.telephone, address: o.address, founder: o.founder, foundingDate: o.foundingDate }); })();
const WEBSITE = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: '株式会社メディアブレイン', alternateName: 'mediaBRAIN', url: SITE, inLanguage: 'ja' });
const decEnt = (t) => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const PARENT = [[/^recruit-/, ['採用情報', 'recruit.html']], [/^works\//, ['導入実績', 'works.html']], [/^blog\//, ['ブログ', 'blog.html']], [/^news\//, ['お知らせ', 'news.html']], [/^business-/, ['事業案内', 'business.html']], [/^solutions\//, ['課題から探す', 'solutions.html']], [/^jindo\//,['人道', 'jindo.html']]];
const crumbLd = (file, title) => {
  if (file === 'index.html' || file.startsWith('products/')) return '';
  const name = decEnt(title.split(' | 株式会社メディアブレイン')[0].split('｜')[0]);
  const items = [['ホーム', SITE]];
  const par = PARENT.find(([re]) => re.test(file));
  if (par) items.push([par[1][0], SITE + par[1][1]]);
  items.push([name, SITE + file]);
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) }) + '</script>';
};
const sitemap = []; // filled by page(); written at the end
// per-service call to action: [button text, contact.html ?kind=]
const CTA = {
  sales: ['資料・無料デモを申し込む', 'trial'], energy: ['無料で導入効果を試算する', 'trial'], web: ['HP無料診断を申し込む', 'trial'],
  people: ['簡易対策リストを請求する', 'docs'], brand: ['インナーブランディングを相談する', 'consult'], outer: ['アウターブランディングを相談する', 'consult'], newsletter: ['社内報づくりを相談する', 'consult'], office: ['現状の見える化・お見積り', 'quote'], ict: ['無料の環境診断を受ける', 'trial'], place: ['現地確認・ご提案を依頼する', 'consult'],
};

// OGP image per page (vision.html included: approved 2026-10-11)
const ogKind = (f) => /^(recruit|entry)\.html$|^recruit-career-/.test(f) ? 'recruit' : /^(service|web|solutions|selfcheck|products|ai-dev|ai-teleapo)\.html$|^(products|solutions|industry|ai-dev)\//.test(f) ? 'service' : /^works/.test(f) ? 'works' : /^(news|blog)/.test(f) ? 'news' : f === 'e1000.html' ? 'e1000' : 'default';
const ogImg = (f) => `<meta property="og:image" content="${SITE}assets/og/og-${ogKind(f)}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
// 2026-12-23 軽量化: 飾りのフォント（Anton・Cinzel など）は ENTRE 1000、Zen Kaku Gothic は飲食のページだけ読む

// ANOKUTA の計測タグ（2026-12-26 黒田さん「HP につないで本番に」「全ページ」）。同意した人だけ閲覧を記録し、当社の受け口 /anokuta/ に送る（外部には送らない）。
// 本番（www.media-b.com と www なしの media-b.com）だけで動かす（テスト環境の閲覧を本番の記録に混ぜない）。商材は hp-contact（ANOKUTA の「HPお問い合わせ」）
const MA_TAG = () => `<script>if(/^(www\\.)?media-b\\.com$/.test(location.hostname)){var s=document.createElement('script');s.src='/anokuta/tag.js';s.setAttribute('data-product','hp-contact');document.head.appendChild(s)}</script>`;
const head = (title, desc, css = '', cls = '', file = '', noindex = false) => `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${noindex ? '<meta name="robots" content="noindex,nofollow">' : `
<link rel="canonical" href="${file === 'index.html' ? SITE : SITE + file}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="株式会社メディアブレイン"><meta property="og:locale" content="ja_JP"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${file === 'index.html' ? SITE : SITE + file}">${ogImg(file)}${file === 'index.html' || file === 'company.html' ? `
<script type="application/ld+json">${ORG}</script>` : ''}${file === 'index.html' ? `<script type="application/ld+json">${WEBSITE}</script>` : ''}${file === 'company.html' ? `<script type="application/ld+json">${PERSON}</script>` : ''}${noindex ? '' : crumbLd(file, title)}
<link rel="icon" href="${A('favicon-mb.png')}"><link rel="apple-touch-icon" href="${A('apple-touch-icon.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${/e1000.css/.test(css) ? 'Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Anton&family=Cinzel:wght@700;900&family=Zen+Antique&family=Alfa+Slab+One&family=Poppins:wght@700;800&family=Zen+Kaku+Gothic+New:wght@700;900&family=Noto+Serif+JP:wght@900&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800' : /food.css/.test(css) ? 'Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800&family=Zen+Kaku+Gothic+New:wght@700;900' : 'Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800'}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">${css}${['index.html', 'vision.html', 'growth360.html', 'e1000.html'].includes(file) ? '<link rel="stylesheet" href="editorial.css">' : ''}${MA_TAG()}</head><body${cls}>`;

const splash = `<div id="splash" aria-hidden="true"><div class="in"><img class="l" src="${A('logo.png')}?v=20261225" alt=""><div class="bar"><i></i></div><div class="tg">GRIT FOR THE CUSTOMER</div></div></div><script>try{if(sessionStorage.getItem('mb-splash'))document.getElementById('splash').remove()}catch(e){}</script>`;

// サイト内検索（assets/search.js・assets/search-index.json。検索語は外部に送らない。2026-10-14 黒田さん依頼）
const HS_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const HS = `<form class="hs" role="search" action="search.html" method="get" autocomplete="off"><button class="hs-tg" type="button" aria-label="サイト内検索を開く" aria-expanded="false" aria-controls="hs-f">${HS_ICON}<span>検索</span></button><div class="hs-f" id="hs-f"><label class="vh" for="hs-q">サイト内検索</label><span class="hs-i">${HS_ICON}</span><input id="hs-q" class="hs-q" type="search" name="q" placeholder="サイト内検索" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="hs-list" enterkeyhint="search"><ul class="hs-list" id="hs-list" role="listbox" aria-label="検索候補" hidden></ul></div></form>`;
// サブメニュー: ['#h', '見出し'] で区切ると、見出しつきの段組み（メガメニュー）になる
const subHtml = (sub) => { if (!sub.some(([h]) => h === '#h')) return `<div class="sub">${sub.map(([sh, st]) => `<a href="${sh}">${st}</a>`).join('')}</div>`; const cols = []; sub.forEach(([sh, st]) => { if (sh === '#h') cols.push([st, []]); else cols[cols.length - 1][1].push([sh, st]); }); return `<div class="sub mega">${cols.map(([h, xs]) => `<div class="sub-col"><b class="sub-h">${h}</b>${xs.map(([sh, st]) => `<a href="${sh}">${st}</a>`).join('')}</div>`).join('')}</div>`; };
// 2026-12-23 黒田さん指示: 法人のお客様（hojin.html）は一番上のメニューを消し、「コーポレートサイトへ」だけにする（シャープの法人サイト風）
const CORP_BACK = '<li><a href="index.html" class="corp-back">コーポレートサイトへ<span aria-hidden="true"> →</span></a></li>';
// 2026-12-24 黒田さん指示: 法人／個人の切り替えをメニューの隣に（いまのページは赤、もう一方は白地に赤の枠線）
// 2026-12-24 黒田さん指示: 表記は「法人のお客様／個人のお客様」。すべてのページのメニューに置く（いまのページが属する側を赤。どちらでもないページは法人を赤）
const PK_SW = (cur) => `<li class="pk-sw">${[['hojin.html', '法人のお客様'], ['kojin.html', '個人のお客様']].map(([h, t]) => `<a href="${h}"${h === cur ? ' class="on" aria-current="page"' : cur !== 'hojin.html' && cur !== 'kojin.html' && h === (/^(book|starlight\/|business-food)/.test(cur) ? 'kojin.html' : 'hojin.html') ? ' class="on"' : ''}>${t}</a>`).join('')}</li>`;
const header = (cur) => `<header><div class="wrap bar">
<a href="index.html" class="logo" aria-label="株式会社メディアブレイン"><img src="${A('logo.png')}?v=20261225" alt=""></a>
<nav id="nav"><ul>${cur === 'hojin.html' || cur === 'kojin.html' ? CORP_BACK + PK_SW(cur) : NAV.filter(([h]) => h !== 'hojin.html' && h !== 'kojin.html').map(([h, t, sub]) => `<li><a href="${h}"${h === cur || (h === 'kojin.html' && /^(book|starlight\/)/.test(cur)) || (h === 'business.html' && /^(business-|partner)/.test(cur)) || (h === 'hojin.html' && /^(sharp|service|growth|works|office-design|products[\/.]|solutions|inner-branding|branding|consulting|ai-dev|ai-teleapo|industry|selfcheck)/.test(cur)) || (h === 'vision.html' && /^(vision|e1000)/.test(cur)) || (h === 'company.html' && /^(group|jindo)/.test(cur)) || (h === 'recruit.html' && cur.startsWith('recruit-')) ? ' class="on"' : ''}>${t}</a>${sub.length ? subHtml(sub) : ''}</li>`).join('')}${cur === 'hojin.html' || cur === 'kojin.html' ? '' : PK_SW(cur)}</ul>${HS}</nav>
<div class="hr"><a class="tel h" href="tel:${TEL}">${TEL}</a><a class="btn s" href="contact.html">お問い合わせ</a><a class="hs-m" href="search.html" aria-label="サイト内検索">${HS_ICON}</a><button class="menu" id="menu" aria-label="メニュー" aria-controls="nav" aria-expanded="false">MENU</button></div></div></header><main>`;

// 申込ボタンのそばの一言（フォームの実際の動きだけで書く。所要時間・料金は書かない。2026-11-29）
const CTA_NOTE = '<p class="cta-note">資料請求・無料診断は、会社名・お名前・メールアドレスだけで申し込めます。ご連絡の方法（メール・電話など）はフォームで選べます。</p>';
// 本文途中のセルフチェックの入口（課題・商品ページ）
const sckBand = (lead) => `<section class="sck-band"><div class="wrap"><a class="sck-in rv" href="selfcheck.html"><small>SELF CHECK</small><b>かんたんセルフチェック</b><span>${lead}</span><em>チェックしてみる →</em></a></div></section>`;
const cta = `<section class="cta-band">${MBM('mbm-wm')}<div class="wrap">
${MBM('mbm-s rv')}<small class="rv">CONTACT</small><h2 class="rv">その挑戦、一緒に楽しみましょう。</h2>
<p class="rv">どこから手をつけるか迷っている段階でも、今の状況をお聞かせください。</p>
<a class="btn white rv" href="contact.html">お問い合わせはこちら →</a>
<a class="tel rv" href="tel:${TEL}">TEL ${TEL}</a><p class="cta-hr rv">受付時間 月〜金 9:30〜18:00</p>
<p class="cta-alt rv"><a href="service.html#find-issue">課題から探す</a><a href="selfcheck.html">かんたんセルフチェック</a><a href="contact.html?kind=docs">資料請求</a><a href="recruit.html">採用情報</a></p></div></section>`;

const footer = `</main><footer><div class="wrap">
<div class="cols"><div><div class="ft-brand">${MBM('mbm-f')}<a href="index.html" class="logo" aria-label="株式会社メディアブレイン ホーム"><img src="${A('logo.png')}?v=20261225" alt=""></a></div>
<p>株式会社メディアブレイン<br>〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}</p>
<div class="sns">${[['Facebook', 'f'], ['X', 'X'], ['Instagram', 'ig'], ['YouTube', 'yt']].map(([n, s]) => `<a href="${SNS[n]}" target="_blank" rel="noopener" aria-label="${n}">${s}</a>`).join('')}</div></div>
<div><h4>ABOUT</h4><ul><li><a href="e1000.html">アントレプレナーシップ1000</a></li><li><a href="vision.html">ビジョン</a></li><li><a href="jindo.html">人道（代表のブログ）</a></li><li><a href="company.html">会社概要</a></li><li><a href="group.html">MBグループ</a></li><li><a href="business.html">事業案内</a></li><li><a href="business-food.html">飲食事業部</a></li><li><a href="recruit.html">採用情報</a></li><li><a href="sites/work-gallery/index.html">MB WORK GALLERY（社員ギャラリー）</a></li></ul></div>
<div><h4>SERVICE</h4><ul><li><a href="service.html">サービス一覧</a></li><li><a href="solutions.html">課題から探す</a></li><li><a href="products.html">取り扱い商品・サービス</a></li><li><a href="branding.html">ブランディング（インナー・アウター）</a></li><li><a href="newsletter-service.html">社内報制作</a></li><li><a href="inner-branding.html">インナーブランディング</a></li><li><a href="consulting.html">代表によるコンサルティング</a></li><li><a href="web.html">売れるHP（ホームページ制作）</a></li><li><a href="works.html">導入実績</a></li></ul></div>
<div><h4>INFORMATION</h4><ul><li><a href="news.html">お知らせ</a></li><li><a href="awards.html">受賞歴・メディア掲載・登壇</a></li><li><a href="mbstory/index.html">MB STORY（社内報）</a></li><li><a href="starlight/index.html">MB STARLIGHT（読みもの）</a></li><li><a href="blog.html">ブログ</a></li><li><a href="contact.html">お問い合わせ</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li><li><a href="${PRIVACY}" data-ma-consent>閲覧記録の設定</a></li></ul></div></div>
<div class="copy"><span>© Media Brain Inc. All rights reserved.</span><span>しあわせの好循環スパイラル</span></div></div></footer>
<nav class="dock" aria-label="お問い合わせ・採用"><a href="tel:${TEL}"><small>TEL</small>電話</a><a href="recruit.html"><small>RECRUIT</small>採用情報</a><a class="on" href="contact.html"><small>CONTACT</small>お問い合わせ</a></nav>
<script src="app.js"></script><script src="${A('search.js')}?v=${SEARCH_V}" defer></script></body></html>`;

const bigHero = (en, h, lead, img, q, alt) => `<section class="svh svh-s"><div class="svh-bg"><img fetchpriority="high" src="assets/${img.includes('/') ? img : 'stock/' + img}" ${alt ? `alt="${esc(alt)}"` : 'alt="" aria-hidden="true"'}></div><div class="wrap svh-in"><p class="svh-en">${en}</p><h1 class="svh-h">${h}</h1>${lead ? `<p class="svh-l">${lead}</p>` : ''}${q ? `<div class="svh-q">${q.map(([hh, sm, t, n]) => `<a href="${hh}"><small>${sm}</small>${t}<i>${n}</i></a>`).join('')}</div>` : ''}</div></section>`;
const heroImg = (img, en, ja, lead, alt) => bigHero(en.toUpperCase(), ja, lead, img, undefined, alt);
const INDS = [['office', '一般オフィス', 'OFFICE', 'jp-meeting.jpg'], ['build', '建設・不動産', 'CONSTRUCTION', 'jp-construction.jpg'], ['maker', '製造・物流', 'FACTORY', 'jp-field.jpg'], ['retail', '小売・飲食', 'RETAIL', 'jp-shop.jpg'], ['care', '医療・介護・福祉', 'CARE', 'jp-care.jpg'], ['edu', '学校・教育', 'EDUCATION', 'jp-school.jpg'], ['public', '自治体・公共', 'PUBLIC', 'jp-counter.jpg'], ['tourism', '宿泊・観光', 'TOURISM', 'svc-tourism.jpg'], ['agri', '農業・食品', 'AGRI & FOOD', 'jp-grape.jpg']];
// AIサービスの追加分（data/aidev-more1.mjs・aidev-more2.mjs）とグループ
const AI_MORE = [];
for (const [f, n] of [['aidev-more1', 'aidevMore1'], ['aidev-more2', 'aidevMore2'], ['aidev-more3', 'aidevMore3'], ['aidev-more4', 'aidevMore4'], ['aidev-more5', 'aidevMore5'], ['aidev-more6', 'aidevMore6'], ['aidev-more7', 'aidevMore7'], ['aidev-more8', 'aidevMore8'], ['aidev-more9', 'aidevMore9'], ['aidev-more10', 'aidevMore10']]) if (existsSync(join(OUT, `data/${f}.mjs`))) AI_MORE.push(...((await import(`./data/${f}.mjs`))[n] || []));
const AI_GROUP = [['docs', '社内の情報と文書', 'KNOWLEDGE & DOCUMENT'], ['customer', 'お客様対応', 'CUSTOMER'], ['sales', '営業・採用・マーケティング', 'SALES & MARKETING'], ['field', '現場とデータ', 'FIELD & DATA'], ['app', '業務アプリと定着', 'APP & ADOPTION'], ['industry', '業種別のAIパッケージ', 'BY INDUSTRY']];
const AI_IND = {'office': ['pkg-office', 'knowledge', 'helpdesk', 'document', 'accounting', 'quote', 'crm', 'agent', 'rpa', 'literacy', 'contract', 'dashboard', 'survey', 'energy-ai', 'roleplay', 'email', 'onboarding'], 'build': ['pkg-build', 'safety', 'vision', 'voice', 'document', 'reading', 'quote', 'contract'], 'maker': ['pkg-maker', 'safety', 'vision', 'forecast', 'rpa', 'knowledge', 'agent', 'inventory', 'energy-ai', 'shift', 'onboarding'], 'retail': ['pkg-retail', 'marketing', 'forecast', 'signage-ai', 'translate', 'phone', 'shift', 'survey', 'inventory', 'email'], 'care': ['pkg-care', 'voice', 'document', 'translate', 'training-ai', 'shift', 'survey', 'onboarding'], 'edu': ['pkg-school', 'training-ai', 'helpdesk', 'document', 'translate', 'literacy', 'survey'], 'public': ['pkg-public', 'chat', 'phone', 'translate', 'reading', 'helpdesk', 'contract', 'survey'], 'tourism': ['pkg-tourism', 'translate', 'chat', 'marketing', 'phone', 'survey', 'shift', 'email'], 'agri': ['pkg-agri', 'marketing', 'forecast', 'vision', 'reading', 'inventory']};
const AI_DETAIL0 = existsSync(join(OUT, 'data/aidev-detail.mjs')) ? (await import('./data/aidev-detail.mjs')).aidevDetail : [];
const AI_CARD = Object.fromEntries([...AI_DETAIL0, ...AI_MORE].map((d) => [d.slug, [d.slug, d.h, d.en, d.catch]]));
const AI_PACKAGE_PHOTOS = {
  'pkg-care': 'svc-care.webp',
  'pkg-build': 'svc-build.webp',
  'pkg-retail': 'svc-retail.webp',
  'pkg-tourism': 'svc-tourism.webp',
  'pkg-school': 'svc-edu.webp',
  'pkg-maker': 'svc-dx.webp',
  'pkg-office': 'svc-office.webp',
  'pkg-public': 'svc-public2.webp',
  'pkg-agri': 'jp-farm.webp',
};
const AI_IMG = (d) => { if (AI_PACKAGE_PHOTOS[d.slug]) return AI_PACKAGE_PHOTOS[d.slug]; const g = d.group || AI_GOF[d.slug]; const pool = { docs: ['jp-docs.jpg', 'jp-accounting.jpg', 'jp-young.jpg', 'jp-training.jpg'], customer: ['jp-customer.jpg', 'jp-callcenter.jpg', 'desk-headset.jpg'], sales: ['jp-sales.jpg', 'jp-handshake.jpg', 'jp-manager.jpg', 'jp-meeting.jpg'], field: ['jp-field.jpg', 'jp-construction.jpg', 'jp-kitchen.jpg', 'jp-store.jpg'], app: ['jp-app.jpg', 'jp-young.jpg', 'jp-meeting.jpg'] }[g] || ['jp-app.jpg']; const sib = [...AI_DETAIL0.map((x) => ({ ...x, group: AI_GOF[x.slug] })), ...AI_MORE].filter((x) => x.group === g).map((x) => x.slug); const ok = pool.filter((f) => existsSync(join(OUT, 'assets/stock', f))); return ok.length ? ok[Math.max(0, sib.indexOf(d.slug)) % ok.length] : 'svc-dx.jpg'; };
const AI_GRP_OF = (sl) => { const k = String(sl).replace(/^ai-/, ''); const m = AI_MORE.find((d) => d.slug === k); return m ? m.group : AI_GOF[k]; };
const AI_GOF = { knowledge: 'docs', document: 'docs', reading: 'docs', chat: 'customer', sales: 'sales', app: 'app', custom: 'app', literacy: 'app' };
const faqSec = (faq, cls = '') => faq?.length ? `<section${cls}><div class="wrap">${sh('FAQ', 'よくあるご質問')}<div class="faq">${faq.map(([q, an]) => `<details class="rv"><summary>${esc(q)}</summary><p>${esc(an)}</p></details>`).join('')}</div><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, an]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: an } })) })}</script></div></section>` : '';
const G360 = [
  { n: 'GROWTH PLUS+', en: 'SALES', h: '営業が育ち、売上が伸びる', p: '一人ひとりの成長を支える、営業の成長支援アプリケーション。AIが個性に合わせて声をかけ、朝・昼・夜の短いサイクルで行動を習慣に変えます。', href: 'sites/growth/index.html', img: 'stock/svc-sales2.webp' },
  { n: 'GROWTH LAB', en: 'SHOP', h: '山梨のお店を、デジタルで育てる', p: 'まずはGoogleマップ（MEO）診断で、ビジネスプロフィール・地図での表示・口コミを調べ、KGI・KPIまで入った現状レポートをお渡しします。お店の現場を知る私たちが、一緒に考えます。', href: 'sites/growth-lab/index.html', img: 'business/food-marimo-1200.jpg', imgAlt: 'marimo café & dining の店舗' },
  { n: 'GROWTH PRINTER', en: 'PRINT', sub: 'Gプリ', h: '初期費用0円で、プリンターを', p: '本体費用と導入費用が無料で、初期費用0円で導入できるプリンターのサービス（導入には一部条件があります）。', href: 'products/gift-printer.html', img: 'business/am-gprint.jpg' },
  { n: 'GROWTH CYBER PROTECT', en: 'SECURITY', h: '会社の情報を、守り続ける', p: 'Acronis のセキュリティとバックアップを使い、ウイルス対策・パソコンの管理・データの復元を1つの画面で。1台・月額500円（税抜）から始められます。', href: 'growth-cyber-protect.html', img: 'stock/svc-security.webp' },
  { n: 'GROWTH MEDIA', en: 'MEDIA', sub: '社内報', h: '会社の想いを、伝わる形に', p: '紙の社内報、デジタルブック、Webまで。会社の考え方と社員の様子を伝える社内報を、企画から制作します。', href: 'newsletter-service.html', img: 'stock/jp-booklet.webp' },
  // 2026-12-23 黒田さん指示: GROWTH STUDIO（kuro-da/movie）も GROWTH 360 に。Coming soon で。公開したら soon を外し、href を公開URLに
  { n: 'GROWTH STUDIO', en: 'MOVIE', sub: '動画生成AI', h: '伝わる動画を、AIで速く', p: 'テキストや写真から、PR・広報や営業の動画をAIでつくるサービス。AIディレクターが絵コンテからナレーション・テロップ・BGMまで仕上げ、選んで進む営業動画やAIロープレにも対応します。', href: 'studio.html', img: 'portal/gstudio-card.webp', imgAlt: 'GROWTH STUDIO for Business の画面', soon: true },
];

// ディーラーズサイト（モトキ・販売店様向け）と直販サイト（ヒカリ・法人のお客様向け）。kuro-da/portalsales-ninomiya の売り場。
// 2026-12-23 黒田さん指示: Coming soon! のバナーをコーポレート（トップ）と法人のお客様ページに。公開したら url を入れると、リンクになり COMING SOON が消える
const PORTALS = [
  { key: 'dealer', url: '', en: "DEALER'S SITE", t: 'ディーラーズサイト', who: '販売店様向け', ai: 'AIエージェント「モトキ」', p: '複合機・OA機器・消耗品の仕入れから、自社でのご利用まで。AIエージェントのモトキが、品番・在庫・納期の確認をお手伝いします。', img: 'portal/motoki.webp' },
  { key: 'direct', url: '', en: 'ONLINE STORE', t: '直販サイト', who: '法人のお客様向け', ai: 'AIコンシェルジュ「ヒカリ」', p: 'オフィス機器の導入のご相談から、消耗品のご注文まで。AIコンシェルジュのヒカリが、お困りごとに24時間お応えします。', img: 'portal/hikari.webp' },
];
const portalBan = () => `<section class="pt-sec"><div class="wrap"><div class="pt-g">${PORTALS.map((x) => { const tag = x.url ? 'a' : 'div'; return `<${tag} class="pt-c rv${x.url ? '' : ' is-soon'}"${x.url ? ` href="${x.url}"` : ' aria-disabled="true"'}><span class="pt-im"><img src="${A(x.img)}" alt="" loading="lazy"></span><span class="pt-tx"><small>${x.en}</small><b>${x.t}<span>（${x.who}）</span></b><em>${x.ai}</em><span class="pt-p">${x.p}</span>${x.url ? '<i class="pt-go">サイトへ →</i>' : '<i class="pt-soon">Coming soon!</i>'}</span></${tag}>`; }).join('')}</div></div></section>
<style>.pt-sec{padding-block:clamp(40px,5vw,64px)}.pt-g{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2.4vw,32px)}.pt-c{position:relative;display:grid;grid-template-columns:150px 1fr;background:#111;color:#fff;text-decoration:none;overflow:hidden;min-height:200px}.pt-im img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}.pt-tx{display:block;padding:22px 24px}.pt-tx small{display:block;font-size:11px;letter-spacing:.2em;color:#ff8a80}.pt-tx b{display:block;font-size:clamp(20px,2vw,26px);margin:6px 0 2px}.pt-tx b span{font-size:13px;font-weight:400;color:#bbb}.pt-tx em{display:block;font-style:normal;font-size:13.5px;color:#ffd0cc;margin-bottom:8px}.pt-p{display:block;font-size:13px;line-height:1.8;color:#ccc}.pt-soon{position:absolute;top:14px;right:14px;font-style:normal;font-weight:800;font-size:13px;letter-spacing:.06em;background:var(--red);color:#fff;padding:6px 12px;transform:rotate(3deg)}.pt-go{display:inline-block;margin-top:10px;font-style:normal;font-weight:700}.pt-c.is-soon{cursor:default}@media (max-width:760px){.pt-g{grid-template-columns:1fr}.pt-c{grid-template-columns:110px 1fr}}</style>`;
const phero = (en, ja, lead) => `<div class="phero" data-en="${en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / ${ja}</div><div class="en-l">${en.toUpperCase()}</div><h1>${ja}</h1>${lead ? `<p class="lead" style="margin-top:16px">${lead}</p>` : ''}</div></div>`;

const sh = (en, ja, more) => `<div class="sh rv"><h2>${en}<small>${ja}</small></h2>${more ? `<a class="more" href="${more}">VIEW ALL</a>` : ''}</div>`;

// blog・works 記事は story ブロック（コーナー確定）より前に生成されるため、「次に読む」は目印だけ置き、story ブロックの後で差し替える
const NEXT_PENDING = [];
const nextMark = (href) => { NEXT_PENDING.push(href); return `<!--NEXTREADS:${href}-->`; };
// 帯（MB STARLIGHT のコーナーの記事カード）も story ブロックより前のページから使うため、目印だけ置いて後で差し替える（storyCards は下で定義）
const STORY_PENDING = [];
const storyMark = (key, n, en, ja) => `<!--STORY:${key || ''}|${n}|${en}|${ja}-->`;
// 課題解決ページの帯に出す STARLIGHT の連載（合うものだけ。ないページは帯なし）
const SL_SOL = { 'cyber-security': 'ai-it', 'office-move': 'ai-it', 'no-inquiry': 'ai-it', meeting: 'ai-it', storefront: 'ai-it', 'paper-cost': 'toolbox', downtime: 'toolbox', 'energy-cost': 'toolbox', 'air-quality': 'toolbox' };
// --- フリー素材の重複をなくす（2026-12-04）。ページを書き出した順に、先に使ったページが元の写真を持つ
const STOCK_USED = new Set();
const stockFile = (n) => ['.webp', '.jpg', '.png'].map((e) => n + e).find((f) => existsSync(join(OUT, 'assets/stock', f)));
const dedupStock = (html) => {
  const a = html.indexOf('<main'), b = html.indexOf('</main>');
  if (a < 0 || b < 0) return html;
  const main = html.slice(a, b).replace(/<[a-zA-Z][^>]*assets\/stock\/[^>]*>/g, (tag) => {
    const bases = [...new Set([...tag.matchAll(/assets\/stock\/([a-z0-9-]+?)\.(?:jpg|webp|png)/g)].map((m) => m[1]))];
    for (const base of bases) {
      if (!STOCK_USED.has(base)) { STOCK_USED.add(base); continue; }
      const alt = (STOCK_ALT[base] || []).find((x) => !STOCK_USED.has(x) && stockFile(x));
      if (!alt) continue;
      STOCK_USED.add(alt);
      tag = tag.split(`assets/stock/${base}.`).map((x, i) => (i ? x.replace(/^(?:jpg|webp|png)/, '') : x)).join(`assets/stock/${stockFile(alt)}`);
    }
    return tag;
  });
  return html.slice(0, a) + main + html.slice(b);
};
const bizDoors = (foodFirst) => { const d = [['hojin.html', 'FOR BUSINESS', '法人のお客様', 'オフィス機器・AI・営業支援・ホームページ・人財育成。課題・商品・業種から探せます。', 'stock/pk-teamtalk-1.webp'], ['kojin.html', 'FOR INDIVIDUALS', '個人のお客様', '肉処 千代・肉処 千与・marimo café、本や読みもの。山梨の毎日のたのしみを。', 'business/food-marimo-1200.jpg']]; if (foodFirst) d.reverse(); return `<section class="soft bzd"><div class="wrap"><div class="sh rv"><h2>For Customers<small>お客様の入り口</small></h2></div><div class="bzd-g">${d.map(([h, en, t, p, im]) => `<a class="bzd-c rv" href="${h}"><span class="bzd-im"><img src="${A(im)}" alt="" loading="lazy"></span><span class="bzd-tx"><small>${en}</small><b>${t}</b><span>${p}</span><i>${t}のページへ →</i></span></a>`).join('')}</div></div></section><style>.bzd-g{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2.4vw,32px)}.bzd-c{display:grid;grid-template-columns:42% 1fr;background:#fff;color:inherit;text-decoration:none;overflow:hidden}.bzd-im img{width:100%;height:100%;object-fit:cover;min-height:180px;transition:transform .6s}.bzd-c:hover .bzd-im img{transform:scale(1.05)}.bzd-tx{display:block;padding:22px 24px}.bzd-tx small{color:var(--red);font-size:11px;letter-spacing:.18em}.bzd-tx b{display:block;font-size:22px;margin:6px 0 8px}.bzd-tx span{display:block;font-size:13.5px;line-height:1.8;color:#555}.bzd-tx i{display:inline-block;margin-top:12px;font-style:normal;font-weight:700;font-size:13px}.bzd-c:hover b{color:var(--red)}@media (max-width:760px){.bzd-g{grid-template-columns:1fr}.bzd-c{grid-template-columns:38% 1fr}}</style>`; };
const page = (file, title, desc, body, { noCta = false, splashOn = false, css = '', cls = '', noindex = false } = {}) => {
  if (!noindex) sitemap.push(file);
  if (body.includes('<!--STORY:')) STORY_PENDING.push(file);
  // 事業案内の各ページから、法人／個人のお客様のページへ（2026-12-23 黒田さん指示）
  if (/^business(-[a-z]+)?\.html$/.test(file)) body += bizDoors(file === 'business-food.html');
  let html = head(`${title} | 株式会社メディアブレイン`, desc, css, cls, file, noindex) + (splashOn ? splash : '') + header(file) + body + (noCta ? '' : cta) + footer;
  // Organization の JSON-LD（index・company は完全版を head で出力済み。vision.html は変えない）
  if (!['index.html', 'company.html', 'vision.html'].includes(file)) html = html.replace('</head>', `<script type="application/ld+json">${ORG_REF}</script></head>`);
  // フリー素材の写真は WebP 版があればそちらを使う（OGP の絶対URLはJPGのまま）
  html = html.replace(/(?<!\.com\/)assets\/stock\/((?:svc|jp)-[a-z0-9-]+)\.jpg/g, (m, n) => existsSync(join(OUT, 'assets/stock', n + '.webp')) ? `assets/stock/${n}.webp` : m);
  // vision.html は変えない（共通の問い合わせ帯に足した受付時間を外す）
  if (file === 'vision.html') html = html.replace(/<p class="cta-hr rv">[^<]*<\/p>/, '');
  // 採用のページはスマホ下部のボタンをエントリー優先に
  if (/^(recruit|entry)/.test(file)) html = html.replace('<a href="recruit.html"><small>RECRUIT</small>採用情報</a><a class="on" href="contact.html"><small>CONTACT</small>お問い合わせ</a>', `<a href="recruit.html#jobs"><small>JOBS</small>募集職種</a><a class="on" href="${RU('entry')}"><small>ENTRY</small>エントリー</a>`);
  // サービス・課題・商品のページは「電話／資料請求／無料診断（無料診断の入口がないページは相談）」に（2026-11-29）。関心分野は下の「問い合わせリンクの初期値」で付く
  else if (/^(solutions|products|industry|ai-dev)\/|^(hojin|service|solutions|products|selfcheck|web|ai-dev|ai-teleapo|ai-search|growth360|growth-cyber-protect|consulting|branding|inner-branding|newsletter-service|office-design|business|business-am|business-it)\.html$/.test(file)) {
    const tr = body.includes('kind=trial');
    html = html.replace('<a href="recruit.html"><small>RECRUIT</small>採用情報</a><a class="on" href="contact.html"><small>CONTACT</small>お問い合わせ</a>', `<a href="contact.html?kind=docs"><small>DOCS</small>資料請求</a><a class="on" href="contact.html?kind=${tr ? 'trial' : 'consult'}"><small>${tr ? 'FREE' : 'CONTACT'}</small>${tr ? '無料診断' : '相談する'}</a>`).replace('aria-label="お問い合わせ・採用"', 'aria-label="お問い合わせ"');
  }
  // AIコンシェルジュ ヒカリの浮きボタン（右下。課題ページの「この課題を相談する」ボタンがあるときは、その上に）
  if (HIKARI_URL && !['vision.html', 'contact.html', 'thanks.html'].includes(file)) html = html.replace('<nav class="dock"', hkLink(file, 'hk-fab' + (body.includes('class="fcta"') ? ' hk-up' : ''), '<small>AIに相談</small><b>ヒカリ</b>', 'AIコンシェルジュ ヒカリに相談する') + '<nav class="dock"');
  // フリー素材は同じ写真を2回使わない（2026-12-04 黒田さん指示）。メニューから行くページの本文で、2回目以降に出てくる写真は data/stock-alt.mjs の同じテーマの別写真に差し替える
  if (STOCK_DEDUP_PAGES.includes(file)) html = dedupStock(html);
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
//   thumb: 一覧と記事上部の画像。assets/news/ のファイル名（省略可）   card: 一覧のカードだけ別の画像にするとき（顔を大きく見せる切り抜きなど。省略可）   tags : 一覧に出すタグ（省略可）
//   src  : 移行元の URL（記録用）   draft: true の記事は生成しない   body : 上の「body の書き方」と同じ
//   画像は assets/news/ に置く。500KB を超える画像は、同じ名前の '-1200.jpg'（幅1200px程度の縮小版）があれば自動でそちらを使う。
// newsPosts は data/news.mjs にある
const newsList = newsPosts.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
const NA = (f) => { if (/^(https?:|\/)/.test(f) || f.includes('/')) return f; const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/news/${existsSync(join(OUT, 'assets/news', r)) ? r : f}`; };
// 社内報へのリンクは、プレビューでは PC 内のコピー（NEWSLETTER）へ向ける
const nbody = (p) => p.body.split('https://mb-recruit.com/newsletter/').join(NEWSLETTER);
// 文字パネル（2026-12-03 黒田さん指示: 代表の顔ばかり並ばないように。tile のある記事は一覧で写真の代わりに媒体名・イベント名を見せる）
const tileKind = (cat, title = '') => /受賞/.test(cat) ? 'award' : /講演|登壇/.test(cat + title) ? 'talk' : /メディア/.test(cat) ? 'media' : 'news';
const ntile = (kind, big) => `<span class="ntile t-${kind}"><small>${{ award: 'AWARD', talk: 'TALK', media: 'MEDIA', news: 'NEWS' }[kind]}</small><b>${big.split('/').map(esc).join('<br>')}</b></span>`;
const ncard = (p) => `<a href="news/${p.slug}.html" class="ncard nw rv" data-c="${esc(p.cat)}"><div class="im">${p.tile ? ntile(tileKind(p.cat, p.title), p.tile) : p.thumb ? `<img src="${NA(p.card || p.thumb)}" alt="" loading="lazy">` : `<img class="logo-ph" src="${A('logo.png')}?v=20261225" alt="" loading="lazy">`}</div><div class="meta"><time datetime="${p.date}">${p.date.replace(/-/g, '.').slice(2)}</time><span class="ct">${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3>${p.tags ? `<div class="tg">${p.tags.map((x) => '#' + x).join(' ')}</div>` : ''}</a>`;
// 記事下の導線: 内容に合わせた関連ページ（最大3つ）＋お問い合わせ
const nrel = (p) => {
  const t = p.title + p.body; const r = [];
  if (/GROW|飲食|marimo|キッチンカー/i.test(t)) r.push(['sites/growth-lab/index.html#apply', 'Growth Lab：お店のGoogleマップ（MEO）診断を申し込む'], ['business-food.html', '飲食事業部']);
  if (/社内報|MB STORY/.test(t)) r.push([NEWSLETTER, 'デジタル社内報 MB STORY']);
  if (/書籍|著書|講演|講話/.test(t)) r.push(['e1000.html', 'アントレプレナーシップ1000']);
  if (/休業|休暇|遅延|ご注文/.test(t)) r.push(['partner.html', 'ご販売店様へ']);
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
  ['Gプリ | GROWTH PRINTER', '本体・保守・トナーなどのプリンターコストをまとめて最適化。', 'OA', 's-gprint.jpg', 'products/gift-printer.html'],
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
// cases は data/works.mjs にある
const walt = (c, i) => (c.alts && c.alts[i]) || c.name;
// full: 一覧（works.html）用。課題・施策・変化の要約（digest）と実施時期（period。事実がある事例のみ）を出す
const wcard = (c, full) => `<a href="works/${c.slug}.html" class="card rv"><div class="im"><img src="${WK(c.imgs[0])}" alt="${esc(walt(c, 0))}" loading="lazy"></div><h3>${esc(c.name)}</h3><p>${esc(full === true && c.digest ? c.digest : c.summary)}</p>${full === true && c.period ? `<p class="wk-when">実施時期: ${esc(c.period)}</p>` : ''}<div class="chips">${c.chips.map((x) => `<span>${x}</span>`).join('')}</div><span class="wk-more">事例を読む →</span></a>`;

const card = (h, p, chips, img, href = '#') => `<a href="${href}" class="card rv"><div class="im"><img src="${A(img)}" alt="${h}" loading="lazy"></div><h3>${h}</h3><p>${p}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></a>`;

const biz = [
  ['BUSINESS PARTNER', 'オフィス機器・サプライ卸売事業', 'オフィスサプライ品を幅広く取り揃え、独自の販売管理システムを構築。南アルプス市の物流センターから全国へ発送します。', 'business-bp.html', 'biz-bp-1200.jpg', '全国の販売店様の「成長」を、支える。'],
  ['OFFICE CONSULTING', 'オフィスコンサルティング事業（法人直販）', '「売る」のではなく「お客様の役に立つ」を一番に。今必要な商品・サービスを的確に提案します。', 'business-am.html', 'biz-am-1200.jpg', 'お客様の「役に立つ」を、形にする。'],
  ['DIGITAL SOLUTION', 'ICTソリューション・ベンダー事業', 'ITをフル活用し、「実行支援」「現場関与」の高い施策でお客様の問題解決を支援します。', 'business-it.html', 'biz-it-1200.jpg', 'お客様の課題を、実行まで伴走する。'],
  ['FOOD SERVICE', '飲食事業部', 'キッチンカー、焼肉店、カフェ＆ダイニング。食を通じて、人と地域をつなぎます。', 'business-food.html', 'biz-food-1200.jpg', '人が集まり、地域がつながる場をつくる。'],
];
const tiles = `<div class="tiles">${biz.map(([en, ja, p, h, img, koto]) => `<a href="${h}" class="tile rv"><div class="im"><img src="${A(img)}" alt="${ja}" loading="lazy"></div><small>${en}${/飲食/.test(ja) ? ' ／ ' : '<br>'}${ja}</small><h3>${koto}</h3><p>${p}</p><span class="more">MORE</span></a>`).join('')}</div>`;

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
<a href="vision.html#philosophy" class="rv"><small>PHILOSOPHY ／ 経営理念</small><h3>しあわせの好循環<br>スパイラル</h3><p>社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること。そこから、お客様・地域・社会のしあわせへ。</p><span class="more">VIEW</span></a>
<a href="vision.html#kokoroe" class="rv red"><small>MB SPIRIT ／ メディアブレインの心得</small><ul>${kokoroe.map((k) => `<li>${k}</li>`).join('')}</ul><span class="more">VIEW</span></a>
<a href="vision.html#brand" class="rv dark"><small>BRAND VISION</small><h3>あなたとつくる、<br>いまとミライ</h3><p>人と想いを輝く未来へ共に創造する挑戦者。<b>1000社1000人の志の創出</b>を。</p><span class="more">VIEW</span></a>
</div></div></section>`;

const badge = (en, ja, desc) => `<div class="bdg rv"><b>${en}</b><small>${ja}</small><hr><p>${desc}</p></div>`;

page('vision.html', 'ビジョン｜経営理念・心得・ブランドビジョン', '経営理念「しあわせの好循環スパイラル」、メディアブレインの心得、ブランドビジョン「あなたとつくる、いまとミライ」。', `
<section class="vision-opening" aria-labelledby="vision-title">
  ${ofi(11, '', '50% 48%', '100vw', false)}
  <div class="wrap vision-opening-copy"><p>メディアブレインの経営理念</p>
  <h1 id="vision-title">しあわせの<br>好循環を、つくる。</h1>
  <p>一人ひとりが志を持ち、仕事に情熱を注げること。そのしあわせを、家族へ、お客様へ、地域へつないでいく。</p>
  <a class="btn white" href="#philosophy">しあわせの好循環スパイラルを読む ↓</a></div>
</section>
<section style="padding-block:40px 0"><div class="wrap"><div class="qchips rv"><a href="#philosophy"><b>01</b>経営理念</a><a href="#kokoroe"><b>02</b>メディアブレインの心得</a><a href="#brand"><b>03</b>ブランドビジョン</a></div></div></section>

<section class="ob" id="philosophy"><div class="wrap ob-g">
<div class="ob-l">${badge('PHILOSOPHY', '経営理念', '私たちが働く<br>「なぜ？」が凝縮されています')}</div>
<div class="ob-r">
<h2 class="ob-t rv">しあわせの好循環<br>スパイラル</h2>
<div class="pv-g">
<div class="pv-i rv"><img src="${A('p-riren-red-1200.jpg')}" alt="経営理念：しあわせの好循環スパイラル。01 社員とその家族のしあわせの追求、02 お客様のしあわせの追求、03 持続可能な地域社会の実現、04 事業の永続性と発展性" loading="lazy"></div>
<div class="pv-p">
<p class="phr rv">しあわせの好循環スパイラルとは、私たちが働く【なぜ？】が凝縮されています。私たちが定義する企業における社員のしあわせの土台は、<b>【社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること】</b>です。そのような企業を作っていく覚悟を持ち、そこから様々なしあわせが派生していくと考えております。</p>
<p class="phr rv">しかしながら、私【個人】と、私たち【企業】がより良くなっていくためには、私たちを取り巻く方々・お客様・環境・地域など（ステークホルダー）も共に良くなっていくことが必要不可欠です。何故なら私たちはそれらステークホルダーと繋がり存在しているからです。時代の大転換期において、これから求められる企業の意義は、目に見えない多くの価値をリソースとして社会貢献・社会の課題を解決することにあると考えます。</p>
<p class="phr rv">私たちメディアブレインを公器と捉え、地域の皆様、企業、団体、行政などと繋がり、コミュニティーの力で地域の持続可能を実現させていきます。それらの要素が、私たち企業の持続可能性にもつながり、より世の中から求められる企業へと成長していくと確信しております。そして<b>このスパイラルが螺旋的に進化し大きくなる</b>ことを目指していきます。</p></div></div>
<p class="ob-q rv"><small>みなさまと一緒に歩む100年</small>私たちはこれからも「しあわせの好循環スパイラル」という使命の下、社員とその家族、お客様、地域の皆様、そして社会に貢献する企業であり続けます。</p>
</div></div></section>

<!-- 経営理念の「03 持続可能な地域社会の実現」をフィーチャー（2026-11-26 黒田さん指示）。取り組みはサイトに掲載済みの記事だけ -->
<section class="lh" id="local"><div class="lh-hero"><img src="${A('vision-local-rice.jpg')}" alt="田んぼで稲刈りをする社員たち" loading="lazy"><div class="wrap lh-hero-in"><p class="lh-k rv"><b>03</b>持続可能な地域社会の実現</p><h2 class="rv">地域とは、<br>私たち一人ひとり。</h2><p class="lh-sub rv">地域が元気になると、会社も、社員も、しあわせになる。</p><p class="lh-cap rv">数年間使われていなかった田んぼを一から開拓し、お米を育てています（メディアブレインアグリエール）。</p></div></div>
<div class="lh-nature"><div class="wrap lh-g"><div class="lh-sp rv" aria-label="しあわせの好循環スパイラル：社員とその家族、お客様、地域社会、事業の永続性が巡り、螺旋のように大きくなる">
<svg viewBox="0 0 400 400" aria-hidden="true"><defs><marker id="lh-ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#DB1D16"/></marker></defs><circle cx="200" cy="200" r="150" fill="none" stroke="#e5e5e5" stroke-width="2"/><path class="lh-arc" d="M200 50 A150 150 0 1 1 199 50" fill="none" stroke="#DB1D16" stroke-width="3" stroke-dasharray="8 10" marker-end="url(#lh-ar)"/><circle cx="200" cy="200" r="78" fill="#DB1D16" opacity=".08"/></svg>
${[['01', '社員と<br>その家族', 'n'], ['02', 'お客様', 'e'], ['03', '地域社会', 's'], ['04', '事業の<br>永続性', 'w']].map(([n, t, pos]) => `<span class="lh-node ${pos}${n === '03' ? ' on' : ''}"><b>${n}</b>${t}</span>`).join('')}
<p class="lh-core">しあわせの<br>好循環<br><small>SPIRAL</small></p></div>
<div class="lh-tx rv"><p class="lh-lead">社員一人ひとりが志を持って働くと、お客様のしあわせが生まれる。<br>お客様と一緒に、地域が元気になる。<br>地域が元気になると、会社は続き、また社員とその家族のしあわせにかえってくる。</p>
<p>私たちは、自分たちだけがよくなる会社ではなく、地域の皆様、企業、団体、行政などとつながり、コミュニティーの力で地域の持続可能を実現していく会社でありたいと考えています。山梨の田んぼで、イベント会場で、学校で。仕事の外でも、地域の人たちと顔を合わせることを大切にしています。</p></div></div></div>
<div class="wrap"><h3 class="lh-h rv"><small>WITH THE COMMUNITY</small>地域として、ともにつくる。しあわせ</h3>
<div class="lh-cards">${[
  ['mbstory/202605-agriyell.html', 'story/crop/202605-p5-1.jpg', '農業', '耕作放棄地を、もう一度実らせる', 'とうもろこし・ぶどう・お米・キウイフルーツ。後継者不足や耕作放棄地の課題に、企業の力で取り組んでいます。'],
  ['starlight/food-kitchencar-chiyo.html', 'business/food-kitchencar-1200.jpg', '食', '地域のイベントに、自分たちから出かける', 'キッチンカー「肉処 千代」は、十日市や花火大会など山梨のイベントに出店し、「食」をきっかけに人が集まる時間をつくっています。'],
  ['news/2025-04-sdgs-kids.html', 'news/2025-04-sdgs-kids-1-1200.jpg', 'こども', 'こども達と考えるSDGs', '地域のこども達と一緒に、SDGsのカタチを考えました。'],
  ['news/2026-10-shikishima-jhs-lecture.html', 'news/2026-10-shikishima-jhs-lecture-3.jpg', '学校', '中学生と、山梨の未来を考える', '甲斐市立敷島中学校の3年生に、代表・黒田が講演。「山梨でどんなことができるか」を考えるきっかけに。'],
  ['news/2026-08-saposute-lecture.html', 'news/2026-08-saposute-lecture-1.jpg', '若者', '若者の、はたらく一歩を応援する', 'やまなし若者サポートステーションの「職業人講話」に、代表・黒田が登壇しました。'],
  ['mbstory/202511-lunch-kai.html', 'story/crop/202511-p3-1.jpg', 'つながり', '企業の垣根を越えて、同じテーブルに', 'お取引先様をお招きして、初めての交流ランチ会を開きました。'],
].map(([h, img, tag, t, d]) => `<a class="lh-card rv" href="${h}"><span class="im"><img src="${A(img)}" alt="" loading="lazy"><i>${tag}</i></span><b>${t}</b><span class="d">${d}</span><span class="go">READ →</span></a>`).join('')}</div></div></section>

<section class="ob red mbm-host" id="kokoroe">${MBM('mbm-wm')}<div class="wrap ob-g">
<div class="ob-l">${badge('KOKOROE', 'メディアブレインの心得', 'To The Same Direction.<br>皆共に、同じ方向へ')}</div>
<div class="ob-r">
<h2 class="ob-t rv" style="font-family:var(--en);font-style:italic;letter-spacing:-.02em">To The Same Direction.</h2>
<p class="ob-sub rv">皆共に、同じ方向へ</p>
<ol class="kk-g">${kokoroe.map((k, i) => `<li class="rv"><i>${String(i + 1).padStart(2, '0')}</i><b>${k}</b></li>`).join('')}</ol>
<p class="kk-s rv">― Let’s Keep Smiling ―　<span>TEAM FIRST</span></p>
</div></div></section>
<!-- 心得の追記（2026-11-27 黒田さん指示。社内の心得研修の資料から。データは data/kokoroe.mjs） -->
<section class="kx-msg" aria-label="心得とは"><img class="kx-bg" src="${A('stock/hands-table.jpg')}" alt="" loading="lazy"><div class="wrap">
<p class="kx-l rv"><span>心得の言葉は、</span></p><p class="kx-l rv"><span>単なる理念ではなく、</span></p><p class="kx-l kx-l2 rv"><span>私たちの日々の<em>行動指針</em>です。</span></p>
<p class="kx-sm rv">一つひとつの言葉に込められた意味を理解し、実践することで、<br>より良い職場をつくっていく。</p></div></section>

<section class="kx-words"><div class="wrap"><div class="kx-hg"><div class="kx-h rv"><small>8 WORDS</small><h3>8つの心得に、込めた意味</h3><p>${KK_INTRO[0]}</p></div><figure class="kx-ph rv"><img src="${A('stock/gp-team-talk.jpg')}" alt="チームで話し合う人たち" loading="lazy"></figure></div>
<ol class="kx-wl">${KK_WORDS.map(([w, c, d], i) => `<li class="rv"><i aria-hidden="true">${String(i + 1).padStart(2, '0')}</i><div><b>${w}</b><span class="c">${c}</span><p>${d}</p></div></li>`).join('')}</ol></div></section>

<section class="kx-thx"><div class="wrap kx-thx-g"><div class="kx-thx-l"><div class="kx-h rv"><small>FIVE KINDS OF THANKS</small><h3>感謝には、<br>5つのかたちがある。</h3><p>「ありがとう」は、人から与えられたことだけではありません。感謝は、波紋のように広がっていきます。</p></div>
<div class="kx-rip rv" aria-hidden="true">${KK_THANKS.map(([t], i) => `<span style="--i:${i}"><b>${t.replace('への感謝', '').replace('の感謝', '')}</b></span>`).join('')}</div></div>
<ol class="kx-tl">${KK_THANKS.map(([t, sub, d, ex], i) => `<li class="rv"><div class="n"><i>${i + 1}</i></div><div><h4>${t}${sub ? `<small>${sub}</small>` : ''}</h4><p class="d">${d}</p>${ex ? `<blockquote>${ex}</blockquote>` : ''}</div></li>`).join('')}</ol>
<figure class="kx-band rv"><img src="${A('stock/jp-farm.jpg')}" alt="実りの季節の田んぼ" loading="lazy"><figcaption>雨が降る事で、作物が育つ。穏やかな毎日を、周囲の人と過ごせる。</figcaption></figure><p class="kx-thx-end rv">こういった様々な感謝が存在することを、普段の生活の中で感じてみてください。</p></div></section>

<section class="kx-voice"><div class="wrap"><div class="kx-hg"><div class="kx-h rv"><small>VOICES</small><h3>心得を、毎日の中で。</h3><p>月間「心得賞」を受賞した社員の声です。部署や役職を問わず、心得を日々の中で実践しています。</p></div><figure class="kx-ph rv"><img src="${A('stock/jp-meeting.jpg')}" alt="会議で話し合う人たち" loading="lazy"></figure></div>
<div class="kx-vg">${KK_VOICES.map(([k, t]) => { const n = KK_WORDS.findIndex(([w]) => k.startsWith(w)) + 1; const hl = (t.match(/\*\*(.+?)\*\*/) || [, t])[1].replace(/[『』]/g, '').replace(/^[、。]+|[。、]+$/g, ''); return `<figure class="rv"><div class="kx-vt"><i>${String(n).padStart(2, '0')}</i><figcaption>${k}</figcaption></div><p class="kx-vq">「${esc(hl)}」</p><details><summary>全文を読む</summary><blockquote>${esc(t).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>')}</blockquote></details><span class="who">心得賞 受賞者</span></figure>`; }).join('')}</div></div></section>

<section class="kx-end"><img class="kx-bg" src="${A('stock/svc-people.jpg')}" alt="" loading="lazy"><div class="wrap"><p class="kx-end-s rv">TO THE SAME DIRECTION.</p><p class="kx-end-b rv">「自分でもできそう」と思える、<br>身近な行動から。</p><p class="kx-end-p rv">${KK_INTRO[1]}</p></div></section>

<!-- ビジョンが形になったストーリーへの入口（2026-12-03 黒田さん指示: 心得のところに） -->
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
</div></div></section>
<!-- 2026-12-03 黒田さん指示: ストーリーはブランドビジョンの中へ -->
<section class="vs-entry"><div class="wrap"><a class="vs-entry-in rv" href="vision-story.html"><span class="vs-entry-im"><img src="${A('business/food/kc-fireworks.webp')}" alt="" loading="lazy"></span><span class="vs-entry-tx"><small>BRAND VISION ― ビジョンが、かたちになったストーリー</small><b>心得は、ご縁になり、<br>地域の笑顔になった。</b><span>${VSTORIES[0].short}</span><i>ストーリーを読む →</i></span></a></div></section>`);

// ---------- MBグループのデータ（business.html・group.html・partner.html・company.html・NAV で共用） ----------
// 法人9社。more は各社の公開サイトの事業内容を短くまとめたもの（出典: sanshido.net / mb-medicos.com / taskraiz.net / tokoton871.jp / erfolg-yamanashi.com、2026-10-14 閲覧）。数字・所在地・設立年は書かない
const GROUP_COS = [
  { id: 'mediabrain', name: '株式会社メディアブレイン', short: 'メディアブレイン', en: 'mediaBRAIN', href: 'service.html', link: 'サービスを見る', desc: 'OA機器卸・直販・ICT・Web・飲食', more: 'オフィス機器・サプライ卸売（ビジネスパートナー）、オフィスコンサルティング（法人直販）、デジタルソリューション（ICT）、飲食事業部。モノを売る会社ではなく、お客様のコトを起こす会社として。', img: [OF(9, 800), '電話とパソコンで対応する社員'] },
  { id: 'sanshido', name: '株式会社山紫堂', short: '山紫堂', en: 'SANSHIDO', href: 'https://sanshido.net/', desc: '小中学校の教材などで教育を支える', more: '進路対策テキスト、修学旅行向けの教材、夏休み用のワークなど、学校で使う教材を扱っています。' },
  { id: 'medicos', name: '株式会社メディコス', short: 'メディコス', en: 'mediCos', href: 'https://mb-medicos.com/', desc: 'スポーツ施設・健康増進施設の運営', more: '忍者ナイン、ダンススクール、サッカークラブ・スクール、レンタルスタジオなどを通じて、家族みんなの健康づくりと学びを支えています。', img: [A('c-medicos.jpg'), 'メディコスの施設の外観'] },
  { id: 'okuda', name: '株式会社奥田商会', short: '奥田商会', en: 'OKUDA SHOKAI', href: 'http://www.okuda-shokai.co.jp/', desc: '家電・パソコン・サプライ・オフィス用品などの総合商社' },
  { id: 'oakfield', name: 'オークフィールド株式会社', short: 'オークフィールド', en: 'OAKFIELD', desc: '家電・パソコン・サプライ・オフィス用品などの販売' },
  { id: 'taskraiz', name: '株式会社タスクライズ', short: 'タスクライズ', en: 'TASKRAIZ', href: 'https://taskraiz.net/', desc: '事業承継・事業再建の支援', more: '親族への承継、外部への引き継ぎ（M&amp;A）、社内からの登用、外部からの招へいなど、事業の引き継ぎと立て直しを支えます。' },
  { id: 'agriyell', name: '合同会社メディアブレインアグリエール', short: 'メディアブレインアグリエール', en: 'AGRIYELL', href: 'https://mb-musubi.net/', desc: '山梨の果物の通販「やまなしだもの 結 musubi」', more: '山梨の魅力的な果物・農作物の栽培、卸売り。' },
  { id: 'senyo', name: '合同会社センヨフーズ', short: 'センヨフーズ', en: 'SENYO FOODS', href: 'https://tokoton871.jp/', desc: '山梨県産の豚肉・ハム・惣菜の販売「とことん871」', more: '山梨県昭和町の精肉店「とことん871」の運営。富士ヶ嶺の豚肉や山中湖ハム・ソーセージ、惣菜・ギフトセットを扱っています。' },
  { id: 'academy', name: '一般社団法人メディアブレインユナイテッドアカデミー', short: 'ユナイテッドアカデミー', en: 'UNITED ACADEMY', href: 'https://erfolg-yamanashi.com/', desc: '少年サッカークラブ・スクール「エアフォルク山梨」', more: '小学生のサッカークラブ。自ら考えて行動できる、自立した人への成長を大切にしています。' },
];
// 12事業: [名前, 説明, リンク, 分野, 運営会社id]
const GROUP_BIZ = [
  ['株式会社メディアブレイン', 'OA機器卸・直販・ICT・Web・飲食', 'company.html', 'oa', 'mediabrain'],
  ['株式会社山紫堂', '小中学校の教材などで教育を支える', 'https://sanshido.net/', 'edu', 'sanshido'],
  ['株式会社メディコス', 'スポーツ施設・健康増進施設の運営', 'https://mb-medicos.com/', 'sports', 'medicos'],
  ['株式会社奥田商会', '家電・パソコン・サプライ・オフィス用品などの総合商社', 'http://www.okuda-shokai.co.jp/', 'oa', 'okuda'],
  ['オークフィールド株式会社', '家電・パソコン・サプライ・オフィス用品などの販売', '', 'oa', 'oakfield'],
  ['株式会社タスクライズ', '事業承継・事業再建の支援', 'https://taskraiz.net/', 'succession', 'taskraiz'],
  ['合同会社メディアブレインアグリエール', '山梨の果物の通販「やまなしだもの 結 musubi」', 'https://mb-musubi.net/', 'agri', 'agriyell'],
  ['合同会社センヨフーズ', '山梨県産の豚肉・ハム・惣菜の販売「とことん871」', 'https://tokoton871.jp/', 'agri', 'senyo'],
  ['キッチンカー 肉処 千代', '肉料理メインのキッチンカー', 'business-food.html', 'food', 'mediabrain'],
  ['肉処 千与', '山梨・昭和町の焼肉店', 'sites/senyo/index.html', 'food', 'mediabrain'],
  ['marimo cafe &amp; dining', 'カフェ＆ダイニング', 'sites/marimo/index.html', 'food', 'mediabrain'],
  ['一般社団法人メディアブレインユナイテッドアカデミー', '少年サッカークラブ・スクール「エアフォルク山梨」', 'https://erfolg-yamanashi.com/', 'sports', 'academy'],
];
// 分野: [id, 英字, 名前, 写真（任意）]
const GROUP_FIELDS = [['oa', 'OA / ICT / Trading', 'OA・ICT・商社'], ['edu', 'Education', '教育'], ['sports', 'Sports &amp; Health', 'スポーツ・健康'], ['succession', 'Business Succession', '事業承継'], ['agri', 'Food &amp; Agriculture', '食・農'], ['food', 'Restaurants', '飲食', [['assets/business/food-kitchencar-1200.jpg', 'キッチンカー 肉処 千代'], ['assets/business/food-yakiniku-1200.jpg', '肉処 千与'], ['assets/business/food-marimo-1200.jpg', 'marimo cafe &amp; dining']]]];
const extA = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '');
// グループ各社のイラスト（会社案内 4-5ページ「メディアブレイングループの目指す社会」から切り出し。2026-12-04）
const GRP_ILL = (id) => `assets/group-ill/${id === 'academy' ? 'united' : id}.webp`;
const bizIco = (f, co) => (f === 'food' ? '' : `<img class="bz-ico" src="${GRP_ILL(co)}" alt="" loading="lazy" width="600" height="600">`);
const bizLink = ([n, p, h, f, co]) => (h ? `<a href="${h}"${extA(h)} class="bz-link rv">${bizIco(f, co)}<b>${n}</b><span>${p}</span><i>VIEW</i></a>` : `<div class="bz-link rv">${bizIco(f, co)}<b>${n}</b>${p ? `<span>${p}</span>` : ''}</div>`);
// 文字だけのグループ会社カード（partner.html）
const grpCard = (c, i) => { const tag = c.href ? 'a' : 'div'; return `<${tag} class="grp-c rv"${c.href ? ` href="${c.href}"${extA(c.href)}` : ''}><i>${String(i + 1).padStart(2, '0')}</i><h3>${c.name}</h3><p>${c.desc}</p>${c.href ? `<span>${/^https?:/.test(c.href) ? c.href.replace(/^https?:\/\//, '').replace(/\/$/, '') + ' ↗' : c.link || 'VIEW →'}</span>` : ''}</${tag}>`; };

page('business.html', '事業案内｜OA機器卸・ICT・飲食', 'グループ会社とメディアブレインの事業をあわせて12事業。主な事業として、オフィス機器・サプライ卸売（ビジネスパートナー）、オフィスコンサルティング（法人直販）、デジタルソリューション（ICT）、飲食事業部。', heroImg('office-2026/office-10-1600.webp', 'Business', '事業案内', 'モノを売る会社ではなく、お客様のコトを起こす会社として。グループ会社とメディアブレインの事業をあわせて12事業で、挑戦する人と地域を支えます。') + `
<section><div class="wrap">${tiles}</div></section>
<section class="soft" id="group"><div class="wrap">${sh('12 Businesses', 'グループ会社とメディアブレインの12事業')}
<div class="grid4">${GROUP_BIZ.map(bizLink).join('')}</div></div></section>
${biz.map(([en, ja, p, h, img], i) => `<section class="bz-row${i % 2 ? '' : ' soft'}" id="${['bp', 'am', 'it', 'food'][i]}"><div class="wrap split"><div class="im rv"><img src="${A(img)}" alt="${ja}" loading="lazy" style="aspect-ratio:4/3;max-height:340px;width:100%;object-fit:cover"></div><div class="rv"><div class="en-l" style="font-family:var(--en);color:var(--red);font-weight:700;letter-spacing:.24em;font-size:12px">${en}</div><h2 style="font-size:clamp(24px,3vw,38px);font-weight:900;margin:8px 0 16px">${ja}</h2><p class="lead">${p}</p><a class="btn" style="margin-top:28px" href="${h}">${ja}を詳しく見る →</a></div></div></section>`).join('')}
<section><div class="wrap">${sh('Find', 'お困りごとから、サービスを探す', 'service.html')}<div class="ix3 rv"><a href="service.html#find-issue"><small>BY ISSUE</small><b>課題から探す</b><span>${SCATS.length}分野・${solutions.length}のお困りごとから</span><i>${solutions.length}</i></a><a href="service.html#find-product"><small>BY PRODUCT</small><b>商品・サービスから探す</b><span>${PCATS.length}カテゴリの商品・サービスから</span><i>${new Set(PCATS.flatMap((c) => c.items)).size}</i></a><a href="solutions.html#industry"><small>BY INDUSTRY</small><b>業種から探す</b><span>オフィス・建設・製造・店舗・介護・学校・自治体・観光・農業</span><i>${INDS.length}</i></a></div></div></section>`);

// ---------- 事業の詳細ページ（business-*.html） ----------
// 内容の根拠: 現行 media-b.com の /works/（BP）、/area-marketing-team/（AM）、/business/ と /outline/（ICT）、/事業案内-飲食事業部/（飲食）。
// 根拠のない数字・実績は載せない。不足している情報は todo（【要確認】の枠）に書く。画像は assets/business/（500KB超は '-1200.jpg' の縮小版を自動で使う）。
const BZ = (f) => { if (f.startsWith('office-2026/')) return A(f); if (!f.includes('/') && !existsSync(join(OUT, 'assets/business', f))) return A(f); const r = f.replace(/\.[a-z0-9]+$/i, '-1200.jpg'); return `assets/business/${existsSync(join(OUT, 'assets/business', r)) ? r : f}`; };
const todoBox = (items) => (items.length ? `<section class="soft"><div class="wrap"><div class="todo rv"><h3>【要確認】公開前に確認が必要な点</h3><ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul><p>この枠は確認用です（公開前に外します）。</p></div></div></section>` : '');
// 専門サイト（ICT系）。事業案内（ICT）とトップで共用
const SPEC_IMG = {"sites/concierge/index.html":"sites/concierge/chara/12-800.webp","sites/kintone/index.html":"sites/kintone/assets/wp-content/themes/habakiri-child/images/kintone-img/mv--01.webp","sites/pcs/index.html":"sites/pcs/img/band-1920.webp","sites/growth-lab/index.html":"assets/business/food-marimo-1200.jpg","sites/senyo/index.html":"assets/business/food-hero-1200.jpg","sites/marimo/index.html":"assets/business/food-marimo-3-1200.jpg","sites/book/index.html":"assets/book-cover.webp","sites/growth/index.html":"assets/stock/svc-sales2.webp","studio.html":"assets/portal/gstudio-card.webp","sites/gprint/index.html":"assets/business/am-gprint.jpg?v=8049f0b"}; // トップの専門サイト欄の写真
const SPEC_SITES = [['sites/concierge/index.html', 'MBコンシェル', 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティングのご相談'], ['sites/kintone/index.html', 'kintone 導入支援', '専門家と一緒に進める「支援型導入」で、はじめてでも安心'], ['sites/pcs/index.html', 'COMMUNIA', '人と組織の可能性をひらく人財育成プロジェクト'], ['sites/growth-lab/index.html', 'Growth Lab', '山梨のお店のGoogleマップ（MEO）診断を申し込む'], ['sites/gprint/index.html', 'GROWTH PRINTER', '本体費用0円・保守費用0円のプリンター「Gプリ」'], ['sites/growth/index.html', 'GROWTH PLUS+', '営業が育ち、売上が伸びる。営業の成長支援アプリケーション'], ['studio.html', 'GROWTH STUDIO', '動画生成AI。PR・広報や営業、ミュージックビデオの動画をAIで（Coming soon）']];
const bizPages = [
  { id: 'bp', file: 'business-bp.html', en: 'Business Partner', short: 'ビジネスパートナー', ja: 'オフィス機器・サプライ卸売事業<br>（ビジネスパートナー）', title: 'ビジネスパートナー｜OA機器・サプライ品の卸売', desc: '全国のOAディーラー様・販売店様向けのOA機器・オフィスサプライ品の卸売。独自の受発注・販売管理システムと、山梨県南アルプス市の自社物流センターから全国へ発送します。',
    img: 'biz-bp-1200.jpg', office: [9, '電話とパソコンで対応する社員', '50% 45%'], team: 'bp-team.jpg', catch: '全国の販売店様の「成長」を、支える。',
    lead: ['メディアブレインは、OA機器・オフィスサプライ・デジタル・ICTの総合商社です。ビジネスパートナーグループでは、全国の事務機器系販売店様（OAディーラー様）、商社様、量販店様、官公庁などに向けて、OA機器やオフィスサプライ品を卸売販売しています。', '事務機器系販売店様にとって必要な、安定したOAマーケットの構築を「市場」「供給」「物流」の面からサポートします。オフィスサプライ品を幅広く取り揃えて独自の販売管理システムを構築し、山梨県南アルプス市の自社物流センターから全国へ発送しています。'],
    offers: [['OA機器', '複合機／レーザープリンター／インクジェットプリンター 等'], ['OAサプライ品', 'トナーカートリッジ／ドラムカートリッジ／インクカートリッジ 等'], ['オフィス機器', 'パソコン（ノートPC・デスクトップPC）／液晶モニター／ネットワーク機器（Wi-Fiルーター等）'], ['その他のOA関連商品', 'オフィス家電・家具（空気清浄機など）／セキュリティー機器（UTMなど）／情報家電（プロジェクターなど）']],
    strengths: [['お客様ごとの専属チーム', '見積依頼から在庫確認、商品の確保、発送日確定、納品日のご連絡まで、ご依頼ごとに専属のスタッフが営業と連携し、納品完了までサポートします。'], ['BPチーム（OAディーラー法人営業）', '全国のOAディーラー様へ、提案型の法人営業を行っています。プリンター消耗品や SHARP 製品など、様々な商品・サービスをご提案します。'], ['CSチーム（受発注・配送管理センター）', '独自の受発注・販売管理システムで、受注・発注から納期対応、発送手配まで一貫して行っています。'], ['自社の物流センター', '山梨県南アルプス市に自社の物流センターを設け、ご注文に対してスピーディで確実なお届けを実現しています。']],
    extra: `<section><div class="wrap split"><div class="im rv"><img src="${BZ('bp-model.png')}" alt="ビジネスパートナーグループの体制図（供給・物流・OA市場）" loading="lazy" style="background:#fff"></div><div class="rv">${sh('Network', '取引先・納品先')}
<h3 class="bz-h">主要取引先（敬称略）</h3><p class="bz-p">シャープビジネスソリューション株式会社／キヤノンマーケティングジャパン株式会社／株式会社大塚商会／ダイワボウ情報システム株式会社／カメイ株式会社　他</p>
<h3 class="bz-h">主要納品先（敬称略）</h3><p class="bz-p">防衛省／農林水産省／内閣府／衆議院／特許庁／甲州市／韮崎市／北杜市／中央市／甲斐市／南アルプス市／笛吹市／甲府市／全日本不動産協会／やまなし産業支援機構　他</p>
<h3 class="bz-h">法人営業窓口</h3><p class="bz-p">山梨本社　〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}／FAX 055-268-2961<br>物流センター　山梨県南アルプス市</p></div></div></section>`,
    services: [['partner.html', 'ご販売店様へ', 'お取引の流れと窓口のご案内'], ['service.html#k-office', 'OA・複合機', '複合機・プリンター・トナー・保守修理・レンタル'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'サイネージ・ビッグパッド・空気清浄機']],
    news: (p) => /休業|休暇|遅延/.test(p.title), noWorks: 'ご販売店様向けの事例は、現在準備中です。直販・ICTの事例は導入実績の一覧からご覧いただけます。',
    cta: ['ご販売店様のお取引・お見積りを相談する', 'partner', 'office'],
    todo: ['主要納品先（官公庁名など）は、現行サイトの事業ページ（2024年10月更新）の記載です。掲載可否をご確認ください。', '主要取引先のシャープの社名が、現行の事業ページ（シャープマーケティングジャパン）と会社概要（シャープビジネスソリューション）で違います。今回は会社概要（2025年10月更新）に合わせました。', '2021年の旧ページにあった東京支店の記載は載せていません。現在も拠点がある場合はお知らせください。', 'チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。', 'ご販売店様向けの導入事例・お客様の声で、掲載できるものがあれば追加します。'] },

  { id: 'am', file: 'business-am.html', en: 'Office Consulting', short: 'オフィスコンサルティング', ja: 'オフィスコンサルティング事業<br>（法人直販）', title: 'オフィスコンサルティング｜山梨の法人向けオフィス・ICT・AIのご提案', desc: '山梨県を中心に、複合機・OA機器・Gプリ・ホームページ制作などを直接ご提案するオフィスコンサルティングチーム。「売る」のではなく「お客様の役に立つ」を一番に。',
    img: 'biz-am-1200.jpg', office: [6, '打合せで話す社員', '50% 35%'], team: 'am-team.jpg', catch: 'お客様の「役に立つ」を、形にする。',
    lead: ['メディアブレインの業績の多くを担っているのが、営業グループのオフィスコンサルティングチームです。主な仕事は、お客様が今必要としている商品やサービスを把握し、的確に提案していくこと。「売る」のではなく「お客様の役に立つ」ことを一番に考えて行動しています。', '山梨県を中心に、様々な業種の会社様にご提案しています。複合機の販売・修理、オフィス機器をはじめ、Webサイト・ECサイトの制作やDTPのデザイン制作、マーケティングなど、多岐にわたってお客様のお役に立てるよう活動しています。'],
    offers: [['OA機器', 'レーザープリンターやビジネスフォンなど、会社のオフィスに欠かせないものはなんでも取り扱っています。その中から、お客様に合ったものをご提案します。', 'am-oa.jpg', 'service.html#k-office'], ['Gプリ（GROWTH PRINTER）', '本体費用と導入費用が無料で、初期費用0円で導入できる「Gプリ」（導入には一部条件があります）。複数のマシンメーカーから認定を受けたエンジニアが在籍しているため、トラブルにも迅速に対応できます。用途に合わせて、オフィスにぴったりの機種をご提案します。', 'am-gprint.jpg', 'service.html#k-office'], ['ホームページ・DTPデザイン', '専門のチームが、Webデザインやホームページ・ECサイト等を制作しています。テンプレートではなく、お客様のイメージに合わせて1から制作。ヒアリングを重ね、ご要望を形にします。', 'am-web.jpg', 'web.html']],
    items: true,
    strengths: [['幅広い提案力', 'コピー機・パソコンなどのオフィス商品から、ホームページ制作・広告制作まで、お客様の目的に合った商材をご提案します。お客様の日常がよりよいものになるよう、お客様の目線に立つことを忘れずに取り組んでいます。', 'am-s1.png'], ['お客様対応力', '迅速で丁寧な対応を心がけています。営業（AM）チームだけでなく、業務・IT・修理など社内の様々なチームが協力して問題を解決します。同じ問題が起きないよう、会社全体で共有して事前の対策もしています。', 'am-s2.webp'], ['問題解決力', 'お客様との会話から問題を見つけ、チームで共有し、解決案をつくってご提案し、実際に解決する。段階を踏みながら、チーム全員で迅速な問題解決に取り組みます。', 'am-s3.webp']],
    services: [['service.html#k-office', 'OA・複合機', '複合機・プリンター・トナー・保守修理・レンタル'], ['service.html#k-energy', '節電', '電気代を減らす（アイグリーズ）'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'サイネージ・ビッグパッド・オフィス家具'], ['web.html', '売れるHP', '問い合わせ・応募が来るホームページ']],
    news: (p) => ['2025-09-solution-fair-2025', '2025-06-sannichi-ice-slurry'].includes(p.slug),
    cta: ['導入のご相談・お見積りを依頼する', 'consult', 'office'],
    todo: ['チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。'] },

  { id: 'it', file: 'business-it.html', en: 'Digital Solution', short: 'デジタルソリューション', ja: 'ICTソリューション・ベンダー事業<br>（デジタルソリューション）', title: 'デジタルソリューション｜IT・Web・DTP・ICTの伴走支援', desc: 'ITをフル活用し、お客様の問題解決を「実行支援」「現場関与」で伴走。ホームページ・EC制作、ITツール導入、SFA・CRM・MA、AI活用、デジタルサイネージ、印刷・デザインまで。',
    img: 'biz-it-1200.jpg', office: [1, 'キーボードで入力する手元', '50% 55%'], team: 'it-ai.jpg', teamAlt: 'サーバーラックに並ぶネットワーク機器と配線', catch: 'お客様の課題を、実行まで伴走する。',
    lead: ['ITをフル活用し、お客様の「問題解決」や「顧客要求」を実現します。Web制作、DTP関連のデザイン・制作・印刷まで行っています。', 'IT専門家チームによる伴走型支援で、「経営効果」の高い、持続可能なプロジェクトを推進します。企業様の「課題解決」に必要な様々な実行プロセスを専門家がファシリテーションし、「実行支援」「現場関与」の高い施策をともに進めます。'],
    // 2026-12-25 黒田さん指示「字が多い・写真も」: 写真＋ひとこと＋短いタグに（元の細目は旧ページのとおり、言い換えのみ）
    offerChips: true,
    offers: [['IT活用・DX支援', 'ITツールやAIで、仕事の進め方から変えます。', 'gp-value-1-ai.jpg', '', ['ITコンサルティング', 'Webマーケティング', 'SFA・CRM・MAの構築', 'AI業務アプリの導入', 'DX推進支援']], ['ホームページ・インターネット', 'つくって終わりにしない、成果につながるサイトへ。', 'am-web.jpg', 'web.html', ['ホームページ制作・保守', 'ECサイト', 'サーバー・ホスティング', 'ネットワーク構築']], ['デジタルサイネージ', 'お店や会社の「見せたい」を、映像で。', 's-signage.jpg', 'service.html#k-place', ['導入・運用・保守', '映像コンテンツ制作', '活用のご提案']], ['印刷・デザイン', 'カタログからロゴまで、企画・デザイン・印刷をまとめて。', 'brochure-products-1200.webp', '', ['パンフレット・ポスター', 'ロゴ・イラスト', '印刷物の企画', '印刷']], ['運用・保守', '導入したシステムを、止めずに守ります。', 's-security.jpg', 'service.html#k-ict', ['業務システムの運用・保守', '監視・ヘルプデスク', 'プリントコストの見直し']], ['人材育成・組織づくり', '人と組織が育つ仕組みを、一緒につくります。', 'p-6910.jpg', 'sites/pcs/index.html', ['人材育成のコンサルティング', 'セミナー', 'ビジネスイベント']]],
    strengths: [['専門家チームが伴走', '広告戦略・セールスプロモーションや、インナー・アウターブランディングなどの専門家が在籍。課題解決に必要な実行プロセスを、専門家がファシリテーションします。'], ['「実行支援」と「現場関与」', '計画づくりで終わらせず、現場に関わりながら、実行までお客様と一緒に進めます。'], ['ひとつの窓口で、まとめて', 'OA機器・ネットワークから、ホームページ・印刷物のデザインまで。分野をまたぐご相談も、まとめてお受けします。']],
    extra: `<section><div class="wrap">${sh('Specialty Sites', '専門サイト')}
<div class="grid4">${SPEC_SITES.map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>`,
    services: [['service.html#k-sales', 'GROWTH PLUS+', '営業にAIを。営業が育ち、売上が伸びる'], ['web.html', '売れるHP', '問い合わせ・応募が来るホームページ'], ['service.html#k-ict', 'ICT・セキュリティ', 'ビジネスフォン・パソコン・UTM'], ['service.html#k-place', '場づくり', 'デジタルサイネージ・ビッグパッド'], ['service.html#k-people', 'カスハラ対策', '働く人を守る仕組みづくり']],
    news: (p) => ['2026-04-grow-labo', '2025-12-branding-seminar', '2025-10-branding-seminar'].includes(p.slug),
    cta: ['ICT・IT活用の環境診断を相談する', 'consult', 'ict'], cta2: ['HP無料診断を申し込む', 'trial', 'web'],
    todo: ['旧ページに載っていた専門スタッフの紹介（氏名・経歴・資格）は、今回は載せていません。載せる場合は、本人の了承と最新の情報をご確認ください。', 'チーム写真は2021年ごろの撮影です。差し替えの要否をご確認ください。'] },

  { id: 'food', file: 'business-food.html', en: 'Food Service', short: '飲食事業部', ja: '飲食事業部', title: '飲食事業部｜キッチンカー・焼肉・カフェ＆ダイニング', desc: 'メディアブレインの飲食事業部。キッチンカー「肉処 千代」、焼肉店「肉処 千与」（昭和町）、marimo café & dining（笛吹市石和町）。食を通じて、人と人、人と地域をつなぎます。',
    img: 'biz-food-1200.jpg', wide: 'food-hero.webp', catch: '食を通じて笑顔と感動をお届けし、感謝の輪を広げていきます。',
    lead: ['メディアブレインは「しあわせの好循環スパイラル」を理念に掲げ、OA機器・ICTの総合商社として、お客様や地域とともに歩んできました。その歩みの先に生まれたのが、飲食事業部です。', '地域の生産者や食材の魅力を活かし、安全・安心にこだわった一皿を。食は、人を笑顔にし、人と人とをつなぎ、地域を元気にする力を持っています。私たちは「食」という新しいかたちで、これからも地域に寄り添い、笑顔と感動を届けていきます。'],
    strengths: [['笑顔と感動を', '食を通じて、心に響くひとときをお届けします。'], ['地域とともに', '山梨の生産者・食材の魅力を活かします。'], ['安全・安心へ', 'こだわりの食材で、確かなおいしさを。']], strengthsTitle: ['Why Food', 'なぜ、私たちが「食」なのか'],
    extra: `<section id="stores"><div class="wrap">${sh('Our Restaurants', '飲食事業部の店舗')}
${[
  ['kitchencar', '01 キッチンカー', 'にくどころ せんよ', '肉処 千代', '心に響く一品を。肉料理メインのキッチンカー', '株式会社メディアブレイン 飲食事業部が運営する、肉料理がメインのキッチンカー。富士山の伏流水で育った山梨県産「富士ヶ嶺ポーク」を使ったメンチカツをはじめ、厳選した肉の旨みを活かした一品を、イベントや地域のさまざまな場所でお届けします。', [['出店', '山梨県内のイベント・各所に出店'], ['運営', '株式会社メディアブレイン 飲食事業部']], [['https://www.instagram.com/foodtruck_senyo_kuro/', '最新の出店情報（Instagram）']]],
  ['yakiniku', '02 焼肉', 'にくどころ せんよ', '肉処 千与', '大切な人と過ごす、特別なひととき', '山梨・昭和町の焼肉店。全18席の落ち着いた空間で、記念日や接待、ご家族での食事などにご利用いただけます。グループ会社センヨフーズが手がける銘柄豚「富士ヶ嶺ポーク」、神戸ビーフ、山梨県産の黒毛和牛「甲州牛」を、3つのコースと単品メニューで味わえます。ランチは、国産牛の焼肉定食などのランチ専用メニューです。', [['住所', '〒409-3853 山梨県中巨摩郡昭和町河西1632-5'], ['営業', 'ランチ 11:30〜13:30（L.O. 13:00）／ディナー 18:00〜21:30（L.O. 21:00）'], ['定休', '毎週月・火曜日（その他不定休あり）'], ['コース', 'カジュアル 5,500円／スタンダード 8,800円／スペシャル 11,000円（税込）'], ['ランチ', '国産牛 焼肉定食／秘伝のタレ ハラミ定食（各1,600円・税込）'], ['席数', '18席（個室なし・貸切は相談可）'], ['駐車場', '約10台'], ['予約', 'スタンダードとお席のみは当日も可。カジュアル・スペシャルは1週間前まで'], ['電話', '055-225-3185（店舗直通）'], ['運営', '株式会社メディアブレイン']], [['https://yakiniku-senyo.media-b.com/', '公式サイト'], ['https://yakiniku-senyo.media-b.com/menu/', 'メニュー（公式サイト）'], ['https://yakiniku-senyo.media-b.com/reserve/', 'ご予約（公式サイト）'], ['https://www.instagram.com/yakiniku_senyo/', 'Instagram'], ['sites/senyo/index.html', '公式サイトのコピー（確認用）', 1]], ['food-senyo-1.webp', 'food-senyo-2.webp', 'food-senyo-3.webp']],
  ['marimo', '03 カフェ＆ダイニング', 'マリモ カフェ アンド ダイニング', 'marimo café &amp; dining', 'あなたにとって、ちょうどいい居心地を', '瓦屋根が印象的な、ログハウス風の一軒家カフェ＆ダイニング。お店の裏にある「marimo garden」で低農薬で育てた採れたての野菜や果物、それを使った自家製のジャムやソース、山梨県産の食材で、カフェごはんをつくっています。おひとりでも、友人やご家族とでも、ゆったり過ごせます。Webからの注文にも対応しています。2026年4月からは、山梨英和大学様の学内で事前予約制のお弁当販売も始めました。', [['住所', '〒406-0021 山梨県笛吹市石和町松本829-3-2'], ['営業', '平日 11:00〜17:00／土日 11:00〜19:00'], ['定休', '毎週木曜日'], ['駐車場', '20台'], ['電話', '055-298-6458'], ['運営', '株式会社メディアブレイン 飲食事業部']], [['https://marimocafe.com/', '公式サイト'], ['https://marimo-delivery.com/', 'Web注文サイト'], ['https://www.instagram.com/marimo.cafe.dining/', 'Instagram'], ['sites/marimo/index.html', '公式サイトのコピー（確認用）', 1]], ['food-marimo-1.jpg', 'food-marimo-2.jpg', 'food-marimo-3.jpg']],
].map(([k, no, kana, name, h, p, dl, links, photos], i) => `<article class="store rv${i % 2 ? ' rev' : ''}"><div class="im"><img src="${BZ(`food-${k}.webp`)}" alt="${name}" loading="lazy"></div><div class="tx"><small>${no}</small><img class="lg" src="${BZ(`food-${k}-logo.webp`)}" alt="" loading="lazy"><p class="kana">${kana}</p><h3>${name}</h3><h4>${h}</h4><p>${p}</p>${photos ? `<div class="ph" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:16px">${photos.map((f) => `<img src="${BZ(f)}" alt="${name}の写真（公式サイトより）" loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover">`).join('')}</div>` : ''}<dl>${dl.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl><div class="lk">${links.map(([u, t, local]) => (local ? `<a href="${u}">${t} →</a>` : `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`)).join('')}</div></div></article>`).join('')}
<div style="margin-top:72px">${sh('Group', '食に関わるグループ会社')}
<div class="grid3"><div class="bz-of rv"><h3>合同会社センヨフーズ</h3><p>山梨県昭和町の精肉店「とことん871」の運営。</p></div><div class="bz-of rv"><h3>合同会社メディアブレインアグリエール</h3><p>山梨の魅力的な果物・農作物の栽培、卸売り。</p></div></div></div></div></section>`,
    services: [['sites/growth-lab/index.html#apply', 'Growth Lab', 'お店のGoogleマップ（MEO）診断を申し込む'], ['web.html', '売れるHP', '問い合わせ・予約が来るホームページ']],
    news: (p) => /marimo|キッチンカー|千与|千代|飲食|GROW|アグリエール/i.test(p.title + p.body), noWorks: '飲食事業部の取り組みは、下の「関連するお知らせ」でご紹介しています。',
    cta: ['飲食事業部に問い合わせる', 'other', 'food'],
    todo: ['キッチンカーの出店予定（日程・場所）は、現行サイトに情報がないため載せていません。今は Instagram へのリンクで案内しています。', 'marimo café &amp; dining のメニュー・価格は、公式サイトに載っていないため載せていません。載せる場合は、おすすめメニューと価格をご提供ください。', '焼肉店の「2025年1月オープン」は現行サイトの記載で、公式サイトには記載がないため、今回は載せていません。載せる場合はご確認ください。', '焼肉店のコース・ランチの価格は、公式サイト（2026年10月時点）の記載です。価格が変わったときは、このページも更新が必要です。', '「公式サイトのコピー（確認用）」のリンクは社内確認用です。公開前に外すか、本番の公式サイトへのリンクだけにします。', '今後の出店・新店舗の予定があれば、載せるかどうかをご指示ください。'] },
];

// 事業案内の追加セクション（data/bizplus.mjs）。販売店様に展開いただけるサービスは BP と partner で共用
// BP の図（2026-12-03）: 仕入れ → メディアブレインの4つの力 → 全国の販売店様
const BPFIG = `<div class="bpf rv"><div class="bpf-end"><small>SUPPLY</small><b>メーカー・サプライヤー</b><span>約150社</span></div><div class="bpf-arw" aria-hidden="true"></div>
<div class="bpf-core"><p class="bpf-mb"><img src="assets/mb-mark-w.png" alt="" width="40" height="40">メディアブレイン ビジネスパートナー事業</p><div class="bpf-g">${[
  ['01', 'DEALERS SITE', 'ディーラーズサイト', '販売店様専用のWeb発注サイト。在庫と価格を確かめながら、消耗品をいつでもご注文いただけます。', '準備中'],
  ['02', 'LOGISTICS', '物流', '南アルプス市の自社物流センターから、毎日200〜300社・1,000アイテム以上を全国へ発送。'],
  ['03', 'BUSINESS PARTNER', 'BP（営業）', 'お客様ごとの専属チームが、提案型の法人営業。見積から納品まで伴走します。'],
  ['04', 'INFORMATION', '情報提供', '新商品やメーカーの情報など、販売店様のご提案に役立つ情報をお届けします。'],
].map(([n, en, ja, p, tag]) => `<div class="bpf-c"><i>${n}</i><small>${en}</small><b>${ja}${tag ? `<em>${tag}</em>` : ''}</b><span>${p}</span></div>`).join('')}</div></div>
<div class="bpf-arw" aria-hidden="true"></div><div class="bpf-end bpf-out"><small>MARKET</small><b>全国の販売店様</b><span>OAディーラー様・商社様・量販店様・官公庁など 約3,000社</span></div></div>`;
// BP の Lineup（2026-12-03）: 商品（卸売）とサービス（販売店様が展開）を1つに。大分類 → 分類 → 品目
const bpLineup = (offers) => `<div class="lu">${[
  ['01', 'PRODUCTS', '卸売でお届けする商品', 'メーカー・サプライヤー約150社の商品を、自社物流センターから全国へ。', offers.map(([h, p]) => [h, p.replace(/\s*等$/, '').split('／').map((x) => [x.trim()])])],
  ['02', 'SERVICES', '販売店様が展開できるサービス', 'お客様へのご提案の幅を広げる、選りすぐりのサービス。', dealerLineup.map((g) => [g.g, g.items.map(([n, d, h]) => [n, d, h])])],
].map(([no, en, ja, lead, groups]) => `<div class="lu-l1 rv"><div class="lu-h"><i>${no}</i><div><small>${en}</small><h3>${ja}</h3><p>${lead}</p></div></div><div class="lu-rows">${groups.map(([g, items]) => `<div class="lu-row"><p class="lu-g">${esc(g)}<i>${items.length}</i></p><ul>${items.map(([n, d, h]) => `<li>${h ? `<a href="${h}" title="${esc(d || '')}">${esc(n)}<span>→</span></a>` : `<span class="lu-t">${esc(n)}</span>`}</li>`).join('')}</ul></div>`).join('')}</div></div>`).join('')}</div>`;
const dealerSec = (title = '販売店様に展開いただける、選りすぐりのサービス') => `<section id="lineup"><div class="wrap">${sh('Lineup', title, 'service.html')}${dealerLineup.map((g) => `<div class="dl-g rv"><p class="svf-sg">${esc(g.g)}<i>${g.items.length}</i></p><div class="dl-items">${g.items.map(([n, d, h]) => `<a href="${h}"><b>${esc(n)}</b><span>${esc(d)}</span></a>`).join('')}</div></div>`).join('')}</div></section>`;
const bizPlusSec = (id) => { const x = bizPlus[id]; if (!x) return ''; return `<section class="bzp-msg"><div class="wrap rv">${x.msg.map((p, i) => i ? `<p>${esc(p)}</p>` : `<p class="bzp-lead">${esc(p)}</p>`).join('')}</div></section>
<section class="soft"><div class="wrap">${sh('Value', id === 'bp' ? '販売店様にとってのメリット' : '私たちの仕事の進め方')}<div class="ind-sc">${x.merits.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
${id === 'bp' ? dealerSec() : ''}${x.menu ? `<section><div class="wrap">${sh('Menu', 'ご相談いただけること', 'service.html')}<div class="cat-sol rv" style="margin-top:0">${x.menu.map(([n, h]) => `<a href="${h}">${esc(n)}</a>`).join('')}</div></div></section>` : ''}${x.flow ? `<section class="soft"><div class="wrap">${sh('Flow', x.flowTitle || 'サービスのお取り扱いの流れ')}<ol class="aif">${x.flow.map(([h, p], i) => `<li class="rv"><b>STEP ${i + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>` : ''}${faqSec(x.faq)}`; };
bizPages.forEach((b) => {
  if (['food', 'bp', 'am'].includes(b.id)) return; // 飲食・BP・OC は専用のつくり（下のブロック）
  const rel = cases.filter((c) => c.biz.includes(b.id));
  const nw = newsList.filter(b.news).slice(0, 4);
  const offer = ([h, p, img, href, list]) => `<${href ? `a href="${href}"` : 'div'} class="bz-of rv">${img ? `<div class="im"><img src="${BZ(img)}" alt="${h}" loading="lazy"></div>` : ''}<h3>${h}</h3>${p ? `<p>${p}</p>` : ''}${list ? `<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${href ? '<span class="more">MORE</span>' : ''}</${href ? 'a' : 'div'}>`;
  page(b.file, b.title, b.desc, `<div class="phero" data-en="${b.en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="business.html">事業案内</a> / ${b.short}</div><div class="en-l">${b.en.toUpperCase()}</div><h1>${b.ja}</h1><p class="lead" style="margin-top:16px">${b.catch}</p></div></div>
${b.wide ? `<div class="bz-wide rv"><img src="${BZ(b.wide)}" alt="" ></div>` : b.office ? `<div class="bz-wide rv">${ofi(b.office[0], b.office[1], b.office[2], '100vw', false)}</div>` : ''}
<section><div class="wrap split"><div class="im rv"><img src="${BZ(b.img)}" alt="${b.short}" loading="lazy" style="aspect-ratio:1"></div><div class="rv">${sh('About', b.id === 'food' ? '食を通じて、人と人、人と地域をつなぐ。' : '事業について')}${b.lead.map((t) => `<p class="bz-p">${t}</p>`).join('')}
<div class="gp-cta" style="margin-top:28px"><a class="btn" href="contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}">${b.cta[0]} →</a>${b.id === 'food' ? '<a class="btn line" href="#stores">店舗を見る</a>' : ''}</div></div></div></section>
${b.nums ? `<section class="band"><div class="wrap"><div class="bz-nums">${b.nums.map(([v, u, l]) => `<div class="rv"><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join('')}</div></div></section>` : ''}
${b.offers ? `<section class="soft"><div class="wrap">${sh('What we do', '提供内容')}<div class="bz-offers${b.offerChips ? ' chips' : ''}">${b.offers.map(offer).join('')}</div>${b.offerChips ? '<style>.bz-offers.chips .bz-of p{font-size:15px;font-weight:700;color:var(--ink);line-height:1.7}.bz-offers.chips .bz-of ul{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}.bz-offers.chips .bz-of li{padding:4px 10px;text-indent:0;font-size:12.5px;line-height:1.5;background:#f4f4f4;border-radius:999px;color:#444}.bz-offers.chips .bz-of li::before{content:none}.bz-offers.chips .bz-of{display:block;padding:26px 24px 24px;overflow:hidden;background:#fff;border:0;border-top:3px solid var(--red);color:inherit;text-decoration:none}.bz-offers.chips a.bz-of h3{color:var(--ink)}.bz-offers.chips a.bz-of:hover h3{color:var(--red)}@media (min-width:900px){.bz-offers.chips{grid-template-columns:repeat(3,1fr)}}</style>' : ''}
${b.items ? `<div class="chips rv" style="margin-top:32px">${services.map((s) => `<a href="${s[4]}">${s[0]}</a>`).join('')}</div>` : ''}</div></section>` : ''}
<section${b.offers ? '' : ' class="soft"'}><div class="wrap">${sh(...(b.strengthsTitle || ['Strength', '私たちの強み']))}
<div class="bz-st">${b.strengths.map(([h, p, img], i) => `<div class="rv">${img ? `<img src="${BZ(img)}" alt="" loading="lazy">` : ''}<b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
${b.team ? `<div class="bz-team rv"><img src="${BZ(b.team)}" alt="${b.teamAlt || b.short + 'のメンバー'}" loading="lazy"></div>` : ''}</div></section>
${b.extra || ''}
${bizPlusSec(b.id)}
<section class="soft"><div class="wrap">${sh('Service', '関連サービス', 'service.html')}
<div class="grid4">${b.services.map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Case Study', '関連する導入実績', 'works.html')}
${rel.length ? `<div class="grid3">${rel.map(wcard).join('')}</div>` : `<p class="lead rv">${b.noWorks}</p>`}</div></section>
${nw.length ? `<section class="soft"><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${todoBox(b.todo)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>${b.short}へのご相談は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p><a class="btn" href="contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}">${b.cta[0]} →</a>${b.cta2 ? `<a class="btn line" href="contact.html?kind=${b.cta2[1]}&amp;topic=${b.cta2[2]}">${b.cta2[0]} →</a>` : ''}<a class="btn line" href="business.html">事業案内の一覧へ</a></div></div></section>`);
});

// ---------- 飲食事業部（店ごとに世界観を変える専用ページ。中身は data/food.mjs、見た目は food.css） ----------
{
  const F = FOOD; const FA = (f) => `assets/business/food/${f}`;
  const fb = bizPages.find((b) => b.id === 'food');
  const ext = (u) => (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '');
  const lk = (links) => `<div class="fd-lk">${links.map(([u, t], i) => `<a class="${i ? 'a2' : 'main'}" href="${u}"${ext(u)}>${t}${/^https?:/.test(u) ? ' ↗' : ' →'}</a>`).join('')}</div>`;
  const facts = (d) => `<dl class="fd-facts">${d.map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const igBox = (s) => `<a class="fd-ig rv" href="https://www.instagram.com/${s.ig}/" target="_blank" rel="noopener"><span class="ic" aria-hidden="true"></span><span><small>INSTAGRAM</small>@${s.ig}</span><i>最新の様子はこちら ↗</i></a>`;
  const cover = (s) => `<div class="fd-cover"><img src="${FA(s.cover)}" alt="${s.coverAlt}" loading="lazy"><div class="fd-cover-tx wrap"><p class="fd-kind"><b>${s.no}</b>${s.kind}<span>${s.kindJa}</span></p><h2 class="fd-copy rv">${s.copy}</h2><p class="fd-sub rv">${s.sub}</p></div></div>`;
  const intro = (s) => `<div class="fd-intro wrap"><div class="fd-name rv"><img class="lg" src="assets/business/${s.logo}" alt="" loading="lazy"><p class="kana">${s.kana}</p><h3>${s.name}</h3></div><div class="rv">${s.news ? `<p class="fd-news"><b>NEWS</b>${s.news}</p>` : ''}${s.body.map((t) => `<p>${t}</p>`).join('')}</div></div>`;
  const foot = (s) => `<div class="fd-foot rv">${facts(s.facts)}<div>${lk(s.links)}${igBox(s)}</div></div>`;
  const [kc, sy, mr] = F.stores;
  const kcSec = `<section class="fd-st fd-kc" id="${kc.id}">${cover(kc)}${intro(kc)}
<div class="kc-sig"><img src="${FA(kc.sig.img)}" alt="バットに並ぶ揚げたてのメンチカツ" loading="lazy"><div class="wrap"><h3 class="rv">${kc.sig.h}</h3><ol>${kc.sig.pts.map(([n, h, p]) => `<li class="rv"><b>${n}</b><h4>${h}</h4><p>${p}</p></li>`).join('')}</ol></div></div>
<div class="wrap"><p class="fd-lab rv">LINE UP</p><div class="kc-menu">${kc.menu.map(([f, n, y, c]) => `<figure class="rv"><div class="im"><img src="${FA(f)}" alt="${n}" loading="lazy"><i>${c}</i></div><figcaption><b>${n}</b><span>¥${y}</span></figcaption></figure>`).join('')}</div><p class="kc-note rv">${kc.menuNote}</p>
<blockquote class="kc-q rv">${kc.quote.map((q) => `<span>${q}</span>`).join('')}<p>${kc.quoteNote}</p></blockquote>
<div class="kc-gal">${kc.gallery.map(([f, a]) => `<figure class="rv"><img src="${FA(f)}" alt="${a}" loading="lazy"></figure>`).join('')}</div>
${foot(kc)}</div></section>`;
  const sySec = `<section class="fd-st fd-sy" id="${sy.id}">${cover(sy)}${intro(sy)}
<div class="wrap"><p class="fd-lab rv">THE MEAT</p><div class="sy-meat">${sy.meats.map(([f, n, en, d]) => `<figure class="rv"><div class="im"><img src="${FA(f)}" alt="${n}" loading="lazy"></div><figcaption><small>${en}</small><b>${n}</b><span>${d}</span></figcaption></figure>`).join('')}</div>
<p class="fd-lab rv">COURSE</p><div class="sy-course">${sy.courses.map(([f, n, y, d]) => `<div class="rv"><div class="im"><img src="${FA(f)}" alt="${n}コース" loading="lazy"></div><h4>${n}<small>コース</small></h4><p class="yen">¥${y}<small>（税込）</small></p><p>${d}</p></div>`).join('')}</div><p class="sy-note rv">${sy.courseNote}</p>
<p class="fd-lab rv">SCENE</p><div class="sy-scene">${sy.scenes.map(([f, n]) => `<figure class="rv"><img src="${FA(f)}" alt="${n}のシーン" loading="lazy"><figcaption>${n}</figcaption></figure>`).join('')}</div>
<div class="sy-gal">${sy.gallery.map(([f, a]) => `<figure class="rv"><img src="${FA(f)}" alt="${a}" loading="lazy"></figure>`).join('')}</div>
${foot(sy)}</div></section>`;
  const mrSec = `<section class="fd-st fd-mr" id="${mr.id}">${cover(mr)}${intro(mr)}
<div class="wrap"><div class="mr-pts">${mr.points.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h4>${h}</h4><p>${p}</p></div>`).join('')}</div>
<div class="mr-gal">${mr.gallery.map(([f, a], i) => `<figure class="rv g${i}"><img src="${FA(f)}" alt="${a}" loading="lazy"></figure>`).join('')}</div>
<div class="mr-deli rv"><img src="${FA(mr.deli[0])}" alt="marimo のお弁当・デリバリー" loading="lazy"><div><p class="fd-lab">DELIVERY &amp; BENTO</p><h4>${mr.deli[1]}</h4><p>${mr.deli[2]}</p></div></div>
${foot(mr)}</div></section>`;
  const nw = newsList.filter(fb.news).slice(0, 4);
  const heroImg = { kitchencar: 'kc-menchikatsu-sizzle.webp', yakiniku: 'sy-hero.webp', marimo: 'mr-plate.webp' };
  page(fb.file, fb.title, fb.desc, `<section class="fd-hero">
<div class="fd-hero-p">${F.stores.map((s, i) => `<a href="#${s.id}" class="p-${s.tone}"><img src="${FA(heroImg[s.id])}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}><span><small>${s.no} ${s.kind}</small>${s.name}</span></a>`).join('')}</div>
<div class="fd-hero-tx"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="business.html">事業案内</a> / ${fb.short}</div><p class="en">${MBM('mbm-i')}${F.hero.en}</p><h1>${F.hero.h}</h1><p class="lead">${F.hero.lead}</p></div></div></section>
<section class="fd-why"><div class="wrap fd-why-in"><div class="rv"><p class="fd-lab">WHY FOOD</p><h2>${F.why.h}</h2>${F.why.p.map((t) => `<p>${t}</p>`).join('')}</div>
<ol class="fd-pil">${F.why.pillars.map(([n, h, p]) => `<li class="rv"><b>${n}</b><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div>
<nav class="fd-jump wrap rv" id="stores" aria-label="店舗">${F.stores.map((s) => `<a href="#${s.id}" class="j-${s.tone}"><img src="${FA(s.id === 'kitchencar' ? 'kc-menchi-burger.webp' : s.gallery[1][0])}" alt="" loading="lazy"><span><small>${s.no} ${s.kindJa}</small><b>${s.name}</b></span></a>`).join('')}</nav></section>
${kcSec}
${sySec}
${mrSec}
<section class="fd-chain"><div class="wrap"><p class="fd-lab rv">FROM FARM TO TABLE</p><h2 class="rv">畑から、食卓まで。グループで。</h2>
<ol>${F.chain.map(([en, v, n, p, h]) => `<li class="rv"><a href="${h}"><small>${en}</small><b>${v}</b><h3>${n}</h3><p>${p}</p></a></li>`).join('')}</ol></div></section>
<section class="soft"><div class="wrap">${sh('Service', '飲食店の集客も、ご相談ください', 'service.html')}
<div class="grid4">${fb.services.map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}<a href="starlight/food.html" class="bz-link rv"><b>MB STARLIGHT</b><span>読みもの：食と店づくり</span><i>VIEW</i></a></div></div></section>
${nw.length ? `<section><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${todoBox(F.todo)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>出店のご依頼（イベント・企業）や、飲食事業部へのご相談は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。各店のご予約は、それぞれの店舗へお願いします。</p><a class="btn" href="contact.html?kind=${fb.cta[1]}&amp;topic=${fb.cta[2]}">${fb.cta[0]} →</a><a class="btn line" href="business.html">事業案内の一覧へ</a></div></div></section>`, { css: '<link rel="stylesheet" href="food.css">', cls: ' class="fd"' });
}

// ---------- ビジョンが形になったストーリー（vision-story.html・vision-story/<slug>.html。中身は data/vstories.mjs、見た目は vstory.css。2026-12-03 黒田さん指示: 導入事例ではなく、心得の並びのメニューに） ----------
{
  const VS_CSS = { css: '<link rel="stylesheet" href="vstory.css">', cls: ' class="vs"' };
  const vimg = (ph, cls = '') => `<figure class="vs-ph${cls}"><img src="${ph.src}" alt="${ph.alt}" loading="lazy"></figure>`;
  const vcard = (s) => `<a class="vs-card rv" href="vision-story/${s.slug}.html">${vimg(s.cover)}<div><p class="vs-no">MB STORY ${s.no}<span>${s.series}</span></p><h3>${s.title}</h3><p class="vs-cl">${s.client.name}</p><span class="vs-go">READ STORY →</span></div></a>`;
  page('vision-story.html', 'ビジョンが形になったストーリー', 'メディアブレインの理念「しあわせの好循環スパイラル」や心得が、お客様とのご縁の中で形になったストーリーをご紹介します。', `<section class="vs-hero"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="vision.html">ビジョン</a> / ビジョンが形になったストーリー</div>
<p class="vs-en">${VSTORY_INTRO.en}</p><h1>${VSTORY_INTRO.h}</h1><p class="lead">${VSTORY_INTRO.lead}</p>
<div class="vs-spiral" aria-hidden="true"><span>出会い</span><span>ご縁</span><span>かたち</span><span>感謝</span></div></div></section>
<section><div class="wrap"><div class="vs-list">${VSTORIES.map(vcard).join('')}</div>
<p class="vs-more rv">ストーリーは、これから順に追加していきます。</p></div></section>
<section class="soft"><div class="wrap vs-back rv"><p>ストーリーの根っこにあるのは、毎日の行動指針「メディアブレインの心得」です。</p><a class="btn line" href="vision.html#kokoroe">メディアブレインの心得を見る →</a><a class="btn line" href="vision.html#philosophy">経営理念を見る →</a></div></section>`, VS_CSS);
  VSTORIES.forEach((s, si) => {
    const nx = VSTORIES[si + 1];
    page(`vision-story/${s.slug}.html`, `${s.short}｜ビジョンが形になったストーリー`, `MB STORY ${s.no}｜${s.series}。${s.short}`, `<article class="vs-art">
<div class="vs-ah"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="vision.html">ビジョン</a> / <a href="vision-story.html">ビジョンが形になったストーリー</a> / ${s.no}</div>
<p class="vs-no">MB STORY ${s.no}<span>${s.series}</span></p><h1>${s.title}</h1></div>${vimg(s.cover, ' vs-cover')}</div>
<div class="wrap vs-body">
<aside class="vs-client rv"><p class="vs-lab">お客様のご紹介</p><dl><dt>企業名</dt><dd>${s.client.name}</dd><dt>所在地</dt><dd>${s.client.place}</dd></dl><ul>${s.client.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
<p class="vs-lab" style="margin-top:28px">このストーリーにある心得</p><ul class="vs-kk">${s.kokoroe.map((k) => `<li>${k}</li>`).join('')}</ul></aside>
<div class="vs-main">
<ol class="vs-flow rv">${s.flow.map(([a, b, c], i) => `<li><small>STEP ${i + 1}</small><b>${a}</b><h4>${b}</h4><p>${c}</p></li>`).join('')}</ol>
${s.chapters.map((c, i) => `<div class="vs-ch rv"><p class="vs-cn">${String(i + 1).padStart(2, '0')}</p><h2>${c.h}</h2>${c.quote ? `<blockquote class="vs-q">「${c.quote}」</blockquote>` : ''}${c.p.map((t) => `<p>${t}</p>`).join('')}${c.voices ? `<ul class="vs-voices">${c.voices.map((v) => `<li>「${v}」</li>`).join('')}</ul>` : ''}${(c.after || []).map((t) => `<p>${t}</p>`).join('')}${c.photo ? vimg(c.photo) : ''}</div>`).join('')}
<div class="vs-end rv">${MBM('mbm-s')}<p>しあわせの好循環スパイラル</p><b>一つの出会いが、次のご縁へ。<br>感謝の輪は、こうして広がっていきます。</b></div>
<div class="vs-rel rv"><p class="vs-lab">このストーリーに関わる事業・サービス</p>${s.links.map(([h, t]) => `<a href="${h}">${t} →</a>`).join('')}</div>
</div></div></article>
${todoBox(s.todo)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>取材・協業のご相談は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p><a class="btn" href="contact.html">お問い合わせ →</a>${nx ? `<a class="btn line" href="vision-story/${nx.slug}.html">次のストーリー →</a>` : ''}<a class="btn line" href="vision-story.html">ストーリーの一覧へ</a></div></div></section>`, VS_CSS);
  });
}

// ---------- 代理店販売（BP）・オフィスコンサルティング（OC）の専用ページ（2026-12-03 黒田さん指示: 飲食と同じくドラマチックに。文言は既存の bizPages・bizPlus の範囲だけ。見た目は biz.css） ----------
{
  const BC = { css: '<link rel="stylesheet" href="biz.css">', cls: ' class="bd"' };
  const OFW = (n) => OF(n); // 1600px
  const crumb = (t) => `<div class="crumb"><a href="index.html">HOME</a> / <a href="business.html">事業案内</a> / ${t}</div>`;
  const ctaBand = (txt, btns) => `<section class="bd-cta">${MBM('mbm-wm')}<div class="wrap rv">${MBM('mbm-s')}<p>${txt}</p><div class="bd-cta-b">${btns.map(([h, t], i) => `<a class="btn${i ? ' line-w' : ''}" href="${h}">${t} →</a>`).join('')}</div><p class="bd-tel">お電話でのご相談　<a href="tel:${TEL}">${TEL}</a>（受付時間 月〜金 9:30〜18:00）</p></div></section>`;
  const svcGrid = (b) => `<section class="soft"><div class="wrap">${sh('Service', '関連サービス', 'service.html')}<div class="grid4">${b.services.map(([h, t, p]) => `<a href="${h}" class="bz-link rv"><b>${t}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>`;

  // ===== BP: 代理店販売 =====
  {
    const b = bizPages.find((x) => x.id === 'bp'); const x = bizPlus.bp;
    const flow = [['見積依頼', 'ご依頼ごとに専属スタッフが担当'], ['在庫確認', '独自の受発注・販売管理システムで'], ['商品の確保', '幅広い取り扱いの中から'], ['発送日の確定', '納期対応まで一貫して'], ['納品のご連絡', '納品完了までサポート']];
    const pillars = [['MARKET', '市場', 'BPチーム', '全国のOAディーラー様へ、提案型の法人営業。プリンター消耗品や SHARP 製品など、さまざまな商品・サービスをご提案します。', OFW(2)], ['SUPPLY', '供給', 'CSチーム', '受発注・配送管理センター。独自の受発注・販売管理システムで、受注・発注から納期対応、発送手配まで一貫して行います。', OFW(9)], ['LOGISTICS', '物流', '自社物流センター', '山梨県南アルプス市の自社物流センターから、ご注文に対してスピーディで確実なお届けを。', A('stock/jp-warehouse.jpg')]];
    page(b.file, 'ビジネスパートナー事業（BP）｜OA機器・サプライ品の卸売', b.desc, `<section class="bd-hero bd-bp-hero"><div class="bd-oc-ph bd-ph-full">${[[4, '笑顔で話す社員'], [10, '打合せで話す社員'], [8, '笑顔の社員']].map(([n, a]) => `<span><img src="${OFW(n)}" alt="${a}"${n === 4 ? ' fetchpriority="high"' : ' loading="lazy"'}></span>`).join('')}</div><div class="wrap">${crumb('ビジネスパートナー事業（BP）')}<p class="bd-en">${MBM('mbm-i')}BUSINESS PARTNER</p><h1>全国の販売店様の<br><em>「成長」</em>を、<br>支える。</h1><p class="bd-lead">ビジネスパートナー事業（BP）｜OA機器・オフィスサプライ品の卸売</p></div><a class="bd-scroll" href="#bp-story">SCROLL</a></section>
<section class="bd-state bd-dark" id="bp-story"><div class="wrap"><p class="bd-lab rv">OUR ROLE</p><h2 class="rv">安定したOAマーケットを、<br>「市場」「供給」「物流」から。</h2><div class="bd-2c">${b.lead.map((t) => `<p class="rv">${t}</p>`).join('')}</div></div></section>
<section class="bd-pil bd-dark"><div class="wrap"><div class="bd-pil-g">${pillars.map(([en, ja, team, p, img], i) => `<article class="rv"><div class="im"><img src="${img}" alt="${team}" loading="lazy"><b>${String(i + 1).padStart(2, '0')}</b></div><small>${en}</small><h3>${ja}<span>${team}</span></h3><p>${p}</p></article>`).join('')}</div>
</div></section>
<!-- 2026-12-03 黒田さん指示: 体制図が分かりにくく黒背景も見栄えが悪いので、白地で「ディーラーズサイト・物流・BP・情報提供」の図に -->
<section class="bd-fig"><div class="wrap"><p class="bd-lab rv">HOW WE SUPPORT</p><h2 class="rv">販売店様の成長を、<br><em>4つの力</em>で支えます。</h2>${BPFIG}</div></section>
<section class="bd-flow"><div class="wrap"><p class="bd-lab rv">ONE ORDER, ONE TEAM</p><h2 class="rv">ご依頼から納品まで、<br>専属のスタッフが伴走します。</h2><ol>${flow.map(([h, p], i) => `<li class="rv" style="--d:${i * 0.12}s"><i>${i + 1}</i><b>${h}</b><span>${p}</span></li>`).join('')}</ol><p class="bd-note rv">見積依頼から在庫確認、商品の確保、発送日確定、納品日のご連絡まで、ご依頼ごとに専属のスタッフが営業と連携し、納品完了までサポートします。</p></div></section>
<section class="bd-photo"><img src="${OFW(11)}" alt="メディアブレインの社員" loading="lazy"><div class="wrap"><p class="rv">${x.msg[0]}</p><p class="rv">${x.msg[1]}</p></div></section>
<section class="soft"><div class="wrap">${sh('Value', '販売店様にとってのメリット')}<div class="bd-merit">${x.merits.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
<section id="lineup"><div class="wrap">${sh('Lineup', '取り扱い商品・サービス', 'service.html')}${bpLineup(b.offers)}</div></section>
<section class="bd-net bd-dark"><div class="wrap"><p class="bd-lab rv">NETWORK</p><h2 class="rv">取引先・納品先</h2><div class="bd-net-g"><div class="rv"><h3>主要取引先（敬称略）</h3><p>シャープビジネスソリューション株式会社／キヤノンマーケティングジャパン株式会社／株式会社大塚商会／ダイワボウ情報システム株式会社／カメイ株式会社　他</p></div><div class="rv"><h3>主要納品先（敬称略）</h3><p>防衛省／農林水産省／内閣府／衆議院／特許庁／甲州市／韮崎市／北杜市／中央市／甲斐市／南アルプス市／笛吹市／甲府市／全日本不動産協会／やまなし産業支援機構　他</p></div><div class="rv"><h3>法人営業窓口</h3><p>山梨本社　〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}／FAX 055-268-2961<br>物流センター　山梨県南アルプス市</p></div></div></div></section>
${x.flow ? `<section class="soft"><div class="wrap">${sh('Flow', 'サービスのお取り扱いの流れ')}<ol class="aif">${x.flow.map(([h, p], i) => `<li class="rv"><b>STEP ${i + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>` : ''}
${faqSec(x.faq)}
${svcGrid(b)}
${todoBox([...b.todo, '物流センターの写真はフリー素材（仮）です。自社の物流センターの写真があれば差し替えます。'])}
${ctaBand('お取引・お見積りのご相談は、法人営業窓口へ。', [[`contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}`, b.cta[0]], ['partner.html', 'ご販売店様へ（お取引のご案内）']])}`, BC);
  }

  // ===== OC: オフィスコンサルティング =====
  {
    const b = bizPages.find((x) => x.id === 'am'); const x = bizPlus.am;
    const rel = cases.filter((c) => c.biz.includes('am')).slice(0, 3);
    const nw = newsList.filter(b.news).slice(0, 4);
    page(b.file, 'オフィスコンサルティング事業（OC）｜山梨の法人向けオフィス・ICT・AIのご提案', b.desc, `<section class="bd-hero bd-oc-hero"><div class="bd-oc-ph bd-ph-one"><span><img src="${OFW(9)}" alt="電話とパソコンでお客様に対応する社員" fetchpriority="high"></span></div><div class="wrap">${crumb('オフィスコンサルティング事業（OC）')}<p class="bd-en">OFFICE CONSULTING</p><h1>お客様の<br><em>「役に立つ」</em>を、<br>形にする。</h1><p class="bd-lead">オフィスコンサルティング事業（OC）｜山梨の法人のお客様への直販</p></div></section>
<section class="bd-state" id="oc-story"><div class="wrap"><p class="bd-lab rv">OUR PROMISE</p><h2 class="rv bd-big">「売る」のではなく、<br><em>「役に立つ」</em>を一番に。</h2><div class="bd-2c">${b.lead.map((t) => `<p class="rv">${t}</p>`).join('')}</div></div></section>
<section class="bd-ap"><div class="wrap"><p class="bd-lab rv">APPROACH</p><h2 class="rv">${x.msg[1]}</h2><ol>${x.merits.map(([h, p], i) => `<li class="rv"><span class="im"><img src="${OFW([3, 1, 5, 7][i])}" alt="" loading="lazy"></span><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
<!-- 2026-12-03 黒田さん指示: 提供内容は GROWTH 360 を軸に（会社の成長を、360度から） -->
<section class="bd-g360" id="what"><div class="wrap"><p class="bd-lab rv">WHAT WE DO</p><h2 class="rv">会社の成長を、<em>360度</em>から。</h2><p class="bd-g360-lead rv">営業、お店、印刷、セキュリティ、社内報、動画。オフィスコンサルティングは、メディアブレインの成長支援シリーズ「GROWTH 360」で、お客様の会社をまるごと支えます。</p>
<div class="bd-g360-g"><div class="bd-ring rv" aria-hidden="true"><div class="bd-ring-c"><small>YOUR COMPANY</small><b>GROWTH<br><em>360</em></b></div>${G360.map((g, i) => `<a href="#g360-${i}" tabindex="-1" style="--a:${i * (360 / G360.length) - 90}deg"><span>${g.en}</span></a>`).join('')}</div>
<ol class="bd-g360-l">${G360.map((g, i) => `<li class="rv" id="g360-${i}"><a href="${g.href}"><span class="im"><img src="${A(g.img)}" alt="${esc(g.imgAlt || g.n)}" loading="lazy"></span><span class="tx"><small>${String(i + 1).padStart(2, '0')}　${g.en}</small><b>${g.n}${g.sub ? `<i>${g.sub}</i>` : ''}</b><strong>${g.h}</strong><span>${g.p}</span><em>詳しく見る →</em></span></a></li>`).join('')}</ol></div>
<div class="bd-g360-more rv"><p>オフィスの「いつもの困りごと」も、ひとつの窓口で</p><div class="cat-sol" style="margin-top:0">${x.menu.map(([n, h]) => `<a href="${h}">${esc(n)}</a>`).join('')}</div><a class="btn line" href="growth360.html">GROWTH 360 シリーズを見る →</a></div></div></section>
<section class="bd-str"><div class="wrap"><p class="bd-lab rv">STRENGTH</p><h2 class="rv">チーム全員で、<br>問題解決まで。</h2><div class="bd-str-g">${b.strengths.map(([h, p, img], i) => `<div class="rv"><img src="${BZ(img)}" alt="" loading="lazy"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
<section class="bd-photo bd-photo-r"><img src="${OFW(10)}" alt="打合せで笑顔を見せる社員" loading="lazy"><div class="wrap"><p class="rv">${x.msg[0]}</p><p class="rv">地域の会社として、導入後もおつきあいを続けます。</p></div></section>
${rel.length ? `<section><div class="wrap">${sh('Case Study', '導入実績', 'works.html')}<div class="grid3">${rel.map(wcard).join('')}</div></div></section>` : ''}
${nw.length ? `<section class="soft"><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${faqSec(x.faq)}
${svcGrid(b)}
${todoBox(b.todo)}
${ctaBand('まずは、今の困りごとをお聞かせください。', [[`contact.html?kind=${b.cta[1]}&amp;topic=${b.cta[2]}`, b.cta[0]], ['selfcheck.html', 'かんたんセルフチェック']])}`, BC);
  }
}

// ---------- Service: sell the "koto" (outcome), products are the means ----------
// Source of the hook products: internal talk books (GROWTH PLUS+ / AIテレアポ / アイグリーズ / 売れるHP / カスハラ対策).

const GROWTH_URL = 'sites/growth/index.html'; // GROWTH PLUS+ 専用サイト（本番の media-b.com/growth/ をこのHP内に移したもの）
const gpBlock = `<div class="gp rv" id="growth-plus">
<div class="gp-top"><div class="gp-tx">
<span class="gp-pill">「日本でいちばん大切にしたい会社」大賞 審査員特別賞 受賞企業がつくった。</span>
<h3>営業にAIを実装する仕組みで<br>企業の成長発展と社員の<em>しあわせ</em>が<br>両立する社会を実現する</h3>
<p class="gp-en">GROW PEOPLE. GROW BUSINESS.</p>
<p class="gp-lead">社員の幸せと営業成果を両立させる『成長支援アプリケーション』。<span class="gp-tag">GROWTH PLUS+</span> は、数字を管理するのではなく、一人ひとりの<b>成長を支える</b>アプリです。<br>面倒な管理は仕組みで半自動化。空いた時間で、マネージャーは人を育て、社員は自ら成長する。</p>
<div class="gp-cta"><a class="gb1" href="contact.html?kind=trial&amp;topic=sales">資料をダウンロード（無料）</a><a class="gb2" href="contact.html?kind=trial&amp;topic=sales">無料デモを申し込む</a></div></div>
<div class="gp-ph"><img src="${A('gp-photo-hero.jpg')}" alt="手でハートを作り微笑む社員" loading="lazy"></div></div>
<div class="gp-lg"><img src="${A('gp-logo-horizontal.png')}" alt="GROWTH PLUS+ AI MANAGEMENT PARTNER" loading="lazy"></div>
<div class="gp-3">
<div><img src="${A('gp-value-1-ai.jpg')}" alt="" loading="lazy"><b>1</b><h5>AI×個性理解</h5><span>一人ひとりに合わせた、成長の声掛け</span><p>AIが社員の個性や価値観を理解し、最適なフィードバックを提供。人を変えるのではなく、人の可能性を引き出す。</p></div>
<div><img src="${A('gp-value-2-pdca.jpg')}" alt="" loading="lazy"><b>2</b><h5>朝・昼・夜の高速PDCA</h5><span>昨日の自分を超える習慣</span><p>朝の宣言、昼の進捗、夜の振り返り。日々の習慣が、小さな成長を積み重ねていく。</p></div>
<div><img src="${A('gp-value-3-people.jpg')}" alt="" loading="lazy"><b>3</b><h5>日本一の哲学を実装</h5><span>人を大切にする経営思想</span><p>従業員とその家族の幸せを願い、業績を伸ばしてきたメディアブレインの成功ノウハウをシステム化。</p></div></div>
<div class="gp-scr">
<figure><img src="${A('gp-screen-dashboard.jpg')}" alt="GROWTH PLUS+ 売上ダッシュボード" loading="lazy"><figcaption><i>DASHBOARD</i>チーム全員の進捗を、目標比で一目で。</figcaption></figure>
<figure><img src="${A('gp-screen-1on1.jpg')}" alt="GROWTH PLUS+ 1on1記録" loading="lazy"><figcaption><i>1on1 SUPPORT</i>AIが下書きする、納得できる1on1。</figcaption></figure></div>
<p class="gp-note">SFA／CRMが「数値の管理」を目的とするのに対し、GROWTH PLUS+ は「行動習慣の形成と人の成長」が目的。ランキングや監視ではなく、「詰める」ためではなく「育てる」ために使います。</p>
<div class="gp-r"><div><b>2.7倍</b><span>個人の案件創出額（先月比）</span></div><div><b>0→80%</b><span>1on1実施率</span></div><small>導入現場の声より。効果は組織・運用により異なります。</small></div>
<div class="gp-cta"><a class="gb1" href="${GROWTH_URL}">GROWTH PLUS+ 専用サイトへ →</a><span>最短2週間で運用開始。目標の初期設定は弊社が伴走します。</span></div>
</div>`;
const kotos = [
  { n: '01', id: 'sales', en: 'SALES GROWTH', short: '営業が育たない', koto: '営業が育ち、<br>売上が伸びる会社をつくる。',
    pain: ['営業が社長やエースの個人技頼みになっている', '採用しても育たない・定着しない', '営業リストは眠ったまま。アポ取りは誰もやりたがらない', '営業のやり方が人によってバラバラで、教え方が決まっていない', '生成AIを使いたいが、何から始めればいいか分からない'],
    trend: ['人手不足と、AIの「入れただけ」問題', '人手不足が続くなか、営業や事務に生成AIを取り入れる会社が増えています。一方で中小企業では「導入したが使われない」「使い方が人によって違う」という声も多く聞かれます。ツールを入れるだけでは成果は出ません。毎日の行動に組み込む仕組みが必要です。'], 
    how: '「GROWTH PLUS+」は、数字を管理するのではなく、一人ひとりの成長を支える営業の成長支援アプリケーション。AIが個性に合わせて声をかけ、朝・昼・夜の短いサイクルで行動を習慣に変えます。さらに「AIテレアポ」が一次架電を24時間代行し、見込みのある相手だけを人につなぎます。入口（商談数）と出口（受注率）を、まとめて整えます。',
    formula: ['売上', '商談数', '受注率', '単価'], proof: 'AIテレアポは、メディアブレイン自身が日々のアポ獲得に使っているツールです。',
    first: '「組織診断」結果報告書＋改善提案1点を、無償で48時間以内にお届け', tags: ['GROWTH PLUS+', 'AIテレアポ'], img: 'p-sales.webp', feature: true, site: GROWTH_URL, page: [GROWTH_URL, 'GROWTH PLUS+ 専用サイトを見る'], page2: ['ai-teleapo.html', 'AIテレアポを見る'] },
  { n: '02', id: 'energy', en: 'COST DOWN', short: '電気代がかさむ', koto: '一番大きな固定費、<br>電気代を止めずに減らす。',
    pain: ['電気代が年々重くなっている', '空調は止められない。我慢もさせたくない', '大がかりな工事は避けたい', '節電を呼びかけても、現場の我慢に頼るだけで続かない', '基本料金がなぜ高いのか、説明できる人がいない'],
    trend: ['電気料金は、高い水準が続いています', '燃料価格や為替、再エネ賦課金の影響で、電気料金は高い水準が続いています。国の負担軽減策も期間限定のため、終わるたびに請求額は上がります。料金単価は自社では決められません。確実に効くのは、自社で変えられる「使い方」、とくに一番電気を使う空調の制御です。'], 
    how: '業務用エアコンの室外機に制御機器を後付けし、空調をピンポイントでデマンド制御する節電システム「アイグリーズ」。無線とソーラー給電で配線工事はほぼ不要、営業を止めずに短期間で導入できます。室温を保ったまま、基本料金と使用量料金の両方を下げ、約3年での投資回収を見込めます。',
    first: '無料の導入効果試算（1年分の電気請求書と、室外機の型番一覧だけでOK）', tags: ['アイグリーズ', '空調デマンド制御'], img: '', vis: ['電気代', '空調を止めずに、減らす。'] },
  { n: '03', id: 'web', en: 'INQUIRY & HIRING', short: '問い合わせが来ない', koto: '見た目で終わらない。<br>問い合わせと応募が来るHPに。',
    pain: ['ホームページが3年以上前のまま', '採用に苦戦している（求職者は必ずHPを見ます）', '紹介頼みで、新しいお客様が増えない', 'スマホで見ると文字が小さく、問い合わせボタンが見つからない', '更新できる人がいない。お知らせが何年も止まっている'],
    trend: ['会社は「AIに聞いて」探される時代に', '会社やサービスを探す方法に、ChatGPTやGoogleのAIによる要約（AI検索）が加わりました。AIは各社のホームページの情報をもとに答えます。情報が古い・少ないホームページは、人にもAIにも選ばれにくくなっています。求職者も、応募の前に会社のホームページを確認します。'], 
    how: 'デザインではなく、「月◯件の問い合わせ・応募」を目的に設計し直すホームページ制作・運用。どこで離脱されているかを見える化し、スマホ対応から採用導線まで整えます。',
    first: 'HP無料診断レポート（集客・採用・スマホ対応の3観点）を48時間以内に', tags: ['売れるHP', 'ホームページ・DTP制作'], img: 's-web.jpg', page: ['web.html', '制作実績と進め方を見る'] },
  { n: '04', id: 'people', en: 'PEOPLE FIRST', short: '従業員が疲弊している', koto: '働く人を守り、<br>辞めない職場にする。',
    pain: ['窓口・電話対応で、従業員が疲弊している', 'カスハラにどう対応するか、決まっていない', '対応の記録が残っていない', '理不尽な要求に、担当者がひとりで対応している', '「お客様だから」と我慢させ、心身の不調や退職につながっている'],
    trend: ['カスハラ対策は、企業の義務になります', '2025年に労働施策総合推進法が改正され、カスタマーハラスメントから従業員を守る対策が、事業主の義務として定められました。東京都では2025年4月にカスハラ防止条例が施行されるなど、自治体の動きも広がっています。「現場の我慢」に任せず、会社として方針と手順を持つことが求められています。'], img: 'stock/pk-teamtalk-1.jpg', 
    how: 'カスタマーハラスメント対策の「方針づくり」「対応フロー」「記録の仕組み」をパッケージで整備。現場が迷わず、守られていると感じられる状態をつくります。',
    first: '厚生労働省の指針に沿った「今すぐできる簡易対策リスト」を無料で進呈', tags: ['カスハラ対策'] },
  { n: '05', id: 'office', en: 'KEEP IT RUNNING', short: '機器・コストが読めない', koto: '毎日の業務を止めずに回し、<br>ムダを減らす。',
    pain: ['機器が止まると、仕事が止まる', '保守・消耗品のコストが読めない', 'メーカーや拠点がバラバラで管理しきれない', '複合機の設定が導入時のまま。誰がいつ何を印刷したか分からない', '紙とデータが混在し、請求書や書類の保存ルールが決まっていない'],
    trend: ['複合機も、情報漏えいの入口になります', '複合機は、いまやネットワークにつながる「パソコンと同じ情報機器」です。設定が初期のまま外部から見える状態になり、保存された文書が漏れるおそれがあると、国も注意を呼びかけています。また電子帳簿保存法の改正で、メールなどで受け取った請求書は電子のまま保存することが必要になり、紙とデータの扱いを見直す会社が増えています。'], 
    how: '複合機・プリンター・トナー・保守修理・レンタル。本体・保守・消耗品のコストをまとめて最適化する「Gプリ（GROWTH PRINTER）」まで、OAの専門家が現場に合わせて整えます。',
    first: '現状の台数・コストの見える化（お見積り）', tags: ['複合機', 'Gプリ', 'トナー・インク', '修理・保守', 'OAレンタル'], img: 's-copy.jpg' },
  { n: '06', id: 'ict', en: 'SAFE & CONNECTED', short: 'ICTが不安', koto: 'つながり続け、守り抜く。<br>ICTを安心して使える状態に。',
    pain: ['電話・パソコンの入替や移転が不安', 'サイバー攻撃が心配', '誰に相談すればいいか分からない', 'サポートが終わったWindows 10のパソコンが、まだ残っている', 'バックアップはあるが、本当に元に戻せるか試したことがない', '取引先から、セキュリティ対策の状況を聞かれるようになった'],
    trend: ['ランサムウェアの被害が、いまも相次いでいます', 'データを暗号化して身代金を求める「ランサムウェア」の被害が続いています。2025年には大手企業でも受注や出荷が長く止まる被害が相次ぎ、取引先の中小企業が攻撃の入口として狙われるケースも目立ちます。VPN機器の弱点を突く攻撃や、取引先を装ったメールによる詐欺も増えています。「うちは小さいから狙われない」は、もう通用しません。被害を防ぐ対策と、被害にあっても業務を止めない備え（バックアップと復旧の手順）の両方が必要です。'], 
    how: 'ビジネスフォン、パソコン、ネットワーク、統合セキュリティ（UTM）、パソコンの防御・バックアップ・管理をまとめた GROWTH CYBER PROTECT。移転・増設・入替から日々の運用まで、「実行支援」と「現場関与」で伴走します。',
    first: '現状環境のヒアリングと診断', tags: ['ビジネスフォン', 'パソコン', 'セキュリティ'], img: 'products/security-hero.jpg', page: ['growth-cyber-protect.html', 'GROWTH CYBER PROTECT を見る'] },
  { n: '07', id: 'place', en: 'A PLACE PEOPLE LIKE', short: '場に魅力がない', koto: '人が集まり、伝わり、<br>居心地のいい「場」をつくる。',
    pain: ['店頭・受付で、伝えたいことが伝わらない', '会議が長く、資料ばかり増える', '移転やレイアウト変更を控えている', 'オンライン会議の音や画面が見づらく、話が伝わらない', '受付や店頭が、会社の印象を下げている気がする'],
    trend: ['「居たくなる場」が、採用と定着を左右します', '人手不足のなかで、働く場所の居心地は採用と定着に直結するようになりました。対面とオンラインを組み合わせた会議も当たり前になり、会議室や受付、店頭の見せ方を見直す会社が増えています。空気や音、見やすさといった小さな不満の積み重ねが、働く人の疲れにつながります。'], 
    how: 'デジタルサイネージ、ビッグパッド、オフィス家具、業務用空気清浄機（プラズマクラスター）。お客様にも社員にも、「居たくなる場」へ。',
    first: '現地確認とご提案', tags: ['デジタルサイネージ', 'ビッグパッド', 'オフィス家具', '空気清浄機'], img: 's-signage.jpg' },
  { n: '08', id: 'brand', en: 'INNER BRANDING', short: '理念が浸透しない', koto: '理念を、社員が<br>自分の言葉で語れる会社に。',
    pain: ['経営理念はあるが、社員が覚えていない', '会社の考え方が、現場の行動につながっていない', '社員が会社に誇りを持てていない', '若手が数年で辞めてしまう。理由が分からない', '社長の想いが、管理職で止まっている'],
    trend: ['「働く意味」で、会社が選ばれる時代に', '若い世代は、給与や条件だけでなく「その会社で働く意味」で会社を選びます。人を資本としてとらえる「人的資本経営」への関心も高まり、理念を社員と共有できているかどうかが、採用・定着・業績の差になって表れています。'], 
    how: '理念づくり、仕組みづくり、組織づくり、実装支援、社内報の導入まで。社内で育てたブランドを、社外へ（インナーからアウターへ）。メディアブレインが自社で取り組んできたインナーブランディングを、お客様の会社に合わせて一緒につくります。',
    first: 'まずは現状のご相談', tags: ['インナーブランディング', '社内報', '人財育成'], img: 'office-2026/office-10-800.webp', page: ['inner-branding.html', 'インナーブランディングを詳しく見る'], page2: ['branding.html', 'なぜインナーから始めるのか'] },
  { n: '09', id: 'outer', en: 'OUTER BRANDING', short: '会社の魅力が伝わらない', koto: '会社らしさを、<br>お客様と求職者に伝わる形に。',
    pain: ['いい会社なのに、外から見ると他社と違いが分からない', 'ロゴや会社案内、ホームページの印象がバラバラ', '採用ページに、働く人の姿や会社の考え方が出ていない', '何を発信すればいいのか、言葉が決まっていない'],
    trend: ['「どんな会社か」で選ばれる時代に', '商品やサービスの差が小さくなるなかで、お客様も求職者も「どんな考え方の会社か」を見て選ぶようになっています。SNSや口コミ、AI検索で会社の情報が広く比べられる今、見た目だけ整えても、中身と合っていなければすぐに伝わってしまいます。'],
    how: 'インナーブランディングで社内に育てた理念と言葉をもとに、社外に伝わる形をそろえます。ロゴ・CI、会社案内、ホームページ・採用サイト、販促ツール（店頭・営業で配る印刷物）、商品デザイン、動画、イベントの企画まで。デザインから印刷、Web、動画まで社内で手がけるので、媒体ごとに印象がぶれません。',
    first: 'まずは現状のご相談（今お使いの会社案内・ホームページを拝見します）', tags: ['ロゴ・CI', '会社案内', 'ホームページ・採用サイト', '販促ツール', '商品デザイン', '動画制作', 'イベント企画', 'デジタルサイネージ'], img: 'works-web/dtp-soken.jpg', page: ['branding.html', 'インナーとアウターの違いを見る'] },
  { n: '10', id: 'newsletter', en: 'NEWSLETTER', short: '社内の情報が届かない', koto: '社員の声が届き合う、<br>社内報をつくる。',
    pain: ['拠点や部署が分かれ、ほかの部署が何をしているか分からない', '社長の考えが、社員に届いているか分からない', '社内報をつくりたいが、手が回らない・続かない', '頑張っている社員を、きちんと紹介できていない'],
    trend: ['社内報は「読まれる」から「つながる」へ', 'テレワークや拠点の分散で、社員同士が顔を合わせる機会は減りました。社内報は、会社の考え方を伝え、社員同士をつなぐ手段として見直されています。スマホで読めるデジタル社内報なら、紙より手軽に続けられます。'],
    how: 'メディアブレインは、自社でデジタル社内報「MB STORY」を毎月発行しています。その経験をもとに、企画・原稿・デザインから印刷、デジタル（Web）での発行まで、続けられる社内報づくりをお手伝いします。理念を伝え、社員の声を届けるインナーブランディングの柱になります。',
    first: 'まずは現状のご相談（MB STORYを見本にご説明します）', tags: ['社内報', 'デジタル社内報', 'インナーブランディング'], img: 'news/mbstory-202511-cover.webp', page: ['newsletter-service.html', '社内報制作を詳しく見る'], page2: ['mbstory/index.html', '見本：MB STORYを読む'] },
];

// トップの Service カードの写真（カード用に 720x450 に切り出したもの。04・09 はぱくたそのフリー素材 jp-customer / meeting-listen（面接＝採用）、07 は白根のビッグパッド導入事例、08 は経営理念の図。?v は差し替え時のキャッシュ対策）
const KC_IMG = { '01': 'svc/01-sales.webp', '02': 'svc/02-energy.webp', '03': 'svc/03-web.webp', '04': 'svc/04-people.webp?v=3', '05': 'svc/05-office.webp', '06': 'svc/06-ict.webp', '07': 'svc/07-place.webp?v=4', '08': 'svc/08-brand.webp?v=4', '09': 'svc/09-outer.webp?v=4', '10': 'svc/10-newsletter.webp' };

// ---------- service.html の入口（課題から探す／商品・サービスから探す の2軸。2026-10-17 黒田さん指示。博報堂サイトを見本に大きな文字と写真で） ----------
const { industries = [] } = existsSync(join(OUT, 'data/industries.mjs')) ? await import('./data/industries.mjs') : {};
const indHref = (id) => industries.some((d) => d.id === id) ? `industry/${id}.html` : `solutions.html#ind-${id}`;
const SVF_IMG = (f, alt) => existsSync(join(OUT, 'assets/stock', f)) ? `<img src="assets/stock/${f}" alt="${alt}" loading="lazy">` : '';
const svfItem = (s) => { const p = products.find((x) => x.slug === s); if (p) return [`products/${s}.html`, p.name]; const l = lineup.find((x) => x.slug === s); if (l) return [`products/${s}.html`, l.name]; const v = svcList.find((x) => x.slug === s); return v ? [v.href, v.name] : null; };
const SOL_BAN = { sales: 'jp-handshake.jpg', people: 'jp-training.jpg', org: 'jp-manager.jpg', cost: 'graph-think.jpg', dx: 'jp-app.jpg', security: 'svc-security.jpg', env: 'team-docs.jpg', brand: 'jp-customer.jpg', ai: 'jp-ai-hero.jpg' };
const indFor = (slug) => { const xs = industries.filter((d) => (d.picks || []).includes(slug)); return xs.length ? `<div class="cat-sol rv" style="margin-top:0"><b>この商品が役立つ業種</b>${xs.map((d) => `<a href="industry/${d.id}.html">${esc(d.ja)}</a>`).join('')}</div>` : ''; };
// 導入実績（data/works.mjs）と業種の対応
const WORK_IND = { fortis: ['retail'], 'iris-ryuo': ['care', 'retail'], 'tokyo-fukko': ['build', 'maker'], rehabilidou: ['care'], tsukada: ['retail'], yamamoto: ['care'], 'shirane-nas': ['maker'], 'shirane-bigpad': ['maker'], medicos: ['care', 'office'], sakakikai: ['care'], 'kiyosato-jam': ['agri', 'retail'] };
// 写真の候補から、存在する最初のものを返す（assets/stock）。2026-10-17 字ばかりの所に写真を入れる
const STK = (...fs) => fs.find((f) => existsSync(join(OUT, 'assets/stock', f))) || '';
const SCAT_IMG = { sales: ['jp-sales.jpg', 'svc-sales2.jpg'], people: ['jp-training.jpg', 'svc-people.jpg'], org: ['jp-manager.jpg', 'gp-1on1.jpg'], cost: ['jp-accounting.jpg', 'graph-think.jpg'], dx: ['jp-app.jpg', 'walk-tablet.jpg'], security: ['svc-security.jpg'], env: ['team-docs.jpg'], brand: ['jp-customer.jpg', 'headset-smile.jpg'], ai: ['jp-ai-hero.jpg', 'svc-dx.jpg'] };
const PCAT_IMG = { print: ['jp-docs.jpg'], ict: ['jp-young.jpg'], device: ['hands-laptops.jpg'], supply: ['jp-accounting.jpg'], security: ['hands-laptops.jpg'], meeting: ['jp-meeting.jpg'], display: ['jp-city.jpg'], store: ['jp-shop.jpg'], factory: ['jp-field.jpg', 'svc-maker.jpg'], env: ['jp-aircon.jpg'], health: ['jp-care.jpg', 'svc-care.jpg'], energy: ['jp-solar.jpg'], web: ['graph-think.jpg'], people: ['gp-team-talk.jpg'], ai: ['jp-app.jpg'] };
const svcHero = () => { const vid = existsSync(join(OUT, 'assets/stock/svc-hero2.mp4')); const img = existsSync(join(OUT, 'assets/stock/svc-hero2.jpg')) ? 'assets/stock/svc-hero2.jpg' : A('office1f.jpg'); return `<section class="svh"><div class="svh-bg"><img fetchpriority="high" src="${img}" alt="" aria-hidden="true">${vid ? `<video src="assets/stock/svc-hero2.mp4" poster="${img}" autoplay muted loop playsinline aria-hidden="true"></video>` : ''}</div>
<div class="wrap svh-in"><p class="svh-en">SERVICE</p><h1 class="svh-h">課題から、<br>つくる。</h1>
<p class="svh-l">私たちは「モノ」を売る会社ではありません。営業が育つ、固定費が減る、問い合わせが来る、人が辞めない。そんな「コト」を実現する会社です。商品は、そのための手段にすぎません。</p>
<div class="svh-q"><a href="#find-issue"><small>BY ISSUE</small>課題から探す<i>${solutions.length}</i></a><a href="#find-product"><small>BY PRODUCT</small>商品・サービスから探す<i>${new Set(PCATS.flatMap((c) => c.items)).size}</i></a></div></div></section>`; };
const svcFinder = () => `<section class="svf" id="find"><div class="wrap">
<div class="svf-tabs"><input type="radio" name="svf" id="svf-i" checked aria-label="課題から探す"><label for="svf-i" id="find-issue">課題から探す<small>BY ISSUE</small></label><input type="radio" name="svf" id="svf-p" aria-label="商品・サービスから探す"><label for="svf-p" id="find-product">商品・サービスから探す<small>BY PRODUCT</small></label>
<div class="svf-pn svf-pi">
<p class="svf-lead">経営の課題を${SCATS.length}つの分野、${solutions.length}のお困りごとに分けました。当てはまるものを選ぶと、原因・解決の進め方・使える商品がわかります。</p>
<div class="svq rv" id="svq"><div class="svq-h"><small>QUICK FINDER</small><b>2つ選ぶだけで、当てはまる課題がわかります</b></div>
<div class="svq-r"><span>業種</span><div>${[['', 'すべて'], ...INDS.map(([id, ja]) => [id, ja])].map(([id, ja], i) => `<button type="button" data-k="ind" data-v="${id}"${i ? '' : ' aria-pressed="true"'}>${esc(ja)}</button>`).join('')}</div></div>
<div class="svq-r"><span>分野</span><div>${[['', 'すべて'], ...SCATS.map(([id, ja]) => [id, ja])].map(([id, ja], i) => `<button type="button" data-k="cat" data-v="${id}"${i ? '' : ' aria-pressed="true"'}>${esc(ja)}</button>`).join('')}</div></div>
<p class="svq-sc">いくつも当てはまりそうなら <a href="selfcheck.html">かんたんセルフチェック →</a></p><p class="svq-n" aria-live="polite"><b>${solutions.length}</b>件の課題</p>
<ul class="ind-l svq-l">${SCATS.flatMap(([c]) => solutions.filter((s) => s.cat === c)).map((s) => `<li data-cat="${s.cat}" data-ind="${(s.ind || []).join(' ')}"><a href="solutions/${s.slug}.html"><small>${esc((SCATS.find((c) => c[0] === s.cat) || [])[1] || '')}</small>${esc(s.title)}</a></li>`).join('')}</ul></div>
<div class="svf-g">${SCATS.map(([id, ja, en, d], i) => { const ss = solutions.filter((s) => s.cat === id); return `<div class="svf-c rv"><a class="svf-ch" href="solutions.html#sc-${id}">${STK(...(SCAT_IMG[id] || [])) ? `<span class="svf-im"><img src="assets/stock/${STK(...SCAT_IMG[id])}" alt="" loading="lazy"></span>` : ''}<b>${String(i + 1).padStart(2, '0')}</b><small>${en}</small><h3>${esc(ja)}</h3><p>${esc(d)}</p><i>${ss.length}の課題</i></a><ul>${ss.map((s) => `<li><a href="solutions/${s.slug}.html">${esc(s.title)}</a></li>`).join('')}</ul></div>`; }).join('')}</div>
<div class="svf-ind"><div class="sh rv"><h2>Industry<small>業種から探す</small></h2></div>
<div class="svf-ig">${INDS.map(([id, ja, en, img]) => { const n = solutions.filter((s) => (s.ind || []).includes(id)).length; return `<a class="rv" href="${indHref(id)}">${SVF_IMG(img, '')}<span><small>${en}</small><b>${esc(ja)}</b>${n ? `<i>${n}の課題</i>` : ''}</span></a>`; }).join('')}</div></div>
</div>
<div class="svf-pn svf-pp">
<p class="svf-lead">OA機器やICTから、シャープの法人向け商品、ホームページ・人と組織づくりのサービスまで。${PCATS.length}のカテゴリに分けてご紹介します。</p>
<div class="svf-g">${PCATS.map((c, i) => { const it = c.items.map(svfItem).filter(Boolean); return `<div class="svf-c rv${it.length > 12 ? ' is-wide' : ''}"><a class="svf-ch" href="products.html#pc-${c.id}">${STK(...(PCAT_IMG[c.id] || [])) ? `<span class="svf-im"><img src="assets/stock/${STK(...PCAT_IMG[c.id])}" alt="" loading="lazy"></span>` : ''}<b>${String(i + 1).padStart(2, '0')}</b><small>${c.en}</small><h3>${esc(c.ja)}</h3><p>${esc(c.lead)}</p><i>${it.length}の商品・サービス</i></a>${c.id === 'ai' ? `<div class="svf-sgs">${AI_GROUP.map(([g, ja]) => { const gi = c.items.filter((x) => AI_GRP_OF(x) === g).map(svfItem).filter(Boolean); return gi.length ? `<div><p class="svf-sg">${esc(ja)}<i>${gi.length}</i></p><ul>${gi.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul></div>` : ''; }).join('')}</div>` : `<ul${it.length > 12 ? ' class="svf-cols"' : ''}>${it.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul>`}</div>`; }).join('')}</div>
</div></div>
<div class="svf-more rv"><a class="btn" href="solutions.html">課題の一覧を見る →</a><a class="btn line" href="products.html">商品・サービスの一覧を見る →</a><a class="btn line" href="selfcheck.html">かんたんセルフチェック →</a><a class="btn line" href="contact.html?kind=consult">どれに当てはまるか分からない方はご相談を →</a></div></div></section>`;

page('service.html', 'サービス｜課題から探す・商品サービスから探す', 'メディアブレインのサービスを「課題から探す」「商品・サービスから探す」「業種から探す」の3つの入口からご紹介します。営業・採用・コスト削減・DX・セキュリティ・オフィス環境まで、山梨の企業のお困りごとに。', svcHero() + svcFinder() + `
<section class="svai"><div class="wrap svr-in rv"><div><small>NEW ／ AI APP DEVELOPMENT</small><h2>AIを、現場の道具に。</h2><p>社内ナレッジ、問い合わせ・電話応対、文書・音声、営業・採用・マーケティング、画像認識・需要予測、RPA×AI、自社専用アプリまで${AI_DETAIL0.length + AI_MORE.length}のサービス。小さく試して、根づくまで伴走します。</p></div><a class="btn" href="ai-dev.html">AIアプリ開発を見る →</a></div></section>
<section class="svk-h"><div class="wrap"><div class="sh rv"><h2>Focus<small>いま、特に力を入れているコト</small></h2></div>
<div class="qchips rv">${kotos.map((k) => `<a href="#k-${k.id}"><b>${k.n}</b>${k.short}</a>`).join('')}</div></div></section>

${kotos.map((k, i) => `<section class="kz${i % 2 ? ' soft' : ''}" id="k-${k.id}"><div class="wrap kz-g">
${k.site ? `<a class="kz-n rv" href="${k.site}" aria-label="${k.n} ${k.en}（専用サイトを見る）"><b>${k.n}</b><span>${k.en}</span><em>専用サイト →</em></a>` : `<div class="kz-n rv"><b>${k.n}</b><span>${k.en}</span></div>`}
<div class="kz-b">
<h2 class="rv">${k.koto}</h2>
<div class="kz-c">
<div class="rv"><h4>こんなお悩みはありませんか</h4><ul class="pain">${k.pain.map((p) => `<li>${p}</li>`).join('')}</ul></div>
${k.img ? `<div class="kz-im rv"><img src="${A(k.img)}" alt="" loading="lazy"></div>` : k.vis ? `<div class="kz-im kz-vis rv" aria-hidden="true"><b>${k.vis[0]}</b><span>${k.vis[1]}</span></div>` : ''}</div>
${k.trend ? `<details class="kz-tr kz-trd rv"><summary><small>TREND ／ いま起きていること</small><h4>${k.trend[0]}</h4></summary><p>${k.trend[1]}</p></details>` : ''}
<div class="rv"><h4>私たちがつくるコト</h4><p class="how">${k.how}</p>
${k.formula ? `<div class="fml"><span>${k.formula[0]}</span><i>＝</i><span class="hl">${k.formula[1]}</span><i>×</i><span class="hl">${k.formula[2]}</span><i>×</i><span>${k.formula[3]}</span><small>AIテレアポで「数」を、GROWTH PLUS+で「率」を。両輪で売上は跳ねます。</small></div>` : ''}
${k.proof ? `<p class="proof">${k.proof}</p>` : ''}${k.feature ? gpBlock : ''}</div>
<div class="kz-f rv"><div class="first"><small>最初の一歩</small><b>${k.first}</b></div>
<div class="chips">${k.tags.map((t) => (TAG_PD[t] ? `<a href="products/${TAG_PD[t]}.html">${t}</a>` : `<span>${t}</span>`)).join('')}</div>
<a class="btn" href="contact.html?kind=${(CTA[k.id] || [])[1] || 'consult'}&amp;topic=${k.id}">${(CTA[k.id] || [])[0] || 'このコトを相談する'} →</a>${k.page ? `<a class="btn line" href="${k.page[0]}">${k.page[1]} →</a>` : ''}${k.page2 ? `<a class="btn line" href="${k.page2[0]}">${k.page2[1]} →</a>` : ''}</div>
</div></div></section>`).join('\n')}

${storyMark('toolbox', 3, 'Toolbox', '仕事の道具箱（MB STARLIGHT）')}
<section id="why-mb"><div class="wrap">${sh('Why mediaBRAIN', 'メディアブレインが選ばれる理由')}
<div class="quad" style="grid-template-columns:repeat(2,1fr)">${[
  ['1社で全部そろう', '複合機からAI開発、ホームページ制作、社内報、人財育成まで。業者ごとに頼み分けなくても、窓口ひとつで相談できます。'],
  ['自社で試したものを届ける', 'AI活用も、働きがいのある職場づくりも、ホームページのAI検索対策も、まず自社で実践しています。お届けするのは、自社で手応えのあった方法です。'],
  ['インナーとアウター、両方のブランディングを実践', '社員に理念を浸透させる取り組みと、社外へ会社の魅力を伝える取り組みを、自社で続けてきました。社内報、採用サイト、書籍の出版、受賞は、その積み重ねから生まれています。'],
  ['アウターブランディングを一気通貫で', 'ブランドの言葉づくりから、ホームページ、名刺・パンフレット、SNS、採用サイト、社内報まで社内で一貫して手がけます。どこで会社に触れても、同じ印象が伝わります。'],
  ['PESOの4つをつなげて動かす', '広告（Paid）、メディア掲載・受賞などの第三者評価（Earned）、SNSや口コミ（Shared）、ホームページ・オウンドメディア・社内報（Owned）。4つの経路をばらばらにせず、つながった発信として設計します。'],
  ['「人を大切にする経営」で評価されている', '「日本でいちばん大切にしたい会社」大賞 審査員特別賞を山梨県で初めて受賞。健康優良法人、ユースエール認定も受けています。'],
  ['代表が直接関わる', '倒産寸前からの立て直しを経験した代表・黒田啓彰（ダイヤモンド社から著書を出版）が、経営と組織づくりのご相談に直接関わります。'],
].map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h4>${h}</h4><p>${p}</p></div>`).join('')}</div></div></section>
${faqSec([
  ['OA機器の会社に、AI開発を頼んで大丈夫ですか？', '大丈夫です。メディアブレインはAI開発エンジニアを自社に置き、業務別・業種別にAIサービスを用意しています。複合機やネットワークなど社内のIT環境もあわせて扱うため、AIを入れて終わりにせず、いまの業務につなげられます。'],
  ['何から相談すればいいか分かりません。', '困りごとをそのままお話しください。人手不足、問い合わせが来ない、離職が多いなど、課題から一緒に整理し、OA・IT・Web・人財育成の中から合う手段をご提案します。'],
  ['ホームページを作ったあとも見てもらえますか？', 'はい。公開後もアクセス解析をもとに、改善のご提案と更新のお手伝いを続けます。'],
  ['ブランディングはどこまで任せられますか？', '理念や言葉づくりなど社内向けのインナーブランディングから、ホームページ・印刷物・SNS・採用サイト・社内報などの社外向けの発信まで、一貫してお任せいただけます。'],
  ['料金はどのくらいですか？', '内容や規模によって変わるため、ご相談のうえお見積りします。お気軽にお問い合わせください。'],
], ' class="soft"')}
<section class="band"><div class="wrap">
${sh('How we work', '進め方')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>診る（無償）</h4><p>まず現状を診断し、結果を数字と言葉でお返しします。売り込みは、その後です。</p></div>
<div class="rv"><b>02</b><h4>決める</h4><p>「どうなりたいか」から逆算して、必要な手段だけをご提案します。</p></div>
<div class="rv"><b>03</b><h4>やり切る</h4><p>導入して終わりにしません。「実行支援」と「現場関与」で、成果が出るまで伴走します。</p></div></div>
${ofStrip([[3, 'ご相談をうかがう打合せ', '60% 35%'], [5, '資料を見ながらの確認', '58% 40%'], [9, '電話での対応', '62% 45%']], 'cap on-dark')}</div></section>

<section class="svr"><div class="wrap svr-in rv"><div><small>RECRUIT</small><h2>お客様の課題を、<br>一緒に解決する仲間を募集しています。</h2><p>ここに並んだ課題の一つひとつに、現場で向き合うのが私たちの仕事です。</p></div><a class="btn" href="recruit.html">採用情報を見る →</a></div></section>

<section id="means"><div class="wrap">
${sh('Means', 'コトを支える、モノ・サービス一覧')}
<p class="lead rv" style="margin:-16px 0 32px">お客様のコトを実現するための「手段」として、取り扱う商品・サービスの一覧です。</p>
<div class="grid4">${services.map(([h, p, c, img, href]) => card(h, p, [c], img, href)).join('')}</div></div></section>`);

page('works.html', '導入実績｜山梨の企業・店舗の事例', 'OA機器、ICT、ホームページ、サイネージなどの導入事例。導入いただいた山梨の企業・店舗の取り組みを紹介します。', heroImg('works/shirane-nas-1-hero.jpg', 'Case Study', '導入実績（コトの実績）', 'お客さまとともに、パートナーシップの精神をもって取り組んだ事例をご紹介します。', 'スマートフォンを操作する有限会社シラネ精工様のスタッフ（COCORO NASの導入事例より）') + `
<section><div class="wrap">${sh('Case List', '導入事例一覧')}<div class="svq wk-f rv" id="wkf"><div class="svq-r"><span>業種</span><div>${[['', 'すべて'], ...INDS.filter(([id]) => cases.some((c) => (WORK_IND[c.slug] || []).includes(id))).map(([id, ja]) => [id, ja])].map(([id, ja], i) => `<button type="button" data-v="${id}"${i ? '' : ' aria-pressed="true"'}>${esc(ja)}</button>`).join('')}</div></div><p class="svq-n" aria-live="polite"><b>${cases.length}</b>件の導入実績</p></div>
<div class="grid3">${cases.map((c) => `<div class="wk-i" data-ind="${(WORK_IND[c.slug] || []).join(' ')}">${wcard(c, true)}</div>`).join('')}</div>
<div class="cat-sol rv"><b>業種ごとのお困りごと</b>${INDS.map(([id, ja]) => `<a href="${indHref(id)}">${esc(ja)}</a>`).join('')}</div>
<p class="note rv" style="margin-top:40px">掲載している内容は、取材当時のものです。</p></div></section>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', name: '導入実績（導入事例一覧）', numberOfItems: cases.length, itemListElement: cases.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE}works/${c.slug}.html` })) })}</script>`);

// ---------- works/<slug>.html（導入実績の詳細） ----------
const BIZ_NAME = { bp: ['business-bp.html', 'ビジネスパートナー（OA卸）'], am: ['business-am.html', 'オフィスコンサルティング（法人直販）'], it: ['business-it.html', 'デジタルソリューション（ICT）'], food: ['business-food.html', '飲食事業部'] };
const TOPIC_PAGE = { web: ['web.html', '売れるHP（ホームページ制作）'], place: ['service.html#k-place', '場づくり（サイネージ・ビッグパッド・空気清浄機）'], ict: ['service.html#k-ict', 'ICT・セキュリティ'], office: ['service.html#k-office', 'OA・複合機'] };
cases.forEach((c, i) => {
  const [l1, l2, l3] = c.labels || ['お客様について', '課題と導入の経緯', '導入後の効果'];
  const fig = (f) => (f ? `<figure><img src="${WK(f)}" alt="${esc(walt(c, c.imgs.indexOf(f)))}" loading="lazy"></figure>` : '');
  const others = cases.filter((x) => x !== c && x.biz.some((b) => c.biz.includes(b))).slice(0, 3);
  const nb = [cases[i - 1], cases[i + 1]];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: `${c.name}｜導入実績`, image: [SITE + WK(c.imgs[0])], mainEntityOfPage: `${SITE}works/${c.slug}.html`, about: [{ '@type': 'Thing', name: c.ind }, { '@type': 'Service', name: c.service }], author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン', logo: { '@type': 'ImageObject', url: `${SITE}assets/logo.png` } } });
  const cta = CTA[c.topic] || ['このコトを相談する', 'consult'];
  page(`works/${c.slug}.html`, `${c.name}（${c.service.split(/[（／＆]/)[0]}）｜導入実績`, esc(`${c.name}（${c.area}）の導入実績。目的: ${c.purpose}。導入: ${c.service}。`), `<div class="phero" data-en="Case Study"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="works.html">導入実績</a> / ${esc(c.name)}</div><div class="en-l">CASE STUDY${c.kind ? ` ／ ${c.kind}` : ''}</div><h1 style="font-size:clamp(26px,3.6vw,44px)">${esc(c.name)}</h1>
<p class="lead" style="margin-top:16px">${esc(c.catch)}</p><div class="chips" style="margin-top:16px;position:relative">${c.chips.map((x) => `<span>${x}</span>`).join('')}</div></div></div>
<div class="bz-wide rv"><img src="${WK(c.imgs[0])}" alt="${esc(walt(c, 0))}"></div>
<section><div class="wrap">
<dl class="co rv wk-dl"><dt>お客様</dt><dd>${esc(c.name)}</dd><dt>所在地</dt><dd>${c.area}</dd><dt>業種</dt><dd>${esc(c.ind)}</dd><dt>目的・課題</dt><dd>${esc(c.purpose)}</dd><dt>導入したもの</dt><dd>${esc(c.service)}</dd>${c.period ? `<dt>実施時期</dt><dd>${esc(c.period)}</dd>` : ''}${c.site ? `<dt>Webサイト</dt><dd><a href="${c.site[0]}" target="_blank" rel="noopener" style="color:var(--red);text-decoration:underline">${c.site[1]} ↗</a></dd>` : ''}</dl>
<article class="post" style="margin-top:64px">
<p class="wk-l">${l1}</p><h2>${esc(c.about[0])}</h2><p>${esc(c.about[1])}</p>${fig(c.imgs[1])}
<p class="wk-l">${l2}</p><h2>${esc(c.issue[0])}</h2><p>${esc(c.issue[1])}</p>${c.imgs[2] ? `<div class="wk-figs">${fig(c.imgs[2])}${fig(c.imgs[3])}</div>` : ''}
<p class="wk-l">${l3}</p><h2>${esc(c.result[0])}</h2><p>${esc(c.result[1])}</p>
${c.note ? `<p class="note">${c.note}</p>` : ''}<p class="note">掲載している内容は、取材当時のものです。</p>
</article>
<div class="post-cta"><p>同じようなお悩みはありませんか。まずはお気軽にご相談ください。</p><a class="btn" href="contact.html?kind=${cta[1]}&amp;topic=${c.topic}">${cta[0]} →</a>${TOPIC_PAGE[c.topic] ? `<a class="btn line" href="${TOPIC_PAGE[c.topic][0]}">${TOPIC_PAGE[c.topic][1]}</a>` : ''}${c.biz.map((b) => `<a class="btn line" href="${BIZ_NAME[b][0]}">${BIZ_NAME[b][1]}</a>`).join('')}</div>
${nextMark(`works/${c.slug}.html`)}
<nav class="pnav" aria-label="前後の事例">${nb[0] ? `<a href="works/${nb[0].slug}.html">← ${esc(nb[0].name)}</a>` : '<span></span>'}<a href="works.html">一覧へ</a>${nb[1] ? `<a href="works/${nb[1].slug}.html">${esc(nb[1].name)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>
${(WORK_IND[c.slug] || []).length ? `<section style="padding-block:32px"><div class="wrap"><div class="cat-sol rv" style="margin-top:0"><b>同じ業種のお困りごと</b>${WORK_IND[c.slug].map((id) => INDS.find((x) => x[0] === id)).filter(Boolean).map(([id, ja]) => `<a href="${indHref(id)}">${esc(ja)}</a>`).join('')}<a href="service.html#find">サービスを探す</a></div></div></section>` : ''}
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
// products は data/products.mjs にある
const PDN = Object.fromEntries(products.map((p) => [p.slug, p]));
// カテゴリと相互リンク（data/catalog.mjs）。ITEM: 商品・シャープ商品・自社サービスの slug → [リンク先, 名前, 説明]
const LUN = Object.fromEntries(lineup.map((p) => [p.slug, p]));
const SVN = Object.fromEntries(svcList.map((v) => [v.slug, v]));
const OIN = Object.fromEntries(officeItems.map((p) => [p.slug, p]));
const SOLN = Object.fromEntries(solutions.map((s) => [s.slug, s]));
const SCAT = Object.fromEntries(SCATS.map(([id, ja, en, d]) => [id, { id, ja, en, d }]));
// 課題の一覧を分野ごとの小見出しつきで出す（業種ページ・課題一覧の業種別で使う。件数が多いと字ばかりになるため）
const solGrouped = (ss) => `<div class="solg">${SCATS.map(([c, ja]) => { const xs = ss.filter((s) => s.cat === c); return xs.length ? `<div class="solg-c rv"><p class="svf-sg">${esc(ja)}<i>${xs.length}</i></p><ul class="ind-l">${xs.map((s) => `<li><a href="solutions/${s.slug}.html">${esc(s.title)}</a></li>`).join('')}</ul></div>` : ''; }).join('')}</div>`;
const ITEM = (s) => PDN[s] ? [`products/${s}.html`, PDN[s].name, PDN[s].catch.replace(/<[^>]+>/g, '')] : LUN[s] ? [`products/${s}.html`, LUN[s].name, LUN[s].desc] : OIN[s] ? [`products/${s}.html`, OIN[s].name, OIN[s].desc] : SVN[s] ? [SVN[s].href, SVN[s].name, SVN[s].desc] : null;
const solsFor = (slug) => solutions.filter((s) => s.means.includes(slug) || (SVN[slug] && (s.extra || []).some(([h]) => h === SVN[slug].href)));
const solLink = (s) => `<a href="solutions/${s.slug}.html" class="bz-link rv"><small class="sol-k">${esc(SCAT[s.cat]?.ja || '')}</small><b>${esc(s.title)}</b><span>${esc(s.lead)}</span><i>VIEW</i></a>`;
const itemLink = ([h, n, d], tag) => `<a href="${h}" class="bz-link rv">${tag ? `<small class="sol-k">${tag}</small>` : ''}<b>${esc(n)}</b><span>${esc(d)}</span><i>VIEW</i></a>`;
// 専門サイト（data/catalog.mjs の SITES）。カードは index の専門サイト欄（spx-）と同じ見た目
const SITE_IMG = (s) => (s.img.startsWith('sites/') ? s.img : s.img);
const siteHref = (h) => h.split('#')[0];
const isSite = (h) => SITES.some((s) => siteHref(s.href) === siteHref(h));
const sitesForSols = (slugs) => SITES.filter((s) => s.sols.some((x) => slugs.includes(x)));
const sitesForPcat = (id) => SITES.filter((s) => s.pcats.includes(id));
const siteCard = (s) => `<a href="${s.href}" class="spx-c rv"><span class="spx-im"><img src="${SITE_IMG(s)}" alt="" loading="lazy"></span><span class="spx-tx"><i>${s.en}</i><b>${esc(s.name)}</b><span>${esc(s.desc)}</span><em>専門サイトを見る →</em></span></a>`;
const siteSec = (ss, ja = '専門サイトで、もっと詳しく', cls = '') => ss.length ? `<section class="spx${cls}" id="site"><div class="wrap">${sh('Specialty Sites', ja)}<div class="spx-g spx-n${Math.min(ss.length, 4)}">${ss.map(siteCard).join('')}</div></div></section>` : '';
const kindTag = (slug, h) => (h && isSite(h) ? '専門サイト' : LUN[slug] ? 'SHARP' : PDN[slug] || OIN[slug] ? '取扱商品' : SVN[slug] ? 'メディアブレインのサービス' : '');
const solSec = (ss, ja = 'この商品で解決できる課題') => ss.length ? `<section><div class="wrap">${sh('Solutions', ja, 'solutions.html')}<div class="grid3">${ss.map(solLink).join('')}</div></div></section>` : '';
products.forEach((p) => {
  const rel = (p.cases || []).map((s) => cases.find((c) => c.slug === s)).filter(Boolean);
  const nw = (p.news || []).map((s) => newsList.find((n) => n.slug === s)).filter(Boolean);
  const kl = KOTO_LINK[p.koto];
  const btns = (cls = '') => p.cta.map(([t, k], i) => `<a class="btn${i ? ' line' : ''}${cls}" href="contact.html?kind=${k}&amp;topic=${p.koto}">${t} →</a>`).join('');
  const ld = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], ['取り扱い商品・サービス', SITE + 'products.html'], [p.name, `${SITE}products/${p.slug}.html`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }, { '@context': 'https://schema.org', '@type': 'Service', name: p.name, description: decEnt(`${p.catch}`.replace(/<[^>]+>/g, '')), url: `${SITE}products/${p.slug}.html`, areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }]);
  page(`products/${p.slug}.html`, `${p.name}｜取扱商品・サービス`, esc(`${p.name}。${p.catch} 山梨県甲府市のメディアブレイン。お見積り・資料請求はお気軽に。`), `<div class="phero" data-en="${p.en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="products.html">取り扱い商品・サービス</a> / ${esc(p.name)}</div><div class="en-l">${p.en.toUpperCase()}</div><h1>${esc(p.name)}</h1>${p.flag ? `<p class="pd-flag">${p.flag}</p>` : ''}<p class="lead" style="margin-top:16px">${p.catch}</p></div></div>
<section><div class="wrap split"><div class="im pd-im rv"><img src="${PD(p.img)}" alt="${esc(p.name)}"></div><div class="rv">${sh('About', '商品・サービスについて')}${p.lead.map((t) => `<p class="bz-p">${t}</p>`).join('')}
<div class="pd-cta" data-pos="hero">${btns()}</div>${CTA_NOTE}</div></div></section>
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
${sckBand('この商品で解決できることか迷ったら。当てはまるものを選ぶだけで、近い課題と解決の進め方がわかります。入力した内容は外部に送信されません。')}
${solSec(solsFor(p.slug))}
${siteSec(sitesForPcat((PCATS.find((c) => c.items.includes(p.slug)) || {}).id), 'あわせて見たい専門サイト', ' soft')}
${p.uses?.length ? `<section class="soft"><div class="wrap">${sh('Scenes', 'こんな場面に')}<div class="ind-sc">${p.uses.map(([h, d], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>` : ''}
${indFor(p.slug) ? `<section style="padding-block:32px 0"><div class="wrap">${indFor(p.slug)}</div></section>` : ''}
${faqSec(p.faq)}
<section class="soft"><div class="wrap">${sh('Related', '関連するサービス・商品', 'service.html')}
<div class="grid4"><a href="${kl[0]}" class="bz-link rv"><b>${kl[1]}</b><span>${kl[2]}</span><i>VIEW</i></a>${p.related.map((s) => PDN[s]).filter(Boolean).map((r) => `<a href="products/${r.slug}.html" class="bz-link rv"><b>${esc(r.name)}</b><span>${r.catch}</span><i>VIEW</i></a>`).join('')}</div></div></section>
${nw.length ? `<section><div class="wrap">${sh('News', '関連するお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''}
${todoBox(p.todo || [])}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>${esc(p.name)}のお見積り・資料請求は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p>${btns()}<a class="btn line" href="service.html#means">取扱商品の一覧へ</a></div>
<script type="application/ld+json">${ld}</script></div></section>`);
});

// ---------- products/<slug>.html（シャープ法人向け商品の簡易版。データは data/catalog.mjs の lineup。型番・価格・性能値は書かない） ----------
const PCAT_OF = (slug) => PCATS.find((c) => c.items.includes(slug));
const PCAT_TOPIC = { print: 'office', supply: 'office', ict: 'ict', device: 'ict', security: 'ict', ai: 'ai', meeting: 'place', display: 'place', env: 'place', energy: 'energy', web: 'web', people: 'sales', store: 'field', factory: 'field', health: 'field' };
const pdTopic = (p) => (p.koto && p.koto !== 'other' ? p.koto : PCAT_TOPIC[PCAT_OF(p.slug)?.id] || 'other');
const PL_BC = (c, n, u) => JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], ['取り扱い商品・サービス', SITE + 'products.html'], ...(n ? [[n, u]] : [])].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
// officeItems（data/office-items.mjs）はメーカーを問わない一般の商品。シャープの表記・公式リンクを出さない
[...lineup, ...officeItems].forEach((p) => {
  const sp = !!LUN[p.slug];
  const pc = PCAT_OF(p.slug);
  const own = solsFor(p.slug);
  const ss = own.length ? own : pc.sol.map((s) => SOLN[s]).filter(Boolean);
  const sib = pc.items.filter((x) => x !== p.slug).map(ITEM).filter(Boolean);
  const tp = pdTopic(p);
  const btns = `<a class="btn" href="contact.html?kind=quote&amp;topic=${tp}&amp;ref=${encodeURIComponent(p.name + "のお見積り")}">お見積り・導入のご相談 →</a><a class="btn line" href="contact.html?kind=docs&amp;topic=${tp}&amp;ref=${encodeURIComponent(p.name + "の資料")}">カタログ・資料を請求する →</a>`;
  const url = `${SITE}products/${p.slug}.html`;
  page(`products/${p.slug}.html`, `${p.name}${sp ? '（シャープ）' : ''}｜取り扱い商品・サービス`, esc(`${p.name}${sp ? '（シャープの法人向け商品）' : ''}。${p.desc} 山梨県甲府市のメディアブレインが、導入のご相談・お見積りを承ります。`), `<div class="phero" data-en="${p.en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="products.html">取り扱い商品・サービス</a> / <a href="products.html#pc-${pc.id}">${esc(pc.ja)}</a> / ${esc(p.name)}</div><div class="en-l">${p.en.toUpperCase()}</div><h1>${esc(p.name)}</h1>${sp ? '<p class="pd-flag">シャープの法人向け商品</p>' : ''}<p class="lead" style="margin-top:16px">${esc(p.desc)}</p></div></div>
<section><div class="wrap split" style="align-items:start"><div class="rv">${sh('About', '商品について')}
<p class="bz-p">${sp ? `メディアブレインでは、${esc(p.name)}を、シャープの法人向け商品として取り扱っています。機種・仕様・最新の情報は、シャープ公式サイトでご確認ください。` : `メディアブレインでは、${esc(p.name)}を取り扱っています。メーカーや機種は、使い方とご予算に合わせてご提案します。`}</p>
<p class="bz-p">導入の目的、ご予算、設置する場所や使う人数などをお聞きし、機種選びからお見積りまでご案内します。ほかの機器やサービスとあわせてのご相談もお受けします。</p>
${p.url ? `<div class="pd-lk"><a href="${p.url}" target="_blank" rel="noopener">${esc(p.name)}（${p.srcName}） ↗</a>${p.url2 ? `<a href="${p.url2[0]}" target="_blank" rel="noopener">${esc(p.url2[1])} ↗</a>` : ''}</div>` : ''}
<div class="pd-cta" data-pos="hero">${btns}</div>${CTA_NOTE}</div>
<div class="pd-for rv"><h3>こんな課題に</h3><ul class="pain">${ss.map((s) => `<li><a href="solutions/${s.slug}.html">${esc(s.title)}</a></li>`).join('')}</ul>
<dl class="co" style="margin-top:22px"><dt>窓口</dt><dd>${PD_WIN.oc}</dd><dt>電話</dt><dd><a href="tel:${TEL}">${TEL}</a></dd><dt>受付時間</dt><dd>月〜金 9:30〜18:00</dd></dl></div></div></section>
${p.uses?.length ? `<section class="soft"><div class="wrap">${sh('Scenes', 'こんな場面に')}<div class="ind-sc">${p.uses.map(([h, d], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>` : ''}
${indFor(p.slug) ? `<section style="padding-block:32px 0"><div class="wrap">${indFor(p.slug)}</div></section>` : ''}
${sckBand('この商品で解決できることか迷ったら。当てはまるものを選ぶだけで、近い課題と解決の進め方がわかります。入力した内容は外部に送信されません。')}
${solSec(ss, own.length ? 'この商品で解決できる課題' : 'この分野の課題')}
${faqSec(p.faq)}
${siteSec(sitesForPcat(pc.id), 'あわせて見たい専門サイト')}
<section class="soft"><div class="wrap">${sh('Related', `${pc.ja}の商品・サービス`, `products.html#pc-${pc.id}`)}
<div class="grid4">${pc.items.filter((x) => x !== p.slug).map((x) => [x, ITEM(x)]).filter(([, it]) => it).map(([x, it]) => itemLink(it, kindTag(x, it[0]))).join('')}</div></div></section>
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>価格は、機種・台数・ご契約の方式によって変わるため、掲載していません。${esc(p.name)}のお見積り・資料請求は、お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p>${btns}<a class="btn line" href="products.html">取り扱い商品・サービスの一覧へ</a></div>
<script type="application/ld+json">${JSON.stringify([JSON.parse(PL_BC(pc, p.name, url)), { '@context': 'https://schema.org', '@type': 'Service', name: p.name, description: p.desc, url, ...(sp ? { brand: { '@type': 'Brand', name: 'SHARP' } } : {}), areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }])}</script></div></section>`);
});

// ---------- products.html（取り扱い商品・サービスの一覧。カテゴリは data/catalog.mjs の PCATS） ----------
{
  const nItems = new Set(PCATS.flatMap((c) => c.items)).size;
  const tagOf = (s) => kindTag(s, ITEM(s)?.[0]);
  page('products.html', '取り扱い商品・サービス｜複合機・ICT・シャープ法人向け商品', `複合機・プリンター、パソコン・電話、セキュリティ、会議・DX、サイネージ、店舗・流通、製造・物流、空調・オフィス環境、ヘルスケア、エネルギー、Web・ブランディング、営業・人材育成まで。メディアブレインの取り扱い商品・サービス${nItems}点を${PCATS.length}のカテゴリでご紹介します。`, bigHero('PRODUCTS', '商品・サービス<br>から探す', `OA機器やICTから、シャープの法人向け商品、ホームページ・人と組織づくりのサービスまで。${PCATS.length}のカテゴリに分けてご紹介します。`, 'jp-meeting.jpg', [['service.html#find-issue', 'BY ISSUE', '課題から探す', solutions.length], ['solutions.html#industry-top', 'BY INDUSTRY', '業種から探す', INDS.length]]) + `
<section style="padding-block:40px 0"><div class="wrap"><div class="cat-sol rv"><b>ほかの探し方</b><a href="service.html#find-issue">課題から探す</a>${INDS.map(([id, ja]) => `<a href="${indHref(id)}">${esc(ja)}</a>`).join('')}</div></div></section>
<section class="brc-sec"><div class="wrap"><figure class="brc rv"><a href="assets/brochure-products-2400.webp" target="_blank" rel="noopener"><img src="assets/brochure-products-1200.webp" srcset="assets/brochure-products-1200.webp 1200w, assets/brochure-products-2400.webp 2400w" sizes="(max-width:1200px) 100vw, 1200px" alt="メディアブレインの取り扱い商品（Products Handled）。働くをデザインする（オフィス家具）、コミュニケーションを変える（会議・サイネージ）、ビジネスの連続性を確保する（セキュリティ）、コミュニケーションをサポートする（電話）、会社の未来をデザインする（印刷物・ホームページ）、ビジネスを創り出す（パソコン・NAS）、もっとスマートにつながる（複合機・プリンター）をオフィスのイラストで紹介した図" loading="lazy" width="2400" height="1707"></a><figcaption>オフィスまるごと、ひとつの窓口で。メディアブレインの取り扱い商品。<small>（会社案内より・クリックで拡大）</small></figcaption></figure></div></section>
<section><div class="wrap"><nav class="cat-nav rv" aria-label="カテゴリ">${PCATS.map((c) => `<a href="products.html#pc-${c.id}"><small>${c.en}</small>${esc(c.ja)}<i>${c.items.length}</i></a>`).join('')}</nav>
${PCATS.map((c) => { const big = c.items.filter((s) => PDN[s]); const sh0 = sitesForPcat(c.id).map((x) => siteHref(x.href)); const sm = c.items.filter((s) => !PDN[s] && !(SVN[s] && sh0.includes(siteHref(SVN[s].href)))); return `<div class="cat-sec" id="pc-${c.id}">${STK(...(PCAT_IMG[c.id] || [])) ? `<div class="ag-ban rv"><img src="assets/stock/${STK(...PCAT_IMG[c.id])}" alt="" loading="lazy"><h3><small>${c.en}</small>${esc(c.ja)}</h3></div>` : `<div class="sh rv"><h2>${c.en}<small>${esc(c.ja)}</small></h2></div>`}<p class="cat-lead rv">${esc(c.lead)}</p>
${big.length ? `<div class="grid4">${big.map((s) => { const p = PDN[s]; return card(esc(p.name), p.catch, [esc(p.en)], PD(p.img).replace(/^assets\//, ''), `products/${p.slug}.html`); }).join('')}</div>` : ''}
${c.id === 'ai' ? `<div class="grid4">${sm.filter((x) => !x.startsWith('ai-')).map((x) => itemLink(ITEM(x), tagOf(x))).join('')}</div>${AI_GROUP.map(([g, ja, en]) => { const gi = sm.filter((x) => x.startsWith('ai-') && AI_GRP_OF(x) === g); return gi.length ? `<h3 class="ag-h rv" style="margin-top:32px"><small>${en}</small>${esc(ja)}</h3><div class="grid4">${gi.map((x) => itemLink(ITEM(x), tagOf(x))).join('')}</div>` : ''; }).join('')}` : (sm.length ? `<div class="grid4"${big.length ? ' style="margin-top:20px"' : ''}>${sm.map((s) => itemLink(ITEM(s), tagOf(s))).join('')}</div>` : '')}
${sitesForPcat(c.id).length ? `<div class="spx-g spx-mini">${sitesForPcat(c.id).map(siteCard).join('')}</div>` : ''}
${c.guide?.length ? `<div class="pguide rv"><h3><small>HOW TO CHOOSE</small>選ぶときに確認したいこと</h3><ol>${c.guide.map(([h, d]) => `<li><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join('')}</ol></div>` : ''}
<div class="cat-sol rv"><b>この分野の課題</b>${c.sol.map((s) => SOLN[s]).filter(Boolean).map((s) => `<a href="solutions/${s.slug}.html">${esc(s.title)}</a>`).join('')}</div></div>`; }).join('')}
<p class="note rv" style="margin-top:40px">シャープの法人向け商品は、ここに載せていないものも含めて取り扱っています。各商品の説明はシャープ公式サイトの情報をもとにしています。機種・仕様・最新の情報は <a href="https://jp.sharp/business/products/" target="_blank" rel="noopener">シャープ 法人向け製品情報一覧 ↗</a> でご確認ください。価格はすべてお見積りです。</p>
<p class="rv" style="margin-top:24px"><a class="btn line" href="solutions.html">課題から探す →</a> <a class="btn line" href="service.html">サービス一覧へ</a></p></div></section>
<script type="application/ld+json">${PL_BC()}</script>`);
}

// ご販売店様向けのページ。卸売の中身（取扱品・強み・取引先）も business-bp.html からここへ集め、販売店様はこの1ページで完結させる。
const BP = bizPages.find((b) => b.id === 'bp');
page('partner.html', 'ご販売店様へ｜お取引のご案内', '全国のOAディーラー様・販売店様向け。メディアブレイン ビジネスパートナーグループとのお取引の流れと窓口のご案内。', heroImg('./biz-bp-1200.jpg', 'Business Partner', 'ご販売店様へ', '全国のOAディーラー様・販売店様との、お取引のご案内です。オフィス機器・消耗品に加えて、メディアブレインのあらゆるサービスをお取り扱いいただけます。') + `
<section class="bzp-msg"><div class="wrap rv"><p class="bzp-lead">${esc(bizPlus.bp.msg[0])}</p><p>${esc(bizPlus.bp.msg[1])}</p><div class="tl-cta"><a class="btn" href="#lineup">展開いただけるサービスを見る →</a><a class="btn line" href="contact.html?kind=partner&amp;topic=office">お取り扱いを相談する →</a></div></div></section>
<section class="soft"><div class="wrap">${sh('What we do', '卸売でお取り扱いできる商品')}<p class="bz-p rv" style="max-width:860px">${BP.lead[1]}</p><div class="bz-offers">${BP.offers.map(([h, p]) => `<div class="bz-of rv"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Strength', '私たちの強み')}<div class="bz-st">${BP.strengths.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
${BP.extra.replace(/<h3 class="bz-h">法人営業窓口[\s\S]*?<\/p>/, '')}
${dealerSec()}
<section class="soft"><div class="wrap">${sh('Value', '販売店様にとってのメリット')}<div class="ind-sc">${bizPlus.bp.merits.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section><div class="wrap split"><div class="im rv"><img src="${BZ('bp-team.jpg')}" alt="ビジネスパートナーグループのメンバー" loading="lazy" style="aspect-ratio:1"></div><div class="rv">${sh('Flow', 'お取引の流れ')}
<p class="bz-p">お客様ごとに専属のチームを組み、ご依頼ごとに専属のスタッフが営業と連携して、納品完了までサポートします。</p>
<ol class="flow">${['お見積りのご依頼', '在庫の確認', '商品の確保', '発送日の確定', '納品日のご連絡・納品'].map((t, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b>${t}</li>`).join('')}</ol>
<div class="gp-cta" style="margin-top:28px"><a class="btn" href="contact.html?kind=partner&amp;topic=office">お取引・お見積りを相談する →</a></div></div></div></section>
<section class="soft"><div class="wrap">${sh('Contact', 'ビジネスパートナーグループ 法人営業窓口')}
<dl class="co rv"><dt>山梨本社</dt><dd>〒400-0046 山梨県甲府市下石田2-14-8</dd><dt>TEL / FAX</dt><dd>TEL <a href="tel:${TEL}">${TEL}</a>／FAX 055-268-2961</dd><dt>物流センター</dt><dd>山梨県南アルプス市桃園1717-1</dd><dt>受付時間</dt><dd>月〜金 9:30〜18:00（土日祝日・年末年始・夏期休暇を除く）</dd></dl></div></section>
${(() => { const nw = newsList.filter((p) => /休業|休暇|遅延/.test(p.title)).slice(0, 4); return nw.length ? `<section><div class="wrap">${sh('Notice', '休業・納期のお知らせ', 'news.html')}<div class="ncards">${nw.map(ncard).join('')}</div></div></section>` : ''; })()}
<section class="soft"><div class="wrap">${sh('Group', 'グループ会社', 'group.html')}<div class="grp-g">${GROUP_COS.map(grpCard).join('')}
</div></div></section>`);

// ---------- book (content from the book LP sites/book and news posts; on sale since 2026-05-12) ----------
{
  const AMZ = 'https://www.amazon.co.jp/dp/4478123098/';
  const BT = '「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた';
  const bookNews = newsList.filter((p) => /書籍|著書|講演/.test(p.title + (p.tags || []).join())).slice(0, 6);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Book', name: BT, author: { '@type': 'Person', name: '黒田 啓彰', jobTitle: '代表取締役社長', worksFor: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }, publisher: { '@type': 'Organization', name: 'ダイヤモンド社' }, isbn: '978-4-478-12309-6', datePublished: '2026-05-12', inLanguage: 'ja', image: SITE + 'assets/book-cover.webp', url: SITE + 'book.html', offers: { '@type': 'Offer', price: '1760', priceCurrency: 'JPY', availability: 'https://schema.org/InStock', url: AMZ } });
  page('book.html', `書籍『${BT}』絶賛発売中`, `メディアブレイン代表・黒田啓彰の著書（ダイヤモンド社）。倒産寸前・不治の病からの再起と、週休3日・離職率ほぼゼロの職場づくりを語る一冊。絶賛発売中。`, `
<div class="bkh"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / 書籍のご案内</div>
<div class="bkh-g"><div><span class="tag">絶賛発売中！</span>
<h1>「人生」も「会社」も<br>一度ぜんぶ失ったから<br><span>ズバ抜けて</span>働きがいのある<br>職場を作ってみた</h1>
<p class="lead">信頼度マイナス200%からのリスタート。<br>どん底を経験したからこそ語れる、本物の職場改革。</p>
<p class="meta">著：黒田 啓彰（株式会社メディアブレイン 代表取締役社長）／ダイヤモンド社／2026年5月12日発売</p>
<div class="btns"><a class="btn white" href="${AMZ}" target="_blank" rel="noopener">Amazonで購入する ↗</a><a class="btn line-w" href="#info">書籍情報を見る</a></div></div>
<div class="bkh-c"><img src="${A('book-cover.webp')}" alt="書籍『${BT}』の表紙" width="640" height="925"></div></div></div></div>

<section><div class="wrap">${sh('Reaction', '発売後の反響')}
<div class="bk-aw rv"><a href="news/2026-06-rogetsudo-ranking-2.html"><small>RANKING</small><b>朗月堂書店 週間ランキング<br>2週連続 第1位</b><span>2026年6月</span></a>
<a href="news/2026-08-nikkei-top-leader.html"><small>MEDIA</small><b>『日経トップリーダー』7月号<br>書籍紹介コーナーで紹介</b><span>2026年8月掲載のお知らせ</span></a>
<a href="news/2026-09-diamond-keieisha-club.html"><small>MEDIA</small><b>ダイヤモンド経営者倶楽部で<br>著書と共に紹介</b><span>2026年9月</span></a>
<a href="news/2026-08-saposute-lecture.html"><small>LECTURE</small><b>本の内容をもとに<br>講演会に登壇</b><span>やまなし若者サポートステーション（2026年8月）</span></a></div></div></section>

<section class="bk-story"><div class="wrap">${sh('Story', 'あらすじ')}
<div class="bk-lines rv"><p>10期連続黒字。順調だった会社経営は、ある時を境に崩れていきました。</p>
<p>業績は急落し、信頼は失われ、気づけば会社は<em>倒産寸前</em>。</p>
<p>何をやってもうまくいかない。社員も離れ、すべてが崩れていく中で、追い打ちをかけるように<em>不治の病</em>が見つかり、緊急入院。</p>
<p class="q">「人生も、会社も、もう終わった」</p>
<p>そう思ったとき、ある人の<em>たった一言</em>がすべてを変えました。</p>
<p>そこから始まったのは、経営の立て直しではなく、「人」と向き合う挑戦。試行錯誤の末にたどり着いたのは、<em>離職率ほぼゼロ、週休3日でも成長する</em>「働きがいのある職場」という新しい形でした。</p></div></div></section>

<section><div class="wrap">${sh("Author's Story", '著者が歩んだ、どん底からの復活の軌跡')}
<ol class="bk-ph rv">${[['10期連続黒字', '業績も信頼も順調。経営者として自信にあふれていた。'], ['失敗の連続、倒産危機', '銀行からの催促が毎日続き、社員からの信頼は「マイナス200%」に。'], ['不治の病、緊急入院', '「すべて終わった」と覚悟したとき、ある言葉が価値観を変えた。'], ['「人を大切にする経営」へ', '経営の軸を利益から人へ。職場改革を始める。'], ['審査員特別賞を受賞', '2025年3月、「日本でいちばん大切にしたい会社」大賞 審査員特別賞を受賞。業績も黒字を続けている。']].map(([b, p], i) => `<li><small>PHASE ${String(i + 1).padStart(2, '0')}</small><b>${b}</b><p>${p}</p></li>`).join('')}</ol>
<p class="bk-quote rv">すべてを失ったからこそ、わかったことがある。<br>本当の経営とは、人を幸せにすることだ。</p></div></section>

<section class="soft"><div class="wrap">${sh('Your Pain Points', 'こんな悩みを抱えていませんか')}
<ul class="bk-pain rv">${['優秀な社員ほど辞めていき、採用コストが膨らむ一方だ', '社員が「やらされ感」で動いていて、自分から動いてくれない', '経営者として孤立し、組織の信頼を失ってきた', '働き方改革を掲げても、現場がついてこない', '残業や休日出勤が当たり前の文化から抜け出せない', '業績は保てても、職場の活気がなくなってきた'].map((t) => `<li>${t}</li>`).join('')}</ul></div></section>

<section><div class="wrap">${sh("What You'll Learn", 'この本でわかる、3つのこと')}
<ol class="bk-learn rv">${[['倒産寸前からの「信頼」の再構築', '社員・銀行・取引先の信頼をゼロから作り直した、著者の実際の行動を公開。信頼は、つくり直せる。'], ['週休3日・離職率ほぼゼロの職場づくり', '制度だけでは職場は変わらない。文化と環境をどう変えたかを、具体的な施策と失敗も含めて紹介。'], ['「人を大切にする」ことが業績につながる理由', '気持ちの話ではなく、経営の数字として説明できる「人を幸せにする経営」の考え方。経営者・管理職が今日から使える。']].map(([b, p], i) => `<li><i>0${i + 1}</i><b>${b}</b><p>${p}</p></li>`).join('')}</ol></div></section>

<section class="soft"><div class="wrap">${sh('In Practice', '本に書いた取り組みは、いまもメディアブレインで続いています')}
<ul class="bk-do rv">${[['WORK STYLE', '週休3日制度'], ['CAREER', '副業・兼業OK'], ['HOLIDAY', '年間休日140日以上'], ['RETENTION', '離職率ほぼゼロ']].map(([s, b]) => `<li><small>${s}</small>${b}</li>`).join('')}</ul>
<p class="bk-note">※離職率・休日などの数字は、2025年3月「日本でいちばん大切にしたい会社」大賞 審査員特別賞 受賞時のものです。</p>
<div class="btns rv" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:28px"><a class="btn" href="recruit.html">この会社で働く（採用情報）→</a><a class="btn line" href="vision.html">経営理念を見る</a></div></div></section>

<section><div class="wrap">${sh('Recommended For', 'こんな方に読んでほしい')}
<ul class="bk-who rv">${[['経', '中小企業の経営者', '社員との信頼関係を作り直したい'], ['人', '人事・採用の担当者', '離職を減らす取り組みを探している'], ['管', '管理職・マネージャー', 'チームの働きがいを高めたい'], ['起', '起業家・創業者', '最初から良い組織文化をつくりたい'], ['再', '会社を立て直している経営者', 'どん底から立ち上がる方法を知りたい'], ['迷', '人生に迷いを感じている方', '何かを失ってから、どう立ち上がるかを知りたい']].map(([i, b, s]) => `<li><i>${i}</i><div><b>${b}</b><span>${s}</span></div></li>`).join('')}</ul></div></section>

<section class="soft" id="info"><div class="wrap split"><div class="im rv"><img src="${A('book-cover.webp')}" alt="" loading="lazy" width="640" height="925" style="max-width:320px;margin-inline:auto;box-shadow:0 16px 40px rgba(0,0,0,.18)"></div><div class="rv">${sh('Book Information', '書籍情報')}
<dl class="co"><dt>書名</dt><dd>${BT}</dd><dt>著者</dt><dd>黒田 啓彰</dd><dt>出版社</dt><dd>ダイヤモンド社</dd><dt>発売日</dt><dd>2026年5月12日（絶賛発売中）</dd><dt>定価</dt><dd>1,760円（税込）</dd><dt>ISBN</dt><dd>978-4-478-12309-6</dd></dl>
<div class="btns" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:28px"><a class="btn" href="${AMZ}" target="_blank" rel="noopener">Amazonで購入する ↗</a></div>
<p class="bk-note">紀伊國屋書店・有隣堂をはじめ、全国の書店でも販売中です。</p></div></div></section>

<section><div class="wrap bk-au"><div class="rv"><img src="${A('ceo-green-1.jpg')}" alt="著者 黒田啓彰" loading="lazy" width="900" height="1020"></div><div class="rv">${sh('About The Author', '著者紹介')}
<b>黒田 啓彰</b><small>株式会社メディアブレイン 代表取締役社長</small>
<p>10期連続黒字を達成したのち、経営の失敗で倒産の危機に直面。銀行からの毎日の催促、社員からの信頼の喪失、さらに不治の病による緊急入院を経験し、すべてを失う寸前まで追い込まれる。そこで出会ったある言葉をきっかけに、「人を大切にする経営」へと大きく舵を切る。離職率ほぼゼロ・週休3日・副業兼業OKを実現しながら業績も回復し、2025年3月に「日本でいちばん大切にしたい会社」大賞 審査員特別賞を受賞。</p>
<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px"><a class="btn line" href="company.html">会社概要</a><a class="btn line" href="e1000.html">ENTREPRENEURSHIP 1000</a></div></div></div></section>

${bookNews.length ? `<section class="soft"><div class="wrap">${sh('News', '書籍に関するお知らせ', 'news.html')}<div class="ncards">${bookNews.map(ncard).join('')}</div></div></section>` : ''}

<section><div class="wrap" style="text-align:center">${sh('Get Your Copy', '「働きがい」は制度ではなく、経営者の覚悟から生まれる。')}
<p class="rv">すべてを失った著者だからこそ語れる、立て直しの考え方と実践をまとめました。</p>
<div class="rv" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:28px"><a class="btn" href="${AMZ}" target="_blank" rel="noopener">Amazonで購入する ↗</a><a class="btn line" href="sites/book/index.html">書籍特設サイトを見る</a></div></div></section>
<script type="application/ld+json">${ld}</script>`);
}

// ---------- MBグループ（group.html） ----------
{
  const fieldOf = (id) => GROUP_FIELDS.find((f) => f[0] === GROUP_BIZ.find((z) => z[4] === id)[3]);
  const coCard = (c, i) => { const brands = GROUP_BIZ.filter((z) => z[4] === c.id && z[0] !== c.name); const ext = /^https?:/.test(c.href || '');
    return `<article id="${c.id}" class="grp-k rv">${c.img ? `<div class="grp-k-im"><img src="${c.img[0]}" alt="${c.img[1]}" loading="lazy"></div>` : `<div class="grp-k-im ill"><img src="${GRP_ILL(c.id)}" alt="" loading="lazy" width="600" height="600"><span>${c.en}</span></div>`}<div class="grp-k-tx"><div class="grp-k-m"><i>${String(i + 1).padStart(2, '0')}</i><small>${fieldOf(c.id)[2]}</small></div><h3>${c.name}</h3><p class="grp-k-d">${c.desc}</p>${c.more ? `<p>${c.more}</p>` : ''}${brands.length ? `<ul class="grp-k-b">${brands.map(([n, , h]) => `<li>${h ? `<a href="${h}"${extA(h)}>${n}</a>` : n}</li>`).join('')}</ul>` : ''}${c.href ? `<a class="grp-k-l" href="${c.href}"${extA(c.href)}>${ext ? c.href.replace(/^https?:\/\//, '').replace(/\/$/, '') + ' ↗' : (c.link || 'VIEW') + ' →'}</a>` : ''}</div></article>`; };
  page('group.html', 'MBグループ｜グループ会社9社と12事業', 'メディアブレインのグループ会社9社。メディアブレイン、山紫堂、メディコス、奥田商会、オークフィールド、タスクライズ、メディアブレインアグリエール、センヨフーズ、メディアブレインユナイテッドアカデミー。グループ会社とメディアブレインの事業をあわせて12事業です。', `
<section class="grp-fv"><div class="grp-fv-im">${ofi(11, 'メディアブレインの社員', '50% 35%', '100vw', false)}</div><div class="wrap"><div class="grp-fv-tx"><div class="crumb"><a href="index.html">HOME</a> / MBグループ</div><div class="en-l">MB GROUP</div><h1>MBグループ</h1><p>モノを売る会社ではなく、お客様のコトを起こす会社として。グループ会社とメディアブレインの事業をあわせて12事業で、挑戦する人と地域を支えます。</p></div></div></section>
<section><div class="wrap grp-cc"><div class="rv"><div class="en-l">Concept</div><h2>モノを売る会社から、<br><em>コトを起こす会社</em>へ。</h2></div><div class="rv"><p class="lead">メディアブレインは「しあわせの好循環スパイラル」を理念に掲げ、OA機器・ICTの総合商社として、お客様や地域とともに歩んできました。グループ会社とメディアブレインの事業をあわせて12事業で、挑戦する人と地域を支えます。</p>
<dl class="grp-n"><div><dt>グループ会社</dt><dd>${GROUP_COS.length}<small>社</small></dd></div><div><dt>事業</dt><dd>${GROUP_BIZ.length}<small>事業</small></dd></div><div><dt>分野</dt><dd>${GROUP_FIELDS.length}<small>分野</small></dd></div></dl>
<ul class="grp-tags">${GROUP_FIELDS.map(([id, , ja]) => `<li><a href="#f-${id}">${ja}</a></li>`).join('')}</ul></div></div></section>
<section class="soft" id="companies"><div class="wrap">${sh('Group Companies', 'グループ会社 9社')}
<div class="grp-ks">${GROUP_COS.map(coCard).join('')}</div></div></section>
<section id="fields"><div class="wrap">${sh('Fields', '分野ごとの事業（12事業）')}
${GROUP_FIELDS.map(([id, en, ja, photos]) => `<div class="grp-f rv" id="f-${id}"><div class="grp-f-h"><small>${en}</small><h3>${ja}</h3></div><div class="grp-f-b">${photos ? `<div class="grp-f-ph">${photos.map(([f, alt]) => `<figure><img src="${f}" alt="${alt}" loading="lazy"><figcaption>${alt}</figcaption></figure>`).join('')}</div>` : ''}<div class="grp-f-l">${GROUP_BIZ.filter((z) => z[3] === id).map(bizLink).join('')}</div></div></div>`).join('')}</div></section>
<section class="soft"><div class="wrap">${sh('mediaBRAIN', 'メディアブレインの事業', 'business.html')}${tiles}
<p class="more-l"><a href="business.html">メディアブレインの事業案内を見る →</a></p></div></section>`);
}

page('company.html', '会社概要', '山梨県甲府市下石田に本社を置く株式会社メディアブレインの会社概要。代表者、設立2008年、事業内容、2025健康優良法人認定、グループ会社を掲載。', heroImg('./company-team2.jpg', 'Company', '会社概要', '') + `<section style="padding-block:40px 0"><div class="wrap"><div class="qchips rv">${[['vision.html', 'ビジョン'], ['group.html', 'MBグループ'], ['business.html', '事業案内'], ['e1000.html', 'ENTRE 1000'], ['jindo.html', '人道（代表のブログ）'], ['partner.html', 'ご販売店様へ']].map(([h, t], i) => `<a href="${h}"><b>${String(i + 1).padStart(2, '0')}</b>${t}</a>`).join('')}</div></div></section>` + vtrioSec + `
<section><div class="wrap">${sh('Profile', '会社情報')}<dl class="co rv">
<dt>会社名</dt><dd>株式会社メディアブレイン（mediaBRAIN）</dd>
<dt>所在地</dt><dd>〒400-0046 山梨県甲府市下石田2-14-8</dd>
<dt>TEL</dt><dd>${TEL}</dd>
<dt>代表者</dt><dd>代表取締役社長　黒田 啓彰</dd>
<dt>役員</dt><dd>取締役　黒田 幸夫<br>執行役員　深澤 のぞみ<br>執行役員　井出 雄也<br>執行役員　二宮 元気</dd>
<dt>設立</dt><dd>2008年5月12日</dd>
<dt>資本金</dt><dd>3,000万円（単体）</dd>
<dt>社員数</dt><dd>45名（連結80名）</dd>
<dt>事業内容</dt><dd>オフィスソリューション・オフィスコンサルティング・AI開発・ICTソリューション・デジタルサービス・飲食事業</dd>
<dt>物流センター</dt><dd>山梨県南アルプス市桃園1717-1</dd>
<dt>認定</dt><dd>2025 健康優良法人／パートナーシップ構築宣言／ユースエール認定</dd>
<dt>受賞</dt><dd>第15回 日本でいちばん大切にしたい会社大賞 審査員特別賞（<a href="awards.html">受賞歴・メディア掲載・登壇の一覧</a>）</dd>
<dt>グループ会社</dt><dd>${GROUP_COS.filter((c) => c.id !== 'mediabrain').map((c) => c.name).join('、')}（<a href="group.html">MBグループ</a>）</dd></dl></div></section>
<section class="soft" id="history"><div class="wrap">${sh('History', '沿革')}
<ol class="co-hist rv">${[
  // 出典: 現行サイトの沿革（media-b.com/outline/）。2025年以降は新HPのお知らせ
  ['2008', '5月', '山梨県中巨摩郡昭和町に株式会社メディアブレインを設立。トナーカートリッジのベンダー事業から始める'],
  ['2010', '7月', '本社を昭和町清水新居に移転。山梨県内の一般企業向けに小売販売を始める'],
  ['2013', '4月', '物流センターを甲府市国母に移転'],
  ['2013', '10月', '東京支店を東京都千代田区に開設'],
  ['2016', '11月', 'M&Aにより株式会社山紫堂（甲府市）を完全子会社化。教育図書・教材の事業が加わる'],
  ['2017', '3月', 'メディアブレインフットボールアカデミーを開校'],
  ['2017', '7月', '本社を甲府市下石田（現在地）に移転。東京支店を千代田区外神田に移転'],
  ['2017', '8月', '甲府市小瀬町にDr.関塾 小瀬校を開校。サッカークラブチーム「エアフォルク山梨」を設立'],
  ['2018', '1月', 'フットボールアカデミー長野ブランチを開設。「エアフォルク長野」を長野県佐久市に設立'],
  ['2018', '2月', 'スポーツ・人財育成・地域創生のため、一般社団法人メディアブレインユナイテッドアカデミーを設立'],
  ['2018', '3月', '初の書籍『全感謝の教科書～毎日が楽しくなるオールサンクスの心～』を出版。幼児・低学年向けスポーツ教室「忍者ナイン」を開校'],
  ['2018', '4月', '名古屋支店を愛知県名古屋市に開設'],
  ['2018', '5月', 'ドイツ・ブンデスリーガのFCシャルケ04とパートナー契約を結ぶ'],
  ['2019', '6月', 'スポーツ・健康事業の株式会社メディコスを設立。物流センターを南アルプス市桃園に移転'],
  ['2022', '7月', 'グループ会社 株式会社タスクライズを設立'],
  ['2023', '3月', '合同会社センヨフーズを設立'],
  ['2024', '', 'M&Aにより株式会社奥田商会（東京都新宿区・1931年創業）、オークフィールド株式会社（東京都世田谷区）を完全子会社化'],
  ['2024', '11月', '資本金を3,000万円に増資'],
  ['2025', '1月', '焼肉店「肉処 千与」と、キッチンカー「肉処 千代」を始める'],
  ['2025', '3月', '第15回「日本でいちばん大切にしたい会社」大賞 審査員特別賞を受賞（山梨県で初めて）'],
  ['2025', '', '健康優良法人に認定'],
  ['2025', '8月', 'ユースエール認定企業に認定（山梨県で14番目）'],
  ['2025', '12月', 'Marimo Café & Dining（笛吹市石和町）がグループに加わる'],
  ['2026', '4月', '山梨県の飲食店向けの集客・ブランディング支援サービス「Growth Lab」を公開'],
  ['2026', '5月', '創立18周年。代表・黒田啓彰の著書をダイヤモンド社から発売'],
].map(([y, m, t]) => `<li><b>${y}</b><span>${m}</span><p>${t}</p></li>`).join('')}</ol></div></section>
<section class="soft" id="access"><div class="wrap">${sh('Access', 'アクセス')}<div class="acc rv"><div><h3>本社</h3><p>〒400-0046<br>山梨県甲府市下石田2-14-8</p><p>TEL <a href="tel:${TEL}">${TEL}</a>（FAX 055-268-2961）<br>受付時間 月〜金 9:30〜18:00</p><a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=%E5%B1%B1%E6%A2%A8%E7%9C%8C%E7%94%B2%E5%BA%9C%E5%B8%82%E4%B8%8B%E7%9F%B3%E7%94%B02-14-8" target="_blank" rel="noopener">Googleマップで見る ↗</a></div><div><h3>物流センター</h3><p>山梨県南アルプス市桃園1717-1</p><a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=%E5%B1%B1%E6%A2%A8%E7%9C%8C%E5%8D%97%E3%82%A2%E3%83%AB%E3%83%97%E3%82%B9%E5%B8%82%E6%A1%83%E5%9C%921717-1" target="_blank" rel="noopener">Googleマップで見る ↗</a></div></div></div></section>
<section><div class="wrap">${sh('Explore', 'メディアブレインを知る')}<div class="ix3 rv" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><a href="vision.html"><small>VISION</small><b>経営理念・ビジョン</b><span>しあわせの好循環スパイラル</span></a><a href="business.html"><small>BUSINESS</small><b>事業案内</b><span>グループとあわせた12事業</span></a><a href="service.html"><small>SERVICE</small><b>サービス</b><span>課題・商品・業種から探す</span></a><a href="works.html"><small>CASE STUDY</small><b>導入実績</b><span>山梨の企業・店舗の事例</span></a><a href="group.html"><small>GROUP</small><b>MBグループ</b><span>グループ会社のご紹介</span></a><a href="recruit.html"><small>RECRUIT</small><b>採用情報</b><span>一緒に挑戦する仲間を募集中</span></a></div></div></section>`);

page('news.html', 'お知らせ', 'お知らせ・プレスリリース・メディア掲載。', heroImg('office-2026/news-hero-1600.webp', 'News', 'お知らせ', '') + `
<section><div class="wrap"><div class="tabs">${['ALL', 'お知らせ', 'プレスリリース', 'メディア掲載'].map((t, i) => `<button data-f="${t}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
<div class="ncards">${newsList.map(ncard).join('')}</div></div></section>`);

// 受賞歴・メディア掲載・登壇の一覧（2026-12-11 追加）。受賞・認定は下の AWARDS、掲載・登壇はお知らせ（newsPosts）から自動で拾う
// 年月は各お知らせ・認定証・甲府市の紹介ページによる。パートナーシップ構築宣言は宣言日が未確認のため年を空けている
const AWARDS = [
  ['2026', '12月', '甲府市「2026年度 女性活躍推進優良事業者」に選ばれる', 'news/2026-12-kofu-josei-yuryo.html'],
  ['2026', '12月', '執行役員・深澤のぞみが甲府市「2026年度 女性活躍推進チャレンジ女性表彰」を受賞', 'news/2026-12-kofu-challenge-josei.html'],
  ['2025', '8月', 'ユースエール認定企業に認定（山梨県で14番目）', 'news/2025-09-youth-yell.html'],
  ['2025', '3月', '第15回「日本でいちばん大切にしたい会社」大賞 審査委員会特別賞を受賞（山梨県で初）', 'news/2025-04-taisetsu-award.html'],
  ['2023', '3月', '「健康経営優良法人（中小規模法人部門）」に認定（2023年から毎年認定・2025年で3年連続）', 'news/2025-03-kenko-keiei-2025.html'],
  ['', '', 'パートナーシップ構築宣言', ''],
];
const isTalk = (p) => /講演|登壇/.test(p.title) || (p.tags || []).includes('講演');
const talkPosts = newsList.filter(isTalk);
const mediaPosts = newsList.filter((p) => p.cat === 'メディア掲載' && !isTalk(p));
page('awards.html', '受賞歴・メディア掲載・登壇', '株式会社メディアブレインの受賞歴・認定、メディア掲載、代表・社員の登壇情報の一覧。', heroImg('office-2026/news-hero-1600.webp', 'Awards & Media', '受賞歴・メディア掲載・登壇', '') + `
<section><div class="wrap"><div class="tabs" style="margin-bottom:8px">${[['#awards', '受賞・認定'], ['#media', 'メディア掲載'], ['#talks', '登壇']].map(([h, t]) => `<a class="btn line" href="${h}">${t}</a>`).join(' ')}</div></div></section>
<section id="awards"><div class="wrap">${sh('Awards', '受賞・認定')}
<ol class="co-hist rv">${AWARDS.map(([y, m, t, h]) => `<li><b>${y || '—'}</b><span>${m}</span><p>${h ? `<a href="${h}">${esc(t)}</a>` : esc(t)}</p></li>`).join('')}</ol></div></section>
<section class="soft" id="media"><div class="wrap">${sh('Media', `メディア掲載（${mediaPosts.length}件）`)}<div class="ncards">${mediaPosts.map(ncard).join('')}</div></div></section>
<section id="talks"><div class="wrap">${sh('Talks', `登壇・講演（${talkPosts.length}件）`)}<div class="ncards">${talkPosts.map(ncard).join('')}</div>
<p class="rv" style="margin-top:32px">取材・登壇のご依頼は、TEL 055-268-2960（広報担当者宛）または <a href="mailto:info@media-b.com?subject=取材依頼・問い合せ">info@media-b.com</a>（件名に「取材依頼・問い合せ」）までお気軽にご連絡ください。</p></div></section>`);

// 募集中の職種（採用情報とトップで共用）
const JOBS = [
  ['dealer', 'ビジネスパートナー（内勤営業）', '全国のオフィス機器の販売店へ、消耗品やSHARP製品、IT商材を提案する内勤の法人営業です。', ['正社員', '未経験歓迎'], 'office-2026/office-2-800.webp'],
  ['consulting', 'コンサルティング型提案営業（外勤営業）', '企業・団体・医療機関・官公庁のお客様へ、OA機器やIT・Webのサービスを組み合わせて提案する外勤の法人営業です。', ['正社員', '未経験歓迎'], 'office-2026/office-3-800.webp'],
  ['ai', 'AI開発エンジニア', '企業向けに、AI・生成AIを活用した業務システムやツールの設計・開発を担当します。社長もAIの素人から始めました。', ['正社員', '未経験者大歓迎'], 'office-2026/office-1-800.webp'],
  ['support', 'セールスサポート', '受注・発注、見積書の作成、営業アシスタントで営業チームを支える仕事です。時短社員も相談でき、未経験OKです。', ['正社員／時短社員', '未経験OK'], 'office-2026/office-9-800.webp'],
];
// 募集要項（新卒・正社員）。データは data/jobs.mjs
// 募集要項の構造化データ（JobPosting）。値は data/jobs.mjs のまま。datePosted は募集要項の最終更新日（data/jobs.mjs のコメント 2026-11-27）
// 1職種につき1つ: 採用サイトに職種ページがある新卒職種（JOB_PAGE）は、そのページ側で出す（sites/recruit/_tools/gen-recruit.mjs）
const jobLd = (JS) => '<script type="application/ld+json">' + JSON.stringify(JS.map((j) => jobPosting(j, { site: SITE }))).replace(/</g, '\\u003c') + '</script>';
const ENTRY_JOB = (key) => `${RECRUIT_BASE}job_offer.html?job=${key}#entry`;
// 2026-11-29 黒田さん決定: カジュアル面談（話を聞くだけ）を受け付ける。応募ボタンの近くに入口を置く（採用サイトのフォームで種別も自動で選ばれる）
const TALK_URL = ENTRY_JOB('talk');
const jobSumHtml = (j) => `<p class="jb-sum">${jobSummary(j).map(([t, d]) => `<span><b>${t}</b>${d}</span>`).join('')}</p>`;
const jobAccs = (JS = NEW_JOBS, pre = 'job-', ld = false) => `<div class="jb-tabs rv">${JS.map((j, i) => `<a href="#${pre}${j.k}"><small>JOB ${String(i + 1).padStart(2, '0')}</small>${j.name}${j.sub ? `<span>${j.sub}</span>` : ''}</a>`).join('')}</div>
${JS.map((j, i) => `<details class="jb-acc rv" id="${pre}${j.k}"${i ? '' : ' open'}><summary><small>${j.en}</small><b>${j.title}</b><span class="jb-tg">${j.tag}</span><span class="jb-sal">${j.salary}</span></summary>
${pre === 'job-' && j.k === 'ai' ? `<a class="ais-bn" href="recruit-ai-story.html" target="_blank" rel="noopener"><small>STORY</small><b>社長も、AIの素人だった。</b><span>未経験者大歓迎の理由を読む ↗</span></a>` : ''}
${jobSumHtml(j)}<dl class="cr-tbl">${j.rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
<div class="gp-cta" style="margin-top:24px"><a class="btn" href="${ENTRY_JOB(jobKey(j, pre === 'cj-'))}">この職種にエントリー →</a></div></details>`).join('')}
<dl class="jb-notes rv">${JOB_NOTES.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>${ld ? jobLd(pre === 'cj-' ? JS : JS.filter((j) => !JOB_PAGE[j.k])) : ''}`;
const jobReqSec = `<section id="req"><div class="wrap">${sh('Requirements', '募集要項')}
<p class="lead rv" style="margin:-12px 0 28px">新卒採用（正社員）とセールスサポートの募集要項です。職種を選ぶと、くわしい内容が開きます。<a href="recruit-shinsotsu.html" style="color:var(--red);font-weight:700;margin-left:.5em">新卒採用ページへ →</a></p>
${jobAccs([...NEW_JOBS, SUPPORT_JOB], 'job-', true)}
<p class="note rv" style="margin-top:14px;font-size:12.5px;color:var(--mute)">セールスサポートは新卒・中途の両方で募集しています（時短社員も相談できます）。</p></div></section>`;
// キャリア採用（中途）。2026-10-14 黒田さん依頼。文言は経営理念・心得・ブランドビジョン（vision.html）、ENTRE 1000（e1000.html）、人道（data/jindo.mjs）、書籍（book.html）の既存の言葉から引用。
// 募集要項は採用サイト sites/recruit/job-*.html の既存項目だけ。給与・雇用形態・待遇は「応相談」（黒田さん指示）。選考の流れは採用サイトの既存の段階名だけ（回数・期間は書かない）。
// キャリア採用の共通部品（recruit.html と recruit-career-*.html で共用）
const crReqTbl = (job) => `<dl class="cr-tbl rv">${[
  ['募集区分', '管理職・スペシャリスト・幹部クラス'],
  job,
  ['雇用形態', '<b>応相談</b>'],
  ['給与', '<b>応相談</b><small>これまでのご経験・スキルとご希望をうかがって決めます。</small>'],
  ['待遇', '<b>応相談</b>'],
  ['勤務地', '山梨県甲府市下石田2-14-8（本社・一部テレワーク）<small>転勤・出向はありません。</small>'],
  ['就業時間', '9時〜18時'],
  ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（採用2年目より適用。現在は月に1日）<small>週休3日制と5連休制度は、入社から1年経過後に使えます。</small>'],
  ['加入保険', '労災保険・雇用保険・厚生年金・健康保険'],
  ['応募資格', '65歳未満（定年が65歳のため）'],
].map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
<p class="note rv" style="margin-top:14px;font-size:12.5px;color:var(--mute)">出典：採用サイトの各職種の募集要項。</p>`;
const crFlowSec = `<section><div class="wrap">${sh('Selection Flow', '選考の流れ')}
<p class="lead rv" style="margin:-12px 0 28px">選考の前に、カジュアル面談（話を聞くだけ）もできます。エントリーフォームの種別で「カジュアル面談（話を聞くだけ）」を選んでください。</p>
<ol class="cr-flow">${[['エントリー', '応募フォームに必要事項を入力して送信してください。職種が決まっていない方は「まずは話を聞いてみたい」を選べます。'], ['書類選考', ''], ['1次面接', '筆記試験があります。'], ['最終面接', ''], ['内定', '']].map(([b, p], i) => `<li class="rv"><small>STEP ${String(i + 1).padStart(2, '0')}</small><b>${b}</b>${p ? `<span>${p}</span>` : ''}</li>`).join('')}</ol></div></section>`;
const crCta = (n, alt, pos, h, job = '') => `<section class="cr-cta"><div class="cr-bg">${ofi(n, alt, pos, '100vw')}</div><div class="wrap cr-hc">
<p class="cr-en rv">JOIN US</p>
<h2 class="cr-h rv">${h}</h2>
<p class="cr-lead rv">応募前の質問や、話を聞いてみたいだけでも歓迎です。</p>
<div class="cr-hb rv"><a class="btn white" href="${job ? ENTRY_JOB(job) : RU('entry')}">${job ? 'この職種にエントリー' : 'キャリア採用でエントリー'} →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="contact.html?kind=other">採用について問い合わせる</a></div>
<p class="cr-tel rv">お電話でのご相談　<a href="tel:${TEL}">${TEL}</a></p></div></section>`;
// キャリア採用のポジション（2026-10-14 黒田さん依頼: 営業部門のトップ・サブ／リーダー候補／起業家を目指す人）
const CR_POS = [
  ['recruit-career-sales.html', 'Sales Leader', '営業部門のトップ・サブ候補', '営業部長・副部長クラスとして、営業チームを率い、営業が育つ組織をつくる方。'],
  ['recruit-career-leader.html', 'Team Leader', '各部門・各事業のリーダー候補', 'OA卸・直販・ICT・Web・飲食、グループ会社の各事業で、チームをまとめる方。'],
  ['recruit-career-entrepreneur.html', 'Entrepreneur', '起業家を目指す人', '「1000社1000人の志の創出」を掲げる会社で、事業をつくる経験を積みたい方。'],
];
const crPosCards = (cur = '') => `<div class="cr-pos">${CR_POS.filter(([f]) => f !== cur).map(([f, en, ja, p]) => `<a class="rv" href="${f}"><small>${en}</small><b>${ja}</b><span>${p}</span><i>VIEW →</i></a>`).join('')}</div>`;
const crQ = (q, src, href) => `<blockquote class="cr-q rv"><p>${q}</p><cite><a href="${href}">${src} →</a></cite></blockquote>`;
const careerSec = `<section class="cr-hero" id="career"><div class="cr-bg">${ofi(11, 'メディアブレインの社員', '50% 40%', '100vw')}</div><div class="wrap cr-hc">
<p class="cr-en rv">CAREER RECRUITMENT</p>
<h2 class="cr-h rv"><small>キャリア採用</small>これまでのキャリアを、<br><em>この街の当事者</em><span class="nw">として生かす。</span></h2>
<p class="cr-lead rv">経験を積んできた方の入社を歓迎しています。ゆくゆく管理職・幹部を目指す総合職も募集中です。管理職・スペシャリスト・幹部クラスは、給与・待遇をご経験とご希望をうかがってご相談して決めます。</p>
<div class="cr-hb rv"><a class="btn white" href="${RU('entry')}">キャリア採用でエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="#cr-req">募集要項を見る</a></div></div></section>

<section class="cr-msg"><div class="wrap">${sh('Message', '代表・黒田の言葉から')}
<div class="cr-mg"><div class="cr-mi rv">${ofi(6, '打合せで話す社員', '54% 40%', '(max-width:760px) 100vw, 40vw')}</div>
<div><p class="cr-big rv">「一人の意識が変わると、<br>とてつもなく大きなものが<br>動き出す。」</p>
<p class="cr-src rv"><a href="jindo/hitori-no-ishiki.html">人道「会社は、一人の意識から変わる」 →</a></p>
<p class="cr-p rv">代表・黒田は著書『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』で、どん底からの再起と職場づくりを書いています。毎朝社員に送っている「気付き」は、ブログ「人道」で読めます。その言葉の中から、キャリア採用で出会いたい方へ届けたいものを選びました。</p>
<p class="rv" style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px 24px;font-size:13.5px;font-weight:700"><a class="cr-ln" href="book.html">著書を見る →</a><a class="cr-ln" href="jindo.html">人道を読む →</a><a class="cr-ln" href="vision.html">経営理念・心得を見る →</a></p></div></div>
<div class="cr-qs">
${crQ('社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること', '経営理念「しあわせの好循環スパイラル」', 'vision.html#philosophy')}
${crQ('誰かに期待する前に、自分たちが、この街の当事者になる。', 'ENTREPRENEURSHIP 1000', 'e1000.html')}
${crQ('大きなことを成すには、自分がもっと高いところに到達し、実践しなければなりません。そして、その高みに多くの人を連れていきたい。', '人道「人のためにやるほうが、人は力を出せる」', 'jindo/hito-no-tame.html')}
${crQ('最大限の努力をして、あとは天命を待つ', '人道「我の力にあらず」', 'jindo/ware-no-chikara-ni-arazu.html')}
</div></div></section>

<section class="soft"><div class="wrap">${sh('Who We Want', 'こんな人と働きたい')}
<div class="grid3 cr-who">${[
  ['まず、やってみる人', '知っているか、知らないか。そのうえで、やるか、やらないか。', '人道「動いたからこそ、見える景色がある」', 'jindo/ugoita-kara-mieru.html'],
  ['得意なことで勝負できる人', '戦うなら、必殺技で戦ったほうがいいに決まっています。', '人道「欠点を直すより、必殺技で戦う」', 'jindo/hissatsu-waza.html'],
  ['相手に求める前に、自分を問える人', '相手に求める前に、自分はどうか。', '人道「会社は、一人の意識から変わる」', 'jindo/hitori-no-ishiki.html'],
  ['人のために力を出せる人', '人のためのほうが、人は力を発揮できます。', '人道「人のためにやるほうが、人は力を出せる」', 'jindo/hito-no-tame.html'],
  ['うまくいかない日も、進み続ける人', '失敗や困難を恐れずに挑み、うまくいかない日も、一歩ずつ進み続けること。', 'ブランドビジョン「不屈と挑戦」', 'vision.html#brand'],
  ['挑戦を楽しめる人', '失敗ウェルカム！チャレンジした素直な証。', 'スピリット', 'vision.html#spirit'],
].map(([h, q, s, l], i) => `<div class="cr-wc rv"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>「${q}」</p><a href="${l}">${s} →</a></div>`).join('')}</div>
<p class="cr-kk rv"><b>メディアブレインの心得</b>${kokoroe.map((k) => `<span>${k}</span>`).join('')}<a href="vision.html#kokoroe">心得を見る →</a></p></div></section>

<section><div class="wrap">${sh('Your Career', 'キャリアを生かせる仕事', 'business.html')}
<div class="grid3 cr-biz">${[
  ['business-bp.html', 'オフィス機器・サプライ卸売（ビジネスパートナー）', '全国のOAディーラー様へ、OA機器・オフィスサプライ品を卸売。法人営業と、受発注・配送管理のチームがあります。'],
  ['business-am.html', 'オフィスコンサルティング（法人直販）', '山梨県を中心に、複合機・OA機器・ホームページ制作などを直接ご提案します。「売る」のではなく「お客様の役に立つ」を一番に。'],
  ['business-it.html', 'ICT（デジタルソリューション）', 'ITツール導入、SFA・CRM・MA、AI活用、デジタルサイネージなどで、お客様の問題解決に伴走します。'],
  ['sites/concierge/index.html', 'Web（MBコンシェル）', 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティングのご相談を受けています。'],
  ['business-food.html', '飲食事業部', 'キッチンカー「肉処 千代」、焼肉店「肉処 千与」、marimo café & dining。食を通じて、人と人、人と地域をつなぎます。'],
  ['group.html', 'MBグループ', 'グループ会社とメディアブレインの事業をあわせて12事業で、挑戦する人と地域を支えています。'],
].map(([h, b, p]) => `<a href="${h}" class="bz-link rv"><b>${b}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div>
<p class="note rv" style="margin-top:20px;font-size:13px;color:var(--mute)">いま募集中の職種は、<a href="#jobs" style="color:var(--red);font-weight:700">内勤営業・オフィスコンサルティング・AI開発・セールスサポート</a>です。職種が決まっていない方は、エントリーフォームで「まずは話を聞いてみたい」を選んでください。</p></div></section>

<section class="soft" id="cr-req"><div class="wrap">${sh('Requirements', 'キャリア採用の募集要項')}
<p class="lead rv" style="margin:-12px 0 28px">キャリア採用（正社員）の募集要項です。職種を選ぶと、くわしい内容が開きます。</p>
${jobAccs(MID_JOBS, 'cj-', true)}</div></section>

<section class="cr-posw" id="cr-pos"><div class="wrap">${sh('Executive', '管理職・スペシャリスト・幹部クラス')}
<div class="cr-exec rv"><figure><img src="${A('ceo-team-1.jpg')}" alt="代表取締役社長 黒田啓彰と社員" loading="lazy" width="880" height="1100"><figcaption>代表取締役社長　黒田 啓彰</figcaption></figure>
<div><p class="lead" style="margin:0 0 28px">管理職・スペシャリスト・幹部として、組織や事業を率いる方を募集しています。給与・待遇は応相談です。</p>
${crPosCards()}</div></div>
<div style="margin-top:40px">${crReqTbl(['募集ポジション', '営業部門のトップ・サブ候補／各部門・各事業のリーダー候補／起業家を目指す人'])}</div></div></section>

${crFlowSec}

${crCta(5, '資料を見ながら確認する社員', '58% 40%', 'その経験を、<br>一緒に、次の挑戦へ。')}`;

page('recruit.html','採用情報｜山梨・甲府で働く', 'メディアブレインの採用情報。「ズバ抜けて働きがいのある職場」で、1000社1000人の志の創出に一緒に挑戦しませんか。キャリア採用・管理職・スペシャリスト・幹部クラスも募集しています。', heroImg('./company-meeting.jpg', 'Recruit', '採用情報', 'ズバ抜けて働きがいのある職場で、一緒に挑戦しませんか。') + `
<section style="padding-block:40px 0"><div class="wrap"><div class="qchips cr-nav rv"><a href="#why"><b>01</b>働く魅力</a><a href="#workplace"><b>02</b>職場の雰囲気</a><a href="recruit-data.html"><b>★</b>数字で見る</a><a href="#gallery"><b>★</b>MB WORK GALLERY</a><a href="recruit-shinsotsu.html"><b>03</b>新卒採用</a><a href="#jobs"><b>04</b>募集中の職種</a><a href="#req"><b>05</b>募集要項</a><a class="on" href="#career"><b>06</b>キャリア採用</a><a href="#cr-req"><b>07</b>キャリア採用の募集要項</a><a href="#cr-pos"><b>08</b>管理職・幹部クラス</a></div></div></section>
<section id="why"><div class="wrap">${sh('Why MB', 'メディアブレインで働く魅力')}
<div class="grid4">${[
  ['休みを取りやすい', '完全週休2日制（土・日）と祝日に加え、5連休制度・バースデー休暇があります。週休3日制（現在は月に1日）もあります。週休3日制と5連休制度は、入社から1年経過後に使えます。', ofi(10, '談笑する社員', '50% 35%', '(max-width:760px) 100vw, 25vw')],
  ['転勤なし・甲府で働く', '勤務地は山梨県甲府市の本社です。転勤・出向はありません。', `<img src="${A('company-hero.jpg')}" alt="甲府市の本社で働く社員" loading="lazy">`],
  ['未経験から始められる', '各種研修と資格取得の補助があり、営業が初めての方も先輩から学びながら成長できます。', ofi(3, '先輩と打合せをする社員', '50% 40%', '(max-width:760px) 100vw, 25vw')],
  ['健康優良法人 2025', '社員が長く元気に働けるよう、健康づくりに取り組んでいます。インフルエンザワクチン接種の補助もあります。', ofi(4, '笑顔で話す社員', '50% 35%', '(max-width:760px) 100vw, 25vw')],
].map(([h, p, im]) => `<div class="rv why-c"><div class="why-im">${im}</div><h3 style="font-size:17px;font-weight:900;margin:0 0 8px;border-top:3px solid var(--red);padding-top:14px">${h}</h3><p style="font-size:14px;line-height:1.9;color:var(--mute)">${p}</p></div>`).join('')}</div></div></section>
<section id="workplace" style="padding-top:0"><div class="wrap">${sh('Workplace', '職場の雰囲気')}
${ofStrip([[4, 'デスクで話す社員', '50% 40%'], [10, 'ミーティングスペースでの打合せ', '60% 40%'], [7, '席での打合せ', '40% 40%'], [8, 'オフィスでの一コマ', '45% 35%']], 'cap')}</div></section>
<section id="numbers" style="padding-top:0"><div class="wrap"><a class="nd-tz rv" href="recruit-data.html"><div class="nd-tz-h"><small>NUMBERS</small><b>数字で見る<br>メディアブレイン</b><i>すべての数字を見る →</i></div><ul>${[['年間休日', '140', '日以上'], ['月平均残業', '3.45', '時間'], ['有給取得率', '80.65', '%'], ['女性管理職比率', '60', '%'], ['男女比（女性）', '55', '%'], ['新卒定着率', '100', '%']].map(([l, v, u]) => `<li><small>${l}</small><b>${v}<span>${u}</span></b></li>`).join('')}</ul></a>
<style>.nd-tz{display:grid;grid-template-columns:260px 1fr;gap:0;background:var(--red);color:#fff;text-decoration:none}.nd-tz-h{padding:clamp(24px,3vw,36px)}.nd-tz-h small{letter-spacing:.2em;font-size:11px;opacity:.85}.nd-tz-h b{display:block;font-size:clamp(22px,2.4vw,30px);line-height:1.35;margin:8px 0 14px}.nd-tz-h i{font-style:normal;font-size:13px;font-weight:700;border-bottom:1px solid #fff}.nd-tz ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);background:#fff;color:var(--ink);border:3px solid var(--red)}.nd-tz li{padding:16px 18px;border:1px solid #eee}.nd-tz li small{display:block;font-size:12px;font-weight:700}.nd-tz li b{font-family:var(--en);font-weight:500;font-size:clamp(30px,3.4vw,42px);color:var(--red);line-height:1.2}.nd-tz li b span{font-size:.4em;color:var(--ink);margin-left:3px}@media (max-width:760px){.nd-tz{grid-template-columns:1fr}.nd-tz ul{grid-template-columns:1fr 1fr}}</style></div></section>
<section id="gallery" style="padding-top:0"><div class="wrap"><a class="wg-door rv" href="sites/work-gallery/index.html">
<div class="wg-door-t"><p>MB WORK GALLERY</p><b>MB WORK<br>GALLERY</b><span class="wg-door-l">社員の仕事と素顔を、写真で並べたギャラリー。どんな人が、どんな仕事をしているのか、のぞいてみてください。</span><span class="btn white">ギャラリーを見る →</span></div>
<div class="wg-door-im">${['office-2026/office-4-800.webp', 'office-2026/office-2-800.webp', 'office-2026/office-7-800.webp', 'office-2026/office-3-800.webp'].map((f) => `<img src="${A(f)}" alt="" loading="lazy">`).join('')}</div></a>
<style>.wg-door{display:grid;grid-template-columns:1.1fr 1fr;background:#111;color:#fff;text-decoration:none;overflow:hidden}.wg-door-t{padding:clamp(28px,5vw,56px)}.wg-door-t p{font-size:12px;letter-spacing:.2em;color:#bbb;margin:0 0 12px}.wg-door-t b{display:block;font-size:clamp(32px,5vw,56px);font-weight:900;line-height:1.05}.wg-door-l{display:block;font-size:14.5px;line-height:1.9;color:#ddd;margin:18px 0 24px}.wg-door-im{display:grid;grid-template-columns:1fr 1fr;gap:3px;min-height:260px}.wg-door-im img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.wg-door:hover .wg-door-im img{transform:scale(1.04)}@media (max-width:760px){.wg-door{grid-template-columns:1fr}.wg-door-im{min-height:200px}}</style></div></section>
<section class="soft" id="jobs"><div class="wrap">${sh('Open Positions', '募集中の職種', RU('list'))}
<div class="grid4 jb-cards">${JOBS.map(([k, h, p, chips, img]) => { const nj = [...NEW_JOBS, SUPPORT_JOB].find((j) => j.k === k); return `<a href="${nj ? `#job-${k}` : RU(k)}" class="card rv"><div class="im"><img src="${A(img)}" alt="${h}" loading="lazy"></div><h3>${h}</h3>${nj ? jobSumHtml(nj) : ''}<p>${p}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></a>`; }).join('')}</div>
<p class="jb-more rv">キャリア採用の職種：${MID_JOBS.map((j) => `<a href="#cj-${j.k}">${j.name}</a>`).join('')}</p>
<div class="gp-cta" style="margin-top:40px"><a class="btn" href="${RU('entry')}">気軽にエントリー →</a><a class="btn line" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line" href="${RU('list')}">採用サイトで詳しく見る</a></div>
<p class="note" style="margin-top:14px;font-size:12.5px;color:var(--mute)">応募は採用サイトのエントリーフォームで受け付けています。職種が決まっていない方は「まずは話を聞いてみたい」を選んでください。</p>
<a class="cr-jump rv" href="recruit-shinsotsu.html"><small>NEW GRADUATES</small><b>新卒採用　アントレプレナーを、目指さないか。</b><span>新卒採用ページへ →</span></a>
<a class="cr-jump rv" href="#career"><small>CAREER</small><b>経験を生かしたい方へ　キャリア採用</b><span>管理職・スペシャリスト・幹部クラスも募集 →</span></a></div></section>
${jobReqSec}
${careerSec}
<section><div class="wrap split"><div class="im rv"><img src="${A('n-story-1200.webp')}" alt="MB STORY" loading="lazy"></div><div class="rv"><div class="sh"><h2>MB STORY<small>デジタル社内報</small></h2></div><p class="lead">毎月発行のデジタル社内報で、社内の様子や社員をご紹介しています。</p><div class="gp-cta" style="margin-top:28px"><a class="btn" href="${NEWSLETTER}">社内報を読む →</a><a class="btn line" href="contact.html?kind=other">採用について問い合わせる</a></div></div></div></section>
${storyMark('naka', 3, 'Inside', 'MBの中の人（MB STARLIGHT）')}`);

// ---------- AI開発エンジニア「未経験者大歓迎」の理由（recruit-ai-story.html） ----------
// 2026-10-28 黒田さん依頼。根拠: 黒田さんの言葉（AI素人から、Claude でHP・ChatGPT でゲーム・社内の業務アプリ）と人道（hito-wo-taisetsu-ni / ai-shigoto-no-katachi / ugoita-kara-mieru）。期間・件数・効果の数字は書かない。
{
  const AI_ENTRY = `${RECRUIT_BASE}job_offer.html?job=ai#entry`;
  const ch = (no, en, h, body, img) => `<section class="ais-ch${no % 2 ? '' : ' soft'}"><div class="wrap ais-cg${img ? '' : ' ais-cg1'}">
<div class="ais-no rv"><span>CHAPTER</span><b>${String(no).padStart(2, '0')}</b><small>${en}</small></div>
<div><h2 class="ais-h rv">${h}</h2>${body}</div>${img ? `<div class="ais-im rv">${ofi(img[0], img[1], img[2], '(max-width:760px) 100vw, 34vw')}</div>` : ''}</div></section>`;
  const top = phero('AI Engineer', 'AI開発エンジニア', '').replace('<a href="index.html">HOME</a> / ', '<a href="index.html">HOME</a> / <a href="recruit.html">採用情報</a> / <a href="recruit.html#job-ai">募集要項</a> / ');
  page('recruit-ai-story.html', 'AI開発エンジニア｜未経験者大歓迎の理由', 'AIの素人だった代表・黒田が、いまはAIでホームページやゲーム、社内の業務アプリをつくっています。メディアブレインがAI開発エンジニアを「未経験者大歓迎」で募集する理由。山梨県甲府市。', top + `
<section class="cr-hero ais-hero"><div class="cr-bg">${ofi(1, 'パソコンで作業する社員', '50% 40%', '100vw', false)}</div><div class="wrap cr-hc">
<p class="cr-en rv">AI ENGINEER ／ NO EXPERIENCE WELCOME</p>
<h2 class="cr-h rv"><small>AI開発エンジニア｜未経験者大歓迎</small>社長も、<br><em>AIの素人</em><span class="nw">だった。</span></h2>
<p class="cr-lead rv">代表・黒田は、AIについては素人でした。いまは、AIと一緒にホームページやゲーム、社内の業務アプリをつくっています。<br>だから、未経験の方を大歓迎します。その理由をお話しします。</p>
<div class="cr-hb rv"><a class="btn white" href="${AI_ENTRY}">AI開発エンジニアにエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="#why">未経験者大歓迎の理由</a></div></div></section>

${ch(1, 'Before', 'はじまりは、<br><span class="nw">AIの素人。</span>', `<p class="ais-p rv">メディアブレインは、OA機器・ICTの会社です。代表の黒田も、AIの専門家ではありませんでした。AIについては、まったくの素人です。</p>
<p class="ais-p rv">それでも、まず使ってみました。知っているか、知らないか。そのうえで、やるか、やらないか。黒田が毎朝社員に送っている言葉のとおりです。</p>
${crQ('動いたからこそ、見えることがあります。', '人道「動いたからこそ、見える景色がある」', 'jindo/ugoita-kara-mieru.html')}`, [6, '打合せで話す社員', '54% 40%'])}

${ch(2, 'Now', 'いま、AIと<br><span class="nw">つくっているもの。</span>', `<p class="ais-p rv">使い続けるうちに、AIは「調べもの」の道具から、一緒にものをつくる相手になりました。</p>
<div class="ais-made">${[
  ['Claude', 'ホームページ', 'いまご覧のこのサイトも、Claude と一緒につくっています。ページの構成や文章、デザインの調整まで、AIに指示を出しながら進めています。'],
  // 02〜05: 2026-11-18 黒田さん指示の文言
  ['ChatGPT', 'ゲーム', 'オフィスコンサルやビジネスパートナーの社員の行動実績・結果実績に紐づけて、ゲームを進められるゲームを制作しています。仕事がもっと面白くなることを目指しています。'],
  ['AI × 社内業務', '販売管理システムアプリ', '見積・受注・発注・納期回答・物流システムとのデータのやりとりを半自動化し、大幅な効率化を実現しました。他部門との連携も一画面で完結します。ヒューマンエラーゼロを目指しています。'],
  ['AI × 社内業務', 'データ分析', '自分たちの行動が、そのままデータとして蓄積される仕組みをつくりました。営業の場面で何が選ばれ、何が選ばれていないのか。個人の傾向や顧客の傾向を見える化し、最適な提案を目指して改良を進めています。'],
  ['AI × 社内業務', '社内の標準化', '「あの人に聞かないとわからない」「価格をすぐにお答えできない」。そんな属人化している項目を洗い出してアプリに組み込み、誰でも仕事を進められる環境づくりを進めています。'],
  ['AI × 営業', 'SFA・CRM', '営業管理・顧客管理のツールを販売管理システムと連動させ、営業の精度を上げています。提案書も、お客様との商談の内容からAIがアシストし、質の高いご提案につなげています。'],
].map(([t, h, p], i) => `<div class="ais-mc rv"><i>${String(i + 1).padStart(2, '0')}</i><small>${t}</small><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
<p class="rv" style="margin-top:14px;font-size:13px;color:var(--mute)">※開発事例の一部を抜粋</p>`)}

${ch(3, 'Discovery', '「これは、<br><span class="nw">誰にでもできる」</span>', `<p class="cr-big rv" style="margin-bottom:22px">「仕事のやり方がはっきり変わったことがわかりました。そして、これは誰にでもできるということもわかりました。」</p>
<p class="cr-src rv"><a href="jindo/hito-wo-taisetsu-ni.html">人道「AIの時代に残るのは、人を大切にすること」 →</a></p>
<p class="ais-p rv">まだ指示をしないと動かない部分もあります。それでも、人が時間をかけていた作業が、短い時間で終わるようになりました。素人からでも、ここまで来られた。だからこそ、次はこの仕事を一緒に広げてくれる仲間がほしいと考えています。</p>`, [4, 'デスクで話す社員', '50% 40%'])}

<section class="soft" id="why"><div class="wrap">${sh('Why', '未経験者大歓迎の理由')}
<div class="ais-why">${[
  ['AIを携えれば、知識はある程度そろう', 'AIを携えたとき、知識はある程度そろいます。そこから先は、人が本来持っている力が大事になります。', '人道「AIは仕事を奪うのではなく、仕事のかたちを変える」', 'jindo/ai-shigoto-no-katachi.html'],
  ['大事なのは、「おかしい」と思える目', 'メディアブレインは、AIを道具として使い倒す会社にしていきます。人の手でやっていることに疑問を持ち、これまでのやり方を書き換えていきます。', '人道「AIは仕事を奪うのではなく、仕事のかたちを変える」', 'jindo/ai-shigoto-no-katachi.html'],
  ['変われる人が、伸びる時代', '仕事が奪われるのではありません。仕事のかたちが変わるのです。変われる人は順応できる。', '人道「AIは仕事を奪うのではなく、仕事のかたちを変える」', 'jindo/ai-shigoto-no-katachi.html'],
  ['今から始めれば、間に合う', '多くの中小企業がまだ動き出していない今は、大きなチャンスです。今から始めましょう。', '人道「AIは仕事を奪うのではなく、仕事のかたちを変える」', 'jindo/ai-shigoto-no-katachi.html'],
].map(([h, q, s, l], i) => `<div class="cr-wc rv"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>「${q}」</p><a href="${l}">${s} →</a></div>`).join('')}</div>
<p class="ais-msg rv">社長がAI素人からAIによって貢献を作り上げました。<br>経験よりも、<em>まずやってみる気持ち</em>を大切にしています。</p></div></section>

<section><div class="wrap">${sh('Your Job', 'お任せする仕事')}
<ol class="ais-job">${[
  ['AI／生成AIを活用した業務システム・ツールの設計、開発', '企業向けの、AIを活用したシステム・サービスをつくります。'],
  ['社内外の課題ヒアリングと、AI活用の提案', 'お客様や社内の「人の手でやっていること」を聞き、AIで変えられるところを提案します。'],
  ['既存サービスへのAI機能の組み込み', 'Web制作・OA／IT商材など、いまあるサービスにAIの機能を加えます。'],
].map(([h, p]) => `<li class="rv"><b>${h}</b><span>${p}</span></li>`).join('')}</ol>
<div class="ais-fit rv"><div><h3>こんな方を歓迎します</h3><ul><li>AIに興味があり、自分でも使ってみたい方</li><li>「もっと楽にできないか」と考えるのが好きな方</li><li>人の困りごとを聞いて、形にするのが好きな方</li></ul></div>
<div><h3>あれば歓迎する経験</h3><ul><li>Web系の開発経験（Python、JavaScript／TypeScriptなど）</li><li>API連携の経験</li></ul><p>経験がなくても応募できます。</p></div></div>
<p class="rv" style="margin-top:24px;font-size:14px"><a class="cr-ln" href="recruit.html#job-ai" style="color:var(--red);font-weight:700">給与・休日など、募集要項を見る →</a></p></div></section>

<section class="cr-cta"><div class="cr-bg">${ofi(10, 'ミーティングスペースでの打合せ', '60% 40%', '100vw')}</div><div class="wrap cr-hc">
<p class="cr-en rv">JOIN US</p>
<h2 class="cr-h rv">AIの素人から、<br><span class="nw">一緒に始めよう。</span></h2>
<p class="cr-lead rv">応募前の質問や、話を聞いてみたいだけでも歓迎です。</p>
<div class="cr-hb rv"><a class="btn white" href="${AI_ENTRY}">AI開発エンジニアにエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="contact.html?kind=other">採用について問い合わせる</a></div>
<p class="cr-tel rv">お電話でのご相談　<a href="tel:${TEL}">${TEL}</a></p></div></section>`);
}

// ---------- 数字で見るメディアブレイン（recruit-data.html） ----------
// 2026-12-23 黒田さん指示: 旧採用サイト（sites/recruit/mediabrain-data.html）の数字（休日・残業・女性管理職・有給・男女比など）を、採用のメニューから見られるように。数値を更新するときは ND を直す
{
  const ND_NOTE = '※掲載の数値は2025年3月時点のものです（年間休日数・週休3日制・新卒採用の定着率・女性管理職比率は2026年12月時点、社員の平均年齢・平均勤続年数は2027年1月時点）。';
  const ND = globalThis.ND_ALL = [
    ['休日・働き方', 'HOLIDAYS &amp; WORKSTYLE', [
      ['年間休日数', '140', '日以上', '過去4年間、140日以上を続けています（現在も継続中）', true],
      ['月平均の残業時間', '3.45', '時間', '月平均の所定外労働時間'],
      ['有給休暇の取得率', '80.65', '%', '時間単位の有給休暇も使えます'],
      ['週休3日制を導入', '1', '日／月', '現在は月に1日。給与・勤務時間に影響はありません', true],
      ['女性の育児休暇 取得率・復帰率', '100', '%', '', true],
    ]],
    ['人と組織', 'PEOPLE', [
      ['女性管理職比率', '60', '%', '部長：女性1名・男性1名／次長：女性1名・男性1名／課長：女性1名', true],
      ['社員の平均年齢', '36.1', '歳', '同規模の一般企業の平均は46歳。新卒採用を積極的に行っています（2027年1月時点）'],
      ['平均勤続年数', '4.55', '年', '毎年新入社員を採用。新卒〜勤続15年の社員まで在籍（2027年1月時点）'],
      ['正規社員の割合', '100', '%', '飲食事業を除く', true],
      ['障がい者雇用率', '6.66', '%', '国の法定雇用率は2.5%。社会福祉法人への業務委託で雇用創出も'],
    ]],
    ['定着', 'RETENTION', [
      ['新卒採用の定着率', '100', '%', '直近3年間', true],
    ]],
  ];
  const ndCard = ([l, v, u, n, cnt]) => `<div class="nd-c rv"><small>${l}</small><strong${cnt ? ` data-to="${v}"` : ''}>${v}<small>${u}</small></strong>${n ? `<p>${n}</p>` : ''}</div>`;
  const WELFARE = [['5連休制度', 'まとまったお休みで、しっかりリフレッシュ'], ['週休3日制', '現在は月に1日の公休。給与・勤務時間に影響はありません'], ['バースデー休暇', '誕生日はお休みに'], ['時間有給制度', '1時間単位で有給休暇を'], ['Family制度', '社員の家族へのお祝い'], ['資格取得手当', '学びと挑戦を応援'], ['ワクチン接種補助', '社員の健康を守る'], ['リゾート宿泊施設', 'エクシブなどのリゾートホテルを利用できる'], ['感謝のスイーツ', '日ごろの「ありがとう」をスイーツで'], ['ランチ会', '仲間と食卓を囲んで、部署をこえて話す'], ['グループ優待購買', 'メディコス・とことん871などグループのお店をおトクに'], ['KAIZEN（業務改善提案）', '現場の気づきを提案し、仕事に生かす'], ['家族手当', '家族のいる社員の暮らしを支える'], ['退職金制度', '長く安心して働けるように'], ['年次・月次表彰制度', '年次表彰式と月間MVPで、がんばりを称える'], ['リファラル採用褒賞', '社員の紹介で仲間が入社したら、褒賞を'], ['体力測定', 'グループのメディコスによる体力測定で、健康づくり']];
  // 2026-12-25 黒田さん指示（HP内容確認.xlsx）: 家族手当・リファラル採用褒賞・体力測定・退職金制度・年次月次表彰制度を追加。女性管理職60%（次長職級を含む）・平均年齢36.1歳・平均勤続4.55年（2027年1月時点）
  // 2026-12-23 黒田さん指示: 福利厚生に リゾート宿泊施設・感謝のスイーツ・ランチ会・グループ優待購買・改善 を追加（根拠: 社内報 202510-fukuri-kousei・202509-kaizen）
  page('recruit-data.html', '数字で見るメディアブレイン｜休日・残業・女性管理職・有給・男女比', '年間休日140日以上、週休3日制（月に1日）、新卒定着率100%、月平均残業3.45時間、有給取得率80.65%、女性管理職比率60%、男女比 男性45%・女性55%。数字で見るメディアブレインの働きやすさ。', `${phero('Numbers', '数字で見るメディアブレイン', `休日・残業・有給・女性管理職・男女比。はたらく環境を、数字でお見せします。<br><small style="color:#888">${ND_NOTE}</small>`)}
<section style="padding-top:clamp(32px,4vw,48px)"><div class="wrap">
<div class="nd-gender rv"><div class="nd-gh"><small>男女比</small><b>男性 <em>45</em>% ／ 女性 <em>55</em>%</b></div><div class="nd-bar" role="img" aria-label="男性45%、女性55%"><span class="m" style="width:45%">男性 45%</span><span class="f" style="width:55%">女性 55%</span></div></div>
${ND.map(([ja, en, cs]) => `<h2 class="nd-h rv"><small>${en}</small>${ja}</h2><div class="nd-g">${cs.map(ndCard).join('')}</div>`).join('\n')}
<h2 class="nd-h rv"><small>WELFARE</small>福利厚生・休暇の制度</h2>
<ul class="nd-w">${WELFARE.map(([t, p]) => `<li class="rv"><b>${t}</b><span>${p}</span></li>`).join('')}</ul>
<p class="nd-note">${ND_NOTE}</p>
<div class="nd-cta rv"><a class="btn" href="recruit.html#jobs">募集中の職種を見る →</a><a class="btn line" href="${RU('entry')}">エントリーする</a><a class="btn line" href="sites/work-gallery/index.html">MB WORK GALLERY</a></div>
</div></section>
<style>.nd-gender{background:#fff;border:1px solid #e5e5e5;padding:clamp(20px,3vw,32px);margin-bottom:12px}.nd-gh{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:14px}.nd-gh small{font-weight:700}.nd-gh b{font-size:clamp(18px,2vw,24px)}.nd-gh em{font-style:normal;font-size:1.6em;color:var(--red)}.nd-bar{display:flex;height:44px;overflow:hidden}.nd-bar span{display:flex;align-items:center;padding:0 14px;color:#fff;font-size:13px;font-weight:700;white-space:nowrap}.nd-bar .m{background:#333}.nd-bar .f{background:var(--red);justify-content:flex-end}.nd-h{font-size:clamp(20px,2.2vw,26px);margin:clamp(40px,5vw,60px) 0 18px;padding-left:14px;border-left:4px solid var(--red)}.nd-h small{display:block;font-size:11px;letter-spacing:.2em;color:var(--red);font-family:var(--en)}.nd-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.nd-c{background:#fff;border:1px solid #e5e5e5;border-top:3px solid var(--red);padding:20px 22px}.nd-c>small{display:block;font-weight:700;font-size:14px}.nd-c strong{display:block;font-family:var(--en);font-size:clamp(44px,5vw,60px);font-weight:500;line-height:1.1;color:var(--red);margin:10px 0 4px;letter-spacing:-.03em}.nd-c strong small{font-size:.32em;margin-left:4px;color:var(--ink);font-family:var(--jp);font-weight:700}.nd-c p{margin:6px 0 0;font-size:12.5px;line-height:1.7;color:#666}.nd-w{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.nd-w li{background:#fff;border:1px solid #e5e5e5;padding:16px 18px}.nd-w b{display:block;font-size:16px;margin-bottom:4px}.nd-w span{font-size:13px;color:#666}.nd-note{font-size:12px;color:#888;margin:24px 0 0}.nd-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}</style>`);
}

// ---------- 新卒採用（recruit-shinsotsu.html） ----------
// 2026-10-29 黒田さん依頼: 「アントレ目指さないか？」と熱く。募集はコンサルティング型提案営業・AI開発・ビジネスパートナー、給与は年俸制（data/jobs.mjs）。
// 文言の根拠: ENTRE 1000（e1000.html のマニフェスト原文）、経営理念・スピリット（vision.html）、人道（data/jindo.mjs）、募集要項（data/jobs.mjs）。実績・人数などの数字は書かない。
{
  const top = phero('New Graduates', '新卒採用', '').replace('<a href="index.html">HOME</a> / ', '<a href="index.html">HOME</a> / <a href="recruit.html">採用情報</a> / ');
  page('recruit-shinsotsu.html', '新卒採用｜アントレプレナーを、目指さないか。', 'メディアブレインの新卒採用。「1000社。1000人のアントレプレナー。」を本気で目指す会社で、その一人を目指しませんか。募集はコンサルティング型提案営業・AI開発エンジニア・ビジネスパートナー。山梨県甲府市。', top + `
<section class="cr-hero ns-hero"><div class="cr-bg">${ofi(11, 'メディアブレインの社員', '50% 40%', '100vw', false)}</div><div class="wrap cr-hc">
<p class="cr-en rv">NEW GRADUATES ／ ENTREPRENEURSHIP 1000</p>
<h2 class="cr-h rv"><small>新卒採用</small>アントレプレナーを、<br><em>目指さないか。</em></h2>
<p class="cr-lead rv">メディアブレインは「1000社。1000人のアントレプレナー。」を、本気で目指している会社です。<br>社会に出る最初の一歩を、その1000人の一人になるための一歩にしませんか。</p>
<div class="cr-hb rv"><a class="btn white" href="${RU('entry')}">新卒採用にエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="#ns-jobs">募集職種を見る</a></div></div></section>

<section class="ns-mani"><div class="wrap">
<p class="ns-en rv">MANIFESTO</p>
<p class="ns-big rv">自分の“こうなりたい”を、<br>自分の手で起こす。<br><em>そんな生き方を、選んでいい。</em></p>
<p class="ns-p rv">「この街をこうしたい」「こんな未来を残したい」。その“こうなりたい”を胸に、自分の意思で一歩を踏み出し、自分の手で現実を変えていく。そのためのアントレプレナーシップを、一人ひとりの中に育てていく。メディアブレインが掲げる ENTREPRENEURSHIP 1000 は、一人ひとりの“こうなりたい”を、自分の手で起こせる社会をつくる挑戦です。</p>
<p class="rv"><a class="ns-ln" href="e1000.html">ENTREPRENEURSHIP 1000 のマニフェストを読む →</a></p></div></section>

<section class="soft"><div class="wrap">${sh('Why Here', 'なぜ、ここで目指すのか')}
<div class="ns-why">${[
  ['1000人の一人を、本気で増やす会社だから', '経営理念は、社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること。ミッションは「1000社1000人の志の創出」です。', '経営理念・ブランドビジョン', 'vision.html'],
  ['挑戦が、歓迎される会社だから', '「失敗ウェルカム！チャレンジした素直な証。」挑戦した人間の価値は、決して失われない。そう考える会社です。', 'スピリット', 'vision.html#spirit'],
  ['社長も、ゼロから挑み続けているから', '代表・黒田は、AIの素人から、いまはAIと一緒にホームページや業務アプリをつくっています。動いたからこそ、見える景色があります。', 'AI開発エンジニアのストーリー', 'recruit-ai-story.html'],
  ['この街の、当事者になれるから', '誰かに期待する前に、自分たちが、この街の当事者になる。山梨・甲府の企業や地域と向き合う仕事です。', 'ENTREPRENEURSHIP 1000', 'e1000.html'],
].map(([h, p, s, l], i) => `<div class="cr-wc rv"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p><a href="${l}">${s} →</a></div>`).join('')}</div></div></section>

<section id="ns-jobs"><div class="wrap">${sh('Open Positions', '新卒の募集職種')}
<p class="lead rv" style="margin:-12px 0 32px">入り口は3つ。どこから入っても、目指す場所は同じです。</p>
<div class="ns-jobs">${NEW_JOBS.map((j, i) => `<a class="ns-job rv" href="#job-${j.k}"><small>JOB ${String(i + 1).padStart(2, '0')} ／ ${j.en}</small><b>${j.name}</b><span class="ns-sub">${j.sub || j.tag}</span><p>${j.lead}</p><span class="ns-sal">${j.salary}</span><i>募集要項を見る ↓</i></a>`).join('')}</div></div></section>

<section class="soft" id="req"><div class="wrap">${sh('Requirements', '募集要項')}
${jobAccs()}</div></section>

${crFlowSec}

<section class="cr-cta"><div class="cr-bg">${ofi(5, '資料を見ながら確認する社員', '58% 40%', '100vw')}</div><div class="wrap cr-hc">
<p class="cr-en rv">JOIN US</p>
<h2 class="cr-h rv">1000人のアントレプレナー。<br><span class="nw">その一人へ。</span></h2>
<p class="cr-lead rv">応募前の質問や、話を聞いてみたいだけでも歓迎です。</p>
<div class="cr-hb rv"><a class="btn white" href="${RU('entry')}">新卒採用にエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="contact.html?kind=other">採用について問い合わせる</a></div>
<p class="cr-tel rv">お電話でのご相談　<a href="tel:${TEL}">${TEL}</a></p></div></section>`);
}

// ---------- キャリア採用のポジション別ページ（recruit-career-*.html） ----------
// 文言の根拠: 人道（data/jindo.mjs）、経営理念・心得・ブランドビジョン・スピリット（vision.html）、ENTRE 1000（e1000.html）、事業案内（business-*.html）、MBグループ（group.html）、トップの代表紹介。
// 部下の人数・売上目標・出資や独立支援の制度などは書かない（根拠がないため）。募集要項は crReqTbl（採用サイトの既存項目＋応相談）。
const crCards = (list) => `<div class="cr-cards">${list.map(([h, p], i) => `<div class="cr-wc rv"><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;
// 2026-12-25 黒田さん指示「字ばかりで訴求できない」: 役割は写真付き、活躍の場・魅力は写真カード、人物像は写真＋チェックリスト、数字の帯を追加
const CR_IMG = { 'business-bp.html': 'biz-bp-1200.jpg', 'business-am.html': 'biz-am-1200.jpg', 'business-it.html': 'biz-it-1200.jpg', 'sites/concierge/index.html': 's-web.jpg', 'business-food.html': 'biz-food-1200.jpg', 'group.html': 'brochure-group-1200.webp', 'partner.html': 'p-two.webp', 'recruit.html#why': 'p-intern.jpg', 'vision.html': 'bv-illustrat_vision.webp', 'mbstory/index.html': 'office-2026/11-group.jpg', 'e1000.html': 'e1000-redefine-failure.webp', 'book.html': 'book-cover.webp', 'jindo.html': 'book-author.webp' };
const CR_FIT = new Set(['bv-illustrat_vision.webp', 'book-cover.webp', 'brochure-group-1200.webp']);
const crImg = (h, alt = '') => { const f = CR_IMG[h]; return f ? `<span class="crx-im${CR_FIT.has(f) ? ' fit' : ''}"><img src="${A(f)}" alt="${alt}" loading="lazy"></span>` : ''; };
const crNum = () => { const all = (globalThis.ND_ALL || []).flatMap((g) => g[2]); const v = (k) => all.find((x) => x[0] === k) || ['', '', '']; const items = [['グループの事業', '12', '事業', '9社のグループ'], [...v('年間休日数').slice(0, 3), '過去4年間継続'], [...v('女性管理職比率').slice(0, 3), '部長・次長・課長'], [...v('社員の平均年齢').slice(0, 3), '2027年1月時点']]; return `<section class="crx-num"><div class="wrap"><div class="crx-ng">${items.map(([k, n, u, s]) => `<a class="rv" href="recruit-data.html"><small>${k}</small><b>${n}<em>${u}</em></b><span>${s}</span></a>`).join('')}</div></div></section>`; };
const crRoles = (list, imgs) => `<div class="crx-roles">${list.map(([h, p], i) => `<div class="crx-role rv"><span class="crx-rp">${ofi(imgs[i % imgs.length], '', '50% 40%', '(max-width:760px) 100vw, 25vw')}</span><div><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p></div></div>`).join('')}</div>`;
const crWho = (list, img) => `<div class="crx-who"><div class="crx-wp rv">${ofi(img, '', '50% 40%', '(max-width:760px) 100vw, 40vw')}</div><ul class="crx-wl">${list.map(([h, p]) => `<li class="rv"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#DB1D16"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>${h}</b><span>${p}</span></div></li>`).join('')}</ul></div>`;
const CRX_CSS = `<style>.crx-num{padding:0;background:#111;color:#fff}.crx-ng{display:grid;grid-template-columns:repeat(4,1fr)}.crx-ng a{display:block;padding:clamp(22px,3vw,36px) 18px;text-align:center;color:#fff;text-decoration:none;border-left:1px solid #2a2a2a}.crx-ng a:first-child{border-left:0}.crx-ng small{display:block;font-size:12.5px;color:#bbb;letter-spacing:.08em}.crx-ng b{display:block;font-family:var(--en);font-size:clamp(38px,4.6vw,60px);font-weight:800;line-height:1.15;color:#fff}.crx-ng b em{font-style:normal;font-size:.36em;margin-left:4px;font-family:var(--jp);font-weight:700}.crx-ng span{display:block;font-size:12px;color:#ff6b63}.crx-roles{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}.crx-role{display:grid;grid-template-columns:40% 1fr;background:#fff;overflow:hidden}.crx-rp{display:block;min-height:200px}.crx-rp img{width:100%;height:100%;object-fit:cover}.crx-role>div{padding:24px 24px 26px;border-top:4px solid var(--red)}.crx-role i{font-family:var(--en);font-style:normal;color:var(--red);font-weight:800;font-size:28px;line-height:1}.crx-role h3{font-size:19px;font-weight:900;margin:8px 0 10px}.crx-role p{font-size:14px;line-height:1.9;margin:0;color:#444}.crx-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.crx-cards.c4{grid-template-columns:repeat(4,1fr)}.crx-card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);text-decoration:none;color:inherit;overflow:hidden;transition:box-shadow .3s,transform .3s}.crx-card:hover{box-shadow:0 14px 34px rgba(0,0,0,.1);transform:translateY(-3px)}.crx-im{display:block;aspect-ratio:16/10;overflow:hidden;background:#f3f3f3}.crx-im img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.crx-im.fit{background:#111}.crx-im.fit img{object-fit:contain;padding:10px}.crx-card:hover .crx-im img{transform:scale(1.05)}.crx-card .tx{padding:18px 18px 20px;flex:1;display:flex;flex-direction:column}.crx-card b{font-size:16.5px;font-weight:900;line-height:1.5}.crx-card span.p{font-size:13.5px;line-height:1.85;color:#555;margin-top:8px}.crx-card i{margin-top:auto;padding-top:12px;font-style:normal;font-family:var(--en);font-size:12px;font-weight:700;letter-spacing:.14em;color:var(--red)}.crx-who{display:grid;grid-template-columns:42% 1fr;gap:clamp(24px,4vw,56px);align-items:center}.crx-wp img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}.crx-wl{list-style:none;margin:0;padding:0;display:grid;gap:14px}.crx-wl li{display:flex;gap:14px;align-items:flex-start;background:#fff;padding:18px 20px;box-shadow:0 6px 20px rgba(0,0,0,.05)}.crx-wl svg{flex:none;margin-top:2px}.crx-wl b{display:block;font-size:17px;font-weight:900}.crx-wl span{display:block;font-size:14px;color:#555;line-height:1.8;margin-top:4px}@media (max-width:900px){.crx-ng{grid-template-columns:repeat(2,1fr)}.crx-ng a:nth-child(3){border-left:0}.crx-ng a{border-top:1px solid #2a2a2a}.crx-roles,.crx-who{grid-template-columns:1fr}.crx-cards,.crx-cards.c4{grid-template-columns:repeat(2,1fr)}}@media (max-width:560px){.crx-role{grid-template-columns:1fr}.crx-rp{aspect-ratio:16/9;min-height:0}.crx-cards,.crx-cards.c4{grid-template-columns:1fr}}</style>`;
const CR_PAGES = [
  { file: 'recruit-career-sales.html', en: 'Sales Leader', ja: '営業部門のトップ・サブ候補',
    title: 'キャリア採用｜営業部門のトップ・サブ候補', desc: 'メディアブレインのキャリア採用。営業部長・副部長クラスの候補を募集しています。給与・待遇は応相談。山梨県甲府市。',
    hero: [2, '電話とパソコンで対応する社員', '84% 40%'], msgImg: [9, '電話で対応する社員', '62% 45%'], cta: [3, 'ご相談をうかがう打合せ', '60% 35%'],
    h: '営業が育つ組織を、<br><span class="nw">一緒につくる。</span>', lead: '営業部門を率いる、部長・副部長クラスの候補を募集しています。給与・待遇は、これまでのご経験とご希望をうかがって決めます（応相談）。',
    big: ['チームのトップは、それでも全体を勝利に導かなければなりません。', '人道「欠点を直すより、必殺技で戦う」', 'jindo/hissatsu-waza.html'],
    msg: '営業の現場で結果を出してきた方に、次はチーム全体を勝たせる側に立ってほしい。代表・黒田が毎朝社員に送っている言葉から、営業を率いる方に届けたいものを選びました。',
    quotes: [['自分の欠点や苦手なことは、それが得意な誰かに担ってもらう。これがチームで成功するためのセオリーです。', '人道「欠点を直すより、必殺技で戦う」', 'jindo/hissatsu-waza.html'], ['まず動かなければ、何も変わりません。', '人道「優先すべきを優先する。スピードは最大の武器」', 'jindo/yusen-subeki-wo-yusen.html'], ['これからの会社に必要なのは、倫理観と事業性の両方です。', '人道「会社は、一人の意識から変わる」', 'jindo/hitori-no-ishiki.html'], ['失敗や困難を恐れずに挑み、うまくいかない日も、一歩ずつ進み続けること。', 'ブランドビジョン「不屈と挑戦」', 'vision.html#brand']],
    roles: [['営業チームを率いる', '全国のOAディーラー様への提案型の法人営業（ビジネスパートナー）と、山梨県を中心とした直販（オフィスコンサルティング）。営業チームを、全体の勝利に導く役割です。'], ['営業が育つ組織をつくる', '個人技に頼らず、営業が育つ組織へ。メンバーそれぞれの得意を生かせるチームをつくります。'], ['お客様の役に立つ営業を広げる', 'オフィスコンサルティングが大切にしているのは、「売る」のではなく「お客様の役に立つ」を一番にすること。その考え方を、営業部門全体に広げます。'], ['部門をこえて連携する', '受発注・配送管理のCSチーム、ICT・Webの担当と連携し、見積りから納品完了までお客様を支えます。']],
    who: [['法人営業の経験がある方', '扱ってきた商材や業界は問いません。お客様に提案してきた経験を生かせます。'], ['チームをまとめた経験がある方', 'メンバーを育て、チームで成果を出すことに向き合ってきた方。'], ['数字にも、人にも向き合える方', '倫理観と事業性の両方を大切にできる方。'], ['まず動ける方', '心得の「まずやってみる」「やりぬく」を、自分の行動で示せる方。']],
    merit: [['business-bp.html', '扱う領域が広い', 'OA機器・オフィスサプライ・デジタル・ICTの総合商社。複合機からネットワーク機器、Webまで提案できます。'], ['business-am.html', '全国と地域の両方', '全国のOAディーラー様への卸売と、山梨の企業への直販。二つの営業の形があります。'], ['partner.html', '支える仕組みがある', '独自の受発注・販売管理システムと、山梨県南アルプス市の自社物流センターがあります。'], ['recruit.html#why', '休みを取りやすい', '完全週休2日制（土・日）と祝日に加え、5連休制度・バースデー休暇があります。転勤はありません。']] },
  { file: 'recruit-career-leader.html', en: 'Team Leader', ja: '各部門・各事業のリーダー候補',
    title: 'キャリア採用｜各部門・各事業のリーダー候補', desc: 'メディアブレインのキャリア採用。OA卸・直販・ICT・Web・飲食、グループ会社の各事業のリーダー候補を募集しています。給与・待遇は応相談。',
    hero: [10, 'ミーティングスペースでの打合せ', '60% 40%'], msgImg: [4, 'デスクで話す社員', '50% 40%'], cta: [7, '席での打合せ', '40% 40%'],
    h: '一人の意識から、<br><span class="nw">チームを動かす。</span>', lead: '各部門・各事業で、チームをまとめるリーダー候補を募集しています。給与・待遇は、これまでのご経験とご希望をうかがって決めます（応相談）。',
    big: ['大きなことを成すには、自分がもっと高いところに到達し、実践しなければなりません。そして、その高みに多くの人を連れていきたい。', '人道「人のためにやるほうが、人は力を出せる」', 'jindo/hito-no-tame.html'],
    msg: 'リーダーに求めるのは、指示を出すことよりも、自分が先に実践し、仲間を連れていくこと。代表・黒田の言葉から、チームをまとめる方に届けたいものを選びました。',
    quotes: [['先陣を行く者こそ相手を思いあい、笑顔を届けよう', 'スピリット', 'vision.html#spirit'], ['今の結果は、過去の行動からもたらされています。これからの結果は、今日からの行動で決まります。', '人道「欠点を直すより、必殺技で戦う」', 'jindo/hissatsu-waza.html'], ['毎日用意される困難や難題は、自分の心を磨くための材料です。', '人道「器を磨くとは、どういうことか」', 'jindo/utsuwa-wo-migaku.html'], ['悪口を言わず、いい言葉を使う。', '人道「正しさを説くより、耳を傾ける」', 'jindo/mottomo-mottomo.html']],
    roles: [['チームをまとめる', '担当する部門・事業のチームをまとめ、全体の勝利のために、何を最優先すべきかを決めて動かします。'], ['メンバーの得意を生かす', '欠点を直すより、必殺技で戦う。苦手なことは得意な誰かに担ってもらう、チームの形をつくります。'], ['理念を、現場の行動に', '経営理念・心得が、会議や日々の仕事の判断に生きるように、現場で実践します。'], ['仕組みをつくる', '任せっぱなしにせず、「できて当たり前」にとらわれずに、仕事の仕組みを整えます。']],
    who: [['チームをまとめた経験がある方', '役職の有無は問いません。仲間と一緒に成果を出してきた方。'], ['人の話に耳を傾けられる方', '正しさを説くより、まず相手の話を聞ける方。'], ['自分から変われる方', '相手に求める前に、自分はどうかを問える方。'], ['素直に、感謝を忘れない方', '心得の「素直」「感謝」「思いあう」を大切にできる方。']],
    fields: true,
    merit: [['group.html', '12の事業がある', 'グループ会社とメディアブレインの事業をあわせて12事業。経験を生かせる場があります。'], ['vision.html', '考え方が言葉になっている', '経営理念・8つの心得・ブランドビジョンを言葉とイラストで表しています。'], ['mbstory/index.html', '取り組みが見える', '毎月発行のデジタル社内報「MB STORY」で、社員の声と取り組みを発信しています。'], ['recruit.html#why', '休みを取りやすい', '完全週休2日制（土・日）と祝日に加え、5連休制度・バースデー休暇があります。転勤はありません。']] },
  { file: 'recruit-career-entrepreneur.html', en: 'Entrepreneur', ja: '起業家を目指す人',
    title: 'キャリア採用｜起業家を目指す人へ', desc: 'メディアブレインのキャリア採用。「1000社1000人の志の創出」を掲げる会社で、事業をつくる経験を積みたい方へ。給与・待遇は応相談。',
    hero: [11, 'メディアブレインの社員', '50% 40%'], msgImg: [8, 'オフィスでの一コマ', '45% 35%'], cta: [6, '打合せで話す社員', '54% 40%'],
    h: '<span class="nw">1000人の</span><span class="nw">アントレプレナー。</span><br><span class="nw">その一人へ。</span>', lead: 'メディアブレインは「1000社1000人の志の創出」を掲げています。いつか自分の事業を起こしたい方、事業をつくる経験を積みたい方を歓迎します。給与・待遇は応相談です。',
    big: ['一人ひとりの“こうなりたい”を、自分の手で起こせる社会をつくる挑戦だ。', 'ENTREPRENEURSHIP 1000', 'e1000.html'],
    msg: '代表・黒田は、著書『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』で、どん底からの再起を書いています。山梨の次世代に向けて「山梨で起業しよう！」と講演活動も行っています。',
    quotes: [['挑戦した人間の価値は、決して失われない。', 'ENTREPRENEURSHIP 1000', 'e1000.html'], ['一つが終わってもいい。終わらせなければいい。', 'ENTREPRENEURSHIP 1000', 'e1000.html'], ['今やらなければ、いつやるのか。今やらなければ、一生やらない。', '人道「動いたからこそ、見える景色がある」', 'jindo/ugoita-kara-mieru.html'], ['最大限の努力をして、あとは天命を待つ', '人道「我の力にあらず」', 'jindo/ware-no-chikara-ni-arazu.html']],
    roles: [['この街の当事者として動く', '「誰かがやるだろう」ではなく、自分たちが、この街の当事者になる。担当する仕事を、自分の事業のつもりで動かします。'], ['事業の現場を知る', 'OA卸・直販・ICT・Web・飲食、そしてグループ会社。12の事業の現場から、事業がどう回っているかを学べます。'], ['挑戦を形にする', '一社の小さな一歩が、新たな事業、新たな雇用につながる。ENTREPRENEURSHIP 1000 が描く流れを、一緒に動かします。'], ['利益の使い道を考える', '利益は目的ではなく、手段。その利益をどこに、誰のために使うのかを考えられる人になります。']],
    who: [['自分の事業を持ちたい方', '時期や分野が決まっていなくてもかまいません。'], ['「この街をこうしたい」がある方', '自分の意思で立ち上がり、自分の手で現実を変えていきたい方。'], ['失敗を恐れず挑戦できる方', 'スピリットの「失敗ウェルカム！チャレンジした素直な証。」に共感できる方。'], ['人のために力を出せる方', '自分の欲のためだけでなく、誰かのために動ける方。']],
    fields: true,
    merit: [['e1000.html', '1000社を目指す会社', '「1000社。1000人のアントレプレナー。」を、本気で目指しています。'], ['group.html', '9社・12事業のグループ', '教材、スポーツ施設、事業承継・事業再建の支援、果物の通販、食肉、サッカークラブまで、さまざまな事業があります。'], ['book.html', '代表の経営を近くで見られる', '倒産寸前からの再起と、職場づくりを語る著書があります。'], ['jindo.html', '考えを言葉で受け取れる', '代表のブログ「人道」で、経営・仕事・人についての考えを綴っています。']],
    note: '独立や新規事業についての具体的な形は、面談でご相談ください。' },
];
for (const c of CR_PAGES) {
  const top = phero(c.en, c.ja, '').replace('<a href="index.html">HOME</a> / ', '<a href="index.html">HOME</a> / <a href="recruit.html">採用情報</a> / <a href="recruit.html#career">キャリア採用</a> / ');
  page(c.file, c.title, c.desc, top + `
<section class="cr-hero"><div class="cr-bg">${ofi(c.hero[0], c.hero[1], c.hero[2], '100vw', false)}</div><div class="wrap cr-hc">
<p class="cr-en rv">CAREER ／ ${c.en.toUpperCase()}</p>
<h2 class="cr-h rv"><small>キャリア採用｜${c.ja}</small>${c.h}</h2>
<p class="cr-lead rv">${c.lead}</p>
<div class="cr-hb rv"><a class="btn white" href="${ENTRY_JOB('career-' + c.file.replace(/^recruit-career-|.html$/g, ''))}">この職種にエントリー →</a><a class="btn line-w" href="${TALK_URL}">まずは話を聞いてみる（カジュアル面談）</a><a class="btn line-w" href="#cr-req">募集要項を見る</a></div></div></section>
${crNum()}${CRX_CSS}

<section class="cr-msg"><div class="wrap">${sh('Message', '代表・黒田の言葉から')}
<div class="cr-mg"><div class="cr-mi rv">${ofi(c.msgImg[0], c.msgImg[1], c.msgImg[2], '(max-width:760px) 100vw, 40vw')}</div>
<div><p class="cr-big rv">「${c.big[0]}」</p>
<p class="cr-src rv"><a href="${c.big[2]}">${c.big[1]} →</a></p>
<p class="cr-p rv">${c.msg}</p>
<p class="rv" style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px 24px;font-size:13.5px;font-weight:700"><a class="cr-ln" href="book.html">著書を見る →</a><a class="cr-ln" href="jindo.html">人道を読む →</a><a class="cr-ln" href="e1000.html">ENTRE 1000 を見る →</a></p></div></div>
<div class="cr-qs">${c.quotes.map(([q, s, h]) => crQ(q, s, h)).join('')}</div></div></section>

<section class="soft"><div class="wrap">${sh('Role', '期待する役割')}
${crRoles(c.roles, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((n) => ![c.hero[0], c.msgImg[0], c.cta[0]].includes(n)))}</div></section>
${c.fields ? `
<section><div class="wrap">${sh('Fields', '活躍の場（事業・グループ会社）', 'group.html')}
<div class="crx-cards">${[['business-bp.html', 'オフィス機器・サプライ卸売（ビジネスパートナー）'], ['business-am.html', 'オフィスコンサルティング（法人直販）'], ['business-it.html', 'ICT（デジタルソリューション）'], ['sites/concierge/index.html', 'Web（MBコンシェル）'], ['business-food.html', '飲食事業部'], ['group.html', `MBグループ（${GROUP_COS.filter((g) => g.id !== 'mediabrain').map((g) => g.short || g.name).join('・')}）`]].map(([h, b]) => `<a href="${h}" class="crx-card rv">${crImg(h)}<span class="tx"><b>${b}</b><i>VIEW →</i></span></a>`).join('')}</div></div></section>` : ''}

<section${c.fields ? ' class="soft"' : ''}><div class="wrap">${sh('Who We Want', '求める経験・人物像')}
${crWho(c.who, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((n) => ![c.hero[0], c.msgImg[0], c.cta[0]].includes(n)).at(-2))}
<p class="note rv" style="margin-top:18px;font-size:13px;color:var(--mute)">すべてに当てはまらなくてもかまいません。まずはお話ししましょう。${c.note || ''}</p></div></section>

<section${c.fields ? '' : ' class="soft"'}><div class="wrap">${sh('Attraction', 'このポジションの魅力')}
<div class="crx-cards c4">${c.merit.map(([h, b, p]) => `<a href="${h}" class="crx-card rv">${crImg(h)}<span class="tx"><b>${b}</b><span class="p">${p}</span><i>VIEW →</i></span></a>`).join('')}</div></div></section>

<section class="soft" id="cr-req"><div class="wrap">${sh('Requirements', '募集要項')}
${crReqTbl(['募集ポジション', `${c.ja}<small>管理職・スペシャリスト・幹部クラスのポジションです。</small>`])}</div></section>

${crFlowSec}

<section class="soft"><div class="wrap">${sh('Other Positions', 'ほかのキャリア採用ポジション', 'recruit.html#career')}
${crPosCards(c.file)}</div></section>

${crCta(c.cta[0], c.cta[1], c.cta[2], 'その経験を、<br>一緒に、次の挑戦へ。', 'career-' + c.file.replace(/^recruit-career-|.html$/g, ''))}`, { noCta: true });
}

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
<button class="btn f-sub" type="submit">エントリーする →</button><p class="fs" role="status" aria-live="polite"></p></form></div></section>`, { noCta: true, noindex: true }); // 応募は採用サイトのフォームに一本化。entry.html は残すがリンクを外し、noindex・サイトマップ対象外

// 問い合わせ前の不安に答える FAQ（2026-10-18）。フォームの実際の動きと受付時間の記載だけで書く
const CONTACT_FAQ = [
  ['当社と取引がなくても問い合わせできますか？', 'はい。はじめての方からのご相談もお受けしています。フォームの「当社とのお取引」で「はじめて」をお選びください。'],
  ['まだ何を頼むか決まっていません。相談だけでもいいですか？', 'はい。「いま困っていること」をお書きいただければ、整理するところからご一緒します。文章にしにくいときは、声のメッセージ（任意・3分まで）でもお伝えいただけます。'],
  ['希望日を選んだら、その日に決まりますか？', 'まだ確定ではありません。いただいた候補をもとに担当者が日程を決め、メールでご連絡します。オンライン・ご訪問のどちらでも対応します。'],
  ['資料請求だけでも希望日を入れる必要がありますか？', 'いいえ。お問い合わせ種別で「資料請求」を選ぶと、希望日の欄は表示されません。「無料診断・無料試算・無料デモ」では、希望日は任意です。'],
  ['資料請求や無料診断の申し込みでは、何を入力すればいいですか？', '必須は、会社名・ご担当者名・メールアドレスと、個人情報の取扱いへの同意だけです。ほかの項目は任意です。'],
  ['電話で連絡がきますか？', 'フォームの「ご希望の連絡方法」で、メール・電話・オンライン・ご訪問からお選びいただけます。'],
  ['いつ返事がもらえますか？', '受付時間は月〜金 9:30〜18:00です。土日祝日・年末年始・夏期休暇中にいただいたお問い合わせは、翌営業日以降のご連絡となります。'],
  ['個人でも問い合わせできますか？', 'このフォームは法人のお客様向けです。個人のお客様への直接販売は行っておりません。'],
];
page('contact.html', 'お問い合わせ｜OA機器・ICT・HPのご相談', 'OA機器・複合機、ICT、ホームページ、採用のご相談はこちら。電話 055-268-2960。山梨県甲府市のメディアブレイン。', phero('Contact', 'お問い合わせ', 'OA機器・ICT・ホームページ・採用など、お気軽にご相談ください。') + `
<section><div class="wrap"><p>お電話でのお問い合わせ　<a class="tel" href="tel:${TEL}">${TEL}</a></p>${HIKARI_URL ? `<div class="hk-box"><p><b>AIコンシェルジュ「ヒカリ」に相談する</b>${HK_LEAD}</p>${hkLink('contact.html', 'btn line', 'AIコンシェルに相談 ↗')}</div>` : ''}
<p class="note">受付時間 月〜金 9:30〜18:00。土日祝日・年末年始・夏期休暇中は、翌営業日以降の対応となります。内容によっては、メール以外の方法でご回答する場合があります。法人のお客様向けのフォームです（個人のお客様への直接販売は行っておりません）。</p>
<form data-form="contact" novalidate>
<label>お問い合わせ種別<small>必須</small><select name="kind" required><option value="">選択してください</option>${opt([['docs', '資料請求'], ['trial', '無料診断・無料試算・無料デモの申し込み'], ['quote', 'お見積り依頼'], ['consult', 'ご相談（導入・制作・経営など）'], ['partner', 'ご販売店様（卸）のご相談'], ['other', 'その他']])}</select></label>
<label>会社名<small>必須</small><input name="company" data-l="会社名" autocomplete="organization" required></label>
<label>ご担当者名<small>必須</small><input name="name" data-l="お名前" autocomplete="name" required></label>
<label>メールアドレス<small>必須</small><input name="email" data-l="メール" type="email" autocomplete="email" required></label>
<details class="f-more" data-more open><summary>ほかの項目も入力する（すべて任意）</summary><div class="f-more-in">
<label>ご関心のあるコト<select name="topic" data-l="関心分野"><option value="">選択してください</option>${opt([['sales', '営業が育ち、売上が伸びる（GROWTH PLUS+・AIテレアポ）'], ['energy', '電気代を減らしたい（節電・アイグリーズ）'], ['web', '問い合わせ・応募が来るHP'], ['people', 'カスハラ対策'], ['office', '複合機・プリンター・OA機器'], ['ict', 'ビジネスフォン・PC・セキュリティ'], ['place', 'デジタルサイネージ・ビッグパッド・オフィス家具'], ['brand', 'インナーブランディング'], ['outer', 'アウターブランディング（ロゴ・会社案内・HP・動画・イベント）'], ['newsletter', '社内報制作'], ['ai', 'AI活用・AIアプリ開発'], ['training', '人財育成・研修（COMMUNIA）'], ['consulting', '経営・組織づくり（代表によるコンサルティング）'], ['food', '飲食事業（キッチンカー・店舗）'], ['field', '店舗・製造・物流・ヘルスケアの機器（POS・IoTなど）'], ['other', 'その他']])}</select></label>
<label>電話番号<input name="tel" data-l="電話" type="tel" autocomplete="tel"></label>
<label>当社とのお取引<select name="client" data-l="お取引"><option value="">選択してください</option>${opt([['yes', 'あり（担当者がいる）'], ['no', 'はじめて'], ['unknown', '分からない']])}</select></label>
<label>ご希望の連絡方法<select name="via" data-l="連絡方法"><option value="">選択してください</option>${opt([['mail', 'メール'], ['tel', '電話'], ['online', 'オンラインで話したい'], ['visit', '来てほしい']])}</select></label>
<label>お問い合わせ内容（いま困っていること）<textarea name="msg" data-l="内容" placeholder="困っていること、対象の業務、ご希望の時期などをお書きください"></textarea></label><input type="hidden" name="sc">
<div class="vm" data-voice hidden><p class="vm-h">文章にしにくいときは、声でお伝えください<small>任意・3分まで</small></p><p class="vm-n">ボタンを押して話し、終わったら「止める」。聞き直してから送信できます。録音はこのフォームの送信時に、ほかの内容と一緒に当社へ届きます。</p><div class="vm-c"><button type="button" class="btn line vm-rec">● 録音する</button><span class="vm-t" aria-live="polite"></span><audio class="vm-a" controls hidden></audio><button type="button" class="vm-x" hidden>録り直す</button></div></div>
<fieldset class="slots" data-slots><legend>ご提案のお打ち合わせ 希望日<small data-slot-req>1つ以上</small></legend><p class="note" style="margin-top:0">平日の候補を1〜3つお選びください。担当者が日程を決めて、メールでご連絡します（オンライン・ご訪問のどちらでも）。</p>${[1, 2, 3].map((i) => `<div class="slot"><span>第${i}希望</span><input type="date" name="slot${i}_date" data-l="第${i}希望" aria-label="第${i}希望の日付"><select name="slot${i}_time" aria-label="第${i}希望の時間帯">${opt([['any', '時間はいつでも'], ['am', '午前（10:00〜12:00）'], ['pm', '午後（13:00〜15:00）'], ['late', '夕方（15:00〜17:00）']])}</select><select name="slot${i}_start" aria-label="第${i}希望の開始時刻" data-start hidden><option value="">開始時刻はおまかせ</option></select><input type="time" name="slot${i}_custom" step="600" aria-label="第${i}希望の開始時刻（自由入力）" data-custom hidden></div>`).join('')}<p class="note" style="margin:0">お打ち合わせは1時間です。時間帯を選ぶと開始時刻も選べます（「その他の時刻」で10:30なども指定できます）。</p></fieldset>
</div></details>
${consent}${hp}
<p class="f-note" data-fnote aria-live="polite"></p>
<button class="btn f-sub" type="submit">送信する →</button><p class="fs" role="status" aria-live="polite"></p></form></div></section>
${faqSec(CONTACT_FAQ, ' class="soft"')}`, { noCta: true });

page('thanks.html', '送信ありがとうございました', 'フォームの送信が完了しました。', phero('Thanks', '送信ありがとうございました', '') + `
<section><div class="wrap"><p class="lead" style="max-width:720px">内容を受け付けました。担当者より、営業日にあわせてご連絡いたします。土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります。お急ぎの場合は、お電話ください。</p>
<p class="note" style="max-width:720px;margin-top:16px">ご入力いただいたメールアドレスに、受付番号を記載した確認メールをお送りしました。届かない場合は、迷惑メールのフォルダをご確認いただくか、お電話でお問い合わせください。</p>
<p style="margin-top:20px"><a class="tel" href="tel:${TEL}">${TEL}</a></p>
<p style="margin-top:32px"><a class="btn line" href="index.html">トップページへ戻る</a></p></div></section>
${(() => {
  // 次の一歩（申込種別 k・関心分野 tp に合わせて出し分け。2026-11-29）。中身はサイト内の既存ページだけ
  const SV = { sales: ['service.html#k-sales', '営業が育ち、売上が伸びる'], energy: ['service.html#k-energy', '電気代を減らす（節電）'], web: ['web.html', '売れるHP（ホームページ制作）'], people: ['service.html#k-people', 'カスハラ対策'], office: ['service.html#k-office', 'OA・複合機'], ict: ['service.html#k-ict', 'ICT・セキュリティ'], place: ['service.html#k-place', '場づくり（サイネージ・ビッグパッド・家具）'], brand: ['inner-branding.html', 'インナーブランディング'], outer: ['branding.html', 'ブランディング（インナー・アウター）'], newsletter: ['newsletter-service.html', '社内報制作'], ai: ['ai-dev.html', 'AIアプリ開発'], training: ['service.html#k-people', '人と組織づくり'], consulting: ['consulting.html', '代表によるコンサルティング'], food: ['business-food.html', '飲食事業'], field: ['products.html#pc-store', '店舗・製造・物流の商品'] };
  const WK0 = Object.fromEntries(Object.keys(SV).map((t) => [t, cases.filter((c) => c.topic === t).slice(0, 2).map((c) => [`works/${c.slug}.html`, c.name])]));
  const data = JSON.stringify({ sv: SV, wk: WK0 }).replace(/</g, '\\u003c');
  return `<section class="soft th-next" id="next"><div class="wrap">${sh('Next', 'お返事までのあいだに')}
<p class="lead rv" data-th-lead style="margin:-12px 0 28px">ご連絡の前に、よろしければこちらもご覧ください。</p>
<div class="grid3" data-th-cards>
<a class="bz-link rv" href="works.html" data-th="wk"><small class="sol-k">CASE</small><b>導入事例を見る</b><span>山梨県内のお客様の導入事例をまとめています。</span><i>VIEW</i></a>
<a class="bz-link rv" href="selfcheck.html"><small class="sol-k">SELF CHECK</small><b>かんたんセルフチェック</b><span>当てはまるものを選ぶだけで、近い課題と解決の進め方がわかります。お打ち合わせ前の整理にも使えます。</span><i>VIEW</i></a>
<a class="bz-link rv" href="service.html" data-th="sv"><small class="sol-k">SERVICE</small><b>サービス一覧</b><span>OA機器・ICT・ホームページ・人と組織づくりまで、窓口ひとつでお受けしています。</span><i>VIEW</i></a>
</div>
<p class="rv" style="margin-top:24px"><a href="solutions.html" style="color:var(--red);font-weight:700">課題から探す →</a>　<a href="blog.html" style="color:var(--red);font-weight:700">お役立ちブログ →</a></p></div></section>
<script>(function(){var D=${data},q=new URLSearchParams(location.search),k=q.get('k')||'',tp=q.get('tp')||'',t=q.get('t')||'';
var sec=document.getElementById('next');if(t==='entry'){sec.querySelector('[data-th-lead]').textContent='メディアブレインのことを、もう少し知っていただけたらうれしいです。';sec.querySelector('[data-th-cards]').innerHTML='<a class="bz-link" href="recruit.html#jobs"><small class="sol-k">JOBS</small><b>募集中の職種</b><span>仕事内容・給与・休みをまとめています。</span><i>VIEW</i></a><a class="bz-link" href="vision.html"><small class="sol-k">VISION</small><b>ビジョン</b><span>経営理念・心得・ブランドビジョン。</span><i>VIEW</i></a><a class="bz-link" href="mbstory/index.html"><small class="sol-k">MB STORY</small><b>社内報</b><span>社内の様子や社員を紹介しています。</span><i>VIEW</i></a>';return}
var lead={docs:'資料をご用意するあいだに、導入事例やセルフチェックもご覧ください。',trial:'診断・試算の準備のあいだに、導入事例やセルフチェックもご覧ください。',consult:'お打ち合わせの前に、セルフチェックで気になることを整理しておくと、話が早く進みます。',quote:'お見積りのご連絡の前に、関連する導入事例もご覧ください。'}[k];if(lead)sec.querySelector('[data-th-lead]').textContent=lead;
var sv=D.sv[tp],a=sec.querySelector('[data-th=sv]');if(sv){a.href=sv[0];a.querySelector('b').textContent=sv[1];a.querySelector('span').textContent='ご関心のある分野のページです。使える商品・サービスと進め方をまとめています。';}
var wk=D.wk[tp]||[],w=sec.querySelector('[data-th=wk]');if(wk.length){w.href=wk[0][0];w.querySelector('b').textContent='導入事例：'+wk[0][1];w.querySelector('span').textContent='ご関心の分野に近い導入事例です。ほかの事例は導入実績の一覧でご覧いただけます。';}
})();</script>`;
})()}`, { noCta: true, noindex: true });

// ---------- ENTREPRENEURSHIP 1000（2026-10-29 黒田さん「前のほうがいい」で本番デザインに戻した。新デザイン案は e1000-v2.html） (manifesto; text from 「私たちが本気でやろうとしていることは」) ----------
const ln = (...t) => t.map((x) => `<span class="rv">${x}</span>`).join('');
page('e1000.html', 'ENTREPRENEURSHIP 1000', '1000社。1000人のアントレプレナー。そのためのアントレプレナーシップの醸成。一人ひとりの“こうなりたい”を、事業として起こしていく挑戦です。', `

<section class="entre-opening" aria-labelledby="entre-title">
  <picture><source media="(max-width:760px)" srcset="assets/office-2026/office-11-800.webp"><img src="assets/office-2026/office-11-1600.webp" alt="" fetchpriority="high"></picture>
  <div class="wrap entre-opening-copy"><p class="entre-name">ENTREPRENEURSHIP <strong>1000</strong></p>
  <h1 id="entre-title">この街の未来を、<br><em>自分の手でつくる。</em></h1>
  <p>1000社。1000人のアントレプレナー。<br>そのためのアントレプレナーシップを、山梨から。<br>「この街をこうしたい」という一人の“こうなりたい”から、すべては始まる。</p>
  <div class="entre-actions"><a class="btn" href="#entre-join">この挑戦に参加する →</a><a class="btn line-w" href="#entre-manifesto">マニフェストを読む ↓</a></div></div>
</section>

<div class="e-marq" aria-hidden="true"><div>${'<span>ONE THOUSAND ENTREPRENEURS</span><span>1000 COMPANIES</span><span>1000 CHALLENGES</span><span>RUN THE CIRCLE OF LIFE POWER</span>'.repeat(2)}</div></div>

<section class="ch ph" id="entre-manifesto" style="--bg:url(assets/p-mind.jpg)"><div class="wrap">
<div class="no rv">01 ／ MANIFESTO</div>
<h2 class="rv">それは単なる数字ではない。</h2>
<h2 class="rv hot-t">一人ひとりの“こうなりたい”を、<br>自分の手で起こせる社会をつくる挑戦だ。</h2>
<div class="txt">${ln('誰かが決めた正解に、合わせるだけの人生じゃなくていい。自分の“こうなりたい”は、自分の手で起こせる。')}
${ln('「この街をこうしたい」「こんな未来を残したい」。その“こうなりたい”を胸に、自分の意思で一歩を踏み出し、自分の手で現実を変えていく。そのためのアントレプレナーシップを、一人ひとりの中に育てていく。')}</div></div></section>

<section class="ch ph grp" style="--bg:url(assets/office-2026/office-11-1600.webp);--bg-sp:url(assets/office-2026/office-11-800.webp)"><div class="wrap">
<div class="no rv">02 ／ 当事者</div>
<h2 class="rv">誰かに期待する前に、<br>自分たちが、<em>この街の当事者</em>になる。</h2>
<p class="rv">それが、私たちの考えるまちづくりだ。「誰かがやるだろう」ではなく、自分たちから動く。この街の“こうなりたい”を、自分ごととして起こしていく。</p></div></section>

<section class="ch ph" style="--bg:url(assets/c-medicos.jpg)"><div class="wrap">
<div class="no rv">03 ／ PROFIT</div>
<h2 class="rv xl">利益の<em>先</em>にあるもの</h2>
<p class="rv">私たちは、事業を通じて利益を生むことを大切にしている。利益は、価値を生み出した結果だ。そして本当に大切なのは、その利益を、どこに使うのか。誰のために使うのか。そこに、企業の存在価値がある。</p>
<p class="rv">私たちは、自らの意思で稼ぎ、その利益を、この街の“こうなりたい”に投資する。</p></div></section>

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

<!-- 2026-12-23 黒田さん指示: 05 REDEFINE FAILURE の背景を Downloads/IMG_5338.JPG（みんなの集合写真）に -->
<section class="ch ph reveal" style="--bg:url(assets/e1000-redefine-failure.webp)"><div class="wrap">
<div class="no rv">05 ／ REDEFINE FAILURE</div>
<h2 class="rv">事業が終わること。会社が解散すること。<br>それは、この社会では「失敗」と呼ばれる。</h2>
<h2 class="rv hot-t" style="margin-top:.6em">しかし、私たちはそうは考えない。</h2>
<div class="txt">${ln('もちろん、すべてがうまくいくわけではない。むしろ、うまくいかないことの方が多いかもしれない。時代は変わる。価値観も変わる。必要とされていた事業が、ある日突然、役目を終えることもある。', '挑戦した人間の価値は、決して失われない。', '終わりは、必ず訪れる。だが、それは“終焉”ではない。')}</div>
<div class="quote rv"><b>私たちには、1000の仲間がいる。<br>1000の挑戦がある。</b><p>一つが終わってもいい。<em>終わらせなければいい。</em><br>別の場所で、別の形で、また価値を生み出せばいい。<br>その人の価値は、絶対に消えない。</p></div></div></section>

<section class="ch ph" style="--bg:url(assets/p-intern.jpg)"><div class="wrap">
<div class="no rv">06 ／ BREAK THE STRUCTURE</div>
<h2 class="rv xl">「失敗したら終わり」から、<br><em>「何度でも起こせる」へ。</em></h2>
<div class="pillars">
<div class="rv"><b>01</b><h3>挑戦した人間が、<br>報われる社会。</h3></div>
<div class="rv"><b>02</b><h3>倒れても、<br>また立ち上がれる環境。</h3></div>
<div class="rv"><b>03</b><h3>人が、夢を<br>諦めなくていい仕組み。</h3></div></div>
<p class="rv" style="margin-top:40px">そのために、<b style="color:#fff">1000の会社</b>を生み出し、そのためのアントレプレナーシップを醸成する。これは理想論ではない。私たちの出発点であり、どれだけ時代が変わっても変わることのない根拠である。</p></div></section>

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
<div class="rv" style="display:flex;gap:14px;flex-wrap:wrap;margin-top:36px"><a class="btn" id="entre-join" href="contact.html?kind=consult&amp;ref=ENTRE%201000">1000のうちの一人になる →</a><a class="btn line-w" href="vision.html">経営理念を見る</a></div></div></section>`, { css: '<link rel="stylesheet" href="e1000.css">', cls: ' class="e"', noCta: true });

// ---------- ENTREPRENEURSHIP 1000 新デザイン（2026-10-29 黒田さん依頼「今のものも保存して、新しいものに」）。案として e1000-v2.html に保存（noindex） ----------
// コンセプト: 「1000の点」。1000人のアントレプレナーを1000個の点で表し、一つずつ灯っていく。文言は旧デザインと同じ（マニフェスト原文）。黒基調。
{
  const E2_CH = (no, en, body, img) => `<section class="e2-ch${img ? ' e2-img' : ''}"><div class="e2-w">
<div class="e2-side"><div class="e2-num" aria-hidden="true">${no}</div><div class="e2-en">${en}</div></div>
<div class="e2-body">${body}</div>${img ? `<figure class="e2-fig rv"><img src="assets/${img[0]}" alt="" loading="lazy" style="object-position:${img[1] || '50% 50%'}"></figure>` : ''}</div></section>`;
  const e2ln = (...t) => t.map((x) => `<p class="e2-line rv">${x}</p>`).join('');
  page('e1000-v2.html', 'ENTREPRENEURSHIP 1000（新デザイン案）', '1000社。1000人のアントレプレナー。そのためのアントレプレナーシップの醸成。一人ひとりの“こうなりたい”を、事業として起こしていく挑戦です。', `
<section class="e2-hero" id="e2-hero">
<div class="e2-dots" id="e2-dots" aria-hidden="true"></div>
<div class="e2-hc">
<p class="e2-kicker"><span>アントレプレナーシップ</span>ENTREPRENEURSHIP</p>
<div class="e2-1000" aria-label="1000"><span>1</span><span>0</span><span>0</span><span>0</span></div>
<h1>1000社。<br class="sp">1000人のアントレプレナー。</h1>
<p class="e2-lead">そのための、<br>アントレプレナーシップの醸成。</p></div>
<div class="e2-count" aria-hidden="true"><b id="e2-n">0000</b><span>/ 1000</span></div>
<div class="e2-meta" aria-hidden="true"><span>Media Brain</span><span>Yamanashi, Japan</span><span>Since 2008</span></div>
<div class="e2-scroll" aria-hidden="true">SCROLL</div></section>

<div class="e2-marq" aria-hidden="true"><div>${'<span>ONE THOUSAND ENTREPRENEURS</span><i></i><span>1000 COMPANIES</span><i></i><span>1000 CHALLENGES</span><i></i><span>RUN THE CIRCLE OF LIFE POWER</span><i></i>'.repeat(2)}</div></div>

${E2_CH('01', 'Manifesto', `<h2 class="rv">それは単なる数字ではない。</h2>
<h2 class="rv e2-red">一人ひとりの“こうなりたい”を、<br>自分の手で起こせる社会をつくる挑戦だ。</h2>
${e2ln('誰かが決めた正解に、合わせるだけの人生じゃなくていい。自分の“こうなりたい”は、自分の手で起こせる。', '「この街をこうしたい」「こんな未来を残したい」。その“こうなりたい”を胸に、自分の意思で一歩を踏み出し、自分の手で現実を変えていく。そのためのアントレプレナーシップを、一人ひとりの中に育てていく。')}`, ['p-mind.jpg'])}

${E2_CH('02', '当事者', `<h2 class="rv">誰かに期待する前に、<br>自分たちが、<em>この街の当事者</em>になる。</h2>
${e2ln('それが、私たちの考えるまちづくりだ。「誰かがやるだろう」ではなく、自分たちから動く。この街の“こうなりたい”を、自分ごととして起こしていく。')}`, ['office-2026/office-11-1600.webp', '50% 40%'])}

${E2_CH('03', 'Profit', `<h2 class="rv e2-xl">利益は目的ではない。<br><em>手段である。</em></h2>
${e2ln('私たちは、事業を通じて利益を生むことを大切にしている。利益は、価値を生み出した結果だ。そして本当に大切なのは、その利益を、どこに使うのか。誰のために使うのか。そこに、企業の存在価値がある。', '私たちは、自らの意思で稼ぎ、その利益を、この街の“こうなりたい”に投資する。')}`)}

${E2_CH('04', 'The Power of 1000', `<h2 class="rv">一社では小さな一歩。<br>1000社集まれば、<em>数千万円規模の意思</em>。</h2>
${e2ln('たとえば、各社が生み出した利益の中から、毎月わずか数万円を街づくりに使う。')}
<div class="e2-calc rv">
<div class="e2-ctl">
<label><span>参加する会社の数</span><b><output id="o-n">1000</output>社</b><input id="r-n" type="range" min="1" max="1000" value="1000"></label>
<label><span>1社あたりの毎月の拠出</span><b><output id="o-m">3</output>万円</b><input id="r-m" type="range" min="1" max="10" value="3"></label>
<small>※ イメージ試算です。実際の拠出額・方法を定めるものではありません。</small></div>
<div class="e2-res"><span>毎月、街に回る意思</span><b id="o-r">3,000万円</b><span id="o-y">年間 3億6,000万円</span></div></div>
<ol class="e2-chain rv">${['一社の小さな一歩', '1000社の意思', '新たな事業', '新たな雇用', '次の誰かが、この街に関わる理由'].map((t) => `<li>${t}</li>`).join('')}</ol>`)}

<section class="e2-slab"><div class="e2-w1">
<p class="e2-en rv">05 ／ Redefine Failure</p>
<h2 class="rv">事業が終わること。会社が解散すること。<br>それは、この社会では「失敗」と呼ばれる。</h2>
<p class="e2-big rv">しかし、私たちは<br>そうは考えない。</p>
<div class="e2-slab-t">${e2ln('もちろん、すべてがうまくいくわけではない。むしろ、うまくいかないことの方が多いかもしれない。時代は変わる。価値観も変わる。必要とされていた事業が、ある日突然、役目を終えることもある。', '挑戦した人間の価値は、決して失われない。', '終わりは、必ず訪れる。だが、それは“終焉”ではない。')}</div>
<blockquote class="e2-q rv"><b>私たちには、1000の仲間がいる。<br>1000の挑戦がある。</b><p>一つが終わってもいい。<em>終わらせなければいい。</em><br>別の場所で、別の形で、また価値を生み出せばいい。<br>その人の価値は、絶対に消えない。</p></blockquote></div></section>

${E2_CH('06', 'Break the Structure', `<h2 class="rv e2-xl">「失敗したら終わり」から、<br><em>「何度でも起こせる」へ。</em></h2>
<div class="e2-pil">${['挑戦した人間が、<br>報われる社会。', '倒れても、<br>また立ち上がれる環境。', '人が、夢を<br>諦めなくていい仕組み。'].map((h, i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3></div>`).join('')}</div>
${e2ln('そのために、<strong>1000の会社</strong>を生み出し、そのためのアントレプレナーシップを醸成する。これは理想論ではない。私たちの出発点であり、どれだけ時代が変わっても変わることのない根拠である。')}`)}

${E2_CH('07', 'Circle of Life Power', `<h2 class="rv">私たちが目指すのは、<br><em>「生きる力が循環する社会」</em>。</h2>
${e2ln('一人の挑戦が、誰かを支え、その支えが、また次の挑戦を生む。この循環を、社会の中に実装する。')}
<div class="e2-cyc rv" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86"/><circle class="e2-arc" cx="100" cy="100" r="86"/></svg><span class="c1">一人の挑戦</span><span class="c2">誰かを支える</span><span class="c3">次の挑戦を生む</span><b>生きる力</b></div>`)}

<section class="e2-final"><div class="e2-dots e2-dots-f" aria-hidden="true"></div><div class="e2-w1">
<p class="e2-en rv">Final Question</p>
<h2 class="rv">その事業は、<br>その挑戦は、<br><em>生きる力を回しているか。</em></h2>
<p class="rv">この問いに、真正面から向き合い続ける。それが、私たちの経営である。</p>
<p class="rv e2-mis">メディアブレインのミッション ― 「1000社1000人の志の創出を、応援で溢れる地域づくりを実現し、共感と調和を通じて、歓喜と感動に満ちた未来を共に形創る」（<a href="vision.html#brand">ブランドビジョン</a>）</p>
<div class="rv e2-cta"><a class="btn" href="contact.html">1000のうちの一人になる →</a><a class="btn line-w" href="vision.html">経営理念を見る</a></div></div></section>
<script>(()=>{
  const box=document.getElementById('e2-dots'),num=document.getElementById('e2-n');if(!box)return;
  const N=1000,frag=document.createDocumentFragment(),ds=[];
  for(let i=0;i<N;i++){const d=document.createElement('i');frag.appendChild(d);ds.push(d)}box.appendChild(frag);
  const f=document.querySelector('.e2-dots-f');if(f)f.innerHTML='<i></i>'.repeat(N);
  const order=ds.map((d,i)=>i).sort(()=>Math.random()-.5);
  const fin=()=>{ds.forEach(d=>d.classList.add('on'));num.textContent='1000';box.classList.add('done')};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fin();
  let k=0;const t0=performance.now(),dur=4200;
  const step=(t)=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,2.2),to=Math.round(e*N);
    while(k<to){ds[order[k]].classList.add('on');k++}num.textContent=String(k).padStart(4,'0');
    if(p<1)requestAnimationFrame(step);else box.classList.add('done')};
  setTimeout(()=>requestAnimationFrame(step),600);
})()</script>`, { css: '<link rel="stylesheet" href="e1000-v2.css">', cls: ' class="e e2"', noCta: true, noindex: true });
}



const homeHighlights = [
  ['受賞', '2025-03', '「日本でいちばん大切にしたい会社」大賞 審査員特別賞', 'book.html', 'ceo-cut-a.webp', '日本でいちばん/大切にしたい会社'],
  ['メディア掲載', '2026-12', '月刊誌『企業実務』「事例研究」で紹介', 'news/2026-12-kigyo-jitsumu.html', 'news/2026-12-kigyo-jitsumu-1.webp', '企業実務'],
  // 2026-12-03 Instagram の新着6件
  ['講演', '2026-11', '山梨採用サミット2026に登壇', 'news/2026-11-yamanashi-saiyo-summit.html', 'news/2026-11-yamanashi-saiyo-summit-1.webp', '山梨採用/サミット2026'],
  ['メディア掲載', '2026-11', 'WEBメディア「coki（公器）」にインタビュー掲載', 'news/2026-11-coki.html', 'news/2026-11-coki-1.webp', 'coki'],
  ['講演', '2026-11', '静岡県中小企業革新フォーラム21で講演', 'news/2026-11-shizuoka-forum21.html', 'news/2026-11-shizuoka-forum21-1.webp', '中小企業/革新フォーラム21'],
  ['メディア掲載', '2026-11', '月刊誌『PHP』「私の信条」に掲載', 'news/2026-11-php-shinjo.html', 'news/2026-11-php-shinjo-1.webp', 'PHP'],
  ['メディア掲載', '2026-11', '経営者インタビューメディア「社長名鑑」に掲載', 'news/2026-11-shacho-meikan.html', 'news/2026-11-shacho-meikan-1.webp', '社長名鑑'],
  ['講演', '2026-11', '関東財務局「事業者支援スキルアップゼミ」に登壇', 'news/2026-11-kanto-zaimu-seminar.html', 'news/2026-11-kanto-zaimu-seminar-1.webp', '関東財務局'],
  ['講演', '2026-10', '甲斐市立敷島中学校で「山梨で起業しよう！」', 'news/2026-10-shikishima-jhs-lecture.html', 'news/2026-10-shikishima-jhs-lecture-2.jpg', '敷島中学校'],
  ['メディア掲載', '2026-09', 'BizHintに代表・黒田啓彰のインタビュー掲載', 'news/2026-09-bizhint.html', 'news/2026-09-bizhint-1-thumb.jpg', 'BizHint'],
  ['講演', '2026-08', 'やまなし若者サポートステーションで職業人講話', 'news/2026-08-saposute-lecture.html', 'news/2026-08-saposute-lecture-2.jpg', '若者/サポステ'],
  ['メディア掲載', '2026-08', '『日経トップリーダー』で代表の著書を紹介', 'news/2026-08-nikkei-top-leader.html', 'news/2026-08-nikkei-top-leader-1-thumb.jpg', '日経/トップリーダー'],
];
page('index.html', '山梨・甲府のOA・ICT、AI・DX支援', '山梨県甲府市の株式会社メディアブレイン。複合機・ICTからAI・DX、営業支援、ホームページ制作、人財育成まで、中小企業の経営と働く人を支えます。', `
<dialog class="mb-opening" id="mb-opening" aria-label="メディアブレインのオープニング">
<div class="mb-opening-media" aria-hidden="true">
<img data-src="assets/stock/svc-hero2.webp" alt="">
<video muted playsinline preload="none" data-src="assets/stock/svc-hero2.mp4"></video>
</div>
<div class="mb-opening-body">
<p class="mb-opening-brand">MEDIA BRAIN <span>山梨・甲府</span></p>
<div class="mb-opening-copy">
<p>モノを売る会社から、<br>コトを起こす会社へ。<small>働く人のしあわせを、お客様と地域へ。</small></p>
</div>
<div class="mb-opening-controls"><span class="mb-opening-progress" aria-hidden="true"></span><button type="button" autofocus>トップへ進む <span aria-hidden="true">↗</span></button></div>
</div>
</dialog>
<script src="opening.js" defer></script>
<div class="slider">
<div class="slides">
<div class="slide hero1 on" data-label="“こうなりたい”を、起こす会社。"><picture><source media="(max-width:760px)" srcset="${A('hero-sp-clean.webp')}"><img src="${A('hero1-clean.webp')}" alt="" fetchpriority="high"></picture>
<div class="h1-in"><h1 class="h1-c"><span class="h1-eb">OA・ICTとAIで、現場を変える伴走パートナー</span>“こうなりたい”を、<br class="h1-br">起こす会社。</h1>
<p class="h1-sub">～ あなたとつくる、いまとミライ ～</p><p class="h1-alt">オルタナティブカンパニー</p>
<img class="h1-logo" src="${A('logo.png')}?v=20261225" alt="メディアブレイン" width="284" height="55">
<div class="h1-b" data-pos="hero"><a class="btn white" href="contact.html">お問い合わせ</a><a class="btn line-w" href="${RU('entry')}">採用に応募</a></div></div>
<div class="h1-mid h1-mid2" aria-hidden="true"><b>～ あなたとつくる、いまとミライ ～</b></div>
<div class="h1-mid" aria-hidden="true"><b>オルタナティブカンパニー</b><img src="${A('logo.png')}?v=20261225" alt="" width="284" height="55"></div></div>
<script>(()=>{const h=document.querySelector('.hero1');if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const d=document.getElementById('splash')?4700:150;h.classList.add('pre');h.dataset.hold=d+18500;setTimeout(()=>h.classList.add('play'),d);addEventListener('pageshow',e=>{if(e.persisted){h.classList.remove('play');void h.offsetWidth;h.classList.add('play')}})})()</script>
${HERO_FIELDS.map(([href, img, pos, en, who, lead, go]) => `<a class="slide dark fld-s" href="${href}" data-label="${who}の“こうなりたい”を、起こす。"><img src="${A('stock/' + img + '.webp')}" alt="" loading="lazy" style="object-position:${pos}"><div class="cap"><span>${en}</span><b><em>${who}</em>の<br>“こうなりたい”を、起こす。</b><p>${lead}</p><i class="go">${go} →</i></div></a>`).join('\n')}
<a class="slide gp-s" href="service.html#k-sales" data-label="GROWTH PLUS+ ― 営業にAIを実装する仕組みで、企業の成長発展と社員のしあわせが両立する社会を実現する"><div class="wrap gp-in"><div class="gp-in-t"><img class="gl" src="${A('gp-logo-horizontal.png')}" loading="lazy" alt="GROWTH PLUS+ AI MANAGEMENT PARTNER"><span class="gp-pill">「日本でいちばん大切にしたい会社」大賞 審査員特別賞 受賞企業がつくった。</span><b class="t">営業にAIを実装する仕組みで<br>企業の成長発展と社員の<em>しあわせ</em>が<br>両立する社会を実現する</b><span class="en">GROW PEOPLE. GROW BUSINESS.</span><span class="go">サービスの詳細はこちら →</span></div><img class="ph" src="${A('gp-photo-hero.jpg')}" loading="lazy" alt=""></div></a>
<a class="slide bk-s" href="book.html" data-label="『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』絶賛発売中"><div class="bk-l"><small>ダイヤモンド社刊　著：黒田 啓彰（メディアブレイン代表）</small><b>「人生」も「会社」も<br>一度ぜんぶ失ったから<br><span>ズバ抜けて</span>働きがいのある<br>職場を作ってみた</b><p>信頼度マイナス200%からのリスタート。<br>どん底を経験したからこそ語れる、本物の職場改革。</p></div><div class="bk-r"><em>絶賛発売中！</em><img src="${A('book-cover.webp')}" loading="lazy" alt="書籍の表紙" width="640" height="925"><span class="go">詳細はこちら →</span></div></a>
<a class="slide dark" href="company.html" data-label="仲間と共に、同じ方向へ。">${ofi(4, 'オフィスで笑顔で話す社員', '50% 40%', '100vw', false)}<div class="cap"><span>OUR TEAM</span><b>仲間と共に、同じ方向へ。</b></div></a>
</div></div>
<div class="ctrl"><div class="wrap"><div class="dots">${Array.from({ length: 4 + HERO_FIELDS.length }, (_, k) => `<button aria-label="${k + 1}"><i></i></button>`).join('')}</div>
<div class="arrows"><button class="prev" aria-label="前へ">←</button><button class="next" aria-label="次へ">→</button></div>
<div class="tx"><b>PICK UP</b><span id="cap"></span></div></div></div>

<p class="home-lead"><span>複合機・オフィス機器から、AI・DX、営業支援、ホームページ制作、人財育成まで。</span><span>企業も、医療・介護も、自治体も、飲食店も。それぞれの現場に、私たちは寄り添います。</span></p>
<section class="home-proof proof-photo" aria-labelledby="home-proof-title"><div class="wrap">
<div class="home-proof-head"><h2 id="home-proof-title">受賞・登壇・メディア掲載</h2><div class="home-proof-nav"><a href="awards.html">受賞・掲載・登壇の一覧 →</a><button type="button" id="proof-pause" aria-controls="home-proof-track" hidden>一時停止</button></div></div>
<div class="proof-window" id="home-proof-track" tabindex="0" aria-label="受賞・登壇・メディア掲載。横にスクロールできます"><div class="proof-belt">
${[false,true].map(copy => `<ul class="proof-group"${copy ? ' aria-hidden="true"' : ''}>${homeHighlights.map(([category,date,title,href,image,big]) => `<li><a href="${href}"${copy ? ' tabindex="-1"' : ''}><img src="${A(image)}" alt="" loading="lazy" decoding="async"><span><small>${category} ／ <time datetime="${date}">${date.replace('-', '年')}月</time></small><strong>${esc(title)}</strong></span></a></li>`).join('')}</ul>`).join('')}
</div></div></div></section>
<script>
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = document.getElementById('proof-pause');
  const track = document.getElementById('home-proof-track');
  button.hidden = false;
  button.addEventListener('click', () => {
    const paused = track.classList.toggle('is-paused');
    button.textContent = paused ? '再生' : '一時停止';
  });
})();
</script>
<section class="home-growth" aria-labelledby="home-growth-title"><div class="wrap home-growth-grid">
<div><img class="home-growth-logo" src="assets/gp-logo-horizontal.png" alt="GROWTH PLUS+" loading="lazy">
<!-- 2026-12-03 黒田さん指示: 「営業の365日。」はサブタイトルに。アプリの効果を前に出す（効果は sites/growth の記載から） -->
<h2 id="home-growth-title">営業が育ち、<br><em>売上が伸びる</em>会社へ。</h2>
<ul class="home-growth-fx"><li><b>管理は半自動化</b><span>進捗確認や1on1の準備はAIが下書き。空いた時間で、マネージャーは人を育てる。</span></li><li><b>勝ちパターンが見える</b><span>毎日の行動と成果のつながりをAIが分析。トップ営業のやり方が、組織の資産に。</span></li><li><b>商談数も、受注率も</b><span>AIテレアポが一次架電を24時間代行。朝・昼・夜の習慣で、受注率を上げていく。</span></li></ul>
<p class="home-growth-sub"><small>MOVIE</small>営業の365日。<span>営業パーソンの一年を通して、AIが日々の営業をどう支えるかをご覧ください。</span></p>
<div class="home-growth-links"><a class="btn" href="sites/growth-pd/index.html">動画を見る →</a><a href="sites/growth/index.html">GROWTH PLUS+ の詳細</a></div></div>
<div class="home-growth-r"><a class="home-growth-preview" href="sites/growth-pd/index.html" aria-label="営業の365日の動画を見る"><img src="assets/growth-365-preview.jpg" alt="営業の365日のプレビュー" width="1280" height="529" loading="lazy" decoding="async"></a>
<ul class="home-growth-mv">${[['', 'sp-prologue', 'SALESPERSON', '営業パーソン', '朝の宣言から、夜の振り返りまで。'], ['?sight=management', 'mg-1on1', 'MANAGER', 'マネージャー', '数字が落ちる前に、気づける。'], ['?sight=executive', 'ex-prologue', 'EXECUTIVE', '経営者', 'エースが辞めても、売上が消えない。']].map(([q, v, en, ja, c]) => `<li><a href="sites/growth-pd/index.html${q}"><span class="mv"><video muted loop playsinline preload="none" poster="assets/video/poster/${v}.jpg" data-src="assets/video/${v}.mp4"></video><i aria-hidden="true">▶</i></span><small>${en}</small><b>社内の${ja}の一年</b><span class="c">${c}</span></a></li>`).join('')}</ul></div>
<script>document.querySelectorAll('.home-growth-mv a').forEach(function(a){var v=a.querySelector('video');function on(){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){})}function off(){v.pause()}a.addEventListener('mouseenter',on);a.addEventListener('focus',on);a.addEventListener('mouseleave',off);a.addEventListener('blur',off)});</script>
</div></section>
<section class="home-news"><div class="wrap">
${sh('News', 'お知らせ', 'news.html')}
<div class="tabs rv">${['ALL', 'お知らせ', 'プレスリリース', 'メディア掲載'].map((t, i) => `<button data-f="${t}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
<div class="ncards feat">${newsList.slice(0, 9).map(ncard).join('')}</div></div></section>
<!-- 2026-12-23 黒田さん指示: サービスが散らかっている。シャープのコーポレートサイト（製品・サービス＝個人／法人の2つの入り口）を参考に、入り口を2つにまとめる -->
<section class="soft cx" id="products"><div class="wrap">
${sh('Products &amp; Service', '製品・サービス')}
<!-- 2026-12-23 黒田さん指示: 富士フイルム（fujifilm.com/fb/ja/solutions）を参考に。写真が上から下りてくる見せ方・テーマ別の横長バナー -->
<p class="lead rv" style="margin:-12px 0 20px">ビジネスの課題解決から、山梨の毎日のたのしみまで。目的に合わせてお選びください。</p>
<!-- 2026-12-23 黒田さん指示: 「カテゴリから探す」と Products & Service の検索をミックス。上にサムネ（カテゴリのタブ）、下に検索バー -->
<!-- 2026-12-23 黒田さん指示: 富士フイルムのように、サムネを5つのカテゴリに分ける（タブで切り替え） -->
${(() => {
  const st = (f) => 'stock/' + (STK(...[].concat(f || [])) || 'jp-meeting.jpg');
  const CATS = [
    ['issue', '課題から探す', 'BY ISSUE', 'solutions.html', SCATS.map(([id, ja, en, d]) => [`solutions.html#sc-${id}`, st(SCAT_IMG[id]), en, ja, d])],
    ['industry', '業種から探す', 'BY INDUSTRY', 'solutions.html#industry', INDS.map(([id, ja, en, im]) => [`industry/${id}.html`, 'stock/' + im, en, ja, `${ja}の課題と解決策`])],
    ['product', '商品・サービスから探す', 'BY PRODUCT', 'products.html', PCATS.map((p) => [`products.html#pc-${p.id}`, st(PCAT_IMG[p.id]), p.en, p.ja, p.lead])],
    ['featured', '注目のサービス', 'FEATURED', 'service.html', [['sharp.html', 'sharp/ai-robot-mfp.webp', 'SHARP × MEDIA BRAIN', 'SHARP 製品 特設ページ', '複合機・防犯カメラ・UTM・サイネージ・POS など'], ...G360.map((g) => [g.href, g.img, g.en + (g.soon ? '｜COMING SOON' : ''), g.n, g.h]), ['ai-dev.html', 'stock/jp-ai-hero.webp', 'AI APP', 'AIアプリ開発', `${AI_DETAIL0.length + AI_MORE.length}のAIサービス`], ['works.html', 'works/fortis-1.jpg', 'CASE STUDY', '導入実績', 'お客様の「こうなった」を事例で']]],
    ['personal', '個人のお客様', 'FOR INDIVIDUALS', 'kojin.html', [['business-food.html#kitchencar', 'business/food/kc-fireworks.webp', 'KITCHEN CAR', '肉処 千代', 'メンチカツのキッチンカー'], ['business-food.html#yakiniku', 'business/food/sy-flame.webp', 'YAKINIKU', '肉処 千与', '焼肉・ご予約'], ['business-food.html#marimo', 'business/food/mr-house.webp', 'CAFE', 'marimo café &amp; dining', 'カフェ＆ダイニング'], ['kojin.html#group', 'business/food/sy-pork.webp', 'BUTCHER', 'とことん871', '山梨の精肉店'], ['kojin.html#group', 'news/2025-12-kiwifruit-1.webp', 'ONLINE STORE', 'やまなしだもの 結 musubi', '山梨の果物の通販'], ['kojin.html#group', 'news/ninja-nine-hayaku-card.jpg', 'KIDS SPORTS', '忍者ナイン・ダンス・サッカー', 'メディコス・エアフォルク'], ['studio.html', 'portal/gstudio-card.webp', 'COMING SOON', 'GROWTH STUDIO', 'アーティスト・クリエイター必見'], ['book.html', 'book-cover.webp', 'BOOK', '代表の著書', 'ダイヤモンド社刊']]],
  ];
  return `<div class="cx-tabs rv" role="tablist">${CATS.map(([k, ja, en, , xs], i) => `<button type="button" role="tab" id="cxt-${k}" aria-controls="cxp-${k}" aria-selected="${i ? 'false' : 'true'}"><small>${en}</small>${ja}<i>${xs.length}</i></button>`).join('')}</div>
${CATS.map(([k, ja, , all, xs], i) => `<div class="cx-pn" role="tabpanel" id="cxp-${k}" aria-labelledby="cxt-${k}"${i ? ' hidden' : ''}><div class="cx-bn">${xs.map(([h, im, en, t, p]) => `<a class="cx-b" href="${h}"><span class="cx-bi"><img src="${A(im)}" alt="" loading="lazy"></span><span class="cx-bt"><small>${en}</small><b>${t}</b><span>${p}</span></span></a>`).join('')}</div><p class="cx-all"><a href="${all}">${ja}（すべて）を見る →</a></p></div>`).join('')}
<script>(()=>{const p0=document.querySelector('.cx-pn');if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.disconnect()}}),{threshold:.15});io.observe(p0)}else p0.classList.add('on');const tabs=[...document.querySelectorAll('.cx-tabs [role=tab]')];tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(u=>{const on=u===t;u.setAttribute('aria-selected',on);const p=document.getElementById(u.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('on',false);if(on)requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('on')))})}))})()</script>`;
})()}
<p class="cx-qh rv"><b>お困りごとから探す</b><span>サイト内検索とは別に、課題と解決の進め方だけを探せます</span></p>
<form class="cx-q cx-q2 rv" role="search" action="search.html" method="get"><input type="hidden" name="type" value="kadai"><label class="vh" for="cx-q">お困りごとから探す</label><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="cx-q" type="search" name="q" placeholder="お困りごとを入力（例：印刷コスト、人手不足、電気代、情報漏えい、営業）" enterkeyhint="search" autocomplete="off"><button class="btn" type="submit">お困りごとを探す</button></form>
<p class="cx-kw rv"><small>よくあるお困りごと</small>${['印刷コスト', '人手不足', '電気代', '情報漏えい', '営業', '採用', '事務作業', '電話対応', 'ホームページ', 'オフィス移転'].map((k) => `<a href="search.html?q=${encodeURIComponent(k)}&amp;type=kadai">${k}</a>`).join('')}</p>
<div class="cx-g">
<article class="cx-d rv"><a class="cx-im" href="kojin.html"><img src="${A('business/food-marimo-1200.jpg')}" alt="" loading="lazy" style="object-position:50% 60%"><span class="cx-tag">FOR INDIVIDUALS</span></a>
<h3 class="cx-h"><a href="kojin.html">個人のお客様</a></h3><p class="cx-l">山梨のお店と、読みもの。</p>
<ul class="cx-ul">${[['business-food.html#kitchencar', '肉処 千代', 'メンチカツ・バーガー'], ['business-food.html#yakiniku', '肉処 千与', '焼肉・ご予約'], ['business-food.html#marimo', 'marimo café &amp; dining', 'カフェ・ダイニング'], ['book.html', '代表の著書', 'ダイヤモンド社刊'], ['starlight/index.html', 'MB STARLIGHT', '山梨で光る人の読みもの']].map(([h, t, s]) => `<li><a href="${h}"><b>${t}</b><span>${s}</span></a></li>`).join('')}</ul>
<a class="btn line cx-go" href="kojin.html">個人のお客様のページへ →</a></article>
<article class="cx-d rv"><a class="cx-im" href="hojin.html"><img src="${A('stock/pk-teamtalk-1.webp')}" alt="" loading="lazy" style="object-position:50% 35%"><span class="cx-tag">FOR BUSINESS</span></a>
<h3 class="cx-h"><a href="hojin.html">法人のお客様</a></h3><p class="cx-l">オフィス機器・AI・営業支援・ホームページ・人財育成まで。</p>
<ul class="cx-ul">${[['solutions.html', '課題から探す', `${solutions.length}のお困りごとから`], ['products.html', '商品・サービスから探す', '複合機・ICT・AI など'], ['solutions.html#industry', '業種から探す', `${INDS.length}業種`], ['sharp.html', 'SHARP 製品 特設ページ', '複合機・防犯カメラ・UTM・サイネージ'], ['sites/growth/index.html', 'GROWTH PLUS+', '営業にAIを実装する'], ['ai-dev.html', 'AIアプリ開発', `${AI_DETAIL0.length + AI_MORE.length}のAIサービス`], ['works.html', '導入実績', 'お客様の事例']].map(([h, t, s]) => `<li><a href="${h}"><b>${t}</b><span>${s}</span></a></li>`).join('')}</ul>
<p class="cx-sp"><small>専門サイト</small>${SPEC_SITES.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="growth360.html">GROWTH 360</a></p>
<a class="btn cx-go" href="hojin.html">法人のお客様のページへ →</a></article>
</div>
</div></section>
<style>.cx-q2{margin-top:clamp(28px,3.6vw,44px)}.cx-q2+.cx-kw{margin-bottom:clamp(32px,4vw,52px)}.cx-g{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,3vw,40px)}.cx-d{background:#fff;display:flex;flex-direction:column}.cx-im{position:relative;display:block;aspect-ratio:16/9;overflow:hidden}.cx-im img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.cx-im:hover img{transform:scale(1.04)}.cx-tag{position:absolute;left:0;bottom:0;background:var(--red);color:#fff;font-size:11px;letter-spacing:.18em;padding:6px 12px}.cx-h{font-size:clamp(22px,2.4vw,28px);margin:24px 24px 4px}.cx-h a{color:inherit;text-decoration:none}.cx-l{margin:0 24px 16px;color:#666;font-size:14px}.cx-ul{list-style:none;margin:0 24px;padding:0;border-top:1px solid #e5e5e5}.cx-ul a{display:flex;justify-content:space-between;gap:12px;padding:14px 4px;border-bottom:1px solid #e5e5e5;color:inherit;text-decoration:none}.cx-ul a::after{content:"→";color:var(--red)}.cx-ul b{font-weight:700}.cx-ul span{margin-left:auto;color:#888;font-size:13px}.cx-ul a:hover b{color:var(--red)}.cx-sp{margin:16px 24px 0;font-size:13px;line-height:2}.cx-sp small{display:block;color:#888;letter-spacing:.1em}.cx-sp a{display:inline-block;margin-right:14px;color:inherit}.cx-go{align-self:flex-start;margin:24px 24px 28px}.cx-d .cx-go{margin-top:auto}.cx-ul+.cx-go{margin-top:24px}@media (max-width:760px){.cx-g{grid-template-columns:1fr}.cx-ul span{display:none}}.cx-q{display:flex;width:100%;max-width:none;box-sizing:border-box;align-items:center;gap:12px;background:#fff;border:2px solid var(--ink);padding:6px 6px 6px 18px;margin:0 0 14px}.cx-q svg{flex:none;color:#888}.cx-q input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:clamp(15px,1.4vw,18px);padding:14px 0;background:transparent}.cx-q .btn{flex:none;padding-inline:clamp(20px,3vw,40px)}.cx-q:focus-within{border-color:var(--red)}.cx-kw{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:13px;margin:0 0 22px}.cx-kw small{color:#888;letter-spacing:.08em}.cx-kw a{color:inherit;text-decoration:none;border-bottom:1px solid #ccc}.cx-kw a:hover{color:var(--red);border-color:var(--red)}.cx-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 28px}.cx-chips a{border:1px solid #ccc;background:#fff;padding:8px 16px;font-size:13.5px;color:inherit;text-decoration:none}.cx-chips a:hover{border-color:var(--red);color:var(--red)}.cx-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:0;border-bottom:3px solid var(--red);margin-bottom:22px}.cx-tabs button{font:inherit;cursor:pointer;background:#fff;border:1px solid #ddd;border-bottom:0;padding:14px 10px 12px;text-align:center;font-weight:700;font-size:clamp(13px,1.2vw,15px);color:var(--ink);position:relative}.cx-tabs button small{display:block;font-size:10px;letter-spacing:.16em;color:#999;font-weight:400}.cx-tabs button i{font-style:normal;font-size:11px;color:#999;margin-left:6px}.cx-tabs button[aria-selected=true]{background:var(--red);color:#fff;border-color:var(--red)}.cx-tabs button[aria-selected=true] small,.cx-tabs button[aria-selected=true] i{color:#ffd0cc}.cx-all{text-align:right;margin:16px 0 0;font-size:14px;font-weight:700}.cx-all a{color:inherit}.cx-pn .cx-bn{grid-template-columns:repeat(4,1fr)}@media (max-width:900px){.cx-tabs{grid-template-columns:repeat(3,1fr)}.cx-pn .cx-bn{grid-template-columns:repeat(2,1fr)}}@media (max-width:560px){.cx-tabs{grid-template-columns:1fr 1fr}}.cx-sub{font-size:clamp(20px,2vw,24px);margin:clamp(44px,5vw,64px) 0 20px;padding-left:14px;border-left:4px solid var(--red)}.cx-bn{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2vw,24px)}.cx-b{display:flex;flex-direction:column;background:#fff;color:inherit;text-decoration:none}.cx-bi{display:block;aspect-ratio:2/1;overflow:hidden;background:#ddd}.cx-bi img{width:100%;height:100%;object-fit:cover}.cx-bt{display:block;padding:16px 18px 18px}.cx-bt small{display:block;color:var(--red);font-size:11px;letter-spacing:.16em}.cx-bt b{display:block;font-size:18px;margin:4px 0 6px}.cx-bt span{display:block;font-size:13px;line-height:1.7;color:#666}.cx-bt i{display:inline-block;margin-top:10px;font-style:normal;font-size:12px;font-weight:700;letter-spacing:.08em}.cx-b:hover b{color:var(--red)}@media (prefers-reduced-motion:no-preference){.cx-im img,.cx-bi img{clip-path:inset(0 0 100% 0);transform:translateY(-14%) scale(1.06);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1),transform 1.5s cubic-bezier(.2,.7,.2,1)}.cx-d.rv.in .cx-im img,.cx-pn.on .cx-bi img{clip-path:inset(0 0 0 0);transform:none}.cx-pn .cx-b:nth-child(4n+2) .cx-bi img{transition-delay:.08s}.cx-pn .cx-b:nth-child(4n+3) .cx-bi img{transition-delay:.16s}.cx-pn .cx-b:nth-child(4n) .cx-bi img{transition-delay:.24s}.cx-pn.on .cx-b:hover .cx-bi img,.cx-d.rv.in .cx-im:hover img{transform:scale(1.04)}}@media (max-width:900px){.cx-bn{grid-template-columns:1fr 1fr}}@media (max-width:560px){.cx-bn{grid-template-columns:1fr}.cx-q{padding-left:12px}.cx-q .btn{padding-inline:16px}}</style>
<!-- 2026-12-24 黒田さん指示: 専門サイト（サムネ付き）をコーポレートのトップにも -->
<section class="spx" id="sites"><div class="wrap">${sh('Specialty Sites', '専門サイト')}
<div class="spx-g">${[...SPEC_SITES].map(([h, t, p], i) => `<a href="${h}" class="spx-c rv"><span class="spx-im"><img src="${SPEC_IMG[h] || ''}" alt="" loading="lazy"></span><span class="spx-tx"><i>${String(i + 1).padStart(2, '0')}</i><b>${t}</b><span>${p}</span><em>サイトを見る →</em></span></a>`).join('')}</div></div></section>
<!-- 2026-12-23 黒田さん指示: カテゴリの下も富士フイルム風に（導入事例・コラム・資料・動画などの横長バナー＋「豊富なソリューション」の帯） -->
<section class="soft fb" style="padding-top:0"><div class="wrap">
<h3 class="cx-sub rv">お役立ち情報</h3>
<div class="fb-g">${[['works.html', 'works/iris-ryuo-1-1200.jpg', '導入事例', 'お客様の「こうなった」を、業種・課題別の事例で。'], ['blog.html', 'stock/blog-ai-office-search.jpg', 'お役立ちコラム', 'AI・DX・オフィス・営業のヒントを、わかりやすく。'], ['contact.html?kind=docs', 'stock/jp-docs.webp', '資料ダウンロード', 'サービスの資料を、まとめてお送りします。'], ['sites/growth-pd/index.html', 'growth-365-preview.jpg', '動画で見る', '営業の365日。AIが日々の営業をどう支えるか。'], ['selfcheck.html', 'stock/graph-think.jpg', 'かんたんセルフチェック', 'いくつかの質問に答えるだけで、会社の課題がわかる。'], ['awards.html', 'news/2026-12-kofu-josei-yuryo-1.png', '受賞・メディア掲載・登壇', 'メディアブレインの取り組みが、紹介されました。']].map(([h, im, t, p]) => `<a class="fb-c rv" href="${h}"><span class="fb-im"><img src="${A(im)}" alt="" loading="lazy"></span><span class="fb-tx"><b>${t}</b><span>${p}</span><i>more</i></span></a>`).join('')}</div>
<a class="fb-wide rv" href="service.html"><span class="fb-im"><img src="${A('stock/svc-hero2.webp')}" alt="" loading="lazy"></span><span class="fb-wt"><small>ALL SOLUTIONS</small><b>豊富なソリューション</b><span>OA・ICT・AI・営業支援・Web・人財育成・オフィスづくりまで。すべてのサービスを見る</span><i>more</i></span></a>
<div class="fb-ct rv"><div><b>お問い合わせ</b><span>製品・サービスのご相談、お見積り、資料のご請求はこちらから。</span></div><a class="btn" href="contact.html">お問い合わせ →</a><a class="btn line" href="contact.html?kind=docs">資料請求</a></div>
</div></section>
<style>.fb-g{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.4vw,28px)}.fb-c{display:flex;flex-direction:column;background:#fff;color:inherit;text-decoration:none}.fb-im{display:block;overflow:hidden;background:#ddd}.fb-c .fb-im{aspect-ratio:2/1}.fb-im img{width:100%;height:100%;object-fit:cover}.fb-tx{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;padding:16px 18px 18px}.fb-tx b{font-size:17px}.fb-tx span{flex-basis:100%;font-size:13px;line-height:1.7;color:#666}.fb-tx i,.fb-wt i{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.12em;color:var(--red);border-bottom:1px solid var(--red)}.fb-c:hover b,.fb-wide:hover b{color:var(--red)}.fb-wide{position:relative;display:block;margin-top:clamp(20px,2.6vw,32px);color:#fff;text-decoration:none;overflow:hidden}.fb-wide .fb-im{aspect-ratio:4/1;min-height:180px}.fb-wide::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.1))}.fb-wt{position:absolute;z-index:1;left:clamp(20px,4vw,48px);top:50%;transform:translateY(-50%);max-width:560px}.fb-wt small{display:block;font-size:11px;letter-spacing:.2em;color:#ffb8aa}.fb-wt b{display:block;font-size:clamp(22px,2.8vw,34px);margin:6px 0}.fb-wt span{display:block;font-size:14px;line-height:1.8;margin-bottom:10px}.fb-wt i{color:#fff;border-color:#fff}.fb-wide:hover b{color:#fff}.fb-ct{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px;background:#fff;border-top:3px solid var(--red);padding:clamp(20px,3vw,32px);margin-top:clamp(20px,2.6vw,32px)}.fb-ct>div{flex:1;min-width:240px}.fb-ct b{display:block;font-size:20px}.fb-ct span{font-size:14px;color:#555}@media (prefers-reduced-motion:no-preference){.fb-c .fb-im img,.fb-wide .fb-im img{clip-path:inset(0 0 100% 0);transform:translateY(-14%) scale(1.06);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1),transform 1.5s cubic-bezier(.2,.7,.2,1)}.fb-c.rv.in .fb-im img,.fb-wide.rv.in .fb-im img{clip-path:inset(0 0 0 0);transform:none}}@media (max-width:900px){.fb-g{grid-template-columns:1fr 1fr}}@media (max-width:560px){.fb-g{grid-template-columns:1fr}.fb-wide .fb-im{aspect-ratio:16/9}}</style>
${portalBan()}
${storyMark('@media', 0, 'OUR MEDIA', '')}

<section class="tband"><div class="tband-mq" aria-hidden="true"><div>${'<span>GRIT FOR THE CUSTOMER</span><span>あなたとつくる、いまとミライ</span>'.repeat(4)}</div></div>
<div class="wrap tband-g"><div class="tband-t"><small class="rv">BRAND VISION</small>
<h2 class="rv">あなたとつくる、<br>いまとミライ</h2>
<p class="rv">人と想いを輝く未来へ共に創造する挑戦者。</p>
<a class="more rv" href="vision.html#brand">VIEW</a></div>
<img class="tband-i rv" src="${A('bv-illustrat_vision.webp')}" alt="" loading="lazy"></div>
<div class="wrap"><nav class="tband-nav" aria-label="主なページ">${[['service.html', 'SERVICE', 'サービス'], ['solutions.html', 'SOLUTIONS', '課題から探す'], ['works.html', 'CASE STUDY', '導入実績'], ['recruit.html', 'RECRUIT', '採用情報'], ['contact.html', 'CONTACT', 'お問い合わせ']].map(([h, en, ja]) => `<a class="rv" href="${h}"><b>${en}</b><small>${ja}</small></a>`).join('')}</nav></div></section>

<section class="ofp"><div class="wrap">${sh('People', 'はたらく人', 'recruit.html')}
${ofStrip([[2, '', '84% 40%'], [9, '', '62% 45%'], [6, '', '54% 40%'], [1, '', '55% 55%'], [5, '', '58% 40%']])}</div></section>

<section class="e1k-duo" aria-label="ENTREPRENEURSHIP 1000"><div class="e1k-duo-in">
<a class="e1k-half e1k-mf" href="e1000.html">${ofi(11, '', 'center 30%', '(max-width:760px) 100vw, 50vw')}<div class="e1k-n" aria-hidden="true"><em>1</em>000</div><small><i></i>MANIFESTO ／ ENTREPRENEURSHIP 1000</small>
<h2>モノを売る会社から、<br><em>コトを起こす会社</em>へ。</h2>
<p><b>1000社。1000人のアントレプレナー。</b><br>そのためのアントレプレナーシップの醸成。</p>
<span class="e1k-go">マニフェストを読む →</span></a>
<a class="e1k-half e1k-rc" href="recruit.html">${ofi(7, '', '30% 30%', '(max-width:760px) 100vw, 50vw')}<small><i></i>RECRUIT ／ 採用情報</small>
<h2>1000人のアントレプレナー。<br><em>その一人へ。</em></h2>
<p>「この街をこうしたい」。<br>その“こうなりたい”から、始めよう。</p>
<span class="e1k-go">採用情報を見る →</span></a>
</div></section>


${vtrioSec}



<section class="soft"><div class="wrap">
${sh('Case Study', 'コトの実績（導入実績）', 'works.html')}
<div class="grid3 wk-feat">${cases.slice(0, 7).map(wcard).join('')}</div></div></section>

<section><div class="wrap split">
<div class="im rv"><img src="${A('office1f.jpg')}" alt="メディアブレイン本社 1F" loading="lazy" style="aspect-ratio:3/4;max-height:620px"></div>
<div><div class="sh rv"><h2>Entrepreneurship<small>起業家・黒田啓彰の経営</small></h2></div>
<p class="lead rv" style="max-width:none">「人生」も「会社」も一度ぜんぶ失ったからこそ、見えたものがある。代表・黒田啓彰の著書（ダイヤモンド社）は『日経トップリーダー』や「ダイヤモンド経営者倶楽部」でも紹介されました。山梨の次世代に向けて「山梨で起業しよう！」と講演活動も行っています。</p>
<div class="nums"><div class="num rv"><strong data-to="19">19<small>期目</small></strong><span>2008年創立</span></div>
<div class="num rv"><strong data-to="12">12<small>事業</small></strong><span>グループ会社とあわせて</span></div>
<div class="num rv"><strong data-to="1000">1000<small>社</small></strong><span>目指す、アントレプレナーの数</span></div>
<div class="num rv"><strong data-to="1">1<small>冊</small></strong><span>ダイヤモンド社より発売</span></div></div></div></div></section>

<section class="gate solo"><div class="gate-c">
<div class="gate-in"><small class="rv">CONTACT ／ お問い合わせ</small><h2 class="rv">その挑戦、<br>一緒に楽しみましょう。</h2>
<p class="rv">OA機器・ICT・ホームページ・採用まで。まずはお気軽にご相談ください。</p>
<ul class="gate-l">${['sales', 'web', 'energy', 'office'].map((k) => `<li class="rv"><a href="contact.html?kind=${CTA[k][1]}&amp;topic=${k}">${CTA[k][0]}<em aria-hidden="true">→</em></a></li>`).join('')}</ul>
<div class="gate-b rv"><a class="btn white" href="contact.html">お問い合わせはこちら →</a><a class="tel" href="tel:${TEL}">TEL ${TEL}</a></div></div></div>
</section>`, { noCta: true, splashOn: true, css: '<link rel="stylesheet" href="home.css">' });


// ---------- SHARP 製品などの特設ページ（sharp.html ＋ 各カテゴリ） ----------
// 2026-12-23 黒田さん指示: portalsales-ninomiya（モトキ・ヒカリの売り場）のデータで、SHARP の複合機などの商品特設ページを法人のお客様向けに。PC など時期で変わるものは載せない。
// データは data/sharp.json（portalsales の data-src/recommend.json から書き出し。価格は書かない）。トップは AIロボット（AgiBot 風・AI生成）と SHARP 複合機の暗くかっこいいビジュアル
const SHARP = JSON.parse(readFileSync(join(OUT, 'data/sharp.json'), 'utf8'));
// スマートフォン・PC など時期で変わる商品は載せない（2026-12-23 黒田さん指示）
for (const x of SHARP.items) if (x.models) x.models = x.models.filter((m) => !/スマートフォン|パソコン|PC/.test(m.type || ''));
// サイトの禁止表現（check.mjs）に合わせて言い換える
SHARP.items = JSON.parse(JSON.stringify(SHARP.items).replace(/圧倒的な/g, '高い'));
const SHP_ORDER = ['mfp', 'camera', 'signage', 'cyber', 'phone', 'pos', 'airclean', 'solar'];
SHARP.items.sort((p, q) => SHP_ORDER.indexOf(p.id) - SHP_ORDER.indexOf(q.id));
const SHP_PAGES = { mfp: ['sharp-mfp.html', 'MULTIFUNCTION PRINTER', '複合機'], signage: ['sharp-signage.html', 'DIGITAL SIGNAGE', 'デジタルサイネージ'], cyber: ['sharp-security.html', 'SECURITY', 'UTM・セキュリティ'], phone: ['sharp-phone.html', 'BUSINESS PHONE', 'ビジネスフォン・通信'], camera: ['sharp-camera.html', 'SECURITY CAMERA', '防犯カメラ'], pos: ['sharp-pos.html', 'POS SYSTEM', 'POS システム'], airclean: ['sharp-airclean.html', 'AIR PURIFIER', '空気清浄機'], solar: ['sharp-solar.html', 'SOLAR POWER', '産業用太陽光'] };
const SHP_CSS = `<style>
.shp{background:#0b0c0f;color:#e9eaee}.shp a{color:inherit}
.shp-hero{position:relative;min-height:min(86vh,760px);display:grid;align-content:end;overflow:hidden;background:#000}.shp-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% 50%}.shp-hero::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(0,0,0,.9) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,0) 75%),linear-gradient(0deg,#0b0c0f 0%,rgba(11,12,15,0) 30%)}.shp-hero .wrap{position:relative;z-index:2;padding-block:clamp(56px,9vw,120px)}
.shp-hero small,.shp-lab{display:block;font-family:var(--en);letter-spacing:.3em;font-size:12px;color:#5fd3e6}.shp-hero h1{font-size:clamp(36px,5.6vw,76px);line-height:1.12;font-weight:900;margin:16px 0 0;color:#fff;letter-spacing:-.01em}.shp-hero h1 em{font-style:normal;color:#ff4a3d}.shp-hero p{max-width:600px;font-size:clamp(15px,1.4vw,18px);line-height:1.9;color:#c9ccd3;margin:22px 0 30px}.shp-btns{display:flex;flex-wrap:wrap;gap:12px}
.shp .btn.line-w{border-color:#fff;color:#fff}.shp section{padding-block:clamp(56px,7vw,96px)}.shp h2{font-size:clamp(24px,2.8vw,36px);color:#fff;margin:8px 0 28px}
.shp-cats{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(14px,2vw,24px)}.shp-cat{display:flex;flex-direction:column;background:#15171c;border:1px solid #23262d;text-decoration:none;transition:border-color .3s,transform .3s}.shp-cat:hover{border-color:#5fd3e6;transform:translateY(-4px)}.shp-cat .im{display:block;aspect-ratio:4/3;background:#fff;overflow:hidden}.shp-cat .im img{width:100%;height:100%;object-fit:contain;padding:12px}.shp-cat .tx{display:block;padding:18px 20px 22px}.shp-cat small{color:#5fd3e6;font-size:11px;letter-spacing:.18em}.shp-cat b{display:block;font-size:20px;color:#fff;margin:6px 0 8px}.shp-cat span{display:block;font-size:13px;line-height:1.8;color:#a9adb7}.shp-cat i{display:inline-block;margin-top:12px;font-style:normal;font-size:12px;font-weight:700;color:#fff}
.shp-pts{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;list-style:none;padding:0;margin:0}.shp-pts li{border-top:2px solid #ff4a3d;background:#15171c;padding:18px;font-size:14px;line-height:1.8;color:#dfe1e6}
.shp-sec{max-width:1000px}.shp-sec p{color:#c9ccd3;line-height:1.9}.shp-sec h3{color:#fff;font-size:20px;margin:28px 0 12px}.shp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin:12px 0}.shp-card{background:#15171c;border:1px solid #23262d;padding:18px 20px}.shp-card b{display:block;color:#fff;margin-bottom:6px}.shp-card span{font-size:13.5px;line-height:1.8;color:#b3b7c0}.shp-li{list-style:none;padding:0;margin:12px 0;display:grid;gap:10px}.shp-li li{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;background:#15171c;padding:14px 18px}.shp-li b{color:#5fd3e6}.shp-li span{color:#c9ccd3;font-size:14px;line-height:1.8}.shp-tbl{width:100%;border-collapse:collapse;margin:12px 0;font-size:14px}.shp-tbl th,.shp-tbl td{border:1px solid #2a2d35;padding:10px 12px;text-align:left;vertical-align:top;color:#d3d6dc}.shp-tbl tr:first-child td,.shp-tbl th{background:#1b1e24;color:#fff;font-weight:700}.shp-fig{margin:16px 0}.shp-fig img{width:100%;border-radius:4px}.shp-fig figcaption{font-size:13px;color:#9aa0aa;margin-top:6px}.shp-qa{margin:12px 0}.shp-qa details{background:#15171c;border:1px solid #23262d;margin-bottom:8px}.shp-qa summary{cursor:pointer;padding:14px 18px;color:#fff;font-weight:700}.shp-qa p{padding:0 18px 16px;margin:0}
.shp-part{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,3vw,40px);align-items:center;background:#15171c;border:1px solid #23262d;padding:clamp(20px,3vw,36px);margin-bottom:18px}.shp-part h3{margin-top:0}.shp-part .vid{aspect-ratio:16/9}.shp-part iframe,.shp-part img{width:100%;height:100%;border:0}
.shp-flt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}.shp-flt button{font:inherit;cursor:pointer;background:transparent;border:1px solid #3a3e48;color:#c9ccd3;padding:8px 16px;font-size:13.5px}.shp-flt button[aria-pressed=true]{background:#5fd3e6;border-color:#5fd3e6;color:#0b0c0f;font-weight:700}
.shp-models{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}.shp-m{display:flex;flex-direction:column;background:#15171c;border:1px solid #23262d}.shp-m[hidden]{display:none}.shp-m .im{display:block;aspect-ratio:4/3;background:#fff}.shp-m .im img{width:100%;height:100%;object-fit:contain;padding:14px}.shp-m .im .noimg{display:grid;place-items:center;height:100%;font-style:normal;font-size:13px;font-weight:700;color:#0a7d91;background:linear-gradient(135deg,#eef7f9,#f6f7f9)}.shp-m .tx{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}.shp-m small{font-size:11.5px;color:#5fd3e6}.shp-m small em{font-style:normal;color:#ff9a8f;margin-left:8px}.shp-m b{color:#fff;font-size:17px;margin:4px 0 4px}.shp-m .c{font-size:13px;color:#a9adb7;margin:0 0 8px}.shp-m ul{margin:0 0 10px;padding-left:18px;font-size:13px;line-height:1.7;color:#c9ccd3}.shp-m details{font-size:13px;margin-bottom:10px}.shp-m summary{cursor:pointer;color:#fff}.shp-m dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0 0;color:#b3b7c0}.shp-m dt{color:#8b909b}.shp-m dd{margin:0}.shp-m .lk{margin-top:auto;display:flex;flex-wrap:wrap;gap:8px}.shp-m .lk a{font-size:12.5px;border:1px solid #3a3e48;padding:6px 12px;text-decoration:none}.shp-m .lk a.ask{background:#ff4a3d;border-color:#ff4a3d;color:#fff;font-weight:700}
.shp-ask{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 0}.shp-ask a{background:#15171c;border:1px solid #2a2d35;padding:12px 16px;text-decoration:none;font-size:14px}.shp-ask a:hover{border-color:#5fd3e6}
.shp-note{font-size:12.5px;color:#8b909b;line-height:1.8}.shp-cta{display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;border:1px solid #2a2d35;background:linear-gradient(120deg,#15171c,#1b1015);padding:clamp(24px,4vw,44px)}.shp-cta>div{flex:1;min-width:260px}.shp-cta b{display:block;font-size:clamp(20px,2.4vw,28px);color:#fff}.shp-cta span{color:#b3b7c0}
.shp-sub{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:22px}.shp-sub a{font-size:13px;padding:7px 14px;border:1px solid #3a3e48;text-decoration:none}.shp-sub a.on{background:#fff;color:#0b0c0f;font-weight:700}
@media (max-width:900px){.shp-cats{grid-template-columns:1fr 1fr}.shp-pts{grid-template-columns:1fr 1fr}.shp-part{grid-template-columns:1fr}}@media (max-width:560px){.shp-cats,.shp-pts{grid-template-columns:1fr}}
/* 白背景の製品写真が浮かないように: 一覧の手前で黒→白にグラデーションし、そこから下は明るい背景（2026-12-25） */
.shp-fade{height:clamp(140px,16vw,240px);background:linear-gradient(180deg,#0b0c0f 0%,#1c1e23 20%,#5d6067 52%,#d6d8dd 82%,#f4f5f7 100%)}
.shp-lt{background:#f4f5f7;color:#1c1e22}.shp-lt h2{color:#111}
.shp-lt .shp-lab,.shp-lt .shp-m small,.shp-lt .shp-cat small{color:#0a7d91}
.shp-lt .shp-m,.shp-lt .shp-cat,.shp-lt .shp-pts li,.shp-lt .shp-ask a,.shp-lt .shp-card,.shp-lt .shp-part{background:#fff;border-color:#e2e4e9}
.shp-lt .shp-m,.shp-lt .shp-cat{box-shadow:0 6px 18px rgba(0,0,0,.05)}
.shp-lt .shp-m .im,.shp-lt .shp-cat .im{border-bottom:1px solid #eef0f3}
.shp-lt .shp-m b,.shp-lt .shp-cat b,.shp-lt .shp-m summary,.shp-lt .shp-cat i,.shp-lt .shp-card b,.shp-lt .shp-sec h3{color:#111}
.shp-lt .shp-m .c,.shp-lt .shp-cat span{color:#5b5f68}
.shp-lt .shp-m ul,.shp-lt .shp-pts li,.shp-lt .shp-sec p,.shp-lt .shp-card span{color:#33363c}
.shp-lt .shp-m dl{color:#444}.shp-lt .shp-m dt{color:#777}.shp-lt .shp-m small em{color:#d1352a}
.shp-lt .shp-m .lk a{border-color:#cfd2d8}.shp-lt .shp-m .lk a.ask{border-color:#ff4a3d}
.shp-lt .shp-flt button{border-color:#cfd2d8;color:#33363c}.shp-lt .shp-flt button[aria-pressed=true]{background:#111;border-color:#111;color:#fff}
.shp-lt .shp-note{color:#6b6f78}.shp-lt .shp-note a{text-decoration:underline}
.shp-lt .shp-ask a:hover,.shp-lt .shp-cat:hover{border-color:#0a7d91}
.shp-lt .shp-cta{background:linear-gradient(120deg,#15171c,#1b1015);color:#e9eaee}
</style>`;
{
  const credit = SHARP.credit.sharp;
  const shpHero = (lab, h1, p, img, btns) => `<section class="shp-hero"><img src="${A(img)}" alt="" fetchpriority="high"><div class="wrap"><small>${lab}</small><h1>${h1}</h1><p>${p}</p><div class="shp-btns">${btns}</div></div></section>`;
  const ask = (q) => `contact.html?kind=consult&amp;topic=office&amp;msg=${encodeURIComponent(q)}`;
  const shpSub = (cur) => `<nav class="shp-sub" aria-label="SHARP 製品の種類"><a href="sharp.html"${cur ? '' : ' class="on"'}>特設トップ</a>${SHARP.items.map((x) => `<a href="${SHP_PAGES[x.id][0]}"${cur === x.id ? ' class="on"' : ''}>${SHP_PAGES[x.id][2]}</a>`).join('')}</nav>`;
  const block = (b) => {
    if (b.t === 'p') return `<p>${esc(b.s)}</p>`;
    if (b.t === 'h') return `<h3>${esc(b.s)}</h3>`;
    if (b.t === 'card') return `<div class="shp-card"><b>${esc(b.h)}</b><span>${esc(b.p)}</span></div>`;
    if (b.t === 'li') return `<li><b>${esc(b.b)}</b><span>${esc(b.s)}</span></li>`;
    if (b.t === 'qa') return `<details><summary>${esc(b.q)}</summary><p>${esc(b.a)}</p></details>`;
    if (b.t === 'fig') return b.src ? `<figure class="shp-fig"><img src="${b.src}" alt="${esc(b.cap || '')}" loading="lazy"><figcaption>${esc(b.cap || '')}</figcaption></figure>` : '';
    if (b.t === 'table') return `<table class="shp-tbl">${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    return '';
  };
  // group consecutive blocks of the same type into containers
  const blocks = (bs) => { let h = '', i = 0; while (i < bs.length) { const t = bs[i].t; let j = i; while (j < bs.length && bs[j].t === t) j++; const inner = bs.slice(i, j).map(block).join(''); h += t === 'card' ? `<div class="shp-cards">${inner}</div>` : t === 'li' ? `<ul class="shp-li">${inner}</ul>` : t === 'qa' ? `<div class="shp-qa">${inner}</div>` : inner; i = j; } return h; };
  const shpDetail = (m) => `sharp/${m.id}.html`;
  // 機能のアイコン（ことばから選ぶ。線のアイコンで統一）
  const SHP_ICONS = [
    [/speed|速度|毎分|枚\/分|スループット|高速/, '<path d="M12 40a20 20 0 1 1 40 0"/><path d="M32 40l12-12"/><circle cx="32" cy="40" r="3"/>'],
    [/セキュリティ|認証|暗号|ウイルス|保護|BIOS|不正|親展|ホールド|FASEC|消去|IPS|アンチ|防御|脅威|UTM|ファイアウォール|侵入/, '<rect x="16" y="28" width="32" height="24" rx="3"/><path d="M22 28v-6a10 10 0 0 1 20 0v6"/><circle cx="32" cy="40" r="3"/>'],
    [/クラウド|COCORO|Microsoft|Entra|Gmail|Exchange|Universal|サーバー|バックアップ|共有/, '<path d="M20 46h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z"/>'],
    [/スマート|モバイル|タブレット|アプリ|Wi-Fi|無線|AirPrint|Direct|QR|Plugin|Chrome/, '<rect x="22" y="10" width="20" height="44" rx="3"/><path d="M29 47h6"/>'],
    [/省エネ|環境|TEC|エコ|RoHS|再生|梱包|SuMPO|グリーン|電力|節電|エネルギー/, '<path d="M18 46c0-16 12-28 30-30-2 18-14 30-30 30z"/><path d="M18 46l14-14"/>'],
    [/AI|マジカル|学習|自動判別|自動設定|シンプルスキャン|チャットボット|eAssistant|生成/, '<path d="M32 12l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M46 38l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>'],
    [/スキャン|OCR|原稿|読取|読み取り|名刺|クロップ|送り装置|重送|斜め/, '<rect x="12" y="24" width="40" height="20" rx="2"/><path d="M8 34h48"/><path d="M20 24v-8h24v8"/>'],
    [/ファクス|FAX|Fax/, '<rect x="14" y="26" width="36" height="24" rx="2"/><path d="M22 26V12h20v14M20 36h8M20 42h8"/><circle cx="42" cy="39" r="4"/>'],
    [/フィニッシャー|ステープル|紙折り|冊子|仕分け|ソート|排紙|パンチ/, '<path d="M16 18h24l8 8v28H16z"/><path d="M40 18v8h8M22 34h20M22 42h14"/>'],
    [/プリント|印刷|出力|トナー|用紙|給紙|封筒|dpi|色調|カラー|はがき|厚紙/, '<rect x="14" y="26" width="36" height="18" rx="2"/><path d="M22 26V12h20v14M22 38h20v14H22z"/>'],
    [/コピー|複写|カードスキャン|両面/, '<rect x="14" y="14" width="24" height="30" rx="2"/><path d="M26 20h24v30H26"/>'],
    [/操作|パネル|タッチ|表示|画面|ログイン|アイコン|ジョブ|チルト|多言語|ポップアップ|プレビュー|LED|見やすい|グリップ|ハンドル/, '<rect x="10" y="14" width="44" height="30" rx="3"/><path d="M26 52h12M32 44v8"/><circle cx="32" cy="29" r="5"/>'],
    [/保守|ファームウェア|アップデート|マニュアル|メンテ|監視|サポート|ヘルプデスク|保証|修復|リモート|オンサイト|レポート/, '<circle cx="32" cy="32" r="8"/><path d="M32 12v6M32 46v6M12 32h6M46 32h6M18 18l4 4M42 42l4 4M46 18l-4 4M22 42l-4 4"/>'],
    [/ネットワーク|LAN|IPv6|フィルタリング|ポート|WAN|接続|インターフェース/, '<circle cx="32" cy="14" r="5"/><circle cx="14" cy="48" r="5"/><circle cx="50" cy="48" r="5"/><path d="M32 19v12M32 31L16 44M32 31l16 13"/>'],
    [/撮影|画素|夜間|赤外線|レンズ|録画|カメラ|モーション|映像記録/, '<rect x="10" y="22" width="34" height="22" rx="3"/><path d="M44 30l12-6v18l-12-6"/>'],
    [/空気|プラズマ|加湿|除菌|フィルター|集じん|ウイルス|PM2|除電|イオン/, '<path d="M10 26h30a6 6 0 1 0-6-6M10 36h40a6 6 0 1 1-6 6M10 46h22"/>'],
    [/発電|太陽|モジュール|変換効率|積雪|パワコン|パワーコンディショナ|セル/, '<circle cx="32" cy="22" r="7"/><path d="M32 6v4M18 12l3 3M46 12l-3 3M12 36h40l-6 18H18z"/>'],
    [/ディスプレイ|4K|8K|輝度|サイネージ|インチ|型|ベゼル|映像|プロジェクター|投写|BIG PAD|ePoster/, '<rect x="8" y="12" width="48" height="30" rx="2"/><path d="M24 52h16M32 42v10"/>'],
    [/POS|レジ|会計|キャッシュ|バーコード|レシート|店舗/, '<rect x="14" y="30" width="36" height="20" rx="2"/><path d="M20 30V14h24v16M24 20h16M24 40h4M34 40h4"/>'],
    [/大きさ|寸法|幅|質量|重さ|形式|サイズ|コンパクト|設置/, '<path d="M12 48L48 12M12 48h10M12 48V38M48 12H38M48 12v10"/>'],
    [/導入|リース|レンタル|買取/, '<path d="M14 30l18-14 18 14v22H14z"/><path d="M26 52V38h12v14"/>'],
    [/相談|まとめて/, '<path d="M12 16h40v26H30l-10 8v-8h-8z"/>'],
  ];
  const shpP = (p) => esc(p).replace(/\s*[■□]\s*/g, '<br>・').replace(/^<br>/, '');
  const shpIco = (k) => { const f = SHP_ICONS.find(([re]) => re.test(String(k || ''))); return `<svg class="shp-ico" viewBox="0 0 64 64" aria-hidden="true">${f ? f[1] : '<circle cx="32" cy="32" r="18"/><path d="M24 32l6 6 12-12"/>'}</svg>`; };
  const SHP_WHY_ITEMS = [['導入', '買取・リース・レンタルから、ご事情に合う導入方法を選べます'], ['大きさ', '最新機種から中古機まで。ご予算と使い方に合わせてご提案'], ['保守', '自社のメンテナンス担当が保守に対応（平日 9:30〜18:00）'], ['相談', '複合機・防犯カメラ・UTM・サイネージ・電話・POS をまとめて相談できます']];
  const SHP_WHY = '<ul class="shp-pts"><li>買取・リース・レンタルから、ご事情に合う導入方法を選べます</li><li>最新機種から中古機まで。ご予算と使い方に合わせてご提案</li><li>自社のメンテナンス担当が保守に対応（平日 9:30〜18:00）</li><li>複合機・防犯カメラ・UTM・サイネージ・電話・POS をまとめて相談できます</li></ul>';
  const SHP_DT_CSS = `<style>.shp-wt{background:#fff;color:#1c1e22}.shp-wt section{padding-block:clamp(40px,5vw,72px)}.shp-dt{padding-block:clamp(28px,4vw,48px) clamp(32px,4vw,56px)!important;border-bottom:1px solid #eceef1}.shp-bc{font-size:12.5px;color:#888;margin:0 0 22px}.shp-bc a{color:#555}.shp-dt-g{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,4vw,56px);align-items:center}.shp-dt-im{background:#fff;border:1px solid #eceef1;aspect-ratio:4/3;display:grid;place-items:center}.shp-dt-im img{width:100%;height:100%;object-fit:contain;padding:clamp(16px,3vw,36px)}.shp-dt-im .noimg{font-style:normal;font-weight:700;color:#0a7d91}.shp-dt-ty{font-size:13.5px;color:#555;margin:12px 0 0}.shp-dt-ty em{font-style:normal;margin-left:10px;padding:2px 10px;border:1px solid #0a7d91;color:#0a7d91;font-size:12px}.shp-dt-ty em.old{border-color:#d1352a;color:#d1352a}.shp-wt .shp-dt h1{font-size:clamp(26px,3.4vw,44px);line-height:1.25;color:#111;margin:8px 0 12px}.shp-dt-c{font-size:16px;color:#333;line-height:1.8}.shp-dt-tw{overflow-x:auto}.shp-dt-sub,.shp-dt-spec{width:100%;border-collapse:collapse;font-size:14px;margin:12px 0}.shp-dt-sub th,.shp-dt-sub td,.shp-dt-spec th,.shp-dt-spec td{border-bottom:1px solid #e6e8ec;padding:10px 12px;text-align:left;vertical-align:top;color:#222;line-height:1.7}.shp-dt-sub th{font-size:12px;color:#777;font-weight:500}.shp-dt-spec th{width:28%;min-width:130px;background:#f6f7f9;color:#444;font-weight:700;font-size:13px}.shp-dt-spec tr:first-child th,.shp-dt-spec tr:first-child td{border-top:1px solid #e6e8ec}.shp-dt-h3{font-size:17px;color:#111;margin:30px 0 10px;padding-left:10px;border-left:3px solid #ff4a3d}.shp-dt-can{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.shp-dt-can div{background:#f6f7f9;padding:16px 18px}.shp-dt-can b{display:block;font-size:15px;color:#111;margin-bottom:6px}.shp-dt-can p{margin:0;font-size:13.5px;line-height:1.8;color:#444}.shp-wt .shp-pts li{background:#f6f7f9;border-color:#ff4a3d}.shp-dt-old{font-size:13.5px;color:#8a1f17;background:#fdecea;padding:12px 14px;margin:12px 0}.shp-dt .shp-btns{margin-top:18px}.shp-wt .shp-dt .btn.line-w{border-color:#111;color:#111}.shp-gl{list-style:none;padding:0;margin:clamp(24px,3vw,36px) 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.shp-gl li{background:#f6f7f9;padding:14px 16px;display:grid;grid-template-columns:34px 1fr;column-gap:10px;align-items:center}.shp-gl .shp-ico{grid-row:span 2;width:34px;height:34px}.shp-gl small{font-size:11.5px;color:#777}.shp-gl b{font-size:14px;color:#111;line-height:1.4}.shp-ico{width:30px;height:30px;fill:none;stroke:#0a7d91;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;flex:none}.shp-dt-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.shp-dt-chips span{border:1px solid #dfe2e7;padding:8px 12px;font-size:13px;color:#333}.shp-dt-chips b{display:block;font-size:14px;color:#111}.shp-jump{position:sticky;top:var(--hh,72px);z-index:30;background:rgba(255,255,255,.96);backdrop-filter:blur(6px);border-bottom:1px solid #eceef1}.shp-jump .wrap{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;align-items:center}.shp-jump a{white-space:nowrap;padding:14px 14px;font-size:14px;font-weight:700;color:#333;text-decoration:none;border-bottom:3px solid transparent}.shp-jump a:hover{border-bottom-color:#ff4a3d}.shp-jump a.ask{margin-left:auto;background:#ff4a3d;color:#fff;padding:9px 16px;border:0}.shp-wt section[id]{scroll-margin-top:calc(var(--hh,72px) + 56px)}.shp-ft{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.shp-ft li{display:flex;gap:14px;align-items:flex-start;background:#f6f7f9;padding:20px;border-top:3px solid #ff4a3d;font-size:14.5px;line-height:1.8;color:#222}.shp-ft .shp-ico{width:40px;height:40px}.shp-pk-s{background:#f6f7f9}.shp-pk{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}.shp-pk article{background:#fff;display:flex;flex-direction:column;box-shadow:0 6px 18px rgba(0,0,0,.05)}.shp-pk .im{display:grid;place-items:center;aspect-ratio:16/10;background:#fff;border-bottom:1px solid #eef0f3;overflow:hidden}.shp-pk .im img{width:100%;height:100%;object-fit:contain;padding:14px}.shp-pk div{padding:16px 18px 20px}.shp-pk small{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#0a7d91;font-weight:700}.shp-pk small .shp-ico{width:18px;height:18px}.shp-pk b{display:block;font-size:16.5px;color:#111;margin:6px 0}.shp-pk p{margin:0;font-size:13.5px;line-height:1.8;color:#444}.shp-dt-lead{color:#555;margin:-14px 0 18px;font-size:14px}.shp-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}.shp-tabs button{font:inherit;cursor:pointer;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #d8dbe1;padding:9px 14px;font-size:13.5px;color:#333}.shp-tabs button .shp-ico{width:20px;height:20px}.shp-tabs button i{font-style:normal;font-size:11px;background:#eef0f3;color:#555;padding:1px 7px;border-radius:10px}.shp-tabs button[aria-selected=true]{background:#111;border-color:#111;color:#fff}.shp-tabs button[aria-selected=true] .shp-ico{stroke:#5fd3e6}.shp-tabs button[aria-selected=true] i{background:#333;color:#fff}.shp-dt-can div{display:grid;grid-template-columns:30px 1fr;column-gap:12px;align-content:start}.shp-dt-can div .shp-ico{grid-row:span 2;width:30px;height:30px}.shp-dt-can b{margin-bottom:4px}.shp-sp-s{background:#f6f7f9}.shp-sp{background:#fff;border:1px solid #e6e8ec;margin-bottom:10px}.shp-sp summary{cursor:pointer;list-style:none;padding:16px 20px;font-weight:700;font-size:15.5px;color:#111;display:flex;align-items:center;gap:10px}.shp-sp summary::-webkit-details-marker{display:none}.shp-sp summary::before{content:'+';display:grid;place-items:center;width:22px;height:22px;background:#111;color:#fff;font-size:15px}.shp-sp[open] summary::before{content:'−'}.shp-sp summary i{font-style:normal;font-weight:400;font-size:12px;color:#888;margin-left:auto}.shp-sp .shp-dt-tw{padding:0 20px 18px}@media (max-width:860px){.shp-jump a{padding:12px 10px;font-size:13px}}@media (max-width:860px){.shp-dt-g{grid-template-columns:1fr}.shp-dt-spec th{width:40%}}</style>`;
  const model = (m) => `<article class="shp-m" data-type="${esc(m.series || m.type || '')}" data-old="${/旧/.test(m.status || '') ? 1 : 0}"><span class="im">${m.img ? `<img src="${m.img}" alt="${esc(m.name)}" loading="lazy"${m.imgFit === 'cover' ? ' style="object-fit:cover;object-position:62% 70%;padding:0"' : ''}>` : '<i class="noimg">' + esc(m.type || 'SHARP') + '</i>'}</span><div class="tx"><small>${esc(m.type || '')}${m.status ? `<em>${esc(m.status)}</em>` : ''}</small><b><a href="${shpDetail(m)}" style="text-decoration:none">${esc(m.name)}</a></b>${m.catch ? `<p class="c">${esc(m.catch)}</p>` : ''}${m.models && m.models.some((x) => x.speed) ? `<ul>${m.models.map((x) => `<li>${esc(x.model)}${x.speed ? `：${esc(x.speed)}` : ''}</li>`).join('')}</ul>` : ''}${m.features && m.features.length ? `<ul>${m.features.slice(0, 4).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${m.specs && m.specs.length ? `<details><summary>主な仕様</summary><dl>${m.specs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>` : ''}<div class="lk"><a href="${shpDetail(m)}">詳しく見る →</a><a class="ask" href="${ask(`${m.name} について相談・見積りしたい`)}">この機種で相談する</a></div></div></article>`;
  const fltJs = `<script>(()=>{const bs=[...document.querySelectorAll('.shp-flt button')],ms=[...document.querySelectorAll('.shp-m')];bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.f;ms.forEach(m=>{m.hidden=!(f==='*'||(f==='旧モデル'?m.dataset.old==='1':m.dataset.type===f))})}))})()</script>`;
  const cta = (t) => `<section><div class="wrap"><div class="shp-cta rv"><div><b>${t}</b><span>使い方・台数・設置場所を伺って、合う機種と導入方法（買取・リース・レンタル）をご提案します。保守も自社のメンテナンス担当が対応します。</span></div><a class="btn" href="contact.html?kind=consult&amp;topic=office">相談・見積りを依頼する →</a><a class="btn line-w" href="contact.html?kind=docs&amp;topic=office">資料請求</a><a class="btn line-w" href="tel:${TEL}">TEL ${TEL}</a></div></div></section>`;

  // hub
  page('sharp.html', 'SHARP 製品 特設ページ｜複合機・防犯カメラ・サイネージ・UTM・POS', 'メディアブレインが取り扱う SHARP の法人向け製品。複合機、防犯カメラ、デジタルサイネージ、UTM・セキュリティ、ビジネスフォン、POS システム、空気清浄機、産業用太陽光。機種から選んで、そのまま相談・お見積りへ。', `${SHP_CSS}<div class="shp">
${shpHero('SHARP × MEDIA BRAIN ／ FOR BUSINESS', 'オフィスの“いつもの機械”が、<br><em>AIの相棒</em>になる。', '生成AIのチャットボットを載せた複合機、UTM でネットワークの入口を守る仕組み、店頭や受付で伝えるサイネージ。メディアブレインは SHARP の法人向け製品を、選定から導入・保守まで伴走します。', 'sharp/ai-robot-mfp.webp', `<a class="btn" href="#lineup">製品を見る →</a><a class="btn line-w" href="contact.html?kind=consult&amp;topic=office">相談・見積り</a>`)}
<div class="shp-fade" aria-hidden="true"></div><div class="shp-lt">
<section id="lineup"><div class="wrap"><span class="shp-lab">PRODUCTS</span><h2>SHARP の法人向け製品</h2>
<div class="shp-cats">${SHARP.items.map((x) => { const m0 = (x.models || []).find((m) => m.img); return `<a class="shp-cat rv" href="${SHP_PAGES[x.id][0]}"><span class="im"><img src="${(m0 && m0.img) || x.img}" alt="" loading="lazy"></span><span class="tx"><small>${SHP_PAGES[x.id][1]}</small><b>${SHP_PAGES[x.id][2]}</b><span>${esc(x.catch)}</span><i>${(x.models || []).length ? `${x.models.length}シリーズを見る →` : '詳しく見る →'}</i></span></a>`; }).join('')}</div></div></section>
<section style="padding-top:0"><div class="wrap"><span class="shp-lab">WHY MEDIA BRAIN</span><h2>メディアブレインで導入する理由</h2>
<ul class="shp-pts"><li>買取・リース・レンタルから、ご事情に合う導入方法を選べます</li><li>最新機種から中古機まで。ご予算と使い方に合わせてご提案</li><li>自社のメンテナンス担当が保守に対応（平日 9:30〜18:00）</li><li>複合機・防犯カメラ・UTM・サイネージ・電話・POS をまとめて相談できます</li></ul></div></section>
${cta('SHARP 製品のご相談・お見積り')}
<section style="padding-top:0"><div class="wrap"><p class="shp-note">${esc(credit)}。製品の情報は SHARP 公式サイトの掲載内容（2026-11-28 時点）をもとにしています。価格・料金はお見積りでご案内します。トップの画像は AI で作成したイメージです。</p></div></section>
</div></div>`, { noCta: true });

  // category pages
  for (const x of SHARP.items) {
    const [file, en, ja] = SHP_PAGES[x.id];
    const filters = x.filters && x.filters.length ? `<div class="shp-flt" role="group" aria-label="種類で絞り込む"><button type="button" data-f="*" aria-pressed="true">すべて</button>${x.filters.map((f) => `<button type="button" data-f="${esc(f)}" aria-pressed="false">${esc(f)}</button>`).join('')}</div>` : '';
    const heroImg = (x.models || []).find((m) => m.img);
    page(file, `${x.title}｜SHARP 製品 特設ページ`, `${x.catch}`.slice(0, 120), `${SHP_CSS}<div class="shp">
${shpHero(`SHARP ／ ${en}`, esc(x.title), esc(x.lead), x.id === 'mfp' ? 'sharp/ai-robot-mfp.webp' : (x.img || '').replace(/^assets\//, ''), `<a class="btn" href="${(x.models || []).length ? '#models' : '#about'}">${(x.models || []).length ? '機種を見る →' : '詳しく見る →'}</a><a class="btn line-w" href="contact.html?kind=consult&amp;topic=office">相談・見積り</a>`)}
<section id="about"><div class="wrap">${shpSub(x.id)}<span class="shp-lab">POINT</span><h2>${esc(x.catch)}</h2>
<ul class="shp-pts">${(x.points || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>
${(x.parts || []).length ? `<section style="padding-top:0"><div class="wrap">${x.parts.map((p) => `<div class="shp-part rv"><div class="shp-sec"><small class="shp-lab">${esc(p.maker || '')}</small><h3>${esc(p.title)}</h3><p>${esc(p.lead)}</p>${p.item === 'growth-cyber-protect' ? '<p><a class="btn line-w" href="growth-cyber-protect.html">GROWTH CYBER PROTECT を見る →</a></p>' : ''}</div><div class="vid">${p.video && p.video.youtube ? `<iframe src="https://www.youtube-nocookie.com/embed/${p.video.youtube}" title="${esc(p.video.title || '')}" loading="lazy" allowfullscreen></iframe>` : p.img ? `<img src="${p.img}" alt="${esc(p.imgCap || '')}" loading="lazy">` : ''}</div></div>`).join('')}</div></section>` : ''}
${(x.sections || []).map((s) => `<section style="padding-top:0"><div class="wrap shp-sec"><h2>${esc(s.title)}</h2>${blocks(s.blocks)}</div></section>`).join('\n')}
${(x.models || []).length ? `<div class="shp-fade" aria-hidden="true"></div><div class="shp-lt"><section id="models" style="padding-top:0"><div class="wrap"><span class="shp-lab">LINEUP</span><h2>${esc(x.modelsTitle || 'ラインアップ')}</h2>${filters}<div class="shp-models">${x.models.map(model).join('')}</div>${x.modelsNote ? `<p class="shp-note" style="margin-top:18px">${esc(x.modelsNote)}</p>` : ''}</div></section>${filters ? fltJs : ''}` : ''}
${(x.ask || []).length ? `<section style="padding-top:0"><div class="wrap"><span class="shp-lab">ASK</span><h2>よくあるご相談</h2><div class="shp-ask">${x.ask.map((q) => `<a href="${ask(q)}">「${esc(q)}」 →</a>`).join('')}</div></div></section>` : ''}
${cta(`${ja}のご相談・お見積り`)}
<section style="padding-top:0"><div class="wrap">${(x.links || []).length ? `<p class="shp-note">公式サイト：${x.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('　')}</p>` : ''}<p class="shp-note">${esc(credit)}。製品の情報は公式サイトの掲載内容（${x.fetched || '2026-11-28'} 時点）をもとにしています。価格・料金はお見積りでご案内します。</p></div></section>
${(x.models || []).length ? '</div>' : ''}</div>`, { noCta: true });
  }

  // 機種ごとの詳しいページ（sharp/<機種のid>.html）
  // 2026-12-25 指示「SHARP 製品はある程度自社の商品ページで納めたい。ページを深掘りして」: 一覧から公式サイトへ飛ばさず、
  // 特長・仕様・同じ種類の機種・導入方法・相談までこのサイトの中で見られるようにする。公式ページは出典として小さく載せる。
  // 中身は data/sharp.json の値だけ（書いていない性能・価格は足さない）。月末のパトロールで sharp.json を直すと、ここも変わる。
  for (const x of SHARP.items) {
    const [cfile, cen, cja] = SHP_PAGES[x.id];
    const all = x.models || [];
    for (const m of all) {
      const old = /旧|在庫/.test(m.status || '');
      const others = all.filter((o) => o !== m);
      const rel = [...others.filter((o) => o.type === m.type && !/旧/.test(o.status || '')), ...others.filter((o) => o.type !== m.type && !/旧/.test(o.status || ''))].slice(0, 6);
      const relCard = (o) => `<a class="shp-cat rv" href="${shpDetail(o)}"><span class="im">${o.img ? `<img src="${o.img}" alt="" loading="lazy">` : `<i class="noimg">${esc(o.type || 'SHARP')}</i>`}</span><span class="tx"><small>${esc(o.type || '')}</small><b style="font-size:17px">${esc(o.name)}</b>${o.catch ? `<span>${esc(o.catch)}</span>` : ''}<i>詳しく見る →</i></span></a>`;
      const subs = (m.models || []).filter((s) => s.model && (m.models.length > 1 || s.speed));
      // 2026-12-25 指示「字を並べればいいということではない。写真やアイコン、機能をグループに分けて見やすく」:
      // ひと目でわかる数字のタイル → 特長（アイコン）→ 写真で見るピックアップ → できること（グループのタブ・アイコン付き）→ 仕様（折りたたみ）
      const pick = (m.can || []).flatMap((g) => g.items.filter((it) => it.img).map((it) => ({ ...it, g: g.h })));
      const glance = [...subs.length && subs.some((s) => s.speed) ? [['速度', subs.map((s) => s.speed).filter(Boolean)[0].replace(/^カラー・モノクロ\s*/, ''), 'speed']] : [], ...(m.specs || []).filter(([k]) => !/型番|形名/.test(k))].slice(0, 6);
      const tabs = (m.can || []).map((g, gi) => ({ id: `${m.id}-g${gi}`, h: (g.h || 'そのほかの機能').replace(/\s+/g, ' '), items: g.items }));
      const tabLabel = (h) => (h.length > 16 ? h.slice(0, 15) + '…' : h);
      page(shpDetail(m), `${m.name}｜${cja}｜SHARP 製品`, `${m.name}（${m.type || cja}）。${m.catch || ''}${(m.features || [])[0] ? '　' + m.features[0] : ''}`.slice(0, 120), `${SHP_CSS}${SHP_DT_CSS}<div class="shp shp-lt shp-wt">
<section class="shp-dt"><div class="wrap"><p class="shp-bc"><a href="index.html">HOME</a> / <a href="hojin.html">法人のお客様</a> / <a href="sharp.html">SHARP 製品</a> / <a href="${cfile}">${esc(cja)}</a> / ${esc(m.name)}</p>
<div class="shp-dt-g"><div class="shp-dt-im">${m.img ? `<img src="${m.img}" alt="${esc(m.name)}" fetchpriority="high">` : `<i class="noimg">${esc(m.type || 'SHARP')}</i>`}</div>
<div class="shp-dt-tx"><small class="shp-lab">SHARP ／ ${cen}</small><p class="shp-dt-ty">${esc(m.type || cja)}${m.status ? `<em${old ? ' class="old"' : ''}>${esc(m.status)}</em>` : ''}</p><h1>${esc(m.name)}</h1>${m.catch ? `<p class="shp-dt-c">${esc(m.catch)}</p>` : ''}
${subs.length > 1 ? `<div class="shp-dt-chips">${subs.map((s) => `<span><b>${esc(s.model)}</b>${s.speed ? esc(s.speed.replace(/^カラー・モノクロ\s*/, '')) : ''}</span>`).join('')}</div>` : ''}
${old ? `<p class="shp-dt-old">${/旧/.test(m.status) ? 'この機種は後継の機種が出ています。' : '在庫が少なくなっています。'}中古機・在庫の確認や、代わりの機種のご提案もできます。</p>` : ''}
<div class="shp-btns"><a class="btn" href="${ask(`${m.name} について相談・見積りしたい`)}">この機種で相談・見積り →</a><a class="btn line-w" href="${ask(`${m.name} の資料がほしい`).replace('kind=consult', 'kind=docs')}">資料請求</a></div></div></div>
${glance.length ? `<ul class="shp-gl">${glance.map(([k, v, ic]) => `<li>${shpIco(ic || k)}<small>${esc(k)}</small><b>${esc(v)}</b></li>`).join('')}</ul>` : ''}</div></section>
<nav class="shp-jump" aria-label="このページの目次"><div class="wrap">${[(m.features || []).length && ['#ft', '特長'], pick.length && ['#pk', '写真で見る'], tabs.length && ['#can', 'できること'], ((m.specGroups || []).length || (m.specs || []).length) && ['#spec', '仕様'], ['#why', '導入・保守'], rel.length && ['#rel', 'ほかの機種']].filter(Boolean).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="ask" href="${ask(`${m.name} について相談・見積りしたい`)}">相談する</a></div></nav>
${(m.features || []).length ? `<section id="ft"><div class="wrap"><span class="shp-lab">FEATURES</span><h2>特長</h2><ul class="shp-ft">${m.features.map((f) => `<li>${shpIco(f)}<span>${esc(f)}</span></li>`).join('')}</ul></div></section>` : ''}
${pick.length ? `<section id="pk" class="shp-pk-s"><div class="wrap"><span class="shp-lab">PICK UP</span><h2>写真で見る、この機種のポイント</h2><div class="shp-pk">${pick.map((it) => `<article class="rv"><span class="im"><img src="${it.img}" alt="${esc(it.h)}" loading="lazy"></span><div><small>${shpIco(it.h + ' ' + (it.g || ''))}${esc((it.g || '').slice(0, 24))}</small><b>${esc(it.h)}</b><p>${shpP(it.p)}</p></div></article>`).join('')}</div></div></section>` : ''}
${tabs.length ? `<section id="can"><div class="wrap"><span class="shp-lab">WHAT YOU CAN DO</span><h2>できること</h2><p class="shp-dt-lead">機能を${tabs.length}つのグループに分けています。タブを押すと切り替わります。</p>
<div class="shp-tabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="${t.id}" title="${esc(t.h)}">${shpIco(t.h)}<span>${esc(tabLabel(t.h))}</span><i>${t.items.length}</i></button>`).join('')}</div>
${tabs.map((t, i) => `<div class="shp-tp" id="${t.id}" role="tabpanel"${i ? ' hidden' : ''}><h3 class="shp-dt-h3">${esc(t.h)}</h3><div class="shp-dt-can">${t.items.map((it) => `<div>${shpIco(it.h + ' ' + it.p)}<b>${esc(it.h)}</b><p>${shpP(it.p)}</p></div>`).join('')}</div></div>`).join('')}
<script>(()=>{const s=document.currentScript.parentElement,bs=[...s.querySelectorAll('.shp-tabs button')];bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);document.getElementById(x.getAttribute('aria-controls')).hidden=!on})}))})()</script></div></section>` : ''}
${(m.specGroups || []).length || (m.specs || []).length ? `<section id="spec" class="shp-sp-s"><div class="wrap"><span class="shp-lab">SPEC</span><h2>仕様</h2>${(m.specGroups || []).length ? m.specGroups.map((g, gi) => `<details class="shp-sp"${gi === 0 ? ' open' : ''}><summary>${esc(g.title || '仕様')}<i>${g.rows.length}項目</i></summary><div class="shp-dt-tw"><table class="shp-dt-spec">${g.rows.map((row) => `<tr><th>${esc(row[0])}</th>${row.slice(1).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></details>`).join('') : `<div class="shp-dt-tw"><table class="shp-dt-spec">${m.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></div>`}<p class="shp-note">仕様・できること・写真は SHARP 公式サイトの掲載内容から抜き出したものです。オプションや設置条件で変わる項目は、お見積りのときにご確認ください。</p></div></section>` : ''}
<section id="why"><div class="wrap"><span class="shp-lab">WHY MEDIA BRAIN</span><h2>メディアブレインで導入すると</h2><ul class="shp-ft">${SHP_WHY_ITEMS.map(([ic, t]) => `<li>${shpIco(ic)}<span>${t}</span></li>`).join('')}</ul></div></section>
${(x.ask || []).length ? `<section style="padding-top:0"><div class="wrap"><span class="shp-lab">ASK</span><h2>${esc(cja)}のよくあるご相談</h2><div class="shp-ask">${x.ask.map((q) => `<a href="${ask(q)}">「${esc(q)}」 →</a>`).join('')}</div></div></section>` : ''}
${rel.length ? `<section id="rel" style="padding-top:0"><div class="wrap"><span class="shp-lab">RELATED</span><h2>ほかの${esc(cja)}</h2><div class="shp-cats">${rel.map(relCard).join('')}</div><p style="margin-top:22px"><a class="btn line" href="${cfile}#models">${esc(cja)}の一覧へ →</a></p></div></section>` : ''}
${cta(`${esc(m.name)} のご相談・お見積り`)}
<section style="padding-top:0"><div class="wrap"><p class="shp-note">${esc(credit)}。製品の情報は SHARP 公式サイトの掲載内容（${esc((m.source && (m.source.enriched || m.source.fetched)) || x.fetched || '2026-11-28')} 時点）をもとにしています。価格・料金はお見積りでご案内します。${m.url ? `出典：<a href="${m.url}" target="_blank" rel="noopener">SHARP 公式ページ ↗</a>` : ''}</p></div></section>
</div>`, { noCta: true });
    }
  }
}

// ---------- 個人のお客様／法人のお客様（独立したトップページ） ----------
// 2026-12-23 黒田さん指示: シャープ（corporate.jp.sharp → jp.sharp ／ jp.sharp/business）のように、上のメニューの「個人のお客様」「法人のお客様」から、それぞれホームページのように独立したページへ
{
  const LPCSS = `<style>.lp-bar{position:sticky;top:var(--hh,72px);z-index:40;background:#111;color:#fff}.lp-bar .wrap{display:flex;align-items:center;gap:24px;overflow-x:auto;white-space:nowrap;scrollbar-width:none}.lp-bar b{font-size:13px;letter-spacing:.08em;padding:12px 18px 12px 0;border-right:1px solid #444}.lp-bar b small{display:block;font-size:10px;color:#999;letter-spacing:.2em;font-weight:400}.lp-bar a{color:#ddd;text-decoration:none;font-size:13.5px;padding:16px 0}.lp-bar a:hover{color:#fff}.lp-bar .lp-sw{margin-left:auto;color:#fff;border:1px solid #666;padding:7px 14px;font-size:12px}
.lp-hero{position:relative;min-height:min(78vh,720px);display:grid;align-content:end;color:#fff;overflow:hidden}.lp-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.lp-hero::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(0,0,0,.74),rgba(0,0,0,.15) 75%)}.lp-hero .wrap{position:relative;z-index:2;padding-block:clamp(48px,8vw,110px)}.lp-hero small{display:block;letter-spacing:.24em;font-size:12px;margin-bottom:18px;color:#f3c3c1}.lp-hero h1{font-size:clamp(34px,5.4vw,68px);line-height:1.18;font-weight:900;margin:0}.lp-hero p{font-size:clamp(15px,1.4vw,18px);line-height:1.9;max-width:620px;margin:22px 0 30px;color:#eee}.lp-btns{display:flex;flex-wrap:wrap;gap:12px}
.lp-st{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.4vw,32px)}.lp-sc{display:flex;flex-direction:column;background:#fff;color:inherit;text-decoration:none}.lp-sc .im{display:block;aspect-ratio:4/3;overflow:hidden}.lp-sc .im img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.lp-sc:hover .im img{transform:scale(1.05)}.lp-sc .tx{display:block;padding:20px 22px 24px}.lp-sc small{color:var(--red);letter-spacing:.16em;font-size:11px}.lp-sc h3{font-size:22px;margin:6px 0 10px}.lp-sc p{font-size:14px;line-height:1.8;color:#555;margin:0 0 14px}.lp-sc em{font-style:normal;font-size:13px;font-weight:700}
.lp-book{display:grid;grid-template-columns:280px 1fr;gap:clamp(24px,4vw,64px);align-items:center}.lp-book img{width:100%;box-shadow:0 18px 40px rgba(0,0,0,.18)}.lp-book h3{font-size:clamp(20px,2.2vw,28px);line-height:1.5;margin:8px 0 14px}.lp-sw-ban{display:flex;align-items:center;justify-content:space-between;gap:20px;background:var(--red);color:#fff;padding:clamp(24px,4vw,44px);text-decoration:none}.lp-sw-ban b{font-size:clamp(20px,2.4vw,30px)}.lp-sw-ban span{font-size:14px;opacity:.9;display:block;margin-top:6px}.lp-sw-ban i{font-style:normal;border:1px solid #fff;padding:10px 18px;white-space:nowrap}
@media (max-width:760px){.lp-st{grid-template-columns:1fr}.lp-book{grid-template-columns:1fr}.lp-book img{max-width:220px}.lp-sw-ban{flex-direction:column;align-items:flex-start}}</style>`;
  // 2026-12-23 黒田さん指示: 個人のお客様に グループの取り組み（とことん871・musubi・アグリエール・メディコス〈忍者ナイン・Bavitダンス〉・エアフォルク長野）、法人にメディコスの体力測定。グループの付箋（会社名）を貼って会社紹介にリンク、問い合わせにもリンク
  // 2026-12-24 指示: 忍者ナインは指定の素材「速く走れるって、うれしい。」（ninja-nine-hayaku）。エアフォルクは「山梨・長野」とし、指定のチーム写真（erfolg-team-1200.jpg）を使う
  const GRP = { senyo: ['合同会社センヨフーズ', 'group.html#senyo'], agri: ['メディアブレインアグリエール', 'group.html#agriyell'], medicos: ['株式会社メディコス', 'group.html#medicos'], academy: ['メディアブレインユナイテッドアカデミー', 'group.html#academy'] };
  const KOJIN_GROUP = [
    { g: 'senyo', en: 'BUTCHER', t: 'とことん871', p: '山梨県昭和町の精肉店。富士ヶ嶺ポークや山中湖ハム・ソーセージ、惣菜・ギフトセットを扱っています。', img: 'business/food/sy-pork.webp', links: [['https://tokoton871.jp/', '公式サイト'], ['https://tokoton871.shop-pro.jp/', 'オンラインショップ']], ask: 'https://tokoton871.jp/' },
    { g: 'agri', en: 'ONLINE STORE', t: 'やまなしだもの 結 musubi', p: '山梨の果物の通販サイト。グループで育てた果物や、山梨の旬の果物をお届けします。', img: 'news/2025-12-kiwifruit-1.webp', links: [['https://mb-musubi.net/', 'ECサイトを見る']], ask: 'https://mb-fruits.shop-pro.jp/customer/inquiries/new' },
    { g: 'agri', en: 'AGRICULTURE', t: 'アグリエールの取り組み', p: '山梨の魅力的な果物・農作物を栽培し、届けています。キウイフルーツの販売も始めました。', img: 'stock/pk-agri-1.webp', links: [['news/2025-12-kiwifruit.html', 'キウイフルーツ販売のお知らせ'], ['group.html#agriyell', '会社紹介']], ask: 'https://mb-fruits.shop-pro.jp/customer/inquiries/new' },
    { g: 'medicos', en: 'KIDS SPORTS', t: '忍者ナイン', p: 'お子さまの運動能力・社会性・考える力を育てる運動プログラム。南アルプス市のメディコスで開催しています。', img: 'news/ninja-nine-hayaku-card.jpg', links: [['https://www.ninja9.jp/', '忍者ナインについて'], ['https://tayori.com/form/eeff907470c36eaafde13f8d61fd86883f30b2e7', '無料体験会に申し込む']], ask: 'https://mb-medicos.com/contact/' },
    { g: 'medicos', en: 'DANCE SCHOOL', t: 'Bavit ダンススクール', p: '体力もリズム感も、楽しく伸ばす。小学生〜中学生の男女、毎週月曜 19:00〜20:00（定員15名）。', img: 'c-medicos.jpg', links: [['https://bavit-hearts.com/', 'ダンススクールを見る']], ask: 'https://mb-medicos.com/contact/' },
    { g: 'medicos', en: 'HEALTH &amp; STUDIO', t: 'メディコスのサービス', p: '家族みんなの「なりたい姿」の基礎づくりを支える、南アルプス市の健康・スポーツ施設。レンタルスタジオもあります。', img: 'c-medicos.jpg', pos: '30% 50%', links: [['https://mb-medicos.com/', 'メディコスを見る'], ['https://mb-medicos.com/studio/', 'レンタルスタジオ']], ask: 'https://mb-medicos.com/contact/' },
    { g: 'academy', en: 'SOCCER', t: 'エアフォルク山梨・長野', p: '少年サッカークラブ・スクール「エアフォルク」。山梨と長野（佐久市）で活動しています。ジュニア（U-12）・サッカースクール・U15 の体験練習会も。', img: 'group-ill/erfolg-team-1200.jpg', pos: '50% 45%', links: [['https://erfolg-yamanashi.com/', 'エアフォルク山梨を見る'], ['https://erfolg-yamanashi.com/e-nagano/', 'エアフォルク長野を見る'], ['https://www.instagram.com/erfolg.mbfa2017/', 'Instagram']], ask: 'https://erfolg-yamanashi.com/' },
  ];
  const ext = (h) => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
  const grpCard = (x) => `<article class="gp-cd rv"><a class="gp-tag" href="${GRP[x.g][1]}" title="グループ会社の紹介へ">GROUP｜${GRP[x.g][0]}</a><a class="gp-im" href="${x.links[0][0]}"${ext(x.links[0][0])} aria-label="${x.t}"><img src="${A(x.img)}" alt="" loading="lazy"${x.pos ? ` style="object-position:${x.pos}"` : ''}></a><div class="gp-tx"><small>${x.en}</small><h3>${x.t}</h3><p>${x.p}</p><ul>${x.links.map(([h, t]) => `<li><a href="${h}"${ext(h)}>${t} →</a></li>`).join('')}</ul><a class="gp-ask" href="${x.ask}"${ext(x.ask)}>お問い合わせ</a></div></article>`;
  const GPCSS = '<style>.gp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.4vw,28px)}.gp-cd{position:relative;display:flex;flex-direction:column;background:#fff}.gp-tag{position:absolute;z-index:2;top:-10px;left:14px;background:#ffe14d;color:#222;font-size:11.5px;font-weight:700;padding:6px 12px;text-decoration:none;transform:rotate(-2.5deg);box-shadow:0 4px 10px rgba(0,0,0,.15)}.gp-tag::after{content:"";position:absolute;top:-6px;left:50%;width:34px;height:12px;margin-left:-17px;background:rgba(255,255,255,.6)}.gp-tag:hover{background:#ffd400}.gp-im{display:block;aspect-ratio:16/10;overflow:hidden}.gp-im img{width:100%;height:100%;object-fit:cover}.gp-tx{display:flex;flex-direction:column;flex:1;padding:18px 20px 20px}.gp-tx small{color:var(--red);letter-spacing:.16em;font-size:11px}.gp-tx h3{font-size:20px;margin:4px 0 8px}.gp-tx p{font-size:13.5px;line-height:1.8;color:#555;margin:0 0 12px}.gp-tx ul{list-style:none;margin:0 0 14px;padding:0}.gp-tx li a{display:block;padding:6px 0;border-bottom:1px solid #eee;color:inherit;text-decoration:none;font-size:13.5px;font-weight:700}.gp-tx li a:hover{color:var(--red)}.gp-ask{margin-top:auto;align-self:flex-start;border:1px solid var(--ink);color:var(--ink);padding:8px 16px;font-size:13px;text-decoration:none}.gp-ask:hover{background:var(--ink);color:#fff}@media (max-width:900px){.gp-g{grid-template-columns:1fr 1fr}}@media (max-width:560px){.gp-g{grid-template-columns:1fr}}</style>';
  // 2026-12-23 黒田さん指示: 個人／法人のお客様のメニューは左に収納（左端のタブ・上の帯の「すべてのメニュー」で開く引き出し）
  const sideMenu = (list, ja, lead = '') => { const cols = []; list.forEach(([h, t]) => { if (h === '#h') cols.push([t, []]); else { if (!cols.length) cols.push(['', []]); cols[cols.length - 1][1].push([h, t]); } }); return `<button type="button" class="kd-tab" aria-controls="kd" aria-expanded="false"><i aria-hidden="true">≡</i><span>MENU</span></button><div class="kd-bg" data-kd-close></div><aside id="kd" class="kd" aria-label="${ja}のメニュー" aria-hidden="true"><div class="kd-hd"><div><small>ALL MENU</small><b>${ja}のメニュー</b></div><button type="button" class="kd-x" data-kd-close aria-label="閉じる">×</button></div>${lead}${cols.map(([hd, xs]) => `${hd ? `<b class="kd-h">${hd}</b>` : ''}<ul>${xs.map(([h, t]) => `<li><a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a></li>`).join('')}</ul>`).join('')}</aside>
<script>(()=>{const d=document.getElementById('kd'),t=document.querySelector('.kd-tab'),set=(o)=>{document.documentElement.classList.toggle('kd-open',o);d.setAttribute('aria-hidden',!o);t.setAttribute('aria-expanded',o);if(o)d.querySelector('a,button').focus();};t.addEventListener('click',()=>set(true));document.querySelectorAll('[data-kd-close]').forEach((b)=>b.addEventListener('click',()=>set(false)));document.querySelectorAll('a[href="#kd"]').forEach((a)=>a.addEventListener('click',(e)=>{e.preventDefault();set(true);}));d.querySelectorAll('a').forEach((a)=>a.addEventListener('click',()=>set(false)));addEventListener('keydown',(e)=>{if(e.key==='Escape')set(false);});})();</script>
<style>.kd-tab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:55;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 10px;border:0;background:var(--red);color:#fff;font:700 12px/1 var(--en,inherit);letter-spacing:.2em;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.18)}.kd-tab i{font-style:normal;font-size:18px;letter-spacing:0}.kd-tab span{writing-mode:vertical-rl}.kd-tab:hover{background:#111}.kd{position:fixed;inset:0 auto 0 0;z-index:101;width:min(380px,88vw);background:#fff;overflow-y:auto;padding:22px 24px 40px;transform:translateX(-102%);visibility:hidden;transition:transform .35s ease,visibility .35s;box-shadow:12px 0 40px rgba(0,0,0,.2)}.kd-bg{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.45);opacity:0;visibility:hidden;transition:.35s}.kd-open .kd{transform:none;visibility:visible}.kd-open .kd-bg{opacity:1;visibility:visible}.kd-open{overflow:hidden}.kd-hd{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px}.kd-hd small{display:block;color:var(--red);font-size:11px;letter-spacing:.2em;font-weight:700}.kd-hd b{font-size:19px}.kd-x{border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:#111;padding:0 4px}.kd-cp{position:relative;display:block;margin-bottom:8px;background:#1a1410;color:#fff;text-decoration:none;overflow:hidden}.kd-cp .kd-cp-im{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr)}.kd-cp-im img{width:100%;height:100%;object-fit:cover;transition:transform .8s}.kd-cp:hover .kd-cp-im img{transform:scale(1.06)}.kd-cp::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(20,14,10,.1) 0%,rgba(20,14,10,.5) 45%,rgba(20,14,10,.92) 100%)}.kd-cp .kd-cp-tx{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:flex-end;min-height:240px;padding:16px 18px}.kd-cp small{display:block;font-size:10.5px;letter-spacing:.14em;color:#e8b27a}.kd-cp b{display:block;font-size:22px;letter-spacing:.04em;margin:6px 0 4px;text-shadow:0 2px 12px rgba(0,0,0,.5)}.kd-cp span{display:block;font-size:12.5px;line-height:1.7;opacity:.85}.kd-cp i{display:block;margin-top:8px;font-style:normal;font-size:12.5px;font-weight:700}.kd-h{display:block;font-size:12px;letter-spacing:.12em;color:var(--red);padding:16px 0 8px;border-bottom:2px solid var(--red)}.kd ul{list-style:none;margin:0;padding:0}.kd li{border-bottom:1px solid var(--line)}.kd li a{display:block;padding:11px 20px 11px 0;font-size:14px;font-weight:500;color:inherit;text-decoration:none;position:relative}.kd li a::after{content:"→";position:absolute;right:2px;top:11px;color:var(--red);font-size:12px}.kd li a:hover{color:var(--red)}.kd .sub-note{display:block;font-size:11px;font-weight:400;opacity:.65;margin-top:2px}@media (max-width:760px){.kd-tab{top:auto;bottom:96px;transform:none;padding:12px 8px}}</style>`; };
  // 2026-12-24 黒田さん指示: 個人のお客様も法人と同じように、写真を最初の画面いっぱいに（ヘッダーも黒）
  const HJCSS = `<style>/* 2026-12-25 メニューバーを背景（黒）に合わせて少し透明に。動画を上まで敷いて全画面に見せる */body.hj header{background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-color:rgba(255,255,255,.08);color:#fff}body.hj header::after{opacity:.9}body.hj .logo img{filter:brightness(0) invert(1)}body.hj nav>ul>li>a{color:#fff}body.hj nav>ul>li>a.corp-back{font-size:13px;letter-spacing:.06em;border:1px solid rgba(255,255,255,.5);height:auto;padding:9px 16px;margin-right:8px}body.hj nav>ul>li>a.corp-back::after{display:none}body.hj nav>ul>li>a.corp-back:hover{background:#fff;color:#000}body.hj nav>ul>li.pk-sw{display:flex;align-items:center;gap:6px}body.hj nav>ul>li.pk-sw>a{height:auto;padding:8px 16px;font-size:13px;font-weight:700;letter-spacing:.08em;background:#fff;color:#DB1D16;border:1.5px solid #DB1D16}body.hj nav>ul>li.pk-sw>a::after{display:none}body.hj nav>ul>li.pk-sw>a.on{background:#DB1D16;color:#fff}body.hj nav>ul>li.pk-sw>a:not(.on):hover{background:#fdecea}body.hj nav>ul>li>a.on{color:#ff4a42}body.hj .tel{color:#fff}body.hj .menu{color:#fff;border-color:#fff}body.hj .hs-tg{color:#fff}body.hj nav .sub a,body.hj nav .hs-list a{color:var(--ink)}body.hj main{padding-top:0}body.hj nav>ul>li.hj-it>a{font-size:13.5px;padding-inline:0;margin-right:clamp(10px,1.4vw,22px)}body.hj nav>ul>li.hj-it:nth-child(6)>a{margin-right:clamp(14px,2vw,30px)}@media (min-width:1101px){body.hj .logo{flex-shrink:0}body.hj .tel{display:none}body.hj .hs-tg span{display:none}body.hj .hs-tg{padding:8px 10px}}@media (min-width:1101px) and (max-width:1270px){body.hj nav>ul>li.hj-it:nth-child(3),body.hj nav>ul>li.hj-it:nth-child(5),body.hj nav>ul>li.hj-it:nth-child(6){display:none}}@media (min-width:1101px) and (max-width:1360px){body.hj .logo img{width:130px;height:auto}body.hj nav>ul>li.hj-it>a{font-size:12.5px;margin-right:12px}body.hj nav>ul>li>a.corp-back{padding:8px 10px;font-size:12px}body.hj nav>ul>li.pk-sw>a{padding:7px 10px;font-size:12px}body.hj .hs-tg span{display:none}}body.hj .lp-bar{background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid rgba(255,255,255,.08)}body.hj .lp-hero{min-height:100vh;min-height:100svh;background:#000}body.hj .lp-hero>img{object-position:62% 40%}body.hj .lp-hv,body.hj .lp-hv-end{top:clamp(40px,6vw,96px)!important;height:calc(100% - clamp(40px,6vw,96px))!important}body.hj .lp-hv-end[hidden]{display:none}/* 全体の img{display:block} が hidden を上書きし、最初から静止画が動画に重なっていた */body.hj .lp-hero::before{background:linear-gradient(90deg,rgba(0,0,0,.82) 0%,rgba(0,0,0,.45) 45%,rgba(0,0,0,0) 75%),linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0) 40%)}@media (max-width:1100px){body.hj nav.open{background:#000;border-color:#222}body.hj nav.open a{color:#fff}}@media (max-width:760px){body.hj .lp-hero{min-height:100svh}}</style>`;
  const lpBar = (en, ja, items, sw) => `<nav class="lp-bar" aria-label="${ja}のメニュー"><div class="wrap"><b><small>${en}</small>${ja}</b>${items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}${sw}</div></nav>`;
  const SHOP = { kitchencar: 'business-food.html#kitchencar', yakiniku: 'business-food.html#yakiniku', marimo: 'business-food.html#marimo' };
  const sl3 = [...slPosts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  page('kojin.html', '個人のお客様｜山梨のお店と読みもの', 'メディアブレインの個人のお客様向けページ。肉処 千代・肉処 千与・marimo café & dining のお店と、代表の著書、読みもの「MB STARLIGHT」。', `${LPCSS}
${lpBar('FOR INDIVIDUALS', '個人のお客様', [['#kd', '≡ すべてのメニュー'], ['#food', '飲食'], ['#shops', 'お店'], ['#tokoton871', 'とことん871'], ['#musubi', '結 musubi'], ['#studio', 'GROWTH STUDIO'], ['#group', 'グループの取り組み'], ['#book', '本'], ['#read', '読みもの']],'<a class="lp-sw" href="hojin.html">法人のお客様はこちら →</a>')}
<section class="lp-hero"><img src="${A('business/food/hero-fire.webp')}" alt="" fetchpriority="high"><div class="wrap"><small>MEDIA BRAIN ／ FOR INDIVIDUALS ／ 飲食事業</small><h1>${FOOD.hero.h}</h1><p>${FOOD.hero.lead}</p><div class="lp-btns"><a class="btn white" href="business-food.html">飲食事業のコンセプトを見る →</a><a class="btn line-w" href="#shops">お店を見る</a></div></div></section>
${sideMenu([...KOJIN_MENU, ['#h', 'グループの取り組み'], ...KOJIN_GROUP.map((x) => [x.links[0][0], `${x.t}<small class="sub-note">${GRP[x.g][0]}</small>`])], '個人のお客様', `<a class="kd-cp" href="business-food.html"><span class="kd-cp-im">${['sy-hero', 'mr-plate', 'kc-menchikatsu-sizzle'].map((n) => `<img src="${A('business/food/' + n + '.webp')}" alt="" loading="lazy">`).join('')}</span><span class="kd-cp-tx"><small>飲食事業のコンセプト</small><b>${FOOD.hero.h.replace(/<br>/g, '')}</b><span>${FOOD.hero.lead}</span><i>コンセプトを見る →</i></span></a>`)}
<!-- 2026-12-23 黒田さん指示: 飲食は前回つくったコンセプトのLP（business-food.html「一皿で、人と地域をつなぐ。」）を必ず使う。お店のカードもLPの各店へ -->
<section class="fdc" id="food"><a class="fdc-in rv" href="business-food.html"><span class="fdc-im"><img src="${A('business/food/kc-menchikatsu-sizzle.webp')}" alt="" loading="lazy"></span><span class="fdc-tx"><small>${FOOD.hero.en} ／ 飲食事業</small><b>${FOOD.hero.h}</b><span class="fdc-l">${FOOD.hero.lead}</span><span class="fdc-p">${FOOD.why.pillars.map(([n, t]) => `<em>${n}　${t}</em>`).join('')}</span><i>飲食事業のコンセプトを見る →</i></span></a></section>
<style>.fdc{padding:0}.fdc-in{display:grid;grid-template-columns:1fr 1fr;background:#1a1410;color:#fff;text-decoration:none}.fdc-im{display:block;overflow:hidden;min-height:340px}.fdc-im img{width:100%;height:100%;object-fit:cover;transition:transform .8s}.fdc-in:hover .fdc-im img{transform:scale(1.04)}.fdc-tx{display:block;padding:clamp(32px,5vw,72px)}.fdc-tx small{display:block;font-size:11px;letter-spacing:.2em;color:#e9b98a}.fdc-tx b{display:block;font-size:clamp(30px,4vw,52px);line-height:1.25;font-weight:900;margin:14px 0}.fdc-l{display:block;font-size:15px;line-height:1.9;color:#ddd}.fdc-p{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px}.fdc-p em{font-style:normal;font-size:13px;border:1px solid #6b5a4a;padding:6px 12px;color:#f3e3d3}.fdc-tx i{font-style:normal;display:inline-block;border:1px solid #fff;padding:10px 18px;font-weight:700}@media (max-width:760px){.fdc-in{grid-template-columns:1fr}.fdc-im{min-height:220px}}</style>
<section class="soft" id="shops"><div class="wrap">${sh('Shops', 'お店', 'business-food.html')}
<div class="lp-st">${FOOD.stores.map((st) => `<a class="lp-sc rv" href="${SHOP[st.id]}"><span class="im"><img src="${A('business/food/' + st.cover)}" alt="${esc(st.coverAlt || '')}" loading="lazy"></span><span class="tx"><small>${st.kind} ／ ${st.kindJa}</small><h3>${st.name}</h3><p>${st.copy.replace(/<br>/g, '')}</p><em>お店を見る →</em></span></a>`).join('')}</div></div></section>
<!-- 2026-12-24 黒田さん指示: 個人は 飲食 → とことん871 → 結（フルーツ） → GROWTH STUDIO の順 -->
${['senyo', 'agri'].map((g, i) => { const x = KOJIN_GROUP.find((y) => y.g === g); return `<section class="kf${i ? ' kf-r' : ''}" id="${i ? 'musubi' : 'tokoton871'}"><div class="kf-in rv"><a class="kf-im" href="${x.links[0][0]}"${ext(x.links[0][0])} aria-label="${x.t}"><img src="${A(x.img)}" alt="" loading="lazy"></a><div class="kf-tx"><a class="gp-tag" href="${GRP[x.g][1]}">GROUP｜${GRP[x.g][0]}</a><small>${x.en}</small><b>${x.t}</b><p>${x.p}</p><div class="lp-btns">${x.links.map(([h, t], k) => `<a class="btn${k ? ' line' : ''}" href="${h}"${ext(h)}>${t} →</a>`).join('')}</div></div></div></section>`; }).join('')}
<style>.kf{padding-block:clamp(40px,5vw,72px)}.kf-in{display:grid;grid-template-columns:1.15fr 1fr;max-width:1240px;margin:0 auto;background:#fff;box-shadow:0 18px 50px rgba(0,0,0,.08)}.kf-r .kf-in{grid-template-columns:1fr 1.15fr}.kf-r .kf-im{order:2}.kf-im{display:block;min-height:380px;overflow:hidden}.kf-im img{width:100%;height:100%;object-fit:cover;transition:transform .8s}.kf-im:hover img{transform:scale(1.04)}.kf-tx{position:relative;padding:clamp(32px,4.5vw,64px)}.kf-tx .gp-tag{top:-12px;left:clamp(32px,4.5vw,64px)}.kf-tx small{display:block;color:var(--red);letter-spacing:.2em;font-size:12px;font-weight:700}.kf-tx b{display:block;font-size:clamp(28px,3.6vw,46px);font-weight:900;line-height:1.25;margin:10px 0 14px}.kf-tx p{font-size:15px;line-height:1.95;color:#555;margin:0 0 24px}@media (max-width:760px){.kf-in,.kf-r .kf-in{grid-template-columns:1fr}.kf-r .kf-im{order:0}.kf-im{min-height:240px}}</style>
<!-- 2026-12-23 黒田さん指示: 個人の方に GROWTH STUDIO を「アーティスト必見」のバナーで。クリックで概要ページ studio.html（Coming soon）へ -->
<section id="studio" style="padding-block:clamp(40px,5vw,64px)"><div class="wrap"><a class="st-ban rv" href="studio.html"><span class="st-im"><img src="${A('portal/gstudio-card.webp')}" alt="GROWTH STUDIO の画面" loading="lazy"></span><span class="st-tx"><em class="st-hot">アーティスト・クリエイター必見！</em><b>GROWTH STUDIO</b><span class="st-c">曲を入れるだけで、ミュージックビデオを。</span><span class="st-p">AIがあなたの音楽を聴いて、盛り上がりや歌詞に合わせてカットを作り、映像に仕上げます。バンド・シンガー・ダンサーの「見せたい」を、もっと手軽に。</span><i class="st-go">くわしく見る →</i></span></a></div></section>
<style>.st-ban{text-decoration:none;display:grid;grid-template-columns:1.1fr 1fr;width:100%;padding:0;border:0;text-align:left;font:inherit;cursor:pointer;color:#fff;background:linear-gradient(120deg,#1a0b2e,#4b1d7a 60%,#a43bd6);overflow:hidden}.st-im{display:block;overflow:hidden}.st-im img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.st-ban:hover .st-im img{transform:scale(1.04)}.st-tx{display:block;padding:clamp(24px,4vw,48px)}.st-hot{display:inline-block;font-style:normal;font-weight:800;background:#ffe14d;color:#1a0b2e;padding:6px 14px;font-size:clamp(14px,1.5vw,17px);transform:rotate(-2deg)}.st-tx b{display:block;font-size:clamp(28px,3.6vw,46px);font-weight:900;letter-spacing:.02em;margin:16px 0 6px}.st-c{display:block;font-size:clamp(16px,1.7vw,21px);font-weight:700;color:#f0d9ff}.st-p{display:block;font-size:14px;line-height:1.9;color:#ddd;margin:12px 0 18px}.st-go{font-style:normal;display:inline-block;border:1px solid #fff;padding:10px 18px;font-weight:700}.st-dlg{border:0;padding:36px 40px;text-align:center;max-width:420px}.st-dlg::backdrop{background:rgba(10,5,20,.6)}.st-dlg b{display:block;font-size:30px;font-weight:900;color:#7b2fbf;margin-bottom:10px}.st-dlg p{line-height:1.9;margin:0 0 20px}@media (max-width:760px){.st-ban{grid-template-columns:1fr}}</style>
<section id="book"><div class="wrap lp-book"><img class="rv" src="${A('book-cover.webp')}" alt="書籍の表紙" loading="lazy"><div class="rv"><small style="color:var(--red);letter-spacing:.16em">BOOK ／ 代表の著書（ダイヤモンド社）</small><h3>「人生」も「会社」も一度ぜんぶ失ったから<br>ズバ抜けて働きがいのある職場を作ってみた</h3><p class="lead" style="max-width:none">信頼度マイナス200%からのリスタート。どん底を経験したからこそ語れる、本物の職場改革。</p><a class="btn" href="book.html">本の紹介を見る →</a></div></div></section>
<section class="soft" id="group"><div class="wrap">${sh('Group', 'グループの取り組み（食・果物・スポーツ）', 'group.html')}
<p class="lead rv" style="margin:-12px 0 32px">メディアブレイングループが、山梨・長野で手がけるお店や教室です。黄色い付箋から、グループ会社の紹介を見られます。</p>
<div class="gp-g">${KOJIN_GROUP.filter((x) => x.en !== 'BUTCHER' && x.en !== 'ONLINE STORE').map(grpCard).join('')}</div></div></section>${GPCSS}${HJCSS}
<section class="soft" id="read"><div class="wrap">${sh('Read', '読みもの（MB STARLIGHT）', 'starlight/index.html')}
<div class="lp-st">${sl3.map((p) => `<a class="lp-sc rv" href="starlight/${p.key}-${p.slug}.html"><span class="im"><img src="${A(p.eye)}" alt="" loading="lazy"></span><span class="tx"><small>${p.date.replace(/-/g, '.')}</small><h3 style="font-size:17px;line-height:1.6">${esc(p.title)}</h3><em>読む →</em></span></a>`).join('')}</div></div></section>
<section><div class="wrap"><a class="lp-sw-ban rv" href="hojin.html"><div><b>法人のお客様はこちら</b><span>オフィス機器・AI・営業支援・ホームページ・人財育成</span></div><i>法人のお客様のページへ →</i></a></div></section>`, { noCta: true, cls: ' class="hj"' });

  page('hojin.html', '法人のお客様｜オフィス機器・AI・営業支援', 'メディアブレインの法人のお客様向けページ。複合機・オフィス機器から、AI・DX、営業支援、ホームページ制作、人財育成まで。課題・商品・業種から探せます。', `${LPCSS}
<!-- 2026-12-25 黒田さん指示: 法人はメニューを1段に（下のバーの項目は上のヘッダーへ。体力測定・できること・専門サイトは外し、個人のお客様の切り替えは1つに） -->
<section class="lp-hero"><video class="lp-hv" src="${A('video/hojin-hero-web.mp4')}?v=3" poster="${A('sharp/hojin-hero-start.webp')}" autoplay muted playsinline preload="auto" aria-label="AIロボットとSHARPの複合機（AIで作成した動画）" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:62% 40%"></video><img class="lp-hv-end" src="${A('sharp/hojin-hero-end.webp')}?v=3" alt="AIロボットとSHARPの複合機（AIで作成したイメージ）" loading="lazy" hidden style="object-position:62% 40%"><script>/* 法人トップの動画（2026-12-25 黒田さん指示）: 1回流して最後の場面の静止画で止める。再生ボタンは付けない。動きを減らす設定の人にも流す（2026-12-25「動画が動いてない」） */(()=>{const v=document.querySelector('.lp-hv'),i=document.querySelector('.lp-hv-end');if(!v||!i)return;const end=()=>{i.loading='eager';i.hidden=false;v.remove();};v.addEventListener('ended',end);v.addEventListener('error',end);/* 自動再生が止められたときも、もう一度再生を試す（Windows のアニメーション効果オフでも流す）。それでも始まらないとき（ブラウザの自動再生ブロック・省電力モードなど）は再生ボタンを出す。表紙（poster）は動画の最初の場面（以前は旧トップ画像で、止まると完成形の静止画に見えていた） */v.muted=true;const btn=document.createElement('button');btn.type='button';btn.className='lp-hv-play';btn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 8l6 4-6 4z" fill="currentColor"/></svg>動画を再生';btn.style.cssText='position:absolute;right:clamp(16px,3vw,40px);top:clamp(16px,3vw,32px);z-index:3;display:none;align-items:center;gap:8px;padding:10px 18px 10px 12px;border:1px solid rgba(255,255,255,.7);border-radius:999px;background:rgba(0,0,0,.45);color:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer';v.after(btn);const show=()=>{if(v.isConnected&&v.paused&&!v.ended)btn.style.display='inline-flex';};btn.addEventListener('click',()=>{btn.style.display='none';v.play().catch(show);});v.addEventListener('playing',()=>{btn.style.display='none';});const p=v.play();if(p&&p.catch)p.catch(show);setTimeout(show,2000);})();</script><div class="wrap"><small>MEDIA BRAIN ／ FOR BUSINESS</small><h1>会社の“こうなりたい”を、<br>一緒に起こす。</h1><p>複合機・オフィス機器から、AI・DX、営業支援、ホームページ、人財育成まで。山梨・甲府から、根づくまで伴走します。</p><div class="lp-btns"><a class="btn white" href="contact.html">お問い合わせ →</a><a class="btn line-w" href="contact.html?kind=docs">資料請求</a><a class="btn line-w" href="selfcheck.html">かんたんセルフチェック</a></div><p class="lp-note" style="margin-top:14px;font-size:11px;opacity:.75">※画像のロボットは架空のものです。</p></div></section>
${sideMenu(HOJIN_MENU, '法人のお客様')}
<div class="hj-dark">
${portalBan()}
<section id="sharp" style="padding-top:0"><div class="wrap"><a class="shb rv" href="sharp.html"><span class="shb-im"><img src="${A('sharp/ai-robot-mfp.webp')}" alt="" loading="lazy"></span><span class="shb-tx"><small>SHARP × MEDIA BRAIN</small><b>SHARP 製品 特設ページ</b><span>生成AIのチャットボットを載せた複合機、防犯カメラ、UTM、デジタルサイネージ、POS など。機種から選んで、そのまま相談・お見積りへ。</span><em>${SHARP.items.map((x) => SHP_PAGES[x.id][2]).join('｜')}</em><i>特設ページを見る →</i><span class="shb-note" style="font-size:11px;color:#8b909b;margin-top:12px">※画像のロボットは架空のものです。</span></span></a></div></section>
<style>.shb{display:grid;grid-template-columns:1.2fr 1fr;background:#0b0c0f;color:#fff;text-decoration:none;overflow:hidden}.shb-im{display:block;min-height:300px;overflow:hidden}.shb-im img{width:100%;height:100%;object-fit:cover;object-position:70% 50%;transition:transform .8s}.shb:hover .shb-im img{transform:scale(1.04)}.shb-tx{display:block;padding:clamp(24px,4vw,52px)}.shb-tx small{display:block;color:#5fd3e6;letter-spacing:.24em;font-size:11px}.shb-tx b{display:block;font-size:clamp(24px,3vw,38px);margin:10px 0}.shb-tx span{display:block;color:#c9ccd3;line-height:1.9;font-size:14.5px}.shb-tx em{display:block;font-style:normal;color:#8b909b;font-size:13px;margin:14px 0 18px}.shb-tx i{font-style:normal;display:inline-block;background:#ff4a3d;padding:10px 18px;font-weight:700}@media (max-width:760px){.shb{grid-template-columns:1fr}.shb-im{min-height:200px}}</style>
</div><div class="hj-fade" aria-hidden="true"></div>
<section class="soft" id="group"><div class="wrap">${sh('Group', 'グループのサービス')}
<div class="gp-g">${grpCard({ g: 'medicos', en: 'FITNESS TEST', t: 'メディコスの体力測定', p: '幼稚園・保育園などで、体力測定や運動教室（2〜4歳の放課後運動教室・保育内運動教室）を行っています。子どもたちの成長を、数字と体験で支えます。', img: 'c-medicos.jpg', links: [['https://mb-medicos.com/houjin/', '法人様向けサービスを見る']], ask: 'contact.html?kind=consult&amp;topic=other' })}</div></div></section>${GPCSS}
<section id="find"><div class="wrap">${sh('Find', '探す', 'service.html')}
<div class="ix3 rv"><a href="service.html#find-issue"><small>BY ISSUE</small><b>課題から探す</b><span>${SCATS.length}分野・${solutions.length}のお困りごとから</span><i>${solutions.length}</i></a><a href="service.html#find-product"><small>BY PRODUCT</small><b>商品・サービスから探す</b><span>${PCATS.length}カテゴリの商品・サービスから</span><i>${new Set(PCATS.flatMap((c) => c.items)).size}</i></a><a href="solutions.html#industry"><small>BY INDUSTRY</small><b>業種から探す</b><span>オフィス・建設・製造・店舗・介護・学校・自治体・観光・農業</span><i>${INDS.length}</i></a></div></div></section>
<section class="soft" id="koto"><div class="wrap">${sh('Service', 'お客様のコトから選ぶ', 'service.html')}
<p class="lead rv" style="margin:-16px 0 32px">私たちが売るのは「モノ」ではなく、お客様が「こうなる」コトです。</p>
<div class="kg">${kotos.map((k) => `<a href="service.html#k-${k.id}" class="card kc rv"><div class="kc-im"><img src="${A(KC_IMG[k.n])}" alt="" width="720" height="450" loading="lazy"><span class="kc-pain"><small>BEFORE</small><s>${k.short}</s></span><span class="kc-en" aria-hidden="true">${k.en}</span></div><span class="kn">${k.n}</span><h3>${k.koto}</h3><div class="chips">${k.tags.slice(0, 3).map((t) => `<span>${t}</span>`).join('')}</div><span class="more">MORE</span></a>`).join('')}</div></div></section></div></section>
<section id="series"><div class="wrap"><a class="g360-ban rv" href="growth360.html"><div class="g360-ban-h"><small>SERIES</small><b>GROWTH <span>360</span></b><p>会社の成長を、360度から。</p></div><ul>${G360.map((g) => `<li${g.soon ? ' class="is-soon"' : ''}><img src="${A(g.img)}" alt="" loading="lazy"><b>${esc(g.n)}</b><span>${g.soon ? 'COMING SOON' : esc(g.h)}</span></li>`).join('')}</ul><i>VIEW SERIES →</i></a></div></section>
<section class="svai"><div class="wrap svr-in rv"><div><small>NEW ／ AI APP DEVELOPMENT</small><h2>AIを、現場の道具に。</h2><p>社内ナレッジ、問い合わせ・電話応対、文書・音声、営業・採用、画像認識・需要予測まで${AI_DETAIL0.length + AI_MORE.length}のAIサービス。小さく試して、根づくまで伴走します。</p></div><a class="btn" href="ai-dev.html">AIアプリ開発を見る →</a></div></section>
<section class="spx" id="sites"><div class="wrap">${sh('Specialty Sites', '専門サイト')}
<div class="spx-g">${[...SPEC_SITES].map(([h, t, p], i) => `<a href="${h}" class="spx-c rv"><span class="spx-im"><img src="${SPEC_IMG[h] || ''}" alt="" loading="lazy"></span><span class="spx-tx"><i>${String(i + 1).padStart(2, '0')}</i><b>${t}</b><span>${p}</span><em>サイトを見る →</em></span></a>`).join('')}</div></div></section></div></section>
<section class="soft" id="case"><div class="wrap">${sh('Case Study', '導入実績', 'works.html')}
<div class="grid3">${cases.slice(0, 6).map(wcard).join('')}</div></div></section>
<section id="news"><div class="wrap">${sh('News', 'お知らせ', 'news.html')}
<div class="ncards">${newsList.slice(0, 3).map(ncard).join('')}</div></div></section>
<section><div class="wrap"><a class="lp-sw-ban rv" href="kojin.html"><div><b>個人のお客様はこちら</b><span>山梨のお店（肉処 千代・肉処 千与・marimo café）と読みもの</span></div><i>個人のお客様のページへ →</i></a></div></section>
<!-- 2026-12-23 黒田さん指示: 法人のお客様は上のメニューバーも黒に。写真を最初の画面いっぱいに広げる -->
${HJCSS}`, { cls: ' class="hj"' });
  {
    // 法人: ヘッダーに下のバーの項目を入れて1段にする
    const HJ_ITEMS = [['#kd', '≡ すべてのメニュー'], ['sharp.html', 'SHARP 製品'], ['#find', '探す'], ['#series', 'GROWTH 360'], ['#case', '導入実績'], ['#news', 'お知らせ']];
    const f = join(OUT, 'hojin.html');
    let h = readFileSync(f, 'utf8');
    const a = '<nav id="nav"><ul>';
    if (!h.includes(a)) throw new Error('hojin: nav not found');
    h = h.replace(a, `<nav id="nav"><ul>${HJ_ITEMS.map(([u, t]) => `<li class="hj-it"><a href="${u}">${t}</a></li>`).join('')}`);
    writeFileSync(f, h);
  }
}

// ---------- GROWTH STUDIO（Coming soon の概要ページ） ----------
// 2026-12-23 黒田さん指示: studio のページは作る。Coming soon でいいが、クリックして概要を見られるように。公開したら CTA を公開URLに。価格・契約はまだ載せない
{
  const ask = 'contact.html?kind=consult&amp;topic=movie&amp;ref=GROWTH%20STUDIO';
  const FEAT = [
    ['01', 'MUSIC VIDEO', '曲から、ミュージックビデオ', 'AIが音楽を聴いて、盛り上がりや歌詞に合わせてカットを作り、映像に仕上げます。'],
    ['02', 'TEXT TO VIDEO', '文章から、動画', 'つくりたい場面を言葉で伝えるだけ。AIが映像にします。'],
    ['03', 'IMAGE TO VIDEO', '写真から、動画', '商品写真やアーティスト写真を、動きのある映像に。'],
    ['04', 'AI AVATAR', '顔写真と台本で、話す動画', '顔写真と台本（または音声）から、話す動画をつくります。日本語の読み上げにも対応。'],
    ['05', 'TEMPLATE', 'テンプレートで、すぐに', '商品の360°回転・ズームインなど、決まった演出をワンタップで。'],
    ['06', 'AI DIRECTOR', 'AIディレクターが仕上げまで', '絵コンテからナレーション・テロップ・BGMまで、AIディレクターが組み立てます。'],
  ];
  const WHO = [
    ['FOR ARTISTS', 'アーティスト・クリエイターの方', 'バンド・シンガー・ダンサーの「見せたい」を、もっと手軽に。曲を入れるだけで、ミュージックビデオを。', 'kojin.html', '個人のお客様のページへ'],
    ['FOR BUSINESS', '法人のお客様', 'PR・広報、採用、商品紹介、営業の動画を、AIで速く。選んで進む営業動画やAIロープレにも対応します。', 'hojin.html', '法人のお客様のページへ'],
  ];
  page('studio.html', 'GROWTH STUDIO（Coming soon）｜動画生成AI', 'メディアブレインの動画生成AI「GROWTH STUDIO」。曲からミュージックビデオ、文章や写真から動画、話すAIアバターまで。ただいま公開の準備中です（Coming soon）。', `<style>
.gs{--gs1:#1a0b2e;--gs2:#4b1d7a;--gs3:#a43bd6}
.gs-hero{position:relative;color:#fff;background:linear-gradient(120deg,var(--gs1),var(--gs2) 60%,var(--gs3));overflow:hidden}
.gs-hero .wrap{display:grid;grid-template-columns:1fr 1.1fr;gap:clamp(24px,4vw,64px);align-items:center;padding-block:clamp(56px,8vw,112px)}
.gs-soon{display:inline-block;background:#ffe14d;color:#222;font-weight:800;font-size:13px;letter-spacing:.12em;padding:7px 14px;transform:rotate(-2deg)}
.gs-hero h1{font-size:clamp(34px,5vw,64px);line-height:1.15;margin:18px 0 8px;letter-spacing:.02em}
.gs-hero h1 small{display:block;font-size:.34em;letter-spacing:.2em;opacity:.8;margin-top:10px}
.gs-hero .c{font-size:clamp(18px,2vw,24px);font-weight:700;margin:18px 0 12px}
.gs-hero p{line-height:1.9;opacity:.92}
.gs-hero img{width:100%;border-radius:10px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
.gs-btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.gs-btns .btn.line-w{background:transparent;color:#fff;border-color:#fff}
.gs-f{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2vw,24px)}
.gs-f article{background:#fff;border:1px solid var(--line);border-top:3px solid var(--gs3);padding:24px 22px}
.gs-f small{display:block;font-size:11px;letter-spacing:.18em;color:var(--gs2);font-weight:700}
.gs-f i{font-style:normal;font-size:28px;font-weight:800;color:var(--gs3);opacity:.35;float:right;line-height:1}
.gs-f h3{font-size:18px;margin:8px 0 8px}
.gs-f p{font-size:14px;line-height:1.85;color:#555;margin:0}
.gs-w{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2.4vw,32px)}
.gs-w a{display:block;padding:clamp(24px,3vw,40px);background:linear-gradient(120deg,var(--gs1),var(--gs2));color:#fff;text-decoration:none}
.gs-w a+a{background:#111}
.gs-w small{font-size:11px;letter-spacing:.2em;opacity:.8}.gs-w b{display:block;font-size:22px;margin:6px 0 10px}.gs-w span{display:block;line-height:1.85;opacity:.9}.gs-w em{display:inline-block;margin-top:14px;font-style:normal;font-weight:700;font-size:13px}
.gs-w a:hover em{text-decoration:underline}
.gs-cta{text-align:center;background:var(--gs1);color:#fff;padding-block:clamp(48px,6vw,80px)}
.gs-cta h2{font-size:clamp(22px,2.6vw,32px);margin:10px 0 12px}.gs-cta p{opacity:.85;line-height:1.9;margin:0 auto 24px;max-width:640px}
@media (max-width:900px){.gs-hero .wrap{grid-template-columns:1fr}.gs-f{grid-template-columns:1fr 1fr}.gs-w{grid-template-columns:1fr}}
@media (max-width:560px){.gs-f{grid-template-columns:1fr}}
</style>
<div class="gs">
<section class="gs-hero"><div class="wrap"><div class="rv"><span class="gs-soon">COMING SOON</span><h1>GROWTH STUDIO<small>動画生成AI ／ by mediaBRAIN</small></h1><p class="c">曲を入れるだけで、ミュージックビデオを。<br>伝わる動画を、AIで速く。</p><p>文章・写真・音楽から、AIが動画をつくるサービスです。ただいま公開の準備中です。公開のお知らせをご希望の方は、お気軽にお問い合わせください。</p><div class="gs-btns"><a class="btn" href="${ask}">公開のお知らせを受け取る →</a><a class="btn line-w" href="#feat">できることを見る ↓</a></div></div><img class="rv" src="${A('portal/gstudio-card.webp')}" alt="GROWTH STUDIO の画面（開発中）" fetchpriority="high"></div></section>
<section id="feat"><div class="wrap">${sh('Features', 'GROWTH STUDIO でできること')}
<div class="gs-f">${FEAT.map(([n, en, h, p]) => `<article class="rv"><i>${n}</i><small>${en}</small><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
<p class="note rv" style="margin-top:18px">※ 開発中のため、内容は公開までに変わることがあります。料金は公開時にお知らせします。</p></div></section>
<section class="soft"><div class="wrap">${sh('For You', 'こんな方に')}
<div class="gs-w">${WHO.map(([en, t, p, h, l]) => `<a class="rv" href="${h}"><small>${en}</small><b>${t}</b><span>${p}</span><em>${l} →</em></a>`).join('')}</div></div></section>
<section class="gs-cta"><div class="wrap rv"><span class="gs-soon">COMING SOON</span><h2>公開まで、もうしばらくお待ちください。</h2><p>公開のお知らせや、先行してのご相談（法人のお客様の動画づくりなど）は、お問い合わせから承ります。</p><a class="btn" href="${ask}">お問い合わせ →</a> <a class="btn line-w" style="background:transparent;color:#fff;border-color:#fff" href="growth360.html">GROWTH 360 シリーズを見る</a></div></section>
</div>`);
}

// ---------- Blog (moved from mb-concierge.com; new posts will be written by AI and checked by a person) ----------
// 記事の追加方法（AI・人 共通）: 下の blog 配列に1件足して `node build.mjs`。並び順は date の新しい順に自動でそろう。
//   slug  : 英小文字・数字・ハイフン（URL は blog/<slug>.html）    date : 公開日 'YYYY-MM-DD'
//   cat   : カテゴリ名（一覧のタブになる）                          title: 記事タイトル
//   desc  : 検索結果用の要約（省略すると本文の最初の段落を使う）     thumb: 一覧と記事上部の画像。assets/blog/ に置いたファイル名（省略可）
//   draft : true の記事は生成しない（一覧・サイトマップにも出ない）。人が内容を確認してから false にして公開する。
//   body  : 1行＝1段落。'## ' 見出し / '### ' 小見出し / '- ' 箇条書き / '![画像の説明](ファイル名)' 画像 / **太字** / [文字](URL) リンク
//   書き方のルール: 現代の自然な日本語で。古めかしい・大げさな言い回しは使わない。料金・社内の数字・個人情報・お客様の非公開情報は書かない。
// blog は data/blog.mjs にある
const posts = blog.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
// ブログのカテゴリ（2026-10-17 整理）。並び順＝一覧のタブの順。id は blog.html#cat-<id> で直接開ける
const BCAT = [['AI活用', 'ai'], ['業種別のヒント', 'industry'], ['人と組織', 'people'], ['オフィス・IT・セキュリティ', 'office'], ['集客・Web', 'web'], ['お知らせ', 'news'], ['地方共創', 'local']];
const bcatId = (c) => 'cat-' + ((BCAT.find(([n]) => n === c) || [])[1] || 'other');
// 特集「女性が活躍する職場」（women.html）。記事は data/blog.mjs の feature: 'women'、theme で束ねる
const WOMEN_REF = 'contact.html?kind=consult&amp;topic=consulting&amp;ref=' + encodeURIComponent('女性が活躍する職場');
const womenPosts = posts.filter((p) => p.feature === 'women');
const featBand = (lead) => `<section class="smb"><a class="smb-in rv" href="women.html"><span class="smb-im"><img src="assets/stock/jp-meeting.jpg" alt="" loading="lazy"></span><span class="smb-tx"><small>SPECIAL FEATURE</small><b>女性が活躍する職場</b><span>${lead}</span><em>特集を読む →</em></span></a></section>`;
const bcard = (p) => `<a href="blog/${p.slug}.html" class="ncard rv" data-c="${esc(p.cat)}"><div class="im">${p.thumb ? `<img src="${BA(p.thumb)}" alt="" loading="lazy">` : `<img class="logo-ph" src="${A('logo.png')}?v=20261225" alt="" loading="lazy">`}</div><div class="meta"><time>${p.date.replace(/-/g, '.').slice(2)}</time><span class="ct">${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3></a>`;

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

page('web.html', '売れるHP｜山梨のホームページ制作・DTP・IT相談', '問い合わせと応募が来るホームページを、山梨のメディアブレインが制作・運用。名刺・封筒・チラシなどのDTP、パソコンや業務効率化のIT相談まで。HP無料診断を受付中。', heroImg('jp-app.jpg', 'Website that works', '問い合わせと応募が来る、<br>ホームページを。', '山梨県の企業・店舗・医療福祉施設に向けて、ホームページの制作と公開後の運用を行います。「月に何件の問い合わせ・応募がほしいか」から逆算して設計します。') + `
<section style="padding-block:40px 0"><div class="wrap"><div class="gp-cta rv" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><a class="btn" href="${WEB_CTA}">HP無料診断を申し込む →</a><a class="btn line" href="#works">制作実績を見る</a><span class="note" style="margin:0">集客・採用・スマホ対応の3つの観点で、今のHPを無料で診断します。</span></div>
<p class="rv" style="margin-top:16px;font-size:14px;line-height:1.9"><b>ホームページの制作事例：</b>${cases.filter((c) => c.chips.some((t) => t.includes('ホームページ'))).map((c) => `<a href="works/${c.slug}.html" style="color:var(--red);font-weight:700">${esc(c.name)}</a>`).join('　')}</p>
<p class="rv" style="margin-top:16px;font-size:14px"><a href="ai-search.html" style="color:var(--red);font-weight:700">ChatGPTやGeminiに、御社はどう紹介されている？ AI検索 無料診断 →</a></p></div></section>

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

${faqSec(webFaq, ' class="soft" id="faq"')}

<section><div class="wrap">
${sh('Blog', 'お役立ちブログ', 'blog.html')}
<div class="ncards">${posts.slice(0, 4).map(bcard).join('')}</div></div></section>

<section class="cta-band"><div class="wrap">
<small class="rv">FREE CHECK</small><h2 class="rv">まずは、今のHPを<br>無料で診断します。</h2>
<p class="rv">集客・採用・スマホ対応の3つの観点で、改善のポイントをレポートでお返しします。HPをこれからつくる方のご相談も歓迎です。</p>
<a class="btn white rv" href="${WEB_CTA}">HP無料診断を申し込む →</a>
<a class="tel rv" href="tel:${TEL}">TEL ${TEL}</a></div></section>`, { noCta: true });

// ---------- blog.html + blog/<slug>.html ----------
const cats = [...BCAT.map(([n]) => n).filter((n) => posts.some((p) => p.cat === n)), ...new Set(posts.map((p) => p.cat).filter((c) => !BCAT.some(([n]) => n === c)))];
page('blog.html', 'ブログ｜仕事に役立つお役立ち情報', 'AI活用、業種別のヒント、人と組織づくり、オフィス・IT・セキュリティ、集客・Webなど、山梨の中小企業に役立つ情報をメディアブレインがお届けします。', heroImg('jp-meeting.jpg', 'Blog', 'ブログ', 'AI活用、人と組織、オフィス・IT、集客・Webなど、仕事に役立つ情報をカテゴリ別にお届けします。') + `
${featBand('話を聞く場のつくり方、設備の見直し、制度を使いやすくする工夫など。職場づくりのヒントを特集にまとめました。')}
<section><div class="wrap"><div class="tabs bcat" role="tablist" aria-label="カテゴリで絞り込む"><button data-f="ALL" id="cat-all" class="on">すべて<i>${posts.length}</i></button>${cats.map((t) => `<button data-f="${esc(t)}" id="${bcatId(t)}">${esc(t)}<i>${posts.filter((p) => p.cat === t).length}</i></button>`).join('')}</div>
<div class="ncards">${posts.map(bcard).join('')}</div></div></section>`);

posts.forEach((p, i) => {
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, url: `${SITE}blog/${p.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン' }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン' } });
  const nb = [posts[i + 1], posts[i - 1]];
  page(`blog/${p.slug}.html`, `${p.title}｜ブログ`, esc(plain(p)), `<div class="phero" data-en="Blog"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="blog.html">ブログ</a> / <a href="blog.html#${bcatId(p.cat)}">${esc(p.cat)}</a></div><div class="en-l">BLOG</div><h1 style="font-size:clamp(24px,3.4vw,40px)">${esc(p.title)}</h1>
<p class="bmeta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time><a href="blog.html#${bcatId(p.cat)}"><span>${esc(p.cat)}</span></a>${p.feature === 'women' ? '<a href="women.html"><span>特集：女性が活躍する職場</span></a>' : ''}</p></div></div>
<section><div class="wrap"><article class="post">
${p.thumb && !p.body.includes(`(${p.thumb})`) ? `<figure><img src="${BA(p.thumb)}" alt="" loading="lazy"></figure>` : ''}
${md(p.body)}
</article>
${p.feature === 'women' ? `<div class="post-cta"><p>職場づくりのことは、今の状況をうかがうところから一緒に考えます。設備・制度・社内の雰囲気づくりまで、まとめてご相談ください。</p><a class="btn" href="${WOMEN_REF}">職場づくりを相談する →</a><a class="btn line" href="women.html">特集「女性が活躍する職場」へ</a></div>
<section class="soft" style="margin-top:56px"><div class="wrap">${sh('Special Feature', '特集「女性が活躍する職場」のほかの記事', 'women.html')}<div class="ncards">${womenPosts.filter((x) => x !== p).map(bcard).join('')}</div></div></section>` : `<div class="post-cta"><p>ホームページの集客・採用・スマホ対応が気になったら、無料診断をご利用ください。</p><a class="btn" href="${WEB_CTA}">HP無料診断を申し込む →</a><a class="btn line" href="web.html">売れるHPについて</a></div>`}
${nextMark(`blog/${p.slug}.html`)}
<nav class="pnav" aria-label="前後の記事">${nb[0] ? `<a href="blog/${nb[0].slug}.html">← ${esc(nb[0].title)}</a>` : '<span></span>'}<a href="blog.html">一覧へ</a>${nb[1] ? `<a href="blog/${nb[1].slug}.html">${esc(nb[1].title)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>`);
});

// ---------- solutions.html + solutions/<slug>.html（企業の課題 × 商品・サービス。データは data/solutions.mjs） ----------
{
  // カテゴリは data/catalog.mjs の SCATS。一覧・前後の課題はカテゴリ順に並べる（solutions の配列順は story の写真の割り当てに使うので並べ替えない）
  const SOL_ORDER = SCATS.flatMap(([id]) => solutions.filter((s) => s.cat === id));
  const solCard = (s) => { const ms = s.means.map(ITEM).filter(Boolean).slice(0, 4).map(([, n]) => n); return `<a href="solutions/${s.slug}.html" class="bz-link rv"><b>${esc(s.title)}</b><span>${esc(s.lead)}</span>${ms.length ? `<em class="sol-m">${ms.map((n) => `<u>${esc(n)}</u>`).join('')}</em>` : ''}<i>VIEW</i></a>`; };
  page('solutions.html', '課題から探す｜企業のお困りごとと解決策', `${SCATS.map((c) => c[1]).join('、')}。企業の課題${solutions.length}件を${SCATS.length}のカテゴリに分け、解決の進め方と使える商品・サービスをまとめました。`, bigHero('SOLUTIONS', '課題から<br>探す', `経営の課題を${SCATS.length}つの分野、${solutions.length}のお困りごとに分けました。原因・解決の進め方と、使える商品・サービスをご紹介します。`, 'jp-training.jpg', [['solutions.html#industry', 'BY INDUSTRY', '業種から探す', INDS.length], ['products.html', 'BY PRODUCT', '商品・サービスから探す', new Set(PCATS.flatMap((c) => c.items)).size]]) + `
<section><div class="wrap"><div class="sh rv" id="industry-top"><h2>Industry<small>業種から探す</small></h2></div><p class="cat-lead rv">まずは、あなたの業種を選んでください。その業種でよくあるお困りごとと、解決の進め方をまとめています。</p>
<div class="indw">${INDS.map(([id, ja, en, img]) => { const d = industries.find((x) => x.id === id) || {}; const n = solutions.filter((s) => (s.ind || []).includes(id)).length; return `<a class="indw-c rv" href="${indHref(id)}"><span class="indw-im">${SVF_IMG(img, '')}</span><span class="indw-tx"><small>${en}</small><b>${esc(ja)}</b>${d.catch ? `<span>${esc(d.catch)}</span>` : ''}<em>${n}のお困りごと →</em></span></a>`; }).join('')}</div>
<div class="sh rv" style="margin-top:72px"><h2>Theme<small>分野から探す</small></h2></div><p class="cat-lead rv">業種に関係なく、テーマから探すこともできます。</p>
<nav class="cat-nav rv" aria-label="分野">${SCATS.map(([id, ja, en]) => `<a href="solutions.html#sc-${id}"><small>${en}</small>${esc(ja)}<i>${solutions.filter((s) => s.cat === id).length}</i></a>`).join('')}</nav>
<details class="sol-all" id="all"><summary class="rv">課題の一覧をすべて見る（${solutions.length}件・分野別と業種別）</summary>
${SCATS.map(([id, ja, en, d]) => { const ss = SOL_ORDER.filter((s) => s.cat === id); const pcs = PCATS.filter((c) => c.sol.some((x) => ss.some((s) => s.slug === x))); return `<div class="cat-sec" id="sc-${id}">${STK(...(SCAT_IMG[id] || [])) ? `<div class="ag-ban rv"><img src="assets/stock/${STK(...SCAT_IMG[id])}" alt="" loading="lazy"><h3><small>${en}</small>${esc(ja)}</h3></div>` : `<div class="sh rv"><h2>${en}<small>${esc(ja)}</small></h2></div>`}<p class="cat-lead rv">${esc(d)}</p>
<div class="grid3">${ss.map(solCard).join('')}</div>
${(() => { const st = sitesForSols(ss.map((s) => s.slug)); return st.length ? `<div class="spx-g spx-mini">${st.map(siteCard).join('')}</div>` : ''; })()}
${pcs.length ? `<div class="cat-sol rv"><b>この分野の商品・サービス</b>${pcs.map((c) => `<a href="products.html#pc-${c.id}">${esc(c.ja)}</a>`).join('')}</div>` : ''}</div>`; }).join('')}
${solutions.some((s) => s.ind) ? `<div class="cat-sec sol-ind" id="industry"><div class="sh rv"><h2>Industry<small>業種から探す</small></h2></div><p class="cat-lead rv">業種ごとに、よくあるお困りごとをまとめました。</p>
<nav class="cat-nav rv" aria-label="業種">${INDS.map(([id, ja, en]) => `<a href="solutions.html#ind-${id}"><small>${en}</small>${esc(ja)}<i>${solutions.filter((s) => (s.ind || []).includes(id)).length}</i></a>`).join('')}</nav>
${INDS.map(([id, ja, en, img]) => { const ss = SOL_ORDER.filter((s) => (s.ind || []).includes(id)); return ss.length ? `<div class="ind-sec" id="ind-${id}"><div class="ind-h rv">${SVF_IMG(img, '')}<h3><small>${en}</small>${esc(ja)}</h3>${industries.some((d) => d.id === id) ? `<a class="ind-go" href="industry/${id}.html">${esc(ja)}のページへ →</a>` : ''}</div>${solGrouped(ss)}</div>` : ''; }).join('')}</div>` : ''}
</details>
<script>(function(){var d=document.getElementById('all');function op(){var h=location.hash;if(!h||h==='#all'){if(h==='#all')d.open=true;return}var e=document.querySelector(h);if(e&&d.contains(e)){d.open=true;setTimeout(function(){window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)},150)}}op();addEventListener('hashchange',op);document.querySelectorAll('a[href*="solutions.html#sc-"],a[href*="solutions.html#ind-"]').forEach(function(a){a.addEventListener('click',function(){d.open=true})})})();</script>
<p class="rv" style="margin-top:40px"><a class="btn line" href="products.html">取り扱い商品・サービスの一覧へ →</a></p>
<p class="rv" style="margin-top:24px">当てはまる課題がない場合も、お気軽にご相談ください。<a href="consulting.html">代表・黒田によるコンサルティング</a>もお受けしています。</p></div></section>`);

  // ストーリー版（data/solutions.mjs の story があるページだけ。CSS は st2-）
  // 人物表示: お客様側=顔なしのシルエット、メディアブレイン側=社内報の切り抜き(名前は出さない)。章の photo: {src, alt, stock:true, pos} でストック写真(ぱくたそ)も差し込める。キャプション・クレジットは出さない(2026-10-12 黒田さん)。出典は assets/stock/original/SOURCES.md。モデルを自社の担当と表示しない・問題場面は顔なし
  const ST2_SIL = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#e6e1dc"/><circle cx="24" cy="19" r="8" fill="#fff"/><path d="M8 42c2-10 9-14 16-14s14 4 16 14a24 24 0 0 1-32 0z" fill="#fff"/></svg>';
  const ST2_SIL_MB = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" fill="#fff" stroke="#DB1D16" stroke-width="3"/><circle cx="24" cy="19" r="8" fill="#DB1D16"/><path d="M9 41c2-9 8-13 15-13s13 4 15 13a22 22 0 0 1-30 0z" fill="#DB1D16"/></svg>';
  const ST2_MB = 'メディアブレインの担当';
  // 2026-10-14 方針変更（黒田さん）: メディアブレイン側（担当の吹き出しの顔・WHY・CONTACT の写真）は社内の写真を使う。[WHY の写真, 吹き出しの顔, CONTACT の写真] を課題ごとに順に回す（同じページで同じ写真を重ねない）
  const ST2_OF = [[3, 9, 2], [6, 5, 9], [7, 8, 1], [5, 6, 2], [10, 7, 9], [4, 6, 1]];
  const ST2_OF_ALT = { 1: 'キーボードで入力するメディアブレインの社員', 2: 'パソコンで作業するメディアブレインの社員', 3: '打合せで話を聞くメディアブレインの社員', 4: 'デスクで話すメディアブレインの社員', 5: '資料を見ながら話すメディアブレインの社員', 6: '打合せで話すメディアブレインの社員', 7: '席で打合せをするメディアブレインの社員', 9: '電話で対応するメディアブレインの社員', 10: 'ミーティングスペースで話すメディアブレインの社員' };
  const ST2_OF_POS = { 1: '50% 55%', 2: '80% 40%', 3: '55% 35%', 4: '50% 40%', 5: '58% 40%', 6: '50% 35%', 7: '40% 40%', 9: '62% 45%', 10: '60% 40%' };
  const st2Of = (s) => ST2_OF[Math.max(0, solutions.indexOf(s)) % ST2_OF.length];
  const st2Say = ([who, t, side], av) => `<div class="st2-say${side === 'mb' ? ' st2-mb' : ''}"><span class="st2-av">${side === 'mb' ? (av ? `<img src="assets/office-2026/office-av-${av}.webp" alt="" width="240" height="240">` : ST2_SIL_MB) : ST2_SIL}</span><div class="st2-bub"><i>${esc(side === 'mb' ? ST2_MB : who)}</i><p>「${esc(t)}」</p></div></div>`;
  const st2Fig = (c) => {
    const ph = c.photo || (c.img ? { src: c.img, alt: '' } : null);
    if (ph) return `<figure class="st2-im"><img src="${A(ph.src)}" alt="${esc(ph.alt || '')}" loading="lazy"${ph.pos ? ` style="object-position:${esc(ph.pos)}"` : ''}></figure>`;
    return '';
  };

  const SMODE = Object.fromEntries(storyModes.map((m) => [m.sol, m]));
  const smBand = (s) => { const m = SMODE[s.slug]; return `<section class="smb"><a class="smb-in rv" href="solutions/story/${m.slug}.html"><span class="smb-im"><img src="assets/video/poster/${m.scenes[0].v}.jpg" alt="" loading="lazy"></span><span class="smb-tx"><small>STORY MODE</small><b>${esc(m.title)}</b><span>${esc(m.catch)} 映像と一緒に、ある会社の一年を物語で読めます。</span><em>物語で読む →</em></span></a></section>`; };
  const st2Html = (s) => `<section class="st2" aria-label="よくあるケース"><div class="wrap">
<div class="st2-top rv"><div class="en-l">STORY</div><h2>ある会社の、よくあるケース</h2><p class="st2-note">${esc(s.story.note)}</p>
<ol class="st2-toc">${s.story.chapters.map((c, j) => `<li><a href="solutions/${s.slug}.html#st2-${j + 1}"><b>${String(j + 1).padStart(2, '0')}</b>${esc(c.h)}</a></li>`).join('')}</ol></div>
${s.story.chapters.map((c0, j) => { const o = st2Of(s), on = c0.en === 'WHY' ? o[0] : c0.en === 'CONTACT' && c0.img === 'office1f.jpg' ? o[2] : 0; const c = on ? { ...c0, photo: { src: `office-2026/office-${on}-800.webp`, alt: ST2_OF_ALT[on], pos: ST2_OF_POS[on] } } : c0; const isMb = c.say && c.say[2] === 'mb'; const fig = st2Fig(c); return `<article class="st2-ch rv${fig ? ' st2-has-im' : ''}${fig && j % 2 ? ' st2-rev' : ''}" id="st2-${j + 1}"><div class="st2-hd"><b>${String(j + 1).padStart(2, '0')}</b><span>${esc(c.en)}</span><h3>${esc(c.h)}</h3></div>
<div class="st2-bd"><div class="st2-tx">${c.p.map((t) => `<p>${esc(t)}</p>`).join('')}${c.list ? `<ul class="st2-list">${c.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${c.steps ? `<ol class="st2-steps">${c.steps.map(([b, t, l], k) => `<li><small>STEP ${k + 1}</small><b>${esc(b)}</b><span>${esc(t)}</span>${l ? `<a href="${esc(l[0])}">${esc(l[1])} →</a>` : ''}</li>`).join('')}</ol>` : ''}${c.say ? st2Say(c.say, st2Of(s)[1]) : ''}${c.cta ? `<div class="st2-cta"><a class="btn" href="contact.html?kind=${s.kind}&amp;topic=${s.topic}&amp;ref=${encodeURIComponent(s.title)}">${s.ctaLabel ? esc(s.ctaLabel) : esc(s.first) + "を申し込む"} →</a><a class="btn line" href="contact.html?kind=consult&amp;topic=${s.topic}">まずは相談する</a></div>` : ''}</div>
${fig}</div>
${c.ba ? `<div class="st2-ba"><div class="st2-b"><small>BEFORE</small><ul>${c.ba.before.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="st2-arw" aria-hidden="true"></div><div class="st2-a"><small>AFTER</small><ul>${c.ba.after.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` : ''}</article>`; }).join('\n')}
<p class="st2-next rv">ここからは、この課題の要点と解決の進め方をまとめています。</p></div></section>`;
  solutions.forEach((s, i) => {
    const REF = encodeURIComponent(s.title);
    const cLink = (k, ref = REF) => `contact.html?kind=${k}&amp;topic=${s.topic}&amp;ref=${ref}`;
    const trialLabel = s.kind === 'trial' ? `${s.first}を申し込む` : '無料診断・試算を申し込む';
    const qBtns = (white = false) => `<a class="btn${white ? ' white' : ''}" href="${cLink('consult')}">この課題を相談する →</a><a class="btn ${white ? 'line-w' : 'line'}" href="${cLink('docs', encodeURIComponent(s.title + 'の資料'))}">資料を請求する</a><a class="btn ${white ? 'line-w' : 'line'}" href="${cLink('trial')}">${esc(trialLabel)}</a>`;
    const means0 = s.means.map(ITEM).filter(Boolean); const means = [...means0, ...(s.extra || []).filter(([h]) => !means0.some(([h0]) => h0 === h))];
    const oi = SOL_ORDER.indexOf(s), nb = [SOL_ORDER[oi - 1], SOL_ORDER[oi + 1]];
    const sts = sitesForSols([s.slug]); const same = SOL_ORDER.filter((x) => x.cat === s.cat && x !== s).slice(0, 3);
    const meansTag = [...s.means.map((m) => [m, ITEM(m)]).filter(([, it]) => it), ...(s.extra || []).map((e) => [null, e])].filter(([, it], i, a) => a.findIndex(([, y]) => y[0] === it[0]) === i);
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: s.title, description: s.lead, url: `${SITE}solutions/${s.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン' } });
    page(`solutions/${s.slug}.html`, `${s.title}｜課題から探す`, esc(s.lead), `<div class="phero" data-en="Solutions"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="solutions.html">課題から探す</a> / <a href="solutions.html#sc-${s.cat}">${esc(SCAT[s.cat].ja)}</a></div><div class="en-l">${s.n} ${s.en}</div><h1 style="font-size:clamp(24px,3.4vw,42px)">${esc(s.title)}</h1><p>${esc(s.lead)}</p><div class="sol-qcta" data-pos="hero">${qBtns()}<a class="sol-tel" href="tel:${TEL}">TEL ${TEL}</a></div>${CTA_NOTE}
${!(s.story?.chapters || []).some((c) => c.photo || c.img) && SOL_BAN[s.cat] ? `<div class="sol-ban"><img src="assets/stock/${SOL_BAN[s.cat]}" alt="" width="1600" height="900"></div>` : ''}<nav class="sol-jump" aria-label="このページの内容">${SMODE[s.slug] ? `<a class="sm" href="solutions/story/${s.slug}.html"><small>STORY MODE</small>物語で読む</a>` : ''}${s.story ? `<a href="solutions/${s.slug}.html#st2-1"><small>STORY</small>よくあるケースを読む</a>` : ''}<a href="solutions/${s.slug}.html#means"><small>MEANS</small>使える商品・サービス<i>${means.length}</i></a>${sts.length ? `<a href="solutions/${s.slug}.html#site"><small>SITES</small>専門サイト<i>${sts.length}</i></a>` : ''}<a class="on" href="contact.html?kind=consult&amp;topic=${s.topic}&amp;ref=${encodeURIComponent(s.title)}"><small>CONTACT</small>この課題を相談する</a></nav></div></div>
${SMODE[s.slug] ? smBand(s) : ''}${s.slug === 'women-workplace' ? featBand('声の聞き方、設備の見直し、制度を使いやすくする工夫、仕事の任せ方。実務のヒントを読みものにまとめました。') : ''}<section class="kz"><div class="wrap kz-g"><div class="kz-n rv"><b>${s.n}</b><span>${s.en}</span></div><div class="kz-b">
<div class="rv"><h4>こんなお悩みはありませんか</h4><ul class="pain sol-chk">${s.pain.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
<div class="rv sol-why"><h4>なぜ起きるのか</h4><p class="how">${esc(s.cause)}</p></div>
<div class="rv"><h4>解決の進め方</h4><ol class="flow">${s.steps.map(([b, p], j) => `<li><b>${String(j + 1).padStart(2, '0')}</b><span>${esc(b)}<small style="display:block;font-weight:400;margin-top:4px">${esc(p)}</small></span></li>`).join('')}</ol></div>
<div class="kz-f rv"><div class="first"><small>最初の一歩</small><b>${esc(s.first)}</b></div><a class="btn" href="contact.html?kind=consult&amp;topic=${s.topic}&amp;ref=${encodeURIComponent(s.title)}">この課題を相談する →</a></div>
</div></div></section>
<section class="sol-mid"><div class="wrap rv"><p class="sol-mid-h">1つでも当てはまったら、<br>まずは今の状況をお聞かせください。</p><p>原因の整理から、使える手段の比較まで。売り込みの前に、一緒に考えます。</p><div class="sol-qcta" data-pos="mid">${qBtns(true)}<a class="sol-tel" href="tel:${TEL}">TEL ${TEL}</a></div><small>最初の一歩：${esc(s.first)}</small></div></section>
${sckBand('ほかにも気になることがあれば、当てはまるものを選ぶだけで、近い課題と解決の進め方がわかります。入力した内容は外部に送信されません。')}
<section class="soft" id="means"><div class="wrap">${sh('Means', '解決に使える商品・サービス', 'products.html')}
<div class="grid4">${meansTag.map(([m, it]) => itemLink(it, kindTag(m, it[0]))).join('')}</div></div></section>
${s.feature ? (() => { const f = s.feature; return `<section class="soft" id="feature"><div class="wrap">${sh(f.en, f.h)}<div class="split" style="align-items:start"><div class="rv"><p class="bz-p">${esc(f.lead)}</p>${f.also ? `<p class="svf-sg" style="margin-top:20px">ほかの法人向けメニュー</p><ul class="pain">${f.also.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="cat-sol" style="margin-top:18px">${f.links.map(([h, n]) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc(n)}</a>`).join('')}</div>${f.contact ? `<p class="note" style="margin-top:12px">お問い合わせ先：${esc(f.contact)}</p>` : ''}</div><div class="pd-for rv"><h3>${esc(f.listTitle)}</h3><ol class="flow">${f.list.map((x, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b>${esc(x)}</li>`).join('')}</ol>${f.note ? `<p class="note" style="margin-top:14px">${esc(f.note)}</p>` : ''}</div></div></div></section>`; })() : ''}
${s.story ? `<section class="st2-fold"><details><summary><span class="wrap"><small>STORY</small>よくあるご相談を、物語で読む<i>＋</i></span></summary>${st2Html(s)}</details></section>` : ''}
${faqSec(s.faq, ' id="faq"')}
${(() => { const bl = posts.filter((p) => p.body.includes(`solutions/${s.slug}.html`)); return bl.length ? `<section><div class="wrap">${sh('Column', 'この課題に関するお役立ち情報', 'blog.html')}<div class="ncards">${bl.map(bcard).join('')}</div></div></section>` : ''; })()}
${siteSec(sts)}
${same.length ? `<section${sts.length ? ' class="soft"' : ''}><div class="wrap">${sh('Related', `「${SCAT[s.cat].ja}」のほかの課題`, `solutions.html#sc-${s.cat}`)}<div class="grid3">${same.map(solLink).join('')}</div></div></section>` : ''}
${SL_SOL[s.slug] ? storyMark(SL_SOL[s.slug], 3, 'MB STARLIGHT', 'あわせて読みたい') : ''}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>課題がいくつも重なっている場合は、まとめてご相談ください。OA・ICT・ホームページ・人と組織づくりまで、窓口ひとつでお受けします（お電話 ${TEL}）。</p><div class="sol-qcta" data-pos="end">${qBtns()}</div>${CTA_NOTE}${HIKARI_URL ? `<p class="hk-alt">${hkLink(`solutions/${s.slug}.html`, '', 'AIコンシェルに相談 ↗')}<span>AIコンシェルジュ「ヒカリ」が、ご要望を伺って担当におつなぎします（新しいタブで開きます）。</span></p>` : ''}<p style="margin-top:12px"><a href="consulting.html" style="color:var(--red);font-weight:700">代表によるコンサルティング →</a></p></div>
<nav class="pnav" aria-label="前後の課題">${nb[0] ? `<a href="solutions/${nb[0].slug}.html">← ${esc(nb[0].title)}</a>` : '<span></span>'}<a href="solutions.html">一覧へ</a>${nb[1] ? `<a href="solutions/${nb[1].slug}.html">${esc(nb[1].title)} →</a>` : '<span></span>'}</nav>
<a class="fcta" href="contact.html?kind=consult&amp;topic=${s.topic}&amp;ref=${encodeURIComponent(s.title)}">この課題を相談する</a><script type="application/ld+json">${ld}</script></div></section>`);
  });
}

// ---------- 特集：女性が活躍する職場（women.html）。記事は data/blog.mjs の feature: 'women'（theme で束ねる） ----------
{
  const W_THEMES = [
    ['listen', 'LISTEN', '声を聞く', '困りごとは、聞く場がないと表に出てきません。話しやすい場のつくり方から始めます。'],
    ['facility', 'FACILITY', '設備を見直す', 'トイレ、更衣室、休憩スペース、空調。毎日使う場所の小さな不便は、言い出しにくいまま残りがちです。'],
    ['culture', 'CULTURE', '制度と雰囲気', '制度があっても、使いにくい雰囲気では使われません。使っても大丈夫だと思える職場にするために。'],
    ['grow', 'GROW', '育てる・任せる', '管理職の関わり方と、仕事の任せ方。ライフイベントがあっても、キャリアを止めないために。'],
  ].map(([id, en, ja, lead]) => ({ id, en, ja, lead, items: womenPosts.filter((p) => p.theme === id) })).filter((t) => t.items.length);
  const ws = solutions.find((x) => x.slug === 'women-workplace');
  const wMeans = ws ? ws.means.map((m) => [m, ITEM(m)]).filter(([, it]) => it) : [];
  const wStory = ws?.story?.chapters?.[0];
  page('women.html', '特集：女性が活躍する職場', '女性の社員の声を聞く、設備を見直す、制度を使いやすくする、仕事を任せて育てる。経営者・総務・人事の方に向けて、女性が活躍する職場づくりの実務のヒントをまとめた特集です。',
    bigHero('SPECIAL FEATURE', '女性が活躍する職場', '女性の社員が増えてきた。でも、職場の設備や仕組みは昔のまま。そんな会社のための、職場づくりの読みものです。', 'jp-meeting.jpg', W_THEMES.map((t, i) => [`women.html#w-${t.id}`, t.en, t.ja, String(i + 1).padStart(2, '0')])) + `
<section class="bzp-msg"><div class="wrap rv"><p class="svf-sg" style="display:inline-flex">この特集について</p>
<p class="bzp-lead">特別なことより、毎日の小さなことから。</p>
<p>女性が働きやすい職場は、大きな制度改革だけでできるものではありません。話を聞く場があるか、毎日使う設備に不便がないか、休みや時短を遠慮なく使えるか、仕事を任せてもらえるか。日々の小さなことの積み重ねで決まります。</p>
<p>この特集では、経営者・総務・人事の方に向けて、明日から始められる実務のヒントをテーマごとにまとめました。女性だけでなく、誰もが働きやすくなる見直しとして読んでいただけたらうれしいです。</p></div></section>
<section class="soft" id="articles"><div class="wrap">${sh('Articles', 'テーマ別に読む')}
${W_THEMES.map((t, i) => `<div class="w-th rv" id="w-${t.id}"><p class="svf-sg">${String(i + 1).padStart(2, '0')}　${esc(t.ja)}<i>${t.en}</i></p><p class="w-th-l">${esc(t.lead)}</p><div class="ncards">${t.items.map(bcard).join('')}</div></div>`).join('\n')}
</div></section>
${ws ? `<section><div class="wrap">${sh('Solutions', '課題と、よくあるケースから考える', `solutions/${ws.slug}.html`)}<div class="grid3">${solLink(ws)}${wStory ? `<a href="solutions/${ws.slug}.html#st2-1" class="bz-link rv"><small class="sol-k">STORY</small><b>${esc(wStory.h)}</b><span>${esc(ws.story.note)} ある会社が、職場を少しずつ見直していく物語です。</span><i>VIEW</i></a>` : ''}</div></div></section>` : ''}
${wMeans.length ? `<section class="soft"><div class="wrap">${sh('Means', '職場づくりに使える商品・サービス', 'products.html')}<div class="grid4">${wMeans.map(([m, it]) => itemLink(it, kindTag(m, it[0]))).join('')}</div></div></section>` : ''}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>「何から手をつければいいか分からない」という段階からで大丈夫です。今の職場の様子をうかがいながら、設備・制度・社内の雰囲気づくりまで、一緒に整理します（お電話 ${TEL}）。</p><a class="btn" href="${WOMEN_REF}">職場づくりを相談する →</a><a class="btn line" href="solutions/women-workplace.html">課題のページを見る</a></div></div></section>`);
}

// ---------- consulting.html（代表・黒田によるコンサルティング。2026-10-11 黒田さん談: 中小企業のコンサルティングを多数。料金・社数は載せない） ----------
// ---------- office-design.html（オフィスづくり: レイアウト・家具・空間設計。2026-10-18 黒田さん依頼。工事の範囲・価格・期間は書かない） ----------
{
  const od = {
    pain: ['移転・増床にあわせて、レイアウトを考え直したい', '席が足りない・通路が狭いなど、今のオフィスが使いにくい', '会議室や打ち合わせの場所が足りない', '来客を迎える受付や応接を整えたい', 'デスクやイスが古くなり、まとめて入れ替えたい', '家具・電話・ネットワーク・複合機の手配先がばらばら'],
    menu: [
      ['レイアウトの検討', '人数・部署・仕事の流れをお聞きし、席の並び、通路、収納、共用スペースの配置を一緒に考えます。', ['office-furniture'], 'LAYOUT'],
      ['家具の選定・手配', 'デスク・イス・書庫・戸棚から、ミーティングテーブルやソファまで。使い方とご予算に合わせて選び、まとめて手配します。不要になった家具の引き取りもご相談ください。', ['office-furniture'], 'FURNITURE'],
      ['会議室・打ち合わせスペース', '大人数の会議から、2〜3人の打ち合わせまで。Web会議の機器や大型ディスプレイもあわせて考えます。', ['bigpad', 'web-meeting-device', 'monitor'], 'MEETING'],
      ['受付・来客スペース', '会社の第一印象になる場所です。受付の案内表示やサイネージ、呼び出しの方法も含めて整えます。', ['digital-signage', 'sharp-info-display'], 'RECEPTION'],
      ['電話・ネットワーク・複合機', '家具の配置に合わせて、電話・LAN・Wi-Fi・コンセント・複合機の置き場所を決めます。移設や増設もまとめてご相談いただけます。', ['business-phone', 'network', 'copy'], 'INFRASTRUCTURE'],
      ['空気・明るさ・働く環境', '空気清浄機、空調、照明など、毎日過ごす場所の快適さを見直します。', ['air-cleaner', 'sharp-led', 'svc-igreez'], 'ENVIRONMENT'],
    ],
    steps: [['お話を聞く', '人数、部署、今のオフィスで困っていること、時期とご予算をお聞きします。'], ['今の場所を見る', '広さや柱・窓・コンセントの位置、今ある家具や機器を確認します。'], ['レイアウトと手配をまとめる', '席の配置と、必要な家具・機器・配線をひとつの計画にまとめ、お見積りをお出しします。'], ['入れ替え・移設と、その後', '家具の搬入や機器の移設の日程を調整します。使い始めてからの配置の見直しもご相談ください。']],
    guide: [['人数の増え方', '今の人数だけでなく、数年先に人が増えるか、減るかを考えておくと、席や会議室の数を決めやすくなります。'], ['仕事の流れと席の近さ', 'よく話す部署どうしを近くに置く、集中したい席を通路から離すなど、仕事の流れで配置を考えます。'], ['集中する場所と話す場所', '一人で集中する席、すぐ話せる打ち合わせの場所、Web会議ができる場所。それぞれがあると、使い分けができます。'], ['配線と機器の置き場所', '家具を決めてから電話やLANを考えると、配線が足りないことがあります。家具と機器は一緒に考えるのが近道です。'], ['収納と書類の量', '書類をどれくらい紙で残すかで、必要な収納が変わります。スキャンしてデータにする書類を決めると、収納を減らせます。']],
    faq: [['レイアウトの相談だけでもできますか。', 'はい。まずは今のオフィスで困っていることや、移転の計画をお聞かせください。そのうえで、家具や機器の手配が必要かを一緒に考えます。'], ['家具だけ、機器だけの手配もできますか。', 'はい。デスクやイスが数点だけ、電話の移設だけといったご相談もお受けします。'], ['移転先が決まる前でも相談できますか。', 'はい。候補の物件の広さや形をお知らせいただければ、席の数や必要な家具の目安を一緒に考えます。'], ['いらなくなった家具はどうなりますか。', '入れ替えで不要になった家具のお引き取りも行っています。数量や場所をお知らせください。'], ['内装工事もお願いできますか。', '内容によって対応できる範囲が変わるため、まずはご相談ください。必要なことを整理したうえでご案内します。']],
  };
  const items = [...new Set(od.menu.flatMap((m) => m[2]).concat(['scanner', 'shredder', 'ups']))].map((x) => [x, ITEM(x)]).filter(([, it]) => it);
  const btns = `<a class="btn" href="contact.html?kind=consult&amp;topic=office&amp;ref=${encodeURIComponent('オフィスづくり（レイアウト・家具）のご相談')}">オフィスづくりを相談する →</a><a class="btn line" href="contact.html?kind=docs&amp;topic=office&amp;ref=${encodeURIComponent('オフィス家具のカタログ')}">家具のカタログを請求する →</a>`;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: 'オフィスづくり（レイアウト・家具・空間設計）', serviceType: 'オフィスのレイアウト検討・家具の手配・機器の移設', description: 'オフィスのレイアウトの検討から、家具・電話・ネットワーク・複合機の手配まで、ひとつの窓口でご相談いただけます。', url: `${SITE}office-design.html`, areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } });
  page('office-design.html', 'オフィスづくり｜レイアウト・家具・空間設計のご相談', 'オフィスのレイアウトの検討から、家具・電話・ネットワーク・複合機の手配まで。移転・増床・入れ替えを、ひとつの窓口でご相談いただけます。山梨県甲府市のメディアブレイン。', heroImg('products/furniture-hero.jpg', 'Office Design', 'オフィスづくり', 'レイアウト・家具・空間設計。席の配置から、家具・電話・ネットワーク・複合機の手配まで、働く場所をひとつの窓口で整えます。') + `
<section><div class="wrap split" style="align-items:start"><div class="rv">${sh('Concept', '働く場所を、仕事に合わせて')}
<p class="bz-p">オフィスは、毎日いちばん長く過ごす場所です。席の並び、話しやすさ、集中しやすさ、来客の迎え方。少し変えるだけで、仕事の進み方が変わります。</p>
<p class="bz-p">メディアブレインは、複合機・電話・ネットワークから家具まで、オフィスで使うものをまとめて扱っています。レイアウトを考えるところから、家具と機器の手配、移設の日程調整まで、ひとつの窓口でご相談いただけます。</p>
<div class="pd-cta">${btns}</div></div>
<div class="pd-for rv"><h3>こんなときに</h3><ul class="pain">${od.pain.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
<dl class="co" style="margin-top:22px"><dt>窓口</dt><dd>${PD_WIN.oc}</dd><dt>電話</dt><dd><a href="tel:${TEL}">${TEL}</a></dd><dt>受付時間</dt><dd>月〜金 9:30〜18:00</dd></dl></div></div></section>
<section class="soft"><div class="wrap">${sh('Menu', 'ご相談いただけること')}
<div class="ind-sc">${od.menu.map(([h, d, ls, en], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><small class="sol-k">${en}</small><h3>${esc(h)}</h3><p>${esc(d)}</p><p class="small" style="margin-top:10px">${ls.map((x) => ITEM(x)).filter(Boolean).map(([hh, n]) => `<a href="${hh}">${esc(n)} →</a>`).join('<br>')}</p></div>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Flow', '進め方')}
<div class="quad">${od.steps.map(([h, d], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h4>${esc(h)}</h4><p>${esc(d)}</p></div>`).join('')}</div></div></section>
<section class="soft"><div class="wrap"><div class="pguide rv" style="margin-top:0"><h3><small>HOW TO PLAN</small>レイアウトを考えるときに確認したいこと</h3><ol>${od.guide.map(([h, d]) => `<li><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join('')}</ol></div></div></section>
${solSec(['office-move', 'meeting', 'air-quality', 'document-find'].map((s) => SOLN[s]).filter(Boolean), 'オフィスづくりで解決できる課題')}
<section class="soft"><div class="wrap">${sh('Related', 'あわせて使われる商品・サービス', 'products.html#pc-env')}
<div class="grid4">${items.map(([x, it]) => itemLink(it, kindTag(x, it[0]))).join('')}</div></div></section>
${faqSec(od.faq)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>費用は、広さ・人数・家具や機器の内容によって変わるため、掲載していません。まずは今のオフィスのことや、移転の計画をお聞かせください（お電話 ${TEL}）。</p>${btns}<a class="btn line" href="service.html">サービス一覧へ</a></div>
<script type="application/ld+json">${ld}</script></div></section>`);
}

// サービス3ページの FAQ（2026-10-18）。各ページ本文の範囲で書く。費用・期間・実績の数字は書かない
const PAGE_FAQ = {
  CONSULT: [['どんな会社が相談できますか？', '経営や組織づくりに悩んでいる経営者の方からのご相談をお受けしています。会社の規模や業種は問いません。'], ['相談の内容は外に出ますか？', 'いいえ。ご相談の内容は外部に出しません。'], ['費用はどのくらいかかりますか？', '会社の状況やご支援の内容によって変わります。まずはお話をうかがい、進め方とあわせてご案内します。'], ['インナーブランディングとの違いは何ですか？', 'コンサルティングは代表・黒田が経営と組織づくりに直接関わるご支援です。理念づくりから社内報までをチームで進めるのがインナーブランディングです。どちらから始めるかも、ご相談の中で一緒に決めます。']],
  IB: [['理念がまだない会社でも始められますか？', 'はい。経営者の想いをお聞きし、理念・心得の言葉にまとめるところから始めます。'], ['すでにある理念を活かせますか？', 'はい。今の理念を大切にしながら、社員が覚えやすく、行動に移しやすい形に整えます。'], ['社内報だけの依頼もできますか？', 'はい。社内報の制作は、社内報制作のページでくわしくご案内しています。'], ['アウターブランディング（ロゴ・HPなど）も頼めますか？', 'はい。インナーで言葉にした考え方を、ロゴ・会社案内・ホームページなど社外への伝え方にもつなげます。']],
  BRAND: [['インナーとアウター、どちらから始めるべきですか？', 'メディアブレインでは、インナーから始めることをおすすめしています。社員が会社の考え方を自分の言葉で語れるようになると、社外に伝わる言葉にも中身がともないます。'], ['ロゴやホームページだけ先に直したいのですが。', 'ご相談いただけます。今の会社の考え方をうかがったうえで、社外への伝え方を整えます。'], ['採用にも効果はありますか？', '会社の考え方が社員の言葉で語られていると、採用ページや面接でも会社らしさが伝わりやすくなります。']],
};
page('consulting.html', '代表によるコンサルティング｜経営・組織づくり', 'メディアブレイン代表・黒田啓彰が、経営の立て直し、人を大切にする職場づくり、営業組織、インナーブランディングを直接ご支援します。', heroImg('./ceo-office-1.jpg', 'Consulting', '代表・黒田が、直接関わります。', '倒産寸前からの立て直しと、働きがいのある職場づくり。自社で実践してきたことをもとに、経営と組織づくりをご支援します。') + `
<section><div class="wrap bk-au"><div class="rv"><img src="${A('ceo-client-1.jpg')}" alt="代表取締役社長 黒田啓彰" loading="lazy" width="900" height="1020"></div><div class="rv">${sh('Profile', 'コンサルタント')}
<b>黒田 啓彰</b><small>株式会社メディアブレイン 代表取締役社長</small>
<p>経営の失敗で倒産の危機に直面したのち、「人を大切にする経営」へと舵を切り、会社を立て直す。2025年3月、「日本でいちばん大切にしたい会社」大賞 審査員特別賞を受賞。著書に『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』（ダイヤモンド社）。</p>
<p>これまでに、多くの中小企業で経営と組織づくりのコンサルティングを手がけてきました。</p>
<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px"><a class="btn line" href="book.html">著書を見る</a><a class="btn line" href="jindo.html">人道（代表のブログ）</a></div></div></div></section>
<section class="soft"><div class="wrap">${sh('Themes', 'ご支援できること')}
<div class="grid3">${[['経営の立て直し', '業績や信頼が揺らいだとき、何から手をつけるか。自らの経験をもとに、立て直しの順番を一緒に考えます。', 'solutions/management.html'], ['人を大切にする職場づくり', '制度だけでは職場は変わりません。文化と環境をどう変えるかを、現場に合わせて考えます。', 'solutions/hiring.html'], ['営業組織づくり', '個人技に頼らず、営業が育つ組織へ。GROWTH PLUS+ などのツールも組み合わせます。', 'solutions/sales-team.html'], ['インナーブランディング', '理念・心得を言葉にし、社員が自分の言葉で語れる会社にします。', 'inner-branding.html'], ['採用と定着', '応募が来る採用ページと、辞めない職場づくりを両輪で進めます。', 'solutions/hiring.html'], ['経営者の相談相手として', '経営者は孤立しがちです。判断に迷ったときの相談相手としてもご活用ください。', 'contact.html?kind=consult&amp;topic=consulting']].map(([b, p, h]) => `<a href="${h}" class="bz-link rv"><b>${b}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Flow', '進め方')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>お話を聞く</h4><p>経営と組織の今の状態を、黒田が直接お聞きします。</p></div>
<div class="rv"><b>02</b><h4>方針を決める</h4><p>何から手をつけるか、どうなりたいかを一緒に決めます。</p></div>
<div class="rv"><b>03</b><h4>伴走する</h4><p>決めたことが現場で動くまで、継続して関わります。</p></div></div></div></section>
${faqSec(PAGE_FAQ.CONSULT, ' class="soft"')}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>まずは現状をお聞かせください。ご相談の内容は外部に出しません。</p><a class="btn" href="contact.html?kind=consult&amp;topic=consulting">コンサルティングを相談する →</a><a class="btn line" href="solutions.html">課題から探す</a></div></div></section>`);

// ---------- inner-branding.html（インナーブランディング。2026-10-11 黒田さん指示でサービスに追加。自社の取り組みを根拠にする） ----------
page('inner-branding.html', 'インナーブランディング｜理念を社員の言葉に', '理念づくりから仕組みづくり、組織づくり、実装支援、社内報の導入まで。インナーからアウターへ広がるブランドづくりを、メディアブレインのチームがご支援します。', heroImg('./inner-branding-hero.jpg', 'Inner Branding', '理念を、社員が自分の言葉で語れる会社に。', '社外に伝わるブランドは、社内からつくられます。メディアブレインが自社で取り組んできたインナーブランディングを、お客様の会社に合わせて一緒につくります。') + `
<section class="kz"><div class="wrap kz-g"><div class="kz-n rv"><b>IB</b><span>INNER BRANDING</span></div><div class="kz-b">
<div class="kz-c"><div class="rv"><h4>こんなお悩みはありませんか</h4><ul class="pain"><li>経営理念はあるが、社員が覚えていない</li><li>会社の考え方が、現場の行動につながっていない</li><li>社員が会社に誇りを持てていない</li><li>採用ページで、会社らしさを伝えられていない</li></ul></div>
<div class="kz-im rv"><img src="${A('bv-illustrat_vision.webp')}" alt="" loading="lazy"></div></div>
</div></div></section>
<section style="padding-top:0"><div class="wrap split"><div class="im rv"><img src="${A('stock/consult-terrace.jpg')}" alt="テラス席で資料を見ながら話し合う人たち" loading="lazy" style="aspect-ratio:4/3"></div><div class="rv"><h4>私たちの考え方</h4><p class="how">理念は、額に飾るだけでは伝わりません。言葉にし、目に見える形にし、毎日の仕事の中で何度も触れることで、少しずつ社員の言葉になっていきます。</p></div></div></section>
<section style="padding-top:0"><div class="wrap"><a class="bz-link rv" href="branding.html" style="display:block"><b>インナーとアウターの違い、なぜインナーから始めるのか</b><span>2つのブランディングの違いと、社内から始めたほうがブランドが強くなる理由を詳しくご説明しています。</span><i>VIEW</i></a></div></section>
<div class="bz-wide rv"><img src="${A('stock/meeting-listen.jpg')}" alt="会議で話に耳を傾ける人たち" loading="lazy"></div>
<section class="soft"><div class="wrap">${sh('Process', '理念づくりから、インナーからアウターへ')}
<ol class="ib-steps">${[['理念づくり', '経営者の想いをお聞きし、社員が覚えやすく、行動に移しやすい理念・心得の言葉にまとめます。'], ['仕組みづくり', '理念が評価・会議・日々の仕事の判断に生きるように、社内の仕組みに落とし込みます。'], ['組織づくり', '理念を共有できるチームと、役割・関係づくりを進めます。'], ['実装支援', '決めたことが現場で動くまで、研修やワークショップを交えて伴走します。'], ['社内報の導入', '社内報で社員の声と取り組みを発信し、理念に触れる機会を続けてつくります。'], ['インナーからアウターへ', '社内で育てた言葉と姿を、採用ページ・ホームページ・会社案内へ広げ、社外に伝わるブランドにします。']].map(([b, p], i) => `<li class="bz-link rv"><small style="font-family:var(--en);font-size:12px;letter-spacing:.2em;color:var(--red)">STEP ${String(i + 1).padStart(2, '0')}</small><b>${b}</b><span>${p}</span></li>`).join('')}</ol>
<div class="split" style="margin-top:40px"><div class="im rv"><img src="${A('stock/team-docs.jpg')}" alt="資料を囲んで打ち合わせをする人たち" loading="lazy" style="aspect-ratio:4/3"></div><p class="rv">代表・黒田だけでなく、メディアブレインのインナーブランディングを担ってきたメンバーがチームでご支援します。</p></div></div></section>
<section><div class="wrap">${sh('Our Practice', 'メディアブレインでの取り組み')}
<div class="split" style="margin:-16px 0 40px"><p class="lead rv">メディアブレインでは、経営理念・8つの心得・ブランドビジョンを言葉とイラストで表し、社内報で社員の声を発信しています。</p><div class="im rv"><img src="${A('story/202510-p1.jpg')}" alt="社内報 MB STORY の紙面" loading="lazy" style="max-height:420px;object-position:top"></div></div>
<div class="grid4">${[['vision.html', '経営理念・心得・ブランドビジョン', '言葉とイラストで表した、私たちの考え方'], [NEWSLETTER, '社内報', '社員の声と日々の取り組み'], ['book.html', '代表の著書', '人を大切にする経営と職場づくり'], ['sites/pcs/index.html', 'COMMUNIA', '人と組織の可能性をひらく人財育成']].map(([h, b, p]) => `<a href="${h}" class="bz-link rv"><b>${b}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>
${faqSec(PAGE_FAQ.IB, ' class="soft"')}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>まずは会社の今の状態をお聞かせください（お電話 ${TEL}）。</p><a class="btn" href="contact.html?kind=consult&amp;topic=brand">インナーブランディングを相談する →</a><a class="btn line" href="consulting.html">代表によるコンサルティング</a></div></div></section>`);

// ---------- branding.html（インナーとアウターの違い・インナーから始める理由。2026-10-12 黒田さん指示） ----------
page('branding.html', 'インナーブランディングとアウターブランディング｜なぜインナーから始めるのか', 'インナーブランディングとアウターブランディングの違いと、社内（インナー）から始めるとブランドが強くなる理由。理念づくりから社内報、ロゴ・会社案内・ホームページまで、メディアブレインがご支援します。', heroImg('office-2026/office-5-1600.webp', 'Branding', 'ブランドは、社内から育つ。', '会社の魅力を社外に伝える「アウターブランディング」。その前に、社員が会社の考え方を自分の言葉で語れる「インナーブランディング」から。メディアブレインが自社で実践してきた順番です。') + `
<section><div class="wrap">${sh('Difference', 'インナーとアウター、2つのブランディング')}
<div class="br-vs">
<div class="rv"><small>INNER BRANDING</small><h3>インナーブランディング</h3><p class="br-who">伝える相手：社員</p><p>会社の理念や大切にしていることを、社員が理解し、共感し、毎日の行動で表せる状態をつくる取り組みです。</p><ul class="pain"><li>理念・心得・ビジョンの言葉づくり</li><li>評価や会議など、社内の仕組みへの落とし込み</li><li>研修・ワークショップ</li><li>社内報で、社員の声と取り組みを届け続ける</li></ul><a class="btn line" href="inner-branding.html">インナーブランディングを見る →</a></div>
<div class="rv"><small>OUTER BRANDING</small><h3>アウターブランディング</h3><p class="br-who">伝える相手：お客様・求職者・地域</p><p>「どんな会社か」を社外に正しく伝え、選ばれる理由をつくる取り組みです。見た目だけでなく、言葉と姿勢をそろえて発信します。</p><ul class="pain"><li>ロゴ・CI、会社案内</li><li>ホームページ・採用サイト、動画</li><li>販促ツール・商品デザイン</li><li>イベントの企画、デジタルサイネージ</li></ul><a class="btn line" href="service.html#k-outer">アウターブランディングを見る →</a></div>
</div></div></section>

<section class="band"><div class="wrap">
${sh('Why Inner First', 'なぜ、インナーから始めるのか')}
<div class="quad br-why">
${[['お客様が会うのは、広告ではなく社員だから', 'どれだけ素敵なホームページや会社案内をつくっても、お客様が実際に接するのは社員です。社員の言葉や対応が発信と違えば、信頼はかえって下がります。社外に伝える前に、社内でそろえることが先です。'],
['社員が語る言葉が、いちばん伝わるから', '会社の魅力を一番よく知っているのは、毎日現場で働く社員です。社員が自分の言葉で会社を語れるようになると、営業や採用の場面で自然に魅力が伝わります。外から借りてきた言葉は、長くは続きません。'],
['採用で「入ってからのギャップ」を防げるから', '社外向けの見せ方だけを整えると、入社後に「思っていた会社と違う」というギャップが生まれ、早期の退職につながります。社内の実態と発信がそろっていれば、考え方に共感した人が集まり、長く働いてくれます。'],
['お金をかけ続けなくても、続くから', '広告や見た目の刷新は、効果が出ている間だけのものになりがちです。社内に根づいた考え方や文化は、まねされにくく、時間とともに強くなります。インナーから育てたブランドは、会社の財産になります。']].map(([b, p], i) => `<div class="rv"><b>0${i + 1}</b><h4>${b}</h4><p>${p}</p></div>`).join('')}
</div></div></section>

${STK('jp-meeting.jpg') ? `<section style="padding-block:0"><div class="wrap"><figure class="ad-fig rv"><img src="assets/stock/${STK('jp-meeting.jpg')}" alt="" loading="lazy"></figure></div></section>` : ''}
<section><div class="wrap">${sh('Flow', 'インナーから、アウターへ')}
<ol class="ib-steps">${[['想いを言葉にする', '経営者の想いをお聞きし、理念・心得・ビジョンの言葉にまとめます。'], ['社内に根づかせる', '仕組み・研修・社内報で、言葉が毎日の仕事に生きる状態をつくります。'], ['社員の姿を集める', '社内報などを通して、理念が行動になっている社員の姿や言葉を集めます。'], ['社外に伝える', '集めた言葉と姿をもとに、ロゴ・会社案内・ホームページ・採用サイトをつくります。'], ['選ばれ、続く', '共感したお客様と仲間が集まり、その声がまた社内の誇りになります。']].map(([b, p], i) => `<li class="bz-link rv"><small style="font-family:var(--en);font-size:12px;letter-spacing:.2em;color:var(--red)">STEP ${String(i + 1).padStart(2, '0')}</small><b>${b}</b><span>${p}</span></li>`).join('')}</ol></div></section>

${STK('jp-handshake.jpg') ? `<section style="padding-block:0 40px"><div class="wrap"><figure class="ad-fig rv"><img src="assets/stock/${STK('jp-handshake.jpg')}" alt="" loading="lazy"></figure></div></section>` : ''}
<section class="soft"><div class="wrap">${sh('Our Practice', 'メディアブレインが、自社でやってきたこと')}
<p class="lead rv" style="margin:-16px 0 32px">メディアブレインは、経営理念・8つの心得・ブランドビジョンを言葉とイラストで表し、毎月のデジタル社内報「MB STORY」で社員の声を発信してきました。その順番と経験を、お客様の会社に合わせてお届けします。</p>
<div class="grid4">${[['inner-branding.html', 'インナーブランディング', '理念づくりから実装支援まで'], ['service.html#k-outer', 'アウターブランディング', 'ロゴ・会社案内・HP・動画・イベント'], ['service.html#k-newsletter', '社内報制作', '企画・原稿・デザイン・印刷・Web発行'], ['vision.html', 'メディアブレインの理念', '言葉とイラストで表した考え方']].map(([h, b, p]) => `<a href="${h}" class="bz-link rv"><b>${b}</b><span>${p}</span><i>VIEW</i></a>`).join('')}</div></div></section>
${faqSec(PAGE_FAQ.BRAND, ' class="soft"')}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>どこから始めればよいか分からない、という段階からご相談いただけます（お電話 ${TEL}）。</p><a class="btn" href="contact.html?kind=consult&amp;topic=brand">ブランディングを相談する →</a><a class="btn line" href="contact.html?kind=consult&amp;topic=newsletter">社内報づくりを相談する</a></div></div></section>`);

// ---------- newsletter-service.html（社内報制作サービス。2026-10-12 黒田さん指示。LIG のメディアサイト制作ページの構成を参考に作り直し。撮影の条件・料金は黒田さん提示のとおり。それ以外の金額はお見積り） ----------
{
const nsStep = (list, start) => `<ol class="ns-steps">${list.map(([b, p], i) => `<li class="rv"><i>${String(i + start).padStart(2, '0')}</i><div><b>${b}</b><span>${p}</span></div></li>`).join('')}</ol>`;
const nsTelop = ['IN-HOUSE NEWSLETTER', 'PLANNING', 'INTERVIEW', 'PHOTOGRAPHY', 'WRITING', 'DESIGN', 'PRINT', 'WEB', 'DIGITAL BOOK'].map((t) => `<span>${t}</span>`).join('');
page('newsletter-service.html', '社内報・広報誌制作｜採用・社内のファンづくり・ご家族・SNSまで', '社内報（広報誌）は、会社を社外に紹介するだけのものではありません。採用、社内のファンづくり、社員のご家族への発信、SNSの素材まで。毎月デジタル社内報「MB STORY」を発行するメディアブレインが、御社の社内報を企画から取材・撮影・原稿・デザイン・印刷・Web化まで一緒につくります。準備期間約2か月、撮影は毎号1回まで無料（拘束2時間まで）。', `<section class="ns-fv"><div class="ns-fv-bg" aria-hidden="true">${['202608-p1', '202606-p1', '202605-p1', '202604-p1', '202603-p1'].map((f) => `<img src="${A(`story/${f}.jpg`)}" alt="">`).join('')}</div>
<div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / 社内報制作</div>
<div class="ns-fv-in"><div class="en-l">IN-HOUSE NEWSLETTER</div><h1>社内報は、<br>会社のファンをつくる<br>メディアになる。</h1>
<p class="ns-sub">採用・社員・ご家族・SNS・お取引先へ。ひとつの取材を、何通りにも届けます。</p>
<p class="ns-lead">社内報（広報誌）は、どんな会社かを社外に伝えるだけのものではありません。自社で毎月「MB STORY」を発行している私たちが、御社の社内報を企画から一緒につくります。紙でも、Webでも。</p>
<div class="ns-btns"><a class="btn" href="contact.html?kind=consult&amp;topic=newsletter">まずは相談する →</a><a class="btn line" href="mbstory/index.html">MB STORYを読む</a></div></div></div></section>

<section><div class="wrap split"><div class="im rv"><img src="${A('news/mbstory-202511-cover-full.webp')}" alt="メディアブレインの社内報 MB STORY" loading="lazy"></div><div class="rv">
<h4 class="nl-h4">こんなお悩みはありませんか</h4><ul class="pain">${['求人を出しても、会社の雰囲気や働く人の姿が伝わらない', '理念や社長の想いが、現場の社員まで届いていない', '社員のご家族に、どんな仕事をしているか知ってもらえていない', 'SNSを始めたが、投稿するネタが続かない', '社内報をつくりたいが、専任の担当者がいない・ネタ切れで続かない'].map((t) => `<li>${t}</li>`).join('')}</ul></div></div></section>

<section class="soft ns-role-s"><div class="wrap">${sh('Purpose', '社内報（広報誌）が届く先は、社外だけではありません')}
<p class="ns-note rv">社内報というと「会社の出来事を社外に紹介するもの」と思われがちです。けれど、社員の言葉と姿をていねいに取材した記事は、読む人によって違う役割を果たします。</p>
<div class="ns-role">${[
  ['jp-young.jpg', 'RECRUITING', '採用', '求人票では伝わらない、職場の空気と働く人の顔を伝えます。応募を迷っている人や内定者に読んでもらうことで、入社前と入社後のギャップを小さくできます。', '採用に使いたい'],
  ['pk-teamtalk-1.jpg', 'INNER FANS', '社内にファンをつくる', '他部署の仕事や、同僚の頑張りを知ることで、社員が自分の会社を好きになっていきます。理念を「掲げるもの」から「行動で見えるもの」にします。', '社員のファンをつくりたい'],
  ['jp-booklet.jpg', 'FAMILY', '社員のご家族へ', '紙の社内報は家に持ち帰れます。ご家族が「こんな仕事をしているんだ」と知ることが、働く人の安心と誇りにつながります。', 'ご家族にも届けたい'],
  ['walk-tablet.jpg', 'SNS', 'SNSでの発信', '取材した写真と言葉は、そのままSNSの素材になります。記事を短く切り出せば、ネタ切れに悩まずに発信を続けられます。', 'SNSに生かしたい'],
  ['jp-handshake.jpg', 'CLIENTS', 'お客様・お取引先へ', '営業の場で手渡したり、Webで公開したりすることで、会社の考え方や人柄が伝わり、信頼のきっかけになります。', '営業・取引先に使いたい'],
  ['jp-city.jpg', 'COMMUNITY', '地域・これからの仲間へ', '地域での活動や、会社が大切にしていることを発信し続けることが、地元で「知っている会社」になる近道です。', '地域に発信したい'],
].map(([img, en, h, p, ref]) => `<div class="ns-role-c rv">${STK(img) ? `<div class="ns-role-im"><img src="assets/stock/${STK(img)}" alt="" loading="lazy"></div>` : ''}<small>${en}</small><h3>${h}</h3><p>${p}</p><a href="contact.html?kind=consult&amp;topic=newsletter&amp;ref=${encodeURIComponent('社内報：' + ref)}">「${ref}」と相談する →</a></div>`).join('')}</div>
<div class="ns-multi rv"><div><small>ONE STORY, MANY WAYS</small><h3>ひとつの取材を、何度も使う。</h3><p>1回の取材で集めた言葉と写真を、届ける相手に合わせて形を変えて使います。社内報だけで終わらせないから、手間に見合う効果が出やすくなります。</p></div>
<ol>${['紙の社内報（社員・ご家族）', 'Web社内報・デジタルブック（求職者・お客様）', '採用サイト・求人の記事', 'SNSの投稿（写真と短い文）', '会社案内・営業資料'].map((t) => `<li>${t}</li>`).join('')}</ol></div>
</div></section>

<section><div class="wrap">${sh('Works', '制作事例：メディアブレインの社内報')}
<p class="ns-note rv">私たちが自社で毎月発行している社内報「MB STORY」です。紙の社内報を、Webで読めるオウンドメディアとデジタルブックでも公開しています。</p>
<div class="ns-works">
<a class="ns-card rv" href="mbstory/index.html"><div class="ns-shot"><div class="ns-bar"><i></i><i></i><i></i><span>MB STORY</span></div><div class="ns-web">${['202612-p1-1', '202612-p2-2', '202611-p1-1', '202612-p3-2', '202611-p2-1', '202612-p2-1'].map((f) => `<img src="${A(`story/crop/${f}.jpg`)}" alt="" loading="lazy">`).join('')}</div></div><small>WEB</small><b>MB STORY（Web版）</b><span>社内報の記事を、スマホやパソコンで読めるオウンドメディアにしました。</span><em>サイトを見る →</em></a>
<a class="ns-card rv" href="${NEWSLETTER}"><div class="ns-shot"><div class="ns-bar"><i></i><i></i><i></i><span>DIGITAL BOOK</span></div><div class="ns-book"><img src="${A('story/202612-p1.jpg')}" alt="" loading="lazy"><img src="${A('story/202612-p2.jpg')}" alt="" loading="lazy"></div></div><small>DIGITAL BOOK</small><b>MB STORY（デジタルブック）</b><span>紙面のまま、ページをめくって読めます。</span><em>デジタルブックを見る →</em></a>
</div></div></section>

<section><div class="wrap">${sh('Strength', 'メディアブレインの社内報づくり 3つの強み')}
<div class="ns-str">${[['自社で毎月、発行しているから', '社内報「MB STORY」を自社で発行し続けています。ネタの集め方、取材の段取り、続けるための仕組みまで、実際にやってきたことをお伝えします。'], ['企画から印刷・Webまで、社内で', '企画・取材・撮影・原稿・デザイン・印刷・Web化まで、社内のチームが一貫して手がけます。紙とWebで、印象がぶれません。'], ['インナーブランディングの柱として', '社内報を「読みもの」で終わらせず、理念を伝え、社員同士をつなぐ仕組みとして設計します。採用や社外への発信にもつなげられます。']].map(([b, p], i) => `<div class="rv"><i>0${i + 1}</i><h3>${b}</h3><p>${p}</p></div>`).join('')}</div></div></section>

<div class="ns-telop" aria-hidden="true"><div>${nsTelop}${nsTelop}</div></div>

<section><div class="wrap">${sh('Paper <span class="heading-amp">&amp;</span> Web', '紙でも、Webでも')}
<div class="br-vs">
<div class="rv"><small>PAPER</small><h3>紙の社内報</h3><p>手に取ってじっくり読める、紙ならではのよさがあります。パソコンを使わない職場の方やご家族にも届き、手元に残ります。デザインから印刷まで承ります。</p></div>
<div class="rv"><small>WEB</small><h3>Web社内報・デジタルブック</h3><p>スマホでいつでも読め、発行の手間と費用を抑えられます。どの記事が読まれているかが分かり、次の号の企画に生かせます。社外に公開して、採用や会社の発信に使うこともできます。</p></div>
</div></div></section>

<section class="soft"><div class="wrap">${sh('Price', '料金・撮影の条件')}
<p class="ns-note rv">料金は、ページ数・発行の頻度・部数・紙かWebかなどによって変わるため、内容をお聞きしたうえでお見積りします（お電話 ${TEL}）。撮影の条件は次のとおりです。</p>
<div class="nl-photo rv">
<div><small>INCLUDED</small><b>撮影は毎号1回まで無料</b><span>拘束2時間まで</span></div>
<div><small>OPTION</small><b>追加の撮影は1回10,000円(税別)</b><span>オプション</span></div>
<div><small>FREE</small><b>写真をご提供いただく場合</b><span>追加料金はかかりません</span></div>
</div>
<div class="ns-btns rv"><a class="btn" href="contact.html?kind=quote&amp;topic=newsletter">お見積りを依頼する →</a><a class="btn line" href="contact.html?kind=consult&amp;topic=newsletter">お問い合わせ</a></div></div></section>

<section><div class="wrap">${sh('Flow', '完成までの流れ')}
<p class="ns-note rv">準備期間は約2か月。発行が始まってからは、毎月同じ流れで1号ずつつくります。</p>
${[['準備期間', '約2か月', [['01', 'テーマ・方向性の設定', '社内報で何を伝えたいのか、誰に読んでほしいのかをお聞きし、社内報のテーマと方向性を決めます。'], ['02', '記事の基本フレームづくり', '代表メッセージ、社員紹介、部署紹介など、毎号の定番コーナーと記事の型を一緒に考えます。'], ['03', '年間スケジュールの確認', '会社の行事や季節の話題をふまえ、1年分の発行スケジュールと各号の特集の候補を決めます。']]],
  ['発行開始後', '毎月', [['04', 'フレームワークで制作', '決めたフレームに沿って、取材・撮影・原稿・デザインを進めます。撮影は毎号1回まで無料です。'], ['05', '発行（印刷・Web）', '紙・Web・デジタルブックなど、ご希望の形で発行します。写真はMB STORYの最新号です。'], ['06', '来月号のすり合わせ', '毎月、次の号の内容と取材先・撮影の予定をすり合わせます。続けるうちに、社内から自然にネタが集まるようになります。']]]]
  .map(([ph, term, steps], gi) => `<div class="nf-ph rv"${gi ? ' style="margin-top:56px"' : ''}><span>${ph}</span><b>${term}</b>${gi ? '<i class="nf-loop" aria-hidden="true">↻ くり返し</i>' : ''}</div>
<ol class="nf">${steps.map(([n, t, d]) => `<li class="rv"><figure><img src="${A(`nl-flow/${n}.webp${n === '04' ? '?v=2' : ''}`)}" alt="" width="720" height="480" loading="lazy"><i>${n}</i></figure><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>`).join('')}
</div></section>
${faqSec([
  // 回答はこのページの本文（料金・撮影の条件、完成までの流れ、紙でもWebでも）の転記のみ
  ['紙とWeb、どちらでつくれますか？', '紙の社内報、Web社内報・デジタルブックのどちらにも対応します。紙・Web・デジタルブックなど、ご希望の形で発行します。'],
  ['料金はどのように決まりますか？', '料金は、ページ数・発行の頻度・部数・紙かWebかなどによって変わるため、内容をお聞きしたうえでお見積りします。'],
  ['撮影は料金に含まれますか？', '撮影は毎号1回まで無料です（拘束2時間まで）。追加の撮影は1回10,000円（税別）のオプションです。写真をご提供いただく場合、追加料金はかかりません。'],
  ['発行までの準備期間はどれくらいですか？', '準備期間は約2か月です。テーマ・方向性の設定、記事の基本フレームづくり、年間スケジュールの確認を行い、発行が始まってからは毎月同じ流れで1号ずつつくります。'],
  ['専任の担当者がいなくても続けられますか？', '企画・取材・撮影・原稿・デザイン・印刷・Web化まで、メディアブレインの社内のチームが一貫して手がけます。毎月、次の号の内容と取材先・撮影の予定をすり合わせます。'],
], ' class="soft"')}
<section class="ns-cta"><div class="wrap"><div class="en-l">CONTACT</div><h2>「誰に届けたいか」を、<br>ひとつ教えてください。</h2><p>採用、社員、ご家族、SNS、お取引先。届けたい相手が決まれば、合う形が見えてきます。MB STORYを見本にご説明します。どこから始めればよいか分からない段階からご相談いただけます（お電話 ${TEL}）。</p><div class="ns-btns"><a class="btn white" href="contact.html?kind=consult&amp;topic=newsletter">社内報づくりを相談する →</a><a class="btn line-w" href="mbstory/index.html">MB STORYを読む</a></div>
<div class="ns-rel">${[['branding.html', 'なぜインナーから始めるのか'], ['inner-branding.html', 'インナーブランディング'], [NEWSLETTER, 'MB STORY（デジタルブック）']].map(([h, b]) => `<a href="${h}">${b} →</a>`).join('')}</div></div></section>`, { noCta: true });
}

// ---------- story/（オウンドメディア「MB STORY」。コーポレートの共通ヘッダー・フッターを使わない単独メディア。2026-10-12 黒田さん指示） ----------
let MS_ARTS = {}; // MB STORY の記事（slug → 写真など。STARLIGHT の記事で元記事として使う）
let SL_CORNERS = []; // MB STARLIGHT の連載定義（starlight ブロックで代入。HP側の帯・次に読むでも使う）
let STORY_LATEST = []; // 社内報記事の新しい順（story ブロックで代入）
let MS_INFO = null; // mbstory/ の最新号など（コーポレートトップの入口で使う）
// コーナー key の先頭 n 件のカード HTML（コーポレート側の見た目）。key 省略時は社内報記事の新しい順
const storyCards = (key, n = 3) => {
  const c = key ? SL_CORNERS.find((x) => x.key === key) : null;
  const items = (key ? (c ? c.items : []) : STORY_LATEST).slice(0, n);
  return { corner: c, html: items.map((i) => `<a href="${i.href}" class="ncard rv"><div class="im"><img src="${i.eye}" alt="" loading="lazy"></div><div class="meta"><span class="ct">${esc(i.label)}</span></div><h3>${esc(i.title)}</h3></a>`).join(''), n: items.length };
};
// href を含む最初のコーナーの別の記事を最大 n 件返す（自分自身は除く）
const nextReads = (href, n = 3) => { const c = SL_CORNERS.find((x) => x.items.some((i) => i.href === href)); return c ? { corner: c, items: c.items.filter((i) => i.href !== href).slice(0, n) } : { corner: null, items: [] }; };
// 社内報データは data/newsletter.mjs。写真は紙面から切り抜いた assets/story/crop/<号>-p<ページ>-<連番>.jpg（記事の page と対応）。
{
  const SA = (f) => `assets/story/${f}`;
  // 画像の幅・高さ [w, h]（JPEG・PNG・WebP のヘッダを読む。読めない時は [0, 0]）
  const imgDim = (src) => {
    let b; try { b = readFileSync(join(OUT, src)); } catch { return [0, 0]; }
    if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
      return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i + 9 < b.length;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1]; if (m === 0xff) { i++; continue; }
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
    return [0, 0];
  };
  const pimg = (id, n) => SA(`${id}-p${n}.jpg`);
  const cimg = (id) => (existsSync(join(OUT, 'assets/story', `${id}-cover.jpg`)) ? SA(`${id}-cover.jpg`) : pimg(id, 1));
  const idate = (id) => `${id.slice(0, 4)}-${id.slice(4, 6)}-01`;
  // デジタルブック（紙面をめくって読む。採用サイトの社内報と同じ StPageFlip 2.0.7。2026-11-18 黒田さん指示で mbstory/・story/ のトップに差し込み）
  const dbPages = (id) => { const has = (f) => existsSync(join(OUT, 'assets/story', f)); const ps = [1, 2, 3, 4, 5, 6].filter((n) => has(`${id}-p${n}.jpg`)).map((n) => `${id}-p${n}.jpg`); return (has(`${id}-cover.jpg`) ? [`${id}-cover.jpg`, ...ps] : ps).map((f) => '../assets/story/' + f); };
  const dbook = (issueHref) => { const data = issues.map((is) => ({ id: is.id, label: is.label, href: issueHref(is.id), pages: dbPages(is.id) })).filter((d) => d.pages.length);
    return `<section class="db" id="digitalbook" aria-label="デジタルブック"><div class="db-in"><div class="db-h"><p class="db-en">DIGITAL BOOK</p><h2>紙面をめくって読む</h2><p class="db-lead">毎月の社内報を、紙面のままご覧いただけます。ページの端をクリック、またはスワイプでめくれます。</p></div>
<div class="db-stage-w"><div class="db-stage" aria-live="polite"><p class="db-load">読み込み中…</p></div>
<div class="db-ctl"><button type="button" class="db-prev" aria-label="前のページ">◀</button><span class="db-info">- / -</span><button type="button" class="db-next" aria-label="次のページ">▶</button><a class="db-read" href="${data[0].href}">この号を記事で読む →</a></div></div>
<div class="db-shelf" role="list" aria-label="号を選ぶ">${data.map((d, i) => `<button type="button" role="listitem" class="db-cv${i ? '' : ' on'}" data-i="${i}" aria-pressed="${i ? 'false' : 'true'}"><img src="${d.pages[0].replace('../', '')}" alt="" loading="lazy"><span>${d.label}</span></button>`).join('')}</div></div>
<script type="application/json" id="db-data">${JSON.stringify(data).replace(/</g, '\u003c')}</script>
<script src="https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js" defer></script>
<script>window.addEventListener('load',function(){var D=JSON.parse(document.getElementById('db-data').textContent),st=document.querySelector('.db-stage'),info=document.querySelector('.db-info'),rd=document.querySelector('.db-read'),pf=null;if(!window.St||!st)return;
function upd(){if(!pf)return;var i=pf.getCurrentPageIndex(),n=pf.getPageCount(),bk=st.firstChild,land=pf.getOrientation()==='landscape';info.textContent=(i+1)+' / '+n;bk.classList.toggle('db-l',land&&i===0);bk.classList.toggle('db-r',land&&n%2===0&&i>=n-1);}
function open(i){var d=D[i];if(pf){try{pf.destroy();}catch(e){}pf=null;}st.innerHTML='<div class="db-book"></div>';pf=new St.PageFlip(st.firstChild,{width:600,height:850,size:'stretch',minWidth:200,maxWidth:1000,minHeight:283,maxHeight:1416,showCover:true,usePortrait:true,mobileScrollSupport:true,maxShadowOpacity:0.35});pf.loadFromImages(d.pages);pf.on('flip',upd);pf.on('init',upd);pf.on('changeOrientation',upd);setTimeout(upd,50);rd.href=d.href;
document.querySelectorAll('.db-cv').forEach(function(b){var on=+b.dataset.i===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
document.querySelector('.db-prev').onclick=function(){pf&&pf.flipPrev();};document.querySelector('.db-next').onclick=function(){pf&&pf.flipNext();};
document.querySelectorAll('.db-cv').forEach(function(b){b.onclick=function(){open(+b.dataset.i);st.scrollIntoView({behavior:'smooth',block:'center'});};});
document.addEventListener('keydown',function(e){if(!pf||!st.getBoundingClientRect||st.getBoundingClientRect().top>innerHeight)return;if(e.key==='ArrowRight')pf.flipNext();if(e.key==='ArrowLeft')pf.flipPrev();});
open(0);});</script></section>`; };
  const CROP = existsSync(join(OUT, 'assets/story/crop')) ? readdirSync(join(OUT, 'assets/story/crop')).filter((f) => /\.(jpg|webp)$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
  const crops = (id, p) => CROP.filter((f) => f.startsWith(`${id}-p${p}-`)).map((f) => SA(`crop/${f}`));
  const issueCrops = (id) => CROP.filter((f) => f.startsWith(`${id}-`)).map((f) => SA(`crop/${f}`));
  // 本文がほとんど判読できない記事は載せない
  const issues0 = nlIssues.map((is) => ({ ...is, articles: is.articles.filter((a) => !(a.body.includes('【判読不可】') && a.body.length < 400)) })).sort((a, b) => b.id.localeCompare(a.id));
  // 2026-12-24 黒田さん指示: NL_HIDE の人の記事は、記事ページは残すが一覧・号の目次・関連記事・トップ・検索・サイトマップには出さない
  const nlAll = issues0.flatMap((is) => is.articles.map((a) => {
    const ph = crops(is.id, a.page || 1);
    return { ...a, issue: is, date: idate(is.id), eye: ph[0] || crops(is.id, 1)[0] || issueCrops(is.id)[0] || cimg(is.id), photos: ph.slice(1) };
  }));
  const issues = issues0.map((is) => ({ ...is, articles: is.articles.filter((a) => !NL_HIDE.has(a.slug)) }));
  const nlArts = nlAll.filter((a) => !NL_HIDE.has(a.slug));
  nlAll.forEach((a) => { MS_ARTS[a.slug] = a; });
  const CAT_EN = { 'レポート': ['report', 'REPORT'], 'イベント': ['event', 'EVENT'], '社員紹介': ['people', 'PEOPLE'], '取り組み紹介': ['project', 'PROJECT'], 'お知らせ': ['news', 'NEWS'], 'グループ会社紹介': ['group', 'GROUP'], '商品紹介': ['products', 'PRODUCTS'], '代表メッセージ': ['message', 'MESSAGE'], 'セミナー': ['seminar', 'SEMINAR'], '福利厚生': ['welfare', 'WELFARE'], '受賞報告': ['award', 'AWARD'], '特集': ['feature', 'FEATURE'] };
  const cats = [...new Set(nlArts.map((a) => a.cat))].map((c) => ({ name: c, slug: (CAT_EN[c] || ['other'])[0], en: (CAT_EN[c] || ['', 'STORY'])[1], arts: nlArts.filter((a) => a.cat === c) })).sort((a, b) => b.arts.length - a.arts.length);
  const catOf = (c) => cats.find((x) => x.name === c) || { ...cats[0], arts: [] }; // 一覧に出さない記事だけのカテゴリは、先頭のカテゴリへ
  const latest = issues[0];

  const artItem = (a) => ({ href: `mbstory/${a.slug}.html`, title: a.title, eye: a.eye, label: `${a.cat}　${a.issue.label}`, lead: a.lead || '', date: a.date });
  STORY_LATEST = nlArts.map(artItem);

  // 単独メディアの枠（ヘッダー・フッター）。コーポレートサイトへのリンクは控えめに残す
  const sxHead = (cur) => `<div class="sx-hd"><div class="sx-in">
<a class="sx-logo" href="story/index.html" aria-label="MB STORY トップ"><b>MB</b><span>STORY</span></a>
<nav class="sx-nav" aria-label="MB STORY"><a href="story/index.html"${cur === 'top' ? ' class="on"' : ''}>TOP</a>${cats.slice(0, 5).map((c) => `<a href="story/category-${c.slug}.html"${cur === c.slug ? ' class="on"' : ''}>${esc(c.name)}</a>`).join('')}<a href="story/index.html#backnumber"${cur === 'back' ? ' class="on"' : ''}>バックナンバー</a></nav>
<a class="sx-corp" href="index.html">メディアブレイン公式サイト ↗</a></div></div>`;
  const sxFoot = `<div class="sx-svc"><div class="sx-in"><p>この社内報は、メディアブレインが自社でつくっています。御社の社内報づくりもお手伝いします。</p><a href="newsletter-service.html">社内報制作サービスを見る →</a><a href="recruit.html">メディアブレインで働く →</a></div></div>
<div class="sx-ft"><div class="sx-in">
<div><a class="sx-logo" href="story/index.html"><b>MB</b><span>STORY</span></a><p>あなたとつくる、いまとミライ。<br>株式会社メディアブレインの社内報「MB STORY」のWeb版です。</p></div>
<div><h4>CATEGORY</h4><ul>${cats.map((c) => `<li><a href="story/category-${c.slug}.html">${esc(c.name)}</a></li>`).join('')}</ul></div>
<div><h4>BACK NUMBER</h4><ul>${issues.map((is) => `<li><a href="story/issue-${is.id}.html">${is.label}</a></li>`).join('')}</ul></div>
<div><h4>LINKS</h4><ul><li><a href="${NEWSLETTER}">デジタルブック（紙面）で読む</a></li><li><a href="jindo.html">代表のブログ「人道」</a></li><li><a href="blog.html">ブログ</a></li><li><a href="index.html">メディアブレイン公式サイト</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li></ul></div>
</div><p class="sx-copy">© Media Brain Inc. MB STORY</p></div>`;
  // 2026-12-09 黒田さん指示「明るいほう（mbstory/）に一本化」: 旧 story/ は同じ名前の mbstory/ へ転送するだけのページにする（sitemap にも載せない）
  const spage = (file, title) => {
    const to = file.replace(/^story\//, 'mbstory/');
    const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE + to}"><meta http-equiv="refresh" content="0; url=../${to}"><script>location.replace('../${to}'+location.hash)</script></head><body><p><a href="../${to}">MB STORY はこちらに移りました</a></p></body></html>`;
    mkdirSync(join(OUT, 'story'), { recursive: true });
    writeFileSync(join(OUT, file), html);
  };
  const card = (a, big) => `<a class="sx-card${big ? ' big' : ''}" href="story/${a.slug}.html"><div class="im"><img src="${a.eye}" alt="" loading="lazy"></div><div class="tx"><small><b>${esc(a.cat)}</b>${a.issue.label}</small><h3>${esc(a.title)}</h3>${a.lead ? `<p>${esc(a.lead)}</p>` : ''}</div></a>`;
  const sec = (en, ja, inner, id) => `<section class="sx-sec"${id ? ` id="${id}"` : ''}><div class="sx-in"><h2 class="sx-h"><span>${en}</span>${ja}</h2>${inner}</div></section>`;

  // ---- トップ ----
  // NL_HIDE の記事が載っている紙面ページの写真は、写真の壁にも使わない
  const hidPg = nlAll.filter((a) => NL_HIDE.has(a.slug)).map((a) => `${a.issue.id}-p${a.page || 1}-`);
  const heroPh = issues.flatMap((is) => [1, 2, 3, 4, 5, 6].map((p) => crops(is.id, p)[0]).filter(Boolean)).filter((src) => !hidPg.some((p) => src.includes(p))).slice(0, 48);
  const mixed = heroPh.map((s, i) => heroPh[(i * 17) % heroPh.length]).filter((s, i, arr) => arr.indexOf(s) === i).slice(0, 32);
  const titles = nlArts.slice(0, 16).map((a) => `<a href="story/${a.slug}.html"><b>${esc(a.cat)}</b>${esc(a.title)}</a>`).join('');
  spage('story/index.html', 'MB STORY｜メディアブレインの社内報Web版', '社員の声、代表の考え、日々の取り組み。株式会社メディアブレインの社内報「MB STORY」を、写真と記事で読めるWebメディアにしました。', 'top', `
<div class="sx-fv"><div class="sx-fv-grid" aria-hidden="true">${mixed.map((s, i) => `<i style="animation-delay:${(i % 8) * 0.12}s"><img src="${s}" alt=""></i>`).join('')}</div>
<div class="sx-fv-c"><p class="sx-fv-en">IN-HOUSE NEWSLETTER OF MEDIA BRAIN</p><h1 class="sx-fv-logo"><b>MB</b><span>STORY</span></h1><p class="sx-fv-catch">人を大切にする会社の、<br>毎日の物語。</p><p class="sx-fv-lead">社員の声、代表の考え、日々の取り組み。メディアブレインの社内報を、Webで読めるようにしました。</p><a class="sx-btn" href="story/issue-${latest.id}.html">最新号 ${latest.label} を読む</a></div></div>
<div class="sx-mq" aria-label="最新の記事"><div class="sx-mq-t">${titles}${titles.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ')}</div></div>
${dbook((id) => `../story/issue-${id}.html`)}
${sec('CATEGORY', 'カテゴリから読む', `<div class="sx-cats">${cats.map((c) => `<a href="story/category-${c.slug}.html"><img src="${c.arts[0].eye}" alt="" loading="lazy"><span><small>${c.en}</small><b>${esc(c.name)}</b><em>${c.arts.length}本</em></span></a>`).join('')}</div>`)}
${sec('LATEST', '最新の記事', `<div class="sx-grid">${nlArts.slice(0, 13).map((a, i) => card(a, i === 0)).join('')}</div>`)}
${sec('BACK NUMBER', 'バックナンバー', `<div class="sx-back">${issues.map((is) => `<a href="story/issue-${is.id}.html"><img src="${cimg(is.id)}" alt="MB STORY ${is.label} 表紙" loading="lazy"><b>${is.label}</b>${is.theme ? `<small>${esc(is.theme)}</small>` : ''}</a>`).join('')}</div><p class="sx-more"><a href="${NEWSLETTER}">デジタルブック（紙面）で読む →</a></p>`, 'backnumber')}`);

  const ccard = (it) => `<a class="sx-card" href="${it.href}"><div class="im"><img src="${it.eye}" alt="" loading="lazy"></div><div class="tx"><small><b>${esc(it.label)}</b></small><h3>${esc(it.title)}</h3>${it.lead ? `<p>${esc(it.lead)}</p>` : ''}</div></a>`;

  // ---- カテゴリ ----
  cats.forEach((c) => spage(`story/category-${c.slug}.html`, `${c.name}｜MB STORY`, esc(`メディアブレインの社内報「MB STORY」の「${c.name}」の記事一覧。`), c.slug, `
<div class="sx-ph"><div class="sx-in"><p class="sx-crumb"><a href="story/index.html">MB STORY</a> / ${esc(c.name)}</p><p class="sx-ph-en">${c.en}</p><h1>${esc(c.name)}</h1><p>${c.arts.length}本の記事</p></div></div>
<section class="sx-sec"><div class="sx-in"><div class="sx-grid">${c.arts.map((a) => card(a)).join('')}</div>
<div class="sx-chips">${cats.map((x) => `<a href="story/category-${x.slug}.html"${x === c ? ' class="on"' : ''}>${esc(x.name)}</a>`).join('')}</div></div></section>`));

  // ---- 号ごとのページ ----
  issues.forEach((is, i) => {
    const pages = is.pages || [1, 2, 3, 4, 5, 6].filter((n) => existsSync(join(OUT, 'assets/story', `${is.id}-p${n}.jpg`)));
    const arts = nlArts.filter((a) => a.issue.id === is.id);
    spage(`story/issue-${is.id}.html`, `${is.label}｜MB STORY`, esc(`メディアブレインの社内報「MB STORY」${is.label}。${is.articles.map((a) => a.title).join('／')}`).slice(0, 120), 'back', `
<div class="sx-ph sx-ph-issue"><div class="sx-in"><img src="${cimg(is.id)}" alt="${is.label} 表紙"><div><p class="sx-crumb"><a href="story/index.html">MB STORY</a> / ${is.label}</p><p class="sx-ph-en">BACK NUMBER</p><h1>${is.label}</h1>${is.theme ? `<p>${esc(is.theme)}</p>` : ''}</div></div></div>
<section class="sx-sec"><div class="sx-in"><h2 class="sx-h"><span>CONTENTS</span>この号の記事</h2><div class="sx-grid">${arts.map((a) => card(a)).join('')}</div></div></section>
<section class="sx-sec sx-soft"><div class="sx-in"><h2 class="sx-h"><span>PAGES</span>紙面で読む</h2><div class="sx-pages">${pages.map((n) => `<a href="${pimg(is.id, n)}" target="_blank" rel="noopener"><img src="${pimg(is.id, n)}" alt="${is.label} ${n}ページ" loading="lazy"><small>P.${n}</small></a>`).join('')}</div>
<nav class="sx-pnav" aria-label="前後の号">${issues[i + 1] ? `<a href="story/issue-${issues[i + 1].id}.html">← ${issues[i + 1].label}</a>` : '<span></span>'}<a href="story/index.html">MB STORY トップへ</a>${issues[i - 1] ? `<a href="story/issue-${issues[i - 1].id}.html">${issues[i - 1].label} →</a>` : '<span></span>'}</nav></div></section>`);
  });

  // ---- 記事 ----（写真＋本文。紙面の写真を本文の段落の間に入れる）
  nlAll.forEach((a) => {
    const blocks = md(a.body).split('\n');
    const ph = a.photos.slice(0, 6);
    const step = Math.max(2, Math.floor(blocks.length / (ph.length + 1)));
    const out = []; let k = 0;
    let n = 0;
    blocks.forEach((b, j) => { out.push(b); n++; if (k < ph.length && n >= step && /^<(p|ul|div)/.test(b) && j < blocks.length - 1) { n = 0; out.push(`<figure class="sx-fig"><img src="${ph[k++]}" alt="${esc(a.title)}の写真" loading="lazy"></figure>`); } });
    while (k < ph.length) out.push(`<figure class="sx-fig"><img src="${ph[k++]}" alt="${esc(a.title)}の写真" loading="lazy"></figure>`);
    const sib = nlArts.filter((s) => s.issue.id === a.issue.id && s.slug !== a.slug);
    const same = catOf(a.cat).arts.filter((s) => s.slug !== a.slug && s.issue.id !== a.issue.id).slice(0, 3);
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, datePublished: a.date, image: SITE + a.eye, url: `${SITE}story/${a.slug}.html`, isPartOf: { '@type': 'PublicationIssue', name: `MB STORY ${a.issue.label}` }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン' } });
    spage(`story/${a.slug}.html`, `${a.title}｜MB STORY`, esc(a.lead || a.title), catOf(a.cat).slug, `
<article class="sx-art"><div class="sx-art-hd"><div class="sx-in">
<p class="sx-crumb"><a href="story/index.html">MB STORY</a> / <a href="story/category-${catOf(a.cat).slug}.html">${esc(a.cat)}</a></p>
<p class="sx-art-meta"><a href="story/category-${catOf(a.cat).slug}.html">${esc(a.cat)}</a><a href="story/issue-${a.issue.id}.html">${a.issue.label}</a></p>
<h1>${esc(a.title)}</h1>${a.lead ? `<p class="sx-art-lead">${esc(a.lead)}</p>` : ''}</div>
<figure class="sx-eye"><img src="${a.eye}" alt="${esc(a.title)}"></figure></div>
<div class="sx-in"><div class="post sx-body">
${out.join('\n')}
</div>
<p class="sx-src">出典：MB STORY ${a.issue.label} P.${a.page || 1}（<a href="${pimg(a.issue.id, a.page || 1)}" target="_blank" rel="noopener">紙面で読む</a>）</p></div></article>
${(() => { const nr = nextReads(`story/${a.slug}.html`); return nr.items.length ? sec('NEXT', '次に読む', `<div class="sx-grid">${nr.items.map(ccard).join('')}</div><p class="sx-more"><a href="starlight/${nr.corner.key}.html">MB STARLIGHT「${esc(nr.corner.name)}」の記事一覧 →</a></p>`) : ''; })()}
${sib.length ? sec('IN THIS ISSUE', `${a.issue.label}の記事`, `<div class="sx-grid">${sib.map((s) => card(s)).join('')}</div>`) : ''}
${same.length ? sec('MORE', `ほかの「${esc(a.cat)}」の記事`, `<div class="sx-grid">${same.map((s) => card(s)).join('')}</div>`) : ''}
<script type="application/ld+json">${ld}</script>`);
  });
  // ---------- mbstory/（MB STORY の新デザイン。以前の MB STARLIGHT v3 のテイスト＝クリーム地・黒インク・太い英字と日本語。CSS は ms-。2026-10-12 黒田さん指示）----------
  // 中身は上の story/ と同じデータ（issues・nlArts・cats）。記事本文・写真は既存のものだけ。旧 story/ はそのまま残す
  {
    const MD = 'mbstory';
    const pad2 = (n) => String(n).padStart(2, '0');
    const vol = (is) => ((is.label.match(/Vol\.(\d+)/) || [])[1] || '');
    const msLogo = () => `<a class="ms-logo" href="${MD}/index.html" aria-label="MB STORY トップ"><b>MB</b><span>STOR<em>Y</em></span></a>`;
    const msHead = (cur) => `<header class="ms-hd"><div class="ms-in">${msLogo()}
<nav class="ms-nav" aria-label="MB STORY"><a href="${MD}/index.html"${cur === 'top' ? ' class="on" aria-current="page"' : ''}>TOP</a>${cats.slice(0, 5).map((c) => `<a href="${MD}/category-${c.slug}.html"${cur === c.slug ? ' class="on" aria-current="page"' : ''}>${esc(c.name)}</a>`).join('')}<a href="${MD}/index.html#backnumber"${cur === 'back' ? ' class="on"' : ''}>バックナンバー</a></nav>
<a class="ms-corp" href="index.html">メディアブレイン ↗</a></div></header>`;
    const msFoot = `<footer class="ms-ft"><div class="ms-in">
<div class="ms-ft-g"><div>${msLogo()}<p>あなたとつくる、いまとミライ。<br>株式会社メディアブレインの社内報「MB STORY」のWeb版です。</p></div>
<div><h4>CATEGORY</h4><ul>${cats.map((c, k) => `<li><a href="${MD}/category-${c.slug}.html"><small>${pad2(k + 1)}</small>${esc(c.name)}</a></li>`).join('')}</ul></div>
<div><h4>BACK NUMBER</h4><ul>${issues.map((is) => `<li><a href="${MD}/issue-${is.id}.html">${is.label}</a></li>`).join('')}</ul></div>
<div><h4>LINKS</h4><ul><li><a href="${NEWSLETTER}">デジタルブック（紙面）で読む</a></li><li><a href="newsletter-service.html">社内報制作サービス</a></li><li><a href="recruit.html">採用情報</a></li><li><a href="jindo.html">代表のブログ「人道」</a></li><li><a href="index.html">メディアブレイン公式サイト</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li></ul></div></div>
<p class="ms-ft-big" aria-hidden="true">STORY</p>
<p class="ms-copy">© Media Brain Inc. MB STORY</p></div></footer>`;
    const MSFONT = '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" rel="stylesheet"><script>matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.add("ms-js")</script>';
    const mpage = (file, title, desc, cur, body) => {
      const hid = NL_HIDE.has(file.split('/').pop().replace('.html', '')); // 一覧に出さない記事は noindex（検索・サイトマップからも外れる）
      if (!hid) sitemap.push(file);
      let html = head(title, desc, '', ' class="ms"', file, hid).replace('</head>', MSFONT + '</head>') + msHead(cur) + `<main class="ms-main">${body}</main>` + msFoot + '<script src="assets/ms.js" defer></script></body></html>';
      html = html.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/|\.\.\/)/g, '$1../').replace(/url\((?!['"]?(?:[a-z]+:|\/))/g, 'url(../');
      mkdirSync(join(OUT, MD), { recursive: true });
      writeFileSync(join(OUT, file), html);
    };
    // 飾り: 波線・ギザギザの丸バッジ・矢印の範囲表示・傾いた文字・流れる帯（2026-10-14 黒田さん指示で落ち着いたトーンに: 波線はトップ FV だけ・バッジは回さない・傾きなし）
    const wave = (w = 240) => `<svg class="ms-wave" viewBox="0 0 ${w} 16" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 8${' q10 -7 20 0 q10 7 20 0'.repeat(Math.ceil(w / 40))}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
    const BURST = (() => { const n = 18, R = 44; const p = Array.from({ length: n }, (_, i) => [50 + R * Math.cos((i / n) * 2 * Math.PI), 50 + R * Math.sin((i / n) * 2 * Math.PI)].map((v) => v.toFixed(2)).join(' ')); return `M${p[0]}${p.map((_, i) => ` A8 8 0 0 1 ${p[(i + 1) % n]}`).join('')}Z`; })();
    const burst = (txt, cls = '') => `<div class="ms-burst${cls}" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${BURST}"/></svg><span>${txt}</span></div>`;
    const range = (a, b, u) => `<p class="ms-range"><b>${a}</b><i aria-hidden="true">→</i><b>${b}</b>${u ? `<small>${u}</small>` : ''}</p>`;
    const tilt = (s) => [...s].map((ch) => `<i>${ch}</i>`).join('');
    const vtx = (s) => esc(s).replace(/(\d+)/g, '<span class="tcy">$1</span>');
    const volRange = vol(issues[issues.length - 1]) && vol(latest) ? range(`Vol.${vol(issues[issues.length - 1])}`, `Vol.${vol(latest)}`, 'BACK NUMBER') : '';
    const mq = `<div class="ms-mq" aria-label="最新の記事"><div>${[0, 1].map((r) => `<span${r ? ' aria-hidden="true"' : ''}>${nlArts.slice(0, 12).map((a) => `<a href="${MD}/${a.slug}.html"${r ? ' tabindex="-1"' : ''}><b>${esc(a.cat)}</b>${esc(a.title)}</a><i>✦</i>`).join('')}</span>`).join('')}</div></div>`;
    const acard = (a, k) => `<a class="ms-art" href="${MD}/${a.slug}.html"><div class="im"><img src="${a.eye}" alt="" loading="lazy">${k !== undefined ? `<b>${pad2(k + 1)}</b>` : ''}</div><div class="tx"><small><em>${esc(a.cat)}</em>${a.issue.label}</small><h3>${esc(a.title)}</h3></div></a>`;
    const sec = (en, ja, inner, cls = '', id = '') => `<section class="ms-sec${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="ms-in"><h2 class="ms-h"><span>${en}</span>${ja}</h2>${inner}</div></section>`;
    const catCards = (list) => `<div class="ms-cats">${list.map((c) => { const k = cats.indexOf(c); return `<a class="ms-cc" href="${MD}/category-${c.slug}.html"><div class="ms-cc-top"><b class="no">${pad2(k + 1)}</b><span class="br">[ ${c.en || 'STORY'} ]</span></div>
<div class="ms-cc-fig"><div class="arch"><img src="${c.arts[0].eye}" alt="" loading="lazy"></div><p class="vt" aria-hidden="true">${vtx(c.name)}</p></div>
<div class="tx"><p class="en">${c.en || 'STORY'}<br>MB STORY</p><h3>${esc(c.name)}</h3><div class="ms-cc-meta"><span class="ms-pill">${c.arts.length}本の記事</span></div><i>記事を見る →</i></div></a>`; }).join('')}</div>`;
    const backs = `<div class="ms-back">${issues.map((is) => `<a href="${MD}/issue-${is.id}.html"><div class="im"><img src="${cimg(is.id)}" alt="MB STORY ${is.label} 表紙" loading="lazy"></div><span class="ms-pill">${vol(is) ? `Vol.${vol(is)}` : 'ISSUE'}</span><b>${is.label}</b>${is.theme ? `<small>${esc(is.theme)}</small>` : ''}</a>`).join('')}</div>`;
    // トップの FV（2026-10-14 黒田さん指示: 旧 story/ の写真の量と熱量 × mbstory のクリーム地・太い英字・遊び心の中間）
    //   上下に社内報の切り抜き写真（カラー）が流れる帯、中央に題字 MB STORY と最新号の表紙。写真は表示が元の幅・高さの1.25倍以内のものだけ使う
    const BH = 112; // 帯の写真の高さ（PC）。スマホは 96px
    const beltPh = (src) => { const d = imgDim(src); if (!d[0]) return null; const r = Math.min(1.6, Math.max(0.8, d[0] / d[1])); const w = Math.round(BH * r); return Math.max(w / d[0], BH / d[1]) <= 1.25 ? { src, r: r.toFixed(3) } : null; };
    const big = (src) => { const d = imgDim(src); return d[0] >= 300 && d[1] >= 240; };
    const latestCr = issueCrops(latest.id).filter(big).filter((src) => !hidPg.some((p) => src.includes(p)));
    const fvPh = [latestCr[0], OF(4, 800)].filter(Boolean); // 2枚目は社内の写真（2026-10-14）
    // 帯: 社内報の切り抜き3枚ごとに社内の写真（assets/office-2026/）を1枚混ぜる（2026-10-14 黒田さん）
    const ofBelt = [2, 9, 6, 10, 8, 3, 7, 5, 1].map((n) => beltPh(OF(n, 800))).filter(Boolean);
    const beltAll = heroPh.filter((s) => !fvPh.includes(s)).map(beltPh).filter(Boolean).slice(0, 27).flatMap((p, i) => (i % 3 === 2 && ofBelt[(i - 2) / 3] ? [p, ofBelt[(i - 2) / 3]] : [p]));
    const beltA = beltAll.filter((_, i) => i % 2 === 0), beltB = beltAll.filter((_, i) => i % 2 === 1).reverse();
    const belt = (list, cls) => `<div class="ms-belt ${cls}" aria-hidden="true"><div>${[0, 1].map((r) => list.map((p, i) => `<span style="--r:${p.r}"><img src="${p.src}" alt=""${r || i > 9 ? ' loading="lazy"' : ''}></span>`).join('')).join('')}</div></div>`;
    const cvD = imgDim(cimg(latest.id));
    const FV = heroPh.slice(0, 12); // コーポレートトップの入口（MS_INFO）で使う写真。以前と同じ

    // ---- トップ ----
    mpage(`${MD}/index.html`, 'MB STORY｜メディアブレインの社内報Web版', '社員の声、代表の考え、日々の取り組み。株式会社メディアブレインの社内報「MB STORY」を、写真と記事で読めるWebメディアにしました。', 'top', `
<section class="ms-fv ms-fv2">${belt(beltA, 'a')}
<div class="ms-in ms-fv2-g"><div class="ms-fv-c"><p class="ms-kick"><span>IN-HOUSE NEWSLETTER</span>by MEDIA BRAIN</p>
<h1 class="ms-big" aria-label="MB STORY"><span class="mb">MB</span><span class="ln">${tilt('STORY')}</span></h1>
${wave(280)}
<p class="ms-catch">人を大切にする会社の、<br>毎日の物語。</p>
<p class="ms-lead">社員の声、代表の考え、日々の取り組み。メディアブレインの社内報を、Webで読めるようにしました。</p>
<p class="ms-btns"><a class="ms-btn red" href="${MD}/issue-${latest.id}.html">最新号 ${latest.label} を読む</a><a class="ms-btn ghost" href="${MD}/index.html#backnumber">バックナンバー</a></p></div>
<div class="ms-fv2-v">${fvPh.map((s, i) => `<span class="ph p${i + 1}" aria-hidden="true"><img src="${s}" alt=""></span>`).join('')}
<a class="ms-fv2-cv" href="${MD}/issue-${latest.id}.html"><img src="${cimg(latest.id)}" alt="MB STORY ${latest.label} 表紙"${cvD[0] ? ` width="${cvD[0]}" height="${cvD[1]}"` : ''}><span class="ms-pill red">LATEST ISSUE</span></a>
${burst(`NEW<em>${vol(latest) ? 'Vol.' + vol(latest) : 'ISSUE'}</em>`, ' ms-fv2-b')}</div></div>
${belt(beltB, 'b')}</section>
${mq}
${dbook((id) => `../${MD}/issue-${id}.html`)}
${sec('CATEGORY', 'カテゴリから読む', catCards(cats))}
${sec('LATEST', '最新の記事', `<div class="ms-arts">${nlArts.slice(0, 12).map(acard).join('')}</div>`, 'ms-soft')}
${sec('BACK NUMBER', 'バックナンバー', `${volRange}${backs}<p class="ms-btns"><a class="ms-btn ghost" href="${NEWSLETTER}">デジタルブック（紙面）で読む →</a></p>`, '', 'backnumber')}
<section class="ms-sec ms-about"><div class="ms-in ms-ab-g"><div><h2 class="ms-h"><span>ABOUT</span>MB STORY について</h2><p class="ms-vt2" aria-hidden="true">あなたとつくる、いまとミライ</p></div>
<div><p class="ms-ab-big">社員の声、代表の考え、日々の取り組み。メディアブレインの社内報を、Webで読めるようにしました。</p><p>この社内報は、メディアブレインが自社でつくっています。御社の社内報づくりもお手伝いします。</p><p class="ms-btns"><a class="ms-btn red" href="newsletter-service.html">社内報制作サービスを見る</a><a class="ms-btn ghost" href="recruit.html">メディアブレインで働く</a></p></div></div></section>`);

    // ---- カテゴリ ----
    cats.forEach((c, k) => mpage(`${MD}/category-${c.slug}.html`, `${c.name}｜MB STORY`, esc(`メディアブレインの社内報「MB STORY」の「${c.name}」の記事一覧。`), c.slug, `
<section class="ms-fv ms-fv-sm"><div class="ms-in"><p class="ms-crumb"><a href="${MD}/index.html">MB STORY</a> / ${esc(c.name)}</p>
<div class="ms-ch"><b class="no">${tilt(pad2(k + 1))}</b><div class="ms-ch-tx"><p class="ms-kick"><span>CATEGORY</span>${c.en || 'STORY'}</p><h1>${esc(c.name)}</h1><div class="ms-ch-meta"><span class="ms-pill red">${c.arts.length}本の記事</span></div></div>
${burst(`${c.arts.length}<small>ARTICLES</small>`, ' ms-ch-b')}</div></div></section>
${mq}
${sec('ARTICLES', '記事一覧', `<div class="ms-arts">${c.arts.map(acard).join('')}</div>`)}
${sec('OTHER CATEGORIES', 'ほかのカテゴリ', `<div class="ms-ot">${cats.filter((x) => x !== c).map((x) => `<a href="${MD}/category-${x.slug}.html"><b>${pad2(cats.indexOf(x) + 1)}</b><span><small>${x.en || 'STORY'}</small>${esc(x.name)}</span></a>`).join('')}</div>`, 'ms-soft')}`));

    // ---- 号（バックナンバー） ----
    issues.forEach((is, i) => {
      const pages = is.pages || [1, 2, 3, 4, 5, 6].filter((n) => existsSync(join(OUT, 'assets/story', `${is.id}-p${n}.jpg`)));
      const arts = nlArts.filter((a) => a.issue.id === is.id);
      mpage(`${MD}/issue-${is.id}.html`, `${is.label}｜MB STORY`, esc(`メディアブレインの社内報「MB STORY」${is.label}。${is.articles.map((a) => a.title).join('／')}`).slice(0, 120), 'back', `
<section class="ms-fv ms-fv-sm"><div class="ms-in"><p class="ms-crumb"><a href="${MD}/index.html">MB STORY</a> / <a href="${MD}/index.html#backnumber">バックナンバー</a> / ${is.label}</p>
<div class="ms-is"><div class="ms-is-cv"><img src="${cimg(is.id)}" alt="${is.label} 表紙"></div><div class="ms-ch-tx"><p class="ms-kick"><span>BACK NUMBER</span>${vol(is) ? `Vol.${vol(is)}` : ''}</p><h1>${is.label}</h1>${is.theme ? `<p class="ms-lead">${esc(is.theme)}</p>` : ''}<div class="ms-ch-meta"><span class="ms-pill red">${arts.length}本の記事</span><span class="ms-pill">${pages.length}ページ</span></div></div>
${burst(vol(is) ? `VOL.<br>${vol(is)}` : 'ISSUE', ' ms-ch-b')}</div></div></section>
${mq}
${sec('CONTENTS', 'この号の記事', `<div class="ms-arts">${arts.map(acard).join('')}</div>`)}
${sec('PAGES', '紙面で読む', `<div class="ms-pages">${pages.map((n) => `<a href="${pimg(is.id, n)}" target="_blank" rel="noopener"><img src="${pimg(is.id, n)}" alt="${is.label} ${n}ページ" loading="lazy"><small>P.${n}</small></a>`).join('')}</div>
<nav class="ms-pnav" aria-label="前後の号">${issues[i + 1] ? `<a href="${MD}/issue-${issues[i + 1].id}.html">← ${issues[i + 1].label}</a>` : '<span></span>'}<a href="${MD}/index.html">MB STORY トップへ</a>${issues[i - 1] ? `<a href="${MD}/issue-${issues[i - 1].id}.html">${issues[i - 1].label} →</a>` : '<span></span>'}</nav>`, 'ms-soft')}`);
    });

    // ---- 記事 ----（写真＋本文。紙面の写真を本文の段落の間に入れる。上の story/ と同じ組み方）
    // 写真は紙面の切り抜きで小さいものが多い。元の画素数の約1.25倍を表示の上限にする（--mw）。引き伸ばして粗く見せない（2026-10-13 黒田さん指示）
    //   大（幅600px以上）＝本文幅で1枚 ／ 中（380〜599px）＝本文の横に回り込み（左右交互） ／ 小（380px未満）＝2枚（260px未満は3枚）を並べる（1枚だけなら回り込み）
    const mw = (d) => (d[0] ? Math.round(d[0] * 1.25) : 1200);
    const fig = (src, d, cls, alt) => `<figure class="ms-fig ${cls}" style="--mw:${mw(d)}px"><img src="${src}" alt="${alt}" width="${d[0]}" height="${d[1]}" loading="lazy"></figure>`;
    nlAll.forEach((a) => {
      const blocks = md(a.body).split('\n');
      const alt = `${esc(a.title)}の写真`;
      const ph = a.photos.slice(0, 6).map((src) => ({ src, d: imgDim(src) }));
      const units = []; let side = 0;
      for (let i = 0; i < ph.length;) {
        const p = ph[i];
        if (p.d[0] >= 600) { units.push({ f: false, h: fig(p.src, p.d, 'ms-ph-l', alt) }); i++; continue; }
        if (p.d[0] >= 380) { units.push({ f: true, h: fig(p.src, p.d, `ms-ph-m ${side++ % 2 ? 'fl' : 'fr'}`, alt) }); i++; continue; }
        const g = []; const max = p.d[0] < 260 ? 3 : 2; while (i < ph.length && ph[i].d[0] < 380 && g.length < max) g.push(ph[i++]);
        if (g.length === 1) units.push({ f: true, h: fig(g[0].src, g[0].d, `ms-ph-s ${side++ % 2 ? 'fl' : 'fr'}`, alt) });
        else units.push({ f: false, h: `<div class="ms-phg n${g.length}">${g.map((x) => fig(x.src, x.d, 'ms-ph-s', alt)).join('')}</div>` });
      }
      // 回り込みの写真は段落の前に、それ以外は段落の後に入れる
      const step = Math.max(2, Math.floor(blocks.length / (units.length + 1)));
      const out = []; let k = 0; let n = 0;
      blocks.forEach((b, j) => {
        const ok = /^<(p|ul|div)/.test(b) && j < blocks.length - 1;
        if (k < units.length && units[k].f && n + 1 >= step && /^<p/.test(b) && j < blocks.length - 1) { n = 0; out.push(units[k++].h); }
        out.push(b); n++;
        if (k < units.length && !units[k].f && n >= step && ok) { n = 0; out.push(units[k++].h); }
      });
      while (k < units.length) out.push(units[k++].h.replace(/ (fl|fr)"/, '"'));
      const eyeD = imgDim(a.eye); const eyeL = eyeD[0] >= 600;
      const c = catOf(a.cat);
      const sib = nlArts.filter((s) => s.issue.id === a.issue.id && s.slug !== a.slug);
      const same = c.arts.filter((s) => s.slug !== a.slug && s.issue.id !== a.issue.id).slice(0, 4);
      mpage(`${MD}/${a.slug}.html`, `${a.title}｜MB STORY`, esc(a.lead || a.title), c.slug, `
<article class="ms-art-pg"><section class="ms-fv ms-fv-sm ms-art-hd"><div class="ms-in">
<p class="ms-crumb"><a href="${MD}/index.html">MB STORY</a> / <a href="${MD}/category-${c.slug}.html">${esc(a.cat)}</a></p>
<p class="ms-kick"><a href="${MD}/category-${c.slug}.html"><span>${esc(a.cat)}</span></a><a href="${MD}/issue-${a.issue.id}.html">${a.issue.label}</a></p>
<div class="ms-art-top${eyeL ? '' : ' side'}"><div class="ms-art-tx"><h1>${esc(a.title)}</h1>${a.lead ? `<p class="ms-art-lead">${esc(a.lead)}</p>` : ''}</div>
<figure class="ms-eye" style="--mw:${mw(eyeD)}px"><img src="${a.eye}" alt="${esc(a.title)}" width="${eyeD[0]}" height="${eyeD[1]}"></figure></div></div></section>
<div class="ms-in"><div class="post ms-body">
${out.join('\n')}
</div>
<p class="ms-src">出典：MB STORY ${a.issue.label} P.${a.page || 1}（<a href="${pimg(a.issue.id, a.page || 1)}" target="_blank" rel="noopener">紙面で読む</a>）</p></div></article>
${sib.length ? sec('IN THIS ISSUE', `${a.issue.label}の記事`, `<div class="ms-arts">${sib.map((s) => acard(s)).join('')}</div>`, 'ms-soft') : ''}
${same.length ? sec('MORE', `ほかの「${esc(a.cat)}」の記事`, `<div class="ms-arts">${same.map((s) => acard(s)).join('')}</div>`) : ''}`);
    });

    // コーポレートトップの入口（MB STORY 側の材料）
    MS_INFO = { latest: latest.label, cover: cimg(latest.id), photos: FV.slice(0, 3), count: nlArts.length, issues: issues.length, arts: nlArts.filter((a) => a.issue.id === latest.id).slice(0, 3).map((a) => ({ href: `${MD}/${a.slug}.html`, title: a.title, cat: a.cat })) };
  }
}

// ---------- starlight/（独立オウンドメディア「MB STARLIGHT」。独自のヘッダー・フッター。見た目は独自＝GROWTH PLUS+ と同じ例外。2026-10-12 黒田さん承認 v2） ----------
// 連載6本。A・B・C・E は取材前のため coming soon の枠だけ（架空の人物・発言は作らない）。D・F は既存ブログを振り分け（URL は blog/ のまま）
{
  const blogItem = (p) => ({ href: `blog/${p.slug}.html`, title: p.title, eye: p.thumb ? BA(p.thumb) : A('logo.png'), label: p.cat, lead: '', date: p.date });
  // ブログの振り分け。一覧にない新しい記事は、題名で 事務機器・印刷・オフィス・電話 → toolbox、それ以外 → ai-it
  const TOOLBOX = ['print-cost-check', 'office-trouble-prepare', 'free-pdf-tools'];
  const isTool = (p) => TOOLBOX.includes(p.slug) || /印刷|コピー|複合機|オフィス|電話|事務|PDF/.test(p.title);
  const live = blog.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
  const CONSULT = 'contact.html?kind=consult';
  SL_CORNERS = [
    { key: 'hikaru', no: '01', type: 'series', name: '山梨で光る10人', short: '光る10人', en: 'TEN WHO SHINE IN YAMANASHI', desc: '山梨で挑戦する人に会いに行く連載です。',
      points: ['山梨で新しいことに挑戦している人に、会いに行きます。', '毎回「あなたの“こうなりたい”は？」という10の質問と、インタビューでお話を聞きます。', '01から10まで、10人を順に紹介します。'],
      slots: 10, cta: ['contact.html', 'お問い合わせ', '連載についてのご感想・お問い合わせはこちらから。'], items: [] },
    { key: 'talk', no: '02', type: 'series', name: '社長と飲みながら', short: '社長と飲みながら', en: 'DRINKS WITH THE PRESIDENT', desc: 'メディアブレイン代表・黒田と、経営者やクリエイターの対談です。',
      points: ['代表・黒田が、経営者やクリエイターと飲みながら話します。', '仕事のこと、これからのことを、対談の形でお届けします。'],
      slots: 3, cta: ['book.html', '代表・黒田の著書を見る', '黒田の考え方は、著書でも紹介しています。'], items: [] },
    { key: 'naka', no: '03', type: 'series', name: 'MBの中の人', short: 'MBの中の人', en: 'INSIDE MEDIA BRAIN', desc: 'メディアブレインの社員が主役の連載です。',
      series: [['山梨に来た人', 'COME TO YAMANASHI', '県外から山梨に来て働く社員を紹介します。'], ['山梨の外で働く人', 'WORK OUTSIDE', '山梨の外で働く社員を紹介します。']],
      slots: 3, cta: [RU('entry'), 'エントリーする', 'メディアブレインで働くことに興味を持った方は、採用サイトからエントリーできます。'], items: [] },
    { key: 'ai-it', no: '04', type: 'pull', name: 'AI・ITのギモン', short: 'AI・ITのギモン', en: 'AI & IT QUESTIONS', desc: 'AI・IT・Web・セキュリティの、よくある疑問に答えます。',
      cta: [CONSULT, 'ITのことを相談する', 'パソコン・ネットワーク・ホームページ・セキュリティのことは、まとめてご相談ください。'], items: live.filter((p) => !isTool(p) && p.feature !== 'women').map(blogItem) },
    { key: 'food', no: '05', type: 'pull', name: '食と店づくり', short: '食と店づくり', en: 'FOOD & SHOPS', desc: '千与・marimo・キッチンカーの取り組みと、店を続ける工夫を紹介します。',
      points: ['メディアブレインの飲食事業（千与・marimo・キッチンカー）の取り組みを紹介します。', 'お店を続けていくための工夫を、現場の目線でお伝えします。'],
      slots: 3, cta: [CONSULT, '飲食店のことを相談する', '集客・予約・店づくりのことは、お気軽にご相談ください。'], items: [] },
    { key: 'toolbox', no: '06', type: 'pull', name: '仕事の道具箱', short: '仕事の道具箱', en: 'WORK TOOLBOX', desc: '印刷コスト・オフィス・電話など、総務の疑問に答えます。',
      cta: [CONSULT, 'オフィスのことを相談する', '複合機・電話・オフィス機器のことは、お気軽にご相談ください。'], items: live.filter(isTool).map(blogItem) },
  ];
  // MB STARLIGHT 独自の記事（data/starlight.mjs）。starlight/<key>-<slug>.html に生成し、連載の記事一覧に入れる
  const slArt = slPosts.map((p) => { const src = (p.src || []).map((x) => MS_ARTS[x]).filter(Boolean); return { ...p, srcArts: src, eyeImg: p.eye ? A(p.eye) : (src[0]?.eye || A('logo.png')), photos: src.flatMap((a) => [a.eye, ...(a.photos || [])]).filter(Boolean) }; });
  SL_CORNERS.forEach((c) => { const mine = slArt.filter((p) => p.key === c.key).sort((a, b) => b.date.localeCompare(a.date)); if (mine.length) c.items = [...mine.map((p) => ({ href: `starlight/${p.key}-${p.slug}.html`, title: p.title, eye: p.eyeImg, label: c.name, lead: p.lead, date: p.date })), ...c.items]; });
  const SLDESC = 'メディアブレインのオウンドメディア「MB STARLIGHT」。山梨で挑戦する人、社員、仕事に役立つAI・IT・オフィスの話を届けます。';
  const cHref = (c) => `starlight/${c.key}.html`;
  // 見た目 v4（2026-10-12）: 白黒の高コントラスト、細い罫線と見える格子、細身の英字＋太い日本語、角は立てる。赤 #DB1D16 は差し色だけ
  const pad = (n) => String(n).padStart(2, '0');
  const crop = (f) => A(`story/crop/${f}.jpg`);
  // 写真は社内報の切り抜き（MB STORY で使用済み）。飾りのコラージュなので名前は付けない
  const FVPH = ['202509-p2-1', '202604-p1-2', '202509-p3-1', '202602-p2-1', '202604-p2-1', '202512-p1-3', '202608-p3-1', '202603-p4-2', '202605-p6-1', '202510-p3-3', '202606-p1-4'];
  const NAKAPH = ['202610-p3-1', '202606-p5-1', '202604-p2-1']; // 退職する社員の写真（202605-p1-3・202605-p4-1）は使わない（2026-11-26 黒田さん指示）
  const BR = { hikaru: 'YAMANASHI', talk: 'TALK', naka: 'MEDIA BRAIN', food: 'FOOD & SHOPS' };
  const logo = (tag = 'a') => `<${tag} class="sl-logo"${tag === 'a' ? ' href="starlight/index.html" aria-label="MB STARLIGHT トップ"' : ''}><b>MB</b><span>STAR<em>LIGHT</em></span></${tag}>`;
  const slHead = (cur) => `<header class="sl-hd"><div class="sl-in">${logo()}
<nav class="sl-nav" aria-label="MB STARLIGHT の連載">${SL_CORNERS.map((c) => `<a href="${cHref(c)}"${c.key === cur ? ' class="on" aria-current="page"' : ''}><small>${c.no}</small>${esc(c.short)}</a>`).join('')}</nav>
<a class="sl-corp" href="index.html">メディアブレイン ↗</a></div></header>`;
  const slFoot = `<footer class="sl-ft"><div class="sl-in">
<div class="sl-ft-g"><div>${logo()}<p>山梨で挑戦する人と、はたらく人のための読みもの。<br>株式会社メディアブレインが運営しています。</p></div>
<div><h4>SERIES</h4><ul>${SL_CORNERS.map((c) => `<li><a href="${cHref(c)}"><small>${c.no}</small>${esc(c.name)}</a></li>`).join('')}</ul></div>
<div><h4>LINKS</h4><ul><li><a href="index.html">メディアブレイン公式サイト</a></li><li><a href="recruit.html">採用情報</a></li><li><a href="contact.html">お問い合わせ</a></li><li><a href="mbstory/index.html">社内報「MB STORY」</a></li><li><a href="jindo.html">代表のブログ「人道」</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li></ul></div></div>
<p class="sl-ft-big" aria-hidden="true">STARLIGHT</p>
<p class="sl-copy">© Media Brain Inc. MB STARLIGHT</p></div></footer>`;
  // v4（2026-10-12）: 白黒の高コントラスト・細い罫線・見える格子・細身の英字。動き（文字のデコード・FV題字のグリッチ・英字の帯・スクロール表示・写真ホバー）は assets/sl.js。動きを減らす設定では止める
  const SLFONT = '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..100,500..900&family=JetBrains+Mono:wght@500;700&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap" rel="stylesheet"><script>document.documentElement.classList.add("sl-js")</script>';
  const slpage = (file, title, desc, cur, body) => {
    sitemap.push(file);
    let html = head(title, desc, '', ' class="sl"', file).replace('</head>', SLFONT + '</head>') + slHead(cur) + `<main class="sl-main">${body}</main>` + slFoot + '<script src="assets/sl.js" defer></script></body></html>';
    html = html.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/|\.\.\/)/g, '$1../').replace(/url\((?!['"]?(?:[a-z]+:|\/))/g, 'url(../');
    mkdirSync(join(OUT, 'starlight'), { recursive: true });
    writeFileSync(join(OUT, file), html);
  };
  // 飾り: 角の立ったスタンプ・人のシルエット・矢印の範囲表示・流れる英字の帯
  const stamp = (txt, cls = '') => `<div class="sl-stamp${cls}" aria-hidden="true"><span>${txt}</span></div>`;
  const sil = '<svg class="sl-sil" viewBox="0 0 120 130" aria-hidden="true"><circle cx="60" cy="46" r="25"/><path d="M8 130c0-33 23-55 52-55s52 22 52 55z"/></svg>';
  const range = (a, b, u) => `<p class="sl-range"><b>${a}</b><i aria-hidden="true">→</i><b>${b}</b>${u ? `<small>${u}</small>` : ''}</p>`;
  const enLines = (s) => { const w = s.split(' '); const h = Math.ceil(w.length / 2); return `${w.slice(0, h).join(' ')}<br>${w.slice(h).join(' ')}`; };
  const vtx = (s) => esc(s).replace(/(\d+)/g, '<span class="tcy">$1</span>');
  const tilt = (s) => [...s].map((ch) => `<i>${ch}</i>`).join('');
  const mq = `<div class="sl-mq" aria-hidden="true"><div>${[0, 1].map(() => `<span>${['MB STARLIGHT', ...SL_CORNERS.map((c) => `<b>${c.no}</b>${esc(c.en)}`)].map((t) => `${t}<i>/</i>`).join('')}</span>`).join('')}</div></div>`;
  const tag = (c) => (c.items.length ? `<span class="sl-pill on">${c.items.length}本の記事</span>` : '<span class="sl-pill">COMING SOON</span>');
  const dots = (c) => `<ol class="sl-dots" aria-label="${c.slots}回の枠">${Array.from({ length: c.slots }, (_, i) => `<li>${pad(i + 1)}</li>`).join('')}</ol>`;
  const art = (i, k) => `<a class="sl-art" href="${i.href}"><div class="im"><img src="${i.eye}" alt="" loading="lazy"><b>${pad(k + 1)}</b></div><div class="tx"><small>${esc(i.label)}${i.date ? `<time datetime="${i.date}">${i.date.replace(/-/g, '.')}</time>` : ''}</small><h3>${esc(i.title)}</h3></div></a>`;
  const others = (cur) => `<section class="sl-sec sl-others"><div class="sl-in"><h2 class="sl-h"><span>OTHER SERIES</span>ほかの連載</h2><div class="sl-ot">${SL_CORNERS.filter((c) => c !== cur).map((c) => `<a href="${cHref(c)}"><b>${c.no}</b><span><small>${c.en}</small>${esc(c.name)}</span></a>`).join('')}</div></div></section>`;

  // ---- トップ ----
  const feat = SL_CORNERS.filter((c) => c.type === 'series');
  const pull = SL_CORNERS.filter((c) => c.type === 'pull');
  const latest = SL_CORNERS.flatMap((c) => c.items.map((i) => ({ ...i, label: c.name }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  slpage('starlight/index.html', 'MB STARLIGHT｜メディアブレインのオウンドメディア', SLDESC, '', `
<section class="sl-fv"><div class="sl-col" aria-hidden="true">${FVPH.map((f, i) => `<span class="p${i + 1}"><b><img src="${crop(f)}" alt=""${i > 7 ? ' loading="lazy"' : ''}></b></span>`).join('')}</div>
<div class="sl-in sl-fv-c"><p class="sl-kick"><span>OWNED MEDIA</span>BY MEDIA BRAIN</p>
<h1 class="sl-big" aria-label="MB STARLIGHT"><span class="mb">MB</span><span class="ln" aria-hidden="true">${tilt('STARLIGHT')}</span><span class="sl-tl" aria-hidden="true"></span></h1>
<p class="sl-catch">山梨で光る人と、<br>はたらくヒントを。</p>
${range('01', '06', 'SERIES')}
<p class="sl-lead">山梨で挑戦する人、メディアブレインの社員、仕事に役立つAI・IT・オフィスの話。メディアブレインがつくる読みものです。</p></div>
<p class="sl-vt" aria-hidden="true">山梨で挑戦する人と、はたらく人のための読みもの</p>
<div class="sl-scroll" aria-hidden="true"><span>SCROLL</span></div></section>
${mq}
<section class="sl-sec sl-series"><div class="sl-in"><h2 class="sl-h"><span>SERIES</span>人が主役の、3つの連載</h2>
<div class="sl-feat">${feat.map((c) => `<a class="sl-fc sl-fc-${c.key}" href="${cHref(c)}"><div class="sl-fc-top"><b class="no">${c.no}</b><span class="br">[ ${BR[c.key]} ]</span></div>
<div class="sl-fc-fig"><div class="arch">${c.key === 'naka' ? `<img src="${crop(NAKAPH[0])}" alt="" loading="lazy">` : sil}</div><p class="vt" aria-hidden="true">${vtx(c.name)}</p></div>
<div class="tx"><p class="en">${enLines(c.en)}</p><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><div class="sl-fc-meta">${tag(c)}${dots(c)}</div><i>連載を見る →</i></div><span class="ed" aria-hidden="true">MB STARLIGHT ${c.no}</span></a>`).join('')}</div></div></section>
<section class="sl-sec sl-pull"><div class="sl-in"><h2 class="sl-h"><span>FOR YOUR WORK</span>調べものはこちら</h2>
<div class="sl-pc">${pull.map((c) => `<a href="${cHref(c)}"><div class="sl-fc-top"><b class="no">${c.no}</b>${tag(c)}</div><small>${enLines(c.en)}</small><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><i>記事を見る →</i></a>`).join('')}</div></div></section>
${latest.length ? `<section class="sl-sec sl-new"><div class="sl-in"><h2 class="sl-h"><span>NEW</span>新しい記事</h2><div class="sl-arts">${latest.map(art).join('')}</div></div></section>` : ''}
<section class="sl-sec sl-about"><div class="sl-in sl-ab-g"><div><h2 class="sl-h"><span>ABOUT</span>MB STARLIGHT について</h2><p class="sl-vt2" aria-hidden="true">はたらく人の“こうなりたい”</p></div>
<div><p class="sl-ab-big">山梨で挑戦する人や、メディアブレインで働く人に会いに行き、一人ひとりの“こうなりたい”を記事にしていきます。</p><p>MB STARLIGHT は、株式会社メディアブレインのオウンドメディアです。仕事の中で出てくるAI・IT・オフィスの疑問にも答えます。</p><p class="sl-btns"><a class="sl-btn" href="index.html">メディアブレイン公式サイトへ</a><a class="sl-btn ghost" href="recruit.html">採用情報を見る</a></p></div></div></section>`);

  // ---- 連載ページ ----
  SL_CORNERS.forEach((c) => slpage(cHref(c), `${c.name}｜MB STARLIGHT`, esc(`メディアブレインのオウンドメディア「MB STARLIGHT」の連載「${c.name}」。${c.desc}`), c.key, `
<section class="sl-fv sl-fv-sm"><div class="sl-in"><p class="sl-crumb"><a href="starlight/index.html">MB STARLIGHT</a> / ${esc(c.name)}</p>
<div class="sl-ch"><b class="no">${tilt(c.no)}</b><div class="sl-ch-tx"><p class="sl-kick"><span>${c.type === 'series' ? 'SERIES' : 'FOR YOUR WORK'}</span>${c.en}</p><h1>${esc(c.name)}</h1><span class="sl-rule" aria-hidden="true"></span><p class="sl-lead">${esc(c.desc)}</p><div class="sl-ch-meta">${tag(c)}${c.slots ? range('01', pad(c.slots), 'LINEUP') : ''}</div></div>
${c.key === 'naka' ? `<div class="sl-ch-ph" aria-hidden="true">${NAKAPH.map((f) => `<span><img src="${crop(f)}" alt=""></span>`).join('')}</div>` : stamp(c.items.length ? `${c.items.length}<small>ARTICLES</small>` : 'COMING<br>SOON', ' sl-ch-b')}</div></div></section>
${mq}
${c.points ? `<section class="sl-sec"><div class="sl-in"><h2 class="sl-h"><span>CONCEPT</span>この連載について</h2><ol class="sl-pts">${c.points.map((p, k) => `<li><b>${pad(k + 1)}</b><p>${esc(p)}</p></li>`).join('')}</ol></div></section>` : ''}
${c.series ? `<section class="sl-sec"><div class="sl-in"><h2 class="sl-h"><span>TWO SERIES</span>2つのシリーズ</h2><div class="sl-ser">${c.series.map(([n, en, d], k) => `<div><b class="no">${pad(k + 1)}</b><small>${en}</small><h3>${esc(n)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>` : ''}
${c.items.length ? `<section class="sl-sec"><div class="sl-in"><h2 class="sl-h"><span>ARTICLES</span>記事一覧</h2><div class="sl-arts">${c.items.map(art).join('')}</div></div></section>` : ''}
${c.slots && !c.items.length ? `<section class="sl-sec sl-lineup"><div class="sl-in"><h2 class="sl-h"><span>LINEUP</span>${c.slots}回のラインナップ</h2><div class="sl-slots${c.slots > 3 ? ' many' : ''}">${Array.from({ length: c.slots }, (_, i) => `<div class="sl-slot"><div class="t"><b>${pad(i + 1)}</b><span>[ ${BR[c.key]} ]</span></div><div class="fig">${sil}</div><p class="cs">coming<br>soon</p><dl><dt>肩書き</dt><dd>準備中</dd><dt>名前</dt><dd>○○ ○○</dd></dl><span class="ed" aria-hidden="true">MB STARLIGHT ${c.no}</span></div>`).join('')}</div><p class="sl-note">取材の準備を進めています。公開までお待ちください。</p></div></section>` : ''}
${c.key === 'ai-it' ? `<section class="sl-sec"><div class="sl-in"><a class="sl-lab" href="sites/growth-lab/index.html"><small>GROWTH LAB</small><b>お店のデジタル活用は、まず Growth Lab のGoogleマップ（MEO）診断から。</b><span>Googleビジネスプロフィールを中心に、地図での表示や口コミを調べ、現状レポートにまとめてお渡しします。</span><i>Googleマップ（MEO）診断を申し込む ↗</i></a></div></section>` : ''}
<section class="sl-sec"><div class="sl-in"><div class="sl-cta"><p>${esc(c.cta[2])}</p><a class="sl-btn" href="${c.cta[0]}">${esc(c.cta[1])} →</a></div></div></section>
${others(c)}`));

  // ---- 記事ページ（data/starlight.mjs） ----
  slArt.forEach((p) => {
    const c = SL_CORNERS.find((x) => x.key === p.key);
    const file = `starlight/${p.key}-${p.slug}.html`;
    const sib = c.items.filter((i) => i.href !== file).slice(0, 3);
    const gal = p.photos.filter((f) => f !== p.eyeImg).slice(0, 4);
    const srcList = p.srcArts.map((a) => `<li><a href="mbstory/${a.slug}.html">${esc(a.title)}</a><small>MB STORY ${a.issue.label}</small></li>`).join('');
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: p.date, image: [SITE + p.eyeImg], mainEntityOfPage: SITE + file, author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン', logo: { '@type': 'ImageObject', url: `${SITE}assets/logo.png` } } });
    slpage(file, `${p.title}｜${c.name}｜MB STARLIGHT`, esc(p.lead.slice(0, 110)), c.key, `
<article class="sl-post"><div class="sl-fv sl-fv-sm sl-post-hd"><div class="sl-in"><p class="sl-crumb"><a href="starlight/index.html">MB STARLIGHT</a> / <a href="${cHref(c)}">${esc(c.name)}</a></p>
<p class="sl-kick"><span>${c.no}</span>${c.en}</p><h1>${esc(p.title)}</h1>${p.who ? `<p class="sl-who">${esc(p.who)}</p>` : ''}<p class="sl-post-meta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time></p></div></div>
<figure class="sl-post-eye"><img src="${p.eyeImg}" alt="" width="1200" height="800"></figure>
<div class="sl-in sl-post-g"><div class="sl-post-body"><p class="sl-post-lead">${esc(p.lead)}</p>${md(p.body, A)}
${gal.length ? `<div class="sl-post-gal">${gal.map((f) => `<span><img src="${f}" alt="" loading="lazy"></span>`).join('')}</div>` : ''}
${srcList ? `<aside class="sl-post-src"><h2>この記事のもとになった記事</h2><p>社内報「MB STORY」に掲載した記事をもとに、MB STARLIGHT 向けに再構成しました。</p><ul>${srcList}</ul></aside>` : ''}</div></div>
<section class="sl-sec"><div class="sl-in"><div class="sl-cta"><p>${esc(c.cta[2])}</p><a class="sl-btn" href="${c.cta[0]}">${esc(c.cta[1])} →</a></div></div></section>
${sib.length ? `<section class="sl-sec"><div class="sl-in"><h2 class="sl-h"><span>NEXT</span>「${esc(c.name)}」のほかの記事</h2><div class="sl-arts">${sib.map(art).join('')}</div></div></section>` : ''}
<script type="application/ld+json">${ld}</script></article>
${others(c)}`);
  });
}

// ---------- blog 記事の「次に読む」差し替え（同じ STARLIGHT 連載の別の記事。該当なしは出さない） ----------
for (const href of NEXT_PENDING) {
  const f = join(OUT, href); const nr = nextReads(href);
  const inner = nr.items.length ? `<section class="soft nextreads"><div class="wrap">${sh('MB STARLIGHT', `次に読む（${esc(nr.corner.name)}）`)}<div class="grid3">${nr.items.map((i) => `<a href="${i.href}" class="ncard"><div class="im"><img src="${i.eye}" alt="" loading="lazy"></div><div class="meta"><span class="ct">${esc(i.label)}</span></div><h3>${esc(i.title)}</h3></a>`).join('')}</div><p class="more-l"><a href="starlight/${nr.corner.key}.html">MB STARLIGHT「${esc(nr.corner.name)}」の記事一覧 →</a></p></div></section>` : '';
  const up = '../'.repeat(href.split('/').length - 1);
  writeFileSync(f, readFileSync(f, 'utf8').replace(`<!--NEXTREADS:${href}-->`, () => inner.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/|\.\.\/)/g, `$1${up}`)));
}

// ---------- MB STARLIGHT の帯（index＝小さなバナー、recruit＝MBの中の人、service・solutions＝AI・ITのギモン／仕事の道具箱） ----------
for (const file of STORY_PENDING) {
  const f = join(OUT, file); const up = '../'.repeat(file.split('/').length - 1);
  const html = readFileSync(f, 'utf8').replace(/<!--STORY:([^|]*)\|(\d+)\|([^|]*)\|([^>]*?)-->/g, (_, key, n, en, ja) => {
    const c = SL_CORNERS.find((x) => x.key === key);
    const bn = (href, title, text) => `<section class="story-band sl-bnw"><div class="wrap"><a class="sl-bn" href="${href}"><span class="sl-bn-k">MB STARLIGHT</span><b>${title}</b><span class="sl-bn-t">${text}</span><i>READ →</i></a></div></section>`;
    let out;
    if (key === '@media') {
      // コーポレートトップの入口: STARLIGHT と MB STORY を「開いた雑誌の見開き」で見せる（COMMUNIA・GROWTH LAB は外した。2026-11-26 黒田さん指示）
      const ms = MS_INFO;
      const slNew = SL_CORNERS.flatMap((x) => x.items.map((i) => ({ ...i, label: x.name }))).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 3);
      const slPh = ['202604-p1-2', '202602-p2-1', '202608-p3-1'].map((f) => `assets/story/crop/${f}.jpg`);
      const li = (arr) => arr.map((i) => `<li><a href="${i.href}"><small>${esc(i.label || i.cat || '')}</small>${esc(i.title)}</a></li>`).join('');
      out = `<section class="story-band mg"><div class="wrap">${sh('Our Media', 'メディアブレインの読みもの')}
<div class="mgs rv"><article class="mgs-p mgs-sl"><div class="mgs-run"><span>MB STARLIGHT</span><span>OWNED MEDIA</span></div>
<div class="mgs-ph" aria-hidden="true">${slPh.map((f) => `<span><img src="${f}" alt="" loading="lazy"></span>`).join('')}</div>
<h3 class="mgs-t"><a href="starlight/index.html">STAR<em>LIGHT</em></a></h3><p class="mgs-cp">山梨で光る人と、はたらくヒントを。<br>社員、挑戦する人、仕事に役立つAI・IT・オフィスの話。</p>
${slNew.length ? `<ul class="mgs-list">${li(slNew)}</ul>` : ''}<a class="mgs-go" href="starlight/index.html">STARLIGHT を読む →</a><span class="mgs-no" aria-hidden="true">P.01</span></article>
<article class="mgs-p mgs-ms"><div class="mgs-run"><span>IN-HOUSE NEWSLETTER</span><span>最新号 ${ms.latest}</span></div>
<div class="mgs-cv" aria-hidden="true"><img class="cv" src="${ms.cover}" alt="" loading="lazy">${ms.photos.slice(0, 2).map((f, i) => `<img class="c${i + 1}" src="${f}" alt="" loading="lazy">`).join('')}</div>
<h3 class="mgs-t"><a href="mbstory/index.html"><b>MB</b> STOR<em>Y</em></a></h3><p class="mgs-cp">人を大切にする会社の、毎日の物語。<br>毎月発行のデジタル社内報（${ms.issues}号・${ms.count}本の記事）。</p>
${ms.arts?.length ? `<ul class="mgs-list">${li(ms.arts)}</ul>` : ''}<a class="mgs-go" href="mbstory/index.html">MB STORY を読む →</a><span class="mgs-no" aria-hidden="true">P.02</span></article></div></div></section>`;
    } else if (!c) out = bn('starlight/index.html', '読みもの「MB STARLIGHT」', '山梨で挑戦する人、社員、仕事に役立つAI・IT・オフィスの話を届けます。');
    else if (!c.items.length) out = bn(`starlight/${c.key}.html`, `${c.no}　${esc(c.name)}`, `${esc(c.desc)}（準備中）`);
    else { const sc = storyCards(key, +n); out = `<section class="soft story-band"><div class="wrap">${sh(en, ja)}<div class="grid3">${sc.html}</div><p class="more-l"><a href="starlight/${key}.html">MB STARLIGHT「${esc(c.name)}」の記事一覧 →</a></p></div></section>`; }
    return out.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/|\.\.\/)/g, `$1${up}`);
  });
  writeFileSync(f, html);
}

// ---------- jindo.html + jindo/<slug>.html（人道: 代表・黒田の考え方。データは data/jindo.mjs） ----------
{
  const jp = jindo.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
  const jcats = [...new Set(jp.map((p) => p.cat))];
  const JD_WALL = (() => { const t = ["office-2026/office-11-800.webp","news/2025-09-youth-yell-1-1200.jpg","office-2026/office-2-800.webp","stock/consult-terrace.jpg","news/2025-04-sdgs-kids-1-1200.jpg","office-2026/office-4-800.webp","stock/handshake.jpg","news/2026-09-mb-story-2-1200.jpg","office-2026/office-3-800.webp","stock/sofa-docs.jpg","news/2026-08-saposute-lecture-1.jpg","office-2026/office-5-800.webp","stock/gp-deal-smile.jpg","news/2026-10-shikishima-jhs-lecture-1.jpg","office-2026/office-10-800.webp","stock/consult-outdoor.jpg","news/2026-03-marimo-cafe-dining-2-1200.jpg","stock/team-docs.jpg"]; const col = (k) => { const s = t.filter((_, i) => i % 4 === k); return `<div class="jd-col">${[...s, ...s].map((f) => `<img src="${A(f)}" alt="" loading="lazy" decoding="async">`).join('')}</div>`; }; return `<div class="jd-wall" aria-hidden="true">${[0, 1, 2, 3].map(col).join('')}</div>`; })(); // 人道トップの写真の壁（社員・お客様のおかげ）
  const jhero = (inner, ph) => `<div class="jd-hero${ph ? ' jd-hero-top' : ''}"><div class="wrap${ph ? ' jd-hg' : ''}">${ph ? `<div>${inner}<p class="jd-thx">たくさんの社員と、お客様に支えられて。</p></div><img class="jd-ph" src="${A('ceo-cut-a.webp')}" alt="株式会社メディアブレイン 代表取締役社長 黒田 啓彰" width="659" height="1400">` : inner}</div>${ph ? JD_WALL : ''}</div>`;
  const jcard = (p) => `<a href="jindo/${p.slug}.html" class="jd-item ncard rv" data-c="${esc(p.cat)}"><div class="meta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time><span class="ct">${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3><p>${esc(plain(p))}</p></a>`;
  page('jindo.html', '人道｜代表・黒田啓彰の考え方', 'メディアブレイン代表・黒田啓彰が、毎朝社員に送っている「気付き」をもとに、経営や仕事、人との向き合い方について綴るブログ「人道」。', jhero(`<div class="crumb"><a href="index.html">HOME</a> / 人道</div><div class="en-l">JINDO ／ 人道</div>
<h1 class="jd-catch">${JINDO_CATCH[0]}</h1><p class="jd-lead">${JINDO_CATCH[1]}</p><p class="jd-by">株式会社メディアブレイン 代表取締役社長　黒田 啓彰</p>`, true) + `
<section class="jd-why"><div class="wrap jd-why-g">
<div class="rv"><div class="en-l">WHY ／ なぜ、人道を公開するのか</div><h2>一度すべてを失った会社に、<br>できたこと。<br><span>だから、どの会社にもできる。</span></h2></div>
<div class="jd-why-t rv">
<p>10期続けて黒字だった会社が、ある時を境に崩れていきました。業績は落ち、銀行からの催促が続き、社員からの信頼は「マイナス200%」。追い打ちをかけるように病が見つかり、緊急入院しました。</p>
<p>「人生も、会社も、もう終わった」。そう思ったとき、ある人のひと言が、私の価値観を変えました。</p>
<p>そこから始めたのは、経営の立て直しではなく、<strong>「人」と向き合うこと</strong>でした。利益より先に、人を大切にする。社員を信じて任せ、休みを増やし、制度より先に文化を変える。遠回りに見えたその道の先に、週休3日でも成長を続ける会社がありました。2025年3月には「日本でいちばん大切にしたい会社」大賞 審査員特別賞をいただきました。</p>
<p>これは、特別な会社だからできたことではありません。どん底から立て直した私たちにできたのだから、どの会社にもできるはずです。</p>
<p class="jd-why-em">「人道」は、私が毎朝社員に送っている気付きを、社外の皆さまにもお届けするものです。<strong>人を大切にする経営を、一社でも多くの会社で実践していただきたい。</strong>そのために、うまくいったことも、つまずいたことも、包み隠さず書いていきます。</p>
<p class="jd-sign">黒田 啓彰</p></div></div></section>

<section class="band"><div class="wrap">
${sh('Principles', '人を大切にする経営の、3つの考え方')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>信頼は、つくり直せる。</h4><p>失った信頼は、言葉では戻りません。約束を守る、隠さない、先に動く。小さな行動の積み重ねだけが、社員・銀行・取引先との信頼をつくり直します。</p></div>
<div class="rv"><b>02</b><h4>制度ではなく、文化を変える。</h4><p>休みを増やしても、評価を変えても、それだけで職場は変わりません。何を大切にする会社なのかを言葉にし、毎日の行動で示し続けることで、文化が変わります。</p></div>
<div class="rv"><b>03</b><h4>人を大切にすると、業績はついてくる。</h4><p>気持ちの話ではありません。人が辞めず、育ち、自分から動く会社は、採用や教育のムダが減り、お客様への提案の質が上がります。人を大切にすることは、経営そのものです。</p></div></div></div></section>

<section id="articles"><div class="wrap">${sh('Articles', '日々の気付き')}
<p class="jd-total rv">これまでの気付き　<b>${jp.length}</b>件</p>
${(() => { const f = jp[0]; return `<a href="jindo/${f.slug}.html" class="jd-feat ncard rv" data-c="${esc(f.cat)}"><span class="jd-fk">LATEST ／ 最新の気付き</span><div class="meta"><time datetime="${f.date}">${f.date.replace(/-/g, '.')}</time><span class="ct">${esc(f.cat)}</span></div><h3>${esc(f.title)}</h3><p>${esc(plain(f))}</p><i>読む →</i></a>`; })()}
<div class="tabs jd-tabs">${['ALL', ...jcats].map((t, i) => `<button data-f="${esc(t)}"${i ? '' : ' class="on"'}>${esc(t)}<small>${t === 'ALL' ? jp.length : jp.filter((p) => p.cat === t).length}</small></button>`).join('')}</div>
${[...new Set(jp.slice(1).map((p) => p.date.slice(0, 7)))].map((m) => { const ps = jp.slice(1).filter((p) => p.date.startsWith(m)); return `<div class="jd-month"><h3 class="jd-mh"><b>${m.replace('-', '.')}</b><span>${+m.slice(0, 4)}年${+m.slice(5)}月</span><small>${ps.length}件</small></h3><div class="jd-list">${ps.map(jcard).join('')}</div></div>`; }).join('')}
<script>document.querySelector('.jd-tabs').addEventListener('click',()=>setTimeout(()=>document.querySelectorAll('.jd-month').forEach(g=>{g.hidden=![...g.querySelectorAll('.jd-item')].some(a=>!a.hidden)}),0))</script>
</div></section>
<section class="soft"><div class="wrap jd-bk">
<a class="rv" href="book.html"><img src="${A('book-cover.webp')}" alt="書籍『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』" loading="lazy"></a>
<div class="rv"><div class="en-l">BOOK ／ 著書</div><h2>人を大切にする経営の、<br>はじまりから今までを一冊に。</h2>
<p>『「人生」も「会社」も一度ぜんぶ失ったからズバ抜けて働きがいのある職場を作ってみた』（ダイヤモンド社）。倒産寸前からの信頼の再構築、週休3日の職場づくり、人を大切にすることが業績につながる理由を、失敗も含めて書きました。</p>
<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px"><a class="btn" href="book.html">書籍の詳細を見る →</a><a class="btn line" href="consulting.html">代表によるコンサルティング</a></div></div></div></section>
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>人を大切にする経営を、自社でも始めたい。そう思われた方は、まずはお気軽にご相談ください（お電話 ${TEL}）。</p><a class="btn" href="contact.html?kind=consult&amp;topic=brand">経営・組織づくりを相談する →</a><a class="btn line" href="inner-branding.html">インナーブランディング</a></div></div></section>`);
  jp.forEach((p, i) => {
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, url: `${SITE}jindo/${p.slug}.html`, author: { '@type': 'Person', name: '黒田 啓彰', jobTitle: '代表取締役社長' }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン' } });
    const nb = [jp[i + 1], jp[i - 1]];
    page(`jindo/${p.slug}.html`, `${p.title}｜人道`, esc(plain(p)), jhero(`<div class="crumb"><a href="index.html">HOME</a> / <a href="jindo.html">人道</a></div><div class="en-l">JINDO ／ 人道</div><h1 class="jd-title">${esc(p.title)}</h1>
<p class="bmeta"><time datetime="${p.date}">${p.date.replace(/-/g, '.')}</time><span>${esc(p.cat)}</span><span>黒田 啓彰</span></p>`) + `
${p.review ? todoBox(['この記事は書籍・経営理念の既存の文言をもとにした下書きです。黒田さんの確認後に公開します。']) : ''}
<section><div class="wrap"><article class="post">
${md(p.body)}
</article>
<div class="post-cta"><p>経営や組織づくりのご相談は、代表・黒田が直接お受けしています。</p><a class="btn" href="consulting.html">代表によるコンサルティング →</a><a class="btn line" href="book.html">著書を見る</a></div>
<nav class="pnav" aria-label="前後の記事">${nb[0] ? `<a href="jindo/${nb[0].slug}.html">← ${esc(nb[0].title)}</a>` : '<span></span>'}<a href="jindo.html">一覧へ</a>${nb[1] ? `<a href="jindo/${nb[1].slug}.html">${esc(nb[1].title)} →</a>` : '<span></span>'}</nav>
<script type="application/ld+json">${ld}</script></div></section>`);
  });
}

// ---------- privacy.html（個人情報の取扱い。文言は現行 media-b.com/privacy_policy/ のまま移設。2026-10-11 黒田さん承認） ----------
page('privacy.html', '個人情報の取扱いについて（プライバシーポリシー）', '株式会社メディアブレインの個人情報の取扱いについて（プライバシーポリシー）。', phero('Privacy Policy', '個人情報の取扱いについて', '') + `
<section><div class="wrap"><article class="post">
${md(`## 1：個人情報の取得
当社は個人情報を適法かつ公正な手段により収集致します。お客様に個人情報の提供をお願いする場合は、事前に収集の目的、利用の内容を開示した上で、当社の正当な事業の範囲内で、その目的の達成に必要な限度において、個人情報を収集致します。
## 2：個人情報の利用および共同利用
当社がお預かりした個人情報は、個人情報を頂いた方に承諾を得た範囲内で、また収集目的に沿った範囲内で利用致します。利用目的については、以下の「利用目的の範囲」の内、当社の正当な事業の範囲内でその目的の達成に必要な事項を利用目的と致します。
### 利用目的の範囲について
- 業務上のご連絡をする場合
- 当社が取り扱う商品及びサービスに関するご案内をする場合
- お客様からのお問い合せまたはご依頼等への対応をさせて頂く場合
- その他、お客様に事前にお知らせし、ご同意を頂いた目的の場合
### 上記目的以外の利用について
上記以外の目的で、お客様の個人情報を利用する必要が生じた場合には、法令により許される場合を除き、その利用について、お客様の同意を頂くものとします。
## 3：個人情報の第三者提供
当社は、お客様の同意なしに第三者へお客様の個人情報の提供は行いません。但し個人情報に適用される法律その他の規範により、当社が従うべき法令上の義務等の特別な事情がある場合は、この限りではありません。
## 4：個人情報の開示・修正等の手続
お客様からご提供頂いた個人情報に関して、照会、訂正、削除を要望される場合は、お問い合わせ先窓口までご請求ください。当該ご請求が当社の業務に著しい支障をきたす場合等を除き、お客様ご本人によるものであることが確認できた場合に限り、合理的な期間内に、お客様の個人情報を開示、訂正、削除致します。
## 5：個人情報の開示等に要する手数料
開示請求者（お客様ご本人と認められる方）に対し開示等に要する手数料のご負担をお願いする場合がありますが、その場合はあらかじめその旨を明らかにし、ご負担頂くことと致します。
## 6：ホームページの閲覧の記録（Cookie）について
当社のホームページでは、ご案内の参考にするため、画面の下に表示する確認で「同意する」を選んだ方に限り、閲覧したページ・日時・滞在時間・参照元を、Cookie（当社のドメインに保存する匿名の番号）を使って記録します。同意いただく前や同意いただけない場合、またブラウザで「トラッキングしない（GPC）」を設定している場合は記録しません。
- 記録は当社のサーバーにだけ保存し、広告会社など外部には送りません。
- アクセス元の IP アドレスは、法人のお客様の会社名を判別するためだけに一時的に使い、保存しません。
- お問い合わせ・資料請求などでお名前・メールアドレスをいただいた場合は、その前後の閲覧の記録と合わせて、上記「利用目的の範囲」で利用します。
- 同意は、このページの下の「閲覧記録の設定」から、いつでも取り消せます。取り消すと Cookie を削除し、以後は記録しません。
- 記録の開示・削除のご請求は、下記の窓口までご連絡ください。
## 個人情報の保護に関する法令・規範の遵守について
当社は、当社が保有する個人情報に関して適用される個人情報保護関連法令及び規範を遵守します。また本方針は、日本国の法律、その他規範により判断致します。本方針は、当社の個人情報の取り扱いに関しての基本的な方針を定めるものであり、当社は本方針に則って、個人情報保護法等の法令・規範に基づく個人情報の保護に努めます。
## 個人情報の安全管理措置について
当社は、個人情報への不正アクセス、個人情報の紛失、破壊、改ざん、漏えい等から保護し、正確性及び安全性を確保するために管理体制を整備し、適切な安全対策を実施致します。個人情報を取り扱う事務所内への部外者の立ち入りを制限し、当社の個人情報保護に関わる役員・職員等全員に対し教育啓発活動を実施するほか、管理責任者を置き個人情報の適切な管理に努めます。
## 継続的な改善について
当社は、個人情報保護への取組みについて、日本国の従うべき法令の変更、取り扱い方法、環境の変化に対応するため、継続的に見直し改善を実施致します。
## 個人情報取扱い窓口
株式会社メディアブレイン
〒400-0046 山梨県甲府市下石田2-14-8
TEL：055-268-2960　FAX：055-268-2961`)}
<p><a href="#" class="btn" data-ma-consent>閲覧記録の設定</a></p>
</article></div></section>`);

// ---------- news/<slug>.html ----------
newsList.forEach((p, i) => {
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, datePublished: p.date, image: [SITE + (p.thumb ? NA(p.thumb) : 'assets/logo.png?v=20261225')], mainEntityOfPage: `${SITE}news/${p.slug}.html`, author: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE }, publisher: { '@type': 'Organization', name: '株式会社メディアブレイン', logo: { '@type': 'ImageObject', url: `${SITE}assets/logo.png` } } });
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

// ---------- sites/kintone/index.html（kintone 導入支援）----------
// 2026-12-24 指示「旧サイトのテイストと作り・メニューも違う」: 旧 WordPress の静的コピーをやめ、HP 共通のヘッダー・メニュー・フッターで作り直す。
// 文言・料金は旧ページ（media-b.com/kintone/）のまま。イラストは旧ページの赤い線画を切り出して使う（sites/kintone/img/）。
// 旧ページと一緒に写していた会社案内などの5ページ（case/company/message/outline/works.html）は、HP の同じ内容のページへ転送する。
{
  const KI = (f) => `sites/kintone/img/${f}`;
  const KO = (f) => `sites/kintone/assets/wp-content/themes/habakiri-child/images/kintone-img/${f}`;
  const ASK = (ref) => `contact.html?kind=consult&amp;topic=ai&amp;ref=${encodeURIComponent('kintone導入支援：' + ref)}`;
  const pains = ['紙やエクセルでの管理に限界を感じている', '社内で同じ情報を何度も入力している', '外出先から情報を確認・入力できない', '属人化していて、誰が何をやっているかわからない', 'お客様対応の履歴が社内で共有されていない', '進捗や期限の管理があいまいになっている'];
  const feats = [['自分で作れるから、思いついた業務改善をすぐに形にできる'], ['データを共有し、見える化できる'], ['コミュニケーションをシンプルにできる'], ['外部システムや基幹システムとの連携も'], ['キントーンさえ見れば、仕事が進められる'], ['様々なデバイスからアクセスできる']];
  const appf = [['データを蓄積できる', '文字情報から、ファイルの添付まで、統一したフォーマットでデータを管理できます。'], ['データを検索できる', '文字情報だけでなく、添付したファイルの中身まで検索できます。'], ['データを一覧できる', '条件を絞り込んで一覧で表示する情報を変えたり、集計してグラフ化することも可能です。'], ['コミュニケーションができる', '一つ一つのデータに対して、指示やアドバイス、コメントを書き込めます。関連する情報が分散せず、一箇所に集約できます。']];
  const steps = [['相談', '現在の業務の要件定義から相談可能です。もちろん「まずは相談だけでも…」という方も大歓迎です。業務内容を丁寧にヒアリングし、要件を整理したうえで、最適な進め方をご提案いたします。'], ['見積・契約', '要件に応じて「月額契約」「アプリケーション構築」「開発支援サポート」など、複数プランをご提案。ご予算やご希望の進め方に合わせて契約内容を決定します。'], ['納品・サポート', '納品後も、定着に向けた現場支援や細かな修正対応などが可能。アプリ制作後もお客様と伴走し続ける「浸透支援」と、必要な時のみ対応する「スポット」のサポートプランからお選びいただけます。訪問・リモートどちらでも対応いたします。']];
  const plans = [
    ['plan-monthly.webp', 'MONTHLY', '月額契約', '一人で悩まず、支援を受けながら kintone を使いたい方へ', [['ライトコース', '月額 1,100円'], ['スタンダードコース', '月額 2,200円']], '最低契約数：10ライセンスから', true],
    ['plan-build.webp', 'BUILD', 'アプリケーション構築', '打ち合わせ4回（無料相談を除く）で、業務アプリをおつくりします', [['1アプリ', '50,000円']], '※無料相談の内容によって金額が変動する場合がございます。'],
    ['plan-dev.webp', 'CO-DEVELOP', '開発支援サポート', '自社で作れるようになりたい方へ。一緒に手を動かして進めます', [['① アプリを一緒に構築するフルサポート支援（1時間×4回）', '80,000円'], ['② 操作支援、要件定義サポート（1時間×2回）', '1回 55,000円']], ''],
  ];
  const opts = [['OPTION', '外部システム連携', 'ほかのシステムとのデータ連携を行います。', '100,000円〜'], ['SUPPORT', '定額サポート', '作っただけで終わらせず、今後も課題や修正などの伴走支援をします（修正は月4件まで）。', '月 10,000円〜'], ['SUPPORT', 'スポット修正', '必要なときのみ、訪問やリモートでのサポートが可能です。', '30,000円〜']];
  const faq = [['今の業務でも、kintone って使えるの？', '業務が kintone でできるかの判断・相談を、無料相談（60分〜90分）で承ります。'], ['kintone って難しそう…', 'わからなくても大丈夫です。専門家と一緒に進める支援型導入なら、はじめてでも安心です。私たちが一緒に業務内容を整理しながら、kintone でできることを一緒に見つけていきます。業務の要件定義から丁寧にサポートいたしますので、まずはお気軽にご相談ください。'], ['相談だけでも大丈夫ですか？', 'もちろん「まずは相談だけでも…」という方も大歓迎です。業務内容を丁寧にヒアリングし、要件を整理したうえで、最適な進め方をご提案いたします。'], ['導入後のサポートはありますか？', '納品後も、定着に向けた現場支援や細かな修正対応などが可能です。アプリ制作後もお客様と伴走し続ける「浸透支援」と、必要な時のみ対応する「スポット」のサポートプランからお選びいただけます。訪問・リモートどちらでも対応いたします。']];
  const btns = (ref) => `<div class="kt-btns"><a class="btn" href="${ASK(ref)}">無料相談を申し込む<small>60分〜90分</small></a><a class="btn line" href="tel:${TEL}">電話で相談する<small>${TEL}</small></a></div>`;
  const KTCSS = `<style>
.kt-fv{background:#fff;padding:clamp(20px,3vw,36px) 0 clamp(40px,5vw,72px);border-bottom:1px solid var(--line)}
.kt-fv-g{display:grid;grid-template-columns:1.05fr 1fr;gap:clamp(24px,4vw,64px);align-items:center;margin-top:clamp(16px,2vw,28px)}
.kt-fv h1{font-size:clamp(28px,3.6vw,48px);line-height:1.35;letter-spacing:.02em;margin:10px 0 18px}
.kt-fv h1 em{font-style:normal;color:var(--red)}
.kt-fv .kt-sub{font-size:clamp(15px,1.3vw,17px);line-height:1.9;color:var(--mute);margin:0 0 22px}
.kt-logo{display:flex;align-items:center;gap:14px;margin:0 0 6px}.kt-logo img{width:min(280px,60%);height:auto}
.kt-fv-im img{width:100%;height:auto;display:block}
.kt-btns{display:flex;flex-wrap:wrap;gap:12px}.kt-btns .btn{display:inline-flex;flex-direction:column;align-items:flex-start;gap:2px;line-height:1.3}.kt-btns .btn small{font-size:11px;font-weight:400;opacity:.85}
.kt-pain{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;list-style:none;margin:0;padding:0}
.kt-pain li{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid var(--line);padding:14px 18px 14px 10px;font-weight:700;line-height:1.6}
.kt-pain img{width:62px;height:auto;flex:none}
.kt-msg{margin:clamp(22px,3vw,36px) 0 0;text-align:center;font-size:clamp(16px,1.6vw,20px);font-weight:700}.kt-msg b{color:var(--red)}
.kt-what{display:grid;grid-template-columns:1fr 1.4fr;gap:clamp(24px,4vw,56px);align-items:start}
.kt-what p{line-height:2}
.kt-feat{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.kt-feat div{background:#fdecea;padding:16px 14px 18px;text-align:center}.kt-feat img{width:100%;max-width:150px;height:auto;display:block;margin:0 auto 10px;mix-blend-mode:multiply}.kt-feat b{display:block;font-size:14px;line-height:1.6;color:var(--red)}
.kt-app{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,2vw,20px);margin-top:clamp(28px,3vw,44px)}
.kt-app div{border-top:3px solid var(--red);background:#fff;padding:18px 18px 20px}.kt-app b{display:block;margin-bottom:8px}.kt-app p{font-size:14px;line-height:1.8;color:var(--mute);margin:0}
.kt-easy{background:#fff;border:2px solid var(--red);padding:clamp(24px,3.4vw,44px);text-align:center}
.kt-easy h3{font-size:clamp(20px,2.2vw,28px);margin:0 0 14px}.kt-easy p{line-height:2;margin:0 auto 22px;max-width:46em}.kt-easy .kt-btns{justify-content:center}
.kt-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2vw,24px);counter-reset:kt;list-style:none;padding:0;margin:0}
.kt-steps li{position:relative;background:#fff;padding:26px 22px 24px;border:1px solid var(--line)}
.kt-steps li::before{counter-increment:kt;content:'STEP ' counter(kt,decimal-leading-zero);display:block;font:700 12px/1 var(--en,inherit);letter-spacing:.14em;color:var(--red);margin-bottom:10px}
.kt-steps h3{margin:0 0 10px;font-size:20px}.kt-steps p{margin:0;font-size:14.5px;line-height:1.9;color:var(--mute)}
.kt-plans{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2vw,24px);align-items:stretch}
.kt-plan{position:relative;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line)}
.kt-plan.rec{border:2px solid var(--red)}.kt-plan .rec-b{position:absolute;top:-12px;left:16px;background:var(--red);color:#fff;font-size:12px;font-weight:700;padding:5px 12px}
.kt-plan .im{background:#fdecea;display:grid;place-items:center;aspect-ratio:16/9;overflow:hidden}.kt-plan .im img{height:88%;width:auto}
.kt-plan .tx{padding:20px 22px 22px;display:flex;flex-direction:column;gap:10px;flex:1}
.kt-plan small{font-weight:700;letter-spacing:.14em;color:var(--red);font-size:11px}.kt-plan h3{margin:0;font-size:22px}.kt-plan .lead{margin:0;font-size:14px;line-height:1.8;color:var(--mute)}
.kt-plan dl{margin:4px 0 0;border-top:1px solid var(--line)}.kt-plan dl div{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--line)}
.kt-plan dt{font-size:14px;line-height:1.6}.kt-plan dd{margin:0;font-weight:700;font-size:18px;white-space:nowrap}.kt-plan .note{font-size:12.5px;color:var(--mute);margin:0}
.kt-opt{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(12px,2vw,20px);margin-top:clamp(20px,2.6vw,32px)}
.kt-opt div{background:#fff;border:1px solid var(--line);padding:18px 20px}.kt-opt small{color:var(--red);font-weight:700;letter-spacing:.14em;font-size:11px}.kt-opt b{display:block;font-size:17px;margin:4px 0 6px}.kt-opt p{margin:0 0 8px;font-size:13.5px;line-height:1.8;color:var(--mute)}.kt-opt em{font-style:normal;font-weight:700;font-size:17px}
.kt-tax{font-size:12.5px;color:var(--mute);margin:14px 0 0}
.kt-faq details{background:#fff;border:1px solid var(--line);margin-bottom:10px}
.kt-faq summary{cursor:pointer;list-style:none;padding:18px 48px 18px 22px;font-weight:700;position:relative}.kt-faq summary::-webkit-details-marker{display:none}
.kt-faq summary::before{content:'Q';color:var(--red);margin-right:12px;font-weight:800}.kt-faq summary::after{content:'+';position:absolute;right:20px;top:50%;transform:translateY(-50%);font-size:22px;color:var(--red)}.kt-faq details[open] summary::after{content:'−'}
.kt-faq details p{margin:0;padding:0 22px 20px 48px;line-height:1.9;color:var(--ink)}
.kt-rel{display:flex;flex-wrap:wrap;gap:10px}.kt-rel a{border:1px solid var(--line);padding:10px 16px;text-decoration:none;color:var(--ink);background:#fff}.kt-rel a:hover{border-color:var(--red);color:var(--red)}
[class^="kt-"]>*{min-width:0}
@media (max-width:900px){.kt-fv-g,.kt-what{grid-template-columns:minmax(0,1fr)}.kt-pain,.kt-steps,.kt-plans,.kt-opt{grid-template-columns:minmax(0,1fr)}.kt-app,.kt-feat{grid-template-columns:repeat(2,minmax(0,1fr))}.kt-fv-im{order:-1}}
@media (max-width:560px){.kt-app{grid-template-columns:minmax(0,1fr)}.kt-btns{flex-direction:column}.kt-btns .btn{width:100%;box-sizing:border-box}}
</style>`;
  page('sites/kintone/index.html', 'kintone導入支援｜専門家と一緒に進める支援型導入', 'はじめての kintone 導入も、専門家と一緒に進める支援型導入なら安心です。業務が kintone でできるかの判断・相談から（無料相談60分〜90分）。月額契約・アプリ構築・開発支援サポート・導入後のサポートまで。株式会社メディアブレイン（山梨県甲府市）。', `${KTCSS}
<section class="kt-fv"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / kintone 導入支援</div>
<div class="kt-fv-g"><div>
<div class="kt-logo"><img src="${KO('mv_02_2.webp')}" alt="ラクラク MB APP（らくらくメディアブレイン アプリケーション）kintone" width="560" height="273"></div>
<div class="en-l">KINTONE SUPPORT</div>
<h1>あなたの業務改善を、<br><em>kintone × 専門家支援</em>で<br>伴走サポート</h1>
<p class="kt-sub">まずは、業務が kintone でできるかの判断・相談から。専門家と一緒に進める「支援型導入」なら、はじめてでも安心です。</p>
${btns('トップ')}</div>
<div class="kt-fv-im"><img src="${KO('mv--01.webp')}" alt="" width="934" height="612"></div></div></div></section>

<section><div class="wrap">${sh('Problems', 'こんなお困りごと、ありませんか？')}
<ul class="kt-pain">${pains.map((t, i) => `<li class="rv"><img src="${KI(`pain-${i + 1}.webp`)}" alt="" loading="lazy">${t}</li>`).join('')}</ul>
<p class="kt-msg rv">ちょっとした「困った」も、<b>kintone なら仕組みで解決</b>できるかもしれません。</p></div></section>

<section class="soft"><div class="wrap">${sh('What is kintone', 'kintone（キントーン）とは')}
<div class="kt-what"><div class="rv"><p>表計算ソフトよりも快適に、専門システムより柔軟に、自社でシステムを開発するよりスピーディー＆低コストに。<br>「サクッと」思いついた業務改善をすぐに実行できるのが kintone の特徴です。</p>
<p>チームの業務から、全社の業務まで。<b>ノーコードで業務アプリがつくれます。</b></p></div>
<div class="kt-feat">${feats.map(([t], i) => `<div class="rv"><img src="${KI(`feat-${i + 1}.webp`)}" alt="" loading="lazy"><b>${t}</b></div>`).join('')}</div></div>
<h3 class="kt-msg rv" style="margin-top:clamp(36px,4vw,56px)">あらゆる仕事に使える「アプリ」</h3>
<p class="rv" style="text-align:center;line-height:2;margin:10px auto 0;max-width:44em">「アプリ」とは、“kintone という箱”の中に、あなたの仕事の数だけ追加できる業務システムです。データを蓄積・一覧・検索できるデータベース機能と、業務を円滑に進めるためのコミュニケーション機能が備わっています。</p>
<div class="kt-app">${appf.map(([h, p]) => `<div class="rv"><b>${h}</b><p>${p}</p></div>`).join('')}</div>
</div></section>

<section><div class="wrap"><div class="kt-easy rv"><h3>「kintone って難しそう…」と思っていませんか？</h3>
<p>わからなくても大丈夫です。専門家と一緒に進める“支援型導入”なら、はじめてでも安心です。私たちが一緒に業務内容を整理しながら、kintone でできることを一緒に見つけていきます。業務の要件定義から丁寧にサポートいたしますので、まずはお気軽にご相談ください。</p>
${btns('難しそう')}</div></div></section>

<section class="soft"><div class="wrap">${sh('Flow', 'ご利用の流れ')}
<p class="rv" style="margin:0 0 22px">まずは、業務が kintone でできるかの判断・相談から（無料相談60分〜90分）。</p>
<ol class="kt-steps">${steps.map(([h, p]) => `<li class="rv"><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>

<section id="plan"><div class="wrap">${sh('Plan', 'あなたに寄り添う支援サービス')}
<div class="kt-plans">${plans.map(([im, en, h, lead, rows, note, rec]) => `<div class="kt-plan rv${rec ? ' rec' : ''}">${rec ? '<span class="rec-b">おすすめ</span>' : ''}<div class="im"><img src="${KI(im)}" alt="" loading="lazy"></div><div class="tx"><small>${en}</small><h3>${h}</h3><p class="lead">${lead}</p><dl>${rows.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>${note ? `<p class="note">${note}</p>` : ''}</div></div>`).join('')}</div>
<h3 class="kt-msg rv" style="margin-top:clamp(36px,4vw,52px)">オプション・導入後のサポート（任意）</h3>
<p class="rv" style="text-align:center;margin:6px 0 0">導入後も一緒に改善を続けられます。</p>
<div class="kt-opt">${opts.map(([en, h, p, v]) => `<div class="rv"><small>${en}</small><b>${h}</b><p>${p}</p><em>${v}</em></div>`).join('')}</div>
<p class="kt-tax rv">※料金はご相談の内容によって変わる場合があります。詳しくは無料相談でお見積りします。</p></div></section>

<section class="soft"><div class="wrap">${sh('FAQ', 'よくあるご質問')}
<div class="kt-faq">${faq.map(([q, a]) => `<details class="rv"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>

<section><div class="wrap"><div class="kt-easy rv"><h3>お気軽にご相談ください</h3><p>業務が kintone でできるかの判断から、無料（60分〜90分）でご相談いただけます。</p>${btns('ページ下')}</div>
<div class="kt-rel rv" style="margin-top:28px">${[['ai-dev.html', 'AIアプリ開発'], ['solutions/excel-person.html', 'Excel担当者に頼りきり'], ['solutions/paperwork.html', '書類仕事が多い'], ['service.html', 'サービス一覧']].map(([h, t]) => `<a href="${h}">${t} →</a>`).join('')}</div></div></section>`);
  // 旧サイトから一緒に写していたページは、HP の同じ内容のページへ転送（noindex）
  for (const [f, to, t] of [['case', 'works.html', '導入事例'], ['works', 'business.html', '事業案内'], ['outline', 'company.html', '会社概要'], ['message', 'company.html', '会社案内'], ['company', 'vision.html', '経営理念']]) {
    writeFileSync(join(OUT, `sites/kintone/${f}.html`), `<!DOCTYPE html>\n<html lang="ja"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><title>${t}｜株式会社メディアブレイン</title><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=../../${to}"></head><body><p><a href="../../${to}">${t}のページへ移動しました</a></p></body></html>\n`);
  }
}

// ---------- search.html（サイト内検索の結果一覧。?q= を assets/search.js が読んで表示。noindex） ----------
page('search.html', 'サイト内検索', '株式会社メディアブレインのサイト内検索。', phero('Search', 'サイト内検索', '') + `
<section><div class="wrap srch" id="sr">
<form class="sr-f" role="search" action="search.html" method="get" autocomplete="off"><label class="vh" for="sr-q">サイト内検索のキーワード</label><span class="hs-i">${HS_ICON}</span><input id="sr-q" type="search" name="q" placeholder="キーワードを入力（例: 複合機、採用、kintone）" enterkeyhint="search"><button class="btn s" type="submit">検索</button></form>
<p class="sr-n" id="sr-n" role="status" aria-live="polite"></p>
<ol class="sr-list" id="sr-list"></ol>
<noscript><p>検索には JavaScript を有効にしてください。</p></noscript>
</div></section><script>/* 保険: 検索の仕組みが動かない・止まったとき（ブラウザに古い版が残っている、通信が途中で切れた など）でも、利用者が何もしなくても読み込み直す */(function(){var q=(new URLSearchParams(location.search).get("q")||"").trim();if(!q)return;var n=document.getElementById("sr-n");setTimeout(function(){if(window.mbSearchStarted)return;var s=document.createElement("script");s.src="assets/search.js?t="+Date.now();document.body.appendChild(s);},4000);setTimeout(function(){if(window.mbSearchDone)return;n.innerHTML='検索結果を表示できませんでした。<a class="sr-retry" href="search.html?q='+encodeURIComponent(q)+'&r='+Date.now()+'">もう一度検索する</a>';},25000);})();</script>`, { noCta: true, noindex: true });

// ---------- solutions/story/<slug>.html（課題の物語版。映画の公式サイトの作りを手本にした版。データは data/story-mode.mjs、CSS/JS は assets/story-film.*） ----------
{
  const R2 = '../../';
  const br = (t) => t.split('/').join('<br>');
  const TH = { 'sales-team': 't-sales', hiring: 't-hire', 'inner-branding': 't-ib' };
  const TV = { 'sales-team': 'pd-sunrise', hiring: 'pd-crossing', 'inner-branding': 'pd-crossing' };
  const rel = (h) => (/^[a-z]+:/.test(h) ? h : R2 + h);
  const PO = (v) => `${R2}assets/video/poster/${v}.jpg`, MV = (v) => `${R2}assets/video/${v}.mp4`;
  const vid = (v, cls = '') => `<video${cls} muted loop playsinline preload="none" poster="${PO(v)}" data-auto><source data-src="${MV(v)}" type="video/mp4"></video>`;
  storyModes.forEach((m) => {
    const s = SOLN[m.sol]; const file = `solutions/story/${m.slug}.html`;
    const items = [...s.means.map((x) => [x, ITEM(x)]).filter(([, it]) => it), ...(s.extra || []).map((e) => [null, e])].filter(([, it], i, a) => a.findIndex(([, y]) => y[0] === it[0]) === i);
    const sts = sitesForSols([s.slug]);
    const others = storyModes.filter((x) => x !== m);
    const cta = `${R2}contact.html?kind=${s.kind}&amp;topic=${s.topic}`;
    const title = `${m.title}｜物語で読む「${s.title}」｜株式会社メディアブレイン`;
    const tv = TV[m.slug] || 'pd-crossing';
    const cuts = m.scenes.map((c) => ({ v: MV(c.v), poster: PO(c.v), t: c.h.split('/').join('') }));
    const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(`${m.catch} ${s.lead}`)}">
<link rel="canonical" href="${SITE}${file}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['課題から探す', SITE + 'solutions.html'], [s.title, `${SITE}solutions/${s.slug}.html`], [`物語で読む「${s.title}」`, SITE + file]].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) }).replace(/</g, '\\u003c')}</script>
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="article"><meta property="og:url" content="${SITE}${file}"><meta property="og:image" content="${SITE}assets/video/poster/${m.scenes[0].v}.jpg">
<link rel="icon" href="${R2}assets/favicon-mb.png"><link rel="apple-touch-icon" href="${R2}assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Noto+Serif+JP:wght@400;600&family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R2}assets/story-film.css">
</head>
<body class="${TH[m.slug] || 't-sales'}">
<header class="hd">
<a class="lg" href="${R2}index.html">MEDIA BRAIN</a>
<nav aria-label="ページ内"><a href="#intro">INTRODUCTION</a><a href="#trailer">TRAILER</a><a href="#story">STORY</a><a href="#character">CHARACTER</a><a href="#check">CHECK</a><a href="#solution">SOLUTION</a></nav>
<a class="ct" href="${cta}">相談する</a>
</header>
<main>
<section class="kv" aria-label="${esc(m.title)}">
<div class="bg">${vid(tv)}</div>
<div class="c">
<span class="badge"><i></i>STORY MODE ／ 課題から探す・${esc(SCAT[s.cat].ja)}</span>
<h1>${esc(m.title)}</h1>
<p class="cp">${esc(m.catch)}</p>
<div class="meta"><span><b>${String(m.scenes.length).padStart(2, '0')}</b>SCENES</span><button class="play" type="button" data-trailer><span></span>予告を見る</button></div>
</div>
<span class="scroll">SCROLL</span>
</section>

<section class="sec intro" id="intro"><div class="in">
<div class="hd2 rv"><span class="en">INTRODUCTION</span><small>はじめに</small></div>
${m.op.map((p) => `<p class="rv">${br(esc(p))}</p>`).join('\n')}
<p class="lead rv">${esc(s.lead)}<br>${esc(m.cast)}を主人公にした、よくあるご相談をもとにした物語です。</p>
</div></section>

<section class="sec" id="trailer"><div class="in">
<div class="hd2 rv"><span class="en">TRAILER</span><small>予告</small></div>
<div class="tr rv" role="button" tabindex="0" aria-label="予告を再生する" data-poster="${PO(m.scenes[0].v)}" data-cuts="${esc(JSON.stringify(cuts))}">
<div class="p"><img src="${PO(m.scenes[0].v)}" alt="" loading="lazy"></div>
<div class="pb"><i></i>PLAY TRAILER</div>
<span class="no"></span><p class="sub" aria-live="polite"></p><span class="bar"></span>
</div>
<p class="trn rv">場面の映像と見出しを、順にお見せします（音は出ません）。</p>
</div></section>

<section class="sec" id="story"><div class="in">
<div class="hd2 rv"><span class="en">STORY</span><small>物語</small></div>
${m.scenes.map((c, i) => `<article class="sc">
<div class="fig clip"><span class="n">${String(i + 1).padStart(2, '0')}</span>${vid(c.v)}<span class="t">${c.t}</span></div>
<div class="tx rv"><p class="lb">${c.lb[0]}<b>${esc(c.lb[1])}</b></p>
<h3>${br(esc(c.h))}</h3>
${c.lines.map((l) => `<p>${br(esc(l))}</p>`).join('\n')}
${c.mono ? `<p class="mono">「${esc(c.mono)}」</p>` : ''}${c.mb ? `<p class="mbn"><small>Media Brain</small>${esc(c.mb)}</p>` : ''}
</div></article>`).join('\n')}
<p class="fic">※よくあるご相談をもとにした物語です。登場する会社・人物は架空です。映像はフリー素材で、登場人物とは関係ありません。</p>
</div></section>

<section class="sec" id="character"><div class="in">
<div class="hd2 rv"><span class="en">CHARACTER</span><small>登場人物</small></div>
<div class="cs">${m.chars.map(([r, n, d, q, v]) => `<article class="cc rv"><div class="im"><img src="${PO(v)}" alt="" loading="lazy"></div><div class="tx"><small>${esc(r)}</small><b>${esc(n)}</b><p>${esc(d)}</p><q>${esc(q)}</q></div></article>`).join('')}<article class="cc mb rv"><div class="im"><span>MEDIA<br>BRAIN</span></div><div class="tx"><small>相談相手</small><b>メディアブレイン</b><p>山梨のメディアブレイン。原因を一緒に整理し、解決の手段を選ぶところから伴走します。</p><q>${esc((m.scenes.find((c) => c.mb) || {}).mb || 'まず、今の状態を一緒に見てみましょう。')}</q></div></article></div>
</div></section>

<section class="sec" id="check"><div class="in">
<div class="hd2 rv"><span class="en">SELF CHECK</span><small>${br(m.check.h).replace(/<br>/g, '')}</small></div>
<div class="ck rv" data-r="${esc(JSON.stringify(m.check.r))}"><ul>${s.pain.map((p, i) => `<li><button type="button" aria-pressed="false"><i>0${i + 1}</i>${esc(p)}</button></li>`).join('')}</ul><p class="res" aria-live="polite">${m.check.r[0]}</p></div>
</div></section>

<section class="st"><h2 class="rv">${br(m.stmt)}</h2><p class="rv">${esc(s.cause)}</p></section>

<section class="sec how" id="solution"><div class="in">
<div class="hd2 rv"><span class="en">SOLUTION</span><small>解決の進め方</small></div>
<ol>${s.steps.map(([b, p], i) => `<li class="rv"><span class="en">0${i + 1}</span><h3>${esc(b)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
<div class="means rv">${items.map(([x, [h, n]]) => `<a href="${rel(h)}"><small>${kindTag(x, h) || 'メディアブレイン'}</small>${esc(n)}</a>`).join('')}</div>
</div></section>

<section class="sec ct2" id="contact"><div class="in">
<div class="hd2 rv"><span class="en">CONTACT</span><small>ご相談の窓口</small></div>
<h2 class="rv">まずは、今の状況を<br>聞かせてください。</h2>
<p class="rv">${esc(s.first)}から始められます。ご相談の内容は外部に出しません。<br>受付時間 月〜金 9:30〜18:00</p>
<a class="tel rv" href="tel:${TEL}">${TEL}</a>
<div class="cta rv"><a class="btn r" href="${cta}">${esc(s.ctaLabel || 'この課題を相談する')}</a><a class="btn" href="${R2}solutions/${s.slug}.html">課題の解説を読む</a></div>
</div></section>

<section class="bn"><div class="in"><h2>RELATED</h2><div class="bns">
${sts.map((x) => `<a href="${rel(x.href)}"><img src="${rel(x.img)}" alt="" loading="lazy"><small>SPECIALTY SITE</small><b>${esc(x.name)}</b><span>${esc(x.desc)}</span></a>`).join('')}
${others.map((x) => `<a href="${x.slug}.html"><img src="${PO(x.scenes[0].v)}" alt="" loading="lazy"><small>STORY MODE</small><b>${esc(x.title)}</b><span>${esc(x.catch)}</span></a>`).join('')}
<a href="${R2}solutions.html"><img src="${R2}assets/office-2026/office-10-800.webp" alt="" loading="lazy"><small>SOLUTIONS</small><b>課題から探す</b><span>${solutions.length}件の課題と、解決の進め方</span></a>
</div></div></section>
</main>
<footer class="ft"><span>株式会社メディアブレイン</span><a href="${R2}index.html">トップページ</a><a href="${R2}solutions.html">課題から探す</a><a href="${R2}products.html">取り扱い商品・サービス</a><a href="${R2}privacy.html">プライバシーポリシー</a><small>© MediaBrain Inc.</small></footer>
<a class="back" href="${R2}solutions/${s.slug}.html"><small>STANDARD</small>通常版で読む</a>
<script src="${R2}assets/story-film.js"></script>
</body>
</html>
`;
    mkdirSync(join(OUT, 'solutions/story'), { recursive: true });
    writeFileSync(join(OUT, file), html);
    sitemap.push(file);
  });
}

console.log('built');

// ---------- industry/<id>.html（業種から探す。データは data/industries.mjs、課題は data/solutions.mjs の ind。2026-10-17） ----------
{
  const indSols = (id) => SCATS.flatMap(([c]) => solutions.filter((s) => s.cat === c && (s.ind || []).includes(id)));
  for (const d of industries) {
    const ss = indSols(d.id); const picks = (d.picks || []).map((s) => [s, ITEM(s)]).filter(([, it]) => it);
    const others = industries.filter((x) => x.id !== d.id);
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], [`${d.ja}のお困りごと`, `${SITE}industry/${d.id}.html`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
    page(`industry/${d.id}.html`, `${d.ja}のお困りごと・課題解決｜業種から探す`, esc(`${d.ja}向け。${d.lead}`.slice(0, 120)), `<section class="svh ind-hero"><div class="svh-bg">${SVF_IMG(d.img, '').replace(' loading="lazy"', '')}</div><div class="wrap svh-in"><p class="svh-en">INDUSTRY ／ ${esc(d.en)}</p><h1 class="svh-h ind-hh">${esc(d.ja)}</h1><p class="ind-catch">${esc(d.catch)}</p><p class="svh-l">${esc(d.lead)}</p>
<div class="svh-q"><a href="#ind-issues"><small>ISSUES</small>この業種の課題<i>${ss.length}</i></a><a href="#ind-picks"><small>PRODUCTS</small>おすすめの商品・サービス<i>${picks.length}</i></a></div></div></section>
<script type="application/ld+json">${ld}</script>
<section><div class="wrap">${sh('Scenes', '現場で、よくあること')}
<div class="ind-sc">${d.scenes.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
${d.trend ? `<div class="kz-tr rv" style="margin-top:48px"><small>TREND ／ いま起きていること</small><h4>${esc(d.trend[0])}</h4><p>${esc(d.trend[1])}</p></div>` : ''}</div></section>
<section class="soft" id="ind-issues"><div class="wrap">${sh('Issues', `${d.ja}の課題から探す`, 'solutions.html')}
${solGrouped(ss)}</div></section>
<section id="ind-picks"><div class="wrap">${sh('Products', 'おすすめの商品・サービス', 'products.html')}
<div class="grid4">${picks.map(([s, it]) => itemLink(it, kindTag(s, it[0]))).join('')}</div>
<div class="svf-more rv"><a class="btn" href="contact.html?kind=consult&amp;topic=${esc(d.topic || 'other')}&amp;ref=${encodeURIComponent(d.ja + 'のお困りごと')}">${esc(d.ja)}のお困りごとを相談する →</a><a class="btn line" href="service.html#find">ほかの探し方を見る →</a></div></div></section>
${(() => { const ws = cases.filter((c) => (WORK_IND[c.slug] || []).includes(d.id)); return ws.length ? `<section class="soft"><div class="wrap">${sh('Case Study', 'この業種の導入実績', 'works.html')}<div class="grid3">${ws.map(wcard).join('')}</div></div></section>` : ''; })()}
${(() => { const bl = posts.filter((p) => p.body.includes(`industry/${d.id}.html`)); return bl.length ? `<section><div class="wrap">${sh('Column', 'この業種のお役立ち情報', 'blog.html')}<div class="ncards">${bl.map(bcard).join('')}</div></div></section>` : ''; })()}
${(AI_IND[d.id] || []).length ? `<section><div class="wrap">${sh('AI', 'この業種のAI活用', 'ai-dev.html')}<div class="ix3 rv" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))">${AI_IND[d.id].map((sl) => AI_CARD[sl]).filter(Boolean).slice(0, 8).map(([sl, h, en, c]) => `<a href="ai-dev/${sl}.html"><small>${esc(en)}</small><b>${esc(h)}</b><span>${esc(c)}</span></a>`).join('')}</div></div></section>` : ''}
${faqSec(d.faq)}
<section class="soft"><div class="wrap">${sh('Other industries', 'ほかの業種')}
<div class="svf-ig">${others.map((x) => `<a class="rv" href="industry/${x.id}.html">${SVF_IMG(x.img, '')}<span><small>${esc(x.en)}</small><b>${esc(x.ja)}</b></span></a>`).join('')}</div></div></section>`);
  }
}

// ---------- check.html（かんたんセルフチェック。課題ごとの「よくあるお悩み」1つを選ぶと、当てはまる課題ページを表示。2026-10-17） ----------
{
  const ord = SCATS.flatMap(([c]) => solutions.filter((s) => s.cat === c));
  page('selfcheck.html', 'かんたんセルフチェック｜会社のお困りごとを整理する', `当てはまるものを選ぶだけで、${solutions.length}件の課題から御社に近いものと解決の進め方がわかります。営業・採用・コスト・DX・セキュリティ・オフィス環境まで。`, bigHero('SELF CHECK', 'かんたん<br>セルフチェック', `まず気になる分野を選び、当てはまるものにチェックを入れてください。${solutions.length}の課題の中から、御社に近いものと、解決の進め方・使える商品をご案内します。入力した内容は外部に送信されません。`, 'svc-office.jpg') + `
<section class="svf"><div class="wrap sck-w"><form class="sck" id="sck" onsubmit="return false">
<div class="sck-pick" id="sck-pick"><p class="sck-step"><b>STEP 1</b>どの分野をチェックしますか</p><nav class="sck-nav" aria-label="分野">${SCATS.map(([id, ja, en, d]) => `<a href="#sk-${id}" data-cat="${id}"><small>${en}</small><b>${esc(ja)}</b><span>${esc(d)}</span><i>${ord.filter((s) => s.cat === id).length}項目<em data-n></em></i></a>`).join('')}</nav></div>
<div class="sck-q">${SCATS.map(([id, ja, en]) => { const ss = ord.filter((s) => s.cat === id); return `<fieldset class="sck-g" id="sk-${id}"><legend><small>STEP 2 ／ ${en}</small>${esc(ja)}</legend><p class="sck-back"><a href="#sck-pick" data-back>← 分野を選び直す</a><span>当てはまるものにチェック。ほかの分野も続けて選べます。</span></p>${ss.map((s) => `<label><input type="checkbox" value="${s.slug}" data-t="${esc(s.title)}" data-c="${esc(ja)}" data-p="${esc(s.pain[0])}" data-f="${esc(s.first || '')}" data-k="${s.kind}" data-tp="${s.topic}"><span>${esc(s.pain[0])}</span></label>`).join('')}</fieldset>`; }).join('')}</div>
<aside class="sck-r" id="sck-r" aria-live="polite"><p class="sck-n"><b>0</b>件 選択中</p><p class="sck-e">当てはまるものを選ぶと、近い課題と最初の一歩がここに出ます。</p><ol class="sck-l"></ol>
<div class="sck-a"><a class="btn" id="sck-go" href="contact.html?kind=consult">選んだ内容で相談する →</a><p class="note">選んだ項目は、相談フォームの内容欄に入ります（送信前に書き換えられます）。</p><a class="sck-x" href="service.html#find">ほかの探し方を見る →</a></div></aside>
</form></div></section>`);
}

// ---------- llms.txt の後半（課題・業種・商品の一覧）を自動で書き足す。手書き部分は「## 課題から探す（自動生成）」より前 ----------
{
  const MK = '## 課題から探す（自動生成）';
  const base = readFileSync(join(OUT, 'llms.txt'), 'utf8').split(MK)[0].trimEnd();
  const auto = [MK, `- [サービス（課題・商品・業種から探す）](${SITE}service.html) / [かんたんセルフチェック](${SITE}selfcheck.html)`,
    ...SCATS.map(([id, ja]) => `- ${ja}: ` + solutions.filter((s) => s.cat === id).map((s) => `[${s.title}](${SITE}solutions/${s.slug}.html)`).join(' / ')),
    '', '## AIアプリ開発（自動生成）', `- [AIアプリ開発](${SITE}ai-dev.html): 生成AI・業務支援AIの導入と開発`, `- [AIサービス早見表](${SITE}ai-dev/map.html) / [AI活用のよくあるご質問](${SITE}ai-dev/faq.html) / [AI用語集](${SITE}ai-dev/glossary.html)`, ...(existsSync(join(OUT, 'data/aidev-detail.mjs')) ? [...(await import('./data/aidev-detail.mjs')).aidevDetail, ...AI_MORE].map((d) => `- [${d.h}](${SITE}ai-dev/${d.slug}.html): ${d.catch}`) : []), '', '## 導入実績（自動生成）', `- [導入実績（導入事例一覧）](${SITE}works.html): 山梨の企業・店舗の導入事例${cases.length}件`, ...cases.map((c) => `- [${c.name}（${c.service}）](${SITE}works/${c.slug}.html): ${c.kind ? `${c.kind}（${c.purpose}）` : c.summary}`), '', '## 業種から探す（自動生成）', ...industries.map((d) => `- [${d.ja}](${SITE}industry/${d.id}.html): ${d.catch}`),
    '', '## 取り扱い商品・サービス（自動生成）', ...PCATS.map((c) => `- [${c.ja}](${SITE}products.html#pc-${c.id}): ${c.lead}`)].join('\n');
  writeFileSync(join(OUT, 'llms.txt'), `${base}\n\n${auto}\n`);
}

// ---------- ai-dev/<slug>.html（AIアプリ開発の各サービス。データは data/aidev-detail.mjs。2026-10-17） ----------
{
  const { aidevDetail: AD0 = [] } = existsSync(join(OUT, 'data/aidev-detail.mjs')) ? await import('./data/aidev-detail.mjs') : {};
  const aidevDetail = [...AD0, ...AI_MORE];
  aidevDetail.forEach((d, i) => {
    const nb = [aidevDetail[i - 1], aidevDetail[i + 1]];
    const ld = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], ['AIアプリ開発', SITE + 'ai-dev.html'], [d.h, `${SITE}ai-dev/${d.slug}.html`]].map(([name, item], k) => ({ '@type': 'ListItem', position: k + 1, name, item })) }, { '@context': 'https://schema.org', '@type': 'Service', name: d.h, description: d.lead, url: `${SITE}ai-dev/${d.slug}.html`, areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }]);
    const card = ([h, p], k) => `<div class="rv"><b>${String(k + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`;
    page(`ai-dev/${d.slug}.html`, `${d.h}｜AIアプリ開発`, esc(`${d.h}。${d.lead}`.slice(0, 120)), bigHero(`AI ／ ${esc(d.en)}`, esc(d.h), esc(d.lead), AI_IMG(d), [['#ad-what', 'WHAT', 'できること', d.what.length], ['#ad-phase', 'PHASE', '進め方', d.phases.length]]) + `
<script type="application/ld+json">${ld}</script>
<section style="padding-block:28px 0"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="ai-dev.html">AIアプリ開発</a> / ${esc(d.h)}</div><p class="ad-catch rv">${esc(d.catch)}</p></div></section>
<section><div class="wrap">${sh('Issues', 'こんな課題に')}<div class="ind-sc">${d.pains.map(card).join('')}</div></div></section>
${(() => { const xs = INDS.filter(([id]) => (AI_IND[id] || []).includes(d.slug)); return xs.length ? `<section style="padding-block:0 32px"><div class="wrap"><div class="cat-sol rv" style="margin-top:0"><b>向いている業種</b>${xs.map(([id, ja]) => `<a href="${indHref(id)}">${esc(ja)}</a>`).join('')}</div></div></section>` : ''; })()}
<section class="soft" id="ad-what"><div class="wrap">${sh('What we do', 'できること')}<div class="aim">${d.what.map(([h, p], k) => `<div class="aim-c rv"><small>${String(k + 1).padStart(2, '0')}</small><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Use cases', '使いどころの例')}${(() => { const h = AI_IMG(d); const ind = INDS.find(([id]) => (AI_IND[id] || []).includes(d.slug)); const cand = [ind ? ind[3] : '', 'jp-meeting.jpg', 'jp-young.jpg', 'team-docs.jpg'].filter((f) => f && f !== h && existsSync(join(OUT, 'assets/stock', f))); return cand.length ? `<figure class="ad-fig rv"><img src="assets/stock/${cand[0]}" alt="" loading="lazy"></figure>` : ''; })()}<div class="ind-sc">${d.scenes.map(card).join('')}</div><p class="note rv" style="margin-top:20px">※ 使いどころの例です。AIの回答は、人が確認してから使うことを前提にしています。</p></div></section>
<section class="soft" id="ad-phase"><div class="wrap">${sh('Phase', '進め方')}<ol class="aif">${d.phases.map(([h, p], k) => `<li class="rv"><b>PHASE ${k + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>
<section><div class="wrap split" style="align-items:start"><div class="rv">${sh('Prepare', 'ご用意いただくもの')}<ul class="pain">${d.prepare.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="rv">${sh('Caution', '気をつけていること')}<ul class="pain">${d.cautions.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div></section>
${(() => { const ss = solutions.filter((x) => x.means.includes(`ai-${d.slug}`)); return ss.length ? `<section class="soft"><div class="wrap">${sh('Solutions', 'このサービスで取り組める課題', 'solutions.html#sc-ai')}<div class="grid3">${ss.map(solLink).join('')}</div></div></section>` : ''; })()}
${(() => { const bl = posts.filter((p) => p.body.includes(`ai-dev/${d.slug}.html`)); return bl.length ? `<section><div class="wrap">${sh('Column', '関連するお役立ち情報', 'blog.html')}<div class="ncards">${bl.map(bcard).join('')}</div></div></section>` : ''; })()}
${(d.related || []).length ? `<section class="soft"><div class="wrap">${sh('Related', '関連するページ')}<div class="cat-sol rv" style="margin-top:0">${d.related.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join('')}</div></div></section>` : ''}
${faqSec(d.faq)}
<section><div class="wrap"><div class="ix3 rv" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">${aidevDetail.filter((x) => x !== d).map((x) => `<a href="ai-dev/${x.slug}.html"><small>${esc(x.en)}</small><b>${esc(x.h)}</b><span>${esc(x.catch)}</span></a>`).join('')}</div>
<nav class="pnav" aria-label="前後のサービス">${nb[0] ? `<a href="ai-dev/${nb[0].slug}.html">← ${esc(nb[0].h)}</a>` : '<span></span>'}<a href="ai-dev.html">AIアプリ開発へ</a>${nb[1] ? `<a href="ai-dev/${nb[1].slug}.html">${esc(nb[1].h)} →</a>` : '<span></span>'}</nav>
<div class="post-cta" style="max-width:none;margin-top:32px"><p>「${esc(d.h)}」について、今の業務をうかがったうえで、進め方をご提案します。</p><a class="btn" href="contact.html?kind=consult&amp;topic=ai&amp;ref=${encodeURIComponent(d.h + 'の相談')}">${esc(d.h)}を相談する →</a></div></div></section>`);
  });
}

// ---------- ai-dev/glossary.html（AI用語集。データは data/aiglossary.mjs。DefinedTermSet） ----------
if (existsSync(join(OUT, 'data/aiglossary.mjs'))) {
  const { aiGlossary: G } = await import('./data/aiglossary.mjs');
  const cats = [...new Set(G.map((g) => g.cat))];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'AI用語集', url: `${SITE}ai-dev/glossary.html`, hasDefinedTerm: G.map((g) => ({ '@type': 'DefinedTerm', name: g.term, description: g.desc })) });
  page('ai-dev/glossary.html', 'AI用語集｜生成AI・業務AIのことばをやさしく', esc(`生成AI、プロンプト、RAG、ハルシネーション、OCR、RPA など、AI活用でよく出てくることば${G.length}語を、やさしく説明します。`), bigHero('AI GLOSSARY', 'AI用語集', esc(`AI活用でよく出てくることば${G.length}語を、やさしい言葉で説明します。気になる言葉から、関係するサービスにも進めます。`), 'svc-office.jpg') + `
<script type="application/ld+json">${ld}</script>
<section><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="ai-dev.html">AIアプリ開発</a> / AI用語集</div>
<nav class="cat-nav rv" aria-label="分類" style="margin-top:24px">${cats.map((c) => `<a href="ai-dev/glossary.html#gc-${encodeURIComponent(c)}">${esc(c)}<i>${G.filter((g) => g.cat === c).length}</i></a>`).join('')}</nav>
${cats.map((c) => `<div class="cat-sec" id="gc-${encodeURIComponent(c)}"><div class="sh rv"><h2>${esc(c)}</h2></div><dl class="glo">${G.filter((g) => g.cat === c).map((g) => `<div class="rv"><dt>${esc(g.term)}<small>${esc(g.yomi || '')}</small></dt><dd>${esc(g.desc)}${g.ai && AI_CARD[g.ai] ? ` <a href="ai-dev/${g.ai}.html">関連：${esc(AI_CARD[g.ai][1])} →</a>` : ''}</dd></div>`).join('')}</dl></div>`).join('')}
<p class="rv" style="margin-top:40px"><a class="btn" href="ai-dev.html">AIアプリ開発のサービス一覧へ →</a> <a class="btn line" href="contact.html?kind=consult&amp;topic=ai">AI活用を相談する →</a></p></div></section>`);
}

// ---------- ai-dev/map.html（AIサービス早見表: 分野×サービス×向いている業種） ----------
{
  const all = [...AI_DETAIL0.map((d) => ({ ...d, group: AI_GOF[d.slug] })), ...AI_MORE];
  if (all.length) page('ai-dev/map.html', 'AIサービス早見表｜目的と業種から選ぶ', esc(`メディアブレインのAIサービス${all.length}種を、分野と向いている業種で一覧にしました。`), bigHero('AI SERVICE MAP', 'AIサービス<br>早見表', esc(`${all.length}のAIサービスを、分野と向いている業種で一覧にしました。気になるサービスから詳しいページへ進めます。`), 'svc-office.jpg') + `
<section><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="ai-dev.html">AIアプリ開発</a> / 早見表</div>
${AI_GROUP.map(([g, ja, en]) => { const ms = all.filter((m) => m.group === g); return ms.length ? `<div class="cat-sec"><div class="sh rv"><h2>${en}<small>${esc(ja)}</small></h2></div><div class="aimap rv"><table><thead><tr><th>サービス</th><th>こんなときに</th><th>向いている業種</th></tr></thead><tbody>${ms.map((m) => `<tr><td><a href="ai-dev/${m.slug}.html">${esc(m.h)}</a></td><td>${esc(m.catch)}</td><td>${INDS.filter(([id]) => (AI_IND[id] || []).includes(m.slug)).map(([id, j]) => `<a class="aimap-i" href="${indHref(id)}">${esc(j)}</a>`).join('') || '業種を問わず'}</td></tr>`).join('')}</tbody></table></div></div>` : ''; }).join('')}
<p class="rv" style="margin-top:40px"><a class="btn" href="ai-dev.html#ai-check">合うAIをチェックする →</a> <a class="btn line" href="contact.html?kind=consult&amp;topic=ai">AI活用を相談する →</a></p></div></section>`);
}

// ---------- ai-dev/faq.html（AIのよくあるご質問をまとめて。全サービスのFAQ） ----------
{
  const all = [...AI_DETAIL0.map((d) => ({ ...d, group: AI_GOF[d.slug] })), ...AI_MORE];
  if (all.length) {
    const { aidev: base } = await import('./data/aidev.mjs');
    page('ai-dev/faq.html', 'AI活用のよくあるご質問｜AIアプリ開発', esc(`AIの導入・費用・情報の扱い・進め方など、AI活用のよくあるご質問を${all.reduce((n, d) => n + (d.faq || []).length, base.faq.length)}問まとめました。`), bigHero('AI FAQ', 'AI活用の<br>よくあるご質問', esc('はじめての方からよくいただくご質問と、サービスごとのご質問をまとめました。'), 'svc-office.jpg') + `
<section style="padding-block:28px 0"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="ai-dev.html">AIアプリ開発</a> / よくあるご質問</div></div></section>
${faqSec(base.faq, ' id="faq-base"').replace('よくあるご質問</small>', 'はじめての方から</small>')}
${AI_GROUP.map(([g, ja, en]) => { const ms = all.filter((m) => m.group === g && (m.faq || []).length); return ms.length ? `<section class="soft"><div class="wrap">${sh(en, ja)}${ms.map((m) => `<h3 class="ag-h rv" style="margin-top:28px"><small>${esc(m.en)}</small><a href="ai-dev/${m.slug}.html">${esc(m.h)}</a></h3><div class="faq">${m.faq.map(([q, a]) => `<details class="rv"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`).join('')}</div></section>` : ''; }).join('')}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>ここにないご質問も、お気軽にどうぞ。今の業務をうかがったうえでお答えします。</p><a class="btn" href="contact.html?kind=consult&amp;topic=ai">AI活用を相談する →</a></div></div></section>`);
  }
}

// ---------- ai-dev.html（AIアプリ開発。データは data/aidev.mjs。2026-10-17） ----------
{
  const { aidev: d } = await import('./data/aidev.mjs');
  const ss = d.sols.map((x) => solutions.find((s) => s.slug === x)).filter(Boolean);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: 'AIアプリ開発・業務支援AIの導入', serviceType: 'AIを活用した業務支援アプリケーションの導入・開発支援', description: d.lead, url: `${SITE}ai-dev.html`, areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } });
  page('ai-dev.html', 'AIアプリ開発｜生成AI・業務支援AIの導入と開発', esc(`生成AIを、現場の道具に。社内ナレッジAI、問い合わせ対応AI、文書づくり、営業支援、kintone×AI、自社専用アプリまで。山梨のメディアブレインが、小さく試して根づくまで伴走します。`), bigHero('AI APP DEVELOPMENT', 'AIを、<br>現場の道具に。', '山梨県の中小企業・団体に向けて、業務支援AIの導入と自社専用アプリの開発を行います。社内ナレッジ、問い合わせ・電話応対、文書づくり、営業支援まで、小さく試して根づくまで伴走します。', STK('jp-ai-hero.jpg', 'svc-dx.jpg'), [['#ai-menu', 'SERVICE MENU', 'できること', d.menu.length + AI_MORE.length], ['#ai-flow', 'HOW WE WORK', '進め方', d.steps.length]]) + `
<script type="application/ld+json">${ld}</script>
<section style="padding-block:40px 0"><div class="wrap"><p class="lead rv" style="max-width:none">${esc(d.lead)}</p><p class="rv" style="margin-top:12px;font-size:14px"><a href="works.html" style="color:var(--red);font-weight:700">メディアブレインの導入実績を見る →</a></p></div></section>
<section><div class="wrap">${sh('Issues', 'こんなお悩みはありませんか')}
<div class="ind-sc">${d.pains.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section class="soft" id="ai-menu"><div class="wrap">${sh('Service Menu', 'メディアブレインのAIでできること')}
${(() => { const all = [...d.menu.map((m) => ({ ...m, group: AI_GOF[m.slug] })), ...AI_MORE]; let n = 0; return `<nav class="cat-nav rv" aria-label="AIサービスの分野">${AI_GROUP.map(([g, ja, en]) => `<a href="ai-dev.html#ag-${g}"><small>${en}</small>${esc(ja)}<i>${all.filter((m) => m.group === g).length}</i></a>`).join('')}</nav>` + AI_GROUP.map(([g, ja, en]) => { const ms = all.filter((m) => m.group === g); return ms.length ? `<div class="ag" id="ag-${g}">${(() => { const im = STK(...({ docs: ['jp-docs.jpg'], customer: ['jp-callcenter.jpg', 'jp-customer.jpg'], sales: ['jp-handshake.jpg', 'jp-sales.jpg'], field: ['jp-field.jpg'], app: ['jp-app.jpg'], industry: ['jp-plan-hands.webp'] }[g] || [])); return im ? `<div class="ag-ban rv"><img src="assets/stock/${im}" alt="" loading="lazy"><h3><small>${en}</small>${esc(ja)}</h3></div>` : `<h3 class="ag-h rv"><small>${en}</small>${esc(ja)}</h3>`; })()}${(() => { const card = (m) => `<div class="aim-c rv"><small>${String(++n).padStart(2, '0')} ／ ${esc(m.en)}</small><h3>${esc(m.h)}</h3><p>${esc(m.p)}</p><div class="chips">${(m.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div><a class="more-l" href="ai-dev/${m.slug}.html">詳しく見る →</a>${m.link ? `<a class="more-l" href="${m.link[0]}">${esc(m.link[1])} →</a>` : ''}</div>`; /* 2026-11-18 試作: 分野ごとに3件だけ見せ、残りは開閉にして一覧を軽くする */ const top = ms.slice(0, 3).map(card).join(''); const rest = ms.slice(3); return `<div class="aim">${top}</div>${rest.length ? `<details class="ag-more"><summary>この分野のほかの${rest.length}件を見る</summary><div class="aim">${rest.map(card).join('')}</div></details>` : ''}`; })()}</div>` : ''; }).join(''); })()}</div></section>
${d.scenes?.length ? `<section><div class="wrap">${sh('Use cases', '部署・業種ごとの使いどころ')}<div class="ind-sc">${d.scenes.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div><p class="note rv" style="margin-top:24px">※ 使いどころの例です。AIの回答は、人が確認してから使うことを前提にしています。</p></div></section>` : ''}
${(() => { const all = [...(existsSync(join(OUT, 'data/aidev-detail.mjs')) ? AI_DETAIL0 : []), ...AI_MORE]; return all.length ? `<section id="ai-check"><div class="wrap">${sh('AI Check', '当てはまるものを選ぶと、合うAIがわかります')}<form class="sck" id="sck" onsubmit="return false">${AI_GROUP.map(([g, ja, en]) => { const ms = all.filter((m) => (m.group || AI_GOF[m.slug]) === g); return ms.length ? `<fieldset class="sck-g rv"><legend><small>${en}</small>${esc(ja)}</legend>${ms.map((m) => `<label><input type="checkbox" value="${m.slug}" data-href="ai-dev/${m.slug}.html" data-t="${esc(m.h)}" data-c="${esc(ja)}"><span>${esc(m.pains[0][0])}</span></label>`).join('')}</fieldset>` : ''; }).join('')}<div class="sck-r" id="sck-r" aria-live="polite"><p class="sck-n"><b>0</b>件 選択中 ── 合いそうなAIサービス</p><ul class="ind-l"></ul><div class="svf-more"><a class="btn" href="contact.html?kind=consult&amp;topic=ai">選んだ内容で相談する →</a></div></div></form></div></section>` : ''; })()}
<section class="soft" id="ai-flow"><div class="wrap">${sh('How we work', '進め方 ── 小さく試して、根づかせる')}
<ol class="aif">${d.steps.map(([h, p], i) => `<li class="rv"><b>STEP ${i + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>
${d.plans?.length ? `<section id="ai-plan"><div class="wrap">${sh('Plans', 'ご提供の形 ── どの段階からでも')}<div class="aipl">${d.plans.map((p, i) => `<div class="aipl-c rv"><small>${String(i + 1).padStart(2, '0')} ／ ${p.en}</small><h3>${esc(p.h)}</h3><p>${esc(p.p)}</p><em>${esc(p.fit)}</em></div>`).join('<i aria-hidden="true">→</i>')}</div><p class="note rv" style="margin-top:20px">費用は、業務の内容と進め方をうかがったうえでお見積りします。</p></div></section>` : ''}
<section class="band"><div class="wrap">${sh('Why mediaBRAIN', '選ばれる理由')}
<div class="quad">${d.why.map(([h, p], i) => `<div class="rv"><b>0${i + 1}</b><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Security', '安心して使うために')}
<ul class="pain aisec rv">${d.security.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></section>
${ss.length ? `<section class="soft"><div class="wrap">${sh('Solutions', 'AIで取り組める課題', 'solutions.html')}<div class="grid3">${ss.map(solLink).join('')}</div></div></section>` : ''}
${(() => { const bl = posts.filter((p) => p.body.includes('ai-dev.html')); return bl.length ? `<section><div class="wrap">${sh('Column', 'AI活用のお役立ち情報', 'blog.html')}<div class="ncards">${bl.map(bcard).join('')}</div></div></section>` : ''; })()}
${faqSec(d.faq)}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>「この仕事、AIでどうにかならない？」という段階でも大丈夫です。今の業務をうかがって、使えそうなところから一緒に考えます。</p><a class="btn" href="contact.html?kind=consult&amp;topic=ai&amp;ref=${encodeURIComponent('AIアプリ開発・AI活用の相談')}">AI活用を相談する →</a> <a class="btn line" href="ai-dev/map.html">AIサービス早見表 →</a> <a class="btn line" href="ai-dev/faq.html">よくあるご質問 →</a> ${existsSync(join(OUT, 'data/aiglossary.mjs')) ? `<a class="btn line" href="ai-dev/glossary.html">AI用語集を見る →</a> ` : ''}<a class="btn line" href="contact.html?kind=docs&amp;topic=ai&amp;ref=${encodeURIComponent('AIアプリ開発の資料')}">資料を請求する →</a></div></div></section>`);
}

// ---------- ai-teleapo.html（AIテレアポの当社LP。データは data/teleapo.mjs。2026-10-17） ----------
{
  const { teleapo: t } = await import('./data/teleapo.mjs');
  const ref = encodeURIComponent('AIテレアポの相談');
  const cta = (cls = '') => `<div class="tl-cta${cls}"><a class="btn" href="contact.html?kind=consult&amp;topic=sales&amp;ref=${ref}">AIテレアポを相談する →</a><a class="btn line" href="contact.html?kind=docs&amp;topic=sales&amp;ref=${encodeURIComponent('AIテレアポの資料')}">資料を請求する →</a><a class="tl-tel" href="tel:${TEL}">TEL ${TEL}</a></div>`;
  const ld = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'Service', name: 'AIテレアポ', serviceType: '新規開拓の一次架電の自動化', description: t.lead, url: `${SITE}ai-teleapo.html`, areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }]);
  page('ai-teleapo.html', 'AIテレアポ｜最初の電話はAIに。新規開拓の一次架電を自動化', esc(`${t.catch}${t.sub}営業リストへの最初の電話をAIが受け持ち、担当者につながりそうな通話だけを人に引き継ぐ「AIテレアポ」。山梨のメディアブレインが導入から運用まで伴走します。`), bigHero('AI TELEAPO', `${esc(t.catch)}<br><span class="tl-sub">${esc(t.sub)}</span>`, esc(t.lead), STK('jp-callcenter.jpg', 'headset-smile.jpg'), [['#tl-flow', 'HOW IT WORKS', 'しくみ', t.flow.length], ['#tl-fn', 'FUNCTIONS', 'できること', t.functions.length]]) + `
<script type="application/ld+json">${ld}</script>
<section style="padding-block:24px 0"><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / AIテレアポ</div>${cta(' rv')}</div></section>
<section><div class="wrap">${sh('Issues', '新規開拓で、こんなことはありませんか')}<div class="ind-sc">${t.pains.map(([h, p], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section class="tl-band"><div class="wrap rv"><p class="tl-q">断られ続ける電話に、<br>人の時間と気力を使わない。</p><div class="fml"><span>売上</span><i>＝</i><span class="hl">商談数</span><i>×</i><span class="hl">受注率</span><i>×</i><span>単価</span><small>AIテレアポで「数」を、GROWTH PLUS+で「率」を。</small></div></div></section>
<section id="tl-flow"><div class="wrap">${sh('How it works', 'AIテレアポのしくみ')}<ol class="tl-flow">${t.flow.map(([h, p], i) => `<li class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
${STK('jp-young.jpg') ? `<figure class="ad-fig rv" style="margin-top:36px"><img src="assets/stock/${STK('jp-young.jpg')}" alt="" loading="lazy"></figure>` : ''}</div></section>
<section class="soft" id="tl-fn"><div class="wrap">${sh('Functions', 'できること')}<div class="aim">${t.functions.map(([h, p], i) => `<div class="aim-c rv"><small>${String(i + 1).padStart(2, '0')}</small><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section class="band"><div class="wrap">${sh('Why mediaBRAIN', 'メディアブレインが扱う理由')}<div class="quad">${t.why.map(([h, p], i) => `<div class="rv"><b>0${i + 1}</b><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join('')}</div></div></section>
<section><div class="wrap">${sh('Steps', '導入までの流れ')}<ol class="aif">${t.steps.map(([h, p], i) => `<li class="rv"><b>STEP ${i + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>
<section class="soft"><div class="wrap split" style="align-items:start"><div class="rv">${sh('Caution', '安心して使うために')}<ul class="pain">${t.cautions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="rv">${sh('Related', 'あわせて見たい')}<div class="cat-sol" style="margin-top:0"><a href="sites/growth/index.html">GROWTH PLUS+（営業の成長支援）</a><a href="solutions/new-clients.html">新規開拓のアポが取れない</a><a href="ai-dev/phone.html">電話応対AI</a><a href="ai-dev/roleplay.html">商談ロールプレイAI</a><a href="ai-dev.html">AIアプリ開発</a></div></div></div></section>
<section id="faq"><div class="wrap">${sh('FAQ', 'よくあるご質問')}<div class="faq">${t.faq.map(([q, a]) => `<details class="rv"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
<section class="tl-end"><div class="wrap rv"><p class="tl-q">新しいお客様との、<br>最初の一本から。</p>${cta()}</div></section>`, { noCta: true });
}

// ---------- growth360.html（GROWTH 360 シリーズ。2026-10-17 黒田さん指示。名称はすべて大文字） ----------
// 2026-11-28 黒田さん指示: AI検索向けのHP診断を商品化。「LLMO」という言葉は使わない。診断は無料・診断書を提出、改善から有料。実績の数字はまだ出さない
page('ai-search.html', 'AI検索 無料診断｜ChatGPTやGeminiに、会社を正しく紹介してもらうために', 'ChatGPT・Gemini・Perplexityなどの生成AIが、あなたの会社をどう読み取り、どう紹介するかを無料で診断し、診断書をお渡しします。改善の実施はご相談のうえお見積り。山梨のメディアブレイン。', `<div class="phero" data-en="AI Search"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="web.html">売れるHP</a> / AI検索 無料診断</div><div class="en-l">AI SEARCH CHECK ／ AI検索 無料診断</div><h1>AIに聞かれたとき、<br>御社の名前は出てきますか。</h1>
<p class="lead" style="margin-top:16px">「山梨で〇〇を相談できる会社は？」。いま、こうした質問を検索ではなくChatGPTやGeminiなどの生成AIに聞く人が増えています。AIが御社のホームページをどう読み取り、どう紹介するのか。無料で診断し、診断書としてお渡しします。</p></div></div>` + `
<section style="padding-block:40px 0"><div class="wrap"><div class="gp-cta rv" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><a class="btn" href="${WEB_CTA}">無料診断を申し込む →</a><span class="note" style="margin:0">診断と診断書の提出は無料です。改善を実施する場合のみ、ご相談のうえお見積りします。</span></div></div></section>

<section class="soft" id="check"><div class="wrap">${sh('Check points', '診断で見ること')}
<div class="grid3">${[
  ['AIが文章を読み取れるか', '大事な情報が画像や動きのある表示だけになっていないか。AIが読み込んだときに、数字や会社名が正しく伝わるかを確かめます。'],
  ['会社と事業がはっきり伝わるか', '「どこの、何をしている会社か」を、AIが一文で紹介できるか。キャッチコピーとは別に、事業の説明が書かれているかを見ます。'],
  ['お客様の質問に答えられるか', 'お客様がAIに聞きそうな質問に、ホームページの中で答えられているか。よくある質問や、課題ごとのページの有無を見ます。'],
  ['信頼できる根拠があるか', '受賞、導入事例、代表のプロフィール、お客様の声など、AIが「おすすめできる理由」として使える情報があるかを見ます。'],
  ['地域で見つけてもらえるか', '所在地・対応エリア・営業時間などが、AIに読み取れる形で書かれているかを見ます。'],
  ['AI向けの設定ができているか', '構造化データ、AIの読み込みを許可する設定、サイトマップ、AI向けの案内ファイル（llms.txt）などの技術的な設定を確認します。'],
].map(([h, p]) => `<div class="card rv"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>

<section class="band"><div class="wrap">${sh('Process', '進め方')}
<div class="quad" style="grid-template-columns:repeat(4,1fr)">
<div class="rv"><b>01</b><h4>お申し込み</h4><p>お問い合わせフォームから、診断してほしいホームページのURLをお知らせください。</p></div>
<div class="rv"><b>02</b><h4>無料で診断</h4><p>上の6つの観点で、AIが御社のホームページをどう読み取るかを確かめます。</p></div>
<div class="rv"><b>03</b><h4>診断書をお渡し</h4><p>良いところと、直したほうがよいところを診断書にまとめてお渡しします。ここまでは無料です。</p></div>
<div class="rv"><b>04</b><h4>改善（有料）</h4><p>改善を進める場合は、内容に合わせてお見積りします。文章・ページの追加から技術的な設定まで、まとめてお任せいただけます。</p></div></div></div></section>

<section><div class="wrap">${sh('Our site', 'まず、自社のホームページで実践しています')}
<p class="lead rv" style="max-width:820px">メディアブレインのホームページも、この6つの観点で見直しました。会社の説明文、数字の表示、構造化データ、AI向けの案内ファイルなどを整えています。自社で試して分かったことを、そのまま診断と改善に生かします。</p>
<div class="gp-cta rv" style="margin-top:32px"><a class="btn" href="${WEB_CTA}">無料診断を申し込む →</a><a class="btn line" href="web.html">ホームページ制作（売れるHP）を見る</a></div></div></section>`);

page('growth360.html','GROWTH 360｜会社の成長を、360度から支えるシリーズ', 'GROWTH PLUS+、GROWTH LAB、GROWTH PRINTER、GROWTH CYBER PROTECT、GROWTH MEDIA、GROWTH STUDIO。営業・お店・印刷・セキュリティ・社内報・動画まで、会社の成長を360度から支えるメディアブレインのシリーズです。', `
<section class="growth-opening"><img src="assets/stock/svc-hero2.webp" alt="" fetchpriority="high"><div class="wrap growth-opening-copy"><p>メディアブレインの成長支援シリーズ</p>
<h1>GROWTH <em>360</em></h1><h2>会社の成長は、<br>いくつもの現場から。</h2><p>営業、店舗、印刷、セキュリティ、社内報。いま取り組みたい課題から、会社に合う支援を選べます。</p><a class="btn white" href="#growth-services">${G360.length}つのサービスを見る ↓</a></div></section>
<section><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / GROWTH 360</div>
<div class="g360-list growth-catalog" id="growth-services">${G360.map((g, i) => `<a class="g360-c rv${g.soon ? ' is-soon' : ''}" href="${g.href}"><span class="g360-im"><img src="${A(g.img)}" alt="${esc(g.imgAlt || '')}" loading="lazy"><em>${String(i + 1).padStart(2, '0')}</em>${g.soon ? '<i class="g360-soon">COMING SOON</i>' : ''}</span><span class="g360-tx"><small>${g.en}</small><b>${esc(g.n)}${g.sub ? `<span>（${esc(g.sub)}）</span>` : ''}</b><strong>${esc(g.h)}</strong><span class="g360-p">${esc(g.p)}</span><u>${g.soon ? 'いまのセキュリティ対策を見る →' : '詳しく見る →'}</u></span></a>`).join('')}</div>
<div class="post-cta rv" style="max-width:none;margin-top:48px"><p>どのサービスから始めればいいか分からない場合も、お気軽にご相談ください。会社の状況をうかがって、合う組み合わせをご提案します。</p><a class="btn" href="contact.html?kind=consult&amp;ref=${encodeURIComponent('GROWTH 360 の相談')}">GROWTH 360 を相談する →</a></div></div></section>`);

// ---------- growth-cyber-protect.html（GROWTH CYBER PROTECT。2026-11-18） ----------
// 内容の根拠: 「アクロニス情報セキュリティ6か条対応パック」チラシ（202604MB修正）と「医療福祉現場の次世代セキュリティ対策」資料。
// 料金はチラシの記載（1台・月額・税抜）のみ（2026-11-18 黒田さん掲載OK）。6か条の出典は IPA ガイドライン第4.0版（黒田さん確認済み）。初期費用・契約期間・最低台数は資料に記載がないため書かない（質問リスト）。大げさな言い回しは使わない。
{
  const SIX = [
    ['OS・ソフトは最新？', '修正プログラムを適用し、最新の状態で使っていますか。'],
    ['ウイルス対策は有効？', '対策ソフトを入れ、定義ファイルを新しく保っていますか。'],
    ['パスワードは管理できている？', '「長く」「複雑に」「使い回さない」を守っていますか。'],
    ['共有・権限を見直している？', '関係のない人が情報を見られる設定になっていませんか。'],
    ['攻撃の手口を知っている？', '偽のメールや偽のサイトなど、新しい手口を知っていますか。'],
    ['もしものとき、元に戻せる？', '故障や感染に備えて、復旧に使えるバックアップを取っていますか。'],
  ];
  const PLANS = [
    ['セキュリティ スタンダード', 'STANDARD', '500円', '1台・月額（税抜）', ['アンチウイルス＋EDR', 'ハードウェア情報管理', 'レポート発行'], '2・3・4・5'],
    ['セキュリティ プロ', 'PRO', '800円', '1台・月額（税抜）', ['スタンダードの全機能', '脆弱性診断', 'パッチ管理', 'リモートデスクトップ'], '1・2・3・4・5'],
    ['バックアップ', 'BACKUP', '3,000円', '200GB・月額（税抜）', ['クラウドストレージに業務データを保管', '容量の追加は 100GB ごとに 2,000円（月額・税抜）'], '6'],
  ];
  const FEAT = [
    ['防御・復旧・管理を、ひとつに', 'ウイルス対策、パソコンの管理、バックアップと復元を、1つのソフト（エージェント）と1つの管理画面で行います。機能ごとに別々のソフトを入れて、管理画面がばらばらになる状態を減らせます。'],
    ['感染しても、元に戻す備え', 'AIを使った検知で不審な動きを止め、バックアップから感染前の状態に戻す仕組みを用意できます。'],
    ['見える化と、遠隔でのサポート', '管理画面で、パソコンごとの保護の状態やアラートを確認できます。メディアブレインが状況を把握し、プロプランではリモートデスクトップで対応します。'],
    ['今のソフトと「共存」もできる', 'ウイルス対策ソフトの契約が残っていても、機能がぶつからないように設定して、バックアップと管理だけ先に始められます。契約が終わったら切り替えます。'],
  ];
  const STEPS = [['ヒアリング・プラン決定', '守りたいパソコンやデータをうかがい、必要な機能を選びます。'], ['アカウント発行・初期設定', '管理画面の設定は、メディアブレインが行います。'], ['各パソコンへのインストール', '専用のインストーラーで入れます。プロダクトキーの入力はいりません。'], ['運用と見守りのスタート', '管理画面で状態を確認しながら、運用を続けます。']];
  const COMP = [['入れるソフトの数', '機能ごとに必要', '1つ'], ['管理画面', '機能ごとにばらばら', '1つにまとまる'], ['バックアップと復元', '別に設定が必要', '同じ画面で設定・復元'], ['担当者の手間', '画面ごとに確認が必要', '1つの画面で確認']];
  const FAQ = [
    ['1台から申し込めますか。', 'はい、1台から始められます。まずは患者さま・お客さまのデータが入ったサーバーや、代表者のパソコンなど、大事な1台からのお試しをおすすめしています。'],
    ['今使っているウイルス対策ソフトの契約が残っています。', '機能がぶつからないように設定して、今のソフトと共存させることができます。先にバックアップと管理を始め、契約が終わったところで切り替えます。'],
    ['専任のIT担当者がいなくても使えますか。', '初期設定はメディアブレインが行い、導入後も管理画面で状態を確認しながらサポートします。'],
    ['見積りや相談に費用はかかりますか。', 'お見積りとご相談は無料です。'],
  ];
  const gcpCta = (cls = '') => `<a class="btn${cls}" href="contact.html?kind=consult&amp;topic=ict&amp;ref=${encodeURIComponent('GROWTH CYBER PROTECT')}">導入を相談する（無料） →</a><a class="btn line${cls}" href="contact.html?kind=docs&amp;topic=ict&amp;ref=${encodeURIComponent('GROWTH CYBER PROTECT')}">資料を請求する →</a>`;
  const ld = JSON.stringify([{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['ホーム', SITE], ['サービス', SITE + 'service.html'], ['GROWTH 360', SITE + 'growth360.html'], ['GROWTH CYBER PROTECT', SITE + 'growth-cyber-protect.html']].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }, { '@context': 'https://schema.org', '@type': 'Service', name: 'GROWTH CYBER PROTECT', description: 'Acronis のセキュリティ・バックアップを使った、パソコンの防御・復旧・管理のサービス。', url: SITE + 'growth-cyber-protect.html', areaServed: '山梨県', provider: { '@type': 'Organization', name: '株式会社メディアブレイン', url: SITE } }]);
  page('growth-cyber-protect.html', 'GROWTH CYBER PROTECT｜セキュリティ・バックアップ・PC管理', 'GROWTH CYBER PROTECT（グロース・サイバー・プロテクト）は、Acronis のセキュリティとバックアップを使い、ウイルス対策・パソコンの管理・データの復元を1つの画面で行うサービスです。1台・月額500円（税抜）から。山梨県甲府市のメディアブレイン。', bigHero('GROWTH CYBER PROTECT', 'GROWTH<br><span class="g360-n">CYBER PROTECT</span>', '守る、戻す、見守る。セキュリティ、データの保護と復元、パソコンの管理を、まとめてお任せいただけるサービスです。', STK('svc-security.jpg', 'hands-laptops.jpg')) + `
<section><div class="wrap"><div class="crumb"><a href="index.html">HOME</a> / <a href="service.html">サービス</a> / <a href="growth360.html">GROWTH 360</a> / GROWTH CYBER PROTECT</div>
<div class="split gcp-in"><div class="rv">${sh('About', 'GROWTH CYBER PROTECT とは')}<p class="bz-p">GROWTH CYBER PROTECT（グロース・サイバー・プロテクト）は、Acronis（アクロニス）のセキュリティとバックアップの仕組みを使ったサービスです。ウイルス対策、パソコンの管理、データのバックアップと復元を、1つの管理画面で行います。</p><p class="bz-p">専任のIT担当者がいない会社や施設でも続けられるよう、初期設定から日々の見守りまで、メディアブレインが伴走します。</p><div class="pd-cta">${gcpCta()}</div></div>
<div class="gcp-logo rv"><img src="assets/gcp-logo.png" alt="GROWTH Cyber Protect のロゴ" width="242" height="237"></div></div></div></section>
<section class="soft"><div class="wrap">${sh('Self Check', '「情報セキュリティ6か条」セルフチェック')}
<p class="bz-p rv">IPA（情報処理推進機構）の「中小企業の情報セキュリティ対策ガイドライン」第4.0版で、これまでの「情報セキュリティ5か条」に「バックアップを取ろう!」が加わり、「情報セキュリティ6か条」になりました（<a class="gcp-a" href="https://www.ipa.go.jp/security/guide/sme/about.html" target="_blank" rel="noopener">IPA のページ ↗</a>）。まずは、いまの状態を6つの問いで確かめてみてください。「いいえ」「わからない」がある項目から、対策を始めるのがおすすめです。</p>
<ol class="gcp-six">${SIX.map(([h, t], i) => `<li class="rv${i === 5 ? ' is-key' : ''}"><b>${i + 1}</b><div><h3>${h}${i === 5 ? '<em>特に大切</em>' : ''}</h3><p>${t}</p></div></li>`).join('')}</ol>
<p class="note rv">6つ目のバックアップは、感染や故障のあとに業務を戻すための備えです。ウイルス対策だけでは、暗号化されたデータは元に戻せません。</p></div></section>
<section><div class="wrap">${sh('Feature', '特長')}
<div class="bz-st">${FEAT.map(([h, t], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>
<div class="gcp-figs"><figure class="gcp-fig rv"><img src="assets/gcp/gcp-solution.jpg" alt="セキュリティ・バックアップ・パソコン管理を、1つのソフトと1つの管理画面で" loading="lazy"><figcaption>セキュリティ・バックアップ・パソコン管理を、1つのソフトと1つの管理画面で</figcaption></figure><figure class="gcp-fig rv"><img src="assets/gcp/gcp-restore.jpg" alt="ウイルス対策だけの場合との違い。検知して止め、バックアップから戻す" loading="lazy"><figcaption>ウイルス対策だけの場合との違い。検知して止め、バックアップから戻す</figcaption></figure></div>
<h3 class="bz-h rv" style="margin-top:48px">機能ごとにソフトを組み合わせる場合との違い</h3>
<div class="gcp-tw rv"><table class="pd-tbl gcp-tbl"><thead><tr><th>比べること</th><th>ソフトを組み合わせる場合</th><th>GROWTH CYBER PROTECT</th></tr></thead><tbody>${COMP.map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
<h3 class="bz-h rv" style="margin-top:48px">今のウイルス対策ソフトの契約が残っていても</h3><figure class="gcp-fig rv gcp-fig-w"><img src="assets/gcp/gcp-coexist.jpg" alt="すぐに入れ替える方法と、契約が終わるまで共存させて段階的に移る方法から選べます" loading="lazy"><figcaption>すぐに入れ替える方法と、契約が終わるまで共存させて段階的に移る方法から選べます</figcaption></figure></div></section>
<section class="gcp-sup"><div class="wrap split" style="align-items:center"><div class="im rv"><img src="assets/stock/${STK('jp-callcenter.jpg', 'headset-smile.jpg')}" alt="" loading="lazy"></div><div class="rv">${sh('Support', '導入して終わりにしない')}<p class="bz-p">管理画面で、パソコンごとの保護の状態やアラートをまとめて確認できます。専任の担当者がいなくても、メディアブレインが状況を把握し、プロプランではリモートデスクトップでパソコンに入って対応します。</p><p class="bz-p">専門用語をなるべく使わずにご説明し、地域の窓口として運用を続けて支えます。</p></div></div>
<div class="wrap"><figure class="gcp-fig gcp-fig-w rv"><img src="assets/gcp/gcp-support.jpg" alt="管理画面で保護の状態を見える化し、メディアブレインがリモートで対応するしくみ" loading="lazy"><figcaption>管理画面で保護の状態を見える化し、メディアブレインがリモートで対応します</figcaption></figure></div></section>
<section class="soft" id="plan"><div class="wrap">${sh('Plan', 'プランと料金')}
<div class="gcp-ph gcp-ph-w rv"><img src="assets/stock/${STK('blog-data-backup-basics.jpg')}" alt="" loading="lazy"></div>
<p class="bz-p rv">必要な機能を、必要な台数分だけ月額で使えます。「防御」のプランと「バックアップ」を組み合わせて選べます。1台から始められます。</p>
<div class="gcp-plans">${PLANS.map(([n, en, pr, unit, items, six], i) => `<div class="gcp-plan rv${i === 1 ? ' is-pick' : ''}"><small>${en}</small><h3>${n}</h3><p class="gcp-pr"><b>${pr}</b><span>／${unit}</span></p><ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul><p class="gcp-six-t">6か条の対応項目：${six}</p></div>`).join('')}</div>
<p class="note rv">料金は税抜です。台数やご利用の環境によって、お見積りの内容は変わります。</p></div></section>
<section><div class="wrap split" style="align-items:start"><div class="rv">${sh('For You', 'こんな会社・施設に')}<ul class="pain"><li>専任のIT担当者がいない</li><li>ウイルス対策・バックアップ・パソコン管理のソフトがばらばらで、どの画面を見ればいいか分からない</li><li>バックアップはあるが、本当に元に戻せるか試したことがない</li><li>取引先から、セキュリティ対策の状況を聞かれるようになった</li></ul></div>
<div class="rv"><div class="gcp-ph"><img src="assets/stock/${STK('jp-care.jpg', 'svc-care.jpg')}" alt="" loading="lazy"></div>${sh('Medical & Care', '医療・福祉・保育の現場にも')}<p class="bz-p">患者さま・利用者さまの情報を扱い、システムを止められない現場ほど、「防ぐ」と「戻す」の両方の備えが必要です。専門用語をなるべく使わずにご説明し、まずは大事なサーバーやパソコン1台からのお試しをご提案します。</p></div></div></section>
<section class="soft"><div class="wrap">${sh('Flow', '導入の流れ')}
<div class="gcp-ph gcp-ph-w rv"><img src="assets/stock/${STK('hands-laptops.jpg')}" alt="" loading="lazy"></div>
<div class="bz-st">${STEPS.map(([h, t], i) => `<div class="rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${h}</h3><p>${t}</p></div>`).join('')}</div></div></section>
${faqSec(FAQ)}
<section class="soft"><div class="wrap">${sh('Related', '関連するサービス・商品', 'service.html#k-ict')}
<div class="grid4"><a href="service.html#k-ict" class="bz-link rv"><b>ICT・セキュリティ</b><span>ICTを安心して使える状態に</span><i>VIEW</i></a><a href="products/security.html" class="bz-link rv"><b>オフィスセキュリティ（UTM）</b><span>ネットワークの入口で、まとめて守る</span><i>VIEW</i></a><a href="products/nas.html" class="bz-link rv"><b>NAS</b><span>社内のデータを保管・共有する</span><i>VIEW</i></a><a href="growth360.html" class="bz-link rv"><b>GROWTH 360</b><span>会社の成長を、360度から支えるシリーズ</span><i>VIEW</i></a></div></div></section>
${todoBox(['初期費用・最低契約期間・最低台数・サーバー向けの料金は、元資料に記載がないため書いていません。', 'ロゴは提案資料の画像（242px）を使っています。原寸のロゴデータがあれば差し替えます。'])}
<section><div class="wrap"><div class="post-cta" style="max-width:none"><p>GROWTH CYBER PROTECT のご相談・お見積りは無料です。お問い合わせフォームまたはお電話（${TEL}）でどうぞ。</p>${gcpCta()}</div>
<script type="application/ld+json">${ld}</script></div></section>`);
}

// ---------- 問い合わせリンクの初期値（パラメータのない contact.html へのリンクに、そのページに合う「お問い合わせ種別」「ご関心のあるコト」を付ける） ----------
// 1) ページ内にパラメータ付きの問い合わせボタンがあれば、いちばん多い topic を使う（種別は partner/other ならそのまま、それ以外は consult＝ご相談）
// 2) なければ CONTACT_DEF（パスの先頭一致）。どれにも当たらないページ（トップ・会社概要・休業のお知らせなど）は何も付けない
// （課題ページの「この課題を相談する」「お問い合わせ」はテンプレート側で種別 consult にしている）
{
  const CONTACT_DEF = [
    [/^jindo(\.html|\/)/, 'consult', 'consulting'], [/^consulting\.html$/, 'consult', 'consulting'], [/^e1000/, 'consult', 'consulting'], [/^book\.html$/, 'other', 'consulting'],
    [/^(branding|inner-branding)\.html$/, 'consult', 'brand'], [/^newsletter-service\.html$/, 'consult', 'newsletter'], [/^(recruit|entry)[^/]*\.html$/, 'other', 'other'],
    [/^ai-dev(\.html|\/)/, 'consult', 'ai'], [/^business-food\.html$/, 'other', 'food'], [/^business-bp\.html$|^partner\.html$/, 'partner', 'office'],
    [/^news\/[^/]*(newsletter|mb-story)/, 'consult', 'newsletter'], [/^news\/[^/]*branding-seminar/, 'consult', 'brand'], [/^news\/[^/]*marimo/, 'other', 'food'], [/^news\/[^/]*book-release/, 'other', 'consulting'], [/^news\/[^/]*grow-lab/, 'consult', 'sales'],
  ];
  const SKIPD = /^(sites|story|mbstory|starlight|assets|data|docs|tools|node_modules|\.)/;
  const walkC = (dir, out = []) => { for (const d of readdirSync(join(OUT, dir), { withFileTypes: true })) { const rel = dir ? `${dir}/${d.name}` : d.name; if (d.isDirectory()) { if (!SKIPD.test(rel)) walkC(rel, out); } else if (d.name.endsWith('.html') && !/^(contact|thanks)\.html$/.test(rel)) out.push(rel); } return out; };
  let nLinks = 0, nPages = 0;
  for (const f of walkC('')) {
    let html = readFileSync(join(OUT, f), 'utf8'); const orig = html;
    // ref 付きのリンク（課題・商品のボタン）も数える。topic=other は他にあればそちらを優先（2026-11-29）
    const used = [...html.matchAll(/contact\.html\?kind=([a-z]+)(?:&amp;topic=([a-z]+))?(?:&amp;[^"]*)?"/g)].map((m) => (m[2] === 'other' && /topic=(?!other)[a-z]/.test(html) ? [m[0], m[1], ''] : m));
    let kind = '', topic = '';
    const top = (arr) => { const c = {}; arr.filter(Boolean).forEach((x) => (c[x] = (c[x] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; };
    const def = CONTACT_DEF.find(([re]) => re.test(f));
    if (def) [, kind, topic] = def;
    else if (f !== 'index.html') { const wt = used.filter((m) => m[2]); topic = top(wt.map((m) => m[2])); if (topic) { const k = top(wt.map((m) => m[1])); kind = ['partner', 'other'].includes(k) ? k : 'consult'; } }
    if (kind) html = html.replace(/href="((?:\.\.\/)*contact\.html)"/g, (_, h) => { nLinks++; return `href="${h}?kind=${kind}${topic ? `&amp;topic=${topic}` : ''}"`; });
    // 種別だけのリンク（スマホ下部のバー・帯の「資料請求」など）にも、そのページの関心分野を付ける
    if (topic && topic !== 'other') html = html.replace(/href="((?:\.\.\/)*contact\.html\?kind=[a-z]+)"/g, (_, h) => { nLinks++; return `href="${h}&amp;topic=${topic}"`; });
    if (html !== orig) { writeFileSync(join(OUT, f), html); nPages++; }
  }
  console.log(`contact defaults: ${nLinks} links on ${nPages} pages`);
}

// ---------- sitemap.xml (every indexable page; lab.html and thanks.html are excluded) ----------
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((f) => `<url><loc>${f === 'index.html' ? SITE : SITE + f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

// ---------- assets/search-index.json（サイト内検索の索引。出力済みの HTML から title・description・見出し・本文の先頭を抜く。旧 story/ は除外、sites/ はタイトルと説明だけ） ----------
{
  const SKIP = new Set(['search.html', 'lab.html', 'thanks.html', 'entry.html']);
  const BODY_MAX = 600, BODY_SHORT = 360, HEAD_MAX = 200;
  const SITES_SKIP = /(^|\/)(_original|_tools|thanks|404|category-|hello-world|sample-page|[^/]*-test|post-test|[^/]*privacy)/;
  const CAT = [[/^works\//, '導入実績'], [/^blog\//, 'ブログ'], [/^news\//, 'お知らせ'], [/^jindo\//, '人道'], [/^solutions\//, '課題から探す'], [/^products\//, '取扱商品'], [/^business-|^business\.html|^partner/, '事業案内'], [/^mbstory\//, 'MB STORY'], [/^starlight\//, 'MB STARLIGHT'], [/^sites\/recruit\//, '採用サイト'], [/^sites\//, '専門サイト'], [/^(recruit|e1000)\.html|^recruit-career-/, '採用・ENTRE 1000'], [/^(service|products|solutions|web|branding|inner-branding|newsletter-service|consulting)\.html/, 'サービス'], [/^(vision|company|group|jindo)\.html/, '会社情報']];
  const ent = (t) => decEnt(t.replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))));
  const txt = (h) => ent(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const files = [];
  const walk = (dir) => {
    for (const d of readdirSync(join(OUT, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${d.name}` : d.name;
      if (d.isDirectory()) { if (/^(story|node_modules|assets|data|docs|tools|\.)/.test(rel) || d.name.startsWith('.') || d.name === 'assets') continue; walk(rel); }
      else if (d.name.endsWith('.html') && !SKIP.has(rel) && !(rel.startsWith('sites/') && SITES_SKIP.test(rel.slice(6)))) files.push(rel);
    }
  };
  walk('');
  const idx = [];
  for (const f of files) {
    const html = readFileSync(join(OUT, f), 'utf8');
    if (!f.startsWith('sites/') && /<meta name="robots" content="[^"]*noindex/i.test(html)) continue; // sites/ はプレビュー用コピーで全ページ noindex のため除外しない
    const title = txt((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s*[|｜]\s*株式会社メディアブレイン\s*$/, '');
    if (!title) continue;
    const desc = txt((html.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '');
    const cat = (CAT.find(([re]) => re.test(f)) || [, 'メディアブレイン'])[1];
    let hd = '', body = '';
    // サムネイル: 本文の最初の写真（ロゴ・マーク・アイコンは除く）。サイトのトップから見たパスにする
    let th = '';
    {
      const mm = (html.match(/<main[^>]*>([\s\S]*)<\/main>/i) || [])[1] || '';
      for (const x of mm.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)) {
        const s = x[1].split('?')[0];
        if (/^(https?:|data:)/.test(s) || /logo|mb-mark|icon|\.svg$|\.gif$|ill\//i.test(s)) continue;
        const p = join(dirname(f), s).split('\\').join('/');
        if (!p.startsWith('..') && existsSync(join(OUT, p))) { th = p; break; }
      }
    }
    if (!f.startsWith('sites/')) {
      let m = (html.match(/<main[^>]*>([\s\S]*)<\/main>/i) || [])[1] || (html.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [])[1] || '';
      m = m.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|svg|nav|header|footer|form|button)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<section class="cta-band"[\s\S]*?<\/section>/, ' ').replace(/<div class="crumb">[\s\S]*?<\/div>/, ' ');
      hd = [...new Set([...m.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((x) => txt(x[1])).filter(Boolean))].join(' / ').slice(0, HEAD_MAX);
      body = txt(m.replace(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/gi, ' ')).slice(0, /^(mbstory|news)\//.test(f) ? BODY_SHORT : BODY_MAX);
    }
    idx.push([f, title, cat, desc, hd, body, th]);
  }
  const json = JSON.stringify(idx);
  writeFileSync(join(OUT, 'assets', 'search-index.json'), json);
  console.log(`search-index: ${idx.length} pages, ${Math.round(Buffer.byteLength(json) / 1024)}KB`);
  // 検索結果の「課題解決の提案」用（2026-12-25 黒田さん指示: 検索は課題解決にフィーチャー）。[slug, 課題, リード, 困りごと, 進め方, 使える商品・サービス[[href,名前]], 相談の関心分野, 分類]
  const SCJ = Object.fromEntries(SCATS.map(([id, ja]) => [id, ja]));
  const sol = solutions.map((s) => [s.slug, s.title, s.lead, s.pain || [], (s.steps || []).map(([t]) => t), [...s.means.map(ITEM).filter(Boolean), ...(s.extra || [])].slice(0, 5).map(([h, n]) => [h, n]), s.topic || '', SCJ[s.cat] || '', (idx.find((r) => r[0] === 'solutions/' + s.slug + '.html') || [])[6] || '']);
  writeFileSync(join(OUT, 'assets', 'search-solutions.json'), JSON.stringify(sol));
}

// 専門サイトの全ページに「← コーポレートサイト」ボタン（tools/corp-back.mjs）
import('./tools/corp-back.mjs').then((m) => console.log(`corp-back: ${m.addCorpBack()} files updated`));
