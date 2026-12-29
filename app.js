// opening splash (once per session, skippable; 2回目以降は splash 直後のインラインで描画前に消す)
(()=>{
  const s=document.getElementById('splash');if(!s)return;
  document.body.style.overflow='hidden';
  const end=()=>{s.classList.add('out');document.body.style.overflow='';try{sessionStorage.setItem('mb-splash','1')}catch(e){}setTimeout(()=>s.remove(),1000)};
  setTimeout(end,4200);s.addEventListener('click',end);
})();

const nav=document.getElementById('nav');
const menuBtn=document.getElementById('menu');
menuBtn?.addEventListener('click',()=>{const o=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o)});
nav?.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');menuBtn?.setAttribute('aria-expanded','false')}});
nav?.querySelectorAll(':scope>ul>li').forEach(li=>{const s=li.querySelector(':scope>.sub');if(!s)return;const b=document.createElement('button');b.type='button';b.className='sub-tg';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',(li.querySelector('a')?.textContent||'')+'のメニューを開く');b.addEventListener('click',()=>{const o=li.classList.toggle('sub-open');b.setAttribute('aria-expanded',o)});li.insertBefore(b,s)});

// header: scrolled state (shadow, mobile dock) + reading progress line
(()=>{
  const h=document.querySelector('header');if(!h)return;let tk=false;
  const f=()=>{tk=false;const y=scrollY,m=document.documentElement.scrollHeight-innerHeight;
    document.body.classList.toggle('sc',y>40);h.style.setProperty('--sp',m>0?Math.min(1,y/m).toFixed(4):'0')};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(f)}},{passive:true});addEventListener('resize',f);f();
})();

// hero slider
(()=>{
  const sl=document.querySelector('.slider');if(!sl)return;
  const slides=[...sl.querySelectorAll('.slide')],dots=[...document.querySelectorAll('.dots button')];
  const manual = sl.hasAttribute('data-manual');
  let i=0,t;
  const go=(n,ms)=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle('on',k===i);if(manual)s.inert=k!==i});
    if(manual){
      dots.forEach((d,k)=>{d.classList.toggle('on',k===i);d.setAttribute('aria-pressed',String(k===i))});
      document.getElementById('cap').textContent=slides[i].dataset.label;
      return;
    }
    dots.forEach((d,k)=>{d.classList.remove('on');void d.offsetWidth;d.classList.toggle('on',k===i);d.style.setProperty('--dur',(ms||8000)+'ms')});
    document.getElementById('cap').textContent=slides[i].dataset.label;
    clearTimeout(t);t=setTimeout(()=>go(i+1),ms||8000)};
  dots.forEach((d,k)=>d.addEventListener('click',()=>go(k)));
  document.querySelector('.prev').onclick=()=>go(i-1);document.querySelector('.next').onclick=()=>go(i+1);
  go(0, !manual && slides[0].classList.contains('hero1') ? +(slides[0].dataset.hold||9000) : 0);
})();

// reveal + counters
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-to]').forEach(n=>{
    const to=+n.dataset.to;let t0;
    const f=t=>{t0??=t;const p=Math.min((t-t0)/1200,1);
      n.firstChild.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};
    requestAnimationFrame(f);
  });
  io.unobserve(e.target);
}),{threshold:.1});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});

// news filter
const tabs=document.querySelector('.tabs');
tabs?.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.ncard,.st-card,.bz-link[data-c]').forEach(a=>{a.hidden=b.dataset.f!=='ALL'&&a.dataset.c!==b.dataset.f});
  if(b.id)history.replaceState(null,'',b.id==='cat-all'?location.pathname:'#'+b.id);
});
// blog.html#cat-xxx / ?cat=xxx でカテゴリを開く
const catOpen=()=>{if(!tabs)return;const q=new URLSearchParams(location.search).get('cat');const id=q?'cat-'+q:location.hash.slice(1);const b=id&&/^cat-/.test(id)&&tabs.querySelector('#'+CSS.escape(id));if(b)b.click();};
catOpen();addEventListener('hashchange',catOpen);

// measurement events (GTM / GA4 read window.dataLayer once a container is added to the pages)
const dl=(event,p={})=>{(window.dataLayer=window.dataLayer||[]).push({event,...p})};
// ページ種別（solution / product / service / recruit / ...）と、ボタンの位置（hero / mid / end / dock）
const pageType=(()=>{const p=location.pathname.replace(/^.*NEW-HOMEPAGE\//,'').replace(/^\//,'');
  const m=/(^|\/)(solutions|products|industry|works|blog|news|jindo)\//.exec(p);if(m)return{solutions:'solution',products:'product'}[m[2]]||m[2];
  return /recruit|entry/.test(p)?'recruit':/(^|\/)(index\.html)?$/.test(p)?'top':/(service|solutions|products|web|ai-|growth|consulting|branding|newsletter-service|office-design|business)/.test(p)?'service':/selfcheck/.test(p)?'selfcheck':/contact|thanks/.test(p)?'contact':'other'})();
const ctaPos=a=>{const d=a.closest('[data-pos]');if(d)return d.dataset.pos;if(a.closest('.dock'))return'dock';if(a.closest('.fcta,.post-cta,.cta-band,.cr-cta,footer'))return'end';if(a.closest('.phero,.svh,.cr-hero,.ns-hero'))return'hero';return'mid'};
document.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return;
  const h=a.getAttribute('href')||'';
  if(a.hasAttribute('data-hikari'))dl('cta_click',{href:h,text:a.textContent.trim(),kind:'hikari',page_type:pageType,position:'hikari'}); // AIコンシェルジュ ヒカリの入口
  else if(h.startsWith('tel:'))dl('tel_click',{page_type:pageType,position:ctaPos(a)});
  else if(/^(\.\.\/)*(contact|entry|selfcheck)\.html|job_offer\.html.*#entry/.test(h)){
    const url = new URL(h, location.href);
    const page = url.pathname.split('/').pop();
    const destination = page === 'contact.html' ? 'contact' : page === 'selfcheck.html' ? 'selfcheck' : 'recruit';
    dl('cta_click', {
      href: h,
      text: a.textContent.trim(),
      kind: url.searchParams.get('kind') || '',
      topic: url.searchParams.get('topic') || '',
      destination,
      page_type: pageType,
      position: ctaPos(a),
    });
  }
});
if(/thanks\.html$/.test(location.pathname)){const q=new URLSearchParams(location.search);dl('thanks_view',{form:q.get('t')||'',kind:q.get('k')||'',topic:q.get('tp')||''})}

// contact / entry forms: POST to send.php (採用は saiyo@mb-recruit.com、ほかは info@media-b.com), then thanks.html
document.querySelectorAll('form[data-form]').forEach(f=>{
  const type=f.dataset.form,st=f.querySelector('.fs'),btn=f.querySelector('button[type=submit]');
  const q=new URLSearchParams(location.search);
  f.querySelectorAll('select[name]').forEach(s=>{const v=q.get(s.name);if(v&&[...s.options].some(o=>o.value===v))s.value=v});
  // 課題・業種・商品のページから来たときは、相談内容の書き出しを入れておく（本人が自由に書き換えられる）
  const ref=(q.get('ref')||'').slice(0,80);if(ref&&f.elements.msg&&!f.elements.msg.value)f.elements.msg.value='【ご相談の内容】'+ref+String.fromCharCode(10);
  // セルフチェックから来たときは、選んだ項目を内容欄に入れ、課題の番号を社内用に添える
  const sc=(q.get('sc')||'').replace(/[^a-z0-9,-]/g,'').slice(0,300);if(sc&&f.elements.sc){f.elements.sc.value=sc;let t='';try{t=sessionStorage.getItem('sck')||''}catch(_){}if(t&&f.elements.msg&&!f.elements.msg.value)f.elements.msg.value='【セルフチェックで当てはまったこと】\n'+t+'\n\n【いちばん困っていること・ご希望の時期】\n'}
  if(f.elements.ts)f.elements.ts.value=Date.now();
  // 提案のお打ち合わせ 希望日: 平日・明日〜90日後。相談・見積・無料診断は1つ以上（2026-10-18 黒田さん: 1つでも可）、資料請求では出さない
  const sl=f.querySelector('[data-slots]'),ds=sl?[...sl.querySelectorAll('input[type=date]')]:[];
  const ymd=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
  // 2026-11-29: 無料診断（trial）は希望日も任意に。必須は 会社名・お名前・メール・同意だけ（相談・見積は従来どおり1つ以上）
  const need=()=>['consult','quote'].includes(f.elements.kind?.value);
  // 資料請求・無料診断では、任意の項目を折りたたむ（開いて入力もできる）。ボタンのそばの一言も種別に合わせる
  const more=f.querySelector('[data-more]'),fn=f.querySelector('[data-fnote]');let moreTouched=false;
  more?.querySelector('summary').addEventListener('click',()=>{moreTouched=true});
  const light=()=>['docs','trial'].includes(f.elements.kind?.value);
  const NOTE={docs:'必須は会社名・お名前・メールアドレスと同意だけです。担当者から、営業日にあわせてご連絡します。ご連絡の方法（メール・電話など）は「ほかの項目」で選べます。',trial:'必須は会社名・お名前・メールアドレスと同意だけです。希望日やご連絡の方法（メール・電話など）は「ほかの項目」で選べます（任意）。',consult:'希望日は確定ではありません。担当者が日程を決めて、メールでご連絡します。',quote:'希望日は確定ではありません。担当者が日程を決めて、メールでご連絡します。'};
  const syncMore=()=>{if(more){more.classList.toggle('lt',light());if(!moreTouched)more.open=!light()}if(fn)fn.textContent=NOTE[f.elements.kind?.value]||''};
  f.elements.kind?.addEventListener('change',syncMore);syncMore();
  // 入力エラーの項目（GA4 の form_error）。閉じた中の項目なら開く
  f.addEventListener('invalid',e=>{const x=e.target;if(more&&more.contains(x))more.open=true;dl('form_error',{form:type,field:x.name||'',kind:f.elements.kind?.value||''})},true);
  const slotCheck=()=>{const v=ds.filter(x=>x.value);ds.forEach(x=>{const d=x.value&&new Date(x.value+'T00:00');x.setCustomValidity(d&&(d.getDay()%6===0)?'土日・祝日以外の平日をお選びください':'')});
    if(ds[0]&&!sl.hidden&&need()&&!v.length&&!ds.some(x=>x.validationMessage))ds[0].setCustomValidity('候補日を1つ以上お選びください')};
  if(sl){const t=new Date();t.setDate(t.getDate()+1);const m=new Date();m.setDate(m.getDate()+90);ds.forEach(x=>{x.min=ymd(t);x.max=ymd(m)});
    const sync=()=>{sl.hidden=f.elements.kind?.value==='docs';sl.querySelector('[data-slot-req]').textContent=need()?'1つ以上':'任意';slotCheck()};
    f.elements.kind?.addEventListener('change',sync);ds.forEach(x=>x.addEventListener('change',slotCheck));sync();
    // 時間帯 → 1時間ごとの開始時刻 → その他の時刻（自由入力）。お打ち合わせは1時間
    const BD={am:[10,12],pm:[13,15],late:[15,17]},hm=h=>String(h).padStart(2,'0')+':00';
    sl.querySelectorAll('.slot').forEach(r=>{const b=r.querySelector('select[name$=_time]'),s=r.querySelector('[data-start]'),c=r.querySelector('[data-custom]');
      const cust=()=>{c.hidden=s.value!=='custom';c.required=!c.hidden;if(c.hidden)c.value=''};
      const fill=()=>{const z=BD[b.value],keep=s.value;s.hidden=!z;s.length=1;
        if(z){for(let h=z[0];h<z[1];h++)s.add(new Option(hm(h)+'〜'+hm(h+1),hm(h)));s.add(new Option('その他の時刻','custom'));c.min=hm(z[0]);c.max=hm(z[1]-1)}
        s.value=z&&[...s.options].some(o=>o.value===keep)?keep:'';cust()};
      b.addEventListener('change',fill);s.addEventListener('change',cust);fill()})}
  // 声で伝える（任意）: ブラウザで録音し、送信時にいっしょに送る。録音できない端末では出さない
  const vm=f.querySelector('[data-voice]');let voice=null;
  if(vm&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia){
    vm.hidden=false;
    const rb=vm.querySelector('.vm-rec'),vt=vm.querySelector('.vm-t'),au=vm.querySelector('.vm-a'),vx=vm.querySelector('.vm-x');
    const mt=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t))||'';
    let rec=null,t0=0,tick=0;
    const sec=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    const stop=()=>{if(rec&&rec.state!=='inactive')rec.stop()};
    rb.addEventListener('click',async()=>{
      if(rec&&rec.state==='recording')return stop();
      let ms;try{ms=await navigator.mediaDevices.getUserMedia({audio:true})}catch(_){vt.textContent='マイクが使えませんでした。文章でお書きください。';return}
      const ch=[];rec=new MediaRecorder(ms,mt?{mimeType:mt,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000});
      rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
      rec.onstop=()=>{clearInterval(tick);ms.getTracks().forEach(x=>x.stop());const s=(Date.now()-t0)/1000;
        voice={blob:new Blob(ch,{type:(rec.mimeType||mt||'audio/webm').split(';')[0]}),sec:Math.round(s)};
        au.src=URL.createObjectURL(voice.blob);au.hidden=false;vx.hidden=false;rb.classList.remove('on');rb.textContent='● 録音する';rb.hidden=true;vt.textContent='録音しました（'+sec(s)+'）'};
      rec.start(1000);t0=Date.now();rb.classList.add('on');rb.textContent='■ 止める';
      tick=setInterval(()=>{const s=(Date.now()-t0)/1000;vt.textContent='録音中 '+sec(s)+' / 3:00';if(s>=180)stop()},250);
      if(!started){started=true;dl('form_start',{form:type})}
    });
    vx.addEventListener('click',()=>{voice=null;au.removeAttribute('src');au.hidden=true;vx.hidden=true;rb.hidden=false;vt.textContent=''});
  }
  let started=false;
  f.addEventListener('input',()=>{if(!started){started=true;dl('form_start',{form:type})}});
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sl)slotCheck();
    if(!f.reportValidity())return;
    btn.disabled=true;st.className='fs';st.textContent='送信しています…';
    try{
      const fd=new FormData(f);
      if(sl?.hidden)for(const i of[1,2,3]){for(const k of['date','time','start','custom'])fd.delete('slot'+i+'_'+k)}
      if(voice){fd.append('voice',voice.blob,'voice.'+({'audio/mp4':'m4a','audio/ogg':'ogg'}[voice.blob.type]||'webm'));fd.append('voice_sec',voice.sec)}
      const r=await fetch(new URL('send.php',document.querySelector('script[src$="app.js"]')?.src||location.href),{method:'POST',body:fd});
      const j=await r.json();
      if(!r.ok||!j.ok)throw new Error('send failed');
      dl('form_submit',{form:type,kind:f.elements.kind?.value||'',topic:f.elements.topic?.value||''});
      // ANOKUTA: 閲覧の記録に同意した人だけ、送る前の閲覧とメール・名前をひも付ける（採用の応募は除く。メールは送らない）。2026-12-26
      if(window.MA?.identify&&!/entry|recruit/.test(type)){try{await Promise.race([window.MA.identify({email:fd.get('email')||'',name:fd.get('name')||'',company:fd.get('company')||'',tel:fd.get('tel')||'',form:f.dataset.hikariForm||type}),new Promise(r=>setTimeout(r,1500))])}catch(_){}}
      location.href='thanks.html?t='+type+(f.elements.kind?.value?'&k='+encodeURIComponent(f.elements.kind.value):'')+(f.elements.topic?.value?'&tp='+encodeURIComponent(f.elements.topic.value):'');
    }catch(_){
      // never lose a lead silently: offer the phone number and a ready-made e-mail
      const lines=[...f.elements].filter(x=>x.name&&!['website','ts','agree'].includes(x.name)&&!/^slot\d_(time|start|custom)$/.test(x.name)&&x.value).map(x=>{const t=/^slot(\d)_date$/.exec(x.name),E=k=>f.elements['slot'+t[1]+'_'+k],st=t&&(E('start').value==='custom'?E('custom').value:E('start').value);return t?`${x.dataset.l}: ${x.value} ${E('time').selectedOptions[0].text}${st?` ${st}開始（1時間）`:''}`:`${x.dataset.l||x.name}: ${x.value}`});
      const a=document.createElement('a');
      a.href='mailto:'+(type==='entry'?'saiyo@mb-recruit.com':'info@media-b.com')+'?subject='+encodeURIComponent(type==='entry'?'【HPエントリー】':'【HPお問い合わせ】')+'&body='+encodeURIComponent(lines.join('\n'));
      a.textContent='メールソフトで送る';
      st.className='fs err';st.textContent='送信できませんでした。お手数ですが、お電話（055-268-2960）または ';
      st.append(a,' からご連絡ください。');
      btn.disabled=false;
    }
  });
});

