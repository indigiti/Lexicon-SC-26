// Bounded, campus-origin-only media recovery. Preserve the original inventory.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const site=read('content/site.json'), audit=read('content/source-audit.json'), media=read('content/parity-media.json');
const allowed=new URL(site.origin).hostname;
const missing=[...new Set(audit.missing_image_urls)];
const upgrades=Object.fromEntries(media.photos.filter(m=>m.original&&/-\d+x\d+\.(?:jpe?g|png|webp)$/i.test(m.original)).map(m=>[m.src,m.original.replace(/-\d+x\d+(\.(?:jpe?g|png|webp))$/i,'$1')]));
const urls=[...new Set([...Object.values(upgrades),...missing])];
const dest='public/assets/images';fs.mkdirSync(dest,{recursive:true});
const map={},failures={},MAX_BYTES=8*1024*1024,end=Date.now()+240000;
let index=0;
function permitted(u){try{const p=new URL(u);return p.protocol==='https:'&&p.hostname===allowed&&!p.port&&!p.username&&!p.password&&p.pathname.startsWith('/wp-content/uploads/')&&/\.(png|jpe?g|webp)$/i.test(p.pathname);}catch{return false}}
async function recover(url){
 if(!permitted(url))throw Error('Source URL outside campus image allowlist');
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(7000),headers:{accept:'image/webp,image/png,image/jpeg','user-agent':'LexiconCampusPreview/1.0'}});
 if(!response.ok)throw Error('HTTP '+response.status);
 if(!/^image\/(jpeg|png|webp)(;|$)/i.test(response.headers.get('content-type')||''))throw Error('Non-image response');
 if(Number(response.headers.get('content-length')||0)>MAX_BYTES)throw Error('Image exceeds size limit');
 const reader=response.body?.getReader();if(!reader)throw Error('Missing body');const parts=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX_BYTES)throw Error('Image exceeds size limit');parts.push(value);}}
 finally{await reader.cancel().catch(()=>{});}
 const {data,info}=await sharp(Buffer.concat(parts),{limitInputPixels:24e6,failOn:'error'}).rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:80,effort:4}).toBuffer({resolveWithObject:true});
 const name=crypto.createHash('sha256').update(data).digest('hex').slice(0,24)+'.webp';
 fs.writeFileSync(path.join(dest,name),data);
 map[url]={src:'/assets/images/'+name,width:info.width,height:info.height};
}
// Default: link original approved source media; retain explicit opt-in offline recovery.
if(process.env.LEXICON_COPY_MEDIA!=='yes'){
 const references=missing;
 fs.writeFileSync('content/recovered-media.json','{}');
 fs.writeFileSync('content/media-upgrade-map.json','{}');
 fs.writeFileSync('content/media-recovery-report.json',JSON.stringify({mode:'direct-url',requested:references.length,recovered:0,approved:references.filter(permitted),unavailable:references.filter(u=>!permitted(u)).map(url=>({url,reason:'Outside media allowlist'})),availabilityVerified:false},null,2));
 console.log('Direct URL media mode; source availability is not verified by this build.');process.exit(0);
}
async function worker(){while(index<urls.length&&Date.now()<end){const url=urls[index++];try{await recover(url)}catch(e){failures[url]=String(e?.message||e);}}}
await Promise.all(Array.from({length:8},worker));
for(const url of urls.slice(index))failures[url]='Recovery time budget reached';
fs.writeFileSync('content/recovered-media.json',JSON.stringify(map,null,2));
fs.writeFileSync('content/media-upgrade-map.json',JSON.stringify(upgrades,null,2));
fs.writeFileSync('content/media-recovery-report.json',JSON.stringify({campus:site.slug,requested:missing.length,recovered:missing.filter(u=>map[u]).length,unavailable:missing.filter(u=>!map[u]).map(url=>({url,reason:failures[url]||'Unavailable'})),originalSizeRequests:Object.keys(upgrades).length,originalSizeRecovered:Object.values(upgrades).filter(u=>map[u]).length},null,2));
console.log('Campus source recovery:',missing.filter(u=>map[u]).length,'of',missing.length,'missing URLs restored; full-size originals:',Object.values(upgrades).filter(u=>map[u]).length);
