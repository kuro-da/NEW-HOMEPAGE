# メディアブレイン自社HP(NEW-HOMEPAGE)
状態は `../intent.md`・`../reports/`。指示がなければ J→K→A〜G の順で進める。

## デザイン・表現
- #DB1D16 が主役。vision.html は確認なしに変えない
- 例外: GROWTH PLUS+ は LP テイスト(クリーム・焦げ茶・#CE3C2C・角丸8px)、ENTRE 1000 は黒基調・文言は「“こうなりたい”を起こす会社」のテイスト（2026-12-06 指示で改稿。旧文言は e1000-v1.html に保存）。専門サイトは各テイスト尊重
- 目標: 博報堂級のビジュアル、応募 月20人・問い合わせ 月500件

## 技術
- HTML は `build.mjs` が生成(編集はここ)。データは `data/*.mjs`
- 区切り: `node build.mjs` → `node check.mjs` → intent.md 更新 → commit・push(kuro-da/NEW-HOMEPAGE)
- 質問は `../reports/質問リスト.md` にため、回答は decisions.md に記録して質問リストから消す
