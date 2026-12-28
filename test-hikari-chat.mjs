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
