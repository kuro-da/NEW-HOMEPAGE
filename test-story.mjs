// 生成HTMLへの assert（node build.mjs の後に実行）
import { readFileSync, existsSync } from 'node:fs';
let fail = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL: ' + m); fail++; } };
const rd = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const keys = ['people', 'newsletter', 'tips', 'customers', 'yamanashi'];
keys.forEach((k) => ok(existsSync(`story/corner-${k}.html`), `story/corner-${k}.html がない`));
ok(rd('story/corner-tips.html').includes('href="../blog/pc-trouble.html"'), 'tips → blog/pc-trouble');
ok(rd('story/corner-customers.html').includes('href="../works/fortis.html"'), 'customers → works/fortis');
ok(rd('story/corner-yamanashi.html').includes('href="../story/202608-budou-season.html"'), 'yamanashi → 202608-budou-season');
const top = rd('story/index.html');
keys.forEach((k) => ok(top.includes(`corner-${k}.html`), `index → corner-${k}`));
ok(top.includes('../jindo.html'), 'index → ../jindo.html');
ok(rd('sitemap.xml').includes('story/corner-people.html'), 'sitemap に corner-people');
if (fail) process.exit(1);
console.log('test-story: OK');
