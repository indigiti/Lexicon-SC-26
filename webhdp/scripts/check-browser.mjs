
const approvedRemoteImage=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['lexiconedu.in','www.lexiconedu.in','wagholi.lexiconedu.in','hadapsar.lexiconedu.in','kalyaninagar.lexiconedu.in','kalyani-nagar.lexiconedu.in'].includes(u.hostname)&&u.pathname.startsWith('/wp-content/uploads/')&&/\.(webp|png|jpe?g|gif|avif)$/i.test(u.pathname)}catch{return false}};
// Render each campus route, independently at desktop and mobile widths.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const routes=JSON.parse(fs.readFileSync('content/routes.json','utf8'));const base=process.env.NEXT_PUBLIC_BASE_PATH||'';const root=path.resolve('out');const output=path.resolve('browser-audit');fs.mkdirSync(output,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(base&&!u.pathname.startsWith(base+'/')){res.writeHead(404).end();return}const rel=decodeURIComponent(u.pathname.slice(base.length));let file=path.resolve(root,'.'+rel);if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);}catch{res.writeHead(400).end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+base;const browser=await chromium.launch({headless:true});const results=[];
try{for(const [device,viewport] of [['desktop',{width:1440,height:960}],['mobile',{width:390,height:844}],['tablet',{width:820,height:1080}]]){const context=await browser.newContext({viewport,reducedMotion:'reduce'});await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));for(const r of [{slug:'',title:'Home'},...routes,...[{slug:'parents'},{slug:'explore'},{slug:'ask'}],{slug:'search',title:'Search'}]){errors=[];const route=r.slug?'/'+r.slug+'/':'/';const response=await page.goto(url+route,{waitUntil:'load'});assert.equal(response?.status(),200,route);await page.locator('#main-content').waitFor();await page.evaluate(async()=>{for(const img of document.images)img.loading='eager';await Promise.race([Promise.allSettled(Array.from(document.images).map(img=>img.decode())),new Promise(r=>setTimeout(r,4000))]);});const metrics=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,headings:[...document.querySelectorAll('main h1')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden').length,broken:[...document.images].filter(i=>i.getClientRects().length&&i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')),external:[...document.images].filter(i=>i.getAttribute('src')?.startsWith('https://')).map(i=>i.getAttribute('src')),recognition:document.querySelectorAll('.recognition-strip').length}));assert(metrics.width<=metrics.viewport+3,device+' '+route+' horizontal overflow '+JSON.stringify(metrics));assert.equal(metrics.headings,1,device+' '+route+' visible h1 count');assert.equal(metrics.broken.filter(u=>!approvedRemoteImage(u)).length,0,route+' broken images '+metrics.broken);
// External network is intentionally blocked in layout tests; record remote references for separate live availability verification.
assert.equal(metrics.external.filter(u=>!approvedRemoteImage(u)).length,0,route+' remote image');assert.equal(metrics.recognition,1,route+' recognition strip');assert.equal(errors.length,0,route+' browser errors '+errors);
const repeatedHeadings=await page.evaluate(()=>{
 const key=s=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]+/gu,' ').trim();
 const failures=[];
 for(const section of document.querySelectorAll('.editorial-section,main section,main article')){
  const heading=section.querySelector(':scope > .editorial-section-heading > h2,:scope > h1,:scope > h2,:scope > h3');
  if(!heading||!heading.getClientRects().length)continue;
  const next=section.querySelector('.editorial-prose > :first-child');
  if(next&&/^H[1-6]$/.test(next.tagName)&&next.getClientRects().length&&key(heading.textContent)&&key(heading.textContent)===key(next.textContent))failures.push(heading.textContent.trim());
 }
 return [...new Set(failures)];
});
assert.equal(repeatedHeadings.length,0,route+' duplicate introductory headings: '+repeatedHeadings.join('; '));
const collisions=await page.evaluate(()=>{const failures=[];const rect=e=>e.getBoundingClientRect();for(const el of document.querySelectorAll('.editorial-card-image,.award-media,.page-photo,.recognition-item,.home-support .media')){const image=el.querySelector('img');if(!image||!image.getClientRects().length)continue;const a=rect(el),b=rect(image);if(b.left<a.left-3||b.right>a.right+3||b.top<a.top-3||b.bottom>a.bottom+3)failures.push('image outside frame: '+(image.alt||image.src));const body=el.parentElement?.querySelector(':scope > .editorial-card-body,:scope > .body');if(body){const c=rect(body);if(a.bottom>c.top+3&&Math.min(a.right,c.right)-Math.max(a.left,c.left)>3)failures.push('image/text overlap: '+(image.alt||image.src));}}return failures;});assert.equal(collisions.length,0,device+' '+route+' '+collisions.join('; '));await page.screenshot({path:path.join(output,device+'-'+(r.slug.replaceAll('/','-')||'home')+'.png'),fullPage:false,animations:'disabled'});results.push({route,device,status:'pass',...metrics});console.log('BROWSER PASS',device,route);}
// Approved homepage: controls, compact layout and chapter-specific artwork.
await page.goto(url+'/');await page.waitForFunction(()=>document.querySelector('.compact-home')?.classList.contains('js'));
assert.equal(await page.locator('#pause').getAttribute('aria-pressed'),'true','reduced motion pauses autoplay');
await page.locator('#next').click();await page.waitForFunction(()=>document.querySelector('#line1')?.textContent==='Curiosity has');
await page.locator('#prev').click();await page.waitForFunction(()=>document.querySelector('#line1')?.textContent==='Believe in');
for(let i=0;i<4;i++){await page.locator('.ascent-tabs button').nth(i).click();assert.equal(await page.locator('#ascent').getAttribute('data-chapter'),String(i));assert.equal(await page.locator('.journey-shot.active').count(),1);assert.equal(await page.locator('.scene-'+i).evaluate(x=>getComputedStyle(x).opacity),'1');}
const compact=await page.locator('#ascent').boundingBox();assert(compact&&compact.height<(viewport.width>760?900:1050),device+' compact journey height '+JSON.stringify(compact));
await page.locator('#ascent').screenshot({path:path.join(output,device+'-compact-journey.png'),animations:'disabled'});

