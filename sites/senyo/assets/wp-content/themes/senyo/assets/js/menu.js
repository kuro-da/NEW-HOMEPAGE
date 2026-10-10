document.addEventListener('DOMContentLoaded',function(){

;(function(){

  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
  if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
  if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
  drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  // header solidify on scroll (__headerSolid)
  (function(){var h=document.getElementById('siteHeader');if(!h)return;function s(){h.classList.toggle('solid',window.scrollY>40);}s();window.addEventListener('scroll',s,{passive:true});})();

  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.1});
  document.querySelectorAll('.cf-wrap, .ld-card, .menu-intro').forEach(function(el){el.classList.add('reveal');io.observe(el);});

  // menu image lightbox
  (function(){
    var lb=document.getElementById('mlb'),lbImg=document.getElementById('mlbImg'),lbTitle=document.getElementById('mlbTitle'),lbScroll=document.getElementById('mlbScroll');
    function open(src,title){lbImg.src=src;lbTitle.textContent=title||'';lb.classList.add('open');document.body.style.overflow='hidden';if(lbScroll)lbScroll.scrollTop=0;}
    function close(){lb.classList.remove('open');document.body.style.overflow='';lbImg.removeAttribute('src');}
    document.querySelectorAll('[data-menu-img]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();open(a.getAttribute('data-menu-img'),a.getAttribute('data-menu-title'));});});
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.hasAttribute('data-mlb-close'))close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('open'))close();});
  })();

  var band=document.querySelector('.band-img');
  if(band && !window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    window.addEventListener('scroll',function(){window.requestAnimationFrame(function(){
      var b=band.closest('.interlude').getBoundingClientRect(),vh=innerHeight;
      if(b.bottom<0||b.top>vh)return;
      var prog=(b.top+b.height/2-vh/2)/vh;
      band.style.transform='translateY('+(prog*10).toFixed(2)+'%)';
    });},{passive:true});
  }

  // --- course image slideshows ---
  document.querySelectorAll('[data-slider]').forEach(function(slider){
    var slides=[].slice.call(slider.querySelectorAll('.cf-slide'));
    if(slides.length<2) return;
    var dotsWrap=slider.querySelector('.cf-dots');
    var i=0, timer=null;
    var dots=slides.map(function(_,n){
      var b=document.createElement('button');
      b.type='button';
      b.setAttribute('aria-label',(n+1)+'枚目を表示');
      if(n===0) b.className='is-active';
      b.addEventListener('click',function(){go(n);reset();});
      dotsWrap.appendChild(b);
      return b;
    });
    function go(n){
      i=(n+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('is-active',k===i);});
      dots.forEach(function(d,k){d.classList.toggle('is-active',k===i);});
    }
    function next(){go(i+1);}
    function reset(){ if(timer){clearInterval(timer);} timer=setInterval(next,5000); }
    slider.querySelector('.cf-nav.next').addEventListener('click',function(){next();reset();});
    slider.querySelector('.cf-nav.prev').addEventListener('click',function(){go(i-1);reset();});
    slider.addEventListener('mouseenter',function(){ if(timer){clearInterval(timer);timer=null;} });
    slider.addEventListener('mouseleave',reset);
    if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches) reset();
  });

})();

});
