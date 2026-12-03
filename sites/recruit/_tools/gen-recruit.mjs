// 採用サイト（sites/recruit）の募集要項ページを生成する（フェーズB）
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
// 募集要項の正は data/jobs.mjs（給与・datePosted・職種一覧。2026-11-29）
import { NEW_JOBS, MID_JOBS, JOB_PAGE, CAREER_POS, jobKey, jobSummary, jobPosting } from '../../../data/jobs.mjs';
const DIR = fileURLToPath(new URL('../', import.meta.url));
const src = readFileSync(join(DIR, '_original/job_offer.html'), 'utf8');

const IMG = (f) => `assets/wp-content/themes/mb-recruit/images/${f}`;
// 募集要項の見出し写真: 社内の写真（../../assets/office-2026/。2026-10-14 黒田さん提供・掲載許可済み）。以前の Unsplash（images/opt/mv_job-*.jpg）は残してある
const OFC = (k) => `../../assets/office-2026/office-${{ offer: 4, 'dealer-sales': 2, 'office-consulting': 3, ai: 1, 'sales-support': 9 }[k]}-1600.webp`;
const TODAY = '2026-10-10';
const TBC = '<span class="rb-tbc">【要確認】</span>';

// --- テンプレート部品（元の job_offer.html から切り出す） ---
let headPart = src.slice(0, src.indexOf('</head>'));
headPart = headPart.replace(', maximum-scale=1.0, user-scalable=0', '');
const headerPart = src.slice(src.indexOf('</head>') + 7, src.indexOf('</header>') + 9)
  .replace(/<body class="[^"]*">/, '<body class="page rb-has-bar">');
let footerPart = src.slice(src.indexOf('<footer id="footer"')).split('href="https://www.media-b.com/"').join('href="../../index.html"');
let formPart = src.slice(src.indexOf('<div id="entry">'), src.indexOf('<script>', src.indexOf('<div id="entry">')));

