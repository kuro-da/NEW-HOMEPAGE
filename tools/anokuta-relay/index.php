<?php
/**
 * ANOKUTA の HP 受け口（2026-12-26）。https://www.media-b.com/anokuta/ に置く（WordPress とは別のフォルダ）。
 *
 * お客様のブラウザ・メールからの要求（計測タグの閲覧・滞在・同意、メールの開封・クリック・配信停止）を
 * data/queue.jsonl に記録し、決まった返事だけ返す。社内の ANOKUTA が1分ごとに取りに来て（_pull）、処理したら消す（_ack）。
 * 社内のサーバーを外に開けずに済む。IP は ANOKUTA が会社名に直すために一時的に持つだけで、取り込んだら消える。
 *
 * 合言葉は data/key.php（GitHub Actions が Secret の ANOKUTA_RELAY_TOKEN から書く。git には入れない）。
 * 元: kuro-da/sales-completely の ma-service/lib/relay.mjs と対になる。
 */
declare(strict_types=1);

const RELAY_DIR = __DIR__ . '/data';
const QUEUE = RELAY_DIR . '/queue.jsonl';
const QUEUE_MAX_BYTES = 50 * 1024 * 1024; // ANOKUTA が止まっていても、ここで止める
const PULL_LIMIT = 500;

date_default_timezone_set('Asia/Tokyo');
header('X-Content-Type-Options: nosniff');

function relay_key(): string
{
    $f = RELAY_DIR . '/key.php';
    $k = is_file($f) ? (string) (include $f) : '';
    return strlen($k) >= 24 ? $k : '';
}

