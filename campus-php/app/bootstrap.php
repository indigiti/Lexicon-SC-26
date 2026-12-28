<?php
declare(strict_types=1);
const ROOT=__DIR__.'/..';
function esc(mixed $v): string {return htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function data(string $name): array {
 static $cache=[];
 if(!preg_match('~^[a-zA-Z0-9_/-]+$~D',$name))return [];
 if(isset($cache[$name]))return $cache[$name];
 $file=ROOT.'/content/'.$name.'.json';
 return $cache[$name]=is_file($file)?json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR):[];
}
function cfg(): array {return data('deployment');}
function site(): array {return data('site');}
function origin(): string {return 'https://'.cfg()['host'];}
function live(): bool {return strtolower($_SERVER['HTTP_HOST']??'')===cfg()['host']&&getenv('LEXICON_LAUNCH_APPROVED')==='yes'&&empty(cfg()['unresolved']);}
function routes(): array {return cfg()['routes'];}
function href(string $slug): string {return $slug===''?'/':'/'.$slug.'/';}
function canonical(string $slug): string {return href(cfg()['preferred'][$slug]??$slug);}
function page(string $slug): array {return data('experience/'.str_replace('/','__',$slug));}
function safe_url(string $url): string {
 if(preg_match('~^(?:/(?!/)|#|https://|mailto:|tel:)~i',$url)&&!preg_match('/[\x00-\x20\x7f]/',$url))return $url;
 return '#';
}
function link_to(string $url): string {
 if(str_starts_with($url,origin().'/'))$url=substr($url,strlen(origin()));
 if(str_starts_with($url,'/')&&!str_starts_with($url,'//')){
  $path=parse_url($url,PHP_URL_PATH);$slug=trim((string)$path,'/');
  if(isset(routes()[$slug]))$url=canonical($slug).substr($url,strlen((string)$path));
 }
 return safe_url($url);
}
function media_src(string $src): string {
 $src=html_entity_decode($src,ENT_QUOTES,'UTF-8');
 $rec=data('recovered-media');
 $mapped=$rec[$src]['src']??'';
 if(is_string($mapped)&&str_starts_with($mapped,'/assets/')&&is_file(ROOT.$mapped))return $mapped;
 $path=parse_url($src,PHP_URL_PATH);
 $host=parse_url($src,PHP_URL_HOST);
 if(is_string($path)&&(!$host||$host===cfg()['host'])&&preg_match('~^/(assets/|wp-content/uploads/)~',$path)){
  $decoded=rawurldecode($path);
  if(!str_contains($decoded,'..')&&is_file(ROOT.$decoded))return $path;
 }
 if(preg_match('~^https://(?:[a-z-]+\.)?lexiconedu\.in/wp-content/uploads/[^?#]+\.(?:webp|png|jpe?g|gif|avif)$~iD',$src))return $src;
 return '';
}
function markup(string $html): string {
 // Reviewed content only; recover inline images as well as structured cards.
 $html=preg_replace_callback('~<img\b[^>]*>~i',static function($m){
  $tag=$m[0];
  if(!preg_match('~\bsrc\s*=\s*(["\x27])([^"\x27]+)\1~i',$tag,$src))return $tag;
  $resolved=media_src($src[2]);
  if($resolved==='')return '';
  if($resolved!==html_entity_decode($src[2],ENT_QUOTES,'UTF-8')){
   $tag=str_replace($src[0],'src="'.esc($resolved).'"',$tag);
   $tag=preg_replace('~\s+srcset\s*=\s*(["\x27]).*?\1~i','',$tag)??$tag;
  }
  return $tag;
 },$html)??$html;
 return preg_replace_callback('~\bhref=(["\x27])([^"\x27]+)\1~i',static fn($m)=>'href='.$m[1].esc(link_to(html_entity_decode($m[2],ENT_QUOTES,'UTF-8'))).$m[1],$html)??$html;
}
function image(array $m,string $fallback=''): void {
 $src=media_src((string)($m['src']??''));
 if($src==='')return;
 $dim=data('image-dimensions')[$src]??$m;
 ?><img src="<?=esc($src)?>" alt="<?=esc(($m['alt']??'')==='School image'?$fallback:($m['alt']??$fallback))?>" <?php if(!empty($dim['width'])&&!empty($dim['height'])):?>width="<?= (int)$dim['width']?>" height="<?= (int)$dim['height']?>"<?php endif;?> loading="lazy" decoding="async"><?php
}
function dispatch(): never {
 $method=$_SERVER['REQUEST_METHOD']??'GET';
 if(!in_array($method,['GET','HEAD'],true)){header('Allow: GET, HEAD');http_response_code(405);exit;}
 $raw=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/';
 $slug=trim($raw,'/');
 if(!live())header('X-Robots-Tag: noindex, nofollow');
 if($slug==='robots.txt'){header('Content-Type: text/plain; charset=utf-8');echo live()?"User-agent: *\nDisallow: /api/\nDisallow: /search/\nDisallow: /ask/\nSitemap: ".origin()."/sitemap_index.xml\n":"User-agent: *\nDisallow: /\n";exit;}
 if(in_array($slug,['sitemap.xml','sitemap_index.xml','page-sitemap.xml'],true)){
  header('Content-Type: application/xml; charset=utf-8');echo '<?xml version="1.0" encoding="UTF-8"?>';
  if($slug!=='page-sitemap.xml'){echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>'.origin().'/page-sitemap.xml</loc></sitemap></sitemapindex>';exit;}
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
  foreach(routes() as $key=>$target){if(in_array($key,['ask','search'],true)||canonical($key)!==href($key))continue;echo '<url><loc>'.esc(origin().href($key)).'</loc></url>';}
  echo '</urlset>';exit;
 }
 if($slug==='index.php'){header('Location: /',true,301);exit;}
 if(!array_key_exists($slug,routes())||!preg_match('~^(?:[a-z0-9-]+(?:/[a-z0-9-]+)*)?$~D',$slug)){http_response_code(404);header('X-Robots-Tag: noindex, follow');render('404',['title'=>'Page not found']);}
 $preferred=canonical($slug);
 if($raw!==$preferred){$q=$_SERVER['QUERY_STRING']??'';header('Location: '.$preferred.($q!==''?'?'.str_replace(["\r","\n"],'',$q):''),true,301);exit;}
 $target=routes()[$slug];
 if($target==='@home')render('home',['title'=>site()['name'].', '.site()['campus']]);
 if(str_starts_with($target,'@'))render(substr($target,1),['title'=>['@search'=>'Search','@ask'=>'Ask Lexicon','@parents'=>'Parent resource centre','@explore'=>'Explore our campus'][$target]??'School resources']);
 $p=page($target);
 if(!$p){http_response_code(404);render('404',['title'=>'Page not found']);}
 render('page',$p);
}
function render(string $view,array $p): never {
 $title=$p['title']??site()['name'];$description=$p['intro']??'Explore academics, admissions and school life at '.site()['name'].', '.site()['campus'].'.';
 $slug=trim(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/','/');
 $index=live()&&!in_array($view,['404','search','ask'],true);
 $canonical=origin().canonical($slug);
 header('Content-Type: text/html; charset=utf-8');
 require __DIR__.'/layout.php';exit;
}
require __DIR__.'/views.php';
