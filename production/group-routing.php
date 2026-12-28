<?php
declare(strict_types=1);
function migration_origin(): string {return 'https://lexiconedu.in';}
function migration_live(): bool {return strtolower($_SERVER['HTTP_HOST']??'')==='lexiconedu.in' && base_path()==='' && getenv('LEXICON_LAUNCH_APPROVED')==='yes';}
function migration_map(): array {
 static $map;
 if(isset($map))return $map;
 $map=['/about'=>'/about-us/','/admissions'=>'/admission/','/achievements'=>'/achievements/','/media'=>'/press-media/','/legal/privacy'=>'/privacy-policy/','/legal/terms'=>'/terms-conditions/','/careers'=>'/become-a-teacher/','/blog'=>'/lexipedia/','/faqs'=>'/faqs/','/gallery'=>'/gallery/','/thank-you'=>'/thank-you/'];
 foreach(content('journal') as $p){$map['/blog/'.$p['slug']]='/'.$p['slug'].'/';}
 return $map;
}
function migration_url(string $value): string {
 if(!str_starts_with($value,'/')||str_starts_with($value,'//'))return $value;
 $path=parse_url($value,PHP_URL_PATH);
 if(!is_string($path))return $value;
 $map=migration_map();$target=$map[rtrim($path,'/')?:'/']??null;
 return $target===null?$value:$target.substr($value,strlen($path));
}
function migration_path(string $path): string {
 $reverse=array_flip(array_map(fn($v)=>rtrim($v,'/'),migration_map()));
 return $reverse[$path]??$path;
}
function migration_dispatch(): void {
 $raw=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/';
 $path=rtrim($raw,'/')?:'/';
 $method=$_SERVER['REQUEST_METHOD']??'GET';
 if(!in_array($method,['GET','HEAD'],true))return;
 if(!migration_live())header('X-Robots-Tag: noindex, nofollow');
 if(in_array($path,['/chatbot','/49299-2','/maintenance','/test','/demo'],true)){http_response_code(410);header('Content-Type: text/plain; charset=utf-8');exit('This page has been permanently removed.');}
 $map=migration_map();$internal=migration_path($path);
 if(isset($map[$internal])&&$raw!==$map[$internal]){
  $query=$_SERVER['QUERY_STRING']??'';
  header('Location: '.$map[$internal].($query!==''?'?'.str_replace(["\r","\n"],'',$query):''),true,301);exit;
 }
 if(in_array($path,['/robots.txt','/sitemap.xml','/sitemap_index.xml','/page-sitemap.xml','/post-sitemap.xml','/blog-sitemap.xml'],true)){
  if($path==='/robots.txt'){header('Content-Type: text/plain');echo migration_live()?"User-agent: *\nDisallow: /api/\nDisallow: /thank-you/\nSitemap: ".migration_origin()."/sitemap_index.xml\n":"User-agent: *\nDisallow: /\n";exit;}
  if(!migration_live()){http_response_code(404);exit;}
  header('Content-Type: application/xml; charset=utf-8');
  echo '<?xml version="1.0" encoding="UTF-8"?>';
  if(in_array($path,['/sitemap.xml','/sitemap_index.xml'],true)){echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';foreach(['/page-sitemap.xml','/post-sitemap.xml'] as $p)echo '<sitemap><loc>'.migration_origin().$p.'</loc></sitemap>';echo '</sitemapindex>';exit;}
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
  $urls=[];if($path==='/page-sitemap.xml'){$urls=['/','/lex360','/lexicon-edge','/contact','/alumni','/parent-portal','/campus-tour','/apply-now','/enquire','/book-a-visit','/transport','/legal/disclosure','/lexipedia/','/faqs/','/gallery/'];foreach($map as $key=>$v)if(!str_starts_with($key,'/blog/')&&$key!=='/thank-you')$urls[]=$v;foreach(['wagholi','kalyani-nagar','hadapsar'] as $s)foreach(['','/admissions','/admissions/class-xi','/transport','/academics','/academics/calendar','/academics/assessment','/academics/holidays'] as $p)$urls[]='/schools/'.$s.$p;}else foreach(content('journal') as $p)$urls[]=migration_url('/blog/'.$p['slug']);
  foreach(array_unique($urls) as $v)echo '<url><loc>'.htmlspecialchars(migration_origin().$v,ENT_XML1|ENT_QUOTES,'UTF-8').'</loc></url>';echo '</urlset>';exit;
 }
 if($path==='/faqs')render('legacy-faq',['pageTitle'=>'Frequently asked questions | The Lexicon Schools','pageClass'=>'page page-admissions']);
 if($path==='/gallery')render('legacy-gallery',['pageTitle'=>'Gallery | The Lexicon Schools','pageClass'=>'page']);
 if($path==='/thank-you'){header('X-Robots-Tag: noindex, follow');render('generic',['pageTitle'=>'Thank you | The Lexicon Schools','heading'=>'Thank you for visiting','intro'=>'For admission enquiries or confirmation of a submitted request, please contact the school.','cards'=>[['title'=>'Contact us','href'=>'/contact','label'=>'Contact','text'=>'Speak with the school team.']]]);}
}
