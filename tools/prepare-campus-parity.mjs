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
edit('package.json',s=>{const p=JSON.parse(s);p.scripts.dev='node ../tools/prepare-hero-images.mjs '+campus+' && next dev';p.scripts.build='node scripts/upgrade-campus-media.mjs && node ../tools/prepare-hero-images.mjs '+campus+' && node scripts/responsive-media.mjs && next build && node scripts/package-static.mjs && node scripts/finalize-export.mjs';return JSON.stringify(p,null,2)+'\n'});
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

// Wagholi review overlay: preserve audited source packs and apply campus-only corrections.
if(campus==='webwag'){
 const norm=s=>plain(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const update=(slug,fn)=>{const file='content/experience/'+slug.replaceAll('/','__')+'.json';if(fs.existsSync(path.join(dest,file))){const p=json(file);fn(p);write(file,JSON.stringify(p,null,2)+'\n');}};
 const staffPhoto='https://wagholi.lexiconedu.in/wp-content/uploads/sites/7/2026/04/Staff2025.webp';
 const audit=json('content/source-audit.json');
 const addRecovery=u=>{if(typeof u==='string'&&/^https:\/\/wagholi\.lexiconedu\.in\/wp-content\/uploads\/.*\.(?:webp|png|jpe?g)$/i.test(u)&&!audit.missing_image_urls.includes(u))audit.missing_image_urls.push(u);};
 addRecovery(staffPhoto);
 const assets=(s)=>[...(s.html||'').matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>({src:m[1],alt:s.title})).filter(m=>/^\/assets\/images\/|^https:\/\/wagholi\.lexiconedu\.in\/wp-content\/uploads\//.test(m.src));
 const facility=page('facilities');
 const facilityAlbums=[];
 for(const s of facility.sections){
  const photos=[...((s.kind==='story'||s.kind==='gallery')?s.items||[]:[]),...assets(s)].filter(m=>m.src);
  photos.forEach(m=>addRecovery(m.src));
  if(photos.length)facilityAlbums.push({title:'Campus infrastructure — '+s.title,items:[...new Map(photos.map(m=>[m.src,m])).values()]});
 }
 update('gallery',p=>{for(const s of p.sections)if(s.kind==='albums'){s.title=facilityAlbums.length?'Campus photo albums':'School events & activities';s.items=[...(s.items||[]),...facilityAlbums];}});
 update('faculty',p=>{const staffSlug='mandatory-disclosure/staff';const info=knownStaff();p.sections=[{kind:'story',title:'Staff photograph',html:'<p>The Lexicon International School, Wagholi — staff photograph.</p>',items:[{src:staffPhoto,alt:'Wagholi staff photograph'}]},{kind:'documents',title:'Staff information',items:info}];});
 function knownStaff(){const routes=json('content/routes.json');const match=routes.find(r=>/mandatory-disclosure.*staff/.test(r.slug));if(!match)return [];const p=page(match.slug);const links=p.sections.flatMap(s=>s.kind==='documents'?s.items||[]:[]).filter(d=>d.href);return links.length?links:[{title:'Staff details and mandatory disclosure',href:'/'+match.slug+'/'}];}
 update('leadership',p=>{for(const s of p.sections)for(const c of s.items||[]){
  if(!c.title)continue;
  if(/she is the proud recipient/i.test(c.title)&&/Anju Luthra/i.test(c.html||''))c.title='Mrs. Anju Luthra';
  c.html=(c.html||'').replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi,(m,h)=>norm(h)===norm(c.title)?'':m);
  if(c.roleHtml&&norm(c.roleHtml)===norm(c.title))delete c.roleHtml;
  if(c.image?.src)addRecovery(c.image.src);
 }});
 update('student-council',p=>{for(const s of p.sections){if(norm(s.title)===norm(p.title))s.title='Council members';const photos=assets(s);photos.forEach(m=>addRecovery(m.src));if(photos.length&&s.kind==='prose'){s.kind='story';s.items=photos;s.html=(s.html||'').replace(/<img\b[^>]*>/gi,'');}}});
 for(const slug of ['assessment-pattern','academic-calendar','holiday-calendar']){
  update(slug,p=>{const found=[];for(const r of json('content/routes.json').filter(r=>r.slug.startsWith('mandatory-disclosure/'))){const q=page(r.slug);for(const s of q.sections)for(const row of (s.html||'').matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){const label=plain(row[1]);const term=slug==='academic-calendar'?/academic calendar|academic planner/i:slug==='holiday-calendar'?/holiday calendar|holiday list/i:/assessment pattern|grading system/i;if(!term.test(label))continue;for(const a of row[1].matchAll(/href="(https:\/\/[^"]+\.pdf[^"]*)"/gi))found.push({title:p.title,href:decode(a[1])});}}
   if(found.length)p.sections.push({kind:'documents',title:'Published '+p.title.toLowerCase(),items:[...new Map(found.map(d=>[d.href,d])).values()]});
   else if(!p.sections.some(s=>s.kind==='documents'&&(s.items||[]).length)&&p.sections.every(s=>plain(s.html||'').length<250))p.sections=[{kind:'prose',title:'School information',html:'<p>The current '+escape(p.title.toLowerCase())+' is available on request from the school office. <a href="/contact/">Contact the school</a> for the approved copy.</p>'}];
  });
 }
 update('admission-policy',p=>{for(const s of p.sections){if(s.kind==='documents'){s.title='Class XI admission annexures';for(const d of s.items||[])if(/^(click here|view document)$/i.test(d.title))d.title='Class XI annexure — '+decode(d.href.split('/').pop()||'PDF').replace(/%20/g,' ').replace(/\.pdf$/i,'');}
  if(s.html)s.html=s.html.replace(/<a\b[^>]*>(\s*Apply\s*now\s*)<\/a>/gi,'<a class="btn gold" href="#application-2027">Apply now</a>').replace(/<h[12]\b[^>]*>([\s\S]*?Guidelines for filling[^<]*[\s\S]*?)<\/h[12]>/gi,'<h3>$1</h3>');
 }});
 write('content/source-audit.json',JSON.stringify(audit,null,2)+'\n');
 // Route to the new campus admissions page, not the old site's admissions landing page.
 // The actual registration endpoint is not supplied; use contact for the next action.
 const cfg=json('content/site.json');cfg.admissions='/admission-policy/#application-2027';cfg.midterm='/admission-policy/#application-midterm';write('content/site.json',JSON.stringify(cfg,null,2)+'\n');
 for(const file of ['components/header.tsx','components/editorial-page.tsx','components/mobile-actions.tsx','components/admission-guide.tsx'])edit(file,s=>s.replace(/href=\{site\.(admissions|midterm)\}/g,'href={sitePath(site.$1)}'));
 edit('components/admission-guide.tsx',s=>s.replace('href={sitePath(site.admissions)}','href={sitePath(session===\'2027-28\'?site.admissions:site.midterm)}').replace('Official application portal','Continue to application information'));
 edit('components/editorial-page.tsx',s=>s.replace('<div className="editorial-main">','<div className="editorial-main">{slug===\'admission-policy\'&&<div className="platform-feature"><section id="application-2027"><h2>Admissions 2027–28</h2><p>Check eligibility and confirm application availability with the school.</p><a className="btn gold" href={sitePath(\'/contact/\')}>Contact admissions</a></section><section id="application-midterm"><h2>Mid-term admissions 2026–27</h2><p>Contact the school to confirm available grades and mid-term application instructions.</p><a className="btn outline" href={sitePath(\'/contact/\')}>Enquire about mid-term admissions</a></section></div>}').replace('<span className="section-index">','<span className="section-index">').replace('<h2>{s.title}</h2>','<h2>{s.title===page.title?\'School information\':s.title}</h2>').replace('<p className="leadership-kicker">Biography &amp; achievements</p>','<p className="leadership-kicker">{/^\\s*<p[^>]*>\\s*(?:I |It is my|We |“From)/i.test(c.html||\'\')?\'Message from the leadership\':\'Biography & achievements\'}</p>'));
 // Avoid displaying unrelated event images as grade-specific photographs.
 edit('components/learning-path.tsx',s=>s.replace(/<img\b[^>]*\/>/g,'<div className="platform-panel"><a className="editorial-link" href={sitePath(\'/gallery/\')}>Explore school photographs <ArrowUpRight size={15}/></a></div>'));
 edit('components/school-stories.tsx',s=>s.replace('<Quote className="voice-quote-icon" size={38} aria-hidden="true"/>','<Quote className="voice-quote-icon" size={38} aria-hidden="true" style={{transform:\'rotate(180deg)\'}}/>'));
 edit('app/campus-gallery.css',s=>s+'\n.campus-photo-dialog[open]{display:block;position:fixed;inset:0;margin:auto;z-index:10000}.campus-photo-dialog:not([open]){display:none}\n');
}

if(campus==='webwag'){
 const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const file='content/experience/facilities.json';
 const p=json(file);
 const highlights=json('content/campus-highlights.json');
 p.sections.push({kind:'prose',title:'Campus highlights',html:highlights.map(h=>'<section id="highlight-'+escape(slugify(h.title))+'"><h3>'+escape(h.title)+'</h3><p>'+escape(h.body)+'</p></section>').join('')});
 write(file,JSON.stringify(p,null,2)+'\n');
}

if(campus==='webkln'){
 const norm=s=>plain(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const update=(slug,fn)=>{const f='content/experience/'+slug.replaceAll('/','__')+'.json';if(fs.existsSync(path.join(dest,f))){const p=json(f);fn(p);write(f,JSON.stringify(p,null,2)+'\n');}};
 update('leadership',p=>{for(const s of p.sections)for(const c of s.items||[]){if(!c.title)continue;if(/she is the proud rece[pi]+ent of|she is the proud recipient of/i.test(c.title)&&/Anju Luthra/i.test(c.html||''))c.title='Mrs. Anju Luthra';c.html=(c.html||'').replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi,(m,h)=>norm(h)===norm(c.title)?'':m);if(c.roleHtml&&norm(c.roleHtml)===norm(c.title))delete c.roleHtml;}});
 update('vision-mission-values',p=>{for(const s of p.sections){if(norm(s.title)===norm(p.title))s.title='Our guiding principles';if(s.html)s.html=s.html.replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi,(m,h)=>norm(h)===norm(p.title)?'':m);}});
 update('assessment-pattern',p=>{p.category='Academics';});
 update('academic-calendar',p=>{p.category='Academics';for(const s of p.sections){if(s.kind==='documents'){s.title='Academic calendar documents';for(const d of s.items||[])if(/click here|view document/i.test(d.title))d.title='Academic calendar — '+decode(d.href.split('/').pop()||'PDF').replace(/%20/g,' ');}else if(s.html){s.html=s.html.replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi,(m,h)=>norm(h)===norm(p.title)?'':m);}}});
 update('contact',p=>{p.sections=[{kind:'prose',title:'Campus address and contact information',html:'<h3>Campus address</h3><p>The Lexicon International School, Kalyani Nagar<br>S No. 212/1, Plot No. 59, Central Avenue, Kalyani Nagar, Pune, Maharashtra 411006</p><h3>Contact information</h3><p>Mobile: <a href="tel:+918412829287">+91 84128 29287</a><br>Telephone: <a href="tel:+912026655812">+91 20 26655812</a><br>Principal: <a href="mailto:principal_kln@lexiconedu.in">principal_kln@lexiconedu.in</a><br>Administration: <a href="mailto:admin_kln@lexiconedu.in">admin_kln@lexiconedu.in</a><br>General enquiries: <a href="mailto:info@lexiconedu.in">info@lexiconedu.in</a></p><h3>Affiliation</h3><p>CBSE affiliation no.: 1130609<br>UDISE no.: 27251500113</p>'}];});
 edit('components/admission-guide.tsx',s=>s.replace('href={site.admissions}','href={session===\'2027-28\'&&site.admissions!==site.midterm&&/entab\\.online\\/Enquiry\\//i.test(site.admissions)?site.admissions:session===\'2027-28\'?sitePath(\'/contact/\'):site.midterm}').replace('Official application portal','{session===\'2027-28\'?\'2027–28 admissions enquiry\':\'Mid-term application portal\'}'));
 edit('components/editorial-page.tsx',s=>s.replace('<h2>{s.title}</h2>','<h2>{s.title===page.title?\'School information\':s.title}</h2>'));
}

 // Final non-hero review: use only campus-owned source content.
{
 const save=(slug,p)=>write('content/experience/'+slug.replaceAll('/','__')+'.json',JSON.stringify(p,null,2)+'\n');
 const optional=slug=>fs.existsSync(path.join(dest,'content/experience/'+slug.replaceAll('/','__')+'.json'))?page(slug):null;
 const validImage=src=>typeof src==='string'&&(src.startsWith('/assets/images/')||src.startsWith(site.origin+'/wp-content/uploads/'))&&/\.(webp|jpg|jpeg|png|avif)(?:\?|$)/i.test(src);
 const pics=s=>[...(['story','gallery'].includes(s.kind)?s.items||[]:[]),...[...(s.html||'').matchAll(/<img\b[^>]*src=["']([^"']+)["']/gi)].map(m=>({src:decode(m[1]),alt:s.title}))].filter(m=>validImage(m.src));
 const facility=optional('facilities');
 const unique=items=>[...new Map(items.map(m=>[m.src,m])).values()];
 if(facility){
  const all=unique(facility.sections.flatMap(pics));
  const gallery=optional('gallery');
  if(gallery&&all.length){for(const s of gallery.sections.filter(s=>s.kind==='albums')){s.items=(s.items||[]).filter(a=>a.title!=='Campus infrastructure');s.items.push({title:'Campus infrastructure',items:all});}save('gallery',gallery);}
 }
 const faculty=optional('faculty');
 if(faculty){
  const staff=optional('mandatory-disclosure/staff');
  const docs=staff?.sections.flatMap(s=>[...(s.kind==='documents'?s.items||[]:[]),...[...(s.html||'').matchAll(/href=["'](https:\/\/[^"']+\.pdf(?:\?[^"']*)?)["']/gi)].map(m=>({href:decode(m[1]),title:'Published staff information'}))])||[];
  if(docs.length&&!faculty.sections.some(s=>s.kind==='documents'&&(s.items||[]).length))faculty.sections.push({kind:'documents',title:'Published staff information',items:[...new Map(docs.map(d=>[d.href,d])).values()]});
  save('faculty',faculty);
 }
 if(campus==='webwag'){
  const careers=optional('careers-join-us');
  if(careers){const html='<ul><li><strong>TGT — Social Science:</strong> BA/MA, B.Ed.; CTET preferred.</li><li><strong>Lab Assistant — Science Laboratory:</strong> B.Sc. in Science; laboratory experience preferred.</li><li><strong>TGT — Science:</strong> B.Sc./M.Sc., B.Ed.</li><li><strong>Career Counsellor:</strong> MA in Psychology / Career Counselling.</li><li><strong>Office Executive:</strong> Graduate with good spoken English, excellent communication and computer skills. Previous school experience is an added advantage.</li></ul>';
   for(const s of careers.sections){if(s.html&&/Trained Graduate Teacher/i.test(s.html)&&/Office Executive/i.test(s.html)){s.title='Published positions';s.html=html;} }save('careers-join-us',careers);}
 }
 const edge=optional('lexicon-edge');
 if(edge){for(const s of edge.sections){const found=unique(pics(s));if(found.length&&s.kind==='prose'){s.kind='story';s.items=found;s.html=(s.html||'').replace(/<img\b[^>]*>/gi,'');}}save('lexicon-edge',edge);}
 // Use a local page link when a registration endpoint is not verified; never conflate sessions.
 edit('components/admission-guide.tsx',s=>s.replace(/href=\{[^}]*site\.admissions[^}]*\}/,'href={sitePath(session===\'2027-28\'?site.admissions:site.midterm)}'));
 // Provide campus contact directions without changing the existing address.
 edit('components/editorial-page.tsx',s=>s.replace('<div className="editorial-main">','<div className="editorial-main">{slug===\'contact\'&&<section className="editorial-section"><h2>Find our campus</h2><iframe title="Campus location" src={\'https://maps.google.com/maps?q=\'+encodeURIComponent(site.name+\' \'+site.address)+\'&output=embed\'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{width:\'100%\',height:340,border:0,borderRadius:12}}/><a className="editorial-link" href={\'https://www.google.com/maps/search/?api=1&query=\'+encodeURIComponent(site.name+\' \'+site.address)} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={16}/></a></section>}'));
 edit('components/page-interactions.tsx',s=>s.replace(' local photographs',' photographs').replace('Find an event album','Find a campus album'));
}

 // Recover values as structured cards when source importer emitted a plain list.
{
 const f='content/experience/vision-mission-values.json';
 const v=json(f);
 const labels=['Approachable','Student Centric','Secular','Empowering','Nurturing','Teamwork'];
 if(!v.sections.some(s=>s.kind==='values')){
  for(const s of v.sections){
   if(!s.html)continue;
   const text=plain(s.html);
   const positions=labels.map(label=>text.toLowerCase().indexOf(label.toLowerCase()));
   if(positions.every((n,i)=>n>=0&&(i===0||n>positions[i-1]))&&positions[0]<40){
    const items=labels.map((title,i)=>({title,html:'<p>'+escape(text.slice(positions[i]+title.length,positions[i+1]??text.length).replace(/\s+0[1-6]\s*$/,'').trim())+'</p>'}));
    if(items.every(x=>plain(x.html).length>10)){s.kind='values';s.title='Our values · I ASSENT';s.items=items;delete s.html;}
   }
  }
 }
 write(f,JSON.stringify(v,null,2)+'\n');
}

 // Official council snapshot supplied by the school; override incomplete source pack.
{
 const council=JSON.parse(fs.readFileSync(path.join(root,'campus-engine','content',campus+'-student-council.json'),'utf8'));
 const members=council.sections.filter(s=>s.kind==='council').flatMap(s=>s.items);
 assert.equal(members.length,campus==='webwag'?23:22);
 const host=campus==='webwag'?'wagholi.lexiconedu.in':'kalyaninagar.lexiconedu.in';
 const prefix='https://'+host+'/wp-content/uploads/sites/'+(campus==='webwag'?7:2)+'/2026/07/';
 assert.equal(new Set(members.map(m=>m.image.src)).size,members.length);
 for(const m of members){assert(m.name&&m.title&&m.image.src.startsWith(prefix));assert.equal(m.image.src,m.image.original);}
 write('content/experience/student-council.json',JSON.stringify(council,null,2)+'\n');
}

 // Shared educational philosophy, preserving campus-specific photographs.
{
 const common=JSON.parse(fs.readFileSync(path.join(root,'content/lexicon-edge.json'),'utf8'));
 const local=page('lexicon-edge');
 const sections=common.sections.map(s=>{
  const prior=local.sections.find(v=>v.title.trim().toLowerCase()===s.title.toLowerCase());
  const photos=(prior?.items||[]).filter(m=>m.src&&(m.src.startsWith('/assets/images/')||m.src.startsWith(site.origin+'/wp-content/uploads/')));
  return {...s,items:campus==='webkln'?s.items:photos};
 });
 write('content/experience/lexicon-edge.json',JSON.stringify({...common,source:local.source,sections},null,2)+'\n');
}

if(campus==='webkln'){
 const cfg=json('content/site.json');
 cfg.admissions='https://entab.online/Enquiry/enquiry-form/6ac096c7231f8131e0391c5f/TLISKLN/website';
 cfg.midterm='https://entab.online/R-TLISKLN';
 write('content/site.json',JSON.stringify(cfg,null,2)+'\n');
}


// Production and staging share the same editorial navigation: keep source
// provenance in data, but do not display a redundant legacy page link.
edit('components/editorial-page.tsx',s=>{
 const cleaned=s.replace(/\{[^{}]*&&<div className="editorial-source">[\s\S]*?Original school page[\s\S]*?<\/div>\}/g,'').replace(/<div className="editorial-source">[\s\S]*?Original school page[\s\S]*?<\/div>/g,'');
 assert(!cleaned.includes('Original school page'),'Legacy editorial source link was not removed');
 return cleaned;
});
