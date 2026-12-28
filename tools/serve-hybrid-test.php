<?php
// Local CI router only; mirrors the production Apache access rules.
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if(!is_string($path)||preg_match('~(?:^|/)\.~',$path)||preg_match('~^/(?:app|content|storage|private_html)(?:/|$)~i',$path)||preg_match('~/(?:integration-defaults\.json|integration-policy\.php)$~i',$path)){
 http_response_code(403);return true;
}
$file=rtrim($_SERVER['DOCUMENT_ROOT'],'/').$path;
if(is_file($file))return false;
require $_SERVER['DOCUMENT_ROOT'].'/index.php';