// 応募職種の選択肢（4職種＋まずは話を聞いてみたい）
const JOBS = [
  // 募集要項の給与は data/jobs.mjs から取得。セールスサポートの待遇は個別に管理。
  {
    slug: 'dealer-sales', file: 'job-dealer-sales.html', name: '内勤営業（ディーラー営業）', short: '内勤営業', sub: 'ディーラー営業',
    img: 'img--bp_member-03.webp', chips: ['正社員', '新卒', '未経験歓迎'],
    card: '全国のOA機器販売店（ディーラー）へ、プリンター消耗品やSHARP製品、IT商材を提案する内勤の法人営業です。既存のお取引先が中心で、未経験から始められます。',
    lead: '全国のOA機器ディーラーへ、プリンター消耗品やSHARP製品をはじめとするIT商材を提案する、内勤の法人営業です。既存のお取引先へのご提案が中心で、教育体制も整っているため、営業が初めての方も安心して始められます。',
    employmentType: 'FULL_TIME',
    salary: { min: 250000, max: 400000 },
    rows: [
      ['募集職種', '内勤営業（OAディーラー向け）'],
      ['採用区分', '新卒採用'],
      ['雇用形態', '正社員（フルタイム）'],
      ['募集人数', '若干名'],
      ['仕事内容', `全国のOA機器ディーラー様へ、プリンター消耗品やSHARP製品をはじめ、IT商材などさまざまな商品をご提案し、お取引先様に貢献する仕事です。<br>
お取引先様は上場企業から、ご夫婦で経営されているお店まで多岐にわたります。<br>
既存のお客様へのご提案がほとんどで、教育体制も整っているため、営業未経験でも安心して働けます。<br><br>
・法人営業<br>・対象顧客：既存顧客<br>・営業スタイル：提案型／ルート型<br>・継続型営業<br>・内勤営業`],
      ['就業場所', '山梨県甲府市下石田2-14-8'],
      ['就業時間', '9時〜18時'],
      ['給与', '年俸制（月額 250,000〜400,000円）'],
      ['賞与', '年2回（7月・12月）※業績連動、または年俸制'],
      ['諸手当', '通勤手当・役職手当・業務手当・家族手当・報奨手当・資格手当'],
      ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、<br>年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（試験導入）'],
      ['応募資格', 'パソコン（Word、Excel）操作ができる方'],
      ['経験', '不問'],
      ['加入保険等', '労災保険・雇用保険・厚生年金・健康保険'],
      ['その他福利厚生', '退職金制度・各種研修・資格取得補助・週休3日制・5連休制度・バースデー休暇・Family制度'],
    ],
  },
  {
    slug: 'office-consulting', file: 'job-office-consulting.html', name: 'オフィスコンサルティング（外勤営業）', short: 'オフィスコンサルティング', sub: '外勤営業',
    img: 'img--am_member-01.webp', chips: ['正社員', '新卒', '未経験歓迎'],
    card: '企業・団体・医療機関・官公庁のお客様へ、OA機器やIT・Webのサービスを組み合わせて提案する外勤の法人営業です。未経験から始められます。',
    lead: '一般企業や法人団体、医療関係・官公庁など、あらゆるお取引先様の課題解決に貢献する外勤の法人営業です。OA機器やITコンテンツ・サービス、Webコンテンツ・マーケティングなどを活用し、それぞれのお客様に合ったサービスや製品をご提案します。教育体制も整っているため、営業が初めての方も安心して始められます。',
    employmentType: 'FULL_TIME',
    salary: { min: 250000, max: 400000 },
    rows: [
      ['募集職種', 'コンサルティング提案型営業（外勤営業）'],
      ['採用区分', '新卒採用'],
      ['雇用形態', '正社員（フルタイム）'],
      ['募集人数', '若干名'],
      ['仕事内容', `一般企業や法人団体等、医療関係・官公庁などあらゆるお取引先様の課題解決に貢献する仕事です。<br>
現在、IT需要の拡大により、お困りごとのご相談などが増えています。<br>
そのようなお客様に、OA機器やITコンテンツ・サービス、Webコンテンツ・マーケティング等を活用し、それぞれに適したサービスや製品をご提案します。<br>
教育体制も整っているため、営業職未経験の方も安心して活躍できます。<br><br>
・法人営業<br>・対象顧客：既存／新規顧客<br>・営業スタイル：提案型／ルート型<br>・継続型営業<br>・外勤営業`],
      ['就業場所', '山梨県甲府市下石田2-14-8'],
      ['就業時間', '9時〜18時'],
      ['給与', '年俸制（月額 250,000〜400,000円）'],
      ['賞与', '年2回（7月・12月）※業績連動、または年俸制'],
      ['諸手当', '通勤手当・役職手当・業務手当・家族手当・報奨手当・資格手当'],
      ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、<br>年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（試験導入）'],
      ['応募資格', '不問'],
      ['経験', '不問'],
      ['加入保険等', '労災保険・雇用保険・厚生年金・健康保険'],
      ['その他福利厚生', '退職金制度・各種研修・資格取得補助・週休3日制・5連休制度・バースデー休暇・Family制度'],
    ],
  },
  {
    slug: 'ai', file: 'job-ai.html', name: 'AI開発エンジニア', short: 'AI開発エンジニア', sub: '',
    img: 'img--it_member-01-2.webp', chips: ['正社員', '未経験者大歓迎'],
    card: '企業向けに、AI・生成AIを活用した業務システムやツールの設計・開発を担当します。既存サービスへのAI機能の組み込みも行います。',
    lead: '企業向けのAIを活用したシステム・サービスの開発をお任せします。AI・生成AIを活用した業務システム・ツールの設計と開発、社内外の課題のヒアリングとAI活用の提案、既存サービスへのAI機能の組み込みを担当します。',
    employmentType: 'FULL_TIME',
    salary: { min: 250000, max: 400000 },
    rows: [
      ['募集職種', 'AI開発エンジニア'],
      ['雇用形態', '正社員（フルタイム）'],
      ['募集人数', '若干名'],
      ['仕事内容', `＜＜未経験者大歓迎！＞＞<br>
企業向けのAIを活用したシステム・サービスの開発をお任せします。<br><br>
・AI／生成AIを活用した業務システム・ツールの設計、開発<br>
・社内外の課題ヒアリングと、AI活用の提案<br>
・既存サービス（Web制作・OA／IT商材等）へのAI機能の組み込み`],
      ['就業場所', '山梨県甲府市下石田2-14-8'],
      ['就業時間', '9時〜18時'],
      ['給与', '年俸制（月額 250,000〜400,000円）'],
      ['賞与', '年2回（7月・12月）※業績連動、または年俸制'],
      ['諸手当', '通勤手当・役職手当・業務手当・家族手当・報奨手当・資格手当'],
      ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、<br>年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（試験導入）'],
      ['応募資格', '不問（未経験者大歓迎）<br><a href="../../recruit-ai-story.html" target="_blank" rel="noopener">なぜ未経験者大歓迎なのか（ストーリーを読む）↗</a>'],
      ['経験', '不問<br>あれば歓迎：Web系の開発経験（Python、JavaScript／TypeScriptなど）、API連携の経験'],
      ['加入保険等', '労災保険・雇用保険・厚生年金・健康保険'],
      ['その他福利厚生', '退職金制度・各種研修・資格取得補助・週休3日制・5連休制度・バースデー休暇・Family制度'],
    ],
  },
  {
    // 2026-12-03 黒田さん指示: 新卒/中途・正社員/時短社員・若干名・他部門のバックアップサポート等・年俸制 月額200,000〜300,000円（時短は応相談）・運転免許（無くても可）・未経験OK
    slug: 'sales-support', file: 'job-sales-support.html', name: 'セールスサポート', short: 'セールスサポート', sub: '受注発注・見積作成・営業アシスタント',
    img: 'img--bp_member-04-02.webp', chips: ['正社員／時短社員', '新卒・中途', '未経験OK'],
    card: '受注・発注の処理、見積書の作成、営業担当のアシスタントを担当し、営業チームを支える仕事です。',
    lead: `受注・発注の処理、見積書の作成、営業担当のアシスタントを担当し、営業チームを支える仕事です。総務や、グループ会社・新規事業などの業務（パラレルワーク）など、他部門のバックアップ・サポートもお任せします（パラレルワークは強制ではありません）。時短社員での勤務も相談でき、未経験OKです。`,
    desc: '株式会社メディアブレイン（山梨県甲府市）のセールスサポート職の募集です。受注・発注の処理、見積書の作成、営業担当のアシスタントを担当します。',
    rows: [
      ['募集職種', 'セールスサポート（受注発注・見積作成・営業アシスタント）'],
      ['採用区分', '新卒／中途'],
      ['雇用形態', '正社員／時短社員'],
      ['募集人数', '若干名'],
      ['仕事内容', `・受注・発注の処理<br>・見積書の作成<br>・営業担当のアシスタント<br>・その他、他部門のバックアップ・サポート等<br>（例：総務や、パラレルワーク〈グループ会社や新規事業などの業務〉）<br>※パラレルワークは強制ではありません`],
      ['就業場所', `山梨県甲府市下石田2-14-8（本社）`],
      ['応募資格', '65歳未満（定年が65歳のため）'],
      ['就業時間', '9時〜18時（時短社員は応相談）'],
      ['給与', '<b>年俸制（月額 200,000〜300,000円）</b><br>時短社員は応相談'],
      ['賞与', '年2回（7月・12月）※業績連動'],
      ['諸手当', '通勤手当・役職手当・業務手当・家族手当・報奨手当・資格手当'],
      ['休日・休暇', '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、<br>年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（試験導入）'],
      ['資格', '運転免許（無くても可）'],
      ['経験', '不問（未経験OK）'],
      ['加入保険等', '労災保険・雇用保険・厚生年金・健康保険'],
      ['その他福利厚生', '退職金制度・各種研修・資格取得補助・週休3日制・5連休制度・バースデー休暇・Family制度'],
    ],
  },
];
const TALK = 'まずは話を聞いてみたい';
const notes = `試用期間：6ヶ月<br>
転勤・出向はありません<br>
＜休日制度について＞<br>
週休3日制および5連休制度は、入社から1年経過後に使えます。<br>
週休3日制…試験導入段階のため、月2〜4回、公休が取得できる制度です。週休3日制の場合、年間休日は「152日」となります。賃金は変更ありません。<br>
＜その他福利厚生＞<br>
ファミリー制度…社員本人、ご家族、ご友人等のお祝い金を年1万円まで支給<br>
資格取得手当…資格取得にかかる費用と、合格時のお祝い金を支給（対象の資格は社内で定めたものです）<br>
インフルエンザワクチン接種補助…年に1度、ワクチン接種の費用を会社が負担します。<br>
☆就職氷河期世代の方で、正社員として働く機会に恵まれなかった方を歓迎します。`;

