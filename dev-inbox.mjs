// Local stand-in for send.php + inbox.php (this PC has no PHP). For checking the whole flow on localhost only:
//   node dev-inbox.mjs [port]   → http://localhost:4404/contact.html
// The form posts here like it would to send.php. Nothing is mailed: the mail to info@ is written to <dir>/mail/*.txt,
// and the inquiry waits in <dir>/new/ for AI案件ナビ (AI_NAVI_HP_INBOX_URL=http://localhost:4404/inbox.php).
// <dir> is MB_DEV_INBOX_DIR or the OS temp folder. The pickup token is MB_DEV_INBOX_TOKEN (printed at start if not set).
// Server-to-server posts (AIコンシェル ヒカリ) send the header X-HP-Inquiry-Key = HP_INQUIRY_KEY (24+ chars), same as send.php.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { handleForm } from './dev-form.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.argv[2]) || 4404;
const DIR = process.env.MB_DEV_INBOX_DIR || join(tmpdir(), 'mb-dev-inbox');
const TOKEN = process.env.MB_DEV_INBOX_TOKEN || randomBytes(18).toString('hex');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.json': 'application/json' };
const AUDIO = { 'audio/webm': 'webm', 'video/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'video/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };
const BANDS = { am: [10, 12], pm: [13, 15], late: [15, 17] };
const TIMES = { am: '午前（10:00〜12:00）', pm: '午後（13:00〜15:00）', late: '夕方（15:00〜17:00）', any: '時間はいつでも' };
const KINDS = { docs: '資料請求', trial: '無料診断・無料試算・無料デモの申し込み', quote: 'お見積り依頼', consult: '導入のご相談', partner: 'ご販売店様（卸）のご相談', other: 'その他' };
const TOPICS = { sales: '営業AI（GROWTH PLUS+・AIテレアポ）', energy: '節電（アイグリーズ）', web: 'ホームページ', people: 'カスハラ対策', ai: 'AI活用・AIアプリ開発', training: '人財育成・研修（COMMUNIA）', brand: 'インナーブランディング', outer: 'アウターブランディング', newsletter: '社内報制作', consulting: '経営・組織づくり（コンサルティング）', office: '複合機・OA機器', ict: 'ICT・セキュリティ', place: '場づくり（サイネージ・ビッグパッド・家具）', food: '飲食事業', field: '店舗・製造・物流・ヘルスケアの機器', other: 'その他' };
const CLIENTS = { yes: 'あり', no: 'はじめて', unknown: '分からない' };
const VIAS = { mail: 'メール', tel: '電話', online: 'オンライン', visit: '訪問' };
const WEEK = '日月火水木金土';
const SERVER_KEY = (process.env.HP_INQUIRY_KEY || '').length >= 24 ? process.env.HP_INQUIRY_KEY : '';
const SOURCES = { hikari: 'AIコンシェル ヒカリ' };
const sameKey = (got) => { const a = Buffer.from(got || ''); const b = Buffer.from(SERVER_KEY); return !!SERVER_KEY && a.length === b.length && timingSafeEqual(a, b); };

for (const s of ['new', 'done', 'mail']) await mkdir(join(DIR, s), { recursive: true });
const json = (res, status, data) => res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
const ymd = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

