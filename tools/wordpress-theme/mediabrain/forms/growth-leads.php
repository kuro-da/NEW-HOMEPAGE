<?php
// GROWTH PLUS+ の問い合わせを「デモ・相談の見込み」まで育てるための共通処理（2026-11-07）。
// form.php（site=growth のときだけ）、growth-step.php（cron）、growth-stop.php（配信停止）が読み込む。
// 使い方・設置手順: docs/growth-leads-自動化.md
// 同じ判定を Node で書いたもの: tools/growth-leads.mjs（score / stepPlan）。ルールを変えるときは両方そろえる。
declare(strict_types=1);
defined('ABSPATH') || exit; // WordPress 経由でだけ動かす

date_default_timezone_set('Asia/Tokyo');

// ───────── 設定値（公開前に黒田さんが決める）─────────

// 記録の保存先。必ず「公開フォルダの外」にする（申込者の氏名・メールが入るため）。
// 既定はこのファイルの1つ上の階層の growth-leads-data/（例: /home/xxx/growth-leads-data）。
// サーバーの環境変数 GROWTH_LEADS_DIR があればそちらを使う。
// 注意: 公開フォルダの中には絶対に置かない。書き込めないときは記録せず、メールだけ送る（error_log に残す）。
function gl_data_dir(): string
{
    $env = getenv('GROWTH_LEADS_DIR');
    return rtrim($env ?: MB_PRIVATE_DIR . '/growth-leads-data', '/\\');
}

const GL_FROM = 'info@media-b.com';
const GL_FROM_NAME = '株式会社メディアブレイン GROWTH PLUS+ 担当';
// 専用ページのURL（末尾 /）。空なら、申込時の送信元ページ（_page）から自動で決める。
const GL_PAGE_URL = '';
// 資料PDFのURL。空なら「専用ページURL + doc/growth-plus-3min.pdf」（sites/growth/doc/growth-plus-3min.pdf）。
const GL_DOC_URL = '';
// 配信停止ページのURL。空なら「専用ページURL + growth-stop.php」。
const GL_STOP_URL = '';
// ステップメール（1〜5通目）を送る申込の種類。デモ・相談／お試しは担当が直接連絡するので入れない。
const GL_STEP_KINDS = ['資料請求', '組織診断', 'その他'];
// 2〜5通目を送る日（申込日から何日後か）
const GL_STEP_DAYS = [2 => 3, 3 => 7, 4 => 14, 5 => 21];

// ───────── 見込み度スコア ─────────

/**
 * 見込み度 A/B/C を決める。ルールはここだけに書く（Node 版 tools/growth-leads.mjs の score() と同じ）。
 *
 * 点数の基準（合計 0〜6 点）
 *   種類 kind      : デモ・相談／お試し = 2点（高）、資料請求／組織診断 = 1点（中）、その他・空 = 0点
 *   営業人数       : 5〜10人／11〜30人 = 2点（高）、31人以上 = 1点、1〜4人・空 = 0点（低）
 *   属人化チェック : 「はい」7以上 = 2点（高）、4〜6 = 1点、3以下・未実施 = 0点
 * 判定: 4点以上 = A、2〜3点 = B、0〜1点 = C
 *
 * @return array{score:string, points:int, yes:?int, reasons:string[]}
 */
function gl_score(string $kind, string $salesSize, string $checkResult): array
{
    $points = 0;
    $reasons = [];

    if (in_array($kind, ['デモ・相談', 'お試し'], true)) {
        $points += 2;
        $reasons[] = "種類「{$kind}」+2";
    } elseif (in_array($kind, ['資料請求', '組織診断'], true)) {
        $points += 1;
        $reasons[] = "種類「{$kind}」+1";
    } else {
        $reasons[] = '種類「' . ($kind === '' ? '未選択' : $kind) . '」+0';
    }

    if (in_array($salesSize, ['5〜10人', '11〜30人'], true)) {
        $points += 2;
        $reasons[] = "営業人数「{$salesSize}」+2";
    } elseif ($salesSize === '31人以上') {
        $points += 1;
        $reasons[] = "営業人数「{$salesSize}」+1";
    } else {
        $reasons[] = '営業人数「' . ($salesSize === '' ? '未選択' : $salesSize) . '」+0';
    }

    $yes = gl_check_yes($checkResult);
    if ($yes === null) {
        $reasons[] = '属人化チェック 未実施 +0';
    } elseif ($yes >= 7) {
        $points += 2;
        $reasons[] = "属人化チェック「はい」{$yes} +2";
    } elseif ($yes >= 4) {
        $points += 1;
        $reasons[] = "属人化チェック「はい」{$yes} +1";
    } else {
        $reasons[] = "属人化チェック「はい」{$yes} +0";
    }

    $score = $points >= 4 ? 'A' : ($points >= 2 ? 'B' : 'C');
    return ['score' => $score, 'points' => $points, 'yes' => $yes, 'reasons' => $reasons];
}

