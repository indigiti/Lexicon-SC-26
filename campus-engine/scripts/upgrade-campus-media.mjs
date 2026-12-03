import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
if(!fs.existsSync('content/media-upgrade-map.json'))process.exit(0);
const upgrades=read('content/media-upgrade-map.json'), recovered=read('content/recovered-media.json'), media=read('content/parity-media.json');
let markup=fs.readFileSync('content/compact-home.html','utf8');
for(const photo of media.photos){
 const next=recovered[upgrades[photo.src]];
 if(!next||next.width<=photo.width||!fs.existsSync('public'+next.src))continue;
 const old=photo.src;
 markup=markup.replace(/<img\b[^>]*>/gi,tag=>tag.includes('src="'+old+'"')?tag.replace('src="'+old+'"','src="'+next.src+'"').replace(/\bwidth="\d+"/,'width="'+next.width+'"').replace(/\bheight="\d+"/,'height="'+next.height+'"'):tag);
 Object.assign(photo,next);
}
fs.writeFileSync('content/compact-home.html',markup);
fs.writeFileSync('content/parity-media.json',JSON.stringify(media,null,2));
