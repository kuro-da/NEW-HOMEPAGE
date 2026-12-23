<?php
/** URL を site/ の中のファイルにつなぐ */
defined('ABSPATH') || exit;

const MB_STATIC_EXT = 'css|js|json|xml|txt|webp|jpe?g|png|gif|svg|ico|mp4|webm|pdf|woff2?|ttf|otf|eot';

/** 画像・CSS・JS は PHP を通さず、.htaccess で直接テーマ内のファイルにつなぐ（速度のため） */
add_action('init', function () {
    global $wp_rewrite;
    $base = ltrim((string) wp_parse_url(get_template_directory_uri(), PHP_URL_PATH), '/');
    $home = trim((string) wp_parse_url(home_url('/'), PHP_URL_PATH), '/');
    if ($home !== '' && str_starts_with($base, $home . '/')) {
        $base = substr($base, strlen($home) + 1);
    }
    $wp_rewrite->add_external_rule('((?:assets|sites)/.+\.(?:' . MB_STATIC_EXT . '))$', $base . '/site/$1');
    $wp_rewrite->add_external_rule('((?:style|biz|e1000|editorial|food|home|vstory)\.css|(?:app|opening)\.js)$', $base . '/site/$1');
});

add_filter('do_parse_request', function ($do) {
    if (is_admin() || wp_doing_ajax() || wp_doing_cron()) {
        return $do;
    }
    mb_route();
    return $do;
}, 0);