function out_json($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function cors(): void
{
    // 計測タグは同じサイト（www.media-b.com）のページから呼ぶ。ほかのサイトには許さない
    $o = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($o !== '' && preg_match('#^https://(www\.)?media-b\.com$#', $o)) {
        header('Access-Control-Allow-Origin: ' . $o);
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type');
        header('Access-Control-Allow-Methods: GET, POST');
    }
}

function is_bot_ua(string $ua): bool
{
    return $ua === '' || (bool) preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python|java\//i', $ua);
}

/** 1件を記録する（ファイルの終わりに1行。ロックして書く） */
function enqueue(string $method, string $path, string $query, $body, string $cid = ''): void
{
    if (!is_dir(RELAY_DIR)) {
        return;
    }
    clearstatcache(true, QUEUE);
    if (is_file(QUEUE) && filesize(QUEUE) > QUEUE_MAX_BYTES) {
        return;
    }
    $row = [
        'id' => sprintf('%.6f', microtime(true)) . '-' . bin2hex(random_bytes(3)),
        'at' => date('c'),
        'method' => $method,
        'path' => $path,
        'query' => $query,
        'body' => $body,
        'ip' => (string) ($_SERVER['REMOTE_ADDR'] ?? ''),
        'ua' => substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 400),
    ];
    if ($cid !== '') {
        $row['cid'] = $cid;
    }
    $fp = fopen(QUEUE, 'ab');
    if (!$fp) {
        return;
    }
    flock($fp, LOCK_EX);
    fwrite($fp, json_encode($row, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n");
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
}

function read_body(): array
{
    $raw = (string) file_get_contents('php://input', false, null, 0, 100000);
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

/** 取り込み元の ANOKUTA か（Authorization: Bearer <合言葉>） */
function require_key(): void
{
    $key = relay_key();
    $h = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if ($key === '' || !preg_match('/^Bearer\s+(\S+)$/', $h, $m) || !hash_equals($key, $m[1])) {
        out_json(['error' => 'forbidden'], 403);
    }
}

$p = trim((string) ($_GET['p'] ?? ''), '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$qs = $_GET;
unset($qs['p']);
$query = http_build_query($qs);

// ───── 社内の ANOKUTA から ─────
if ($p === '_pull') {
    require_key();
    $items = [];
    if (is_file(QUEUE) && ($fp = fopen(QUEUE, 'rb'))) {
        flock($fp, LOCK_SH);
        while (count($items) < PULL_LIMIT && ($line = fgets($fp)) !== false) {
            $j = json_decode($line, true);
            if (is_array($j)) {
                $items[] = $j;
            }
        }
        flock($fp, LOCK_UN);
        fclose($fp);
    }
    out_json(['items' => $items]);
}
if ($p === '_ack' && $method === 'POST') {
    require_key();
    $ids = array_flip(array_map('strval', (array) (read_body()['ids'] ?? [])));
    $left = 0;
    if ($ids && is_file(QUEUE) && ($fp = fopen(QUEUE, 'c+b'))) {
        flock($fp, LOCK_EX);
        $keep = '';
        while (($line = fgets($fp)) !== false) {
            $j = json_decode($line, true);
            if (is_array($j) && isset($ids[(string) ($j['id'] ?? '')])) {
                continue;
            }
            if (trim($line) !== '') {
                $keep .= $line;
                $left++;
            }
        }
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, $keep);
        fflush($fp);
        flock($fp, LOCK_UN);
        fclose($fp);
    }
    out_json(['ok' => true, 'left' => $left]);
}
if ($p === '_config' && $method === 'POST') {
    require_key();
    $raw = (string) file_get_contents('php://input', false, null, 0, 500000);
    $j = json_decode($raw, true);
    if (!is_array($j)) {
        out_json(['error' => 'bad json'], 400);
    }
    file_put_contents(RELAY_DIR . '/tag-config.json', json_encode($j, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    out_json(['ok' => true]);
}
if ($p === '_seminars' && $method === 'POST') {
    require_key();
    $raw = (string) file_get_contents('php://input', false, null, 0, 500000);
    $j = json_decode($raw, true);
    if (!is_array($j)) {
        out_json(['error' => 'bad json'], 400);
    }
    file_put_contents(RELAY_DIR . '/seminars.json', json_encode($j, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    out_json(['ok' => true]);
}
if ($p === '_health') {
    require_key();
    clearstatcache();
    out_json([
        'ok' => is_writable(RELAY_DIR),
        'queueBytes' => is_file(QUEUE) ? filesize(QUEUE) : 0,
        'config' => is_file(RELAY_DIR . '/tag-config.json'),
        'php' => PHP_VERSION,
    ]);
}

// ───── お客様のブラウザから ─────
cors();
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// 計測タグの設定（同意の文など）。ANOKUTA が置いた写しを返す
if ($p === 'api/tag-config') {
    $all = is_file(RELAY_DIR . '/tag-config.json') ? json_decode((string) file_get_contents(RELAY_DIR . '/tag-config.json'), true) : [];
    $prod = (string) ($_GET['product'] ?? '');
    $cfg = is_array($all) ? ($all[$prod] ?? reset($all)) : null;
    header('Cache-Control: no-store');
    // まだ ANOKUTA から届いていないときの文（届いたら ANOKUTA の設定の文になる）
    out_json(is_array($cfg) ? $cfg : ['consent_text' => 'このサイトでは、ご案内の参考にするため、同意いただいた方のみ閲覧したページを記録します（当社のサーバーにだけ保存し、外部には送りません）。', 'policy_url' => '/privacy.html', 'cookie_days' => 180, 'version' => 1]);
}

// セミナーの申込のページが読む一覧（ANOKUTA が置いた写し）
if ($p === 'api/seminar-defs') {
    $j = is_file(RELAY_DIR . '/seminars.json') ? json_decode((string) file_get_contents(RELAY_DIR . '/seminars.json'), true) : null;
    out_json(is_array($j) ? $j : ['items' => []]);
}
// 記録して決まった返事だけ返すもの
const POST_PATHS = [
    'api/track' => ['popup' => null, 'slots' => []], // ポップアップ・出し分けは HP の受け口では出さない（その人の記録が手元にないため）
    'api/dwell' => ['ok' => true],
    'api/consent' => ['ok' => true],
    'api/consent-stat' => ['ok' => true],
    'api/popup-event' => ['ok' => true],
    'api/slot-event' => ['ok' => true],
    'api/leads' => ['ok' => true, 'lead' => ['no' => '-']],
    'api/stop' => ['ok' => true, 'scope' => 'all'],
    'api/identify' => ['ok' => true], // HP のフォームを送った人（同意した人だけ。ANOKUTA で名前が分かった人に）
    'api/seminar-register' => ['ok' => true, 'status' => 'received'], // セミナーの申込（定員・二重の申込は ANOKUTA が取り込むときに決める）
];
if (isset(POST_PATHS[$p]) && $method === 'POST') {
    $b = read_body();
    if ($p === 'api/stop') {
        if (!preg_match('/^[0-9a-f]{24}$/', (string) ($b['t'] ?? ''))) {
            out_json(['errors' => ['リンクが正しくありません']], 404);
        }
        $res = POST_PATHS[$p];
        $res['scope'] = ($b['scope'] ?? '') === 'broadcast' ? 'broadcast' : 'all';
        enqueue('POST', $p, '', $b);
        out_json($res);
    }
    if ($p === 'api/leads' && (string) ($b['website'] ?? '') !== '') {
        out_json(POST_PATHS[$p]); // 見えない項目に入力 = 機械
    }
    enqueue('POST', $p, '', $b);
    out_json(POST_PATHS[$p]);
}

// メールの開封（透明な GIF）
if ($p === 'o') {
    if (preg_match('/^[0-9a-f]{24}$/', (string) ($_GET['t'] ?? ''))) {
        enqueue('GET', 'o', $query, null);
    }
    header('Content-Type: image/gif');
    header('Cache-Control: no-store, private');
    echo base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
    exit;
}

// メールのリンク: 署名を確かめて行き先へ（署名のない行き先には送らない＝ほかのサイトへの踏み台にしない）
if ($p === 'r') {
    $t = (string) ($_GET['t'] ?? '');
    $m = (string) ($_GET['m'] ?? '');
    $i = (string) ($_GET['i'] ?? '');
    $u = (string) ($_GET['u'] ?? '');
    $s = (string) ($_GET['s'] ?? '');
    $key = relay_key();
    $ok = $key !== '' && preg_match('/^[0-9a-f]{24}$/', $t) && preg_match('#^https?://#i', $u)
        && hash_equals(substr(hash_hmac('sha256', "$t|$m|$i|$u", $key), 0, 32), $s);
    if (!$ok) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'リンクが見つかりません';
        exit;
    }
    $cid = bin2hex(random_bytes(5));
    $q = $qs;
    unset($q['u'], $q['s']);
    enqueue('GET', 'r', http_build_query($q), null, $cid);
    [$u0, $hash] = array_pad(explode('#', $u, 2), 2, '');
    $dest = $u0 . (strpos($u0, '?') !== false ? '&' : '?') . 'ma_c=' . $cid . ($hash !== '' ? '#' . $hash : '');
    if (is_bot_ua((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''))) {
        $dest = $u; // 機械（リンクの安全確認など）には番号を付けない
    }
    header('Cache-Control: no-store');
    header('Location: ' . $dest, true, 302);
    exit;
}

// 配信停止: メールソフトの「ワンクリックで停止」は POST、人がリンクを押したら停止のページへ
if ($p === 'u') {
    $t = (string) ($_GET['t'] ?? '');
    if (!preg_match('/^[0-9a-f]{24}$/', $t)) {
        http_response_code(404);
        exit;
    }
    if ($method === 'POST') {
        enqueue('POST', 'u', 't=' . $t, null);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'ok';
        exit;
    }
    header('Cache-Control: no-store');
    header('Location: stop.html?t=' . $t, true, 302);
    exit;
}

http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo 'not found';
