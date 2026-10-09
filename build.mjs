// Static page generator: `node build.mjs` writes *.html next to this file.
// Layout frame follows hakuhodo.co.jp (opening → hero slider → News cards → Pick up → Business tiles → sitemap footer);
// brand, copy and photos come from the current media-b.com (saved under ./assets).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = dirname(fileURLToPath(import.meta.url));
const TEL = '055-268-2960';
const A = (f) => `assets/${f}`;

const NAV = [
  ['e1000.html', 'ENTRE 1000', []],
  ['vision.html', 'ビジョン', [['vision.html#philosophy', '経営理念'], ['vision.html#kokoroe', 'メディアブレインの心得'], ['vision.html#brand', 'ブランドビジョン'], ['company.html', '会社概要']]],
  ['business.html', '事業案内', [['partner.html', 'ビジネスパートナー（OA卸）'], ['business.html#am', 'エリアマーケティング（直販）'], ['business.html#it', 'デジタルソリューション（ICT）'], ['business.html#food', '飲食事業部']]],
  ['service.html', 'サービス', [['service.html#k-sales', 'GROWTH PLUS+（営業にAIを）'], ['service.html#k-energy', '節電・アイグリーズ'], ['service.html#k-web', '売れるHP'], ['service.html#k-people', 'カスハラ対策'], ['service.html#k-office', 'OA・複合機'], ['service.html#k-ict', 'ICT・セキュリティ'], ['service.html#k-place', '場づくり']]],
  ['works.html', '導入実績', []],
  ['news.html', 'お知らせ', []],
  ['recruit.html', '採用情報', []],
  ['company.html', '会社概要', []],
];