// --- 応募フォーム：応募職種の選択肢を差し替え、id を付ける ---
// 2026-11-29: data/jobs.mjs の全職種（新卒・キャリア）＋キャリアのポジション＋セールスサポート。?job=<キー> で選択済みにする
const SUPPORT = JOBS.find((j) => j.slug === 'sales-support');
const OPT_GROUPS = [
  ['新卒採用', NEW_JOBS.map((j) => [jobKey(j), `【新卒】${j.title}`])],
  ['キャリア採用', [...MID_JOBS.map((j) => [jobKey(j, true), `【キャリア】${j.title}`]), ...CAREER_POS.map(([k, n]) => [k, `【キャリア】${n}`])]],
  ['そのほか', [['sales-support', `${SUPPORT.short}（${SUPPORT.sub}）`], ['talk', TALK]]],
];
const OPT = Object.fromEntries(OPT_GROUPS.flatMap(([, xs]) => xs));
// 以前のリンク（?job=dealer-sales など）も受ける
const OPT_ALIAS = { 'dealer-sales': 'new-dealer', 'office-consulting': 'new-consulting', ai: 'new-ai' };
const optOf = (k) => OPT[OPT_ALIAS[k] || k];
formPart = formPart.replace(/<select([^>]*)name="menu-566">[\s\S]*?<\/select>/, (m, attrs) =>
  `<select${attrs}name="menu-566" id="apply-job"><option value="">選択してください</option>${OPT_GROUPS.map(([g, xs]) => `<optgroup label="${g}">${xs.map(([, o]) => `<option value="${o}">${o}</option>`).join('')}</optgroup>`).join('')}</select>`);
