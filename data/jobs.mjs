// 募集要項（新卒採用・正社員）。給与は年俸制（月額220,000〜300,000円）で新卒は一律。2026-12-04 黒田さん指示: 新卒・セールスサポートは月額220,000〜300,000円、キャリア採用は月額250,000〜400,000円に統一。
// 出典: 求人掲載案_叩き台.xlsx（2026-10-28 黒田さん提供）。AI開発の応募資格は同日「未経験者でも大歓迎」の指示で不問に（経験は歓迎扱い）。キャリア採用は build.mjs の crReqTbl
const COMMON = {
  time: '9時〜18時',
  bonus: '年2回（7月・12月）※業績連動、または年俸制',
  allow: '通勤手当・役職手当・業務手当・家族手当・報奨手当・資格手当',
  holiday: '完全週休2日制（土・日）、祝日、夏季休暇、年末年始休暇、年次有給休暇（時間有給制度あり）、バースデー休暇、5連休制度、週休3日制（現在は月に1日）',
  ins: '労災保険・雇用保険・厚生年金・健康保険',
  welfare: '退職金制度・各種研修・資格取得補助・週休3日制・5連休制度・バースデー休暇・Family制度・リゾート宿泊施設・感謝のスイーツ・ランチ会・グループ優待購買・KAIZEN（業務改善提案）・家族手当・年次／月次表彰制度・リファラル採用褒賞・体力測定',
};
const row = (j) => [
  ['募集職種', j.title],
  ['雇用形態', j.emp || '正社員（フルタイム）'],
  ['募集人数', '若干名'],
  ['仕事内容', j.work],
  ['就業場所', '山梨県甲府市下石田2-14-8<small>転勤・出向はありません。</small>'],
  ['就業時間', j.time || COMMON.time],
  ['給与', `<b>${j.salary}</b>${j.salNote ? `<small>${j.salNote}</small>` : ''}`],
  ['賞与', COMMON.bonus],
  ['諸手当', COMMON.allow],
  ['休日・休暇', COMMON.holiday],
  ['応募資格', j.qual],
  ['経験', j.exp],
  ['加入保険等', COMMON.ins],
  ['その他福利厚生', COMMON.welfare],
];
export const NEW_JOBS = [
  { k: 'consulting', en: 'Field Sales', name: 'コンサルティング型提案営業', sub: '外勤営業', tag: '新卒採用',
    lead: '企業・団体・医療機関・官公庁のお客様の課題を聞き、OA機器やIT・Webのサービスを組み合わせて提案する外勤の法人営業です。',
    title: 'コンサルティング型提案営業（外勤営業）', salary: '年俸制（月額 220,000〜300,000円）',
    work: `一般企業や法人団体、医療関係・官公庁など、あらゆるお取引先様の課題解決に貢献する仕事です。IT需要の拡大により、お困りごとのご相談が増えています。<br>OA機器やITコンテンツ・サービス、Webコンテンツ・マーケティングなどを活用し、それぞれのお客様に合ったサービスや製品をご提案します。教育体制も整っているため、営業職未経験の方も安心して活躍できます。<small>法人営業／対象顧客：既存・新規顧客／営業スタイル：提案型・ルート型／継続型営業／外勤営業</small>`,
    qual: '不問', exp: '不問' },
  { k: 'ai', en: 'AI Engineer', name: 'AI開発エンジニア', sub: '', tag: '未経験者大歓迎',
    lead: '企業向けに、AI・生成AIを活用した業務システムやツールの設計・開発を担当します。未経験者大歓迎です。',
    title: 'AI開発エンジニア', salary: '年俸制（月額 220,000〜300,000円）',
    work: `企業向けのAIを活用したシステム・サービスの開発をお任せします。<br>・AI／生成AIを活用した業務システム・ツールの設計、開発<br>・社内外の課題ヒアリングと、AI活用の提案<br>・既存サービス（Web制作・OA／IT商材等）へのAI機能の組み込み`,
    qual: '不問（未経験者大歓迎）<small>なぜ未経験者大歓迎なのか → <a href="recruit-ai-story.html" target="_blank" rel="noopener">ストーリーを読む ↗</a></small>',
    exp: '不問<small>あれば歓迎：Web系の開発経験（Python、JavaScript／TypeScriptなど）、API連携の経験</small>' },
  { k: 'dealer', en: 'Business Partner', name: 'ビジネスパートナー', sub: '内勤営業', tag: '新卒採用',
    lead: '全国のOA機器ディーラー様へ、プリンター消耗品やSHARP製品、IT商材を提案する内勤の法人営業です。',
    title: 'ビジネスパートナー（内勤営業）', salary: '年俸制（月額 220,000〜300,000円）',
    work: `全国のOA機器ディーラー様へ、プリンター消耗品やSHARP製品をはじめ、IT商材などさまざまな商品をご提案し、お取引先様に貢献する仕事です。お取引先様は上場企業から、ご夫婦で経営されているお店まで多岐にわたります。<br>既存のお客様へのご提案がほとんどで、教育体制も整っているため、営業未経験でも安心して働けます。<small>法人営業／対象顧客：既存顧客／営業スタイル：提案型・ルート型／継続型営業／内勤営業</small>`,
    qual: 'パソコン（Word、Excel）操作ができる方', exp: '不問' },
  // 2026-11-18 黒田さん指示: 新卒に総合職を追加（月額は営業職と同じ）
  { k: 'general', en: 'General Track', name: '総合職', sub: '', tag: '新卒採用',
    lead: '営業・企画・Web／IT・AI活用など幅広い仕事を経験し、将来は管理職・事業の責任者を目指す職種です。',
    title: '総合職', salary: '年俸制（月額 220,000〜300,000円）',
    work: `営業・企画・Web／IT・AI活用など、会社の幅広い仕事を経験しながら、自分の強みを見つけていく職種です。<br>配属は、入社後の研修とご本人の適性・希望をふまえて決めます。将来は管理職や事業の責任者として、会社を担う人材を目指していただきます。教育体制も整っているため、未経験でも安心して働けます。`,
    qual: '不問', exp: '不問' },
].map((j) => ({ ...j, rows: row(j) }));
export const JOB_NOTES = [
  ['試用期間', '6か月'],
  ['休日制度', '週休3日制と5連休制度は、入社から1年経過後に使えます。週休3日制は試験導入段階で、現在は月に1日の公休が取れる制度です。年間休日は140日以上（141日〜145日・実績による）です。賃金は変わりません。'],
  ['ファミリー制度', '社員本人、ご家族、ご友人などのお祝い金を年1万円まで支給します。'],
  ['資格取得手当', '資格取得にかかる費用と、合格時のお祝い金を支給します（対象の資格は社内で定めたものです）。'],
  ['インフルエンザワクチン接種補助', '年に1度、ワクチン接種の費用を会社が負担します。'],
  ['歓迎', '就職氷河期世代の方で、正社員として働く機会に恵まれなかった方を歓迎します。'],
];

