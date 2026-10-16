// catalog: 「課題から探す」「取り扱い商品・サービス」のカテゴリ分けと、シャープ法人向け商品・自社サービスの一覧（2026-10-16 黒田さん依頼で新設）。編集後は `node build.mjs`。
// シャープ商品の説明の根拠: シャープ法人向けサイト https://jp.sharp/business/products/ と各商品ページ（2026年10月確認）。型番・価格・性能値は書かない。自社の実績のようには書かない。
// lineup の各商品は products/<slug>.html（簡易版の詳細ページ）を生成する。svc は既存ページへのリンクだけ（ページは作らない）。

// 課題のカテゴリ（solutions.mjs の cat はこの id）
export const SCATS = [
  ['sales', '売上・営業・集客', 'SALES', '新しいお客様を増やし、売上につなげる'],
  ['people', '人材・採用・育成', 'PEOPLE', '人が集まり、育ち、定着する会社に'],
  ['org', '組織・マネジメント', 'ORGANIZATION', '理念と仕組みで、組織を動かす'],
  ['cost', 'コスト削減', 'COST', '固定費を見える化して、ムダを減らす'],
  ['dx', 'DX・業務効率化', 'DX', '手作業と待ち時間を減らす'],
  ['security', '情報セキュリティ・安全管理', 'SECURITY', '会社の情報と、働く人を守る'],
  ['env', '働く環境・オフィス', 'WORKPLACE', '快適で、健康に働ける場所に'],
  ['brand', '顧客対応・ブランディング', 'BRAND', 'お客様に伝わり、選ばれる会社に'],
];

// 自社サービス（既存ページへのリンク）
export const services = [
  { slug: 'svc-growth', name: 'GROWTH PLUS+', desc: '営業の成長を支えるアプリケーション。AIが一人ひとりに合わせて声をかけ、行動を習慣にします。', href: 'sites/growth/index.html' },
  { slug: 'svc-teleapo', name: 'AIテレアポ', desc: '一次架電をAIが代行し、見込みのある相手だけを営業担当につなぎます。', href: 'service.html#k-sales' },
  { slug: 'svc-web', name: '売れるHP（ホームページ制作）', desc: '問い合わせと応募を目的に設計する、ホームページの制作・運用です。', href: 'web.html' },
  { slug: 'svc-concierge', name: 'MBコンシェル（HP・Web制作）', desc: 'ホームページ・Web制作の専門サイトです。', href: 'sites/concierge/index.html' },
  { slug: 'svc-growthlab', name: 'Growth Lab（お店のデジタル支援）', desc: '飲食店・小売店などのお店の集客とデジタル化を支援します。', href: 'sites/growth-lab/index.html' },
  { slug: 'svc-kintone', name: 'kintone 導入支援', desc: '紙やExcelで回している業務を、kintone で仕組みにする導入支援です。', href: 'sites/kintone/index.html' },
  { slug: 'svc-communia', name: 'COMMUNIA（人財育成）', desc: '社員の成長を支える、人財育成のプロジェクトです。', href: 'sites/pcs/index.html' },
  { slug: 'svc-consulting', name: '代表によるコンサルティング', desc: '代表・黒田が、経営の立て直しと人を大切にする職場づくりを直接ご支援します。', href: 'consulting.html' },
  { slug: 'svc-inner', name: 'インナーブランディング', desc: '理念・心得を言葉にし、社員が自分の言葉で語れる会社にします。', href: 'inner-branding.html' },
  { slug: 'svc-branding', name: 'ブランディング（インナー・アウター）', desc: 'ロゴ・会社案内・HP・動画まで、社内で育てたブランドを社外へ伝えます。', href: 'branding.html' },
  { slug: 'svc-newsletter', name: '社内報制作', desc: '会社の考え方や社員の様子を伝える、社内報の企画・制作です。', href: 'newsletter-service.html' },
  { slug: 'svc-kasuhara', name: 'カスハラ対策', desc: '方針づくり・対応フロー・記録の仕組みをまとめて整え、現場の従業員を守ります。', href: 'service.html#k-people' },
  { slug: 'svc-igreez', name: '節電・アイグリーズ', desc: '業務用エアコンの室外機に後付けする、空調のデマンド制御による節電システムです。', href: 'service.html#k-energy' },
];

