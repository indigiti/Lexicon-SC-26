// Build public school facts from campus-specific published source captures.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const campus=process.argv[2], map={webhdp:'hadapsar',webwag:'wagholi',webkln:'kalyani-nagar'};
assert(map[campus]);
const registry=JSON.parse(fs.readFileSync(path.join(root,'content/schools.json'),'utf8'));
const school=registry.find(s=>s.slug===map[campus]);
const policy=JSON.parse(fs.readFileSync(path.join(root,'config/campus-discovery.json'),'utf8'))[school.slug];
const dir=path.join(root,campus,'content');
const read=s=>JSON.parse(fs.readFileSync(path.join(dir,s),'utf8'));
const page=s=>read('experience/'+s.replaceAll('/','__')+'.json');
const decode=s=>s.replace(/&(?:amp|nbsp|quot|apos|lt|gt|#39|#8211|#8217|#8216|#8220|#8221);/g,m=>({'&amp;':'&','&nbsp;':' ','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>','&#8211;':'–','&#8217;':'’','&#8216;':'‘','&#8220;':'“','&#8221;':'”'}[m]||m));
const plain=s=>decode(String(s||'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const faq=page('faqs'), admission=page('admission-policy');
const faqItems=[...new Map(faq.sections.filter(s=>s.kind==='faq').flatMap(s=>s.items||[]).map(q=>[plain(q.title),{question:plain(q.title),answer:plain(q.html)}]).filter(([q,v])=>q&&v.answer)).values()];
assert(faqItems.length>0,'Missing source FAQ');
let tools;
if(fs.existsSync(path.join(dir,'admission-tools.json')))tools=read('admission-tools.json');
else{
 const rules={};
 for(const s of admission.sections){
  const session=s.title.match(/Age Criteria for Session (\d{4}-\d{2})/)?.[1];if(!session)continue;
  rules[session]=[...(s.html||'').matchAll(/<tr><td>([^<]+)<\/td><td>1<sup>st<\/sup> January (\d{4})/g)].map(m=>({name:plain(m[1]),year:Number(m[2])}));
 }
 const docs=admission.sections.find(s=>s.title==='List of Documents')?.html||'';
 tools={rules,documents:[...docs.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>plain(m[1]))};
}
assert.equal(Object.keys(tools.rules).length,2);
for(const [session,rules] of Object.entries(tools.rules)){assert(/^\d{4}-\d{2}$/.test(session));assert.equal(rules.length,5);for(const r of rules)assert(r.name&&Number.isInteger(r.year));}
assert.equal(tools.documents.length,11);
const quick=[
 {question:'Where is '+school.name+' located?',answer:school.address+'.',route:'contact',source:school.website},
 {question:'Which board is the school affiliated to?',answer:'The school is listed as CBSE affiliated. CBSE affiliation number: '+school.affiliation+'. UDISE: '+school.udise+'.',route:'mandatory-disclosure/general-information-2',source:school.disclosure},
 {question:'How can parents contact the school?',answer:'Call '+school.phone+' or email '+school.email+'.',route:'contact',source:school.website},
 {question:'Where can parents check admission eligibility?',answer:'The published admission policy includes age criteria for '+Object.keys(tools.rules).sort().join(' and ')+'. Confirm the applicable session, current seat availability and requirements with the school.',route:'admission-policy',source:admission.source},
 {question:'Which documents are required for admission?',answer:'The school publishes an 11-item document checklist for submission after selection, with some items applicable only in specific cases. See the list below and the admission policy.',route:'admission-policy',source:admission.source}
];
const topics=/transport|bus|language options|co.curricular|communicat.*parent|science labs|ICT lab|day boarding|canteen/i;
for(const q of faqItems.filter(q=>topics.test(q.question)).slice(0,5))quick.push({...q,route:'faqs',source:faq.source});
const routes=read('routes.json');
const directory=['about-us','admission-policy','programmes','curriculum','facilities','faqs','contact','mandatory-disclosure/general-information-2','academic-calendar','booklist','buzz'].map(slug=>routes.find(r=>r.slug===slug)).filter(Boolean).map(r=>({slug:r.slug,title:r.title,source:r.source}));
const data={schema:1,campus:school.slug,name:school.name,locality:school.short,board:school.board,grades:school.grades,address:school.address,phone:school.phone,phoneHref:school.phoneHref,email:school.email,affiliation:school.affiliation,udise:school.udise,origin:new URL(school.website).origin,reviewedOn:policy.contentReviewedOn,provenance:'Existing school contact registry and captured campus-published pages. Current availability and policy changes must be confirmed with the school.',quick,faq:faqItems,admissions:{source:admission.source,rules:tools.rules,documents:tools.documents},directory,related:registry.filter(s=>s.slug!==school.slug).map(s=>({name:s.name,website:s.website,locality:s.short}))};
if(data.reviewedOn!==null)assert(/^\d{4}-\d{2}-\d{2}$/.test(data.reviewedOn)&&!Number.isNaN(Date.parse(data.reviewedOn)));
fs.writeFileSync(path.join(dir,'campus-knowledge.json'),JSON.stringify(data,null,2)+'\n');
console.log(campus+': source-backed knowledge compiled — '+quick.length+' direct answers, '+faqItems.length+' published FAQs, '+tools.documents.length+' admission documents');