// ENTRE 1000: contribution calculator (illustrative)
(()=>{
  const n=document.getElementById('r-n'),m=document.getElementById('r-m');if(!n||!m)return;
  const yen=v=>{const oku=Math.floor(v/1e8),man=Math.round((v%1e8)/1e4);
    return (oku?oku.toLocaleString()+'億':'')+(man?(oku?'':'')+man.toLocaleString()+'万':'')+'円'};
  const up=()=>{const c=+n.value,per=+m.value,mon=c*per*1e4;
    document.getElementById('o-n').textContent=c.toLocaleString();
    document.getElementById('o-m').textContent=per;
    document.getElementById('o-r').textContent=yen(mon);
    document.getElementById('o-y').textContent='年間 '+yen(mon*12)};
  n.addEventListener('input',up);m.addEventListener('input',up);up();
})();

// ENTRE 1000: hero sequencing, phrase-safe line breaks, photo parallax / colour-return
(()=>{
  const hero=document.querySelector('.e-hero');if(!hero)return;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // 1) hero text: one character at a time ("\n" becomes a line break)
  let n=0;
  hero.querySelectorAll('[data-chars]').forEach(el=>{
    const to=el.dataset.to||'.8',t=el.textContent;el.setAttribute('aria-label',t.replace(/\n/g,''));el.textContent='';
    for(const ch of t){
      if(ch==='\n'){el.appendChild(document.createElement('br'));continue}
      const s=document.createElement('span');s.className='c';s.setAttribute('aria-hidden','true');
      s.style.setProperty('--i',n++);s.style.setProperty('--to',to);s.textContent=ch===' '?' ':ch;el.appendChild(s)}
  });

  // 2) heartbeat is pure CSS (see .zap / .big1000 in e1000.css)

  // 2b) the photo wall is a puzzle board: pieces fly in from the front and snap into their slots, then new pieces keep arriving
  (()=>{
    const wall=document.getElementById('wall');if(!wall)return;
    // [file, background-size, background-position]  (crops of the same photos give many different "faces")
    const S=[
      ['office-2026/office-5-800.webp','cover','55% 35%'],['office-2026/office-8-800.webp','cover','55% 35%'],['p-it1.jpg','cover','50% 25%'],['p-it2.jpg','cover','50% 22%'],['p-kuroda.jpg','cover','50% 25%'],
      ['office-2026/office-9-800.webp','cover','40% 40%'],['p-2323.jpg','cover','50% 40%'],['p-2367.jpg','cover','40% 35%'],['p-2368.jpg','cover','60% 35%'],
      ['p-two.webp','cover','28% 40%'],['p-two.webp','cover','78% 40%'],['p-job.png','cover','50% 50%'],
      ['p-job.png','290%','8% 64%'],['p-job.png','290%','24% 64%'],['p-job.png','290%','40% 62%'],['p-job.png','290%','56% 60%'],['p-job.png','290%','72% 62%'],['p-job.png','290%','90% 64%'],
      ['p-job.png','290%','18% 40%'],['p-job.png','290%','50% 38%'],['p-job.png','290%','82% 40%'],
      ['p-6910.jpg','cover','50% 35%'],['p-6910.jpg','260%','50% 30%'],
      ['office-2026/office-5-800.webp','200%','55% 25%'],['office-2026/office-8-800.webp','200%','60% 30%'],['p-it1.jpg','250%','50% 16%'],['p-it2.jpg','250%','50% 14%'],['p-kuroda.jpg','210%','50% 16%'],
      ['office-2026/office-9-800.webp','200%','70% 30%'],['p-2367.jpg','230%','35% 28%'],['p-2368.jpg','210%','65% 28%'],['p-two.webp','240%','20% 30%'],['p-two.webp','240%','82% 30%'],
      ['n-1006.jpg','210%','22% 42%'],['n-0828.jpg','240%','50% 30%'],['p-job.png','290%','34% 40%'],['p-job.png','290%','66% 40%'],['p-job.png','290%','12% 40%']
    ];
    let seed=20260508;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    shuffle(S);
    const SLOTS=48,wide=new Set([3,11,19,27,35]),tall=new Set([6,15,24,33]);
    let next=0;const used=new Array(SLOTS).fill(-1);
    const look=()=>{ // 4 looks, black-and-white the most common: mono 46% / dim 24% / slightly bright 18% / bright 12%
      const r=rnd();
      if(r<.46){const b=.5+rnd()*.25;return{b,b2:b+(rnd()<.5?.14:-.12),g:1,g2:1}}            // モノクロ
      if(r<.70){const b=.22+rnd()*.14;return{b,b2:b+.2,g:.5,g2:.3}}                          // うす暗い
      if(r<.88){const b=.6+rnd()*.16;return{b,b2:Math.min(.92,b+.12),g:.15,g2:0}}            // 少し明るい
      const b=.86+rnd()*.14;return{b,b2:b-.18,g:0,g2:0}};                                    // 明るい
    const face=(slot,idx)=>{ // build a piece for slot with source #idx
      const [f,size,pos]=S[idx%S.length],l=look();
      const p=document.createElement('div');p.className='p';
      p.style.backgroundImage=`url(assets/${f})`;p.style.backgroundSize=size;p.style.backgroundPosition=pos;
      p.style.setProperty('--b',l.b.toFixed(2));p.style.setProperty('--b2',l.b2.toFixed(2));p.style.setProperty('--g',l.g);p.style.setProperty('--g2',l.g2);
      p.style.setProperty('--sp',(4+rnd()*5).toFixed(1)+'s');
      slot.appendChild(p);return p};
    const slots=[];
    for(let i=0;i<SLOTS;i++){
      const t=document.createElement('div');t.className='t'+(wide.has(i)?' w2':'')+(tall.has(i)?' h2':'');
      t.dataset.n=String(i+1).padStart(3,'0');wall.appendChild(t);slots.push(t)}
    const place=(slot,i)=>{ // a piece flies in from the front and clicks into the slot
      const idx=next++;used[i]=idx;const p=face(slot,idx);
      requestAnimationFrame(()=>{p.classList.add('in');slot.classList.add('hit');setTimeout(()=>slot.classList.remove('hit'),1500)})};
    const swap=()=>{ // an old piece leaves toward the viewer, a new one arrives and clicks in
      const i=Math.floor(rnd()*SLOTS),slot=slots[i],old=slot.querySelector('.p:last-child');
      if(old){old.classList.remove('in');old.classList.add('out');setTimeout(()=>old.remove(),800)}
      setTimeout(()=>place(slot,i),420)};

    let started=false,loop=null;
    const go=()=>{
      if(hero.classList.contains('go'))return;hero.classList.add('go');clearTimeout(timer);
      if(reduce){slots.forEach((s,i)=>{const p=face(s,next++);p.classList.add('in','still')});return}
      const order=shuffle([...Array(SLOTS).keys()]);
      order.forEach((i,k)=>setTimeout(()=>place(slots[i],i),500+k*85+rnd()*60));
      setTimeout(()=>{loop=setInterval(swap,1500)},500+SLOTS*85+1800);
      started=true};
    const timer=setTimeout(go,15000);       // title + 1000 surface slowly first (~11 s), then the puzzle starts
    if(reduce){go();return}
    hero.addEventListener('click',go);
    addEventListener('wheel',go,{once:true,passive:true});addEventListener('touchstart',go,{once:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(!started)return;if(document.hidden){clearInterval(loop);loop=null}else if(!loop)loop=setInterval(swap,1500)});

    // scrolling = flying through the photos into the page
    const fly=()=>{const p=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight*.85)));hero.style.setProperty('--fp',p.toFixed(3))};
    addEventListener('scroll',fly,{passive:true});fly();
  })();

  // 3) phrase-safe wrapping (fallback for browsers without word-break:auto-phrase)
  if('Segmenter' in Intl){
    const seg=new Intl.Segmenter('ja',{granularity:'word'});
    const tail=/^([ぁ-ん]{1,3}|[、。，．」』）！？…ー]+)$/,open=/[「『（]$/;
    const targets=document.querySelectorAll('body.e .ch h2, body.e .ch p, body.e .txt span, body.e .quote b, body.e .quote p, body.e .pillars h3');
    targets.forEach(el=>{
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];
      while(walker.nextNode())nodes.push(walker.currentNode);
      nodes.forEach(tn=>{
        if(!tn.nodeValue.trim())return;
        const parts=[];
        for(const {segment} of seg.segment(tn.nodeValue)){
          const last=parts[parts.length-1];
          if(parts.length&&(tail.test(segment)||open.test(last)||/^(この|その|あの|どの|全|各)$/.test(last)||(/[数一二三四五六七八九十0-9]$/.test(last)&&/^[千万億百円社人期年]/.test(segment))))parts[parts.length-1]+=segment;else parts.push(segment)}
        const frag=document.createDocumentFragment();
        parts.forEach(p=>{const s=document.createElement('span');s.className='nw';s.textContent=p;frag.appendChild(s)});
        tn.replaceWith(frag)});
    });
  }

  // 4) photographs: slow parallax; the "1000 friends" photo returns to colour as it reaches the centre
  if(reduce)return;
  const phs=[...document.querySelectorAll('.ch.ph')];
  const onScroll=()=>{
    const vh=innerHeight;
    phs.forEach(s=>{
      const r=s.getBoundingClientRect();if(r.bottom<-300||r.top>vh+300)return;
      const p=(vh/2-(r.top+r.height/2))/(vh/2+r.height/2); // -1 .. 1
      s.style.setProperty('--py',(p*-70).toFixed(1)+'px');
      if(s.classList.contains('reveal')){const k=Math.max(0,1-Math.abs(p)*1.3);
        s.style.setProperty('--b',(.32+.4*k).toFixed(2));s.style.setProperty('--g',(.95-.85*k).toFixed(2))}
    });
  };
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
})();

