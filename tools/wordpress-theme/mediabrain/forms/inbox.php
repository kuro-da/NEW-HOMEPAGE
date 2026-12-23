<?php
// Pickup point for AI案件ナビ (runs on the office LAN and calls out to here; nothing calls into the office).
//   GET  inbox.php?a=list           waiting inquiries (JSON)
//   GET  inbox.php?a=audio&id=...   the customer's voice message
//   POST inbox.php?a=ack&id=...     registered in AI案件ナビ → moved to done/ (kept, not deleted)
// Every call needs "Authorization: Bearer <token>". Without a token configured on the server, this endpoint is closed.
declare(strict_types=1);
defined('ABSPATH') || exit; // WordPress 経由でだけ動かす
require __DIR__ . '/inbox-lib.php';

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function out(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

$dir = inbox_dir();
$token = inbox_token($dir);
if ($dir === '' || $token === '') {
    out(['ok' => false, 'error' => 'inbox is not configured'], 503);
}
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer\s+(\S+)$/', $auth, $m) || !hash_equals($token, $m[1])) {
    sleep(1);
    out(['ok' => false], 401);
}

$a = (string) ($_GET['a'] ?? 'list');
$id = (string) ($_GET['id'] ?? '');

if ($a === 'list') {
    $items = [];
    foreach (glob("$dir/new/HP-*.json") ?: [] as $f) {
        $j = json_decode((string) file_get_contents($f), true);
        if (is_array($j)) {
            $items[] = $j;
        }
    }
    usort($items, fn($x, $y) => strcmp($x['receivedAt'] ?? '', $y['receivedAt'] ?? ''));
    out(['ok' => true, 'items' => array_slice($items, 0, 50)]);
}

if (!inbox_id_ok($id) || !is_file("$dir/new/$id.json")) {
    out(['ok' => false], 404);
}

if ($a === 'audio') {
    $files = glob("$dir/new/$id.audio.*") ?: [];
    if (!$files) {
        out(['ok' => false], 404);
    }
    $ext = pathinfo($files[0], PATHINFO_EXTENSION);
    $type = array_search($ext, INBOX_AUDIO, true) ?: 'application/octet-stream';
    header('Content-Type: ' . $type);
    header('Content-Length: ' . filesize($files[0]));
    readfile($files[0]);
    exit;
}

if ($a === 'ack' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    foreach (glob("$dir/new/$id.*") ?: [] as $f) {
        @rename($f, "$dir/done/" . basename($f));
    }
    out(['ok' => true]);
}

out(['ok' => false], 400);
