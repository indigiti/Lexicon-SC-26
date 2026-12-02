import {siteHtml} from '@/lib/site-path';
import fs from 'node:fs';
import path from 'node:path';
import {HomeExperience} from '@/components/home-experience';
export default function Home(){const html=fs.readFileSync(path.join(process.cwd(),'content/home.html'),'utf8');return <HomeExperience html={siteHtml(html)}/>}