const strokes=await page.evaluate(()=>{
  const sections=['#hero','#purpose','#ascent','#about','#learning'];
  return sections.map(selector=>{
    const section=document.querySelector(selector);
    const group=section?.querySelector(selector==='#ascent'?'.scene-3 g[stroke]':'.brand-art g[stroke],.brand-art svg > path[stroke]');
    const shape=group?.tagName.toLowerCase()==='g'?group.querySelector('path,ellipse,circle,line'):group;
    const art=group?.closest('.brand-art');
    return {selector,alpha:group?Number(getComputedStyle(group).opacity):0,width:shape?parseFloat(getComputedStyle(shape).strokeWidth):0,artAlpha:art?Number(getComputedStyle(art).opacity):0};
  });
});
for(const s of strokes){assert.equal(s.alpha,.05,s.selector+' decorative stroke opacity');assert.equal(s.width,viewport.width>760?12:10,s.selector+' decorative stroke width');assert.equal(s.artAlpha,1,s.selector+' art wrapper opacity');}
const intro=await page.locator('.compact-home #about > .container').boundingBox();
assert(intro&&intro.width>viewport.width*.7&&Math.abs(intro.x-(viewport.width-intro.width)/2)<4,device+' about section should be centered '+JSON.stringify(intro));
console.log('STROKE PASS',device,JSON.stringify(strokes));

console.log('COMPACT MOTION PASS',device,Math.round(compact.height)+'px', 'all 4 chapters and slider');


await page.goto(url+'/');
await page.getByRole('button',{name:'Read full testimonial'}).click();assert.equal(await page.getByRole('button',{name:'Show less'}).getAttribute('aria-expanded'),'true');await page.getByRole('button',{name:'Next testimonial'}).click();assert.equal(await page.locator('.voice-person strong').textContent(),'Lakshmi Magesh');
await page.getByRole('button',{name:'Next student video'}).click();assert.equal(await page.locator('.student-picks button').nth(1).getAttribute('aria-pressed'),'true');
await context.route('https://www.youtube-nocookie.com/embed/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Test player placeholder</title>'}));
await page.getByRole('button',{name:'Play Student voice 2'}).click();assert.match(await page.locator('.student-screen iframe').getAttribute('src'),/pD1AzW8csqY/);await page.getByRole('button',{name:'Close player'}).click();assert.equal(await page.locator('.student-screen iframe').count(),0);
assert.equal(await page.locator('.recognition-item span').count(),0);
for(const name of ['parent-voices','student-voices','home-awards'])await page.locator('.'+name).screenshot({path:path.join(output,device+'-'+name+'.png'),animations:'disabled'});
await page.goto(url+'/awards-and-recognition/');const award=page.locator('.award-card').first();await award.getByRole('button',{name:/View award:/}).click();await page.locator('.award-dialog[open]').waitFor();assert.match(await page.locator('.award-dialog h2').textContent(),/2024/);await page.getByRole('button',{name:'Close award'}).click();assert.equal(await page.locator('.award-dialog[open]').count(),0);await page.locator('.awards-grid').first().screenshot({path:path.join(output,device+'-awards-detail.png'),animations:'disabled'});console.log('VISUAL POLISH PASS',device);

