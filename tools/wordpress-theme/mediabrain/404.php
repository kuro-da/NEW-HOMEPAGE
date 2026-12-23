<?php
defined('ABSPATH') || exit;
// あとからファイルを上げたときに古い404が残らないよう、LiteSpeed に覚えさせない
do_action('litespeed_control_set_nocache', 'mediabrain 404');
mb_shell_open();
?>
<div class="phero" data-en="Not Found"><div class="wrap"><div class="en-l">404</div><h1>ページが見つかりません</h1></div></div>
<section><div class="wrap"><article class="post"><p>お探しのページは、移動または削除された可能性があります。</p><p><a href="<?php echo esc_url(home_url('/')); ?>">トップページへ</a>　<a href="<?php echo esc_url(home_url('/search.html')); ?>">サイト内検索</a></p></article></div></section>
<?php
mb_shell_close();
