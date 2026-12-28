<?php
declare(strict_types=1);
function group_next_page(): void {
 if(!migration_live()||!in_array($_SERVER['REQUEST_METHOD']??'GET',['GET','HEAD'],true)||($_SERVER['QUERY_STRING']??'')!==''||http_response_code()>=400)return;
 $raw=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH);
 $dir=BASE_PATH.'/app/group-next-pages';
 if(!is_string($raw)||!is_file($dir.'/manifest.json'))return;
 static $manifest;
 $manifest??=json_decode(file_get_contents($dir.'/manifest.json'),true);
 $file=$manifest[$raw]??'';
 if(!is_string($file)||!preg_match('/^[a-f0-9]{64}\.html$/D',$file)||!is_file($dir.'/'.$file))return;
 header('Content-Type: text/html; charset=utf-8');
 if(($_SERVER['REQUEST_METHOD']??'GET')!=='HEAD')readfile($dir.'/'.$file);
 exit;
}
