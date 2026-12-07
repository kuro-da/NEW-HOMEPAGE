// 飲食事業部（business-food.html）の中身。写真は assets/business/food/（公式サイト・社内報の写真を縮めたもの）
// 出典: 現行 media-b.com 飲食事業部ページ、yakiniku-senyo.media-b.com、marimocafe.com、MB STARLIGHT「キッチンカー 肉処 千代」、各店 Instagram のプロフィール（2026-12-03 時点）
export const FOOD = {
  hero: {
    en: 'FOOD & BEVERAGE DIVISION',
    h: '一皿で、<br>人と地域を<br>つなぐ。',
    lead: '食を通じて笑顔と感動をお届けし、感謝の輪を広げていきます。',
  },
  why: {
    h: 'なぜ、私たちが「食」なのか。',
    p: [
      'メディアブレインは「しあわせの好循環スパイラル」を理念に、OA機器・ICTの総合商社として、お客様や地域とともに歩んできました。その歩みの先に生まれたのが、飲食事業部です。',
      '食は、人を笑顔にし、人と人とをつなぎ、地域を元気にする力を持っています。山梨の生産者と食材の魅力を活かし、安全・安心にこだわった一皿を。三つの店が、それぞれの場所で、それぞれのかたちで届けています。',
    ],
    pillars: [['01', '笑顔と感動を', '食を通じて、心に響くひとときを。'], ['02', '地域とともに', '山梨の生産者・食材の魅力を活かす。'], ['03', '安全・安心へ', 'こだわりの食材で、確かなおいしさを。']],
  },
  // 店ごとの章。tone はデザインの切り替え（food.css）
  stores: [
    {
      id: 'kitchencar', tone: 'kc', no: '01', kind: 'KITCHEN CAR', kindJa: 'キッチンカー',
      name: '肉処 千代', kana: 'にくどころ せんよ', logo: 'food-kitchencar-logo.webp',
      cover: 'kc-fireworks.webp', coverAlt: '花火大会の夜に出店したキッチンカー「肉処 千代」',
      copy: 'メンチカツに、<br>する？', sub: '黒い車と白い旗。富士ヶ嶺ポーク100％のメンチカツを、ご注文をいただいてから揚げています。',
      body: [
        '「また会えたね。」「おいしかったよ。」「また来るね。」そんな何気ない会話が生まれる時間こそ、肉処 千代が大切にしているものです。',
        '十日市や花火大会、地域のイベントや企業への出店へ。自分たちから足を運び、食を通して人と人をつなぎ、また会いたくなる場所をつくります。運営には、ふだんは営業・制作・バックオフィスを担当している社員も、パラレルワークとして加わっています。',
      ],
      sig: { img: 'kc-menchikatsu-sizzle.webp', h: '揚げたての音は、<br>ごちそうの予告。', pts: [['壱', '素材', '主役は富士山麓で育った「富士ヶ嶺ポーク」100％。つなぎは卵と粗めのパン粉だけ。'], ['弐', '手作り', '一つひとつ手作り。変わらないおいしさは、変わらない手間から。'], ['参', '揚げたて', 'ご注文をいただいてから揚げます。一番おいしい瞬間をお届けするために。']] },
      menu: [['kc-menchikatsu-hand.webp', '千代メンチカツ', '400', '名物'], ['kc-menchi-burger.webp', 'メンチカツバーガー', '700', '名物'], ['kc-spice-chicken-burger.webp', 'スパイスチキンバーガー', '700', '名物'], ['kc-senyo-set.webp', '千代セット', '900', 'SET'], ['kc-cheese-bomb.webp', 'チーズ爆弾', '400', 'サイド'], ['kc-pomme-pin.webp', 'ポムピン', '400', 'サイド']],
      menuNote: '税込。ほかにウインナー、アイス、ドリンクも。仕入れ・イベントにより内容・価格が変わることがあります（公式サイト 2026年11月時点）。',
      quote: ['「おいしそう！」', '「これ食べながら花火見よう」'],
      quoteNote: '商品を手渡したときの何気ない会話や笑顔が、キッチンカーならではのうれしい瞬間です。',
      gallery: [['kc-truck.webp', '黒いキッチンカーに並ぶお客様'], ['kc-crowd.webp', '十日市での出店']],
      facts: [['出店', '山梨県内のイベント・企業など各所'], ['看板', '千代メンチカツ（富士ヶ嶺ポーク100％）'], ['ご依頼', 'イベント・企業への出店のご相談を受け付けています'], ['運営', '株式会社メディアブレイン 飲食事業部']],
      links: [['https://foodtruck-senyo.media-b.com/schedule/', '次の出店場所を見る', 1], ['https://foodtruck-senyo.media-b.com/catering/', '出店のご依頼', 1], ['https://foodtruck-senyo.media-b.com/', '公式サイト', 1], ['starlight/food-kitchencar-chiyo.html', '読みもの：地域のイベントに、自分たちから出かける']],
      ig: 'foodtruck_senyo_kuro',
    },
    {
      id: 'yakiniku', tone: 'sy', no: '02', kind: 'YAKINIKU', kindJa: '焼肉',
      name: '肉処 千与', kana: 'にくどころ せんよ', logo: 'food-yakiniku-logo.webp',
      cover: 'sy-flame.webp', coverAlt: '炭火の炎があがる焼き網',
      copy: '大切な人と、<br>特別なひとときを。', sub: 'For the ones who matter most.',
      body: [
        '山梨・昭和町。全18席の静かな空間で、記念日や接待、誕生日、歓送迎会など、人生の節目に寄り添う一夜をお届けします。',
        '神戸ビーフ、山梨の銘柄牛「甲州牛」、グループ会社センヨフーズが手がける銘柄豚「富士ヶ嶺ポーク」。山梨の恵みを、皿の上へ。焼きたての旨みを、目の前で。',
      ],
      news: '2026年12月1日（火）、リニューアルオープンしました。',
      meats: [['sy-kobe.webp', '神戸ビーフ', 'KOBE BEEF', 'きめ細かなサシと、とろける甘み。'], ['sy-koshu.webp', '甲州牛', 'KOSHU BEEF', '山梨の銘柄牛。赤身の旨みと上品な脂。'], ['sy-pork.webp', '富士ヶ嶺ポーク', 'FUJIGANE PORK', '富士山麓で育つ、グループ会社の銘柄豚。']],
      courses: [['sy-casual.webp', 'カジュアル', '5,500', '本日のおまかせ5種'], ['sy-standard.webp', 'スタンダード', '8,800', '国産牛タン・甲州牛 上カルビ・上ロース ほか'], ['sy-special.webp', 'スペシャル', '11,000', '神戸ビーフ 上カルビ・甲州牛 サーロイン ほか']],
      courseNote: '税込。仕入れにより内容は変わります。カジュアル・スペシャルは1週間前までのご予約制です。',
      scenes: [['sy-anniv.webp', '記念日'], ['sy-birthday.webp', '誕生日'], ['sy-business.webp', '接待'], ['sy-date.webp', 'デート'], ['sy-farewell.webp', '歓送迎会']],
      gallery: [['sy-hero.webp', '盛り合わせ'], ['sy-tongs.webp', '焼き網の上の肉'], ['sy-hand.webp', '肉を盛り付ける手元'], ['sy-chef.webp', '千与の法被']],
      facts: [['住所', '〒409-3851 山梨県中巨摩郡昭和町河西1631-4'], ['営業', 'ディナー 火〜土 18:00〜21:30（L.O. 21:00）'], ['定休', '日曜・月曜'], ['ランチ', '当面のあいだ休止しています'], ['席数', '18席（個室なし・貸切は相談可）'], ['電話', '<a href="tel:0552253185">055-225-3185</a>（店舗直通）']],
      links: [['https://yakiniku-senyo.media-b.com/reserve/', 'ご予約はこちら', 1], ['https://yakiniku-senyo.media-b.com/menu/', 'メニューを見る', 1], ['https://yakiniku-senyo.media-b.com/', '公式サイト', 1], ['https://www.instagram.com/yakiniku_senyo/', 'Instagram', 1]],
      ig: 'yakiniku_senyo',
    },
    {
      id: 'marimo', tone: 'mr', no: '03', kind: 'CAFÉ & DINING', kindJa: 'カフェ＆ダイニング',
      name: 'marimo café &amp; dining', kana: 'マリモ カフェ アンド ダイニング', logo: 'food-marimo-logo.webp',
      cover: 'mr-house.webp', coverAlt: '瓦屋根のログハウス風の一軒家 marimo café & dining',
      copy: 'あなたにとって、<br>ちょうどいい居心地を。', sub: 'Just right comfort to you.',
      body: [
        '笛吹市石和町。瓦屋根が目をひく、ログハウス風の一軒家カフェ＆ダイニングです。おひとりでゆっくりも、友人とのおしゃべりも、家族のだんらんにも。',
        'お店の裏の「marimo garden」で育てた採れたての野菜や果物、それを使った自家製のジャムやソース、山梨県産の食材で、心を込めてカフェごはんをつくっています。',
      ],
      points: [['marimo garden', 'お店の裏の菜園で、低農薬で育てた野菜と果物。'], ['自家製', 'ジャムもソースも、店で仕込みます。'], ['山梨県産', '地元の食材を、ていねいに一皿へ。'], ['みんなで', '小さなお子様やペット連れのご家族も、テラス席で。']],
      gallery: [['mr-plate.webp', '彩り野菜のサラダプレート'], ['mr-latte.webp', 'ラテとアイスカフェオレ'], ['mr-steak.webp', 'ステーキプレート'], ['mr-room.webp', '木のぬくもりのある店内'], ['mr-pasta.webp', '生パスタのランチ']],
      deli: ['mr-deli.webp', 'お店の味を、おうちや職場でも。', 'Web注文・デリバリーに対応しています。2026年4月からは、山梨英和大学様の学内で、事前予約制のお弁当の販売も始めました。'],
      facts: [['住所', '〒406-0021 山梨県笛吹市石和町松本829-3-2'], ['営業', '平日 11:00〜17:00／土日 11:00〜19:00'], ['定休', '毎週木曜日'], ['駐車場', '20台'], ['電話', '<a href="tel:0552986458">055-298-6458</a>']],
      links: [['https://marimocafe.com/', '公式サイト', 1], ['https://marimo-delivery.com/', 'Web注文・デリバリー', 1], ['https://www.instagram.com/marimo.cafe.dining/', 'Instagram', 1]],
      ig: 'marimo.cafe.dining',
    },
  ],
  // 畑から食卓まで（グループのつながり）
  chain: [['FARM', '育てる', '合同会社メディアブレインアグリエール', '山梨の果物・農作物を栽培し、届けます。', 'group.html#agriyell'], ['BUTCHER', '仕入れる', '合同会社センヨフーズ', '精肉店「とことん871」。銘柄豚「富士ヶ嶺ポーク」を手がけます。', 'group.html#senyo'], ['TABLE', '届ける', 'メディアブレイン 飲食事業部', 'キッチンカー、焼肉店、カフェ。三つのかたちで食卓へ。', '#stores']],
  todo: [], // 2026-12-03 黒田さん確認済み（千与の住所は 〒409-3851 河西1631-4、ほかもすべて問題なし）
};
