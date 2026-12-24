<?php
/** 設定 → メディアブレインHP */
defined('ABSPATH') || exit;

function mb_opt(string $key): mixed
{
    $o = get_option('mb_site', []);
    $d = ['test' => 1, 'test_mail' => get_option('admin_email'), 'head_code' => '', 'body_code' => '', 'to' => []];
    return (is_array($o) ? $o : [])[$key] ?? $d[$key] ?? '';
}

/** 初期値はテストモード。本番公開のときに設定画面で外す */
function mb_is_test(): bool
{
    return (bool) mb_opt('test');
}

add_filter('wp_robots', fn($r) => mb_is_test() ? ['noindex' => true, 'nofollow' => true] : $r);

add_action('admin_init', function () {
    register_setting('mb_site', 'mb_site', ['type' => 'array', 'sanitize_callback' => function ($in) {
        $in = is_array($in) ? $in : [];
        $old = get_option('mb_site', []);
        $old = is_array($old) ? $old : [];
        $code = current_user_can('unfiltered_html');
        $to = [];
        foreach (MB_FORMS as $k => $name) {
            $raw = trim((string) (is_string($in['to'][$k] ?? null) ? $in['to'][$k] : ''));
            $ok = mb_parse_mails($raw);
            if (count(preg_split('/[\s,;、，]+/u', $raw, -1, PREG_SPLIT_NO_EMPTY) ?: []) !== count($ok)) {
                add_settings_error('mb_site', 'to_' . $k, "「{$name}」の送り先に、正しくないか重複したアドレスがあったため除きました。保存された内容を確認してください。");
            }
            $to[$k] = implode(', ', $ok);
        }
        return [
            'test' => empty($in['test']) ? 0 : 1,
            'to' => $to,
            'test_mail' => sanitize_email($in['test_mail'] ?? ''),
            'head_code' => $code ? trim((string) ($in['head_code'] ?? '')) : ($old['head_code'] ?? ''),
            'body_code' => $code ? trim((string) ($in['body_code'] ?? '')) : ($old['body_code'] ?? ''),
        ];
    }]);
});

add_action('admin_menu', function () {
    add_options_page('メディアブレインHP', 'メディアブレインHP', 'manage_options', 'mb-site', 'mb_settings_page');
});

function mb_checks(): array
{
    $ht = function_exists('get_home_path') ? get_home_path() . '.htaccess' : ABSPATH . '.htaccess';
    return [
        ['PHP 8.1 以上（現在 ' . PHP_VERSION . '）', PHP_VERSION_ID >= 80100, 'サーバーの管理画面でPHPのバージョンを上げてください。'],
        ['site フォルダのページ', is_file(MB_SITE_DIR . '/index.html') && is_file(MB_SITE_DIR . '/news.html'), 'テーマの中の site フォルダが、最後までアップロードされているか確認してください。'],
        ['site フォルダの画像', is_file(MB_SITE_DIR . '/assets/logo.png?v=20261225') && is_dir(MB_SITE_DIR . '/sites/recruit'), 'site/assets と site/sites がアップロードされているか確認してください。'],
        ['パーマリンク設定', (bool) get_option('permalink_structure'), '設定 → パーマリンク で「基本」以外を選んで保存してください。'],
        ['.htaccess の表示高速化の設定', is_file($ht) && str_contains((string) file_get_contents($ht), '/site/$1'), '設定 → パーマリンク を開き、そのまま「変更を保存」を押してください。'],
        ['お問い合わせデータの保存先', mb_private_ready(), 'wp-content に書き込めるか確認してください。'],
    ];
}

