/* 課題の物語版の動き（sites/growth-pd/ の script を 2026-10-16 に写したもの：動画の遅延読み込み・文字の演出・場面の切り替え・時計） */

/* 軽量化: 動画と背景写真は出番の直前に読み込む。スマホ・データ節約・動きを減らす設定では動画を読まず写真だけ */
(function(){
  var c=navigator.connection||{},noVideo=window.matchMedia('(max-width:760px)').matches||c.saveData||/2g|3g/.test(c.effectiveType||'')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var play=HTMLMediaElement.prototype.play;
  function prep(el){if(!el)return;el.querySelectorAll('img[data-src]').forEach(function(i){i.src=i.dataset.src;i.removeAttribute('data-src')});el.querySelectorAll('video').forEach(function(v){if(v.dataset.poster){v.poster=v.dataset.poster;v.removeAttribute('data-poster')}})}
  function load(v,buffer){if(noVideo||v.dataset.ld)return;var s=v.querySelector('source');if(!s||!s.dataset.src)return;s.src=s.dataset.src;v.dataset.ld='1';v.preload=buffer?'auto':'metadata';v.load()}
  document.querySelectorAll('video').forEach(function(v){v.play=function(){if(noVideo)return Promise.reject(new Error('no video'));prep(v.parentNode);load(v);return play.call(v)}});
  // 物語: 表示中の場面と、その次の場面だけ準備
  function around(m){prep(m);var side=m.getAttribute('data-side'),i=+m.getAttribute('data-i'),nx=document.querySelector('.stage .m[data-side='+side+'][data-i="'+(i+1)+'"]');prep(nx);if(nx){var v=nx.querySelector('video');if(v)load(v,true)}}
  if('MutationObserver' in window){new MutationObserver(function(ms){ms.forEach(function(r){if(r.target.classList.contains('on'))around(r.target)})}).observe(document.querySelector('.stage'),{subtree:true,attributes:true,attributeFilter:['class']})}
  // 物語の外（タイトル・背景）は近づいたら準備
  var outs=[].slice.call(document.querySelectorAll('.tt,.rt'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);prep(e.target)}})},{rootMargin:'600px 0px'});outs.forEach(function(o){io.observe(o)})}else{outs.forEach(prep)}
  // 物語の区間に近づいたら最初の場面を準備
  var book=document.getElementById('days');
  if(book&&'IntersectionObserver' in window){var bo=new IntersectionObserver(function(es){if(es[0].isIntersecting){bo.disconnect();var m=document.querySelector('.stage .m.on');if(m)around(m)}},{rootMargin:'800px 0px'});bo.observe(book)}
})();


