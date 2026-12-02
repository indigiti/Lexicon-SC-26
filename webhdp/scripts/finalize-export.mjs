import fs from 'node:fs';import assert from 'node:assert/strict';import path from 'node:path';
const origin='https://hadapsar.lexiconedu.in';const enabled=process.env.LEXICON_PRODUCTION_ORIGIN===origin&&!process.env.NEXT_PUBLIC_BASE_PATH&&process.env.LEXICON_PRODUCTION_APPROVED==='yes';
const routes=JSON.parse(fs.readFileSync('content/routes.json','utf8'));const all=['',...routes.map(r=>r.slug),'parents','explore','ask','search'];
for(const slug of all){const html=fs.readFileSync(path.join('out',slug,'index.html'),'utf8');assert(html.includes('<html'));if(!enabled)assert(/name="robots" content="[^"]*noindex/.test(html),'Preview not noindex: '+slug);}
// React may emit a redundant same-origin preconnect when bundled fonts are used.
 // Remove only the root preconnect hint, not navigation links or asset references.
function cleanHints(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())cleanHints(file);else if(entry.isFile()&&entry.name.endsWith('.html')){const html=fs.readFileSync(file,'utf8');const next=html.replace(/<link\b[^>]*>/gi,tag=>/\brel=["']preconnect["']/i.test(tag)&&/\bhref=["']\/["']/i.test(tag)?'':tag);if(next!==html)fs.writeFileSync(file,next);}}}
cleanHints('out');
fs.writeFileSync('out/robots.txt',enabled?'User-agent: *\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
if(enabled){const urls=all.filter(s=>s!=='search'&&s!=='ask').map(s=>'<url><loc>'+origin+(s?'/'+s+'/':'/')+'</loc></url>');fs.writeFileSync('out/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>\n');}else if(fs.existsSync('out/sitemap.xml'))fs.unlinkSync('out/sitemap.xml');
for(const forbidden of ['staff','content','backend','.git','node_modules','asset-packs'])assert(!fs.existsSync('out/'+forbidden),'Private source exposed: '+forbidden);console.log('Export indexing:',enabled?'approved production':'disabled for preview');
