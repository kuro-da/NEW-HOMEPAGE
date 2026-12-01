// 生成HTMLへの assert（node build.mjs の後に実行）
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
let fail = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL: ' + m); fail++; } };
const rd = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const keys = ['hikaru', 'talk', 'naka', 'ai-it', 'food', 'toolbox'];
const old = ['people', 'newsletter', 'tips', 'customers', 'yamanashi'];
// MB STARLIGHT のページ（独立メディア: 独自ヘッダー・フッター）
ok(existsSync('starlight/index.html'), 'starlight/index.html がない');
keys.forEach((k) => ok(existsSync(`starlight/${k}.html`), `starlight/${k}.html がない`));
old.forEach((k) => ok(!existsSync(`starlight/${k}.html`), `古い starlight/${k}.html が残っている`));
for (const f of ['starlight/index.html', ...keys.map((k) => `starlight/${k}.html`)]) {
  const h = rd(f);
  ok(h.includes('<body class="sl">') && h.includes('class="sl-hd"') && h.includes('class="sl-ft"'), f + ' は独自ヘッダー・フッター');
  ok(!h.includes('<nav id="nav">'), f + ' にコーポレートの NAV がない');
  ok(!h.includes('2026→') && !h.includes('2026 →'), f + ' に期間表示がない');
}
const sl = rd('starlight/index.html');
keys.forEach((k) => ok(sl.includes(`href="../starlight/${k}.html"`), `starlight/index → ${k}.html`));
ok(sl.includes('MB STARLIGHT') && sl.includes('調べものはこちら'), 'starlight/index に看板とプル型');
const slots = (f) => (rd(f).match(/class="sl-slot"/g) || []).length;
ok(slots('starlight/hikaru.html') === 10, 'hikaru は 01〜10 の枠');
['talk', 'naka', 'food'].forEach((k) => ok(slots(`starlight/${k}.html`) === 3, `${k} は3枠`));
ok(rd('starlight/naka.html').includes('山梨に来た人') && rd('starlight/naka.html').includes('山梨の外で働く人'), 'naka に2シリーズ');
ok(rd('starlight/ai-it.html').includes('href="../blog/pc-trouble.html"'), 'ai-it → blog/pc-trouble');
ok(rd('starlight/ai-it.html').includes('href="../sites/growth-lab/index.html"'), 'ai-it → Growth Lab');
ok(rd('starlight/toolbox.html').includes('href="../blog/print-cost-check.html"'), 'toolbox → blog/print-cost-check');
ok(!rd('starlight/toolbox.html').includes('href="../blog/pc-trouble.html"'), 'pc-trouble は toolbox にない');
ok(rd('starlight/naka.html').includes('sites/recruit/'), 'naka の入口は採用の応募');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'sites' ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const bad = walk('.').filter((f) => /story\/corner-|starlight\/(people|tips|customers|yamanashi|newsletter)\.html/.test(readFileSync(f, 'utf8')));
ok(!bad.length, '古いコーナーへの参照が残っている: ' + bad.slice(0, 3).join(', '));
const sm = rd('sitemap.xml');
ok((sm.match(/starlight\/[a-z-]+\.html/g) || []).length === 7, 'sitemap に starlight 7ページ');
// MB STORY は社内報のみ
ok(!rd('story/index.html').includes('corner-'), 'story/index.html に corner- が残っている');
ok(!rd('story/202608-pickup-amamiya.html').includes('starlight/'), '社内報の記事から STARLIGHT のコーナーに飛ばない');
// 次に読む（同じ連載）
const pc = rd('blog/pc-trouble.html');
const pcn = (pc.split('class="soft nextreads"')[1] || '').split('</section>')[0];
ok(pcn.includes('href="../blog/') && !pcn.includes('blog/pc-trouble.html'), 'pc-trouble の次に読むに自身がない');
ok(pcn.includes('href="../starlight/ai-it.html"'), 'pc-trouble 次に読む → ../starlight/ai-it.html');
const pr = rd('blog/print-cost-check.html');
ok(((pr.split('class="soft nextreads"')[1] || '').split('</section>')[0]).includes('href="../starlight/toolbox.html"'), 'print-cost-check 次に読む → toolbox');
ok((pc.match(/class="post-cta"/g) || []).length === 1, 'blog の相談 CTA は1つ');
ok(!pc.includes('NEXTREADS'), '目印が残っていない');
// NAV（上部メニューに STARLIGHT を入れない。MB STORY はお知らせのサブメニュー）、フッターにリンク
for (const f of ['index.html', 'recruit.html', 'service.html', 'news.html', 'solutions/no-inquiry.html', 'blog/pc-trouble.html']) {
  const h = rd(f).split('</header>')[0];
  const nav = (h.split('<nav id="nav">')[1] || '').split('</nav>')[0];
  ok(nav && !nav.includes('starlight/'), f + ' の NAV に starlight がない');
  ok((nav.match(/story\/index\.html/g) || []).length === 1, f + ' の NAV に story/index.html が1つ（サブメニュー）');
  ok(/<footer>[\s\S]*href="(\.\.\/)?starlight\/index\.html"/.test(rd(f)), f + ' のフッターに starlight/index.html');
}
// 帯
const band = (f) => (rd(f).split('story-band')[1] || '').split('</section>')[0];
const idx = rd('index.html'); const ixn = band('index.html');
ok(ixn.includes('class="mg-sl rv" href="starlight/index.html"') && ixn.includes('class="mg-ms rv" href="mbstory/index.html"'), 'index に MB STARLIGHT と MB STORY の入口');
ok(!idx.includes('class="sl-bn"'), 'index の旧バナーは入口に置き換え');
ok(!idx.includes('<!--STORY:'), 'index に目印が残っていない');
ok(band('recruit.html').includes('href="starlight/naka.html"'), 'recruit → starlight/naka.html');
const sv = band('service.html');
ok(sv.includes('href="starlight/toolbox.html"') || sv.includes('href="starlight/ai-it.html"'), 'service → ai-it か toolbox');
const sn = band('solutions/no-inquiry.html');
ok(sn.includes('href="../starlight/ai-it.html"'), 'solutions/no-inquiry → ../starlight/ai-it.html');
ok(band('solutions/paper-cost.html').includes('href="../starlight/toolbox.html"'), 'solutions/paper-cost → toolbox');
// 課題解決のストーリー版（story があるページだけ）
const ni = rd('solutions/no-inquiry.html');
ok((ni.match(/class="st2-ch/g) || []).length >= 5, 'no-inquiry にストーリーの章が5つ以上');
ok(ni.includes('st2-ba') && ni.includes('st2-say'), 'no-inquiry に Before/After と吹き出し');
ok(ni.includes('よくあるご相談をもとにした例'), 'no-inquiry に架空の例である注記');
ok(ni.includes('class="pain"') && ni.includes('class="flow"') && ni.includes('解決に使える商品・サービス'), 'no-inquiry に既存の課題・解決策・商品が残る');
ok(ni.indexOf('st2-ch') < ni.indexOf('class="pain"'), 'no-inquiry はストーリーが先');
ok(rd('solutions/paper-cost.html').includes('st2-'), 'paper-cost もストーリー版');
ok(rd('solutions/air-quality.html').includes('メディアブレインの担当'), 'air-quality に MB 担当ラベル');
ok(!readdirSync('solutions').some((f) => rd('solutions/' + f).includes('story/crop/')), 'solutions に社員写真(story/crop)がない');
// ストック写真（ぱくたそ）: 使うページには架空の例の注記がある
const stk = readdirSync('solutions').filter((f) => rd('solutions/' + f).includes('assets/stock/'));
ok(stk.length === 15, 'ストック写真を使う solutions ページが15: ' + stk.length);
stk.forEach((f) => ok(rd('solutions/' + f).includes('よくあるご相談をもとにした例'), f + ' にストーリーの注記'));
stk.forEach((f) => ok(!/assets\/stock\/original\//.test(rd('solutions/' + f)), f + ' は縮小版を使う'));
const pl = rd('products.html');
ok((pl.match(/href="products\/[a-z0-9-]+\.html"/g) || []).length === 13, 'products.html に products/ リンク13件');
ok(rd('service.html').includes('href="products.html"'), 'service → products.html');
ok(rd('solutions.html').includes('href="products.html"'), 'solutions → products.html');
ok(rd('solutions/hiring.html').includes('採用の進め方を相談する'), 'hiring の ctaLabel');
ok(rd('solutions/management.html').includes('経営の悩みを相談する'), 'management の ctaLabel');
ok(rd('solutions/inner-branding.html').includes('インナーブランディングを相談する'), 'inner-branding の ctaLabel');
ok(rd('sitemap.xml').includes('products.html'), 'sitemap に products.html');
if (fail) process.exit(1);
console.log('test-story: OK');
