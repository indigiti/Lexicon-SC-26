"""Render independent campus static exports from verified source packs."""
import argparse, html, json, re, shutil
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from importlib.machinery import SourceFileLoader

ROOT = Path(__file__).resolve().parents[1]
restore = SourceFileLoader("restore", str(ROOT/"tools/restore-campus-source.py")).load_module()
E = lambda value: html.escape(str(value or ""), quote=True)
ASSETS = ROOT/"campus-engine"
GROUPS = {
    "Our school": ["about-us","vision-mission-values","leadership","lexicon-edge","faculty","facilities","awards-and-recognition","student-council"],
    "Academics": ["programmes","curriculum","assessment-pattern","academic-calendar","holiday-calendar","booklist"],
    "Admissions": ["admission-policy","faqs"],
    "Campus life": ["gallery","buzz","media"],
    "Disclosures": ["mandatory-disclosure","mandatory-disclosure/general-information-2","mandatory-disclosure/mandatory-disclosure-2","mandatory-disclosure/important-documents","mandatory-disclosure/information","mandatory-disclosure/school-infrastructure","mandatory-disclosure/self-certification-proforma","mandatory-disclosure/staff"],
    "Contact": ["contact","careers-join-us"],
}
ALLOWED = set("h2 h3 h4 h5 h6 p ul ol li strong b em i sup sub br a img figure figcaption table thead tbody tfoot tr th td blockquote span div".split())
VOID = {"br","img"}

def read(p):
    return json.loads(p.read_text(encoding="utf-8"))

class Clean(HTMLParser):
    def __init__(self, site, current):
        super().__init__(convert_charrefs=True)
        self.site, self.current = site, current
        self.output, self.stack = [], []
    def handle_starttag(self, tag, attrs):
        if tag not in ALLOWED: return
        a = dict(attrs)
        if tag == "img":
            src = a.get("src","")
            if not src: return
            self.output.append(self.site.image({"src":src,"alt":a.get("alt","School image")}))
            return
        if tag == "a":
            href = self.site.href(a.get("href",""))
            if not href:
                self.stack.append((tag,False))
                return
            extra = ' rel="noopener noreferrer"' if href.startswith("https://") else ""
            self.output.append('<a href="'+E(href)+'"'+extra+'>')
        elif tag in ("td","th"):
            attrs = "".join(f' {k}="{int(a[k])}"' for k in ("rowspan","colspan") if str(a.get(k,"")).isdigit() and 1<=int(a[k])<=100)
            self.output.append("<"+tag+attrs+">")
        elif tag == "table":
            self.output.append('<div class="table-scroll" tabindex="0" aria-label="Scrollable table"><table>')
        else: self.output.append("<"+tag+">")
        if tag not in VOID: self.stack.append((tag,True))
    def handle_endtag(self, tag):
        if tag not in ALLOWED or tag in VOID: return
        if not any(t==tag for t,_ in self.stack): return
        while self.stack:
            t, emitted = self.stack.pop()
            if emitted: self.output.append("</"+t+">"+("</div>" if t=="table" else ""))
            if t==tag: break
    def handle_data(self, data):
        self.output.append(E(data))
    def finish(self):
        self.close()
        while self.stack:
            t, emitted = self.stack.pop()
            if emitted: self.output.append("</"+t+">"+("</div>" if t=="table" else ""))
        return "".join(self.output)

