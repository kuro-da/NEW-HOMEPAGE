// MB WORK GALLERY の下層ページ（2026-12-04 黒田さん指示）。採用専用サイトからコーポレートへ飛ばないよう、
// 社員インタビュー（MB STORY）・新卒採用・リーダー候補採用・AI開発ストーリーをコーポレートの出来上がったHTMLから転記する。
// 本文は変えずに <main> をそのまま写し、リンクと画像のパスだけ採用サイト用に直す。
// 実行: node build.mjs の後に node sites/work-gallery/_pages.mjs（_gen.mjs より先でも後でもよい）
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(DIR, '../..');
const NAME = 'MB WORK GALLERY';
export const WG_PEOPLE = ['202608-pickup-amamiya', '202610-pickup-kwon', '202606-keieikanbu-asami', '202604-keieikanbu-tokubetsusho', '202605-pickup-norose', '202602-pickup-fukayama', '202606-pickup-sakamoto', '202603-pickup-ishizaka-medicos'];
// コーポレートのページ → 採用サイト内のページ（サイトのルートからのパス）
export const WG_MAP = {
  'recruit-shinsotsu.html': 'sites/work-gallery/shinsotsu.html',
  'recruit-career-leader.html': 'sites/work-gallery/leader.html',
  'recruit-ai-story.html': 'sites/work-gallery/ai-story.html',
  ...Object.fromEntries(WG_PEOPLE.map((s) => [`mbstory/${s}.html`, `sites/work-gallery/people/${s}.html`])),
};
const PAGES = Object.entries(WG_MAP);

const rel = (fromFile, toPath) => { const r = posix.relative(posix.dirname(fromFile), toPath); return r || posix.basename(toPath); };
// 1つのURLを、元ページ基準 → サイトのルート基準 → 新ページ基準に直す。コーポレートのページへのリンクは別タブで開く
const fixUrl = (u, src, dst) => {
  if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(u)) return { u };
  const [p, tail = ''] = u.split(/(?=[?#])/);
  const abs = posix.normalize(posix.join(posix.dirname(src), p));
  if (WG_MAP[abs]) return { u: rel(dst, WG_MAP[abs]) + tail };
  const out = rel(dst, abs) + tail;
  const corp = /\.html$/.test(abs) && !abs.startsWith('sites/');
  return { u: out, ext: corp };
};
// タグごとに1回だけ直す（同じURLを2回直さない）
const rewrite = (html, src, dst) => html.replace(/<([a-zA-Z][\w-]*)\b([^>]*)>/g, (m, tag, attrs) => {
  let ext = false;
  attrs = attrs
    .replace(/\s(src|href|poster)="([^"]*)"/g, (x, k, u) => { const r = fixUrl(u, src, dst); if (k === 'href' && r.ext) ext = true; return ` ${k}="${r.u}"`; })
    .replace(/\ssrcset="([^"]*)"/g, (x, v) => ` srcset="${v.split(',').map((t) => { const [u, w] = t.trim().split(/\s+/); return `${fixUrl(u, src, dst).u}${w ? ' ' + w : ''}`; }).join(', ')}"`)
    .replace(/url\((&quot;|['"]?)([^)'"&]+)\1\)/g, (x, q, u) => `url(${q}${fixUrl(u, src, dst).u}${q})`);
  if (tag.toLowerCase() === 'a' && ext && !/\starget=/.test(attrs)) attrs += ' target="_blank" rel="noopener"';
  return `<${tag}${attrs}>`;
});

for (const [src, dst] of PAGES) {
  const s = readFileSync(join(ROOT, src), 'utf8');
  const title = (s.match(/<title>([^<]*)<\/title>/) || [, ''])[1].replace(/\s*\|\s*株式会社メディアブレイン$/, '').replace(/｜MB STORY$/, '');
  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1];
  const htmlCls = (s.match(/<html[^>]*class="([^"]*)"/) || [, ''])[1];
  const bodyCls = (s.match(/<body[^>]*class="([^"]*)"/) || [, ''])[1];
  // コーポレートの営業向けの帯（お問い合わせ・課題から探す）とパンくずは、採用サイトでは外す
  const main = s.slice(s.indexOf('<main'), s.indexOf('</main>') + 7).replace(/<section class="cta-band">[\s\S]*?<\/section>/g, '').replace(/<div class="crumb">[\s\S]*?<\/div>/g, '');
  // 元ページの head にある追加のフォントと、動きのスイッチ（MB STORY の ms-js）をそのまま持ってくる
  const head = s.slice(0, s.indexOf('</head>'));
  const extra = [...head.matchAll(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>|<script>[^<]*ms-js[^<]*<\/script>/g)].map((m) => m[0]).join('');
  const isMs = src.startsWith('mbstory/');
  const R = (p) => rel(dst, p);
  const body = rewrite(main, src, dst);
  const page = `<!doctype html>
<html lang="ja"${htmlCls ? ` class="${htmlCls}"` : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}｜${NAME}｜メディアブレイン採用サイト</title>
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="${desc}">
<link rel="icon" href="${R('assets/favicon-mb.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;700&family=Montserrat:wght@600;700&family=Shippori+Mincho+B1:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R('style.css')}"><link rel="stylesheet" href="${R('sites/work-gallery/sub.css')}">${extra}</head>
<body class="wg-sub${bodyCls ? ' ' + bodyCls : ''}">
<header class="wgs-hd"><a class="wgs-logo" href="${R('sites/work-gallery/index.html')}"><img src="${R('assets/logo.png')}?v=20261225" alt="メディアブレイン" width="134" height="26"><span>${NAME}</span></a>
<nav class="wgs-nav"><a href="${R('sites/work-gallery/index.html')}#people">PEOPLE</a><a href="${R('sites/work-gallery/shinsotsu.html')}">新卒採用</a><a href="${R('sites/work-gallery/leader.html')}">リーダー候補採用</a><a href="${R('sites/work-gallery/index.html')}#jobs">JOBS</a></nav>
<a class="wg-corp" href="${R('index.html')}">← コーポレートサイト</a><a class="wgs-pill" href="${R('sites/recruit/job_offer.html')}#entry">エントリー</a></header>
${body}
<footer class="wgs-ft"><a href="${R('sites/work-gallery/index.html')}">← ${NAME} トップへ</a><span>株式会社メディアブレイン　〒400-0046 山梨県甲府市下石田2-14-8</span></footer>
<script>(()=>{const els=[...document.querySelectorAll('.rv')];if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e))})()</script>
${isMs ? `<script src="${R('assets/ms.js')}" defer></script>` : ''}
</body></html>`;
  mkdirSync(dirname(join(ROOT, dst)), { recursive: true });
  writeFileSync(join(ROOT, dst), page);
}
console.log('work-gallery pages', PAGES.length, up0());
function up0() { return PAGES.map(([, d]) => d.replace('sites/work-gallery/', '')).join(' '); }