if (!formPart.includes('id="apply-job"')) throw new Error('form select not replaced');
// 2026-11-05 黒田さん指示: エントリーを送れるようにする（form.php。送信後は thanks.html）
formPart = formPart.replace(/<form class="wpcf7-form init"[^>]*>/, '<form class="wpcf7-form init" aria-label="エントリーフォーム" novalidate="novalidate" action="form.php" method="post" data-site-form="recruit" data-thanks="thanks.html">') + '<script src="../../assets/site-form.js" defer></script>';
formPart = formPart.replace(/<p class="copy-notice"[^>]*>確認用コピーのため送信できません<\/p>\s*/, '');
if (!formPart.includes('data-site-form="recruit"') || formPart.includes('確認用コピーのため送信できません')) throw new Error('form not wired');
formPart = formPart.replace('<h2>エントリーフォーム</h2>', '<h2>エントリーフォーム</h2>\n<p class="rb-lead" style="margin-bottom:10px">応募はこのフォームで受け付けています。職種が決まっていない方や、まずは話だけ聞きたい方は、応募職種で「まずは話を聞いてみたい」を選んでください（種別は「カジュアル面談（話を聞くだけ）」になります）。</p>');

// 2026-11-29 黒田さん決定: カジュアル面談（話を聞くだけ）を受け付ける／住所は任意。必須は名前・フリガナ・電話かメールのどちらか
const CASUAL = 'カジュアル面談（話を聞くだけ）';
const TYPES = ['新卒採用', '中途採用', CASUAL, 'インターン', '会社見学'];
formPart = formPart.replace(/<select([^>]*)name="menu-19">[\s\S]*?<\/select>/, (m, attrs) =>
  `<select${attrs}name="menu-19" id="apply-type"><option value="">選択してください</option>${TYPES.map((t) => `<option value="${t}">${t}</option>`).join('')}</select>`);
