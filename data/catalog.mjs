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
  ['ai', 'AI活用', 'AI', '生成AIを、毎日の仕事の道具にする'],
];

// 自社サービス（既存ページへのリンク）
export const services = [
  { slug: 'svc-growth', name: 'GROWTH PLUS+', desc: '営業の成長を支えるアプリケーション。AIが一人ひとりに合わせて声をかけ、行動を習慣にします。', href: 'sites/growth/index.html' },
  { slug: 'svc-teleapo', name: 'AIテレアポ', desc: '一次架電をAIが代行し、見込みのある相手だけを営業担当につなぎます。', href: 'ai-teleapo.html' },
  { slug: 'svc-web', name: '売れるHP（ホームページ制作）', desc: '問い合わせと応募を目的に設計する、ホームページの制作・運用です。', href: 'web.html' },
  { slug: 'svc-concierge', name: 'MBコンシェル（HP・Web制作）', desc: 'ホームページ・Web制作の専門サイトです。', href: 'sites/concierge/index.html' },
  { slug: 'svc-growthlab', name: 'Growth Lab（お店のデジタル支援）', desc: 'まずはGoogleマップ（MEO）診断で、お店の現状レポート（ビジネスプロフィール・地図での表示・口コミ、KGI・KPI）をお渡しします。', href: 'sites/growth-lab/index.html' },
  { slug: 'svc-cyberprotect', name: 'GROWTH CYBER PROTECT', desc: 'ウイルス対策・パソコン管理・バックアップと復元を、1つの管理画面で。1台・月額500円（税抜）から。', href: 'growth-cyber-protect.html' },
  { slug: 'svc-aidev', name: 'AIアプリ開発', desc: '生成AIを現場の道具に。社内ナレッジAI、問い合わせ対応AI、文書づくり、kintone×AI、自社専用アプリまで、小さく試して根づくまで伴走します。', href: 'ai-dev.html' },
  // AIアプリ開発の各サービス（ai-dev/<slug>.html。2026-10-17）
  { slug: 'ai-knowledge', name: '社内ナレッジAI', desc: '「あの資料どこ？」を、なくす。', href: 'ai-dev/knowledge.html' },
  { slug: 'ai-chat', name: '問い合わせ対応AI', desc: '一次回答はAIに、判断は人に。', href: 'ai-dev/chat.html' },
  { slug: 'ai-document', name: '文書づくり・要約', desc: '書く時間を、考える時間に。', href: 'ai-dev/document.html' },
  { slug: 'ai-sales', name: '営業支援AI', desc: '営業の行動を、AIで支える。', href: 'ai-dev/sales.html' },
  { slug: 'ai-app', name: '業務アプリ × AI', desc: '紙とExcelの業務を、アプリに。', href: 'ai-dev/app.html' },
  { slug: 'ai-reading', name: '帳票・データの読み取り', desc: '紙の入力を、減らす。', href: 'ai-dev/reading.html' },
  { slug: 'ai-custom', name: '自社専用のAIアプリ', desc: '合うものがないなら、一緒につくる。', href: 'ai-dev/custom.html' },
  { slug: 'ai-literacy', name: 'AI活用のルールと研修', desc: '安心して使える、土台づくり。', href: 'ai-dev/literacy.html' },
  { slug: 'ai-voice', name: '音声AI（会議・電話の文字起こしと要約）', desc: '話した内容を、すぐ使える文章に。', href: 'ai-dev/voice.html' },
  { slug: 'ai-phone', name: '電話応対AI', desc: '出られない電話を、取りこぼさない。', href: 'ai-dev/phone.html' },
  { slug: 'ai-vision', name: '画像認識AI', desc: '目で見る確認を、AIが手伝う。', href: 'ai-dev/vision.html' },
  { slug: 'ai-forecast', name: 'データ分析・需要予測AI', desc: '勘と経験に、データの裏づけを。', href: 'ai-dev/forecast.html' },
  { slug: 'ai-rpa', name: '業務自動化（RPA×AI）', desc: '繰り返しの作業は、ロボットとAIに。', href: 'ai-dev/rpa.html' },
  { slug: 'ai-marketing', name: 'マーケティングAI', desc: '発信のたたき台を、すばやく。', href: 'ai-dev/marketing.html' },
  { slug: 'ai-hiring', name: '採用支援AI', desc: '採用の手間を減らし、人が向き合う時間を増やす。', href: 'ai-dev/hiring.html' },
  { slug: 'ai-translate', name: '翻訳・多言語対応AI', desc: '言葉の壁を、やさしく越える。', href: 'ai-dev/translate.html' },
  { slug: 'ai-training-ai', name: '研修・教育コンテンツAI', desc: 'マニュアルを、使える研修に。', href: 'ai-dev/training-ai.html' },
  { slug: 'ai-signage-ai', name: 'AIカメラ・サイネージ連携', desc: '人の流れを知り、伝え方を変える。', href: 'ai-dev/signage-ai.html' },
  { slug: 'ai-accounting', name: '経理・請求書処理AI', desc: '入力の手間を減らし、確認に時間を使う。', href: 'ai-dev/accounting.html' },
  { slug: 'ai-quote', name: '見積・提案書づくりAI', desc: '提案のたたき台を、すばやく。', href: 'ai-dev/quote.html' },
  { slug: 'ai-crm', name: '顧客データ活用AI', desc: '記録を、次の一手に変える。', href: 'ai-dev/crm.html' },
  { slug: 'ai-safety', name: '現場の安全管理AI（危険予知・ヒヤリハットの整理）', desc: '現場の気づきを、次の安全につなげる。', href: 'ai-dev/safety.html' },
  { slug: 'ai-agent', name: 'AIエージェント（複数の手順をまたぐ業務の補助）', desc: '手順の多い業務を、確認しながら任せる。', href: 'ai-dev/agent.html' },
  { slug: 'ai-helpdesk', name: '社内ITヘルプデスクAI（パソコン・複合機・ネットワーク）', desc: '「これ、どうすれば？」にまず答える。', href: 'ai-dev/helpdesk.html' },
  { slug: 'ai-shift', name: 'シフト作成AI（勤務表のたたき台づくり）', desc: 'シフトの組み合わせ探しを、任せる。', href: 'ai-dev/shift.html' },
  { slug: 'ai-survey', name: '口コミ・アンケート分析AI（お客様の声を整理）', desc: '集まった声を、次の一手に。', href: 'ai-dev/survey.html' },
  { slug: 'ai-energy-ai', name: '電力・空調の見える化AI（節電の打ち手を考える補助）', desc: '電気の使い方を、見えるところから。', href: 'ai-dev/energy-ai.html' },
  { slug: 'ai-inventory', name: '在庫・発注の補助AI', desc: '発注の迷いに、目安を添える。', href: 'ai-dev/inventory.html' },
  { slug: 'ai-contract', name: '書類チェックの補助AI', desc: '確認作業の見落としを、減らす。', href: 'ai-dev/contract.html' },
  { slug: 'ai-dashboard', name: '経営ダッシュボード×AI', desc: '数字の変化に、気づける画面を。', href: 'ai-dev/dashboard.html' },
  { slug: 'ai-pkg-care', name: '介護・福祉向けAIパッケージ', desc: '記録の時間を、ご利用者と向き合う時間に。', href: 'ai-dev/pkg-care.html' },
  { slug: 'ai-pkg-build', name: '建設・不動産向けAIパッケージ', desc: '現場の記録を、事務所で迷わない形に。', href: 'ai-dev/pkg-build.html' },
  { slug: 'ai-pkg-retail', name: '小売・飲食向けAIパッケージ', desc: '店の仕事を、少しずつ手放せる形に。', href: 'ai-dev/pkg-retail.html' },
  { slug: 'ai-pkg-tourism', name: '宿泊・観光向けAIパッケージ', desc: 'おもてなしの時間を、案内の手間から取り戻す。', href: 'ai-dev/pkg-tourism.html' },
  { slug: 'ai-pkg-school', name: '学校・教育向けAIパッケージ', desc: '子どもと向き合う時間のために、文書の手間を軽く。', href: 'ai-dev/pkg-school.html' },
  { slug: 'ai-pkg-maker', name: '製造・物流向けAIパッケージ', desc: '現場の確認と記録を、続けやすい形に。', href: 'ai-dev/pkg-maker.html' },
  { slug: 'ai-pkg-office', name: '一般オフィス向けAIパッケージ', desc: '「あの資料どこ？」を、社内で探しやすく。', href: 'ai-dev/pkg-office.html' },
  { slug: 'ai-pkg-public', name: '自治体・公共向けAIパッケージ', desc: '住民への案内を、わかりやすく、公平に。', href: 'ai-dev/pkg-public.html' },
  { slug: 'ai-pkg-agri', name: '農業・食品向けAIパッケージ', desc: '育てる時間を守りながら、伝える・届ける手間を軽く。', href: 'ai-dev/pkg-agri.html' },
  { slug: 'ai-roleplay', name: '商談ロールプレイAI', desc: '商談の練習相手を、いつでも。', href: 'ai-dev/roleplay.html' },
  { slug: 'ai-email', name: 'メール返信AI', desc: 'メールの返信を、早く、ていねいに。', href: 'ai-dev/email.html' },
  { slug: 'ai-onboarding', name: '新人オンボーディングAI', desc: '入社直後の「聞きにくい」を、なくす。', href: 'ai-dev/onboarding.html' },
  { slug: 'svc-medicos-fitness', name: '出張訪問体力測定（メディコス）', desc: 'グループ会社メディコスが職場にうかがい、従業員の体力測定を行う法人向けの福利厚生メニューです。', href: 'https://mb-medicos.com/houjin/' },
  { slug: 'svc-kintone', name: 'kintone 導入支援', desc: '紙やExcelで回している業務を、kintone で仕組みにする導入支援です。', href: 'sites/kintone/index.html' },
  { slug: 'svc-communia', name: 'COMMUNIA（人財育成）', desc: '社員の成長を支える、人財育成のプロジェクトです。', href: 'sites/pcs/index.html' },
  { slug: 'svc-consulting', name: '代表によるコンサルティング', desc: '代表・黒田が、経営の立て直しと人を大切にする職場づくりを直接ご支援します。', href: 'consulting.html' },
  { slug: 'svc-inner', name: 'インナーブランディング', desc: '理念・心得を言葉にし、社員が自分の言葉で語れる会社にします。', href: 'inner-branding.html' },
  { slug: 'svc-branding', name: 'ブランディング（インナー・アウター）', desc: 'ロゴ・会社案内・HP・動画まで、社内で育てたブランドを社外へ伝えます。', href: 'branding.html' },
  { slug: 'svc-newsletter', name: '社内報制作', desc: '会社の考え方や社員の様子を伝える、社内報の企画・制作です。', href: 'newsletter-service.html' },
  { slug: 'svc-kasuhara', name: 'カスハラ対策', desc: '方針づくり・対応フロー・記録の仕組みをまとめて整え、現場の従業員を守ります。', href: 'service.html#k-people' },
  { slug: 'svc-office-design', name: 'オフィスづくり（レイアウト・家具・空間設計）', desc: 'レイアウトの検討から、家具・電話・ネットワーク・複合機の手配まで、ひとつの窓口でご相談いただけます。', href: 'office-design.html' },
  { slug: 'svc-igreez', name: '節電・アイグリーズ', desc: '業務用エアコンの室外機に後付けする、空調のデマンド制御による節電システムです。', href: 'service.html#k-energy' },
];

