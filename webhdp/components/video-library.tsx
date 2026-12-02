'use client';
import {useState} from 'react';
import {Play,ArrowUpRight,X} from 'lucide-react';
import type {LinkItem} from '@/lib/page-experience';
import {sitePath} from '@/lib/site-path';
function videoId(url:string){try{const u=new URL(url);const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.hostname==='www.youtube.com'||u.hostname==='youtube.com'?u.searchParams.get('v'):null;return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null}catch{return null}}
export function VideoLibrary({items}:{items:LinkItem[]}){
 const [active,setActive]=useState(0),[play,setPlay]=useState(false);const v=items[active],id=videoId(v.href);
 return <div className="video-library"><div className="student-screen">{play&&id?<iframe title={v.title} key={id} src={'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<><img src={sitePath('/assets/images/3bb67089b2874c6947c7.webp')} alt="" loading="lazy"/><div className="student-screen-shade"/>{id&&<button type="button" className="student-play" aria-label={'Play '+v.title} onClick={()=>setPlay(true)}><Play size={29} fill="currentColor"/></button>}<div className="student-screen-caption"><strong>{v.title}</strong><small>School photograph · Click play to load the video</small></div></>}</div><div className="student-media-foot">{play&&<button className="voice-read" type="button" onClick={()=>setPlay(false)}><X size={15}/> Close player</button>}<a className="editorial-link" href={v.href} target="_blank" rel="noopener noreferrer">Watch original video <ArrowUpRight size={16}/></a></div><div className="video-library-grid" role="group" aria-label="Select Buzz video">{items.map((x,i)=><button type="button" key={x.href} aria-pressed={i===active} onClick={()=>{setActive(i);setPlay(false)}}><Play size={19}/><span>{x.title}</span></button>)}</div></div>
}
