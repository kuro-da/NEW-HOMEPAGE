<?php
// Receives the contact / entry forms. 採用（求人系: エントリー・ヒカリの採用応募）は saiyo@mb-recruit.com（そこから n-fukasawa・kuroda・recruit@media-b.com に転送）、ほかはすべて info@media-b.com（2026-12-23）.
// Needs a PHP server with mail() configured (e.g. the existing media-b.com hosting). No third-party service is used.
// Contact form: up to 3 preferred dates for the proposal meeting and an optional voice message (attached to the mail).
// Each contact inquiry also waits in the queue (inbox-lib.php) until AI案件ナビ picks it up and registers the deal.
declare(strict_types=1);
require __DIR__ . '/inbox-lib.php';

const TO = 'info@media-b.com';
const TO_RECRUIT = 'saiyo@mb-recruit.com';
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

// server-to-server posts (AIコンシェル ヒカリ): the X-HP-Inquiry-Key header must match HP_INQUIRY_KEY
// (environment variable or <queue>/hikari-key.txt, 24+ chars). Only then the browser checks below are skipped.
$serverKey = inbox_server_key(inbox_dir());
$gotKey = (string) ($_SERVER['HTTP_X_HP_INQUIRY_KEY'] ?? '');
$trusted = $serverKey !== '' && $gotKey !== '' && hash_equals($serverKey, $gotKey);
if ($gotKey !== '' && !$trusted) {
    done(false, 403);
}
$sources = ['hikari' => 'AIコンシェル ヒカリ'];
$source = $trusted && isset($sources[field('source', 20)]) ? field('source', 20) : '';
// ヒカリ（HP上の軽いチャット窓）: ブラウザから直接送る。スパム対策・同意は通常どおり。希望日は担当者が後で決める
$chat = !$trusted && field('chat', 2) === '1';
if ($chat) {
    $source = 'hikari';
}

// spam traps: hidden field must stay empty, and a human takes more than 3 seconds
if (!$trusted && field('website', 200) !== '') {
    done(true); // pretend success, send nothing
}
$ts = (int) field('ts', 20);
if (!$trusted && $ts > 0 && (time() * 1000 - $ts) < 3000) {
    done(false, 400);
}

$type = field('type', 10) ?: (isset($_POST['status']) || isset($_POST['kana']) ? 'entry' : 'contact');
$kind = field('kind', 20);
$name = str_replace(["\r", "\n"], ' ', field('name', 100));
$email = field('email', 200);

// ヒカリ: a logged-in customer may have no e-mail on file (then no Reply-To and no auto-reply)
$emailOk = filter_var($email, FILTER_VALIDATE_EMAIL) && !preg_match('/[\r\n]/', $email);
if ($name === '' || $kind === '' || (!$trusted && field('agree', 5) !== '1') || (!$emailOk && !($trusted && $email === ''))) {
    done(false, 400);
}
// ヒカリ: 返事が要る用件（資料請求以外・採用応募）は電話番号も必須（2026-11-29）
if ($chat && $kind !== 'docs' && field('tel', 40) === '') {
    done(false, 400);
}

$kinds = [
    'docs' => '資料請求', 'trial' => '無料診断・無料試算・無料デモの申し込み', 'quote' => 'お見積り依頼', 'consult' => 'ご相談（導入・制作・経営など）',
    'partner' => 'ご販売店様（卸）のご相談', 'other' => 'その他',
    'new' => '新卒', 'mid' => '中途', 'intern' => 'インターン', 'talk' => 'まずは話を聞いてみたい',
];
$topics = [
    'sales' => '営業AI（GROWTH PLUS+・AIテレアポ）', 'energy' => '節電（アイグリーズ）', 'web' => 'ホームページ', 'people' => 'カスハラ対策', 'ai' => 'AI活用・AIアプリ開発', 'training' => '人財育成・研修（COMMUNIA）', 'brand' => 'インナーブランディング', 'outer' => 'アウターブランディング', 'newsletter' => '社内報制作', 'consulting' => '経営・組織づくり（コンサルティング）',
    'office' => '複合機・OA機器', 'ict' => 'ICT・セキュリティ', 'place' => '場づくり（サイネージ・ビッグパッド・家具）', 'food' => '飲食事業', 'field' => '店舗・製造・物流・ヘルスケアの機器', 'other' => 'その他',
];
$statuses = ['student' => '在学中', 'working' => '在職中', 'off' => '離職中', 'other' => 'その他'];
$clients = ['yes' => 'あり', 'no' => 'はじめて', 'unknown' => '分からない'];
$vias = ['mail' => 'メール', 'tel' => '電話', 'online' => 'オンライン', 'visit' => '訪問'];

