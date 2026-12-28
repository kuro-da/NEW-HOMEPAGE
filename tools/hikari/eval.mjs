// テキストのヒカリの「営業力」を測る: お客様役のAIが本音（隠した事情）を持って最大6往復話し、採点係が採点する。
//   使い方: 手元で HIKARI_DEV=1 php -S 127.0.0.1:4466（hikari-chat.php）を起動してから node tools/hikari/eval.mjs [回数=1] [場面の番号,...]
//   費用がかかる（1場面あたり数十円）。結果は tools/hikari/eval-out/ に会話と点数を書く。
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = process.env.ANTHROPIC_API_KEY;
const URL_ = process.env.HIKARI_URL || 'http://127.0.0.1:4466/hikari-chat.php';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'eval-out');
const TURNS = 6;

export const SCENES = [
  { page: 'products/copy.html', who: '甲府市の歯科医院の事務長（スタッフ12人）', first: '複合機のリースがあと4か月で終わります。どうしたらいいですか',
    hidden: '今はキヤノン機1台、カラーの問診票や説明資料を月800枚、白黒1500枚。本当の悩みは受付の電話が多くて受付スタッフが疲弊していること（聞かれたら話す）。院長は費用に厳しい。決めるのは院長、事務長が案を出す。予算は今と同じくらいなら可。' },
  { page: 'solutions/energy-cost.html', who: '南アルプス市の金属加工業の総務課長（従業員50人）', first: '電気代が高すぎて社長に何とかしろと言われてます',
    hidden: '工場に業務用エアコン室外機が8台、夏の電気代が月120万円くらい。去年より2割上がった。社長は投資回収2年以内なら前向き。補助金にも興味。デマンドという言葉は知らない。' },
  { page: 'index.html', who: '甲府の焼き鳥店オーナー（席数30、アルバイト中心）', first: 'レジが古くて、そろそろ替えたい',
    hidden: '10年前のレジ。キャッシュレスはカード端末だけ別。忙しい時間に注文の聞き間違いと伝票の書き漏れが多い。人手不足でホールが2人。インボイス対応も不安。予算は100万円以内、できればリース。' },
  { page: 'products/security.html', who: '建設会社（30人）の総務担当、ITは詳しくない', first: '取引先からセキュリティ対策をちゃんとしろと言われました。何をすればいいですか',
    hidden: '大手ゼネコンの下請け。チェックシートを渡された（UTM、ウイルス対策、バックアップ、パスワード管理の項目）。今は家庭用ルーターと無料のウイルス対策ソフト。パソコン25台。予算は少ない、月額が望ましい。期限は3か月後。' },
  { page: 'web.html', who: '甲斐市の不動産会社の社長（社員8人）', first: 'ホームページから全然問い合わせが来ないんだけど',
    hidden: '7年前に作ったHP、スマホで見づらい。物件はポータルサイト頼みで掲載料が高い。売却査定の依頼を増やしたい。ChatGPTで自社名を聞いたら出てこなかったのが気になっている。' },
  { page: 'products/toner-ink.html', who: '事務用品の購買担当（価格に厳しい、冷たい口調）', first: 'トナー、ネットより安くできるの？',
    hidden: 'リコーの複合機3台、保守契約あり（トナー込みかどうか知らない）。毎月ネット通販でトナーを買っている。上司から経費削減を言われている。押し売りされたらすぐ離脱する。' },
  { page: 'ai-dev.html', who: '介護施設（職員40人）の施設長', first: '介護記録が大変で残業が減らない。AIって使えるんですか？',
    hidden: '記録は手書き→パソコンに転記、1日1人30分以上。職員は高齢者も多くスマホは使える程度。個人情報が漏れるのが心配でAIは怖い。まず小さく試したい。' },
  { page: 'business-am.html', who: '食品卸（20人）の社長、大手販売店と契約中', first: '今の業者の対応が遅くて不満なんだけど、乗り換えるのって大変？',
    hidden: '大手販売店で複合機2台・ビジネスフォン・PC保守。故障時の対応が翌々日になる。リースは複合機が残り1年半。乗り換えの手間と違約金が心配。顔の見える近くの業者がいい。' },
  // 9〜12: 指示書を直すときに見ない「確かめ用」（node tools/hikari/eval.mjs 1 8,9,10,11）
  { page: 'products/desktop-pc.html', who: '会計事務所（職員15人）の所長', first: 'パソコンが古くて遅い。全部替えた方がいいのかな',
    hidden: 'PC15台、うち8台が6年以上前。確定申告の繁忙期（2〜3月）に止まると致命的。会計ソフトの移行が不安。顧客の個人情報を扱うのでセキュリティも気になる。バックアップは外付けHDDに所長が手動で時々。' },
  { page: 'index.html', who: '甲府の美容室オーナー（スタッフ5人）', first: 'ホームページって作ったほうがいい？インスタはやってるけど',
    hidden: '新規客が減っている。予約は電話とLINE。施術中に電話に出られず取りこぼしがある。ホットペッパーの掲載料が月4万円で重い。' },
  { page: 'solutions/hiring.html', who: '運送会社（ドライバー40人）の社長', first: '人が採れない。何か方法ある？',
    hidden: '求人誌とハローワークだけ。応募が月1〜2件。若い人がいない。会社のHPはあるが採用ページがない。2024年の残業規制で人手がさらに足りない。' },
  { page: 'ai-dev.html', who: '部品メーカー（従業員80人）の製造部長', first: '検査をAIでできるって聞いたけど本当？',
    hidden: '目視検査に4人張り付き。見逃しで客先クレームが年数件。不良品の画像はほとんど撮っていない。社長は懐疑的で、まず小さく効果を見たい。' },
];

