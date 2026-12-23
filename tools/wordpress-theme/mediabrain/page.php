<?php
defined('ABSPATH') || exit;
mb_shell_open();
while (have_posts()) {
    the_post();
    ?>
<div class="phero"><div class="wrap"><div class="crumb"><a href="<?php echo esc_url(home_url('/')); ?>">HOME</a> / <?php the_title(); ?></div><h1><?php the_title(); ?></h1></div></div>
<section><div class="wrap"><article class="post"><?php the_content(); ?></article></div></section>
    <?php
}
mb_shell_close();
