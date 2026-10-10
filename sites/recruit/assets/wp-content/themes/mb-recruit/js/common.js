jQuery(function($) {
   $('a[href^=#]').click(function() {
      var speed = 400;
      var href= $(this).attr("href");
      var target = $(href == "#" || href == "" ? 'html' : href);
      var position = target.offset().top;
      $('body,html').animate({scrollTop:position}, speed, 'swing');
      return false;
   });
});

jQuery(function($) {
    var topBtn = $('#page-top');
    topBtn.hide();
    $(window).scroll(function () {
        if ($(this).scrollTop() > 500) {
            topBtn.fadeIn();
        } else {
            topBtn.fadeOut();
        }
    });
    topBtn.click(function () {
        $('body,html').animate({
            scrollTop: 0
        }, 500);
        return false;
    });
});

jQuery(function($) {
  $('#mainImg p, .formWrap').on('inview', function(event, isInView) {
    if (isInView) {
      $(this).addClass('fadeInUp');
    }
  });
  $('li.detail01 div').on('inview', function(event, isInView) {
    if (isInView) {
      $(this).addClass('fadeInLeft');
    }
  });
  $('li.detail02 div').on('inview', function(event, isInView) {
    if (isInView) {
      $(this).addClass('fadeInRight');
    }
  });
});
jQuery(function($) {
    $('.drow').click(function() {
        $(this).toggleClass('active');
 
        if ($(this).hasClass('active')) {
            $('.globalMenuSp').addClass('active');
        } else {
            $('.globalMenuSp').removeClass('active');
        }
    });
});