// シャープの法人向け商品（簡易版の詳細ページを作る）。koto は問い合わせの関心分野（contact.html の topic）
const S = 'シャープ公式サイト';
export const lineup = [
  // 表示・サイネージ
  { slug: 'sharp-info-display', uses: [["オフィスの受付","来訪者向けのご案内や会社紹介を映します。"],["工場の朝礼・連絡","作業の注意事項や連絡を、通路や休憩所で伝えます。"],["商業施設・店舗の入口","フロア案内やおすすめ情報を、人の目に留まる場所で表示します。"]], name: 'インフォメーションディスプレイ', en: 'Information Display', koto: 'place', desc: 'デジタルサイネージに使う業務用のディスプレイです。表示する機器と、映像や情報を配信するしくみを組み合わせて使います。', url: 'https://jp.sharp/business/lcd-display/' },
  { slug: 'sharp-eposter', uses: [["店舗のセール告知","紙のPOPを貼り替える手間なく、表示を書き換えられます。"],["病院・介護施設の掲示","面会時間やお知らせなど、変わりやすい情報を離れた場所から更新できます。"],["学校・自治体窓口の案内","行事の予定や窓口のお知らせを、掲示板代わりに表示します。"]], name: '電子ペーパーディスプレイ ePoster', en: 'ePoster', koto: 'place', desc: '紙のポスターやPOPの代わりに使える、電子ペーパーのディスプレイです。表示の書き換えや、離れた場所からの管理ができます。', url: 'https://smj.jp.sharp/bs/eposter/' },
  { slug: 'sharp-led-display', uses: [["商業施設やショールーム","設置場所に合わせた大きな画面で、映像や催事の案内を映します。"],["会議室・セミナー会場","大人数に向けて、資料や映像を大きく映します。"],["自治体の庁舎ホール","広いスペースで、イベントや広報の映像を流します。"]], name: 'LEDディスプレイ', en: 'LED Display', koto: 'place', desc: '設置する場所に合わせてLEDのモジュールを組み合わせ、店舗や会議室などで大きな画面の映像を映すディスプレイです。', url: 'https://smj.jp.sharp/bs/led-display/' },
  { slug: 'sharp-esignage', uses: [["複数店舗への一括配信","本部で作った内容を、店舗ごとの場所や時間に合わせて配信します。"],["工場・建設会社の事務所","安全の呼びかけを、決めた時間帯に表示します。"],["病院・自治体の複数拠点","拠点のサイネージを、離れた場所からまとめて管理します。"]], name: 'サイネージ配信 e-Signage S／e-Signage SX', en: 'e-Signage', koto: 'place', desc: 'サイネージに映す内容をまとめて管理し、場所や時間に合わせて配信するソフトウェア（e-Signage S）と、導入・配信・監視をクラウドで行い、複数の拠点もまとめて管理できるサービス（e-Signage SX）です。', url: 'https://jp.sharp/business/digital-signage/e-signagesx/', url2: ['https://jp.sharp/business/lcd-display/lineup/e-signages/', 'e-Signage S（シャープ公式サイト）'] },
  { slug: 'sharp-projector', uses: [["会議室での打ち合わせ","資料を手軽に大きな画面で映して、共有します。"],["学校の教室","授業の教材や映像を、クラス全員に見せます。"],["建設・製造の安全教育","研修用の資料や映像を、会議室や休憩室で映します。"]], name: 'プロジェクター', en: 'Projector', koto: 'place', desc: '会議室や教室などで、手軽に大きな画面を映せるプロジェクターです。', url: 'https://smj.jp.sharp/bs/projector/' },
  { slug: 'sharp-aquos', uses: [["ホテルの客室・ロビー","客室の設備として、またロビーでの案内表示に使います。"],["介護施設の共用スペース","インターネット対応の画面で、番組や情報を入居者に届けます。"],["オフィスの待合・休憩室","来客を迎えるスペースで、ニュースや会社の映像を流します。"]], name: '業務用 AQUOS（液晶テレビ）', en: 'AQUOS for Business', koto: 'place', desc: 'ホテルや施設などで使える、インターネットにも対応した法人向けの液晶テレビです。', url: 'https://jp.sharp/business/aquos/' },
  { slug: 'sharp-color-display', uses: [["写真・映像の編集","色の正確さが求められる、撮影後の編集作業に使います。"],["小売・飲食の販促物制作","商品写真やメニューの色味を確かめながら、チラシやWeb用の素材を整えます。"],["建設・製造の記録写真の整理","現場や製品の写真の色を確認しながら、資料を作ります。"]], name: 'カラーマネジメントディスプレイ', en: 'Color Management Display', koto: 'place', desc: '写真や映像の撮影・編集など、色の正確さが求められるコンテンツ制作向けのディスプレイです。', url: 'https://jp.sharp/business/color-management-display/lineup/8mb32c1/' },
  // 会議・オフィスDX
  { slug: 'sharp-teleoffice', uses: [["拠点間の会議","離れた支店や工場と、映像と資料を共有しながら打ち合わせします。"],["自治体・学校のオンライン打ち合わせ","遠方の関係者と、顔を見て資料に書き込みながら話し合います。"],["建設現場と事務所の連絡","現場と事務所をつないで、図面や状況を共有します。"]], name: 'クラウド型Web会議 TeleOffice', en: 'TeleOffice', koto: 'place', desc: 'インターネットを通じて、離れた参加者と映像・音声・資料への書き込みを共有できるWeb会議のサービスです。', url: 'https://smj.jp.sharp/bs/teleoffice/' },
  { slug: 'sharp-eassistant', uses: [["社内会議の議事録づくり","会議の音声を文字に起こし、要約して記録にまとめる負担を減らします。"],["自治体・学校の会議記録","打ち合わせの内容を文字で残し、共有します。"],["医療・介護のカンファレンス","音声をクラウドに送らずに処理するため、扱いに配慮したい会議の記録に向いています。"]], name: '議事録作成支援 eAssistant Minutes', en: 'eAssistant Minutes', koto: 'place', desc: '会議の音声を文字に起こし、要約して議事録づくりを助けるソリューションです。音声をクラウドに送らずに処理します。', url: 'https://smj.jp.sharp/bs/eassistant/minutes/' },
  { slug: 'sharp-cocoro-office', uses: [["一般オフィスの会議","Web会議や資料のクラウド保存をつなげて使います。"],["小売・飲食の本部と店舗","勤怠の管理を、離れた拠点とも揃えて行います。"],["建設・製造の事務所","現場と事務所で、働く時間の管理を進めます。"]], name: 'スマートオフィスサービス COCORO OFFICE', en: 'COCORO OFFICE', koto: 'office', desc: 'オフィスの機器と使う人をつなぎ、Web会議やクラウドへの保存、勤怠管理などで働き方を支えるサービスです。', url: 'https://jp.sharp/business/cocoro-office/' },
  // 通信・モバイル
  { slug: 'sharp-smartphone', uses: [["外回りの営業","社外でも、業務用の端末として連絡や確認に使います。"],["建設・製造の現場","現場の写真や報告を、手元の端末から送ります。"],["医療・介護の訪問先","訪問先で記録を確認するなど、持ち運んで使います。"]], name: '法人向けスマートフォン・タブレット', en: 'Smartphone for Business', koto: 'ict', desc: '法人向けのスマートフォン、携帯電話、タブレット、ルーターです。業務で使うためのセキュリティ機能を備えています。', url: 'https://k-tai.sharp.co.jp/business/' },
  { slug: 'sharp-linc', uses: [["社員のスマートフォン管理","配布した端末をまとめて管理し、情報漏えいに備えます。"],["店舗スタッフの共用端末","複数店舗の端末を、本部からまとめて管理します。"],["学校・自治体の端末配布","配布した端末の状態を、まとめて確認します。"]], name: 'スマホ管理 LINC Biz emm', en: 'LINC Biz emm', koto: 'ict', desc: '業務で使うスマートフォンなどのモバイル端末をまとめて管理し、情報漏えいを防ぐためのソリューションです。', url: 'https://k-tai.sharp.co.jp/business/linc_biz_emm/' },
  { slug: 'sharp-robohon', uses: [["オフィスの受付","会話ができる端末として、来訪者を迎える場面に使えます。"],["介護施設のレクリエーション","歌やダンスで、入居者の方との時間を楽しくします。"],["学校や店舗のイベント","専用アプリを使って、催しの案内役にします。"]], name: 'ロボット端末 RoBoHoN（ロボホン）', en: 'RoBoHoN', koto: 'other', desc: '会話や歌、ダンスのほか、専用アプリでさまざまな使い方ができる、シャープのロボット型の端末です。', url: 'https://robohon.com/' },
  { slug: 'sharp-satellite', uses: [["建設現場・山間部","通信回線が届きにくい場所で、衛星通信でつながる環境をつくります。"],["船舶や運搬車両","移動しながら衛星通信でつながる環境をつくります。"],["自治体の災害への備え","通常の回線が使えない場面を想定し、連絡手段の一つにします。"]], name: '衛星通信 ユーザーターミナル', en: 'Satellite User Terminal', koto: 'ict', desc: '船や車両などに載せて、衛星通信でつながる環境をつくるアンテナ端末です。', url: 'https://jp.sharp/business/lp/satellite_ut/' },
  // 安全管理
  { slug: 'sharp-camera', uses: [["店舗・倉庫の見守り","営業時間外も、離れた場所から映像を見たり記録したりします。"],["工場や建設現場の安全管理","現場の様子を確認し、記録に残します。"],["学校・施設の出入口","出入りの様子を映像で記録します。"]], name: 'ネットワーク（監視）カメラ', en: 'Network Camera', koto: 'ict', desc: '施設の映像を、離れた場所から見たり記録したりできる法人向けのネットワークカメラです。', url: 'https://jp.sharp/business/security-camera/' },
  { slug: 'sharp-3zero', uses: [["運送・物流の始業点呼","運転前の検査を、スマートフォンで行い記録します。"],["建設会社の社用車管理","顔認証で本人確認をして、記録をクラウドで管理します。"],["営業車を使う一般企業","検査と報告の記録を、クラウドでまとめて確認します。"]], name: 'アルコールチェック管理 スリーゼロ', en: 'Alcohol Check', koto: 'ict', desc: '顔認証による本人確認とスマートフォンでの検査・報告で、アルコールチェックの記録をクラウドで管理するサービスです。', url: 'https://alc.aiotcloud.co.jp/' },
  // 店舗・流通
  { slug: 'sharp-pos', uses: [["飲食店の注文・会計","業種に合わせた組み合わせで、販売の情報を管理します。"],["小売店のレジ業務","売上の情報を集めて、店舗運営に役立てます。"],["複数店舗の売上管理","店舗ごとの販売情報を、まとめて確認します。"]], name: 'POSターミナル', en: 'POS Terminal', koto: 'other', desc: '飲食・小売など業種に合わせて、POSの端末とソフトウェアを組み合わせてご提案する、販売時点の情報を管理するしくみです。', url: 'https://smj.jp.sharp/bs/pos/' },
  { slug: 'sharp-register', uses: [["個人経営の小売店","日々の会計に使う、電子式のレジとして使います。"],["飲食店のカウンター","会計と領収証の発行を、レジで行います。"],["学校・施設の売店","売店の会計を、わかりやすい操作で行います。"]], name: 'レジスタ（電子レジ）', en: 'Cash Register', koto: 'other', desc: '店舗の会計に使う電子式のレジスタです。領収証の印刷や、税の制度への対応についても公式サイトで案内されています。', url: 'https://jp.sharp/business/register/' },
  { slug: 'sharp-handy', uses: [["倉庫・物流の検品","バーコードを読み取り、入荷した荷物を確認します。"],["小売店の棚卸","店頭や在庫の商品を、端末で数えて記録します。"],["工場の部品管理","部品の在庫を現場で確認し、記録に残します。"]], name: 'ハンディターミナル', en: 'Handy Terminal', koto: 'other', desc: 'バーコードの読み取りや通信の機能を備えた業務用の携帯端末です。検品・棚卸・在庫管理などの現場作業に使います。', url: 'https://smj.jp.sharp/bs/ht/' },
  { slug: 'sharp-ss', uses: [["ガソリンスタンドの店頭会計","給油や商品の会計を、POS端末で行います。"],["スタンドの販促","お客様向けの案内や企画を、運営の中で進めます。"],["スタンド運営の日常業務","店頭業務を、ソリューションで支えます。"]], name: 'ガソリンスタンド向けソリューション（SS-POS など）', en: 'Service Station', koto: 'other', desc: 'ガソリンスタンドの店頭業務を担うPOS端末（SS-POS）や販促の支援など、スタンドの運営を支えるソリューションです。', url: 'https://smj.jp.sharp/bs/ss/', url2: ['https://smj.jp.sharp/bs/ss/ss-pos/', 'SS-POSターミナル（シャープ公式サイト）'] },
  { slug: 'sharp-callbell', uses: [["飲食店の受け渡しカウンター","呼び出しで、お客様をお待たせする不安をやわらげます。"],["病院・薬局の窓口","番号で呼び出し、窓口の混雑をやわらげます。"],["自治体の窓口","手続きの順番を知らせ、待っている方の負担を減らします。"]], name: 'コールベルシステム', en: 'Call Bell', koto: 'other', desc: 'カウンターの混雑をやわらげ、店舗の運営を効率よくするための呼び出しのしくみです。', url: 'https://jp.sharp/business/callbell/' },
  { slug: 'sharp-speaker', uses: [["市役所・区役所の窓口","パーティション越しでも、声を聞き取りやすくします。"],["病院・薬局の受付","マスク越しの会話でも、伝わりやすくします。"],["銀行・オフィスの受付","カウンター越しの案内をスムーズにします。"]], name: '窓口用スピーカーシステム', en: 'Speaker System', koto: 'other', desc: '窓口で使うマイク内蔵のスピーカーです。マスクやパーティション越しでも、声を聞き取りやすくします。', url: 'https://jp.sharp/business/speaker-system/' },
  { slug: 'sharp-cookware', uses: [["飲食店の厨房","作り置きした料理や食材を、見やすい画面と操作で温めます。"],["コンビニ・小売店のバックヤード","店頭に出す食品を、手早く温めます。"],["病院・介護施設の食事準備","用意した食事を、配膳前に温め直します。"]], name: '業務用厨房機器（業務用電子レンジ）', en: 'Commercial Microwave', koto: 'other', desc: '見やすい液晶と操作しやすいボタンを備えた、店舗で食品を温めるための業務用の電子レンジです。', url: 'https://jp.sharp/business/cookware/' },
  { slug: 'sharp-laundry', uses: [["コインランドリー","洗いから乾燥までを自動で行います。"],["介護施設・宿泊施設のリネン","洗濯物をまとめて洗う場面に使います。"],["製造・建設会社の作業着","会社で作業着を洗う場に使います。"]], name: '業務用洗濯機', en: 'Commercial Laundry', koto: 'other', desc: 'コイン式や靴用、ドラム式などの機種で、洗いから乾燥までを自動で行う業務用ランドリー向けの洗濯機です。', url: 'https://jp.sharp/business/sentaku/' },
  { slug: 'sharp-parking', uses: [["店舗・商業施設の駐車場","ロック板やゲートなしで、入出庫と精算を行います。"],["病院・施設の来客用駐車場","駐車場の運営状況を、まとめて管理します。"],["自治体・学校の駐車場","敷地内のスペースを、駐車場として運営します。"]], name: 'コインパーキングシステム', en: 'Coin Parking', koto: 'other', desc: 'ロック板やゲートを使わずに入出庫と料金の精算を行い、駐車場の運営状況を管理するシステムです。', url: 'https://smj.jp.sharp/bs/parking/' },
  { slug: 'sharp-tekion', uses: [["食品の配送","運ぶ商品に合わせた温度で、低温のまま届けます。"],["医療・介護向けの配送","温度に気をつけたい品を、ドライアイスの代わりに運びます。"],["通販・小売の発送","繰り返し使える蓄冷材として、発送に使います。"]], name: '物流用適温蓄冷材', en: 'Cold Storage Material', koto: 'other', desc: 'ドライアイスの代わりに繰り返し使える蓄冷材です。運ぶ商品に合わせた温度で、低温のまま輸送できます。', url: 'https://jp.sharp/business/tekion/logistics/products/tkm22/' },
  // 空調・環境・健康
  { slug: 'sharp-smartconsole', uses: [["複数階のオフィス","エアコンや空気清浄機を、フロアをまたいで管理します。"],["学校・自治体の施設","部屋の温度と湿度を、離れた場所から確認します。"],["病院・介護施設","複数の部屋の運転状態を、パソコンやタブレットでまとめて見ます。"]], name: '集中管理システム SMART CONSOLE', en: 'SMART CONSOLE', koto: 'place', desc: 'エアコンや空気清浄機の運転状態と、部屋の温度・湿度を、パソコンやタブレットから離れた場所でまとめて管理するシステムです。', url: 'https://jp.sharp/business/smartconsole/' },
  { slug: 'sharp-aircon', uses: [["社宅・寮の設備","住宅設備として、清潔に保てるエアコンを入れます。"],["介護施設の居室","カビを抑えて、清潔に保ちたい居室に使います。"],["自治体の公営住宅","省エネに配慮した設備として検討します。"]], name: '住宅設備用エアコン', en: 'Air Conditioner', koto: 'place', desc: 'カビを抑えて清潔に保つことと、省エネに配慮した、住宅設備向けのエアコンです。', url: 'https://jp.sharp/business/aircon/' },
  { slug: 'sharp-photocatalyst', uses: [["オフィスの共用スペース","室内の光を使って、においの成分を分解します。"],["飲食店・店舗","においが気になる場所の材料として使います。"],["病院・介護施設の居室","室内の光で働くため、日常の空間に取り入れられます。"]], name: '光触媒', en: 'Photocatalyst', koto: 'place', desc: '蛍光灯やLEDなど室内の光でも働き、触れたにおいの成分などを分解する光触媒の材料です。', url: 'https://jp.sharp/business/photocatalyst/biz/' },
  { slug: 'sharp-ice-slurry', uses: [["建設現場の休憩所","暑い日の休憩に、冷たい飲み物を用意します。"],["工場・物流倉庫","暑さ対策として、従業員に冷たい飲み物を出します。"],["学校・介護施設","市販のペットボトル飲料を、細かな氷入りの一杯にします。"]], name: 'アイススラリー冷蔵庫', en: 'Ice Slurry Refrigerator', koto: 'place', desc: '市販のペットボトル飲料を凍る手前の状態で冷やし、刺激を与えると細かな氷の入った飲み物にできる冷蔵庫です。', url: 'https://jp.sharp/business/reizo/' },
  { slug: 'sharp-wellebe', uses: [["介護施設の見守り","顔認証と同時に、体に触れずに心拍や体温を記録します。"],["オフィスの入口","出社時の心拍や体温を、記録として残します。"],["工場・建設現場の朝の確認","作業前の体調を、記録として残します。"]], name: '非接触ヘルスケアセンシング', en: 'Healthcare Sensing', koto: 'other', desc: '顔認証と同時に、体に触れずに心拍や体温などを測ってクラウドに記録し、見守りや健康管理を支えるしくみです。', url: 'https://jp.sharp/business/i-wellebe/' },
  { slug: 'sharp-bitescan', uses: [["健康経営の取り組み","社員が自分の食べ方を見直すきっかけにします。"],["学校の食育","噛む回数を目に見える形にして、食事の学びに使います。"],["介護・医療の現場","食べ方を確認する場面の手がかりにします。"]], name: '咀嚼計 bitescan（バイトスキャン）', en: 'bitescan', koto: 'other', desc: '耳に掛けて使う咀嚼計です。噛んだ回数や食べ方をスマートフォンに表示し、食べ方を見直すきっかけをつくります。', url: 'https://jp.sharp/business/bitescan/' },
  { slug: 'sharp-femtech', uses: [["オフィスの女性用トイレ","急な生理への備えとして、設置します。"],["学校・自治体の公共施設","急な場面でも、手をかざして取り出せます。"],["工場・店舗の休憩室","働く人が安心して過ごせる職場づくりに取り入れます。"]], name: '生理用ナプキン IoTディスペンサー', en: 'Femtech Dispenser', koto: 'other', desc: '手をかざすだけで生理用ナプキンを1枚ずつ取り出せるディスペンサーです。職場や施設での急な生理への備えになります。', url: 'https://jp.sharp/business/femtech/' },
  // エネルギー
  { slug: 'sharp-solar', uses: [["工場・倉庫の屋根","屋根で発電した電気を自社で使います。"],["商業施設・店舗の屋根","電気代の削減や、脱炭素への取り組みに使います。"],["学校・自治体の施設","施設の屋根を、発電に活用します。"]], name: '産業用 太陽光発電システム', en: 'Solar Power for Business', koto: 'energy', desc: '会社の屋根などで発電した電気を自社で使い、電気代の削減や脱炭素への取り組みを支える、法人向けの太陽光発電システムです。', url: 'https://jp.sharp/business/solar/' },
  { slug: 'sharp-solar-home', uses: [["社宅・寮","住宅向けの太陽光発電や蓄電池を、設備として入れます。"],["建設・住宅事業者の販売住宅","住宅を扱う事業者としての導入を相談します。"],["自治体の公営住宅","住宅設備として、導入を検討します。"]], name: '住宅用 太陽光発電・蓄電池', en: 'Solar Power for Home', koto: 'energy', desc: '住宅向けの太陽光発電・蓄電池などのシステムです。社宅や住宅を扱う事業者様のご相談にも対応します。', url: 'https://jp.sharp/sunvista/' },
  { slug: 'sharp-led', uses: [["工場・倉庫の照明","施設の照明を、省エネのLEDにします。"],["店舗・駐車場の屋外照明","センサー制御などを使って、点灯を調整します。"],["学校・自治体の施設","明るさの調整で、使い方に合わせた照明にします。"]], name: 'LED照明', en: 'LED Lighting', koto: 'energy', desc: '施設・倉庫・屋外などの照明を省エネにする法人向けのLED照明です。明るさの調整やセンサーによる制御にも対応します。', url: 'https://jp.sharp/business/led_lighting/' },
  // 製造・物流
  { slug: 'sharp-umsaas', uses: [["製造業の受発注管理","見積から受発注までを、まとめて管理します。"],["生産管理","生産の状況を一つのシステムで扱います。"],["複数部門の情報共有","見積から生産管理までの情報を、部門をまたいで扱います。"]], name: '製造業向けクラウドERP UM SaaS Cloud', en: 'UM SaaS Cloud', koto: 'other', desc: '見積から受発注、生産管理までをまとめて扱える、製造業向けのクラウド型の基幹システムです。', url: 'https://www.umsaascloud.jp/' },
  { slug: 'sharp-iot', uses: [["工場の設備データの見える化","設備のデータを集めて、現場の課題を整理します。"],["保守の計画づくり","機器・クラウド・運用保守まで含めて相談できます。"],["現場の課題の洗い出し","課題の整理から、導入後の運用まで一緒に進めます。"]], name: '製造業向け IoTソリューション', en: 'IoT Solution', koto: 'other', desc: '工場の設備のデータを集めて見える化し、課題の整理から機器・クラウド・運用保守までまとめて支援するソリューションです。', url: 'https://jp.sharp/business/iot_solution/' },
  { slug: 'sharp-wiziot', uses: [["工場の設備点検","スマートフォンをメーターにかざして、値を読み取ります。"],["ビル・施設の設備管理","点検の記録と承認を、デジタルで進めます。"],["日報づくり","点検結果から、日報までをデジタルでまとめます。"]], name: '設備点検DX WIZIoT（ウィジオ）', en: 'WIZIoT', koto: 'other', desc: 'スマートフォンをメーターにかざして点検の値を読み取り、記録・承認・日報づくりまでデジタルにする設備点検のサービスです。', url: 'https://iot.aiotcloud.co.jp/' },
  { slug: 'sharp-agv', uses: [["工場の部品搬送","部品を無人の搬送車で運びます。"],["倉庫の荷物の移動","運ぶ前後の作業も、あわせて自動にします。"],["物流センターの構内搬送","人手での運搬を減らす場面に使います。"]], name: '自動搬送装置（AGV）', en: 'AGV', koto: 'other', desc: '工場や倉庫で部品などを自動で運ぶ無人の搬送車です。運ぶ前後の作業もあわせて自動にできます。', url: 'https://jp.sharp/business/agv/' },
  { slug: 'sharp-dps', uses: [["倉庫のピッキング","光・音・振動で、取るべき商品を知らせます。"],["小売・通販の仕分け","仕分けの作業を、表示器で支えます。"],["工場の部品ピッキング","部品の取り間違いに気をつけたい場面に使います。"]], name: 'デジタルピッキングシステム', en: 'Digital Picking', koto: 'other', desc: '無線式の表示器で、ピッキングや仕分けの作業を光・音・振動で知らせて支えるシステムです。', url: 'https://jp.sharp/business/dps/' },
  { slug: 'sharp-rfid', uses: [["倉庫の入出庫管理","電波でタグを読み取り、ものの動きを記録します。"],["工場の部品追跡","部品や仕掛品の流れを追って、作業のミスを減らします。"],["小売の在庫確認","店舗の商品の動きを、記録して把握します。"]], name: 'RFIDシステム', en: 'RFID', koto: 'other', desc: '電波でタグの情報を読み取り、ものの動きを記録・追跡して、物流や工場の作業のミスを減らすシステムです。', url: 'https://jp.sharp/business/rfid/' },
].map((p) => ({ ...p, maker: 'SHARP', srcName: S }));

