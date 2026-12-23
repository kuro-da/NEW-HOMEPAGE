# WordPress テーマ（本番 www.media-b.com で使用）

テーマ「MediaBrain NEW-HOMEPAGE」のうち、WordPress とつなぐ部分だけを保存しています。`tools/` は自動アップロードの対象外なので、main に push しても本番のテーマには反映されません。

- `mediabrain/` … テーマ本体（v1.3.1）。`site/` には `.htaccess` だけを入れています。
- サーバーの `wp-content/themes/mediabrain/site/` には、リポジトリ直下のページ一式（html・css・js・assets など）を入れます。
- **`sites/` も必ず `site/sites/` に入れてください。** ないと専門サイトと採用エントリーが 404 になります（2026-12-23 に発生）。
- `forms/` は WordPress 用に変えてあります。直下の `send.php`・`form.php` などで上書きしないでください。フォームの送り先は、管理画面の「設定 → メディアブレインHP」で決まります。
