<?php
/** フォームの受け口。テストモードでは本番あてに送らず、設定したアドレスにだけ内容を送る */
defined('ABSPATH') || exit;

const MB_FORM_DEFAULT_TO = 'info@media-b.com';
const MB_FORMS = [
    'contact' => 'お問い合わせ（contact.html）',
    'hikari' => 'AIチャット「ヒカリ」からのお問い合わせ',
    'entry' => 'エントリー（entry.html・ヒカリからの応募）',
    'recruit' => '採用サイト エントリー',
    'senyo' => '肉処 千与 ご予約',
    'chiyo' => '肉処 千代 出店のご依頼',
    'medicos' => 'メディコス お問い合わせ',
    'food-entry' => '飲食事業 求人応募（MB WORK GALLERY）',
    'medicos-entry' => 'メディコス 求人応募（MB WORK GALLERY）',
    'sanshido-entry' => '山紫堂 求人応募（MB WORK GALLERY）',
    'growth' => 'GROWTH PLUS+ 資料請求・デモ',
    'growth-lab' => 'Growth Lab ご相談',
    'pcs' => 'COMMUNIA 研修のお申し込み・お問い合わせ',
    'concierge' => 'MBコンシェル ご相談',
    'kintone' => 'kintone 導入支援 ご相談',
    'gprint' => 'GROWTH PRINTER（Gプリ）お見積り・お問い合わせ',
];

/** 「,」や改行で区切ったアドレスを、正しいものだけの配列にする */
function mb_parse_mails(mixed $v): array
{
    $list = is_string($v) ? (preg_split('/[\s,;、，]+/u', $v, -1, PREG_SPLIT_NO_EMPTY) ?: []) : [];
    return array_slice(array_values(array_unique(array_filter(array_map('sanitize_email', $list), 'is_email'))), 0, 10);
}

// 管理画面で未設定のときの送り先（フォームごと）。2026-12-25 黒田さん指示: メディコスの求人応募はメディコスへ
const MB_FORM_DEFAULTS = [
    'medicos-entry' => 'info@mb-medicos.com, ako@mb-medicos.com',
    'sanshido-entry' => 'sanshido-biz@jeans.ocn.ne.jp', // ハローワーク求人票の採用担当のメール
];

/** フォームごとの送り先（複数なら「, 」区切り）。未設定なら MB_FORM_DEFAULTS、それもなければ info@media-b.com */
function mb_form_to(string $key): string
{
    $to = mb_opt('to');
    $list = mb_parse_mails(is_array($to) ? ($to[$key] ?? '') : '');
    return implode(', ', $list ?: (mb_parse_mails(MB_FORM_DEFAULTS[$key] ?? '') ?: [MB_FORM_DEFAULT_TO]));
}

function mb_forms_route(string $path): void
{
    if ($path === 'send.php') {
        $script = 'send.php';
    } elseif ($path === 'inbox.php') {
        $script = 'inbox.php'; // AI案件ナビの受け取り口。サーバーに token.txt がなければ閉じたまま
    } elseif (preg_match('#^(?:sites/growth/)?growth-stop\.php$#', $path)) {
        $script = 'growth-stop.php'; // GROWTH PLUS+ のメールに入る「配信停止」のリンク先
    } elseif (preg_match('#^(?:sites/(?:[\w-]+/){0,3})?form\.php$#', $path)) {
        $script = 'form.php';
    } else {
        return;
    }
    // WordPress は $_POST に \ を足し、時刻をUTCにするので、元の状態に戻してから渡す
    $_POST = wp_unslash($_POST);
    $_GET = wp_unslash($_GET);
    date_default_timezone_set('Asia/Tokyo');
    if (mb_is_test()) {
        in_array($script, ['inbox.php', 'growth-stop.php'], true) ? mb_json(['ok' => false], 503) : mb_forms_test($script);
    }
    if (!mb_private_ready()) {
        error_log('mediabrain: ' . MB_PRIVATE_DIR . ' を作れないため、メール送信だけ行います');
    }
    status_header(200);
    require MB_THEME_DIR . '/forms/' . $script;
    exit;
}

