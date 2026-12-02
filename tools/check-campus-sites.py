import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]
class Links(HTMLParser):
    def __init__(self):
        super().__init__();self.links=[];self.imgs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ("a","link") and "href" in a:self.links.append(a["href"])
        if tag=="script" and "src" in a:self.links.append(a["src"])
        if tag=="img":self.imgs.append(a.get("src",""))

for campus,slug in [("webwag","wagholi"),("webkln","kalyani-nagar")]:
    root=ROOT/campus;out=root/"out";prefix="/lexiconschoolgroup/"+campus
    routes=json.loads((root/"content/routes.json").read_text())
    site=json.loads((root/"content/site.json").read_text())
    cfg=json.loads((out/"api/integration-defaults.json").read_text())
    assert cfg["campus"]==slug and not cfg["enabled"]
    assert all(not p["enabled"] for p in cfg["providers"].values())
    assert not (out/"source-pack").exists()
    for r in routes:assert (out/r["slug"]/"index.html").is_file(),r
    for a in site["aliases"]:assert (out/a/"index.html").is_file(),a
    for page in out.rglob("*.html"):
        body=page.read_text();assert f'data-campus="{slug}"' in body,page
        assert 'noindex,nofollow' in body and site["name"] in body
        p=Links();p.feed(body)
        for link in p.links+p.imgs:
            assert link and not link.lower().startswith(("javascript:","data:")), (page,link)
            if link.startswith("/"):
                assert link.startswith(prefix+"/"),(page,link)
                target=out/urlsplit(link).path[len(prefix)+1:]
                assert target.is_file() or (target/"index.html").is_file(),(page,link)
        assert all(x.startswith(prefix+"/assets/") for x in p.imgs),(page,p.imgs)
    print(campus,"all local routes and image references verified")
