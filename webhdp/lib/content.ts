import fs from 'node:fs';
import path from 'node:path';
import routes from '@/content/routes.json';
export {routes};
export type PageContent={title:string;source:string;html:string;text:string};
export function getPage(slug:string):PageContent|undefined {if(!routes.some(r=>r.slug===slug))return undefined;return JSON.parse(fs.readFileSync(path.join(process.cwd(),'content/pages',slug.replaceAll('/','__')+'.json'),'utf8'));}