// シャープの法人向け商品（簡易版の詳細ページを作る）。koto は問い合わせの関心分野（contact.html の topic）
const S = 'シャープ公式サイト';
export const lineup = [
  // 表示・サイネージ
  { slug: 'sharp-info-display', name: 'インフォメーションディスプレイ', en: 'Information Display', koto: 'place', desc: 'デジタルサイネージに使う業務用のディスプレイです。表示する機器と、映像や情報を配信するしくみを組み合わせて使います。', url: 'https://jp.sharp/business/lcd-display/' },
  { slug: 'sharp-eposter', name: '電子ペーパーディスプレイ ePoster', en: 'ePoster', koto: 'place', desc: '紙のポスターやPOPの代わりに使える、電子ペーパーのディスプレイです。表示の書き換えや、離れた場所からの管理ができます。', url: 'https://smj.jp.sharp/bs/eposter/' },
  { slug: 'sharp-led-display', name: 'LEDディスプレイ', en: 'LED Display', koto: 'place', desc: '設置する場所に合わせてLEDのモジュールを組み合わせ、店舗や会議室などで大きな画面の映像を映すディスプレイです。', url: 'https://smj.jp.sharp/bs/led-display/' },
  { slug: 'sharp-esignage', name: 'サイネージ配信 e-Signage S／e-Signage SX', en: 'e-Signage', koto: 'place', desc: 'サイネージに映す内容をまとめて管理し、場所や時間に合わせて配信するソフトウェア（e-Signage S）と、導入・配信・監視をクラウドで行い、複数の拠点もまとめて管理できるサービス（e-Signage SX）です。', url: 'https://jp.sharp/business/digital-signage/e-signagesx/', url2: ['https://jp.sharp/business/lcd-display/lineup/e-signages/', 'e-Signage S（シャープ公式サイト）'] },
  { slug: 'sharp-projector', name: 'プロジェクター', en: 'Projector', koto: 'place', desc: '会議室や教室などで、手軽に大きな画面を映せるプロジェクターです。', url: 'https://smj.jp.sharp/bs/projector/' },
  { slug: 'sharp-aquos', name: '業務用 AQUOS（液晶テレビ）', en: 'AQUOS for Business', koto: 'place', desc: 'ホテルや施設などで使える、インターネットにも対応した法人向けの液晶テレビです。', url: 'https://jp.sharp/business/aquos/' },
  { slug: 'sharp-color-display', name: 'カラーマネジメントディスプレイ', en: 'Color Management Display', koto: 'place', desc: '写真や映像の撮影・編集など、色の正確さが求められるコンテンツ制作向けのディスプレイです。', url: 'https://jp.sharp/business/color-management-display/lineup/8mb32c1/' },
  // 会議・オフィスDX
  { slug: 'sharp-teleoffice', name: 'クラウド型Web会議 TeleOffice', en: 'TeleOffice', koto: 'place', desc: 'インターネットを通じて、離れた参加者と映像・音声・資料への書き込みを共有できるWeb会議のサービスです。', url: 'https://smj.jp.sharp/bs/teleoffice/' },
  { slug: 'sharp-eassistant', name: '議事録作成支援 eAssistant Minutes', en: 'eAssistant Minutes', koto: 'place', desc: '会議の音声を文字に起こし、要約して議事録づくりを助けるソリューションです。音声をクラウドに送らずに処理します。', url: 'https://smj.jp.sharp/bs/eassistant/minutes/' },
  { slug: 'sharp-cocoro-office', name: 'スマートオフィスサービス COCORO OFFICE', en: 'COCORO OFFICE', koto: 'office', desc: 'オフィスの機器と使う人をつなぎ、Web会議やクラウドへの保存、勤怠管理などで働き方を支えるサービスです。', url: 'https://jp.sharp/business/cocoro-office/' },
  // 通信・モバイル
  { slug: 'sharp-smartphone', name: '法人向けスマートフォン・タブレット', en: 'Smartphone for Business', koto: 'ict', desc: '法人向けのスマートフォン、携帯電話、タブレット、ルーターです。業務で使うためのセキュリティ機能を備えています。', url: 'https://k-tai.sharp.co.jp/business/' },
  { slug: 'sharp-linc', name: 'スマホ管理 LINC Biz emm', en: 'LINC Biz emm', koto: 'ict', desc: '業務で使うスマートフォンなどのモバイル端末をまとめて管理し、情報漏えいを防ぐためのソリューションです。', url: 'https://k-tai.sharp.co.jp/business/linc_biz_emm/' },
  { slug: 'sharp-robohon', name: 'ロボット端末 RoBoHoN（ロボホン）', en: 'RoBoHoN', koto: 'other', desc: '会話や歌、ダンスのほか、専用アプリでさまざまな使い方ができる、シャープのロボット型の端末です。', url: 'https://robohon.com/' },
  { slug: 'sharp-satellite', name: '衛星通信 ユーザーターミナル', en: 'Satellite User Terminal', koto: 'ict', desc: '船や車両などに載せて、衛星通信でつながる環境をつくるアンテナ端末です。', url: 'https://jp.sharp/business/lp/satellite_ut/' },
  // 安全管理
  { slug: 'sharp-camera', name: 'ネットワーク（監視）カメラ', en: 'Network Camera', koto: 'ict', desc: '施設の映像を、離れた場所から見たり記録したりできる法人向けのネットワークカメラです。', url: 'https://jp.sharp/business/security-camera/' },
  { slug: 'sharp-3zero', name: 'アルコールチェック管理 スリーゼロ', en: 'Alcohol Check', koto: 'ict', desc: '顔認証による本人確認とスマートフォンでの検査・報告で、アルコールチェックの記録をクラウドで管理するサービスです。', url: 'https://alc.aiotcloud.co.jp/' },
  // 店舗・流通
  { slug: 'sharp-pos', name: 'POSターミナル', en: 'POS Terminal', koto: 'other', desc: '飲食・小売など業種に合わせて、POSの端末とソフトウェアを組み合わせてご提案する、販売時点の情報を管理するしくみです。', url: 'https://smj.jp.sharp/bs/pos/' },
  { slug: 'sharp-register', name: 'レジスタ（電子レジ）', en: 'Cash Register', koto: 'other', desc: '店舗の会計に使う電子式のレジスタです。領収証の印刷や、税の制度への対応についても公式サイトで案内されています。', url: 'https://jp.sharp/business/register/' },
  { slug: 'sharp-handy', name: 'ハンディターミナル', en: 'Handy Terminal', koto: 'other', desc: 'バーコードの読み取りや通信の機能を備えた業務用の携帯端末です。検品・棚卸・在庫管理などの現場作業に使います。', url: 'https://smj.jp.sharp/bs/ht/' },
  { slug: 'sharp-ss', name: 'ガソリンスタンド向けソリューション（SS-POS など）', en: 'Service Station', koto: 'other', desc: 'ガソリンスタンドの店頭業務を担うPOS端末（SS-POS）や販促の支援など、スタンドの運営を支えるソリューションです。', url: 'https://smj.jp.sharp/bs/ss/', url2: ['https://smj.jp.sharp/bs/ss/ss-pos/', 'SS-POSターミナル（シャープ公式サイト）'] },
  { slug: 'sharp-callbell', name: 'コールベルシステム', en: 'Call Bell', koto: 'other', desc: 'カウンターの混雑をやわらげ、店舗の運営を効率よくするための呼び出しのしくみです。', url: 'https://jp.sharp/business/callbell/' },
  { slug: 'sharp-speaker', name: '窓口用スピーカーシステム', en: 'Speaker System', koto: 'other', desc: '窓口で使うマイク内蔵のスピーカーです。マスクやパーティション越しでも、声を聞き取りやすくします。', url: 'https://jp.sharp/business/speaker-system/' },
  { slug: 'sharp-cookware', name: '業務用厨房機器（業務用電子レンジ）', en: 'Commercial Microwave', koto: 'other', desc: '見やすい液晶と操作しやすいボタンを備えた、店舗で食品を温めるための業務用の電子レンジです。', url: 'https://jp.sharp/business/cookware/' },
  { slug: 'sharp-laundry', name: '業務用洗濯機', en: 'Commercial Laundry', koto: 'other', desc: 'コイン式や靴用、ドラム式などの機種で、洗いから乾燥までを自動で行う業務用ランドリー向けの洗濯機です。', url: 'https://jp.sharp/business/sentaku/' },
  { slug: 'sharp-parking', name: 'コインパーキングシステム', en: 'Coin Parking', koto: 'other', desc: 'ロック板やゲートを使わずに入出庫と料金の精算を行い、駐車場の運営状況を管理するシステムです。', url: 'https://smj.jp.sharp/bs/parking/' },
  { slug: 'sharp-tekion', name: '物流用適温蓄冷材', en: 'Cold Storage Material', koto: 'other', desc: 'ドライアイスの代わりに繰り返し使える蓄冷材です。運ぶ商品に合わせた温度で、低温のまま輸送できます。', url: 'https://jp.sharp/business/tekion/logistics/products/tkm22/' },
  // 空調・環境・健康
  { slug: 'sharp-smartconsole', name: '集中管理システム SMART CONSOLE', en: 'SMART CONSOLE', koto: 'place', desc: 'エアコンや空気清浄機の運転状態と、部屋の温度・湿度を、パソコンやタブレットから離れた場所でまとめて管理するシステムです。', url: 'https://jp.sharp/business/smartconsole/' },
  { slug: 'sharp-aircon', name: '住宅設備用エアコン', en: 'Air Conditioner', koto: 'place', desc: 'カビを抑えて清潔に保つことと、省エネに配慮した、住宅設備向けのエアコンです。', url: 'https://jp.sharp/business/aircon/' },
  { slug: 'sharp-photocatalyst', name: '光触媒', en: 'Photocatalyst', koto: 'place', desc: '蛍光灯やLEDなど室内の光でも働き、触れたにおいの成分などを分解する光触媒の材料です。', url: 'https://jp.sharp/business/photocatalyst/biz/' },
  { slug: 'sharp-ice-slurry', name: 'アイススラリー冷蔵庫', en: 'Ice Slurry Refrigerator', koto: 'place', desc: '市販のペットボトル飲料を凍る手前の状態で冷やし、刺激を与えると細かな氷の入った飲み物にできる冷蔵庫です。', url: 'https://jp.sharp/business/reizo/' },
  { slug: 'sharp-wellebe', name: '非接触ヘルスケアセンシング', en: 'Healthcare Sensing', koto: 'other', desc: '顔認証と同時に、体に触れずに心拍や体温などを測ってクラウドに記録し、見守りや健康管理を支えるしくみです。', url: 'https://jp.sharp/business/i-wellebe/' },
  { slug: 'sharp-bitescan', name: '咀嚼計 bitescan（バイトスキャン）', en: 'bitescan', koto: 'other', desc: '耳に掛けて使う咀嚼計です。噛んだ回数や食べ方をスマートフォンに表示し、食べ方を見直すきっかけをつくります。', url: 'https://jp.sharp/business/bitescan/' },
  { slug: 'sharp-femtech', name: '生理用ナプキン IoTディスペンサー', en: 'Femtech Dispenser', koto: 'other', desc: '手をかざすだけで生理用ナプキンを1枚ずつ取り出せるディスペンサーです。職場や施設での急な生理への備えになります。', url: 'https://jp.sharp/business/femtech/' },
  // エネルギー
  { slug: 'sharp-solar', name: '産業用 太陽光発電システム', en: 'Solar Power for Business', koto: 'energy', desc: '会社の屋根などで発電した電気を自社で使い、電気代の削減や脱炭素への取り組みを支える、法人向けの太陽光発電システムです。', url: 'https://jp.sharp/business/solar/' },
  { slug: 'sharp-solar-home', name: '住宅用 太陽光発電・蓄電池', en: 'Solar Power for Home', koto: 'energy', desc: '住宅向けの太陽光発電・蓄電池などのシステムです。社宅や住宅を扱う事業者様のご相談にも対応します。', url: 'https://jp.sharp/sunvista/' },
  { slug: 'sharp-led', name: 'LED照明', en: 'LED Lighting', koto: 'energy', desc: '施設・倉庫・屋外などの照明を省エネにする法人向けのLED照明です。明るさの調整やセンサーによる制御にも対応します。', url: 'https://jp.sharp/business/led_lighting/' },
  // 製造・物流
  { slug: 'sharp-umsaas', name: '製造業向けクラウドERP UM SaaS Cloud', en: 'UM SaaS Cloud', koto: 'other', desc: '見積から受発注、生産管理までをまとめて扱える、製造業向けのクラウド型の基幹システムです。', url: 'https://www.umsaascloud.jp/' },
  { slug: 'sharp-iot', name: '製造業向け IoTソリューション', en: 'IoT Solution', koto: 'other', desc: '工場の設備のデータを集めて見える化し、課題の整理から機器・クラウド・運用保守までまとめて支援するソリューションです。', url: 'https://jp.sharp/business/iot_solution/' },
  { slug: 'sharp-wiziot', name: '設備点検DX WIZIoT（ウィジオ）', en: 'WIZIoT', koto: 'other', desc: 'スマートフォンをメーターにかざして点検の値を読み取り、記録・承認・日報づくりまでデジタルにする設備点検のサービスです。', url: 'https://iot.aiotcloud.co.jp/' },
  { slug: 'sharp-agv', name: '自動搬送装置（AGV）', en: 'AGV', koto: 'other', desc: '工場や倉庫で部品などを自動で運ぶ無人の搬送車です。運ぶ前後の作業もあわせて自動にできます。', url: 'https://jp.sharp/business/agv/' },
  { slug: 'sharp-dps', name: 'デジタルピッキングシステム', en: 'Digital Picking', koto: 'other', desc: '無線式の表示器で、ピッキングや仕分けの作業を光・音・振動で知らせて支えるシステムです。', url: 'https://jp.sharp/business/dps/' },
  { slug: 'sharp-rfid', name: 'RFIDシステム', en: 'RFID', koto: 'other', desc: '電波でタグの情報を読み取り、ものの動きを記録・追跡して、物流や工場の作業のミスを減らすシステムです。', url: 'https://jp.sharp/business/rfid/' },
].map((p) => ({ ...p, maker: 'SHARP', srcName: S }));

