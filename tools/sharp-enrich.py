# SHARP 公式ページから、機種ごとの「仕様（表）」と「できること（特長の見出し＋説明）」を取り込み、
# data/sharp.json の各機種に specGroups / can として書き込む。
# 2026-12-25 指示「機種ページに仕様やできることも掲載して」。月末パトロール（tools/sharp-patrol.md）でも実行する。
# 実行: python tools/sharp-enrich.py [機種idの一部 ...]   （引数なしで全機種）
# 価格・料金を含む行は取り込まない。取れなかった機種は今の値のまま。
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data' / 'sharp.json'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
CACHE = {}
FINAL = {}

SKIP_HEAD = re.compile(r'探す|保証|ご理解|ムービー|主な仕様|仕様|ラインアップ|関連|お問い合わせ|お問合せ|カタログ|サポート|ダウンロード|ニュース|お知らせ|製品情報|メニュー|ページ|SNS|シェア|個人情報|サイトマップ|リンク|購入|価格|販売店|動画|オプション一覧|注意|ご注意|免責|著作|Copyright|閉じる|検索|TOP|トップ|一覧|事例|導入事例|よくある|FAQ|Q&A|セミナー|イベント|展示|キャンペーン|資料')
SKIP_ITEM = re.compile(r'ご使用について|付属フック|マーカー|システム構成図|周辺機器|商品構成|チェックポイント')
SKIP_TABLE = re.compile(r'他社製品|チェックポイント|記号について')


def clean(d):
    for x in d['items']:
        for m in x.get('models') or []:
            if 'can' in m:
                m['can'] = [g for g in ({'h': g['h'], 'items': [i for i in g['items'] if not SKIP_ITEM.search(i['h']) and not i['p'].startswith('※') and 'こちら' not in i['p']]} for g in m['can']) if g['items'] and not SKIP_ITEM.search(g['h'])]
                if not m['can']:
                    del m['can']
            if 'specGroups' in m:
                m['specGroups'] = [g for g in m['specGroups'] if not SKIP_TABLE.search(g['title'])]
                if not m['specGroups']:
                    del m['specGroups']


PRICE = re.compile(r'価格|円|税込|税別|オープン')


def get(url):
    if url in CACHE:
        return CACHE[url]
    try:
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'ja'})
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            cs = r.headers.get_content_charset() or ''
            FINAL[url] = r.geturl()
        if not cs:
            m = re.search(rb'charset=["\']?([\w-]+)', raw[:3000])
            cs = m.group(1).decode() if m else 'utf-8'
        s = raw.decode(cs, 'replace')
    except Exception as e:
        print('  x', url, e, file=sys.stderr)
        s = ''
    CACHE[url] = s
    time.sleep(0.8)
    return s


def txt(h):
    h = re.sub(r'<br\s*/?>', ' ', h, flags=re.I)
    h = re.sub(r'<(sup|rt|script|style)[^>]*>.*?</\1>', '', h, flags=re.S | re.I)
    h = re.sub(r'<[^>]+>', ' ', h)
    h = html.unescape(h).replace('\u3000', ' ')
    return re.sub(r'\s+', ' ', h).strip()


def body(s):
    # ヘッダー・フッター・ナビを外した本文
    s = re.sub(r'<(script|style|noscript|svg)[^>]*>.*?</\1>', '', s, flags=re.S | re.I)
    m = re.search(r'<main[^>]*>(.*)</main>', s, re.S | re.I)
    if m:
        s = m.group(1)
    s = re.sub(r'<(header|footer|nav)\b[^>]*>.*?</\1>', '', s, flags=re.S | re.I)
    return s


