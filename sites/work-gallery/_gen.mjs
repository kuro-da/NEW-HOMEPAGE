// MB WORK GALLERY（採用専用サイト・試作）。2026-11-03 黒田さん依頼。コーポレートHPはそのまま。目的は応募 月20人。
// 2026-12-07 黒田さん指示「採用サイトとギャラリーを組み合わせて MB ギャラリーを作って（枠組みはギャラリー）」:
//   このファイルはギャラリーの枠組み（galleryHtml）だけを持つ。採用サイトのTOP（sites/recruit/index.html）として
//   sites/recruit/_tools/gen-site.mjs が呼び、採用サイトTOPの中身（ABOUT・仕事・数字・社内報など）を extra で差し込む。
//   実行: node sites/recruit/_tools/gen-site.mjs（このファイルを直接実行しても同じ）。リンクは採用サイトのルートから。コーポレートへは CORP（絶対URL）だけ。
//   それまでの sites/work-gallery/index.html と下層（_pages.mjs）は試作として残してある。
// 作り: 参考 doda B.LEAGUE仕事図鑑。最初の動き（2026-11-03 黒田さん指示で変更: タイトルは黒い帯なし→写真12枚を同じ大きさ・同じ位置でタイトルの上に高速紙芝居→写真の列が流れ始めると同時にタイトルの黒い帯をフェードイン→写真の列が拡大・縮小から戻りつつ速く流れて落ち着く→ヘッダーと両端の帯が入る。1回の訪問で1度だけ）、
//   縦3列の写真の壁（左右は下へ・中央は上へ）と手書き風の言葉、壁は背景に残る、両端に縦書きの流れる文字、写真タイル、淡い色のDATAカード、RELATED。
// 文言: 「Work is art.」とメッセージ（黒田さん）、ENTRE 1000 のマニフェスト（e1000.html の原文から抜粋）、人物の言葉は社内報「MB STORY」の本人の言葉。
// 募集: 新卒3職種（data/jobs.mjs）、飲食事業（marimo café & dining・肉処 千代・肉処 千与）とグループ会社（メディコス）は黒田さん指示の仮の待遇（フルタイムはビジネスパートナーと同じ、時短は時給1,150〜1,500円）。
// 写真の粗さ対策: 社内報の切り抜きは幅700px以上だけ、社内写真は1600px版、飲食・メディコスは幅1200px以上の写真。写真は今後差し替える（黒田さん）。
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_JOBS, MID_JOBS, JOB_PAGE } from '../../data/jobs.mjs';

