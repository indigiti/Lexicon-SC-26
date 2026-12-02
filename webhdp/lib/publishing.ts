import 'server-only';
import data from '@/content/publishing.json';
import {sitePath} from '@/lib/site-path';
export type Publication={id:string;title:string;body:string;href:string;start:string;end:string;status:'draft'|'approved';academicYear:string};
export function visiblePublications(kind:'announcements'|'news',now=new Date()):Publication[]{return (data[kind] as Publication[]).filter(x=>x.status==='approved'&&Date.parse(x.start)<=now.getTime()&&now.getTime()<Date.parse(x.end)).map(x=>({...x,href:sitePath(x.href)}))}
