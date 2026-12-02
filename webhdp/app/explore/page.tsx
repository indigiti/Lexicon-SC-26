import {pageCanonical} from '@/lib/seo';
import {PlatformShell} from '@/components/platform-shell';
import {CampusExplorer} from '@/components/campus-explorer';
import {campusAreas} from '@/lib/platform-content';
export const metadata={title:'Explore our campus',alternates:{canonical:pageCanonical('explore')}};
export default function Explore(){return <PlatformShell title="Explore our campus" intro="Discover the learning environment and facilities at Lexicon Hadapsar."><CampusExplorer areas={campusAreas()}/></PlatformShell>}