// 取り扱い商品・サービスのカテゴリ。items は products.mjs の slug、lineup の slug、services の slug
export const PCATS = [
  { id: 'print', ja: '印刷・複合機・OA機器', en: 'PRINT & OA', lead: '複合機・プリンター・スキャナーから、消耗品・修理・レンタルまで', items: ['copy', 'gift-printer', 'laser-printer', 'inkjet-printer', 'large-printer', 'scanner', 'toner-ink', 'maintenance', 'oa-rental'], sol: ['paper-cost', 'downtime', 'paperwork'], guide: [['月にどれくらい印刷するか','枚数が多いか少ないかで、向く機種や契約の形が変わります。繁忙期の増え方も含めて、まず現状を把握しましょう。'],['カラーとモノクロの比率','社内資料中心か、お客様向け資料が多いかで必要な機能が違います。カラーの用途を絞ると、無駄な出力も見直せます。'],['買取・リース・レンタルのどれが合うか','使う期間や入れ替えの頻度、初期費用の考え方で向き不向きがあります。数年先の事業計画とあわせて検討します。'],['保守と消耗品の窓口','故障や紙詰まり、トナー切れのときに、どこへ連絡するかを一本化できると現場が楽になります。対応の範囲と流れを事前に確認します。']] },
  { id: 'ict', ja: 'パソコン・電話・通信', en: 'PC & COMMUNICATION', lead: 'パソコン、ビジネスフォン、法人向けスマートフォンまで', items: ['pc', 'business-phone', 'svc-cyberprotect', 'sharp-smartphone', 'sharp-linc', 'sharp-satellite', 'sharp-robohon'], sol: ['phone-cost', 'remote-work', 'mobile-manage', 'office-move'], guide: [['使う人と使い方','事務、営業、外出の多い人など、役割ごとに必要な性能や持ち運びやすさは異なります。全員同じ仕様にこだわらず見極めます。'],['社外からの利用と連絡手段','在宅や外出先でも、電話や会議、社内システムを使えるかを確認します。代表電話や内線の運用も含めて考えます。'],['端末と回線の管理のしやすさ','台数が増えると、設定や更新、紛失時の対応が負担になります。誰がどこまで管理するかを決めておきます。'],['入れ替えの時期とサポート','古い機器を使い続けるリスクと、買い替えの手間のバランスを見ます。導入後の相談先があるかも大切です。']] },
  { id: 'device', ja: 'パソコン周辺機器・ネットワーク', en: 'DEVICES & NETWORK', lead: 'パソコン・モニター・Web会議の機器から、Wi-Fi・サーバー・初期設定まで', items: ['notebook-pc', 'desktop-pc', 'monitor', 'pc-peripherals', 'web-meeting-device', 'headset', 'network', 'nas', 'server', 'ups', 'software', 'pc-kitting', 'pc-disposal'], sol: ['remote-work', 'office-move', 'backup', 'bcp', 'cyber-security'], guide: [['使う人と業務', '事務、営業、設計など、役割ごとに必要な性能や画面の大きさは違います。全員を同じ仕様にそろえるかどうかも含めて考えます。'], ['いま使っている機器の状態', '台数、買った時期、サポートの期限を確認します。入れ替えの順番を決める手がかりになります。'], ['データの置き場所と守り方', 'ファイルをどこに保存し、どう共有し、どうバックアップするかを決めておきます。'], ['設定と入れ替えの手間', '初期設定やデータの移行、古い機器のデータ消去まで、誰がどこまで行うかを確認します。']] },
  { id: 'supply', ja: '事務機器・オフィス用品', en: 'OFFICE SUPPLIES', lead: 'シュレッダー、ラベルプリンター、タイムレコーダーから、用紙・消耗品まで', items: ['shredder', 'label-printer', 'time-recorder', 'office-supply', 'toner-ink'], sol: ['paper-cost', 'paperwork', 'document-find'], guide: [['どこで、誰が使うか', '部署ごとに置くか、共用にするかで、向く大きさや台数が変わります。'], ['扱う書類と情報', '個人情報や社外秘の書類が多いかどうかで、必要な機器が変わります。'], ['消耗品の発注の手間', '誰が、いつ、どこへ発注しているかを確認し、窓口をまとめられるかを考えます。'], ['ほかの業務とのつながり', '勤怠と給与計算、ラベルと在庫管理など、前後の業務とあわせて選びます。']] },
  { id: 'security', ja: 'セキュリティ・安全管理', en: 'SECURITY & SAFETY', lead: 'サイバー攻撃への備えから、防犯カメラ、アルコールチェックまで', items: ['svc-cyberprotect', 'security', 'sharp-camera', 'sharp-3zero', 'sharp-linc'], sol: ['cyber-security', 'surveillance', 'alcohol-check', 'mobile-manage'], guide: [['守りたいものは何か','顧客情報、業務データ、現場の安全など、まず守る対象を整理します。対象が決まると、必要な対策も絞り込めます。'],['現在の対策の抜けや偏り','ウイルス対策だけ、あるいは機器だけなど、対策が偏っていないかを確認します。人の運用ルールも含めて見直します。'],['社員が無理なく続けられるか','複雑な仕組みは、現場で守られなくなりがちです。日々の業務の流れに合う方法かどうかを重視します。'],['万一のときの連絡と対応','事故が起きたとき、誰が何をするかを決めておきます。相談できる窓口があるかも、選ぶ際の重要な観点です。']] },
  { id: 'ai', ja: 'AI活用・AIアプリ開発', en: 'AI', lead: '社内ナレッジ、問い合わせ・電話応対、文書・音声、営業・採用、画像認識・需要予測、RPA×AIまで', items: ['svc-aidev', 'ai-knowledge', 'ai-chat', 'ai-document', 'ai-sales', 'ai-app', 'ai-reading', 'ai-custom', 'ai-literacy', 'ai-voice', 'ai-phone', 'ai-vision', 'ai-forecast', 'ai-rpa', 'ai-marketing', 'ai-hiring', 'ai-translate', 'ai-training-ai', 'ai-signage-ai', 'ai-accounting', 'ai-quote', 'ai-crm', 'ai-safety', 'ai-agent', 'ai-helpdesk', 'ai-shift', 'ai-survey', 'ai-energy-ai', 'ai-inventory', 'ai-contract', 'ai-dashboard', 'ai-pkg-care', 'ai-pkg-build', 'ai-pkg-retail', 'ai-pkg-tourism', 'ai-pkg-school', 'ai-pkg-maker', 'ai-pkg-office', 'ai-pkg-public', 'ai-pkg-agri', 'ai-roleplay', 'ai-email', 'ai-onboarding'], sol: ['excel-person', 'inquiry-miss', 'paperwork', 'document-find'], guide: [['どの業務から始めるか', '効果が見えやすく、毎日くり返している業務から一つ選ぶと、手応えを確かめやすくなります。'], ['入力してよい情報', '社内の情報をAIに入れる前に、入れてよい情報と入れてはいけない情報を決めておきます。'], ['人が確認する手順', 'AIの回答や下書きを、誰がどのように確認してから使うかを決めておくと安心です。'], ['続けるための体制', '使い方の研修や、回答の質を見直す担当を決めておくと、導入後も使われ続けます。']] },
  { id: 'meeting', ja: '会議・オフィスDX', en: 'MEETING & DX', lead: '電子黒板、Web会議、議事録づくり、業務アプリ、AIまで', items: ['svc-aidev', 'bigpad', 'sharp-teleoffice', 'sharp-eassistant', 'sharp-cocoro-office', 'sharp-projector', 'svc-kintone'], sol: ['meeting', 'paperwork', 'remote-work', 'info-share'], guide: [['会議の目的と参加者','報告、検討、商談など、会議の種類で必要な道具は変わります。社内だけか、社外も参加するかも確認します。'],['今の会議で困っていること','準備に時間がかかる、記録が残らない、遠隔の人が話に入りにくいなど、具体的な悩みから出発します。'],['既存の機器や業務との相性','使っているパソコンや回線、業務ツールとつながるかを確かめます。新しい仕組みが現場の負担にならないようにします。'],['導入後の定着の支援','入れただけで使われなくなることを避けるため、操作説明や運用のサポートがあるかを確認します。']] },
  { id: 'display', ja: 'ディスプレイ・サイネージ', en: 'DISPLAY & SIGNAGE', lead: '店頭・受付・施設で、伝えたいことを映す', items: ['digital-signage', 'sharp-info-display', 'sharp-eposter', 'sharp-led-display', 'sharp-esignage', 'sharp-aquos', 'sharp-color-display'], sol: ['storefront', 'waiting-line', 'brand-message'], guide: [['誰に何を伝えたいか','来店客、受付の来訪者、従業員など、見る人と伝える内容を先に決めます。目的が決まると、表示の方法も選びやすくなります。'],['設置する場所の環境','明るさ、見る距離、人の通り方によって、向く表示機器は異なります。屋内か屋外かも重要な条件です。'],['内容を更新する手間','表示を入れ替える頻度と、更新する担当者を想定します。無理なく続けられる運用かを確認します。'],['設置・保守の体制','取り付けや配線、故障時の対応まで任せられるかを確かめます。設置後の相談先も確認しておきます。']] },
  { id: 'store', ja: '店舗・流通', en: 'RETAIL & STORE', lead: 'レジ・POSから、呼び出し、厨房、駐車場まで', items: ['sharp-pos', 'sharp-register', 'sharp-handy', 'sharp-callbell', 'sharp-speaker', 'sharp-cookware', 'sharp-laundry', 'sharp-ss', 'sharp-parking', 'sharp-tekion', 'svc-growthlab'], sol: ['store-checkout', 'waiting-line', 'inventory', 'restaurant'], guide: [['店の業態と運営の流れ','来店客の流れや注文の取り方、会計の方法は店ごとに違います。現場の動きに合う仕組みを選びます。'],['レジ・在庫・売上のつながり','レジだけでなく、在庫や売上の管理までつながるかを確認します。手作業の転記が残らないかも見ます。'],['スタッフの使いやすさ','新しく入った人でも迷わず操作できるかが大切です。忙しい時間帯に使う場面を想像して確かめます。'],['トラブル時の対応と支援','機器が止まったときの連絡先や、対応の早さの考え方を確認します。営業を止めない備えもあわせて検討します。']] },
  { id: 'factory', ja: '製造・物流の現場', en: 'FACTORY & LOGISTICS', lead: '生産管理、設備点検、搬送・ピッキングの自動化まで', items: ['sharp-umsaas', 'sharp-iot', 'sharp-wiziot', 'sharp-agv', 'sharp-dps', 'sharp-rfid', 'sharp-tekion'], sol: ['factory', 'inventory'], guide: [['現場の困りごとを絞る','生産の遅れ、点検の抜け、運搬の負担など、改善したい点を先に明確にします。一度にすべてを変えようとしない方が進めやすくなります。'],['今ある設備や仕組みとのつながり','既存の設備や管理方法を活かせるかを確認します。大きな入れ替えが必要かどうかも見極めます。'],['現場の人が使いこなせるか','操作や入力が現場の負担にならないかを確認します。現場の意見を聞きながら進めることが大切です。'],['小さく試して広げられるか','最初は一部の工程から試し、効果を確かめて広げる進め方もあります。段階的に導入できるかを相談します。']] },
  { id: 'env', ja: '空気・空調・オフィス環境', en: 'WORKPLACE', lead: 'オフィスのレイアウト・家具から、空気清浄機、空調管理まで', items: ['svc-office-design', 'air-cleaner', 'office-furniture', 'sharp-smartconsole', 'sharp-aircon', 'sharp-photocatalyst'], sol: ['air-quality', 'office-move', 'heat-stroke'], guide: [['空間の広さと使われ方','執務室、会議室、休憩室など、場所ごとに必要な対策は違います。人数や滞在時間も考慮して選びます。'],['困っていることの原因','においや乾燥、暑さ寒さ、動線の悪さなど、何が気になっているかを整理します。原因によって合う対策が変わります。'],['日々の手入れと管理の負担','フィルター交換や清掃など、続けるために必要な作業を確認します。誰が担当するかも決めておきます。'],['働く人の声を取り入れる','実際に使う人の意見が、満足度に直結します。導入前に、現場の要望を集めておくと選びやすくなります。']] },
  { id: 'health', ja: '働く人の健康・ヘルスケア', en: 'HEALTHCARE', lead: '暑さ対策や健康管理、女性が働きやすい職場づくりに', items: ['sharp-ice-slurry', 'sharp-wellebe', 'sharp-femtech', 'sharp-bitescan'], sol: ['heat-stroke', 'health-care', 'women-workplace'], guide: [['対象となる人と課題','現場で働く人、事務の人、女性の働きやすさなど、対象によって必要な取り組みは異なります。何を改善したいかを整理します。'],['無理なく続けられる内容か','負担が大きいと、取り組みが続きません。日々の業務に組み込みやすいかを確認します。'],['個人情報の取り扱い','健康に関わる情報は、扱いに配慮が必要です。誰がどこまで見られるか、管理の方法を確かめます。'],['会社の方針や制度との関係','健康経営や既存の制度と、どうつなげるかを考えます。社内に伝え、参加しやすくする工夫も大切です。']] },
  { id: 'energy', ja: 'エネルギー・節電', en: 'ENERGY', lead: '空調の節電、太陽光発電、LED照明まで', items: ['svc-igreez', 'sharp-solar', 'sharp-solar-home', 'sharp-led'], sol: ['energy-cost', 'decarbon'], guide: [['今のエネルギーの使い方','電気をどの時間帯に、どの設備でよく使うかを把握します。現状が見えると、手を付ける場所を決めやすくなります。'],['建物や設備の条件','屋根の状態、契約の種類、設備の古さなど、条件によって合う方法は変わります。まず現地での確認が必要です。'],['初期の負担と進め方','購入、リース、段階的な導入など、進め方は複数あります。会社の資金計画に合う方法を選びます。'],['導入後の管理と保守','設置後の点検や、不具合のときの対応を確認します。長く使うことを前提に、相談先を決めておきます。']] },
  { id: 'web', ja: 'Web・集客・ブランディング', en: 'WEB & BRANDING', lead: 'ホームページ、ブランディング、社内報まで', items: ['svc-web', 'svc-concierge', 'svc-branding', 'svc-newsletter', 'svc-growthlab'], sol: ['no-inquiry', 'brand-message', 'restaurant', 'info-share'], guide: [['誰に何を届けたいか','お客様や求職者など、見てほしい相手と伝えたい内容を整理します。目的が決まると、必要な内容もはっきりします。'],['ホームページの目的と成果の見方','問い合わせを増やしたいのか、会社を知ってもらいたいのかを決めます。何を見て判断するかも先に考えておきます。'],['公開後の更新と運用の体制','作って終わりにならないよう、誰が更新するかを決めます。制作会社に頼める範囲も確認しておきます。'],['自社らしさが伝わるか','他社と似た内容にならないよう、自社の強みや考え方を言葉にします。写真や文章の素材も事前に整えます。']] },
  { id: 'people', ja: '営業・人材育成・組織づくり', en: 'SALES & PEOPLE', lead: '営業の仕組み、人財育成、理念浸透、カスハラ対策まで', items: ['svc-growth', 'svc-teleapo', 'svc-communia', 'svc-inner', 'svc-consulting', 'svc-kasuhara'], sol: ['sales-team', 'new-clients', 'hiring', 'training', 'management', 'inner-branding', 'customer-harassment'], guide: [['組織の課題は何か','営業の成果、人の育成、定着、理念の共有など、困っていることを先に整理します。課題によって取り組み方が変わります。'],['現場で続く仕組みか','研修だけで終わらず、日々の行動に結びつくかを確認します。上司やチームでの振り返りの場も大切です。'],['経営層と現場の認識をそろえる','目指す姿を共有できていないと、取り組みが進みにくくなります。誰が関わるのかを決めてから始めます。'],['支援の範囲と進め方','助言だけか、実行まで伴走するのかなど、支援の形を確認します。社内の担当者が無理なく関われるかも見ます。']] },
];

