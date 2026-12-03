import {notFound} from 'next/navigation';
import {getExperience} from '@/lib/page-experience';
import {routes,getPage} from '@/lib/content';
import {sitePath} from '@/lib/site-path';
import {EditorialPage} from '@/components/editorial-page';
import {SearchPanel} from '@/components/search-panel';
import {AskLexicon} from '@/components/ask-lexicon';
import {ResourceCentre} from '@/components/resource-centre';
import {CampusExplorer} from '@/components/campus-explorer';
import {documentIndex,campusAreas,searchEntries} from '@/lib/platform-content';
import site from '@/content/site.json';
import {canonicalMetadata} from '@/lib/seo';
const aliases:Record<string,string>=site.aliases;
const extras:Record<string,string>={search:'Search school website',ask:'Ask Lexicon',parents:'Parent resource centre',explore:'Explore campus'};
export const dynamicParams=false;
export function generateStaticParams(){return [...new Set([...routes.map(r=>r.slug),...Object.keys(aliases),...Object.keys(extras)])].map(s=>({slug:s.split('/')}))}
export async function generateMetadata({params}:{params:Promise<{slug:string[]}>}){const slug=(await params).slug.join('/');return {...canonicalMetadata(aliases[slug]||slug),title:extras[slug]||getExperience(aliases[slug]||slug)?.title||'School information'}}
export default async function Page({params}:{params:Promise<{slug:string[]}>}){const slug=(await params).slug.join('/');if(extras[slug])return <><section className="pagehero"><div className="wrap"><a href={sitePath('/')}>Home</a><h1>{extras[slug]}</h1></div></section><section className="section"><div className="wrap content-panel">{slug==='search'?<SearchPanel pages={routes.map(r=>({title:r.title,href:sitePath('/'+r.slug+'/'),text:getPage(r.slug)?.text||''}))}/>:slug==='ask'?<AskLexicon entries={searchEntries()}/>:slug==='parents'?<ResourceCentre items={documentIndex()}/>:<CampusExplorer areas={campusAreas()}/>}</div></section></>;const page=getExperience(aliases[slug]||slug);if(!page)notFound();return <EditorialPage page={page}/>}
