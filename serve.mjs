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
  // server/setup.mjs が「このフォルダのミラーが動いているか」を見分けるのに使う
  if (path === '/__mirror') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end(ROOT); return; }
  if (path === '/__ver') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end(VER); return; }
  // 専用サイトのフォーム（本番は form.php）。ここではメールせず、テキストに書き出す
  if (/\/form\.php$/.test(path)) { try { await handleForm(req, res); } catch { res.writeHead(500).end(); } return; }
  const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
  // .git などドットで始まるもの・_inbox・server/ は LAN に出さない（サーバーPCで社内に公開するため）
  if (!file.startsWith(ROOT) || /(^|[\\/])(\.[^\\/]*|_inbox|server)([\\/]|$)/.test(file.slice(ROOT.length)) || /build\.mjs|serve\.mjs|dev-form\.mjs|\.php$/.test(file)) { res.writeHead(403).end('Forbidden'); return; }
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
  // Windows で git の場所が PATH に登録されていないときも動くよう、よくあるインストール先を順に探す
  const { existsSync, readdirSync } = await import('node:fs');
  const LA = process.env.LOCALAPPDATA || '', PF = process.env.ProgramFiles || 'C:\\Program Files', PF86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const ghDesk = () => { try { const gh = join(LA, 'GitHubDesktop'); return readdirSync(gh).filter((d) => d.startsWith('app-')).sort().reverse().map((d) => join(gh, d, 'resources', 'app', 'git', 'cmd', 'git.exe')); } catch { return []; } };
  const GIT = process.platform !== 'win32' ? 'git' : ([join(PF, 'Git', 'cmd', 'git.exe'), join(PF, 'Git', 'bin', 'git.exe'), join(PF86, 'Git', 'cmd', 'git.exe'), join(LA, 'Programs', 'Git', 'cmd', 'git.exe'), ...ghDesk()].find((f) => existsSync(f)) || 'git');
  const git = (args) => new Promise((ok) => execFile(GIT, args, { cwd: ROOT, timeout: 120000 }, (err, out, errOut) => ok({ err, out: String(out).trim(), errOut: String(errOut).trim() })));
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
      // server/start.bat から動いているときは、サーバー自身のプログラムが変わったら終わる（start.bat が新しい版で立ち上げ直す）
      if (after !== before && process.env.HP_LOOP && /(^|\n)(serve|dev-form)\.mjs(\n|$)/.test((await git(['diff', '--name-only', before, after])).out)) {
        console.log('[自動更新] サーバーのプログラムが変わったので、立ち上げ直します'); process.exit(0);
      }
      if (after !== before) console.log(`[自動更新] ${new Date().toLocaleString('ja-JP')} ${br} を最新にしました: ${(await git(['log', '-1', '--format=%h %s'])).out}`);
      else if (r.err) console.log(`[自動更新] 取り込めませんでした（作業中の変更があるなど）。手動で git pull してください: ${r.errOut.split('\n')[0]}`);
    } finally { busy = false; }
  };
  const ver = await git(['--version']);
  if (ver.err) console.log('[自動更新] git が見つからないため、自動更新はできません。Git for Windows（https://git-scm.com/download/win）を入れると自動更新が動きます。ページの表示はこのまま使えます。');
  else { console.log(`[自動更新] 使う git: ${GIT}`); pull(); setInterval(pull, SEC * 1000); }
  console.log(`[自動更新] ON（${SEC}秒ごとに GitHub の最新版を取り込みます。止めるときは NO_AUTOPULL=1）`);
}