// 専門サイト（課題・商品カテゴリとの対応。課題ページ・一覧ページの「専門サイトで詳しく」に出す）。img は assets からのパス（sites/ で始まるものはそのまま）
export const SITES = [
  { href: 'sites/growth/index.html', name: 'GROWTH PLUS+', en: 'SALES GROWTH', desc: '営業の成長を支えるアプリケーション。行動を習慣にし、人が育つ営業組織へ。', img: 'assets/gp-photo-hero.jpg', sols: ['sales-team', 'new-clients', 'training'], pcats: ['people'] },
  { href: 'sites/concierge/index.html', name: 'MBコンシェル', en: 'WEB', desc: 'ホームページ制作・ネットショップ構築・システム構築・Webマーケティングのご相談。', img: 'sites/concierge/chara/12-800.webp', sols: ['no-inquiry', 'brand-message', 'hiring'], pcats: ['web'] },
  { href: 'sites/kintone/index.html', name: 'kintone 導入支援', en: 'KINTONE', desc: '紙やExcelの業務を、専門家と一緒に進める「支援型導入」で仕組みに。', img: 'sites/kintone/assets/wp-content/themes/habakiri-child/images/kintone-img/mv--01.webp', sols: ['paperwork', 'info-share', 'inventory'], pcats: ['meeting'] },
  { href: 'sites/pcs/index.html', name: 'COMMUNIA', en: 'HUMAN DEVELOPMENT', desc: '人と組織の可能性をひらく、メディアブレインの人財育成プロジェクト。', img: 'sites/pcs/img/band-1920.webp', sols: ['training', 'hiring', 'management'], pcats: ['people'] },
  { href: 'sites/growth-lab/index.html', name: 'Growth Lab', en: 'DIGITAL FOR SHOPS', desc: '山梨のお店を、デジタルで育てる。まずはGoogleマップ（MEO）診断から。', img: 'assets/business/food-marimo-1200.jpg', sols: ['restaurant', 'store-checkout', 'storefront', 'waiting-line'], pcats: ['store', 'web'] },
  { href: 'sites/medicos/index.html#corp', name: 'メディコス 法人様向け体力測定', en: 'GROUP · HEALTH', desc: 'グループ会社メディコスの体力測定。社員の健康づくりや健康経営の取り組みに。', img: 'assets/works/medicos-2-1200.jpg', sols: ['health-care'], pcats: ['health'] },
  { href: 'sites/book/index.html', name: '代表・黒田の著書', en: 'BOOK', desc: '倒産の危機から、働きがいのある職場をつくるまで。代表が自社で実践してきたこと。', img: 'assets/book-cover.webp', sols: ['management', 'inner-branding'], pcats: ['people'] },
];
