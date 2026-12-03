import fs from 'node:fs';
import assert from 'node:assert/strict';
for(const campus of ['webhdp','webwag','webkln']){
 const audit=JSON.parse(fs.readFileSync('seo-audit/'+campus+'.json','utf8'));
 assert(!audit.production);
 for(const r of audit.routes){
  const h=fs.readFileSync(campus+'/out/'+(r.slug?r.slug+'/':'')+'index.html','utf8');
  const head=h.match(/<head>([\s\S]*?)<\/head>/i)?.[1]||'';
  assert.equal([...head.matchAll(/<title>/g)].length,1,r.slug+' duplicate title');
  assert.equal([...head.matchAll(/<meta\b[^>]*name="description"/g)].length,1,r.slug+' duplicate description');
  assert(head.includes('name="robots" content="noindex, nofollow"'));
  assert(head.includes('property="og:title"')&&head.includes('name="twitter:card"'));
  assert(!/rel="canonical"/.test(head),'Staging canonical leak');
  assert(!r.index);
 }
 assert(!fs.existsSync(campus+'/out/sitemap.xml'));
 assert(fs.readFileSync(campus+'/out/robots.txt','utf8').includes('Disallow: /'));
 console.log(campus+': '+audit.routes.length+' SEO page checks passed');
}
