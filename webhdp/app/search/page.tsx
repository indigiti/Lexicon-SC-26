import {sitePath} from '@/lib/site-path';
import {getPage,routes} from '@/lib/content';
import {SearchPanel} from '@/components/search-panel';
export const metadata={title:'Search',robots:{index:false,follow:false}};
export default function Search(){return <section className="section"><div className="wrap"><h1 className="search-page-title">Find school information</h1><SearchPanel pages={routes.map(r=>({title:r.title,href:sitePath('/'+r.slug+'/'),text:getPage(r.slug)?.text||''}))}/></div></section>}
