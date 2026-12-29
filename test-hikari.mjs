import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('app.js',import.meta.url),'utf8');
const cut=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const deskFor=new Function(cut('function deskFor(', 'const desks=')+';return deskFor')();
for(const intent of ['apply','talk','visit']){
  const st={kind:'recruit'},R='';
  let list,select,next;
  const choices=(rows,fn)=>{list=rows.map(r=>r[0]);select=fn};
  const step2=new Function('st','R','choices','step3','step4','free','foot',
    'const setPurpose=()=>{},say=()=>{};'+cut('const ROLES=', 'const ASK=')+cut('const step2=', 'const draftKey=')+';return step2')(
    st,R,choices,()=>next='apply',()=>next='talk',(_,fn)=>fn('質問'),{querySelector:()=>({})});
  step2();assert.deepEqual(list,['apply','talk','visit']);select(intent);
  if(intent==='apply'){assert.deepEqual(list,['new','mid','intern']);select('mid','中途')}
  assert.equal(st.role,intent==='apply'?'mid':'talk');
  assert.equal(next,intent==='apply'?'apply':'talk');
}
for(const msg of ['新卒の採用はありますか','中途採用','会社見学を希望','インターン希望'])assert.equal(deskFor(msg),'recruit');
for(const msg of ['取材の依頼','講演依頼','卸取引について'])assert.equal(deskFor(msg),'general');
for(const msg of ['採用サイトの制作','採用管理をAI化','複合機の見積依頼'])assert.equal(deskFor(msg),'');
const memo=new Function(cut('function voiceDraft(','function voiceUI(')+';return voiceDraft')();
assert.equal(memo([{user:false,text:'こんにちは'}]),'');
const sample=memo([{user:true,text:'受注をAIで自動化したい'},{user:true,text:'月500枚、Excelに入力'},{user:false,text:'CSV連携を試しましょう'}]);
for(const field of ['受注','月500枚','CSV連携'])assert.ok(sample.includes(field));
const field=value=>({value,options:[{value:'consult'},{value:'ai'}],dispatchEvent(){},focus(){},scrollIntoView(){}});
const elements={kind:field(''),topic:field(''),msg:field('以前の入力')};
for(const name of Object.keys(elements))elements[name].name=name;
const apply=new Function('document',cut('function applyMemo(','if(location.hash===\'#hikari-draft\'')+';return applyMemo')({querySelector:()=>({elements,querySelector:()=>({})})});
for(let i=0;i<2;i++)apply({msg:sample,kind:'consult',topic:'ai'});
assert.equal(elements.kind.value,'consult');
assert.equal(elements.topic.value,'ai');
assert.equal(elements.msg.value,'以前の入力\n\n'+sample);
console.log('Hikari: voice memo, prefill, repeat transfer OK');

const consult=new Function(
  cut('const playbook=', 'const menu=')+cut('const guides=', 'const step3=')+
  `let st={},R='',follow,action,result,aiOk=false;const AI_URL='',FAQ=[],near=()=>0,hello=()=>'';
  const foot={querySelector:()=>({classList:{add(){}}})},requestAnimationFrame=()=>{},open_=()=>true;
  const dl=()=>{},say=()=>{},esc=s=>s,free=(_,cb)=>follow=cb,choices=(_,cb)=>action=cb,transfer=()=>result=st;
  return {playbook,starters,workload,run(v,d,extra){
    follow=null;beginConsult(v);if(follow)follow(d);
    if(extra){action('add');follow(extra)}
    action('form');return result;
  }}`)();
for(const row of consult.playbook){
  assert.ok(readFileSync(new URL(row[6],import.meta.url)).length);
  assert.equal(consult.run(row[1],'不明').topic,row[3],row[1]);
}
assert.equal(consult.starters('/products/sharp-pos.html')[0][1],'レジの行列を短縮');
assert.match(consult.run('パン屋のレジ','商品入力','来月').memo,/来月.*写真/s);
assert.match(consult.run('レジの行列を短縮','決済').memo,/締め作業/);
assert.match(consult.run('レジの行列を短縮','商品入力').memo,/売れ筋/);
assert.match(consult.run('Wi-Fiの不調','有線も遅い').memo,/購入は保留/);
assert.match(consult.run('AIで転記 月６００件、１件３分').memo,/月約30時間/);
assert.equal(consult.workload('月600件、1枚3分'),'');
assert.equal(consult.workload('月600件、1件3分短縮'),'');
assert.equal(consult.run('複合機の見積','月300枚').intent,'quote');
assert.match(consult.run('AIで感染被害の相談').memo,/至急/);
console.log('Hikari: page suggestions, consultation, workload and handoff OK');
let timer;
const guard=new Function('setTimeout','clearTimeout',cut('function silenceGuard(','const headers=')+';return silenceGuard')(
  (fn,ms)=>{assert.equal(ms,20000);timer=fn},()=>{timer=null}
)(()=>{});
assert.ok(timer);
guard.event('conversation.started_speaking','pal');
guard.event('conversation.started_speaking','user');
guard.event('conversation.stopped_speaking','replica');
assert.equal(timer,null);
guard.event('conversation.stopped_speaking','user');
assert.ok(timer);
guard.stop();
assert.equal(timer,null);
console.log('Hikari: 20s guard and speaker priority OK');
{
  let tick,shown=0;
  const session={};
  const reveal=new Function('liveSession',cut('function revealVideo(', 'function voiceDraft(')+';return revealVideo')(session);
  const video={requestVideoFrameCallback(fn){tick=fn;return 1},cancelVideoFrameCallback(){},
    parentElement:{classList:{add(c){assert.equal(c,'hk-playing');shown++}}}};
  reveal(session,video,()=>{});
  tick();
  assert.equal(shown,0);
  Object.assign(video,{readyState:3,videoWidth:720,videoHeight:964,paused:false});
  tick();
  assert.equal(shown,1);
  reveal(session,video,()=>{});
  session.cancelReveal();tick();
  assert.equal(shown,1);
  console.log('Hikari: wait for video frame and cancel stale transition OK');
}
