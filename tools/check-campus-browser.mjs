import assert from 'node:assert/strict';
import { chromium } from '../webhdp/node_modules/playwright/index.mjs';
const browser=await chromium.launch({headless:true});
try{
 for(const [campus,name] of [['webwag','Wagholi'],['webkln','Kalyani Nagar']]){
  for(const width of [390,768,1440]){
   const context=await browser.newContext({viewport:{width,height:900}});
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   const base='http://127.0.0.1:8765/lexiconschoolgroup/'+campus;
   for(const route of ['/','/about-us/','/leadership/','/gallery/','/buzz/','/admission-policy/','/mandatory-disclosure/general-information-2/','/search/']){
    const response=await page.goto(base+route,{waitUntil:'networkidle'});
    assert.equal(response.status(),200,campus+route);
    assert((await page.title()).includes(name),campus+route+' wrong campus');
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
    assert(overflow<=3,campus+route+' overflow '+overflow+' at '+width);
    assert(await page.locator('main h1').count()>0,campus+route+' missing page title');
   }
   await page.locator('#search').fill('admission');
   await page.getByRole('button',{name:'Search',exact:true}).click();
   await page.locator('.search-result').first().waitFor();
   assert.equal(errors.length,0,errors.join('; '));
   await context.close();
  }
 }
}finally{await browser.close();}
console.log('Both campus browser regression suites passed');
