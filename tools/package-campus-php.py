#!/usr/bin/env python3
"""Assemble native PHP campuses using reviewed source JSON and compiled design CSS."""
import json, pathlib, re, shutil, subprocess, sys, os, zipfile, hashlib
from html import unescape
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
P=pathlib.Path
root=P(__file__).resolve().parents[1]
os.chdir(root)
key, workspace=sys.argv[1:3]
assert key in ('wag','kln','hdp')
src=P(workspace)
out=P('campus-php-packages')/key
dest=out/'work'
if dest.exists():shutil.rmtree(dest)
dest.mkdir(parents=True)
def read(p):return json.loads(p.read_text())
def write(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s)
def copy(a,b):b.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(a,b)
def dump(p,x):write(p,json.dumps(x,ensure_ascii=False,indent=2))
def tree(a,b):shutil.copytree(a,b,dirs_exist_ok=True)
for name in ('index.php','.htaccess'):copy(P('campus-php')/name,dest/name)
tree(P('campus-php/app'),dest/'app')
write(dest/'app/.htaccess','Require all denied\n')
write(dest/'content/.htaccess','Require all denied\n')
site=read(src/'content/site.json')
sites=read(P('production/sites.json'))
config=sites[key]
legacy=read(P('production/legacy-campus-routes.json'))[key]
dump(dest/'content/site.json',site)
for name in ('image-dimensions','recovered-media','testimonials','publishing','admission-tools','responsive-media','parity-media'):
 p=src/'content'/f'{name}.json'
 if p.is_file():copy(p,dest/'content'/p.name)
# Approved source pack content, never generated complete HTML pages.
tree(src/'content/experience',dest/'content/experience')
if key=='hdp':
 local=read(dest/'content/experience/lexicon-edge.json')
 common=read(P('content/lexicon-edge.json'))
 common['source']=local['source']
 for section in common['sections']:
  section['items']=next((s.get('items',[]) for s in local['sections'] if s['title']==section['title']),[])
 dump(dest/'content/experience/lexicon-edge.json',common)
routes={'':'@home','parents':'@parents','explore':'@explore','ask':'@ask','search':'@search'}
for r in read(src/'content/routes.json'):
 slug=r['slug'];assert re.fullmatch(r'[a-z0-9-]+(?:/[a-z0-9-]+)*',slug)
 p=dest/'content/experience'/(slug.replace('/','__')+'.json')
 assert p.exists(),p
 routes[slug]=slug
preferred={}
for alias,target in site.get('aliases',{}).items():
 alias=alias.strip('/');target=target.strip('/')
 if target in routes and re.fullmatch(r'[a-z0-9-]+(?:/[a-z0-9-]+)*',alias):
  routes[alias]=routes[target]
  if alias in legacy and target not in legacy:preferred[target]=alias
  else:preferred[alias]=target
# Preserve Wagholi flat disclosure paths as the preferred URLs.
if key=='wag':
 for slug in list(routes):
  if slug.startswith('mandatory-disclosure/'):
   alias=slug.split('/',1)[1]
   if alias in legacy:
    routes[alias]=routes[slug];preferred[slug]=alias;preferred.pop(alias,None)
navigation=[]
groups=[('About Us',['about-us','vision-mission-values','leadership','awards-and-recognition','faculty','media']),('Mandatory Disclosure',[s for s in routes if s.startswith('mandatory-disclosure/')]),('Our School',['lexicon-edge','facilities','student-council','faqs']),('Academics',['programmes','assessment-pattern','academic-calendar','holiday-calendar','booklist','curriculum','buzz'])]
titles={r['slug']:r['title'] for r in read(src/'content/routes.json')}
navigation.append({'title':'Home','href':'/'})
for title,slugs in groups:
 items=[[titles.get(s,s.split('/')[-1].replace('-',' ').title()),s] for s in slugs if s in routes]
 if items:navigation.append({'title':title,'items':items})
 if title=='Our School':navigation.append({'title':'Admissions','href':'/admission-policy/'})
for title,slug in [('Gallery','gallery'),('Careers','careers-join-us'),('Contact','contact')]:
 if slug in routes:navigation.append({'title':title,'href':'/'+slug+'/'})
# Reuse optimized media and compiled stylesheet assets; do not ship React/Next JS.
export=src/'out'
for folder in ('assets','wp-content'):
 if (export/folder).is_dir():tree(export/folder,dest/folder)
