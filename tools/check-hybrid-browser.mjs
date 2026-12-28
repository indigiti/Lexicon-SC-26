import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {chromium} from '../webhdp/node_modules/playwright/index.mjs';
const browser=await chromium.launch({headless:true});
const results=[];
const report='hybrid-browser-audit.json';
try{
 for(const [key,dir] of [['wag','webwag'],['kln','webkln'],['hdp','webhdp']]){
  const root=path.resolve(dir,'out');
  const origin='http://127.0.0.1:8877';
  const server=spawn('php',['-S','127.0.0.1:8877','-t',root,path.resolve('tools/serve-hybrid-test.php')],{stdio:'ignore'});
  let context;
  try{
   let ready=false;
   for(let i=0;i<30;i++){try{if((await fetch(origin+'/')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
   assert(ready,key+' PHP test server did not start');
   assert.equal((await fetch(origin+'/app/next-pages/manifest.json')).status,403);
   assert.equal((await fetch(origin+'/nonexistent-hybrid-test/')).status,404);
   assert.equal((await fetch(origin+'/about-us',{redirect:'manual'})).status,301);
   for(const width of [390,1440]){
    context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const page=await context.newPage();
    const errors=[],failed=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400&&/\/_next\/|\/__next|\.txt(?:\?|$)/.test(r.url()))failed.push([r.status(),r.url()]);});
    assert.equal((await page.goto(origin+'/',{waitUntil:'load'})).status(),200);
    await page.locator('.compact-home.js').waitFor({timeout:15000});
    if(width===390)await page.getByRole('button',{name:'Toggle navigation'}).click();
    await page.getByRole('button',{name:'Our School',exact:true}).click();
    await page.locator('.visual-menu').waitFor();
    if(width===1440)assert(await page.locator('.visual-menu-story img').isVisible());
    await page.locator('.visual-menu-links a').filter({hasText:'Facilities'}).click();
    await page.waitForURL('**/facilities/');
    await page.locator('.editorial-sidebar').waitFor();
    assert(await page.locator('.editorial-sidebar .sidebar-contact').count());
    assert(await page.locator('.editorial-sidebar nav[aria-label="Related school pages"] a').count()>0);
    const general=key==='wag'?'/general-information-2/':'/mandatory-disclosure/general-information-2/';
    assert.equal((await page.goto(origin+general,{waitUntil:'load'})).status(),200);
    assert(await page.locator('.editorial-sidebar nav[aria-label="Related school pages"] a').count()>=3);
    assert.equal(await page.locator('.editorial-source').count(),0);
    assert.equal(errors.length,0,JSON.stringify(errors));
    assert.equal(failed.length,0,JSON.stringify(failed));
    results.push({site:key,width,megaMenu:true,relatedPages:true,errors,failed});
    await context.close();context=null;
   }
  }finally{if(context)await context.close();server.kill();await new Promise(r=>server.once('exit',r));}
 }
}finally{await browser.close();fs.writeFileSync(report,JSON.stringify(results,null,2));}
console.log('Hybrid PHP/Next React browser smoke tests passed:',results.length);