// キャリア採用（中途採用）の募集要項。2026-11-18 黒田さん指示: 出典は採用サイト mb-recruit.com/job_offer/#mid-career の中途採用（項目・数字はそのまま）。
// 総合職（ゆくゆく管理職・幹部を目指す人）は同日追加。給与は他の中途職種と同じ範囲（同日 黒田さん確認済み）。
const MID_PLACE = '山梨県甲府市下石田2-14-8（一部テレワーク）<small>転勤・出向はありません。</small>';
const midRows = (j) => [
  ['募集職種', j.title],
  ['雇用形態', j.emp || '正社員（フルタイム）'],
  ['募集人数', j.num || '若干名'],
  ['仕事内容', j.work],
  ['就業場所', j.place || MID_PLACE],
  ...(j.age ? [['応募資格', j.age]] : []),
  ['就業時間', j.time || COMMON.time],
  ['給与', `<b>${j.salary}</b><small>${j.salNote || '※能力に応じて決定'}</small>`],
  ['賞与', '年2回（7月・12月）※業績連動'],
  ['諸手当', COMMON.allow],
  ['休日・休暇', COMMON.holiday],
  ['資格', j.qual],
  ['経験', j.exp],
  ['加入保険等', COMMON.ins],
  ['その他福利厚生', COMMON.welfare],
];
export const MID_JOBS = [
  { k: 'general', en: 'General Track', name: '総合職', sub: '将来の管理職・幹部候補', tag: 'キャリア採用', title: '総合職（将来の管理職・幹部候補）', salary: '年俸制（月額 250,000〜400,000円）',
    work: 'これまでの経験を生かしながら、営業・企画・Web／IT・AI活用など会社の幅広い仕事を担当します。<br>配属は、ご経験と適性・希望をふまえて決めます。ゆくゆくは管理職・幹部として、部門や事業を任せていきたい方を求めています。',
    qual: '不問', exp: '不問' },
  { k: 'consulting', en: 'Field Sales', name: 'コンサルティング型提案営業', sub: '外勤営業', tag: 'キャリア採用', title: 'コンサルティング型提案営業（外勤営業）', salary: '年俸制（月額 250,000〜400,000円）',
    work: '一般企業や法人団体、医療関係・官公庁など、あらゆるお取引先様の課題解決に貢献する仕事です。IT需要の拡大により、お困りごとのご相談が増えています。<br>OA機器やITコンテンツ・サービス、Webコンテンツ・マーケティングなどを活用し、それぞれのお客様に合ったサービスや製品をご提案します。教育体制も整っているため、営業職未経験の方も安心して活躍できます。<small>法人営業／対象顧客：既存・新規顧客／営業スタイル：提案型・ルート型／継続型営業／外勤営業</small>',
    qual: '不問', exp: '不問' },
  { k: 'dealer', en: 'Business Partner', name: 'ビジネスパートナー', sub: '内勤営業', tag: 'キャリア採用', title: 'ビジネスパートナー（内勤営業）', num: '3名', age: '35歳以下', salary: '年俸制（月額 250,000〜400,000円）',
    work: '全国のOA機器ディーラー様へ、プリンター消耗品やSHARP製品をはじめ、IT商材などさまざまな商品をご提案し、お取引先様に貢献する仕事です。お取引先様は上場企業から、ご夫婦で経営されているお店まで多岐にわたります。<br>既存のお客様へのご提案がほとんどで、教育体制も整っているため、営業未経験でも安心して働けます。<small>法人営業／対象顧客：既存顧客／営業スタイル：提案型・ルート型／継続型営業／内勤営業</small>',
    qual: 'パソコン（Word、Excel）操作ができる方', exp: '不問' },
  { k: 'maint', en: 'Field Service', name: 'OA機器の保守・メンテナンス', sub: '', tag: '経験者優遇', title: 'OA機器の保守・メンテナンス', place: '山梨県甲府市下石田2-14-8<small>転勤・出向はありません。</small>', age: '定年（65歳）を上限（経験者優遇）', salary: '年俸制（月額 250,000〜400,000円）',
    work: 'OA機器（複写機など）の保守とメンテナンスの仕事です。山梨県内のお客様先へ訪問し、機材のトラブルなどに対応します。<br>経験者優遇ですが、未経験の方のご応募も歓迎します。先輩社員からノウハウを学べる教育体制があります。お客様から直接「ありがとう」をいただける機会が多い仕事です。',
    qual: 'パソコン（Word、Excel）操作ができる方<br>普通自動車運転免許', exp: '不問' },
  { k: 'front', en: 'Front-end Engineer', name: 'フロントエンドエンジニア', sub: 'コーダー', tag: '急募', title: 'フロントエンドエンジニア（コーダー）', num: '1名', place: '山梨県甲府市下石田2-14-8（原則出社）<small>転勤・出向はありません。</small>', age: '35歳以下<small>ECサイト・Webサイト制作の経験がある方を歓迎します。</small>', salary: '年俸制（月額 250,000〜400,000円）',
    work: '企業・法人向けのWebサイト制作を中心に、フロントエンドの業務を担当します。<br>・ホームページ、ECサイトなどのWebサイト構築（HTML／CSS／JavaScript など）<br>・WordPressなどCMSを使ったサイト制作・カスタマイズ<br>・デザイナー・ディレクターと連携した制作進行のサポート<br>・（可能な方）デザイン業務のディレクション、仕様の調整・改善提案<br>社内に制作体制があり、チームで協力しながら進めます。',
    qual: '普通自動車運転免許', exp: '不問<small>ECサイトなどの構築経験があれば尚可</small>' },
  // 2026-11-27 黒田さん指示: キャリア採用にAI開発（未経験可）を追加。仕事内容・資格・経験は新卒のAI開発と同じ。給与は月給250,000〜450,000円（2026-11-28 黒田さん回答。2026-12-04 指示で年俸制 月額250,000〜400,000円に変更済み）
  { k: 'ai', en: 'AI Engineer', name: 'AI開発エンジニア', sub: '未経験可', tag: '未経験可', title: 'AI開発エンジニア（未経験可）', salary: '年俸制（月額 250,000〜400,000円）',
    work: '企業向けのAIを活用したシステム・サービスの開発をお任せします。<br>・AI／生成AIを活用した業務システム・ツールの設計、開発<br>・社内外の課題ヒアリングと、AI活用の提案<br>・既存サービス（Web制作・OA／IT商材等）へのAI機能の組み込み',
    qual: '不問（未経験可）<small>なぜ未経験者大歓迎なのか → <a href="recruit-ai-story.html" target="_blank" rel="noopener">ストーリーを読む ↗</a></small>',
    exp: '不問<small>あれば歓迎：Web系の開発経験（Python、JavaScript／TypeScriptなど）、API連携の経験</small>' },
].map((j) => ({ ...j, rows: midRows(j) }));

