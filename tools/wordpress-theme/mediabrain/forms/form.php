<?php
// Receives the forms of the specialty sites and mails them (2026-11-05 黒田さん指示「それぞれのサイトから問い合わせする」).
// Sites: 採用サイト（エントリー）, 肉処 千与（予約）, Growth Lab, COMMUNIA, MBコンシェル, メディコス, kintone 導入支援. The corporate contact form keeps using send.php.
// Needs a PHP server with mail() (e.g. the existing media-b.com hosting). No third-party service is used.
// 公開時は、このファイルを各サイトの直下（mb-recruit.com/form.php、yakiniku-senyo.media-b.com/form.php など）に置く。フォームは「サイト直下の form.php」へ fetch で送る（assets/site-form.js）。
// Local check without PHP: node dev-inbox.mjs (or serve.mjs) answers /form.php and writes the mail to a text file.
declare(strict_types=1);
defined('ABSPATH') || exit; // WordPress 経由でだけ動かす

const FROM = 'info@media-b.com';
// 送り先（to）は初期値。実際の送り先は WordPress の「設定 → メディアブレインHP」で変える
const SITES = [
    'recruit' => ['label' => '採用サイト エントリー', 'to' => 'info@media-b.com'],
    'senyo' => ['label' => '肉処 千与 ご予約', 'to' => 'info@media-b.com'],
    'growth' => ['label' => 'GROWTH PLUS+ 資料請求・デモ', 'to' => 'info@media-b.com'],
    'growth-lab' => ['label' => 'Growth Lab ご相談', 'to' => 'info@media-b.com'],
    'pcs' => ['label' => 'COMMUNIA 研修のお申し込み・お問い合わせ', 'to' => 'info@media-b.com'],
    'concierge' => ['label' => 'MBコンシェル ご相談', 'to' => 'info@media-b.com'],
    'medicos' => ['label' => 'メディコス お問い合わせ', 'to' => 'info@media-b.com'],
    'food-entry' => ['label' => '飲食事業 求人応募', 'to' => 'info@media-b.com'],
    'sanshido-entry' => ['label' => '山紫堂 求人応募', 'to' => 'sanshido-biz@jeans.ocn.ne.jp'], // 送り先は inc/forms.php の MB_FORM_DEFAULTS
    'medicos-entry' => ['label' => 'メディコス 求人応募', 'to' => 'info@mb-medicos.com, ako@mb-medicos.com'], // 送り先は inc/forms.php の MB_FORM_DEFAULTS
    'kintone' => ['label' => 'kintone 導入支援 ご相談', 'to' => 'info@media-b.com'],
    'gprint' => ['label' => 'GROWTH PRINTER（Gプリ）お見積り・お問い合わせ', 'to' => 'info@media-b.com'],
    'chiyo' => ['label' => '肉処 千代 出店のご依頼', 'to' => 'info@media-b.com'], // 送り先は仮【要確認】
];

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function done(bool $ok, int $status = 200): never
{
    http_response_code($status);
    echo json_encode(['ok' => $ok]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    done(false, 405);
}

mb_language('Japanese');
mb_internal_encoding('UTF-8');

function clean($v, int $max): string
{
    if (is_array($v)) {
        $v = implode('、', array_filter(array_map(fn($x) => is_string($x) ? trim($x) : '', $v), 'strlen'));
    }
    if (!is_string($v)) {
        return '';
    }
    return mb_substr(str_replace("\0", '', trim($v)), 0, $max);
}

/** 自動返信の書き出しと署名。千与・千代・メディコスは店や会社ごとの文面にする @return array{0:string,1:string} */
function auto_reply_text(string $site, string $label, string $no): array
{
    return match ($site) {
        'senyo' => [
            "このたびは、肉処 千与にご予約のお申し込みをいただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。\n\n"
            . "【ご予約は、まだ確定していません】\n"
            . "お店からのご連絡をもって、ご予約の確定となります。\n"
            . "定休日（毎週月・火曜日、その他不定休あり）や営業時間外にいただいた場合は、ご連絡までお時間をいただくことがあります。\n"
            . "お急ぎの場合や、内容を変更される場合は、お店（055-225-3185）までお電話ください。",
            "肉処 千与\n〒409-3853 山梨県中巨摩郡昭和町河西1632-5\nTEL 055-225-3185\n営業時間 ランチ 11:30〜13:30／ディナー 18:00〜21:30\n定休日 毎週月・火曜日（その他不定休あり）\n運営：株式会社メディアブレイン",
        ],
        'chiyo' => [
            "このたびは、キッチンカー「肉処 千代」に出店のご依頼をいただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。\n\n"
            . "【出店は、まだ確定していません】\n"
            . "担当者が日程などを確認し、ご連絡します。",
            "肉処 千代\n運営：株式会社メディアブレイン\n〒400-0046 山梨県甲府市下石田2-14-8\nTEL 055-268-2960",
        ],
        'medicos' => [
            "このたびは、株式会社メディコスにお問い合わせいただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。担当者からご連絡します。\n"
            . "体験などの日程は、担当者からのご連絡をもって確定となります。",
            "株式会社メディコス（メディアブレイン グループ）\nTEL 055-269-8153",
        ],
        'medicos-entry' => [
            "このたびは、株式会社メディコスの求人にご応募いただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。採用担当者からご連絡します。",
            "株式会社メディコス（メディアブレイン グループ）\nTEL 055-269-8153",
        ],
        'sanshido-entry' => [
            "このたびは、株式会社山紫堂の求人にご応募いただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。採用担当者からご連絡します。",
            "株式会社山紫堂（メディアブレイン グループ）\n〒400-0046 山梨県甲府市下石田2-14-8\nTEL 055-288-1370",
        ],
        default => [
            "このたびは、{$label}をお送りいただき、ありがとうございます。\n"
            . "以下の内容で受け付けました（受付番号 {$no}）。担当者から、営業日にご連絡します。\n"
            . "（土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります）",
            "株式会社メディアブレイン\n〒400-0046 山梨県甲府市下石田2-14-8\nTEL 055-268-2960",
        ],
    };
}

$site = clean($_POST['_site'] ?? '', 20);
if (!isset(SITES[$site])) {
    done(false, 400);
}
// spam traps: hidden field must stay empty, and a human takes more than 3 seconds
if (clean($_POST['website'] ?? '', 200) !== '') {
    done(true);
}
$ts = (int) clean($_POST['_ts'] ?? '', 20);
if ($ts > 0 && (time() * 1000 - $ts) < 3000) {
    done(false, 400);
}

// 項目名（画面のラベル）は送信側が _labels に入れて送る。なければ name をそのまま使う
$labels = json_decode(clean($_POST['_labels'] ?? '', 8000), true);
$labels = is_array($labels) ? $labels : [];

$rows = [];
$email = '';
$name = '';
$tel = '';
foreach ($_POST as $key => $value) {
    if (!is_string($key) || $key === '' || $key[0] === '_' || $key === 'website' || count($rows) >= 40) {
        continue;
    }
    $v = clean($value, 3000);
    if ($v === '') {
        continue;
    }
    $label = clean($labels[$key] ?? $key, 60);
    $rows[] = [$label, $v];
    if ($email === '' && preg_match('/mail|contact/i', $key) && filter_var($v, FILTER_VALIDATE_EMAIL) && !preg_match('/[\r\n]/', $v)) {
        $email = $v;
    }
    if ($name === '' && preg_match('/^(your-)?name$/i', $key)) {
        $name = str_replace(["\r", "\n"], ' ', $v);
    }
    if ($tel === '' && preg_match('/tel|contact/i', $key) && preg_match('/^[0-9０-９+\-ー－() ]{9,20}$/u', $v)) {
        $tel = $v;
    }
}
// 名前と、連絡先（メールか電話）がないものは受け付けない
if ($name === '' || ($email === '' && $tel === '')) {
    done(false, 400);
}
// 採用サイト: 必須は名前・フリガナ・電話かメール。住所は任意（2026-11-29 黒田さん決定）
if ($site === 'recruit' && clean($_POST['your-kana'] ?? '', 400) === '') {
    done(false, 400);
}

$conf = SITES[$site];
$no = date('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
$body = "【{$conf['label']}】受付番号 {$no}\n" . date('Y-m-d H:i') . "\n\n";
foreach ($rows as [$l, $v]) {
    $body .= "■ {$l}\n{$v}\n\n";
}
$body .= "送信元ページ: " . clean($_POST['_page'] ?? '', 300) . "\n";

// GROWTH PLUS+ だけ: 見込み度 A/B/C・記録・ステップメール1通目（growth-leads.php）。他サイトは何も変わらない
$growth = null;
if ($site === 'growth' && is_file(__DIR__ . '/growth-leads.php')) {
    require_once __DIR__ . '/growth-leads.php';
    $growth = gl_intake($_POST, $no, $name, $email, $tel);
    $body .= gl_score_text($growth);
}
$mark = $growth !== null ? "【{$growth['score']}】" : '';

$headers = 'From: ' . FROM . ($email !== '' ? "\r\nReply-To: " . $email : '');
$sent = mb_send_mail(mb_form_to($site), "{$mark}【{$conf['label']}】{$name} 様（{$no}）", $body, $headers, '-f' . FROM);
if (!$sent) {
    done(false, 500);
}
if ($growth !== null) {
    gl_save($growth);
}

// auto-reply to the sender (best effort). GROWTH PLUS+ の資料請求などはステップメール1通目を送る
if ($growth !== null && gl_send_step1($growth)) {
    // sent by growth-leads.php
} elseif ($email !== '') {
    [$head, $sign] = auto_reply_text($site, $conf['label'], $no);
    $reply = "{$name} 様\n\n{$head}\n\n";
    foreach ($rows as [$l, $v]) {
        $reply .= "■ {$l}\n{$v}\n\n";
    }
    $reply .= "──────────\n{$sign}\n※このメールは送信専用です。\n";
    mb_send_mail($email, "【{$conf['label']}】受け付けました（{$no}）", $reply, 'From: ' . FROM, '-f' . FROM);
}

done(true);
