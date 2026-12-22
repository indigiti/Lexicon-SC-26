'use client';
import {useEffect,useRef} from 'react';
const slidesData=[
 ['The ascent of learning','Believe in','yourself.','A school where curiosity becomes confidence, learning becomes discovery, and every child finds their own way to shine.'],
 ['Learning beyond boundaries','Curiosity has','no limits.','Discover a learning experience shaped by exploration, creativity and the joy of finding something new.'],
 ['Every child has a story','Together we','thrive.','A community that celebrates individuality, shared experiences and the confidence to grow.']
];
const journeyData=[
 ['Learning','Curiosity','Learning begins with curiosity. Discover the world through enquiry and exploration.'],
 ['Growing','Confidence','Develop confidence, empathy and responsibility through meaningful experiences.'],
 ['Excelling','Achievement','Build the skills and determination to pursue your individual potential.'],
 ['Innovating','Creativity','Discover new ideas, express creativity and develop future-ready thinking.']
];
const limit=(n:number,b:number)=>Math.max(-b,Math.min(b,n));
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function CompactMotion({html}:{html:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const target=ref.current;if(!target)return;const root:HTMLDivElement=target;
  const q=(s:string)=>root.querySelector<HTMLElement>(s)!;
  const qa=(s:string)=>Array.from(root.querySelectorAll<HTMLElement>(s));
  const hero=q('#hero'),copy=q('#copy'),stage=q('#ascent'),mission=q('#mission-words'),story=q('.image-frame');
  const slides=qa('.hero .slide'),tabs=qa('.hero .chapter'),journey=qa('.ascent-tabs button'),photos=qa('.journey-shot'),arts=qa('.brand-art'),words=qa('#mission-words span');
  const pause=q('#pause'),reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),fine=window.matchMedia('(hover:hover) and (pointer:fine)');
  const controller=new AbortController();const signal=controller.signal;
  let index=0,active=0,paused=reduce.matches,elapsed=0,last=performance.now(),inView=true,focusWithin=false,raf=0,px=0,py=0,touchX=0,touchY=0;
  let observer:IntersectionObserver|undefined;
  function sync(){
   root.classList.toggle('paused',paused);root.classList.toggle('motion-enabled',!paused&&!reduce.matches);
   pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?(reduce.matches?'Play slides':'Play motion'):(reduce.matches?'Pause slides':'Pause motion'));pause.setAttribute('aria-pressed',String(paused));
   if(paused||reduce.matches){hero.style.setProperty('--x','0px');hero.style.setProperty('--y','0px');hero.style.setProperty('--scroll','0px');story.style.setProperty('--story-shift','0px');}
   schedule();
  }
  function select(n:number){
   index=(n+slides.length)%slides.length;elapsed=0;
   slides.forEach((s,i)=>{s.classList.toggle('active',i===index);s.setAttribute('aria-hidden',String(i!==index));});
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   const d=slidesData[index];copy.classList.remove('reveal');q('#eyebrow').textContent=d[0];q('#line1').textContent=d[1];q('#line2').textContent=d[2];q('#description').textContent=d[3];
   // Restart the CSS entrance only on user/slider transition, not on scroll.
   if(!paused&&!reduce.matches){void copy.offsetWidth;copy.classList.add('reveal');}
   hero.style.setProperty('--progress','0%');
  }
  function chapter(n:number){
   active=(n+journey.length)%journey.length;const d=journeyData[active];stage.dataset.chapter=String(active);stage.style.setProperty('--p',String((active+1)/journey.length));
   journey.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));photos.forEach((p,i)=>{p.classList.toggle('active',i===active);p.setAttribute('aria-hidden',String(i!==active));});
   q('#ascent-counter').textContent='0'+(active+1)+' / 04';q('#ascent-title').textContent=d[0]+'.';q('#ascent-desc').textContent=d[2];q('#ascent-label').textContent='0'+(active+1)+' — '+d[1];
  }
  function paint(){
   raf=0;const stopped=paused||reduce.matches;
   const r=hero.getBoundingClientRect();
   if(!stopped&&fine.matches&&r.bottom>0&&r.top<innerHeight){hero.style.setProperty('--x',px+'px');hero.style.setProperty('--y',py+'px');hero.style.setProperty('--scroll',Math.max(0,Math.min(22,-r.top*.045))+'px');}
   const s=story.getBoundingClientRect();if(!stopped&&fine.matches&&s.bottom>0&&s.top<innerHeight)story.style.setProperty('--story-shift',limit((innerHeight/2-s.top-s.height/2)*.028,9)+'px');
   const m=mission.getBoundingClientRect();const p=clamp((innerHeight*.87-m.top)/(innerHeight*.57+m.height*.3));words.forEach((w,i)=>w.classList.toggle('lit',stopped||i<Math.ceil(p*words.length)));
   for(const art of arts){if(stopped){art.style.setProperty('--far','0px');art.style.setProperty('--near','0px');continue;}const a=art.parentElement!.getBoundingClientRect();if(a.bottom<0||a.top>innerHeight)continue;const v=innerHeight/2-a.top-a.height/2;const f=innerWidth>760?1:.35;art.style.setProperty('--far',limit(v*.045,26)*f+'px');art.style.setProperty('--near',limit(v*-.095,60)*f+'px');}
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
  const timer=window.setInterval(()=>{const now=performance.now(),dt=Math.min(150,now-last);last=now;if(!paused&&inView&&!focusWithin&&!document.hidden&&!hero.matches(':hover')){elapsed+=dt;if(elapsed>=8000)select(index+1);hero.style.setProperty('--progress',Math.min(100,elapsed/80)+'%');}},100);
  tabs.forEach((b,i)=>b.addEventListener('click',()=>select(i),{signal}));journey.forEach((b,i)=>b.addEventListener('click',()=>chapter(i),{signal}));
  q('#prev').addEventListener('click',()=>select(index-1),{signal});q('#next').addEventListener('click',()=>select(index+1),{signal});pause.addEventListener('click',()=>{paused=!paused;sync();},{signal});
  hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));}},{signal});
  q('.ascent-tabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();chapter(active+(e.key==='ArrowRight'?1:-1));journey[active].focus();}},{signal});
  hero.addEventListener('focusin',()=>focusWithin=true,{signal});hero.addEventListener('focusout',e=>{if(!(e.relatedTarget instanceof Node)||!hero.contains(e.relatedTarget))focusWithin=false;},{signal});
  hero.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;},{passive:true,signal});hero.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-touchX,y=e.changedTouches[0].clientY-touchY;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.5)select(index+(x<0?1:-1));},{passive:true,signal});
  hero.addEventListener('pointermove',e=>{if(!fine.matches)return;const r=hero.getBoundingClientRect();px=limit(((e.clientX-r.left)/r.width-.5)*13,7);py=limit(((e.clientY-r.top)/r.height-.5)*9,5);schedule();},{passive:true,signal});hero.addEventListener('pointerleave',()=>{px=py=0;schedule();},{signal});
  window.addEventListener('scroll',schedule,{passive:true,signal});window.addEventListener('resize',schedule,{signal});document.addEventListener('visibilitychange',schedule,{signal});
  const reducedChanged=()=>{paused=reduce.matches;sync();};reduce.addEventListener('change',reducedChanged,{signal});fine.addEventListener('change',schedule,{signal});
  if('IntersectionObserver' in window){root.classList.add('js');observer=new IntersectionObserver(entries=>{for(const entry of entries){const target=entry.target;if(target===hero){inView=entry.isIntersecting;hero.classList.toggle('hero-out',!inView);}else if(target.classList.contains('brand-art'))target.classList.toggle('art-out',!entry.isIntersecting);else if(entry.isIntersecting){target.classList.add('in');observer?.unobserve(target);}}},{threshold:.05,rootMargin:'60px'});observer.observe(hero);arts.forEach(a=>observer?.observe(a));qa('.enter').forEach(a=>observer?.observe(a));}
  sync();
  return()=>{controller.abort();observer?.disconnect();clearInterval(timer);cancelAnimationFrame(raf);root.classList.remove('paused','motion-enabled','js');};
 },[]);
 return <div ref={ref} className="compact-home" dangerouslySetInnerHTML={{__html:html}}/>;
}