// phrase-safe wrapping for long Japanese paragraphs (.phr) on any page
(()=>{
  if(!('Segmenter' in Intl))return;
  const els=document.querySelectorAll('.phr');if(!els.length)return;
  const seg=new Intl.Segmenter('ja',{granularity:'word'});
  const tail=/^([ぁ-ん]{1,3}|[、。，．」』）！？…ー】]+)$/,open=/[「『（【]$/;
  els.forEach(el=>{
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    nodes.forEach(tn=>{
      if(!tn.nodeValue.trim())return;
      const parts=[];
      for(const {segment} of seg.segment(tn.nodeValue)){const last=parts[parts.length-1];
        if(parts.length&&(tail.test(segment)||open.test(last)||/^(この|その|あの|どの|全|各)$/.test(last)||(/[数一二三四五六七八九十0-9]$/.test(last)&&/^[千万億百円社人期年]/.test(segment))))parts[parts.length-1]+=segment;else parts.push(segment)}
      const frag=document.createDocumentFragment();
      parts.forEach(p=>{const s=document.createElement('span');s.className='nw';s.textContent=p;frag.appendChild(s)});
      tn.replaceWith(frag)});
  });
})();

// value tabs (brand vision)
(()=>{
  const tabs=document.querySelector('.vt');if(!tabs)return;
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    tabs.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});
    document.querySelectorAll('.vp').forEach(p=>p.classList.toggle('on',p.dataset.i===b.dataset.i))});
})();

// lock-up: set the English heading's size so it is exactly as wide as the 1000 (katakana is justified to the same width in CSS)
(()=>{
  const z=document.querySelector('.lock .big1000 .zap'),t=document.querySelector('.lock .e-title .ttl');if(!z||!t)return;
  const fit=()=>{const W=z.offsetWidth;if(!W)return;
    t.style.fontSize='100px';const w=t.offsetWidth;if(w)t.style.fontSize=(100*W/w).toFixed(2)+'px'};
  fit();addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  addEventListener('load',fit);
})();

// service.html: 「課題から探す」「商品・サービスから探す」へのリンクでタブを切り替える
(() => {
  const sel = () => { const m = { '#find-issue': 'svf-i', '#find-product': 'svf-p' }[location.hash]; const r = m && document.getElementById(m); if (r) r.checked = true; };
  sel(); addEventListener('hashchange', sel);
})();

// service.html: クイックファインダー（業種×分野で課題を絞り込む）
(() => {
  const box = document.getElementById('svq'); if (!box) return;
  const f = { ind: '', cat: '' }; const items = [...box.querySelectorAll('.svq-l li')]; const n = box.querySelector('.svq-n b');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    f[b.dataset.k] = b.dataset.v;
    box.querySelectorAll(`button[data-k="${b.dataset.k}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    let c = 0; items.forEach((li) => { const ok = (!f.cat || li.dataset.cat === f.cat) && (!f.ind || li.dataset.ind.split(' ').includes(f.ind)); li.hidden = !ok; if (ok) c++; });
    n.textContent = c;
  });
})();

// selfcheck.html: チェックした課題を一覧に出す（入力内容は送信しない）
(() => {
  const f = document.getElementById('sck'); if (!f) return;
  const r = document.getElementById('sck-r'), ul = r.querySelector('ol, ul'), n = r.querySelector('.sck-n b'), go = document.getElementById('sck-go');
  const top = (a) => { const m = {}; a.forEach((v) => { m[v] = (m[v] || 0) + 1; }); return Object.keys(m).sort((x, y) => m[y] - m[x])[0] || ''; };
  const up = () => {
    const c = [...f.querySelectorAll('input:checked')]; n.textContent = c.length;
    ul.innerHTML = ''; c.forEach((i) => { const li = document.createElement('li'), a = document.createElement('a'), sm = document.createElement('small'); a.href = i.dataset.href || `solutions/${i.value}.html`; sm.textContent = i.dataset.c; a.append(sm, i.dataset.t); li.append(a); if (i.dataset.f) { const p = document.createElement('p'); p.textContent = '最初の一歩：' + i.dataset.f; li.append(p); } ul.append(li); });
    r.classList.toggle('on', c.length > 0);
    // 相談フォームへ: 種別・関心分野は選んだ課題で一番多いもの。選んだ項目（8件まで）は内容欄の書き出しに使う
    const kinds = c.map((i) => i.dataset.k), q = new URLSearchParams({ kind: !c.length || kinds.includes('consult') ? 'consult' : top(kinds), topic: top(c.map((i) => i.dataset.tp)) });
    if (c.length) q.set('sc', c.slice(0, 8).map((i) => i.value).join(','));
    if (go) go.href = 'contact.html?' + q;
    if (go) try { sessionStorage.setItem('sck', c.slice(0, 8).map((i) => `・${i.dataset.p}（${i.dataset.c}）`).join('\n')); } catch (_) {}
  };
  f.addEventListener('change', up); up();
  // GA4: セルフチェックの完了（結果から相談・課題ページへ進んだとき。1回だけ）
  let sent = false;
  r.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || sent || a.classList.contains('sck-x')) return; const c = [...f.querySelectorAll('input:checked')]; if (!c.length) return; sent = true; dl('selfcheck_complete', { count: c.length, cats: [...new Set(c.map((i) => i.closest('.sck-g')?.id.replace('sk-', '')))].join(','), next: a.id === 'sck-go' ? 'contact' : 'solution' }); });
  // 2段階: STEP1 で分野を選ぶと、その分野のチェックリストだけを出す（JSが動かない環境では全分野を並べたまま）
  // ai-dev.html の AIチェックは1段階だけ（STEP1 の分野選びが無い）
  const pick = document.getElementById('sck-pick'); if (!pick) return;
  const gs = [...f.querySelectorAll('.sck-g')], tiles = [...pick.querySelectorAll('[data-cat]')];
  const count = () => tiles.forEach((t) => { const k = f.querySelectorAll(`#sk-${t.dataset.cat} input:checked`).length; t.querySelector('[data-n]').textContent = k ? `・${k}件選択` : ''; t.classList.toggle('has', k > 0); });
  const show = (id, scroll) => {
    const g = gs.find((x) => x.id === 'sk-' + id);
    f.classList.toggle('pick', !g); gs.forEach((x) => { x.hidden = x !== g; });
    tiles.forEach((t) => t.setAttribute('aria-current', t.dataset.cat === id ? 'true' : 'false'));
    if (scroll) (g || pick).scrollIntoView({ block: 'start' });
    const cur = tiles.find((t) => t.dataset.cat === id), nav = cur?.parentElement; if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  };
  tiles.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); show(t.dataset.cat, true); history.replaceState(null, '', '#sk-' + t.dataset.cat); }));
  f.querySelectorAll('[data-back]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show('', true); history.replaceState(null, '', location.pathname); }));
  f.addEventListener('change', count); count();
  show((/^#sk-([a-z]+)$/.exec(location.hash) || [])[1] || '', false);
})();

// works.html: 業種で導入実績を絞り込む
(() => {
  const box = document.getElementById('wkf'); if (!box) return;
  const items = [...document.querySelectorAll('.wk-i')], n = box.querySelector('.svq-n b');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    box.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    let c = 0; items.forEach((it) => { const ok = !b.dataset.v || it.dataset.ind.split(' ').includes(b.dataset.v); it.hidden = !ok; if (ok) c++; });
    n.textContent = c;
  });
})();

// 課題ページ: 物語の折りたたみを、リンクで開く ／ 右下の「相談する」ボタンをスクロール後に出す
(() => {
  const det = document.querySelector('.st2-fold details');
  const openIfInside = () => { if (det && location.hash) { const t = document.querySelector(location.hash); if (t && det.contains(t)) { det.open = true; t.scrollIntoView(); } } };
  openIfInside(); addEventListener('hashchange', openIfInside);
  const f = document.querySelector('.fcta'); if (!f) return;
  const end = document.querySelector('.cta-band, footer');
  const up = () => { const nearEnd = end && end.getBoundingClientRect().top < innerHeight; f.classList.toggle('on', scrollY > 500 && !nearEnd); };
  addEventListener('scroll', up, { passive: true }); up();
})();
// 募集要項（recruit.html#req）: #job-* へのリンクで、その職種の要項を開く
(() => { const op = () => { const d = location.hash.startsWith('#job-') && document.querySelector(`details${location.hash}`); if (d) { d.open = true; d.scrollIntoView(); } }; addEventListener('hashchange', op); op(); })();
// ENTRE 1000（新デザイン e2）: word-break:auto-phrase が効かないブラウザ向けに、文節の途中で改行しないよう包む
(()=>{
  if(!document.body.classList.contains('e2')||CSS.supports('word-break','auto-phrase')||!('Segmenter' in Intl))return;
  const seg=new Intl.Segmenter('ja',{granularity:'word'}),tail=/^([ぁ-ん]{1,3}|[、。，．」』）！？…ー]+)$/,open=/[「『（“]$/;
  document.querySelectorAll('.e2-hero h1,.e2-body h2,.e2-line,.e2-big,.e2-slab h2,.e2-q b,.e2-q p,.e2-pil h3,.e2-final h2,.e2-final p').forEach(el=>{
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
    ns.forEach(tn=>{if(!tn.nodeValue.trim())return;const ps=[];
      for(const {segment} of seg.segment(tn.nodeValue)){const l=ps[ps.length-1];if(ps.length&&(tail.test(segment)||open.test(l)))ps[ps.length-1]+=segment;else ps.push(segment)}
      const f=document.createDocumentFragment();ps.forEach(p=>{const s=document.createElement('span');s.className='nw';s.textContent=p;f.appendChild(s)});tn.replaceWith(f)});
  });
})();

