import fs from 'node:fs';
import {CompactMotion} from '@/components/compact-motion';
import {responsiveHome} from '@/lib/responsive-home';
import {siteHtml,sitePath} from '@/lib/site-path';
import {ParentHub,ParentQuestions} from '@/components/parent-hub';
import {PlatformLinks} from '@/components/platform-links';
import {LearningPath} from '@/components/learning-path';
import {CampusGallery} from '@/components/campus-gallery';
import {SchoolStories} from '@/components/school-stories';
import {StudentVoices} from '@/components/student-voices';
import {SchoolPublications} from '@/components/school-publications';
import {AwardCards} from '@/components/award-cards';
import {awardViews} from '@/lib/award-view';
import {getExperience,type CardItem,type LinkItem} from '@/lib/page-experience';
import {VideoLibrary} from '@/components/video-library';
import {canonicalMetadata} from '@/lib/seo';
import site from '@/content/site.json';
import highlights from '@/content/campus-highlights.json';
export const metadata={...canonicalMetadata('')};
export default function Home(){
 const html=fs.readFileSync(fs.existsSync('content/hero-home.html')?'content/hero-home.html':'content/compact-home.html','utf8');
 const awards=(getExperience('awards-and-recognition')?.sections.find(s=>s.kind==='awards')?.items||[]) as CardItem[];
 const buzz=(getExperience('buzz')?.sections.find(s=>s.kind==='videos')?.items||[]) as LinkItem[];
 const home=getExperience('home');
 return <><CompactMotion html={siteHtml(responsiveHome(html))}/><div className="home-support"><SchoolPublications/><ParentHub/><PlatformLinks/><section className="section"><div className="wrap"><LearningPath/></div></section><CampusGallery/>{highlights.length>0&&<section className="section platform-links"><div className="wrap"><div className="eyebrow"><span/> CAMPUS HIGHLIGHTS</div><h2>Discover life at {site.campus}.</h2><div className="publication-grid">{highlights.map(item=><article className="platform-panel" key={item.title}><h3>{item.title}</h3><p>{item.body}</p><a className="editorial-link" href={sitePath(site.slug==='wagholi'?'/facilities/#highlight-'+item.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''):'/facilities/')}>Explore facility ↗</a></article>)}</div><a className="editorial-link" href={sitePath('/facilities/')}>Explore campus facilities ↗</a></div></section>}<SchoolStories/><StudentVoices/><section className="section home-awards"><div className="wrap"><div className="sectionhead"><div><div className="eyebrow"><span/> CELEBRATING EXCELLENCE</div><h2>Awards &amp; recognition.</h2></div><a className="editorial-link" href={sitePath('/awards-and-recognition/')}>All awards ↗</a></div><AwardCards items={awardViews(awards.slice(0,4))}/></div></section>{buzz.length>0&&<section className="section"><div className="wrap"><div className="sectionhead"><div><div className="eyebrow"><span/> SCHOOL STORIES</div><h2>Lexicon Buzz.</h2></div><a className="editorial-link" href={sitePath('/buzz/')}>All Buzz videos ↗</a></div><VideoLibrary items={buzz}/></div></section>}<SchoolPublications kind="news"/><ParentQuestions/><section className="section"><div className="wrap"><h2>Begin your journey at {site.campus}.</h2><p>{home?.intro}</p><a className="btn gold" href={sitePath('/admission-policy/')}>Admission information ↗</a></div></section></div></>
}