// 専門サイト（sites/*）の全ページに「← コーポレートサイト」の戻るボタンを入れる（何度実行しても同じ結果）。
// recruit・work-gallery はヘッダーに専用ボタンがあり、kintone は HP 共通ヘッダーなので対象外。
// build.mjs の最後から呼ばれる。単独でも `node tools/corp-back.mjs` で実行できる。
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const SKIP = new Set(['recruit', 'work-gallery', 'kintone']);
const RE = /\n?<!-- mb-corp-back -->[\s\S]*?<!-- \/mb-corp-back -->/;

const snippet = (href) => `<!-- mb-corp-back --><a class="mb-corp-back" href="${href}" aria-label="メディアブレインのコーポレートサイトへ戻る">← コーポレートサイト</a><style>.mb-corp-back{position:fixed;left:16px;bottom:16px;z-index:2147483000;font:700 12.5px/1 "Noto Sans JP",system-ui,sans-serif;letter-spacing:.02em;color:#fff;background:rgba(17,17,17,.78);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:11px 16px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.18);transition:background .2s,color .2s}.mb-corp-back:hover,.mb-corp-back:focus-visible{background:#DB1D16;color:#fff;border-color:#DB1D16}@media (max-width:760px){.mb-corp-back{font-size:0;left:10px;bottom:10px;padding:9px 12px}.mb-corp-back::before{content:"← HP";font-size:11px}}@media print{.mb-corp-back{display:none}}</style><script>(function(){var b=document.currentScript.previousElementSibling.previousElementSibling;function f(){b.style.bottom='';var r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,top=Infinity;document.elementsFromPoint(x,y).forEach(function(e){for(var n=e;n&&n!==document.body;n=n.parentElement){var p=getComputedStyle(n).position;if((p==='fixed'||p==='sticky')&&n!==b){top=Math.min(top,n.getBoundingClientRect().top);break}}});if(top<Infinity)b.style.bottom=(innerHeight-top+10)+'px'}addEventListener('load',f);addEventListener('resize',f);setTimeout(f,1500)})();</script><!-- /mb-corp-back -->`;

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (n.startsWith('_') || n.startsWith('.')) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.html')) out.push(p);
  }
  return out;
}

export function addCorpBack(root = ROOT) {
  const sites = join(root, 'sites');
  let changed = 0;
  for (const d of readdirSync(sites)) {
    if (SKIP.has(d) || d.startsWith('_') || !statSync(join(sites, d)).isDirectory()) continue;
    for (const f of walk(join(sites, d))) {
      const src = readFileSync(f, 'utf8');
      if (!/<\/body>/i.test(src) || /http-equiv="refresh"/i.test(src)) continue;
      const depth = relative(root, f).split(sep).length - 1;
      const html = src.replace(RE, '').replace(/<\/body>(?![\s\S]*<\/body>)/i, `${snippet('../'.repeat(depth) + 'index.html')}\n</body>`);
      if (html !== src) { writeFileSync(f, html); changed++; }
    }
  }
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log(`corp-back: ${addCorpBack()} files updated`);
}
