import fs from 'node:fs';
import assert from 'node:assert/strict';
for(const campus of ['webhdp','webwag','webkln']){
 const audit=JSON.parse(fs.readFileSync('seo-audit/'+campus+'.json','utf8'));
 assert(!audit.production);
 assert(audit.discovery.answerCount>=5&&audit.discovery.faqCount>0&&audit.discovery.documentCount===11);
 assert.equal(audit.discovery.academicSessions.length,2);
 const knowledgePage=fs.readFileSync(campus+'/out/school-information/index.html','utf8');
 for(const marker of ['Campus at a glance','Questions parents ask','Published admission criteria and documents','2026-27','2027-28','Document checklist','School information and source directory','Other Lexicon campuses'])assert(knowledgePage.includes(marker),campus+' missing knowledge content '+marker);
 assert(fs.readFileSync(campus+'/out/admission-policy/index.html','utf8').includes('Admissions at a glance'));
 assert(!fs.existsSync(campus+'/out/llms.txt'),'Staging AI directory exposed');
 assert.equal(audit.entity['@type'],'School');
 assert(audit.entity.address.postalCode&&audit.entity.telephone&&audit.entity.identifier.length===2);
 for(const r of audit.routes){
  const h=fs.readFileSync(campus+'/out/'+(r.slug?r.slug+'/':'')+'index.html','utf8');
  const head=h.match(/<head>([\s\S]*?)<\/head>/i)?.[1]||'';
  assert.equal([...head.matchAll(/<title>/g)].length,1,r.slug+' duplicate title');
  assert.equal([...head.matchAll(/<meta\b[^>]*name="description"/g)].length,1,r.slug+' duplicate description');
  assert(head.includes('name="robots" content="noindex, nofollow"'));
  assert(head.includes('property="og:title"')&&head.includes('name="twitter:card"'));
  assert(!/rel="canonical"/.test(head),'Staging canonical leak');
  assert(!head.includes('campus-seo-graph'),'Staging production schema leak');
  assert(!r.index);
  assert(h.includes(audit.entity.telephone),'Missing canonical campus phone '+r.slug);
  assert(h.includes(audit.entity.email),'Missing canonical campus email '+r.slug);
 }
 assert(!fs.existsSync(campus+'/out/sitemap.xml'));
 assert(fs.readFileSync(campus+'/out/robots.txt','utf8').includes('Disallow: /'));
 console.log(campus+': '+audit.routes.length+' SEO page checks passed');
}