// セールスサポート（新卒・中途の両方。正社員／時短社員）。2026-12-03 黒田さん指示の条件。HP の recruit.html と採用サイトの job-sales-support.html で同じ値を使う
// 応募フォームのキーは以前からの 'sales-support'（key）
const SUP_WORK = '・受注・発注の処理<br>・見積書の作成<br>・営業担当のアシスタント<br>・その他、他部門のバックアップ・サポート等<br>（例：総務や、パラレルワーク〈グループ会社や新規事業などの業務〉）<br>※パラレルワークは強制ではありません';
export const SUPPORT_JOB = {
  k: 'support', key: 'sales-support', en: 'Sales Support', name: 'セールスサポート', sub: '受注発注・見積作成・営業アシスタント', tag: '新卒・中途／時短社員も可',
  lead: '受注・発注の処理、見積書の作成、営業担当のアシスタントを担当し、営業チームを支える仕事です。総務や、グループ会社・新規事業などの業務（パラレルワーク）など、他部門のバックアップ・サポートもお任せします（パラレルワークは強制ではありません）。時短社員での勤務も相談でき、未経験OKです。',
  title: 'セールスサポート（受注発注・見積作成・営業アシスタント）', salary: '年俸制（月額 220,000〜300,000円）', salNote: '時短社員は応相談',
  work: SUP_WORK, qual: '運転免許（無くても可）', exp: '不問（未経験OK）',
  rows: [
    ['募集職種', 'セールスサポート（受注発注・見積作成・営業アシスタント）'],
    ['採用区分', '新卒／中途'],
    ['雇用形態', '正社員／時短社員'],
    ['募集人数', '若干名'],
    ['仕事内容', SUP_WORK],
    ['就業場所', '山梨県甲府市下石田2-14-8（本社）<small>転勤・出向はありません。</small>'],
    ['応募資格', '65歳未満（定年が65歳のため）'],
    ['就業時間', COMMON.time + '<small>時短社員は応相談</small>'],
    ['給与', '<b>年俸制（月額 220,000〜300,000円）</b><small>時短社員は応相談</small>'],
    ['賞与', '年2回（7月・12月）※業績連動'],
    ['諸手当', COMMON.allow],
    ['休日・休暇', COMMON.holiday],
    ['資格', '運転免許（無くても可）'],
    ['経験', '不問（未経験OK）'],
    ['加入保険等', COMMON.ins],
    ['その他福利厚生', COMMON.welfare],
  ],
};

