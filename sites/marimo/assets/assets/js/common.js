

/*----------------------------------------------------------
    IE
----------------------------------------------------------*/
if(navigator.userAgent.match(/MSIE 10/i) || navigator.userAgent.match(/Trident\/7\./) || navigator.userAgent.match(/Edge\/12\./)) {
  $('body').on("mousewheel", function () {
    event.preventDefault();
    var wd = event.wheelDelta;
    var csp = window.pageYOffset;
    window.scrollTo(0, csp - wd);
  });
}


/*----------------------------------------------------------
スライド
----------------------------------------------------------*/
const top_top_swiper = new Swiper(".js_top_swiper", {
  loop: true, // ループさせる
  effect: 'fade', // フェードのエフェクト
  autoplay: {
    delay: 3000, // ４秒後に次の画像へ
    disableOnInteraction: false, // ユーザー操作後に自動再生を再開する
  },
  speed: 5000, // ２秒かけながら次の画像へ移動
  spaceBetween: 0,
  // スライドの表示枚数：896px未満の場合
  slidesPerView:  "auto",
  fadeEffect: {           
      crossFade: true
  }
});
const top_middle_swiper = new Swiper(".js_middle_swiper", {
  loop: true, // ループさせる
  autoplay: {
    delay: 3000, // ４秒後に次の画像へ
    disableOnInteraction: false, // ユーザー操作後に自動再生を再開する
  },
  speed: 1200, // ２秒かけながら次の画像へ移動
  spaceBetween: 0,
  // スライドの表示枚数：896px未満の場合
  slidesPerView:  "auto",
  breakpoints: {
    // スライドの表示枚数：896px以上の場合
    896: {
      autoplay: {
        delay: 3000, // ４秒後に次の画像へ
        disableOnInteraction: false, // ユーザー操作後に自動再生を再開する
      },
      speed: 1200, // ２秒かけながら次の画像へ移動
    }
  }
});


/*----------------------------------------------------------
    loading
----------------------------------------------------------*/
var LoadEnd=false;
jQuery.event.add(window,"load",function() {
    var target=$("#loading");
    setTimeout(function(){
      LoadEnd=true;
      $("body").addClass('pageLoad');
      target.addClass('out');
      $('.block_mainvisual .slide_area .column').eq(0).addClass('slick-continue');
      //スクロール表示
      ScrollView_func();
      setTimeout(function(){
        target.hide();
        ScrollView_func()
      },2000);
    },500);

    
    // JSONと画像がロードされると "flashSpriteReady" イベントが発火します
    // setTimeout(function(){
    //   var myAnimation = $("#my-animation div");
    //   myAnimation.on("flashSpriteReady", function(){
    //     $(this).hide()
    //     .appendTo($(".top_logo"))
    //     .flashSprite("config", { fps : 30 }) // "config" メソッドで設定変更
    //     .flashSprite("play") // "play" メソッドで再生
    //     .show();
    //   });
    //   myAnimation.flashSprite({
    //           src : "https://marimocafe.com/assets/data/logo.json",
    //           autoPlay : false, // 自動再生をオフに
    //           repeat : false // 繰り返し再生をオフに
    //   })
    // },1000);
});


/*----------------------------------------------------------
init
----------------------------------------------------------*/
var WinScroll = 0;
var WinW = 0;
var WinH = 0;
var delayScroll=0;