if (!formPart.includes('id="apply-type"')) throw new Error('type select not replaced');
const unrequire = (name, badge, note = '') => {
  const i = formPart.indexOf(`name="${name}"`);
  const th = formPart.lastIndexOf('<span class="required">必須<span></span></span>', i);
  if (i < 0 || th < 0) throw new Error('field not found: ' + name);
  const inputStart = formPart.lastIndexOf('<', i);
  const inputEnd = formPart.indexOf('/>', i) + 2;
  const input = formPart.slice(inputStart, inputEnd).replace(' wpcf7-validates-as-required', '').replace('aria-required="true" ', '');
  formPart = formPart.slice(0, th) + badge + formPart.slice(th + '<span class="required">必須<span></span></span>'.length, inputStart) + input + note + formPart.slice(inputEnd);
};
unrequire('your-ad', '<span class="any">任意<span></span></span>');
const EITHER = '<span class="required">どちらか必須<span></span></span>';
const EITHER_NOTE = '<small class="rb-either" style="display:block;margin-top:4px;font-size:12px;color:#555">電話番号かメールアドレスの、どちらかをご入力ください。</small>';
unrequire('your-tel', EITHER, EITHER_NOTE);
unrequire('your-email', EITHER, EITHER_NOTE);
// 電話・メールのどちらもない時は送らない（assets/site-form.js より先に止める）
formPart = formPart.replace('<script src="../../assets/site-form.js" defer></script>', `<script>
(function(){
  var f = document.querySelector('form[data-site-form="recruit"]');
  if (!f) return;
  f.addEventListener('submit', function(e){
    var t = f.querySelector('[name="your-tel"]'), m = f.querySelector('[name="your-email"]');
    if (t && m && !t.value.trim() && !m.value.trim()) {
      e.preventDefault(); e.stopImmediatePropagation();
      var msg = f.querySelector('.sf-msg');
      if (msg) { msg.textContent = '電話番号かメールアドレスの、どちらかを入力してください。'; msg.style.color = '#DB1D16'; }
      t.focus();
    }
  });
})();
</script><script src="../../assets/site-form.js" defer></script>`);

const preselect = `<script>
(function(){
  var map = ${JSON.stringify(Object.fromEntries([...Object.keys(OPT), ...Object.keys(OPT_ALIAS)].map((k) => [k, optOf(k)])))};
  var m = location.search.match(/[?&]job=([a-z-]+)/);
  var sel = document.getElementById('apply-job'), typ = document.getElementById('apply-type');
  // 種別は職種に合わせて選ぶ（新卒の職種→新卒採用、キャリア・セールスサポート→中途採用、話を聞く→カジュアル面談）。自分で選んだ後は変えない
  var touched = false;
  var typeOf = function(v){ return !v ? '' : v === ${JSON.stringify(TALK)} ? ${JSON.stringify(CASUAL)} : v.indexOf('【新卒】') === 0 ? '新卒採用' : '中途採用'; };
  if (typ) typ.addEventListener('change', function(){ touched = true; });
  if (sel && typ) sel.addEventListener('change', function(){ if (!touched) typ.value = typeOf(sel.value); });
  var pick = function(k){ if (!sel || !map[k]) return; sel.value = map[k]; if (typ && !touched) typ.value = typeOf(sel.value); };
  // 2026-12-03: 職種ページの「応募する」は別ページへ移らず、同じページのフォームへ（data-job で職種を選ぶ）
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[data-job]'); if (a) pick(a.getAttribute('data-job')); });
  if (m) pick(m[1]); else if (document.body.getAttribute('data-job')) pick(document.body.getAttribute('data-job'));
})();
</script>`;