const SITE = 'https://www.media-b.com/';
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
<nav id="nav"><ul>${NAV.map(([h, t, sub]) => `<li><a href="${h}"${h === cur ? ' class="on"' : ''}>${t}</a>${sub.length ? `<div class="sub">${sub.map(([sh, st]) => `<a href="${sh}">${st}</a>`).join('')}</div>` : ''}</li>`).join('')}</ul></nav>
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
<div><h4>BUSINESS</h4><ul><li><a href="partner.html">ビジネスパートナー</a></li><li><a href="business.html#am">エリアマーケティング</a></li><li><a href="business.html#it">デジタルソリューション</a></li><li><a href="business.html#food">飲食事業部</a></li></ul></div>
<div><h4>SERVICE</h4><ul><li><a href="service.html">取扱商品・サービス</a></li><li><a href="works.html">導入実績</a></li></ul></div>
<div><h4>INFORMATION</h4><ul><li><a href="news.html">お知らせ</a></li><li><a href="contact.html">お問い合わせ</a></li><li><a href="${PRIVACY}">個人情報の取扱いについて</a></li></ul></div></div>
<div class="copy"><span>© Media Brain Inc. All rights reserved.</span><span>幸福の好循環スパイラル</span></div></div></footer>
<script src="app.js"></script></body></html>`;

const phero = (en, ja, lead) => `<div class="phero" data-en="${en}"><div class="wrap">
<div class="crumb"><a href="index.html">HOME</a> / ${ja}</div><div class="en-l">${en.toUpperCase()}</div><h1>${ja}</h1>${lead ? `<p class="lead" style="margin-top:16px">${lead}</p>` : ''}</div></div>`;

const sh = (en, ja, more) => `<div class="sh rv"><h2>${en}<small>${ja}</small></h2>${more ? `<a class="more" href="${more}">VIEW ALL</a>` : ''}</div>`;

const page = (file, title, desc, body, { noCta = false, splashOn = false, css = '', cls = '', noindex = false } = {}) => {
  if (!noindex) sitemap.push(file);
  writeFileSync(join(OUT, file), head(`${title} | 株式会社メディアブレイン`, desc, css, cls, file, noindex) + (splashOn ? splash : '') + header(file) + body + (noCta ? '' : cta) + footer);
};

// ---------- data (from current media-b.com) ----------
const news = [
  ['2026.10.06', 'メディア掲載', '山梨県甲斐市立敷島中学校3年生の皆さんを対象に、代表・黒田が「山梨で起業しよう！」をテーマに講演しました', ['起業', '講演'], 'n-1006.jpg'],
  ['2026.09.17', 'メディア掲載', '「Biz Hint」に代表 黒田が掲載されました', ['経営', 'DX'], 'n-bizhint.png'],
  ['2026.09.10', 'お知らせ', '【デジタル社内報】MB STORY 2026年9月号を掲載しました', ['社内報', '採用'], 'n-story.webp'],
  ['2026.09.02', 'メディア掲載', 'ダイヤモンド経営者倶楽部にて、代表・黒田が著書と共に紹介されました', ['書籍', '経営'], 'book.webp'],
  ['2026.08.28', 'お知らせ', 'やまなし若者サポートステーション様で、代表 黒田が講演会「職業人講話」に登壇しました', ['講演'], 'n-0828.jpg'],
  ['2026.08.19', 'メディア掲載', '「企業名鑑」に株式会社メディアブレインが掲載されました', ['メディア'], 'n-kigyo.jpg'],
  ['2026.08.10', 'お知らせ', 'グループ会社・株式会社メディコスのニュース（2026忍ジャパンカップ全国大会）', ['グループ'], 'n-medicos.png'],
  ['2026.08.04', 'メディア掲載', '『日経トップリーダー』7月号の書籍紹介に、代表・黒田啓彰の著書が紹介されました', ['書籍'], 'book.webp'],
  ['2026.07.06', 'お知らせ', '2026年 夏季休業のお知らせ', ['休業'], 'n-summer.webp'],
];
const ncard = ([d, c, t, tags, img]) => `<a href="#" class="ncard rv" data-c="${c}"><div class="im"><img src="${A(img)}" alt="" loading="lazy"${img === 'book.webp' ? ' style="object-position:left center"' : ''}></div><div class="meta"><time>${d.slice(2)}</time><span class="ct">${c}</span></div><h3>${t}</h3><div class="tg">${tags.map((x) => '#' + x).join(' ')}</div></a>`;

const services = [
  ['ホームページ・DTPデザイン制作', '専門チームがWebデザイン、ホームページ、ECサイトを制作します。', 'Web', 's-web.jpg'],
  ['複合機（SHARP）', '最新機種から中古まで。カラー・モノクロ両対応でご提案します。', 'OA', 's-copy.jpg'],
  ['Gプリ | GiftPrinter', '本体・保守・トナーなどのプリンターコストをまとめて最適化。', 'OA', 's-gprint.jpg'],
  ['レーザープリンター', 'CANON・EPSONなど各メーカーを、業務に合わせてご提案。', 'OA', 's-laser.jpg'],
  ['トナー・インクカートリッジ', '純正・汎用・リサイクル品から、ご要望に合わせて選べます。', 'OA', 's-toner.jpg'],
  ['コピー機・プリンター修理', '不具合・故障時の修理とメンテナンスに対応します。', 'OA', 's-repair.jpg'],
  ['OA機器レンタル', '会議やイベントにも。必要な期間だけレンタルできます。', 'OA', 's-rental.jpg'],
  ['パソコン・その他機器', '毎日使うパソコンを、用途と予算に合わせてご提案。', 'ICT', 's-pc.jpg'],
  ['ビジネスフォン', '移転・増設・入替まで。通話環境をトータルで整えます。', 'ICT', 'biz-bp.webp'],
  ['オフィス家具', 'デスク・イス・書庫まで、移転や老朽化の入替をサポート。', 'Office', 's-furniture.jpg'],
  ['オフィスセキュリティ', '複雑化するサイバー攻撃に、統合的なセキュリティで備えます。', 'ICT', 's-security.jpg'],
  ['デジタルサイネージ', '店頭・施設の映像表示で、集客と情報発信を支援します。', 'Digital', 's-signage.jpg'],
  ['ビッグパッド', 'ペーパーレス会議や遠隔会議に。プレゼンの説得力を高めます。', 'Digital', 's-bigpad.jpg'],
  ['空気清浄機', 'SHARP プラズマクラスター搭載の業務用空気清浄機。', 'Office', 's-air.jpg'],
];
const works = [
  ['FORTIS フォルティス 様', '見た目や運用の仕方を見直し、ホームページをリニューアル。', ['ホームページ', '流通・小売業'], 'c-fortis.jpg'],
  ['アイリス調剤薬局 竜王店 様', '新店舗オープンにつき看板とTVを設置。', ['デジタルサイネージ', '医療・福祉'], 'c-iris.jpg'],
  ['東京福幸株式会社 様', '見た目や運用の仕方を見直し、ホームページをリニューアル。', ['ホームページ', '不動産・建設業'], 'c-tokyo.jpg'],
  ['デイサービス リハビリ道 様', '新規オープンに合わせて、認知度アップと集客を目指してホームページとチラシを作成。', ['ホームページ', '医療・福祉'], 'c-rehab.jpg'],
  ['のりもの工房 ツカダ 様', '有効な補助金・助成金の情報提供から、感染対策商品の導入までをサポート。', ['感染対策', 'サービス業'], 'c-tsukada.jpg'],
  ['やまもと整骨院 様', 'ホームページ制作を検討する中で、メディアブレインをお選びいただきました。', ['ホームページ', '医療・福祉'], 'c-yamamoto.jpg'],
  ['有限会社シラネ精工 様', '「COCORO NAS」導入で、外部からも安全にアクセスできる環境を実現。', ['セキュリティ', '製造・メーカー'], 'c-shirane1.jpg'],
  ['有限会社シラネ精工 様', '生産工程管理表などの「見える化」をBigPadで実現。会議資料が不要に。', ['ビッグパッド', '製造・メーカー'], 'c-shirane2.jpg'],
  ['株式会社メディコス 様', '施設の認知度アップと会員獲得を目指し、ホームページをリニューアル。', ['ホームページ', 'サービス業'], 'c-medicos.jpg'],
  ['社会福祉法人さかき会 様', '【CI施策支援】「ともに生きる豊かな社会を創る」', ['デジタルソリューション', '医療・福祉'], 'c-sakaki.jpg'],
  ['農業生産法人 清里ジャム 様', '【制作支援】「幸せをビンに詰めて」', ['デジタルソリューション', '農林・水産業'], 'c-jam.jpg'],
];
const card = (h, p, chips, img) => `<a href="#" class="card rv"><div class="im"><img src="${A(img)}" alt="${h}" loading="lazy"></div><h3>${h}</h3><p>${p}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></a>`;

const biz = [
  ['BUSINESS PARTNER', 'OA機器卸売販売事業', 'オフィスサプライ品を幅広く取り揃え、独自の販売管理システムを構築。南アルプス市の物流センターから全国へ発送します。', 'partner.html', 'biz-bp.webp', '全国の販売店様の「売れる」を、支える。'],
  ['AREA MARKETING', 'OA機器・IT直販事業', '「売る」のではなく「お客様の役に立つ」を一番に。今必要な商品・サービスを的確に提案します。', 'business.html#am', 'biz-am.webp', 'お客様の「役に立つ」を、形にする。'],
  ['DIGITAL SOLUTION', 'ICTソリューション・ベンダー事業', 'ITをフル活用し、「実行支援」「現場関与」の高い施策でお客様の問題解決を支援します。', 'business.html#it', 'biz-it.webp', 'お客様の課題を、実行まで伴走する。'],
  ['FOOD SERVICE', '飲食事業部', 'キッチンカーの出店など、地域に根ざした新しい挑戦。', 'business.html#food', 'biz-food.webp', '人が集まり、地域がつながる場をつくる。'],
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
${biz.map(([en, ja, p, , img], i) => `<section${i % 2 ? '' : ' class="soft"'} id="${['bp', 'am', 'it', 'food'][i]}"><div class="wrap split"><div class="im rv"><img src="${A(img)}" alt="${ja}" loading="lazy" style="aspect-ratio:1;max-height:520px"></div><div class="rv"><div class="en-l" style="font-family:var(--en);color:var(--red);font-weight:700;letter-spacing:.24em;font-size:12px">${en}</div><h2 style="font-size:clamp(24px,3vw,38px);font-weight:900;margin:8px 0 16px">${ja}</h2><p class="lead">${p}</p></div></div></section>`).join('')}`);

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
    first: 'HP無料診断レポート（集客・採用・スマホ対応の3観点）を48時間以内に', tags: ['売れるHP', 'ホームページ・DTP制作'], img: 's-web.jpg' },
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
<div class="chips">${k.tags.map((t) => `<span>${t}</span>`).join('')}</div>
<a class="btn" href="contact.html?kind=${(CTA[k.id] || [])[1] || 'consult'}&amp;topic=${k.id}">${(CTA[k.id] || [])[0] || 'このコトを相談する'} →</a></div>
</div></div></section>`).join('\n')}

<section class="band"><div class="wrap">
${sh('How we work', '進め方')}
<div class="quad" style="grid-template-columns:repeat(3,1fr)">
<div class="rv"><b>01</b><h4>診る（無償）</h4><p>まず現状を診断し、結果を数字と言葉でお返しします。売り込みは、その後です。</p></div>
<div class="rv"><b>02</b><h4>決める</h4><p>「どうなりたいか」から逆算して、必要な手段だけをご提案します。</p></div>
<div class="rv"><b>03</b><h4>やり切る</h4><p>導入して終わりにしません。「実行支援」と「現場関与」で、成果が出るまで伴走します。</p></div></div></div></section>

<section><div class="wrap">
${sh('Means', 'コトを支える、モノ・サービス一覧')}
<p class="lead rv" style="margin:-16px 0 32px">お客様のコトを実現するための「手段」として、取り扱う商品・サービスの一覧です。</p>
<div class="grid4">${services.map(([h, p, c, img]) => card(h, p, [c], img)).join('')}</div></div></section>`);

