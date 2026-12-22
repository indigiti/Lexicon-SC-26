
const approvedRemoteImage=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['lexiconedu.in','www.lexiconedu.in','wagholi.lexiconedu.in','hadapsar.lexiconedu.in','kalyaninagar.lexiconedu.in','kalyani-nagar.lexiconedu.in'].includes(u.hostname)&&u.pathname.startsWith('/wp-content/uploads/')&&/\.(webp|png|jpe?g|gif|avif)$/i.test(u.pathname)}catch{return false}};
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '../webhdp/node_modules/playwright/index.mjs';
const output='campus-visual-audit';fs.mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const origin=process.env.CAMPUS_TEST_ORIGIN||'http://127.0.0.1:8765/lexiconschoolgroup/';
const results=[];
try{
 for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  await context.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
  const baseline=await context.newPage();
  await baseline.goto(origin+'webhdp/',{waitUntil:'load'});
  const reference=await baseline.locator('#hero').boundingBox();
  assert(reference&&reference.height>200);
  await baseline.screenshot({path:output+'/webhdp-'+width+'.png',animations:'disabled'});
  await baseline.close();
  for(const [campus,name] of [['webwag','Wagholi'],['webkln','Kalyani Nagar']]){
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const base=origin+campus;
   const routeData=JSON.parse(fs.readFileSync(campus+'/content/routes.json','utf8'));
   const site=JSON.parse(fs.readFileSync(campus+'/content/site.json','utf8'));
   const routes=[...new Set(['/',...routeData.map(r=>'/'+r.slug+'/'),...Object.keys(site.aliases).map(s=>'/'+s+'/'),'/search/','/parents/','/ask/','/explore/'])];
   for(const route of routes){
    const response=await page.goto(base+route,{waitUntil:'load'});
    assert.equal(response.status(),200,campus+route);
    assert((await page.title()).includes(name),campus+route+' wrong campus');
    const metrics=await page.evaluate(async()=>{
     const imgs=[...document.images].filter(i=>i.getClientRects().length&&i.getAttribute('src'));
     await Promise.race([Promise.allSettled(imgs.map(i=>{i.loading='eager';return i.decode()})),new Promise(r=>setTimeout(r,3500))]);
     return {overflow:document.documentElement.scrollWidth-innerWidth,broken:imgs.filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')),remote:imgs.filter(i=>/^https?:/.test(i.getAttribute('src')||'')).map(i=>i.src),headings:[...document.querySelectorAll('main h1')].filter(i=>i.getClientRects().length).length};
    });
    assert(metrics.overflow<=3,campus+route+' overflow '+metrics.overflow+' at '+width);
    assert.equal(metrics.headings,1,campus+route+' main h1 count');
    assert.equal(metrics.broken.filter(u=>!approvedRemoteImage(u)).length,0,campus+route+' broken images '+metrics.broken);
// External network is intentionally blocked in layout tests; record remote references for separate live availability verification.

    assert.equal(metrics.remote.filter(u=>!approvedRemoteImage(u)).length,0,campus+route+' remote image');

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
    if(route==='/'){
     await page.locator('.compact-home.js').waitFor();
     const hero=await page.locator('#hero').boundingBox();
     assert(Math.abs(hero.width-reference.width)<=3,'Hero width differs from HDP');
     assert(Math.abs(hero.height-reference.height)<=Math.max(60,reference.height*.15),'Hero height differs substantially from HDP');
     await page.screenshot({path:output+'/'+campus+'-'+width+'.png',animations:'disabled'});
     await page.locator('#next').click();assert.equal(await page.locator('.hero .chapter[aria-pressed=true]').getAttribute('data-slide'),'1');
     await page.locator('.ascent-tabs button').nth(2).click();assert.equal(await page.locator('#ascent').getAttribute('data-chapter'),'2');
     await page.getByRole('button',{name:'Next testimonial'}).click();
     assert((await page.locator('.voice-person strong').innerText()).length>0);
     assert(await page.locator('.recognition-track .recognition-item').count()>0);
     if(width===1440){await page.getByRole('button',{name:'About Us',exact:true}).click();assert(await page.locator('.visual-menu-story img').isVisible());}
    }
    if(route==='/student-council/'){
     const snapshot=JSON.parse(fs.readFileSync('campus-engine/content/'+campus+'-student-council.json','utf8'));
     const expected=snapshot.sections.filter(s=>s.kind==='council').flatMap(s=>s.items);
     const cards=page.locator('.council-grid .editorial-card');
     assert.equal(await cards.count(),expected.length,campus+' council count');
     for(let i=0;i<expected.length;i++){
      assert.equal(await cards.nth(i).locator('h3').innerText(),expected[i].name);
      assert.equal(await cards.nth(i).locator('.card-kicker').innerText(),expected[i].title);
      assert.equal(await cards.nth(i).locator('img').getAttribute('src'),expected[i].image.src);
     }
     assert.equal(await page.locator('.page-photo img').first().getAttribute('src'),snapshot.sections[0].items[0].src);
    }
    if(route==='/admission-policy/'){
     const guide=page.locator('.admission-guide');
     await guide.getByLabel('Academic session').selectOption('2027-28');
     await guide.getByLabel('Class',{exact:true}).selectOption('Nursery');
     await guide.getByLabel("Child's date of birth").fill('2024-07-01');
     assert((await guide.locator('.eligibility-result').innerText()).includes('Within'));
     await guide.getByLabel("Child's date of birth").fill('2023-07-01');
     assert((await guide.locator('.eligibility-result').innerText()).includes('Outside'));
     await guide.locator('.admission-checklist input').first().check();
     assert((await guide.getByRole('status').innerText()).includes('1 of 11'));
    }
    if(route==='/search/'){
     await page.locator('#search').fill('admission');
     await page.getByRole('button',{name:'Search',exact:true}).click();
     await page.locator('.search-result').first().waitFor();
    }
    assert.equal(errors.length,0,campus+route+' '+errors.join('; '));
    results.push({campus,width,route,...metrics});
   }
   await page.close();
  }
  await context.close();
 }
}finally{await browser.close();fs.writeFileSync(output+'/results.json',JSON.stringify(results,null,2));}
assert.equal(results.length,222,'Expected 74 routes across three viewports');
console.log('HDP layout parity and WAG/KLN full-route browser regression passed: '+results.length+' page/viewport combinations');
