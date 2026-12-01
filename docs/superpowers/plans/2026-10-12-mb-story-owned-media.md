# MB STORY 統合オウンドメディア Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** MB STORY を5コーナー構成の統合オウンドメディアにし、HP内の露出を増やす。

**Architecture:** すべて `build.mjs` の生成ロジックで行う。コーナーの定義(どの記事がどのコーナーか)は build.mjs の story ブロック(1188行付近〜)に定数 `CORNERS` として置き、記事の URL は変えない。HP 側(index・recruit・service・solutions・NAV)は、story ブロックの外からも使えるよう、コーナー別の記事リストを関数 `storyCards(cornerKey, n)` で返す。

**Tech Stack:** Node.js(ESM)の静的生成 `build.mjs`、データ `data/*.mjs`、`style.css`(手書き)。テストは `test-story.mjs`(生成HTMLへの assert)+ `check.mjs`。

**Spec:** `docs/superpowers/specs/2026-10-12-mb-story-owned-media-design.md`

## Global Constraints
- CLAUDE.md の絶対ルールとデザイン・表現を守る。vision.html は変更しない。
- コーポレートカラー #DB1D16。story/ は今の MB STORY のテイスト(sx- クラス)に合わせる。
- 記事の URL(story/*.html, blog/*.html, works/*.html, jindo/*.html)は変えない。リダイレクト表は変えない。
- 新しい記事・数字・実績を作らない。文言は既存記事のタイトル・リードを使う。コーナー紹介文だけ新規(1〜2文、大げさな表現なし)。
- 生成物は build.mjs から作る。`node build.mjs` → `node check.mjs` で参照切れ0・href="#" 0・禁止表現0。
- git commit/push は総監督だけ(実装エージェントはしない)。

## コーナー定義(確定値)
| key | 名前 | EN | 一覧ページ | 中身 |
|---|---|---|---|---|
| people | はたらく人 | PEOPLE | story/corner-people.html | 社内報記事のうち cat が「社員紹介」「受賞報告」 |
| newsletter | 社内報 | NEWSLETTER | story/corner-newsletter.html | 各号(issue-*)のバックナンバー |
| tips | お役立ち | TIPS | story/corner-tips.html | blog.mjs の draft でない記事(7本)→ blog/<slug>.html |
| customers | お客様の挑戦 | CUSTOMERS | story/corner-customers.html | works.mjs の cases(11件)→ works/<slug>.html |
| yamanashi | 山梨で働く・暮らす | YAMANASHI | story/corner-yamanashi.html | 社内報記事の slug: 202608-budou-season, 202608-kitchencar-hanabi, 202602-kitchencar-toukaichi, 202605-agriyell, 202511-kiwi, 202512-marimo-cafe, 202603-senyo-yoru, 202602-marimo-tv(判読不可で除外されたものは自動で外れる) |

代表のブログ「人道」は、MB STORY トップのコーナー入口の横に「代表のことば 人道 →」のリンクとして置く(コーナーにはしない)。

## Review Focus
1. story/ 配下のページから blog/・works/ へのリンクの相対パス(spage は `../` を付ける変換をする)— 参照切れが出ないこと。
2. 1つの記事が people と yamanashi の両方に入る場合 — 両方の一覧に出てよい。「次に読む」は自分自身を出さない。
3. 390px でコーナー入口(5つ+人道)が横にはみ出さないこと。
4. NAV に MB STORY を足して、PC のヘッダーが1行に収まること(1280px)。
5. コーナーの記事が0本になった場合 — そのコーナーの入口・一覧は出さない(空ページを作らない)。

---

### Task 1: コーナー定義・一覧ページ・トップの入口

**Files:**
- Modify: `build.mjs`(story ブロック 1188〜1290行付近)
- Modify: `style.css`(sx- の末尾にコーナー入口のスタイル)
- Create: `test-story.mjs`

**Interfaces:**
- Produces: story ブロック内の `CORNERS`(配列 `{ key, name, en, desc, items }`、items は `{ href, title, eye, label }`。href はサイトルートからの相対パス例 `blog/pc-trouble.html`)。ブロックの外で使えるよう、story ブロックより前で `let STORY_CORNERS = []` を宣言し、ブロック内で代入する。

- [ ] **Step 1: test-story.mjs を書く**(生成HTMLを読み assert。失敗時は exit 1)
  - 5つの `story/corner-<key>.html` が存在する
  - `story/corner-tips.html` に `href="../blog/pc-trouble.html"` を含む
  - `story/corner-customers.html` に `href="../works/fortis.html"` を含む
  - `story/corner-yamanashi.html` に `href="202608-budou-season.html"` を含む
  - `story/index.html` に5コーナーすべての `corner-<key>.html` へのリンクと `../jindo.html` を含む
  - `sitemap.xml` に `story/corner-people.html` を含む
- [ ] **Step 2: `node build.mjs && node test-story.mjs` → FAIL(corner ページなし)を確認**
- [ ] **Step 3: 実装** — `CORNERS` を上の確定値で作り、`spage('story/corner-<key>.html', ...)` で一覧を生成(sx-ph の見出し+ sx-card と同じ見た目のカード。tips/customers は外部ディレクトリへのリンク)。トップの CATEGORY セクションの前に `sec('CORNER', 'コーナーから読む', ...)` を追加。sxHead の nav をコーナー5つ+バックナンバーに変える。items が0のコーナーは出さない。
- [ ] **Step 4: `node build.mjs && node test-story.mjs && node check.mjs` → PASS・参照切れ0**
- [ ] **Step 5: 390/1280px で story/index.html と corner ページを確認(横はみ出しなし)**

### Task 2: 記事の最後に「次に読む」

**Files:**
- Modify: `build.mjs`(story 記事ページ 1272行付近、blog 記事 1048行付近、works 記事 551行付近)
- Modify: `test-story.mjs`

**Interfaces:**
- Consumes: Task 1 の `STORY_CORNERS`
- Produces: `nextReads(href, n = 3)` — href を含むコーナーの別の記事を最大 n 件返す(自分自身は除く)

- [ ] **Step 1: test 追加** — `story/202608-pickup-amamiya.html` に「次に読む」と、自分以外の people 記事へのリンクがある。`blog/pc-trouble.html` に「次に読む」があり `blog/pc-trouble.html` 自身へのリンクがその中にない。
- [ ] **Step 2: FAIL を確認**
- [ ] **Step 3: 実装** — 記事本文の後(pnav の前)に「次に読む」3件のカードと「<コーナー名>の記事一覧 →」リンク。blog・works 側はコーポレートの見た目のままで、ブロック見出しに「MB STORY」を添える。
- [ ] **Step 4: build → test → check で PASS**

### Task 3: HP内の露出

**Files:**
- Modify: `build.mjs`(NAV 18〜25行、index 838行〜、recruit 696行〜、service 490行〜、solutions 記事 1065行〜)
- Modify: `style.css`(必要なら帯のスタイル)
- Modify: `test-story.mjs`

**Interfaces:**
- Consumes: `STORY_CORNERS`、`nextReads`
- Produces: `storyCards(key, n)` — コーナー key の先頭 n 件のカード HTML(コーポレート側の見た目)。key 省略時は社内報記事の新しい順。

- [ ] **Step 1: test 追加** — index.html に `story/index.html` へのリンクと MB STORY の記事リンクが6件以上。全コーポレートページのヘッダー NAV に `story/index.html` がトップレベルで1つ。recruit.html に `story/corner-people.html`。service.html と `solutions/no-inquiry.html` に `story/corner-customers.html` か `story/corner-tips.html`。
- [ ] **Step 2: FAIL を確認**
- [ ] **Step 3: 実装** — NAV のトップレベルに `['story/index.html', 'MB STORY', []]` を「お知らせ」の前に追加(お知らせのサブメニューからは外す)。index に最新6本の帯(既存のお知らせセクションの近く)。recruit の既存 MB STORY セクション(708行)を people コーナーの3本+一覧リンクに拡張。service と solutions 記事の末尾に tips/customers の関連2〜3本。
- [ ] **Step 4: build → test → check で PASS**
- [ ] **Step 5: 360/390/768/1280px で index・recruit・service とヘッダーを確認(ヘッダーが1行・横はみ出しなし)**

### Task 4: 仕上げ(総監督)
- [ ] intent.md の G 行に「MB STORY を5コーナーの統合オウンドメディアに(10/12)」を追記、reports に短い報告
- [ ] commit・push
