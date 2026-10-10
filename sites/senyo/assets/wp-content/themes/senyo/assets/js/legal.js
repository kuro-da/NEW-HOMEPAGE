document.addEventListener('DOMContentLoaded',function(){

;(function(){

  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
  if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
  if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
  drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  // header solidify on scroll (__headerSolid)
  (function(){var h=document.getElementById('siteHeader');if(!h)return;function s(){h.classList.toggle('solid',window.scrollY>40);}s();window.addEventListener('scroll',s,{passive:true});})();

  // tab active state on scroll/click
  var tabs=document.querySelectorAll('.legal-tab');
  tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(x){x.classList.remove('active');});t.classList.add('active');});});
  var secs=[document.getElementById('privacy'),document.getElementById('tokusho')];
  window.addEventListener('scroll',function(){
    var y=window.scrollY+140,cur='privacy';
    secs.forEach(function(s){if(s.offsetTop<=y)cur=s.id;});
    tabs.forEach(function(t){t.classList.toggle('active',t.getAttribute('href')==='#'+cur);});
  },{passive:true});

})();

});
