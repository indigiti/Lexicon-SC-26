/* Production-only tags. No visitor consent interface. Host approval required. */
(function(){
 const config=window.LEXICON_SITE_TRACKING;
 if(!config||location.hostname!==config.host||location.protocol!=='https:')return;
 if(window.__lexiconTrackingStarted)return;window.__lexiconTrackingStarted=true;
 const load=(id,url)=>{if(document.getElementById(id))return;const s=document.createElement('script');s.id=id;s.async=true;s.src=url;document.head.appendChild(s);};
 fetch('/api/production-integrations.php',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():Promise.reject()).then(flags=>{
 if(flags.analytics===true&&config.ga.length){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());for(const id of config.ga)window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});load('lexicon-ga','https://www.googletagmanager.com/gtag/js?id='+config.ga[0]);}
 // Do not record pages that collect personal information or allow user-supplied URL parameters.
 const safe=!location.search&&!location.hash&&!/\/(?:apply-now|admission|admission-policy|enquire|book-a-visit|contact|thank-you|parent-portal)(?:\/|$)/.test(location.pathname)&&!document.querySelector('form input[type=email],form input[type=tel],form input[name=child_name]');
 if(flags.advertising===true&&config.meta&&safe){const f=window;const n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments);};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];n('set','autoConfig',false,config.meta);n('init',config.meta);n('track','PageView');load('lexicon-meta','https://connect.facebook.net/en_US/fbevents.js');}
 // Do not run session recording simultaneously with an enquiry embed.
 if(flags.recording===true&&config.clarity&&safe&&flags.scrm!==true){window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};load('lexicon-clarity','https://www.clarity.ms/tag/'+config.clarity);}
 if(flags.scrm===true&&config.scrm)load('lexicon-scrm','https://stage.digiti.in/scrm/embed/'+config.scrm);
 }).catch(()=>{});
})();