const CORP = 'https://www.media-b.com/';
const NAME = 'MB WORK GALLERY';
const AREAS = [['sales', '営業'], ['support', 'サポート'], ['creative', 'クリエイティブ'], ['admin', '管理部門'], ['group', 'グループ会社']];
const PEOPLE = [
  ['202608-pickup-amamiya', 'sales', 'ビジネスパートナーチーム', '雨宮 絢夕', '「やってみたい」と思ったことには、積極的に挑戦していきたいです。', '202608-p3-1'],
  ['202610-pickup-kwon', 'sales', 'オフィスコンサルティングチーム', '権 曙熙', '誰かが困っているときに、自然と手を差し伸べられる人になりたいです。', '202610-p3-1'],
  ['202606-keieikanbu-asami', 'support', 'カスタマーサポートチーム 兼 肉処 千与 運営責任者', '浅水 保子', '仕事で一番大切にしていることは、スピードです。', '202606-p2-1'],
  ['202604-keieikanbu-tokubetsusho', 'support', 'カスタマーサポートチーム', '丸茂 ひな', 'この賞は、決して自分一人の力では取ることはできませんでした。', '202604-p2-1'],
  ['202605-pickup-norose', 'creative', 'デザインWEB制作チーム', '野呂瀬 尚人', '農業未経験の状態からでも、挑戦を続けてきました。', '202605-p4-1'],
  ['202602-pickup-fukayama', 'admin', '総務経理チーム', '深山 弘也', 'いたるところに「感謝」が溢れていると感じています。', '202602-p2-1'],
  ['202606-pickup-sakamoto', 'group', '株式会社山紫堂 業務チーム', '坂本 葉喜', '問題を、一人で抱え込まないこと。', '202606-p5-1'],
  ['202603-pickup-ishizaka-medicos', 'group', '株式会社メディコス', '石坂 亮', '失敗してもいいから、何回もチャレンジしよう。', '202603-p3-1'],
];
// img: HP の assets からのパス → 採用サイトの中の画像のパス（gen-site.mjs がコピーして返す）。x: 採用サイトTOPから差し込む部品
export function galleryHtml(A, x = {}) {
// 職種リンクは該当職種へ（採用サイトに職種ページがあればそこ、なければ募集要項の該当箇所）。2026-11-29
const JOB_HREF = (j) => (JOB_PAGE[j.k] ? `${JOB_PAGE[j.k]}` : `shinsotsu.html#job-${j.k}`);
const MID_ROW = `<p class="zk-mid rv">キャリア採用の職種：<a href="career.html">各部門・各事業のリーダー候補</a>${MID_JOBS.map((j) => `<a href="career.html#cj-${j.k}">${j.name}</a>`).join('')}<a href="job_offer.html?job=talk#entry">まずは話を聞いてみたい</a></p>`;
const OF = (n) => ({ src: `office-2026/office-${n}-1600.webp`, set: `${A(`office-2026/office-${n}-800.webp`)} 800w, ${A(`office-2026/office-${n}-1600.webp`)} 1600w` });
const IM = (p) => ({ src: p });
// 写真の壁（手書き風の言葉は「メディアブレインの心得」）
const WALL = [
  [OF(4), 'まずやってみる'], [IM('story/crop/202606-p2-1.jpg')], [IM('business/food-marimo-1.jpg')], [IM('story/crop/202603-p1-1.jpg'), '思いあう'], [OF(2)], [IM('works/medicos-1-1200.jpg')], [OF(7), '笑顔を絶やさない'],
  [IM('story/crop/202604-p5-1.jpg')], [OF(3)], [IM('business/food-yakiniku-1200.jpg'), 'やりぬく'], [OF(8)], [IM('story/crop/202602-p5-1.jpg')], [OF(6), '感謝'], [IM('business/food-kitchencar-1200.jpg')],
  [OF(9)], [IM('story/crop/202608-p2-1.jpg'), '素直'], [OF(10)], [IM('group-ill/erfolg-team-1200.jpg')], [OF(5), '明るく'], [IM('story/crop/202605-p1-1-wg.jpg')], [OF(1)],
];
// 最初の動きで中央に重なる12枚（大きい写真だけ）
const INTRO = [OF(4), IM('business/food-marimo-1.jpg'), OF(2), IM('works/medicos-1-1200.jpg'), OF(7), IM('business/food-yakiniku-1200.jpg'), OF(3), IM('story/crop/202606-p2-1.jpg'), OF(8), IM('business/food-kitchencar-1200.jpg'), OF(6), OF(10)];
const INTRO_OFFSETS = [[0, 0], [-7, -3], [7, 3], [-3, 7], [4, -6], [-9, 5], [9, -5], [-5, -8], [5, 8], [-11, -1], [11, 1], [0, 10]];
const TICKER = `${NAME}　Work is art.　メディアブレインで、はたらく。　`;
// ENTRE 1000 のマニフェスト（e1000.html の原文から抜粋。原文が変わったら合わせる。2026-12-04 原文の「利益は目的ではない。手段である。」が「利益の先にあるもの」に変わったので合わせた）
const E1000 = [
  ['それは単なる数字ではない。', '一人ひとりの“こうなりたい”を、自分の手で起こせる社会をつくる挑戦だ。'],
  ['誰かに期待する前に、自分たちが、', 'この街の当事者になる。'],
  ['利益の', '先にあるもの'],
  ['挑戦した人間の価値は、', '決して失われない。'],
  ['一つが終わってもいい。', '終わらせなければいい。'],
];
const DATA = [
  ['pink', 'wide', '年間休日', '140', '日以上', '過去4年間、140日以上を続けています（現在も継続中）。', 'cal'],
  ['lav', 'wide', '週休3日制', '1', '日／月', '導入中。現在は月に1日の公休が取れます。給与・勤務時間に影響はありません。入社1年経過後から使えます。', 'cal'],
  ['mint', 'wide', '新卒の定着率', '100', '%', '直近3年間。入社した新卒社員は、全員がいまも働いています。', 'ring'],
  ['sky', 'wide', '障がい者雇用率', '6.66', '%', '国の法定雇用率は2.5%。社会福祉法人への業務委託で、雇用の創出も（2025年3月時点）。', 'hand'],
  ['cream', 'wide', '結婚後、県外へ移住', '2', '人', 'リモートワークで、移住後も勤続しています。', 'home'],
  ['lav', 'tall', '最大の連休', '5', '連休', '5連休制度。ほかにバースデー休暇、時間単位で取れる年次有給休暇もあります。', 'ring'],
  ['mint', '', '転勤・出向', '0', '件', '勤務地は山梨県甲府市の本社。転勤・出向はありません。', 'pin'],
  ['cream', 'wide', 'はたらく入り口', String(NEW_JOBS.length + 6), '職種', `新卒${NEW_JOBS.length}職種と、飲食事業3店舗、グループ会社（メディコス2職種・山紫堂）。`, 'door'],
  ['sky', '', '創立', '2008', '年', '山梨県甲府市の、OA機器・ICTの会社として。', 'flag'],
];
const ICON = {
  cal: '<svg viewBox="0 0 80 80"><rect x="8" y="14" width="64" height="58" rx="4"/><path d="M8 30h64M24 6v16M56 6v16"/><circle cx="28" cy="46" r="4"/><circle cx="52" cy="58" r="4"/></svg>',
  ring: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30"/><path d="M40 10a30 30 0 0 1 28 40"/></svg>',
  pin: '<svg viewBox="0 0 80 80"><path d="M40 72s24-24 24-40a24 24 0 0 0-48 0c0 16 24 40 24 40z"/><circle cx="40" cy="32" r="8"/></svg>',
  flag: '<svg viewBox="0 0 80 80"><path d="M18 74V8M18 10h44l-10 14 10 14H18"/></svg>',
  hand: '<svg viewBox="0 0 80 80"><circle cx="28" cy="22" r="9"/><circle cx="54" cy="22" r="9"/><path d="M10 70c0-12 8-22 18-22s18 10 18 22M36 70c0-12 8-22 18-22s16 10 16 22"/></svg>',
  home: '<svg viewBox="0 0 80 80"><path d="M10 40L40 14l30 26M18 34v36h44V34"/><path d="M34 70V52h12v18"/></svg>',
  door: '<svg viewBox="0 0 80 80"><rect x="16" y="8" width="48" height="66" rx="2"/><circle cx="52" cy="42" r="3"/></svg>',
};
// 飲食事業・グループ会社（待遇は2026-11-03 黒田さん指示。2026-12-09 確定）
const BP = NEW_JOBS.find((j) => j.k === 'dealer');
const TERMS_FULL = `フルタイム：${BP.salary}<small>※ほかの待遇は、ビジネスパートナーの募集要項と同じ</small>`;
const TERMS_PART = '時短：時給 1,150円〜1,500円';
// 待遇の項目（2026-12-25 黒田さん指示「ビジネスパートナーと同じ、ではなく項目を出す」。値も黒田さんから）。未確定の値には TODO を入れる（画面に「入力してください」と出る）
const TODO = '<span class="wg-todo">【入力してください】</span>';
const BENEFITS = '月に1度のランチ会、感謝のスイーツ、エクシブ（リゾート宿泊施設）の利用、グループ優待<small>メディアブレインと共通</small>';
const FOOD_TERMS = [
  ['雇用形態', 'marimo café &amp; dining・肉処 千与：フルタイム・時短・パート／アルバイト<small>肉処 千代（キッチンカー）：パート／アルバイトのみ</small>'],
  ['給与', 'フルタイム：年俸制（月額 220,000〜300,000円）<small>時短：時給 1,150円〜1,500円</small>'],
  ['給与の内訳', '年俸制（基本給・業務手当・交通費）'],
  ['勤務時間', '10:00〜19:00<small>時間・曜日は応相談</small>'],
  ['休日・休暇', '週休2日（フルタイムの場合）'],
  ['勤務地', 'marimo café &amp; dining：山梨県笛吹市石和町松本829-3-2<small>肉処 千与：山梨県中巨摩郡昭和町河西1632-5／肉処 千代（キッチンカー）：イベント会場など</small>'],
  ['保険', '労災保険・雇用保険・厚生年金・健康保険'],
  ['試用期間', '3〜6か月'],
  ['福利厚生', BENEFITS],
];
const MEDICOS_TERMS = [
  ['雇用形態', 'フルタイム・時短'],
  ['給与', 'フルタイム：年俸制（月額 220,000〜300,000円）<small>時短：時給 1,150円〜1,500円</small>'],
  ['給与の内訳', '年俸制（基本給・業務手当・通勤手当・家族手当）'],
  ['勤務時間', '1日8時間（時差出勤あり）<small>サッカーコーチは応相談</small>'],
  ['休日・休暇', '日曜日（法定休日）＋1日<small>そのほかはシフト制</small>'],
  ['勤務地', '忍者ナイン：南アルプス市をはじめ、各会場で指導します（本社：南アルプス市）<small>サッカーコーチ：長野県佐久市</small>'],
  ['保険', '労災保険・雇用保険・厚生年金・健康保険'],
  ['試用期間', '3〜6か月'],
  ['福利厚生', BENEFITS],
];
const SJ = (rows) => `<dl class="wg-sj">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const FOOD = [
  ['marimo café & dining', 'カフェ＆ダイニング', 'business/food-marimo-1.jpg', '和×イタリアンのカフェ＆ダイニング。お店での接客・調理など。'],
  ['肉処 千代', 'キッチンカー', 'business/food-kitchencar-1200.jpg', 'キッチンカーで、食を届ける。お店での接客・調理など。'],
  ['肉処 千与', '焼肉店', 'business/food-yakiniku-1200.jpg', '焼肉店での接客・調理など。'],
];
// メディコスの求人（2026-12-25 黒田さん指示）: 忍者ナイン（体力測定業務も）とサッカー（勤務地 長野県佐久市）。
// 応募はこのページのフォームから。送り先は info@mb-medicos.com・ako@mb-medicos.com（テーマの _site=medicos-entry）
const MEDICOS_JOBS = [
  ['NINJA NINE', '忍者ナインの<br>インストラクター', '../medicos/index.html#ninja', 'メディコスの忍者ナイン', ['忍者ナインのインストラクター', '企業様を訪問して、体力測定を行う（体力測定業務）', '体力測定を広げるための周知活動', 'リズムジャンプの普及活動 など']],
  ['SOCCER', 'サッカーコーチ', 'https://erfolg-yamanashi.com/e-nagano/', 'エアフォルク長野のサイト', ['勤務地：長野県佐久市', '勤務時間などは応相談', 'メディアブレインの業務をしながら、サッカーコーチをすることもできます']],
];
const MEDICOS_OPT = ['忍者ナインのインストラクター（体力測定業務も）', 'サッカーコーチ（長野県佐久市）', 'まずは話を聞いてみたい'];
// 外部サイトへのリンク（別タブ）
const LK = (url, t) => `<a class="wg-lk" href="${url}" target="_blank" rel="noopener">${t} ↗</a>`;
const MF_CSS = `<style>.wg-shop{display:flex;flex-direction:column}.wg-shop>p{padding-bottom:18px}.wg-ap{margin:auto 24px 0;padding:12px 14px;background:var(--red);color:#fff;font-size:14px;font-weight:900;text-align:center;text-decoration:none}.wg-ap:hover{opacity:.85}.wg-lk{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:8px 14px;border:1px solid #3a3a40;color:#fff;font-size:13px;font-weight:700;text-decoration:none}.wg-lk:hover{border-color:var(--red);color:#ff5a53}.wg-lks{display:flex;flex-wrap:wrap;gap:8px;margin:-6px 0 14px}.wg-lks .wg-lk{margin-top:0}.wg-mj{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:6px}.wg-mj>div{padding:20px 22px;background:#17171a;border-top:3px solid var(--red)}.wg-mj em{display:block;font-style:normal;font-size:11px;letter-spacing:.2em;font-weight:700;color:#ff5a53}.wg-mj h4{margin:4px 0 10px;font-size:18px;font-weight:900}.wg-mj ul{border-top:0}.wg-mj li{padding:8px 0 8px 18px;font-size:14px;border-bottom:1px solid #2a2a2e}.wg-mj li:last-child{border-bottom:0}.wg-mj li::before{width:8px;height:8px}
.wg-mf{margin-top:22px;background:#17171a;border:1px solid #2a2a2e}.wg-mf>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;padding:18px 20px;background:var(--red);color:#fff;font-weight:900;font-size:16px}.wg-mf>summary::-webkit-details-marker{display:none}.wg-mf[open]>summary{background:#2a2a2e}.wg-mf form{display:grid;gap:14px;padding:22px}.wg-mf label{display:block;font-size:13px;font-weight:700}.wg-mf label>input,.wg-mf label>select,.wg-mf label>textarea{display:block;margin-top:6px}.wg-mf .rq,.wg-mf .an{display:inline-block;vertical-align:1px}.wg-mf .rq{margin-left:6px;padding:1px 6px;font-size:10px;background:var(--red);color:#fff}.wg-mf .an{margin-left:6px;font-size:10px;color:#9a9aa2}.wg-mf input,.wg-mf select,.wg-mf textarea{width:100%;padding:11px 12px;font:inherit;font-size:15px;color:#fff;background:#0e0e10;border:1px solid #3a3a40;border-radius:0}.wg-mf .ag{display:flex;align-items:center;gap:8px}.wg-mf .ag input{width:auto}.wg-mf .ag a{color:#fff;text-decoration:underline}.wg-mf button{justify-self:center;padding:14px 48px;font:inherit;font-weight:900;color:#fff;background:var(--red);border:0;cursor:pointer}.wg-mf .nt{margin:0;font-size:12px;color:#9a9aa2}
#group .wg-med{align-items:start}#group .wg-mim{position:sticky;top:90px}@media(max-width:760px){.wg-mj{grid-template-columns:1fr}#group .wg-mim{position:static}}</style>`;
// グループ会社の求人の応募フォーム（その場で開く）。key は テーマ側の _site（送り先は inc/forms.php の MB_FORM_DEFAULTS）
const entryForm = ({ key, co, opts, style = true, styles = ['フルタイム', '時短', '相談したい'], sum }, formJs, privacy) => `<details class="wg-mf" id="${key}"><summary>${sum || `${co}の求人に応募する →`}</summary>
<form action="form.php" method="post" data-site-form="${key}" aria-label="${co}の求人 応募フォーム">
<input type="hidden" name="_site" value="${key}">
<label>応募する仕事<span class="rq">必須</span><select name="job" required><option value="">選択してください</option>${opts.map((o) => `<option>${o}</option>`).join('')}</select></label>
${style ? `<label>働き方<span class="an">任意</span><select name="style"><option value="">選択してください</option>${styles.map((o) => `<option>${o}</option>`).join('')}</select></label>` : ''}
<label>お名前<span class="rq">必須</span><input type="text" name="your-name" required autocomplete="name"></label>
<label>フリガナ<span class="rq">必須</span><input type="text" name="your-kana" required></label>
<label>電話番号<span class="rq">必須</span><input type="tel" name="your-tel" required autocomplete="tel"></label>
<label>メールアドレス<span class="an">任意</span><input type="email" name="your-email" autocomplete="email"></label>
<label>ご質問・自由記入欄<span class="an">任意</span><textarea name="your-message" rows="4" maxlength="2000"></textarea></label>
<label class="ag"><input type="checkbox" name="acceptance-entry" value="1"><span><a href="${privacy}" target="_blank" rel="noopener">個人情報保護方針</a>に同意します</span></label>
<p class="nt">送信すると、${co}の採用担当に届きます。担当者からご連絡します。</p>
<button type="submit">応募する</button>
</form></details>`;
// 飲食事業の求人（メディアブレインの飲食事業部）。送り先はテーマの food-entry（未設定なら info@media-b.com）
const FOOD_ENTRY = { key: 'food-entry', co: 'メディアブレイン 飲食事業', opts: ['marimo café & dining（カフェ＆ダイニング）', '肉処 千与（焼肉店）', '肉処 千代（キッチンカー・パート／アルバイト）', 'まずは話を聞いてみたい'], styles: ['フルタイム', '時短', 'パート／アルバイト', '相談したい'], sum: '応募フォームを開く（お店はフォームで選べます）' };
const MEDICOS_ENTRY = { key: 'medicos-entry', co: '株式会社メディコス', opts: MEDICOS_OPT };
// 山紫堂の求人（2026-12-25 黒田さん指示。ハローワーク求人票 令和8年12月15日受付の内容）。応募の送り先は求人票の採用担当（sanshido-biz@jeans.ocn.ne.jp）
const SANSHIDO_ENTRY = { key: 'sanshido-entry', co: '株式会社山紫堂', opts: ['営業（小・中学校への教材の納品・ご案内）', 'まずは話を聞いてみたい'], style: false };
const SANSHIDO_JOB = ['県内の小・中学校（国公私立）に、教育関連の商品・サービスを納品・ご案内する営業です', '営業エリアは甲府市・甲斐市・南アルプス市・北杜市など', '未経験から活躍しているスタッフも多く、ていねいに教えます'];
const SANSHIDO_TERMS = [
  ['雇用形態', '正社員（期間の定めなし）・試用期間3か月（条件は同じ）'],
  ['給与', '月額 220,000〜300,000円<small>基本給 180,000〜260,000円＋固定残業代 40,000円（基本給の上限で19時間分・下限で23時間分。超えた分は別に支給）</small>'],
  ['手当・昇給・賞与', '通勤手当（実費・上限なし）、家族手当、インフルエンザワクチン接種補助<small>昇給 年1回（月3,000〜10,000円）・賞与 年2回（計2.00か月分）。いずれも前年度実績</small>'],
  ['勤務時間', '8:30〜17:30（休憩60分）<small>時間外労働は月平均10時間</small>'],
  ['休日・休暇', '土・日・祝日（週休2日制）・年間休日125日<small>年末年始、GW、夏季休暇、バースデー休暇、5連休制度（入社1年後から）</small>'],
  ['勤務地', '山梨県甲府市下石田2-14-8（甲府駅から車で15分）<small>マイカー通勤可・駐車場あり・転勤なし</small>'],
  ['応募の条件', '普通自動車運転免許（AT限定可）・パソコン操作（Word・Excel で表を作れる程度）<small>学歴・経験は不問。35歳以下（長期勤続によるキャリア形成のため）</small>'],
  ['保険・制度', '雇用・労災・健康・厚生年金、退職金制度（勤続5年以上）<small>定年60歳（再雇用は65歳まで）</small>'],
];
const SJ_CSS = `<style>.wg-sj{display:grid;grid-template-columns:auto 1fr;margin:18px 0 0;background:#17171a;border-left:4px solid var(--red)}.wg-sj dt,.wg-sj dd{margin:0;padding:12px 18px;border-bottom:1px solid #2a2a2e;font-size:14px}.wg-sj dt{font-weight:900;white-space:nowrap;color:#ff5a53}.wg-sj dd{font-weight:700}.wg-todo{display:inline-block;padding:0 6px;background:#ffd400;color:#111;font-size:12px;font-weight:900}.wg-sj small{display:block;margin-top:2px;font-size:12px;font-weight:500;color:#9a9aa2}@media(max-width:760px){.wg-sj{grid-template-columns:1fr}.wg-sj dt{border-bottom:0;padding-bottom:0}}</style>`;
const RELATED = [
  ['shinsotsu.html', 'NEW GRADUATES', '新卒採用｜アントレプレナーを、目指さないか。', 'office-2026/office-11-800.webp'],
  [CORP + 'e1000.html', 'ENTREPRENEURSHIP 1000', '1000社。1000人のアントレプレナー。マニフェスト全文へ。', 'office-2026/office-3-800.webp'],
  ['career.html', 'CAREER', 'キャリア採用｜各部門・各事業のリーダー候補。', 'office-2026/office-8-800.webp'],
  ['ai-story.html', 'STORY', 'AI開発エンジニア｜社長も、AIの素人だった。', 'office-2026/office-1-800.webp'],
  ['mbstory/index.html', 'MB STORY', '社内報「MB STORY」｜人を大切にする会社の、毎日の物語。', 'office-2026/office-10-800.webp'],
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const img = (w, eager, sizes = '(max-width:760px) 50vw, 33vw') => `<img src="${A(w.src)}"${w.set ? ` srcset="${w.set}" sizes="${sizes}"` : ''} alt=""${eager ? '' : ' loading="lazy"'} decoding="async">`;
const ENTRY = 'job_offer.html#entry';

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${NAME}｜メディアブレイン採用サイト</title>
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="${esc(x.desc || `Work is art. メディアブレインで、はたらく人と仕事を紹介する採用サイト「${NAME}」。`)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Noto+Sans+JP:wght@400;500;700;900&family=Yomogi&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/gallery.css">
${x.head || ''}
<script>try{if(sessionStorage.getItem('mbwgIntro')!=='1'&&!matchMedia('(prefers-reduced-motion:reduce)').matches||/[?&]intro/.test(location.search))document.documentElement.classList.add('wg-pre')}catch(e){}</script></head>
<body>
<div class="zk-tick l" aria-hidden="true"><div>${TICKER.repeat(6)}</div></div><div class="zk-tick r" aria-hidden="true"><div>${TICKER.repeat(6)}</div></div>
<header class="zk-hd"><a class="zk-logo" href="index.html" aria-label="メディアブレイン採用サイト トップ"><img src="${A('logo.png')}?v=20261225" alt="メディアブレイン" width="134" height="26"><span>${NAME}</span></a>
${x.nav || ''}
<a class="wg-corp" href="${CORP}">← コーポレートサイト</a><a class="zk-pill" href="${ENTRY}">エントリー</a>${x.menu || ''}</header>

<div class="wg-introl" aria-hidden="true">${INTRO.map((w) => `<span class="wg-ip">${img(w, true, '30vw')}</span>`).join('')}</div>

<div class="zk-stage" id="top">
<div class="zk-wallw" aria-hidden="true"><div class="zk-wall">${[0, 1, 2].map((c) => { const col = WALL.filter((_, i) => i % 3 === c); return `<div class="zk-col c${c}"><div class="zk-track">${[...col, ...col].map(([w, word], i) => `<span class="zk-tile">${img(w, i < 3)}${word ? `<em>${word}</em>` : ''}</span>`).join('')}</div></div>`; }).join('')}</div></div>

<section class="zk-kv">
<div class="wg-title"><div class="wg-plate">
<p class="zk-pre">MEDIA BRAIN <small>RECRUITING</small></p>
<h1>MB WORK<br class="wg-sp"> GALLERY</h1>
<p class="zk-sub">Work is art.　メディアブレインで、はたらく。</p></div></div>
<p class="zk-scroll" aria-hidden="true">SCROLL</p></section>

<section class="zk-art"><div class="zk-w">
<p class="zk-art-en rv">Work <em>is</em> art.</p>
<p class="zk-art-jp rv">この地球、日本、地域（メディア）に<br>たくさんの仲間たち（ブレイン）と共に、<br>貢献という彩とリズムを表現する。</p></div></section>

<section class="zk-proj" id="project"><div class="zk-w">
<h2 class="zk-bigen rv">BEHIND<br>THE GALLERY</h2>
<p class="zk-lab rv">${NAME} とは</p>
<div class="zk-pt">
<p class="zk-lead rv">一人ひとりの仕事は、<br>この街に描かれる作品です。</p>
<p class="rv">営業、カスタマーサポート、物流、デザイン、管理部門、飲食事業、そしてグループ会社。メディアブレインの仕事は、たくさんの持ち場での判断と行動の積み重ねでできています。</p>
<p class="rv">「${NAME}」は、社内報「MB STORY」で語られた社員の言葉から、その一人ひとりの“はたらく”を、作品のように並べて見せる採用サイトです。</p>
<p class="rv">どの持ち場にも、挑戦があります。その先に、あなたの選択肢が広がっていきます。</p></div>
<p class="zk-de rv"><span class="zk-de-mb">MEDIA BRAIN</span><span>で、はたらく。</span></p></div></section>
${x.about || ''}
</div>

<section class="zk-people" id="people">
<div class="zk-ph-hd"><p class="zk-tag">メディアブレインではたらく人たち</p>
<div class="zk-tabs">${[['all', 'ALL'], ...AREAS].filter(([k]) => k === 'all' || PEOPLE.some((p) => p[1] === k)).map(([k, ja], i) => `<button${i ? '' : ' class="on"'} data-a="${k}">${ja}</button>`).join('')}</div></div>
<div class="zk-grid">${PEOPLE.map(([slug, a, team, name, q, ph]) => `<a class="zk-card" data-a="${a}" href="mbstory/${slug}.html">
<span class="zk-cph"><img src="${A(`story/crop/${ph}.jpg`)}" alt="${esc(name)}さん" loading="lazy" decoding="async" style="object-position:50% 30%"></span>
<span class="zk-cap"><span class="zk-q"><mark>${esc(q)}</mark></span><span class="zk-who"><b>${esc(name)}</b><small>${esc(team)}</small></span></span>
<i class="zk-go" aria-hidden="true">＋</i></a>`).join('')}</div>
<p class="zk-pnote">※ 言葉は社内報「MB STORY」のインタビューから。カードを押すと全文が読めます。</p>${x.people || ''}</section>

<section class="wg-e1000" id="e1000"><div class="zk-w">
<p class="wg-e-k rv">ENTREPRENEURSHIP 1000</p>
<h2 class="wg-e-h rv">1000社。<br>1000人のアントレプレナー。</h2>
<p class="wg-e-lead rv">そのための、アントレプレナーシップの醸成。</p>
<ol class="wg-e-list">${E1000.map(([a, b], i) => `<li class="rv"><i>${String(i + 1).padStart(2, '0')}</i><p>${a}<br><em>${b}</em></p></li>`).join('')}</ol>
<p class="wg-e-q rv">その事業は、その挑戦は、<br><em>生きる力を回しているか。</em></p>
<a class="zk-b rv" href="${CORP}e1000.html" target="_blank" rel="noopener">マニフェスト全文を読む →</a></div></section>

<section class="zk-data" id="data"><div class="zk-w">
<h2 class="zk-bigen dark rv">DATA <small>of</small> MB.</h2>
<p class="zk-lab dark rv">データで見る、メディアブレインのはたらく</p>
<div class="zk-bento">${[...DATA, ...(x.dataCards || [])].map(([c, sz, t, n, u, s, ic]) => `<div class="zk-dc ${c} ${sz} rv"><p class="zk-dt">${t}</p><i class="zk-plus" aria-hidden="true">＋</i><div class="zk-dn"><b class="zk-n" data-n="${n}">${n}</b><em>${u}</em></div><span class="zk-ic" aria-hidden="true">${(x.icons || {})[ic] || ICON[ic]}</span><p class="zk-ds">${esc(s)}</p></div>`).join('')}</div>
<p class="zk-note">${x.dataNote || '※ 出典: 募集要項、会社概要。'}</p>${x.data || ''}</div></section>
${x.work || ''}

<section class="zk-jobs" id="jobs"><div class="zk-w">
<h2 class="zk-bigen rv">JOBS</h2>
<p class="zk-lab rv">新卒の募集職種</p>
<div class="zk-jg">${NEW_JOBS.map((j, i) => `<a class="zk-job rv" href="${JOB_HREF(j)}"><small>JOB ${String(i + 1).padStart(2, '0')}</small><b>${j.name}</b><span>${j.lead}</span><em>${j.salary}</em><i>募集要項を見る →</i></a>`).join('')}</div>
${MID_ROW}
${x.jobs || ''}

<div class="wg-biz" id="food">
<p class="wg-biz-k rv">FOOD &amp; DINING</p>
<h3 class="wg-biz-h rv">飲食事業で、<em>彩</em>を創る。</h3>
<p class="wg-biz-l rv">食を通じて、人と人、人と地域をつなぎます。</p>
<div class="wg-shops">${FOOD.map(([n, t, im, p], i) => `<div class="wg-shop rv"><span class="wg-sim"><img src="${A(im)}" alt="${esc(n)}" loading="lazy" decoding="async"></span><small>${t}</small><b>${esc(n)}</b><p>${p}</p><a class="wg-ap" href="#food-entry" data-pick="${esc(FOOD_ENTRY.opts[i])}">${esc(n)}に応募する →</a></div>`).join('')}</div>
${SJ(FOOD_TERMS)}
${entryForm(FOOD_ENTRY, 0, x.privacy || '../recruit/privacy.html')}</div>

<div class="wg-biz" id="group">
<p class="wg-biz-k rv">GROUP COMPANY</p>
<h3 class="wg-biz-h rv">グループ会社で、<em>リズム</em>を奏でる。</h3>
<div class="wg-med rv"><span class="wg-mim" style="display:grid;gap:6px;aspect-ratio:auto"><img src="${A('news/ninja-nine-hayaku-card.jpg')}" style="aspect-ratio:16/10" alt="メディコスの忍者ナイン" loading="lazy" decoding="async"><img src="${A('group-ill/erfolg-team-1200.jpg')}" alt="エアフォルク山梨・長野" loading="lazy" decoding="async" style="aspect-ratio:16/10;object-position:50% 45%"></span>
<div><small>株式会社メディコス</small><b>体を動かす楽しさを、子どもと企業に。</b>
<p class="wg-lks">${LK('https://mb-medicos.com/', 'メディコスのサイト')}</p>
<div class="wg-mj">${MEDICOS_JOBS.map(([k, h, url, lt, li]) => `<div><em>${k}</em><h4>${h}</h4><ul>${li.map((m) => `<li>${m}</li>`).join('')}</ul>${LK(url, lt)}</div>`).join('')}</div>
${SJ(MEDICOS_TERMS)}
${entryForm(MEDICOS_ENTRY, 0, x.privacy || '../recruit/privacy.html')}</div></div>
<div class="wg-med rv" id="sanshido"><span class="wg-mim" style="display:grid;gap:6px;aspect-ratio:auto"><img src="${A('group-ill/sanshido-gaikan-1200.webp')}" alt="山紫堂の外観（甲府市下石田）" loading="lazy" decoding="async" style="aspect-ratio:16/10"><img src="${A('stock/pk-randoseru-window.webp')}" alt="教室の壁に並ぶランドセル" loading="lazy" decoding="async" style="aspect-ratio:16/10"></span>
<div><small>株式会社山紫堂</small><b>教材で、学校と子どもたちを支える。</b>
<p class="wg-lks">${LK('https://sanshido.net/', '山紫堂のサイト')}</p>
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#c9c9cf">昭和27年創業。教育図書・教材を核に、県内の小・中学校をトータルにサポートしています。私たちと共に、子どもたちの明るい未来をつくりませんか。</p>
<div class="wg-mj" style="grid-template-columns:1fr"><div><em>SALES</em><h4>営業（教材の納品・ご案内）</h4><ul>${SANSHIDO_JOB.map((m) => `<li>${m}</li>`).join('')}</ul></div></div>
${SJ(SANSHIDO_TERMS)}
${entryForm(SANSHIDO_ENTRY, 0, x.privacy || '../recruit/privacy.html')}</div></div></div>${MF_CSS}${SJ_CSS}<script src="${x.formJs || '../recruit/assets/site-form.js'}" defer></script><script>document.addEventListener('click',(e)=>{const a=e.target.closest&&e.target.closest('a[data-pick]');if(!a)return;e.preventDefault();const d=document.querySelector(a.getAttribute('href'));if(!d)return;d.open=true;const s=d.querySelector('select[name=job]');if(s)s.value=a.dataset.pick;d.scrollIntoView({behavior:'smooth',block:'start'});})</script>

<div class="zk-btns rv"><a class="zk-b" href="${ENTRY}">エントリーする →</a><a class="zk-b line" href="job_offer.html?job=talk#entry">まずは話を聞いてみる（カジュアル面談）</a><a class="zk-b line" href="shinsotsu.html">新卒採用</a><a class="zk-b line" href="career.html">キャリア採用（リーダー候補）</a></div></div></section>

${x.story || ''}
<section class="zk-rel"><div class="zk-w">
<h2 class="zk-bigen dark rv">RELATED</h2>
<p class="zk-lab dark rv">関連コンテンツ</p>
<div class="zk-rg">${RELATED.map(([h, k, t, im]) => `<a class="zk-rc rv" href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><span class="zk-rim"><img src="${A(im)}" alt="" loading="lazy" decoding="async"></span><small>${k}</small><b>${esc(t)}</b></a>`).join('')}</div></div></section>

<footer class="zk-ft"><a href="index.html"><img src="${A('logo.png')}?v=20261225" alt="メディアブレイン" width="134" height="26"></a><span>株式会社メディアブレイン　〒400-0046 山梨県甲府市下石田2-14-8</span>${x.footer || ''}<a href="${CORP}" target="_blank" rel="noopener">コーポレートサイト ↗</a></footer>
<script>
(()=>{
  const de=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tracks=[...document.querySelectorAll('.zk-track')];
  // 写真の列: 毎秒28pxで流し続ける（Web Animations）。速さ・大きさが変わっても今の位置から続ける。継ぎ目は列の間隔の半分で合わせる
  const kf=t=>{const g=parseFloat(getComputedStyle(t).rowGap)||0,end=\`translateY(calc(-50% - \${g/2}px))\`;return t.parentElement.classList.contains('c1')?[{transform:'translateY(0)'},{transform:end}]:[{transform:end},{transform:'translateY(0)'}]};
  const dur=t=>Math.max(1,(t.scrollHeight/2)/28*1000);
  const loops=reduce?[]:tracks.map(t=>{const d=dur(t);const a=t.animate(kf(t),{duration:d,iterations:Infinity,easing:'linear'});a.currentTime=Math.random()*d;return a});
  let rt;const refit=()=>loops.forEach((a,i)=>{const t=tracks[i],od=a.effect.getTiming().duration,nd=dur(t);a.effect.setKeyframes(kf(t));if(Math.abs(nd-od)<1)return;const pr=((a.currentTime||0)%od)/od;a.effect.updateTiming({duration:nd});a.currentTime=pr*nd});
  addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(refit,150)});addEventListener('load',refit);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.rv,.zk-card').forEach(el=>io.observe(el));
  const tabs=document.querySelector('.zk-tabs');tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.zk-card').forEach(c=>{c.hidden=b.dataset.a!=='all'&&c.dataset.a!==b.dataset.a})});
  const nio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;nio.unobserve(e.target);const el=e.target,to=+el.dataset.n;if(reduce||!to)return;const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/1400);el.textContent=(to*(1-Math.pow(1-p,3))).toFixed((el.dataset.n.split('.')[1]||'').length);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.5});document.querySelectorAll('.zk-n').forEach(n=>nio.observe(n));
  const st=document.querySelector('.zk-stage'),w=document.querySelector('.zk-wallw');const dim=()=>{const r=st.getBoundingClientRect();const p=Math.min(1,Math.max(0,-r.top/(innerHeight*1.4)));w.style.setProperty('--dim',(p*.62).toFixed(3))};addEventListener('scroll',dim,{passive:true});dim();

  // 最初の動き（参考サイトの KV イントロと同じ段取り・数値）
  if(!de.classList.contains('wg-pre'))return;
  const E={out4:'cubic-bezier(.165,.84,.44,1)',out5:'cubic-bezier(.23,1,.32,1)',io2:'cubic-bezier(.455,.03,.515,.955)',out3:'cubic-bezier(.215,.61,.355,1)'};
  const OFF=${JSON.stringify(INTRO_OFFSETS)},sm=innerWidth<761?.7:1,wait=ms=>new Promise(r=>setTimeout(r,ms));
  const title=document.querySelector('.wg-title'),ips=[...document.querySelectorAll('.wg-ip')],cols=[...document.querySelectorAll('.zk-col')];
  const chrome=[document.querySelector('.zk-hd'),...document.querySelectorAll('.zk-tick')];
  de.style.overflow='hidden';scrollTo(0,0);
  const run=async()=>{
    // 写真の読み込みを待ってから始める（最大1秒。途中で画像が出てくるのを防ぐ）
    await Promise.race([Promise.all(ips.map(p=>{const im=p.querySelector('img');return im.decode?im.decode().catch(()=>{}):0})),wait(1000)]);
    title.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:800,easing:E.out4,fill:'both'});
    // 写真はタイトルの上の空いたところに、同じ大きさ・同じ位置で出す（タイトルと重ねない）
    const pr=document.querySelector('.wg-plate').getBoundingClientRect(),top=innerWidth<761?64:80,room=Math.max(120,pr.top-top-24),wPx=Math.min(innerWidth*(innerWidth<761?.8:.38),room*4/3);
    ips.forEach(p=>{p.style.width=wPx+'px';p.style.top=(top+room/2)+'px'});
    await wait(300);
    // 高速紙芝居: 0.12秒ごとに次の写真へ切り替える
    for(let i=0;i<ips.length;i++){ips[i].style.opacity=1;if(i)ips[i-1].style.opacity=0;await wait(120)}
    await wait(240);
    // 最後の写真が消えるのと、写真の列が現れるのを重ねる。同時にタイトルの黒い帯をフェードイン
    ips[ips.length-1].animate([{opacity:1},{opacity:0}],{duration:1200,easing:E.io2,fill:'both'});
    de.classList.add('wg-reveal');
    cols.forEach((c,i)=>{c.animate([{transform:\`scale(\${i===1?.5:2})\`},{transform:'none'}],{duration:2500,easing:E.io2,fill:'both'});c.animate([{opacity:0},{opacity:1}],{duration:2500,easing:'linear',fill:'both'})});
    // 速く流れてから、いつもの速さに落ち着く（速さは列の動きに直接かけるので、位置は跳ばない）
    const anims=loops;const t0=performance.now();
    const pulse=t=>{const p=Math.min(1,(t-t0)/2500);const k=.3,b=p<k?(1-Math.cos(Math.PI*p/k))/2:Math.pow(1-(p-k)/(1-k),4),r=1+11*b;anims.forEach(a=>a.updatePlaybackRate?a.updatePlaybackRate(r):(a.playbackRate=r));if(p<1)requestAnimationFrame(pulse)};requestAnimationFrame(pulse);
    await wait(1500);
    chrome.forEach((el,i)=>el.animate([{opacity:0,transform:i===0?'translateY(-15px)':(i===1?'translateX(-30px)':'translateX(30px)')},{opacity:1,transform:'none'}],{duration:1000,easing:E.io2,fill:'both'}));
    await wait(1000);
    de.classList.remove('wg-pre','wg-reveal');de.style.overflow='';document.querySelector('.wg-introl').remove();
    try{sessionStorage.setItem('mbwgIntro','1')}catch(e){}
  };
  run();
})();
</script>
</body></html>`;
return html;
}

// 直接実行されたら、採用サイトごと書き出す
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await import('../recruit/_tools/gen-site.mjs');

