document.addEventListener('DOMContentLoaded',function(){

;(function(){

  // mobile drawer
  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
  if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
  if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
  drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  // header solidify on scroll (__headerSolid)
  (function(){var h=document.getElementById('siteHeader');if(!h)return;function s(){h.classList.toggle('solid',window.scrollY>40);}s();window.addEventListener('scroll',s,{passive:true});})();

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(function(item){
    var q=item.querySelector('.faq-q'),a=item.querySelector('.faq-a');
    function set(){ a.style.maxHeight = item.classList.contains('open') ? a.scrollHeight+'px' : '0px'; }
    q.addEventListener('click',function(){ item.classList.toggle('open'); set(); });
    if(item.classList.contains('open')) requestAnimationFrame(set);
  });
  window.addEventListener('resize',function(){
    document.querySelectorAll('.faq-item.open .faq-a').forEach(function(a){ a.style.maxHeight=a.scrollHeight+'px'; });
  });

  // reveal on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.story-row, .value, .faq-item, .about-intro .wrap, .chef-portrait, .chef-body').forEach(function(el){el.classList.add('reveal');io.observe(el);});

  // parallax band
  var band=document.querySelector('.band-img');
  if(band && !window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    window.addEventListener('scroll',function(){window.requestAnimationFrame(function(){
      var b=band.closest('.interlude').getBoundingClientRect(),vh=innerHeight;
      if(b.bottom<0||b.top>vh)return;
      var prog=(b.top+b.height/2-vh/2)/vh;
      band.style.transform='translateY('+(prog*10).toFixed(2)+'%)';
    });},{passive:true});
  }

})();

});
