<?php
declare(strict_types=1);
define('HDP_INTEGRATIONS',true);
require __DIR__.'/integration-policy.php';
hdp_headers();
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
header('X-Frame-Options: DENY');
header('Content-Type: text/html; charset=UTF-8');
$user=getenv('LEXICON_HDP_INTEGRATION_USER');$hash=getenv('LEXICON_HDP_INTEGRATION_PASSWORD_HASH');$origin=getenv('LEXICON_HDP_INTEGRATION_ORIGIN');$dir=hdp_store();
if(!$user||!$hash||!$origin||!preg_match('~^https://[a-zA-Z0-9.-]+(?::[0-9]+)?$~D',$origin)||!$dir||!is_writable($dir)){http_response_code(503);exit('Campus integration administration is not configured.');}
// On TLS-terminating proxies, configure HTTPS=on in the trusted server/FastCGI configuration.
if(($_SERVER['HTTPS']??'')!=='on'&&($_SERVER['HTTPS']??'')!=='1'){http_response_code(403);exit('HTTPS required');}
if(!hash_equals($user,(string)($_SERVER['PHP_AUTH_USER']??''))||!password_verify((string)($_SERVER['PHP_AUTH_PW']??''),$hash)){header('WWW-Authenticate: Basic realm="Hadapsar Integration Administration", charset="UTF-8"');http_response_code(401);exit('Authentication required');}
function esc(string $s): string{return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function token(string $hash,int $rev): string{return hash_hmac('sha256','hadapsar:'.$rev,$hash);}
try{$s=hdp_state($dir);}catch(Throwable $e){http_response_code(503);exit('Configuration storage unavailable');}
$draft=$s['config'];$message='';$preview=false;
$method=$_SERVER['REQUEST_METHOD']??'GET';
if($method==='POST'){
    if(($_SERVER['HTTP_ORIGIN']??'')!==$origin||($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin'||(int)($_SERVER['CONTENT_LENGTH']??0)>32768){http_response_code(403);exit('Request rejected');}
    try{
        $revision=filter_var($_POST['revision']??null,FILTER_VALIDATE_INT);
        if($revision===false||$revision!==$s['revision']||!is_string($_POST['csrf']??null)||!hash_equals(token($hash,$revision),$_POST['csrf']))throw new InvalidArgumentException('Stale request; reload configuration');
        $action=$_POST['action']??'';
        if($action==='rollback'){
            $target=filter_var($_POST['target']??null,FILTER_VALIDATE_INT);$old=null;
            foreach($s['history'] as $h) if($h['revision']===$target)$old=$h['config'];
            if(!is_array($old))throw new InvalidArgumentException('Unknown rollback revision');
            $s=hdp_publish($dir,$revision,$old,$user);$draft=$s['config'];$message='Rollback published as a new revision.';
        }else{
            if(!in_array($action,['preview','publish'],true)||!is_string($_POST['config']??null))throw new InvalidArgumentException('Invalid action');
            $candidate=json_decode($_POST['config'],true,32,JSON_THROW_ON_ERROR);
            if(!is_array($candidate))throw new InvalidArgumentException('Invalid JSON object');
            $draft=hdp_validate($candidate);
            if($action==='preview'){$preview=true;$message='Validation passed. Nothing has been published.';}
            else{$s=hdp_publish($dir,$revision,$draft,$user);$message='Configuration published.';}
        }
    }catch(InvalidArgumentException|JsonException $e){http_response_code(400);$message='Rejected: '.$e->getMessage();}
    catch(Throwable $e){http_response_code(503);$message='Publish failed; current revision remains in place.';}
}elseif($method!=='GET'){header('Allow: GET, POST');http_response_code(405);exit;}
$json=json_encode($draft,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hadapsar integrations</title>
<style>body{font:16px system-ui;background:#f5f7fb;color:#172438;margin:0}main{max-width:850px;padding:24px;margin:auto}section{background:white;border:1px solid #d6deea;border-radius:12px;padding:20px;margin:16px 0}textarea{width:100%;box-sizing:border-box;font:14px ui-monospace,monospace;min-height:420px;padding:12px}button{padding:10px 16px;background:#173451;color:white;border:0;border-radius:6px;margin:6px 4px 6px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}label{display:block;font-weight:600}small{color:#42526b}</style>
<main><h1>Hadapsar website integrations</h1><p>Independent campus settings · Revision <?=esc((string)$s['revision'])?></p>
<?php if($message!==''):?><section role="status"><?=esc($message)?></section><?php endif;?>
<section><h2>Configuration editor</h2><p>Only approved provider IDs and page rules are accepted. Verification values are build-time only. Optional trackers require operator approval and visitor consent. Changes apply on a new page load.</p>
<form method="post"><input type="hidden" name="revision" value="<?=esc((string)$s['revision'])?>"><input type="hidden" name="csrf" value="<?=esc(token($hash,$s['revision']))?>"><label for="config">Campus JSON</label><textarea id="config" name="config" spellcheck="false" required><?=esc($json)?></textarea><button name="action" value="preview">Validate / preview</button><button name="action" value="publish">Publish</button></form></section>
<section><h2>Effective provider settings</h2><small>Host policy may disable providers. Production and visitor consent restrictions also apply.</small><pre><?=esc(json_encode(hdp_effective($preview?$draft:$s['config']),JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR))?></pre></section>
<section><h2>Revision history / rollback</h2><?php if(!$s['history']):?><p>No previous revisions.</p><?php endif;foreach($s['history'] as $h):?><form method="post"><input type="hidden" name="revision" value="<?=esc((string)$s['revision'])?>"><input type="hidden" name="csrf" value="<?=esc(token($hash,$s['revision']))?>"><input type="hidden" name="target" value="<?=esc((string)$h['revision'])?>"><p>Revision <?=esc((string)$h['revision'])?> · <?=esc((string)$h['replacedAt'])?> · <?=esc((string)$h['actor'])?> <button name="action" value="rollback">Restore revision</button></p></form><?php endforeach;?></section>
</main></html>
