import type {Metadata} from 'next';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/playfair-display/latin-400.css';
import {productionOrigin} from '@/lib/seo';
import './globals.css';
import './legacy-design.css';
import './campus-experience.css';
import './campus-gallery.css';
import './editorial-pages.css';
import './compact-motion.css';
import './visual-polish.css';
import './platform.css';
import {RecognitionStrip} from '@/components/recognition-strip';
import {MobileActions} from '@/components/mobile-actions';
import {Header} from '@/components/header';
import {Footer} from '@/components/footer';
export const metadata:Metadata={title:{default:'The Lexicon School, Hadapsar',template:'%s | The Lexicon School, Hadapsar'},description:'Explore academics, admissions, campus life and school information at The Lexicon School, Hadapsar.',metadataBase:productionOrigin?new URL(productionOrigin):undefined,robots:{index:!!productionOrigin,follow:!!productionOrigin},openGraph:{type:'website',siteName:'The Lexicon School, Hadapsar'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><Header/><main id="main-content">{children}</main><RecognitionStrip/><Footer/><MobileActions/></body></html>}
