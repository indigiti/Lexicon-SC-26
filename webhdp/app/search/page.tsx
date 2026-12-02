import {sitePath} from '@/lib/site-path';
import {getPage,routes} from '@/lib/content';
import {SearchPanel} from '@/components/search-panel';
export const metadata={title:'Search'};
export default function Search(){return <section className="section"><div className="wrap"><h2>Find school information</h2><SearchPanel pages={routes.map(r=>({title:r.title,href:sitePath('/'+r.slug+'/'),text:getPage(r.slug)?.text||''}))}/></div></section>}
