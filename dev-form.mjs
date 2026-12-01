// Local stand-in for form.php (this PC has no PHP). Used by serve.mjs and dev-inbox.mjs for POST /form.php.
// Nothing is mailed: the mail is written to <MB_DEV_INBOX_DIR or OS temp>/mb-dev-inbox/form-mail/*.txt
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const DIR = join(process.env.MB_DEV_INBOX_DIR || join(tmpdir(), 'mb-dev-inbox'), 'form-mail');
const SITES = { recruit: '採用サイト エントリー', senyo: '肉処 千与 ご予約', 'growth-lab': 'Growth Lab ご相談', pcs: 'COMMUNIA 研修のお申し込み・お問い合わせ', concierge: 'MBコンシェル ご相談', medicos: 'メディコス お問い合わせ', kintone: 'kintone 導入支援 ご相談', chiyo: '肉処 千代 出店のご依頼' };

export async function handleForm(req, res) {
  const json = (status, data) => res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
  if (req.method !== 'POST') return json(405, { ok: false });
  const fd = await new Request('http://x/', { method: 'POST', headers: req.headers, body: req, duplex: 'half' }).formData();
  const one = (k) => String(fd.get(k) ?? '').trim();
  const site = one('_site');
  if (!SITES[site]) return json(400, { ok: false });
  if (one('website')) return json(200, { ok: true });
  const ts = Number(one('_ts'));
  if (ts && Date.now() - ts < 3000) return json(400, { ok: false });
  let labels = {};
  try { labels = JSON.parse(one('_labels') || '{}'); } catch {}
  const rows = [];
  let email = '', name = '', tel = '';
  for (const key of new Set(fd.keys())) {
    if (!key || key[0] === '_' || key === 'website' || rows.length >= 40) continue;
    const v = fd.getAll(key).map((x) => String(x).trim()).filter(Boolean).join('、').slice(0, 3000);
    if (!v) continue;
    const k = key.replace(/\[\]$/, '');
    rows.push([String(labels[k] || k).slice(0, 60), v]);
    if (!email && /mail|contact/i.test(k) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) email = v;
    if (!name && /^(your-)?name$/i.test(k)) name = v;
    if (!tel && /tel|contact/i.test(k) && /^[0-9０-９+\-ー－() ]{9,20}$/.test(v)) tel = v;
  }
  if (!name || (!email && !tel)) return json(400, { ok: false });
  const no = new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const body = `【${SITES[site]}】受付番号 ${no}\n${new Date().toLocaleString('ja-JP')}\n\n` + rows.map(([l, v]) => `■ ${l}\n${v}\n`).join('\n') + `\n送信元ページ: ${one('_page')}\n（自動返信: ${email || 'なし'}）\n`;
  await mkdir(DIR, { recursive: true });
  await writeFile(join(DIR, `${no}-${site}.txt`), body);
  console.log(`form.php (local): ${SITES[site]} ${no} → ${join(DIR, `${no}-${site}.txt`)}`);
  return json(200, { ok: true });
}
