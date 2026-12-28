// テキストのヒカリ（hikari-chat.php）が毎回読む「下敷き」を作る → hikari-kb.txt
//   人格と営業の型(tools/hikari/persona.md)・業界の動き(tools/hikari/market.md)・会社の要点(llms.txt)・
//   課題から探す(assets/search-solutions.json)・HPのページ一覧(assets/search-index.json)。
//   ページの本文は hikari-chat.php が質問に近いものを毎回 search-index.json から足す（ここには入れない）。
//   使い方: node build.mjs のあとに node tools/hikari-kb.mjs（Actions「テキストのヒカリ」でも作る）
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
export const OUT = join(root, 'hikari-kb.txt');
// 人の物語・ニュースなどは一覧を細かくしない（本文は検索で足す）。営業に使うページは説明つきで全部
const BRIEF = /^(story|mbstory|jindo|starlight|sites\/recruit|news|vision-story)\//;
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

export function build() {
  const index = JSON.parse(read('assets/search-index.json'));
  const sols = JSON.parse(read('assets/search-solutions.json'));
  const pages = [], brief = {};
  for (const [path, title, cat, desc] of index) {
    if (/^(tools|docs|server)\//.test(path) || /e1000-v1|thanks|search\.html/.test(path)) continue;
    const m = path.match(BRIEF);
    if (m) { (brief[cat] ||= []).push(clip(title.split('｜')[0], 40)); continue; }
    pages.push(`${path} | ${clip(title, 60)} | ${clip(desc, 70)}`);
  }
  const solLines = sols.map(([, title, lead, pains, steps, links]) =>
    `■ ${title}: ${clip(lead, 90)}\n  よくある状態: ${(pains || []).join(' / ')}\n  進め方: ${(steps || []).join(' → ')}\n  関連: ${(links || []).map(([p, t]) => `${t}(${p})`).join(' / ')}`);
  const briefLines = Object.entries(brief).map(([cat, titles]) => `- ${cat}（${titles.length}本）: ${titles.slice(0, 40).join('、')}${titles.length > 40 ? ' ほか' : ''}`);
  return [
    read('tools/hikari/persona.md').trim(),
    read('tools/hikari/market.md').trim(),
    '# メディアブレインの要点（llms.txt）\n' + read('llms.txt').trim(),
    '# 課題から探す（HPの solutions）\n' + solLines.join('\n'),
    '# HPのページ一覧（path | タイトル | 説明）。links にはここにある path だけを使う\n' + pages.join('\n'),
    '# 読み物（タイトルだけ。本文は検索で渡されたときに使う）\n' + briefLines.join('\n'),
  ].join('\n\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kb = build();
  writeFileSync(OUT, kb);
  console.log(`hikari-kb.txt: ${kb.length} 文字`);
}
