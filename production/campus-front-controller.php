<?php
declare(strict_types=1);
// Serve only files explicitly registered by the trusted Next export packager.
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
$method=$_SERVER['REQUEST_METHOD']??'GET';
if(!in_array($method,['GET','HEAD'],true)){header('Allow: GET, HEAD');http_response_code(405);exit;}
$root=__DIR__.'/app/next-pages';
$manifest=json_decode(file_get_contents($root.'/manifest.json'),true,512,JSON_THROW_ON_ERROR);
$path=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH);
if(!is_string($path)||strlen($path)>2048||preg_match('~[\x00-\x20\x7f\\\\]~',$path)||str_contains($path,'%')||str_contains($path,'//')||preg_match('~(?:^|/)\.{1,2}(?:/|$)~',$path)){
 http_response_code(400);exit;
}
$host=strtolower($_SERVER['HTTP_HOST']??'');
$live=$host===$manifest['host'];
if(!$live)header('X-Robots-Tag: noindex, nofollow');
$entry=$manifest['files'][$path]??null;
if(!$entry&&$path!=='/'&&isset($manifest['files'][$path.'/'])&&$manifest['files'][$path.'/']['type']==='html'){
 $query=$_SERVER['QUERY_STRING']??'';
 header('Location: '.$path.'/'.($query!==''?'?'.str_replace(["\r","\n"],'',$query):''),true,301);exit;
}
if(!$entry){http_response_code(404);header('X-Robots-Tag: noindex, follow');$entry=$manifest['error'];}
if(!is_array($entry)||!preg_match('/^[a-f0-9]{64}$/D',$entry['file']??'')||!in_array($entry['type']??'',['html','txt','json','rsc'],true)){
 http_response_code(500);exit;
}
$file=$root.'/'.$entry['file'];
if(!is_file($file)){http_response_code(500);exit;}
$types=['html'=>'text/html; charset=utf-8','txt'=>'text/plain; charset=utf-8','json'=>'application/json; charset=utf-8','rsc'=>'text/x-component; charset=utf-8'];
header('Content-Type: '.$types[$entry['type']]);
header('Cache-Control: public, max-age=0, must-revalidate');
if($method==='GET')readfile($file);
