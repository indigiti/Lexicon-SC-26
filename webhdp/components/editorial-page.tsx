import fs from 'node:fs';
import path from 'node:path';
import {AdmissionGuide} from './admission-guide';
import {LearningPath} from './learning-path';
import {ValuesWheel} from './values-wheel';
import {VideoLibrary} from './video-library';
import {admissionData} from '@/lib/platform-content';
import {AwardCards} from './award-cards';
import {awardViews} from '@/lib/award-view';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,FileText,GraduationCap,ImageIcon,Mail,MapPin,Phone,ShieldCheck,Trophy,UserRound,Users} from 'lucide-react';
import {sitePath} from '@/lib/site-path';
import {contentHtml,resolveImage,type PageExperience,type Section,type MediaItem,type LinkItem,type Album,type CardItem} from '@/lib/page-experience';
import {AlbumBrowser,DocumentBrowser,FaqBrowser,PhotoGallery} from './page-interactions';
import {navigation} from '@/lib/navigation';
import site from '@/content/site.json';

// Remove only repeated introductory headings, not substantive paragraphs or later topics.
function headingKey(value:string){return value.replace(/<[^>]*>/g,'').replace(/&(?:nbsp|ndash|mdash|amp|quot|apos|#\d+|#x[\da-f]+);/gi,entity=>{
 const named:Record<string,string>={'&nbsp;':' ','&ndash;':'–','&mdash;':'—','&amp;':'&','&quot;':'"','&apos;':"'"};
 if(named[entity.toLowerCase()])return named[entity.toLowerCase()];
 const n=entity.startsWith('&#x')?parseInt(entity.slice(3,-1),16):Number(entity.slice(2,-1));
 return Number.isInteger(n)&&n>=0&&n<=0x10ffff?String.fromCodePoint(n):entity;
 }).normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]+/gu,' ').trim();}
