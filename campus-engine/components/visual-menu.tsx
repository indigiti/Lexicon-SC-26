import {ArrowRight} from 'lucide-react';
import {sitePath} from '@/lib/site-path';
export function VisualMenu({title,items}:{title:string;items:string[][]}){return <div className="dropdown visual-menu" aria-label={title}><div className="visual-menu-links">{items.map(([name,slug])=><a key={slug} href={sitePath('/'+slug+'/')}>{name}<ArrowRight size={15}/></a>)}</div></div>}
