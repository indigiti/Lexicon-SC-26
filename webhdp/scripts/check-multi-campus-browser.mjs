import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd();
const server=createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  const m=u.pathname.match(/^\/lexiconschoolgroup\/(webwag|webkln)(\/.*)$/);
  if(!m){res.writeHead(404);return res.end()}
  if(m[2]==='/api/integration-config.php'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({config:{enabled:false}}))}
  const out=path.resolve(root,m[1],'out');
  let f=path.resolve(out,'.'+m[2]);if(!f.startsWith(out+path.sep)&&f!==out){res.writeHead(404);return res.end()}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)){res.writeHead(404);return res.end()}
  const ext=path.extname(f);res.setHeader('Content-Type',({' .html':'text/html','.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp'})[ext]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const campus of ['webwag','webkln']){
  const base=origin+'/lexiconschoolgroup/'+campus;
  for(const width of [320,390,768,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   for(const slug of ['','about-us/','leadership/','gallery/','buzz/','admission-policy/','contact/','mandatory-disclosure/general-information-2/']){
    const response=await page.goto(base+'/'+slug);assert.equal(response.status(),200);
    assert.equal(await page.locator('h1').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),campus+' '+slug+' overflow at '+width);
   }
   await page.goto(base+'/search/');await page.locator('#search-input').fill('admission');await page.waitForFunction(()=>document.querySelector('#search-results').children.length>0);
   if(width<=800){await page.locator('#menu-toggle').click();assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'true')}
   assert.deepEqual(errors,[]);await page.close();
  }
 }
 console.log('WAG/KLN desktop, tablet and mobile browser checks passed');
}finally{await browser?.close();server.close()}