// 「はい 8/10（…）」→ 8。未実施（空）や読めないときは null
function gl_check_yes(string $checkResult): ?int
{
    return preg_match('/はい\s*(\d+)\s*\/\s*\d+/u', $checkResult, $m) ? (int) $m[1] : null;
}

// ───────── 申込の受付（form.php から呼ぶ）─────────

function gl_post(array $post, string $key, int $max): string
{
    $v = $post[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    return mb_substr(str_replace(["\0", "\r"], '', trim($v)), 0, $max);
}

// 送信元ページのURLから専用ページの基準URL（クエリ・# なし、末尾 /）を作る
function gl_base_url(string $page): string
{
    if (GL_PAGE_URL !== '') {
        return GL_PAGE_URL;
    }
    $p = parse_url($page);
    if (!$p || empty($p['host']) || !in_array($p['scheme'] ?? '', ['http', 'https'], true)) {
        return '';
    }
    $path = $p['path'] ?? '/';
    $path = substr($path, 0, (int) strrpos($path, '/') + 1); // /growth/index.html → /growth/
    return $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '') . $path;
}

// 入口: 送信元ページの ?utm_source= か ?ref=。なければ direct
function gl_entry(string $page): string
{
    parse_str((string) parse_url($page, PHP_URL_QUERY), $q);
    foreach (['utm_source', 'ref'] as $k) {
        if (isset($q[$k]) && is_string($q[$k]) && preg_match('/^[\w\-.]{1,40}$/u', $q[$k])) {
            return $q[$k];
        }
    }
    return 'direct';
}

/** form.php の受付処理から呼ぶ。記録1件分を作る（まだ保存しない） */
function gl_intake(array $post, string $no, string $name, string $email, string $tel): array
{
    $kind = gl_post($post, 'kind', 20);
    $size = gl_post($post, 'sales_size', 20);
    $check = gl_post($post, 'check_result', 200);
    $page = gl_post($post, '_page', 300);
    $s = gl_score($kind, $size, $check);
    return [
        'id' => $no,
        'at' => date('c'),
        'kind' => $kind,
        'company' => gl_post($post, 'company', 100),
        'name' => $name,
        'email' => $email,
        'tel' => $tel,
        'sales_size' => $size,
        'message' => gl_post($post, 'message', 3000),
        'check_result' => $check,
        'check_yes' => $s['yes'],
        'score' => $s['score'],
        'points' => $s['points'],
        'reasons' => $s['reasons'],
        'entry' => gl_entry($page),
        'page' => $page,
        'base_url' => gl_base_url($page),
        'token' => bin2hex(random_bytes(16)), // 配信停止用
    ];
}

/** 社内向けメール本文に足すスコアの説明 */
function gl_score_text(array $lead): string
{
    $next = match ($lead['score']) {
        'A' => '早めに担当から連絡（デモ日程の提案）',
        'B' => 'ステップメールで様子を見つつ、反応があれば連絡',
        default => 'ステップメールのみ',
    };
    return "\n■ 見込み度 {$lead['score']}（{$lead['points']}点／6点）\n"
        . implode("\n", array_map(fn($r) => '・' . $r, $lead['reasons'])) . "\n"
        . "目安: {$next}\n入口: {$lead['entry']}\n";
}

// ───────── 記録（JSON Lines、追記のみ）─────────
// leads.jsonl  … 申込1件=1行
// events.jsonl … {"type":"sent","email":..,"step":2,..} / {"type":"stop","token":..,..}

function gl_append(string $file, array $row): bool
{
    $dir = gl_data_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) {
        error_log("growth-leads: cannot create {$dir}");
        return false;
    }
    // 念のため: 万一公開フォルダの中に作られても、Web から読めないようにする（Apache）
    if (!is_file($dir . '/.htaccess')) {
        @file_put_contents($dir . '/.htaccess', "Require all denied
Deny from all
");
    }
    $line = json_encode($row, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
    $ok = @file_put_contents("{$dir}/{$file}", $line, FILE_APPEND | LOCK_EX) !== false;
    if (!$ok) {
        error_log("growth-leads: cannot write {$dir}/{$file}");
    }
    return $ok;
}

function gl_read(string $file): array
{
    $path = gl_data_dir() . '/' . $file;
    if (!is_file($path)) {
        return [];
    }
    $rows = [];
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $r = json_decode($line, true);
        if (is_array($r)) {
            $rows[] = $r;
        }
    }
    return $rows;
}

