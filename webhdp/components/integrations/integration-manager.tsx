'use client';
import {useEffect,useState,useRef} from 'react';
import {usePathname} from 'next/navigation';
import defaults from '@/config/integrations.json';
type Config=typeof defaults;
type Consent={functional:boolean;analytics:boolean;advertising:boolean};
type Payload={revision:number;config:Config;productionScrmApproved:boolean};
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
const key='lexicon-hadapsar-integrations-v1:'+base;
const denied:Consent={functional:false,analytics:false,advertising:false};
const ids=new Set<string>();
type MarketingWindow=Window & {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;fbq?:((...args:unknown[])=>void)&{queue?:unknown[][];callMethod?:(...args:unknown[])=>void;push?:unknown;loaded?:boolean;version?:string};clarity?:((...args:unknown[])=>void)&{q?:unknown[][]};_linkedin_partner_id?:string;_linkedin_data_partner_ids?:string[]};
function load(id:string,src:string){if(ids.has(id)||document.getElementById('hdp-tag-'+id))return;ids.add(id);const s=document.createElement('script');s.id='hdp-tag-'+id;s.async=true;s.defer=true;s.src=src;s.referrerPolicy='no-referrer';s.onerror=()=>{s.dataset.status='failed'};s.onload=()=>{s.dataset.status='loaded'};document.head.append(s);}
function cleanPath(path:string){const p=base&&path.startsWith(base+'/')?path.slice(base.length):path;return p==='/'?'/':p.replace(/\/+$/,'')+'/';}
function valid(c:Config){return c&&c.schemaVersion===1&&c.campus==='hadapsar'&&typeof c.enabled==='boolean'&&c.providers&&Object.keys(defaults.providers).every(k=>{const p=c.providers[k as keyof Config['providers']];return p&&typeof p.enabled==='boolean'&&typeof p.id==='string'})&&Array.isArray(c.marketingPages);}
export function IntegrationManager({production}:{production:boolean}){
 const pathname=usePathname();
 const [payload,setPayload]=useState<Payload|null>(null);
 const [consent,setConsent]=useState<Consent|null>(null);
 const [show,setShow]=useState(false);
 const [draft,setDraft]=useState<Consent>(denied);
 const [ready,setReady]=useState(false);
 const trackedPath=useRef<string|null>(null);
 useEffect(()=>{try{const raw=localStorage.getItem(key);if(raw){const c=JSON.parse(raw);if(typeof c.functional==='boolean'&&typeof c.analytics==='boolean'&&typeof c.advertising==='boolean'){setConsent(c);setDraft(c);}}}catch{}setReady(true);
 const controller=new AbortController();fetch(base+'/api/integration-config.php',{cache:'no-store',credentials:'same-origin',signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then((p:Payload)=>{if(valid(p.config))setPayload(p)}).catch(()=>{});return()=>controller.abort();},[]);
 useEffect(()=>{if(!payload?.config.enabled||!consent||!pathname)return;const c=payload.config;const p=c.providers;const w=window as MarketingWindow;const path=cleanPath(pathname);
 if(trackedPath.current!==null&&trackedPath.current!==path){window.location.reload();return;}
 if(consent.functional&&p.scrm.enabled&&(!production||payload.productionScrmApproved)&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(p.scrm.id))load('scrm','https://stage.digiti.in/scrm/embed/'+p.scrm.id);
 // No optional tags on staging, query strings, fragments, or non-approved pages.
 if(!production||window.location.search||window.location.hash||!defaults.marketingPages.includes(path)||!c.marketingPages.includes(path))return;
 if(!consent.analytics&&!consent.advertising)return;
 if(p.gtm.enabled&&consent.analytics&&consent.advertising&&/^GTM-[A-Z0-9]{4,20}$/.test(p.gtm.id)){
   w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});load('gtm','https://www.googletagmanager.com/gtm.js?id='+p.gtm.id);
 }else if(!p.gtm.enabled){
   const ga=consent.analytics&&p.ga4.enabled&&/^G-[A-Z0-9]{4,20}$/.test(p.ga4.id);
   const ads=consent.advertising&&p.googleAds.enabled&&/^AW-[0-9]{5,20}$/.test(p.googleAds.id);
   if((ga||ads)&&!ids.has('google')){
      w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer!.push(arguments)};
      w.gtag('consent','default',{analytics_storage:ga?'granted':'denied',ad_storage:ads?'granted':'denied',ad_user_data:'denied',ad_personalization:'denied'});
      w.gtag('js',new Date());if(ga){w.gtag('config',p.ga4.id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});w.gtag('event','page_view',{send_to:p.ga4.id,page_location:window.location.origin+path,page_referrer:''});}
      if(ads)w.gtag('config',p.googleAds.id,{send_page_view:false,allow_ad_personalization_signals:false});
      load('google','https://www.googletagmanager.com/gtag/js?id='+(ga?p.ga4.id:p.googleAds.id));
   }
 }
 if(consent.advertising&&p.meta.enabled&&/^[0-9]{5,25}$/.test(p.meta.id)&&!ids.has('meta')){
   const fbq=function(...args:unknown[]){if(fbq.callMethod)fbq.callMethod(...args);else fbq.queue!.push(args)} as NonNullable<MarketingWindow['fbq']>;
   fbq.queue=[];fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';w.fbq=fbq;(window as unknown as Record<string,unknown>)._fbq=fbq;
   fbq('set','autoConfig',false,p.meta.id);fbq('init',p.meta.id);load('meta','https://connect.facebook.net/en_US/fbevents.js');
 }
 if(consent.analytics&&p.clarity.enabled&&!p.scrm.enabled&&/^[a-zA-Z0-9]{3,32}$/.test(p.clarity.id)&&!ids.has('clarity')){
   const clarity=function(...args:unknown[]){clarity.q!.push(args)} as NonNullable<MarketingWindow['clarity']>;clarity.q=[];w.clarity=clarity;load('clarity','https://www.clarity.ms/tag/'+p.clarity.id);
 }
 if(consent.advertising&&p.linkedin.enabled&&/^[0-9]{3,20}$/.test(p.linkedin.id)&&!ids.has('linkedin')){
   w._linkedin_partner_id=p.linkedin.id;w._linkedin_data_partner_ids=[p.linkedin.id];load('linkedin','https://snap.licdn.com/li.lms-analytics/insight.min.js');
 }
 if([...ids].some(id=>id!=='scrm')){
   trackedPath.current=path;
   const navigate=(e:MouseEvent)=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=(e.target as Element|null)?.closest?.('a[href]') as HTMLAnchorElement|null;if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;const url=new URL(a.href);if(url.origin!==location.origin)return;e.preventDefault();e.stopImmediatePropagation();location.assign(url.href);};
   const reload=()=>location.reload();document.addEventListener('click',navigate,true);window.addEventListener('popstate',reload);
   return()=>{document.removeEventListener('click',navigate,true);window.removeEventListener('popstate',reload)};
 }
 },[payload,consent,pathname,production]);
 function save(c:Consent){try{localStorage.setItem(key,JSON.stringify(c));}catch{setShow(false);setConsent(denied);return;}if(ids.size){window.location.reload();return;}setConsent(c);setDraft(c);setShow(false);}
 if(!ready||!payload?.config.enabled)return null;
 return <div className="hdp-integration-controls">
 <button type="button" className="hdp-privacy-toggle" onClick={()=>{setDraft(consent||denied);setShow(v=>!v)}}>Privacy settings</button>
 {(show||!consent)&&<section className="hdp-privacy-panel" aria-label="Website privacy preferences"><strong>Website preferences</strong><p>Choose whether to enable the admission enquiry popup and optional measurement. The website works without these services.</p>
 <label><input type="checkbox" checked={draft.functional} onChange={e=>setDraft({...draft,functional:e.target.checked})}/> Admission enquiry popup</label>
 {production&&<><label><input type="checkbox" checked={draft.analytics} onChange={e=>setDraft({...draft,analytics:e.target.checked})}/> Optional analytics</label><label><input type="checkbox" checked={draft.advertising} onChange={e=>setDraft({...draft,advertising:e.target.checked})}/> Optional advertising measurement</label></>}
 <div><button type="button" onClick={()=>save(denied)}>Reject optional</button><button type="button" onClick={()=>save(draft)}>Save choices</button></div></section>}
 </div>;
}
