<?php
defined('ABSPATH') || exit;
mb_shell_open();
while (have_posts()) {
    the_post();
    $label = mb_news_label(get_the_ID());
    ?>
<div class="phero" data-en="News"><div class="wrap">
<div class="crumb"><a href="<?php echo esc_url(home_url('/')); ?>">HOME</a> / <a href="<?php echo esc_url(home_url('/news.html')); ?>">お知らせ</a> / <?php echo esc_html($label); ?></div><div class="en-l">NEWS</div><h1 style="font-size:clamp(22px,3vw,36px)"><?php the_title(); ?></h1>
<p class="bmeta"><time datetime="<?php echo esc_attr(get_the_date('Y-m-d')); ?>"><?php echo esc_html(get_the_date('Y.m.d')); ?></time><span><?php echo esc_html($label); ?></span></p></div></div>
<section><div class="wrap"><article class="post">
<?php if (has_post_thumbnail()) : ?><figure><?php the_post_thumbnail('large'); ?></figure><?php endif; ?>
<?php the_content(); ?>
</article>
<nav class="pnav" aria-label="一覧"><a href="<?php echo esc_url(home_url('/news.html')); ?>">一覧へ</a></nav></div></section>
    <?php
}
mb_shell_close();
