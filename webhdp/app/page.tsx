import {siteHtml} from '@/lib/site-path';
import {resolvedHomeHtml} from '@/lib/page-experience';
import fs from 'node:fs';
import path from 'node:path';
import {HomeExperience} from '@/components/home-experience';
export default function Home(){const html=resolvedHomeHtml(fs.readFileSync(path.join(process.cwd(),'content/home.html'),'utf8'));const split=html.indexOf('</section><div class="quick">');const rest=html.indexOf('<section class="mission">',split);if(split<0||rest<0)throw new Error('Homepage sections missing');return <HomeExperience hero={siteHtml(html.slice(5,split+10))} body={siteHtml(html.slice(rest,-6))}/>}
