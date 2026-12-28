'use strict';
(()=>{
 const nav=document.querySelector('#library'),choices=[...nav.querySelectorAll('a')],cards=[...document.querySelectorAll('.feature')];
 const pick=hash=>choices.findIndex(el=>el.hash===hash);
 function show(index){
  index=index<0?0:index;
  cards.forEach((el,i)=>{
   el.hidden=i!==index;
   if(i===index)choices[i].setAttribute('aria-current','true');
   else choices[i].removeAttribute('aria-current')
  });
  document.title=choices[index].dataset.name+' · Self-paced kits · Aperture';
 }
 function open(i){
  if(i<0||i>=choices.length)return;
  if(location.hash!==choices[i].hash)history.pushState(null,'',choices[i].hash);
  show(i)
 }
 nav.addEventListener('click',e=>{
  const link=e.target.closest('a');if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();open(choices.indexOf(link));
  if(matchMedia('(max-width:620px)').matches&&nav.getBoundingClientRect().top<0)nav.scrollIntoView({block:'start'})
 });
 nav.addEventListener('keydown',e=>{
  const i=choices.indexOf(e.target);if(i<0)return;
  const k={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[e.key];
  if(!k||e.ctrlKey||e.metaKey||e.altKey)return;
  const next=(i+k+choices.length)%choices.length;e.preventDefault();open(next);choices[next].focus()
 });
 cards.forEach(el=>{
  const buttons=[...el.querySelectorAll('[data-still]')],frames=[...el.querySelectorAll('figure')];
  const flip=i=>{frames.forEach((f,j)=>{f.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j))})};
  buttons.forEach((btn,i)=>{btn.onclick=()=>flip(i);btn.hidden=false});
  flip(0);
  const share=el.querySelector('[data-copy]');
  if(navigator.clipboard?.writeText){
   share.hidden=false;share.onclick=async ()=>{
    try{await navigator.clipboard.writeText(location.origin+location.pathname+'#'+el.id);share.textContent='Link copied';setTimeout(()=>share.textContent='Copy link',3000)}
    catch{share.hidden=true;el.querySelector('.permalink').hidden=false}
   }
   el.querySelector('.permalink').hidden=true
  }
 });
 window.addEventListener('hashchange',()=>{if(pick(location.hash)>=0||!location.hash)show(pick(location.hash))});
 window.addEventListener('popstate',()=>show(pick(location.hash)));
 show(pick(location.hash));
 if(pick(location.hash)>=0&&!navigationReload()){
  const keepHeader=()=>{if(pick(location.hash)>=0)window.scrollTo(0,0)};
  window.addEventListener('load',keepHeader,{once:true})
 }
 function navigationReload(){return performance.getEntriesByType('navigation')[0]?.type==='reload'}
})();
