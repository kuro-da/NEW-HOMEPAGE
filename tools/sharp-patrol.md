# SHARP 法人向け製品 月末パトロール

2026-12-25 指示: 月に1度（月末）、SHARP の法人向けページを見回り、古くなった機種・新しく出た機種を
自社の SHARP 特設ページ（sharp.html・sharp-*.html・sharp/<機種>.html）に反映する。

## 見るページ（data/sharp.json の各カテゴリの `links` と各機種の `url`）

- 複合機: https://jp.sharp/business/print/
- サイネージ・BIG PAD: https://jp.sharp/business/products/display_list.html ／ https://sharp-displays.jp.sharp/jp/products/index.html
- 防犯カメラ: https://jp.sharp/business/security-camera/lineup/
- 空気清浄機: https://jp.sharp/business/pci/lineup/
- 産業用太陽光: https://jp.sharp/business/solar/lineup/
- UTM: https://smj.jp.sharp/bs/utm/
- POS: https://smj.jp.sharp/bs/pos/lineup.html
- ビジネスフォン: https://jp.sharp/business/event/virtual/

## やること

1. 各一覧ページと、sharp.json にある機種の `url` を開く。
2. 公式の一覧から消えた・「生産終了」「販売終了」になった機種 → その機種の `status` を「旧モデル」に（ページは消さない。一覧の「旧モデル」絞り込みと詳しいページの案内に出る）。
   公式ページ自体がなくなった機種は `status` を「旧モデル」にし、`url` はそのまま残す。
3. 公式に新しく載った法人向け機種 → sharp.json の該当カテゴリの `models` に追加。
   書くのは公式ページにある事実だけ: `id`（カテゴリ接頭辞-型番の小文字）・`name`・`type`・`status`（「現行モデル」）・`catch`・`features`（3〜4件）・`specs`（主な仕様）・`url`・`source`（url と fetched＝確認日）。
   写真は公式の製品写真を `assets/sharp/<id>.webp`（または .png、500KB 以下）に保存して `img` に（写真の使用は 2026-11-28 了承済み）。
4. 仕様・キャッチが公式と変わっていたら直す。価格は書かない。スマートフォン・パソコンなど時期で変わる商品は載せない。
5. `note` と、直したカテゴリの `fetched` を確認日に更新。
   追加・変更した機種は `python tools/sharp-enrich.py <機種idの一部>` で、公式ページから「仕様」と「できること」を取り込む（機種ページに出る）。
6. `node build.mjs` → `node sites/recruit/_tools/gen-site.mjs` → `node check.mjs`（参照切れ 0・禁止表現 0 を確認）。
7. 変更があれば homepage-menu5 にコミット（メッセージに「追加した機種／旧モデルにした機種／直した仕様」を列挙）。変更がなければ何もしない。
8. 何を変えたか（追加・旧モデル化・修正・確認できなかったページ）を短く報告する。

## 注意

- sites/ 以下の外部サイト（senyo・pcs・concierge など）がビルドで改行コードだけ変わることがある。それはコミットしない。
- 確信が持てない機種（法人向けか分からない・型番が読めない）は追加せず、報告に書く。
