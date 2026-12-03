// Exercise production and staging policies in a disposable fixture; never rewrite the deployment output.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lexicon-seo-policy-'));
try{
 for(const folder of ['tools','content','config'])fs.mkdirSync(path.join(temp,folder),{recursive:true});
 for(const file of ['tools/campus-seo.mjs','content/schools.json','config/campus-seo.json','config/campus-discovery.json'])fs.copyFileSync(file,path.join(temp,file));
 for(const campus of ['webhdp','webwag','webkln']){
  const audit=JSON.parse(fs.readFileSync('seo-audit/'+campus+'.json','utf8'));
  const dir=path.join(temp,campus);
  fs.cpSync(campus+'/content',path.join(dir,'content'),{recursive:true});
  for(const r of audit.routes){
   const dest=path.join(dir,'out',r.slug);fs.mkdirSync(dest,{recursive:true});
   fs.writeFileSync(path.join(dest,'index.html'),'<!doctype html><html lang="en"><head><title>fixture</title><meta name="robots" content="noindex"></head><body><main>Test fixture</main></body></html>');
  }
  const run=(origin,base='')=>execFileSync(process.execPath,[path.join(temp,'tools/campus-seo.mjs'),campus],{env:{...process.env,LEXICON_PRODUCTION_APPROVED:'yes',LEXICON_PRODUCTION_ORIGIN:origin,NEXT_PUBLIC_BASE_PATH:base},stdio:'pipe'});
  const origin=new URL(audit.entity.url).origin, out=path.join(dir,'out');
  run(origin);
  const h=fs.readFileSync(path.join(out,'school-information/index.html'),'utf8');
  assert(h.includes('name="robots" content="index, follow, max-image-preview:large"'));
  assert(h.includes('rel="canonical" href="'+origin+'/school-information/"'));
  const parse=html=>JSON.parse(html.match(/<script id="campus-seo-graph" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const graph=parse(h), school=graph.find(n=>n['@type']==='School'), about=graph.find(n=>n['@type']==='AboutPage');
  assert.equal(school['@id'],origin+'/#school');assert.equal(about.mainEntity['@id'],school['@id']);assert.equal(about.mentions.length,2);
  const faq=parse(fs.readFileSync(path.join(out,'faqs/index.html'),'utf8')).find(n=>n['@type']==='FAQPage');
  assert.equal(faq.mainEntity.length,audit.discovery.faqCount);
  const robots=fs.readFileSync(path.join(out,'robots.txt'),'utf8');
  assert(robots.includes('User-agent: OAI-SearchBot\nAllow: /'));
  assert(robots.includes('User-agent: GPTBot\nDisallow: /'));
  assert(robots.includes('User-agent: Google-Extended\nDisallow: /'));
  assert(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8').includes(origin+'/school-information/'));
  assert(fs.readFileSync(path.join(out,'llms.txt'),'utf8').includes(origin+'/school-information/'));
  run(origin);
  assert.equal((fs.readFileSync(path.join(out,'school-information/index.html'),'utf8').match(/id="campus-seo-graph"/g)||[]).length,1,'Duplicate schema');
  run(origin,'/lexiconschoolgroup/'+campus);
  const preview=fs.readFileSync(path.join(out,'school-information/index.html'),'utf8');
  assert(preview.includes('name="robots" content="noindex, nofollow"'));
  assert(!preview.includes('campus-seo-graph')&&!preview.includes('rel="canonical"'));
  assert(!fs.existsSync(path.join(out,'llms.txt'))&&!fs.existsSync(path.join(out,'sitemap.xml')));
  run('https://example.invalid');
  assert(fs.readFileSync(path.join(out,'robots.txt'),'utf8')==='User-agent: *\nDisallow: /\n');
  console.log(campus+': production canonical, schema, sitemap, AI crawler policy, llms.txt and preview isolation passed');
 }
}finally{fs.rmSync(temp,{recursive:true,force:true});}
