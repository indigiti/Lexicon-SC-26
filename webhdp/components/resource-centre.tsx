'use client';
import {useState} from 'react';
import {FileText,ArrowUpRight} from 'lucide-react';
export function ResourceCentre({items}:{items:{title:string;href:string;category:string;source:string}[]}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All resources'),[limit,setLimit]=useState(18);
 const categories=['All resources',...new Set(items.map(d=>d.category))];const filtered=items.filter(d=>(category==='All resources'||d.category===category)&&(d.title+' '+d.category).toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="resource-centre"><div className="platform-filter"><label>Search documents<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(18)}} placeholder="Class, calendar, disclosure…"/></label><label>Category<select value={category} onChange={e=>{setCategory(e.target.value);setLimit(18)}}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div><p role="status">{filtered.length} published resources</p><div className="resource-grid">{filtered.slice(0,limit).map(d=><article key={d.href} className="platform-panel resource-tile"><FileText size={23}/><h3>{d.title}</h3><small>{d.category}</small><div className="platform-actions"><a href={d.href} className="editorial-link" target="_blank" rel="noopener noreferrer">Open resource <ArrowUpRight size={15}/></a></div></article>)}</div>{!filtered.length&&<p>No matching documents.</p>}{filtered.length>limit&&<button type="button" className="btn outline" onClick={()=>setLimit(n=>n+18)}>Show more</button>}</div>
}