function gl_save(array $lead): bool
{
    return gl_append('leads.jsonl', $lead);
}

// ───────── メール本文（reports/GROWTH_PLUS_ステップメール_2026-11-07.md より）─────────

function gl_urls(array $lead): array
{
    $base = $lead['base_url'] ?? '';
    return [
        'page' => $base,
        'doc' => GL_DOC_URL !== '' ? GL_DOC_URL : $base . 'doc/growth-plus-3min.pdf',
        'stop' => (GL_STOP_URL !== '' ? GL_STOP_URL : $base . 'growth-stop.php') . '?t=' . ($lead['token'] ?? ''),
    ];
}

/** @return array{0:string,1:string} [件名, 本文] */
function gl_step_mail(int $step, array $lead): array
{
    $u = gl_urls($lead);
    $name = $lead['name'] ?? '';
    $to = trim(($lead['company'] ?? '') . ' ' . $name);
    switch ($step) {
        case 1:
            $thanks = ($lead['kind'] ?? '') === '資料請求' ? '資料のご請求ありがとうございます' : 'お問い合わせありがとうございます';
            $subject = '「3分でわかる GROWTH PLUS+」をお送りします';
            $body = "{$to} 様\n\n{$thanks}。株式会社メディアブレインです。\n"
                . ($thanks !== '資料のご請求ありがとうございます' ? "担当者から、営業日にご連絡します。\n" : '')
                . "「3分でわかる GROWTH PLUS+」をお送りします。\n\n▼ 資料（PDF）\n{$u['doc']}\n\n"
                . "あわせて、10問で今の営業組織の状態が分かる「営業の属人化チェック」もご用意しています。1分ほどで終わります。\n"
                . "▼ 属人化チェック\n{$u['page']}#check\n\n"
                . "ご不明な点があれば、このメールにそのままご返信ください。\n\n受付番号 {$lead['id']}\n";
            break;
        case 2:
            $subject = 'トップ営業に頼る営業が、続きにくい理由';
            $body = "{$name} 様\n\n"
                . "売上の多くを1〜2人の営業が上げている会社は少なくありません。うまくいっているうちは問題に見えませんが、その人が休む・辞めると、お客様との関係ごと止まってしまうことがあります。\n\n"
                . "属人化が進んでいるときに出やすいサインは、次の3つです。\n"
                . "・新人の育て方が、教える先輩によって違う\n"
                . "・「何をすれば売れるか」を言葉で説明できる人が少ない\n"
                . "・日報はあるが、読まれていない\n\n"
                . "GROWTH PLUS+ は、売れる人の毎日の行動を「朝・昼・夜の短い記録」に残し、ほかの人もまねできる形にします。資料の4ページで流れをご覧いただけます。\n"
                . "▼ 資料（PDF）\n{$u['doc']}\n";
            break;
        case 3:
            $subject = '1on1が「数字の確認」で終わってしまう理由';
            $body = "{$name} 様\n\n"
                . "1on1の時間をとっていても、気づけば数字の確認と指摘で終わってしまう――マネージャーの方からよく聞くお悩みです。\n"
                . "多くの場合、原因は「準備の時間がない」ことです。部下の1週間の動きを振り返ってから臨むのは、忙しいマネージャーには大変です。\n\n"
                . "GROWTH PLUS+ では、毎日の記録をもとに、AIが1on1で話すことの下書きを作ります。決めるのはマネージャーです。\n\n"
                . "実際の画面を30分ほどでお見せできます。\n▼ 画面を見てみる（無料）\n{$u['page']}#apply\n";
            break;
        case 4:
            $subject = 'メディアブレインの朝・昼・夜';
            $body = "{$name} 様\n\n"
                . "GROWTH PLUS+ は、当社が自分たちの営業で毎日使っている仕組みを製品にしたものです。\n"
                . "朝は今日やることを宣言し、昼に進み具合を記録し、夜に振り返る。小さな記録がたまると、マネージャーは手を貸すタイミングが分かるようになりました。\n\n"
                . "当社は、第15回「日本でいちばん大切にしたい会社」大賞 審査委員会特別賞をいただきました。社員を大切にしながら成果を出す、そのやり方を仕組みにしたのが GROWTH PLUS+ です。\n\n"
                . "3か月のお試しも受け付けています。条件は担当からご案内します。\n";
            break;
        case 5:
            $subject = '3か月のお試し企業を募集しています';
            $body = "{$name} 様\n\n"
                . "GROWTH PLUS+ を3か月お試しで使っていただける会社を募集しています。\n"
                . "・営業の方5人からご利用いただけます\n"
                . "・最初の設定（目標の決め方）は当社の担当が一緒に行います\n"
                . "・2週に1回、担当と一緒に振り返ります\n\n"
                . "条件は、画面をご覧いただきながら担当からご説明します。\n▼ デモ・相談を予約する\n{$u['page']}#apply\n\n"
                . "これで、資料をご請求いただいた方へのご案内は最後です。今後もお役に立つ情報があればお届けします（不要な場合は下のリンクから停止できます）。\n";
            break;
        default:
            throw new InvalidArgumentException("step {$step}");
    }
    $body .= "\n──────────\n" . GL_FROM_NAME . "\n〒400-0046 山梨県甲府市下石田2-14-8／TEL 055-268-2960（代表）\n"
        . "配信停止: {$u['stop']}\n";
    return [$subject, $body];
}

