#!/usr/bin/env python3
"""Build isolated production archives without changing the staging exports."""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
SITES=json.loads(Path("production/sites.json").read_text())
LEGACY=json.loads(Path("production/legacy-campus-routes.json").read_text())
OUT=Path("production-packages")
OUT.mkdir(exist_ok=True)

def replace(path, old, new):
    s=path.read_text()
    assert old in s, (path,old)
    path.write_text(s.replace(old,new,1))

def write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(data)

def tracking(directory, key):
    cfg=SITES[key]
    write(directory/"assets/scripts/production-tracking.js", "window.LEXICON_SITE_TRACKING="+json.dumps(cfg,separators=(",",":"))+";\n"+Path("production/tracking.js").read_text())
    (directory/"api").mkdir(exist_ok=True)
    shutil.copyfile("production/activation.php", directory/"api/production-integrations.php")

def archive(directory,key):
    target=OUT/key
    target.mkdir(exist_ok=True)
    dest=target/f"lexicon-{key}-production.zip"
    paths=sorted(directory.rglob("*"))
    with ZipFile(dest,"w",ZIP_DEFLATED,compresslevel=6) as z:
        for p in paths:
            assert not p.is_symlink(),p
            name=p.relative_to(directory).as_posix()
            assert not any(x in {".git","node_modules","storage","private_html"} or x.startswith(".env") for x in p.relative_to(directory).parts),p
            info=ZipInfo(name+("/" if p.is_dir() else ""))
            info.create_system=3
            info.external_attr=((0o40755 if p.is_dir() else 0o100644)<<16)|(0x10 if p.is_dir() else 0)
            info.compress_type=ZIP_DEFLATED
            z.writestr(info,b"" if p.is_dir() else p.read_bytes())
    with ZipFile(dest) as z:
        assert z.testzip() is None
        assert all((i.external_attr>>16)&0o777==(0o755 if i.is_dir() else 0o644) for i in z.infolist())
    write(target/"SHA256SUMS.txt",hashlib.sha256(dest.read_bytes()).hexdigest()+"  "+dest.name+"\n")
    print(dest,dest.stat().st_size)

def group():
    directory=OUT/"group-work"
    if directory.exists():shutil.rmtree(directory)
    shutil.copytree("group-public-package/smoke",directory)
    shutil.copyfile("production/group-routing.php",directory/"app/Support/production-routing.php")
    shutil.copyfile("production/group-faq.php",directory/"app/Views/pages/legacy-faq.php")
    shutil.copyfile("production/group-gallery.php",directory/"app/Views/pages/legacy-gallery.php")
    index=directory/"index.php"
    replace(index,"require __DIR__ . '/app/bootstrap.php';","require __DIR__ . '/app/bootstrap.php';\nrequire __DIR__ . '/app/Support/production-routing.php';\nmigration_dispatch();")
    helpers=directory/"app/Support/helpers.php"
    replace(helpers,"return $path === '' ? '/' : $path;","return migration_path($path === '' ? '/' : $path);")
    replace(helpers,"return base_path() . $path;","return base_path() . migration_url($path);")
    replace(helpers,"$html = (string) ob_get_clean();","$html = (string) ob_get_clean();\n    $html = preg_replace_callback('~\\bhref=(\"|\\x27)(/(?!/)[^\"\\x27]*)\\1~i', static fn($m)=>'href='.$m[1].migration_url($m[2]).$m[1], $html) ?? $html;")
    replace(helpers,"$configured = rtrim(trim((string) (getenv('SITE_CANONICAL_ORIGIN') ?: '')), '/');","return migration_origin();\n    $configured = rtrim(trim((string) (getenv('SITE_CANONICAL_ORIGIN') ?: '')), '/');")
    replace(helpers,"function journal_preview_host(): bool\n{","function journal_preview_host(): bool\n{\n    return !migration_live();")
    layout=directory/"app/Views/layouts/main.php"
    replace(layout,"</head>",'''<?php if (!$isJournal && http_response_code() < 400): ?><link rel="canonical" href="<?= e(migration_origin().migration_url($current)) ?>"><meta property="og:title" content="<?= e($pageTitle) ?>"><meta property="og:description" content="<?= e($description) ?>"><?php endif; ?><script defer src="/assets/scripts/production-tracking.js"></script><meta name="apple-mobile-web-app-title" content="The Lexicon Schools"></head>''')
    # Use the original public campus domains, not the staging nested paths.
    for p in [*directory.glob("app/Views/**/*.php"),*directory.glob("content/*.json")]:
        s=p.read_text()
        for short,slug in [('wag','webwag'),('kln','webkln'),('hdp','webhdp')]:
            domain="https://"+SITES[short]["host"]
            s=s.replace("/lexiconschoolgroup/"+slug+"/",domain+"/").replace('"/'+slug+'/"','"'+domain+'/"').replace("'/"+slug+"/'","'"+domain+"/'")
        p.write_text(s)
    tracking(directory,"group")
    # Production tracking endpoint is a physical file, but group router dispatch
    # also handles it when a hosting configuration forwards all paths.
    for p in directory.rglob("*.php"):
        subprocess.run(["php","-l",str(p)],check=True,stdout=subprocess.DEVNULL)
    routes=json.loads((directory/"content/journal.json").read_text())
    assert len(routes)==21
    # Exercise the actual packaged PHP front controller for all preserved pages.
    retained=["/","/about-us/","/admission/","/achievements/","/press-media/","/privacy-policy/","/terms-conditions/","/become-a-teacher/","/lexipedia/","/faqs/","/gallery/","/thank-you/"]+["/"+p["slug"]+"/" for p in routes]
    for route in retained:
        code='$_SERVER["SCRIPT_NAME"]="/index.php";$_SERVER["REQUEST_URI"]=$argv[1];$_SERVER["REQUEST_METHOD"]="GET";$_SERVER["HTTP_HOST"]="lexiconedu.in";require "index.php";'
        env={**os.environ,"LEXICON_LAUNCH_APPROVED":"yes"}
        html=subprocess.check_output(["php","-r",code,route],cwd=directory,env=env)
        assert b"<html" in html and b"Page not found" not in html,(route,html[:200])
    write(OUT/"group"/"legacy-report.json",json.dumps({"retained":retained,"removed":["/chatbot/","/49299-2/","/maintenance/","/test/","/demo/"],"thankYou":"informational only; legacy submission integration not verified"},indent=2))
    archive(directory,"group")

