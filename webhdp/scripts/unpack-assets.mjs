import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
// The repository may store portable text packs instead of binary blobs. Unpack into public only.
const pack=path.resolve('asset-packs');if(fs.existsSync(pack)){const dest=path.resolve('public/assets/images');fs.mkdirSync(dest,{recursive:true});for(const f of fs.readdirSync(pack).filter(x=>x.endsWith('.json'))){for(const [name,encoded] of Object.entries(JSON.parse(fs.readFileSync(path.join(pack,f),'utf8')))){if(!/^[a-f0-9]{20}\.webp$/.test(name)||typeof encoded!=='string')throw Error('Invalid asset');const bytes=Buffer.from(encoded,'base64');if(crypto.createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.webp'!==name)throw Error('Asset digest mismatch: '+name);fs.writeFileSync(path.join(dest,name),bytes)}}}

// Reuse the approved, repository-tracked campus identity (independent of hashed image packs).
const brandDest=path.resolve('public/assets/images/brand/campus-official.png');
fs.mkdirSync(path.dirname(brandDest),{recursive:true});
fs.copyFileSync(path.resolve('../public/assets/images/brand/campuses/hadapsar-light.png'),brandDest);
