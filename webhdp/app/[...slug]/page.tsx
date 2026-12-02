import {pageCanonical} from '@/lib/seo';
import {notFound} from 'next/navigation';
import {routes} from '@/lib/content';
import {getExperience} from '@/lib/page-experience';
import {EditorialPage} from '@/components/editorial-page';
export const dynamicParams=false;
export function generateStaticParams(){return routes.map(r=>({slug:r.slug.split('/')}))}
export async function generateMetadata({params}:{params:Promise<{slug:string[]}>}){const p=getExperience((await params).slug.join('/'));return {title:p?.title||'Page not found',description:p?.intro,alternates:{canonical:pageCanonical((await params).slug.join('/'))}}}
export default async function CampusPage({params}:{params:Promise<{slug:string[]}>}){const p=getExperience((await params).slug.join('/'));if(!p)notFound();return <EditorialPage page={p}/>}