// --- 共通ブロック ---
const flow = (withLink) => `<section class="rb-sec soft" id="flow"><div class="rb-in">
<h2 class="rb-title"><span class="jp">選考の流れ</span><span class="en">SELECTION FLOW</span></h2>
<ol class="rb-flow">
<li><h3>エントリー</h3><p>応募フォームに必要事項を入力して送信してください。職種が決まっていない方は「${TALK}」を選べます。応募の前に、カジュアル面談（話を聞くだけ）も受け付けています。</p></li>
<li><h3>カジュアル面談</h3><p>選考の前に、仕事内容や職場の様子をお話しします。<br>${TBC}実施の有無・形式（来社／オンライン）</p></li>
<li><h3>面接</h3><p>${TBC}面接の回数・面接担当者・適性検査の有無</p></li>
<li><h3>内定</h3><p>${TBC}内定までの期間の目安・入社日の相談方法</p></li>
</ol>
<p class="rb-note">${TBC}応募から内定までの期間の目安、応募後の連絡方法と連絡までの日数</p>
${withLink ? `<p class="rb-apply"><a class="rb-btn line" href="job_offer.html#faq">よくある質問を見る</a></p>` : ''}
</div></section>`;

const faq = `<section class="rb-sec" id="faq">
<h2 class="rb-title"><span class="jp">よくある質問</span><span class="en">FAQ</span></h2>
<div class="rb-faq">
<details><summary>営業の経験がなくても応募できますか？</summary><div class="a">内勤営業（ディーラー営業）とオフィスコンサルティング（外勤営業）は経験不問です。教育体制も整っています。<br>AI開発エンジニア・セールスサポートで必要な経験は、各職種の募集要項をご覧ください。</div></details>
<details><summary>年齢の条件はありますか？</summary><div class="a">65歳未満の方を募集しています（定年が65歳のため）。</div></details>
<details><summary>休日はどのくらいありますか？</summary><div class="a">完全週休2日制（土・日）と祝日のほか、夏季休暇、年末年始休暇、年次有給休暇（時間単位で取れます）、バースデー休暇、5連休制度があります。週休3日制（試験導入。月2〜4回の公休）もあり、5連休制度とあわせて入社から1年経過後に使えます。</div></details>
<details><summary>転勤はありますか？</summary><div class="a">転勤・出向はありません。</div></details>
<details><summary>応募の前に、話を聞いたり会社を見学したりできますか？</summary><div class="a">できます。応募フォームの「応募職種」で「${TALK}」を、「種別」で「カジュアル面談（話を聞くだけ）」か「会社見学」を選んで送信してください（<a href="job_offer.html?job=talk#entry">話を聞くだけの申し込みはこちら</a>）。お電話（055-268-2960）でもご相談いただけます。${TBC}電話の受付時間・採用担当の窓口名</div></details>
<details><summary>応募してから、どのくらいで連絡がありますか？</summary><div class="a">${TBC}連絡までの日数の目安と、連絡の方法（メール／電話）</div></details>
<details><summary>面接に必要な持ち物や服装は？</summary><div class="a">${TBC}履歴書・職務経歴書の要否、服装の目安</div></details>
<details><summary>インターンシップはありますか？</summary><div class="a">あります。応募フォームの「種別」で「インターン」を選んでお問い合わせください。${TBC}今年度の実施時期・内容</div></details>
</div></section>`;

const photoBand = `<div class="rb-photos" aria-hidden="true">
<img src="${IMG('img--flowing_img_04-2.webp')}" alt="" loading="lazy"><img src="${IMG('img--flowing_img_02.webp')}" alt="" loading="lazy"><img src="${IMG('img--flowing_img_03-2.webp')}" alt="" loading="lazy"><img src="${IMG('img--flowing_img_01-2.webp')}" alt="" loading="lazy">
</div>`;

const salRow = (j) => (NJ(j) ? j.rows.map((r) => (r[0] === '給与' ? ['給与', NJ(j).salary] : r)) : j.rows);
const sumHtml = (j) => (NJ(j) ? `<p class="rb-sum">${jobSummary(NJ(j)).map(([t, d]) => `<span><b>${t}</b>${d}</span>`).join('')}</p>` : '');
const tableHtml = (rows) => `<table><tbody>
${rows.map(([th, td]) => `<tr><th>${th}</th><td>${td}</td></tr>`).join('\n')}
<tr><th>特記事項</th><td>${notes}</td></tr>
</tbody></table>`;

