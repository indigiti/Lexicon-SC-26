import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
export type Knowledge={name:string;locality:string;board:string;grades:string;address:string;phone:string;phoneHref:string;email:string;affiliation:string;udise:string;reviewedOn:string|null;provenance:string;quick:{question:string;answer:string;route:string;source:string}[];admissions:{source:string;rules:Record<string,{name:string;year:number}[]>;documents:string[]};directory:{slug:string;title:string;source:string}[];related:{name:string;website:string;locality:string}[]};
export function campusKnowledge():Knowledge{return JSON.parse(fs.readFileSync(path.join(process.cwd(),'content/campus-knowledge.json'),'utf8'))}
