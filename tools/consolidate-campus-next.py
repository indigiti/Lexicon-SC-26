#!/usr/bin/env python3
"""Move Next HTML and App Router payloads to a protected manifest-backed PHP router."""
import hashlib,json,shutil,subprocess,sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
site=Path(sys.argv[1]).resolve()
host=sys.argv[2]
private=site/'app/next-pages'
assert not private.exists(),private
private.mkdir(parents=True)
files={}
def register(url,source,kind):
    assert url not in files or files[url]['file']==hashlib.sha256(source.read_bytes()).hexdigest(),url
    data=source.read_bytes()
    name=hashlib.sha256(data).hexdigest()
    (private/name).write_bytes(data)
    files[url]={'file':name,'type':kind}
    return files[url]

# Only relocate generated routes, never assets, PHP APIs or verification files.
# Preserve each Next payload's exact public URL (including segment prefetch files).
routes=[p.parent for p in site.rglob('index.html') if not any(v in {'assets','api','_next','wp-content','app','content'} for v in p.relative_to(site).parts[:-1])]
assert site in routes
error=site/'404.html'
if not error.is_file():error=site/'404/index.html'
assert error.is_file()
error_entry=register('/404.html',error,'html')
moved=set()
for folder in sorted(routes):
    rel=folder.relative_to(site).as_posix()
    prefix='' if rel=='.' else '/'+rel
    page=folder/'index.html'
    register(prefix+'/',page,'html')
    # Direct index.html requests keep their exported response; PHP canonical URLs
    # are otherwise the original trailing-slash routes.
    register(prefix+'/index.html',page,'html')
    moved.add(page)
    for p in folder.iterdir():
        if p.is_file() and p.suffix=='.txt' and (p.name=='index.txt' or p.name.startswith('__next')):
            register(prefix+'/'+p.name,p,'rsc' if p.name!='index.txt' else 'txt')
            moved.add(p)
        elif p.is_dir() and (p.name.startswith('__next') or p.name.endswith('.segments')):
            for f in p.rglob('*'):
                if f.is_file():
                    assert f.suffix in {'.txt','.rsc','.json'},f
                    register('/'+f.relative_to(site).as_posix(),f, 'json' if f.suffix=='.json' else 'rsc')
                    moved.add(f)
# Some Next versions emit sibling /route.txt flight payloads or additional
# route/segment files. Preserve their exact URL and content byte-for-byte.
for p in sorted(site.rglob('*')):
    if not p.is_file() or p in moved:continue
    rel=p.relative_to(site)
    if rel.parts[0] in {'assets','api','_next','wp-content','app','content'}:continue
    if p.suffix in {'.rsc','.txt'} and (p.suffix=='.rsc' or p.name.startswith('__next') or p.with_suffix('').is_dir()):
        register('/'+rel.as_posix(),p,'rsc' if p.suffix=='.rsc' else 'txt')
        moved.add(p)
    elif p==error:
        moved.add(p)
for p in moved:p.unlink()
for p in sorted((x for x in site.rglob('*') if x.is_dir()),key=lambda x:len(x.parts),reverse=True):
    if p==private or private in p.parents:continue
    if not any(p.iterdir()):p.rmdir()
(private/'manifest.json').write_text(json.dumps({'host':host,'files':files,'error':error_entry},separators=(',',':')))
(site/'app/.htaccess').write_text('Require all denied\n')
shutil.copyfile(ROOT/'production/campus-front-controller.php',site/'index.php')
(site/'.htaccess').write_text("""Options -Indexes -MultiViews
DirectoryIndex index.php
RewriteEngine On
RewriteRule ^(?:app|content|storage|private_html)(?:/|$) - [F,L,NC]
RewriteRule (^|/)\\. - [F,L]
<FilesMatch "^(integration-defaults\\.json|integration-policy\\.php)$">
Require all denied
</FilesMatch>
# PHP endpoints and compiled assets keep their original URLs.
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]
RewriteRule ^ index.php [L,QSA]
""")
subprocess.run(['php','-l',str(site/'index.php')],check=True)
code='$_SERVER["REQUEST_METHOD"]="GET";$_SERVER["HTTP_HOST"]=$argv[1];$_SERVER["REQUEST_URI"]=$argv[2];require "index.php";'
for url,entry in files.items():
    result=subprocess.check_output(['php','-r',code,host,url],cwd=site)
    assert hashlib.sha256(result).hexdigest()==entry['file'],url
# Ensure canonical pages are not still publicly materialized.
assert not (site/'index.html').exists()
print(host,'PHP front controller verified',len(files),'HTML/payload URLs')
