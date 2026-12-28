// Browser-level regression of all public Group routes, including nested staging URLs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base='/lexiconschoolgroup',origin='http://127.0.0.1:8768',url=origin+base;
const output=path.join(root,'group-visual-audit');fs.mkdirSync(output,{recursive:true});
const router=fs.readFileSync(path.join(root,'public/index.php'),'utf8');
const routes=[...router.matchAll(/'(\/[^']*)'=>\['[a-z-]+','[^']+'\]/g)].map(x=>x[1]);
for(const slug of ['wagholi','kalyani-nagar','hadapsar'])for(const suffix of ['','/transport','/academics','/academics/calendar','/academics/assessment','/academics/holidays'])routes.push('/schools/'+slug+suffix);
const journal=JSON.parse(fs.readFileSync(path.join(root,'content/journal.json'),'utf8'));
assert.equal(journal.length,21,'Lexicon Journal post count changed');
routes.push('/blog', ...journal.map(post=>'/blog/'+post.slug));
const pages=[...new Set(routes)];assert.equal(pages.length,63,'Group route inventory changed; verify all routes before updating the baseline');
const php=spawn('php',['-S','127.0.0.1:8768','-t','public','public/router.php'],{cwd:root,env:{...process.env,APP_BASE_PATH:base},stdio:'ignore'});
const report=[],failures=[];
let browser;
try{
 for(let i=0;i<30;i++){try{if((await fetch(url+'/api/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 const retired=await fetch(url+'/virtual-tour',{redirect:'manual'});
 assert.equal(retired.status,301,'Retired virtual tour should redirect');
 assert.equal(retired.headers.get('location'),base+'/campus-tour');
 assert.ok(!pages.includes('/virtual-tour'),'Retired route must not be audited as a page');
 browser=await chromium.launch({headless:true});
 for(const [device,viewport] of [['desktop',{width:1440,height:960}],['tablet',{width:820,height:1080}],['mobile',{width:390,height:844}]]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of pages){
   errors=[];
   try{
    const response=await page.goto(url+route,{waitUntil:'load',timeout:20000});
    const metrics=await page.evaluate(async()=>{
     for(const img of document.images)img.loading='eager';
     await Promise.race([Promise.allSettled([...document.images].map(i=>i.decode())),new Promise(r=>setTimeout(r,2500))]);
     const visible=e=>e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
     const header=document.querySelector('.group-site-header'),bar=document.querySelector('.group-utility'),nav=document.querySelector('.header-inner');
     const rect=e=>e?.getBoundingClientRect();
     const h=rect(header),b=rect(bar),n=rect(nav);
     const localImages=[...document.images].filter(i=>visible(i)&&i.getAttribute('src')?.startsWith('/'));
     const broken=localImages.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src'));
     const low=localImages.filter(i=>i.naturalWidth>0&&i.naturalWidth<500&&rect(i).width>i.naturalWidth*1.15).map(i=>({src:i.getAttribute('src'),actual:i.naturalWidth,display:Math.round(rect(i).width)}));
     const h1=[...document.querySelectorAll('main h1')].filter(visible).length;
     const main=rect(document.querySelector('main'));
     const overflowElements=[...document.querySelectorAll('main *, .campus-nav *')].filter(e=>{if(!visible(e))return false;const r=rect(e);if(r.right<=innerWidth+4&&r.left>=-4)return false;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(['auto','scroll','hidden','clip'].includes(getComputedStyle(p).overflowX))return false}return true}).slice(0,15).map(e=>({tag:e.tagName,classes:String(e.className).slice(0,160),left:Math.round(rect(e).left),right:Math.round(rect(e).right),width:Math.round(rect(e).width)}));
     return {headerOK:!!(h&&b&&n&&Math.abs(b.left-h.left)<2&&Math.abs(b.width-h.width)<2&&n.top>=b.bottom-1&&h.bottom>=n.bottom-1&&n.right<=innerWidth+2),overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth,mainWidth:Math.round(main?.width||0),h1,broken,low,overflowElements,images:localImages.length,viewport:innerWidth};
    });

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
    const issues=[];
    if(route==='/about'){
      const cards=page.locator('#educators .educator-card');
      assert.equal(await cards.count(),3);
      assert.deepEqual(await cards.locator('h3').allTextContents(),['Experiential Learning & Creative Expression','Leadership & Interactive Learning','Personalised Guidance & Student Growth']);
      const photos=await cards.locator('img').evaluateAll(nodes=>nodes.map(n=>({src:n.getAttribute('src'),w:n.naturalWidth,h:n.naturalHeight,fit:getComputedStyle(n).objectFit})));
      assert.deepEqual(photos.map(p=>p.src.split('/').pop()),['educator-creative.webp','educator-leadership.webp','educator-guidance.webp']);
      assert.ok(photos.every(p=>p.w===1200&&p.h>0&&p.fit==='contain'),'Educator photos must load without cropping');
      assert.equal(await page.locator('#educators .educator-focus').count(),0);
      assert.equal(await page.locator('#educators .educator-grid').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),device==='mobile'?1:3);
    }

    const footer=await page.locator('.site-footer').evaluate(n=>({width:n.scrollWidth,client:n.clientWidth,linkSize:parseFloat(getComputedStyle(n.querySelector('.footer-grid a')).fontSize)}));
    assert.ok(footer.width-footer.client<=4,'Footer overflow');
    assert.ok(footer.linkSize>=13,'Footer links too small');
    if(route==='/lex360'){
      const hero=page.locator('.group-lex-hero img');
      assert.match(await hero.getAttribute('src'),/lex360-students\\.webp$/);
      assert.ok(await hero.evaluate(n=>n.complete&&n.naturalWidth===1600&&n.naturalHeight===1066),'LEX360 hero image missing or wrong dimensions');
      const closing=page.locator('.group-lex-closing .group-shell');
      assert.equal(await closing.evaluate(n=>getComputedStyle(n).textAlign),'center');
      assert.equal(await closing.locator('a').first().getAttribute('href'),base+'/admissions#find');
    }

    if(route==='/'){
      assert.equal(await page.locator('.group-hero-slide').count(),3);
      const controls=page.locator('.group-hero-controls');await controls.waitFor();
      assert.equal(await controls.locator('[data-hero-pause]').getAttribute('aria-pressed'),'true');
      await controls.getByRole('button',{name:'Next campus photograph'}).click();
      assert.match(await controls.locator('[data-hero-label]').innerText(),/Wagholi/);
      await controls.getByRole('button',{name:'Next campus photograph'}).click();
      assert.match(await controls.locator('[data-hero-label]').innerText(),/Kalyani Nagar/);
      await controls.getByRole('button',{name:'Next campus photograph'}).click();
      assert.match(await controls.locator('[data-hero-label]').innerText(),/Hadapsar/);
    }
    if(route==='/' || route==='/achievements'){
      const picture=await page.locator('.lex-parent-card-photo').first().evaluate(node=>{
        const rect=node.getBoundingClientRect(), img=node.querySelector('img');
        return {width:rect.width,height:rect.height,imgWidth:img?.getBoundingClientRect().width,fit:img?getComputedStyle(img).objectFit:'missing',marker:!!node.closest('[data-parent-voices-version="2"]')};
      });
      if(route==='/'){
        const cards=await page.locator('.lex-parent-cards--preview .lex-parent-card').evaluateAll(nodes=>nodes.map(node=>{
          const rect=node.getBoundingClientRect(), quote=node.querySelector('.lex-parent-quote').getBoundingClientRect(), attribution=node.querySelector('.lex-parent-attribution').getBoundingClientRect();
          return {height:rect.height,quoteHeight:quote.height,attributionHeight:attribution.height,gap:attribution.top-quote.bottom,display:getComputedStyle(node.parentElement).display};
        }));
        if(cards.length!==4||cards.some(c=>c.display!=='flex'||c.height>360||c.gap>32||c.gap<0||c.height>c.quoteHeight+c.attributionHeight+100))issues.push('Parent Voices intrinsic layout regression: '+JSON.stringify(cards));
      }
      const expected=device==='mobile'?64:88;
      if(!picture.marker || Math.abs(picture.width-expected)>2 || Math.abs(picture.height-expected)>2 || picture.fit!=='contain' || Math.abs(picture.imgWidth-picture.width)>2)issues.push('Parent Voice photo regression: '+JSON.stringify(picture));
    }
    if(/^\/schools\/(wagholi|kalyani-nagar|hadapsar)$/.test(route)){
      const slug=route.split('/').pop();
      assert.equal(await page.locator('[data-campus-nav]').count(),0,'Duplicate campus ribbon');
      assert.equal(await page.locator('.school-fact-strip').count(),1);
      assert.deepEqual((await page.locator('.school-jump a').allTextContents()).map(s=>s.trim()),['Overview','Learning','Campus','Gallery','Transport','LEX360','Admissions','Visit','Apply Now ↗']);
      const applyUrl=new URL(await page.locator('.school-jump-apply').getAttribute('href'),url);
      assert.equal(applyUrl.pathname,base+'/apply-now');
      assert.equal(applyUrl.searchParams.get('campus'),slug);
      assert.equal(await page.locator('.school-jump').evaluate(n=>getComputedStyle(n).position),'sticky');
    }
    if(/^\/schools\/(wagholi|kalyani-nagar|hadapsar)\/(admissions|transport|academics)(\/|$)/.test(route)){
      assert.equal(await page.locator('[data-campus-nav]').count(),1,'Campus subpage navigation missing');
    }
    if(route==='/'){
      const leaders=page.locator('#hear-from-us .leader');
      assert.equal(await leaders.count(),7);
      assert.equal(await page.locator('#hear-from-us .home-leadership-scroll').count(),0);
      const track=page.locator('#hear-from-us .home-leadership-grid');
      await track.scrollIntoViewIfNeeded();
      const layout=await track.evaluate(n=>({overflow:n.scrollWidth-n.clientWidth,ratio:n.firstElementChild.getBoundingClientRect().width/n.clientWidth,snap:getComputedStyle(n).scrollSnapType,ready:n.dataset.carouselReady}));
      assert.equal(layout.ready,'true');
      assert.ok(layout.overflow>4,'Leadership carousel must scroll internally');
      assert.ok(layout.snap.includes('mandatory'),'Leadership carousel must snap');
      const expected=device==='desktop'?.2:device==='tablet'?.3:.43;
      assert.ok(Math.abs(layout.ratio-expected)<.06,'Unexpected responsive card width: '+JSON.stringify(layout));
      const controls=page.locator('#hear-from-us .lex-leader-controls');
      assert.equal(await controls.locator('.lex-leader-dots button').count(),7);
      assert.equal(await controls.getByRole('button',{name:'Play automatic leadership scrolling'}).count(),1,'Reduced motion must pause autoplay');
      await controls.getByRole('button',{name:'Next leadership profile'}).click();
      await page.waitForFunction(()=>document.querySelector('#hear-from-us .home-leadership-grid').scrollLeft>10);
      await controls.getByRole('button',{name:'Previous leadership profile'}).click();
      await page.waitForFunction(()=>document.querySelector('#hear-from-us .home-leadership-grid').scrollLeft<3);
      assert.ok(await leaders.evaluateAll(nodes=>nodes.every(n=>{const img=n.querySelector('img'),r=img.getBoundingClientRect();return r.width>0&&Math.abs(r.width-r.height)<3&&getComputedStyle(n.querySelector('span strong')).display==='block'})),'Leadership portraits and roles must be clearly laid out');
    }
    if(route==='/'||route==='/about'){
      const track=page.locator(route==='/'?'#hear-from-us .home-leadership-grid':'#leadership .leadership-grid');
      await track.scrollIntoViewIfNeeded();
      const layout=await track.evaluate(n=>{
        n.scrollLeft=0;
        const bounds=n.getBoundingClientRect();
        const cards=[...n.querySelectorAll(':scope > .leader')].map(c=>{
          const r=c.getBoundingClientRect(),img=c.querySelector('img'),ir=img.getBoundingClientRect();
          return {name:c.querySelector('b').textContent,left:r.left-bounds.left,right:r.right-bounds.left,w:r.width,iw:ir.width,ih:ir.height,loaded:img.naturalWidth>0};
        });
        return {cards,width:n.clientWidth,overflow:n.scrollWidth-n.clientWidth};
      });
      assert.equal(layout.cards.length,7);
      assert.equal(layout.cards[0].name,'S. D. Sharma');
      assert.equal(layout.cards[1].name,'Late Mrs. Kamal Sharma');
      assert.ok(layout.overflow>4);
      const expected=device==='desktop'?.2:device==='tablet'?.3:.43;
      for(const [i,c] of layout.cards.entries()){
        assert.ok(Math.abs(c.w/layout.width-expected)<.06,'Collapsed leadership card '+JSON.stringify(c));
        assert.ok(c.loaded&&c.iw>0&&Math.abs(c.iw-c.ih)<3,'Broken portrait '+JSON.stringify(c));
        if(i>0)assert.ok(c.left>=layout.cards[i-1].right-1,'Overlapping leadership cards');
      }
      assert.ok(layout.cards[0].left>=-2&&layout.cards[1].right<=layout.width+2,'First two profiles must be fully visible initially');
    }
    if(route==='/lexicon-edge'){
      assert.equal(await page.locator('main h2').count(),4);
      const edge=JSON.parse(fs.readFileSync(path.join(root,'content/lexicon-edge.json'),'utf8'));
      const expected=edge.sections.flatMap(s=>s.items||[]).map(m=>m.src);
      assert.deepEqual(await page.locator('main img').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src'))),expected);
    }
    if(route==='/blog'){
      if(await page.locator('[data-journal-topic]').count()!==21)issues.push('Missing journal cards');
      await page.locator('[data-journal-filter]').nth(1).click();
      const visible=await page.locator('[data-journal-topic]:visible').count();
      if(visible<1 || visible>=21)issues.push('Journal topic filter failed');
      await page.locator('[data-journal-filter="all"]').click();
    }
    if(response?.status()!==200)issues.push('HTTP '+response?.status());
    if(!metrics.headerOK)issues.push('Header misaligned');
    if(metrics.h1!==1)issues.push('Expected one visible H1: '+metrics.h1);
    if(metrics.broken.length)issues.push('Broken local images: '+metrics.broken.join(', '));
    if(metrics.overflow>4)issues.push('Horizontal overflow: '+metrics.overflow+'; elements: '+JSON.stringify(metrics.overflowElements));
    if(errors.length)issues.push('Browser errors: '+errors.join('; '));
    await page.screenshot({path:path.join(output,device+'-'+(route==='/'?'home':route.slice(1).replaceAll('/','-'))+'.png'),animations:'disabled'});
    report.push({device,route,...metrics,issues});if(issues.length)failures.push({device,route,issues});
   }catch(e){failures.push({device,route,issues:[String(e)]})}
  }
  await context.close();
 }
}finally{await browser?.close();php.kill();fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({routes:pages.length,checks:report.length,report,failures},null,2))}
assert.equal(failures.length,0,JSON.stringify(failures));
console.log('Group visual audit:',report.length,'route/viewport checks passed');
