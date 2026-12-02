<?php
declare(strict_types=1);
if (!defined('HDP_INTEGRATIONS')) { http_response_code(404); exit; }
function hdp_defaults(): array {
    return json_decode((string)file_get_contents(__DIR__.'/integration-defaults.json'), true, 32, JSON_THROW_ON_ERROR);
}
function hdp_validate(array $c): array {
    $d=hdp_defaults();
    $keys=static function(array $a,array $b): bool { $x=array_keys($a);$y=array_keys($b);sort($x);sort($y);return $x===$y; };
    if (!$keys($c,$d)||$c['schemaVersion']!==1||$c['campus']!=='hadapsar'||!is_bool($c['enabled'])||!is_array($c['providers'])||!$keys($c['providers'],$d['providers'])) throw new InvalidArgumentException('Invalid campus configuration or schema');
    $patterns=['scrm'=>'[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}','gtm'=>'GTM-[A-Z0-9]{4,20}','ga4'=>'G-[A-Z0-9]{4,20}','googleAds'=>'AW-[0-9]{5,20}','meta'=>'[0-9]{5,25}','clarity'=>'[a-zA-Z0-9]{3,32}','linkedin'=>'[0-9]{3,20}'];
    foreach ($patterns as $k=>$pattern) {
        $p=$c['providers'][$k];
        if (!is_array($p)||!$keys($p,['enabled'=>false,'id'=>''])||!is_bool($p['enabled'])||!is_string($p['id'])||($p['id']!==''&&!preg_match('/^'.$pattern.'$/D',$p['id']))||($p['enabled']&&$p['id']==='')) throw new InvalidArgumentException('Invalid provider: '.$k);
    }
    if ($c['providers']['gtm']['enabled']&&($c['providers']['ga4']['enabled']||$c['providers']['googleAds']['enabled'])) throw new InvalidArgumentException('Choose GTM or direct Google tags, not both');
    if ($c['providers']['clarity']['enabled']&&$c['providers']['scrm']['enabled']) throw new InvalidArgumentException('Recording and admission popup cannot be enabled together');
    if (!is_array($c['marketingPages'])||!array_is_list($c['marketingPages'])||count($c['marketingPages'])!==count(array_unique($c['marketingPages'],SORT_REGULAR))) throw new InvalidArgumentException('Invalid page rules');
    foreach($c['marketingPages'] as $page) if (!is_string($page)||!in_array($page,$d['marketingPages'],true)) throw new InvalidArgumentException('Page outside approved marketing allowlist');
    if(!is_array($c['verification'])||!$keys($c['verification'],$d['verification'])) throw new InvalidArgumentException('Invalid verification');
    foreach($c['verification'] as $v) if(!is_string($v)||($v!==''&&!preg_match('/^[A-Za-z0-9_-]{1,200}$/D',$v))) throw new InvalidArgumentException('Invalid verification code');
    return $c;
}
function hdp_store(): ?string {
    $p=getenv('LEXICON_HDP_INTEGRATION_STORE');
    if (!$p||!str_starts_with($p,'/')) return null;
    $dir=realpath($p);$doc=realpath($_SERVER['DOCUMENT_ROOT']??'');
    if (!$dir||!$doc||!is_dir($dir)||$dir===$doc||str_starts_with($dir,$doc.'/')) return null;
    return $dir;
}
function hdp_state(?string $dir): array {
    if ($dir===null||!is_file($dir.'/integrations.json')) return ['revision'=>0,'config'=>hdp_validate(hdp_defaults()),'history'=>[]];
    $file=$dir.'/integrations.json';
    if(is_link($file)||filesize($file)>262144) throw new RuntimeException('Invalid configuration storage');
    $s=json_decode((string)file_get_contents($file),true,32,JSON_THROW_ON_ERROR);
    if (!is_array($s)||!is_int($s['revision']??null)||!is_array($s['history']??null)||!is_array($s['config']??null)) throw new RuntimeException('Invalid configuration storage');
    $s['config']=hdp_validate($s['config']);
    return $s;
}
function hdp_publish(string $dir,int $expected,array $config,string $actor): array {
    $config=hdp_validate($config);
    $lock=fopen($dir.'/integrations.lock','c');
    if (!$lock||!flock($lock,LOCK_EX)) throw new RuntimeException('Storage lock failed');
    $tmp=null;
    try {
        $s=hdp_state($dir);
        if($s['revision']!==$expected) throw new InvalidArgumentException('Configuration changed; reload and review');
        array_unshift($s['history'],['revision'=>$s['revision'],'config'=>$s['config'],'replacedAt'=>gmdate('c'),'actor'=>$actor]);
        $s['history']=array_slice($s['history'],0,20);
        $s['revision']++;$s['config']=$config;$s['updatedAt']=gmdate('c');$s['actor']=$actor;
        $tmp=tempnam($dir,'hdp-');
        if(!$tmp||!chmod($tmp,0600)||file_put_contents($tmp,json_encode($s,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT))===false||!rename($tmp,$dir.'/integrations.json')) throw new RuntimeException('Atomic publish failed');
        return $s;
    } finally {if($tmp&&is_file($tmp))unlink($tmp);flock($lock,LOCK_UN);fclose($lock);}
}
function hdp_effective(array $c): array {
    if(getenv('LEXICON_HDP_INTEGRATION_KILL')==='yes') $c['enabled']=false;
    // Host operator must review provider behaviour before enabling any optional tracking.
    if(getenv('LEXICON_HDP_MARKETING_APPROVED')!=='yes') foreach($c['providers'] as $key=>&$p) {if($key!=='scrm')$p['enabled']=false;} unset($p);
    if(getenv('LEXICON_HDP_RECORDING_APPROVED')!=='yes') $c['providers']['clarity']['enabled']=false;
    return $c;
}
function hdp_headers(): void {
    header('Cache-Control: no-store, private, max-age=0');
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex, nofollow');
    header('Referrer-Policy: no-referrer');
}
