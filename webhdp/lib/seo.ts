export const productionOrigin=process.env.LEXICON_PRODUCTION_ORIGIN==='https://hadapsar.lexiconedu.in'&&!process.env.NEXT_PUBLIC_BASE_PATH&&process.env.LEXICON_PRODUCTION_APPROVED==='yes'?'https://hadapsar.lexiconedu.in':null;
export function pageCanonical(slug:string){return productionOrigin?productionOrigin+(slug?'/'+slug+'/':'/'):undefined}

export function canonicalMetadata(slug:string){const canonical=pageCanonical(slug);return canonical?{alternates:{canonical}}:{}}
