import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import dimensions from '@/content/image-dimensions.json';
import {siteHtml,sitePath} from '@/lib/site-path';
export type MediaItem={src:string;alt:string;original?:string;width?:number;height?:number};
export type LinkItem={title:string;href:string};
export type CardItem={title:string;html?:string;roleHtml?:string;name?:string;href?:string;image?:MediaItem|null};
export type Album={title:string;items:MediaItem[]};
export type Section={kind:string;title:string;html?:string;items?:unknown[]};
export type PageExperience={slug:string;title:string;category:string;intro:string;source:string;sections:Section[]};
const root=process.cwd();
const recoveredFile=path.join(root,'content','recovered-media.json');
let cached:Record<string,MediaItem>|undefined;
function recovered(){if(!cached){cached=fs.existsSync(recoveredFile)?JSON.parse(fs.readFileSync(recoveredFile,'utf8')):{};}return cached!;}

// Only school-owned HTTPS upload URLs are accepted as direct media.
export function approvedMedia(url:string,kind:'image'|'pdf'='image'){try{const u=new URL(url);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['lexiconedu.in','www.lexiconedu.in','wagholi.lexiconedu.in','hadapsar.lexiconedu.in','kalyaninagar.lexiconedu.in','kalyani-nagar.lexiconedu.in'].includes(u.hostname)&&u.pathname.startsWith('/wp-content/uploads/')&&(kind==='pdf'?/\.pdf$/i:/\.(?:webp|png|jpe?g|gif|avif)$/i).test(u.pathname);}catch{return false;}}
export function resolveImage(item:MediaItem):MediaItem {const remote=item.src.startsWith('https://');const local=remote?recovered()[item.src]:undefined;const src=remote?(approvedMedia(item.src)?item.src:local?.src||''):item.src;const info=src?(src===item.src&&remote?item:local||(dimensions as Record<string,{width:number;height:number}>)[src]):undefined;return {src:sitePath(src),alt:item.alt,original:item.original||(remote?item.src:''),width:info?.width,height:info?.height};}
export function getExperience(slug:string):PageExperience|undefined {if(!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug))return undefined;const f=path.join(root,'content','experience',slug.replaceAll('/','__')+'.json');if(!fs.existsSync(f))return undefined;const local=JSON.parse(fs.readFileSync(f,'utf8')) as PageExperience;const shared=path.join(root,'..','content','lexicon-edge.json');if(slug==='lexicon-edge'&&fs.existsSync(shared)&&local.source.includes('hadapsar.lexiconedu.in')){const common=JSON.parse(fs.readFileSync(shared,'utf8')) as PageExperience;return {...common,source:local.source,sections:common.sections.map(s=>({...s,items:local.sections.find(v=>v.title===s.title)?.items||[]}))};}return local;}
export function resolvedHomeHtml(html:string):string{return html.replace(/<img\b[^>]*>/gi,tag=>{const match=tag.match(/\bsrc="(https:\/\/[^" ]+)"/);if(!match)return tag;const found=recovered()[match[1]];return approvedMedia(match[1])?tag:found?.src?tag.replace(match[1],found.src):'';});}
export function contentHtml(html:string){return siteHtml(html.replace(/<a\b([^>]*href="https:\/\/[^" ]+"[^>]*)>/gi,(tag)=>tag.includes('target=')?tag:tag.replace(/>$/,' target="_blank" rel="noopener noreferrer">')));}