async function send(req, res) {
  const fd = await new Request('http://x/', { method: 'POST', headers: req.headers, body: req, duplex: 'half' }).formData();
  const f = (k, n) => String(fd.get(k) ?? '').trim().slice(0, n);
  // send.php と同じ：合言葉のヘッダーが一致するときだけ、ブラウザ向けの確認（website・agree・候補日）を通す
  const gotKey = String(req.headers['x-hp-inquiry-key'] || '');
  const trusted = sameKey(gotKey);
  if (gotKey && !trusted) return json(res, 403, { ok: false });
  const chat = !trusted && f('chat', 2) === '1'; // ヒカリ（HP上の軽いチャット窓）。send.php と同じ
  const source = trusted && SOURCES[f('source', 20)] ? f('source', 20) : (chat ? 'hikari' : '');
  if (!trusted && f('website', 200)) return json(res, 200, { ok: true });
  const kind = f('kind', 20);
  const name = f('name', 100);
  const email = f('email', 200);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  if (!name || !kind || (!trusted && f('agree', 5) !== '1') || (!emailOk && !(trusted && !email))) return json(res, 400, { ok: false });
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const m = new Date();
  m.setDate(m.getDate() + 90);
  const slots = [];
  for (const i of [1, 2, 3]) {
    const d = f(`slot${i}_date`, 10);
    if (!d) continue;
    const dt = new Date(d + 'T00:00');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(dt.getTime()) || d < ymd(t) || d > ymd(m) || dt.getDay() % 6 === 0) return json(res, 400, { ok: false });
    const tm = TIMES[f(`slot${i}_time`, 5)] ? f(`slot${i}_time`, 5) : 'any';
    // 時間帯の中の開始時刻（1時間ごと or 10:30 などの自由入力）。お打ち合わせは1時間
    let st = f(`slot${i}_start`, 6);
    st = st === 'custom' ? f(`slot${i}_custom`, 5) : st;
    const [bf, bt] = BANDS[tm] || [0, 0];
    const mm = /^([01]\d|2[0-3]):([0-5]\d)$/.test(st) ? +st.slice(0, 2) * 60 + +st.slice(3) : -1;
    if (!(mm >= bf * 60 && mm + 60 <= bt * 60)) st = '';
    const day = `${dt.getMonth() + 1}月${dt.getDate()}日（${WEEK[dt.getDay()]}）`;
    const hm = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
    if (!slots.some((s) => s.date === d && s.time === tm && s.start === st)) slots.push({ date: d, time: tm, start: st, label: st ? `${day}${st}〜${hm(mm + 60)}` : `${day}${TIMES[tm]}` });
  }
  if (['consult', 'quote'].includes(kind) && slots.length < 1 && !trusted && !chat) return json(res, 400, { ok: false }); // 2026-11-29 send.php と同じ（無料診断・資料請求は希望日なしで可）
  if ((f('type', 10) || (fd.has('status') || fd.has('kana') ? 'entry' : 'contact')) === 'contact' && !f('company', 200)) return json(res, 400, { ok: false });
  let voice = null;
  const v = fd.get('voice');
  if (v && typeof v === 'object' && v.size) {
    const type = (v.type || '').split(';')[0];
    if (v.size > 5 * 1024 * 1024 || !AUDIO[type]) return json(res, 400, { ok: false });
    voice = { type, ext: AUDIO[type], bytes: v.size, seconds: Math.min(600, Number(f('voice_sec', 5)) || 0), buf: Buffer.from(await v.arrayBuffer()) };
  }
  const id = `HP-${ymd(new Date()).replace(/-/g, '')}-${randomBytes(3).toString('hex')}`;
  const item = {
    id, receivedAt: new Date().toISOString(), kind, kindLabel: KINDS[kind] || kind, topic: f('topic', 20), topicLabel: TOPICS[f('topic', 20)] || '',
    company: f('company', 200), name, email, tel: f('tel', 40), clientLabel: CLIENTS[f('client', 10)] || '', viaLabel: VIAS[f('via', 10)] || '',
    msg: f('msg', 4000), sc: f('sc', 300).replace(/[^a-z0-9,-]/g, ''), slots,
    source: source || 'hp', sourceLabel: SOURCES[source] || 'HPお問い合わせ', page: source ? f('page', 300).replace(/[\r\n]/g, ' ') : '', ref: source ? f('ref', 40).replace(/[^A-Za-z0-9-]/g, '') : '',
    audio: voice ? { name: `voice-${id}.${voice.ext}`, type: voice.type, bytes: voice.bytes, seconds: voice.seconds } : null,
  };
  const tag = source ? `【${SOURCES[source]}】` : '【HPお問い合わせ】';
  const mail = [`件名: ${tag}${item.kindLabel}（${item.company} ${name} 様）${slots.length ? `［候補日${slots.length}件］` : ''} ${id}`, `宛先: ${['new', 'mid', 'intern', 'talk'].includes(kind) || (f('type', 10) || (fd.has('status') || fd.has('kana') ? 'entry' : 'contact')) === 'entry' ? 'saiyo@mb-recruit.com' : 'info@media-b.com'} / 返信先: ${emailOk ? email : '（なし）'}`, '',
    `受付番号: ${id}`, ...(source ? [`受付元: ${SOURCES[source]}${item.ref ? `（受付番号 ${item.ref}）` : ''}`, ...(item.page ? [`入口ページ: ${item.page}`] : [])] : []), `会社名: ${item.company}`, `お名前: ${name}`, `メール: ${email}`, `電話: ${item.tel}`, '', '■ ご提案のお打ち合わせ 希望日時',
    ...(slots.length ? slots.map((s, i) => `  第${i + 1}希望: ${s.label}`) : ['  （指定なし）']), `■ 音声メッセージ: ${voice ? `あり（約${voice.seconds}秒・添付 ${item.audio.name}）` : 'なし'}`, '', '■ お問い合わせ内容', item.msg].join('\n');
  await writeFile(join(DIR, 'mail', `${id}.txt`), mail);
  if (source || !emailOk) { // send.php と同じ：ヒカリからの受付・メールなしには自動返信しない
    await writeFile(join(DIR, 'new', `${id}.json`), JSON.stringify(item, null, 1));
    console.log(`受付 ${id}（${item.sourceLabel}。メールの写し: ${join(DIR, 'mail', id + '.txt')}・自動返信なし）`);
    return json(res, 200, { ok: true });
  }
  // お客様への自動返信（send.php と同じ雛形）。ローカルでは送らず、写しをファイルに残す
  const reply = [`件名: 【メディアブレイン】お問い合わせを受け付けました（受付番号 ${id}）`, `宛先: ${email} / 差出人・返信先: ${['new', 'mid', 'intern', 'talk'].includes(kind) ? 'saiyo@mb-recruit.com' : 'info@media-b.com'}`, '',
    ...(item.company ? [item.company] : []), `${name} 様`, '', 'このたびは、株式会社メディアブレインにお問い合わせいただき、ありがとうございます。', '以下の内容で受け付けました。', '',
    `■ 受付番号: ${id}`, `■ お問い合わせの種類: ${item.kindLabel}`, '■ ご提案のお打ち合わせ 希望日時',
    ...(slots.length ? [...slots.map((s, i) => `  第${i + 1}希望: ${s.label}`), '  ※まだ確定していません。担当者がご希望から日程を決め、メールでお知らせします。'] : ['  （指定なし）']), '',
    '■ これからの流れ', '  1. 担当者が内容を確認し、営業日にご連絡します。', '  2. お打ち合わせの日程をお知らせします（オンライン・ご訪問のどちらでも、1時間ほど）。', '  3. お打ち合わせで、お困りごとをうかがい、ご提案します。',
    '  （土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります）', '', '■ ご入力いただいた内容', '----------', mail.split('\n').slice(3).join('\n'), '----------', '',
    'このメールにご返信いただくと、担当者に届きます。', 'お急ぎの場合は、お電話（055-268-2960／月〜金 9:30〜18:00）でもお受けします。', 'お心当たりのない場合は、お手数ですがこのメールを破棄してください。', '',
    '──────────────', '株式会社メディアブレイン', '〒400-0046 山梨県甲府市下石田2-14-8', 'TEL 055-268-2960', 'https://www.media-b.com/'].join('\n');
  await writeFile(join(DIR, 'mail', `${id}-reply.txt`), reply);
  if (voice) await writeFile(join(DIR, 'new', `${id}.audio.${voice.ext}`), voice.buf);
  await writeFile(join(DIR, 'new', `${id}.json`), JSON.stringify(item, null, 1));
  console.log(`受付 ${id}(メールの写し: ${join(DIR, 'mail', id + '.txt')} / お客様への自動返信の写し: ${id}-reply.txt)`);
  json(res, 200, { ok: true });
}