def tables(s):
    out = []
    b = body(s)
    for m in re.finditer(r'<table\b.*?</table>', b, re.S | re.I):
        tb = m.group(0)
        prev = b[max(0, m.start() - 3000):m.start()]
        hs = re.findall(r'<(?:h[2-5]|caption|p class="[^"]*tit[^"]*")[^>]*>(.*?)</', prev, re.S | re.I)
        cap = re.search(r'<caption[^>]*>(.*?)</caption>', tb, re.S | re.I)
        title = txt(cap.group(1)) if cap else (txt(hs[-1]) if hs else '')
        rows = []
        trs = [[c for c in (txt(c) for c in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', tr, re.S | re.I)) if c] for tr in re.findall(r'<tr\b.*?</tr>', tb, re.S | re.I)]
        trs = [c for c in trs if len(c) >= 2]
        # 2組並びの表（項目・値・項目・値）
        # 3列以上の行が多い表（機種の比較表など）は、表のまま持つ
        wide = trs and sum(len(c) >= 3 for c in trs) > len(trs) * 0.6 and not all(len(c) == 4 for c in trs)
        pairs = trs and sum(len(c) == 4 for c in trs) >= len(trs) / 2 and all(not re.match(r'^[\d.,]+', c[2]) for c in trs if len(c) == 4)
        for cells in trs:
            if pairs and len(cells) == 4:
                kvs = [cells[:2], cells[2:]]
            elif len(cells) == 3 and not wide:
                kvs = [[cells[1], cells[2]]]
            else:
                kvs = [cells]
            for kv in kvs:
                if kv[0] in ('項目', '仕様') or re.search(r'円|価格', ' '.join(kv)):
                    continue
                rows.append([c[:400] for c in kv[:8]])
        if len(rows) >= 2:
            out.append({'title': title[:60], 'rows': rows[:60]})
    return out


def features(s, base=''):
    b = body(s)
    toks = list(re.finditer(r'<(h[2-5])\b[^>]*>(.*?)</\1>|<p\b[^>]*>(.*?)</p>|<li\b[^>]*>(.*?)</li>|<img\b[^>]*?src="([^"]+)"', b, re.S | re.I))
    groups, cur, item = [], None, None
    for t in toks:
        if t.group(1):
            lv, h = t.group(1).lower(), txt(t.group(2))
            if not h or len(h) > 60 or SKIP_HEAD.search(h):
                item = None
                continue
            if lv == 'h2' or cur is None:
                cur = {'h': h if lv == 'h2' else '', 'items': []}
                groups.append(cur)
                item = None
                if lv == 'h2':
                    continue
            item = {'h': re.sub(r'^ポイント\s*\d+\s*', '', h), 'p': ''}
            cur['items'].append(item)
        elif t.group(5):
            src = t.group(5)
            if item is not None and 'img' not in item and not re.search(r'logo|icon|btn|arrow|mark|bnr|banner|\.gif|\.svg|spacer|line', src, re.I):
                item['img'] = urllib.parse.urljoin(base, src)
        else:
            p = txt(t.group(3) or t.group(4) or '')
            if item is not None and not item['p'] and 25 <= len(p) and not PRICE.search(p) and 'http' not in p and '下記' not in p:
                item['p'] = p[:180] + ('…' if len(p) > 180 else '')
    res = []
    for g in groups:
        its = [i for i in g['items'] if i['p']]
        seen, uniq = set(), []
        for i in its:
            if i['h'] in seen:
                continue
            seen.add(i['h'])
            uniq.append(i)
        if uniq:
            res.append({'h': g['h'], 'items': uniq[:12]})
    return res[:8]


def sub_links(base, s, words):
    out = []
    for h in re.findall(r'href="([^"#]+)"', s):
        u = urllib.parse.urljoin(base, h)
        if not u.startswith(base.rsplit('/', 1)[0]):
            continue
        if any(w in u.lower() for w in words) and u not in out:
            out.append(u)
    return out


def enrich(m):
    url = m.get('url') or ''
    if not url or '/event/' in url:
        return None
    top = get(url)
    if not top:
        return None
    url = FINAL.get(url, url)
    # 移転の案内だけのページは、移転先へ
    if len(body(top)) < 6000 and not re.search(r'<table', top, re.I):
        seg = url.rstrip('/').rsplit('/', 1)[-1]
        nxt = [h for h in re.findall(r'href="(https?://[^"]+)"', top) if seg and seg in h and h != url]
        if nxt:
            url = nxt[0]
            top = get(url)
    base = url
    spec_pages = sub_links(base, top, ['spec']) or []
    feat_pages = sub_links(base, top, ['feature', 'point', 'function'])
    specs = []
    for u in spec_pages[:2]:
        specs += tables(get(u))
    if not specs:
        specs = tables(top)
    can = []
    for u in feat_pages[:1]:
        can = features(get(u), u)
    if not can:
        can = features(top, url)
    return specs[:8], can


FEAT_DIR = ROOT / 'assets' / 'sharp' / 'feat'


def save_img(src):
    import hashlib, io
    from PIL import Image
    name = hashlib.sha1(src.encode()).hexdigest()[:14] + '.webp'
    out = FEAT_DIR / name
    if not out.exists():
        try:
            req = urllib.request.Request(src, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                im = Image.open(io.BytesIO(r.read()))
            im = im.convert('RGBA') if im.mode in ('P', 'LA', 'RGBA') else im.convert('RGB')
            if im.width < 200 or im.height < 120:
                return None
            if im.width > 720:
                im = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
            FEAT_DIR.mkdir(parents=True, exist_ok=True)
            im.save(out, 'WEBP', quality=78, method=6)
            time.sleep(0.4)
        except Exception as e:
            print('  img x', src, e, file=sys.stderr)
            return None
    return f'assets/sharp/feat/{name}'


def pick_images(m, limit=8):
    # グループごとに順番に1枚ずつ選び、最大 limit 枚を保存する。選ばなかった項目の写真は使わない
    cand = [[i for i in g['items'] if i.get('img')] for g in m.get('can') or []]
    chosen, k = [], 0
    while len(chosen) < limit and any(len(c) > k for c in cand):
        for c in cand:
            if len(c) > k and len(chosen) < limit:
                chosen.append(c[k])
        k += 1
    for g in m.get('can') or []:
        for i in g['items']:
            src = i.pop('img', None)
            if i in chosen and src and not src.startswith('assets/'):
                path = save_img(src)
                if path:
                    i['img'] = path
            elif src and src.startswith('assets/'):
                i['img'] = src


def main():
    want = sys.argv[1:]
    d = json.loads(DATA.read_text(encoding='utf-8'))
    if want == ['--clean']:
        clean(d)
        DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        return
    shared = {}
    urls = [m.get('url') for x in d['items'] for m in (x.get('models') or [])]
    for x in d['items']:
        for m in x.get('models') or []:
            if want and not any(w in m['id'] for w in want):
                continue
            key = m.get('url')
            if key in shared:
                r = shared[key]
            else:
                r = enrich(m)
                shared[key] = r
            if not r:
                print(m['id'], '-')
                continue
            specs, can = r
            if urls.count(key) > 1:
                codes = [c for c in [mm.get('model') for mm in (m.get('models') or [])] + re.findall(r'[A-Z0-9]{2,}-?[A-Z0-9]+', m['name']) if c and len(c) >= 4]
                specs = [g for g in specs if any(c in json.dumps(g, ensure_ascii=False) for c in codes)]
                if 'lineup' in key or key.rstrip('/').endswith('bigpad'):
                    can = []
            # 同じ URL を複数機種で共有するとき（UTM ソリューションなど）は、仕様の表だけは共有しない
            m.pop('specGroups', None); m.pop('can', None)
            if specs:
                m['specGroups'] = specs
            if can:
                m['can'] = json.loads(json.dumps(can))
                pick_images(m)
            m.setdefault('source', {})['enriched'] = time.strftime('%Y-%m-%d')
            print(m['id'], 'spec', sum(len(g['rows']) for g in specs), 'can', sum(len(g['items']) for g in can))
    clean(d)
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