(function(){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 一文字ずつ・単語ごとに分割
  document.querySelectorAll('.chars').forEach(function(p){var i=0;p.innerHTML=p.innerHTML.split(/(<br>)/).map(function(t){return t==='<br>'?t:Array.from(t.trim()).map(function(c){return '<span class="c" style="--i:'+(i++)+'">'+c+'</span>'}).join('')}).join('')});
  document.querySelectorAll('.split').forEach(function(h){var i=0;h.innerHTML=h.innerHTML.split(/(<br>|<i>\+<\/i>)/).map(function(t){if(t==='<br>')return t;if(t.indexOf('<i>')===0)return '<span class="w"><span style="--i:'+(i++)+'"><i>+</i></span></span>';return Array.from(t).map(function(c){return '<span class="w"><span style="--i:'+(i++)+'">'+c+'</span></span>'}).join('')}).join('')});
  document.querySelectorAll('.lit').forEach(function(h){h.innerHTML=h.innerHTML.replace(/([^<>\s])(?![^<]*>)/g,'<span class="w2">$1</span>')});
  var obs=document.querySelectorAll('.fade,.chars,.split,.reveal,.hd2');
  if(!('IntersectionObserver' in window)||rm){obs.forEach(function(e){e.classList.add('on')})}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});obs.forEach(function(e){io.observe(e)})}
  // 物語：背景・時刻・進捗
  var ms=document.querySelectorAll('.stage .m'),dots=document.querySelectorAll('.prog i'),clk=document.getElementById('clk'),clks=document.getElementById('clks');
  if('IntersectionObserver' in window){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var i=e.target.getAttribute('data-i');ms.forEach(function(m){var on=m.getAttribute('data-i')===i&&m.getAttribute('data-side')===document.body.getAttribute('data-side');m.classList.toggle('on',on);var v=m.querySelector('video');if(v){if(on){v.play().catch(function(){})}else{v.pause()}}});dots.forEach(function(d,k){d.classList.toggle('on',String(k)===i)});if(window.pdClock){window.pdClock(e.target.getAttribute('data-t'),e.target.getAttribute('data-s'))}})},{rootMargin:'-45% 0px -45% 0px'});document.querySelectorAll('.ch').forEach(function(c){co.observe(c)})}
  // 物語の外の動画は、画面に入っている間だけ再生
  var fvs=[].slice.call(document.querySelectorAll('video')).filter(function(v){return !v.closest('.stage')});
  function vids(){fvs.forEach(function(v){var r=v.parentNode.getBoundingClientRect(),inv=r.bottom>0&&r.top<window.innerHeight;if(inv&&!rm){if(v.paused)v.play().catch(function(){})}else if(!v.paused){v.pause()}})}
  // 数字のカウントアップ
  var cs=document.querySelectorAll('.count');
  if('IntersectionObserver' in window&&!rm){cs.forEach(function(c){c.textContent=(0).toFixed(+c.dataset.dec)});var ko=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;ko.unobserve(e.target);var el=e.target,to=parseFloat(el.dataset.to),dec=+el.dataset.dec,t0=null;function st(t){t0=t0||t;var p=Math.min(1,(t-t0)/1800);p=1-Math.pow(1-p,3);el.textContent=(to*p).toFixed(dec);if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st)})},{threshold:.6});cs.forEach(function(c){ko.observe(c)})}
  // スクロール連動（進捗バー・日数・灯る文字・視差）
  var book=document.getElementById('days'),dc=document.getElementById('dayc'),dn=document.getElementById('dayn'),bar=document.getElementById('bar');
  var lits=document.querySelectorAll('.lit'),pars=document.querySelectorAll('.par');
  function tick(){var h=window.innerHeight,de=document.documentElement;bar.style.transform='scaleX('+(de.scrollTop/Math.max(1,de.scrollHeight-h))+')';
    var r=book.getBoundingClientRect(),p=(h*.5-r.top)/r.height;dc.classList.toggle('on',p>0&&p<1.15);dn.textContent=String(Math.max(1,Math.min(365,Math.round(1+364*Math.min(1,Math.max(0,p)))))).padStart(3,'0');
    vids();if(rm){lits.forEach(function(l){l.querySelectorAll('.w2').forEach(function(w){w.classList.add('on')})});return}
    lits.forEach(function(l){var lr=l.getBoundingClientRect(),q=(h*.85-lr.top)/(lr.height+h*.35),ws=l.querySelectorAll('.w2'),n=Math.round(ws.length*Math.max(0,Math.min(1,q)));ws.forEach(function(w,k){w.classList.toggle('on',k<n)})});
    vids();pars.forEach(function(el){var pr=el.getBoundingClientRect(),c=pr.top+pr.height/2-h/2,sp=parseFloat(el.dataset.sp||'-.06');el.style.transform='translateY('+(c*sp)+'px)'})}
  var tk=false;window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){tick();tk=false})}},{passive:true});window.addEventListener('resize',tick);tick();
  // カーソル
  var cur=document.getElementById('cur');
  if(cur&&window.matchMedia('(hover:hover)').matches&&!rm){var x=-100,y=-100,cx=-100,cy=-100;addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY});(function lp(){cx+=(x-cx)*.18;cy+=(y-cy)*.18;cur.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(lp)})();document.querySelectorAll('a,summary,button').forEach(function(a){a.addEventListener('mouseenter',function(){cur.classList.add('big')});a.addEventListener('mouseleave',function(){cur.classList.remove('big')})})}else if(cur){cur.remove()}
})();


