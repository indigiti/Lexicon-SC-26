#!/usr/bin/env python3
"""Next static export from the approved Group PHP pages, preserving canonical routing."""
import hashlib, json, os, re, shutil, subprocess, sys
from pathlib import Path
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]
site=Path(sys.argv[1]).resolve()
workspace=ROOT/'group-next'
env={**os.environ,'LEXICON_LAUNCH_APPROVED':'yes','NEXT_TELEMETRY_DISABLED':'1'}
code='$_SERVER["SCRIPT_NAME"]="/index.php";$_SERVER["REQUEST_URI"]=$argv[1];$_SERVER["REQUEST_METHOD"]="GET";$_SERVER["HTTP_HOST"]="lexiconedu.in";$_SERVER["HTTPS"]="on";require "index.php";'
def php(route):
    return subprocess.check_output(['php','-r',code,route],cwd=site,env=env).decode('utf-8')
routes=set()
for sitemap in ('/page-sitemap.xml','/post-sitemap.xml'):
    xml=ET.fromstring(php(sitemap))
    for node in xml.findall('{*}url/{*}loc'):
        u=urlsplit(node.text)
        assert u.netloc=='lexiconedu.in' and re.fullmatch(r'/(?:[a-z0-9-]+/)*[a-z0-9-]*/?',u.path),u
        routes.add(u.path)
assert '/' in routes and '/lexipedia/' in routes and len(routes)>=33
rows={}
for route in sorted(routes):
    html=php(route)
    head=re.search(r'<head>(.*?)</head>',html,re.S|re.I)
    body=re.search(r'(<body\b[^>]*>)(.*?)</body>',html,re.S|re.I)
    assert head and body and 'Page not found' not in html,route
    rows[route]={'head':head[1],'bodyTag':body[1],'body':body[2]}
assert len({r.rstrip('/') for r in rows})==len(rows),'duplicate Next route'
(workspace/'route-data.json').write_text(json.dumps(rows,ensure_ascii=False))
# Reuse the exact Next/React installation already resolved for the campus build.
modules=workspace/'node_modules'
if not modules.exists():modules.symlink_to(ROOT/'webhdp/node_modules',target_is_directory=True)
assert (modules/'next/dist/bin/next').is_file()
subprocess.run(['node',str(modules/'next/dist/bin/next'),'build','--webpack'],cwd=workspace,env=env,check=True)
export=workspace/'out'
shutil.copytree(export/'_next',site/'_next',dirs_exist_ok=True)
private=site/'app/group-next-pages'
private.mkdir(exist_ok=True)
manifest={}
for route,row in rows.items():
    slug=route.strip('/')
    source=export/(slug+'.html' if slug else 'index.html')
    assert source.is_file(),(route,source)
    html=source.read_text()
    # Keep Next's generated bootstrap and hydration scripts; preserve original
    # canonical/OG/schema, styles and scripts without duplicate viewport/charset.
    old_head=re.sub(r'<meta\b[^>]*(?:charset\s*=|name=["\x27]viewport["\x27])[^>]*>', '',row['head'],flags=re.I)
    html=html.replace('</head>',old_head+'<style>#__next,.group-react-page{display:contents}</style></head>',1)
    html=re.sub(r'<body\b[^>]*>',lambda _:row['bodyTag'],html,count=1,flags=re.I)
    assert '__NEXT_DATA__' in html and '/_next/' in html and row['body'] in html,route
    file=hashlib.sha256(route.encode()).hexdigest()+'.html'
    (private/file).write_text(html)
    manifest[route]=file
(private/'manifest.json').write_text(json.dumps(manifest,indent=2))
# PHP remains the canonical router and backend. Never export query-dependent
# responses or use arbitrary request paths as filesystem paths.
for route in sorted(routes):
    html=php(route)
    assert '__NEXT_DATA__' in html and '/_next/' in html,route
print('Group Next.js static routes verified:',len(routes))
