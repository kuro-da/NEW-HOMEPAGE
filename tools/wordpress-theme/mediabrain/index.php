<?php
// 投稿の一覧・カテゴリー・WordPress標準の検索は、お知らせ一覧（news.html）にまとめる
defined('ABSPATH') || exit;
wp_safe_redirect(home_url('/news.html'));
exit;