// AIコンシェルジュ ヒカリ（HP上の軽いチャット窓）: ちょっとした質問・見積依頼・資料請求・無料診断を、会話の形で受けて send.php に送る。
// 選択肢の流れは AI なしで動く（入力した相談だけ、下の aiChat が /hikari-chat.php の AI で答える。使えなければ選択肢のまま）。送り先は通常のお問い合わせと同じ（info@ へメール＋営業スイートの受付）。件名は【AIコンシェル ヒカリ】
// 2026-12-26 黒田さん「進化した MA・ヒカリのブラッシュアップ」: 入力した質問に、よくある質問とサイト内検索（assets/search.js。外に送らない）で答える。
//   送れたら閲覧の記録（ANOKUTA の MA.identify。同意した人だけ）にもつなぐ＝担当の自動振り分け・営業スイートへ
(()=>{
  const links=[...document.querySelectorAll('a[data-hikari]')];if(!links.length)return;
  // 下の階層のページ（blog/ など）でも画像・リンクが切れないよう、app.js の場所から HP のルートを求める
  const R=location.hostname==='www.media-b.com'||location.hostname==='media-b.com'?(location.pathname.startsWith('/mb-test2/')?'/mb-test2/':'/'):((document.querySelector('script[src$="app.js"]')||{}).getAttribute?.('src')||'app.js').replace(/app\.js.*$/,'');
  const FACE=R+'assets/hikari-welcome.webp';
  const purposes={consult:'新規の導入・見積相談',project:'進行中の案件について',installed:'導入済み製品のご相談',recruit:'求人応募・採用相談・インターン',general:'取材・販売店・その他のお問い合わせ',pitch:'当社への営業提案（文字受付）'};
  const textOnly=k=>['pitch','recruit','general'].includes(k);
  function setPurpose(k){
    purpose=k;
    pop.querySelectorAll('.hk-purpose').forEach(el=>el.value=k);
    pop.querySelector('.hk-resume button').hidden=textOnly(k);
    pop.querySelector('.hk-resume small').textContent='';
  }
  let purpose='consult';
  function inquiryMemo(body){
    return '【ヒカリ受付・ご本人選択】'+(purpose==='pitch'?'営業のご提案（弊社から貴社へのご紹介）':purposes[purpose])+'\n'+body;
  }
  const MARK=R+'assets/mb-mark-w.png';
  // メニュー（2026-12-03 黒田さん指示「ロゴを使ってMB感を出して・質問も1〜作って整理して」: 番号つきで、用件→分野→内容→連絡先の順に整理）
  const KINDS=[['ask','質問を入力して探す'],['guide','具体的な提案を聞く'],['faq','よくある質問を見る'],['quote','お見積りを依頼したい'],['docs','資料がほしい'],['trial','無料診断・試算を受けたい'],['other','担当者に質問したい'],['recruit','採用について'],['etc','その他（自由に入力）']];
  // よくある質問（答えはサイトに書いてあることだけ。価格・契約はお約束しない）
  const FAQ=[
    ['取引がなくても相談できますか？','はい。はじめての方からのご相談もお受けしております。'],
    ['何を頼むか決まっていません。相談だけでもいいですか？','はい。いま困っていることを伺い、整理するところからご一緒いたします。'],
    ['どんな相談ができますか？','複合機・OA機器、パソコン・ネットワーク・セキュリティ、ホームページ、AI活用・AIアプリ開発、営業の仕組み、電気代・節電、サイネージ・家具・オフィス、人財育成・社内報まで、窓口ひとつでお受けいたします。'],
    ['相談やお見積りに費用はかかりますか？','ご相談とお見積りは無料です。無料診断・無料試算もご用意しております。'],
    ['返事はいつもらえますか？','受付時間は月〜金 9:30〜18:00です。土日祝日・年末年始・夏期休暇中にいただいたお問い合わせは、翌営業日以降のご連絡となります。'],
    ['連絡は電話ですか？メールですか？','担当者からメールまたはお電話でご連絡いたします。オンラインやご訪問でのご相談も承っております。'],
    ['個人でも問い合わせできますか？','こちらは法人のお客様向けの窓口でございます。個人のお客様への直接販売は行っておりません。'],
    ['会社はどこにありますか？','山梨県甲府市下石田2-14-8 の本社が法人営業窓口でございます（TEL <a href="tel:055-268-2960">055-268-2960</a>）。'],
    ['採用情報はどこで見られますか？','<a href="'+R+'recruit.html">採用情報のページ</a>をご覧ください。このチャットの「採用について」からもご応募いただけます。']];
  const TOPICS=[['office','複合機・OA機器'],['ict','パソコン・ネットワーク・セキュリティ'],['web','ホームページ'],['ai','AI活用・AIアプリ開発'],['sales','営業の仕組み（営業AI・テレアポ）'],['energy','電気代・節電'],['place','サイネージ・家具・オフィス'],['people','人財育成・カスハラ対策・社内報'],['other','その他（自由に入力）']];
  const ROLES=[['new','新卒'],['mid','中途'],['intern','インターン'],['talk','まずは話を聞いてみたい']];
  const ASK={quote:'かしこまりました。どのような内容のお見積りでしょうか。台数やご希望の時期など、分かる範囲でお聞かせください。',docs:'かしこまりました。気になっていることがございましたら、お聞かせください（特になければ、そのままお進みください）。',trial:'かしこまりました。いまお困りのことを、ひとことでお聞かせいただけますか。',other:'かしこまりました。ご質問をお聞かせください。担当者より、あらためてお返事いたします。',etc:'かしこまりました。ご用件をご自由にお書きください。担当者より、あらためてお返事いたします。',recruit:'ありがとうございます。ご希望の職種や、ひとことございましたらお聞かせください（特になければ、そのままお進みください）。'};
  const OPT={docs:1,recruit:1}; // 内容の入力が任意の用件
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const dl=(e,p)=>{try{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:e},p||{}))}catch(_){}};
  let pop,log,foot,st={},last,t0=Date.now();
  const say=(html,me)=>{const d=document.createElement('div');d.className='hk-m'+(me?' me':'');d.innerHTML=(me?'':'<img src="'+FACE+'" alt="">')+'<p>'+html+'</p>';log.appendChild(d);log.scrollTop=log.scrollHeight};
  // 選択肢は 1〜 の番号つき（数字キーでも選べる）。back=true で「最初に戻る」を足す
  const choices=(list,fn,back)=>{foot.classList.remove("hk-start");foot.innerHTML='<ol class="hk-ch'+(list.length>4&&list.every(([,l])=>l.length<=16)?' two':'')+'">'+list.map(([k,l],i)=>'<li><button type="button" data-k="'+k+'"><i>'+(i+1)+'</i>'+esc(l)+'</button></li>').join('')+'</ol>'+(back?'<button type="button" class="hk-back">↩ 最初に戻る</button>':'');
    foot.querySelectorAll('.hk-ch button').forEach(b=>b.addEventListener('click',()=>{const l=b.textContent.replace(/^\d+/,'');say(esc(l),true);fn(b.dataset.k,l)}));
    const bk=foot.querySelector('.hk-back');if(bk)bk.addEventListener('click',()=>{say('最初に戻る',true);menu()})};
  // 日本時間で、あいさつと受付時間内かどうか（受付: 月〜金 9:30〜18:00。祝日は見ない）
  const jst=()=>new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000);
  const hello=()=>{const h=jst().getHours();return h>=4&&h<10?'おはようございます':h>=18||h<4?'こんばんは':'こんにちは'};
  const open_=()=>{const d=jst(),m=d.getHours()*60+d.getMinutes(),w=d.getDay();return w>0&&w<6&&m>=570&&m<1080};
  // 業務別の相談台帳。ページ、入口、相談の特徴、分野、確認事項、比較方法、関連資料
  const playbook=[
    [/restaurant|kitchen/,'飲食店の注文ミス',/飲食|厨房|居酒屋|注文ミス/,'field','間違いが起きるのは注文・厨房への伝達・会計のどこですか？','厨房への伝達ならPOSとキッチンプリンターの連携、注文時ならハンディ入力を比較。追加注文・取消・席移動を通しで試し、作り直し件数を比べます。','solutions/restaurant.html'],
    [/pos[-.]|retail/,'レジの行列を短縮',/レジ|POS|パン屋|ベーカリー|スーパー/i,'field','混雑する時間帯に、商品入力と決済のどちらで待ちますか？','商品入力なら売れ筋を大きく並べた画面、決済ならセミセルフを比較。ピーク時の同じ買い物かごで会計秒数と訂正回数を測ります。','sharp-pos.html'],
    [/toner/,'トナーの調達',/トナー|カートリッジ/,'office','本体型番・色・本数と、純正品の指定はありますか？','本体とカートリッジの型番を照合し、保守契約に含まれる分を除いて比較。送料込み単価と納入希望日を分けて見積もります。','products/toner-ink.html'],
    [/mfp|copy/,'印刷コストの見直し',/印刷費|印刷コスト|カウンター料金|コピー代/,'office','月の白黒・カラー枚数と現在の基本料金は分かりますか？','基本料・最低料金・従量料金の重複に注意し、本体費と保守費を含む総額で比較します。繁忙月と通常月の両方で現契約と更新案を比べましょう。','products/copy.html'],
    [/wifi|network/,'Wi-Fiの不調',/Wi.?Fi|無線LAN/i,'ict','特定の部屋だけですか？ 同じ時間に有線でも遅くなりますか？','有線も遅ければ回線側、特定の部屋だけなら電波と同時接続数を確認。機器を増やす前に、同じ端末で場所と時間帯を変えて比較します。','products/network.html'],
    [/security/,'セキュリティ対策',/セキュリティ|バックアップ|UTM|EDR/i,'ict','守りたいのは端末、拠点間通信、業務データのどれですか？','端末監視・通信対策・復旧手順の現状を整理します。復旧を優先するなら、必要な復旧時間と直近の復元テスト結果を照合します。','products/security.html'],
    [/energy/,'電気代を抑える',/電気代|節電|電力費/,'energy','使用量と契約単価のどちらが上がりましたか？','前年同月の使用量・単価・最大需要電力を分け、運転時間の調整と設備更新を比較。投資額を年間削減見込額で割り、回収年数を確認します。','solutions/energy-cost.html'],
    [/sales-team/,'営業の仕組みづくり',/営業の仕組み|商談化|営業管理/,'sales','新規接点・商談化・見積後の追客のどこで止まりますか？','接点数、商談数、受注数を同じ期間で集計。商談化が課題なら初回質問の共通化、見積後なら次回連絡日の記録と通知を試します。','solutions/sales-team.html'],
    [/ai-dev/,'AIで転記を削減',/注文書の入力|手入力の削減/,'ai','入力元と転記先、月の件数を教えてください。','匿名サンプルで読取精度と修正時間を測り、CSV取込と専用連携を比較します。','ai-dev.html']
  ];
  function starters(path){
    const pick=playbook.find(row=>row[0].test(path));
    return [...new Set([pick,playbook[8],playbook[3],playbook[5],playbook[1]].filter(Boolean))].slice(0,4);
  }
  function deskFor(v){
    if(/採用サイト|採用支援|採用代行|採用管理|求人広告|求人媒体|採用ページ|採用ホームページ|採用活動/.test(v))return '';
    if(/採用|求人|就職|新卒|中途|インターン|入社|応募したい|募集職種|会社見学|会社説明会|選考/.test(v))return 'recruit';
    if(/取材|掲載許可|広報担当|講演依頼|販売店登録|卸取引|その他の問い合わせ/.test(v))return 'general';
    return '';
  }
  const desks=[['media','取材・広報・掲載'],['partner','販売店・卸取引'],['event','講演・イベント'],['admin','請求・事務手続き'],['other','その他のご質問']];
  function desk(k,msg=''){
    setPurpose(k);
    st={kind:k==='recruit'?'recruit':'other',msg};
    if(k==='recruit')return step2();
    say('ご用件をお選びください。担当窓口におつなぎするための内容を整理します。');
    choices(desks,(id,label)=>{
      st.kind=id==='partner'?'partner':'other';st.topic='other';st.topicLabel=label;
      const hint={media:'媒体名・取材テーマ・ご希望日',partner:'取扱商品・販売地域・ご希望の取引内容',event:'開催日・会場・テーマ',admin:'確認したい手続き・ご希望の時期',other:'ご質問やご希望'}[id];
      say(hint+'を分かる範囲でお書きください。個人情報や請求書番号は不要です。');
      free(hint,v=>{
        st.msg=label+'\n'+v;st.memo=st.msg;
        choices([['form','フォームに転記して確認'],['chat','連絡先を入力']],c=>c==='form'?transfer():step4(),true);
      });
      foot.querySelector('textarea').value=msg;
    },true);
  }
  // 2026-12-29 黒田さん「さわりの部分はテキスト、深い部分はAI。売り込み提案の場合はAIを使わない」:
  //   売り込み（当社への営業提案）→ 文字の受付へ。採用・取材など → 窓口の流れ。あいさつ・よくある質問 → 決まった文ですぐ答える。それ以外（相談）→ AI
  const PITCH=/(御社|貴社)(様)?(に|へ|向け|の(ご)?担当).{0,24}(ご?提案|ご?紹介|ご?案内|営業)|ご(提案|紹介)(させて|したく|したい|申し上げ)|営業(の|で)(ご連絡|お電話|ご案内)|(掲載|出稿|広告枠)のご(案内|提案)|業務提携の(ご)?(提案|お願い)|代理店(を)?募集|弊社(サービス|商品|製品|ソリューション)の(ご)?(紹介|提案|案内)/;
  function pitchDesk(v){
    st={kind:'other',topic:'other',topicLabel:'営業のご提案',msg:v};setPurpose('pitch');dl('hikari_step',{step:'pitch'});
    say('当社へのご提案をありがとうございます。営業のご提案は文字で承り、担当部署で拝見いたします（必要な場合のみ、こちらからご連絡いたします）。<br>商品・サービスの概要、対象、費用の考え方、ご希望の連絡方法をお書きください。');
    free('ご提案内容を入力',m=>{st.msg=m;st.memo=m;choices([['chat','ここで連絡先を入力して送る'],['form','フォームに転記して確認']],c=>c==='form'?transfer():step4(),true)});
    foot.querySelector('textarea').value=v;
  }
  const GREET=/^(こんにちは|こんばんは|おはよう(ございます)?|はじめまして|ありがとう(ございます|ございました)?|よろしく(お願いします)?|テスト)[。！!\s]*$/;
  function shallow(v){
    if(PITCH.test(v)){pitchDesk(v);return true}
    const dest=deskFor(v);if(dest){desk(dest,v);return true}
    if(GREET.test(v)){say(/ありがとう/.test(v)?'こちらこそ、ありがとうございます。ほかにも気になることがあれば、いつでもお書きください。':hello()+'。メディアブレインのヒカリです。お困りのことや、気になっている機器・サービスを、そのままお書きください。');foot.innerHTML='';return true}
    const fq=FAQ.map(([q],i)=>[near(v,q),i]).sort((x,y)=>y[0]-x[0])[0];
    if(fq&&fq[0]>=0.6&&v.length<=40){
      dl('hikari_step',{step:'faq_text',q:fq[1]+1});
      say('<b class="hk-q">Q.</b>'+FAQ[fq[1]][0]+'<br>'+FAQ[fq[1]][1]);
      choices([['deep','もっと詳しく相談する'],['top','最初に戻る']],c=>{if(c==='top')return menu();st={};AI_URL&&aiOk!==false?aiReady().then(ok=>ok?aiChat(v):searchQuestion(v)):searchQuestion(v)});
      return true;
    }
    return false;
  }
  function beginConsult(v){
    if(!st.ai&&shallow(v))return;
    if(AI_URL&&aiOk!==false){const keep=st;return aiReady().then(ok=>{if(st!==keep)return;if(ok)return aiChat(v);beginConsult(v)})}
    st={kind:'guide',msg:v};
    const dest=deskFor(v);if(dest)return desk(dest,v);
    if(/見積/.test(v))st.intent='quote';
    else if(/資料請求|資料がほしい/.test(v))st.intent='docs';
    if(playbook.some(r=>r[2].test(v))||guides.some(r=>r[0].test(v))||/自動化|開発|見積/.test(v))return propose();
    searchQuestion(v);
  }
  const menu=()=>{
    if(textOnly(purpose)){setPurpose('consult');checkAvailability(false)}
    st={};
    const rows=starters(location.pathname);
    say('気になるテーマを選ぶか、下にご入力ください。個人情報・機密情報は不要です。');
    // 2026-12-29 黒田さん「選択できるものを小さくして数を増やそう・AIで何ができるか？も聞けるように・案件化できるように」:
    //   小さなチップを多めに。押すと、その用件の文で AI に相談が始まる（AI が使えないときは選択肢の流れ）
    const topics=[['ai','AIで何ができる？','AIで何ができるのか知りたいです。うちの会社でも使えますか？'],
      ...rows.slice(0,1).map(r=>['case0',r[1],r[1]]),
      ['copy','複合機・コピー','複合機・コピー機の入れ替えや、毎月の費用の見直しを相談したい'],['toner','トナー・インク','トナー・インクを安く、切らさずに買いたい'],
      ['pc','パソコン・ネット','パソコンやネットワークの不調・入れ替えを相談したい'],['sec','セキュリティ','会社のセキュリティ対策を相談したい'],
      ['phone','電話・受付','電話や受付の負担を減らしたい'],['web','ホームページ','ホームページから問い合わせを増やしたい'],
      ['sales','営業・新規開拓','営業や新規開拓を強くしたい'],['energy','電気代','電気代を下げたい'],
      ['pos','レジ・POS','レジやPOSの入れ替えを相談したい'],['place','会議室・サイネージ','会議室の電子黒板やサイネージを相談したい'],
      ['people','人材育成・カスハラ','人材育成やカスハラ対策を相談したい'],['more','見積・資料・FAQ'],['recruit','採用・応募'],['general','取材・その他']];
    choices(topics.map(([k,l])=>[k,l]),k=>{
      if(k==='more')return allKinds();
      if(k==='recruit'||k==='general')return desk(k);
      dl('hikari_step',{step:'topic',topic:k});
      beginConsult(topics.find(t=>t[0]===k)[2]);
    });
    foot.querySelector('.hk-ch').classList.add('hk-chips');
    foot.classList.add('hk-start');
  };
  const allKinds=()=>{choices(KINDS,k=>{st.kind=k;dl('hikari_step',{step:'kind',kind:k});k==='guide'?step3():k==='faq'?faq():k==='ask'?ask():step2()},true)};
  const step1=()=>menu();
  const faq=()=>{say('よくいただくご質問をまとめました。お知りになりたいものをお選びください。');choices(FAQ.map(([q],i)=>['q'+i,q]),k=>{const i=+k.slice(1);dl('hikari_step',{step:'faq',q:i+1});
    say('<b class="hk-q">Q'+(i+1)+'.</b>'+FAQ[i][1]);say('お役に立てましたでしょうか。ほかにもお手伝いできることがございましたら、お選びください。');
    choices([['more','ほかの質問を見る'],['ask','担当者に質問したい'],['top','最初に戻る']],c=>{if(c==='more')faq();else if(c==='top')menu();else{st.kind='other';step2()}})},true)};
  // 入力した質問に答える: よくある質問（文字の重なり）→ サイトのページ（サイト内検索）。答えられないときは担当者へ（質問をそのまま内容に）
  const STOP=/(でしょうか|できますか|ありますか|ですか|ますか|ください|教えて|したい|について|のですが|って|は|が|を|に|で|の|も|と|か)/g; // 言い回し・助詞は比べない
  const bi=s=>{const t=String(s).normalize('NFKC').toLowerCase().replace(/[\s、。？?！!・「」（）()]/g,'').replace(STOP,' '),o=new Set();for(const w of t.split(' '))for(let i=0;i<w.length-1;i++)o.add(w.slice(i,i+2));return o};
  const near=(a,b)=>{const x=bi(a),y=bi(b);let n=0;x.forEach(g=>{if(y.has(g))n++});return n/Math.max(1,Math.min(x.size,y.size))};
  const ask=()=>{say('どんなことにお困りですか？');free('例：注文書をExcelに転記したい',beginConsult)};
  async function searchQuestion(v){
    const current=st;dl('hikari_step',{step:'ask'});st.q=v;
      const fq=FAQ.map(([q,a],i)=>[near(v,q),i]).sort((x,y)=>y[0]-x[0])[0];
      if(fq&&fq[0]>=0.5)say('<b class="hk-q">Q.</b>'+FAQ[fq[1]][0]+'<br>'+FAQ[fq[1]][1]);
      let pages=[];try{if(window.mbSearch){await window.mbSearch.load();pages=window.mbSearch.search(v).slice(0,3)}}catch(_){}
      if(current!==st)return;
      if(pages.length)say('こちらのページが参考になるかと存じます。<br>'+pages.map(p=>'・<a href="'+esc(p.url)+'">'+esc(p.title)+'</a>').join('<br>'));
      if(!pages.length&&!(fq&&fq[0]>=0.5))dl('hikari_step',{step:'unanswered'});
      if(!pages.length&&!(fq&&fq[0]>=0.5))say('申し訳ございません。サイトの中には、ぴったりのご案内が見つかりませんでした。担当者がお答えいたしますので、よろしければお送りください。');
      choices([['send','担当者に質問する（この内容で）'],['again','ほかの質問を入力する'],['top','最初に戻る']],c=>{if(c==='again')ask();else if(c==='top')menu();else{st.kind='other';st.msg=v;step2()}})}
  // 2026-12-28 黒田さん「一個質問したら全部担当者からになる・全然コンシェルジュじゃない・HPを全部読み、他メーカーや販売店の動きも熟知し、最強のセールスに」:
  //   入力した相談は AI（/hikari-chat.php。下敷き＝HP全体・業界の動き・営業の型）が自分で答え、次の一言の候補を出す。担当者へは、お客様が望んだとき・見積や訪問が要るときだけ、要点をまとめて渡す。
  //   使えないとき（手元のプレビュー・1日の上限・故障）は、これまでの選択肢の流れのまま。
  const AI_URL=/(^|\.)media-b\.com$/.test(location.hostname)||location.port==='4466'?'/hikari-chat.php':'';
  let aiOk=null,aiLog=[];
  const aiReady=()=>aiOk!==null?Promise.resolve(aiOk):!AI_URL?Promise.resolve(aiOk=false):
    fetch(AI_URL+'?status',{method:'POST',headers:{'X-Hikari':'chat'},signal:AbortSignal.timeout(6000)}).then(r=>aiOk=r.ok).catch(()=>aiOk=false);
  async function aiChat(v){
    if(!st.ai){st={kind:'guide',ai:1,msg:v};aiLog=[]}
    const cur=st;aiLog.push({role:'user',text:v});
    foot.innerHTML='';
    const wait=document.createElement('div');wait.className='hk-m hk-typing';wait.innerHTML='<img src="'+FACE+'" alt=""><p aria-label="入力中"><i></i><i></i><i></i></p>';log.appendChild(wait);log.scrollTop=log.scrollHeight;
    let j=null,busy=false;
    try{
      const r=await fetch(AI_URL,{method:'POST',headers:{'X-Hikari':'chat','Content-Type':'application/json'},body:JSON.stringify({messages:aiLog,profile:cur.profile||{},page:location.pathname.replace(/^\/(mb-test2\/)?/,'')}),signal:AbortSignal.timeout(75000)});
      if(r.ok)j=await r.json();else busy=r.status===429;
    }catch(_){}
    wait.remove();
    if(cur!==st)return;
    if(j&&(j.pitch||j.kind==='pitch')){aiLog.pop();return pitchDesk(v)} // 売り込みと分かったら AI の会話はやめて文字の受付へ
    if(!j||typeof j.reply!=='string'){
      aiLog.pop();aiOk=false;dl('hikari_step',{step:'ai_error'});
      if(busy)say('ただいま大変混み合っております。ご案内の形を切り替えて、続けてお手伝いいたします。');
      st={};return beginConsult(v);
    }
    aiLog.push({role:'assistant',text:j.reply});
    st.summary=j.summary;st.aiKind=j.kind;st.topic=j.topic;if(j.profile&&typeof j.profile==='object')st.profile=j.profile;
    dl('hikari_step',{step:'ai',kind:j.kind,topic:j.topic,handoff:j.handoff,turn:aiLog.length/2});
    const links=(j.links||[]).map(l=>'<a href="'+R+esc(l.path)+'" target="_blank" rel="noopener">'+esc(l.title)+' ↗</a>').join('');
    say(esc(j.reply).replace(/\n/g,'<br>')+(links?'<span class="hk-links">'+links+'</span>':''));
    const acts=(j.options||[]).filter(o=>!/担当|人と話|電話で/.test(o)).slice(0,6).map((o,i)=>['o'+i,o]);
    if(!aiLog.some(m=>m.role==='user'&&/AI/.test(m.text))&&acts.length<6&&!/AI/.test(acts.map(a=>a[1]).join('')))acts.push(['ai','AIで何ができる？']); // どの話題からも AI の使い道を聞けるように
    acts.push(['hand',j.handoff==='none'?'担当者に相談する':'担当者につなぐ（この内容で）']);
    choices(acts,(k,l)=>k==='hand'?aiHandoff():aiChat(k==='ai'?'この話に関連して、うちの会社でAIを使うと何ができますか？':l));
    const ol=foot.querySelector('.hk-ch');ol.classList.add('hk-ai');if(j.handoff!=='none')ol.classList.add('hk-hand');
    requestAnimationFrame(()=>log.lastElementChild?.scrollIntoView({block:'start'}));
  }
  // 担当者へ: ヒカリのまとめと会話の記録を内容に入れて、連絡先（またはフォームへの転記）へ
  function aiHandoff(){
    const k=st.aiKind;
    if(k==='recruit'){st.ai=0;return desk('recruit',st.summary||'')}
    setPurpose({support:'installed',partner:'general',pitch:'pitch',other:'general'}[k]||'consult');
    const log2=aiLog.map(m=>(m.role==='user'?'お客様: ':'ヒカリ: ')+m.text.replace(/\s+/g,' ').slice(0,260)).join('\n');
    st.kind={consult:'consult',docs:'docs',trial:'trial',partner:'partner'}[k]||'other';
    st.topicLabel=(TOPICS.find(t=>t[0]===st.topic)||[0,'その他'])[1];
    st.msg=('【ヒカリのまとめ】'+(st.summary||'')+'\n【会話の記録】\n'+log2).slice(0,3200);st.memo=st.msg;
    dl('hikari_step',{step:'ai_handoff',kind:k,topic:st.topic});
    say('かしこまりました。ここまでのお話をまとめて、'+(k==='pitch'?'担当部署':'担当者')+'にお渡しします。'+(open_()?'':'担当者からのご連絡は、翌営業日以降になります。'));
    choices([['chat','ここで連絡先を入力'],['form','フォームに転記して確認'],['back','ヒカリとの相談に戻る']],c=>c==='form'?transfer():c==='chat'?step4():(say('ほかにも気になることがあれば、続けてお書きください。'),foot.innerHTML=''));
  }
  // 「その他」を選んだら、短い自由入力を出す
  const free=(ph,fn,shortcuts=[])=>{foot.innerHTML='<form class="hk-f1"><textarea rows="3" maxlength="2000" required aria-label="相談の詳細" placeholder="'+esc(ph)+'"></textarea><button class="btn">次へ</button></form><button type="button" class="hk-back">最初に戻る</button>';
    if(shortcuts.length){
      const quick=document.createElement('div');quick.className='hk-quick';
      for(const answer of shortcuts){
        const b=document.createElement('button');b.type='button';b.textContent=answer;
        b.onclick=()=>{say(esc(answer),true);fn(answer)};
        quick.append(b);
      }
      foot.prepend(quick);
    }
    foot.querySelector('.hk-back').onclick=menu;
    const f=foot.querySelector('form'),i=f.querySelector('textarea');if(!shortcuts.length)i.focus();
    requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight});
    f.addEventListener('submit',e=>{e.preventDefault();const v=i.value.trim();if(!v){i.focus();return}say(esc(v),true);fn(v)})};
  const step2=()=>{if(st.kind==='recruit'){
      setPurpose('recruit');
      say('応募と、応募前のご相談を別々に受け付けています。<br><a href="'+R+'recruit.html" target="_blank" rel="noopener">採用情報を見る ↗</a>');
      choices([['apply','求人に応募したい'],['talk','応募前に相談したい'],['visit','会社見学を希望']],intent=>{
        if(intent==='apply'){
          say('ご希望の応募区分を選んでください。');
          choices(ROLES.filter(([key])=>key!=='talk'),(key,label)=>{st.role=key;st.topicLabel=label;step3()},true);
        }else{
          st.role='talk';st.topicLabel=intent==='visit'?'会社見学のご相談':'応募前のご相談';
          say('応募にはなりません。'+(intent==='visit'?'見学の希望日や、見てみたい仕事を教えてください。':'仕事内容や働き方など、採用担当に聞きたいことをお書きください。'));
          free('ご相談内容を入力',v=>{st.msg=v;step4()});
          foot.querySelector('textarea').value=st.msg||'';
        }
      },true);return
    }
    say('ありがとうございます。どの分野についてのご用件でしょうか。');choices(TOPICS,(k,l)=>{st.topic=k;st.topicLabel=l;const go=()=>st.msg?step4():step3();if(k==='other'){say('お手数ですが、分野やご用件をひとことでご入力ください。');free('例：防犯カメラ、名刺の印刷など',v=>{st.topicLabel='その他（'+v+'）';go()})}else go()},true)};
  // ヒカリの相談メモ。本人が選んだ場合だけ同一タブのフォームへ渡す。
  const draftKey='mb.hikari.contact.v1';
  function applyMemo(d){
    const f=document.querySelector('form[data-form="contact"]');
    if(!f||typeof d?.msg!=='string'||!d.msg)return;
    const {kind,topic,msg}=f.elements;
    if(f.dataset&&['consult','installed','project','pitch','general'].includes(d.purpose))f.dataset.hikariForm='hikari-'+d.purpose;
    for(const field of [kind,topic]){
      const value=d[field.name];
      if(!field.value&&value&&[...field.options].some(o=>o.value===value)){
        field.value=value;field.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    if(!msg.value.includes(d.msg))msg.value=[msg.value.trim(),d.msg].filter(Boolean).join('\n\n');
    msg.dispatchEvent(new Event('input',{bubbles:true}));
    f.querySelector('[data-more]').open=true;
    msg.rows=8;msg.focus();msg.scrollIntoView({block:'center'});
    return true;
  }
  if(location.hash==='#hikari-draft'){
    try{
      const d=JSON.parse(sessionStorage.getItem(draftKey));sessionStorage.removeItem(draftKey);
      if(d&&Date.now()-d.time<300000)applyMemo(d);
    }catch{}
  }
  function transfer(stOverride){
    const state=stOverride||st;
    const d={kind:state.intent|| (state.kind==='guide'?'consult':state.kind),topic:state.topic,msg:state.memo,time:Date.now()};
    d.purpose=state.purpose||purpose;
    d.msg=inquiryMemo(d.msg);
    dl('hikari_step',{step:'handoff',topic:d.topic});
    if(!stOverride&&voiceNote?.value&&pop.querySelector('.hk-include')?.checked)d.msg+='\n\n'+voiceNote.value;
    if(document.querySelector('form[data-form="contact"]')){close();applyMemo(d);return}
    try{
      sessionStorage.setItem(draftKey,JSON.stringify(d));
      location.assign(R+'contact.html#hikari-draft');
    }catch{
      say('転記できないため、下のメモをコピーして<a href="'+R+'contact.html">お問い合わせフォーム</a>に貼り付けてください。');
      foot.innerHTML='<textarea readonly rows="5" aria-label="相談メモ"></textarea>';
      foot.firstChild.value=d.msg;foot.firstChild.select();
    }
  }
  const guides=[
    [/トナー|カートリッジ|消耗品/,'office','本体の型番・色・希望本数は分かりますか？','本体とカートリッジの品番を照合し、純正品指定と標準・大容量の違いを確認。急ぎなら在庫と納期から確認します。'],
    [/リコー|ricoh|キヤノン|キャノン|canon|富士フ|apeos|シャープ|sharp|複合機|コピー|印刷|スキャン|FAX|プリンタ/i,'office','月の白黒・カラー枚数と、A3やFAXの必要性は分かりますか？','A3やFAXを共有するならA3複合機、A4印刷中心なら小型機も比較。月額固定費＋白黒・カラー別の従量費＋保守費を、重複を除いて比べます。'],
    [/感染|侵害|流出|暗号化された|不正アクセスされた/,'ict','いま被害が続いていますか？ 詳細なログや個人情報は不要です。','被害が疑われる場合はフォームの返事を待たず、社内責任者と保守窓口へ至急連絡してください。証拠を消さず、社内の緊急対応手順を優先してください。'],
    [/セキュリティ|UTM|EDR|ウイルス|ランサム|バックアップ|標的型/i,'ict','拠点数・端末数と、現在の対策で分かるものはありますか？','入口のUTM、端末の検知・対応、メールの多要素認証を分けて点検。別系統のバックアップから実際に戻せるかも確認します。'],
    [/wi.?fi|無線|LAN|回線|ネットワーク|繋が|つなが/i,'ict','不調の場所・時間帯と、有線でも同じ症状かを教えてください。','有線も遅ければ回線とルーター、無線だけなら電波と同時接続数を確認。増設前に混雑時の測定と来客用Wi-Fiの分離を検討します。'],
    [/電話|フォン|内線/,'ict','同時通話数と外出時の電話対応を教えてください。','固定席中心ならビジネスフォン、外出が多ければスマホ内線も比較。番号継続・FAX・停電時の連絡手段を確認します。'],
    [/PC|パソコン|サーバ|移転/i,'ict','台数・利用ソフト・入れ替え希望時期を教えてください。','業務ソフトと周辺機器の互換性を先に確認し、1台で移行・復元を試してから部署ごとに切り替える案です。'],
    [/会議|電子黒板|サイネージ|看板|モニター/i,'place','設置場所と一番遠い席からの距離は分かりますか？','書き込みにはシャープ BIG PAD、複数拠点への案内配信にはe-Signage SXが候補。実際の資料で文字の読みやすさを確認します。'],
    [/POS|レジ|厨房|物流|搬送|工場/i,'field','どの作業で一番待ち時間が出ていますか？','店舗なら注文から会計、物流なら入荷から出荷を分解し、二重入力が多い工程でPOS連携やバーコード照合を試す案です。'],
    [/ホームページ|HP|サイト|集客/i,'web','増やしたいのは見積依頼、来店、採用応募のどれですか？','入口ページとフォーム到達・完了数を分けて確認し、目的別の事例と相談ボタンを1ページで試します。'],
    [/AI|自動化|議事録|転記/i,'ai','毎週繰り返している作業と所要時間を教えてください。','個人情報を除いた例で下書きを試し、人が確認する時間も含め、導入前後の時間と修正件数を比べます。']
  ];
  const aiCases=[
    [/受注|請求|経理|伝票|転記|帳票|注文書|FAX/i,'月の処理枚数と、いま転記している先は何ですか？','複合機から受信した注文書をAIで品番・数量・納期に分け、商品台帳と照合。読み取りに自信がない欄は人に戻し、承認後にCSVを出す小さなアプリから。匿名の10枚で誤りと確認時間を測ります。'],
    [/見積|営業|商談|新規開拓|テレアポ/,'新規接点づくりと、商談後のフォローのどちらに時間がかかりますか？','新規接点ならAIテレアポで意向を整理し、人に引き継ぐ案。既存商談ならGROWTH PLUS+の営業支援と、商談メモから提案・次回アクションを作る開発を比較。商談化率とフォロー漏れを測ります。'],
    [/採用|教育|研修|マニュアル|引継|引き継|ナレッジ|社内規程/,'誰にどんな質問が集中していますか？','社内ナレッジAIで承認済み手順書の該当箇所と版を表示。根拠がない質問は担当へ。まず1部署で頻出20問の正答と検索時間を確認します。'],
    [/問い合わせ|電話|受付|接客|ホームページ|集客/,'問い合わせの多い内容と、取りこぼしやすい時間帯はいつですか？','HP制作とAI受付を組み合わせ、FAQ回答から相談内容の整理、フォーム転記、担当への引き継ぎまで設計。価格や例外は人へ戻し、問い合わせ完了率と初動時間を測ります。'],
    [/工場|検査|製造|不良|点検/,'画像・検査表・日報のどれが残っていますか？','点検記録を検索できるアプリから始め、画像があれば不良候補の検出を別途検証。正常品と不良品で見逃しと過検出を数え、合否は人が決めます。'],
    [/飲食|食品|在庫|小売|発注|廃棄|需要/,'店舗別の日々の販売数と欠品・廃棄の記録はありますか？','POSの販売実績と曜日・天候から仕込み量や発注数を提案。1店舗の主力商品で従来の予測と比較し、欠品と廃棄の両方を確認。発注は人が承認します。'],
    [/議事録|会議|日報|建設|介護/,'記録の後にどんな報告や転記が必要ですか？','同意を得た音声から決定事項・担当・期限を抽出し、既存の報告様式に下書きする案。聞き取れない箇所は空欄にして確認し、修正時間と漏れを比べます。'],
    [/.*/,'業種と、毎週手作業で繰り返している業務を一つ教えてください。','中小企業なら、まず1業務で既製AIの下書きと個別開発を比較。社内台帳の照合や承認が必要なら、閲覧権限・操作履歴付きの試作を提案します。月の件数×確認を含む短縮分÷60が月間の削減時間です。']
  ];
  function workload(input){
    const text=input.normalize('NFKC').replace(/(\d),(?=\d{3})/g,'$1');
    const counts=[...text.matchAll(/月(?:間|に|あたり)?約?\s*(\d+)\s*(?:件|枚)/g)];
    const times=[...text.matchAll(/(?:1件|1枚)(?:あたり|につき|に|当たり)?約?\s*(\d+(?:\.\d+)?)\s*分/g)];
    if(counts.length!==1||times.length!==1||/削減|短縮|目標|変更|訂正|以内|以下|以上|[〜～~]/.test(text))return '';
    const n=Number(counts[0][1]),m=Number(times[0][1]);
    if(!n||!m||!Number.isFinite(n*m)||counts[0][0].slice(-1)!==times[0][0][1])return '';
    return ' 月'+n+'件分'.replace('件',counts[0][0].slice(-1))+' × '+m+'分で、現状の作業時間は月約'+(n*m/60).toLocaleString('ja-JP',{maximumFractionDigits:2})+'時間です。試作後は確認・手直しを含めて測りましょう。';
  }
  const routes=[
    [['注文','注文端末で品切れ表示と復唱確認を試し、聞き直し回数を比較しましょう。'],['厨房','厨房ごとに伝票を振り分け、追加・取消が調理前に伝わるかテストしましょう。'],['会計','分割会計と席移動を実機で行い、会計のやり直し件数を比べましょう。']],
    [['商品入力','まず売れ筋を最初の画面に集めます。現行レジで配置を直した場合と、新しいPOSで同じ商品を入力した場合の秒数を比較しましょう。'],['決済','今のレジのまま決済端末を連携する案と、セミセルフ化を比較しましょう。会計時間と締め作業の差が判断材料です。']],
    [['純正品指定','まず本体型番と今のカートリッジ番号を照合します。純正品に絞り、希望本数・送料込み総額・納期を確認しましょう。']],
    [['枚数は未確認','まず直近の請求書で白黒とカラーの枚数、基本料金、保守範囲を確認しましょう。本体を替える前に、印刷設定を変えた場合の差額も比較できます。']],
    [['特定の部屋','同じ端末を部屋の入口と奥で比較します。壁や棚の影響を切り分け、配置変更で改善しなければ中継機器の追加を検討します。'],['有線も遅い','無線機器の購入は保留し、有線の速度を朝と混雑時に比較して回線側と社内設備のどちらが混み合うか確認しましょう。']],
    [['端末','管理対象の台数と更新状況を棚卸しし、検知後に誰が対応するかまで含めて端末監視サービスを比較します。'],['データ復旧','何時間で業務を再開したいか決め、バックアップからテスト環境に戻す時間と比較します。']],
    [['使用量','前年同月の使用量を営業日数で割り、営業時間と空調の運転時間を比べてみましょう。'],['契約単価','使用量を同じにして料金明細を比較し、契約見直しと設備更新の効果を分けて試算します。']],
    [['商談化','面談につながった初回質問を共通化し、問合せから面談に進んだ割合を比べます。'],['見積後','見積を出す際に次回連絡日と先方の検討事項を記録。期限超過件数を毎週確認しましょう。']]
  ];
  function propose(){
    const urgent=guides[2][0].test(st.msg);
    const row=!urgent&&playbook.find(r=>r[2].test(st.msg));
    const ai=/AI|ＡＩ|自動化|アプリ開発|生成系|DX|転記|需要予測/i.test(st.msg)&&!urgent;
    const match=ai?[null,'ai',aiCases.find(c=>c[0].test(st.msg))[1],'']:row?row.slice(2):guides[2][0].test(st.msg)?guides[2]:guides.find(g=>g[0].test(st.msg));
    const [,topic,q,plan]=match||[null,st.topic||'other','いつまでに、どんな状態にしたいですか？','現状を活かす案と入れ替える案で、初期費用・運用負担・切替時期を比較する相談として整理します。'];
    st.topic=topic;
    dl('hikari_step',{step:'diagnosis',topic});
    if(urgent){present('緊急対応を優先');return}
    if(ai&&workload(st.msg)){present('入力内容から試算');return}
    const options=ai?[]:routes[playbook.indexOf(row)]||[];
    say(q);
    free('自由に入力できます',present,[...options.map(r=>r[0]),'まだ不明']);
    function present(detail){
      const text=st.msg+' '+detail;
      if(!urgent&&guides[2][0].test(detail)){st.msg=text;st.intent=null;return propose()}
      let proposal=ai?aiCases.find(c=>c[0].test(text))[2]:plan;
      const specific=!ai&&!urgent&&playbook.find(r=>r[3]===topic&&r[2].test(text));
      if(specific)proposal=specific[5];
      const route=!ai&&routes[playbook.indexOf(specific)]?.find(([label])=>detail.split('\n')[0]===label);
      if(route)proposal=route[1];
      if(ai)proposal+=workload(text);
      if(specific===playbook[1]&&/パン屋|ベーカリー/.test(text))proposal+=' パン屋さんなら、バーコードのないパンを写真で選ぶ操作と、セット値引きの訂正をデモ項目にしましょう。';
      if(specific&&!ai)say('<a target="_blank" rel="noopener" href="'+R+specific[6]+'">'+specific[1]+'の関連ページ ↗</a>');
      if(ai)say('<a href="'+R+'ai-dev.html" target="_blank" rel="noopener">メディアブレインのAI活用・アプリ開発を見る</a>');
      if(topic==='office'&&match===guides[1]){
        const brands=[[/シャープ|sharp/i,'シャープはCOCORO OFFICEとの連携'],[/キヤノン|キャノン|canon/i,'キヤノンはimageFORCEの給紙・仕上げ構成'],[/リコー|ricoh/i,'リコーはIM Cシリーズのスキャン先設定'],[/富士フ|apeos/i,'富士フイルムBIはApeosのスキャンオート対応']];
        const named=brands.filter(b=>b[0].test(text));
        if(named.length)proposal+=' '+named.map(b=>b[1]).join('、')+'を機種別に確認します。';
        if(/スキャン|OCR|電子化/i.test(text))proposal+=' 両面原稿を使い、検索可能なPDFと保存先の権限を実機で試す案です。';
      }
      st.memo='【ご相談】'+st.msg+'\n【条件】'+detail+'\n【ヒカリの提案候補・要確認】'+proposal;
      say('<b>'+(urgent?'先に必要な対応':'ヒカリからのご提案')+'</b><br>'+esc(proposal)+'<br><small>価格・納期は要確認です。転記だけでは送信されません。'+(open_()?'':'担当者の返信は翌営業日以降です。')+'</small>');
      choices([['form','フォームに転記して確認'],...(!urgent&&!st.intent?[['quote','この条件で見積相談']]:[]),['add','条件を追加'],['again','別の相談']],k=>{
        if(k==='quote'){st.intent='quote';return transfer()}
        if(k==='form')return transfer();
        if(k==='again')return menu();
        free('追加したい条件',v=>present(detail+'\n'+v));
      },false);
      foot.querySelector('.hk-ch').classList.add('hk-result');
      requestAnimationFrame(()=>log.lastElementChild?.scrollIntoView({block:'start'}));
    }
  }
  const step3=()=>{say(ASK[st.kind]||'どんなことでお困りですか？ 例「リコーの複合機で紙の請求書を電子化したい」。個人情報やパスワードは入力しないでください。');foot.innerHTML='<form class="hk-f1"><textarea rows="3" maxlength="2000" placeholder="入力してください"></textarea><button class="btn">次へ</button></form>';
    const f=foot.querySelector('form'),ta=f.querySelector('textarea');ta.value=st.msg||'';ta.focus();
    f.addEventListener('submit',e=>{e.preventDefault();const v=ta.value.trim();if(!v&&!OPT[st.kind]){ta.focus();return}st.msg=v;say(v?esc(v).replace(/\n/g,'<br>'):'（特になし）',true);if(st.kind==='guide')return propose();if(st.kind==='recruit')return step4();st.memo=v||st.topicLabel;choices([['form','フォームに転記して確認'],['chat','このまま連絡先を入力']],k=>k==='form'?transfer():step4(),true)})};
  // 連絡先: 資料=会社名・氏名・メール必須 / 返事が要る用件=会社名・氏名・電話・メール必須 / 採用=氏名・電話・メール必須
  const step4=()=>{const rc=st.kind==='recruit',talk=rc&&st.role==='talk',docs=st.kind==='docs';
    say(docs?'ありがとうございます。資料をお送りいたしますので、ご連絡先をお聞かせください。':rc?'ありがとうございます。採用担当よりご連絡いたしますので、ご連絡先をお聞かせください。':'ありがとうございます。担当者よりご連絡いたしますので、ご連絡先をお聞かせください。');
    foot.innerHTML='<form class="hk-f2">'+(rc?'':'<input name="company" required maxlength="200" placeholder="会社名・団体名（必須）" autocomplete="organization">')+'<input name="name" required maxlength="100" placeholder="お名前（必須）" autocomplete="name"><input name="email" type="email" required maxlength="200" placeholder="メールアドレス（必須）" autocomplete="email"><input name="tel" type="tel" maxlength="30"'+(docs?' placeholder="電話番号（任意）"':' required placeholder="電話番号（必須）"')+' autocomplete="tel"><input name="website" class="hk-hp" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="hk-ag"><input type="checkbox" name="agree" value="1" required> <a href="'+R+'privacy.html" target="_blank" rel="noopener">個人情報の取り扱い</a>に同意する</label><button class="btn">送信する</button><p class="hk-er" role="alert"></p></form>';
    const f=foot.querySelector('form');if(rc)f.querySelector('button').textContent=talk?'採用担当に相談を送る':'求人に応募する';f.querySelector('input').focus();dl('form_start',{form:'hikari'});
    f.addEventListener('submit',async e=>{e.preventDefault();const b=f.querySelector('button'),er=f.querySelector('.hk-er');er.textContent='';b.disabled=true;
      const fd=new FormData(f);fd.set('chat','1');fd.set('ts',String(t0));
      if(rc){fd.set('type','entry');fd.set('kind',st.role)}else{fd.set('type','contact');fd.set('kind',st.kind==='etc'?'other':st.kind);fd.set('topic',st.topic)}
      fd.set('msg','【ヒカリ（HP上のチャット）からの'+(talk?'採用相談':rc?'採用応募':'お問い合わせ')+'】\n'+(rc?'区分: ':'分野: ')+st.topicLabel+'\n内容: '+(st.msg||'（なし）')+'\n入口ページ: '+location.pathname);
      if(!rc)fd.set('msg',inquiryMemo(fd.get('msg')));
      try{const r=await fetch(R+'send.php',{method:'POST',body:fd});if(!r.ok)throw 0;
        dl('form_submit',{form:'hikari',kind:st.kind,topic:st.topic||st.role});foot.innerHTML='';
        if(!rc&&window.MA?.identify){try{window.MA.identify({email:fd.get('email')||'',name:fd.get('name')||'',company:fd.get('company')||'',tel:fd.get('tel')||'',form:'hikari-'+purpose})}catch(_){}}
        say('確かにお受けいたしました。お問い合わせいただき、誠にありがとうございます。<br>'+(st.kind==='recruit'?'採用担当':'担当者')+'より、メールまたはお電話にてご連絡いたします。<br>お急ぎの場合は、お電話 <a href="tel:055-268-2960">055-268-2960</a>（平日9:30〜18:00）でも承っております。今後ともメディアブレインをよろしくお願いいたします。')}
      catch(_){b.disabled=false;er.textContent='送信できませんでした。お手数ですが、もう一度お試しいただくか、お問い合わせページからお送りください。';dl('form_error',{form:'hikari'})}})};
  const build=()=>{pop=document.createElement('div');pop.className='hk-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','AIコンシェルジュ ヒカリ');
    pop.innerHTML='<div class="hk-pop-h"><img class="hk-mk" src="'+MARK+'" alt="MB"><b><span class="hk-en">MEDIA BRAIN</span>AIコンシェルジュ ヒカリ<small>お問い合わせ窓口・平日 9:30〜18:00</small></b><img class="hk-fc" src="'+FACE+'" alt=""><button type="button" class="hk-pop-x" aria-label="閉じる">×</button></div><div class="hk-log" aria-live="polite"></div><div class="hk-foot"></div><p class="hk-pop-f"><img src="'+MARK+'" alt="">Media Brain Inc.　<a href="tel:055-268-2960">055-268-2960</a></p>';
    document.body.appendChild(pop);voiceUI();log=pop.querySelector('.hk-log');foot=pop.querySelector('.hk-foot');
    foot.insertAdjacentHTML('afterend','<form class="hk-compose"><label hidden><input class="hk-include" type="checkbox"> 音声メモも転記する</label><textarea rows="3" maxlength="2000" required aria-label="自由相談" placeholder="ご相談を入力してください"></textarea><button class="btn">相談する</button></form>');
    const compose=pop.querySelector('.hk-compose');
    compose.onsubmit=e=>{
      e.preventDefault();
      const field=compose.querySelector('textarea'),v=field.value.trim();
      if(!v)return;
      say(esc(v),true);field.value='';beginConsult(v);
    };
    const include=compose.querySelector('label');
    include.className='hk-opt-in';foot.before(include);
    new MutationObserver(()=>{include.hidden=!voiceNote.value}).observe(voiceNote,{attributes:true,attributeFilter:['hidden']});
    pop.querySelector('.hk-pop-x').addEventListener('click',close);
    pop.addEventListener('keydown',e=>{if(/^[1-9]$/.test(e.key)&&!/INPUT|TEXTAREA/.test(e.target.tagName)){const b=foot.querySelectorAll('.hk-ch button')[+e.key-1];if(b){e.preventDefault();b.click()}}});addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.classList.contains('on'))close()});step1()};
  let liveSession=null,voicePanel,voiceNote,scriptReady,checkAvailability;
  function silenceGuard(expire){
    let timer;
    const speakers=new Set();
    function reset(){clearTimeout(timer);if(!speakers.size)timer=setTimeout(expire,20000)}
    reset();
    return {speaking:()=>speakers.size>0,stop(){clearTimeout(timer)},event(type,role){
      const who=role==='user'?'user':'hikari';
      if(type==='conversation.started_speaking')speakers.add(who);
      else if(type==='conversation.stopped_speaking')speakers.delete(who);
      else if(type!=='conversation.utterance')return;
      reset();
    }};
  }
  const headers={'X-Hikari':'consult'};
  const endCall=id=>fetch('/hikari-call.php?end',{method:'POST',headers,body:id,keepalive:true}).catch(()=>{});
  function stopVoice(){
    voicePanel.querySelector('.hk-purpose').disabled=false;
    const s=liveSession;liveSession=null;
    if(!s)return;
    s.guard?.stop();s.cancelReveal?.();voicePanel.querySelector('.hk-scene').classList.remove('hk-playing');clearTimeout(s.deadline);clearTimeout(s.warn);clearTimeout(s.extend);clearTimeout(s.speak);
    s.mic?.getTracks().forEach(t=>t.stop());
    if(s.id)endCall(s.id);
    if(s.call)s.call.destroy().catch(()=>{});
    const v=voicePanel.querySelector('video');v.srcObject=null;v.hidden=true;
  }
  function script(){
    if(window.Daily)return Promise.resolve();
    if(!scriptReady)scriptReady=new Promise((ok,no)=>{
      const el=document.createElement('script');
      el.src='https://unpkg.com/@daily-co/daily-js@0.96.0/dist/daily.js';
      el.onload=ok;el.onerror=()=>{scriptReady=null;no(Error())};document.head.append(el);
    });
    return scriptReady;
  }
  // Leave the still visible until a real remote frame has been presented.
  function revealVideo(s,v,onReady){
    s.cancelReveal?.();
    let frame,stopped=false;
    const native=typeof v.requestVideoFrameCallback==='function';
    function ready(){
      if(stopped||s!==liveSession)return;
      if(!v.videoWidth||!v.videoHeight||v.readyState<2||v.paused){schedule();return}
      v.parentElement.classList.add('hk-playing');
      onReady();
    }
    function schedule(){
      frame=native?v.requestVideoFrameCallback(ready):requestAnimationFrame(ready);
    }
    s.cancelReveal=()=>{
      stopped=true;
      if(native)v.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
    };
    schedule();
  }
  function voiceDraft(turns){
    const users=turns.filter(t=>t.user).map(t=>t.text);
    if(!users.length)return '';
    const advice=turns.filter(t=>!t.user).slice(-2).map(t=>t.text);
    const details=[...new Set(users.filter(t=>/枚|本|台|件|名|拠点|月|週|希望|まで|型番|万円|Excel|エクセル/i.test(t)))];
    const purpose=users.filter(t=>!details.includes(t));
    return (purpose.length?'【お客様のご相談】\n'+purpose.join('\n'):'')+
      (details.length?'\n【現状・ご希望の条件】\n'+details.join('\n'):'')+
      (advice.length?'\n【ヒカリのご案内・要確認】\n'+advice.join('\n'):'');
  }
  function voiceUI(){
    pop.insertAdjacentHTML('afterbegin','<section class="hk-voice"><div class="hk-scene"><img class="hk-brand" src="'+R+'assets/logo.png" alt="mediaBRAIN"><img class="hk-still" src="'+FACE+'" alt="ヒカリ"><video hidden playsinline autoplay></video><button type="button" aria-label="音声相談を閉じる">×</button></div><div class="hk-controls"><b>AIコンシェルジュ　ヒカリ</b><small role="status"></small><button type="button" class="btn">マイクで相談を始める</button><button type="button" hidden>会話をフォームに転記</button><button type="button">テキストに切り替える</button></div></section>');
    voicePanel=pop.querySelector('.hk-voice');
    const [x,start,draft,toggle]=voicePanel.querySelectorAll('button'),msg=voicePanel.querySelector('small'),v=voicePanel.querySelector('video');
    const ready='音声をTavusに送信します。カメラ不要・時間制限あり。個人情報や機密情報は話さないでください。';
    const begin=start.textContent;
    let previewEnabled=false;
    msg.textContent=ready;x.onclick=close;
    function textMode(){
      stopVoice();pop.classList.remove('speaking-mode');start.textContent=begin;msg.textContent=ready;
      if(voiceNote)voiceNote.hidden=!voiceNote.value;
    }
    toggle.onclick=()=>{textMode();checkAvailability(false)};
    pop.querySelector('.hk-pop-h').insertAdjacentHTML('afterend','<div class="hk-resume"><button type="button">音声で相談</button><button type="button" hidden>会話をフォームに転記</button></div>');
    const [resume,memo]=pop.querySelectorAll('.hk-resume button');
    const notice=document.createElement('small');
    pop.querySelector('.hk-resume').prepend(notice);
    const picker=document.createElement('select');
    picker.className='hk-purpose';picker.setAttribute('aria-label','ご相談の種類');
    for(const [key,label] of Object.entries(purposes))picker.add(new Option(label,key));
    const other=picker.cloneNode(true);
    start.before(picker);pop.querySelector('.hk-resume').after(other);
    const desksNav=document.createElement('div');
    desksNav.className='hk-desks';
    for(const [key,label] of [['recruit','求人応募・採用相談'],['general','その他のお問い合わせ']]){
      const btn=document.createElement('button');btn.type='button';btn.textContent=label;
      btn.onclick=()=>{if(!liveSession){textMode();desk(key)}};
      desksNav.append(btn);
    }
    toggle.after(desksNav);
    picker.onchange=other.onchange=e=>{
      if(liveSession)return;
      purpose=picker.value=other.value=e.target.value;
      if(purpose==='recruit'||purpose==='general'){textMode();desk(purpose);return}
      if(purpose==='pitch'){
        textMode();resume.hidden=true;notice.textContent='営業のご提案は文字で承ります。';
        say('ご提案の商品・サービス、対象、費用、ご希望の連絡方法をお書きください。');
        free('ご提案内容を入力',v=>choices([['handoff','ご提案をフォームに転記']],()=>transfer({kind:'other',topic:'other',memo:v}),false));
      }else{
        if(!pop.classList.contains('speaking-mode')){notice.textContent='';menu();checkAvailability(false)}
      }
    };
    const availability=async()=>{
      const r=await fetch('/hikari-call.php?status'+(location.hash==='#hikari-preview'?'&preview':''),{method:'POST',headers,signal:AbortSignal.timeout(15000)});
      if(!r.ok)throw Error();
      return r.json();
    };
    let version=0;
    checkAvailability=async(initial)=>{
      const ticket=++version;
      if(initial){start.disabled=true;msg.textContent='音声の空き状況を確認中…';notice.textContent=''}
      resume.hidden=true;
      const limit=await availability().catch(()=>null);
      if(ticket!==version||liveSession)return;
      previewEnabled=Boolean(limit?.registered&&location.hash==='#hikari-preview');
      if(location.hash==='#hikari-preview'&&limit&&!limit.registered){
        textMode();notice.innerHTML='<a href="#hikari-owner">このブラウザを登録して映像を確認する</a>';
        notice.firstChild.onclick=()=>{previewPending=true};return;
      }
      start.disabled=false;
      if(textOnly(purpose)){textMode();notice.textContent=purpose==='pitch'?'営業のご提案は文字で承ります。':'';return}
      if(previewEnabled){
        const usage='本日、通常枠の確保 '+limit.reserved+'分／'+limit.day+'分。全予約 '+limit.bookings+'回（テスト含む）。専用テスト残り '+limit.previewLeft+'分。';
        if(!limit.available){textMode();notice.textContent=usage+(limit.reason==='access'?' 本日の登録端末枠が上限です。':' テスト枠を使い切りました。');return}
        resume.hidden=false;
        msg.textContent=usage+' 1回2分、無言20秒で終了。マイク音声はTavusに送信します。';
        return;
      }
      if(!limit?.available){
        const why={month:'今月の全体枠',day:'本日の全体枠',access:limit?.registered?'本日の登録端末枠':'本日の回線別枠'};
        textMode();notice.textContent=limit?(why[limit.reason]||'音声の利用枠')+'が上限に達しました。文字でご相談ください。':'現在は文字でご相談いただけます。';
      }else{
        resume.hidden=false;
        msg.textContent=limit.minutes+'分'+(limit.extra?'（会話中は一度だけ＋3分）':'')+'。20秒間会話がないと文字相談に切り替わります。音声はTavusに送信します。';
      }
    };
    resume.onclick=()=>{pop.classList.add('speaking-mode');checkAvailability(true)};
    voiceNote=document.createElement('textarea');voiceNote.hidden=true;voiceNote.readOnly=true;
    voiceNote.setAttribute('aria-label','音声相談メモ');voiceNote.rows=3;
    pop.querySelector('.hk-resume').after(voiceNote);
    const turns=[];
    draft.onclick=memo.onclick=()=>{
      const summary=voiceDraft(turns);if(!summary)return;
      const user=turns.filter(t=>t.user).map(t=>t.text).join(' ');
      const dest=deskFor(user);
      if(dest){textMode();return desk(dest,user)}
      const topic=guides[2][0].test(user)?'ict':/AI|ＡＩ|自動化|アプリ開発|生成系|DX|転記|需要予測|エーアイ/i.test(user)?'ai':guides.find(g=>g[0].test(user))?.[1]||'other';
      const kind=/見積/.test(user)?'quote':/資料請求/.test(user)?'docs':'consult';
      textMode();transfer({kind,topic,memo:summary});
    };
    start.onclick=async()=>{
      if(liveSession){textMode();checkAvailability(false);return}
      if(textOnly(purpose)){textMode();return}
      picker.disabled=true;
      const s=liveSession={};start.textContent='音声相談を終了';msg.textContent='マイクと接続を確認中…';
      const fallback=reason=>{
        if(s!==liveSession)return;
        textMode();notice.textContent=reason;checkAvailability(false);
      };
      const idle=()=>fallback('20秒経過したため音声を終了しました。');
      s.guard=silenceGuard(idle);
      if(previewEnabled)s.guard.stop();
      try{
        const limit=await availability();
        if(!limit.available||s!==liveSession)throw Error();
        s.preview=Boolean(limit.registered&&previewEnabled);
        if(previewEnabled&&!s.preview)throw Error();
        const input=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true}});
        if(s!==liveSession){input.getTracks().forEach(t=>t.stop());return}
        s.mic=input;
        await script();
        if(s!==liveSession)return;
        if(!window.Daily?.createCallObject)throw Error();
        const response=await fetch('/hikari-call.php'+(s.preview?'?preview':''),{method:'POST',headers:{...headers,'X-Hikari-Purpose':purpose}});
        if(!response.ok)throw Error();
        const info=await response.json();
        if(!info.id||!info.token||!/^https:\/\/[\w-]+\.daily\.co\//.test(info.url))throw Error();
        if(s!==liveSession){endCall(info.id);return}
        s.id=info.id;
        const base=info.minutes||limit.minutes,extra=info.extra||0;
        const until=sec=>Math.max(0,(sec-(info.elapsed||0))*1000);
        const total=(base+extra)*60;
        const finishChat=()=>fallback('続きはチャットからお願いします。ご相談メモを引き継ぎました。');
        s.deadline=setTimeout(finishChat,until(total));
        if(extra)s.extend=setTimeout(()=>{
          if(s!==liveSession)return;
          if(!s.customer)return finishChat();
          msg.textContent='お話が続いているので、あと3分延長しました。';
        },until(base*60));
        const call=s.call=window.Daily.createCallObject({audioSource:input.getAudioTracks()[0],videoSource:false});
        s.warn=setTimeout(()=>{
          if(s!==liveSession)return;
          const line='まもなく音声相談が終了します。続きはチャットからお願いします。';
          msg.textContent=line;
          const latest=Date.now()+22000;
          function announce(){
            if(s!==liveSession||Date.now()>latest)return;
            if(s.guard.speaking()){s.speak=setTimeout(announce,500);return}
            try{Promise.resolve(call.sendAppMessage({message_type:'conversation',conversation_id:s.id,event_type:'conversation.respond',properties:{text:'次の案内だけを一度読み上げてください。'+line}},'*')).catch(()=>{})}catch{}
          }
          announce();
        },until(total-30));
        const media=new MediaStream();v.srcObject=media;
        call.on('track-started',({track,participant})=>{
          if(s!==liveSession||!participant||participant.local||!track)return;
          media.getTracks().filter(t=>t.kind===track.kind).forEach(t=>media.removeTrack(t));
          media.addTrack(track);if(track.kind==='video'){
            v.hidden=false;
            revealVideo(s,v,()=>{
              if(s.preview&&!s.started){s.started=true;s.guard=silenceGuard(idle)}
            });
          }
          v.play().catch(()=>{msg.textContent='映像をタップして音声を再生してください。'});
        });
        v.onclick=()=>v.play();
        call.on('app-message',({data})=>{
          const p=data?.properties;
          if(s===liveSession&&['user','pal','replica'].includes(p?.role)){
            if(p.role==='user'&&(data.event_type==='conversation.started_speaking'||p.speech))s.customer=true;
            s.guard.event(data.event_type,p.role);
          }
          if(s!==liveSession||data?.event_type!=='conversation.utterance'||p?.final===false||!p?.speech||!['pal','user','replica'].includes(p.role))return;
          const user=p.role==='user',text=String(p.speech).trim();
          if(!text||(turns.at(-1)?.text===text&&turns.at(-1)?.user===user))return;
          if(user||turns.length)turns.push({user,text});
          voiceNote.value=voiceDraft(turns);draft.hidden=memo.hidden=!voiceNote.value;
        });
        const finish=()=>fallback('通話が終了しました。');
        call.on('left-meeting',finish);call.on('error',finish);
        await call.join({url:info.url,token:info.token,userName:'HP相談者'});
        if(s===liveSession)msg.textContent=base+'分'+(extra?'（会話中は一度だけ＋3分）':'')+'です。転記後に内容を編集できます。';
      }catch(err){
        if(s!==liveSession)return;
        fallback(err.name==='NotAllowedError'?'マイクの許可が必要です。':'音声に接続できませんでした。');
      }
    };
    addEventListener('pagehide',stopVoice);
    pop.classList.add('speaking-mode');
  }

  const open=a=>{if(!pop)build();else{pop.classList.add('speaking-mode');voicePanel.querySelector('.btn').textContent='マイクで相談を始める';voicePanel.querySelector('small').textContent='音声をTavusに送信します。カメラ不要・時間制限あり。個人情報や機密情報は話さないでください。'}pop.classList.add('on');document.documentElement.classList.add('hk-open');last=a;hideTip();try{sessionStorage.setItem('hkTip','1')}catch(e){}};
  function close(){stopVoice();pop.classList.remove('on');document.documentElement.classList.remove('hk-open');if(last)last.focus()}
  links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();open(a);checkAvailability(true)}));
  let previewPending=false;
  ownerDialog();
  addEventListener('hashchange',ownerDialog);
  function ownerDialog(){
    if(location.hash!=='#hikari-owner')return;
    const existing=document.querySelector('.hk-register');
    if(existing?.open)return;
    existing?.remove();
    const box=document.createElement('dialog');
    box.className='hk-register';
    box.innerHTML='<form><b>ヒカリ｜管理ブラウザ登録</b><p>確認済みのブラウザは90日間有効です。直近3ブラウザで1日20回を共有します。各ブラウザで別々にコードを取得してください。</p><input type="email" required autocomplete="email" aria-label="登録メールアドレス" placeholder="登録メールアドレス"><input inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{8}" maxlength="8" aria-label="確認コード" placeholder="確認コード 8桁"><button class="btn">このブラウザを登録</button><button type="button">コードを再送する</button><small role="status"></small><button type="button">閉じる</button></form>';
    document.body.append(box);
    const [email,code]=box.querySelectorAll('input'),[verify,resend,quit]=box.querySelectorAll('button'),status=box.querySelector('small');
    quit.onclick=()=>box.close();
    async function register(retry){
      if(!email.reportValidity())return;
      if(!retry&&!code.value){code.focus();return}
      verify.disabled=resend.disabled=true;
      try{
        const r=await fetch('/hikari-call.php?register',{method:'POST',headers,body:JSON.stringify({email:email.value.trim(),code:retry?undefined:code.value})});
        if(!r.ok)throw Error();
        if(retry){status.textContent='登録先が一致するとメールが届きます。再送は2分間隔です。';return}
        const check=await fetch('/hikari-call.php?status',{method:'POST',headers});
        if(!(await check.json()).registered)throw Error();
        box.querySelector('form').replaceChildren('登録しました。1日20回まで。HP全体の時間上限も適用されます。',quit);
        quit.onclick=()=>{box.close();if(previewPending){previewPending=false;location.hash='hikari-preview'}else links[0].click()};
      }catch{status.textContent='登録できませんでした。メールアドレスとコードの有効期限（15分）をご確認ください。'}
      finally{verify.disabled=resend.disabled=false}
    }
    resend.onclick=()=>register(true);
    box.querySelector('form').onsubmit=e=>{e.preventDefault();register(false)};
    box.showModal();
  }
  // 右下ボタンの吹き出し（1回の訪問で1度だけ、30秒たってから出す）
  const fab=document.querySelector('.hk-fab');let tip;
  function hideTip(){if(tip){tip.remove();tip=null}}
  function previewLink(){
    if(location.hash==='#hikari-preview'&&!liveSession)links[0].click();
  }
  addEventListener('hashchange',previewLink);
  previewLink();
  if(fab){fab.insertAdjacentHTML('afterbegin','<img src="'+FACE+'" alt="">');let seen=false;try{seen=!!sessionStorage.getItem('hkTip')}catch(e){}
    if(!seen)setTimeout(()=>{if(pop&&pop.classList.contains('on'))return;tip=document.createElement('button');tip.type='button';tip.className='hk-tip'+(fab.classList.contains('hk-up')?' hk-up':'');
      tip.innerHTML='いらっしゃいませ。お見積り・資料のご請求・ちょっとしたご質問は、ヒカリが承ります<span aria-hidden="true">×</span>';
      tip.addEventListener('click',e=>{if(e.target.tagName==='SPAN'){hideTip();try{sessionStorage.setItem('hkTip','1')}catch(_){}}else open(fab)});
      document.body.appendChild(tip)},30000)}
})();