page('works.html', '導入実績｜山梨の企業・店舗の事例', 'OA機器、ICT、ホームページ、サイネージなどの導入事例。導入いただいた山梨の企業・店舗の取り組みを紹介します。', phero('Case Study', '導入実績（コトの実績）', 'お客さまとともに、パートナーシップの精神をもって取り組んだ事例をご紹介します。') + `
<section><div class="wrap"><div class="grid3">${works.map(([h, p, c, img]) => card(h, p, c, img)).join('')}</div></div></section>`);

page('partner.html', 'ビジネスパートナー', 'ご販売店様向けOA機器卸売（ビジネスパートナー部門）。', phero('Business Partner', 'ビジネスパートナー', 'ご販売店様・グループ各社とともに、豊かな市場を創造します。') + `
<section><div class="wrap split"><div class="im rv"><img src="${A('biz-bp.webp')}" alt="" loading="lazy" style="aspect-ratio:1"></div><div class="rv"><div class="sh"><h2>OA機器卸売<small>BPチーム OA・ICT関連商品</small></h2></div>
<p class="lead">オフィスサプライ品を幅広く取り揃え、独自の販売管理システムを構築。山梨県南アルプス市に物流センターを設け、全国のご販売店様へ発送を行っています。</p></div></div></section>
<section class="soft"><div class="wrap">${sh('Group', 'グループ会社')}<div class="grid3"><a href="#" class="card rv"><div class="im"><img src="${A('c-medicos.jpg')}" alt="" loading="lazy"></div><h3>株式会社メディコス</h3><p>フットサルなどスポーツ事業を展開するグループ会社。</p></a></div></div></section>`);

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
<div class="ncards">${news.map(ncard).join('')}</div></div></section>`);

page('recruit.html', '採用情報｜山梨・甲府で働く', 'メディアブレインの採用情報。「ズバ抜けて働きがいのある職場」で、1000社1000人の志の創出に一緒に挑戦しませんか。', phero('Recruit', '採用情報', 'ズバ抜けて働きがいのある職場で、一緒に挑戦しませんか。') + `
<section><div class="wrap split"><div class="im rv"><img src="${A('n-story.webp')}" alt="MB STORY" loading="lazy"></div><div class="rv"><div class="sh"><h2>MB STORY<small>デジタル社内報</small></h2></div><p class="lead">毎月発行のデジタル社内報で、社内の様子や社員をご紹介しています。</p><div class="gp-cta" style="margin-top:28px"><a class="btn" href="entry.html">気軽にエントリー →</a><a class="btn line" href="contact.html?kind=other">採用について問い合わせる</a></div></div></div></section>`);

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
<button class="btn" type="submit" style="justify-self:start">エントリーする →</button><p class="fs" role="status" aria-live="polite"></p></form></div></section>`, { noCta: true });

