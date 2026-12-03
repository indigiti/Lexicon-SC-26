// Keep legacy low-resolution photos in their existing frames without enlarging the pixels.
// Do not modify official logos, decorative illustrations, QR codes or small icons.
for (const image of document.querySelectorAll('main img')) {
 const src=image.getAttribute('src')||'';
 if(!/\/assets\/images\/(?:campuses|about|achievements|admissions|home|lex360|group-gallery)\//.test(src))continue;
 const mark=()=>{if(image.naturalWidth>0&&image.naturalWidth<500&&image.getBoundingClientRect().width>image.naturalWidth*1.15)image.dataset.groupSmallPhoto='true'};
 image.addEventListener('load',mark,{once:true});if(image.complete)mark();
}
