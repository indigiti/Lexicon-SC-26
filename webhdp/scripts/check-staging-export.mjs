import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const base='/lexiconschoolgroup/webhdp';
const routes=JSON.parse(fs.readFileSync('content/routes.json','utf8'));
const pages=['index.html','search/index.html','parents/index.html','ask/index.html','explore/index.html','404.html',...routes.map(r=>r.slug+'/index.html')];
let count=0;
for(const file of pages){
  const html=fs.readFileSync(path.join('out',file),'utf8');
  for(const match of html.matchAll(/\bsrcset=["']([^"']+)["']/gi)){
    for(const candidate of match[1].split(',')){
      const url=candidate.trim().split(/\s+/)[0];
      if(!url.startsWith('/'))continue;
      assert(url.startsWith(base+'/'),file+' srcset escapes staging: '+url);
      assert(fs.existsSync(path.join('out',url.slice(base.length+1))),file+' missing srcset '+url);
      count++;
    }
  }
  for(const match of html.matchAll(/(?:href|src|poster)=["'](\/(?!\/)[^"'#?]*)/gi)){
    const url=match[1];
    assert(url.startsWith(base+'/'),file+' escapes staging: '+url+' near '+html.slice(Math.max(0,match.index-100),match.index+160));
    const target=path.join('out',url.slice(base.length+1));
    assert(fs.existsSync(target),file+' missing '+url);
    count++;
  }
}
assert(count>100,'Expected exported local references');
console.log('Verified '+pages.length+' exported pages and '+count+' staging-prefixed references.');

assert(fs.readFileSync('out/assets/images/brand/campus-official.png').equals(fs.readFileSync('../public/assets/images/brand/campuses/hadapsar-light.png')),'Hadapsar official logo mismatch');
assert(fs.readFileSync('out/index.html','utf8').includes(base+'/assets/images/brand/campus-official.png'),'Missing official Hadapsar logo');
