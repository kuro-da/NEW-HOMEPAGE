// サーバーPCに NEW-HOMEPAGE のミラーを置く（server/setup.bat から、管理者として実行）
//   1) GitHub から取り込めるか確かめる（serve.mjs が1分ごとに最新版を取り込む）
//   2) 4403番を社内から開けるようにする（ファイアウォール）
//   ※2の前に、4403番で前から動いている古いサーバー（C:mb-serverhomepage など）を止め、自動起動から外す
//   3) ログインしたときに server/start.bat が立ち上がるようにする（スタートアップ）
//   4) いま動いていなければ立ち上げて、社内から開くアドレスを出す
// `node server/setup.mjs --dry` は確かめるだけで、何も変えない。
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const PORT = 4403;
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const START = join(ROOT, 'server', 'start.bat');
const DRY = process.argv.includes('--dry');
const say = (s = '') => console.log(s);
const run = (cmd, args, env) => new Promise((ok) => execFile(cmd, args, { cwd: ROOT, timeout: 180000, env: { ...process.env, ...env } }, (err, out, errOut) => ok({ ok: !err, out: String(out).trim(), errOut: String(errOut).trim() })));
const ps = (script, env) => run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], env);

// serve.mjs と同じ探し方（PATH に無くても、よくあるインストール先から探す）
const LA = process.env.LOCALAPPDATA || '', PF = process.env.ProgramFiles || 'C:\\Program Files', PF86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
const ghDesk = () => { try { const gh = join(LA, 'GitHubDesktop'); return readdirSync(gh).filter((d) => d.startsWith('app-')).sort().reverse().map((d) => join(gh, d, 'resources', 'app', 'git', 'cmd', 'git.exe')); } catch { return []; } };
const GIT = [join(PF, 'Git', 'cmd', 'git.exe'), join(PF, 'Git', 'bin', 'git.exe'), join(PF86, 'Git', 'cmd', 'git.exe'), join(LA, 'Programs', 'Git', 'cmd', 'git.exe'), ...ghDesk()].find((f) => existsSync(f)) || 'git';

const alive = async () => { try { return (await fetch(`http://127.0.0.1:${PORT}/__ver`, { signal: AbortSignal.timeout(3000) })).ok; } catch { return false; } };
// 動いているのが、このフォルダのミラーか（前のサーバーには /__mirror が無い）
const ours = async () => { try { const r = await fetch(`http://127.0.0.1:${PORT}/__mirror`, { signal: AbortSignal.timeout(3000) }); return r.ok && (await r.text()).toLowerCase() === ROOT.toLowerCase(); } catch { return false; } };
const isAdmin = () => { try { execFileSync('net', ['session'], { stdio: 'ignore' }); return true; } catch { return false; } };

say('  ============================================');
say('   NEW-HOMEPAGE ミラー（サーバーPC）の設置');
say('  ============================================');
say(`  場所    : ${ROOT}`);
say(`  Node.js : ${process.version}`);
say();

if (process.platform !== 'win32') { say('  [中止] Windows のサーバーPCで実行してください。'); process.exit(1); }

// ---------- 1) GitHub から取り込めるか ----------
const br = await run(GIT, ['rev-parse', '--abbrev-ref', 'HEAD']);
if (!br.ok) {
  say('  [中止] このフォルダは git の作業フォルダではないか、git が見つかりません。');
  say('  Git for Windows（https://git-scm.com/download/win）を入れて、次で取ってきたフォルダの server\\setup.bat を実行してください。');
  say('    git clone https://github.com/kuro-da/NEW-HOMEPAGE.git C:\\NEW-HOMEPAGE');
  process.exit(1);
}
say(`  [○] git: ${GIT}（ブランチ ${br.out}）`);
if (br.out !== 'homepage-menu5') say('  [△] 作業ブランチ（homepage-menu5）ではありません。ミラーは今のブランチ（' + br.out + '）を追いかけます。');
const f = await run(GIT, ['fetch', '--quiet', 'origin', br.out]);
if (f.ok) say('  [○] GitHub から取り込めます（1分ごとに最新版を取り込み、開いている画面も読み直します）。');
else {
  say('  [△] GitHub から取り込めませんでした。このアカウントで一度サインインが要ります。');
  say('      このフォルダでコマンドプロンプトを開き「git fetch」を実行し、出てきた画面で GitHub にサインインしてから、もう一度これを実行してください。');
  say(`      （${f.errOut.split('\n')[0]}）`);
}
const st = await run(GIT, ['status', '--porcelain', '--untracked-files=no']);
if (st.out) say('  [△] このフォルダに書き換えたファイルがあります。そのままだと自動の取り込みが止まります。サーバーPCでは編集しないでください。');

