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

## サーバーPC（192.168.12.212）で社内にミラーする
社内のほかのPCから `http://192.168.12.212:4403/` で、GitHub の `homepage-menu5` の最新版を見られるようにします（1分ごとに取り込み、開いている画面も読み直す）。
1. サーバーPCに Node.js LTS と Git for Windows を入れる
2. `server/install-212.bat` をサーバーPCに置いてダブルクリック（管理者としてではなく、ふつうに）
   - `C:NEW-HOMEPAGE` に `homepage-menu5` を取ってくる（GitHub のサインインを求められたら、このリポジトリを読めるアカウントで）
   - 4403番で前から動いているサーバー（`C:mb-serverhomepage` を手で入れ替えていたもの）を止め、その自動起動を外す（スタートアップは `serverold-startup` へ移すだけ、タスクは無効にするだけ）
   - ログイン時に `serverstart.bat` が最小化で立ち上がるようにし、いま立ち上げる
   - `serve.mjs` 自体が変わったら自動で立ち上げ直す
- ほかのPCから開けないときは `C:NEW-HOMEPAGEserversetup.bat` を「管理者として実行」（4403番をファイアウォールで開ける）
- サーバーPCはログインしたままにし、そのフォルダでは編集しない（編集があると取り込みが止まる）
- `.git`・`server/`・`_inbox` などは LAN に出さない

## 方針メモ
- コーポレートカラー: #DB1D16（現行ブランドビジョンページの赤）。
- GROWTH PLUS+ に関する表示は、LP（media-b.com/growth/）のテイスト（クリーム・焦げ茶・#CE3C2C・角丸8px）を変えない。
