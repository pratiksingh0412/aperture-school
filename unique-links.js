// One destination per page. Leave distinct course states, form actions and skip links intact.
(()=>{
 if(window.apertureUnique)return;
 window.apertureUnique=true;
 const style=document.createElement('style');
 style.textContent='[data-ap-repeat]{display:none!important}';
 document.head.append(style);
 function destination(a){
   const u=new URL(a.href);
   for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k))u.searchParams.delete(k);
   if(u.origin===location.origin)u.pathname=u.pathname.replace(/(?:\/index)?\.html$|\/$/,'')||'/';
   return u.href;
 }
 const text=e=>e.textContent.trim().replace(/\s+/g,' ');
 let pending=false;
 function scan(){
   pending=false;
   const seen=new Map(), hidden=new Set();
   document.querySelectorAll('[data-ap-copy]').forEach(n=>n.remove());
   const old=document.querySelectorAll('[data-ap-repeat]');
   old.forEach(e=>e.removeAttribute('data-ap-repeat'));
   for(const e of document.querySelectorAll('a[href],p,article,section')){
     if(e.closest('noscript,template,dialog,form,[hidden],[aria-hidden=true],[aria-live], [contenteditable], [role=tablist]')||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;
     const link=e.tagName==='A';
     if(link&&e.matches('[role],[download],[onclick],[aria-controls],[class*="skip"],[href="#"],[href=""],[href^="javascript:"],[data-action],[data-jump],[data-path]'))continue;
     if(!link&&(e.querySelector('input,button,select,textarea,canvas,video,details,svg,img,form,[id]')||e.id))continue;
     const t=text(e);
     if(!link&&t.length<45)continue;
     const key=link?destination(e):e.tagName+t+Array.from(e.querySelectorAll('a[href]'),destination).join('|');
     const score=(e.closest('footer,[role=contentinfo],.ap-footer')?-5:e.closest('nav,header')?0:3)+(e.closest('details:not([open])')?-12:0)+(e.querySelector('img,h2,h3,strong')?2:0);
     const prior=seen.get(key);
     if(prior)hidden.add(prior.score>=score?e:prior.e);
     if(!prior||score>prior.score)seen.set(key,{e,score});
   }
   for(const e of hidden){
     if(e.contains(document.activeElement)||e.closest('[data-ap-repeat]'))continue;
     // Preserve wording in sentences when the same link already exists elsewhere.
     if(e.matches('a')&&e.closest('p,td,li')&&text(e.parentElement)!==text(e)&&Array.from(e.parentElement.childNodes).some(n=>n.nodeType===3&&/[a-z]/i.test(n.textContent))){
       const span=document.createElement('span');span.textContent=text(e);span.setAttribute('data-ap-copy','');e.after(span);e.setAttribute('data-ap-repeat','');
     }else e.setAttribute('data-ap-repeat','');
   }
   observe();
 }
 const observer=new MutationObserver(records=>{
   if(pending||!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))return;
   schedule();
 });
 function observe(){observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href','hidden','open','aria-hidden']})}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{observer.disconnect();scan()})}}
 window.addEventListener('resize',schedule);
 window.addEventListener('hashchange',schedule);
 window.addEventListener('pageshow',schedule);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);else schedule();
})();