function gl_send(array $lead, int $step): bool
{
    [$subject, $body] = gl_step_mail($step, $lead);
    $headers = 'From: ' . mb_encode_mimeheader(GL_FROM_NAME) . ' <' . GL_FROM . '>'
        . "\r\nList-Unsubscribe: <" . gl_urls($lead)['stop'] . '>';
    return mb_send_mail($lead['email'], $subject, $body, $headers, '-f' . GL_FROM);
}

/** 自動返信（1通目）。対象外（デモ・相談／お試し、メールなし）なら false を返し、form.php の通常の自動返信になる */
function gl_send_step1(array $lead): bool
{
    if (($lead['email'] ?? '') === '' || !in_array($lead['kind'] ?? '', GL_STEP_KINDS, true)) {
        return false;
    }
    if (gl_send($lead, 1)) {
        gl_append('events.jsonl', ['type' => 'sent', 'email' => mb_strtolower($lead['email']), 'id' => $lead['id'], 'step' => 1, 'at' => date('c')]);
    }
    return true;
}

// ───────── 2〜5通目の予定（growth-step.php から呼ぶ）─────────

/**
 * 今日送るものを決める（Node 版 tools/growth-leads.mjs の stepPlan() と同じ）。
 * - 1つのメールアドレスにつき、ステップメール対象の申込のうち最新の1件で数える
 * - デモ・相談／お試しを一度でも申し込んだアドレス、配信停止したアドレスには送らない
 * - 送ったステップは二度送らない（アドレス単位）。1回の実行で1人に送るのは1通まで
 * - スコアA、または属人化チェック「はい」7以上の人は2通目（属人化の説明）を飛ばす
 * @return array<int, array{lead:array, step:int, days:int}>
 */
function gl_plan(array $leads, array $events, string $today): array
{
    $sent = [];
    $stopTokens = [];
    foreach ($events as $e) {
        if (($e['type'] ?? '') === 'sent') {
            $sent[($e['email'] ?? '') . '#' . ($e['step'] ?? '')] = true;
        } elseif (($e['type'] ?? '') === 'stop') {
            $stopTokens[$e['token'] ?? ''] = true;
        }
    }
    $hot = [];
    $stopped = [];
    $latest = [];
    foreach ($leads as $l) {
        $mail = mb_strtolower((string) ($l['email'] ?? ''));
        if ($mail === '') {
            continue;
        }
        if (in_array($l['kind'] ?? '', ['デモ・相談', 'お試し'], true)) {
            $hot[$mail] = true;
        }
        if (isset($stopTokens[$l['token'] ?? ''])) {
            $stopped[$mail] = true;
        }
        if (in_array($l['kind'] ?? '', GL_STEP_KINDS, true) && (!isset($latest[$mail]) || strcmp((string) ($l['at'] ?? ''), (string) $latest[$mail]['at']) >= 0)) {
            $latest[$mail] = $l;
        }
    }
    $t = new DateTimeImmutable($today);
    $plan = [];
    foreach ($latest as $mail => $l) {
        if (isset($hot[$mail]) || isset($stopped[$mail])) {
            continue;
        }
        $days = (int) (new DateTimeImmutable(substr((string) ($l['at'] ?? ''), 0, 10)))->diff($t)->format('%r%a');
        $skip2 = ($l['score'] ?? '') === 'A' || (($l['check_yes'] ?? 0) >= 7);
        foreach (GL_STEP_DAYS as $step => $d) {
            if (($step === 2 && $skip2) || isset($sent["{$mail}#{$step}"]) || $days < $d) {
                continue;
            }
            $plan[] = ['lead' => $l, 'step' => $step, 'days' => $days];
            break;
        }
    }
    return $plan;
}
