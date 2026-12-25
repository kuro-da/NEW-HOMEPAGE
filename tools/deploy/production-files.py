#!/usr/bin/env python3
"""本番（WordPress テーマの site/）へ送るファイルを選び、送る用のフォルダに書き出す。
.github/workflows/deploy-production.yml から使う。

  python3 tools/deploy/production-files.py <出力フォルダ> [前回送った commit]

前回の commit が分かれば、そこから変わったファイルだけ。分からなければ全部。
出力: assets/（画像・CSS など）, pages/（HTML）, upload.txt, delete.txt, mode.txt
"""
import os
import posixpath
import re
import subprocess
import sys

# 公開していない専門サイト。公開するときはここから外す
UNPUBLISHED = ('chiyo', 'growth-start', 'newsletter', 'work-sound', 'zukan')
# 本番では使わない作業用のもの。フォーム（php）はテーマの forms/ が受け持つので送らない
SKIP_DIRS = ('data/', 'docs/', 'tools/', 'server/')
SKIP_EXT = ('.php', '.mjs', '.md', '.py', '.bat', '.ps1', '.docx', '.jsonl')
MAX_DELETE = 50   # これより多く消えるときは、間違いの可能性があるので止める

# 2026-12-25 速度対策（指示「サイトが少し重い。画質は落とさずに」）:
# 本番ではページは PHP（テーマの router.php）が出し、画像・CSS・JS は .htaccess の直通設定が効かず
# WordPress の 302 転送を毎回通っていた。送るページの中の参照先を、テーマ内のファイルを直接指す形にし、
# 中身から作った版（?v=）を付ける（中身が変われば URL も変わるので、ブラウザに長く保存させてよい）。
# 画像そのものは変えない。テスト環境・社内の確認サーバーに出すファイルは変えない（本番へ送るものだけ）。
SITE_BASE = '/wp-content/themes/mediabrain/site'
STATIC_EXT = re.compile(r'\.(?:css|js|webp|jpe?g|png|gif|svg|ico|mp4|webm|pdf|woff2?|ttf|otf)$', re.I)
ATTR = re.compile(
    r'(\s(?:src|href|poster|data-src|data-poster|data-bg)=")([^"]+)(")'
    r'|(\s(?:srcset|data-srcset)=")([^"]+)(")'
    r"|(url\(\s*['\"]?)([^'\")]+)(['\"]?\s*\))",
    re.I)
HTACCESS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site.htaccess')


def localize_assets(page, html, tree):
    """page（サイトのルートからのパス）の HTML の中の、画像・CSS・JS への相対参照を本番の直通 URL に書き換える"""
    base_dir = posixpath.dirname(page)

    def one(u):
        if re.match(r'^(?:[a-z][a-z0-9+.-]*:|//|/|#|\{|\$)', u, re.I):
            return u
        path = re.split(r'[?#]', u, maxsplit=1)[0]
        if not STATIC_EXT.search(path):
            return u
        full = posixpath.normpath(posixpath.join(base_dir, path))
        sha = tree.get(full)
        if not sha or full.startswith('..'):
            return u
        return f'{SITE_BASE}/{full}?v={sha[:8]}'

    def rep(m):
        if m.group(2) is not None:
            return m.group(1) + one(m.group(2)) + m.group(3)
        if m.group(5) is not None:
            parts = []
            for part in m.group(5).split(','):
                bits = part.strip().split(None, 1)
                if bits:
                    bits[0] = one(bits[0])
                parts.append(' '.join(bits))
            return m.group(4) + ', '.join(parts) + m.group(6)
        return m.group(7) + one(m.group(8)) + m.group(9)

    return ATTR.sub(rep, html)


