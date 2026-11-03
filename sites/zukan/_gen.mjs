// MB 仕事図鑑（採用の特設サイト・試作）。2026-11-03 黒田さん依頼「doda B.LEAGUE仕事図鑑のような作り」。今のHPは残し、目的は応募 月20人。
// 実行: node sites/zukan/_gen.mjs → sites/zukan/index.html
// 人物・言葉は社内報「MB STORY」の社員紹介（data/newsletter.mjs、本人の言葉をそのまま引用）。写真は紙面の切り抜き assets/story/crop/。
// データ欄は根拠のある事実だけ（募集要項・会社概要・人道）。根拠のない数字は書かない。
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_JOBS } from '../../data/jobs.mjs';

const DIR = dirname(fileURLToPath(import.meta.url));
const A = (p) => `../../assets/${p}`;
const AREAS = [['sales', '営業'], ['support', 'サポート・物流'], ['creative', 'クリエイティブ'], ['admin', '管理部門'], ['group', 'グループ会社']];
// [記事slug, 領域, チーム, 名前, 本人の言葉（記事から引用）, 写真]
const PEOPLE = [
  ['202510-mvp-sato', 'sales', 'オフィスコンサルティングチーム', '佐藤 草太', '「お客様の満足度120％」を目指し、常に期待を一歩上回る対応を続けること。', '202510-p2-1'],
  ['202608-pickup-amamiya', 'sales', 'ビジネスパートナーチーム', '雨宮 絢夕', '「やってみたい」と思ったことには積極的に挑戦していきたいです。', '202608-p3-1'],
  ['202512-pickup-nigu', 'sales', 'ビジネスパートナーチーム 次長', '二宮 元気', '私はまず「今すぐ答えを出そうとしない」ことを大切にしています。', '202512-p5-1'],
  ['202604-pickup-iizuka', 'support', 'カスタマーサポートチーム リーダー', '飯塚 紗英', '機会は待つだけではなく、自ら手を伸ばして掴みにいくことの大切さも強く感じています。', '202604-p3-1'],
  ['202606-keieikanbu-asami', 'support', 'カスタマーサポートチーム 兼 肉処 千与 運営責任者', '浅水 保子', '仕事で一番大切にしていることはスピードです。', '202606-p2-1'],
  ['202604-keieikanbu-tokubetsusho', 'support', 'カスタマーサポートチーム', '丸茂 ひな', '今回の賞は決して自分一人の力では取ることはできませんでした。', '202604-p2-1'],
  ['202511-pickup-keino', 'support', '物流チーム', '慶野 章', 'ひとりひとりが主人公として、その活躍や頑張りにスポットライトが当たる。', '202511-p2-1'],
  ['202510-mvp-kamei', 'support', '物流チーム', '亀井 愛美', '次の日の準備など前もって出来ることは先にするようにしています。', '202510-p3-1'],
  ['202605-pickup-norose', 'creative', 'デザインWEB制作チーム', '野呂瀬 尚人', '農業未経験の状態からでも挑戦を続けてきました。', '202605-p4-1'],
  ['202605-shinnyu-suzuki', 'creative', 'Web・デザインチーム', '鈴木 百合恵', 'お客様の目線に立って考えることを大切にし、一つのことに留まらず学んでいきたいです。', '202605-p6-1'],
  ['202509-pickup-ishizaka', 'admin', '管理部 社長室 チームリーダー', '石坂 枝里', '受賞はゴールではなく、むしろこれからが本当のスタート。', '202509-p3-1'],
  ['202602-pickup-fukayama', 'admin', '総務経理チーム', '深山 弘也', 'いたるところに「感謝」が溢れていると感じています。', '202602-p2-1'],
  ['202606-pickup-sakamoto', 'group', '株式会社山紫堂 業務チーム', '坂本 葉喜', '「問題を一人で抱え込まないこと」', '202606-p5-1'],
  ['202603-pickup-ishizaka-medicos', 'group', '株式会社メディコス', '石坂 亮', '失敗してもいいから、何回もチャレンジしよう。', '202603-p3-1'],
];
// 最初の画面の写真の壁（社内報の切り抜きと社内写真）。参考サイトと同じく縦3列で、左右は下へ・中央は上へゆっくり流れ続ける
const WALL = [...PEOPLE.map((p) => `story/crop/${p[5]}.jpg`), ...[1, 2, 3, 4, 6, 7, 8, 9, 10].map((n) => `office-2026/office-${n}-800.webp`)];
// 事実のみ（出典: 募集要項 data/jobs.mjs、会社概要、人道・会社の受賞歴）
const DATA = [
  ['年間休日', '152', '日', '週休3日制の場合（試験導入）。週休3日制と5連休制度は、入社1年経過後から。'],
  ['休み方の制度', '5', '連休', '5連休制度。ほかにバースデー休暇、時間単位の有給休暇も。'],
  ['転勤・出向', '0', '', '勤務地は山梨県甲府市の本社。転勤・出向はありません。'],
  ['創立', '2008', '年', '山梨県甲府市のOA機器・ICTの会社として。'],
  ['この図鑑で紹介する人', String(PEOPLE.length), '人', '社内報「MB STORY」のインタビューから。'],
  ['新卒の入り口', String(NEW_JOBS.length), '職種', NEW_JOBS.map((j) => j.name).join('・') + '。'],
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MB 仕事図鑑｜メディアブレインで、はたらく（試作）</title>
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="メディアブレインの社員一人ひとりの仕事を、本人の言葉で紹介する「MB 仕事図鑑」。">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@500;700&family=Shippori+Mincho+B1:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="zukan.css"></head>
<body>
<header class="zk-hd"><a class="zk-logo" href="../../index.html"><img src="${A('logo.png')}" alt="メディアブレイン" width="160" height="28"></a>
<nav><a href="#project">PROJECT</a><a href="#people">PEOPLE</a><a href="#data">DATA</a><a href="#jobs">JOBS</a></nav>
<a class="zk-entry" href="../recruit/job_offer.html#entry">ENTRY</a></header>

<section class="zk-kv">
<div class="zk-wall" aria-hidden="true">${[0, 1, 2].map((c) => { const col = WALL.filter((_, i) => i % 3 === c); return `<div class="zk-col c${c}"><div class="zk-track">${[...col, ...col].map((w, i) => `<span><img src="${A(w)}" alt=""${i < 3 ? '' : ' loading="lazy"'}></span>`).join('')}</div></div>`; }).join('')}</div>
<div class="zk-kvc">
<p class="zk-pre">MEDIA BRAIN PRESENTS</p>
<h1><span class="zk-mb">MB</span><span class="zk-t">仕事図鑑</span></h1>
<p class="zk-sub">メディアブレインで、はたらく。</p></div>
<div class="zk-scroll" aria-hidden="true">SCROLL</div></section>

<section class="zk-proj" id="project"><div class="zk-w">
<h2 class="zk-h"><span>THE PROJECT</span><small>この図鑑について</small></h2>
<div class="zk-pg">
<p class="zk-big rv">お客様に届く一つひとつの仕事は、<br>名前のある一人ひとりが<br>支えています。</p>
<div class="zk-pt rv">
<p>営業、カスタマーサポート、物流、デザイン、管理部門、そしてグループ会社。メディアブレインの仕事は、たくさんの持ち場の積み重ねでできています。</p>
<p>「MB 仕事図鑑」は、社内報「MB STORY」で語られた社員の言葉から、その一人ひとりの“はたらく”を見えるようにする試みです。</p>
<p>どの持ち場にも、挑戦があります。その先に、あなたの選択肢が広がっていきます。</p></div></div></div></section>

<section class="zk-people" id="people"><div class="zk-w">
<h2 class="zk-h"><span>PEOPLE</span><small>はたらく人</small></h2>
<div class="zk-tabs" role="tablist"><button class="on" data-a="all">ALL<small>${PEOPLE.length}</small></button>${AREAS.map(([k, ja]) => `<button data-a="${k}">${ja}<small>${PEOPLE.filter((p) => p[1] === k).length}</small></button>`).join('')}</div>
<div class="zk-grid">${PEOPLE.map(([slug, a, team, name, q, ph], i) => `<a class="zk-card rv" data-a="${a}" href="../../mbstory/${slug}.html" target="_blank" rel="noopener">
<span class="zk-ph"><img src="${A(`story/crop/${ph}.jpg`)}" alt="${esc(name)}さん" loading="lazy"><i>${String(i + 1).padStart(2, '0')}</i></span>
<span class="zk-q">${esc(q)}</span>
<span class="zk-who"><small>${esc(AREAS.find((x) => x[0] === a)[1])}｜${esc(team)}</small><b>${esc(name)}</b></span>
<span class="zk-more">インタビューを読む ↗</span></a>`).join('')}</div></div></section>

<section class="zk-data" id="data"><div class="zk-w">
<h2 class="zk-h"><span>DATA</span><small>数字で見る、はたらく環境</small></h2>
<div class="zk-dg">${DATA.map(([t, n, u, s]) => `<div class="zk-dc rv"><small>${t}</small><b><span class="zk-n" data-n="${n}">${n}</span><em>${u}</em></b><p>${esc(s)}</p></div>`).join('')}</div>
<p class="zk-note">※ 出典: 募集要項、会社概要、社内報「MB STORY」。</p></div></section>

<section class="zk-jobs" id="jobs"><div class="zk-w">
<h2 class="zk-h"><span>JOBS</span><small>新卒の募集職種</small></h2>
<div class="zk-jg">${NEW_JOBS.map((j, i) => `<a class="zk-job rv" href="../../recruit-shinsotsu.html#job-${j.k}"><small>JOB ${String(i + 1).padStart(2, '0')} ／ ${j.en}</small><b>${j.name}</b><span>${j.lead}</span><em>${j.salary}</em><i>募集要項を見る →</i></a>`).join('')}</div>
<p class="zk-alt"><a href="../../recruit-shinsotsu.html">新卒採用ページへ →</a><a href="../../recruit.html#career">キャリア採用（中途）はこちら →</a></p></div></section>

<section class="zk-cta"><div class="zk-w">
<p class="zk-pre">JOIN US</p>
<h2>次の図鑑に載るのは、<br>あなたかもしれない。</h2>
<div class="zk-btns"><a class="zk-b" href="../recruit/job_offer.html#entry">エントリーする →</a><a class="zk-b line" href="../../contact.html?kind=other">まずは話を聞いてみたい</a></div></div></section>

<footer class="zk-ft"><a href="../../index.html">株式会社メディアブレイン</a><span>〒400-0046 山梨県甲府市下石田2-14-8</span></footer>
<script>
(()=>{const sp=()=>document.querySelectorAll('.zk-track').forEach(t=>{t.style.animationDuration=(t.scrollHeight/2/30).toFixed(1)+'s'});addEventListener('load',sp);addEventListener('resize',sp);sp();})();
(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const tabs=document.querySelector('.zk-tabs');tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.zk-card').forEach(c=>{c.hidden=b.dataset.a!=='all'&&c.dataset.a!==b.dataset.a})});
const nio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;nio.unobserve(e.target);const el=e.target,to=+el.dataset.n;if(matchMedia('(prefers-reduced-motion:reduce)').matches||!to)return;const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});document.querySelectorAll('.zk-n').forEach(n=>nio.observe(n));})();
</script>
</body></html>`;
writeFileSync(join(DIR, 'index.html'), html);
console.log('zukan ok', PEOPLE.length);
