// Build a Group gallery from the existing school-published campus archives.
// No remote dependencies at runtime; preserve original provenance and never enlarge thumbnails.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sharp=createRequire(path.join(root,'webhdp/package.json'))('sharp');
const campuses=[['webhdp','hadapsar','Hadapsar','hadapsar.lexiconedu.in'],['webkln','kalyani-nagar','Kalyani Nagar','kalyaninagar.lexiconedu.in'],['webwag','wagholi','Wagholi','wagholi.lexiconedu.in']];
const read=(p,fallback)=>fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):fallback;
const directory=path.join(root,'public/assets/images/group-gallery');
fs.mkdirSync(directory,{recursive:true});
const registry={},report=[],MAX=8*1024*1024;
const approved=read(path.join(root,'content/approved-media.json'),{photos:[]}).photos;
const deadline=Date.now()+85000;
const cache=path.join(root,'.media-cache','group');fs.mkdirSync(cache,{recursive:true});let cacheHits=0;
const allowed=(url,host)=>{try{const u=new URL(url);return u.protocol==='https:'&&[host,'lexiconedu.in','www.'+host].includes(u.hostname)&&!u.port&&!u.username&&!u.password&&u.pathname.startsWith('/wp-content/uploads/')&&/\.(jpe?g|png|webp)$/i.test(u.pathname)}catch{return false}};
async function original(url,host){
 if(!allowed(url,host))return null;
 const file=path.join(cache,crypto.createHash('sha256').update(url).digest('hex')+'.webp');
 try{const st=fs.lstatSync(file);if(st.isFile()&&st.size<=MAX&&Date.now()-st.mtimeMs<7*86400000){const data=fs.readFileSync(file);const m=await sharp(data,{limitInputPixels:24e6}).metadata();if(m.format==='webp'){cacheHits++;return data}}}catch{}
 if(Date.now()>=deadline)return null;
 try{
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(5000),headers:{accept:'image/webp,image/jpeg,image/png','user-agent':'LexiconGroupMedia/1.0'}});
  if(!response.ok||!/^image\/(jpeg|png|webp)(;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length')||0)>MAX)return null;
  const reader=response.body?.getReader();if(!reader)return null;let size=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX)return null;chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
  const input=Buffer.concat(chunks);
  const data=await sharp(input,{limitInputPixels:24e6,failOn:'error'}).rotate().resize({width:1440,height:1440,fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer();
  try{fs.writeFileSync(file,data)}catch{}
  return data;
 }catch{return null}
}
function localFile(campus,src){
 if(typeof src!=='string'||!/^\/assets\/images\/[a-f0-9]{20,64}\.webp$/.test(src))return null;
 const file=path.join(campus,'public',src.replace(/^\//,''));
 return fs.existsSync(file)?file:null;
}
for(const [folder,slug,label,host] of campuses){
 const campus=path.join(root,folder),gallery=read(path.join(campus,'content/experience/gallery.json'),{sections:[]});
 const recovered=read(path.join(campus,'content/recovered-media.json'),{});
 const albums=gallery.sections.filter(s=>s.kind==='albums').flatMap(s=>s.items||[]);
 const seen=new Set(),candidates=[];
 for(const album of albums){
  const caption=String(album.title||'').trim().replace(/\s+/g,' ').slice(0,100);if(!caption)continue;
  const photos=[];
  for(const item of album.items||[]){
   if(!item||typeof item!=='object')continue;
   const source=[item.original,item.src].find(url=>allowed(url,host));
   const file=localFile(campus,recovered[item.src]?.src)||localFile(campus,recovered[item.original]?.src)||localFile(campus,item.src);
   if(!file&&!source)continue;
   if(seen.has(file||source))continue;
   let meta={};if(file){try{meta=await sharp(file,{limitInputPixels:24e6}).metadata()}catch{continue}}
   photos.push({file,source,caption,area:(meta.width||0)*(meta.height||0)});
  }
  photos.sort((a,b)=>b.area-a.area);
  const chosen=photos.find(m=>m.file)||photos[0];
  if(chosen){seen.add(chosen.file||chosen.source);candidates.push(chosen)}
 }
 // Prefer broad activity coverage; no repeated thumbnails within a campus.
 const selected=candidates.slice(0,14),items=[];
 const results=await Promise.all(selected.map(async photo=>{
  let local=photo.file?fs.readFileSync(photo.file):null;
  let bytes=local;
  let source=photo.source||gallery.source||'';
  if(photo.source){const full=photo.source.replace(/-\d+x\d+(\.(?:jpe?g|png|webp))$/i,'$1');const remote=await original(full,host);
   if(remote){try{const m=await sharp(remote,{limitInputPixels:24e6}).metadata();if(m.width*m.height>photo.area){bytes=remote;source=full}}catch{}}
  }
  if(!bytes)return null;
  try{
   const {data,info}=await sharp(bytes,{limitInputPixels:24e6,failOn:'error'}).rotate().resize({width:1440,height:1440,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer({resolveWithObject:true});
   if(info.width<240||info.height<150)return null;
   const hash=crypto.createHash('sha256').update(data).digest('hex').slice(0,20),name=hash+'.webp';
   fs.writeFileSync(path.join(directory,name),data);
   return {image:'/assets/images/group-gallery/'+name,caption:photo.caption,campus:label,width:info.width,height:info.height,source,origin:'existing school gallery',quality:info.width>=800?'large':'native-size'};
  }catch{return null}
 }));
 const supplied=approved.filter(p=>p.campuses.includes(slug)&&p.role!=='story').map(p=>({...p,campus:p.role==='shared-visit'?'Across The Lexicon Schools':label,origin:'approved upload',quality:p.width>=800?'large':'native-size'}));
 const unique=[...new Map([...supplied,...results.filter(Boolean)].map(m=>[m.image,m])).values()];
 assert(unique.length>=3,'Insufficient local school gallery photographs for '+slug);
 registry[slug]=unique;
 report.push({campus:slug,photos:unique.length,large:unique.filter(m=>m.quality==='large').length,unavailable:selected.length-unique.length});
}
fs.writeFileSync(path.join(root,'content/group-media.json'),JSON.stringify(registry,null,2)+'\n');
fs.writeFileSync(path.join(root,'group-media-report.json'),JSON.stringify(report,null,2)+'\n');
console.log('Group media:',JSON.stringify(report),'cache hits:',cacheHits);
