# Growth Lab 流入リンク一覧（入口ごとの URL）

入口は **Instagram／Google（検索・マップ）／ご紹介・営業** の3本。
ドメインとパスは公開前のため仮: `https://www.media-b.com/growth-lab/` 【要確認】

| 入口 | 置く場所 | URL |
|---|---|---|
| Instagram | プロフィールのリンク | `https://www.media-b.com/growth-lab/?utm_source=instagram&utm_medium=social&utm_campaign=profile` |
| Instagram | 投稿（キャプション・リンクスタンプ） | `https://www.media-b.com/growth-lab/?utm_source=instagram&utm_medium=social&utm_campaign=post` |
| Instagram | ストーリーズのリンクスタンプ | `https://www.media-b.com/growth-lab/?utm_source=instagram&utm_medium=social&utm_campaign=story` |
| Google | Googleビジネスプロフィールのウェブサイト欄 | `https://www.media-b.com/growth-lab/?utm_source=google&utm_medium=gbp&utm_campaign=profile` |
| Google | Googleビジネスプロフィールの投稿のボタン | `https://www.media-b.com/growth-lab/?utm_source=google&utm_medium=gbp&utm_campaign=post` |
| ご紹介・営業 | 営業資料の QR | `https://www.media-b.com/growth-lab/?utm_source=sales&utm_medium=qr&utm_campaign=shiryo#apply` |
| ご紹介・営業 | 名刺の QR | `https://www.media-b.com/growth-lab/?utm_source=sales&utm_medium=qr&utm_campaign=meishi#apply` |

- Google の通常の検索（広告・UTM なし）から来た人は、UTM が付かない。GA4 の参照元（google / organic）で数える。
- 投稿ごとに分けたいときは `utm_campaign` を `post-2611` のように変える（英数字とハイフンだけ）。

## ページ側のしくみ（sites/growth-lab/index.html・v2/index.html）
- `utm_source`・`utm_medium`・`utm_campaign` を読み、`sessionStorage`（キー `gl_utm`）に保存。同じタブでページを移っても残る。
- フォームの hidden 項目で送信内容（メール）に入る。dataLayer の `form_submit` に `source`（= utm_source）が付く。
- 「どこで知りましたか」（任意）は UTM に合わせて最初から選ぶ:
  - `instagram` / `ig` → Instagram
  - `google` / `gbp`、または medium が `gbp` → Googleの検索・マップ
  - `sales` / `referral` / `meishi`、または medium が `qr` / `referral` / `sales` → ご紹介・弊社スタッフから
- `utm_source=instagram`、または UTM がなくリファラーが instagram.com のときは、ファーストビューの見出し・リードとボタン（ヘッダー・FV・スマホ下部）の文言を Instagram 向けに変える。そのほかの来訪者には通常の文言を出す。
