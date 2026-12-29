<?php
// テキストのヒカリ（HP上のチャット窓）の頭脳。PHP 8 + curl + mbstring。
//   2026-12-28 黒田さん「一個質問したら全部担当者からになる・コンシェルジュじゃない・HPを全部読み、他メーカーや販売店の動きも熟知し、最強のセールスに」
//   下敷き = hikari-kb.txt（tools/hikari-kb.mjs が作る: 人格と営業の型・業界の動き・会社の要点・課題・HPのページ一覧）をキャッシュして毎回渡し、
//   質問に近いページの本文を search-index.json から毎回足す。返事は JSON（reply・links・options・handoff・kind・topic・summary）。
//   設定（キー・1日の上限）はサーバーの .mb-hikari/chat.php だけ（Actions「テキストのヒカリ」が置く）。会話の中身は保存しない（数だけ数える）。
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply($code,$body=[]){ http_response_code($code); echo json_encode($body,JSON_UNESCAPED_UNICODE); exit; }

$private=dirname(__DIR__).'/.mb-hikari/';
$config=is_file($private.'chat.php')?require $private.'chat.php':[];
$dev=getenv('HIKARI_DEV')==='1'; // 手元の試験だけ（php -S）。本番では使わない
if($dev&&!$config){ $config=['key'=>getenv('ANTHROPIC_API_KEY')?:'','day'=>1000,'ip'=>1000,'review'=>getenv('HIKARI_REVIEW')==='1','fast'=>getenv('HIKARI_FAST')==='1','review_effort'=>getenv('HIKARI_REVIEW_EFFORT')?:null,'model'=>getenv('HIKARI_MODEL')?:'claude-opus-5-5','effort'=>getenv('HIKARI_EFFORT')?:'low']; $private=sys_get_temp_dir().'/mb-hikari-dev/'; @mkdir($private,0700,true); }
$host=$_SERVER['HTTP_HOST']??'';
$okHost=in_array($host,['www.media-b.com','media-b.com'],true)||($dev&&preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/',$host));
if($_SERVER['REQUEST_METHOD']!=='POST'||!$okHost||($_SERVER['HTTP_X_HIKARI']??'')!=='chat'
 ||(!$dev&&($_SERVER['HTTP_ORIGIN']??'')!=='https://'.$host)) reply(403);
$key=$config['key']??'';
if(!$key||!function_exists('curl_init')||!function_exists('mb_substr')) reply(503);
$dayCap=(int)($config['day']??300); $ipCap=(int)($config['ip']??40);
$model=$config['model']??'claude-opus-5-5';
$effort=in_array($config['effort']??'',['low','medium','high'],true)?$config['effort']:'low';
if(isset($_GET['status'])) reply(200,['ok'=>true]);

// ---- 入力 ----
$in=json_decode(file_get_contents('php://input',false,null,0,40000),true);
$msgs=is_array($in['messages']??null)?array_slice($in['messages'],-12):[];
$page=preg_replace('#[^a-z0-9/_.\-]#i','',(string)($in['page']??''));
$history=[];
foreach($msgs as $m){
  $role=($m['role']??'')==='assistant'?'assistant':'user';
  $text=trim(mb_substr((string)($m['text']??''),0,1200));
  if($text==='')continue;
  if($history&&end($history)['role']===$role){ $history[count($history)-1]['content'].="\n".$text; continue; }
  $history[]=['role'=>$role,'content'=>$text];
}
// これまでに分かったお客様の事情（前回の返事の profile を画面が送り返す。項目と長さだけ受け付ける）
const PROFILE_KEYS=['who','now','pain','impact','goal','timing','decider','budget','more','next'];
$profile=[];
foreach(PROFILE_KEYS as $k){ $v=$in['profile'][$k]??''; $profile[$k]=is_string($v)?mb_substr(trim($v),0,200):''; }
while($history&&$history[0]['role']!=='user')array_shift($history);
if(!$history||end($history)['role']!=='user') reply(400);
// 当社への売り込み（営業のご提案）には AI を使わない（画面が文字の受付に切り替える）。app.js の PITCH と同じ目印
if(preg_match('/(御社|貴社)(様)?(に|へ|向け|の(ご)?担当).{0,24}(ご?提案|ご?紹介|ご?案内|営業)|ご(提案|紹介)(させて|したく|したい|申し上げ)|営業(の|で)(ご連絡|お電話|ご案内)|(掲載|出稿|広告枠)のご(案内|提案)|業務提携の(ご)?(提案|お願い)|代理店(を)?募集|弊社(サービス|商品|製品|ソリューション)の(ご)?(紹介|提案|案内)/u',end($history)['content'])) reply(200,['pitch'=>true]);

// ---- 1日の上限（全体・同じ人） ----
$today=gmdate('Ymd',time()+9*3600);
$who=hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'',$key.$today);
$fp=fopen($private.'chat-count.json','c+');
if(!$fp||!flock($fp,LOCK_EX)) reply(503);
$c=json_decode(stream_get_contents($fp),true);
if(!is_array($c)||($c['day']??'')!==$today)$c=['day'=>$today,'total'=>0,'ip'=>[]];
if($c['total']>=$dayCap||($c['ip'][$who]??0)>=$ipCap){ flock($fp,LOCK_UN); fclose($fp); reply(429,['busy'=>true]); }
$c['total']++; $c['ip'][$who]=($c['ip'][$who]??0)+1;
ftruncate($fp,0); rewind($fp); fwrite($fp,json_encode($c)); fflush($fp); flock($fp,LOCK_UN); fclose($fp);

