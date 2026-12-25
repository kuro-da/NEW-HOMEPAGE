// 採用サイト（sites/recruit）を一新して書き出す。2026-12-03 黒田さん指示「採用専門サイトも一新」「HPの採用情報を載せていって・別ドメインで行きます」。
// 実行: node sites/recruit/_tools/gen-site.mjs（HPの node build.mjs のあとに）
// - 別ドメイン（mb-recruit.com）で公開するため、HP（../../）への相対リンク・画像参照は使わない。必要な写真は img/ にコピーする。
// - コーポレートサイトへのリンクは CORP（絶対URL）だけ。
// - 募集要項の値は data/jobs.mjs、社内報の記事は data/newsletter.mjs（HP と同じデータ）。幹部座談会は _tools/board.json（旧ページから抜き出した会話）。
// - フォームは form.php（このサイト直下に置く。HP の form.php と同じもの）へ assets/site-form.js で送る。項目名は旧サイトのフォームのまま。
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_JOBS, MID_JOBS, SUPPORT_JOB, CS_JOB, JOB_NOTES, CAREER_POS, jobKey, jobSummary } from '../../../data/jobs.mjs';
import { nlIssues, NL_HIDE } from '../../../data/newsletter.mjs';
// 2026-12-07 黒田さん指示「採用サイトとギャラリーを組み合わせて MB ギャラリー（枠組みはギャラリー）」: TOP は MB WORK GALLERY の枠組みで書き出す
import { galleryHtml } from '../../work-gallery/_gen.mjs';
const SITE_NAME = 'MB WORK GALLERY';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(DIR, '..', '..');
const CORP = 'https://www.media-b.com/';
const TEL = '055-268-2960';
const IG = 'https://www.instagram.com/mb_saiyo/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// ---------- 画像: HP の画像は img/ にコピーして使う ----------
mkdirSync(join(DIR, 'img'), { recursive: true });
const copied = new Set();
const hp = (rel) => { // rel は HP のルートからのパス（assets/...）
  const name = rel.replace(/^assets\//, '').replace(/[\/]/g, '-');
  if (!copied.has(name)) { copyFileSync(join(ROOT, rel), join(DIR, 'img', name)); copied.add(name); }
  return 'img/' + name;
};
const TH = (f) => `assets/wp-content/themes/mb-recruit/images/${f}`; // 旧採用サイトの画像（このサイトの中にある）
const UP = (f) => `assets/wp-content/uploads/${f}`;
const OF = (n, w = 1600) => hp(`assets/office-2026/office-${n}-${w}.webp`);
// フォーム送信の部品は HP と同じものをコピーして使う
copyFileSync(join(ROOT, 'assets/site-form.js'), join(DIR, 'assets/site-form.js'));
copyFileSync(join(ROOT, 'form.php'), join(DIR, 'form.php'));
const LOGO = hp('assets/logo.png') + '?v=20261225';
const MARK = hp('assets/mb-mark-w.png');

// ---------- サイトの構成（メニュー） ----------
const NAV = [
  ['会社を知る', 'ABOUT', [['company.html', 'メディアブレインについて'], ['company.html#mission', '理念・ミッションステイトメント'], ['mediabrain-data.html', '数字で見るメディアブレイン']]],
  ['仕事を知る', 'WORK', [['works.html', 'チームと仕事'], ['job_offer.html#jobs', '募集中の職種'], ['ai-story.html', 'AI開発エンジニアのストーリー']]],
  ['人を知る', 'PEOPLE', [['people.html', '社員インタビュー'], ['board-discussion.html', '幹部座談会']]],
  ['社内報', 'MB STORY', [['mbstory/index.html', '社内報「MB STORY」'], ['mbstory/category-people.html', '社員紹介'], ['mbstory/category-project.html', '取り組み紹介'], ['mbstory/category-welfare.html', '福利厚生'], ['mbstory/index.html#digitalbook', 'デジタルブックで読む']]],
  ['採用情報', 'RECRUIT', [['shinsotsu.html', '新卒採用'], ['career.html', 'キャリア採用'], ['job_offer.html', '募集要項'], ['job_offer.html#faq', 'よくある質問']]],
];

// ---------- 社内報の記事（採用に関係するもの） ----------
const CROP = readdirSync(join(ROOT, 'assets/story/crop')).filter((f) => /\.(jpg|webp)$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const crops = (id, p) => CROP.filter((f) => f.startsWith(`${id}-p${p}-`)).map((f) => `assets/story/crop/${f}`);
// 2026-12-03: 社員紹介・取り組み紹介・福利厚生・代表メッセージ・特集と、採用に関わるレポート・イベント・お知らせ
const PICK = new Set(['202610-aisatsu-undou', '202606-makikomare-tatsujin', '202604-lunch-allstar', '202605-19ki-kickoff', '202604-mb-story-media', '202605-book-zubanuke', '202509-internship', '202509-nenji-hyoushoushiki', '202610-community-project']);
const GROUP = (a) => (a.cat === '社員紹介' ? 'people' : ['代表メッセージ', 'お知らせ', 'イベント', '特集'].includes(a.cat) ? 'company' : 'culture');
const ARTS = nlIssues.flatMap((is) => is.articles.map((a) => ({ ...a, issue: is.id, issueLabel: is.label }))).filter((a) => !NL_HIDE.has(a.slug)).filter((a) => ['社員紹介', '取り組み紹介', '福利厚生', '代表メッセージ'].includes(a.cat) || PICK.has(a.slug))
  .map((a) => { const ph = crops(a.issue, a.page || 1); return { ...a, group: GROUP(a), photos: ph, eye: ph[0] ? hp(ph[0]) : OF(10, 800), href: `mbstory/${a.slug}.html` }; });
const ART_GROUPS = [['people', '社員紹介', 'PEOPLE', '社員一人ひとりの仕事と思いを、社内報のインタビューから。'], ['culture', '制度・取り組み', 'CULTURE', 'パラレルワーク、心得トレーナー、福利厚生など。働く環境づくりの取り組み。'], ['company', '会社のこと', 'COMPANY', '代表メッセージ、キックオフ、表彰式など、会社の歩み。']];
// 社員紹介のうち、トップ・人を知るで先に見せる記事
const FEATURE_PEOPLE = ['202608-pickup-amamiya', '202610-pickup-kwon', '202603-shinnyu-interview', '202512-pickup-nigu', '202605-shinnyu-suzuki'];
const artBy = (slug) => ARTS.find((a) => a.slug === slug);

// ---------- 共通の部品 ----------
const pre = (d) => '../'.repeat(d);
const fix = (html, d) => (d ? html.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/|data:)([^"]+)"/g, (m, k, v) => `${k}="${pre(d)}${v}"`) : html);
const header = (cur) => `<header class="rs-hd" id="top">
<a class="rs-logo" href="index.html" aria-label="メディアブレイン採用サイト トップ"><img src="${LOGO}" alt="mediaBRAIN" width="320" height="55"><span>${SITE_NAME}</span></a>
<nav class="rs-nav" aria-label="メニュー">${NAV.map(([jp, en, items]) => `<div class="rs-dd${items.some(([h]) => h.split('#')[0] === cur) ? ' on' : ''}"><a class="rs-top" href="${items[0][0]}"><small>${en}</small>${jp}</a><div class="rs-sub">${items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div></div>`).join('')}</nav>
<div class="rs-act"><a class="rs-btn rs-entry" href="job_offer.html#entry">エントリー</a>
<details class="rs-m"><summary aria-label="メニューを開く"><i></i><i></i><i></i></summary><div class="rs-m-in">${NAV.map(([jp, en, items]) => `<div><p><small>${en}</small>${jp}</p>${items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>`).join('')}<a class="rs-btn" href="job_offer.html#entry">エントリーする</a><a class="rs-btn line" href="job_offer.html?job=talk#entry">まずは話を聞いてみる</a></div></details></div>
</header>`;
const cta = `<section class="rs-cta"><div class="rs-in">
<p class="rs-en">JOIN US</p><h2>まずは、話を聞きに来ませんか。</h2>
<p>職種が決まっていなくても大丈夫です。エントリーフォームで「まずは話を聞いてみたい」を選べます。</p>
<div class="rs-btns"><a class="rs-btn white" href="job_offer.html#entry">エントリーする →</a><a class="rs-btn line-w" href="job_offer.html?job=talk#entry">まずは話を聞いてみる（カジュアル面談）</a></div>
<p class="rs-tel">お電話でのご相談 <a href="tel:${TEL}">${TEL}</a>（採用担当）</p></div></section>`;
const footer = `<footer class="rs-ft"><div class="rs-in">
<div class="rs-ft-l"><a class="rs-logo" href="index.html"><img src="${MARK}" alt="" width="60" height="60"><span>mediaBRAIN<br>RECRUIT</span></a>
<p>株式会社メディアブレイン<br>〒400-0046 山梨県甲府市下石田2-14-8<br>TEL ${TEL}</p></div>
<nav class="rs-ft-nav" aria-label="サイトマップ">${NAV.map(([jp, en, items]) => `<div><p>${jp}</p>${items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>`).join('')}</nav>
</div>
<div class="rs-in rs-ft-b"><a href="${CORP}" target="_blank" rel="noopener">コーポレートサイト ↗</a><a href="${IG}" target="_blank" rel="noopener">新卒採用 Instagram ↗</a><a href="privacy.html">個人情報保護方針</a><small>© mediaBRAIN Co., Ltd.</small></div>
</footer>
<div class="rs-bar"><a href="job_offer.html#entry">エントリー</a><a href="job_offer.html?job=talk#entry">話を聞いてみる</a></div>`;

const page = (file, title, desc, body, { cur = file, cta: withCta = true, extraHead = '', job = '' } = {}) => {
  const d = file.split('/').length - 1;
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}｜メディアブレイン採用サイト</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}｜メディアブレイン採用サイト">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${OF(11)}">
<link rel="icon" href="${UP('2021/02/cropped-icon-32x32.png')}">
<link rel="apple-touch-icon" href="${UP('2021/02/cropped-icon-180x180.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800&family=Noto+Sans+JP:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/rs.css">
${extraHead}
</head>
<body${job ? ` data-job="${job}"` : ''}>
<!-- メディアブレイン採用サイト。sites/recruit/_tools/gen-site.mjs で書き出し（手で直さない） -->
${header(cur)}
<main>
${body}
</main>
${withCta ? cta : ''}
${footer}
<script src="assets/rs.js" defer></script>
</body>
</html>
`;
  mkdirSync(dirname(join(DIR, file)), { recursive: true });
  writeFileSync(join(DIR, file), fix(html, d));
};

// 見出し
const sh = (en, jp, lead = '') => `<div class="rs-sh"><p class="rs-en">${en}</p><h2>${jp}</h2>${lead ? `<p class="rs-lead">${lead}</p>` : ''}</div>`;
const pageHero = (en, jp, lead, img, crumbs = []) => `<section class="rs-ph"><div class="rs-ph-im"><img src="${img}" alt="" fetchpriority="high"></div><div class="rs-in"><p class="rs-crumb"><a href="index.html">TOP</a>${crumbs.map(([h, t]) => ` / <a href="${h}">${t}</a>`).join('')} / ${jp}</p><p class="rs-en">${en}</p><h1>${jp}</h1>${lead ? `<p>${lead}</p>` : ''}</div></section>`;
const artCard = (a) => `<a class="rs-art" href="${a.href}"><span class="im"><img src="${a.eye}" alt="" loading="lazy"></span><span class="tx"><small>${a.cat}｜${a.issueLabel.replace(/（.*/, '')}</small><b>${esc(a.title)}</b></span></a>`;

// ---------- 数字（2025年3月時点。旧「一目でわかるメディアブレイン」の値） ----------
const DATA = [
  ['男女比', [['男性', '45', '%'], ['女性', '55', '%']], 'danjohi_seikishain.png', ''],
  ['正規社員', [['', '100', '%']], 'seikishain.webp', '※飲食事業を除く'],
  ['新卒採用定着率', [['', '100', '%']], 'shinzotsu.png', '※直近3年間'],
  ['勤続年数', [['平均', '4.55', '年']], 'kinzoku.png', '※毎年新入社員採用<br>※新卒〜勤続15年社員まで在籍'],
  ['社員の平均年齢', [['', '36.1', '歳']], 'heikinnenrei.png', '※同規模一般企業の平均年齢46歳<br>新卒採用を積極的に行っています'],
  ['女性管理職比率', [['', '60', '%']], 'joseikanrishoku.png', '部長：女性1名 男性1名<br>次長：女性1名 男性1名<br>課長：女性1名'],
  ['障がい者雇用率', [['', '6.66', '%']], 's-koyou.png', '※国で定められた法定雇用率は2.5%<br>社会福祉法人へ業務委託を行うなど、雇用創出も果たしています'],
  ['月平均所定外労働時間', [['', '3.45', '時間']], 'zangyo.png', ''],
  ['年間休日数', [['', '140', '日以上']], 'kyujitsu.png', '※過去4年間、140日以上を継続中<br>（141日〜145日・実績による）'],
  ['週休3日制', [['月に', '1', '日']], 'kyujitsu.png', '導入中（現在は月に1日）<br>※給与・勤務時間に影響はありません'],
  ['有給取得率', [['', '80.65', '%']], 'yukyu.png', ''],
  ['女性の育児休暇取得率・復帰率', [['', '100', '%']], '../../2026/10/fukusyoku.png', ''],
  ['売上高', [['2024年', '27.41', '億円'], ['2025年', '25.5', '億円']], 'uriage.png', '（グループ合計 38.5億円）'],
];
const num = (v) => `<span class="rs-num" data-count="${v}">${v}</span>`;
const dataCard = ([t, vals, img, note], small = false) => `<div class="rs-dc${small ? ' sm' : ''}"><h3>${t}</h3><p class="rs-dv">${vals.map(([l, v, u]) => `<span>${l ? `<em>${l}</em>` : ''}${num(v)}<small>${u}</small></span>`).join('')}</p>${!small && note ? `<p class="rs-dn">${note}</p>` : ''}${small ? '' : `<img src="${UP('2025/04/' + img)}" alt="" loading="lazy">`}</div>`;

// ---------- 募集職種 ----------
const OPEN = [
  { ...NEW_JOBS.find((j) => j.k === 'dealer'), short: '内勤営業', page: 'job-dealer-sales.html', img: OF(2, 800), hero: OF(2), chips: ['新卒', '正社員', '未経験歓迎'] },
  { ...NEW_JOBS.find((j) => j.k === 'consulting'), short: 'オフィスコンサルティング（外勤営業）', page: 'job-office-consulting.html', img: OF(3, 800), hero: OF(3), chips: ['新卒', '正社員', '未経験歓迎'] },
  { ...NEW_JOBS.find((j) => j.k === 'ai'), short: 'AI開発エンジニア', page: 'job-ai.html', img: OF(1, 800), hero: OF(1), chips: ['新卒・キャリア', '正社員', '未経験者大歓迎'] },
  { ...SUPPORT_JOB, short: 'セールスサポート', page: 'job-sales-support.html', img: OF(9, 800), hero: OF(9), chips: ['新卒・中途', '正社員／時短社員', '未経験OK'] },
];
const jobCard = (j, i) => `<a class="rs-job" href="${j.page}"><span class="im"><img src="${j.img}" alt="" loading="lazy"></span><span class="tx"><small>JOB ${String(i + 1).padStart(2, '0')}</small><b>${j.short}</b><span class="rs-chips">${j.chips.map((c) => `<i>${c}</i>`).join('')}</span><span class="rs-sum">${jobSummary(j).map(([t, d]) => `<span><em>${t}</em>${d}</span>`).join('')}</span><span class="go">募集要項を見る →</span></span></a>`;
// HP 向けのリンク（AI開発のストーリー）は、このサイトのページへ
const tbl = (rows) => `<table class="rs-tbl">${rows.map(([t, d]) => `<tr><th>${t}</th><td>${String(d).replace('href="recruit-ai-story.html" target="_blank" rel="noopener"', 'href="ai-story.html"').replace('ストーリーを読む ↗', 'ストーリーを読む →')}</td></tr>`).join('')}</table>`;
const notes = `<dl class="rs-notes">${JOB_NOTES.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
const jobAcc = (j, mid, open = false) => `<details class="rs-acc" id="${mid ? 'cj' : 'job'}-${j.k}"${open ? ' open' : ''}><summary><small>${j.en}</small><b>${j.title}</b><span class="tg">${j.tag}</span><span class="sal">${j.salary}</span></summary><div class="rs-acc-b">${tbl(j.rows)}<p class="rs-btns"><a class="rs-btn" href="job_offer.html?job=${jobKey(j, mid)}#entry">この職種にエントリー →</a></p></div></details>`;

// 選考の流れ（2026-12-03 黒田さん指示: 書類選考→1次面接（筆記試験あり）→最終面接）
const FLOW = [['エントリー', '応募フォームに必要事項を入力して送信してください。'], ['書類選考', ''], ['1次面接', '筆記試験があります。'], ['最終面接', ''], ['内定', '']];
const flowSec = `<section class="rs-sec soft" id="flow"><div class="rs-in">${sh('SELECTION FLOW', '選考の流れ', '選考の前に、カジュアル面談（話を聞くだけ）もできます。エントリーフォームの種別で「カジュアル面談（話を聞くだけ）」を選んでください。')}<ol class="rs-flow">${FLOW.map(([t, d], i) => `<li><small>STEP ${String(i + 1).padStart(2, '0')}</small><b>${t}</b>${d ? `<p>${d}</p>` : ''}</li>`).join('')}</ol></div></section>`;

// ---------- エントリーフォーム（項目名は旧サイトのまま。form.php の recruit） ----------
const TALK = 'まずは話を聞いてみたい';
const OPT_GROUPS = [
  ['新卒採用', NEW_JOBS.map((j) => [jobKey(j), `【新卒】${j.title}`])],
  ['キャリア採用', [...MID_JOBS.map((j) => [jobKey(j, true), `【キャリア】${j.title}`]), ...CAREER_POS.map(([k, n]) => [k, `【キャリア】${n}`])]],
  ['そのほか', [[SUPPORT_JOB.key, `${SUPPORT_JOB.name}（${SUPPORT_JOB.sub}）`], [CS_JOB.key, `${CS_JOB.name}（${CS_JOB.sub}）`], ['talk', TALK]]],
];
const OPT = Object.fromEntries(OPT_GROUPS.flatMap(([, xs]) => xs));
const OPT_ALIAS = { 'dealer-sales': 'new-dealer', 'office-consulting': 'new-consulting', ai: 'new-ai' };
const optOf = (k) => OPT[OPT_ALIAS[k] || k];
const CASUAL = 'カジュアル面談（話を聞くだけ）';
const req = '<span class="rq">必須</span>', any = '<span class="an">任意</span>', either = '<span class="rq">どちらか必須</span>';
const form = `<section class="rs-sec" id="entry"><div class="rs-in rs-narrow">${sh('ENTRY', 'エントリーフォーム', '応募はこのフォームで受け付けています。職種が決まっていない方や、まずは話を聞いてみたい方は、応募職種で「まずは話を聞いてみたい」を、種別で「カジュアル面談（話を聞くだけ）」を選んでください。')}
<form class="rs-form" action="form.php" method="post" data-site-form="recruit" data-thanks="thanks.html" aria-label="エントリーフォーム">
<input type="hidden" name="_site" value="recruit">
<label><span class="fl">種別${req}</span><select name="menu-19" id="apply-type" required><option value="">選択してください</option>${['新卒採用', '中途採用', CASUAL, 'インターン', '会社見学'].map((o) => `<option>${o}</option>`).join('')}</select></label>
<label><span class="fl">応募職種${any}</span><select name="menu-566" id="apply-job"><option value="">選択してください</option>${OPT_GROUPS.map(([g, xs]) => `<optgroup label="${g}">${xs.map(([, t]) => `<option>${t}</option>`).join('')}</optgroup>`).join('')}</select></label>
<label><span class="fl">お名前${req}</span><input type="text" name="your-name" required placeholder="（全角）" autocomplete="name"></label>
<label><span class="fl">フリガナ${req}</span><input type="text" name="your-kana" required placeholder="（全角）"></label>
<label><span class="fl">住所${any}</span><input type="text" name="your-ad" placeholder="（全角）" autocomplete="street-address"></label>
<label><span class="fl">電話番号${either}</span><input type="tel" name="your-tel" placeholder="（半角）" autocomplete="tel"></label>
<label><span class="fl">メールアドレス${either}</span><input type="email" name="your-email" placeholder="（半角英数字）" autocomplete="email"></label>
<p class="rs-fn">電話番号かメールアドレスの、どちらかをご入力ください。</p>
<label><span class="fl">現在の状況${any}</span><select name="menu-521"><option value="">選択してください</option><option>在職中</option><option>離職中</option><option>在学中</option></select></label>
<label><span class="fl">お問い合わせ・自由記入欄${any}</span><textarea name="your-message" rows="6" maxlength="2000"></textarea></label>
<label class="rs-agree"><input type="checkbox" name="acceptance-686" value="1"><span><a href="privacy.html" target="_blank" rel="noopener">個人情報保護方針</a>に同意します</span></label>
<p class="rs-btns center"><button class="rs-btn" type="submit">送信する</button></p>
</form>
<script>
(function(){
  var f = document.querySelector('form[data-site-form="recruit"]'); if (!f) return;
  // 電話・メールのどちらもない時は送らない（assets/site-form.js より先に止める）
  f.addEventListener('submit', function(e){
    var t = f.querySelector('[name="your-tel"]'), m = f.querySelector('[name="your-email"]');
    if (!t.value.trim() && !m.value.trim()) { e.preventDefault(); e.stopImmediatePropagation(); alert('電話番号かメールアドレスの、どちらかをご入力ください。'); t.focus(); }
  }, true);
  var map = ${JSON.stringify(Object.fromEntries([...Object.keys(OPT), ...Object.keys(OPT_ALIAS)].map((k) => [k, optOf(k)])))};
  var sel = document.getElementById('apply-job'), typ = document.getElementById('apply-type'), touched = false;
  var typeOf = function(v){ return !v ? '' : v === ${JSON.stringify(TALK)} ? ${JSON.stringify(CASUAL)} : v.indexOf('【新卒】') === 0 ? '新卒採用' : '中途採用'; };
  typ.addEventListener('change', function(){ touched = true; });
  sel.addEventListener('change', function(){ if (!touched) typ.value = typeOf(sel.value); });
  var pick = function(k){ if (!map[k]) return; sel.value = map[k]; if (!touched) typ.value = typeOf(sel.value); };
  // 「応募する」「話を聞いてみる」（data-job）で、このページのフォームの職種を選ぶ
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[data-job]'); if (a) pick(a.getAttribute('data-job')); });
  var m = location.search.match(/[?&]job=([a-z-]+)/);
  if (m) pick(m[1]); else if (document.body.getAttribute('data-job')) pick(document.body.getAttribute('data-job'));
})();
</script>
<script src="assets/site-form.js" defer></script>
</div></section>`;

// ================= ページ =================

// 採用サイトTOPとしてギャラリーに足す見た目（assets/gallery.css の末尾に付ける）
const GALLERY_SITE_CSS = `
/* ---- 採用サイトTOPとして（2026-12-07 gen-site.mjs が足す） ---- */
.zk-hd{justify-content:flex-start}.wg-nav{margin-left:auto}
@media (max-width:1100px){.zk-pill{margin-left:auto}}
.wg-menu{position:relative;pointer-events:auto}
.wg-menu summary{list-style:none;cursor:pointer;font-family:var(--en);font-size:13px;letter-spacing:.08em;background:#000;border:1px solid #444;border-radius:999px;padding:11px 18px;transition:.2s}
.wg-menu summary::-webkit-details-marker{display:none}
.wg-menu summary:hover,.wg-menu[open] summary{background:#fff;color:var(--ink);border-color:#fff}
.wg-menu-in{position:absolute;right:0;top:calc(100% + 8px);width:min(600px,calc(100vw - 80px));max-height:calc(100svh - 110px);overflow:auto;background:#000;border:1px solid #333;padding:26px;display:grid;grid-template-columns:repeat(2,1fr);gap:22px 26px}
.wg-menu-in p{margin:0 0 6px;font-family:var(--en);font-size:12px;letter-spacing:.1em;color:#ff5a53}
.wg-menu-in div a{display:block;padding:7px 0;font-size:14px;font-weight:700;border-bottom:1px solid #222}
.wg-menu-in div a:hover{color:#ff5a53}
.wg-menu-in .zk-b{grid-column:span 2;text-align:center;padding:14px}
.wg-c{justify-content:center;text-align:center}
.zk-people .zk-btns,.zk-data .zk-btns,.zk-rel .zk-btns{margin-top:48px}
.zk-people .zk-b.line,.zk-data .zk-b.line,.zk-rel .zk-b.line{border-color:var(--ink);color:var(--ink)}
.zk-people .zk-b:hover,.zk-data .zk-b:hover,.zk-rel .zk-b:hover{background:var(--ink);color:#fff}
.wg-about{padding-top:0}
.wg-about .zk-pt strong{background:linear-gradient(transparent 62%,rgba(219,29,22,.6) 62%)}
.wg-3{grid-template-columns:repeat(3,1fr)}
.wg-work{border-top:1px solid #2a2a2e}
.wg-work-l{max-width:780px;margin:28px 0 0;font-size:16px;line-height:2.1;color:#c9c9d1}
.wg-work .zk-rc b{font-size:19px}
.wg-rc-d{display:block;margin-top:6px;font-size:13.5px;line-height:1.8;color:#b9b9c2}
.wg-story{border-bottom:1px solid #d8d4ca}
.wg-ftnav{width:100%;max-width:1100px;display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin:0 auto 24px;text-align:left}
.wg-ftnav p{margin:0 0 8px;color:#fff;font-weight:900;font-size:12px;letter-spacing:.04em}
.wg-ftnav a{display:block;padding:3px 0;color:#9a9aa2}.wg-ftnav a:hover{color:#fff}
@media (max-width:1000px){.wg-3{grid-template-columns:1fr 1fr}.wg-ftnav{grid-template-columns:repeat(2,1fr)}}
@media (max-width:760px){.wg-3{grid-template-columns:1fr}.wg-menu-in{grid-template-columns:1fr;width:calc(100vw - 56px);right:-10px}.wg-menu-in .zk-b{grid-column:auto}.wg-menu summary{padding:9px 12px;font-size:12px}}
`;

// 2026-12-07 黒田さん指示: チーム名は「ビジネスパートナー」「オフィスコンサルティング」「AI開発・Web制作・マーケティング/デジタル開発」（旧: エリアマーケティング・ITソリューション）
const TEAMS = [
  ['bp', 'ビジネスパートナーチーム', 'BUSINESS PARTNER TEAM', '全国のOAディーラー様への、提案型の法人営業', 'ビジネスパートナーチームでは、OAディーラー様への提案型の法人営業を行っています。プリンター消耗品や、SHARP製品など、さまざまな商品・サービスをご提案しています。お取引先企業様も官公庁、上場企業、事務機器系販売店、量販店などさまざまで、継続した取引実績があります。多様なご要望にお応えできるよう、独自の在庫の配送センターを構え、迅速に対応・お届けできる体制を整えています。', ['提案能力', '交渉力', '商品知識力'], [TH('img--bp_member-03.webp'), TH('mg--bp_member-01-5.webp'), TH('img--bp_member-04-02.webp')], 'job-dealer-sales.html', '内勤営業（ビジネスパートナー）の募集要項'],
  ['oc', 'オフィスコンサルティングチーム', 'OFFICE CONSULTING TEAM', '表で活躍する、メディアブレインいちばんの要', 'メディアブレインの業績の多くを担っているのがオフィスコンサルティングチーム。主な仕事は、お客様がいま必要としている商品やサービスを把握し、的確に提案していくことです。「売る」のではなく「お客様の役に立つ」ことを一番に考えて行動しています。「まずはやってみよう！」という共通認識のもと、チーム一丸となって業務にあたっています。お客様にとっていちばん役に立てる商品やサービスを提案し続ける、メディアブレインの「顔」です。', ['提案能力', 'コミュニケーションスキル', '商品知識力'], [TH('img--am_member-01.webp'), TH('img--am_member-03-4.png'), TH('img--am_member-04.webp')], 'job-office-consulting.html', 'オフィスコンサルティング（外勤営業）の募集要項'],
  ['ai', 'AI開発・Web制作・マーケティング/デジタル開発チーム', 'AI DEVELOPMENT TEAM', 'ITで、アナログを加速する', 'ITをフル活用し、お客様の「問題解決」や「顧客要求」を実現します。Web制作、DTP関連のデザイン・制作・印刷まで行っています。ヒアリングからディレクション、デザイン制作までを一貫して行うことで、より迅速にお客様のニーズに合った商品やサービスを提供します。', ['ヒアリング力', 'IT関連知識力', 'デザイン力'], [TH('img--it_member-01-2.webp'), TH('img--it_member-02.webp'), TH('img--it_member-03.webp')], 'job-ai.html', 'AI開発エンジニアの募集要項'],
];

// ---------- TOP（MB WORK GALLERY の枠組み。2026-12-07） ----------
// 枠組み（写真の壁・タイトル・Work is art.・BEHIND THE GALLERY・人・ENTRE 1000・DATA・JOBS・RELATED）は sites/work-gallery/_gen.mjs。
// ここでは採用サイトTOPにあった中身（ABOUT・仕事を知る・数字・職種・社内報・サイトのメニュー）を、ギャラリーの見た目で差し込む。
{
  const GA = (p) => hp('assets/' + p); // ギャラリーの写真（HP の assets からのパス）を img/ にコピー
  const ICONS = {
    person: '<svg viewBox="0 0 80 80"><circle cx="40" cy="24" r="12"/><path d="M16 72c0-14 10-24 24-24s24 10 24 24"/></svg>',
    stay: '<svg viewBox="0 0 80 80"><path d="M14 66h52M22 66V34l18-14 18 14v32"/><path d="M34 66V48h12v18"/></svg>',
    lead: '<svg viewBox="0 0 80 80"><circle cx="26" cy="22" r="9"/><circle cx="54" cy="22" r="9"/><path d="M10 64c0-10 7-18 16-18s16 8 16 18M38 64c0-10 7-18 16-18s16 8 16 18"/></svg>',
    badge: '<svg viewBox="0 0 80 80"><circle cx="40" cy="32" r="20"/><path d="M28 48l-6 24 18-8 18 8-6-24"/></svg>',
  };
  // 数字（2025年3月時点。DATA の値。年間休日・週休3日制・新卒の定着率はギャラリー側のカード）。2026-12-25 離職率は載せない（指示）
  const dataCards = [
    ['sky', 'wide', '女性管理職比率', '60', '%', '部長：女性1名・男性1名、次長：女性1名・男性1名、課長：女性1名（2026年12月時点）。', 'lead'],
    ['cream', 'wide', '正規社員', '100', '%', '社員はすべて正規社員です（飲食事業を除く。2025年3月時点）。', 'badge'],
  ];
  const navGroups = (cls = '') => NAV.map(([jp, en, items]) => `<div${cls}><p>${en}　${jp}</p>${items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>`).join('');
  const TEAMS3 = TEAMS.map(([, t, , d, , , ims]) => [t, d, ims[0]]);
  const html = galleryHtml(GA, {
    formJs: 'assets/site-form.js', privacy: 'privacy.html', // メディコスの応募フォーム
    desc: 'メディアブレイン（山梨県甲府市）の採用サイト「MB WORK GALLERY」。Work is art. はたらく人と仕事、募集中の職種、社員インタビュー、社内報、数字で見るメディアブレイン。新卒・キャリア採用のエントリーはこちら。',
    head: `<meta property="og:type" content="website">
<meta property="og:title" content="${SITE_NAME}｜メディアブレイン採用サイト">
<meta property="og:image" content="${OF(11)}">
<link rel="icon" href="${UP('2021/02/cropped-icon-32x32.png')}">
<link rel="apple-touch-icon" href="${UP('2021/02/cropped-icon-180x180.png')}">`,
    nav: `<nav class="wg-nav" aria-label="このページの中"><a href="#about">ABOUT</a><a href="#people">PEOPLE</a><a href="#work">WORK</a><a href="#data">DATA</a><a href="#jobs">JOBS</a><a href="#story">MB STORY</a></nav>`,
    menu: `<details class="wg-menu"><summary>MENU</summary><div class="wg-menu-in">${navGroups()}<a class="zk-b" href="job_offer.html#entry">エントリーする →</a><a class="zk-b line" href="job_offer.html?job=talk#entry">まずは話を聞いてみる（カジュアル面談）</a></div></details>`,
    about: `<section class="zk-proj wg-about" id="about"><div class="zk-w">
<h2 class="zk-bigen rv">ABOUT US</h2>
<p class="zk-lab rv">“働く”って、何だろう？</p>
<div class="zk-pt">
<p class="zk-lead rv">100年後も続く、<br>だれもが共に輝く地域（未来）を、<br>共に創りませんか？</p>
<p class="rv">メディアブレインは、山梨で1番、社員が楽しいと思える会社をめざしています。</p>
<p class="rv">メディアブレインでは、ただ「働く」ということを目的としていません。私たちが定義する、企業における社員のしあわせの土台は、<strong>社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること</strong>です。そのような企業をつくっていく覚悟を持ち、そこからさまざまなしあわせが派生していくと考えています。</p>
<p class="rv">私【個人】と、私たち【企業】がより良くなっていくためには、私たちを取り巻く方々・お客様・環境・地域なども共に良くなっていくことが必要不可欠です。私たちはそれらステークホルダーとつながり、存在しているからです。</p>
<p class="rv">私たちと一緒に、山梨を、地域を、より良くしていきませんか？</p>
<p class="rv"><a class="zk-b line" href="company.html">メディアブレインについて →</a></p></div></div></section>`,
    people: `<div class="zk-w"><div class="zk-btns wg-c"><a class="zk-b" href="people.html">社員インタビューをもっと見る →</a><a class="zk-b line" href="board-discussion.html">幹部座談会を読む →</a></div></div>`,
    icons: ICONS,
    dataCards,
    dataNote: '※ 出典: 募集要項、会社概要。年間休日・週休3日制・新卒の定着率・女性管理職比率は2026年12月時点、正規社員は2025年3月時点。',
    data: `<div class="zk-btns wg-c"><a class="zk-b" href="mediabrain-data.html">数字で見るメディアブレイン（すべての数字）→</a></div>`,
    work: `<section class="zk-jobs wg-work" id="work"><div class="zk-w">
<h2 class="zk-bigen rv">OUR WORK</h2>
<p class="zk-lab rv">仕事を知る</p>
<p class="wg-work-l rv">メディアブレインは、OA・ICT関連商品を扱う総合商社です。全国の販売店様向けのOAディーラー販売、山梨県を拠点にした複合機の販売・保守、Web・EC制作やWebマーケティング、IT導入支援まで。お客様の課題解決や事業の発展に、最適なサービスを届けています。</p>
<div class="zk-rg wg-3">${TEAMS3.map(([t, d, im]) => `<a class="zk-rc rv" href="works.html"><span class="zk-rim"><img src="${im}" alt="" loading="lazy" decoding="async"></span><small>TEAM</small><b>${t}</b><span class="wg-rc-d">${d}</span></a>`).join('')}</div>
<div class="zk-btns"><a class="zk-b" href="works.html">チームと仕事を見る →</a><a class="zk-b line" href="ai-story.html">AI開発エンジニアのストーリー</a></div></div></section>`,
    jobs: `<p class="zk-mid rv">そのほか：<a href="job-sales-support.html">セールスサポート（新卒・中途／正社員・時短社員）</a><a href="job_offer.html">募集要項をすべて見る</a><a href="job_offer.html#faq">よくある質問</a></p>`,
    story: `<section class="zk-rel wg-story" id="story"><div class="zk-w">
<h2 class="zk-bigen dark rv">MB STORY</h2>
<p class="zk-lab dark rv">社内報｜毎月発行している社内報「MB STORY」。社内の取り組みや制度、イベントの様子をお届けしています。</p>
<div class="zk-rg wg-3">${ARTS.filter((a) => a.group !== 'people').slice(0, 3).map((a) => `<a class="zk-rc rv" href="${a.href}"><span class="zk-rim"><img src="${a.eye}" alt="" loading="lazy" decoding="async"></span><small>${a.cat}</small><b>${esc(a.title)}</b></a>`).join('')}</div>
<div class="zk-btns wg-c"><a class="zk-b" href="mbstory/index.html">社内報「MB STORY」を読む →</a><a class="zk-b line" href="mbstory/index.html#digitalbook">デジタルブックで読む →</a></div></div></section>`,
    footer: `<nav class="wg-ftnav" aria-label="サイトマップ">${navGroups()}</nav><a href="privacy.html">個人情報保護方針</a><a href="${IG}" target="_blank" rel="noopener">新卒採用 Instagram ↗</a>`,
  });
  writeFileSync(join(DIR, 'index.html'), html);
  // ギャラリーの見た目（sites/work-gallery/gallery.css）＋採用サイトTOPとしての追加分
  writeFileSync(join(DIR, 'assets/gallery.css'), readFileSync(join(ROOT, 'sites/work-gallery/gallery.css'), 'utf8') + GALLERY_SITE_CSS);
  // 前に置いていた gallery/ は TOP へ
  mkdirSync(join(DIR, 'gallery'), { recursive: true });
  writeFileSync(join(DIR, 'gallery/index.html'), `<!DOCTYPE html>\n<html lang="ja"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0;url=../index.html"><link rel="canonical" href="../index.html"><title>${SITE_NAME}</title></head><body><a href="../index.html">${SITE_NAME} へ</a></body></html>\n`);
}

// ---------- 会社を知る ----------
{
  const MS = [['正しい考え方', '「調和・主体性・自責」は、メディアブレインの心です。全員がこれを自分の心として受け入れ、理解し、実践します。'], ['経営理念', '私たちの経営理念は、「幸せの好循環スパイラル」です。常に「私たちを取り巻くすべての人たちの幸せが一点の矛盾もなくスパイラルになる」ことを目指し、そのために永続性のある「売上」・「利益」を確保して行きます。'], ['組織・指示・判断', '私たちは決められた権限に従って出された指示を厳守します。組織である以上、自己判断で指示を拒んだり、変更したりすることは許されません。ただし、指示を受ける側は、正しく理解するために、疑問、不明点がある場合は、礼儀正しく理由を問い、意見を言います。また会社や上司は、それらの声に必ず耳を傾けます。'], ['自責主義', '私たちは徹底的に官僚主義と戦います。無用な形式主義、責任を転嫁するような姿勢、既得権を守ろうとする行為を認めません。メディアブレインは、自分自身で責任を引き寄せる姿勢を尊びます。自責で捉えることを徹底します。自責とは、問題の本質が外部環境によるものであったとしても他責にせず、自ら考え問題解決しようとすることです。'], ['問題解決・主体性', 'すべての仕事は問題解決です。自ら主体的に問題点を見つけ、問題解決のために全力を尽くし、知恵を出すことが私たち一人ひとりの仕事です。何事も「できる」というスタンスで臨み、「ヤリキリ」の精神と責任感を持って解決します。問題がないことは、問題であると認識します。'], ['協力・連携・全体最適', '私たちは個人プレーよりもチームプレーを重視します。仕事に携わるメンバー全員が、チームのために能力を発揮することが求められます。一人でも手を抜いたり、逆に一人でもスタンドプレーに走れば、全体の生産性が低下します。メンバー全員が「全体最適」を常に意識し、協力して業務に取り組みます。'], ['調和', '私たちはすべてのメンバーとの調和の関係を常に心がけます。あらゆるベクトルをあわせることで、大きな力を得ることができます。ただし、調和を理由に、一人ひとりの責任を果たさず、仕事を完結しようとしない人は論外です。'], ['整理整頓', '私たちは身の回りの整理整頓とオフィスの清潔さを保つことに気を配ります。オフィスには、大切なお客様やパートナーが来社されることもあるため、いつでも清潔さを保つことはとても大切です。一人ひとりが、主体的にオフィスの清掃を心掛ける姿勢を尊びます。'], ['コミュニケーション', '私たちは常に相手のことを思いやり、積極的に意見交換します。しかし、その人自身を否定する・陰で批判する・相談を装って批判する・改善案を伴っていない・態度が悪い場合などは、それがいかなる内容であっても認めません。'], ['いい会社', 'すべてのメンバーは会社の代表者です。会社のブランドイメージを傷つけ、メンバー全員を裏切るような行為を慎みます。そして我々を取り巻くすべての人たちから「いい会社だね」と言っていただけるように行動します。'], ['全感謝', '私たちはあらゆることに感謝する心を持ちます。私たちの仕事は、すべてのメンバー、お客様、家族、友人、取引先、パートナー、社会等の支えや協力がなければ出来ません。また困難や大きな課題に対しても感謝することを忘れません。なぜなら、それは会社や全てのメンバーにさまざまな成長の機会を与えてくれるからです。'], ['法令順守', '私たちは高潔さや真摯な行動があらゆる活動における基本と考えます。あらゆる法や規則を順守すること、お客様の機密を厳重に守ること、常に公正で誠実な取引、活動を実施すること、これらの価値観と倫理面において私たちは決して妥協しません。']];
  const KOKOROE = ['思いあう', '明るく', '感謝', '素直', '気持ちのいい挨拶', 'やりぬく', 'まずやってみる', '笑顔を絶やさない'];
  const WHY = [['休みを取りやすい', '完全週休2日制（土・日）と祝日に加え、5連休制度・バースデー休暇があります。週休3日制（現在は月に1日）もあります。週休3日制と5連休制度は、入社から1年経過後に使えます。', OF(10, 800)], ['転勤なし・甲府で働く', '勤務地は山梨県甲府市の本社です。転勤・出向はありません。', OF(7, 800)], ['未経験から始められる', '各種研修と資格取得の補助があり、営業が初めての方も先輩から学びながら成長できます。', OF(3, 800)], ['健康優良法人 2025', '社員が長く元気に働けるよう、健康づくりに取り組んでいます。インフルエンザワクチン接種の補助もあります。', OF(4, 800)]];
  const BIZ = [['OA機器関連商品のベンダー事業', 'トナー・インクなどのサプライ品、新品・中古複合機、ビジネスフォン、パソコン・プリンター等のOA機器、ネットワークセキュリティー機器の導入・保守、オフィス家具・事務用品'], ['IT関連事業', 'ITブランディング、Webマーケティング、ITプロデュース・ITコンサルティング、各種ITツール導入支援、SFA・CRM・MAの構築'], ['インターネット関連事業', 'ホームページ制作・保守、ECサイト制作、モバイルサイト制作、レンタルサーバー・ホスティング、ネットワーク環境の構築'], ['トータルソリューション', '経営・情報システムのコンサルティング、業務システム・情報システムの運用と保守、プリントコストコンサルティング'], ['ICT関連事業', 'デジタルサイネージの導入・運用・保守、映像コンテンツの開発・運用'], ['オフィス環境用品', 'LED照明器具の販売・施工、環境衛生用品の販売'], ['通信事業', 'SIMフリー携帯電話・タブレット端末の販売、WiMAX代理店事業、通信サービスの販売取次・ソリューション'], ['印刷・デザイン', 'カタログ・パンフレット・ポスターなどのデザインと企画・印刷、イラスト・CIロゴ・マークの制作'], ['レンタル事業', 'プリンター、複合機、電子黒板（BIGPAD）、デジタルサイネージ'], ['コンサルティング事業', '人材育成・組織づくりのコンサルティング、各種セミナー・ビジネスイベントの開催']];
  const body = `${pageHero('ABOUT', 'メディアブレインについて', 'OA・ICTの総合商社として、山梨から全国のお客様と地域を支えています。', OF(6))}
<section class="rs-sec"><div class="rs-in rs-split">
<div>${sh('MESSAGE', 'メディアブレインは、<br>山梨で1番、社員が<br><em>楽しい</em>と思える会社です。')}</div>
<div class="rs-prose"><p>メディアブレインの経営理念は「しあわせの好循環スパイラル」。私たちが働く【なぜ？】が、ここに凝縮されています。</p>
<p>社員のしあわせの土台は、<strong>社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること</strong>。そのような企業をつくっていく覚悟を持ち、そこからさまざまなしあわせが派生していくと考えています。</p>
<p>時代の大転換期において、これから求められる企業の意義は、目に見えない多くの価値をリソースとして、社会貢献・社会の課題を解決することにあると考えます。私たちメディアブレインを公器と捉え、地域の皆様、企業、団体、行政などとつながり、コミュニティの力で地域の持続可能を実現させていきます。</p>
<p>それらが私たち企業の持続可能性にもつながり、より世の中から求められる企業へと成長していく。このスパイラルが螺旋的に進化し、大きくなることを目指しています。</p></div>
</div></section>
<section class="rs-sec soft"><div class="rs-in">${sh('WHY MEDIA BRAIN', 'メディアブレインで働く魅力')}
<div class="rs-why">${WHY.map(([t, d, im], i) => `<div><img src="${im}" alt="" loading="lazy"><small>0${i + 1}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div></div></section>
<section class="rs-sec" id="mission"><div class="rs-in">${sh('MISSION STATEMENT', 'ミッションステイトメント', '私たちが大切にしている考え方です。')}
<div class="rs-ms">${MS.map(([t, d], i) => `<details${i < 2 ? ' open' : ''}><summary><small>${String(i + 1).padStart(2, '0')}</small>${t}</summary><p>${d}</p></details>`).join('')}</div>
<div class="rs-kk"><p class="rs-en">KOKOROE</p><h3>メディアブレインの心得</h3><ul>${KOKOROE.map((k) => `<li>${k}</li>`).join('')}</ul></div></div></section>
<section class="rs-sec soft" id="business"><div class="rs-in">${sh('BUSINESS', '事業紹介', 'OA機器からIT・Web、印刷、通信、コンサルティングまで。幅広い事業で、お客様の課題を解決します。')}
<div class="rs-biz">${BIZ.map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div>
<p class="rs-btns center"><a class="rs-btn line" href="${CORP}" target="_blank" rel="noopener">コーポレートサイトを見る ↗</a><a class="rs-btn line" href="mediabrain-data.html">数字で見るメディアブレイン →</a></p></div></section>`;
  page('company.html', 'メディアブレインについて', 'メディアブレインの経営理念「しあわせの好循環スパイラル」、働く魅力、ミッションステイトメント、心得、事業紹介。', body);
}

// ---------- 数字で見る ----------
{
  const body = `${pageHero('NUMBERS', '数字で見るメディアブレイン', '一目でわかる、メディアブレイン。※掲載の数値は2025年3月時点のものです（年間休日数・週休3日制・新卒採用定着率は2026年12月時点）。', OF(8))}
<section class="rs-sec"><div class="rs-in"><div class="rs-dg">${DATA.map((d) => dataCard(d)).join('')}</div>
<div class="rs-dc wide"><h3>福利厚生の見える化</h3><ul class="rs-tags">${['Family制度（社員の家族へのお祝い）', '5連休制度', '週休3日制（月に1日）', '資格取得手当', 'ワクチン接種補助', 'リゾート宿泊施設', '感謝のスイーツ', 'ランチ会', 'グループ優待購買', 'KAIZEN（業務改善提案）'].map((t) => `<li>${t}</li>`).join('')}</ul></div>
<div class="rs-voice"><div><h3>仕事のやりがいを感じるときは？</h3><img src="${UP('2025/04/yarigai.png')}" alt="自分で設定したタスクやToDoリストが漏れなく綺麗に完了した時／お客様に「メディアブレインだから」と選んでいただけた時／お客様に提案した際に「その発想は無かった！」と言われた時／「あなたに頼んで良かった」と言われた時" loading="lazy"></div><div><h3>成長を感じるときは？</h3><img src="${UP('2025/04/seityo.png')}" alt="若手社員：自分で新規のお客様を獲得した時／中堅社員：感謝される回数が増えた時／ベテラン社員：新たなステージで物事を考えられるようになった時" loading="lazy"></div></div>
</div></section>`;
  page('mediabrain-data.html', '数字で見るメディアブレイン', '男女比、新卒採用定着率、平均年齢、女性管理職比率、残業時間、年間休日、有給取得率など、数字で見るメディアブレイン。', body);
}

// ---------- 仕事を知る ----------
{
  const body = `${pageHero('OUR WORK', 'チームと仕事', 'さまざまなチームが連携することで、山梨県内だけでなく、全国のお客様のお役に立てるよう努力しています。', OF(2))}
<section class="rs-sec"><div class="rs-in"><p class="rs-lead big">メディアブレインは、OA・ICT関連商品を取り扱う総合商社です。全国の販売店様向けのオフィスサプライのOAディーラー販売と、山梨県を拠点にコピー機・複合機の販売や修理、オフィス機器や家具、オフィスサプライを取り扱っています。ICTベンダー事業では、Web・ECサイトなどの制作のほか、Webマーケティング、コンサルティング、IT導入補助金申請、RPA導入支援など、お客様の課題解決や事業発展に最適なサービスを提供しています。</p>
<nav class="rs-jump">${TEAMS.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}<a href="#support">セールスサポート</a></nav></div></section>
${TEAMS.map(([k, t, en, h, p, sk, ims, jh, jt], i) => `<section class="rs-sec${i % 2 ? ' soft' : ''}" id="${k}"><div class="rs-in rs-team${i % 2 ? ' rev' : ''}">
<div class="rs-team-im">${ims.map((im) => `<img src="${im}" alt="" loading="lazy">`).join('')}</div>
<div><p class="rs-en">${en}</p><h2>${t}</h2><h3>${h}</h3><p>${p}</p><p class="rs-skl"><b>身につくスキル</b>${sk.map((s) => `<i>${s}</i>`).join('')}</p><p class="rs-btns"><a class="rs-btn line" href="${jh}">${jt} →</a></p></div></div></section>`).join('')}
<section class="rs-sec soft" id="support"><div class="rs-in rs-team rev"><div class="rs-team-im one"><img src="${OF(9)}" alt="" loading="lazy"></div><div><p class="rs-en">SALES SUPPORT</p><h2>セールスサポート</h2><h3>営業チームを、うしろから支える</h3><p>${SUPPORT_JOB.lead}</p><p class="rs-btns"><a class="rs-btn line" href="job-sales-support.html">セールスサポートの募集要項 →</a></p></div></div></section>
<section class="rs-sec"><div class="rs-in">${sh('GROUP', 'MBグループの事業', 'グループ会社とメディアブレインの事業をあわせて12事業で、挑戦する人と地域を支えています。パラレルワークで、グループ会社や新規事業の仕事に関わることもできます（強制ではありません）。')}
<div class="rs-biz">${[['オフィス機器・サプライ卸売（ビジネスパートナー）', '全国のOAディーラー様へ、OA機器・オフィスサプライ品を卸売。法人営業と、受発注・配送管理のチームがあります。'], ['オフィスコンサルティング（法人直販）', '山梨県を中心に、複合機・OA機器・ホームページ制作などを直接ご提案します。'], ['ICT（デジタルソリューション）', 'ITツール導入、SFA・CRM・MA、AI活用、デジタルサイネージなどで、お客様の問題解決に伴走します。'], ['Web（MBコンシェル）', 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティング。'], ['飲食事業部', 'キッチンカー「肉処 千代」、焼肉店「肉処 千与」、marimo café & dining。食を通じて、人と人、人と地域をつなぎます。']].map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div></div></section>`;
  page('works.html', 'チームと仕事', 'メディアブレインの仕事。ビジネスパートナーチーム、オフィスコンサルティングチーム、AI開発・Web制作・マーケティング/デジタル開発チーム、セールスサポート、MBグループの事業。', body);
}

// ---------- AI開発エンジニアのストーリー（HP の recruit-ai-story.html から） ----------
{
  const NOW = [['Claude', 'ホームページ', 'ページの構成や文章、デザインの調整まで、AIに指示を出しながらつくっています。'], ['ChatGPT', 'ゲーム', 'オフィスコンサルやビジネスパートナーの社員の行動実績・結果実績に紐づけて、ゲームを進められるゲームを制作しています。仕事がもっと面白くなることを目指しています。'], ['AI × 社内業務', '販売管理システムアプリ', '見積・受注・発注・納期回答・物流システムとのデータのやりとりを半自動化し、大幅な効率化を実現しました。他部門との連携も一画面で完結します。ヒューマンエラーゼロを目指しています。'], ['AI × 社内業務', 'データ分析', '自分たちの行動が、そのままデータとして蓄積される仕組みをつくりました。個人の傾向や顧客の傾向を見える化し、最適な提案を目指して改良を進めています。'], ['AI × 社内業務', '社内の標準化', '「あの人に聞かないとわからない」「価格をすぐにお答えできない」。そんな属人化している項目を洗い出してアプリに組み込み、誰でも仕事を進められる環境づくりを進めています。'], ['AI × 営業', 'SFA・CRM', '営業管理・顧客管理のツールを販売管理システムと連動させ、営業の精度を上げています。提案書も、商談の内容からAIがアシストし、質の高いご提案につなげています。']];
  const WHY = [['AIを携えれば、知識はある程度そろう', '「AIを携えたとき、知識はある程度そろいます。そこから先は、人が本来持っている力が大事になります。」'], ['大事なのは、「おかしい」と思える目', '「メディアブレインは、AIを道具として使い倒す会社にしていきます。人の手でやっていることに疑問を持ち、これまでのやり方を書き換えていきます。」'], ['変われる人が、伸びる時代', '「仕事が奪われるのではありません。仕事のかたちが変わるのです。変われる人は順応できる。」'], ['今から始めれば、間に合う', '「多くの中小企業がまだ動き出していない今は、大きなチャンスです。今から始めましょう。」']];
  const body = `${pageHero('AI ENGINEER STORY', '社長も、AIの素人だった。', '代表・黒田は、AIについては素人でした。いまは、AIと一緒にホームページやゲーム、社内の業務アプリをつくっています。だから、未経験の方を大歓迎します。', OF(1), [['works.html', '仕事を知る']])}
<section class="rs-sec"><div class="rs-in rs-split"><div><p class="rs-en">CHAPTER 01 ／ BEFORE</p><h2 class="rs-h2">はじまりは、<br>AIの素人。</h2></div><div class="rs-prose"><p>メディアブレインは、OA機器・ICTの会社です。代表の黒田も、AIの専門家ではありませんでした。</p><p>それでも、まず使ってみました。知っているか、知らないか。そのうえで、やるか、やらないか。黒田が毎朝社員に送っている言葉のとおりです。動いたからこそ、見えることがあります。</p></div></div></section>
<section class="rs-sec soft"><div class="rs-in">${sh('CHAPTER 02 ／ NOW', 'いま、AIとつくっているもの。', '使い続けるうちに、AIは「調べもの」の道具から、一緒にものをつくる相手になりました。')}
<div class="rs-biz">${NOW.map(([k, t, d], i) => `<div><small>${String(i + 1).padStart(2, '0')}　${k}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div><p class="rs-fn">※開発事例の一部を抜粋</p></div></section>
<section class="rs-sec"><div class="rs-in rs-split"><div><p class="rs-en">CHAPTER 03 ／ DISCOVERY</p><h2 class="rs-h2">「これは、<br>誰にでもできる」</h2></div><div class="rs-prose"><p class="rs-q">「仕事のやり方がはっきり変わったことがわかりました。そして、これは誰にでもできるということもわかりました。」</p><p>まだ指示をしないと動かない部分もあります。それでも、人が時間をかけていた作業が、短い時間で終わるようになりました。素人からでも、ここまで来られた。だからこそ、次はこの仕事を一緒に広げてくれる仲間がほしいと考えています。</p></div></div></section>
<section class="rs-sec dark"><div class="rs-in">${sh('WHY', '未経験者大歓迎の理由')}<div class="rs-why txt">${WHY.map(([t, d], i) => `<div><small>0${i + 1}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div>
<p class="rs-lead" style="margin-top:28px">社長がAI素人から、AIによって貢献をつくり上げました。経験よりも、<strong>まずやってみる気持ち</strong>を大切にしています。</p>
<p class="rs-btns"><a class="rs-btn white" href="job-ai.html">AI開発エンジニアの募集要項 →</a></p></div></section>`;
  page('ai-story.html', 'AI開発エンジニア｜社長も、AIの素人だった。', 'AI開発エンジニアは未経験者大歓迎。代表・黒田がAIの素人から始めて、いまAIとつくっているものと、未経験者を歓迎する理由。', body, { cur: 'works.html' });
}

// ---------- 人を知る ----------
{
  const ppl = ARTS.filter((a) => a.group === 'people');
  const first = FEATURE_PEOPLE.map(artBy).filter(Boolean);
  const rest = ppl.filter((a) => !FEATURE_PEOPLE.includes(a.slug));
  const body = `${pageHero('PEOPLE', '社員インタビュー', '社内報「MB STORY」のインタビューから、社員一人ひとりの仕事と思いを紹介します。', OF(7))}
<section class="rs-sec"><div class="rs-in"><a class="rs-wide" href="board-discussion.html"><img src="${TH('board_discussion_asset10.webp')}" alt="" loading="lazy"><span><small>ROUNDTABLE</small><b>幹部座談会</b>メディアブレインが求めている人材は？ 幹部から見た魅力は？ これからの展望は？ 代表と幹部が語りました。</span></a></div></section>
<section class="rs-sec soft"><div class="rs-in">${sh('INTERVIEW', '社員紹介')}<div class="rs-arts">${[...first, ...rest].map(artCard).join('')}</div></div></section>`;
  page('people.html', '社員インタビュー', 'メディアブレインの社員インタビュー。MB Pick Up、新入社員インタビュー、月間MVP、経営幹部特別賞など、社内報「MB STORY」から。', body);
}

// ---------- 幹部座談会 ----------
{
  const SP = { kuroda: ['黒田 啓彰', '代表取締役社長', TH('board_discussion_asset2.webp')], ide: ['井出 雄也', '執行役員 飲食事業部 部長／グロースビジネスユニット 統括責任者／社長室 室長', TH('board_discussion_asset3.webp')], fukasawa: ['深澤 のぞみ', '執行役員 オフィスソリューション事業部 部長／ブランディング・人材戦略室 室長', TH('board_discussion_asset4.webp')], fa: ['ファシリテーター', '', TH('board_discussion_asset15.webp')] };
  const BOARD = JSON.parse(readFileSync(join(DIR, '_tools/board.json'), 'utf8'));
  const PHOTO = { '01': TH('opt/board_discussion_asset7.webp'), '02': TH('board_discussion_asset9.webp'), '03': TH('opt/board_discussion_asset10.webp') };
  const ph = (k) => (existsSync(join(DIR, PHOTO[k])) ? `<figure class="rs-bd-ph"><img src="${PHOTO[k]}" alt="座談会の様子" loading="lazy"></figure>` : '');
  const body = `${pageHero('ROUNDTABLE', '幹部座談会', 'メディアブレインの幹部はどのような人材を求めているのか。今後メディアブレインはどのような姿になっていきたいのか。代表と幹部が赤裸々に語りました。', TH('opt/board_discussion_asset1.jpg'), [['people.html', '人を知る']])}
<section class="rs-sec"><div class="rs-in rs-narrow"><div class="rs-members">${['kuroda', 'ide', 'fukasawa'].map((k) => `<div><img src="${SP[k][2]}" alt="" loading="lazy"><b>${SP[k][0]}</b><small>${SP[k][1]}</small></div>`).join('')}</div>
<nav class="rs-jump">${BOARD.map((s) => `<a href="#t${s.no}">${s.no}. ${s.title}</a>`).join('')}</nav>
${BOARD.map((s) => `<h2 class="rs-bd-h" id="t${s.no}"><small>THEME ${s.no}</small>${s.title}</h2>${ph(s.no)}<div class="rs-talk">${s.talk.filter(([, t]) => !/^採用情報|^ありがとうございました！採用情報/.test(t)).map(([w, t]) => `<div class="rs-say ${w}"><img src="${SP[w][2]}" alt="" loading="lazy"><p><b>${SP[w][0]}</b>${esc(t.replace(/採用情報 Recruitment Information$/, ''))}</p></div>`).join('')}</div>`).join('')}
</div></section>`;
  page('board-discussion.html', '幹部座談会', 'メディアブレインの幹部座談会。求めている人材、幹部から見た魅力、今後の展望を、代表・黒田と幹部が語りました。', body, { cur: 'people.html' });
}

// ---------- 社内報: HP の MB STORY（mbstory/）をそのまま載せる ----------
// 2026-12-03 黒田さん指示「MBストーリーに作ってあるからMBストーリーを載せましょう」。HP の node build.mjs で作った mbstory/*.html をコピーし、
// HP の画像・CSS は hp/ にコピー、HP のページへのリンクは採用サイトのページか CORP（絶対URL）に付け替える。
{
  const MS = join(ROOT, 'mbstory');
  const OUTMS = join(DIR, 'mbstory');
  mkdirSync(OUTMS, { recursive: true });
  const cp = (rel) => { const to = join(DIR, 'hp', rel); if (!existsSync(to) || statSync(to).size !== statSync(join(ROOT, rel)).size) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(join(ROOT, rel), to); } };
  // style.css（MB STORY の ms- の見た目）と、その中の url() の画像
  const css = readFileSync(join(ROOT, 'style.css'), 'utf8');
  for (const [, u] of css.matchAll(/url\((?!['"]?(?:[a-z]+:|\/|#))['"]?([^'")]+)['"]?\)/g)) cp(u.split(/[?#]/)[0]);
  cp('style.css');
  const LINK = { 'recruit.html': '../job_offer.html', 'privacy.html': '../privacy.html' };
  let n = 0;
  for (const f of readdirSync(MS).filter((x) => x.endsWith('.html') && !NL_HIDE.has(x.replace('.html', '')))) { // 一覧に出さない記事は採用サイトに写さない
    let h = readFileSync(join(MS, f), 'utf8');
    for (const [, rel] of h.matchAll(/\.\.\/(assets\/[^"'\s)]+)/g)) cp(rel);
    h = h.replace(/\.\.\/(assets\/|style\.css)/g, '../hp/$1')
      .replace('<a class="ms-corp" href="../index.html">メディアブレイン ↗</a>', '<a class="ms-corp" href="../index.html">採用サイト TOP</a>')
      .replace(/href="\.\.\/index\.html">メディアブレイン公式サイト/g, `href="${CORP}">メディアブレイン公式サイト ↗`)
      .replace(/href="\.\.\/(?!mbstory\/|hp\/|index\.html)([^"]+\.html)([^"]*)"/g, (m, p, rest) => `href="${LINK[p] || CORP + p + rest}"`);
    writeFileSync(join(OUTMS, f), h);
    n++;
  }
  console.log('mbstory', n);
}

// ---------- 新卒採用（HP の recruit-shinsotsu.html から） ----------
{
  const WHY = [['1000人の一人を、本気で増やす会社だから', '経営理念は、社員一人一人が志をもち、その志事に情熱を燃やし、人生を輝かせること。ミッションは「1000社1000人の志の創出」です。'], ['挑戦が、歓迎される会社だから', '「失敗ウェルカム！チャレンジした素直な証。」挑戦した人間の価値は、決して失われない。そう考える会社です。'], ['社長も、ゼロから挑み続けているから', '代表・黒田は、AIの素人から、いまはAIと一緒にホームページや業務アプリをつくっています。動いたからこそ、見える景色があります。'], ['この街の、当事者になれるから', '誰かに期待する前に、自分たちが、この街の当事者になる。山梨・甲府の企業や地域と向き合う仕事です。']];
  const body = `${pageHero('NEW GRADUATES', '新卒採用', 'アントレプレナーを、目指さないか。', OF(11), [['job_offer.html', '採用情報']])}
<section class="rs-sec dark"><div class="rs-in rs-split"><div><p class="rs-en">MANIFESTO ／ ENTREPRENEURSHIP 1000</p><h2 class="rs-h2">自分の“こうなりたい”を、<br>自分の手で起こす。<br><em>そんな生き方を、選んでいい。</em></h2></div>
<div class="rs-prose"><p>メディアブレインは「1000社。1000人のアントレプレナー。」を、本気で目指している会社です。社会に出る最初の一歩を、その1000人の一人になるための一歩にしませんか。</p><p>「この街をこうしたい」「こんな未来を残したい」。その“こうなりたい”を胸に、自分の意思で一歩を踏み出し、自分の手で現実を変えていく。そのためのアントレプレナーシップを、一人ひとりの中に育てていく。メディアブレインが掲げる ENTREPRENEURSHIP 1000 は、一人ひとりの“こうなりたい”を、自分の手で起こせる社会をつくる挑戦です。</p>
<p class="rs-btns"><a class="rs-btn white" href="job_offer.html?job=new-consulting#entry" data-job="new-consulting">新卒採用にエントリー →</a><a class="rs-btn line-w" href="job_offer.html?job=talk#entry">まずは話を聞いてみる</a></p></div></div></section>
<section class="rs-sec"><div class="rs-in">${sh('WHY HERE', 'なぜ、ここで目指すのか')}<div class="rs-why txt">${WHY.map(([t, d], i) => `<div><small>0${i + 1}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div></div></section>
<section class="rs-sec soft" id="req"><div class="rs-in">${sh('REQUIREMENTS', '新卒採用の募集要項', '入り口は4つ。どこから入っても、目指す場所は同じです。職種を選ぶと、くわしい内容が開きます。')}
${[...NEW_JOBS, SUPPORT_JOB, CS_JOB].map((j, i) => jobAcc(j, false, !i)).join('')}${notes}</div></section>
<section class="rs-sec"><div class="rs-in">${sh('INTERNSHIP', 'インターンシップ', 'メディアブレインで働いてみたい方、「働くこと」に興味がある方、新しいことに挑戦してみたい方。少しでも興味があれば、エントリーフォームの「種別」で「インターン」を選んでお問い合わせください。')}
<div class="rs-arts">${['202509-internship', '202603-shinnyu-interview', '202605-shinnyu-suzuki'].map(artBy).filter(Boolean).map(artCard).join('')}</div></div></section>
${flowSec}`;
  page('shinsotsu.html', '新卒採用｜アントレプレナーを、目指さないか。', 'メディアブレインの新卒採用。ENTREPRENEURSHIP 1000、なぜここで目指すのか、新卒の募集要項、インターンシップ、選考の流れ。', body, { cur: 'shinsotsu.html' });
}

// ---------- キャリア採用（HP の recruit.html のキャリア採用から） ----------
{
  const WANT = [['まず、やってみる人', '「知っているか、知らないか。そのうえで、やるか、やらないか。」'], ['得意なことで勝負できる人', '「戦うなら、必殺技で戦ったほうがいいに決まっています。」'], ['相手に求める前に、自分を問える人', '「相手に求める前に、自分はどうか。」'], ['人のために力を出せる人', '「人のためのほうが、人は力を発揮できます。」'], ['うまくいかない日も、進み続ける人', '「失敗や困難を恐れずに挑み、うまくいかない日も、一歩ずつ進み続けること。」'], ['挑戦を楽しめる人', '「失敗ウェルカム！チャレンジした素直な証。」']];
  const EXEC = [['career-sales', 'SALES LEADER', '営業部門のトップ・サブ候補', '営業部長・副部長クラスとして、営業チームを率い、営業が育つ組織をつくる方。'], ['career-leader', 'TEAM LEADER', '各部門・各事業のリーダー候補', 'OA卸・直販・ICT・Web・飲食、グループ会社の各事業で、チームをまとめる方。'], ['career-entrepreneur', 'ENTREPRENEUR', '起業家を目指す人', '「1000社1000人の志の創出」を掲げる会社で、事業をつくる経験を積みたい方。']];
  const EXEC_ROWS = [['募集区分', '管理職・スペシャリスト・幹部クラス'], ['募集ポジション', '営業部門のトップ・サブ候補／各部門・各事業のリーダー候補／起業家を目指す人'], ['雇用形態', '応相談'], ['給与', '応相談<small>これまでのご経験・スキルとご希望をうかがって決めます。</small>'], ['待遇', '応相談'], ['勤務地', '山梨県甲府市下石田2-14-8（本社・一部テレワーク）<small>転勤・出向はありません。</small>'], ['就業時間', '9時〜18時'], ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（採用2年目より適用。現在は月に1日）<small>週休3日制と5連休制度は、入社から1年経過後に使えます。</small>'], ['加入保険', '労災保険・雇用保険・厚生年金・健康保険'], ['応募資格', '65歳未満（定年が65歳のため）']];
  const body = `${pageHero('CAREER', 'キャリア採用', 'これまでのキャリアを、この街の当事者として生かす。', OF(5), [['job_offer.html', '採用情報']])}
<section class="rs-sec"><div class="rs-in rs-split"><div>${sh('MESSAGE', '「一人の意識が変わると、<br>とてつもなく大きなものが<br>動き出す。」')}<p class="rs-fn">代表・黒田の言葉から</p></div>
<div class="rs-prose"><p>経験を積んできた方の入社を歓迎しています。ゆくゆく管理職・幹部を目指す総合職も募集中です。管理職・スペシャリスト・幹部クラスは、給与・待遇をご経験とご希望をうかがってご相談して決めます。</p>
<p>代表・黒田は著書『「人生」も「会社」も一度ぜんぶ失ったから ズバ抜けて働きがいのある職場を作ってみた』で、どん底からの再起と職場づくりを書いています。</p>
<p class="rs-q">誰かに期待する前に、自分たちが、この街の当事者になる。</p>
<p class="rs-btns"><a class="rs-btn" href="job_offer.html?job=mid-general#entry">キャリア採用でエントリー →</a><a class="rs-btn line" href="job_offer.html?job=talk#entry">まずは話を聞いてみる</a></p></div></div></section>
<section class="rs-sec soft"><div class="rs-in">${sh('WHO WE WANT', 'こんな人と働きたい')}<div class="rs-why txt three">${WANT.map(([t, d], i) => `<div><small>0${i + 1}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div>
<div class="rs-kk"><p class="rs-en">KOKOROE</p><h3>メディアブレインの心得</h3><ul>${['思いあう', '明るく', '感謝', '素直', '気持ちのいい挨拶', 'やりぬく', 'まずやってみる', '笑顔を絶やさない'].map((k) => `<li>${k}</li>`).join('')}</ul></div></div></section>
<section class="rs-sec" id="cr-req"><div class="rs-in">${sh('REQUIREMENTS', 'キャリア採用の募集要項', '職種を選ぶと、くわしい内容が開きます。')}
${[...MID_JOBS].map((j, i) => jobAcc(j, true, !i)).join('')}${jobAcc(SUPPORT_JOB, false)}${jobAcc(CS_JOB, false)}${notes}</div></section>
<section class="rs-sec dark" id="executive"><div class="rs-in">${sh('EXECUTIVE', '管理職・スペシャリスト・幹部クラス', '組織や事業を率いる方を募集しています。給与・待遇は応相談です。')}
<div class="rs-why txt three">${EXEC.map(([k, en, t, d]) => `<div><small>${en}</small><b>${t}</b><p>${d}</p><p><a class="rs-btn white sm" href="job_offer.html?job=${k}#entry">このポジションでエントリー →</a></p></div>`).join('')}</div>
<div class="rs-tbl-w">${tbl(EXEC_ROWS)}</div></div></section>
${flowSec}`;
  page('career.html', 'キャリア採用', 'メディアブレインのキャリア採用（中途採用）。こんな人と働きたい、キャリア採用の募集要項、管理職・スペシャリスト・幹部クラスの募集。', body, { cur: 'career.html' });
}

// ---------- 募集要項（一覧・フォーム） ----------
const FAQ = [['職種が決まっていなくても応募できますか？', 'できます。応募フォームの「応募職種」で「まずは話を聞いてみたい」を選んでください。'], ['応募の前に、話を聞いたり会社を見学したりできますか？', `できます。応募フォームの「応募職種」で「${TALK}」を、「種別」で「カジュアル面談（話を聞くだけ）」か「会社見学」を選んで送信してください。お電話（${TEL}）でもご相談いただけます。`], ['転勤はありますか？', '勤務地は山梨県甲府市の本社です。転勤・出向はありません。'], ['未経験でも大丈夫ですか？', '各種研修と資格取得の補助があり、先輩から学びながら成長できます。未経験から始められる職種を多く募集しています。'], ['時短勤務はできますか？', 'セールスサポートは、時短社員での勤務も相談できます。就業時間・給与は応相談です。'], ['インターンシップはありますか？', 'あります。応募フォームの「種別」で「インターン」を選んでお問い合わせください。']];
const faqSec = `<section class="rs-sec soft" id="faq"><div class="rs-in rs-narrow">${sh('FAQ', 'よくある質問')}<div class="rs-faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;
{
  const body = `${pageHero('RECRUITMENT', '募集要項', 'いま募集している職種と、全職種に共通の制度、選考の流れ。応募はページ下のエントリーフォームから。', OF(4))}
<section class="rs-sec" id="jobs"><div class="rs-in">${sh('OPEN POSITIONS', '募集中の職種', '気になる職種を選んで、募集要項をご覧ください。')}
<div class="rs-jobs">${OPEN.map(jobCard).join('')}</div>
<div class="rs-2b"><a class="rs-band" href="shinsotsu.html#req"><img src="${OF(11, 800)}" alt="" loading="lazy"><span><small>NEW GRADUATES</small><b>新卒採用の募集要項</b>4職種＋セールスサポート</span></a><a class="rs-band" href="career.html#cr-req"><img src="${OF(5, 800)}" alt="" loading="lazy"><span><small>CAREER</small><b>キャリア採用の募集要項</b>総合職・内勤営業・保守・フロントエンド・AI開発・幹部クラス</span></a></div></div></section>
<section class="rs-sec soft"><div class="rs-in">${sh('BENEFITS', '全職種に共通の制度')}
<div class="rs-why txt">${[['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度。週休3日制（現在は月に1日）もあります。'], ['福利厚生', '退職金制度、各種研修、資格取得補助、ファミリー制度（お祝い金を年1万円まで支給）、インフルエンザワクチン接種補助。'], ['勤務地', '山梨県甲府市下石田2-14-8（本社）。転勤・出向はありません。'], ['加入保険', '労災保険・雇用保険・厚生年金・健康保険']].map(([t, d], i) => `<div><small>0${i + 1}</small><b>${t}</b><p>${d}</p></div>`).join('')}</div>${notes}</div></section>
${flowSec.replace(' soft', '')}
${faqSec}
${form}`;
  page('job_offer.html', '募集要項', 'メディアブレイン（山梨県甲府市）の募集要項。内勤営業、オフィスコンサルティング（外勤営業）、AI開発エンジニア、セールスサポート。新卒・キャリア採用のエントリーフォーム。', body, { cta: false });
}

// ---------- 職種ページ ----------
for (const j of OPEN) {
  const others = OPEN.filter((o) => o !== j);
  const key = jobKey(j);
  const body = `${pageHero(j.en.toUpperCase(), j.short, j.lead, j.hero, [['job_offer.html', '募集要項']])}
<section class="rs-sec"><div class="rs-in rs-narrow"><p class="rs-chips">${j.chips.map((c) => `<i>${c}</i>`).join('')}</p>
<p class="rs-sum big">${jobSummary(j).map(([t, d]) => `<span><em>${t}</em>${d}</span>`).join('')}</p>
${j.k === 'ai' ? `<a class="rs-wide sm" href="ai-story.html"><img src="${OF(1, 800)}" alt="" loading="lazy"><span><small>STORY</small><b>社長も、AIの素人だった。</b>未経験者大歓迎の理由を読む →</span></a>` : ''}
${sh('REQUIREMENTS', '募集要項')}${tbl(j.rows)}${notes}
<p class="rs-btns center"><a class="rs-btn" href="#entry" data-job="${key}">この職種に応募する ↓</a><a class="rs-btn line" href="#entry" data-job="talk">まずは話を聞いてみる（カジュアル面談）</a></p></div></section>
${flowSec}
<section class="rs-sec"><div class="rs-in">${sh('OTHER POSITIONS', 'ほかの募集職種')}<div class="rs-jobs three">${others.map((o) => jobCard(o, OPEN.indexOf(o))).join('')}</div></div></section>
${form}`;
  page(j.page, `${j.short}の募集要項`, strip(j.lead), body, { cur: 'job_offer.html', cta: false, job: key });
}

// ---------- 個人情報保護方針・送信完了 ----------
{
  const src = readFileSync(join(DIR, '_original/privacy.html'), 'utf8');
  let m = src.slice(src.indexOf('</header>'), src.indexOf('<footer'));
  m = m.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<img[^>]*>/g, '');
  const text = m.replace(/<(h[1-4])[^>]*>([\s\S]*?)<\/\1>/g, '\n## $2\n').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|li|div|tr|dd|dt)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').split('\n').map((l) => l.replace(/[ \t　]+/g, ' ').trim()).filter(Boolean);
  const out = text.filter((l, i) => !(i === 0 && /個人情報保護方針/.test(l))).map((l) => (l.startsWith('## ') ? `<h2>${esc(l.slice(3))}</h2>` : `<p>${esc(l)}</p>`)).join('\n');
  page('privacy.html', '個人情報保護方針', 'メディアブレイン採用サイトの個人情報保護方針。', `<article class="rs-post"><div class="rs-in rs-narrow"><p class="rs-crumb"><a href="index.html">TOP</a> / 個人情報保護方針</p><h1>個人情報保護方針</h1><div class="rs-post-body">${out}</div></div></article>`, { cur: '', cta: false });
  // 旧URL（応募フォーム・会社案内からのリンク）も同じ内容
  for (const f of ['job_offer-privacy.html', 'company-privacy.html']) writeFileSync(join(DIR, f), readFileSync(join(DIR, 'privacy.html'), 'utf8'));
  page('thanks.html', '送信が完了しました', 'エントリーの送信完了。', `<section class="rs-sec"><div class="rs-in rs-narrow" style="text-align:center"><p class="rs-en">THANK YOU</p><h1 class="rs-h2">送信が完了しました。</h1><p class="rs-lead">エントリーいただき、ありがとうございます。担当者より、あらためてご連絡いたします。</p><p class="rs-btns center"><a class="rs-btn line" href="index.html">トップへ戻る</a><a class="rs-btn line" href="people.html">社員インタビューを読む</a></p></div></section>`, { cur: '', cta: false });
}

console.log('ok', 'pages + articles', ARTS.length, 'images copied', copied.size);