// 取り扱い商品・サービスのカテゴリ。items は products.mjs の slug、lineup の slug、services の slug
export const PCATS = [
  { id: 'print', ja: '印刷・複合機・OA機器', en: 'PRINT & OA', lead: '複合機・プリンターから、消耗品・修理・レンタルまで', items: ['copy', 'gift-printer', 'laser-printer', 'toner-ink', 'maintenance', 'oa-rental'], sol: ['paper-cost', 'downtime', 'paperwork'] },
  { id: 'ict', ja: 'パソコン・電話・通信', en: 'PC & COMMUNICATION', lead: 'パソコン、ビジネスフォン、法人向けスマートフォンまで', items: ['pc', 'business-phone', 'sharp-smartphone', 'sharp-linc', 'sharp-satellite', 'sharp-robohon'], sol: ['phone-cost', 'remote-work', 'mobile-manage', 'office-move'] },
  { id: 'security', ja: 'セキュリティ・安全管理', en: 'SECURITY & SAFETY', lead: 'サイバー攻撃への備えから、防犯カメラ、アルコールチェックまで', items: ['security', 'sharp-camera', 'sharp-3zero', 'sharp-linc'], sol: ['cyber-security', 'surveillance', 'alcohol-check', 'mobile-manage'] },
  { id: 'meeting', ja: '会議・オフィスDX', en: 'MEETING & DX', lead: '電子黒板、Web会議、議事録づくり、業務アプリまで', items: ['bigpad', 'sharp-teleoffice', 'sharp-eassistant', 'sharp-cocoro-office', 'sharp-projector', 'svc-kintone'], sol: ['meeting', 'paperwork', 'remote-work', 'info-share'] },
  { id: 'display', ja: 'ディスプレイ・サイネージ', en: 'DISPLAY & SIGNAGE', lead: '店頭・受付・施設で、伝えたいことを映す', items: ['digital-signage', 'sharp-info-display', 'sharp-eposter', 'sharp-led-display', 'sharp-esignage', 'sharp-aquos', 'sharp-color-display'], sol: ['storefront', 'waiting-line', 'brand-message'] },
  { id: 'store', ja: '店舗・流通', en: 'RETAIL & STORE', lead: 'レジ・POSから、呼び出し、厨房、駐車場まで', items: ['sharp-pos', 'sharp-register', 'sharp-handy', 'sharp-callbell', 'sharp-speaker', 'sharp-cookware', 'sharp-laundry', 'sharp-ss', 'sharp-parking', 'sharp-tekion', 'svc-growthlab'], sol: ['store-checkout', 'waiting-line', 'inventory', 'restaurant'] },
  { id: 'factory', ja: '製造・物流の現場', en: 'FACTORY & LOGISTICS', lead: '生産管理、設備点検、搬送・ピッキングの自動化まで', items: ['sharp-umsaas', 'sharp-iot', 'sharp-wiziot', 'sharp-agv', 'sharp-dps', 'sharp-rfid', 'sharp-tekion'], sol: ['factory', 'inventory'] },
  { id: 'env', ja: '空気・空調・オフィス環境', en: 'WORKPLACE', lead: '空気清浄機、空調管理、オフィス家具まで', items: ['air-cleaner', 'office-furniture', 'sharp-smartconsole', 'sharp-aircon', 'sharp-photocatalyst'], sol: ['air-quality', 'office-move', 'heat-stroke'] },
  { id: 'health', ja: '働く人の健康・ヘルスケア', en: 'HEALTHCARE', lead: '暑さ対策や健康管理、女性が働きやすい職場づくりに', items: ['sharp-ice-slurry', 'sharp-wellebe', 'sharp-femtech', 'sharp-bitescan'], sol: ['heat-stroke', 'health-care', 'women-workplace'] },
  { id: 'energy', ja: 'エネルギー・節電', en: 'ENERGY', lead: '空調の節電、太陽光発電、LED照明まで', items: ['svc-igreez', 'sharp-solar', 'sharp-solar-home', 'sharp-led'], sol: ['energy-cost', 'decarbon'] },
  { id: 'web', ja: 'Web・集客・ブランディング', en: 'WEB & BRANDING', lead: 'ホームページ、ブランディング、社内報まで', items: ['svc-web', 'svc-concierge', 'svc-branding', 'svc-newsletter', 'svc-growthlab'], sol: ['no-inquiry', 'brand-message', 'restaurant', 'info-share'] },
  { id: 'people', ja: '営業・人材育成・組織づくり', en: 'SALES & PEOPLE', lead: '営業の仕組み、人財育成、理念浸透、カスハラ対策まで', items: ['svc-growth', 'svc-teleapo', 'svc-communia', 'svc-inner', 'svc-consulting', 'svc-kasuhara'], sol: ['sales-team', 'new-clients', 'hiring', 'training', 'management', 'inner-branding', 'customer-harassment'] },
];

