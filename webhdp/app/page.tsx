import fs from 'node:fs';
import path from 'node:path';
import {siteHtml} from '@/lib/site-path';
import {resolvedHomeHtml} from '@/lib/page-experience';
import {CompactMotion} from '@/components/compact-motion';
import {ParentHub, ParentQuestions} from '@/components/parent-hub';
import {CampusGallery} from '@/components/campus-gallery';
import {StudentVoices} from '@/components/student-voices';
import {AwardCards} from '@/components/award-cards';
import {awardViews} from '@/lib/award-view';
import {getExperience,type CardItem} from '@/lib/page-experience';
import {sitePath} from '@/lib/site-path';
import {PlatformLinks} from '@/components/platform-links';
import {LearningPath} from '@/components/learning-path';
import {SchoolPublications} from '@/components/school-publications';
import {responsiveHome} from '@/lib/responsive-home';
import {canonicalMetadata} from '@/lib/seo';
import {SchoolStories} from '@/components/school-stories';
export const metadata={...canonicalMetadata('')};
export default function Home(){
 const html=fs.readFileSync(path.join(process.cwd(),fs.existsSync('content/hero-home.html')?'content/hero-home.html':'content/compact-home.html'),'utf8');
 const legacy=resolvedHomeHtml(fs.readFileSync(path.join(process.cwd(),'content/home.html'),'utf8'));
 // Keep the school news, student videos, award information and admissions links from the existing site.
 const sections=legacy.match(/<section\b[\s\S]*?<\/section>/g)||[];
 const stories=sections.filter(s=>/id="buzz"|<div class="eyebrow">ADMISSIONS<\/div>/.test(s)).join('');
 const awards=(getExperience('awards-and-recognition')?.sections.find(s=>s.kind==='awards')?.items||[]) as CardItem[];
 return <><CompactMotion html={siteHtml(responsiveHome(html))}/><div className="home-support"><SchoolPublications/><ParentHub/><PlatformLinks/><section className="section"><div className="wrap"><LearningPath/></div></section><CampusGallery/><SchoolStories/><StudentVoices/><section className="section home-awards"><div className="wrap"><div className="sectionhead"><div><div className="eyebrow"><span/> CELEBRATING EXCELLENCE</div><h2>Awards &amp; recognition.</h2></div><a className="editorial-link" href={sitePath('/awards-and-recognition/')}>All awards ↗</a></div><AwardCards items={awardViews(awards.filter((_,i)=>[0,1,3].includes(i)))}/></div></section><div dangerouslySetInnerHTML={{__html:siteHtml(stories)}}/><SchoolPublications kind="news"/><ParentQuestions/></div></>;
}
