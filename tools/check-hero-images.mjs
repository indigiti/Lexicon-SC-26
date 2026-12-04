import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const sharp=createRequire(path.resolve('webhdp/package.json'))('sharp');
const config=JSON.parse(fs.readFileSync('content/hero-slides.json','utf8'));
const report=[];
for(const campus of ['webhdp','webwag','webkln','group']){
 const dir=campus==='group'?'.':campus;
 const items=JSON.parse(fs.readFileSync(campus==='group'?'content/group-hero-generated.json':campus+'/content/hero-generated.json','utf8'));
 assert.equal(items.length,3);
 const html=campus==='group'?null:fs.readFileSync(campus+'/out/index.html','utf8');
 for(const [i,s] of items.entries()){
  const expected=campus==='group'?config.campuses[config.group[i].campus][config.group[i].slide]:config.campuses[campus][i];
  assert.equal(s.original,expected.src);assert.equal(s.alt,expected.alt);
  for(const v of s.sources){
   const f=path.join(dir,'public',v.src.replace(/^\//,''));
   const meta=await sharp(f).metadata();assert.equal(meta.width,v.width);assert.equal(meta.format,'webp');assert(v.width<=expected.width);
   if(html){assert(html.includes(v.src),'Missing exported hero source '+v.src);assert(fs.existsSync(path.join(dir,'out',v.src.replace(/^\//,''))));}
  }
  report.push({campus,slide:i+1,alt:s.alt,original:s.original,width:s.width,height:s.height,variants:s.sources.map(v=>({width:v.width,bytes:v.bytes}))});
 }
 if(html){const hero=html.match(/<section\b[^>]*\bid="hero"[^>]*>[\s\S]*?<\/section>/i)?.[0];assert(hero);const images=[...hero.matchAll(/<img\b[^>]*>/g)].map(x=>x[0]);assert.equal(images.length,3);assert(images[0].includes('fetchpriority="high"'));assert(images.slice(1).every(x=>x.includes('loading="lazy"')));}
}
fs.writeFileSync('hero-image-audit.json',JSON.stringify(report,null,2)+'\n');
console.log('Hero audit: 12 curated slide placements, image dimensions, responsive variants and campus provenance verified');
