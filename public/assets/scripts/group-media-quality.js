// Preserve full portrait activity photographs in a narrower, proportionate frame.
for (const image of document.querySelectorAll('.school-overview-media .group-photo-card > img')) {
 const mark=()=>{if(image.naturalWidth>0&&image.naturalHeight>image.naturalWidth*1.1)image.dataset.photoOrientation='portrait';};
 if(image.complete)mark();else image.addEventListener('load',mark,{once:true});
}
