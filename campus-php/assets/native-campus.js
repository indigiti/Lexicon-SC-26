(()=>{'use strict';
const nav=document.querySelector('#school-nav'),hamb=document.querySelector('.hamb');
hamb?.addEventListener('click',()=>{const open=nav.classList.toggle('open');hamb.setAttribute('aria-expanded',String(open));});
const menus=[...document.querySelectorAll('.nav details')];
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)menus.forEach(n=>{if(n!==m)n.open=false;});}));
document.addEventListener('click',e=>{if(!e.target.closest('.header'))menus.forEach(m=>m.open=false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menus.forEach(m=>m.open=false);nav?.classList.remove('open');hamb?.setAttribute('aria-expanded','false');}});
const quotes=[...document.querySelectorAll('[data-testimonials] article')];let q=0;
function quote(d){if(!quotes.length)return;q=(q+d+quotes.length)%quotes.length;quotes.forEach((x,i)=>x.hidden=i!==q);}
document.querySelector('[data-prev]')?.addEventListener('click',()=>quote(-1));document.querySelector('[data-next]')?.addEventListener('click',()=>quote(1));
document.querySelectorAll('[data-admission]').forEach(root=>{const rules=JSON.parse(root.querySelector('[data-rules]').textContent),session=root.querySelector('[data-session]'),grade=root.querySelector('[data-grade]'),dob=root.querySelector('[data-dob]'),out=root.querySelector('[data-result]');
function result(){const r=rules[session.value]?.find(x=>x.name===grade.value);if(!r){out.textContent='Contact the school for published criteria.';return;}out.textContent='Published range: 1 January '+r.year+' – 31 December '+r.year+'.'+(dob.value?' '+(Number(dob.value.slice(0,4))===r.year?'Within':'Outside')+' the published age range.':'');}
function update(){grade.replaceChildren(...(rules[session.value]||[]).map(r=>new Option(r.name,r.name)));result();}
session.addEventListener('change',update);grade.addEventListener('change',result);dob.addEventListener('input',result);update();
const checks=[...root.querySelectorAll('[data-check]')];checks.forEach(c=>c.addEventListener('change',()=>root.querySelector('[data-check-count]').textContent=checks.filter(x=>x.checked).length+' of '+checks.length+' checked'));
});
})();