(function(){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches,body=document.body;
  var IO='IntersectionObserver' in window;
  function watch(els,fn,opt){if(!IO||rm){els.forEach(function(e){fn(e)});return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);fn(e.target)}})},opt||{rootMargin:'0px 0px -12% 0px'});els.forEach(function(e){o.observe(e)})}
  // 本文を一行ずつ
  var ls=[].slice.call(document.querySelectorAll('.lines'));
  ls.forEach(function(p){p.innerHTML=p.innerHTML.split('<br>').map(function(t,i){return '<span class="ln"><span style="--i:'+i+'">'+t+'</span></span>'}).join('')});
  watch(ls,function(e){e.classList.add('on')});
  // AIの声かけをタイプ表示
  var ts=[].slice.call(document.querySelectorAll('.type'));
  ts.forEach(function(p){var sm=p.querySelector('small'),txt=p.textContent.replace(sm.textContent,'');p.dataset.full=txt;p.innerHTML='';p.appendChild(sm);var sp=document.createElement('span');sp.className='tx';p.appendChild(sp);if(rm)sp.textContent=txt});
  if(!rm)watch(ts,function(p){var sp=p.querySelector('.tx'),full=p.dataset.full,i=0;(function step(){sp.textContent=full.slice(0,++i);if(i<full.length)setTimeout(step,45)})()},{rootMargin:'0px 0px -30% 0px'});
  // 英字見出しのスクランブル
  var G='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+';
  function scramble(el){var f=el.dataset.t||(el.dataset.t=el.textContent),n=0,max=f.length*3;(function st(){el.textContent=f.split('').map(function(c,k){return k<n/3||c===' '?c:G[Math.floor(Math.random()*G.length)]}).join('');if(++n<=max)requestAnimationFrame(st);else el.textContent=f})()}
  var scs=[].slice.call(document.querySelectorAll('.scr'));
  if(!rm){watch(scs,scramble);scs.forEach(function(e){e.parentNode.addEventListener('mouseenter',function(){scramble(e)})});document.querySelectorAll('.hd nav a').forEach(function(a){a.addEventListener('mouseenter',function(){scramble(a)})})}
  // 時計：数字が転がる
  var clock=document.querySelector('.clock'),clk=document.getElementById('clk'),clks=document.getElementById('clks');
  window.pdClock=function(t,l){if(clk.textContent===t&&clks.textContent===l)return;clk.innerHTML=t.split('').map(function(c,i){return '<span style="animation-delay:'+(i*60)+'ms">'+c+'</span>'}).join('');clks.textContent=l;clock.classList.remove('tick');void clock.offsetWidth;clock.classList.add('tick')};
  // 流れる帯：スクロールの速さで傾く
  var mqs=document.querySelectorAll('.mq'),ly=window.scrollY,sk=0;
  if(!rm){mqs.forEach(function(m){m.classList.add('sk')});(function lp(){var y=window.scrollY,v=y-ly;ly=y;var de=document.documentElement,atEdge=y<=0||y>=de.scrollHeight-innerHeight-2;sk+=((atEdge?0:Math.max(-6,Math.min(6,v*.3)))-sk)*.1;mqs.forEach(function(m){m.style.setProperty('--sk',sk.toFixed(2)+'deg')});requestAnimationFrame(lp)})()}
  // 視点の切り替え（SALESPERSON SIGHT / MANAGEMENT SIGHT）
  var ms=document.querySelectorAll('.stage .m'),dots=document.querySelectorAll('.prog i');
  function setSide(side,jump){body.setAttribute('data-side',side);
    document.querySelectorAll('button[data-side]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-side')===side))});
    var chs=document.querySelector('.chs[data-side='+side+']');chs.classList.remove('swap');void chs.offsetWidth;chs.classList.add('swap');
    ms.forEach(function(m){var on=m.getAttribute('data-side')===side&&m.getAttribute('data-i')==='0';m.classList.toggle('on',on);var v=m.querySelector('video');if(v){if(on){v.play().catch(function(){})}else{v.pause()}}});
    dots.forEach(function(d,k){d.classList.toggle('on',k===0)});
    var first=chs.querySelector('.ch');window.pdClock(first.getAttribute('data-t'),first.getAttribute('data-s'));
    chs.querySelectorAll('.lines,.chars,.fade').forEach(function(e){e.classList.add('on')});
    try{history.replaceState(null,'',(side==='manager'?'?sight=management':side==='executive'?'?sight=executive':location.pathname)+(jump?'#days':''))}catch(e){}
    if(jump){document.getElementById('days').scrollIntoView({behavior:rm?'auto':'smooth'})}}
  document.querySelectorAll('button[data-side]').forEach(function(b){b.addEventListener('click',function(){setSide(b.getAttribute('data-side'),!!b.closest('.pk'))})});
  if(/sight=management/.test(location.search))setSide('manager',false);if(/sight=executive/.test(location.search))setSide('executive',false);
  // モード切替：幕を下ろしてから移動
  var wipe=document.getElementById('wipe');
  document.querySelectorAll('[data-go]').forEach(function(a){a.addEventListener('click',function(e){if(rm||e.metaKey||e.ctrlKey)return;e.preventDefault();wipe.classList.add('on');setTimeout(function(){location.href=a.href},650)})});
  addEventListener('pageshow',function(){wipe.classList.remove('on')});
})();

/* セルフチェック（結果の文は .ck の data-r） */
(function(){document.querySelectorAll('.ck').forEach(function(ck){var R=JSON.parse(ck.getAttribute('data-r')||'[]'),bs=ck.querySelectorAll('li button'),res=ck.querySelector('.res');
  bs.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));var n=ck.querySelectorAll('li button[aria-pressed=true]').length;res.style.opacity=0;setTimeout(function(){res.innerHTML=R[n]||'';res.style.opacity=1},200)})})})})();
