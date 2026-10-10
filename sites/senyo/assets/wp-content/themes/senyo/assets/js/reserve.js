document.addEventListener('DOMContentLoaded',function(){

;(function(){

  var burger=document.getElementById('burger'),drawer=document.getElementById('drawer'),dc=document.getElementById('drawerClose');
  if(burger){burger.addEventListener('click',function(){drawer.classList.add('open');});}
  if(dc){dc.addEventListener('click',function(){drawer.classList.remove('open');});}
  drawer&&drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){drawer.classList.remove('open');});});
  // header solidify on scroll (__headerSolid)
  (function(){var h=document.getElementById('siteHeader');if(!h)return;function s(){h.classList.toggle('solid',window.scrollY>40);}s();window.addEventListener('scroll',s,{passive:true});})();

  document.querySelectorAll('.field-pills').forEach(function(group){
    group.addEventListener('click',function(e){var p=e.target.closest('.pill');if(!p)return;group.querySelectorAll('.pill').forEach(function(x){x.classList.remove('active');});p.classList.add('active');});
  });

})();

});
