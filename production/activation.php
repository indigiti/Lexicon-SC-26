<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
$live=getenv('LEXICON_LAUNCH_APPROVED')==='yes' && ($_SERVER['REQUEST_METHOD']??'GET')==='GET';
echo json_encode(['analytics'=>$live&&getenv('LEXICON_ANALYTICS_APPROVED')==='yes','advertising'=>$live&&getenv('LEXICON_ADVERTISING_APPROVED')==='yes','recording'=>$live&&getenv('LEXICON_RECORDING_APPROVED')==='yes','scrm'=>$live&&getenv('LEXICON_SCRM_APPROVED')==='yes']);
