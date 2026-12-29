// テキストのヒカリ（AI）の試験: 下敷きが作れること・受け口に秘密を書いていないこと・画面が AI なしでも動く形のままであること
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { build } from './tools/hikari-kb.mjs';

const kb = build();
for (const head of ['# あなたは「ヒカリ」', '# 業界の動き', '# メディアブレインの要点', '# 課題から探す', '# HPのページ一覧'])
  assert.ok(kb.includes(head), `下敷きに ${head}`);
for (const path of ['products/copy.html', 'ai-dev.html', 'contact.html', 'solutions/paper-cost.html']) assert.ok(kb.includes(path + ' |'), `ページ一覧に ${path}`);
assert.ok(kb.length < 160000, `下敷きが大きすぎる（${kb.length} 文字。毎回の費用と速さに効く）`);
assert.ok(!/sk-ant-|x-api-key: [a-z]/i.test(kb), '下敷きにキーがない');

const php = readFileSync(new URL('hikari-chat.php', import.meta.url), 'utf8');
assert.ok(!/sk-ant-[a-z0-9]/i.test(php), '受け口にキーを書かない');
assert.match(php, /\.mb-hikari\/'/, '設定は公開フォルダの外');
assert.match(php, /HTTP_X_HIKARI'\]\?\?''\)!=='chat'/, '合図の見出しがないと断る');
assert.match(php, /isset\(\$paths\[\$p\]\)/, 'リンクは HP に実在するページだけ');
assert.match(php, /'ttl'=>'1h'/, '下敷きはキャッシュする');

const app = readFileSync(new URL('app.js', import.meta.url), 'utf8');
assert.match(app, /aiOk=false;dl\('hikari_step',\{step:'ai_error'\}\)/, 'AI が答えられないときは選択肢の流れに戻る');
assert.match(app, /if\(AI_URL&&aiOk!==false\)/, '入力した相談はまず AI へ');
assert.match(app, /esc\(j\.reply\)/, 'AI の返事は文字として表示（HTML にしない）');
console.log(`Hikari chat: 下敷き ${kb.length} 文字・受け口・画面 OK`);
// さわりは文字・深い相談は AI・売り込みは AI を使わない（2026-12-29）
const P = eval(app.match(/const PITCH=(\/.*\/);/)[1]);
for (const s of ['御社にSEO対策のご提案をしたいのですが', '弊社サービスのご紹介をさせてください', '求人広告の掲載のご案内', '代理店募集のお知らせ']) assert.ok(P.test(s), `売り込み: ${s}`);
for (const s of ['弊社は製造業で、電気代が高い', '複合機の提案がほしい', '営業の仕組みを作りたい', '代理店として御社の商品を扱いたい']) assert.ok(!P.test(s), `相談: ${s}`);
assert.ok(php.includes(app.match(/const PITCH=\/(.*)\/;/)[1]), '受け口（PHP）の売り込みの目印が画面と同じ');
assert.match(app, /if\(!st\.ai&&shallow\(v\)\)return;/, 'あいさつ・よくある質問・売り込み・窓口は AI の前に振り分ける');
console.log('Hikari chat: 振り分け（さわり・売り込み・AI）OK');
