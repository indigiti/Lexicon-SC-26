'use client';
import {useState} from 'react';
import {ArrowUpRight,ChevronLeft,ChevronRight,Play,X} from 'lucide-react';
import {sitePath} from '@/lib/site-path';
// Original school-published video links from content/home.html.
const videos=[{id:'jOnJEuhed4I',title:'Student voice 1'},{id:'pD1AzW8csqY',title:'Student voice 2'}];
export function StudentVoices(){
 const [active,setActive]=useState(0),[playing,setPlaying]=useState(false);
 const v=videos[active];const choose=(i:number)=>{setPlaying(false);setActive((i+videos.length)%videos.length)};
 return <section className="student-voices section" aria-labelledby="student-voices-title"><div className="wrap voices-layout">
 <div className="voices-intro"><div className="eyebrow"><span/> STUDENT VOICES</div><h2 id="student-voices-title">In their<br/>own words.</h2><p>Hear from our students in the school’s published videos.</p><div className="student-picks" role="group" aria-label="Select student video">{videos.map((item,i)=><button key={item.id} type="button" aria-pressed={i===active} onClick={()=>choose(i)}><span>0{i+1}</span>{item.title}<Play size={16}/></button>)}</div><div className="voice-controls"><button type="button" aria-label="Previous student video" onClick={()=>choose(active-1)}><ChevronLeft size={22}/></button><span aria-live="polite">{active+1} / {videos.length}</span><button type="button" aria-label="Next student video" onClick={()=>choose(active+1)}><ChevronRight size={22}/></button></div></div>
 <div className="student-media"><div className="student-screen">{playing?<iframe key={v.id} title={v.title} src={'https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<><img src={sitePath('/assets/images/30a510fc483988ee6ebd.webp')} alt="" width={1200} height={633} loading="lazy"/><div className="student-screen-shade"/><button className="student-play" type="button" aria-label={'Play '+v.title} onClick={()=>setPlaying(true)}><Play size={31} fill="currentColor"/></button><div className="student-screen-caption"><strong>{v.title}</strong><small>School photograph · Video opens on play</small></div></>}</div><div className="student-media-foot">{playing?<button type="button" className="voice-read" onClick={()=>setPlaying(false)}><X size={16}/> Close player</button>:<span>Video loads only when selected for playback.</span>}<a className="editorial-link" href={'https://youtu.be/'+v.id} target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowUpRight size={16}/></a></div></div>
 </div></section>
}