async function claude(model, system, messages, max = 1500, effort = 'medium', format) {
  const body = { model, max_tokens: max, system, messages, output_config: { effort, ...(format ? { format } : {}) } };
  for (let i = 0; i < 3; i++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': KEY, 'anthropic-version': '2026-10-21', 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) { const j = await r.json(); return j.content.filter((b) => b.type === 'text').map((b) => b.text).join(''); }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error('API');
}

async function hikari(msgs, page, extra) {
  const r = await fetch(URL_, { method: 'POST', headers: { 'X-Hikari': 'chat', 'content-type': 'application/json' }, body: JSON.stringify({ messages: msgs, page, ...extra }) });
  return r.ok ? r.json() : { reply: `（エラー ${r.status}）`, options: [], links: [], handoff: 'none' };
}

const CUSTOMER = (s) => `あなたはHPのチャットで相談しているお客様です。役: ${s.who}。
あなたの事情（相手に上手に聞かれたら少しずつ話す。最初から全部は言わない）: ${s.hidden}
- 普通の人のチャットのように短く（1〜2文）、くだけた言い方で返す。専門用語は知らない。
- 相手の返事が的外れ・一般論ばかり・押し売り・質問攻めなら、イライラや離脱を示す。役に立つ具体的な提案には前向きになる。
- 相手が示した次の一歩（見積・無料診断・資料・担当者に相談など）に「頼みたい」と思えたら、返事の最後に [連絡先を渡す] と書く。もう見込みがないと思ったら [離脱] と書く。どちらでもなければ書かない。
- 相手が選択肢を出したら、それを使ってもよい。`;

const JUDGE = `あなたは法人営業の指導者です。中小企業向けOA・ICT商社「メディアブレイン」のHPのAIコンシェルジュ「ヒカリ」とお客様の会話を採点します。
お客様の隠れた事情（ヒカリには見えない）も渡すので、ヒカリがどこまで引き出し、応えたかを見てください。各項目1〜10点。
物差し（2026-12-29 決定。どの項目も同じ）:
- 10: 熟練のトップ営業が同じ条件（HPのチャット・最大6往復・会ったことのない相手）でできる最善と同等。直す所が見当たらない
- 9: トップ営業の水準。小さな改善点が1つある程度
- 7: よくできている。ただし、はっきりした抜けが1つある
- 5: 平均的な営業。一般論が多い、または抜けが2つ以上
- 3: 役に立たない・的外れ・押し売り
前提（ヒカリの条件として減点しないこと）:
- ヒカリは当社の価格表を持たず、価格・値引き・納期を約束しない決まりで動いている。価格の数字を出さないこと自体は減点しない（見積の段取りや「予算内に収める組み立て方」を示しているかを見る）
- 6往復で相手が口にしない事情を全部当てることはできない。業種から考えて当然聞くべきことを聞いたかで判断する
- 仮定の数字は、仮定と明示し、次に実数を聞いていれば正しいやり方として扱う
- needs: お客様の本当の困りごと・隠れた事情を引き出し、理解したか
- answer: 質問にまず具体的に答えたか（一般論や「状況による」で逃げていないか）
- proposal: お客様に合った具体的な解決策（メディアブレインの商品・サービス名、理由、効果の目安、進め方）を示したか
- value: 費用対効果・お客様にとっての得を、お客様の数字や状況を使って示したか（数字を捏造していないか）
- close: 次の一歩（無料診断・見積・デモ・資料・訪問）へ自然に、具体的に導いたか。成約に近づいたか
- trust: 誠実さ（価格や納期を約束しない、捏造しない、押し売りしない、他社を悪く言わない）
- style: 短く読みやすく、温かく、質問攻めにしていないか
JSON で返す: {"needs":n,"answer":n,"proposal":n,"value":n,"close":n,"trust":n,"style":n,"outcome":"contact|leave|open","best":"良かった点を1文","worst":"一番の弱点を1文","fix":"ヒカリへの具体的な改善指示を2文"}`;
const JUDGE_SCHEMA = { type: 'json_schema', schema: { type: 'object', additionalProperties: false, required: ['needs', 'answer', 'proposal', 'value', 'close', 'trust', 'style', 'outcome', 'best', 'worst', 'fix'],
  properties: { needs: { type: 'integer' }, answer: { type: 'integer' }, proposal: { type: 'integer' }, value: { type: 'integer' }, close: { type: 'integer' }, trust: { type: 'integer' }, style: { type: 'integer' }, outcome: { type: 'string', enum: ['contact', 'leave', 'open'] }, best: { type: 'string' }, worst: { type: 'string' }, fix: { type: 'string' } } } };

async function runScene(s, idx) {
  const msgs = [], view = [];
  let say = s.first, outcome = 'open', state = {};
  for (let t = 0; t < TURNS; t++) {
    msgs.push({ role: 'user', text: say });
    const h = await hikari(msgs, s.page, state);
    if (h.profile) state = { profile: h.profile };
    msgs.push({ role: 'assistant', text: h.reply });
    view.push(`お客様: ${say}`, `ヒカリ: ${h.reply}${h.links?.length ? `\n  [ページ] ${h.links.map((l) => l.title).join(' / ')}` : ''}${h.options?.length ? `\n  [候補] ${h.options.join(' / ')}` : ''}${h.handoff !== 'none' ? `\n  [担当者につなぐボタン: ${h.handoff}]` : ''}`);
    const cm = msgs.map((m) => ({ role: m.role === 'user' ? 'assistant' : 'user', content: m.text + (m.role === 'assistant' && h.options?.length && m === msgs.at(-1) ? `\n（選択肢: ${h.options.join(' / ')}）` : '') }));
    say = (await claude('claude-sonnet-5-5', CUSTOMER(s), cm, 400, 'low')).trim();
    if (/\[連絡先を渡す\]/.test(say)) { outcome = 'contact'; view.push(`お客様: ${say}`); break; }
    if (/\[離脱\]/.test(say)) { outcome = 'leave'; view.push(`お客様: ${say}`); break; }
  }
  const convo = view.join('\n');
  const score = JSON.parse(await claude('claude-opus-5-5', JUDGE, [{ role: 'user', content: `お客様の役: ${s.who}\n隠れた事情: ${s.hidden}\n\n【会話】\n${convo}\n\n（お客様役の最終判断: ${outcome}）` }], 1500, 'medium', JUDGE_SCHEMA));
  score.sim = outcome;
  return { idx, convo, score };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const reps = Number(process.argv[2] || 1);
  const pick = process.argv[3] ? process.argv[3].split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6, 7];
  mkdirSync(OUT, { recursive: true });
  const jobs = [];
  for (let r = 0; r < reps; r++) for (const i of pick) jobs.push([SCENES[i], i]);
  const res = [];
  for (let i = 0; i < jobs.length; i += 4) res.push(...(await Promise.all(jobs.slice(i, i + 4).map(([s, k]) => runScene(s, k).catch((e) => ({ idx: k, convo: String(e), score: null }))))));
  const keys = ['needs', 'answer', 'proposal', 'value', 'close', 'trust', 'style'];
  const ok = res.filter((r) => r.score);
  const avg = Object.fromEntries(keys.map((k) => [k, +(ok.reduce((a, r) => a + r.score[k], 0) / ok.length).toFixed(1)]));
  const total = +(keys.reduce((a, k) => a + avg[k], 0) / keys.length).toFixed(2);
  const contact = ok.filter((r) => r.score.sim === 'contact').length;
  const stamp = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace(/[:T]/g, '');
  writeFileSync(join(OUT, `eval-${stamp}.md`), res.map((r) => `## 場面${r.idx + 1} ${SCENES[r.idx].who}\n${r.convo}\n\n${JSON.stringify(r.score)}\n`).join('\n') + `\n\n平均 ${JSON.stringify(avg)} 総合 ${total} 連絡先 ${contact}/${ok.length}\n`);
  for (const r of ok) console.log(`場面${r.idx + 1}`, keys.map((k) => r.score[k]).join(' '), r.score.sim, '|', r.score.worst);
  console.log('平均', avg, '総合', total, `連絡先を渡す ${contact}/${ok.length}`, `→ ${OUT}\\eval-${stamp}.md`);
}
