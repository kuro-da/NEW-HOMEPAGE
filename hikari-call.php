<?php
// PHP 8 + curl. Credentials and daily session ceiling are server settings only.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply($code,$body=[]){ http_response_code($code); echo json_encode($body); exit; }
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_ORIGIN']??'')!=='https://'.$_SERVER['HTTP_HOST']
 || !in_array($_SERVER['HTTP_HOST'],['www.media-b.com','media-b.com'],true)
 || ($_SERVER['HTTP_X_HIKARI']??'')!=='consult') reply(403);
$key=getenv('TAVUS_API_KEY');
$cap=(int)getenv('HIKARI_DAILY_CALLS');
if(!$key||$cap<1||!function_exists('curl_init'))reply(503);
session_start(['cookie_secure'=>true,'cookie_httponly'=>true,'cookie_samesite'=>'Strict']);
function tavus($suffix,$data){
 global $key;
 $ch=curl_init('https://tavusapi.com/v2/conversations'.$suffix);
 curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>20,CURLOPT_POST=>true,
 CURLOPT_HTTPHEADER=>['Content-Type: application/json','x-api-key: '.$key],CURLOPT_POSTFIELDS=>json_encode($data)]);
 $body=curl_exec($ch);
 $code=curl_getinfo($ch,CURLINFO_HTTP_CODE);
 if($code<200||$code>=300)reply(502);
 return json_decode($body,true);
}
if(isset($_GET['end'])){
 $id=$_SESSION['hk_call']??'';
 if($id!==''&&hash_equals($id,file_get_contents('php://input'))){
   tavus('/'.rawurlencode($id).'/end',(object)[]);
   unset($_SESSION['hk_call']);
 }
 reply(200);
}
if(time()-($_SESSION['hk_start']??0)<15)reply(429);
$file=fopen(sys_get_temp_dir().'/mb-hikari-'.hash('sha256',__DIR__).'.quota','c+');
if(!$file||!flock($file,LOCK_EX))reply(503);
$today=(new DateTime('now',new DateTimeZone('Asia/Tokyo')))->format('Ymd');
$counts=json_decode(stream_get_contents($file),true);
if(($counts['day']??'')!==$today)$counts=['day'=>$today,'total'=>0];
$ip=hash_hmac('sha256',$_SERVER['REMOTE_ADDR'],$key.$today);
if($counts['total']>=$cap||($counts[$ip]??0)>=5)reply(429);
$counts['total']++;$counts[$ip]=($counts[$ip]??0)+1;
rewind($file);ftruncate($file,0);
if(!fwrite($file,json_encode($counts)))reply(503);
fclose($file);
$_SESSION['hk_start']=time();
$c=tavus('',['pal_id'=>'p39c29e4286f','require_auth'=>true,'conversation_name'=>'HP 法人相談',
 'conversational_context'=>'日本語でご相談を伺います。挨拶は一度だけ。相談メモは画面で本人が確認して転記します。送信や予約はしません。',
 'properties'=>['max_call_duration'=>300,'participant_left_timeout'=>10,'participant_absent_timeout'=>45,'enable_recording'=>false,'languages'=>['ja']]]);
if(empty($c['conversation_id'])||empty($c['meeting_token'])||!preg_match('~^https://[\w-]+\.daily\.co/~',$c['conversation_url']??''))reply(502);
$_SESSION['hk_call']=$c['conversation_id'];
reply(200,['id'=>$c['conversation_id'],'url'=>$c['conversation_url'],'token'=>$c['meeting_token']]);
