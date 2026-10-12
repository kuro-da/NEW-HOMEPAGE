// 生成HTMLへの assert（node build.mjs の後に実行）
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
let fail = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL: ' + m); fail++; } };
const rd = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const keys = ['people', 'newsletter', 'tips', 'customers', 'yamanashi'];
// MB STARLIGHT のページ
ok(existsSync('starlight/index.html'), 'starlight/index.html がない');
keys.forEach((k) => ok(existsSync(`starlight/${k}.html`), `starlight/${k}.html がない`));
keys.forEach((k) => ok(!existsSync(`story/corner-${k}.html`), `story/corner-${k}.html が残っている`));
ok(rd('starlight/tips.html').includes('href="../blog/pc-trouble.html"'), 'tips → blog/pc-trouble');
ok(rd('starlight/customers.html').includes('href="../works/fortis.html"'), 'customers → works/fortis');
ok(rd('starlight/yamanashi.html').includes('href="../story/202608-budou-season.html"'), 'yamanashi → 202608-budou-season');
ok(rd('starlight/newsletter.html').includes('href="../story/index.html"'), 'newsletter → story/index.html');
const sl = rd('starlight/index.html');
keys.forEach((k) => ok(sl.includes(`href="../starlight/${k}.html"`), `starlight/index → ${k}.html`));
ok(sl.includes('href="../jindo.html"'), 'starlight/index → ../jindo.html');
ok(sl.includes('MB STARLIGHT'), 'starlight/index に MB STARLIGHT');
// MB STORY の戻し
ok(!rd('story/index.html').includes('corner-'), 'story/index.html に corner- が残っている');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const bad = walk('.').filter((f) => readFileSync(f, 'utf8').includes('story/corner-'));
ok(!bad.length, 'story/corner- の参照が残っている: ' + bad.slice(0, 3).join(', '));
const sm = rd('sitemap.xml');
ok(sm.includes('starlight/index.html'), 'sitemap に starlight/index.html');
ok(!sm.includes('story/corner-'), 'sitemap に story/corner- が残っている');
// 次に読む
const am = rd('story/202608-pickup-amamiya.html');
ok(am.includes('次に読む'), 'amamiya に次に読む');
const nrs = (am.split('次に読む')[1] || '').split('IN THIS ISSUE')[0];
ok(/href="\.\.\/story\/(?!202608-pickup-amamiya)[^"]+\.html"/.test(nrs), 'amamiya 次に読む → 他の people 記事');
ok(nrs.includes('href="../starlight/people.html"'), 'amamiya 次に読む → ../starlight/people.html');
const pc = rd('blog/pc-trouble.html');
ok(pc.includes('次に読む') && pc.includes('MB STARLIGHT'), 'pc-trouble に次に読む');
const pcn = (pc.split('class="soft nextreads"')[1] || '').split('</section>')[0];
ok(pcn.includes('href="../blog/') && !pcn.includes('blog/pc-trouble.html'), 'pc-trouble の次に読むに自身がない');
ok(pcn.includes('href="../starlight/tips.html"'), 'pc-trouble 次に読む → ../starlight/tips.html');
ok(!pc.includes('NEXTREADS'), '目印が残っていない');
// NAV
for (const f of ['index.html', 'recruit.html', 'service.html', 'news.html', 'solutions/no-inquiry.html', 'starlight/index.html']) {
  const h = rd(f).split('</header>')[0];
  const nav = (h.split('<nav id="nav">')[1] || '').split('</nav>')[0];
  const lis = nav.split('<li>').slice(1);
  ok(lis.filter((li) => /^<a href="(\.\.\/)?starlight\/index\.html"/.test(li)).length === 1, f + ' の NAV 最上位に starlight/index.html が1つ');
  ok(!lis.some((li) => /^<a href="(\.\.\/)?story\/index\.html"/.test(li)), f + ' の NAV 最上位に story/index.html がない');
  ok((nav.match(/story\/index\.html/g) || []).length === 1, f + ' の NAV に story/index.html が1つ（サブメニュー）');
}
// 帯
const band = (f) => (rd(f).split('story-band')[1] || '').split('</section>')[0];
const idx = rd('index.html'); const ixn = band('index.html');
ok((ixn.match(/href="story\/[^"]+\.html"/g) || []).length >= 6, 'index の帯に記事リンク6件以上');
ok(/href="starlight\//.test(ixn) && !/href="story\/index\.html"/.test(ixn), 'index の帯の一覧リンクは starlight/');
ok((ixn.match(/href="starlight\//g) || []).length === 1, 'index の帯の一覧リンクは1つ');
ok(!idx.includes('<!--STORY:'), 'index に目印が残っていない');
const rb = band('recruit.html');
ok(rb.includes('href="starlight/people.html"'), 'recruit → starlight/people.html');
ok(/href="story\/[^"]+\.html"/.test(rb), 'recruit の people 帯に記事リンク');
const sv = band('service.html');
ok(sv.includes('href="starlight/customers.html"') || sv.includes('href="starlight/tips.html"'), 'service → 関連コーナー');
const sn = band('solutions/no-inquiry.html');
ok(sn.includes('href="../starlight/customers.html"') || sn.includes('href="../starlight/tips.html"'), 'solutions/no-inquiry → ../starlight/ の関連コーナー');
// 課題解決のストーリー版（story があるページだけ）
const ni = rd('solutions/no-inquiry.html');
ok((ni.match(/class="st2-ch/g) || []).length >= 5, 'no-inquiry にストーリーの章が5つ以上');
ok(ni.includes('st2-ba') && ni.includes('st2-say'), 'no-inquiry に Before/After と吹き出し');
ok(ni.includes('よくあるご相談をもとにした例'), 'no-inquiry に架空の例である注記');
ok(ni.includes('class="pain"') && ni.includes('class="flow"') && ni.includes('解決に使える商品・サービス'), 'no-inquiry に既存の課題・解決策・商品が残る');
ok(ni.indexOf('st2-ch') < ni.indexOf('class="pain"'), 'no-inquiry はストーリーが先');
ok(!rd('solutions/paper-cost.html').includes('st2-'), 'paper-cost はストーリー版にしない');
if (fail) process.exit(1);
console.log('test-story: OK');