const strip = (s) => s.replace(/<span class="rb-tbc">【要確認】<\/span>/g, '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const NJ = (j) => NEW_JOBS.find((x) => JOB_PAGE[x.k] === j.file);
const jsonLd = (j) => {
  if (NJ(j)) return `<script type="application/ld+json">${JSON.stringify(jobPosting(NJ(j))).replace(/</g, '\\u003c')}</script>`;
  const o = {
    '@context': 'https://schema.org/', '@type': 'JobPosting',
    title: j.name,
    description: j.desc ? `<p>${j.desc}</p>` : `<p>${strip(j.lead)}</p><p>${strip(j.rows.find((r) => r[0] === '仕事内容')[1])}</p>`,
    datePosted: TODAY,
    hiringOrganization: { '@type': 'Organization', name: '株式会社メディアブレイン', sameAs: 'https://www.media-b.com/', logo: 'https://www.media-b.com/assets/logo.png' },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: '下石田2-14-8', addressLocality: '甲府市', addressRegion: '山梨県', postalCode: '400-0046', addressCountry: 'JP' } },
  };
  if (j.employmentType) o.employmentType = j.employmentType;
  if (j.salary) o.baseSalary = { '@type': 'MonetaryAmount', currency: 'JPY', value: { '@type': 'QuantitativeValue', minValue: j.salary.min, maxValue: j.salary.max, unitText: 'MONTH' } };
  return `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
};

const head = (title, desc, extra = '') => headPart
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${title} &#8211; メディアブレイン採用サイト</title>\n<meta name="description" content="${desc}">`)
  + `<link rel="stylesheet" href="assets/rb-recruit.css">\n${extra}\n</head>`;

const inPage = (h) => h.split('href="job_offer.html#entry"').join('href="#entry"');
const bar = (href, text) => `<div class="rb-apply-bar"><a href="${href}">${text}</a></div>`;
const tail = (barHtml) => `${barHtml}\n${preselect}\n${footerPart}`;

// --- 職種一覧（job_offer.html） ---
const listBody = `<div class="job_recruit" id="job_offer">
<div class="mv_box rb-mv-short" style="background-image:url(${OFC('offer')})"><h1><small>RECRUITMENT</small>採用情報</h1></div>

<section class="rb-sec" id="jobs">
<h2 class="rb-title"><span class="jp">募集中の職種</span><span class="en">OPEN POSITIONS</span></h2>
<p class="rb-lead">いま募集しているのは、次の4つの職種です。気になる職種を選んで、募集要項をご覧ください。<br>職種が決まっていない方は、エントリーフォームで「${TALK}」を選んでください。</p>
<div class="rb-jobs">
${JOBS.map((j, i) => `<a class="rb-job" href="${j.file}"><div class="im"><img src="${IMG(j.img)}" alt="${j.short}の仕事" loading="lazy"></div><div class="bd"><span class="no">JOB 0${i + 1}</span><h3>${j.short}${j.sub ? `<small>${j.sub}</small>` : ''}</h3><div class="rb-chips">${j.chips.map((c) => `<span>${c}</span>`).join('')}</div>${sumHtml(j)}<p>${j.card}</p><span class="more">募集要項を見る</span></div></a>`).join('\n')}
</div>
<p class="rb-note">キャリア採用（総合職・内勤営業・OA機器の保守・フロントエンドエンジニア・AI開発エンジニアなど）の募集要項は、<a href="../../recruit.html#cr-req">メディアブレインの採用情報</a>でご覧いただけます。応募は、下のエントリーフォームで職種を選んでください。</p>
</section>

<section class="rb-sec soft"><div class="rb-in">
<h2 class="rb-title"><span class="jp">全職種に共通の制度</span><span class="en">BENEFITS</span></h2>
<div class="rb-split">
<div class="rb-card"><h3>休日・休暇</h3><p>完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度。週休3日制（試験導入）もあります。</p></div>
<div class="rb-card"><h3>福利厚生</h3><p>退職金制度、各種研修、資格取得補助、ファミリー制度（お祝い金を年1万円まで支給）、インフルエンザワクチン接種補助。転勤・出向はありません。</p></div>
</div>
<p class="rb-note">※既存の求人票（全職種共通）の内容です。職種ごとの条件は、各職種の募集要項をご覧ください。</p>
</div></section>

${photoBand}
${flow(false)}
${faq}

<section class="rb-sec soft" id="internship"><div class="rb-in">
<h2 class="rb-title"><span class="jp">インターンシップ・社内報</span><span class="en">INTERNSHIP / NEWSLETTER</span></h2>
<div class="rb-split">
<div class="rb-card"><h3>インターンシップ</h3><p>メディアブレインで働いてみたい方、「働くこと」に興味がある方、新しいことに挑戦してみたい方。少しでも興味があれば、エントリーフォームの「種別」で「インターン」を選んでお問い合わせください。</p><p><a href="https://www.media-b.com/recruit/intern/" target="_blank" rel="noopener">過去のインターン情報はこちら</a></p></div>
<div class="rb-card"><h3>社内報「MB STORY」</h3><p>毎月発行しているデジタル社内報です。社員の仕事や社内の様子を紹介しています。</p><p><a class="rb-btn line" href="../newsletter/">社内報を読む</a></p></div>
</div>
</div></section>

${formPart}
</div>`;

