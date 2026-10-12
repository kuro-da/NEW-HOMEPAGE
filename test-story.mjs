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
const am = rd('story/202608-pickup-amamiya.html');
ok(am.includes('次に読む'), 'amamiya に次に読む');
const nrs = (am.split('次に読む')[1] || '').split('IN THIS ISSUE')[0];
ok(/href="\.\.\/story\/(?!202608-pickup-amamiya)[^"]+\.html"/.test(nrs), 'amamiya 次に読む → 他の people 記事');
const pc = rd('blog/pc-trouble.html');
ok(pc.includes('次に読む') && pc.includes('MB STORY'), 'pc-trouble に次に読む');
const pcn = (pc.split('class="soft nextreads"')[1] || '').split('</section>')[0];
ok(pcn.includes('href="../blog/') && !pcn.includes('blog/pc-trouble.html'), 'pc-trouble の次に読むに自身がない');
ok(!pc.includes('NEXTREADS'), '目印が残っていない');
// Task 3: HP内の露出
const idx = rd('index.html');
ok(idx.includes('href="story/index.html"'), 'index → story/index.html');
const ixn = (idx.split('story-band')[1] || '').split('</section>')[0];
ok((ixn.match(/href="story\/[^"]+\.html"/g) || []).length >= 6, 'index の MB STORY 帯に記事リンク6件以上');
ok(!idx.includes('<!--STORY:'), 'index に目印が残っていない');
for (const f of ['index.html', 'recruit.html', 'service.html', 'news.html', 'solutions/no-inquiry.html', 'story/index.html']) {
  const h = rd(f).split('</header>')[0];
  if (f === 'story/index.html') continue;
  const nav = (h.split('<nav id="nav">')[1] || '').split('</nav>')[0];
  const top = nav.split('<li>').slice(1).filter((li) => /^<a href="(\.\.\/)?story\/index\.html"/.test(li));
  ok(top.length === 1, f + ' のヘッダー NAV に story/index.html がトップレベルで1つ');
  ok((nav.match(/story\/index\.html/g) || []).length === 1, f + ' の NAV に story/index.html が重複していない');
}
ok(rd('recruit.html').includes('href="story/corner-people.html"'), 'recruit → corner-people');
ok(/href="story\/[^"]+\.html"/.test((rd('recruit.html').split('story-band')[1] || '')), 'recruit の people 帯に記事リンク');
ok(rd('service.html').includes('story/corner-customers.html') || rd('service.html').includes('story/corner-tips.html'), 'service → 関連コーナー');
const sn = rd('solutions/no-inquiry.html');
ok(sn.includes('story/corner-customers.html') || sn.includes('story/corner-tips.html'), 'solutions/no-inquiry → 関連コーナー');
ok(sn.includes('href="../story/corner-tips.html"'), 'solutions 記事のリンクが ../ 付き');
if (fail) process.exit(1);
console.log('test-story: OK');
