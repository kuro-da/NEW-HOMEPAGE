document.addEventListener('DOMContentLoaded',function(){

;(function(){

  // mobile drawer
  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
  if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
  if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
  drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  // header solidify on scroll
  (function(){var h=document.getElementById('siteHeader');if(!h)return;function s(){h.classList.toggle('solid',window.scrollY>40);}s();window.addEventListener('scroll',s,{passive:true});})();
  // reveal on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.store-grid > div, .store-visuals figure').forEach(function(el){el.classList.add('reveal');io.observe(el);});

})();

});
