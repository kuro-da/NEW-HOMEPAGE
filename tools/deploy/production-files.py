#!/usr/bin/env python3
"""本番（WordPress テーマの site/）へ送るファイルを選び、送る用のフォルダに書き出す。
.github/workflows/deploy-production.yml から使う。

  python3 tools/deploy/production-files.py <出力フォルダ> [前回送った commit]

前回の commit が分かれば、そこから変わったファイルだけ。分からなければ全部。
出力: assets/（画像・CSS など）, pages/（HTML）, upload.txt, delete.txt, mode.txt
"""
import os
import re
import subprocess
import sys

# 公開していない専門サイト。公開するときはここから外す
UNPUBLISHED = ('chiyo', 'growth-start', 'newsletter', 'work-sound', 'zukan')
# 本番では使わない作業用のもの。フォーム（php）はテーマの forms/ が受け持つので送らない
SKIP_DIRS = ('data/', 'docs/', 'tools/', 'server/')
SKIP_EXT = ('.php', '.mjs', '.md', '.py', '.bat', '.ps1', '.docx', '.jsonl')
MAX_DELETE = 50   # これより多く消えるときは、間違いの可能性があるので止める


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
        dst = os.path.join(out, 'pages' if p.endswith('.html') else 'assets', *p.split('/'))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as f:
            f.write(body)
    proc.stdin.close()
    proc.wait()

    for name, rows in (('upload.txt', upload), ('delete.txt', delete), ('mode.txt', ['diff' if old else 'full'])):
        with open(os.path.join(out, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(''.join(r + '\n' for r in rows))
    print(f"{'変わった分だけ' if old else '全部'}: 送る {len(upload)} 件 / 消す {len(delete)} 件")


if __name__ == '__main__':
    main()