// ---- 下敷きと、質問に近いページ ----
$kb=@file_get_contents(is_file($private.'kb.txt')?$private.'kb.txt':__DIR__.'/hikari-kb.txt');
if(!$kb) reply(503);
$indexFile=null;
foreach([__DIR__.'/wp-content/themes/mediabrain/site/assets/search-index.json',__DIR__.'/assets/search-index.json'] as $f) if(is_file($f)){ $indexFile=$f; break; }
$index=$indexFile?json_decode(file_get_contents($indexFile),true):[];
$paths=[];
foreach($index as $r)$paths[$r[0]]=$r[1];

function grams($s){
  $s=mb_strtolower(preg_replace('/[\s、。？?！!・「」（）()【】\[\]:：,，.]+/u',' ',$s));
  $s=preg_replace('/(でしょうか|できますか|ありますか|ですか|ますか|ください|教えて|したい|について|のですが|ほしい|欲しい|お願い)/u',' ',$s);
  $out=[];
  foreach(preg_split('/\s+/u',$s,-1,PREG_SPLIT_NO_EMPTY) as $w){
    $n=mb_strlen($w);
    if($n===1)continue;
    for($i=0;$i<$n-1;$i++){ $g=mb_substr($w,$i,2); if(!preg_match('/^[ぁ-ん]{2}$/u',$g))$out[$g]=1; }
  }
  return array_keys($out);
}
$users=array_values(array_filter($history,fn($m)=>$m['role']==='user'));
// 最新の入力を重く、これまでの入力と分かった事情も軽く足す（話題が続いても近いページを外さない）
$q=end($users)['content'].' '.end($users)['content'].' '.implode(' ',array_map(fn($m)=>$m['content'],array_slice($users,0,-1))).' '.$profile['who'].' '.$profile['pain'].' '.$profile['more'];
$gs=grams($q);
$scored=[];
if($gs){
  foreach($index as $r){
    [$p,$title,,$desc,$heads,$body]=$r+[null,'','','','',''];
    if(preg_match('#^(tools|docs|server)/#',$p))continue;
    $s=0;
    foreach($gs as $g){
      if(str_contains($title,$g))$s+=3;
      if(str_contains($desc,$g)||str_contains($heads,$g))$s+=2;
      if(str_contains($body,$g))$s+=1;
    }
    if(preg_match('#^(story|mbstory|jindo|starlight|sites/recruit|news)/#',$p))$s*=0.6; // 読み物は控えめ
    if($s>0)$scored[]=[$s,$r];
  }
  usort($scored,fn($a,$b)=>$b[0]<=>$a[0]);
}
$ref=[];
foreach(array_slice($scored,0,5) as [$s,$r]) $ref[]="◆ {$r[0]}｜{$r[1]}\n".mb_substr(preg_replace('/\s+/u',' ',$r[5]),0,2000);
$known=implode("\n",array_filter(array_map(fn($k)=>$profile[$k]!==''?"- $k: {$profile[$k]}":'',PROFILE_KEYS)));
$jst=new DateTime('now',new DateTimeZone('Asia/Tokyo'));
$w=(int)$jst->format('N'); $mins=(int)$jst->format('G')*60+(int)$jst->format('i');
$open=$w<=5&&$mins>=570&&$mins<1080;
$ctx="【この会話の状況】今は ".$jst->format('Y年n月j日 G:i')."（".($open?'受付時間内':'受付時間外。担当者の返事は翌営業日以降')."）。お客様が見ているページ: ".($page?:'不明')."。やりとり ".count($users)." 回目。\n"
 ."【これまでに分かったお客様の事情（profile）】\n".($known?:'（まだ何も分かっていない）')."\n"
 ."【質問に近いHPのページ（本文の抜粋）】\n".($ref?implode("\n\n",$ref):'（近いページは見つかりませんでした。一般的な知識と下敷きで答える）');