// Leadership: all nine full biographies visible, including roles and awards.
await page.goto(url+'/leadership/');
const profiles=page.locator('.page-leadership .leadership-card');
assert.equal(await profiles.count(),9);
assert.equal(await profiles.locator('details').count(),0);
assert.equal(await profiles.locator('.leadership-role').count(),8);
for(let i=0;i<9;i++){
 const profile=profiles.nth(i), bio=profile.locator('.leadership-biography .editorial-prose');
 assert(await bio.isVisible(),'profile '+i+' biography hidden');
 assert((await bio.innerText()).trim().length>100,'profile '+i+' empty biography');
 assert.equal(await profile.locator('img').count(),1);
 assert(await profile.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0 || img.loading==='lazy'));
 if(viewport.width<=1000){
   const card=await profile.boundingBox(), text=await bio.boundingBox();
   assert(card&&text&&text.width>card.width*.85,device+' profile '+i+' biography should span card width');
 }
}
const chairman=profiles.first();
assert.equal(await chairman.locator('.leadership-biography .editorial-prose > p').count(),2);
assert.match(await chairman.locator('.leadership-biography .editorial-prose > p').first().textContent(),/mark in their lives\./);
assert.match(await chairman.locator('.leadership-role').innerText(),/Chairman/);
assert.equal(await profiles.nth(6).locator('.leadership-biography li').count(),9);
await chairman.screenshot({path:path.join(output,device+'-leadership-card.png'),animations:'disabled'});
console.log('LEADERSHIP PASS',device);
 
// Explicit controls, independent of static visual layout checks.
await page.goto(url+'/curriculum/');await page.getByRole('textbox',{name:'Search resources'}).fill('Class XII');await page.waitForFunction(()=>document.querySelectorAll('.resource-card').length===1);await page.goto(url+'/faqs/');await page.locator('.questions-list details summary').first().click();assert(await page.locator('.questions-list details').first().evaluate(x=>x.open));await page.goto(url+'/gallery/');await page.locator('.album-picker button').nth(1).click();assert.equal(await page.locator('.album-picker button').nth(1).getAttribute('aria-pressed'),'true');await page.locator('.album-picker button').first().click();const photo=page.locator('.page-photo').first();if(await photo.count()){await photo.click();await page.locator('dialog[open]').waitFor();await page.keyboard.press('Escape');assert.equal(await page.locator('dialog[open]').count(),0);}
// Platform feature smoke tests; no third-party service requests.
await page.goto(url+'/admission-policy/');await page.getByLabel("Child's date of birth").fill('2024-06-01');assert.match(await page.locator('.eligibility-result').textContent(),/Within/);await page.getByLabel("Child's date of birth").fill('2020-06-01');assert.match(await page.locator('.eligibility-result').textContent(),/Outside/);await page.locator('.admission-checklist input').first().check();assert.equal(await page.locator('.admission-guide progress').getAttribute('value'),'1');
await page.goto(url+'/parents/');await page.getByLabel('Search documents').fill('curriculum');assert(await page.locator('.resource-tile').count()>0);
await page.goto(url+'/ask/');await page.getByRole('button',{name:'Transport facilities',exact:true}).click();assert(await page.locator('.ask-result').count()>0);
await page.goto(url+'/explore/');await page.getByRole('button',{name:'Transport & Bus Routes',exact:true}).click();assert.equal(await page.locator('.campus-view h2').textContent(),'Transport & Bus Routes');
await page.goto(url+'/vision-mission-values/');await page.locator('.values-ring button').nth(1).click();assert.equal(await page.locator('.value-detail h3').textContent(),'Student Centric');
await page.goto(url+'/programmes/');await page.locator('.learning-path .platform-tabs button').nth(3).click();assert.equal(await page.locator('.learning-stage h3').textContent(),'Secondary Stage');assert.deepEqual(await page.locator('.learning-path .platform-tabs button').evaluateAll(buttons=>buttons.map(b=>b.textContent.replace(/^\s*0[1-4]\s*/, '').trim())),['Foundational Stage','Preparatory Stage','Middle Stage','Secondary Stage']);
await page.goto(url+'/buzz/');await page.locator('.video-library-grid button').nth(1).click();assert.equal(await page.locator('.video-library-grid button').nth(1).getAttribute('aria-pressed'),'true');
console.log('PLATFORM PASS',device);await context.close();}}
finally{fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));await browser.close();server.close();}
console.log('Browser verified',results.length,'page/viewport combinations.');
