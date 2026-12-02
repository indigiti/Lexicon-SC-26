'use client';
import {useEffect,type RefObject} from 'react';
export function useCampusMotion(root:RefObject<HTMLDivElement|null>){
 useEffect(()=>{
 const el=root.current;if(!el)return;
 const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
 const pointer=window.matchMedia('(hover: hover) and (pointer: fine)');
 const hero=el.querySelector<HTMLElement>('.hero');
 const targets=Array.from(el.querySelectorAll<HTMLElement>('.reveal,.parent-hub,.parent-questions'));
 let observer:IntersectionObserver|undefined,frame=0,visible=true,px=0,py=0;
 const clear=()=>{hero?.style.removeProperty('--scroll-shift');hero?.style.removeProperty('--px');hero?.style.removeProperty('--py');targets.forEach(t=>{t.classList.remove('motion-pending');t.classList.add('motion-visible')})};
 const paint=()=>{frame=0;if(!hero||mq.matches||!pointer.matches||document.hidden||hero.classList.contains('paused')){hero?.style.removeProperty('--scroll-shift');hero?.style.removeProperty('--px');hero?.style.removeProperty('--py');return}const rect=hero.getBoundingClientRect();visible=rect.bottom>0&&rect.top<window.innerHeight;if(!visible)return;hero.style.setProperty('--scroll-shift',Math.max(-24,Math.min(24,-rect.top*.07))+'px');hero.style.setProperty('--px',px+'px');hero.style.setProperty('--py',py+'px')};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)};
 const move=(e:PointerEvent)=>{if(!hero||!pointer.matches)return;const r=hero.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*14;py=((e.clientY-r.top)/r.height-.5)*10;schedule()};
 const leave=()=>{px=0;py=0;schedule()};
 const setup=()=>{observer?.disconnect();if(mq.matches){clear();return}if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('motion-pending');entry.target.classList.add('motion-visible');observer?.unobserve(entry.target)}}),{threshold:.08});targets.forEach(t=>{if(t.getBoundingClientRect().top>innerHeight+40){t.classList.remove('motion-visible');t.classList.add('motion-pending');observer?.observe(t)}})}schedule()};
 // Pause control also stops decorative movement immediately.
 const pause=()=>{if(hero?.classList.contains('paused')){px=0;py=0;hero.style.removeProperty('--scroll-shift');hero.style.removeProperty('--px');hero.style.removeProperty('--py')}else schedule()};
 const watch=hero?new MutationObserver(pause):undefined;watch?.observe(hero!,{attributes:true,attributeFilter:['class']});
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);hero?.addEventListener('pointermove',move,{passive:true});hero?.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',schedule);mq.addEventListener('change',setup);pointer.addEventListener('change',schedule);setup();
 return()=>{observer?.disconnect();watch?.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);hero?.removeEventListener('pointermove',move);hero?.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',schedule);mq.removeEventListener('change',setup);pointer.removeEventListener('change',schedule);clear()};
 },[root]);
}