$last=array_pop($history);
$history[]=['role'=>'user','content'=>[['type'=>'text','text'=>$ctx],['type'=>'text','text'=>"【お客様の入力】\n".$last['content']]]];

// ---- Claude に聞く ----
$schema=['type'=>'object','additionalProperties'=>false,'required'=>['reply','links','options','handoff','kind','topic','profile','summary'],'properties'=>[
  'profile'=>['type'=>'object','additionalProperties'=>false,'required'=>PROFILE_KEYS,'properties'=>array_fill_keys(PROFILE_KEYS,['type'=>'string'])],
  'reply'=>['type'=>'string'],
  'links'=>['type'=>'array','items'=>['type'=>'string']],
  'options'=>['type'=>'array','items'=>['type'=>'string']],
  'handoff'=>['type'=>'string','enum'=>['none','offer','now']],
  'kind'=>['type'=>'string','enum'=>['consult','docs','trial','support','recruit','partner','pitch','other']],
  'topic'=>['type'=>'string','enum'=>['office','ict','web','ai','sales','energy','place','people','field','other']],
  'summary'=>['type'=>'string'],
]];
// 1回聞いて JSON を返す。失敗・お断りは null
function ask($messages,$eff=null){
  global $model,$kb,$effort,$schema,$key,$dev,$config;
  // 高速モード（設定 fast=true。Opus の出力が速くなる・単価は2倍）。混んでいて断られたら普通の速さで聞き直す
  $fast=!empty($config['fast']);
  $base=[
    'model'=>$model,'max_tokens'=>3000,
    'system'=>[['type'=>'text','text'=>$kb,'cache_control'=>['type'=>'ephemeral','ttl'=>'1h']]],
    'messages'=>$messages,
    'output_config'=>['effort'=>$eff?:$effort,'format'=>['type'=>'json_schema','schema'=>$schema]],
    'fallbacks'=>'default',
  ];
  for($try=0;$try<2;$try++){ // つながらない・混雑(429/5xx/529)は1回だけやり直す
    $payload=json_encode($fast?$base+['speed'=>'fast']:$base,JSON_UNESCAPED_UNICODE);
    $ch=curl_init('https://api.anthropic.com/v1/messages');
    curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>30,CURLOPT_CONNECTTIMEOUT=>8,
      CURLOPT_HTTPHEADER=>['content-type: application/json','x-api-key: '.$key,'anthropic-version: 2026-10-21','anthropic-beta: server-side-fallback-2026-07-01'.($fast?',fast-mode-2026-02-01':'')],
      CURLOPT_POSTFIELDS=>$payload]);
    $raw=curl_exec($ch); $code=curl_getinfo($ch,CURLINFO_HTTP_CODE); $cerr=curl_error($ch); curl_close($ch);
    if($code===200||($code>=400&&$code<500&&$code!==429))break;
    if($dev)error_log("hikari-chat retry: $code $cerr");
    if($code===429)$fast=false; // 高速モードの枠が混んでいたら普通の速さで
    usleep(800000);
  }
  $res=$raw?json_decode($raw,true):null;
  if($code!==200||!is_array($res)){ if($dev)error_log("hikari-chat: $code ".substr((string)$raw,0,500)); return null; }
  // 断られた（安全機能の誤判定を含む）ときは null（画面が選択肢の流れに切り替える。同じお断りをくり返さない）
  if(($res['stop_reason']??'')==='refusal'){ error_log('hikari-chat refusal: '.json_encode($res['stop_details']??null)); return null; }
  if($dev)error_log('hikari-chat usage: '.json_encode($res['usage']??[]));
  $text='';
  foreach($res['content']??[] as $b) if(($b['type']??'')==='text')$text.=$b['text'];
  $out=json_decode($text,true);
  return is_array($out)&&is_string($out['reply']??null)?$out:null;
}
$out=ask($history);
if(!$out) reply(502);
// 見直し（設定 review=true）: 下書きをトップ営業の目で点検し、直した版を返す。直せなければ下書きのまま
if(!empty($config['review'])){
  $check=$history;
  $lastBlocks=$check[count($check)-1]['content'];
  $lastBlocks[]=['type'=>'text','text'=>"【ヒカリの返事の下書き】\n".json_encode($out,JSON_UNESCAPED_UNICODE)."\n\n"
    ."【見直し】あなたはメディアブレインのトップ営業として、この下書きを点検し、お客様に送る最終版を同じJSONの形で返してください。点検すること:\n"
    ."- お客様の業種・立場に合っているか。分かっていなければ自然に聞いているか\n"
    ."- お客様が書いた心配・質問・条件に、すべて答えているか\n"
    ."- お客様の数字を使って、月・年の時間や金額に直して得を示しているか（数字がなければ、損の大きさを聞いているか）\n"
    ."- HPにある具体的なサービス名と、合う理由・進め方があるか。相談の「周り」の困りごとを1つ掘っているか\n"
    ."- 決める人・判断基準・期限・予算で、分かっていないものを確かめる流れになっているか。前向きなら進め方と次の一歩を出して決めてもらっているか\n"
    ."- 前の返事と同じ案内のくり返しがないか。当社の価格・納期の約束や、根拠のない断定・作った実績がないか\n"
    ."- 200字前後で読みやすいか（冷たい・急ぐ相手には短く）。options はお客様の立場の言葉で、業種に合っているか\n"
    ."良い所は残し、足りない所だけ直す。"];
  $check[count($check)-1]['content']=$lastBlocks;
  $better=ask($check,$config['review_effort']??null);
  if($better)$out=$better;
}