async function inbox(req, res, url) {
  const m = /^Bearer\s+(\S+)$/.exec(req.headers.authorization || '');
  const a = Buffer.from(m?.[1] || '');
  const b = Buffer.from(TOKEN);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return json(res, 401, { ok: false });
  const act = url.searchParams.get('a') || 'list';
  const id = url.searchParams.get('id') || '';
  const files = await readdir(join(DIR, 'new'));
  if (act === 'list') {
    const items = [];
    for (const x of files.filter((x) => /^HP-.*\.json$/.test(x)).sort()) items.push(JSON.parse(await readFile(join(DIR, 'new', x), 'utf8')));
    return json(res, 200, { ok: true, items });
  }
  if (!/^HP-\d{8}-[0-9a-f]{6}$/.test(id) || !files.includes(id + '.json')) return json(res, 404, { ok: false });
  if (act === 'audio') {
    const af = files.find((x) => x.startsWith(id + '.audio.'));
    if (!af) return json(res, 404, { ok: false });
    const ext = af.split('.').pop();
    return res.writeHead(200, { 'content-type': Object.keys(AUDIO).find((k) => AUDIO[k] === ext) }).end(await readFile(join(DIR, 'new', af)));
  }
  if (act === 'ack' && req.method === 'POST') {
    for (const x of files.filter((x) => x.startsWith(id + '.'))) await rename(join(DIR, 'new', x), join(DIR, 'done', x));
    return json(res, 200, { ok: true });
  }
  json(res, 400, { ok: false });
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const path = decodeURIComponent(url.pathname);
    if (path === '/send.php' && req.method === 'POST') return await send(req, res);
    if (/\/form\.php$/.test(path)) return await handleForm(req, res);
    if (path === '/inbox.php') return await inbox(req, res, url);
    const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
    if (!file.startsWith(ROOT) || /\.(mjs|php|md)$/.test(file) || !existsSync(file)) return res.writeHead(404).end('Not found');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch (e) {
    console.error(e);
    json(res, 500, { ok: false });
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`http://localhost:${PORT}/contact.html (send.php・inbox.php の代わり。メールは送らない)`);
  console.log(`受付キュー: ${DIR}`);
  if (!process.env.MB_DEV_INBOX_TOKEN) console.log(`確認用の合言葉(この起動のあいだだけ有効): ${TOKEN}`);
});
