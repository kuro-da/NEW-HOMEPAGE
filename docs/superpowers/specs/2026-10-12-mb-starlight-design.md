# MB STARLIGHT(統合オウンドメディア)設計書 — 2026-10-12 黒田さん承認

前の設計書 `2026-10-12-mb-story-owned-media-design.md` を置き換える(MB STORY を傘にする案 → 傘は MB STARLIGHT、MB STORY は社内報に戻す)。

## 決定事項
- 統合オウンドメディアの名前は「MB STARLIGHT」(Muse の曲名から。一人ひとりが光る、の意味)。場所は `starlight/`。
- MB STORY は社内報だけの独立メディアに戻す。
- コーナーは5つ(中身の割り当ては前の設計と同じ): はたらく人 / お役立ち / お客様の挑戦 / 山梨で働く・暮らす / 社内報(MB STORY の各号と MB STORY トップへつなぐ)。代表のブログ「人道」への入口も置く。
- 記事の URL(story/・blog/・works/・jindo/)は変えない。

## ページ
- `starlight/index.html`: FV(夜空の黒に光の点。タイトル MB STARLIGHT)、コーナー入口5つ+人道、最新記事、コーナーごとの帯。
- `starlight/{people,tips,customers,yamanashi,newsletter}.html`: コーナー一覧。
- 見た目: コーポレートの赤 #DB1D16 が主役。MB STORY(sx-)とは別のクラス接頭辞。コーポレートの共通ヘッダー・フッターを使う(サイト内回遊と問い合わせ導線のため)。

## MB STORY の戻し
- story/index.html のコーナー入口、sxHead のコーナーナビを外し、元のカテゴリ+バックナンバーに戻す。
- `story/corner-*.html` 5ファイルは削除(黒田さん許可済み 2026-10-12)。sitemap から外す。
- story 記事の「次に読む」は残す(同じ社内報のカテゴリ、または MB STARLIGHT のコーナー。見出しは MB STARLIGHT へのリンクを添える)。

## HP内の導線
- 上部メニューの最上位を「MB STARLIGHT」(starlight/index.html)に。MB STORY は「お知らせ」のサブメニューに戻す。
- トップ・採用・サービス・課題解決の帯と、blog/works の「次に読む」の一覧リンクを starlight/ に向ける。帯の一覧リンクは1つにする(前回の軽微指摘)。

## 完了の確認
- build → test-story → check で参照切れ0・href="#" 0・禁止表現0。story/corner-* が存在しない。
- 360/390/768/1280px で横はみ出しなし、PCヘッダー1行。sitemap に starlight/ の6ページ。
