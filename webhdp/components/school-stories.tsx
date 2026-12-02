'use client';
import {useState} from 'react';
import testimonials from '@/content/testimonials.json';
import {sitePath} from '@/lib/site-path';
import {ArrowUpRight,ChevronLeft,ChevronRight,Quote} from 'lucide-react';
export function SchoolStories(){
 const [current,setCurrent]=useState(0),[expanded,setExpanded]=useState(false);
 const t=testimonials[current];
 const move=(i:number)=>{setCurrent((i+testimonials.length)%testimonials.length);setExpanded(false)};
 const short=t.quote.length>260;
 const excerpt=short?t.quote.slice(0,260).replace(/\s+\S*$/,'')+'…':t.quote;
 return <section className="parent-voices section" aria-labelledby="stories-heading"><div className="wrap voices-layout">
 <div className="voices-intro"><div className="eyebrow"><span/> PARENT VOICES</div><h2 id="stories-heading">What parents<br/>say about us.</h2><p>Experiences shared by our school community.</p><a className="editorial-link" href={sitePath('/contact/')}>Connect with our school <ArrowUpRight size={16}/></a><div className="voice-controls"><button type="button" aria-label="Previous testimonial" onClick={()=>move(current-1)}><ChevronLeft size={22}/></button><span aria-live="polite">{String(current+1).padStart(2,'0')} / {String(testimonials.length).padStart(2,'0')}</span><button type="button" aria-label="Next testimonial" onClick={()=>move(current+1)}><ChevronRight size={22}/></button></div><div className="voice-dots" role="group" aria-label="Select parent testimonial">{testimonials.map((x,i)=><button key={i} type="button" aria-label={'Testimonial '+(i+1)} aria-pressed={i===current} onClick={()=>move(i)}/>)}</div></div>
 <article className="parent-quote" aria-live="polite"><Quote className="voice-quote-icon" size={38} aria-hidden="true"/><blockquote>{expanded?t.quote:excerpt}</blockquote>{short&&<button type="button" className="voice-read" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Show less':'Read full testimonial'}</button>}<div className="voice-person"><span className="voice-initials" aria-hidden="true">{t.name.split(/\s+/).map(w=>w[0]).slice(0,2).join('')}</span><div><strong>{t.name}</strong><small>Lexicon parent</small></div></div></article>
 </div></section>
}