// 2026-12-23 黒田さん指示: サイト全体で、カードのサムネ（写真）を押したらそのカードのリンクへ飛ぶ
(()=>{
  const CARDS='.gp-cd,.grp-k,.grp-f-b,.grp-f-l,.shp-m,.kz-b,.cr-exec,.bkh-g,.ns-role-c,.card,.lp-sc,.spx-c,article';
  const SKIP='a,button,label,header,footer,nav,.post,.sl-post,.sx-art,.ms-art,.lp-hero';
  const go=(img)=>{
    if(img.closest(SKIP)) return null;
    const card=img.closest(CARDS); if(!card) return null;
    const links=[...card.querySelectorAll('a[href]')].filter(a=>!/^#/.test(a.getAttribute('href'))&&!a.classList.contains('gp-tag'));
    return links.length&&links.length<=4?links[0]:null;
  };
  document.querySelectorAll('img').forEach(img=>{
    const a=go(img); if(!a) return;
    img.style.cursor='pointer'; img.setAttribute('role','link'); img.setAttribute('tabindex','0');
    if(!img.alt) img.setAttribute('aria-label',(a.textContent||'').trim().slice(0,40)||'リンク');
    const open=(e)=>{ if(a.target==='_blank'||e.ctrlKey||e.metaKey) window.open(a.href,'_blank','noopener'); else location.href=a.href; };
    img.addEventListener('click',open);
    img.addEventListener('keydown',e=>{if(e.key==='Enter')open(e)});
  });
})();

// 最上部へ戻るボタン（少しスクロールしたら左下に出す）
(function(){
  const b=document.createElement("button");b.type="button";b.className="to-top";b.setAttribute("aria-label","ページの最上部へ");b.innerHTML="<span aria-hidden=\"true\">↑</span>TOP";
  b.addEventListener("click",()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));
  document.body.appendChild(b);
  const f=()=>b.classList.toggle("on",scrollY>600);addEventListener("scroll",f,{passive:true});f();
})();