(function() {
  $("body").addClass("loadStart");


  function init(){
    WinScroll = $(window).scrollTop();
    WinW = $(window).width();
    WinH = window.innerHeight ? window.innerHeight : $(window).height();
    
    
    /*header
    ----------------------------------------------------------*/
    $('a.toggle').on("click", function (e) {
      e.preventDefault();
      if($("body").hasClass("menu_open")){
        $("body").removeClass("menu_open");
      }else{
        $("body").addClass("menu_open");
      }
    });
    $('.block_navigation a.close').on("click", function (e) {
      e.preventDefault();
      if($("body").hasClass("menu_open")){
        $("body").removeClass("menu_open");
      }else{
        $("body").addClass("menu_open");
      }
    });
    
    $('.block_navigation a').on("click", function (e) {
      var target=$(this).attr("target-scroll");
      if(target!=""){
        e.preventDefault();
        $("body").removeClass("menu_open");
        $('html,body').stop().animate({ scrollTop:$(target).offset().top},800, 'easeInOutExpo');
      }
    });

    /*scroll
    ----------------------------------------------------------*/
    $(".block_pagetop a").on("click", function (e) {
      e.preventDefault();
      $('html,body').stop().animate({ scrollTop:0},800, 'easeInOutExpo');
    });
    
  /*----------------------------------------------------------
    top mainvisual
  ----------------------------------------------------------*/
  if($(".block_mainvisual .slide_area .column").length>1){
    // $('.block_intro').css("margin-top",WinH);
    // $('.block_mainvisual .slide_area').height(WinH);
    // $('.block_mainvisual .slide_area .column').height(WinH);
    $('.block_mainvisual .slide_area').slick({
      accessibility: false,
      autoplay: true,
      autoplaySpeed: 6000,
      speed: 2000, 
      pauseOnHover: false, 
      pauseOnDotsHover: false,
      cssEase: 'ease', 
      dots: false,
      draggable: true,
      fade: true,
      arrows: false,
      infinite: true,
      initialSlide: 0,
      lazyLoad: 'ondemand',
      slidesToShow: 1,
      slidesToScroll: 1,
      swipe: true,
      vertical: false,
      centerMode: true,
      variableWidth: false,
      centerPadding: 0
    }).on('reInit init', function(event, slick, currentSlide, nextSlide){
      //console.log("reInit init : "+currentSlide);
    }).on('beforeChange', function(event, slick, currentSlide, nextSlide){
      //console.log("beforeChange : "+currentSlide);
      var slidebase = $(this).parents();
      // slick-activeを抜けた際にエフェクトの継続をかけるために付与
      // slidebase.find('.slick-slide').removeClass('slick-continue');
      // slidebase.find('.slick-active').addClass('slick-continue');
      $('.block_mainvisual .slide_area .column').eq(nextSlide).addClass('slick-continue');
    }).on('afterChange', function(event, slick, currentSlide, nextSlide){
      var i = (currentSlide ? currentSlide : 0) + 1;
      $('.block_mainvisual .slide_area .column:not(:eq('+currentSlide+'))').removeClass('slick-continue');
    })
  }
  
  /*----------------------------------------------------------
    block_menu
  ----------------------------------------------------------*/
  if($(".block_menu .slide_area .column").length>1){
    $('.block_menu .slide_area').slick({
      accessibility: false,
      autoplay: true,
      autoplaySpeed: 6000,
      speed: 2000, 
      pauseOnHover: false, 
      pauseOnDotsHover: false,
      cssEase: 'ease', 
      dots: false,
      draggable: true,
      fade: false,
      arrows: false,
      infinite: true,
      initialSlide: 0,
      lazyLoad: 'ondemand',
      slidesToShow: 1,
      slidesToScroll: 1,
      swipe: true,
      vertical: false,
      centerMode: true,
      variableWidth: false,
      centerPadding: 0
    }).on('reInit init', function(event, slick, currentSlide, nextSlide){
      //console.log("reInit init : "+currentSlide);
    }).on('beforeChange', function(event, slick, currentSlide, nextSlide){
      //console.log("beforeChange : "+currentSlide);
      var slidebase = $(this).parents();
      // slick-activeを抜けた際にエフェクトの継続をかけるために付与
      // slidebase.find('.slick-slide').removeClass('slick-continue');
      // slidebase.find('.slick-active').addClass('slick-continue');
      $('.block_mainvisual .slide_area .column').eq(nextSlide).addClass('slick-continue');
    }).on('afterChange', function(event, slick, currentSlide, nextSlide){
      var i = (currentSlide ? currentSlide : 0) + 1;
      $('.block_mainvisual .slide_area .column:not(:eq('+currentSlide+'))').removeClass('slick-continue');
    })
  }

  }//end :init


  /*----------------------------------------------------------
    scroll
  ----------------------------------------------------------*/
  function scroll_resize(){
    WinScroll = $(window).scrollTop();
    WinW = $(window).width();
    WinH = window.innerHeight ? window.innerHeight : $(window).height();

    ScrollView_func();
    
    /*scroll
    ----------------------------------------------------------*/
    if(WinScroll>10){
      $("body").addClass("onScroll");
    }else{
      $("body").removeClass("onScroll");
    }

    /*header
    ----------------------------------------------------------*/
    if(WinW>768){
      if(WinScroll>WinH){
        $("body").addClass("header_view");
      }else{
        $("body").removeClass("header_view");
      }
    }


  }

  $(window).on('load', init);
  $(window).on('orientationchange load scroll resize', scroll_resize);
})();

