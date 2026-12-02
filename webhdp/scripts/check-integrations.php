<?php
declare(strict_types=1);
define('HDP_INTEGRATIONS',true);
require __DIR__.'/../php/api/integration-policy.php';
function check(bool $ok): void{if(!$ok)throw new RuntimeException('Assertion failed');}
$d=hdp_defaults();check(hdp_validate($d)===$d);
$bad=$d;$bad['providers']['scrm']['id']='https://example.com/x';
try{hdp_validate($bad);throw new RuntimeException('Invalid ID accepted');}catch(InvalidArgumentException $e){}
$bad=$d;$bad['marketingPages'][]='/parents/';
try{hdp_validate($bad);throw new RuntimeException('Sensitive page accepted');}catch(InvalidArgumentException $e){}
$bad=$d;$bad['providers']['gtm']=['enabled'=>true,'id'=>'GTM-1234'];$bad['providers']['ga4']=['enabled'=>true,'id'=>'G-1234'];
try{hdp_validate($bad);throw new RuntimeException('Duplicate Google owners accepted');}catch(InvalidArgumentException $e){}
$dir=sys_get_temp_dir().'/hdp-test-'.bin2hex(random_bytes(8));mkdir($dir,0700);
try{$s=hdp_publish($dir,0,$d,'test');check($s['revision']===1);check(hdp_state($dir)['revision']===1);
try{hdp_publish($dir,0,$d,'test');throw new RuntimeException('Stale revision accepted');}catch(InvalidArgumentException $e){}
$s=hdp_publish($dir,1,$s['history'][0]['config'],'test');check($s['revision']===2);check(count($s['history'])===2);
putenv('LEXICON_HDP_INTEGRATION_KILL=yes');check(hdp_effective($d)['enabled']===false);putenv('LEXICON_HDP_INTEGRATION_KILL');
}finally{foreach(glob($dir.'/*')?:[] as $f)unlink($f);rmdir($dir);}
echo "Hadapsar integration policy and storage checks passed\n";
