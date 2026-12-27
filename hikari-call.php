<?php
// PHP 8 + curl. Credentials and daily session ceiling are server settings only.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply($code,$body=[]){ http_response_code($code); echo json_encode($body); exit; }
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_ORIGIN']??'')!=='https://'.$_SERVER['HTTP_HOST']
 || !in_array($_SERVER['HTTP_HOST'],['www.media-b.com','media-b.com'],true)
 || ($_SERVER['HTTP_X_HIKARI']??'')!=='consult') reply(403);
$private=dirname(__DIR__).'/.mb-hikari/';
$config=is_file($private.'config.php')?require $private.'config.php':[];
$key=$config['key']??'';
$minutes=(int)($config['minutes']??0);
$cap=(int)($config['day']??0);
$monthly=(int)($config['month']??0);
if(!$key||$cap<1||$minutes<1||$minutes>5||!function_exists('curl_init'))reply(503);
session_start(['cookie_secure'=>true,'cookie_httponly'=>true,'cookie_samesite'=>'Strict']);
header('Cache-Control: no-store');
$owner=strtolower(trim($config['owner']??''));
$registered=false;
if(filter_var($owner,FILTER_VALIDATE_EMAIL)){
 $deviceFile=$private.'browser.php';
 $guard='<?php exit; ?>';
 $db=fopen($deviceFile,'c+');
 if(!$db||!flock($db,LOCK_EX))reply(503);
 $data=stream_get_contents($db);
 $reg=$data===''?[]:json_decode(substr($data,strlen($guard)),true);
 if(!is_array($reg))reply(503);
 $identity=hash('sha256',$owner);
 if(($reg['id']??'')!==$identity)$reg=['id'=>$identity];
 $cookie=$_COOKIE['__Host-hikari']??'';
 $devices=$reg['devices']??[];
 if(isset($reg['device'],$reg['until']))$devices[$reg['device']]=$reg['until'];
 $devices=array_filter($devices,static fn($expiry)=>$expiry>time());
 $digest=is_string($cookie)&&$cookie!==''?hash('sha256',$cookie):'';
 $registered=isset($devices[$digest]);
 if(isset($_GET['register'])){
   $input=json_decode(file_get_contents('php://input',false,null,0,1024),true);
   $verify=isset($input['code']);
   $match=is_string($input['email']??null)&&hash_equals($owner,strtolower(trim($input['email'])));
   $now=time();
   $ok=false;
   if($verify){
     if(($reg['expires']??0)>$now&&($reg['tries']??0)<5){
       $reg['tries']++;
       $ok=$match&&is_string($input['code'])&&password_verify($input['code'],$reg['otp']);
       if($ok){
         $token=bin2hex(random_bytes(32));
         unset($devices[$digest],$reg['device'],$reg['until']);
         $expires=$now+90*86400;
         $devices[hash('sha256',$token)]=$expires;
         $reg['devices']=array_slice($devices,-3,null,true);
         unset($reg['otp'],$reg['expires']);
       }
     }
   }elseif($match&&($reg['sent']??0)<=$now-120){
     $code=(string)random_int(10000000,99999999);
     $reg['sent']=$now;$reg['tries']=0;$reg['expires']=$now+900;
     $reg['otp']=password_hash($code,PASSWORD_DEFAULT);
     if(!mail($owner,'Hikari - browser verification',$code."\r\nhttps://www.media-b.com/contact.html#hikari-owner\r\nValid for 15 minutes. Do not share this code.",'From: info@media-b.com','-finfo@media-b.com'))reply(503);
   }
   $record=$guard.json_encode($reg);
   rewind($db);
   if(!ftruncate($db,0)||fwrite($db,$record)!==strlen($record))reply(503);
   fclose($db);
   if($ok)setcookie('__Host-hikari',$token,['expires'=>$expires,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
   reply($verify&&!$ok?403:200,['verified'=>$ok]);
 }
 fclose($db);
}elseif(isset($_GET['register']))reply(503);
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
$refund=0;
if(isset($_GET['end'])){
 $id=$_SESSION['hk_call']??'';
 if($id!==''&&hash_equals($id,file_get_contents('php://input'))){
   tavus('/'.rawurlencode($id).'/end',(object)[]);
   if(time()-$_SESSION['hk_start']<180)$refund=$_SESSION['hk_extra']??0;
   unset($_SESSION['hk_call']);
 }
 if(!$refund)reply(200);
}
$status=isset($_GET['status']);
if(!$status&&!$refund&&time()-($_SESSION['hk_start']??0)<15)reply(429);
$file=fopen($private.'usage.php','c+');
if(!$file||!flock($file,LOCK_EX))reply(503);
$today=(new DateTime('now',new DateTimeZone('Asia/Tokyo')))->format('Ymd');
$guard='<?php exit; ?>';
$raw=stream_get_contents($file);
$counts=$raw===''?[]:json_decode(substr($raw,strlen($guard)),true);
if(!is_array($counts))reply(503);
if(($counts['day']??'')!==$today){
 $carry=substr($counts['day']??'',0,6)===substr($today,0,6)?$counts['monthly']:0;
 $counts=['day'=>$today,'total'=>0,'monthly'=>$carry,'previewUsed'=>$counts['previewUsed']??0];
}
$ip=hash_hmac('sha256',$_SERVER['REMOTE_ADDR'],$key.$today);
if($registered)$ip='owner';
$tries=$registered?20:5;
$reason=$monthly&&$counts['monthly']+$minutes>$monthly?'month':($counts['total']+$minutes>$cap?'day':(($counts[$ip]??0)>=$tries?'access':''));
$available=$reason==='';
$extra=($minutes===3&&$counts['total']+6<=$cap&&(!$monthly||$counts['monthly']+6<=$monthly))?3:0;
$preview=isset($_GET['preview'])&&!$refund;
$usage=[];
if($preview){
 if(!$registered&&!$status)reply(403);
 if($registered){
   $left=max(0,10-(int)($counts['previewUsed']??0));
   $minutes=2;$extra=0;
   $reason=$left<$minutes?'preview':(($counts['owner']??0)>=20?'access':'');
   $available=$reason==='';
   $usage=['reserved'=>$counts['total'],'previewLeft'=>$left,'bookings'=>array_sum(array_filter($counts,static fn($k)=>$k==='owner'||strlen((string)$k)===64,ARRAY_FILTER_USE_KEY))];
 }
}
if($status)reply(200,$usage+['minutes'=>$minutes,'day'=>$cap,'month'=>$monthly,'available'=>$available,'reason'=>$reason,'registered'=>$registered,'extra'=>$available?$extra:0]);
if($refund){
 if($_SESSION['hk_day']===$today)$counts['total']=max(0,$counts['total']-$refund);
 if(substr($_SESSION['hk_day'],0,6)===substr($today,0,6))$counts['monthly']=max(0,$counts['monthly']-$refund);
}else{
 if(!$available)reply(429);
 $purpose=$_SERVER['HTTP_X_HIKARI_PURPOSE']??'consult';
 if(!in_array($purpose,['consult','installed','project'],true))reply(403);
 if($preview)$counts['previewUsed']=($counts['previewUsed']??0)+$minutes;
 else{$counts['total']+=$minutes+$extra;$counts['monthly']+=$minutes+$extra;}
 $counts[$ip]=($counts[$ip]??0)+1;
}
rewind($file);ftruncate($file,0);
$payload=$guard.json_encode($counts);
if(fwrite($file,$payload)!==strlen($payload))reply(503);
fclose($file);
if($refund)reply(200);
$_SESSION['hk_start']=time();
$c=tavus('',['pal_id'=>'p39c29e4286f','require_auth'=>true,'conversation_name'=>$preview?'HP 映像確認':'HP 法人相談',
 'conversational_context'=>'日本語でご相談を伺います。挨拶は一度だけ。相談メモは画面で本人が確認して転記します。送信や予約はしません。',
 'properties'=>['max_call_duration'=>($minutes+$extra)*60,'participant_left_timeout'=>10,'participant_absent_timeout'=>20,'enable_recording'=>false,'languages'=>['ja']]]);
if(empty($c['conversation_id'])||empty($c['meeting_token'])||!preg_match('~^https://[\w-]+\.daily\.co/~',$c['conversation_url']??''))reply(502);
$_SESSION['hk_call']=$c['conversation_id'];
$_SESSION['hk_extra']=$extra;
$_SESSION['hk_day']=$today;
reply(200,['id'=>$c['conversation_id'],'url'=>$c['conversation_url'],'token'=>$c['meeting_token'],'minutes'=>$minutes,'extra'=>$extra,'elapsed'=>time()-$_SESSION['hk_start']]);