// ---------- 2.5) 前のサーバーの入れ替え ----------
// 前は C:\mb-server\homepage を手でコピーして 4403番で出していた。同じ番号は使えないので、それを止めて自動起動からも外す。
// 消さない: スタートアップのファイルは server\old-startup へ移すだけ、タスクは無効にするだけ（戻せる）。
const BACKUP = join(ROOT, 'server', 'old-startup');
if (await alive() && !(await ours())) {
  const who = await ps(String.raw`$c = Get-NetTCPConnection -LocalPort $env:HP_PORT -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $c) { exit 0 }
$p = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)"
$pp = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)" -ErrorAction SilentlyContinue
"$($p.ProcessId)|$($p.CommandLine)"
if ($pp -and $pp.Name -match '^(cmd|powershell|pwsh)\.exe$') { "$($pp.ProcessId)|$($pp.CommandLine)" }`, { HP_PORT: String(PORT) });
  const procs = who.out.split(/\r?\n/).filter(Boolean).map((l) => [l.slice(0, l.indexOf('|')), l.slice(l.indexOf('|') + 1)]);
  say(`  [△] ${PORT}番で前のサーバーが動いています:`);
  for (const [pid, cmd] of procs) say(`      PID ${pid}  ${cmd}`);
  if (DRY) say('      （--dry なので止めません）');
  else {
    // 先に親（繰り返し立ち上げる bat の窓）を止めてから node を止める
    for (const [pid] of procs.slice().reverse()) await run('taskkill', ['/PID', pid, '/T', '/F']);
    for (let i = 0; i < 10 && await alive(); i++) await new Promise((r) => setTimeout(r, 500));
    say(await alive() ? '  [×] 止められませんでした。上の窓を閉じてから、もう一度これを実行してください。' : '  [○] 前のサーバーを止めました。');
  }
}
const oldStart = await ps(String.raw`$dirs = @([Environment]::GetFolderPath('Startup'), [Environment]::GetFolderPath('CommonStartup'))
$w = New-Object -ComObject WScript.Shell
foreach ($d in $dirs) { if (-not $d -or -not (Test-Path -LiteralPath $d)) { continue }
  foreach ($f in Get-ChildItem -LiteralPath $d -File) {
    if ($f.Name -eq 'NEW-HOMEPAGE mirror.lnk' -or $f.Name -eq 'desktop.ini') { continue }
    $text = ''
    if ($f.Extension -eq '.lnk') { $l = $w.CreateShortcut($f.FullName); $text = "$($l.TargetPath) $($l.Arguments) $($l.WorkingDirectory)"; if ($l.TargetPath -and (Test-Path -LiteralPath $l.TargetPath -PathType Leaf) -and $l.TargetPath -match '\.(bat|cmd|ps1|vbs)$') { $text += Get-Content -LiteralPath $l.TargetPath -Raw -ErrorAction SilentlyContinue } }
    elseif ($f.Extension -match '^\.(bat|cmd|ps1|vbs)$') { $text = Get-Content -LiteralPath $f.FullName -Raw -ErrorAction SilentlyContinue }
    if ($text -match $env:HP_OLD) {
      if ($env:HP_DRY) { "見つけた: $($f.FullName)" } else { New-Item -ItemType Directory -Force $env:HP_BACKUP | Out-Null; Move-Item -LiteralPath $f.FullName -Destination $env:HP_BACKUP -Force; "外した: $($f.FullName)" } } } }
foreach ($t in Get-ScheduledTask -ErrorAction SilentlyContinue) {
  if ($t.State -eq 'Disabled') { continue }
  $a = ($t.Actions | ForEach-Object { "$($_.Execute) $($_.Arguments) $($_.WorkingDirectory)" }) -join ' '
  if ($a -match $env:HP_OLD -and $a -notmatch 'NEW-HOMEPAGE') {
    if ($env:HP_DRY) { "見つけた（タスク）: $($t.TaskPath)$($t.TaskName)" } else { try { Disable-ScheduledTask -TaskName $t.TaskName -TaskPath $t.TaskPath -ErrorAction Stop | Out-Null; "無効にした（タスク）: $($t.TaskPath)$($t.TaskName)" } catch { "無効にできなかった（タスク。管理者として実行を）: $($t.TaskPath)$($t.TaskName)" } } } }`,
  { HP_OLD: 'mb-server|4403', HP_BACKUP: BACKUP, HP_DRY: DRY ? '1' : '' });
