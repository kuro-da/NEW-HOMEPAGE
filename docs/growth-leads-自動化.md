# GROWTH PLUS+ 問い合わせの自動化（2026-11-07）

専用ページ（sites/growth/index.html のフォーム `growth-form`）から来た問い合わせに、見込み度 A/B/C を付け、記録し、ステップメールで「デモ・相談」まで育てる仕組み。外部サービスは使わない（PHP の mail() のみ）。**まだ公開していない。公開は黒田さんの「公開してよい」の後。**

## ファイル

| ファイル | 置き場所 | 役割 |
|---|---|---|
| `form.php` | GROWTH PLUS+ サイトの直下 | 既存の受付。site=growth のときだけ下の処理を呼ぶ（他サイトは変化なし） |
| `growth-leads.php` | form.php と同じ場所 | 設定値・スコア・記録・メール本文（1〜5通目）・送信予定の判定 |
| `growth-step.php` | 同じ場所 | 2〜5通目の送信。cron で1日1回。ブラウザからは動かない |
| `growth-stop.php` | 同じ場所 | 配信停止ページ（メール末尾のリンク先。ボタンを押すと停止） |
| `tools/growth-leads.mjs` | 社内PC | 記録 → kintone/Excel 用 CSV、週次集計、送信予定の確認 |
| `tools/test-data/` | 社内PC | 架空データとテスト（`node tools/test-data/growth-leads.test.mjs`） |

## 流れ

1. フォーム送信 → `form.php` が見込み度を計算し、社内メールの件名を `【A】【GROWTH PLUS+ 資料請求・デモ】山田 太郎 様（…）` にする。本文の最後に点数と理由・目安の対応を書く。
2. 記録を `leads.jsonl` に1行追加（配信停止用トークン付き）。
3. 申込者への自動返信:
   - 資料請求・組織診断・その他 → ステップメール1通目（資料PDFのURL・属人化チェックのURL・配信停止リンク）
   - デモ・相談・お試し → これまでどおりの「受け付けました」メール（担当が直接連絡）
4. 毎日 cron の `growth-step.php` が、申込から 3/7/14/21 日後に 2〜5通目を送る。

## 見込み度（`growth-leads.php` の `gl_score()`）

合計 0〜6 点。4点以上 A、2〜3点 B、0〜1点 C。

| 項目 | 2点 | 1点 | 0点 |
|---|---|---|---|
| 種類 | デモ・相談／お試し | 資料請求／組織診断 | その他・未選択 |
| 営業人数 | 5〜10人／11〜30人 | 31人以上 | 1〜4人・未選択 |
| 属人化チェック「はい」 | 7以上 | 4〜6 | 3以下・未実施 |

Node 版 `tools/growth-leads.mjs` の `score()` も同じ。ルールを変えるときは両方直してテストを流す。

## ステップメールの送り方（`gl_plan()`）

- 対象: 資料請求・組織診断・その他（`GL_STEP_KINDS`）。メールアドレス単位で、最新の申込から日数を数える
- 送らない: デモ・相談／お試しを一度でも申し込んだアドレス、配信停止したアドレス、送信済みのステップ
- 見込み A、または属人化チェック「はい」7以上の人は 2通目（属人化の説明）を飛ばす
- 1回の実行で1人に送るのは1通まで（cron が止まっていた日があっても、まとめて何通も届かない）
- 本文は `reports/GROWTH_PLUS_ステップメール_2026-11-07.md` を `gl_step_mail()` に写したもの。下書きを直したらここも直す

## 記録ファイル

保存先は **公開フォルダの外**。既定は `growth-leads.php` の1つ上の `growth-leads-data/`（例: 公開フォルダが `/home/xxx/public_html/` なら `/home/xxx/growth-leads-data/`）。環境変数 `GROWTH_LEADS_DIR` で変えられる。書き込めないときは記録せずメールだけ送る（PHP の error_log に残る）。

- `leads.jsonl` … 申込1件=1行（受付番号・日時・種類・会社名・氏名・メール・電話・人数・ご相談内容・チェック結果・見込み度・理由・入口・トークン）
- `events.jsonl` … 送信済み `{"type":"sent","email":..,"step":2}` と停止 `{"type":"stop","token":..}`

どちらも追記のみ。個人情報なので、社内PCへ持ってくるときは SFTP 等で取り、社外に出さない。

