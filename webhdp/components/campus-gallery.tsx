'use client';
import {useState,useRef} from 'react';
import {ArrowRight, ChevronLeft, ChevronRight, Maximize2, X} from 'lucide-react';
import {sitePath} from '@/lib/site-path';
const photos=['0a1909ea8a74a8cdde10','041cbeec6fdcf01c5fb4','3c2ad26f68d59b2ba6e7','8bd7cf2c4339006ae0ef','ac7d131cfc4a35e1a399','a4bda935d9d9cb906171'].map(p=>'/assets/images/'+p+'.webp');
export function CampusGallery(){
 const [active,setActive]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement|null>(null);
 const next=(d:number)=>setActive(i=>(i+d+photos.length)%photos.length);
 return <section className="campus-gallery section reveal" aria-labelledby="campus-gallery-title"><div className="wrap"><div className="hub-heading"><div><div className="eyebrow"><span/> LIFE IN PICTURES</div><h2 id="campus-gallery-title">Every moment tells a story.</h2></div><a className="hub-text-link" href={sitePath('/gallery/')}>Explore the full gallery <ArrowRight size={18}/></a></div><div className="campus-photo-grid">{photos.map((src,i)=><button key={src} type="button" className="campus-photo" aria-label={'Open school gallery photograph '+(i+1)} onClick={e=>{trigger.current=e.currentTarget;setActive(i);dialog.current?.showModal()}}><img src={sitePath(src)} alt={'Hadapsar school gallery photograph '+(i+1)} loading="lazy" decoding="async"/><span className="photo-enlarge"><Maximize2 size={19} aria-hidden="true"/></span></button>)}</div></div><dialog ref={dialog} className="campus-photo-dialog" aria-label="School gallery photo viewer" onClose={()=>trigger.current?.focus()} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();next(-1)}if(e.key==='ArrowRight'){e.preventDefault();next(1)}}}><div className="photo-dialog-top"><span aria-live="polite">Photograph {active+1} / {photos.length}</span><button aria-label="Close photograph" type="button" onClick={()=>dialog.current?.close()}><X size={24}/></button></div><div className="photo-dialog-image"><img src={sitePath(photos[active])} alt={'Hadapsar school gallery photograph '+(active+1)} loading="lazy"/></div><div className="photo-dialog-controls"><button type="button" onClick={()=>next(-1)} aria-label="Previous photograph"><ChevronLeft size={22}/>Previous</button><button type="button" onClick={()=>next(1)} aria-label="Next photograph">Next<ChevronRight size={22}/></button></div></dialog></section>
}
