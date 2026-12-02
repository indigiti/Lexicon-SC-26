import {pageCanonical} from '@/lib/seo';
import {PlatformShell} from '@/components/platform-shell';
import {AskLexicon} from '@/components/ask-lexicon';
import {searchEntries} from '@/lib/platform-content';
export const metadata={title:'Ask Lexicon',alternates:{canonical:pageCanonical('ask')},robots:{index:false,follow:false}};
export default function Ask(){return <PlatformShell title="Ask Lexicon" intro="Find information directly from published school content."><AskLexicon entries={searchEntries()}/></PlatformShell>}
