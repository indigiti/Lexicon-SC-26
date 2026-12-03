// Shared export SEO engine. No hosting credentials, no network calls.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const registry=JSON.parse(fs.readFileSync(path.join(root,'content/schools.json'),'utf8'));
const settings=JSON.parse(fs.readFileSync(path.join(root,'config/campus-seo.json'),'utf8'));
const map={webhdp:'hadapsar',webwag:'wagholi',webkln:'kalyani-nagar'};
const campus=process.argv[2];assert(map[campus],'Invalid campus');
const school=registry.find(s=>s.slug===map[campus]), local=settings[school.slug];
const dir=path.join(root,campus),out=path.join(dir,'out');
const read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
const site=read('content/site.json'), routes=read('content/routes.json'), aliases=site.aliases||{};
const origin=new URL(school.website).origin;
const discovery=JSON.parse(fs.readFileSync(path.join(root,'config/campus-discovery.json'),'utf8'))[school.slug];
const knowledge=read('content/campus-knowledge.json');
assert(knowledge.campus===school.slug&&knowledge.origin===origin&&knowledge.affiliation===school.affiliation&&knowledge.udise===school.udise);
for(const key of ['allowOpenAISearch','allowGPTBotTraining','allowGoogleExtended','publishLlmsTxt'])assert(typeof discovery[key]==='boolean','Invalid crawler policy '+key);
const production=process.env.LEXICON_PRODUCTION_APPROVED==='yes'&&process.env.LEXICON_PRODUCTION_ORIGIN===origin&&!process.env.NEXT_PUBLIC_BASE_PATH;
const base=production?'':process.env.NEXT_PUBLIC_BASE_PATH||'';
assert(!base||base==='/lexiconschoolgroup/'+campus);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const url=s=>origin+'/'+(s?s+'/':'');
const extras={parents:'Parent resource centre',explore:'Explore campus',ask:'Ask Lexicon',search:'Search school website','school-information':'School information and admission facts'};
const all=[...new Set(['',...routes.map(r=>r.slug),...Object.keys(aliases),...Object.keys(extras)])];
const getPage=s=>{const p=path.join(dir,'content/experience',s.replaceAll('/','__')+'.json');return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null};
const postalCode=school.address.match(/\b\d{6}$/)?.[0];assert(postalCode);
assert(/^\+91\d{10}$/.test(school.phoneHref)&&/^[^@]+@lexiconedu\.in$/.test(school.email));
assert(/^\d{7}$/.test(school.affiliation)&&/^\d{11}$/.test(school.udise));
const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(school.mapQuery);
const entity={'@type':'School','@id':origin+'/#school',name:school.name,url:url(''),telephone:school.phoneHref,email:school.email,address:{'@type':'PostalAddress',streetAddress:school.address.replace(/,\s*Pune,\s*Maharashtra\s+\d{6}$/,'').replace(/\s+Maharashtra\s+\d{6}$/,''),addressLocality:'Pune',addressRegion:'Maharashtra',postalCode,addressCountry:'IN'},hasMap:local.mapUrl||maps,identifier:[{'@type':'PropertyValue',propertyID:'CBSE affiliation',value:school.affiliation},{'@type':'PropertyValue',propertyID:'UDISE',value:school.udise}],areaServed:{'@type':'Place',name:school.short+', Pune'}};
if(local.latitude!==null||local.longitude!==null){assert(Number.isFinite(local.latitude)&&Math.abs(local.latitude)<=90&&Number.isFinite(local.longitude)&&Math.abs(local.longitude)<=180&&local.verificationSource);entity.geo={'@type':'GeoCoordinates',latitude:local.latitude,longitude:local.longitude};}
if(local.businessProfileUrl){assert(local.verificationSource&&/^https:\/\/(www\.google\.com\/maps\/|maps\.app\.goo\.gl\/|g\.page\/)/.test(local.businessProfileUrl));entity.sameAs=[local.businessProfileUrl];}
const logo=site.logo;if(logo&&fs.existsSync(path.join(out,logo)))entity.logo=origin+logo;
const report={campus:school.slug,production,routes:[],entity,discovery:{policy:discovery,answerCount:knowledge.quick.length,faqCount:knowledge.faq.length,academicSessions:Object.keys(knowledge.admissions.rules),documentCount:knowledge.admissions.documents.length,reviewedOn:knowledge.reviewedOn},local:{coordinates:!!entity.geo,businessProfile:!!local.businessProfileUrl,source:'content/schools.json'}};
const titles=new Set(), descriptions=new Set();
const sitemap=[];
function imageUrls(html){return [...new Set([...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m=>m[1].replaceAll('&amp;','&')).filter(s=>s.startsWith(base+'/assets/images/')&&/\.(webp|png|jpe?g)$/i.test(s)).map(s=>s.slice(base.length)).filter(s=>fs.existsSync(path.join(out,s))))];}
for(const slug of all){
 const canonical=aliases[slug]||slug, page=getPage(canonical);
 const label=canonical?(page?.title||extras[canonical]||routes.find(r=>r.slug===canonical)?.title||canonical.replaceAll('-',' ')):'';
 const duplicateLabel=canonical&&routes.filter(r=>r.title===label).length>1;
 const distinctLabel=duplicateLabel?label+' — '+canonical.replaceAll('/',' / ').replaceAll('-',' '):label;
 const title=canonical?distinctLabel+' | '+school.name:school.name+' | CBSE School in '+school.short+', Pune';
 const description=canonical==='school-information'?school.name+' in '+school.short+', Pune: school facts, CBSE affiliation, contact details, published admission criteria, document checklist and school information sources.':canonical?plain(page?.intro||'Explore '+label.toLowerCase()+' and published school information')+' — '+distinctLabel+' at '+school.name+'.':school.name+' is a CBSE school in '+school.short+', Pune. Explore admissions, academics, campus facilities and contact information.';
 const index=production&&!['ask','search'].includes(slug)&&!aliases[slug];
 const file=path.join(out,slug,'index.html');let html=fs.readFileSync(file,'utf8');
 const images=imageUrls(html),image=images[0]||logo;
 const tags=['<title>'+esc(title)+'</title>','<meta name="description" content="'+esc(description)+'">','<meta name="robots" content="'+(index?'index, follow, max-image-preview:large':(production?'noindex, follow':'noindex, nofollow'))+'">'];
 if(production)tags.push('<link rel="canonical" href="'+esc(url(canonical))+'">');
 for(const [property,value] of Object.entries({'og:type':'website','og:title':title,'og:description':description,'og:site_name':school.name,'og:locale':'en_IN',...(production?{'og:url':url(canonical)}:{}),...(production&&image?{'og:image':origin+image}:{})}))tags.push('<meta property="'+property+'" content="'+esc(value)+'">');
 for(const [name,value] of Object.entries({'twitter:card':production&&image?'summary_large_image':'summary','twitter:title':title,'twitter:description':description,...(production&&image?{'twitter:image':origin+image}:{})}))tags.push('<meta name="'+name+'" content="'+esc(value)+'">');
 if(production){
  const graph=[entity,{'@type':'WebSite','@id':origin+'/#website',url:url(''),name:school.name,publisher:{'@id':entity['@id']},inLanguage:'en-IN'},{'@type':canonical==='contact'?'ContactPage':canonical==='about-us'||canonical==='school-information'?'AboutPage':canonical==='faqs'?'FAQPage':'WebPage','@id':url(canonical)+'#webpage',url:url(canonical),name:title,description,isPartOf:{'@id':origin+'/#website'},about:{'@id':entity['@id']},inLanguage:'en-IN',...(canonical?{breadcrumb:{'@id':url(canonical)+'#breadcrumb'}}:{})}];
  if(canonical==='school-information'){
   graph[2].mainEntity={'@id':entity['@id']};
   graph[2].mentions=knowledge.related.map(r=>({'@type':'School','@id':new URL(r.website).origin+'/#school',name:r.name,url:r.website}));
   if(knowledge.reviewedOn)graph[2].lastReviewed=knowledge.reviewedOn;
  }
  if(canonical==='faqs')graph[2].mainEntity=knowledge.faq.map(q=>({'@type':'Question',name:q.question,acceptedAnswer:{'@type':'Answer',text:q.answer}}));
  if(canonical)graph.push({'@type':'BreadcrumbList','@id':url(canonical)+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:url('')},{'@type':'ListItem',position:2,name:label,item:url(canonical)}]});
  tags.push('<script id="campus-seo-graph" type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>');
 }
 // Replace only document-head SEO tags, retaining Next.js scripts, styles and verification tags.
 html=html.replace(/<head>([\s\S]*?)<\/head>/i,(_,head)=>'<head>'+head.replace(/<script\b[^>]*id=["']campus-seo-graph["'][^>]*>[\s\S]*?<\/script>/gi,'').replace(/<title>[\s\S]*?<\/title>/gi,'').replace(/<meta\b[^>]*(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi,'').replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'')+tags.join('')+'</head>');
 fs.writeFileSync(file,html);
 if(!aliases[slug]){assert(!titles.has(title),'Duplicate title '+slug);assert(!descriptions.has(description),'Duplicate description '+slug);titles.add(title);descriptions.add(description);}
 if(index)sitemap.push('<url><loc>'+esc(url(slug))+'</loc>'+images.slice(0,100).map(i=>'<image:image><image:loc>'+esc(origin+i)+'</image:loc></image:image>').join('')+'</url>');
 report.routes.push({slug,canonical,index,title,description,images:images.length});
}
if(production){
 fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+sitemap.join('')+'</urlset>');
 const botGroup=(agent,allowed)=>'User-agent: '+agent+'\n'+(allowed?'Allow: /\nDisallow: /api/':'Disallow: /')+'\n\n';
 fs.writeFileSync(path.join(out,'robots.txt'),botGroup('*',true)+botGroup('OAI-SearchBot',discovery.allowOpenAISearch)+botGroup('GPTBot',discovery.allowGPTBotTraining)+botGroup('Google-Extended',discovery.allowGoogleExtended)+'Sitemap: '+origin+'/sitemap.xml\n');
 if(discovery.publishLlmsTxt){
  const links=[{slug:'school-information',title:'Campus facts and admission answers'},...knowledge.directory];
  const llms='# '+school.name+'\n\n> CBSE school in '+school.short+', Pune, Maharashtra, India. Published school information and admission guidance; confirm current policy and availability with the school.\n\n## School information\n'+links.map(r=>'- ['+r.title.replace(/[\[\]\n\r]/g,' ')+']('+url(r.slug)+')').join('\n')+'\n';
  fs.writeFileSync(path.join(out,'llms.txt'),llms);
 }else fs.rmSync(path.join(out,'llms.txt'),{force:true});
}else{
 fs.rmSync(path.join(out,'sitemap.xml'),{force:true});
 fs.rmSync(path.join(out,'llms.txt'),{force:true});
 fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
}
fs.mkdirSync(path.join(root,'seo-audit'),{recursive:true});
fs.writeFileSync(path.join(root,'seo-audit',campus+'.json'),JSON.stringify(report,null,2));
console.log(campus+': '+all.length+' routes SEO processed; '+(production?'production indexing enabled':'staging noindex protected'));