/** リクエストされたパス（WordPress のトップから見た相対パス） */
function mb_request_path(): ?string
{
    $path = (string) parse_url('http://x' . ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
    $home = rtrim((string) wp_parse_url(home_url('/'), PHP_URL_PATH), '/');
    if ($home !== '') {
        if ($path !== $home && !str_starts_with($path, $home . '/')) {
            return null;
        }
        $path = substr($path, strlen($home));
    }
    $path = ltrim(rawurldecode($path), '/');
    if (str_contains($path, "\0") || str_contains($path, '\\') || preg_match('#(^|/)\.#', $path)) {
        return null;
    }
    return $path;
}

function mb_url_for(string $path): string
{
    return home_url('/' . implode('/', array_map('rawurlencode', explode('/', $path))));
}

function mb_redirect(string $url, int $status): never
{
    $q = (string) ($_SERVER['QUERY_STRING'] ?? '');
    wp_safe_redirect($url . ($q !== '' ? '?' . $q : ''), $status);
    exit;
}

function mb_route(): void
{
    $path = mb_request_path();
    if ($path === null || preg_match('#^(wp-|index\.php)#', $path)) {
        return;
    }
    // プレビュー・検索・フィードなど WordPress 側のURLはそのまま通す
    if ($path === '' && array_intersect(['p', 'page_id', 'preview', 's', 'feed', 'rest_route', 'attachment_id', 'cat', 'customize_changeset_uuid'], array_keys($_GET))) {
        return;
    }
    if ($path === 'robots.txt') {
        mb_send_robots();
    }
    mb_forms_route($path);

    // 旧サイトのURL（/company/ など）→ 新しいページ
    $old = rtrim($path, '/');
    if ($old !== '' && in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) {
        $map = require MB_THEME_DIR . '/inc/redirects.php';
        if (isset($map[$old]) && is_file(MB_SITE_DIR . '/' . $map[$old])) {
            // テスト中は 302。本番だけ 301（ブラウザや検索エンジンが覚える）にする
            mb_redirect(mb_url_for($map[$old]), mb_is_test() ? 302 : 301);
        }
    }

    // ページ
    $file = ($path === '' || str_ends_with($path, '/')) ? $path . 'index.html' : $path;
    if (str_ends_with($file, '.html') && is_file(MB_SITE_DIR . '/' . $file) && !mb_is_hidden_page($file)) {
        mb_serve_page($file);
    }
    // 画像など（.htaccess の設定が効いていないときの予備）
    if (preg_match('/\.(?:' . MB_STATIC_EXT . ')$/i', $path) && is_file(MB_SITE_DIR . '/' . $path)) {
        mb_redirect(get_template_directory_uri() . '/site/' . implode('/', array_map('rawurlencode', explode('/', $path))), 302);
    }
    // 下の階層のページの検索窓（JSが動かないとき）
    if (str_ends_with($path, '/search.html')) {
        mb_redirect(home_url('/search.html'), 302);
    }
    // /service/ や /company のような形 → service.html / company.html
    $bare = rtrim($path, '/');
    if ($bare !== '' && !str_contains(basename($bare), '.')) {
        if (is_file(MB_SITE_DIR . "/$bare/index.html")) {
            mb_redirect(mb_url_for($bare) . '/', 301);
        }
        if (is_file(MB_SITE_DIR . "/$bare.html") && !get_page_by_path($bare)) {
            mb_redirect(mb_url_for("$bare.html"), 301);
        }
    }
}

function mb_send_robots(): never
{
    status_header(200);
    header('Content-Type: text/plain; charset=utf-8');
    if (mb_is_test()) {
        echo "User-agent: *\nDisallow: /\n";
    } else {
        $f = MB_SITE_DIR . '/robots.txt';
        echo is_file($f) ? mb_localize_urls((string) file_get_contents($f)) : "User-agent: *\nDisallow: /wp-admin/\n";
    }
    exit;
}

function mb_serve_page(string $file): never
{
    $html = (string) file_get_contents(MB_SITE_DIR . '/' . $file);
    if ($file === 'news.html') {
        $html = mb_news_merge($html, '<div class="ncards">');
    } elseif ($file === 'index.html') {
        $html = mb_news_merge($html, '<div class="ncards feat">', true);
    }
    if (!mb_is_test()) {
        $html = mb_strip_todo($html);
    }
    $html = mb_inject_codes(mb_localize_urls($html));
    status_header(200);
    header('Content-Type: text/html; charset=utf-8');
    if (mb_is_test()) {
        header('X-Robots-Tag: noindex, nofollow');
        nocache_headers();
    }
    echo $html;
    exit;
}

/** 本番では出さないページ（見本・旧版・テスト投稿）。テスト中は見られる */
function mb_is_hidden_page(string $file): bool
{
    return !mb_is_test() && preg_match('#^(lab|e1000-v[12])\.html$|/_original/|^sites/pcs/(404|hello-world|sample-page|post-test-1day|category-uncategorized|seminar-[\w-]+-test)\.html$#', $file) === 1;
}

/** 社内向けの「【要確認】公開前に確認が必要な点」の枠を外す */
function mb_strip_todo(string $html): string
{
    return (string) preg_replace('#<section class="soft"><div class="wrap"><div class="todo rv">(?:(?!</section>).)*</section>#s', '', $html);
}

/** https://www.media-b.com/… のうち、このサイトにあるページは今のURLに直す（テスト環境から本番へ飛ばないように） */
function mb_localize_urls(string $html): string
{
    $home = home_url('/');
    if ($home !== 'https://www.media-b.com/') {
        $html = (string) preg_replace_callback('#https://www\.media-b\.com/([^\s"\'<>?\#)]*)#', function ($m) use ($home) {
            $p = rawurldecode($m[1]);
            $t = MB_SITE_DIR . '/' . ($p === '' || str_ends_with($p, '/') ? $p . 'index.html' : $p);
            return !str_contains($p, '..') && is_file($t) ? $home . $m[1] : $m[0];
        }, $html);
    }
    $sub = rtrim((string) wp_parse_url($home, PHP_URL_PATH), '/');
    if ($sub !== '') {
        $html = (string) preg_replace('#(\shref=")/(?!/)#', '$1' . $sub . '/', $html);
    }
    return $html;
}

/** 管理画面で設定したタグ（GTM など）を入れる */
function mb_inject_codes(string $html): string
{
    $head = (string) mb_opt('head_code');
    $body = (string) mb_opt('body_code');
    if ($head !== '' && ($p = stripos($html, '</head>')) !== false) {
        $html = substr_replace($html, $head . "\n", $p, 0);
    }
    if ($body !== '' && preg_match('/<body[^>]*>/i', $html, $m, PREG_OFFSET_CAPTURE)) {
        $html = substr_replace($html, "\n" . $body, $m[0][1] + strlen($m[0][0]), 0);
    }
    return $html;
}
