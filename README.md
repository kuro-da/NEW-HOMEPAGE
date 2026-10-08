# メディアブレイン 自社HP

静的サイト。`build.mjs` が全HTMLを生成します（Node.js 18+）。

## 他の端末で作業するとき
```bash
git clone <このリポジトリ>
cd <リポジトリ名>
node build.mjs          # index.html ほか全ページを生成
node serve.mjs 4402     # 確認用サーバー（http://localhost:4402/）
```
- 内容（文言・構成）の編集は `build.mjs`、見た目は `style.css` / `e1000.css`、動きは `app.js`。
- 写真・ロゴは `assets/`（現行 media-b.com から取得したもの。社員写真を含むため、リポジトリは非公開のままにしてください）。
- 主要ページ: `index.html`（TOP）／`e1000.html`（アントレプレナーシップ1000）／`service.html`／`vision.html` ほか。
- `lab.html` は文字見本（参考。サイト内リンクなし）。

## 方針メモ
- コーポレートカラー: #DB1D16（現行ブランドビジョンページの赤）。
- GROWTH PLUS+ に関する表示は、LP（media-b.com/growth/）のテイスト（クリーム・焦げ茶・#CE3C2C・角丸8px）を変えない。
