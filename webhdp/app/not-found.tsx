import {sitePath} from '@/lib/site-path';
export default function NotFound(){return <section className="section"><div className="wrap"><h2>Page not found</h2><p>Return to the school homepage or search for information.</p><a className="btn gold" href={sitePath('/')}>Home</a> <a className="btn outline" href={sitePath('/search/')}>Search</a></div></section>}