writeFileSync(join(DIR, 'job_offer.html'),
  head('採用情報（募集中の職種）', 'メディアブレイン（山梨県甲府市）の採用情報。内勤営業（ディーラー営業）、オフィスコンサルティング（外勤営業）、AI開発エンジニア、セールスサポートの4職種を募集しています。')
  + headerPart + listBody + tail(bar('#entry', 'エントリーする')));

// --- 職種ページ ---
for (const j of JOBS) {
  const others = JOBS.filter((o) => o !== j);
  const jk = NJ(j) ? jobKey(NJ(j)) : j.slug;
  const applyHref = `#entry" data-job="${jk}`;
  const body = `<div class="job_recruit" id="job_offer">
<div class="mv_box rb-mv-short" style="background-image:url(${OFC(j.slug)})"><h1><small>JOB DESCRIPTION</small>${j.short}${j.sub ? `<br><small style="letter-spacing:.05em;margin:.6em 0 0">${j.sub}</small>` : ''}</h1></div>
<div class="rb-joblead"><p>${j.lead}</p></div>
<section><div class="content_width">
<h2 class="rb-h2">募集要項</h2>
${sumHtml(j)}${tableHtml(salRow(j))}
${j.rows.some((r) => r[1].includes('rb-tbc')) ? `<p class="rb-note">※就業時間・賞与・諸手当・休日・保険・福利厚生・特記事項は、既存の求人票（全職種共通）の内容です。【要確認】の項目は、確認が取れしだい掲載します。</p>` : ''}
<div class="rb-apply"><span class="rb-btns"><a class="rb-btn" href="${applyHref}">この職種に応募する</a><a class="rb-btn line" href="#entry" data-job="talk">まずは話を聞いてみる（カジュアル面談）</a></span></div>
</div></section>
${photoBand}
${flow(true)}
<section class="rb-sec">
<h2 class="rb-title"><span class="jp">ほかの募集職種</span><span class="en">OTHER POSITIONS</span></h2>
<div class="rb-others">${others.map((o) => `<a href="${o.file}">${o.short}${o.sub ? `（${o.sub}）` : ''} →</a>`).join('')}</div>
<p class="rb-apply"><span class="rb-btns"><a class="rb-btn" href="${applyHref}">この職種に応募する</a><a class="rb-btn line" href="#entry" data-job="talk">まずは話を聞いてみる（カジュアル面談）</a><a class="rb-btn line" href="job_offer.html">職種一覧へ戻る</a></span></p>
</section>
${formPart}
</div>`;
  const desc = j.desc || strip(j.lead);
  writeFileSync(join(DIR, j.file), head(`${j.name}の募集要項`, desc.replace(/"/g, ''), jsonLd(j)) + inPage(headerPart).replace('<body class="page rb-has-bar">', `<body class="page rb-has-bar" data-job="${jk}">`) + body + inPage(tail(bar(applyHref, 'この職種に応募する'))));
}
console.log('ok');
