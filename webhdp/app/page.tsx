import fs from 'node:fs';
import path from 'node:path';
import {siteHtml} from '@/lib/site-path';
import {resolvedHomeHtml} from '@/lib/page-experience';
import {CompactMotion} from '@/components/compact-motion';
import {ParentHub, ParentQuestions} from '@/components/parent-hub';
import {CampusGallery} from '@/components/campus-gallery';
import {SchoolStories} from '@/components/school-stories';
export default function Home(){
 const html=fs.readFileSync(path.join(process.cwd(),'content/compact-home.html'),'utf8');
 const legacy=resolvedHomeHtml(fs.readFileSync(path.join(process.cwd(),'content/home.html'),'utf8'));
 // Keep the school news, student videos, award information and admissions links from the existing site.
 const sections=legacy.match(/<section\b[\s\S]*?<\/section>/g)||[];
 const stories=sections.filter(s=>/id="(?:buzz|awards)"|STUDENT VOICES|<div class="eyebrow">ADMISSIONS<\/div>/.test(s)).join('');
 return <><CompactMotion html={siteHtml(html)}/><div className="home-support"><ParentHub/><CampusGallery/><SchoolStories/><div dangerouslySetInnerHTML={{__html:siteHtml(stories)}}/><ParentQuestions/></div></>;
}