// ---- 返す前に整える（リンクは HP に実在するページだけ） ----
$links=[];
foreach(array_slice((array)$out['links'],0,3) as $p){
  $p=ltrim(preg_replace('#^https?://(www\.)?media-b\.com/#','',(string)$p),'/');
  if(isset($paths[$p])&&!isset($links[$p]))$links[$p]=['path'=>$p,'title'=>preg_replace('/｜.*$/u','',$paths[$p])];
}
$opts=[];
foreach(array_slice((array)$out['options'],0,4) as $o){ $o=trim(mb_substr((string)$o,0,24)); if($o!=='')$opts[]=$o; }
reply(200,[
  'reply'=>mb_substr(trim($out['reply']),0,1500),
  'links'=>array_values($links),
  'options'=>$opts,
  'handoff'=>in_array($out['handoff']??'',['none','offer','now'],true)?$out['handoff']:'none',
  'kind'=>(string)($out['kind']??'other'),
  'topic'=>(string)($out['topic']??'other'),
  'summary'=>mb_substr((string)($out['summary']??''),0,500),
  'profile'=>array_map(fn($k)=>is_string($out['profile'][$k]??null)?mb_substr($out['profile'][$k],0,200):'',array_combine(PROFILE_KEYS,PROFILE_KEYS)),
]);
