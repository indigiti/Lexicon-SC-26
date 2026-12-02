import 'server-only';
import {contentHtml,resolveImage,type CardItem} from '@/lib/page-experience';
import type {AwardView} from '@/components/award-cards';
export function awardViews(cards:CardItem[]):AwardView[]{return cards.map(c=>{const html=contentHtml(c.html||'');const plain=(c.html||'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();return {title:c.title,html,summary:plain.length>160?plain.slice(0,160).replace(/\s+\S*$/,'')+'…':plain,image:c.image?resolveImage(c.image):null}})}