// CS（カスタマーサービス）。2026-12-25 黒田さん指示: 年俸制 月額200,000〜250,000円、ほかの条件はセールスサポートと同じ
const CS_WORK = '・受注・発注の処理<br>・お客様からの電話応対<br>・営業サポート<br>・その他、他部門のバックアップ・サポート等';
const CS_SAL = '年俸制（月額 200,000〜250,000円）';
export const CS_JOB = {
  ...SUPPORT_JOB, k: 'cs', key: 'cs', en: 'Customer Service', name: 'CS（カスタマーサービス）', sub: '受注発注・電話応対・営業サポート',
  lead: '受注・発注の処理、お客様からの電話応対、営業サポートなどを担当し、お客様と営業チームをつなぐ仕事です。時短社員での勤務も相談でき、未経験OKです。',
  title: 'CS（カスタマーサービス）', salary: CS_SAL, work: CS_WORK,
  rows: SUPPORT_JOB.rows.map(([h, v]) => [h, h === '募集職種' ? 'CS（カスタマーサービス）' : h === '仕事内容' ? CS_WORK : h === '給与' ? `<b>${CS_SAL}</b><small>時短社員は応相談</small>` : v]),
};

// ---------- 共有（build.mjs・sites/recruit/_tools/gen-recruit.mjs・試作サイトで使う。2026-11-29） ----------
// 募集要項の最終更新日（JobPosting の datePosted。recruit.html と採用サイトの職種ページで同じ値を使う）
export const JOB_DATE = '2026-11-27';
// 採用サイト（sites/recruit）に職種ページがある新卒職種
export const JOB_PAGE = { consulting: 'job-office-consulting.html', dealer: 'job-dealer-sales.html', ai: 'job-ai.html', support: 'job-sales-support.html' };
// 応募フォーム（採用サイトの entry）の職種キー。?job=<キー> で選択済みになる
export const jobKey = (j, mid = false) => j.key || `${mid ? 'mid' : 'new'}-${j.k}`;
// 職種カードの1行まとめ（仕事内容・給与・休み。値は上の募集要項のまま）
export const JOB_HOLIDAY_SHORT = COMMON.holiday.split('、').slice(0, 2).join('・');
export const jobSummary = (j) => [['仕事', j.name + (j.sub ? `（${j.sub}）` : '')], ['給与', j.salary], ['休み', JOB_HOLIDAY_SHORT]];
// キャリア採用のポジション（recruit-career-*.html。給与・待遇は応相談のため JobPosting は出さない）
export const CAREER_POS = [['career-sales', '営業部門のトップ・サブ候補'], ['career-leader', '各部門・各事業のリーダー候補'], ['career-entrepreneur', '起業家を目指す人']];
// 構造化データ JobPosting（1職種につき1つ。validThrough は期限未定のため入れない。応募は採用サイトのフォーム）
export const jobPosting = (j, { site = 'https://www.media-b.com/', url = '' } = {}) => {
  const tx = (h) => String(h).replace(/<br>/g, ' ').replace(/<small>[\s\S]*?<\/small>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const n = (v) => +v.replace(/,/g, '');
  const m = String(j.salary).match(/([\d,]+)円?(?:〜([\d,]+))?円/);
  return { '@context': 'https://schema.org', '@type': 'JobPosting', title: j.title, description: [j.lead, j.work].filter(Boolean).map((x) => '<p>' + tx(x) + '</p>').join(''), datePosted: JOB_DATE, employmentType: 'FULL_TIME', directApply: true,
    ...(url ? { url } : {}),
    hiringOrganization: { '@type': 'Organization', name: '株式会社メディアブレイン', sameAs: site, logo: site + 'assets/logo.png?v=20261225' },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: '下石田2-14-8', addressLocality: '甲府市', addressRegion: '山梨県', postalCode: '400-0046', addressCountry: 'JP' } },
    ...(m ? { baseSalary: { '@type': 'MonetaryAmount', currency: 'JPY', value: { '@type': 'QuantitativeValue', ...(m[2] ? { minValue: n(m[1]), maxValue: n(m[2]) } : { value: n(m[1]) }), unitText: 'MONTH' } } } : {}) };
};
