/* Hadapsar integrations: one document, fixed provider hosts, opt-in measurement. */
(function(){
'use strict';
if(window.__lexiconIntegrations)return;
const node=document.getElementById('lexicon-integration-config');
if(!node)return;
let c;try{c=JSON.parse(node.textContent)}catch{return}
const status=Object.create(null),loaded=new Set();
window.__lexiconIntegrations={status,version:1};
if(!c.enabled||c.campus!=='hadapsar')return;
const base=c.basePath||'',raw=location.pathname;
const path=('/'+raw.slice(base.length).replace(/^\/+|\/+$/g,'')+'/').replace(/^\/\/$/,'/');
const known=c.routes.includes(path);
const permitted=c.privacy.marketingPages.includes(path);
const stage=!!base||location.hostname!=='hadapsar.lexiconedu.in';
const eligible=known&&permitted&&(!stage||c.privacy.allowStagingMarketing)&&!location.search&&!location.hash;
const guid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const hosts=new Set(['https://stage.digiti.in','https://www.googletagmanager.com','https://connect.facebook.net','https://www.clarity.ms','https://snap.licdn.com']);
function script(key,src,attrs={}){
 if(loaded.has(key))return;
 let u;try{u=new URL(src)}catch{return}
 if(!hosts.has(u.origin)||u.username||u.password){status[key]='blocked';return}
 const el=document.createElement('script');el.async=true;el.defer=true;el.id='lx-provider-'+key;el.src=u.href;
 for(const [k,v] of Object.entries(attrs))if(v)el.setAttribute(k,v);
 loaded.add(key);status[key]='loading';
 el.addEventListener('load',()=>{status[key]='loaded'});el.addEventListener('error',()=>{status[key]='unavailable'});
 document.head.appendChild(el);
}
const scrm=c.scrm;
const scrmHere=known&&scrm.enabled&&scrm.origin==='https://stage.digiti.in'&&guid.test(scrm.embedId)&&(scrm.pages==='all'||scrm.pages.includes(path))&&!scrm.excludePages.includes(path);
status.scrm=scrmHere?'pending':'disabled';
if(scrmHere)script('scrm',scrm.origin+'/scrm/embed/'+scrm.embedId,{'data-schoolflow-popup-campaign':scrm.campaignId});
const analytics=!!(c.googleAnalytics.enabled||c.googleTagManager.enabled||(c.microsoftClarity.enabled&&!scrmHere));
const advertising=!!(c.googleAds.enabled||c.metaPixel.enabled||c.linkedin.enabled||c.googleTagManager.enabled);
const any=analytics||advertising;
const key='lexicon-hadapsar-consent-v'+c.privacy.revision;
let choice=null,started=false,gtm=false,ga=false,ads=false,meta=false;
function read(){try{const d=JSON.parse(localStorage.getItem(key)||'null');if(d&&typeof d.analytics==='boolean'&&typeof d.advertising==='boolean'&&typeof d.adult==='boolean'&&Number.isFinite(d.at)&&Date.now()>=d.at&&Date.now()-d.at<c.privacy.consentDays*86400000)return d}catch{}return null}
function save(d){choice=d;try{localStorage.setItem(key,JSON.stringify(d))}catch{}}
function google(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};return window.gtag}
function consent(g,d){g('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});g('consent','update',{analytics_storage:d.analytics?'granted':'denied',ad_storage:d.advertising?'granted':'denied',ad_user_data:d.advertising?'granted':'denied',ad_personalization:'denied'});}
const cleanPage=location.origin+base+path;
const send=(event)=>{
 if(!started||!choice?.adult||!eligible||location.pathname!==raw||location.search||location.hash)return;
 const payload={campus:'hadapsar',page_path:path,page_location:cleanPage,page_referrer:'',allow_ad_personalization_signals:false};
 if(gtm)window.dataLayer.push({event:'lexicon_'+event,campus:'hadapsar',page_path:path});
 if(ga)window.gtag('event',event,{...payload,send_to:c.googleAnalytics.measurementId});
 if(ads&&event==='apply_now_click'&&c.googleAds.applyClickLabel)window.gtag('event','conversion',{send_to:c.googleAds.conversionId+'/'+c.googleAds.applyClickLabel});
 if(meta&&event==='apply_now_click')window.fbq('trackCustom','ApplyNowClick',{campus:'hadapsar'});
};
function start(){
 if(started||!eligible||!choice?.adult||(!choice.analytics&&!choice.advertising))return;
 started=true;const d=choice;
 // An audited GTM container is exclusive, and is loaded only when both categories are granted.
 if(c.googleTagManager.enabled&&c.googleTagManager.reviewed&&d.analytics&&d.advertising){
   const g=google();consent(g,d);window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});gtm=true;
   script('gtm','https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(c.googleTagManager.containerId));
 }else if(!c.googleTagManager.enabled){
   ga=c.googleAnalytics.enabled&&d.analytics;ads=c.googleAds.enabled&&d.advertising;
   if(ga||ads){const g=google();consent(g,d);g('js',new Date());const settings={send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:cleanPage,page_referrer:''};if(ga)g('config',c.googleAnalytics.measurementId,settings);if(ads)g('config',c.googleAds.conversionId,settings);script('google','https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga?c.googleAnalytics.measurementId:c.googleAds.conversionId));}
   if(c.metaPixel.enabled&&c.metaPixel.reviewed&&d.advertising){
      if(!window.fbq){const f=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};f.push=f;f.loaded=true;f.version='2.0';f.queue=[];window.fbq=f;window._fbq=f;}
      window.fbq('set','autoConfig',false,c.metaPixel.pixelId);window.fbq('init',c.metaPixel.pixelId);window.fbq('consent','grant');window.fbq('track','PageView');meta=true;script('meta','https://connect.facebook.net/en_US/fbevents.js');
   }
   // Do not record sessions on a page containing the SCRM enquiry form.
   if(c.microsoftClarity.enabled&&c.microsoftClarity.maskingReviewed&&d.analytics&&!scrmHere){window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});script('clarity','https://www.clarity.ms/tag/'+encodeURIComponent(c.microsoftClarity.projectId));}
   if(c.linkedin.enabled&&c.linkedin.reviewed&&d.advertising){window._linkedin_partner_id=c.linkedin.partnerId;window._linkedin_data_partner_ids=[c.linkedin.partnerId];window.lintrk=window.lintrk||function(a,b){(window.lintrk.q=window.lintrk.q||[]).push([a,b])};script('linkedin','https://snap.licdn.com/li.lms-analytics/insight.min.js');}
 }
 send('page_view');if(path==='/admission-policy/')send('admission_view');
}
choice=read();
if(!any)return;
const host=document.getElementById('lexicon-privacy-controls');
if(!host)return;
host.hidden=false;
const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
const open=make('button','Privacy & tracking preferences');open.type='button';open.className='lx-privacy-button';host.append(open);
const dialog=make('dialog');dialog.className='lx-consent-dialog';dialog.setAttribute('aria-label','Privacy and tracking preferences');host.append(dialog);
dialog.append(make('h2','Privacy preferences'),make('p','Optional measurement is for adult parents and guardians. You can use this website and enquire without accepting advertising or analytics.'));
const checkbox=(label)=>{const l=make('label'),i=make('input');i.type='checkbox';l.append(i,make('span',label));dialog.append(l);return i};
const adult=checkbox('I am 18 or older and am using the website as a parent or guardian.');
const a=checkbox('Allow optional website analytics');
const b=checkbox('Allow optional advertising measurement (no personalized advertising configured by this engine)');
a.disabled=!analytics;b.disabled=!advertising;
if(!eligible){a.disabled=true;b.disabled=true;dialog.append(make('p','Optional tracking is not active on this page. You can withdraw an earlier choice here.'))}
if(c.googleTagManager.enabled)dialog.append(make('p','The approved tag manager container requires both permissions before loading.'));
const note=make('p','Your enquiry goes to the school’s CRM. Marketing events do not include form answers or student details. Third-party providers have their own privacy settings.');note.className='lx-consent-note';dialog.append(note);
const actions=make('div');actions.className='lx-consent-actions';const deny=make('button','Reject optional tracking'),accept=make('button','Save preferences');deny.type=accept.type='button';accept.className='lx-save';actions.append(deny,accept);dialog.append(actions);
function show(){adult.checked=!!choice?.adult;a.checked=eligible&&!!choice?.analytics;b.checked=eligible&&!!choice?.advertising;if(!dialog.open)dialog.showModal()}
function choose(d){const wasStarted=started;save({...d,at:Date.now()});dialog.close();if(wasStarted){if(window.gtag)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});if(window.fbq)window.fbq('consent','revoke');if(window.clarity)window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});location.reload();return}start();}
deny.addEventListener('click',()=>choose({adult:false,analytics:false,advertising:false}));
accept.addEventListener('click',()=>choose({adult:adult.checked,analytics:eligible&&adult.checked&&a.checked&&!a.disabled,advertising:eligible&&adult.checked&&b.checked&&!b.disabled}));
open.addEventListener('click',show);
document.addEventListener('click',e=>{const link=e.target instanceof Element?e.target.closest('a[href]'):null;if(!link)return;let u;try{u=new URL(link.href)}catch{return}if(u.protocol==='https:'&&u.hostname==='entab.online')send('apply_now_click');else if(u.protocol==='tel:'||u.protocol==='mailto:')send('contact_click')},true);
if(eligible&&!choice)show();else start();
})();
