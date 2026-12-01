# MB STARLIGHT Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 統合オウンドメディアを `starlight/`(MB STARLIGHT)に移し、MB STORY を社内報だけに戻す。

**Architecture:** build.mjs の story ブロックにある `CORNERS` / `STORY_CORNERS` の計算を、story ブロックの直後に新設する starlight ブロックへ移す(名前は `SL_CORNERS`、shape は同じ `{ key, name, en, desc, items: [{ href, title, eye, label }] }`)。HP側の目印(`<!--STORY:...-->`)と `<!--NEXTREADS:...-->` の後処理は残し、リンク先だけ starlight/ に変える。starlight ページはコーポレートの page() で生成する。

**Spec:** `docs/superpowers/specs/2026-10-12-mb-starlight-design.md`

## Global Constraints
- CLAUDE.md の絶対ルールとデザイン・表現を守る。vision.html の固有の文言・構成は変えない。#DB1D16 が主役。大げさ・古風な表現なし、新しい数字なし。
- 記事の URL は変えない。生成物は build.mjs から。git commit/push は総監督だけ。
- コーナー key と一覧ページ: people / tips / customers / yamanashi / newsletter → `starlight/<key>.html`。コーナーの中身は今の CORNERS と同じ。
- 削除してよいのは `story/corner-{people,newsletter,tips,customers,yamanashi}.html` の5ファイルだけ(黒田さん許可済み)。

## Review Focus
1. starlight/ から ../story/・../blog/・../works/・../jindo.html への相対パス。
2. story/ 配下にコーナーへの参照が残っていない(story/corner- の文字列が全HTMLで0)。
3. 390px で starlight/index.html の FV・コーナー入口がはみ出さない。
4. NAV: 最上位に starlight/index.html が1つ、story/index.html はお知らせのサブメニューに1つ。
5. build を2回実行して結果が同じ(目印の残りなし)。

---

### Task 1: MB STARLIGHT の新設と MB STORY の戻し

**Files:** Modify `build.mjs`(story ブロック 1203〜1350行付近、NAV 18〜25行)、`style.css`(sl- 接頭辞)、`test-story.mjs`。Delete `story/corner-*.html`(5ファイル)。

- [ ] **Step 1: test-story.mjs を書き換え**
  - `starlight/index.html` と `starlight/<key>.html`(5つ)が存在。`story/corner-*.html` は存在しない。
  - `starlight/tips.html` に `href="../blog/pc-trouble.html"`、`starlight/customers.html` に `href="../works/fortis.html"`、`starlight/yamanashi.html` に `href="../story/202608-budou-season.html"`、`starlight/newsletter.html` に `href="../story/index.html"`。
  - `starlight/index.html` に5コーナーのリンクと `../jindo.html`、文字列「MB STARLIGHT」。
  - `story/index.html` に `corner-` を含まない。全HTMLに `story/corner-` を含まない。
  - sitemap に `starlight/index.html` を含み `story/corner-` を含まない。
  - 「次に読む」の既存テスト(amamiya・pc-trouble)は維持。
  - NAV テスト: 最上位に `starlight/index.html` が1つ。`story/index.html` は NAV 内に1つ(サブメニュー)。
  - 帯テスト: index の帯に記事リンク6件以上、一覧リンクは `starlight/` 向き。recruit → `starlight/people.html`、service と solutions/no-inquiry → `starlight/customers.html` か `starlight/tips.html`(solutions は `../starlight/` 付き)。
- [ ] **Step 2: `node build.mjs && node test-story.mjs` → FAIL を確認**
- [ ] **Step 3: 実装** — CORNERS の計算を starlight ブロックへ移し `SL_CORNERS` に。story ブロックはコーナー入口・コーナーナビ・corner ページ生成を外して元に戻す。starlight の6ページを page() で生成(FV は黒地に光の点を CSS で。画像を増やさない)。NAV・帯・次に読むの一覧リンクを starlight/ に。帯の一覧リンクは1つに。`story/corner-*.html` 5ファイルを削除。
- [ ] **Step 4: build → test-story → check で PASS(参照切れ0)。build をもう一度実行して git diff が出ないこと。**
- [ ] **Step 5: 360/390/768/1280px で starlight/index.html・コーナー1つ・index・ヘッダーを確認。**

### Task 2: 仕上げ(総監督)
- [ ] decisions.md・intent.md・reports 更新、commit・push。