page('contact.html', 'お問い合わせ｜OA機器・ICT・HPのご相談', 'OA機器・複合機、ICT、ホームページ、採用のご相談はこちら。電話 055-268-2960。山梨県甲府市のメディアブレイン。', phero('Contact', 'お問い合わせ', 'OA機器・ICT・ホームページ・採用など、お気軽にご相談ください。') + `
<section><div class="wrap"><p>お電話でのお問い合わせ　<a class="tel" href="tel:${TEL}">${TEL}</a></p>
<p class="note">受付時間 月～金 9:30～18:00。土日祝日・年末年始・夏期休暇中は、翌営業日以降の対応となります。内容によっては、メール以外の方法でご回答する場合があります。法人のお客様向けのフォームです（個人のお客様への直接販売は行っておりません）。</p>
<form data-form="contact" novalidate>
<label>お問い合わせ種別<small>必須</small><select name="kind" required><option value="">選択してください</option>${opt([['docs', '資料請求'], ['trial', '無料診断・無料試算・無料デモの申し込み'], ['quote', 'お見積り依頼'], ['consult', '導入のご相談'], ['partner', 'ご販売店様（卸）のご相談'], ['other', 'その他']])}</select></label>
<label>ご関心のあるコト<select name="topic" data-l="関心分野"><option value="">選択してください</option>${opt([['sales', '営業が育ち、売上が伸びる（GROWTH PLUS+・AIテレアポ）'], ['energy', '電気代を減らしたい（節電・アイグリーズ）'], ['web', '問い合わせ・応募が来るHP'], ['people', 'カスハラ対策'], ['office', '複合機・プリンター・OA機器'], ['ict', 'ビジネスフォン・PC・セキュリティ'], ['place', 'デジタルサイネージ・ビッグパッド・オフィス家具'], ['other', 'その他']])}</select></label>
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
<div class="ncards">${news.slice(0, 8).map(ncard).join('')}</div></div></section>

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
<div class="grid3">${works.slice(0, 6).map(([h, p, c, img]) => card(h, p, c, img)).join('')}</div></div></section>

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

console.log('built');

// ---------- sitemap.xml (every indexable page; lab.html and thanks.html are excluded) ----------
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((f) => `<url><loc>${f === 'index.html' ? SITE : SITE + f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