if (oldStart.out) { say('  [○] 前のサーバーの自動起動:'); for (const l of oldStart.out.split(/\r?\n/)) say('      ' + l); if (!DRY) say(`      （スタートアップのファイルは ${BACKUP} に移してあります）`); }
else say('  [○] 前のサーバーの自動起動は見つかりませんでした（スタートアップ・タスク）。');

if (DRY) { say(); say('  確かめるだけなので、ここまでにします（--dry）。'); process.exit(0); }

// ---------- 2) ファイアウォール ----------
const rule = `NEW-HOMEPAGE mirror ${PORT}`;
if (isAdmin()) {
  await run('netsh', ['advfirewall', 'firewall', 'delete', 'rule', `name=${rule}`]);
  const fw = await run('netsh', ['advfirewall', 'firewall', 'add', 'rule', `name=${rule}`, 'dir=in', 'action=allow', 'protocol=TCP', `localport=${PORT}`, 'profile=private,domain']);
  say(fw.ok ? `  [○] ${PORT}番を社内から開けるようにしました。` : `  [△] ファイアウォールの設定に失敗しました。手で ${PORT}番（TCP・受信）を開けてください。`);
} else {
  say(`  [△] 管理者として実行していないので、ファイアウォールは触っていません。ほかのPCから開けないときは、setup.bat を右クリック→「管理者として実行」でもう一度。`);
}

// ---------- 3) スタートアップ ----------
// パスに日本語や空白があっても崩れないよう、ショートカットは PowerShell で作る（値は環境変数で渡す）
const startup = join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
const lnk = join(startup, 'NEW-HOMEPAGE mirror.lnk');
const sc = await ps('$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut($env:HP_LNK); $s.TargetPath=$env:HP_BAT; $s.WorkingDirectory=$env:HP_DIR; $s.WindowStyle=7; $s.Description="NEW-HOMEPAGE mirror"; $s.Save()',
  { HP_LNK: lnk, HP_BAT: START, HP_DIR: join(ROOT, 'server') });
say(sc.ok ? '  [○] ログインしたときに自動で立ち上がるようにしました（スタートアップ・最小化）。' : `  [△] スタートアップに入れられませんでした（${sc.errOut.split('\n')[0]}）。server\\start.bat を手で実行してください。`);

// ---------- 4) 立ち上げ ----------
if (await ours()) say(`  [○] すでに ${PORT}番で動いています。`);
else if (await alive()) say(`  [×] ${PORT}番をほかのプログラムが使っています。止めてから、もう一度これを実行してください。`);
else {
  await ps('Start-Process -FilePath $env:HP_BAT -WorkingDirectory $env:HP_DIR -WindowStyle Minimized', { HP_BAT: START, HP_DIR: join(ROOT, 'server') });
  let ok = false;
  for (let i = 0; i < 15 && !ok; i++) { await new Promise((r) => setTimeout(r, 1000)); ok = await ours(); }
  say(ok ? '  [○] 立ち上げました（タスクバーに最小化した窓があります。閉じると止まります）。' : `  [△] 立ち上がったか確かめられませんでした。server\\start.bat を実行して、窓に出る内容を確かめてください。`);
}

say();
say('  ほかのPCからは、次のどれかで開けます:');
for (const list of Object.values(networkInterfaces()))
  for (const i of list ?? []) if (i.family === 'IPv4' && !i.internal) say(`    http://${i.address}:${PORT}/`);
say();
say('  サーバーPCは、ログインしたまま（サインアウトしない）にしておいてください。');
