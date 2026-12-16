const filters=document.querySelectorAll('[data-journal-filter]');
if(filters.length){
  const cards=[...document.querySelectorAll('[data-journal-topic]')];
  const result=document.querySelector('[data-journal-results]');
  filters.forEach(button=>button.addEventListener('click',()=>{
    const topic=button.dataset.journalFilter;
    let visible=0;
    for(const card of cards){card.hidden=topic!=='all'&&card.dataset.journalTopic!==topic;if(!card.hidden)visible++}
    for(const control of filters){const selected=control===button;control.classList.toggle('is-active',selected);control.setAttribute('aria-pressed',String(selected))}
    if(result)result.textContent='Showing '+visible+' '+(visible===1?'article':'articles');
  }));
}