styles=[]
static=export/'_next/static'
assert static.is_dir()
for p in sorted(static.rglob('*')):
 if p.is_file() and (p.suffix=='.css' or 'media' in p.relative_to(static).parts):
  target=dest/'assets/design'/p.relative_to(static)
  copy(p,target)
  if p.suffix=='.css':
   text=target.read_text().replace('/_next/static/','/assets/design/')
   target.write_text(text)
   styles.append('/'+target.relative_to(dest).as_posix())
assert styles
# Preserve CSS ordering from the compiled homepage when available.
homehtml=(export/'index.html').read_text()
ordered=[]
for h in re.findall(r'<link\b[^>]*href="([^"]+\.css)"[^>]*>',homehtml):
 path=h.replace('/_next/static/','/assets/design/')
 if path in styles and path not in ordered:ordered.append(path)
styles=ordered+[s for s in styles if s not in ordered]
for name in ('native-campus.css','native-campus.js'):
 copy(P('campus-php/assets')/name,dest/'assets'/('styles' if name.endswith('.css') else 'scripts')/name)
# Transpile only the original vanilla DOM motion effect, not React.
motion=(src/'components/compact-motion.tsx').read_text()
start=motion.index('const slidesData=')
end=motion.index('export function CompactMotion')
pre=motion[start:end]
body=motion.split('useEffect(()=>{',1)[1].split('return()=>{controller.abort()',1)[0]
body=body.replace('const target=ref.current;','const target=document.querySelector<HTMLDivElement>(".compact-home");')
write(out/'motion.ts',pre+'\n(()=>{'+body+'})();\n')
subprocess.run(['node','-e','const fs=require("fs"),ts=require(process.argv[1]); const s=fs.readFileSync(process.argv[2],"utf8"); fs.writeFileSync(process.argv[3],ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText);',str((src/'node_modules/typescript').resolve()),str(out/'motion.ts'),str(dest/'assets/scripts/compact-motion.js')],check=True)
home=src/'content/hero-home.html'
if not home.exists():home=src/'content/compact-home.html'
copy(home,dest/'content/home.fragment')
# Build the native homepage stories from approved campus data, rather
# than depending on markup conventions in a generated React export.
from html import escape
buzz=read(dest/'content/experience/buzz.json')
assert buzz.get('sections'),f'{key}: missing approved Buzz content'
def valid_href(value):
 return isinstance(value,str) and (value.startswith('/') and not value.startswith('//') or value.startswith('https://'))
def link(value):
 assert valid_href(value),f'{key}: invalid admissions link'
 return escape(value,quote=True)
cards=[]
for section in buzz['sections']:
 for item in section.get('items',[]):
  if not isinstance(item,dict):continue
  title=item.get('title') or item.get('alt') or 'Lexicon Buzz'
  img=item.get('image') or item.get('src')
  if isinstance(img,dict):img=img.get('src')
  if valid_href(img):
   cards.append('<a class="card" href="/buzz/"><div class="media"><img loading="lazy" decoding="async" src="'+link(img)+'" alt="'+escape(str(title),quote=True)+'"></div><div class="body"><h3>'+escape(str(title))+'</h3><p>Explore school updates</p></div></a>')
  if len(cards)>=3:break
 if len(cards)>=3:break
stories='<section class="section" id="buzz"><div class="wrap"><div class="sectionhead"><h2>Buzz.</h2><a class="btn outline" href="/buzz/">All updates</a></div><div class="grid">'+''.join(cards)+'</div></div></section>'
stories+='<section class="section"><div class="wrap"><div class="sectionhead"><div><div class="eyebrow">ADMISSIONS</div><h2>Believe in your next chapter.</h2></div><div class="actions"><a class="btn gold" href="'+link(site['admissions'])+'">Apply now</a><a class="btn outline" href="'+link(site['midterm'])+'">Mid-term admissions</a></div></div></div></section>'
write(dest/'content/stories.fragment',stories)
if not (dest/'content/admission-tools.json').exists():
 p=read(dest/'content/experience/admission-policy.json');rules={};docs=[]
 for s in p['sections']:
  m=re.search(r'Age Criteria for Session (\d{4}-\d{2})',s['title'])
  html=s.get('html','')
  if m:
   items=[]
   for row in re.findall(r'<tr\b[^>]*>([\s\S]*?)</tr>',html):
    cells=[unescape(re.sub('<[^>]+>','',x)).strip() for x in re.findall(r'<td\b[^>]*>([\s\S]*?)</td>',row)]
    if len(cells)>=2:
     years=re.findall(r'\b20\d{2}\b',cells[1])
     if years and len(set(years))==1:items.append({'name':cells[0],'year':int(years[0])})
   if items:rules[m[1]]=items
  if s['title']=='List of Documents':docs=[unescape(re.sub('<[^>]+>','',x)).strip() for x in re.findall(r'<li>([\s\S]*?)</li>',html)]
 dump(dest/'content/admission-tools.json',{'rules':rules,'documents':docs})
