<?php
declare(strict_types=1);
define('HDP_INTEGRATIONS',true);
require __DIR__.'/integration-policy.php';
hdp_headers();
header('Content-Type: application/json; charset=UTF-8');
if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET'){header('Allow: GET');http_response_code(405);exit;}
try {
    $s=hdp_state(hdp_store());
    echo json_encode(['revision'=>$s['revision'],'config'=>hdp_effective($s['config']),'productionScrmApproved'=>getenv('LEXICON_HDP_SCRM_PRODUCTION_APPROVED')==='yes'],JSON_THROW_ON_ERROR);
} catch(Throwable $e){http_response_code(503);echo '{"error":"Integration configuration unavailable"}';}
