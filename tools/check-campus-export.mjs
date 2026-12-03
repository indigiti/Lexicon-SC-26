import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const campus=process.argv[2];
assert(['webwag','webkln'].includes(campus));
const site=JSON.parse(fs.readFileSync('content/site.json','utf8'));
const routes=JSON.parse(fs.readFileSync('content/routes.json','utf8'));
const base='/lexiconschoolgroup/'+campus;
const all=['',...routes.map(r=>r.slug),...Object.keys(site.aliases),'parents','explore','ask','search'];
for(const slug of all){
 const html=fs.readFileSync(path.join('out',slug,'index.html'),'utf8');
 assert(html.includes('noindex'),slug+' indexing enabled');
 assert(html.includes(site.campus),slug+' missing campus name');
 assert(html.includes(base+'/_next/'),slug+' missing campus asset prefix');
}
for(const bad of ['app','content','source-pack','config','backend','node_modules','.git','.env'])assert(!fs.existsSync('out/'+bad),'Private source exposed: '+bad);
assert.equal(new Set(all).size,campus==='webwag'?41:33,'Missing source or platform routes');
if(site.aliases.staff==='mandatory-disclosure/staff'){
 assert(fs.existsSync('out/staff/index.html'),'Public staff disclosure alias missing');
 assert(!fs.existsSync('out/staff/draft-studio.html'),'Private authoring interface exposed');
}
const defaults=JSON.parse(fs.readFileSync('out/api/integration-defaults.json','utf8'));
assert.equal(defaults.campus,site.slug);
assert.equal(defaults.enabled,false);
assert(Object.values(defaults.providers).every(p=>p.enabled===false));
const home=fs.readFileSync('out/index.html','utf8');
for(const marker of ['compact-home','id="hero"','id="ascent"','parent-hub','learning-path','parent-voices','student-voices','recognition-strip','campus-gallery'])assert(home.includes(marker),'Missing HDP parity feature: '+marker);
const admission=fs.readFileSync('out/admission-policy/index.html','utf8');
assert(admission.includes('Age criteria checker')&&admission.includes('Document checklist'));
assert.equal(JSON.parse(fs.readFileSync('content/admission-tools.json')).documents.length,11);
assert(Object.keys(JSON.parse(fs.readFileSync('content/responsive-media.json'))).length>0,'No responsive variants');
fs.writeFileSync('out/robots.txt','User-agent: *\nDisallow: /\n');
console.log(campus+': '+new Set(all).size+' routes, campus and integration isolation verified');

// Enforce correct campus branding in all generated routes and exported files.
const officialLogo=base+'/assets/images/brand/campus-official.png';
assert(home.includes(officialLogo),'Missing official campus logo in exported homepage');
assert(fs.readFileSync('out/assets/images/brand/campus-official.png').equals(fs.readFileSync('../public/assets/images/brand/campuses/'+(campus==='webwag'?'wagholi-light.png':'kalyani-nagar-light.png'))),'Wrong campus logo');
