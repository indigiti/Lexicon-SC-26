<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function respond(int $status, array $data): never { http_response_code($status); echo json_encode($data); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST'); respond(405,['error'=>'POST required']); }
if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) respond(415,['error'=>'JSON required']);
$body = file_get_contents('php://input', false, null, 0, 2049);
if ($body === false || strlen($body)>2048) respond(413,['error'=>'Request too large']);
$data = json_decode($body,true); $q = $data['query'] ?? null;
if (!is_string($q) || trim($q)==='' || strlen($q)>800) respond(400,['error'=>'Invalid query']);
$url = getenv('LEXICON_AI_URL'); $token=getenv('LEXICON_AI_TOKEN');
if (!$url || !$token || !function_exists('curl_init')) respond(503,['error'=>'Search service not configured']);
$parts=parse_url($url);if (!$parts || !in_array($parts['scheme']??'', ['http','https'], true) || !isset($parts['host'])) respond(503,['error'=>'Search service not configured']);
$ch=curl_init(rtrim($url,'/').'/v1/search');curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>json_encode(['query'=>$q]),CURLOPT_HTTPHEADER=>['Content-Type: application/json','Authorization: Bearer '.$token],CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>2,CURLOPT_TIMEOUT=>5,CURLOPT_FOLLOWLOCATION=>false]);
$result=curl_exec($ch);$status=(int)curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
if (!is_string($result)||$status!==200||strlen($result)>100000||!is_array(json_decode($result,true))) respond(502,['error'=>'Search service unavailable']);
echo $result;
