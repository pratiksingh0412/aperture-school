(()=>{
const $=s=>document.querySelector(s),el=$('#edition'),mail='aperturelearning@proton.me',ask=(subject,body='Please send me available times.')=>'mailto:'+mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
const list=[
['camps','Coding camps','brickworks','Code a rover in three days.','From $149 · $10 sibling discount','/camps','Choose dates'],
['tutoring','Tutoring','library','Solve the next one on your own.','Ask for rates','/contact?topic=school','Request tutoring'],
['internship','Internship prep','builder','Present a project with confidence.','$250 · 60 min or $300 · 90 min','/internship-prep','Compare sessions'],
['college','College prep','horizon','Find your story. Tell it your way.','From $250 · 60 min','/book?minutes=60&focus=college','Book now'],
['tests','Test prep','pavilion','See what cost you points.','Ask about your exam','/contact?topic=school&path=tests','Request a session'],
['management','Project management','causeway','Bring a launch back on track.','Planning tools','/project-management','Start planning']
];
const companies=[
['Google','Search','Rank ten search results and explain how you measured relevance.'],
['Apple','Accessibility','Prototype a one-handed camera control. Test it with larger text.'],
['Microsoft','Developer tools','Build a command-line task tracker. Show how it recovers from invalid input.'],
['NVIDIA','Performance','Benchmark two image filters. Explain how image size affects runtime.'],
['Amazon','Logistics','Compare two delivery routes and defend your choice using time and cost.'],
['Meta','Social products','Design a group invitation flow. Explain who can see each invitation.'],
['Tesla','Energy','Plot a simulated battery discharge curve. Explain one unexpected reading.'],
['OpenAI','AI evaluation','Write a ten-question evaluation set. Categorize the mistakes in two sets of sample answers.'],
['Adobe','Creative tools','Prototype a nondestructive crop tool. Demonstrate undo and redo.'],
['Salesforce','Customer data','Design a duplicate contact detector and explain how you handle false matches.'],
['Intel','Systems','Compare two memory access patterns and explain the timing difference.'],
['Netflix','Streaming','Simulate a slow connection and choose when to lower video quality.']];
const intro=n=>ask('Program question — '+n,'My goal is …\nTwo possible times and time zone …\nPlease send a meeting link when confirmed.');
const sibling=ask('Sibling camp booking • two learners','Please confirm space and the $10 sibling discount before payment.\nProject(s): \nPreferred dates and Pacific time: ');
const savings='<strong>Ways to save</strong> · Save $10 on the second learner in each camp. <a href="/pricing?siblings=2#choose">Request two places from $288 ›</a>';
const comparison='<div class="shopCompare">'+list.map(([k,n,a,t,p,url,action])=>'<div><a href="/?path='+k+'">'+n+'</a><span>'+(k==='college'||k==='internship'?'$250 for 60 min · $300 for 90 min':p)+'</span><a href="'+url+'">'+action+' ›</a><a href="'+intro(n)+'">Ask a question ›</a></div>').join('')+'</div>';
function employers(){
 return '<section class="employ"><h2>Where would you like to intern?</h2><p>Choose a target employer for an independent practice project. Aperture has no hiring affiliation with these companies.</p><div class="brands">'+companies.map(([name],i)=>'<button type="button" data-firm="'+i+'" aria-pressed="false"><img alt="" loading="lazy" decoding="async" src="/logos/'+name.toLowerCase()+([5,6,7,10].includes(i)?'.svg':i===8?'.png':'.ico')+'">'+name+'</button>').join('')+'</div><div class="brief" aria-live="polite"></div></section>'
}
function choose(section,i){
 const [name,area,task]=companies[i];
 section.querySelectorAll('[data-firm]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 section.querySelector('.brief').innerHTML='<strong>'+name+' · '+area+'</strong><p>'+task+'</p><p>Bring a before-and-after example. Practice answering “What trade-off did you make?”</p><a href="'+intro(name+' internship prep')+'">Ask about coaching ›</a>'
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-firm]');if(b)choose(b.closest('.employ'),Number(b.dataset.firm))});
if(el){
 const routeCss=()=>{if(document.getElementById('shop-route-css'))return;const l=document.createElement('link');l.id='shop-route-css';l.rel='stylesheet';l.href='/shop-route.css?v=1';document.head.append(l)};
 if(new URLSearchParams(location.search).get('path'))routeCss();
 const shop=document.createElement('div');shop.id='shop';
 shop.innerHTML='<div class="shopOffer">Save $10 on a sibling’s camp enrollment. <button data-scroll="save">Ways to save ›</button></div><div class="storeIn"><div class="railHead"><h2>Explore programs. <span>Pick your next project.</span></h2><div><button type="button" aria-label="Previous programs">‹</button><button type="button" aria-label="Next programs">›</button></div></div></div><div class="storeRail">'+list.map(([k,n,a,t,p])=>'<a class="product" href="/?path='+k+'"><img src="/'+a+'.webp" alt="" loading="lazy" decoding="async"><small>'+n+'</small><strong>'+t+'</strong><span>'+p+'</span><b aria-hidden="true">+</b></a>').join('')+'</div><div class="storeIn">'+employers()+'</div>';
 shop.querySelector('.storeIn').insertAdjacentHTML('afterbegin','<div class="storeLead"><h2>Aperture. <span>What will you learn next?</span></h2></div>'); shop.querySelector('.storeRail').insertAdjacentHTML('afterend',`<section class="storeIn lab"><h2>Inside the projects.</h2>
<div class="lineup">
<article><div></div><h3>Power after sunset</h3><p>Model a solar farm with four hours of battery storage. Can it cover the evening peak? Change the price of power and defend your recommendation.</p><details><summary>Explore energy companies</summary><p>Compare <a href="https://formenergy.com/">Form Energy</a> and <a href="https://www.basepowercompany.com/">Base Power</a> for storage. Research geothermal with <a href="https://fervoenergy.com/">Fervo Energy</a> and fusion with <a href="https://www.helionenergy.com/">Helion</a>. These are independent research examples.</p></details></article>
<article><div></div><h3>The whiteboard interview</h3><p>Sketch your system in five minutes. Then your interviewer cuts the budget in half. Redraw the plan and explain what you kept.</p></article>
<article><div></div><h3>Protecting the Center</h3><p>Build a dashboard for a learning center. Track enrollment, coaching capacity and retention. Decide when to open another class.</p><a href="https://protecting-the-center.netlify.app/">Explore the case study ↗</a></article></div>
<div class="nextLab"><h2>Take your project further.</h2><p>Practice algorithms for USACO, build an app for your district or explore college campuses. Pratik mentored a district-winning Congressional App Challenge team.</p><a href="https://usaco.org/">USACO ↗</a> <a href="https://www.congressionalappchallenge.us/students/">Congressional App Challenge ↗</a> <a href="/opportunities">Campus opportunity map ›</a></div>
<details><summary>Website standards · Accessibility, quality and security</summary><p>Technical references for this website. Aperture makes no certification claim.</p><dl>
<div><dt><a href="https://www.iso.org/standard/78176.html">ISO/IEC 25010:2023</a></dt><dd>Software product quality and reliability</dd></div>
<div><dt><a href="https://www.iso.org/standard/91029.html">ISO/IEC 40500:2025</a></dt><dd>Web accessibility under WCAG 2.2</dd></div>
<div><dt><a href="https://www.iso.org/standard/27001">ISO/IEC 27001:2022</a></dt><dd>Information security management systems</dd></div>
<div><dt><a href="https://www.iso.org/standard/72089.html">ISO/IEC/IEEE 29148:2018</a></dt><dd>Software requirements and acceptance criteria</dd></div>
<div><dt><a href="https://www.iso.org/standard/90219.html">ISO/IEC/IEEE 12207:2026</a></dt><dd>Software life cycle processes, from development to retirement</dd></div>
<div><dt><a href="https://www.iso.org/standard/79428.html">ISO/IEC/IEEE 29119-2:2021</a></dt><dd>Software testing processes in the 29119 series</dd></div>
<div><dt><a href="https://owasp.org/www-project-application-security-verification-standard/">OWASP ASVS 5.0.0</a></dt><dd>Web application security verification</dd></div>
<div><dt><a href="https://html.spec.whatwg.org/multipage/">WHATWG HTML Living Standard</a></dt><dd>Document structure, semantics and forms</dd></div>
<div><dt><a href="https://www.w3.org/standards/">W3C Web Standards</a></dt><dd>Browser interoperability and platform behavior</dd></div>
<div><dt><a href="https://www.rfc-editor.org/info/rfc9110/">RFC 9110</a></dt><dd>HTTP request and response semantics</dd></div>
<div><dt><a href="https://www.rfc-editor.org/info/rfc8446/">RFC 8446</a></dt><dd>Transport Layer Security (TLS) 1.3</dd></div>
<div><dt><a href="https://ecma-international.org/publications-and-standards/standards/ecma-262/">ECMA-262, 17th edition</a></dt><dd>ECMAScript 2026, the language standard for JavaScript</dd></div>
</dl></details></section>`);
 shop.querySelectorAll('.lineup article').forEach((a,i)=>i!==0&&a.insertAdjacentHTML('beforeend','<a class="walk" href="/guides?pathway='+['energy','interview','operations'][i]+'#pathways">Follow the pathway →</a>'));
const trio=document.createElement('div');trio.id='trio';
trio.innerHTML=`
<section class="feature" id="projectStore"><div><small>01　 Project Store</small><h2>What will you build?</h2><a class="pill" href="/guides">Explore projects</a></div>
<div class="picks"><a href="/guides?pathway=energy#pathways">Energy</a><a href="/guides?pathway=rover#pathways">Robotics</a><a href="/guides?project=engineering-city">Cities</a></div></section>
<section class="feature" id="decisionLab"><div><small>02　 Decision Lab</small><h2>Can you power a city overnight?</h2><button class="pill" id="runCity" aria-expanded="false" aria-controls="citySim">Run simulation</button></div>
<div class="dash"><button data-phase="0"><b>Plan</b>Check demand<svg viewBox="0 0 200 88" aria-hidden="true"><path d="M0 28H200M0 52H200M0 76H200" stroke="#555"/><polyline id="supplyLine" fill="none" stroke="#85e5bf" stroke-width="3"/><polyline id="needLine" fill="none" stroke="#ffe149" stroke-width="3"/></svg></button><button data-phase="1"><b>Test</b>Try storage<i></i></button><button data-phase="2"><b>Decide</b>Review AI advice<span id="powerScore"></span><progress max="6" value="0"></progress></button></div></section>
<div hidden id="citySim"><div><h3>Six hours after sunset</h3><p>Demand is 4, 5, 7, 6, 5 and 3 MW. The grid supplies 3 MW each hour. A full battery can add up to 4 MW. Assume no losses or recharging.</p><label>Battery capacity <output id="cap"></output><input type="range" min="0" max="16" value="8" id="battery"></label><p id="report" aria-live="polite"></p><div id="hourlyLoad"></div></div>
<div><h3>Would you trust this advice?</h3><p>Simulated AI suggestion — “An 8 MWh battery covers the night.” Test it before deciding. The city also wants 2 MWh left for emergencies.</p><button data-vote="0">Accept 8 MWh</button> <button data-vote="1">Revise the plan</button><p id="verdict" aria-live="polite"></p><a href="/guides?pathway=energy#pathways">Continue to Afterglow Grid →</a></div></div>
<section class="feature" id="schoolGood"><div><small>03　 School for Good</small><h2>Build for a cause.</h2><p>Clean water　·　Cancer support　·　Education</p><button class="pill" id="chooseGood" aria-expanded="false" aria-controls="causeList">Choose a cause</button></div><div class="goodArt"></div></section>
<div hidden id="causeList"><article><h3>Clean water</h3><p>Build a leak alert with sample sensor readings. Test whether a single faulty reading triggers a false alarm.</p><a href="/guides?project=track-1">Start the data lab →</a></article><article><h3>Cancer support</h3><p>Design a family resource directory using fictional examples. Keep names and health information private.</p><a href="https://projectnewworld.pages.dev/#challenges">Explore Kids Coding for Cancer ↗</a></article><article><h3>Education</h3><p>Prototype a homework help app. Ask a classmate to find a lesson without using a mouse.</p><a href="/guides?project=teams">Start the app launch guide →</a></article></div>`;
shop.querySelector('.shopOffer').after(trio);
const t=s=>trio.querySelector(s);
function model(){
 let c=Number(t('#battery').value),left=c,missing=0,hours=0;
 const demand=[4,5,7,6,5,3],served=demand.map(v=>{const used=Math.min(v-3,left,4);left-=used;missing+=v-3-used;if(used===v-3)hours++;return used+3});
 for(const [name,data] of [['needLine',demand],['supplyLine',served]])t('#'+name).setAttribute('points',data.map((v,i)=>[i*39+2,86-10*v].join(',')).join(' '));
 const load=t('#hourlyLoad');
 load.innerHTML='<p>Hourly power · megawatts</p><p>Green is delivered power. Stripes show the shortfall.</p>'+demand.map((mw,i)=>`<div style="display:grid;grid-template-columns:42px 1fr 72px;align-items:center;gap:10px;min-height:30px;font-size:14px;font-variant-numeric:tabular-nums"><span>H${i+1}</span><div aria-hidden="true" style="background:#ffffff20;border-radius:5px;overflow:hidden"><div style="width:${100*mw/7}%;background:repeating-linear-gradient(120deg,#ffcd51 0 4px,#9d702e 4px 6px)"><div style="width:${100*served[i]/mw}%;height:13px;background:#78e8bc"></div></div></div><span>${served[i]} / ${mw} MW</span></div>`).join('');
 t('#cap').textContent=c+' MWh';t('#powerScore').textContent=hours+' / 6 hours covered';t('progress').value=hours;
 t('#report').textContent=missing?missing+' MWh short. Try more storage.':left+' MWh left. '+(left>=2?'Reserve target met.':'Reserve below target.');
}
model();t('#battery').oninput=model;
function toggle(b,on){const panel=t('#'+b.getAttribute('aria-controls'));panel.hidden=!on;b.setAttribute('aria-expanded',String(on));b.textContent=on?'Close':b.id==='runCity'?'Run simulation':'Choose a cause';if(on)panel.scrollIntoView({block:'nearest'})}
for(const b of trio.querySelectorAll('.pill[aria-controls]'))b.onclick=()=>toggle(b,b.getAttribute('aria-expanded')!=='true');
trio.querySelectorAll('[data-phase]').forEach((b,i)=>b.onclick=()=>{toggle(t('#runCity'),true);const target=t(['#citySim h3','#battery','[data-vote]'][i]);if(!i)target.tabIndex=-1;target.focus()});
trio.querySelectorAll('[data-vote]').forEach((b,i)=>b.onclick=()=>t('#verdict').textContent=(i?'Correct. ':'Check the total. ')+'The city needs 30 MWh. The grid provides 18 MWh, leaving 12 MWh for storage to cover. With the reserve, choose at least 14 MWh.');
 shop.querySelector('.shopOffer').replaceWith($('#enroll'));
 $('#pl-current').before(shop);
 if(!document.getElementById('shop-route-css')){
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){routeCss();io.disconnect()}},{rootMargin:'800px'});
  [shop.querySelector('#trio'),shop.querySelector('.storeLead')].forEach(n=>n&&io.observe(n));
 }
 const rail=$('.storeRail');shop.querySelectorAll('.railHead button').forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(i?1:-1)*(rail.firstChild.offsetWidth+20),behavior:'smooth'}));
 const nav=$('.pl-nav'),old=nav.innerHTML;
 $('.pl-logo small').remove();
 function draw(){
 const key=new URLSearchParams(location.search).get('path'),p=list.find(l=>l[0]===key);
 el.classList.toggle('shopping',!p);shop.hidden=!!p;
 const currentPanel=$('#pl-current');if(currentPanel)currentPanel.hidden=!p;
 nav.innerHTML=p?'<a href="/">All programs</a>'+old:'<a href="/guides#pathways">Pathways</a><button data-scroll="schoolGood">Causes</button><button data-jump="pl-teacher">Meet your coach</button><a href="/pricing">Pricing</a>';
 el.querySelector('.pl-bar .pl-dark').hidden=!p;
 if(!p)return;
 routeCss();
 const hero=$('.pl-hero');if(!hero||hero.querySelector('.quickBook'))return;
 const row=document.createElement('div');row.className='quickBook';
 row.innerHTML='<a href="'+p[5]+'">'+p[6]+' ›</a> &nbsp; <a href="'+intro(p[1])+'">Ask about this program ›</a>'+(key==='management'?' &nbsp; <a href="'+ask('Request a project management session')+'">Request coaching ›</a>':'');
 const copy=hero.querySelector('.pl-copy'),line=copy.querySelector('.pl-eyebrow'),terms=copy.querySelector('.pl-terms');
 let headline=copy.querySelector('h1');
 if(!headline){const h2=copy.querySelector('h2');headline=document.createElement('h1');if(h2)h2.replaceWith(headline);}
 const details=document.createElement('section');details.className='neoDetails';
 const caption=document.createElement('h2');caption.textContent=line.textContent;
 details.append(caption,copy.querySelector('.pl-dek'));hero.after(details);
 headline.textContent=p[1];line.textContent=p[3];copy.prepend(headline,line);
 copy.querySelector('.pl-actions').after(terms);
 if(row.firstElementChild.href===copy.querySelector('.pl-primary').href){row.firstElementChild.remove();if(row.firstChild.nodeType===3)row.firstChild.remove()}
 copy.append(row);hero.querySelector('img').sizes='94vw';
 if(key==='internship'){hero.insertAdjacentHTML('afterend',employers());choose(hero.nextElementSibling,0)}
 if(key==='camps')hero.insertAdjacentHTML('afterend','<div class="saveNote">'+savings+'</div>');
 }
 el.addEventListener('click',e=>{const b=e.target.closest('[data-scroll]');if(b)$('#'+b.dataset.scroll).scrollIntoView();if(e.target.closest('[data-path]'))draw()});
 choose(shop.querySelector('.employ'),0);draw();window.addEventListener('popstate',draw);new MutationObserver(draw).observe($('#pl-current'),{childList:true});
}
function mount(){
 const r=location.pathname.replace(/\/+$/,'')||'/',app=$('#app')||$('main');
 if(r==='/contact'){
 const box=$('#camp-preferences');if(!box||$('#family'))return;
 box.insertAdjacentHTML('beforeend','<div id="family" class="saveNote">Two siblings? From $288 for two. <a>Request both by email ›</a><p>Use the email option for siblings. We confirm the discount before payment.</p></div>');
 const update=()=>$('#family a').href=ask('Sibling camp booking • two learners','Please confirm two places with the sibling discount.\n'+$('#camp-project').selectedOptions[0]?.text+'\n'+$('#camp-group').selectedOptions[0]?.text+' Pacific');
 document.addEventListener('change',update);update();return}
 if(!app||app.querySelector('.shopAddition')||location.hash)return;
 if(r==='/pricing'||r==='/coaching'||r==='/camps'||r==='/schedule'){
 const block=document.createElement('div');block.className='shopAddition';
 if(r==='/coaching'){block.innerHTML=employers();choose(block.firstChild,0)}
 else block.innerHTML=(r==='/pricing'?'<h2>Compare Aperture programs</h2>'+comparison:'')+'<div class="saveNote">'+savings+'</div>';
 app.prepend(block)
 }
}
mount();if(!el&&$('#app'))new MutationObserver(mount).observe($('#app'),{childList:true});
})();
