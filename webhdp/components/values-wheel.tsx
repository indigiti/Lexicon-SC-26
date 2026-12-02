'use client';
import {useState} from 'react';
export function ValuesWheel({items}:{items:{title:string;html:string}[]}){
 const [active,setActive]=useState(0);const colors=['#2f3080','#eb5924','#ad2024','#008041','#2f3080','#008041'];const item=items[active];
 return <div className="values-explorer"><div className="values-ring" role="group" aria-label="Explore I ASSENT values">{items.map((v,i)=><button type="button" key={v.title} aria-pressed={i===active} onClick={()=>setActive(i)} style={{'--value-color':colors[i%colors.length]} as React.CSSProperties}><span>{String(i+1).padStart(2,'0')}</span>{v.title}</button>)}</div>{item&&<div className="value-detail" aria-live="polite"><span className="eyebrow">I ASSENT · {active+1} / {items.length}</span><h3>{item.title}</h3><div className="editorial-prose" dangerouslySetInnerHTML={{__html:item.html}}/></div>}</div>
}
