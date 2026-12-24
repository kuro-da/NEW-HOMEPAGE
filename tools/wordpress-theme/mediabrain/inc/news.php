<?php
/** お知らせ：WordPress の投稿を、トップと news.html の一覧に日付順で混ぜて出す */
defined('ABSPATH') || exit;

const MB_NEWS_CATS = ['mb-news' => 'お知らせ', 'mb-press' => 'プレスリリース', 'mb-media' => 'メディア掲載'];

function mb_news_create_categories(): void
{
    foreach (MB_NEWS_CATS as $slug => $name) {
        if (!get_term_by('slug', $slug, 'category')) {
            wp_insert_term($name, 'category', ['slug' => $slug]);
        }
    }
}

function mb_news_label(int $id): string
{
    foreach (get_the_category($id) as $c) {
        if (isset(MB_NEWS_CATS[$c->slug])) {
            return MB_NEWS_CATS[$c->slug];
        }
    }
    return 'お知らせ';
}

/** [日付, カードのHTML] の配列。専用カテゴリーの投稿だけを対象にする */
function mb_news_cards(): array
{
    $posts = get_posts([
        'numberposts' => 200,
        'post_status' => 'publish',
        'has_password' => false,
        'suppress_filters' => true,
        'tax_query' => [['taxonomy' => 'category', 'field' => 'slug', 'terms' => array_keys(MB_NEWS_CATS)]],
    ]);
    $out = [];
    foreach ($posts as $p) {
        $label = mb_news_label($p->ID);
        $img = get_the_post_thumbnail_url($p, 'large');
        $tags = implode(' ', array_map(fn($t) => '#' . $t->name, get_the_tags($p->ID) ?: []));
        $out[] = [get_the_date('Y-m-d', $p), sprintf(
            '<a href="%s" class="ncard nw rv" data-c="%s"><div class="im"><img%s src="%s" alt="" loading="lazy"></div><div class="meta"><time datetime="%s">%s</time><span class="ct">%s</span></div><h3>%s</h3><div class="tg">%s</div></a>',
            esc_url(get_permalink($p)), esc_attr($label), $img ? '' : ' class="logo-ph"', esc_url($img ?: home_url('/assets/logo.png?v=20261225')),
            esc_attr(get_the_date('Y-m-d', $p)), esc_html(get_the_date('y.m.d', $p)), esc_html($label), esc_html(get_the_title($p)), esc_html($tags)
        )];
    }
    return $out;
}

function mb_news_merge(string $html, string $open, bool $keepCount = false): string
{
    $wp = mb_news_cards();
    $start = strpos($html, $open);
    if (!$wp || $start === false) {
        return $html;
    }
    $start += strlen($open);
    // 並んでいるカードだけを順に読み取る
    $pos = $start;
    $cards = [];
    while (preg_match('/\G\s*(<a [^>]*class="ncard\b[^>]*>.*?<\/a>)/s', $html, $m, 0, $pos)) {
        $pos += strlen($m[0]);
        $cards[] = [preg_match('/<time datetime="([\d-]+)"/', $m[1], $d) ? $d[1] : '', $m[1]];
    }
    if (!$cards) {
        return $html;
    }
    $all = array_merge($wp, $cards);
    usort($all, fn($a, $b) => strcmp($b[0], $a[0])); // 同じ日付なら投稿が先
    if ($keepCount) {
        $all = array_slice($all, 0, count($cards));
    }
    return substr($html, 0, $start) . implode('', array_column($all, 1)) . substr($html, $pos);
}
