<?php
// Shared by send.php and inbox.php: where HP inquiries wait until AI案件ナビ (on the office LAN) picks them up.
// The queue lives outside the web root when the host allows it (../mb-inbox), otherwise in _inbox/ with access denied.
// The pickup password is read from the MB_INBOX_TOKEN environment variable or <queue>/token.txt (set by 黒田さん on the server).
declare(strict_types=1);
defined('ABSPATH') || exit; // WordPress 経由でだけ動かす

date_default_timezone_set('Asia/Tokyo');

function inbox_dir(): string
{
    $env = getenv('MB_INBOX_DIR');
    $candidates = $env ? [$env] : [MB_PRIVATE_DIR . '/mb-inbox'];
    foreach ($candidates as $d) {
        if (!is_dir($d) && !@mkdir($d, 0700, true)) {
            continue;
        }
        if (!is_writable($d)) {
            continue;
        }
        foreach (['new', 'done'] as $sub) {
            if (!is_dir("$d/$sub")) {
                @mkdir("$d/$sub", 0700, true);
            }
        }
        // inside the web root: make sure nobody can download it directly (Apache)
        $real = realpath($d) ?: $d;
        if (str_starts_with($real, realpath(__DIR__) ?: __DIR__) && !is_file("$d/.htaccess")) {
            @file_put_contents("$d/.htaccess", "Require all denied\nDeny from all\n");
        }
        return $d;
    }
    return '';
}

function inbox_token(string $dir): string
{
    $t = (string) getenv('MB_INBOX_TOKEN');
    if ($t === '' && $dir !== '' && is_file("$dir/token.txt")) {
        $t = trim((string) file_get_contents("$dir/token.txt"));
    }
    return strlen($t) >= 24 ? $t : '';
}

/** Shared key for server-to-server posts to send.php (AIコンシェル ヒカリ): HP_INQUIRY_KEY or <queue>/hikari-key.txt, 24+ chars */
function inbox_server_key(string $dir): string
{
    $t = (string) getenv('HP_INQUIRY_KEY');
    if ($t === '' && $dir !== '' && is_file("$dir/hikari-key.txt")) {
        $t = trim((string) file_get_contents("$dir/hikari-key.txt"));
    }
    return strlen($t) >= 24 ? $t : '';
}

/** ids look like HP-20261018-1a2b3c */
function inbox_id_ok(string $id): bool
{
    return (bool) preg_match('/^HP-\d{8}-[0-9a-f]{6}$/', $id);
}

const INBOX_AUDIO = [
    'audio/webm' => 'webm', 'video/webm' => 'webm', 'audio/ogg' => 'ogg', 'audio/mp4' => 'm4a', 'video/mp4' => 'm4a',
    'audio/x-m4a' => 'm4a', 'audio/aac' => 'aac', 'audio/mpeg' => 'mp3', 'audio/wav' => 'wav', 'audio/x-wav' => 'wav',
];
