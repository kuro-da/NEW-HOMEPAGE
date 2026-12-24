// MB 仕事図鑑（採用の特設サイト・試作）。2026-11-03 黒田さん依頼「doda B.LEAGUE仕事図鑑のような作り」「もっと寄せて」「写真の動きもまねて」「写真が荒くならないように」。今のHPは残し、目的は応募 月20人。
// 実行: node sites/zukan/_gen.mjs → sites/zukan/index.html
// 2026-11-03 黒田さん追加: 「Work is art.」とメッセージ（KV の次、写真の壁の上）。
// 作り（参考サイトに合わせる）: 縦3列の写真が流れ続ける壁（左右は下へ・中央は上へ）＋手書き風の言葉、壁は BEHIND THE PROJECT まで背景に残る、両端に縦書きの流れる文字、
//   はたらく人は写真に言葉を重ねたタイル、DATA は淡い色のカードを大きさ違いで並べる、最後に RELATED。
// 人物・言葉は社内報「MB STORY」の社員紹介（data/newsletter.mjs、本人の言葉をそのまま引用）。写真は紙面の切り抜き assets/story/crop/。
// 写真の粗さ対策: 切り抜きは幅700px以上のものだけ使う（小さい切り抜きの社員は、元の写真が届くまで載せない）。社内写真は1600px版。
// データ欄は根拠のある事実だけ（募集要項・会社概要）。根拠のない数字は書かない。
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_JOBS, MID_JOBS, JOB_PAGE } from '../../data/jobs.mjs';
// 職種リンクは該当職種へ（採用サイトに職種ページがあればそこ、なければ募集要項の該当箇所）。2026-11-29
const JOB_HREF = (j) => (JOB_PAGE[j.k] ? `../recruit/${JOB_PAGE[j.k]}` : `../../recruit-shinsotsu.html#job-${j.k}`);
const MID_ROW = `<p class="zk-mid rv">キャリア採用の職種：${MID_JOBS.map((j) => `<a href="../../recruit.html#cj-${j.k}">${j.name}</a>`).join('')}<a href="../recruit/job_offer.html?job=talk#entry">まずは話を聞いてみたい</a></p>`;

