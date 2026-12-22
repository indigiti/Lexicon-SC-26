import {canonicalMetadata} from '@/lib/seo';
import {PlatformShell} from '@/components/platform-shell';
import {ResourceCentre} from '@/components/resource-centre';
import {documentIndex} from '@/lib/platform-content';
import {sitePath} from '@/lib/site-path';
import {CalendarDays,BookOpen,GraduationCap,Bus,MessageCircle,ArrowUpRight} from 'lucide-react';
export const metadata={title:'Parent resource centre',...canonicalMetadata('parents')};
const links=[['Academic calendar','academic-calendar',CalendarDays],['Holiday calendar','holiday-calendar',CalendarDays],['Curriculum','curriculum',GraduationCap],['Booklists','booklist',BookOpen],['Transport information','facilities',Bus],['Contact & ERP assistance','contact',MessageCircle]] as const;
export default function Parents(){return <PlatformShell title="Parent resource centre" intro="Academic information, published school documents and everyday resources in one place."><div className="parent-resource-links">{links.map(([title,slug,Icon])=><a key={title} className="platform-panel" href={sitePath('/'+slug+'/')}><Icon size={26}/><strong>{title}</strong><ArrowUpRight size={16}/></a>)}<a className="platform-panel" href="https://entab.online/TLSHDP" target="_blank" rel="noopener noreferrer"><GraduationCap size={26}/><strong>Parent ERP Login</strong><ArrowUpRight size={16}/></a></div><h2>School document library</h2><ResourceCentre items={documentIndex()}/></PlatformShell>}
