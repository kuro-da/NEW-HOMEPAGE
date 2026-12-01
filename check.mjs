// 機械チェック（読み取りのみ）: `node check.mjs` 。AI は結果の要約だけを読む。
// 1) ローカル参照切れ 2) href="#" 3) 禁止表現 4) 500KB超の画像参照 5) 想定外の色コード（style.css）
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(fileURLToPath(import.meta.url));
const SKIP = new Set(['sites', 'node_modules', '.git']);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (SKIP.has(e.name) ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
// 古めかしい・大げさな表現、表記ルール違反（必要に応じて追加）
const BANNED = ['大賞受賞', '月20万本', '候ふ', 'なりけり', '汝', '其の', '然らば', '誠に', '至高', '究極の', '圧倒的'];
const COLORS = new Set(['#db1d16', '#ce3c2c', '#fff', '#ffffff', '#000', '#000000']);
const out = { missing: [], hash: [], banned: [], big: [] };
const SITES = { missing: [], big: [] };
const walkAll = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' || e.name === '.git' || e.name.startsWith('_') ? [] : e.isDirectory() ? walkAll(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
for (const f of walkAll(join(ROOT, 'sites'))) {
  const rel = relative(ROOT, f).replace(/\\/g, '/'); const html = readFileSync(f, 'utf8');
  for (const [, u] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    // 「/」始まりは本番ドメイン直下を指す移行元のリンク（公開時のリダイレクト表で扱う）なので数えない
    if (!u || /^(https?:|mailto:|tel:|#|data:|javascript:|\/)/.test(u) || u.includes('${')) continue;
    let p; try { p = join(dirname(f), decodeURI(u.split(/[?#]/)[0])); } catch { continue; }
    if (!existsSync(p)) SITES.missing.push(`${rel} -> ${u}`);
    else if (/\.(jpe?g|png|webp|gif)$/i.test(p) && statSync(p).size > 512000) SITES.big.push(`${rel} -> ${u}`);
  }
}
for (const f of walk(ROOT)) {
  const rel = relative(ROOT, f).replace(/\\/g, '/');
  const html = readFileSync(f, 'utf8');
  for (const [, u] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (u === '#') { out.hash.push(rel); continue; }
    if (/^(https?:|mailto:|tel:|#|data:|javascript:|\/\/)/.test(u)) continue;
    const p = join(dirname(f), decodeURI(u.split(/[?#]/)[0]));
    if (!existsSync(p)) out.missing.push(`${rel} -> ${u}`);
    else if (/\.(jpe?g|png|webp|gif)$/i.test(p) && statSync(p).size > 512000) out.big.push(`${rel} -> ${u}`);
  }
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  for (const w of BANNED) if (text.includes(w)) out.banned.push(`${rel}: ${w}`);
}
const css = readFileSync(join(ROOT, 'style.css'), 'utf8');
const colors = [...new Set([...css.matchAll(/#[0-9a-f]{3,8}\b/gi)].map((m) => m[0].toLowerCase()))].filter((c) => !COLORS.has(c));
const uniq = (a) => [...new Set(a)];
const show = (name, a, n = 10) => { a = uniq(a); console.log(`${name}: ${a.length}`); a.slice(0, n).forEach((x) => console.log('  ' + x)); };
show('参照切れ', out.missing); show('href="#"', out.hash); show('禁止表現', out.banned); show('500KB超の画像', out.big);
show('専門サイト(sites/) 参照切れ', SITES.missing, 5); show('専門サイト(sites/) 500KB超の画像', SITES.big, 5);
console.log(`style.css の色（許可リスト外・参考）: ${colors.length} 種 ${colors.slice(0, 12).join(' ')}`);
