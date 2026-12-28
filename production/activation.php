<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
$hosts=['lexiconedu.in','wagholi.lexiconedu.in','kalyaninagar.lexiconedu.in','hadapsar.lexiconedu.in'];
$host=strtolower($_SERVER['HTTP_HOST']??'');
$live=in_array($host,$hosts,true) && getenv('LEXICON_LAUNCH_APPROVED')!=='no' && ($_SERVER['REQUEST_METHOD']??'GET')==='GET';
echo json_encode(['analytics'=>$live&&getenv('LEXICON_ANALYTICS_APPROVED')==='yes','advertising'=>$live&&$host==='lexiconedu.in'&&getenv('LEXICON_ADVERTISING_APPROVED')==='yes','recording'=>$live&&$host==='lexiconedu.in'&&getenv('LEXICON_RECORDING_APPROVED')==='yes','scrm'=>$live&&getenv('LEXICON_SCRM_APPROVED')==='yes']);
