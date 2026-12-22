for(const section of document.querySelectorAll('[data-media-list]')){
 const grid=section.querySelector('[data-media-grid]'),cards=[...grid.querySelectorAll('[data-media-card]')],more=section.querySelector('[data-media-more]'),status=section.querySelector('[data-media-status]');
 let shown=0,rows=2;
 const columns=()=>Math.max(1,getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length);
 const render=()=>{shown=Math.min(cards.length,rows*columns());cards.forEach((card,index)=>{card.hidden=index>=shown});more.hidden=shown>=cards.length;status.textContent='Showing '+shown+' of '+cards.length+' media entries';};
 render();more.addEventListener('click',()=>{rows+=2;render()});window.addEventListener('resize',render,{passive:true});
}
for(const track of document.querySelectorAll('[data-parent-track]')){
 const controls=track.nextElementSibling;if(!controls)continue;const buttons=controls.querySelectorAll('button');
 const step=()=>{const first=track.firstElementChild;return first?first.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap||'0'):track.clientWidth};
 buttons.forEach((button,index)=>button.addEventListener('click',()=>track.scrollBy({left:(index===0?-1:1)*step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})));
 const sync=()=>{buttons[0].disabled=track.scrollLeft<=2;buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;};
 track.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync,{passive:true});controls.hidden=false;sync();
}
