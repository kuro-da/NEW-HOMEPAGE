<?php
// GROWTH PLUS+ ステップメールの配信停止（2026-11-07）。メール末尾の growth-stop.php?t=トークン から開く。
// メールソフトのリンク先読みで勝手に止まらないよう、開いただけでは止めず、ボタン（POST）で止める。
// 止めたことは events.jsonl に {"type":"stop"} で記録し、growth-step.php は以後そのアドレスに送らない。
declare(strict_types=1);
defined('ABSPATH') || exit; // WordPress 経由でだけ動かす

require __DIR__ . '/growth-leads.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$t = $_POST['t'] ?? $_GET['t'] ?? '';
$t = is_string($t) && preg_match('/^[0-9a-f]{32}$/', $t) ? $t : '';
$known = false;
if ($t !== '') {
    foreach (gl_read('leads.jsonl') as $l) {
        if (($l['token'] ?? '') === $t) {
            $known = true;
            break;
        }
    }
}

$msg = '';
if (!$known) {
    $msg = 'このリンクは使えません。お手数ですが、メールにご返信いただくか、お電話（055-268-2960）でお知らせください。';
} elseif (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $msg = gl_append('events.jsonl', ['type' => 'stop', 'token' => $t, 'at' => date('c')])
        ? '配信を停止しました。これまでお読みいただき、ありがとうございました。'
        : '停止の受付に失敗しました。お手数ですが、メールにご返信いただくか、お電話（055-268-2960）でお知らせください。';
}
$h = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>配信停止 | GROWTH PLUS+</title>
<style>
body{margin:0;background:#FBF6EE;color:#3B2A20;font-family:system-ui,"Hiragino Sans","Yu Gothic",sans-serif;line-height:1.8}
main{max-width:520px;margin:12vh auto;padding:32px 24px;background:#fff;border-radius:8px}
h1{font-size:20px;margin:0 0 16px}
button{background:#CE3C2C;color:#fff;border:0;border-radius:8px;padding:12px 24px;font-size:16px;cursor:pointer}
</style>
</head>
<body>
<main>
<h1>GROWTH PLUS+ のご案内メール 配信停止</h1>
<?php if ($msg !== ''): ?>
<p><?= $h($msg) ?></p>
<?php else: ?>
<p>GROWTH PLUS+ のご案内メールの配信を停止します。よろしければ、下のボタンを押してください。</p>
<form method="post"><input type="hidden" name="t" value="<?= $h($t) ?>"><button type="submit">配信を停止する</button></form>
<?php endif; ?>
<p style="font-size:13px;margin-top:24px">株式会社メディアブレイン</p>
</main>
</body>
</html>