// preferred dates for the proposal meeting (weekdays, tomorrow .. 90 days ahead). 1 or more is required (2026-10-18) for consult / quote. trial (free check) and docs need only company, name, e-mail and consent (2026-11-29)
$times = ['am' => '午前（10:00〜12:00）', 'pm' => '午後（13:00〜15:00）', 'late' => '夕方（15:00〜17:00）', 'any' => '時間はいつでも'];
$bands = ['am' => [10, 12], 'pm' => [13, 15], 'late' => [15, 17]];
$week = ['日', '月', '火', '水', '木', '金', '土'];
$slots = [];
if ($type === 'contact') {
    $min = (new DateTimeImmutable('tomorrow'))->format('Y-m-d');
    $max = (new DateTimeImmutable('+90 days'))->format('Y-m-d');
    for ($i = 1; $i <= 3; $i++) {
        $d = field("slot{$i}_date", 10);
        if ($d === '') {
            continue;
        }
        $dt = DateTimeImmutable::createFromFormat('!Y-m-d', $d);
        if (!$dt || $dt->format('Y-m-d') !== $d || $d < $min || $d > $max || (int) $dt->format('N') > 5) {
            done(false, 400);
        }
        $t = field("slot{$i}_time", 5);
        $t = isset($times[$t]) ? $t : 'any';
        // start time inside the band (1-hour slot or free entry like 10:30). The meeting is 1 hour
        $s = field("slot{$i}_start", 6);
        $s = $s === 'custom' ? field("slot{$i}_custom", 5) : $s;
        [$bf, $bt] = $bands[$t] ?? [0, 0];
        $m = preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $s, $hm) ? $hm[1] * 60 + $hm[2] : -1;
        $s = ($m >= $bf * 60 && $m + 60 <= $bt * 60) ? $s : '';
        $day = $dt->format('n月j日') . '（' . $week[(int) $dt->format('w')] . '）';
        $slotLabel = $s !== '' ? $day . $s . '〜' . sprintf('%02d:%02d', intdiv($m + 60, 60), ($m + 60) % 60) : $day . $times[$t];
        $slots[$d . $t . $s] ??= ['date' => $d, 'time' => $t, 'start' => $s, 'label' => $slotLabel];
    }
    $slots = array_values($slots);
    if (in_array($kind, ['consult', 'quote'], true) && count($slots) < 1 && !$trusted && !$chat) { // ヒカリ: the sales rep sets the date later
        done(false, 400);
    }
}

