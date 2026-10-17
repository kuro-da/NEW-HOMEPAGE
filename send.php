<?php
// Receives the contact / entry forms and mails them to info@media-b.com.
// Needs a PHP server with mail() configured (e.g. the existing media-b.com hosting). No third-party service is used.
declare(strict_types=1);

const TO = 'info@media-b.com';
const FROM = 'info@media-b.com';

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

function field(string $key, int $max): string
{
    $v = $_POST[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    $v = str_replace("\0", '', trim($v));
    return mb_substr($v, 0, $max);
}

// spam traps: hidden field must stay empty, and a human takes more than 3 seconds
if (field('website', 200) !== '') {
    done(true); // pretend success, send nothing
}
$ts = (int) field('ts', 20);
if ($ts > 0 && (time() * 1000 - $ts) < 3000) {
    done(false, 400);
}

$type = field('type', 10) ?: (isset($_POST['status']) || isset($_POST['kana']) ? 'entry' : 'contact');
$kind = field('kind', 20);
$name = str_replace(["\r", "\n"], ' ', field('name', 100));
$email = field('email', 200);

if ($name === '' || $kind === '' || field('agree', 5) !== '1' || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) {
    done(false, 400);
}

$kinds = [
    'docs' => '資料請求', 'trial' => '無料診断・無料試算・無料デモの申し込み', 'quote' => 'お見積り依頼', 'consult' => '導入のご相談',
    'partner' => 'ご販売店様（卸）のご相談', 'other' => 'その他',
    'new' => '新卒', 'mid' => '中途', 'intern' => 'インターン', 'talk' => 'まずは話を聞いてみたい',
];
$topics = [
    'sales' => '営業AI（GROWTH PLUS+・AIテレアポ）', 'energy' => '節電（アイグリーズ）', 'web' => 'ホームページ', 'people' => 'カスハラ対策', 'ai' => 'AI活用・AIアプリ開発', 'training' => '人財育成・研修（COMMUNIA）', 'brand' => 'インナーブランディング', 'outer' => 'アウターブランディング', 'newsletter' => '社内報制作', 'consulting' => '経営・組織づくり（コンサルティング）',
    'office' => '複合機・OA機器', 'ict' => 'ICT・セキュリティ', 'place' => '場づくり（サイネージ・ビッグパッド・家具）', 'food' => '飲食事業', 'other' => 'その他',
];
$statuses = ['student' => '在学中', 'working' => '在職中', 'off' => '離職中', 'other' => 'その他'];

$label = $kinds[$kind] ?? $kind;
$lines = [
    $type === 'entry' ? '【HPエントリー】' : '【HPお問い合わせ】',
    '区分: ' . $label,
];
if ($type === 'contact') {
    $topic = field('topic', 20);
    $lines[] = '関心分野: ' . ($topics[$topic] ?? $topic);
    $clients = ['yes' => 'あり', 'no' => 'はじめて', 'unknown' => '分からない'];
    $vias = ['mail' => 'メール', 'tel' => '電話', 'online' => 'オンライン', 'visit' => '訪問'];
    $lines[] = 'お取引: ' . ($clients[field('client', 10)] ?? '未回答');
    $lines[] = '希望の連絡方法: ' . ($vias[field('via', 10)] ?? '未回答');
    $sc = preg_replace('/[^a-z0-9,-]/', '', field('sc', 300));
    if ($sc !== '') {
        $lines[] = 'セルフチェックの課題: ' . $sc;
    }
    $lines[] = '会社名: ' . field('company', 200);
} else {
    $lines[] = 'フリガナ: ' . field('kana', 100);
    $status = field('status', 20);
    $lines[] = '現在の状況: ' . ($statuses[$status] ?? $status);
}
$lines[] = 'お名前: ' . $name;
$lines[] = 'メール: ' . $email;
$lines[] = '電話: ' . field('tel', 40);
$lines[] = '';
$lines[] = field('msg', 4000);
$lines[] = '';
$lines[] = '--';
$lines[] = '送信日時: ' . date('Y-m-d H:i:s');
$body = implode("\n", $lines);

$subject = ($type === 'entry' ? '【HPエントリー】' : '【HPお問い合わせ】') . $label . '（' . $name . ' 様）';
$headers = 'From: ' . FROM . "\r\n" . 'Reply-To: ' . $email;

$sent = mb_send_mail(TO, $subject, $body, $headers, '-f' . FROM);
if (!$sent) {
    done(false, 500);
}

// auto-reply to the sender (best effort)
$reply = $name . " 様\n\nこのたびは株式会社メディアブレインへご連絡いただき、ありがとうございます。\n"
    . "以下の内容で受け付けました。担当者より、営業日にあわせてご連絡いたします。\n"
    . "（土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります）\n\n"
    . "----------\n" . $body . "\n----------\n\n"
    . "※このメールは自動送信です。お急ぎの場合は 055-268-2960 までお電話ください。\n\n"
    . "株式会社メディアブレイン\n〒400-0046 山梨県甲府市下石田2-14-8\n";
@mb_send_mail($email, '【メディアブレイン】' . ($type === 'entry' ? 'エントリー' : 'お問い合わせ') . 'を受け付けました', $reply, 'From: ' . FROM, '-f' . FROM);

done(true);
