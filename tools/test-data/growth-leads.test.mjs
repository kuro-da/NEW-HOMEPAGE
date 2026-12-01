// tools/growth-leads.mjs のテスト（架空データのみ・送信なし）: node tools/test-data/growth-leads.test.mjs
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { score, checkYes, stepPlan, readJsonl, leadsCsv, weekly } from '../growth-leads.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const leads = readJsonl(dir + 'growth-leads.jsonl');
const events = readJsonl(dir + 'growth-events.jsonl');

// スコア（growth-leads.php の gl_score と同じ基準）
assert.equal(checkYes('はい 8/10（属人化が進んでいます）'), 8);
assert.equal(checkYes(''), null);
assert.deepEqual(score('デモ・相談', '5〜10人', ''), { score: 'A', points: 4, yes: null });
assert.equal(score('お試し', '1〜4人', '').score, 'B');
assert.equal(score('資料請求', '11〜30人', 'はい 7/10（…）').score, 'A');
assert.equal(score('資料請求', '5〜10人', '').score, 'B');
assert.equal(score('資料請求', '1〜4人', 'はい 3/10（…）').score, 'C');
assert.equal(score('組織診断', '31人以上', 'はい 5/10（…）').score, 'B');
assert.equal(score('その他', '', '').score, 'C');
assert.equal(score('デモ・相談', '11〜30人', 'はい 9/10').points, 6);

// ステップメールの予定（2026-11-07 時点）
const plan = stepPlan(leads, events, '2026-11-07').map((p) => `${p.lead.id}:${p.step}`).sort();
assert.deepEqual(plan, [
  '261020-AAAA1:3', // A（はい8）→ 2通目を飛ばして 3通目
  '261020-AAAA2:3', // 2通目は送信済み → 3通目
  '261028-AAAA5:2', // 組織診断 10日目 → 2通目
  // AAAA3 デモ・相談、AAAA4 は後でお試しを申込（大文字メールでも同じ人）、AAAA7 は配信停止 → 送らない
]);
assert.equal(stepPlan(leads, events, '2026-10-22').length, 0); // まだ3日たっていない
// 1回で1人1通まで。送った記録を足すと次の日は次のステップ
const after = [...events, { type: 'sent', email: 'taro@example.com', step: 3 }];
assert.equal(stepPlan(leads, after, '2026-11-08').find((p) => p.lead.id === '261020-AAAA1').step, 4);
assert.equal(stepPlan(leads, [...after, { type: 'sent', email: 'taro@example.com', step: 4 }, { type: 'sent', email: 'taro@example.com', step: 5 }], '2026-12-31').find((p) => p.lead.id === '261020-AAAA1'), undefined);

// CSV（BOM 付き）と週次集計
const csv = leadsCsv(leads, events);
assert.ok(csv.startsWith('﻿受付番号,'));
assert.ok(csv.includes('停止'));
const wk = weekly(leads).replace('﻿', '').trim().split('\r\n');
assert.equal(wk.length, 4); // 見出し + 3週（10/19, 10/26, 11/2）
assert.ok(wk[0].startsWith('週（月曜日）,紹介した社数,反応A'));
const w1 = wk[1].split(',');
assert.equal(w1[0], '2026-10-19');
assert.equal(w1[6], '2'); // 資料請求
assert.equal(w1[7], '1'); // 属人化チェック経由
assert.equal(w1[8], '1'); // デモ・相談
assert.equal(w1[9], '1'); // うち紹介経由
console.log('OK: growth-leads のテストはすべて通りました');