class Site:
    def __init__(self, campus, prefix):
        self.root = ROOT/campus
        self.out = self.root/"out"
        self.prefix = prefix.rstrip("/")
        self.site = read(self.root/"content/site.json")
        self.routes = {r["slug"]:r for r in read(self.root/"content/routes.json")}
        self.aliases = self.site["aliases"]
        self.config = read(self.root/"config/integrations.json")
        self.audit = read(self.root/"content/source-audit.json")
        self.media = {}
        for p in (self.root/"content/experience").glob("*.json"):
            self.collect(read(p))
        self.collect(self.site)
    def collect(self, v):
        if isinstance(v,dict):
            if v.get("original") and str(v.get("src","")).startswith("/assets/"):
                self.media[v["original"]] = v["src"]
            for item in v.values(): self.collect(item)
        elif isinstance(v,list):
            for item in v: self.collect(item)
    def path(self, slug=""):
        return self.prefix+"/"+(slug.strip("/")+"/" if slug else "")
    def href(self, value):
        if not value or not isinstance(value,str): return ""
        if value.startswith("#"): return value
        if value.startswith(("mailto:","tel:")): return value if not re.search(r"[\r\n]",value) else ""
        url = urlsplit(value)
        if url.scheme and url.scheme!="https": return ""
        if value.startswith("//"): return ""
        if url.netloc and url.netloc != urlsplit(self.site["origin"]).netloc: return value if url.scheme=="https" else ""
        if url.path.startswith("/assets/"):
            if (self.root/"public"/url.path.lstrip("/")).is_file(): return self.prefix+url.path
            return ""
        slug = url.path.strip("/")
        if slug in self.aliases: slug=self.aliases[slug]
        if slug in self.routes or slug=="": return self.path(slug)
        return urljoin(self.site["origin"]+"/",value)
    def image(self, obj):
        src = obj.get("src","")
        src = self.media.get(src,src)
        alt = E(obj.get("alt") or "Campus photograph")
        if src.startswith("/assets/") and (self.root/"public"/src.lstrip("/")).is_file():
            dims = "".join(f' {k}="{int(obj[k])}"' for k in ("width","height") if isinstance(obj.get(k),int) and obj[k]>0)
            return f'<img src="{E(self.prefix+src)}" alt="{alt}"{dims} loading="lazy" decoding="async">'
        original = obj.get("original") or src
        if urlsplit(original).scheme=="https":
            return f'<a class="media-source" href="{E(original)}" rel="noopener noreferrer">View original image: {alt}</a>'
        return ""
    def clean(self, raw, slug):
        if slug=="leadership":
            raw = re.sub(r'<p>(“From the day we embarked[\s\S]*?nurture!”)</p>',lambda m:"<p>"+m.group(1).replace("</p><p>"," ")+"</p>",raw,count=1)
        # Captured image anchors can retain their exact source even when img src was stripped.
        raw = re.sub(r'<a\b[^>]*href="([^"]+)"[^>]*>\s*(?:<figure>)?\s*<img\b[^>]*>\s*(?:</figure>)?\s*</a>',lambda m:self.image({"src":m.group(1),"original":m.group(1),"alt":"Campus photograph"}) if re.search(r'\.(?:png|jpe?g|webp)(?:\?|$)',m.group(1),re.I) else m.group(0),raw)
        p = Clean(self,slug);p.feed(raw);return p.finish()
    def link(self, slug, label=None):
        return f'<a href="{E(self.path(slug))}">{E(label or self.routes[slug]["title"])}</a>'
    def links(self, slugs):
        return "".join(self.link(s) for s in slugs if s in self.routes)
    def sections(self, experience, slug):
        result=[]
        for s in experience["sections"]:
            kind=s["kind"]; items=s.get("items",[])
            title=f'<h2>{E(s["title"])}</h2>'
            if kind=="story":
                result.append('<section class="panel source-content">'+self.clean(s.get("html",""),slug)+'</section>')
            elif kind in ("documents","videos","press"):
                links=[]
                for item in items:
                    href=self.href(item.get("href",""))
                    if href: links.append(f'<a class="resource" href="{E(href)}" rel="noopener noreferrer">{E(item["title"])} <span aria-hidden="true">↗</span></a>')
                result.append('<section class="panel">'+title+'<div class="resources">'+"".join(links)+'</div></section>')
            elif kind=="faq":
                result.append('<section class="panel">'+title+"".join(f'<details><summary>{E(i["title"])}</summary><div class="source-content">{self.clean(i.get("html",""),slug)}</div></details>' for i in items)+'</section>')
            elif kind in ("profiles","awards"):
                cards=[]
                for i in items:
                    name=i["title"]
                    if kind=="profiles" and name=="She is the proud recepient of" and "Anju Luthra" in i.get("html",""):
                        name="Mrs. Anju Luthra"
                    cards.append(f'<article class="profile"><div>{self.image(i.get("image",{}))}</div><div class="source-content"><h3>{E(name)}</h3>{self.clean(i.get("html",""),slug)}</div></article>')
                result.append('<section class="panel">'+title+"".join(cards)+'</section>')
            elif kind=="albums":
                albums=[]
                for i in items:
                    photos="".join(f'<figure>{self.image(m)}</figure>' for m in i.get("items",[]))
                    albums.append(f'<details class="album"><summary>{E(i["title"])}</summary><div class="photo-grid">{photos}</div></details>')
                result.append('<section class="panel">'+title+"".join(albums)+'</section>')
            else: raise ValueError("Unknown section type: "+kind)
        return "".join(result)
    def shell(self, title, body, slug):
        d=self.site
        nav="".join(f'<details><summary>{E(label)}</summary><div class="nav-menu">{self.links(slugs)}</div></details>' for label,slugs in GROUPS.items())
        logo=self.image({"src":d["logo"],"alt":d["name"]})
        footer="".join(f'<div><h3>{E(label)}</h3>{self.links(slugs[:4])}</div>' for label,slugs in GROUPS.items())
        recognition="".join(self.image(m) for m in d["recognition"])
        return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="strict-origin-when-cross-origin"><title>{E(title)} | {E(d["name"])}</title><link rel="stylesheet" href="{self.prefix}/assets/campus.css"><script defer src="{self.prefix}/assets/campus.js"></script></head><body data-campus="{E(d["slug"])}" data-base="{E(self.prefix)}"><a class="skip" href="#main">Skip to content</a><div class="top"><div class="wrap"><span>Learn · Grow · Excel · Innovate</span><a href="tel:{E(d["phone"])}">{E(d["phone"])}</a></div></div><header><div class="wrap header"><a class="brand" href="{self.path()}">{logo}<span>{E(d["name"])}</span></a><a class="button" href="{self.path("admission-policy")}">Admissions</a><a class="search-link" href="{self.path("search")}">Search</a><button type="button" id="menu-toggle" aria-controls="navigation" aria-expanded="false">Menu</button></div><nav id="navigation" class="wrap" aria-label="Main navigation">{nav}</nav></header><main id="main">{body}</main><section class="recognition wrap">{recognition}</section><footer><div class="wrap"><h2>{E(d["name"])}</h2><p>{E(d["address"])}</p><p><a href="tel:{E(d["phone"])}">{E(d["phone"])}</a> · <a href="mailto:{E(d["email"])}">{E(d["email"])}</a></p><p>CBSE affiliation: {E(d["affiliation"])} · UDISE: {E(d["udise"])}</p><div class="footer-grid">{footer}</div><p class="tagline"><span>Learning</span> <span>Growing</span> <span>Excelling</span> <span>Innovating</span></p><button id="privacy" hidden>Privacy settings</button></div></footer><aside class="mobile-actions"><a href="tel:{E(d["phone"])}">Call school</a><a href="{self.path("admission-policy")}">Admissions</a></aside></body></html>'''
    def write(self, slug, page):
        path=self.out/slug/"index.html" if slug else self.out/"index.html"
        path.parent.mkdir(parents=True,exist_ok=True);path.write_text(page,encoding="utf-8")
    def build(self):
        if self.out.exists(): shutil.rmtree(self.out)
        shutil.copytree(self.root/"public",self.out)
        for name in ("campus.css","campus.js"): shutil.copy2(ASSETS/name,self.out/"assets"/name)
        d=self.site
        for slug,r in self.routes.items():
            filename=slug.replace("/","__")+".json"
            experience=read(self.root/"content/experience"/filename)
            extra=""
            if slug=="admission-policy":
                extra=f'<section class="panel"><h2>Apply to {E(d["campus"])}</h2><a class="button" href="{E(d["admissions"])}">Continue to official admissions ↗</a></section>'
            elif slug=="contact":
                extra=f'<section class="panel"><h2>Contact our campus</h2><p>{E(d["address"])}</p><p><a href="tel:{E(d["phone"])}">{E(d["phone"])}</a> · <a href="mailto:{E(d["email"])}">{E(d["email"])}</a></p></section>'
            elif slug=="about-us":
                extra='<section class="panel"><h2>Discover our school</h2><div class="resources">'+self.links(["vision-mission-values","leadership","facilities","programmes","gallery"])+'</div></section>'
            hero=f'<section class="pagehero"><div class="wrap"><a href="{self.path()}">Home</a> / {E(experience["category"])}<h1>{E(r["title"])}</h1><p>{E(d["name"])}</p></div></section>'
            note=f'<p class="source-note">Original school information: <a href="{E(r["source"])}" rel="noopener noreferrer">View source page ↗</a>. Some photographs and documents are available only from the original source.</p>'
            self.write(slug,self.shell(r["title"],hero+'<div class="wrap page-content">'+extra+self.sections(experience,slug)+note+'</div>',slug))
        home=read(self.root/"content/experience/home.json")
        gallery=read(self.root/"content/experience/gallery.json")
        photos=[m for s in gallery["sections"] for a in s.get("items",[]) for m in a.get("items",[]) if str(m.get("src","")).startswith("/assets/")][:3]
        hero=f'<section class="homehero"><div class="wrap hero-grid"><div><p class="eyebrow">THE LEXICON SCHOOL GROUP · {E(d["campus"])}</p><h1>{E(d["headline"])}</h1><p>Believe in yourself.</p><a class="button" href="{self.path("admission-policy")}">Explore admissions</a> <a class="outline" href="{self.path("about-us")}">Discover our school</a></div><div class="hero-photos">'+"".join(self.image(m) for m in photos)+'</div></div></section>'
        tiles='<section class="panel"><p class="eyebrow">EXPLORE LEXICON</p><h2>A school for every stage of learning.</h2><div class="resources">'+self.links(["programmes","curriculum","facilities","gallery","buzz","awards-and-recognition","leadership","faqs"])+'</div></section>'
        self.write("",self.shell("Home",hero+'<div class="wrap page-content">'+tiles+self.sections(home,"")+'</div>',""))
        for alias, target in self.aliases.items():
            self.write(alias,self.shell(self.routes[target]["title"],f'<div class="wrap panel"><h1>{E(self.routes[target]["title"])}</h1><p>Continue to the current page.</p>{self.link(target)}</div>',alias))
        self.write("search",self.shell("Search",'<div class="wrap page-content"><h1>Search school information</h1><label for="search-input">Search pages and topics</label><input type="search" id="search-input" placeholder="e.g. admissions"><p id="search-status" role="status"></p><div id="search-results" class="resources"></div></div>',"search"))
        index=[{"title":r["title"],"href":self.path(s),"text":read(self.root/"content/pages"/(s.replace("/","__")+".json"))["text"][:12000]} for s,r in self.routes.items()]
        (self.out/"assets/search.json").write_text(json.dumps(index,ensure_ascii=False),encoding="utf-8")
        self.write("parents",self.shell("Parent resources",'<div class="wrap page-content"><h1>Parent resources</h1><div class="resources">'+self.links(["academic-calendar","holiday-calendar","booklist","curriculum","assessment-pattern","faqs","contact"])+'</div></div>',"parents"))
        self.write("explore",self.shell("Explore campus",'<div class="wrap page-content"><h1>Explore our campus</h1>'+self.sections(gallery,"gallery")+'</div>',"explore"))
        (self.out/"404.html").write_text(self.shell("Page not found",f'<div class="wrap page-content"><h1>Page not found</h1><a href="{self.path()}">Return to homepage</a></div>',"404"),encoding="utf-8")
        # Runtime configuration uses the existing HDP PHP policy, independently scoped by campus.
        api=self.out/"api";api.mkdir(exist_ok=True)
        token="WAG" if d["slug"]=="wagholi" else "KLN"
        for name in ("integration-policy.php","integration-config.php","integration-admin.php"):
            src=(ROOT/"webhdp/php/api"/name).read_text()
            src=src.replace("LEXICON_HDP_",f"LEXICON_{token}_").replace("hadapsar",d["slug"]).replace("Hadapsar",d["campus"])
            (api/name).write_text(src,encoding="utf-8")
        (api/"integration-defaults.json").write_text(json.dumps(self.config),encoding="utf-8")
        (api/"health.php").write_text('<?php header("Content-Type: application/json"); echo '+repr(json.dumps({"ok":True,"campus":d["slug"]},separators=(",",":")) )+';',encoding="utf-8")
        (api/".htaccess").write_text('<FilesMatch "^(integration-policy\\.php|integration-defaults\\.json)$">\nRequire all denied\n</FilesMatch>\n',encoding="utf-8")
        (self.out/".htaccess").write_text(f"Options -Indexes -MultiViews\nDirectoryIndex index.html\nErrorDocument 404 {self.prefix}/404.html\n",encoding="utf-8")
        print(f"{d['campus']}: {len(self.routes)} captured routes + home, aliases and tools; {len(self.audit['missing_image_urls'])} missing original image URLs recorded")

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--campus",choices=["webwag","webkln"],action="append");p.add_argument("--root-origin",action="store_true");args=p.parse_args()
    for campus in args.campus or ["webwag","webkln"]:
        restore.restore(campus)
        Site(campus,"" if args.root_origin else "/lexiconschoolgroup/"+campus).build()
