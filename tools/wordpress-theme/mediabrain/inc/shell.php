<?php
/** WordPress の投稿・固定ページを、サイトと同じヘッダー・フッターで表示する（news.html の枠を使う） */
defined('ABSPATH') || exit;

/** 相対URLをサイトのトップからのURLに直す */
function mb_absolutize(string $html): string
{
    return (string) preg_replace_callback('/(\s(?:href|src|action)=")([^"]*)"/', function ($m) {
        return preg_match('#^([a-z][a-z0-9+.-]*:|//|/|\#|$)#i', $m[2]) ? $m[0] : $m[1] . esc_url(home_url('/' . $m[2])) . '"';
    }, $html);
}

/** @return array{0:string,1:string} <main> の前と </main> の後 */
function mb_shell(): array
{
    $html = is_file(MB_SITE_DIR . '/news.html') ? (string) file_get_contents(MB_SITE_DIR . '/news.html') : '';
    $a = strpos($html, '<main');
    $b = strpos($html, '</main>');
    if ($a === false || $b === false) {
        return ['<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>', '</body></html>'];
    }
    $top = substr($html, 0, $a);
    // news.html 用のタイトル・説明・OGP は外す（各記事のものを入れる）
    $top = (string) preg_replace(['#<title>.*?</title>#s', '#<meta (?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>#', '#<link rel="canonical"[^>]*>#', '#<script type="application/ld\+json">(?:(?!</script>).)*"BreadcrumbList".*?</script>#s'], '', $top);
    return [mb_localize_urls(mb_absolutize($top)), mb_localize_urls(mb_absolutize(substr($html, $b + 7)))];
}

function mb_shell_open(): void
{
    [$top] = mb_shell();
    ob_start();
    if (is_singular()) {
        $desc = wp_html_excerpt(get_the_excerpt(), 110, '…');
        $img = get_the_post_thumbnail_url(null, 'large') ?: home_url('/assets/og/og-news.png');
        printf('<meta name="description" content="%s"><meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%1$s"><meta property="og:url" content="%s"><meta property="og:image" content="%s"><meta name="twitter:card" content="summary_large_image">' . "\n",
            esc_attr($desc), esc_attr(get_the_title()), esc_url(get_permalink()), esc_url($img));
    }
    wp_head();
    $head = (string) ob_get_clean();
    // サイトのCSSがWordPressのCSSより後に読まれるよう、style.css の直前に入れる
    $p = strpos($top, '<link rel="stylesheet"');
    $p = $p !== false ? $p : (int) strpos($top, '</head>');
    $top = substr_replace($top, $head, $p, 0);
    $top = (string) preg_replace('/<body>/', '<body class="' . esc_attr(implode(' ', get_body_class())) . '">', $top, 1);
    echo mb_inject_codes($top) . '<main>';
    wp_body_open();
}

function mb_shell_close(): void
{
    [, $end] = mb_shell();
    ob_start();
    wp_footer();
    $foot = (string) ob_get_clean();
    $p = strripos($end, '</body>');
    echo '</main>' . substr_replace($end, $foot, $p === false ? strlen($end) : $p, 0);
}