# Existing production branding and separate tracking config.
for name in ('favicon.ico','favicon.svg','favicon-96x96.png','apple-touch-icon.png','icon-192.png','icon-512.png','site.webmanifest'):
 copy(export/name,dest/name)
branding='<link rel="icon" href="/favicon.ico"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">'
schema={'@context':'https://schema.org','@type':'School','name':site['name']+', '+site['campus'],'url':'https://'+config['host']+'/'}
write(dest/'content/branding.fragment',branding+'<script type="application/ld+json">'+json.dumps(schema)+'</script>')
copy(export/'assets/scripts/production-tracking.js',dest/'assets/scripts/production-tracking.js')
copy(P('production/activation.php'),dest/'api/production-integrations.php')
# Explicit launch gate: never activate indexing while missing legacy content remains.
missing=sorted(set(legacy)-set(routes))
dump(dest/'content/deployment.json',{'host':config['host'],'routes':routes,'preferred':preferred,'navigation':navigation,'styles':styles,'unresolved':missing})
for p in dest.rglob('*.php'):subprocess.run(['php','-l',str(p)],check=True,stdout=subprocess.DEVNULL)
for p in dest.glob('assets/scripts/*.js'):
 if p.name in ('native-campus.js','compact-motion.js','production-tracking.js'):subprocess.run(['node','--check',str(p)],check=True)
code='$_SERVER["REQUEST_URI"]=$argv[1];$_SERVER["REQUEST_METHOD"]="GET";$_SERVER["HTTP_HOST"]=$argv[2];require "index.php";'
image_issues=[]
class ImageAudit(HTMLParser):
 def __init__(self,route):
  super().__init__();self.route=route
 def handle_starttag(self,tag,attrs):
  if tag!='img':return
  attr=dict(attrs);sources=[attr.get('src','')]
  sources.extend(v.strip().split()[0] for v in attr.get('srcset','').split(',') if v.strip())
  for url in sources:
   if not url:continue
   p=urlsplit(url)
   if p.scheme=='data':continue
   if p.netloc and p.netloc!=config['host']:
    image_issues.append({'route':self.route,'url':url,'status':'external-not-verified'});continue
   local=dest/unquote(p.path).lstrip('/')
   if not local.is_file():image_issues.append({'route':self.route,'url':url,'status':'missing-local-file'})
for slug,target in routes.items():
 if slug in preferred:continue
 route='/'+slug+'/' if slug else '/'
 html=subprocess.check_output(['php','-r',code,route,config['host']],cwd=dest,stderr=subprocess.STDOUT)
 assert b'<!doctype html>' in html and b'Page not found' not in html,(route,html[:300])
 assert b'Warning:' not in html and b'Fatal error' not in html,(route,html[:300])
 assert b'/_next/' not in html,route
 ImageAudit(route).feed(html.decode('utf-8'))
assert not list(dest.rglob('index.html'))
# No Next.js payloads or complete pre-rendered pages.
assert not (dest/'_next').exists()
report={'architecture':'native PHP SSR','retained':sorted(set(legacy)&set(routes)),'unresolved':missing,'canonicalAliases':preferred,'launchBlocked':bool(missing),'routesRendered':len(routes)-len(preferred),'visualParity':'requires independent browser comparison'}
dump(out/'legacy-report.json',report)
dump(out/'image-audit.json',{'issues':image_issues,'missingLocal':sum(x['status']=='missing-local-file' for x in image_issues),'externalUnverified':sum(x['status']=='external-not-verified' for x in image_issues)})
target=out/f'lexicon-{key}-php-production.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(dest.rglob('*')):
  assert not p.is_symlink()
  n=p.relative_to(dest).as_posix();info=zipfile.ZipInfo(n+('/' if p.is_dir() else ''));info.create_system=3;info.external_attr=((0o40755 if p.is_dir() else 0o100644)<<16)|(0x10 if p.is_dir() else 0);info.compress_type=zipfile.ZIP_DEFLATED
  z.writestr(info,b'' if p.is_dir() else p.read_bytes())
with zipfile.ZipFile(target) as z:assert z.testzip() is None
write(out/'SHA256SUMS.txt',hashlib.sha256(target.read_bytes()).hexdigest()+'  '+target.name+'\n')
print(key,target.stat().st_size,report)
