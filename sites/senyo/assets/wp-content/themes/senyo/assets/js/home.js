document.addEventListener('DOMContentLoaded',function(){

;(function(){

  // header solidify on scroll + mobile drawer
  (function(){
    var h=document.getElementById('siteHeader');
    function s(){ if(h) h.classList.toggle('solid', window.scrollY>40); }
    s(); window.addEventListener('scroll', s, {passive:true});
    var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
    if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
    if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
    drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  })();

  // Pill toggle (single-select within each group)
  document.querySelectorAll('.field-pills').forEach(function(group){
    group.addEventListener('click', function(e){
      var pill = e.target.closest('.pill');
      if(!pill) return;
      group.querySelectorAll('.pill').forEach(function(p){ p.classList.remove('active'); });
      pill.classList.add('active');
    });
  });

  // Scroll-triggered fade-in
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.scene-card, .course, .ing-story, .info-grid > div, .info-map, .resv-head, .resv-form, .concept-grid > *').forEach(function(el){
    el.classList.add('reveal'); io.observe(el);
  });

  // menu image lightbox
  (function(){
    var lb=document.getElementById('mlb'),lbImg=document.getElementById('mlbImg'),lbTitle=document.getElementById('mlbTitle'),lbScroll=document.getElementById('mlbScroll');
    if(!lb)return;
    function open(src,title){lbImg.src=src;lbTitle.textContent=title||'';lb.classList.add('open');document.body.style.overflow='hidden';if(lbScroll)lbScroll.scrollTop=0;}
    function close(){lb.classList.remove('open');document.body.style.overflow='';lbImg.removeAttribute('src');}
    document.querySelectorAll('[data-menu-img]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();open(a.getAttribute('data-menu-img'),a.getAttribute('data-menu-title'));});});
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.hasAttribute('data-mlb-close'))close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('open'))close();});
  })();

  // Parallax on full-bleed image bands
  var bands = Array.prototype.slice.call(document.querySelectorAll('.band-img'));
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function parallax(){
    var vh = window.innerHeight;
    bands.forEach(function(img){
      var band = img.closest('.interlude');
      if(!band) return;
      var b = band.getBoundingClientRect();
      if(b.bottom < 0 || b.top > vh) return;
      var prog = (b.top + b.height/2 - vh/2) / vh; // ~ -1..1 around viewport center
      img.style.transform = 'translateY(' + (prog * 10).toFixed(2) + '%)';
    });
  }
  if(!reduce && bands.length){
    window.addEventListener('scroll', function(){ window.requestAnimationFrame(parallax); }, { passive:true });
    window.addEventListener('resize', parallax);
    parallax();
  }

  // ---- Hero slideshow ----
  (function(){
    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slideshow .hero-img'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
    if(!slides.length) return;
    var current = 0;
    var timer = null;
    var INTERVAL = 5000;

    function isFilled(s){ return s.hasAttribute('data-filled'); }

    function refreshDots(){
      slides.forEach(function(s,i){
        if(dots[i]) dots[i].classList.toggle('filled', isFilled(s));
      });
    }

    function goTo(i){
      current = i;
      slides.forEach(function(s,k){ s.classList.toggle('active', k===i); });
      dots.forEach(function(d,k){ d.classList.toggle('active', k===i); });
    }

    function next(){
      // cycle only among filled slides; if 0-1 filled, stay put
      var filledIdx = [];
      slides.forEach(function(s,i){ if(isFilled(s)) filledIdx.push(i); });
      if(filledIdx.length < 2) return;
      var pos = filledIdx.indexOf(current);
      var nextPos = filledIdx[(pos+1) % filledIdx.length];
      if(pos === -1) nextPos = filledIdx[0];
      goTo(nextPos);
    }

    function restart(){ if(timer) clearInterval(timer); timer = setInterval(next, INTERVAL); }

    dots.forEach(function(d){
      d.addEventListener('click', function(){
        goTo(parseInt(d.getAttribute('data-i'),10));
        restart();
      });
    });

    // watch for fills (image dropped) to update dot markers
    var mo = new MutationObserver(refreshDots);
    slides.forEach(function(s){ mo.observe(s, { attributes:true, attributeFilter:['data-filled'] }); });

    refreshDots();
    restart();
  })();

})();

});
