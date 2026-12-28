/* Native leadership carousel: progressive enhancement, no dependencies. */
(function(){
  function init(){
    document.querySelectorAll('.leadership-grid,.leadership-list').forEach(function(track){
      if(track.dataset.carouselReady||track.children.length<2)return;
      track.dataset.carouselReady='true';
      track.classList.add('lex-leader-track');
      track.tabIndex=0;track.setAttribute('aria-label','Leadership profiles, scroll horizontally');
      var cards=Array.from(track.children), controls=document.createElement('div');
      controls.className='lex-leader-controls';
      function button(label,text){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.textContent=text;controls.append(b);return b;}
      var prev=button('Previous leadership profile','‹'),dots=document.createElement('div');dots.className='lex-leader-dots';controls.append(dots);
      var next=button('Next leadership profile','›'),pause=button('Pause automatic leadership scrolling','Ⅱ');
      track.after(controls);
      var reduce=matchMedia('(prefers-reduced-motion: reduce)'),paused=reduce.matches,visible=false,hover=false,interacting=false,last=Date.now(),active=0;
      function max(){return Math.max(0,track.scrollWidth-track.clientWidth);}
      function pos(i){return Math.min(max(),Math.max(0,cards[i].offsetLeft-cards[0].offsetLeft));}
      function go(i){last=Date.now();if(max()<2)return;active=(i+cards.length)%cards.length;track.scrollTo({left:pos(active),behavior:reduce.matches?'instant':'smooth'});}
      function step(dir){if(dir>0&&track.scrollLeft>=max()-3)go(0);else if(dir<0&&track.scrollLeft<=3)go(cards.length-1);else go(active+dir);}
      var bs=cards.map(function(_,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show leadership profile '+(i+1));b.addEventListener('click',function(){go(i);});dots.append(b);return b;});
      function sync(){var x=track.scrollLeft;active=cards.reduce(function(best,_,i){return Math.abs(pos(i)-x)<Math.abs(pos(best)-x)?i:best;},0);bs.forEach(function(b,i){b.setAttribute('aria-current',i===active?'true':'false');});controls.hidden=max()<2;}
      function syncPause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play automatic leadership scrolling':'Pause automatic leadership scrolling');last=Date.now();}
      pause.addEventListener('click',function(){paused=!paused;syncPause();});
      prev.addEventListener('click',function(){step(-1);});next.addEventListener('click',function(){step(1);});
      track.addEventListener('scroll',function(){last=Date.now();sync();},{passive:true});
      track.addEventListener('pointerdown',function(){interacting=true;last=Date.now();});window.addEventListener('pointerup',function(){interacting=false;last=Date.now();});window.addEventListener('pointercancel',function(){interacting=false;last=Date.now();});
      [track,controls].forEach(function(el){el.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true;});el.addEventListener('pointerleave',function(){hover=false;last=Date.now();});});
      track.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
      reduce.addEventListener('change',function(){paused=reduce.matches;syncPause();});
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;last=Date.now();},{threshold:.15}).observe(track);else visible=true;
      if('ResizeObserver' in window)new ResizeObserver(sync).observe(track);else window.addEventListener('resize',sync);
      setInterval(function(){if(!paused&&!reduce.matches&&visible&&!hover&&!interacting&&!document.hidden&&!track.contains(document.activeElement)&&!controls.contains(document.activeElement)&&Date.now()-last>=4000)step(1);},500);
      syncPause();sync();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();