def campus(key,workspace):
    directory=Path(workspace)/"out"
    assert (directory/"index.html").is_file()
    assert "/lexiconschoolgroup/" not in (directory/"index.html").read_text()
    tracking(directory,key)
    host=SITES[key]["host"]
    # Root export is built by Next, not by rewriting a nested JavaScript bundle.
    # Keep launch candidate noindex until operator explicitly changes launch controls.
    write(directory/"robots.txt","User-agent: *\nDisallow: /\n")
    paths=[]
    for p in sorted(directory.rglob("index.html")):
        route=p.parent.relative_to(directory).as_posix()
        route="" if route=="." else route
        if route.startswith(("assets/","_next/","api/")):continue
        paths.append(route)
        html=p.read_text()
        assert all("/lexiconschoolgroup/" not in src for src in re.findall(r'<script[^>]+src="([^"]+)"',html)),route
        # Existing source aliases must have only one preferred canonical URL.
        canonical="https://"+host+("/"+route+"/" if route else "/")
        html=re.sub(r'<link\b[^>]*rel="canonical"[^>]*>',"",html)
        html=re.sub(r'<meta\b[^>]*name="robots"[^>]*>',"",html)
        html=html.replace("</head>",'<meta name="robots" content="noindex, nofollow"><link rel="canonical" href="'+canonical+'"><script defer src="/assets/scripts/production-tracking.js"></script></head>',1)
        p.write_text(html)
    urls=["https://"+host+("/"+x+"/" if x else "/") for x in paths if x not in ("ask","search")]
    xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join("<url><loc>"+u+"</loc></url>" for u in urls)+"</urlset>"
    write(directory/"page-sitemap.xml",xml)
    index='<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://'+host+'/page-sitemap.xml</loc></sitemap></sitemapindex>'
    write(directory/"sitemap.xml",index)
    write(directory/"sitemap_index.xml",index)
    write(directory/".htaccess","Options -Indexes -MultiViews\nDirectoryIndex index.html\nErrorDocument 404 /404.html\n<FilesMatch \"^(integration-defaults\\.json|integration-policy\\.php)$\">\nRequire all denied\n</FilesMatch>\n")
    # Report missing legacy pages without fabricating replacement content or retirement.
    missing=sorted(set(LEGACY[key])-set(paths))
    write(OUT/key/"legacy-report.json",json.dumps({"preserved":sorted(set(LEGACY[key])&set(paths)),"unresolved":missing,"launchBlocked":bool(missing)},indent=2))
    print(key,"unresolved legacy URLs:",missing)
    archive(directory,key)

if sys.argv[1]=="group":group()
else:campus(sys.argv[1],sys.argv[2])