function stripRepeatedHeading(html:string|undefined,title:string):string|undefined{
 if(!html||!headingKey(title))return html;
 const opening=/^\s*(?:<!--[\s\S]*?-->\s*)*<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1\s*>/i;
 let result=html;
 for(;;){const m=result.match(opening);if(!m||headingKey(m[3])!==headingKey(title))break;
 // Keep a legacy anchor if present so existing fragment links still work.
 const id=m[2].match(/\bid\s*=\s*("[^"]*"|'[^']*')/i);
 if(id)break;
 result=result.slice(m[0].length);}
 return result;
}

function Prose({html}:{html?:string}){return html?<div className="editorial-prose" dangerouslySetInnerHTML={{__html:contentHtml(html)}}/>:null;}
function MediaCard({image,title,portrait=false}:{image?:MediaItem|null;title:string;portrait?:boolean}){const m=image?resolveImage(image):null;return m?.src?<div className={'editorial-card-image '+(portrait?'portrait':'')}><img src={m.src} alt={m.alt==='School image'?title:m.alt} width={m.width} height={m.height} loading="lazy" decoding="async"/></div>:<div className={'editorial-card-placeholder '+(portrait?'portrait':'')} aria-hidden="true">{portrait?<UserRound size={38} strokeWidth={1.2}/>:<Trophy size={38} strokeWidth={1.2}/>}</div>}
function Block({section,source,slug}:{section:Section;source:string;slug:string}){const s={...section,html:stripRepeatedHeading(section.html,section.title)};const cards=(s.items||[]) as CardItem[];switch(s.kind){
 case 'videos':return <VideoLibrary items={(s.items||[]) as LinkItem[]}/>;
 case 'documents':case 'press':return <DocumentBrowser items={(s.items||[]) as LinkItem[]} kind={s.kind}/>;
 case 'faq':return <FaqBrowser items={cards.map(c=>({...c,html:contentHtml(stripRepeatedHeading(c.html,c.title)||'')}))}/>;
 case 'albums':return <AlbumBrowser albums={((s.items||[]) as Album[]).map(a=>({...a,items:a.items.map(resolveImage)}))} source={source}/>;
 case 'gallery':return <PhotoGallery items={((s.items||[]) as MediaItem[]).map(resolveImage)} source={source}/>;
 case 'story':{const photos=((s.items||[]) as MediaItem[]).map(resolveImage);return <div className={'editorial-story '+(photos.length?'with-media':'')}><Prose html={s.html}/>{photos.length>0&&<PhotoGallery items={photos} source={source} compact/>}</div>}
 case 'profiles':if(slug==='leadership')return <div className="profile-list leadership-list">{cards.map((c,i)=><article key={c.title} className="profile-card leadership-card" aria-labelledby={'leadership-name-'+i}><MediaCard image={c.image} title={c.title} portrait/><div className="leadership-identity"><h3 id={'leadership-name-'+i}>{c.title}</h3>{c.roleHtml&&<div className="leadership-role"><Prose html={c.roleHtml}/></div>}</div><div className="leadership-biography"><p className="leadership-kicker">Biography &amp; achievements</p><Prose html={stripRepeatedHeading(c.html,c.title)}/></div></article>)}</div>;return <div className="profile-list">{cards.map((c,i)=><article key={c.title} className="profile-card"><MediaCard image={c.image} title={c.title} portrait/><div className="profile-content"><h3>{c.title}</h3><details open={i===0}><summary>Biography &amp; achievements</summary><Prose html={stripRepeatedHeading(c.html,c.title)}/></details></div></article>)}</div>;
 case 'awards':return <AwardCards items={awardViews(cards)}/>;
 case 'council':return <div className="editorial-card-grid council-grid">{cards.map((c,i)=><article key={c.title+'-'+i} className="editorial-card"><MediaCard image={c.image} title={c.name||c.title} portrait/><div className="editorial-card-body"><p className="card-kicker">{c.title}</p><h3>{c.name}</h3></div></article>)}</div>;
 case 'values':return <ValuesWheel label={s.title} highlight={slug==='vision-mission-values'} items={cards.map(c=>({title:c.title,html:contentHtml(c.html||'')}))}/>;
 case 'contacts':return <div className="editorial-card-grid value-grid">{cards.map((c,i)=>{const Icon=s.kind==='contacts'?[MapPin,Phone,Mail,ShieldCheck][i%4]:BookOpen;return <article key={c.title} className="editorial-card editorial-card-body"><span className="resource-icon"><Icon size={23}/></span><h3>{c.title}</h3><Prose html={stripRepeatedHeading(c.html,c.title)}/>{c.href&&<a className="editorial-link" href={sitePath(c.href)}> {c.href.startsWith('tel:')?'Call now':c.href.includes('google.com')?'Get directions':'View details'} <ArrowUpRight size={16}/></a>}</article>})}</div>;
 case 'table':return <div className="editorial-table" tabIndex={0} role="region" aria-label={s.title+' table; scroll horizontally if needed'}><Prose html={s.html}/></div>;
 default:return <Prose html={s.html}/>;
}}
export function EditorialPage({page}:{page:PageExperience}){const slug=page.slug;const illustrations:Record<string,string>={'about-us':'possibilities','admission-policy':'admissions','programmes':'discovery','lexicon-edge':'collaboration','vision-mission-values':'communication'};const illustration=illustrations[slug];const illustrationPath=illustration?'/assets/images/brand-illustrations/'+illustration+'.webp':'';const hasIllustration=!!illustration&&fs.existsSync(path.join(process.cwd(),'public',illustrationPath.slice(1)));const group=navigation.find(n=>n.items?.some(([,s])=>s===slug));const related=group?.items||[['Admissions','admission-policy'],['Frequently asked questions','faqs'],['Contact us','contact']];const Icon=slug.startsWith('mandatory-disclosure/')?ShieldCheck:slug==='gallery'?ImageIcon:slug==='awards-and-recognition'?Trophy:slug==='admission-policy'?GraduationCap:slug.includes('calendar')?CalendarDays:slug==='leadership'||slug==='student-council'?Users:FileText;
return <div className={'editorial-page page-'+slug.replaceAll('/','-')}><section className="editorial-hero"><div className="wrap editorial-hero-inner"><nav aria-label="Breadcrumb" className="editorial-crumb"><a href={sitePath('/')}>Home</a><span aria-hidden="true">/</span><span>{page.category}</span><span aria-hidden="true">/</span><span aria-current="page">{page.title}</span></nav><div className="editorial-hero-grid"><div><div className="eyebrow"><span/> THE LEXICON SCHOOL · HADAPSAR</div><h1>{page.title}</h1><p>{page.intro}</p>{slug==='admission-policy'&&<div className="actions editorial-apply"><a className="btn gold" href={site.admissions}>Apply 2027–28 <ArrowUpRight size={17}/></a><a className="btn outline" href={site.midterm}>Mid Term 2026–27 <ArrowUpRight size={17}/></a></div>}</div>{hasIllustration?<figure className="brand-editorial-illustration"><img src={sitePath(illustrationPath)} alt="" width={1672} height={941} decoding="async"/><figcaption>Illustrative imagery</figcaption></figure>:<div className="editorial-hero-art" aria-hidden="true"><Icon size={68} strokeWidth={1.1}/><i/><b/></div>}</div></div></section><div className="wrap editorial-layout"><aside className="editorial-sidebar"><div className="editorial-sidebar-inner"><div className="sidebar-label">Explore this page</div><nav aria-label="On this page">{page.sections.map((s,i)=><a key={i} href={'#section-'+(i+1)}>{s.title}<ArrowRight size={14}/></a>)}</nav><div className="sidebar-label related-label">Related pages</div><nav aria-label="Related school pages">{related.filter(([,s])=>s!==slug).map(([title,s])=><a key={s} href={sitePath('/'+s+'/')}>{title}<ArrowRight size={14}/></a>)}</nav><a className="sidebar-contact" href={sitePath('/contact/')}><Phone size={18}/> Need help? Contact us</a></div></aside><div className="editorial-main">{slug==='admission-policy'&&<AdmissionGuide {...admissionData()}/>} {slug==='programmes'&&<LearningPath/>}{slug==='facilities'&&<a className="btn outline" href={sitePath('/explore/')}>Explore campus photographs <ArrowUpRight size={17}/></a>}{page.sections.map((s,i)=><section id={'section-'+(i+1)} className={'editorial-section section-kind-'+s.kind} key={i}><div className="editorial-section-heading"><span className="section-index">{String(slug.startsWith('mandatory-disclosure/') && /^Part [A-E]$/.test(s.title) ? s.title.charCodeAt(5)-64 : i+1).padStart(2,'0')}</span><h2>{s.title}</h2></div><Block section={s} source={page.source} slug={slug}/></section>)}{slug!=='contact'&&<div className="editorial-source"><a href={page.source} target="_blank" rel="noopener noreferrer">Original school page <ArrowUpRight size={15}/></a></div>}</div></div></div>}
