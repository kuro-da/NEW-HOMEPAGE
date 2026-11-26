// Minimal static server for LAN preview: `node serve.mjs [port]` (default 4402). POST /form.php goes to dev-form.mjs (no mail).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { handleForm } from './dev-form.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.argv[2]) || 4402;
// 画面の自動再読み込み: 自動更新で最新版を取り込んだら、開いているページが5秒以内に読み直す
let VER = String(Date.now());
const RELOAD = `<script>(()=>{let v;setInterval(async()=>{try{const n=await (await fetch('/__ver',{cache:'no-store'})).text();if(v&&n!==v)location.reload();v=n}catch{}},5000)})()</script>`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/__ver') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end(VER); return; }
  // 専用サイトのフォーム（本番は form.php）。ここではメールせず、テキストに書き出す
  if (/\/form\.php$/.test(path)) { try { await handleForm(req, res); } catch { res.writeHead(500).end(); } return; }
  const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
  if (!file.startsWith(ROOT) || /build\.mjs|serve\.mjs|dev-form\.mjs|\.php$/.test(file)) { res.writeHead(403).end('Forbidden'); return; }
  try {
    let body = await readFile(file);
    if (extname(file) === '.html') body = String(body).replace(/<\/body>/i, RELOAD + '</body>');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(PORT, '0.0.0.0', () => {
  for (const list of Object.values(networkInterfaces()))
    for (const i of list ?? []) if (i.family === 'IPv4' && !i.internal) console.log(`http://${i.address}:${PORT}/`);
});

// ---------- 自動更新（2026-11-26）: GitHub の最新版を1分ごとに取り込む ----------
// 今のブランチを origin から fast-forward だけで取り込む（作業中のファイルを消したり上書きしたりしない。取り込めないときは何もしない）。
// 止めたいときは環境変数 NO_AUTOPULL=1 を付けて起動する。間隔は AUTOPULL_SEC（秒、既定 60）。
if (!process.env.NO_AUTOPULL) {
  const { execFile } = await import('node:child_process');
  const git = (args) => new Promise((ok) => execFile('git', args, { cwd: ROOT, timeout: 120000 }, (err, out, errOut) => ok({ err, out: String(out).trim(), errOut: String(errOut).trim() })));
  const SEC = Math.max(20, Number(process.env.AUTOPULL_SEC) || 60);
  let busy = false;
  const pull = async () => {
    if (busy) return; busy = true;
    try {
      const br = (await git(['rev-parse', '--abbrev-ref', 'HEAD'])).out;
      if (!br || br === 'HEAD') return;
      const before = (await git(['rev-parse', 'HEAD'])).out;
      const f = await git(['fetch', '--quiet', 'origin', br]);
      if (f.err) return;
      const r = await git(['merge', '--ff-only', 'FETCH_HEAD']);
      const after = (await git(['rev-parse', 'HEAD'])).out;
      if (after !== before) VER = after;
      if (after !== before) console.log(`[自動更新] ${new Date().toLocaleString('ja-JP')} ${br} を最新にしました: ${(await git(['log', '-1', '--format=%h %s'])).out}`);
      else if (r.err) console.log(`[自動更新] 取り込めませんでした（作業中の変更があるなど）。手動で git pull してください: ${r.errOut.split('\n')[0]}`);
    } finally { busy = false; }
  };
  pull(); setInterval(pull, SEC * 1000);
  console.log(`[自動更新] ON（${SEC}秒ごとに GitHub の最新版を取り込みます。止めるときは NO_AUTOPULL=1）`);
}