// 専門サイト（課題・商品カテゴリとの対応。課題ページ・一覧ページの「専門サイトで詳しく」に出す）。img は assets からのパス（sites/ で始まるものはそのまま）
export const SITES = [
  { href: 'sites/growth/index.html', name: 'GROWTH PLUS+', en: 'SALES GROWTH', desc: '営業の成長を支えるアプリケーション。行動を習慣にし、人が育つ営業組織へ。', img: 'assets/gp-photo-hero.jpg', sols: ['sales-team', 'new-clients', 'training'], pcats: ['people'] },
  { href: 'sites/concierge/index.html', name: 'MBコンシェル', en: 'WEB', desc: 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティングのご相談。', img: 'sites/concierge/chara/12-800.webp', sols: ['no-inquiry', 'brand-message', 'hiring'], pcats: ['web'] },
  { href: 'sites/kintone/index.html', name: 'kintone 導入支援', en: 'KINTONE', desc: '紙やExcelの業務を、専門家と一緒に進める「支援型導入」で仕組みに。', img: 'assets/office-2026/office-1-800.webp', sols: ['paperwork', 'info-share', 'inventory'], pcats: ['meeting'] },
  { href: 'sites/pcs/index.html', name: 'COMMUNIA', en: 'HUMAN DEVELOPMENT', desc: '人と組織の可能性をひらく、メディアブレインの人財育成プロジェクト。', img: 'sites/pcs/img/trainer-a.webp', sols: ['training', 'hiring', 'management'], pcats: ['people'] },
  { href: 'sites/growth-lab/index.html', name: 'Growth Lab', en: 'DIGITAL FOR SHOPS', desc: '山梨のお店を、デジタルで育てる。集客とお店のデジタル化を支援します。', img: 'assets/business/food-marimo-1200.jpg', sols: ['restaurant', 'store-checkout', 'storefront', 'waiting-line'], pcats: ['store', 'web'] },
  { href: 'sites/medicos/index.html#corp', name: 'メディコス 法人様向け体力測定', en: 'GROUP · HEALTH', desc: 'グループ会社メディコスの体力測定。社員の健康づくりや健康経営の取り組みに。', img: 'assets/works/medicos-2-1200.jpg', sols: ['health-care'], pcats: ['health'] },
  { href: 'sites/book/index.html', name: '代表・黒田の著書', en: 'BOOK', desc: '倒産の危機から、働きがいのある職場をつくるまで。代表が自社で実践してきたこと。', img: 'assets/book-cover.webp', sols: ['management', 'inner-branding'], pcats: ['people'] },
];
