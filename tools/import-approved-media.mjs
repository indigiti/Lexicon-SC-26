// Import approved user-supplied photographs, retaining all existing gallery albums.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'content/approved-media.json'),'utf8'));
const photos=manifest.photos;
const map={webwag:'wagholi',webkln:'kalyani-nagar',webhdp:'hadapsar'};
const labels={wagholi:'Wagholi','kalyani-nagar':'Kalyani Nagar',hadapsar:'Hadapsar'};
assert.equal(manifest.version,1);
assert.equal(photos.length,24,'All 24 approved photographs must be supplied');
const hashes=new Set();
for(const p of photos){
 assert.match(p.image,/^\/assets\/images\/group-gallery\/[a-f0-9]{20}\.webp$/);
 assert.ok(p.campuses.length&&p.campuses.every(c=>Object.values(map).includes(c)));
 assert.ok(['activity','shared-visit','story','campus'].includes(p.role));
 assert.ok(Number.isInteger(p.width)&&p.width>0&&Number.isInteger(p.height)&&p.height>0);
 assert.ok(p.caption&&p.source);
 const file=path.join(root,'public',p.image.slice(1));
 const b=fs.readFileSync(file);
 assert.ok(b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP');
 const hash=crypto.createHash('sha256').update(b).digest('hex');
 assert.equal(hash,p.sha256); assert.ok(p.image.endsWith(hash.slice(0,20)+'.webp'));
 assert.ok(!hashes.has(hash),'Duplicate photograph');hashes.add(hash);
}
// Campaign artwork is separate from documentary gallery photos.
const brand=JSON.parse(fs.readFileSync(path.join(root,'content/brand-illustrations.json'),'utf8'));
assert.equal(brand.version,1);
const brandNames=['possibilities','admissions','mentoring','communication','discovery','innovation','collaboration'];
assert.deepEqual(brand.photos.map(p=>p.path).sort(),brandNames.map(n=>'public/assets/images/brand-illustrations/'+n+'.webp').sort());
for(const p of brand.photos){
 const bytes=fs.readFileSync(path.join(root,p.path));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),p.sha256);
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
}
if(process.argv[2]){
 const dest=path.join(root,process.argv[2],'public/assets/images/brand-illustrations');
 assert.ok(map[process.argv[2]]);
 fs.mkdirSync(dest,{recursive:true});
 for(const p of brand.photos)fs.copyFileSync(path.join(root,p.path),path.join(dest,path.basename(p.path)));
}
const folder=process.argv[2]; if(!folder){console.log('Verified',photos.length,'approved photos');process.exit(0)}
assert.ok(map[folder],'Unknown campus');
const slug=map[folder], campus=path.join(root,folder), galleryPath=path.join(campus,'content/experience/gallery.json');
const gallery=JSON.parse(fs.readFileSync(galleryPath,'utf8'));
const section=gallery.sections.find(s=>s.kind==='albums');assert.ok(section);
const albums=new Map();
const dimsPath=path.join(campus,'content/image-dimensions.json');
const dims=JSON.parse(fs.readFileSync(dimsPath,'utf8'));
for(const p of photos.filter(p=>p.campuses.includes(slug)&&p.role!=='story')){
 const name=path.basename(p.image),src='/assets/images/'+name;
 const dest=path.join(campus,'public',src.slice(1));fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.copyFileSync(path.join(root,'public',p.image.slice(1)),dest);
 dims[src]={width:p.width,height:p.height};
 if(!albums.has(p.caption))albums.set(p.caption,[]);
 albums.get(p.caption).push({src,alt:p.caption+(p.role==='shared-visit'?' · Group visit collection':' · '+labels[slug])});
}
const names=new Set(albums.keys());
section.items=[...albums].map(([title,items])=>({title,items})).concat((section.items||[]).filter(a=>!names.has(a.title)));
fs.writeFileSync(dimsPath,JSON.stringify(dims,null,2)+'\n');
fs.writeFileSync(galleryPath,JSON.stringify(gallery,null,2)+'\n');
console.log('Approved gallery',folder,[...albums.values()].reduce((n,a)=>n+a.length,0),'photos');
