// GROWTH PLUS+ の問い合わせ記録（サーバーの growth-leads-data/leads.jsonl を社内PCにコピーしたもの）を読む道具。2026-11-07
//   node tools/growth-leads.mjs csv    leads.jsonl [--events events.jsonl] [--out leads.csv]
//        → kintone／Excel に取り込める CSV（UTF-8 BOM 付き）
//   node tools/growth-leads.mjs weekly leads.jsonl [--out weekly.csv]
//        → 週ごと（月曜始まり）の集計。列は reports/GROWTH_PLUS_週次指標シート.csv に合わせ、後ろにスコア別・入口別を足す
//   node tools/growth-leads.mjs plan   leads.jsonl [--events events.jsonl] [--today 2026-11-20]
//        → ステップメール 2〜5通目の予定（サーバーの php growth-step.php --dry-run と同じ判定）
// --out がなければ画面に出す。外部には何も送らない。
// score() と stepPlan() は growth-leads.php の gl_score() / gl_plan() と同じルール。変えるときは両方そろえる。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const STEP_KINDS = ['資料請求', '組織診断', 'その他'];
export const HOT_KINDS = ['デモ・相談', 'お試し'];
export const STEP_DAYS = { 2: 3, 3: 7, 4: 14, 5: 21 };
// 入口（?utm_source= / ?ref= の値）→ 週次シートの「うち紹介経由／うちWeb経由／うち勉強会経由」。ここにない値は Web
export const ENTRY_GROUP = { referral: '紹介', ref: '紹介', shokai: '紹介', seminar: '勉強会', benkyokai: '勉強会' };

export function checkYes(checkResult = '') {
  const m = /はい\s*(\d+)\s*\/\s*\d+/u.exec(checkResult);
  return m ? Number(m[1]) : null;
}

// 見込み度。基準は growth-leads.php の gl_score() のコメント参照（合計 0〜6 点、4以上 A・2〜3 B・0〜1 C）
export function score(kind = '', salesSize = '', checkResult = '') {
  let points = 0;
  if (HOT_KINDS.includes(kind)) points += 2;
  else if (['資料請求', '組織診断'].includes(kind)) points += 1;
  if (['5〜10人', '11〜30人'].includes(salesSize)) points += 2;
  else if (salesSize === '31人以上') points += 1;
  const yes = checkYes(checkResult);
  if (yes !== null && yes >= 7) points += 2;
  else if (yes !== null && yes >= 4) points += 1;
  return { score: points >= 4 ? 'A' : points >= 2 ? 'B' : 'C', points, yes };
}

const dayNum = (ymd) => Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)) / 86400000;

export function stepPlan(leads, events, today) {
  const sent = new Set(), stopTokens = new Set();
  for (const e of events) {
    if (e.type === 'sent') sent.add(`${e.email}#${e.step}`);
    else if (e.type === 'stop') stopTokens.add(e.token);
  }
  const hot = new Set(), stopped = new Set(), latest = new Map();
  for (const l of leads) {
    const mail = String(l.email ?? '').toLowerCase();
    if (!mail) continue;
    if (HOT_KINDS.includes(l.kind)) hot.add(mail);
    if (stopTokens.has(l.token)) stopped.add(mail);
    if (STEP_KINDS.includes(l.kind) && (!latest.has(mail) || l.at >= latest.get(mail).at)) latest.set(mail, l);
  }
  const plan = [];
  for (const [mail, l] of latest) {
    if (hot.has(mail) || stopped.has(mail)) continue;
    const days = dayNum(today) - dayNum(l.at.slice(0, 10));
    const skip2 = l.score === 'A' || (l.check_yes ?? 0) >= 7;
    for (const [s, d] of Object.entries(STEP_DAYS)) {
      const step = Number(s);
      if ((step === 2 && skip2) || sent.has(`${mail}#${step}`) || days < d) continue;
      plan.push({ lead: l, step, days });
      break;
    }
  }
  return plan;
}

export function readJsonl(file) {
  if (!file || !existsSync(file)) return [];
  return readFileSync(file, 'utf8').split(/\r?\n/).filter((s) => s.trim()).flatMap((s) => {
    try { return [JSON.parse(s)]; } catch { return []; }
  });
}

