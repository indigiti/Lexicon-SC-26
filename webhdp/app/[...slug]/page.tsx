import {siteHtml, sitePath} from '@/lib/site-path';
import {notFound} from 'next/navigation';
import {getPage,routes} from '@/lib/content';
export const dynamicParams=false;
export function generateStaticParams(){return routes.map(r=>({slug:r.slug.split('/')}))}
export async function generateMetadata({params}:{params:Promise<{slug:string[]}>}){const p=getPage((await params).slug.join('/'));return {title:p?.title||'Page not found'}}
export default async function CampusPage({params}:{params:Promise<{slug:string[]}>}){const p=getPage((await params).slug.join('/'));if(!p)notFound();return <><section className="pagehero"><div className="wrap"><a href={sitePath('/')}>Home</a><span> / {p.title}</span><h1>{p.title}</h1><p>The Lexicon School · Hadapsar</p></div></section><section className="section"><div className="wrap"><p className="source-note">School content preserved from supplied source capture. <a href={p.source}>Original source ↗</a></p><div className="content-panel"><div className="source-content" dangerouslySetInnerHTML={{__html:siteHtml(p.html)}}/></div></div></section></>}
