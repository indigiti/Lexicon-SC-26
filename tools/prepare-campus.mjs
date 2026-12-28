// Generate isolated Next.js workspaces using the tested Hadapsar presentation engine.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const campus=process.argv[2];
if(!['webwag','webkln'].includes(campus))throw Error('Choose webwag or webkln');
execFileSync('python3',[path.join(root,'tools/restore-campus-source.py'),campus],{stdio:'inherit'});
const target=path.join(root,campus), source=path.join(root,'webhdp'), templates=path.join(root,'campus-engine');
const site=JSON.parse(fs.readFileSync(path.join(target,'content/site.json'),'utf8'));
const copy=(name)=>{const to=path.join(target,name);fs.mkdirSync(path.dirname(to),{recursive:true});fs.cpSync(path.join(source,name),to,{recursive:true});};
for(const dir of ['app','components','lib','php','scripts','out','.next'])fs.rmSync(path.join(target,dir),{recursive:true,force:true});
for(const name of ['package.json','tsconfig.json','postcss.config.mjs','components/ui','components/header.tsx','components/mobile-actions.tsx','components/editorial-page.tsx','components/page-interactions.tsx','components/values-wheel.tsx','components/video-library.tsx','components/award-cards.tsx','components/search-panel.tsx','components/ask-lexicon.tsx','components/resource-centre.tsx','components/campus-explorer.tsx','components/integrations','lib/site-path.ts','lib/content.ts','lib/page-experience.ts','lib/award-view.ts','lib/navigation.ts','lib/utils.ts','lib/platform-content.ts','app/globals.css','app/legacy-design.css','app/campus-experience.css','app/campus-gallery.css','app/editorial-pages.css','app/compact-motion.css','app/visual-polish.css','app/platform.css','app/integrations.css','php/api','scripts/package-static.mjs','scripts/recover-media.mjs'])copy(name);
for(const name of ['assets/styles/leadership-carousel.css','assets/scripts/leadership-carousel.js']){const dest=path.join(target,'public',name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,'public',name),dest);}
const edit=(name,fn)=>{const p=path.join(target,name);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')));};
const code=campus==='webwag'?'WAG':'KLN';
const logoName=campus==='webwag'?'wagholi-light.png':'kalyani-nagar-light.png';
const logoTarget=path.join(target,'public/assets/images/brand/campus-official.png');
fs.mkdirSync(path.dirname(logoTarget),{recursive:true});
fs.copyFileSync(path.join(root,'public/assets/images/brand/campuses',logoName),logoTarget);
site.logo='/assets/images/brand/campus-official.png';
fs.writeFileSync(path.join(target,'content/site.json'),JSON.stringify(site,null,2)+'\n');
edit('package.json',s=>{const p=JSON.parse(s);p.name='lexicon-'+site.slug;p.scripts={dev:'next dev',build:'next build && node scripts/package-static.mjs',typecheck:'tsc --noEmit','recover-media':'node scripts/recover-media.mjs'};return JSON.stringify(p,null,2)+'\n'});
edit('components/header.tsx',s=>s.replace('THE LEXICON SCHOOL · HADAPSAR · PUNE','{site.name.toUpperCase()} · PUNE').replace('HADAPSAR · BELIEVE IN YOURSELF','{site.campus.toUpperCase()} · BELIEVE IN YOURSELF').replace('Mid Term 2026–27','Mid-term admissions').replace('Apply 2027–28','Apply now'));
edit('components/editorial-page.tsx',s=>s.replace("import {AdmissionGuide} from './admission-guide';","").replace("import {LearningPath} from './learning-path';","").replace("import {admissionData} from '@/lib/platform-content';","").replace("{slug==='admission-policy'&&<AdmissionGuide {...admissionData()}/>} {slug==='programmes'&&<LearningPath/>}","").replace('THE LEXICON SCHOOL · HADAPSAR','{site.name.toUpperCase()}').replace('Apply 2027–28','Apply now').replace('Mid Term 2026–27','Mid-term admissions'));
edit('components/integrations/integration-manager.tsx',s=>s.replace("lexicon-hadapsar-integrations-v1","lexicon-"+site.slug+"-integrations-v1").replace("c.campus==='hadapsar'","c.campus===defaults.campus"));
edit('lib/page-experience.ts',s=>s.replace("return siteHtml(html.replace(","return siteHtml(html.replace(/<img\\b(?![^>]*\\bsrc=)[^>]*>/gi,'').replace("));
edit('scripts/recover-media.mjs',s=>s.replace('content/page-review.json','content/source-audit.json').replace('review.externalImageReferences','review.missing_image_urls').replace("'hadapsar.lexiconedu.in'",JSON.stringify(new URL(site.origin).hostname)));
for(const file of fs.readdirSync(path.join(target,'php/api'))){
 if(file==='search.php'){fs.rmSync(path.join(target,'php/api',file));continue;}
 if(file.endsWith('.php'))edit('php/api/'+file,s=>s.replaceAll('LEXICON_HDP_','LEXICON_'+code+'_').replaceAll('hadapsar',site.slug).replaceAll('Hadapsar',site.campus));
}
const routes=JSON.parse(fs.readFileSync(path.join(target,'content/routes.json'),'utf8'));
const review=JSON.parse(fs.readFileSync(path.join(target,'content/source-audit.json'),'utf8'));
const known=new Set(routes.map(r=>r.slug)); 
edit('lib/navigation.ts',s=>s.replace('export const navigation=','const originalNavigation=').replace(/;\s*$/,';')+'\nexport const navigation=originalNavigation.map(n=>({...n,items:n.items?.filter(([,slug])=>'+JSON.stringify([...known])+'.includes(slug))}));\n');
for(const name of ['app','components','next.config.ts'])fs.cpSync(path.join(templates,name),path.join(target,name),{recursive:true});
fs.writeFileSync(path.join(target,'content/engine-audit.json'),JSON.stringify({campus:site.slug,routes:routes.length,missingImageReferences:review.missing_image_urls.length},null,2));
execFileSync('node',[path.join(root,'tools/prepare-campus-parity.mjs'),campus],{stdio:'inherit'});
console.log('Prepared '+campus+' from '+routes.length+' captured non-home routes');