function mb_settings_page(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }
    ?>
    <div class="wrap"><h1>メディアブレインHP</h1>
    <h2>動作チェック</h2>
    <table class="widefat striped" style="max-width:820px"><tbody>
    <?php foreach (mb_checks() as [$name, $ok, $fix]) : ?>
        <tr><td style="width:50px"><b style="color:<?php echo $ok ? '#007017' : '#b32d2e'; ?>"><?php echo $ok ? 'OK' : '要確認'; ?></b></td><td><?php echo esc_html($name); ?><?php if (!$ok) { echo '<br>' . esc_html($fix); } ?></td></tr>
    <?php endforeach; ?>
    </tbody></table>
    <form method="post" action="options.php"><?php settings_fields('mb_site'); ?>
    <table class="form-table">
    <tr><th>テストモード</th><td><label><input type="checkbox" name="mb_site[test]" value="1" <?php checked(mb_is_test()); ?>> テスト中（検索に出さない・フォームは下のアドレスにだけ送る）</label>
    <p class="description">外すと本番の動きになり、フォームは info@media-b.com に届き、お客様へ自動返信します。</p></td></tr>
    <tr><th><label for="mbm">テスト用の送り先</label></th><td><input id="mbm" type="email" class="regular-text" name="mb_site[test_mail]" value="<?php echo esc_attr(mb_opt('test_mail')); ?>"></td></tr>
    <tr><th><label for="mbh">&lt;head&gt; に入れるタグ</label></th><td><textarea id="mbh" class="large-text code" rows="5" name="mb_site[head_code]"><?php echo esc_textarea(mb_opt('head_code')); ?></textarea><p class="description">Googleタグマネージャーなど。すべてのページに入ります。</p></td></tr>
    <tr><th><label for="mbb">&lt;body&gt; の直後に入れるタグ</label></th><td><textarea id="mbb" class="large-text code" rows="4" name="mb_site[body_code]"><?php echo esc_textarea(mb_opt('body_code')); ?></textarea></td></tr>
    </table>
    <h2>フォームの送り先（本番）</h2>
    <p>空欄なら <?php echo esc_html(MB_FORM_DEFAULT_TO); ?> に届きます。複数に送るときは「,」で区切ります。テストモードのあいだは使われません。</p>
    <table class="form-table">
    <?php $to = mb_opt('to'); foreach (MB_FORMS as $k => $name) : ?>
    <tr><th><label for="mbto-<?php echo esc_attr($k); ?>"><?php echo esc_html($name); ?></label></th><td><input id="mbto-<?php echo esc_attr($k); ?>" type="text" class="large-text" style="max-width:520px" name="mb_site[to][<?php echo esc_attr($k); ?>]" value="<?php echo esc_attr(is_array($to) ? ($to[$k] ?? '') : ''); ?>" placeholder="<?php echo esc_attr(MB_FORM_DEFAULT_TO); ?>"></td></tr>
    <?php endforeach; ?>
    </table><?php submit_button(); ?></form>
    <h2 id="mb-mail">メールの送信テスト</h2>
    <?php
    $last = get_option('mb_last_test');
    if (is_array($last)) {
        printf('<p>フォームからの最後のテスト送信：%s「%s」→ %s <b style="color:%s">%s</b>%s</p>', esc_html($last['at']), esc_html($last['form']), esc_html($last['to'] ?: '（送り先なし）'), $last['ok'] ? '#007017' : '#b32d2e', $last['ok'] ? '送信しました' : '失敗', $last['ok'] ? '' : '<br>理由：' . esc_html($last['why']));
    }
    $r = get_transient('mb_test_mail_' . get_current_user_id());
    if (is_array($r)) {
        delete_transient('mb_test_mail_' . get_current_user_id());
        echo '<table class="widefat striped" style="max-width:820px"><tbody>';
        foreach ($r['res'] as [$n, $ok, $why]) {
            printf('<tr><td style="width:50px"><b style="color:%s">%s</b></td><td>%s%s</td></tr>', $ok ? '#007017' : '#b32d2e', $ok ? 'OK' : '失敗', esc_html($n), $ok ? '<br>サーバーは受け付けました。' . esc_html($r['to']) . ' に届いたか確認してください。' : '<br>理由：' . esc_html($why));
        }
        echo '</tbody></table>';
    }
    ?>
    <p>上の「テスト用の送り先」（保存済み：<b><?php echo esc_html(mb_opt('test_mail') ?: 'なし'); ?></b>）に、2通のテストメールを送ります。送り先を変えたときは、先に「変更を保存」を押してください。</p>
    <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>"><input type="hidden" name="action" value="mb_test_mail"><?php wp_nonce_field('mb_test_mail'); submit_button('テストメールを送る', 'secondary', 'submit', false); ?></form></div>
    <?php
}

add_action('admin_notices', function () {
    if (mb_is_test() && current_user_can('manage_options')) {
        echo '<div class="notice notice-info"><p>HPは<strong>テストモード</strong>です。本番公開のときに <a href="' . esc_url(admin_url('options-general.php?page=mb-site')) . '">設定 → メディアブレインHP</a> で外してください。</p></div>';
    }
});
