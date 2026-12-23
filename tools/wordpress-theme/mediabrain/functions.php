<?php
/**
 * メディアブレイン 自社HP テーマ
 *
 * site/  … NEW-HOMEPAGE（build.mjs の出力）をそのまま置く場所。更新時はここを上書きする
 * forms/ … お問い合わせフォームの受け口（send.php / form.php など）
 * inc/   … WordPress とつなぐ処理
 */
defined('ABSPATH') || exit;

define('MB_THEME_DIR', get_template_directory());
define('MB_SITE_DIR', MB_THEME_DIR . '/site');
// お問い合わせデータの保存先。変えるときは wp-config.php に define('MB_PRIVATE_DIR', '/絶対パス'); を書く
if (!defined('MB_PRIVATE_DIR')) {
    define('MB_PRIVATE_DIR', WP_CONTENT_DIR . '/mb-private');
}

require MB_THEME_DIR . '/inc/settings.php';
require MB_THEME_DIR . '/inc/news.php';
require MB_THEME_DIR . '/inc/shell.php';
require MB_THEME_DIR . '/inc/forms.php';
require MB_THEME_DIR . '/inc/router.php';

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['gallery', 'caption', 'style', 'script']);
});

add_action('after_switch_theme', function () {
    mb_news_create_categories();
    // 「基本」のままだと .html のURLが動かないため、そのときだけ変更する（設定済みなら触らない）
    if (!get_option('permalink_structure')) {
        global $wp_rewrite;
        $wp_rewrite->set_permalink_structure('/news/%post_id%/');
    }
    flush_rewrite_rules(true);
});
