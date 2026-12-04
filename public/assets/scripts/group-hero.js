const root=document.querySelector('.group-hero');
const slides=root?[...root.querySelectorAll('.group-hero-slide')]:[];
if(root&&slides.length===3){
 const controls=root.querySelector('.group-hero-controls'),labels=[...root.querySelectorAll('[data-hero-labels] span')];
 const prev=controls.querySelector('[data-hero-prev]'),next=controls.querySelector('[data-hero-next]'),pause=controls.querySelector('[data-hero-pause]'),label=controls.querySelector('[data-hero-label]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,paused=reduce.matches,hover=false,focus=false,visible=true,timer;
 function sync(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play campus photographs':'Pause campus photographs');}
 function schedule(){clearTimeout(timer);if(!paused&&!hover&&!focus&&visible&&!document.hidden)timer=setTimeout(()=>select(index+1,false),8000);}
 function select(n,manual){index=(n+slides.length)%slides.length;slides[index].querySelector('img').loading='eager';slides.forEach((s,i)=>{s.classList.toggle('is-active',i===index);s.setAttribute('aria-hidden',String(i!==index))});label.setAttribute('aria-live',manual?'polite':'off');label.textContent=labels[index].textContent;schedule();}
 controls.hidden=false;sync();
 prev.addEventListener('click',()=>select(index-1,true));next.addEventListener('click',()=>select(index+1,true));
 pause.addEventListener('click',()=>{paused=!paused;sync();schedule()});
 root.addEventListener('pointerenter',()=>{hover=true;schedule()});root.addEventListener('pointerleave',()=>{hover=false;schedule()});
 root.addEventListener('focusin',()=>{focus=true;schedule()});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){focus=false;schedule()}});
 document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',()=>{paused=reduce.matches;sync();schedule()});
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:.25}).observe(root);
 schedule();
}