入口は、専用ページのURLに付けた `?utm_source=xxx` か `?ref=xxx`（なければ `direct`）。紹介・勉強会で配るURLに付けておくと週次集計で分かれる（`referral`/`ref`/`shokai` → 紹介、`seminar`/`benkyokai` → 勉強会、ほか → Web。`tools/growth-leads.mjs` の `ENTRY_GROUP`）。

## 設置手順（公開の許可が出てから）

1. `form.php`・`growth-leads.php`・`growth-step.php`・`growth-stop.php` を GROWTH PLUS+ サイトの直下に置く（`doc/growth-plus-3min.pdf` も公開されていること）
2. 公開フォルダの外に `growth-leads-data/` を作る（パーミッション 700、PHP から書き込めること）
3. `growth-leads.php` 冒頭の設定値を決める（下の表）
4. サーバーで `php growth-step.php --dry-run` を実行し、エラーが出ないこと・予定が正しいことを確認
5. 自分のアドレスで1件申し込み、社内メールの【A/B/C】・1通目・記録・停止リンクを確認
6. cron を登録

cron の例（毎朝9時。PHP のパスはサーバーに合わせる）:

```
0 9 * * * cd /home/xxx/public_html/growth && /usr/bin/php growth-step.php >> /home/xxx/growth-leads-data/step.log 2>&1
```

予定だけ見る: `php growth-step.php --dry-run`（日付を変えて試す: `--today=2026-11-20`）

## 設定値（`growth-leads.php` 冒頭）

| 名前 | 既定 | 内容 |
|---|---|---|
| `GROWTH_LEADS_DIR`（環境変数） | `../growth-leads-data` | 記録の保存先。公開フォルダの外 |
| `GL_FROM` / `GL_FROM_NAME` | info@media-b.com / 株式会社メディアブレイン GROWTH PLUS+ 担当 | 差出人 |
| `GL_PAGE_URL` | 空（送信元ページから自動） | 専用ページURL。末尾 `/` |
| `GL_DOC_URL` | 空（専用ページURL + `doc/growth-plus-3min.pdf`） | 資料PDF |
| `GL_STOP_URL` | 空（専用ページURL + `growth-stop.php`） | 配信停止ページ |
| `GL_STEP_KINDS` | 資料請求・組織診断・その他 | ステップメールの対象 |
| `GL_STEP_DAYS` | 2→3日, 3→7日, 4→14日, 5→21日 | 送る日 |

## 社内PCでの使い方

```
node tools/growth-leads.mjs csv    leads.jsonl --events events.jsonl --out growth-leads.csv
node tools/growth-leads.mjs weekly leads.jsonl --out growth-weekly.csv
node tools/growth-leads.mjs plan   leads.jsonl --events events.jsonl --today 2026-11-20
```

- `csv` … kintone／Excel 用（UTF-8 BOM 付き）。見込み度・理由・送信済みステップ・配信停止も入る
- `weekly` … 月曜始まりの週ごと。列は `reports/GROWTH_PLUS_週次指標シート.csv` と同じ順で、数えられる列（資料請求・属人化チェック経由の申込・デモ・相談・うち紹介/Web/勉強会経由）だけ埋める。後ろに（自動）お試し・組織診断・その他・見込みA/B/C・入口別を足す。「デモ・相談」はデモ・相談＋お試しの合計、「うち〜経由」はその内訳
- テスト: `node tools/test-data/growth-leads.test.mjs`

PHP がPCにないため、PHP は構文を目で確認し、同じ判定を Node で書いてテストした（2026-11-07 全項目OK）。公開前にサーバーで手順4・5を必ず行う。

## 公開前に黒田さんが決めること

1. GROWTH PLUS+ 専用ページの公開URL（`GL_PAGE_URL`）と、記録の保存先（公開フォルダの外に作れるか）
2. サーバーで cron と PHP CLI が使えるか（使えなければ 2〜5通目は手動か別の方法）
3. ステップメールの対象に「組織診断」「その他」を入れてよいか（今は入れている）
4. 見込み度の基準（点数・A/B/C の境目）と、A のときの対応（誰が何日以内に連絡するか）
5. 差出人名・送信元アドレス（info@media-b.com のままでよいか、迷惑メール対策の SPF/DKIM 設定）
6. 個人情報の扱い: プライバシーポリシーに「ご案内メールの送付」と記録の保存期間を書くか
7. 2通目に資料PDFのリンクを足した（下書きの「資料の4ページ」に合わせて）。よいか