function mb_json(array $data, int $status = 200): never
{
    status_header($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo wp_json_encode($data);
    exit;
}

/** 保存先フォルダを用意し、ブラウザから開けないようにする */
function mb_private_ready(): bool
{
    if (!is_dir(MB_PRIVATE_DIR) && !wp_mkdir_p(MB_PRIVATE_DIR)) {
        return false;
    }
    if (!is_file(MB_PRIVATE_DIR . '/.htaccess')) {
        @file_put_contents(MB_PRIVATE_DIR . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
        @file_put_contents(MB_PRIVATE_DIR . '/index.php', "<?php\n");
    }
    return is_writable(MB_PRIVATE_DIR) && is_file(MB_PRIVATE_DIR . '/.htaccess');
}

/** wp_mail で送り、失敗したときは理由も返す @return array{0:bool,1:string} */
function mb_wp_mail(string $to, string $subject, string $body): array
{
    $why = '';
    $catch = function ($e) use (&$why) {
        $why = $e instanceof WP_Error ? $e->get_error_message() : '';
    };
    add_action('wp_mail_failed', $catch);
    $ok = (bool) wp_mail($to, $subject, $body);
    remove_action('wp_mail_failed', $catch);
    return [$ok, $ok ? '' : ($why !== '' ? $why : '理由は取得できませんでした。')];
}

/** テストモードの最後の送信結果（入力内容は残さない） */
function mb_log_result(string $form, string $to, bool $ok, string $why): void
{
    update_option('mb_last_test', ['at' => wp_date('Y-m-d H:i:s', null, new DateTimeZone('Asia/Tokyo')), 'form' => $form, 'to' => $to, 'ok' => $ok, 'why' => $why], false);
}

/** 設定画面の「テストメールを送る」 */
add_action('admin_post_mb_test_mail', function () {
    if (!current_user_can('manage_options')) {
        wp_die('権限がありません。');
    }
    check_admin_referer('mb_test_mail');
    $to = (string) mb_opt('test_mail');
    $res = [];
    if (!is_email($to)) {
        $res[] = ['送り先', false, '「テスト用の送り先」が空か、正しくありません。アドレスを入れて「変更を保存」を押してください。'];
    } else {
        [$ok, $why] = mb_wp_mail($to, '【テスト1】WordPressからの送信', "メディアブレインHPの設定画面から送ったテストメールです。\nテストモードのフォームと同じ送り方です。");
        $res[] = ['テスト1：WordPressからの送信（テストモードのフォームと同じ）', $ok, $why];
        // 本番の send.php / form.php と同じ送り方
        mb_language('Japanese');
        mb_internal_encoding('UTF-8');
        error_clear_last();
        $ok = (bool) @mb_send_mail($to, '【テスト2】本番と同じ送り方', "メディアブレインHPの設定画面から送ったテストメールです。\n差出人を " . MB_FORM_DEFAULT_TO . " にして、本番のフォームと同じ方法で送っています。", 'From: ' . MB_FORM_DEFAULT_TO, '-f' . MB_FORM_DEFAULT_TO);
        $res[] = ['テスト2：本番のフォームと同じ送り方（差出人 ' . MB_FORM_DEFAULT_TO . '）', $ok, $ok ? '' : (string) (error_get_last()['message'] ?? 'サーバーが送信を受け付けませんでした。')];
    }
    set_transient('mb_test_mail_' . get_current_user_id(), ['to' => $to, 'res' => $res], 300);
    wp_safe_redirect(admin_url('options-general.php?page=mb-site#mb-mail'));
    exit;
});

function mb_forms_test(string $script): never
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        mb_json(['ok' => false], 405);
    }
    if (trim((string) (is_string($_POST['website'] ?? '') ? $_POST['website'] ?? '' : 'x')) !== '') {
        mb_json(['ok' => true]); // 迷惑送信よけの項目が埋まっている
    }
    $to = (string) mb_opt('test_mail');
    if (!is_email($to)) {
        mb_log_result($script, '', false, '「テスト用の送り先」が空か、正しくありません。');
        mb_json(['ok' => false], 500);
    }
    $chat = ($_POST['chat'] ?? '') === '1';
    $type = is_string($_POST['type'] ?? null) ? $_POST['type'] : '';
    $key = $script === 'form.php'
        ? (is_string($_POST['_site'] ?? null) ? $_POST['_site'] : '')
        : ($type === 'entry' || ($type === '' && (isset($_POST['status']) || isset($_POST['kana']))) ? 'entry' : ($chat ? 'hikari' : 'contact'));
    if (!isset(MB_FORMS[$key])) {
        mb_json(['ok' => false], 400);
    }
    $body = "これはテスト環境からの送信です。お客様への自動返信と、info@media-b.com への送信は行っていません。\nフォーム: " . MB_FORMS[$key] . "\n本番での送り先: " . mb_form_to($key) . "\n\n";
    foreach (array_slice($_POST, 0, 60, true) as $k => $v) {
        $v = is_array($v) ? implode('、', array_filter($v, 'is_string')) : (string) $v;
        $body .= '■ ' . mb_substr((string) $k, 0, 60) . "\n" . mb_substr($v, 0, 3000) . "\n\n";
    }
    if (!empty($_FILES['voice']['size'])) {
        $body .= '音声メッセージ: あり（' . (int) $_FILES['voice']['size'] . " バイト。テストでは添付しません）\n";
    }
    [$ok, $why] = mb_wp_mail($to, '【テスト】' . MB_FORMS[$key], $body);
    mb_log_result(MB_FORMS[$key], $to, $ok, $why);
    mb_json(['ok' => $ok], $ok ? 200 : 500);
}
