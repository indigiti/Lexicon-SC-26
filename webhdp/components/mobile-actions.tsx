import {House,Search,Phone,ArrowUpRight} from 'lucide-react';
import {sitePath} from '@/lib/site-path';
import site from '@/content/site.json';
export function MobileActions(){return <nav className="mobile-actions" aria-label="Quick school actions"><a href={sitePath('/')}><House size={21}/><span>Home</span></a><a href={sitePath('/search/')}><Search size={21}/><span>Search</span></a><a href={sitePath('/contact/')}><Phone size={21}/><span>Contact</span></a><a className="mobile-apply" href={site.admissions}><ArrowUpRight size={21}/><span>Apply</span></a></nav>}
