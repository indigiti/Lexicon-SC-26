// Generate campus-specific data and reuse approved Hadapsar components.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const campus=process.argv[2];
assert(['webwag','webkln'].includes(campus));
const dest=path.join(root,campus), hdp=path.join(root,'webhdp');
const read=p=>fs.readFileSync(path.join(dest,p),'utf8');
const json=p=>JSON.parse(read(p));
const write=(p,s)=>fs.writeFileSync(path.join(dest,p),s);
const edit=(p,f)=>write(p,f(read(p)));
const copy=p=>{fs.mkdirSync(path.dirname(path.join(dest,p)),{recursive:true});fs.copyFileSync(path.join(hdp,p),path.join(dest,p));};
const site=json('content/site.json');
const page=s=>json('content/experience/'+s.replaceAll('/','__')+'.json');
const decode=s=>s.replace(/&(?:amp|nbsp|quot|apos|lt|gt|#39|#8211|#8217|#8216|#8220|#8221);/g,m=>({'&amp;':'&','&nbsp;':' ','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>','&#8211;':'–','&#8217;':'’','&#8216;':'‘','&#8220;':'“','&#8221;':'”'}[m]||m));
const plain=s=>decode(s.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=page('admission-policy').sections.map(s=>s.html||'').join('\n');
const rules={};
for(const m of source.matchAll(/<h[2-5][^>]*>\s*Age Criteria for Session (\d{4}-\d{2})\s*<\/h[2-5]>\s*<table\b[^>]*>([\s\S]*?)<\/table>/gi)){
 const list=[];
 for(const tr of m[2].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
  const cells=[...tr[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x=>plain(x[1]));
  if(cells.length<2)continue;
  const range=cells[1].match(/^1\s*st January (\d{4}) to 31\s*st December (\d{4})$/i);
  if(range&&range[1]===range[2])list.push({name:cells[0],year:Number(range[1])});
 }
 if(list.length)rules[m[1]]=list;
}
const docBlock=source.match(/<h[2-5][^>]*>\s*List of Documents\s*<\/h[2-5]>[\s\S]*?<ul\b[^>]*>([\s\S]*?)<\/ul>/i);
const documents=docBlock?[...docBlock[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>plain(m[1])):[];
assert.equal(Object.keys(rules).length,2,'Both captured sessions required');
for(const list of Object.values(rules))assert.equal(list.length,5,'Five age rows required per session');
assert.equal(documents.length,11,'Captured document list incomplete');
write('content/admission-tools.json',JSON.stringify({source:page('admission-policy').source,rules,documents},null,2));
const home=page('home'),homeHtml=home.sections.map(s=>s.html||'').join('\n');
const testimonialText=plain(homeHtml).split(/PARENT TESTIMONIALS/i)[1]?.split(/What students say about us/i)[0]||'';
const names=campus==='webwag'?['Rupali Bhoite','Sudhir Hate','Renu Despande','Hiteshi Dekate','Jyoti Parmar','Pruthviraj Kadake','Nita Bafna']:['Reena','Vipul Sogani','Shambhavi Khanna','Atreyee Dutta','Akansha Pandey'];
const testimonials=names.map((name,i)=>{
 const start=testimonialText.indexOf(name);
 const next=testimonialText.indexOf(names[(i+1)%names.length],start+name.length);
 assert(start>=0&&next>start,'Missing captured testimonial '+name);
 const quote=testimonialText.slice(start+name.length,next).trim().replace(/^["“]|["”]$/g,'').trim();
 assert(quote.length>30,'Missing quote '+name);
 return {name,quote};
});
write('content/testimonials.json',JSON.stringify(testimonials,null,2));
const gallery=page('gallery'), dimensions=json('content/image-dimensions.json');
const albums=gallery.sections.filter(s=>s.kind==='albums').flatMap(s=>s.items||[]);
const local=albums.flatMap(a=>a.items.map(m=>({...m,alt:a.title+' — campus photograph'}))).filter(m=>m.src?.startsWith('/assets/images/')&&dimensions[m.src]&&fs.existsSync(path.join(dest,'public',m.src)));
const photos=[...new Map(local.map(m=>[m.src,{...m,...dimensions[m.src]}])).values()];
assert(photos.length>=6,'At least six genuine campus photographs required');
const diverse=[...new Map(photos.map(m=>[m.alt,m])).values()];
const selected=[...new Map([...diverse,...photos].map(m=>[m.src,m])).values()].slice(0,10);
const recognition=page('awards-and-recognition').sections.filter(s=>s.kind==='awards').flatMap(s=>s.items||[]).filter(c=>c.image?.src&&dimensions[c.image.src]).map(c=>({...c.image,alt:c.title,...dimensions[c.image.src]}));
const videos=home.sections.filter(s=>s.kind==='videos').flatMap(s=>s.items||[]).filter(v=>/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(v.href)).map((v,i)=>({id:new URL(v.href).searchParams.get('v'),title:'School-published student video '+(i+1)}));
assert(videos.length>0);
write('content/parity-media.json',JSON.stringify({photos:selected,recognition,videos},null,2));
const highlights=[...new Map([...homeHtml.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>[plain(m[1]),{title:plain(m[1]),body:plain(m[2])}])).values()];
write('content/campus-highlights.json',JSON.stringify(highlights,null,2));
for(const p of ['components/compact-motion.tsx','components/admission-guide.tsx','components/learning-path.tsx','components/parent-hub.tsx','components/school-stories.tsx','components/student-voices.tsx','components/recognition-strip.tsx','components/campus-gallery.tsx','components/platform-links.tsx','lib/responsive-home.ts','lib/seo.ts','scripts/responsive-media.mjs','scripts/finalize-export.mjs','lib/publishing.ts','components/school-publications.tsx'])copy(p);
let k=0;
let compact=fs.readFileSync(path.join(hdp,'content/compact-home.html'),'utf8').replace(/<img\b[^>]*>/gi,tag=>{
 const m=selected[k++%selected.length];
 return tag.replace(/\bsrc="[^"]*"/,'src="'+escape(m.src)+'"').replace(/\balt="[^"]*"/,'alt="'+escape(m.alt)+'"').replace(/\bwidth="\d+"/,'width="'+m.width+'"').replace(/\bheight="\d+"/,'height="'+m.height+'"');
}).replaceAll('HADAPSAR',site.campus.toUpperCase()).replaceAll('Hadapsar',site.campus);
assert(!/hadapsar/i.test(compact),'HDP content remained in compact homepage');
write('content/compact-home.html',compact);
edit('components/admission-guide.tsx',s=>s.replace("useState('2027-28')","useState(Object.keys(rules).sort().reverse()[0]||'')").replace("session==='2027-28'?site.admissions:site.midterm","site.admissions"));
edit('lib/platform-content.ts',s=>s.replace(/export function admissionData\(\)\{[\s\S]*?(?=export function campusAreas)/,"export {default as publishedAdmission} from '@/content/admission-tools.json';\n"));
edit('components/editorial-page.tsx',s=>"import {AdmissionGuide} from './admission-guide';\nimport {LearningPath} from './learning-path';\nimport publishedAdmission from '@/content/admission-tools.json';\n"+s.replace('<div className="editorial-main">','<div className="editorial-main">{slug===\'admission-policy\'&&<AdmissionGuide rules={publishedAdmission.rules} documents={publishedAdmission.documents}/>} {slug===\'programmes\'&&<LearningPath/>}'));
edit('components/learning-path.tsx',s=>s.replace(/const stages=\[/,"import media from '@/content/parity-media.json';\nconst stages=[").replace("sitePath('/assets/images/'+s.image+'.webp')","sitePath(media.photos[active].src)").replace('School life at Lexicon Hadapsar (illustrative campus photograph)','Campus gallery photograph (illustrative)'));
edit('components/parent-hub.tsx',s=>s.replaceAll('Hadapsar',site.campus).replace('Discover the school’s Nursery to Class XII learning approach.','Discover the school’s published learning programmes.').replace(/const questions=\[[\s\S]*?\];\nexport function ParentQuestions/,'const questions='+JSON.stringify(page('faqs').sections.flatMap(s=>s.items||[]).slice(0,4).map(q=>[q.title,plain(q.html||'')]))+';\nexport function ParentQuestions'));
edit('components/campus-gallery.tsx',s=>s.replace(/const photos=\[[\s\S]*?;\n/,"import media from '@/content/parity-media.json';\nconst photos=media.photos.slice(0,6).map(m=>m.src);\n").replaceAll('Hadapsar',site.campus));
edit('components/student-voices.tsx',s=>s.replace(/const videos=\[[\s\S]*?;\n/,"import media from '@/content/parity-media.json';\nconst videos=media.videos;\n").replace("sitePath('/assets/images/30a510fc483988ee6ebd.webp')","sitePath(media.photos[0].src)"));
edit('components/video-library.tsx',s=>s.replace("import {sitePath} from '@/lib/site-path';","import {sitePath} from '@/lib/site-path';\nimport media from '@/content/parity-media.json';").replace("sitePath('/assets/images/3bb67089b2874c6947c7.webp')","sitePath(media.photos[1].src)"));
edit('components/recognition-strip.tsx',s=>s.replace(/const awards=\[[\s\S]*?;\n/,"import media from '@/content/parity-media.json';\nconst awards=media.recognition.map(m=>[m.src,m.alt]);\n").replace("sitePath('/assets/images/'+id+'.webp')","sitePath(id)").replace('width={560} height={180}',''));
copy('components/visual-menu.tsx');
edit('components/visual-menu.tsx',s=>s.replace(/const images:Record<string,string>=\{[^}]+\};/,"import media from '@/content/parity-media.json';\nconst images:Record<string,string>={'About Us':media.photos[0].src,'Our School':media.photos[1].src,'Academics':media.photos[2].src};").replace("sitePath('/assets/images/'+img+'.webp')","sitePath(img)").replaceAll('Hadapsar',site.campus));
const publicationFile=path.join(root,'campus-engine','publishing',campus+'.json');
const publications=JSON.parse(fs.readFileSync(publicationFile,'utf8'));
assert(publications.schema===1&&publications.campus===site.slug);
write('content/publishing.json',JSON.stringify(publications,null,2));
for(const kind of ['announcements','news'])for(const item of publications[kind]){assert(['approved','draft'].includes(item.status));assert(typeof item.title==='string'&&typeof item.body==='string');assert(typeof item.href==='string'&&(/^\/[a-z0-9/-]*\/$/.test(item.href)||item.href===''));assert(Number.isFinite(Date.parse(item.start))&&Date.parse(item.start)<Date.parse(item.end));}
fs.copyFileSync(path.join(root,'campus-engine/scripts/upgrade-campus-media.mjs'),path.join(dest,'scripts/upgrade-campus-media.mjs'));
fs.copyFileSync(path.join(root,'campus-engine/scripts/responsive-media.mjs'),path.join(dest,'scripts/responsive-media.mjs'));
fs.copyFileSync(path.join(root,'campus-engine/scripts/recover-media.mjs'),path.join(dest,'scripts/recover-media.mjs'));
edit('lib/seo.ts',s=>s.replaceAll('https://hadapsar.lexiconedu.in',site.origin));
edit('scripts/finalize-export.mjs',s=>{
 let out=s.replaceAll('https://hadapsar.lexiconedu.in',site.origin).replace("'parents','explore','ask','search'];","'parents','explore','ask','search',..."+JSON.stringify(Object.keys(site.aliases))+"];");
 if(site.aliases.staff==='mandatory-disclosure/staff'){
  out=out.replace("['staff','content','backend'","['content','backend'");
  out+="\n// The legacy /staff/ route is a public mandatory disclosure alias, never the private authoring studio.\nassert(fs.existsSync('out/staff/index.html'));\nfunction checkStaffRoute(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);assert(!entry.isSymbolicLink(),'Unexpected staff symlink');if(entry.isDirectory()){assert(entry.name.startsWith('__next'),'Unexpected staff subdirectory: '+file);checkStaffRoute(file);}else assert(entry.isFile()&&(entry.name==='index.html'||entry.name==='index.txt'||entry.name.endsWith('.txt')&&entry.name.startsWith('__next')),'Unexpected private staff file: '+file);}}\ncheckStaffRoute('out/staff');\n";
 }
 return out;
});
edit('package.json',s=>{const p=JSON.parse(s);p.scripts.dev='node ../tools/campus-knowledge.mjs '+campus+' && next dev';p.scripts.build='node ../tools/campus-knowledge.mjs '+campus+' && node scripts/upgrade-campus-media.mjs && node scripts/responsive-media.mjs && next build && node scripts/package-static.mjs && node scripts/finalize-export.mjs && node ../tools/campus-seo.mjs '+campus;return JSON.stringify(p,null,2)+'\n'});
// Supply responsive variants to all reused gallery, award and learning components.
write('lib/campus-responsive.ts',"import variants from '@/content/responsive-media.json';\nimport {sitePath} from '@/lib/site-path';\nconst base=process.env.NEXT_PUBLIC_BASE_PATH||'';\nexport function campusSrcSet(src:string){const key=base&&src.startsWith(base+'/')?src.slice(base.length):src;const set=(variants as Record<string,string>)[key];return set?.split(', ').map(s=>sitePath(s)).join(', ');}\n");
// The generated variant manifest is replaced by the build script before TypeScript compilation.
write('content/responsive-media.json','{}');
const images=['components/campus-gallery.tsx','components/learning-path.tsx','components/student-voices.tsx','components/video-library.tsx','components/visual-menu.tsx','components/recognition-strip.tsx','components/editorial-page.tsx','components/page-interactions.tsx','components/award-cards.tsx','components/campus-explorer.tsx'];
for(const file of images)edit(file,src=>{
 let changed=false;
 const next=src.replace(/<img\b[^>]*>/g,tag=>{
  const m=tag.match(/\bsrc=\{([^{}]+)\}/);
  if(!m||tag.includes('srcSet=')||!(/^(?:sitePath\(|[A-Za-z_$][\w.$]*(?:\[[^\]]+\])?\.src|src$)/.test(m[1])))return tag;
  changed=true;return tag.replace(m[0],m[0]+' srcSet={campusSrcSet('+m[1]+')} sizes="(max-width: 760px) 100vw, 50vw"');
 });
 if(!changed)return next;
 const statement="import {campusSrcSet} from '@/lib/campus-responsive';\n";
 return /^'use client';/.test(next)?next.replace("'use client';","'use client';\n"+statement):statement+next;
});
assert(json('config/integrations.json').campus===site.slug);
console.log(campus+': verified age tables, '+documents.length+' checklist entries, '+testimonials.length+' testimonials, '+videos.length+' student videos and '+recognition.length+' award images; shared HDP motion and tools enabled');
