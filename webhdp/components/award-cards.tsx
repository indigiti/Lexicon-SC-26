'use client';
import {useRef,useState} from 'react';
import {ArrowUpRight,Maximize2,Trophy,X} from 'lucide-react';
import type {MediaItem} from '@/lib/page-experience';
export type AwardView={title:string;html:string;summary:string;image:MediaItem|null};
export function AwardCards({items}:{items:AwardView[]}){
 const [active,setActive]=useState(0);const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement|null>(null);
 const selected=items[active];
 const open=(i:number,button:HTMLButtonElement)=>{trigger.current=button;setActive(i);dialog.current?.showModal()};
 return <><div className="editorial-card-grid awards-grid">{items.map((c,i)=><article key={i} className="editorial-card award-card">
 <button type="button" className="award-media editorial-card-image" aria-label={'View award: '+c.title} onClick={e=>open(i,e.currentTarget)}>{c.image?.src?<img src={c.image.src} alt={c.title} width={c.image.width} height={c.image.height} loading="lazy" decoding="async"/>:<Trophy size={42} aria-hidden="true"/>}<span className="award-enlarge"><Maximize2 size={17}/></span></button>
 <div className="editorial-card-body award-body"><h3>{c.title}</h3>{c.summary&&<p className="award-summary">{c.summary}</p>}<button className="award-read" type="button" onClick={e=>open(i,e.currentTarget)}>View recognition <ArrowUpRight size={17}/></button></div></article>)}</div>
 {selected&&<dialog ref={dialog} className="campus-photo-dialog award-dialog" aria-label="Award details" onClose={()=>trigger.current?.focus()}><div className="photo-dialog-top"><span>AWARDS &amp; RECOGNITION</span><button type="button" aria-label="Close award" onClick={()=>dialog.current?.close()}><X size={23}/></button></div><h2>{selected.title}</h2>{selected.image?.src?<div className="award-dialog-image"><img src={selected.image.src} alt={selected.title} width={selected.image.width} height={selected.image.height}/></div>:selected.image?.original&&<a className="editorial-link" href={selected.image.original} target="_blank" rel="noopener noreferrer">Original photograph <ArrowUpRight size={16}/></a>}<div className="editorial-prose" dangerouslySetInnerHTML={{__html:selected.html}}/></dialog>}</>
}