//scroll
function ScrollView_func(){
  // $('.split_text').each(function(index) {
  //   if(LoadEnd&&WinScroll>$(this).offset().top-WinH*0.9){
  //     var target=$(this);
  //     setTimeout(function(){
  //       target.addClass("view");
  //     },1000);
  //   }else{
  //     $(this).removeClass("view");
  //   }
  // });
  $('.scrollview').each(function(index) {
    if(LoadEnd&&WinScroll>$(this).offset().top-WinH*0.9){
      $(this).addClass("view");
    }else{
      $(this).removeClass("view");
    }
  });
  $('.scrollview_fix').each(function(index) {
    if(LoadEnd&&WinScroll>$(this).offset().top-WinH*0.9){
      $(this).addClass("view");
    }else{
      $(this).removeClass("view");
    }
  });
}

/*----------------------------------------------------------
transform
----------------------------------------------------------*/

function cssTransition(duration,delay,easing){
  var css = duration +'s '+ delay +'s '+easing;
  return {
    "-webkit-transition" : css,
    "-moz-transition"    : css,
    "-o-transition"      : css,
    "-ms-transition"     : css,
    "transition"         : css
  }
}

function cssTransformImage(x,y){
  var css = "scale3d(1.1,1.1,1.1) translate3d("+x+"px,"+y+"px,0px) rotate(-0deg)";
  return {
    "-webkit-transform" : css,
    "-moz-transform"    : css,
    "-o-transform"      : css,
    "-ms-transform"     : css,
    "transform"         : css
  }
}
function cssTransform(x,y){
  var css = "scale3d(1.2,1.2,1.2) translate3d("+x+"px,"+y+"px,0px) rotate(-0deg)";
  return {
    "-webkit-transform" : css,
    "-moz-transform"    : css,
    "-o-transform"      : css,
    "-ms-transform"     : css,
    "transform"         : css
  }
}
/*! jquery.cookie v1.4.1 | MIT */
!function(a){"function"==typeof define&&define.amd?define(["jquery"],a):"object"==typeof exports?a(require("jquery")):a(jQuery)}(function(a){function b(a){return h.raw?a:encodeURIComponent(a)}function c(a){return h.raw?a:decodeURIComponent(a)}function d(a){return b(h.json?JSON.stringify(a):String(a))}function e(a){0===a.indexOf('"')&&(a=a.slice(1,-1).replace(/\\"/g,'"').replace(/\\\\/g,"\\"));try{return a=decodeURIComponent(a.replace(g," ")),h.json?JSON.parse(a):a}catch(b){}}function f(b,c){var d=h.raw?b:e(b);return a.isFunction(c)?c(d):d}var g=/\+/g,h=a.cookie=function(e,g,i){if(void 0!==g&&!a.isFunction(g)){if(i=a.extend({},h.defaults,i),"number"==typeof i.expires){var j=i.expires,k=i.expires=new Date;k.setTime(+k+864e5*j)}return document.cookie=[b(e),"=",d(g),i.expires?"; expires="+i.expires.toUTCString():"",i.path?"; path="+i.path:"",i.domain?"; domain="+i.domain:"",i.secure?"; secure":""].join("")}for(var l=e?void 0:{},m=document.cookie?document.cookie.split("; "):[],n=0,o=m.length;o>n;n++){var p=m[n].split("="),q=c(p.shift()),r=p.join("=");if(e&&e===q){l=f(r,g);break}e||void 0===(r=f(r))||(l[q]=r)}return l};h.defaults={},a.removeCookie=function(b,c){return void 0===a.cookie(b)?!1:(a.cookie(b,"",a.extend({},c,{expires:-1})),!a.cookie(b))}});