// 採用サイト（sites/recruit）の既存ページの表記修正・導線修正（冪等）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const DIR = 'C:/Users/kuroda/Desktop/CLAUDE OAK/NEW-HOMEPAGE/sites/recruit';
const log = [];
const edit = (file, fn) => {
  const p = join(DIR, file); const before = readFileSync(p, 'utf8'); const after = fn(before);
  if (after !== before) { writeFileSync(p, after); log.push(file); }
};
const rep = (s, a, b, label) => { if (s.includes(a)) { log.push(`  ${label}`); return s.split(a).join(b); } return s; };

for (const f of readdirSync(DIR).filter((f) => f.endsWith('.html'))) {
  edit(f, (s) => {
    s = rep(s, ', maximum-scale=1.0, user-scalable=0', '', `${f}: viewport`);
    s = rep(s, 'メディブレイン', 'メディアブレイン', `${f}: メディブレイン`);
    s = rep(s, '東証一部上場企業', '上場企業', `${f}: 東証一部`);
    s = rep(s, '午前9時00分～午後18時00分', '9時〜18時', `${f}: 就業時間`);
    s = rep(s, '（試験導入）/td>', '（試験導入）</td>', `${f}: /td>`);
    s = rep(s, 'href="https://mb-recruit.com/employ-discussion/"', 'href="board-discussion.html"', `${f}: 社員座談会リンク`);
    s = rep(s, 'href="employ-discussion.html"', 'href="board-discussion.html"', `${f}: 社員座談会リンク`);
    return s;
  });
}

// トップページ：採用情報のカードを新しい構成へ
edit('index.html', (s) => {
  s = s.replace('<a href="job_offer.html#new-career">', '<a href="job_offer.html#jobs">');
  s = s.replace('<a href="job_offer.html#mid-career">', '<a href="job_offer.html#jobs">');
  s = s.replace(/<a href="job_offer.html">(\s*<img src="assets\/wp-content\/themes\/mb-recruit\/images\/img--recruit_info_03-3.webp")/, '<a href="job_offer.html#internship">$1');
  s = s.replace('images/mv--top-2.webp', 'images/opt/mv--top-2.jpg');
  return s;
});
edit('board-discussion.html', (s) => s.replace('images/board_discussion_asset1.webp', 'images/opt/board_discussion_asset1.jpg'));
edit('company.html', (s) => {
  s = s.replace('images/slogan.jpg', 'images/opt/slogan.jpg');
  // 応募フォームは job_offer.html に一本化
  const a = s.indexOf('<div id="entry">'); const b = s.indexOf('<footer id="footer"');
  if (a > 0 && b > a && s.slice(a, b).includes('<form')) {
    s = s.slice(0, a) + `<div class="rb-entry-cta" id="entry">
<h2>エントリー</h2>
<p>応募は、採用情報ページのエントリーフォームで受け付けています。</p>
<p><a class="rb-btn" href="job_offer.html#entry">エントリーフォームへ</a>　<a class="rb-btn line" href="job_offer.html#jobs">募集中の職種を見る</a></p>
</div>
` + s.slice(b);
    if (!s.includes('assets/rb-recruit.css')) s = s.replace('</head>', '<link rel="stylesheet" href="assets/rb-recruit.css">\n</head>');
  }
  return s;
});
// 重い画像は縮小版（images/opt/*.jpg）に差し替え（元ファイルは残す）
const css = 'assets/wp-content/themes/mb-recruit/style.css';
edit(css, (s) => s
  .replace(/url\(images\/img_member\.jpg\)/g, 'url(images/opt/img_member.jpg)')
  .replace(/url\(images\/main_voices\.jpg\)/g, 'url(images/opt/main_voices.jpg)')
  .replace(/url\(images\/mv_jobinfo_6\.webp\)/g, 'url(images/opt/mv_jobinfo_6.jpg)')
  .replace(/url\(images\/bk--img_03-3\.webp\)/g, 'url(images/opt/bk--img_03-3.jpg)'));
console.log(log.join('\n'));
