import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root='public/assets/images',variants={};
for(const name of fs.readdirSync(root)){
 if(!/\.webp$/i.test(name)||/-\d+w\.webp$/i.test(name))continue;
 const input=path.join(root,name),meta=await sharp(input).metadata(),sets=[];
 for(const width of [480,768]){
  if((meta.width||0)<=width)continue;
  const newName=name.replace(/\.webp$/,'-'+width+'w.webp');
  await sharp(input).resize({width,withoutEnlargement:true}).webp({quality:79}).toFile(path.join(root,newName));
  sets.push('/assets/images/'+newName+' '+width+'w');
 }
 if(sets.length){const url='/assets/images/'+name;sets.push(url+' '+meta.width+'w');variants[url]=sets.join(', ')}
}
fs.writeFileSync('content/responsive-media.json',JSON.stringify(variants,null,2));
console.log('Prepared responsive WebP variants for',Object.keys(variants).length,'campus images');
