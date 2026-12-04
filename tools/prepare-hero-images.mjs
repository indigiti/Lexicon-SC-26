// Deterministic, local-only hero images. The curated manifest is the source of truth.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sharp=createRequire(path.join(root,'webhdp/package.json'))('sharp');
const config=JSON.parse(fs.readFileSync(path.join(root,'content/hero-slides.json'),'utf8'));
assert.equal(config.schema,1);
const campuses=['webhdp','webwag','webkln'];
const mode=process.argv[2];
const safePosition=s=>typeof s==='string'&&/^\d{1,3}% \d{1,3}%$/.test(s)&&s.split(' ').every(n=>parseInt(n,10)<=100);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const write=(file,data)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data);};
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const publicFile=(dir,src)=>path.join(dir,'public',src.replace(/^\//,''));
async function prepare(campus){
 const dir=path.join(root,campus),slides=config.campuses[campus];assert.equal(slides.length,3);
 const variants=[],seen=new Set();
 for(const [i,s] of slides.entries()){
  assert(/^\/assets\/images\/[a-f0-9]{20,64}\.webp$/.test(s.src)&&!seen.has(s.src));
  seen.add(s.src);assert(s.alt&&safePosition(s.desktop)&&safePosition(s.mobile));
  const input=publicFile(dir,s.src),raw=fs.readFileSync(input);
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex').slice(0,path.basename(s.src,'.webp').length),path.basename(s.src,'.webp'),'Source digest mismatch');
  const meta=await sharp(raw,{limitInputPixels:24e6}).metadata();
  assert(meta.format==='webp'&&meta.width===s.width&&meta.height===s.height&&meta.width>=1200&&meta.height>=600,'Wrong source image or dimensions: '+s.src);
  const widths=[480,768,1080].filter(w=>w<meta.width).concat(meta.width),sources=[];
  for(const width of widths){
   const src='/assets/images/hero/'+campus+'-'+(i+1)+'-'+width+'w.webp';
   const target=publicFile(dir,src);fs.mkdirSync(path.dirname(target),{recursive:true});
   if(width===meta.width)fs.copyFileSync(input,target);
   else await sharp(raw).resize({width,withoutEnlargement:true}).webp({quality:81}).toFile(target);
   sources.push({src,width,bytes:fs.statSync(target).size});
  }
  variants.push({...s,original:s.src,src:sources.at(-1).src,sources,srcset:sources.map(v=>v.src+' '+v.width+'w').join(', ')});
 }
 const input=fs.readFileSync(path.join(dir,'content/compact-home.html'),'utf8');
 let replaced=0;
 const html=input.replace(/<section\b[^>]*\bid="hero"[^>]*>[\s\S]*?<\/section>/i,hero=>hero.replace(/<img\b[^>]*>/gi,()=>{
  const s=variants[replaced];assert(s,'Unexpected extra hero image');
  const i=replaced++;
  return '<img alt="'+escape(s.alt)+'" decoding="async" '+(i===0?'fetchpriority="high" loading="eager"':'loading="lazy" fetchpriority="low"')+' width="'+s.width+'" height="'+s.height+'" src="'+s.src+'" srcset="'+s.srcset+'" sizes="100vw" style="--hero-desktop:'+s.desktop+';--hero-mobile:'+s.mobile+'"/>';
 }));
 assert.equal(replaced,3,'Expected exactly three original hero images');
 write(path.join(dir,'content/hero-home.html'),html);
 write(path.join(dir,'content/hero-generated.json'),JSON.stringify(variants,null,2)+'\n');
 console.log(campus+': three curated source photographs, '+variants.reduce((n,s)=>n+s.sources.length,0)+' responsive files');
}
async function group(){
 const items=[];
 for(const [i,selection] of config.group.entries()){
  assert(campuses.includes(selection.campus)&&Number.isInteger(selection.slide));
  const dir=path.join(root,selection.campus);
  const s=read(path.join(dir,'content/hero-generated.json'))[selection.slide];assert(s);
  const sources=s.sources.map(v=>{
   const src='/assets/images/group-hero/slide-'+(i+1)+'-'+v.width+'w.webp';
   const target=publicFile(root,src);fs.mkdirSync(path.dirname(target),{recursive:true});
   fs.copyFileSync(publicFile(dir,v.src),target);
   return {...v,src};
  });
  items.push({...s,campus:selection.campus,label:selection.label,src:sources.at(-1).src,sources,srcset:sources.map(v=>v.src+' '+v.width+'w').join(', ')});
 }
 assert.equal(items.length,3);assert.equal(new Set(items.map(s=>s.campus)).size,3);
 write(path.join(root,'content/group-hero-generated.json'),JSON.stringify(items,null,2)+'\n');
 console.log('Group: one approved campus photo from each school');
}
if(campuses.includes(mode))await prepare(mode);
else if(mode==='group')await group();
else throw Error('Choose webhdp, webwag, webkln or group');