// optional voice message (recorded in the browser, up to about 3 minutes)
$voice = null;
$up = $_FILES['voice'] ?? null;
if ($type === 'contact' && is_array($up) && ($up['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK && is_uploaded_file($up['tmp_name'])) {
    if ($up['size'] <= 0 || $up['size'] > 5 * 1024 * 1024) {
        done(false, 400);
    }
    $mime = '';
    if (function_exists('finfo_open')) {
        $fi = finfo_open(FILEINFO_MIME_TYPE);
        $mime = (string) finfo_file($fi, $up['tmp_name']);
        finfo_close($fi);
    }
    if (!isset(INBOX_AUDIO[$mime])) {
        $mime = strtolower(trim(explode(';', (string) ($up['type'] ?? ''))[0])); // some hosts report webm/opus as octet-stream
    }
    if (!isset(INBOX_AUDIO[$mime])) {
        done(false, 400);
    }
    $voice = ['tmp' => $up['tmp_name'], 'type' => $mime, 'ext' => INBOX_AUDIO[$mime], 'bytes' => (int) $up['size'], 'seconds' => min(600, max(0, (int) field('voice_sec', 5)))];
}

$to = ($type === 'entry' || in_array($kind, ['new', 'mid', 'intern', 'talk'], true)) ? TO_RECRUIT : TO;
$from = $to === TO_RECRUIT ? TO_RECRUIT : FROM; // 求人系は差出人も saiyo@mb-recruit.com（2026-12-23）

$id = 'HP-' . date('Ymd') . '-' . bin2hex(random_bytes(3));
$label = $kinds[$kind] ?? $kind;
$company = $type === 'contact' ? str_replace(["\r", "\n"], ' ', field('company', 200)) : '';
if ($type === 'contact' && $company === '') {
    done(false, 400); // company is required on the contact form (all kinds)
}
$topic = field('topic', 20);
$client = field('client', 10);
$via = field('via', 10);
$sc = preg_replace('/[^a-z0-9,-]/', '', field('sc', 300));
$msgText = field('msg', 4000);
$tag = $source !== '' ? '【' . $sources[$source] . '】' : ($type === 'entry' ? '【HPエントリー】' : '【HPお問い合わせ】');
$page = $source !== '' ? str_replace(["\r", "\n"], ' ', field('page', 300)) : '';
$ref = $source !== '' ? preg_replace('/[^A-Za-z0-9-]/', '', field('ref', 40)) : '';

$lines = [
    $tag,
    '受付番号: ' . $id,
    '区分: ' . $label,
];
if ($source !== '') {
    $lines[] = '受付元: ' . $sources[$source] . ($ref !== '' ? '（受付番号 ' . $ref . '）' : '');
    if ($page !== '') {
        $lines[] = '入口ページ: ' . $page;
    }
}
if ($type === 'contact') {
    $lines[] = '関心分野: ' . ($topics[$topic] ?? $topic);
    $lines[] = 'お取引: ' . ($clients[$client] ?? '未回答');
    $lines[] = '希望の連絡方法: ' . ($vias[$via] ?? '未回答');
    if ($sc !== '') {
        $lines[] = 'セルフチェックの課題: ' . $sc;
    }
    $lines[] = '会社名: ' . $company;
} else {
    $lines[] = 'フリガナ: ' . field('kana', 100);
    $status = field('status', 20);
    $lines[] = '現在の状況: ' . ($statuses[$status] ?? $status);
}
$lines[] = 'お名前: ' . $name;
$lines[] = 'メール: ' . $email;
$lines[] = '電話: ' . field('tel', 40);
$lines[] = '';
if ($type === 'contact') {
    $lines[] = '■ ご提案のお打ち合わせ 希望日時';
    foreach ($slots as $i => $s) {
        $lines[] = '  第' . ($i + 1) . '希望: ' . $s['label'];
    }
    if (!$slots) {
        $lines[] = '  （指定なし）';
    }
    $lines[] = '■ 音声メッセージ: ' . ($voice ? 'あり（約' . $voice['seconds'] . '秒）' : 'なし');
    $lines[] = '';
    $lines[] = '■ お問い合わせ内容';
}
$lines[] = $msgText;
$lines[] = '';
$lines[] = '--';
$lines[] = '送信日時: ' . date('Y-m-d H:i:s');
$body = implode("\n", $lines);

$subject = $tag . $label . '（' . ($company !== '' ? $company . ' ' : '') . $name . ' 様）'
    . ($slots ? '［候補日' . count($slots) . '件］' : '') . ' ' . $id;

// the sales team's copy gets a short how-to (not included in the auto-reply)
$staff = $body;
if ($type === 'contact') {
    $staff .= "\n\n----------\n担当営業の方へ\n"
        . ($voice ? "※ お客様の音声メッセージを添付しています。\n" : '')
        . ($source !== ''
            ? "1. AIコンシェル ヒカリで受けたお問い合わせです（候補日はまだありません）。お客様にご連絡して日程を決めてください。会話の全文は売り場のスタッフ画面で見られます。\n"
            : "1. 上の候補日から日程を決め、このメールに返信してお客様にお知らせください（返信先はお客様のメールアドレスです）。\n")
        . "2. この問い合わせは数分後に AI案件ナビ に自動で登録されます（受付番号 {$id}・担当未定）。担当を選び、「HPからのお問い合わせ」で決めた日時を押すと次回予定に入ります。\n";
}

if ($voice) {
    $b = 'mb-' . bin2hex(random_bytes(12));
    $fname = 'voice-' . $id . '.' . $voice['ext'];
    $mail = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($staff))
        . "--$b\r\nContent-Type: {$voice['type']}; name=\"$fname\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$fname\"\r\n\r\n"
        . chunk_split(base64_encode((string) file_get_contents($voice['tmp']))) . "--$b--\r\n";
    $headers = 'From: ' . $from . ($emailOk ? "\r\nReply-To: " . $email : '') . "\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=\"$b\"";
    $sent = mail($to, mb_encode_mimeheader($subject, 'UTF-8', 'B'), $mail, $headers, '-f' . $from);
} else {
    $sent = mb_send_mail($to, $subject, $staff, 'From: ' . $from . ($emailOk ? "\r\n" . 'Reply-To: ' . $email : ''), '-f' . $from);
}
if (!$sent) {
    done(false, 500);
}

// queue for AI案件ナビ (best effort: the mail above is the source of truth)
if ($type === 'contact') {
    $dir = inbox_dir();
    $item = [
        'id' => $id, 'receivedAt' => date('c'), 'kind' => $kind, 'kindLabel' => $label, 'topic' => $topic, 'topicLabel' => $topics[$topic] ?? '',
        'company' => $company, 'name' => $name, 'email' => $email, 'tel' => field('tel', 40),
        'clientLabel' => $clients[$client] ?? '', 'viaLabel' => $vias[$via] ?? '', 'msg' => $msgText, 'sc' => $sc, 'slots' => $slots,
        'source' => $source !== '' ? $source : 'hp', 'sourceLabel' => $source !== '' ? $sources[$source] : 'HPお問い合わせ', 'page' => $page, 'ref' => $ref,
        'audio' => $voice ? ['name' => 'voice-' . $id . '.' . $voice['ext'], 'type' => $voice['type'], 'bytes' => $voice['bytes'], 'seconds' => $voice['seconds']] : null,
    ];
    if ($dir === '') {
        error_log('send.php: inbox queue is not writable; ' . $id . ' was mailed only');
    } else {
        if ($voice) {
            @move_uploaded_file($voice['tmp'], "$dir/new/$id.audio." . $voice['ext']);
        }
        @file_put_contents("$dir/new/$id.json", json_encode($item, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    }
}

// no auto-reply for ヒカリ (the customer did not use this form; ヒカリ already confirmed on screen) or without an e-mail
if ($source !== '' || !$emailOk) {
    done(true);
}

// auto-reply to the sender (best effort)
// the same template is in dev-inbox.mjs (autoReply). Keep both in sync
$what = $type === 'entry' ? ($kind === 'talk' ? '採用に関するご相談' : 'エントリー') : 'お問い合わせ';
$reply = ($company !== '' ? $company . "\n" : '') . $name . " 様\n\n"
    . "このたびは、株式会社メディアブレインに{$what}いただき、ありがとうございます。\n"
    . "以下の内容で受け付けました。\n\n"
    . "■ 受付番号: {$id}\n"
    . ($type === 'contact' ? "■ お問い合わせの種類: {$label}\n" : '');
if ($type === 'contact') {
    $reply .= "■ ご提案のお打ち合わせ 希望日時\n";
    foreach ($slots as $i => $s) {
        $reply .= '  第' . ($i + 1) . '希望: ' . $s['label'] . "\n";
    }
    $reply .= $slots ? "  ※まだ確定していません。担当者がご希望から日程を決め、メールでお知らせします。\n" : "  （指定なし）\n";
    $reply .= "\n■ これからの流れ\n"
        . "  1. 担当者が内容を確認し、営業日にご連絡します。\n"
        . "  2. お打ち合わせの日程をお知らせします（オンライン・ご訪問のどちらでも、1時間ほど）。\n"
        . "  3. お打ち合わせで、お困りごとをうかがい、ご提案します。\n";
} else {
    $reply .= "\n担当者が内容を確認し、営業日にご連絡します。\n";
}
$reply .= "  （土日祝日・年末年始・夏期休暇中は、翌営業日以降のご連絡となります）\n\n"
    . "■ ご入力いただいた内容\n----------\n" . $body . "\n----------\n\n"
    . "このメールにご返信いただくと、担当者に届きます。\n"
    . "お急ぎの場合は、お電話（055-268-2960／月〜金 9:30〜18:00）でもお受けします。\n"
    . "お心当たりのない場合は、お手数ですがこのメールを破棄してください。\n\n"
    . "──────────────\n株式会社メディアブレイン\n〒400-0046 山梨県甲府市下石田2-14-8\nTEL 055-268-2960\nhttps://www.media-b.com/\n";
@mb_send_mail($email, '【メディアブレイン】' . $what . 'を受け付けました（受付番号 ' . $id . '）', $reply, 'From: ' . $from . "\r\nReply-To: " . $from, '-f' . $from);

done(true);