const DIR = dirname(fileURLToPath(import.meta.url));
const A = (p) => `../../assets/${p}`;
const AREAS = [['sales', '営業'], ['support', 'サポート'], ['creative', 'クリエイティブ'], ['admin', '管理部門'], ['group', 'グループ会社']];
// [記事slug, 領域, チーム, 名前, 本人の言葉（記事から引用）, 写真（幅700px以上の切り抜き）, 写真の位置]
const PEOPLE = [
  ['202608-pickup-amamiya', 'sales', 'ビジネスパートナーチーム', '雨宮 絢夕', '「やってみたい」と思ったことには、積極的に挑戦していきたいです。', '202608-p3-1', '50% 30%'],
  ['202610-pickup-kwon', 'sales', 'オフィスコンサルティングチーム', '権 曙熙', '誰かが困っているときに、自然と手を差し伸べられる人になりたいです。', '202610-p3-1', '50% 30%'],
  ['202606-keieikanbu-asami', 'support', 'カスタマーサポートチーム 兼 肉処 千与 運営責任者', '浅水 保子', '仕事で一番大切にしていることは、スピードです。', '202606-p2-1', '50% 30%'],
  ['202604-keieikanbu-tokubetsusho', 'support', 'カスタマーサポートチーム', '丸茂 ひな', 'この賞は、決して自分一人の力では取ることはできませんでした。', '202604-p2-1', '50% 30%'],
  ['202605-pickup-norose', 'creative', 'デザインWEB制作チーム', '野呂瀬 尚人', '農業未経験の状態からでも、挑戦を続けてきました。', '202605-p4-1', '50% 30%'],
  ['202602-pickup-fukayama', 'admin', '総務経理チーム', '深山 弘也', 'いたるところに「感謝」が溢れていると感じています。', '202602-p2-1', '50% 30%'],
  ['202606-pickup-sakamoto', 'group', '株式会社山紫堂 業務チーム', '坂本 葉喜', '問題を、一人で抱え込まないこと。', '202606-p5-1', '50% 30%'],
  ['202603-pickup-ishizaka-medicos', 'group', '株式会社メディコス', '石坂 亮', '失敗してもいいから、何回もチャレンジしよう。', '202603-p3-1', '50% 30%'],
];
// 写真の壁: 社内写真（2000px の元から 1600px 版）＋幅900px以上の社内報の切り抜き。手書き風の言葉は「メディアブレインの心得」
const OF = (n) => ({ src: `office-2026/office-${n}-1600.webp`, set: `${A(`office-2026/office-${n}-800.webp`)} 800w, ${A(`office-2026/office-${n}-1600.webp`)} 1600w` });
const CR = (f) => ({ src: `story/crop/${f}.jpg` });
const WALL = [
  [OF(4), 'まずやってみる'], [CR('202606-p2-1')], [OF(10)], [CR('202603-p1-1'), '思いあう'], [OF(2)], [CR('202605-p1-1')], [OF(7), '笑顔を絶やさない'],
  [CR('202604-p5-1')], [OF(3)], [CR('202608-p4-1'), 'やりぬく'], [OF(8)], [CR('202602-p5-1')], [OF(6), '感謝'], [CR('202606-p1-1')],
  [OF(9)], [CR('202608-p2-1'), '素直'], [OF(1)], [CR('202605-p5-1')], [OF(5), '明るく'], [CR('202603-p5-1')], [CR('202604-p1-1')],
];
const TICKER = 'MB 仕事図鑑　メディアブレインで、はたらく。　MEDIA BRAIN WORK ENCYCLOPEDIA　';
// 事実のみ（出典: 募集要項 data/jobs.mjs、会社概要）
const DATA = [
  ['pink', 'wide', '年間休日', '152', '日', '週休3日制の場合（試験導入）。週休3日制と5連休制度は、入社1年経過後から使えます。', 'cal'],
  ['lav', 'tall', '最大の連休', '5', '連休', '5連休制度。ほかにバースデー休暇、時間単位で取れる年次有給休暇もあります。', 'ring'],
  ['mint', '', '転勤・出向', '0', '件', '勤務地は山梨県甲府市の本社。転勤・出向はありません。', 'pin'],
  ['cream', 'wide', '新卒の入り口', String(NEW_JOBS.length), '職種', NEW_JOBS.map((j) => j.name).join('／'), 'door'],
  ['sky', '', '創立', '2008', '年', '山梨県甲府市の、OA機器・ICTの会社として。', 'flag'],
];
const ICON = {
  cal: '<svg viewBox="0 0 80 80"><rect x="8" y="14" width="64" height="58" rx="4"/><path d="M8 30h64M24 6v16M56 6v16"/><circle cx="28" cy="46" r="4"/><circle cx="52" cy="58" r="4"/></svg>',
  ring: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30"/><path d="M40 10a30 30 0 0 1 28 40"/></svg>',
  pin: '<svg viewBox="0 0 80 80"><path d="M40 72s24-24 24-40a24 24 0 0 0-48 0c0 16 24 40 24 40z"/><circle cx="40" cy="32" r="8"/></svg>',
  flag: '<svg viewBox="0 0 80 80"><path d="M18 74V8M18 10h44l-10 14 10 14H18"/></svg>',
  door: '<svg viewBox="0 0 80 80"><rect x="16" y="8" width="48" height="66" rx="2"/><circle cx="52" cy="42" r="3"/></svg>',
};
const RELATED = [
  ['../../recruit-shinsotsu.html', 'NEW GRADUATES', '新卒採用｜アントレプレナーを、目指さないか。', 'office-2026/office-11-800.webp'],
  ['../../recruit-ai-story.html', 'STORY', 'AI開発エンジニア｜社長も、AIの素人だった。', 'office-2026/office-1-800.webp'],
  ['../../mbstory/index.html', 'MB STORY', '社内報「MB STORY」｜人を大切にする会社の、毎日の物語。', 'office-2026/office-10-800.webp'],
  ['../../jindo.html', 'JINDO', '人道｜代表・黒田啓彰が毎朝社員に送る「気付き」。', 'office-2026/office-6-800.webp'],
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = (w, eager, sizes = '(max-width:760px) 50vw, 33vw') => `<img src="${A(w.src)}"${w.set ? ` srcset="${w.set}" sizes="${sizes}"` : ''} alt=""${eager ? '' : ' loading="lazy"'} decoding="async">`;

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MB 仕事図鑑｜メディアブレインで、はたらく（試作）</title>
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="メディアブレインの社員一人ひとりの仕事を、本人の言葉で紹介する「MB 仕事図鑑」。">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Noto+Sans+JP:wght@400;500;700;900&family=Yomogi&display=swap" rel="stylesheet">
<link rel="stylesheet" href="zukan.css"></head>
<body>
<div class="zk-tick l" aria-hidden="true"><div>${TICKER.repeat(6)}</div></div><div class="zk-tick r" aria-hidden="true"><div>${TICKER.repeat(6)}</div></div>
<header class="zk-hd"><a class="zk-logo" href="../../index.html"><img src="${A('logo.png')}?v=20261225" alt="メディアブレイン" width="134" height="26"><span>MB 仕事図鑑</span></a>
<a class="zk-pill" href="#jobs">メディアブレインの募集を見る</a></header>

<div class="zk-stage">
<div class="zk-wallw" aria-hidden="true"><div class="zk-wall">${[0, 1, 2].map((c) => { const col = WALL.filter((_, i) => i % 3 === c); return `<div class="zk-col c${c}"><div class="zk-track">${[...col, ...col].map(([w, word], i) => `<span class="zk-tile">${img(w, i < 3)}${word ? `<em>${word}</em>` : ''}</span>`).join('')}</div></div>`; }).join('')}</div></div>

<section class="zk-kv">
<div class="zk-kvc">
<p class="zk-pre">MEDIA BRAIN <small>PRESENTS</small></p>
<h1><span class="zk-mb">MB</span><span class="zk-t">仕事図鑑</span></h1>
<p class="zk-sub">メディアブレインで、はたらく。</p></div>
<p class="zk-scroll" aria-hidden="true">SCROLL</p></section>

<section class="zk-art"><div class="zk-w">
<p class="zk-art-en rv">Work <em>is</em> art.</p>
<p class="zk-art-jp rv">この地球、日本、地域（メディア）に<br>たくさんの仲間たち（ブレイン）と共に、<br>貢献という彩とリズムを表現する。</p></div></section>

<section class="zk-proj" id="project"><div class="zk-w">
<h2 class="zk-bigen rv">BEHIND<br>THE PROJECT</h2>
<p class="zk-lab rv">MB 仕事図鑑とは</p>
<div class="zk-pt">
<p class="zk-lead rv">お客様に届く一つひとつの仕事は、<br>名前のある一人ひとりが、支えています。</p>
<p class="rv">営業、カスタマーサポート、物流、デザイン、管理部門、そしてグループ会社。メディアブレインの仕事は、たくさんの持ち場での判断と行動の積み重ねでできています。</p>
<p class="rv">「MB 仕事図鑑」は、社内報「MB STORY」で語られた社員の言葉から、その一人ひとりの“はたらく”を見えるようにする試みです。</p>
<p class="rv">どの持ち場にも、挑戦があります。その先に、あなたの選択肢が広がっていきます。</p></div>
<p class="zk-de rv"><span class="zk-de-mb">MEDIA BRAIN</span><span>で、はたらく。</span></p></div></section>
</div>

<section class="zk-people" id="people">
<div class="zk-ph-hd"><p class="zk-tag">メディアブレインではたらく人たち</p>
<div class="zk-tabs">${[['all', 'ALL'], ...AREAS].filter(([k]) => k === 'all' || PEOPLE.some((p) => p[1] === k)).map(([k, ja], i) => `<button${i ? '' : ' class="on"'} data-a="${k}">${ja}</button>`).join('')}</div></div>
<div class="zk-grid">${PEOPLE.map(([slug, a, team, name, q, ph, pos]) => `<a class="zk-card" data-a="${a}" href="../../mbstory/${slug}.html" target="_blank" rel="noopener">
<span class="zk-cph"><img src="${A(`story/crop/${ph}.jpg`)}" alt="${esc(name)}さん" loading="lazy" decoding="async" style="object-position:${pos}"></span>
<span class="zk-cap"><span class="zk-q"><mark>${esc(q)}</mark></span><span class="zk-who"><b>${esc(name)}</b><small>${esc(team)}</small></span></span>
<i class="zk-go" aria-hidden="true">＋</i></a>`).join('')}</div>
<p class="zk-pnote">※ 言葉は社内報「MB STORY」のインタビューから。カードを押すと全文が開きます。</p></section>

<section class="zk-data" id="data"><div class="zk-w">
<h2 class="zk-bigen dark rv">DATA <small>of</small> MB.</h2>
<p class="zk-lab dark rv">データで見る、メディアブレインのはたらく</p>
<div class="zk-bento">${DATA.map(([c, sz, t, n, u, s, ic]) => `<div class="zk-dc ${c} ${sz} rv"><p class="zk-dt">${t}</p><i class="zk-plus" aria-hidden="true">＋</i><div class="zk-dn"><b class="zk-n" data-n="${n}">${n}</b><em>${u}</em></div><span class="zk-ic" aria-hidden="true">${ICON[ic]}</span><p class="zk-ds">${esc(s)}</p></div>`).join('')}</div>
<p class="zk-note">※ 出典: 募集要項、会社概要。</p></div></section>

<section class="zk-jobs" id="jobs"><div class="zk-w">
<h2 class="zk-bigen rv">JOBS</h2>
<p class="zk-lab rv">新卒の募集職種</p>
<div class="zk-jg">${NEW_JOBS.map((j, i) => `<a class="zk-job rv" href="${JOB_HREF(j)}"><small>JOB ${String(i + 1).padStart(2, '0')}</small><b>${j.name}</b><span>${j.lead}</span><em>${j.salary}</em><i>募集要項を見る →</i></a>`).join('')}</div>
${MID_ROW}
<div class="zk-btns rv"><a class="zk-b" href="../recruit/job_offer.html#entry">エントリーする →</a><a class="zk-b line" href="../recruit/job_offer.html?job=talk#entry">まずは話を聞いてみる（カジュアル面談）</a><a class="zk-b line" href="../../recruit.html#career">キャリア採用（中途）</a></div></div></section>

<section class="zk-rel"><div class="zk-w">
<h2 class="zk-bigen dark rv">RELATED</h2>
<p class="zk-lab dark rv">関連コンテンツ</p>
<div class="zk-rg">${RELATED.map(([h, k, t, im]) => `<a class="zk-rc rv" href="${h}"><span class="zk-rim"><img src="${A(im)}" alt="" loading="lazy" decoding="async"></span><small>${k}</small><b>${esc(t)}</b></a>`).join('')}</div></div></section>

<footer class="zk-ft"><a href="../../index.html"><img src="${A('logo.png')}?v=20261225" alt="メディアブレイン" width="134" height="26"></a><span>株式会社メディアブレイン　〒400-0046 山梨県甲府市下石田2-14-8</span></footer>
<script>
(()=>{
  const sp=()=>document.querySelectorAll('.zk-track').forEach(t=>{t.style.animationDuration=(t.scrollHeight/2/28).toFixed(1)+'s'});addEventListener('load',sp);addEventListener('resize',sp);sp();
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.rv,.zk-card').forEach(el=>io.observe(el));
  const tabs=document.querySelector('.zk-tabs');tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.zk-card').forEach(c=>{c.hidden=b.dataset.a!=='all'&&c.dataset.a!==b.dataset.a})});
  const nio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;nio.unobserve(e.target);const el=e.target,to=+el.dataset.n;if(matchMedia('(prefers-reduced-motion:reduce)').matches||!to)return;const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.5});document.querySelectorAll('.zk-n').forEach(n=>nio.observe(n));
  // 写真の壁: BEHIND THE PROJECT に入ると暗くなる
  const st=document.querySelector('.zk-stage'),w=document.querySelector('.zk-wallw');const dim=()=>{const r=st.getBoundingClientRect();const p=Math.min(1,Math.max(0,-r.top/innerHeight));w.style.setProperty('--dim',(p*.62).toFixed(3))};addEventListener('scroll',dim,{passive:true});dim();
})();
</script>
</body></html>`;
writeFileSync(join(DIR, 'index.html'), html);
console.log('zukan ok', PEOPLE.length, WALL.length);