const cell = (v) => {
  const s = Array.isArray(v) ? v.join(' / ') : v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (rows) => '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';

export function leadsCsv(leads, events = []) {
  const stopTokens = new Set(events.filter((e) => e.type === 'stop').map((e) => e.token));
  const lastStep = {};
  for (const e of events) if (e.type === 'sent') lastStep[e.email] = Math.max(lastStep[e.email] ?? 0, e.step);
  const head = ['受付番号', '受付日時', '種類', '会社名', 'お名前', 'メール', '電話', '営業人数', '属人化チェック', 'はいの数', '見込み度', '点数', '理由', '入口', 'ご相談内容', 'ステップメール送信済み', '配信停止'];
  const rows = leads.map((l) => [
    l.id, String(l.at ?? '').replace('T', ' ').slice(0, 16), l.kind, l.company, l.name, l.email, l.tel, l.sales_size,
    l.check_result, l.check_yes ?? '', l.score, l.points, l.reasons, l.entry, l.message,
    lastStep[String(l.email ?? '').toLowerCase()] ? `${lastStep[String(l.email).toLowerCase()]}通目まで` : '',
    stopTokens.has(l.token) ? '停止' : '',
  ]);
  return toCsv([head, ...rows]);
}

const monday = (ymd) => {
  const d = new Date(dayNum(ymd) * 86400000);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

// 週次指標シートの列（reports/GROWTH_PLUS_週次指標シート.csv）。この道具で数えられる列だけ埋め、ほかは空のまま
export const SHEET_COLS = ['週（月曜日）', '紹介した社数', '反応A', '反応B', '反応C', 'ページ訪問数', '資料請求', '属人化チェック経由の申込', 'デモ・相談（目標 月30件）', 'うち紹介経由', 'うちWeb経由', 'うち勉強会経由', 'モニター開始（目標 13週で10社）', 'モニター記録継続率', '1on1実施回数', '有償移行', '気づいたこと', '来週変えること'];
const EXTRA_COLS = ['（自動）うちお試し', '（自動）組織診断', '（自動）その他', '（自動）見込みA', '（自動）見込みB', '（自動）見込みC', '（自動）入口別'];

export function weekly(leads) {
  const weeks = new Map();
  for (const l of leads) {
    if (!l.at) continue;
    const w = monday(l.at.slice(0, 10));
    if (!weeks.has(w)) weeks.set(w, { 資料請求: 0, チェック: 0, デモ: 0, 紹介: 0, Web: 0, 勉強会: 0, お試し: 0, 組織診断: 0, その他: 0, A: 0, B: 0, C: 0, entry: {} });
    const c = weeks.get(w);
    if (l.kind === '資料請求') c.資料請求++;
    else if (l.kind === '組織診断') c.組織診断++;
    else if (HOT_KINDS.includes(l.kind)) {
      c.デモ++; // シートの「デモ・相談」はデモ・相談＋お試し
      if (l.kind === 'お試し') c.お試し++;
      c[ENTRY_GROUP[l.entry] ?? 'Web']++;
    } else c.その他++;
    if (l.check_result) c.チェック++;
    if (c[l.score] !== undefined) c[l.score]++;
    c.entry[l.entry ?? 'direct'] = (c.entry[l.entry ?? 'direct'] ?? 0) + 1;
  }
  const rows = [...weeks.keys()].sort().map((w) => {
    const c = weeks.get(w);
    const base = { '週（月曜日）': w, '資料請求': c.資料請求, '属人化チェック経由の申込': c.チェック, 'デモ・相談（目標 月30件）': c.デモ, 'うち紹介経由': c.紹介, 'うちWeb経由': c.Web, 'うち勉強会経由': c.勉強会 };
    const entries = Object.entries(c.entry).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' ');
    return [...SHEET_COLS.map((k) => base[k] ?? ''), c.お試し, c.組織診断, c.その他, c.A, c.B, c.C, entries];
  });
  return toCsv([[...SHEET_COLS, ...EXTRA_COLS], ...rows]);
}

function main(argv) {
  const [cmd, file, ...rest] = argv;
  const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
  if (!['csv', 'weekly', 'plan'].includes(cmd) || !file) {
    console.log('使い方: node tools/growth-leads.mjs csv|weekly|plan leads.jsonl [--events events.jsonl] [--out file.csv] [--today YYYY-MM-DD]');
    process.exit(1);
  }
  const leads = readJsonl(file);
  const events = readJsonl(opt('--events'));
  let out;
  if (cmd === 'csv') out = leadsCsv(leads, events);
  else if (cmd === 'weekly') out = weekly(leads);
  else {
    const today = opt('--today') ?? new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    const plan = stepPlan(leads, events, today);
    out = `${today} 送信予定 ${plan.length} 通\n` + plan.map((p) => `  ${p.step}通目 ${p.days}日目 ${p.lead.id} ${p.lead.company ?? ''} <${p.lead.email}> 見込み${p.lead.score}`).join('\n') + '\n';
  }
  if (opt('--out')) { writeFileSync(opt('--out'), out); console.log(`書き出しました: ${opt('--out')}（${leads.length} 件）`); }
  else process.stdout.write(out);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main(process.argv.slice(2));