def read_blobs(shas):
    out = {}
    if not shas:
        return out
    proc = subprocess.Popen(['git', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    for sha in shas:
        proc.stdin.write((sha + '\n').encode())
        proc.stdin.flush()
        size = int(proc.stdout.readline().split()[2])
        out[sha] = proc.stdout.read(size)
        proc.stdout.read(1)
    proc.stdin.close()
    proc.wait()
    return out


def git(*args, data=None):
    return subprocess.run(['git', *args], input=data, stdout=subprocess.PIPE, check=True).stdout


def is_public(p):
    if p.startswith(SKIP_DIRS) or p.lower().endswith(SKIP_EXT) or p == 'lab.html':
        return False
    if any(part.startswith('.') for part in p.split('/')):
        return False
    if re.search(r'^sites/[^/]+/_(?!pages\.html)', p):
        return False
    return not p.startswith(tuple(f'sites/{s}/' for s in UNPUBLISHED))


def public_tree(commit):
    out = {}
    for row in git('ls-tree', '-r', '-z', commit).decode().split('\0'):
        if row:
            meta, path = row.split('\t', 1)
            mode, kind, sha = meta.split()
            if kind == 'blob' and mode != '120000' and is_public(path):
                out[path] = sha
    return out


def main():
    out = sys.argv[1]
    old_sha = sys.argv[2] if len(sys.argv) > 2 else ''
    new = public_tree('HEAD')
    if 'index.html' not in new or 'style.css' not in new or len(new) < 1000:
        sys.exit('::error::送るファイルが少なすぎます。リポジトリの中身を確認してください')
    old = {}
    if re.fullmatch(r'[0-9a-f]{40}', old_sha):
        known = subprocess.run(['git', 'cat-file', '-e', old_sha + '^{commit}'], stderr=subprocess.DEVNULL).returncode == 0
        if known:
            old = public_tree(old_sha)
    upload = sorted(p for p in new if old.get(p) != new[p])
    # ページは「書き換えたあとの中身」で比べる（参照している画像・CSS が変わったページも送り直す）
    old_has_localize = bool(old) and b'def localize_assets' in subprocess.run(['git', 'show', f'{old_sha}:tools/deploy/production-files.py'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL).stdout
    pages = [p for p in new if p.endswith('.html')]
    new_html = read_blobs({new[p] for p in pages})
    old_html = read_blobs({old[p] for p in pages if p in old}) if old_has_localize else {}
    changed_pages = set()
    for p in pages:
        a = localize_assets(p, new_html[new[p]].decode('utf-8', 'replace'), new)
        if not old_has_localize or p not in old or a != localize_assets(p, old_html[old[p]].decode('utf-8', 'replace'), old):
            changed_pages.add(p)
    upload = sorted(set(q for q in upload if not q.endswith('.html')) | changed_pages)
    delete = sorted(p for p in old if p not in new)
    bad = [p for p in upload + delete if re.search(r'["\\\r\n]', p)]
    if bad:
        sys.exit(f'::error::ファイル名に使えない文字があります: {bad[:3]}')
    if len(delete) > MAX_DELETE:
        sys.exit(f'::error::本番から {len(delete)} 件消えることになります（上限 {MAX_DELETE} 件）。間違いでないか確認してください')

    for d in ('assets', 'pages'):
        os.makedirs(os.path.join(out, d), exist_ok=True)
    proc = subprocess.Popen(['git', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    for p in upload:
        proc.stdin.write((new[p] + '\n').encode())
        proc.stdin.flush()
        size = int(proc.stdout.readline().split()[2])
        body = proc.stdout.read(size)
        proc.stdout.read(1)
        if p.endswith('.html'):
            body = localize_assets(p, body.decode('utf-8', 'replace'), new).encode('utf-8')
        dst = os.path.join(out, 'pages' if p.endswith('.html') else 'assets', *p.split('/'))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as f:
            f.write(body)
    proc.stdin.close()
    proc.wait()

    # キャッシュと圧縮の設定（site/.htaccess）。毎回送る（小さい）
    if os.path.exists(HTACCESS):
        with open(HTACCESS, 'rb') as f, open(os.path.join(out, 'assets', '.htaccess'), 'wb') as g:
            g.write(f.read())
        upload.append('.htaccess')
    for name, rows in (('upload.txt', upload), ('delete.txt', delete), ('mode.txt', ['diff' if old else 'full'])):
        with open(os.path.join(out, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(''.join(r + '\n' for r in rows))
    print(f"{'変わった分だけ' if old else '全部'}: 送る {len(upload)} 件 / 消す {len(delete)} 件")


if __name__ == '__main__':
    main()
