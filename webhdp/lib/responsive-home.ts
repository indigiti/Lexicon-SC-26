import 'server-only';
import fs from 'node:fs';import path from 'node:path';
export function responsiveHome(html:string){const f=path.join(process.cwd(),'content/responsive-media.json');if(!fs.existsSync(f))return html;const variants=JSON.parse(fs.readFileSync(f,'utf8')) as Record<string,string>;return html.replace(/<img\b[^>]*>/g,tag=>{const src=tag.match(/\bsrc="([^"]+)"/)?.[1];if(!src||!variants[src]||tag.includes('srcset='))return tag;return tag.replace(/\s*\/?>(?=$)/,' srcset="'+variants[src]+'" sizes="100vw"/>')})}
