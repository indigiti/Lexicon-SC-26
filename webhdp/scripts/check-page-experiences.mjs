import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';
const routes=JSON.parse(fs.readFileSync('content/routes.json','utf8'));const audit=JSON.parse(fs.readFileSync('content/page-review.json','utf8'));const dims=JSON.parse(fs.readFileSync('content/image-dimensions.json','utf8'));const sourceHashes=audit.sourceGitBlobs;const local=new Set(),remote=new Set();const counts={};
function scan(x){if(Array.isArray(x))for(const y of x)scan(y);else if(x&&typeof x==='object'){if(typeof x.src==='string'){if(x.src.startsWith('/assets/')){assert(/\.webp$/.test(x.src));assert(fs.existsSync(path.join('public',x.src)));assert(dims[x.src]?.width>0&&dims[x.src]?.height>0,'Missing image dimensions: '+x.src);local.add(x.src);}else if(x.src.startsWith('https://')){assert(audit.externalImageReferences.includes(x.src));remote.add(x.src);}}if(typeof x.html==='string'){assert(!/<(?:script|iframe|form|object|embed|img|h1)\b|\son\w+\s*=/i.test(x.html),'Unsafe or unstructured article HTML');assert(!x.html.includes('2a2f30d97069eac53e37'),'Decorative footer strip in article');}for(const v of Object.values(x))scan(v);}}
for(const r of routes){const name=r.slug.replaceAll('/','__')+'.json';const source=fs.readFileSync('content/pages/'+name);const sha=crypto.createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex');assert.equal(sha,sourceHashes[r.slug],'Original source changed; regenerate and review '+r.slug);const p=JSON.parse(fs.readFileSync('content/experience/'+name,'utf8'));assert.equal(p.slug,r.slug);assert(p.title&&p.category&&p.intro&&p.sections.length);for(const s of p.sections){assert(s.title&&s.kind);counts[s.kind]=(counts[s.kind]||0)+1;}scan(p);console.log('PASS',r.slug,p.sections.length+' structured section(s)');}
const get=slug=>JSON.parse(fs.readFileSync('content/experience/'+slug+'.json','utf8'));assert.equal(get('curriculum').sections[0].items.length,15);assert.equal(get('booklist').sections[0].items.length,16);assert.equal(get('faqs').sections[0].items.length,20);const gallery=get('gallery').sections[0].items;
const approved=JSON.parse(fs.readFileSync('../content/approved-media.json','utf8')).photos.filter(p=>p.campuses.includes('hadapsar')&&p.role!=='story');
const approvedTitles=new Set(approved.map(p=>p.caption));
assert.equal(gallery.filter(a=>!approvedTitles.has(a.title)).length,22,'Original gallery album inventory changed');
const imported=gallery.filter(a=>approvedTitles.has(a.title));
if(imported.length){assert.equal(imported.length,approvedTitles.size,'Missing approved album');for(const album of imported){assert.deepEqual(album.items.map(p=>p.src).sort(),approved.filter(p=>p.caption===album.title).map(p=>'/assets/images/'+path.basename(p.image)).sort(),'Approved album inventory mismatch');}}
assert.equal(get('awards-and-recognition').sections[0].items.length,16);assert.equal(get('leadership').sections[0].items.length,9);assert(get('academic-calendar').sections[0].items[0].href.endsWith('.pdf'));assert.equal(get('buzz').sections[0].items.length,11);assert.equal(get('media').sections[0].items.length,127);assert.equal(get('admission-policy').sections.reduce((n,s)=>n+(s.html?.match(/<table\b/g)||[]).length,0),4);console.log('Verified',routes.length,'routes,',local.size,'local image references,',remote.size,'external image references, all source digests and expected document/media counts.');console.log(counts);

const leadership=get('leadership').sections[0].items;
const chairman=leadership[0].html.split('<h4>')[0];
assert.equal((chairman.match(/<p>/g)||[]).length,2,'Chairman quotation must flow as two paragraphs');
assert.match(chairman,/mark in their lives\.<\/p><p>Today,/);
assert.match(chairman,/go, and many more lives to nurture!/);
assert(leadership[0].html.includes('Pride of Maharashtra 2017'));
assert.equal(leadership.filter(p=>p.roleHtml).length,8);
assert.equal(new Set(leadership.map(p=>p.title)).size,9);
for(const p of leadership){
 assert(p.image?.src&&p.html.replace(/<[^>]*>/g,'').trim().length>100,p.title+' biography missing');
 assert(!/<(?:p|h4|li)>\s*<\/(?:p|h4|li)>/.test(p.html),p.title+' empty text block');
 assert(!/<br\s*\/?>/.test(p.html),p.title+' unexpected biography line break');
 if(p.roleHtml)assert(/^<p><strong>/.test(p.roleHtml),p.title+' malformed role');
}

// Leadership profile inventory regression: keep every published profile, image and list entry.
const expectedLeadership=[
 ['Shri S. D. Sharma',2,'Chairman'],
 ['Late. Mrs Kamal Sharma',0,null],
 ['Dr. Pankaj Sharma',5,'President &amp; Managing Trustee'],
 ['Mr. Neeraj Sharma',1,'Vice Chairman'],
 ['Mrs. Monisha Sharma',9,'Director'],
 ['Mrs. Deepti Sharma',0,'Director'],
 ['Mrs. Anju Luthra',9,'Deputy Director'],
 ['Mrs. Manisha Navayath',0,'Lead Principal'],
 ['Ms. Priyanka Samudre',0,'Principal'],
];
for(const [i,[name,listCount,role]] of expectedLeadership.entries()){
 const p=leadership[i];
 assert.equal(p.title,name,'Leadership order/name changed');
 assert.equal((p.html.match(/<li>/g)||[]).length,listCount,name+' list entries changed');
 if(role)assert(p.roleHtml?.includes('<strong>'+role),name+' designation missing');
 else assert(!p.roleHtml,name+' designation must not be invented');
}
assert.equal(new Set(leadership.map(p=>p.image.src)).size,9,'Distinct leadership portraits required');
console.log('Leadership inventory verified: all nine profiles, roles and list entries.');
