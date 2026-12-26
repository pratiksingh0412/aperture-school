const $=id=>document.getElementById(id),svg=$('screen').querySelector('svg');
const labs=[
 ['Scratch Arcade','lucent','Events','Clear the wall.','A jump must rise above 5 blocks and stay below 9.','Jump height',2,10,5,'Which height leaves space on both sides?',['5 blocks','7 blocks','9 blocks'],1,'Touching either boundary counts as a collision.','Design a second level. Ask a friend to predict the safe heights.'],
 ['Harbor Lights','library','Conditional logic','Keep the beacon on at dusk.','The lamp turns on below the threshold. It should light at 20 lux but stay off at 40.','Light threshold',10,60,15,'What happens at exactly the threshold?',['Lamp stays off','Lamp turns on','It flashes twice'],0,'Below is a strict comparison. Equality leaves the lamp off.','Ask a teammate to test a sensor reading exactly at the cutoff.'],
 ['Skyline Relay','courtside','Python loops','Land in the delivery zone.','Take six equal steps. Finish between 28 and 32 meters, including the edges.','Meters per step',1,9,3,'If you double the step count and keep the speed, distance…',['Stays the same','Halves','Doubles'],2,'Distance is the step count multiplied by the step length.','Take turns changing the speed and the number of steps.'],
 ['Rover Rescue','brickworks','Energy constraints','Get home on one battery.','You have 12 energy units for a round trip. The ridge costs 8 each way, the valley 5, the tunnel 7.','Route',0,2,0,'Why can the rover reach the beacon but still fail?',['The return trip also uses energy','Only the outward leg matters','The beacon always recharges it'],0,'Budget both legs. The valley leaves two units in reserve.','Share the route and ask your partner what happens on a smaller battery.'],
 ['Satellite Engineering','orbital-dawn','Data rates','Send the entire image.','Send 24 MB in a four-second window. Use the lowest whole number of MB per second that works.','MB per second',1,10,4,'How much data fits at 3 MB per second for four seconds?',['7 MB','12 MB','24 MB'],1,'Multiply the transmission rate by the duration.','Challenge a friend to find the lowest rate for a shorter window.'],
 ['AI & Computer Vision','atelier','Precision and recall','Catch both defects.','A toy detector assigns scores to four parts. Flag scores at or above the cutoff. Find both defects without a false alarm.','Score cutoff (%)',10,95,80,'What happens when a higher cutoff misses a defect?',['Recall stays fixed','Recall rises','Recall falls'],2,'Recall counts the actual defects found. Precision counts how many flags were correct.','Have a teammate explain which kind of error would cost more.']
];
const clubs=[
 ['Girls Who Code','Free clubs for grades 3–12. Explore a local or virtual group.','https://girlswhocode.com/programs/clubs-program'],
 ['Technovation','Work on a community problem with a team.','https://www.technovation.org/'],
 ['FIRST LEGO League','Explore team robotics and engineering challenges.','https://www.firstinspires.org/robotics/fll'],
 ['Congressional App Challenge','Check district participation and student rules.','https://www.congressionalappchallenge.us/students/'],
 ['NASA STEM','Explore space missions and student opportunities.','https://www.nasa.gov/learning-resources/stem-engagement-at-nasa/'],
 ['Scratch','Family guidance for sharing a game with other creators.','https://scratch.mit.edu/parents/']
];
const edges=window.learningGraph.paths, studio=window.apertureStudios, key=studio.key;
let i=0,scene,trial,python;
let log=studio.emptyLog(),savedRaw=null;
try{
 savedRaw=localStorage.getItem(key);
 log=studio.parseLog(savedRaw)||log;
}catch{}
const value=()=>+$('value').value;
const routes=['Ridge','Valley','Tunnel'];
const setting=(j,v)=>j===3?routes[v]:v;
function model(j,v){
 const result=studio.evaluate(j,v,null);
 return [result.meetsTarget,result.outcome,result.values,result.labels];
}
const passed=j=>log[j].some(r=>window.learningGraph.qualifies(j,r));
function persist(reset=false){
 try{
   const stored=localStorage.getItem(key);
   if(!reset&&(stored!==savedRaw||!studio.parseLog(stored))){
     $('notice').textContent='Saved history changed or uses another version. This practice is temporary. Download your record before leaving.';
     return false;
   }
   const raw=JSON.stringify(log);localStorage.setItem(key,raw);savedRaw=raw;return true}catch{$('notice').textContent='Storage unavailable. Download your practice record before leaving.'}
}
// Use the current snapshot, including changes committed before a queued
// storage event. A pending trial belongs to the exact local run, never to
// a matching setting from another student or a reset session.
function syncStudios(){
 let raw;
 try{raw=localStorage.getItem(key)}catch{return}
 if(raw===savedRaw)return;
 const fresh=studio.parseLog(raw);
 if(!fresh)return;
 savedRaw=raw;
 const changed=JSON.stringify(fresh[i])!==JSON.stringify(log[i]);
 log=fresh;
 if(changed){
   const pending=trial?.id&&log[i].find(r=>r.id===trial.id&&r.v===trial.v&&r.a===trial.a);
   if(pending)trial=pending;
   else{
     invalidate();$('manual').value='';
     $('feedback').textContent='Studio history changed. Run a test to continue.';
   }
   historyList();
 }
 progress();
}
window.addEventListener('storage',event=>{
 if(event.key===key||event.key===null)syncStudios();
 if(event.key===window.learningGraph.awardKey||event.key===null||event.key?.startsWith('aperture-passport:v1:'))progress();
});
window.addEventListener('pageshow',event=>{if(event.persisted){syncStudios();progress()}});
function progress(){
 window.learningGraph.campaign(window.learningGraph.routes[i],log);
 const jump=document.querySelector('header a[href^="/passport"]');
 if(jump){
   const course=window.learningGraph.routes[i];
   jump.href='/passport?course='+course;
   jump.textContent='Passport · '+window.aperturePassport.graph.result(course).passed+'/'+window.learningGraph.steps(course).length+' ↗';
 }
 $('progress').textContent=labs.filter((_,j)=>passed(j)).length+' of 6 challenges passed';
 [...$('chooser').children].forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.lastChild.textContent=(passed(j)?'✓ ':'')+labs[j][0]});
 $('mapJump').hidden=labs.every((_,j)=>passed(j));
 const next=edges.find(([a,b])=>a===i&&!passed(b))?.[1]??labs.findIndex((_,j)=>!passed(j)&&j!==i);
 if(labs.every((_,j)=>passed(j))){$('next').textContent='Play final rescue →';$('next').href='#rescue';return}
 $('next').textContent=next>=0?'Try '+labs[next][0]+' →':'See your Passport →';
 $('next').href=next>=0?'?lab='+next+'#chooser':'/passport?course='+window.learningGraph.routes[i];
}
function draw(){
 $('manual').hidden=true;const v=value(),t=+$('replay').querySelector('input').value;
 $('param').textContent=labs[i][5]+' · '+setting(i,v);
 $('value').setAttribute('aria-valuetext',String(setting(i,v)));
 const [ok,msg,nums,names]=model(i,v);
 const ran=trial&&trial.v===v;
 $('result').textContent=ran?(ok?'✓ Target met · ':'Try again · ')+msg:'Adjust the setting and run a test.';
 if(i===3){
   const p=1-Math.abs(1-t/50),x=35+p*330,y=110+[0,55,-55][v]*4*p*(1-p);
   const energy=nums[0]*t/100;
   $('readout').textContent=routes[v]+' · '+energy.toFixed(1)+' of 12 units used · '+(energy>12?'over budget':(12-energy).toFixed(1)+' left');
   svg.setAttribute('aria-label',$('readout').textContent);
   if(ran)$('result').textContent=msg+' · '+(nums[0]*t/100).toFixed(1)+' used at '+t+'%';
   svg.innerHTML='<path d="M35 110 Q200 '+[110,220,0][v]+' 365 110" stroke="#e5cc75" fill="none" stroke-width="4" stroke-dasharray="6 6"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="#ffda55"/><text fill="white" x="14" y="52">Base</text><text fill="white" x="325" y="52">Goal</text>';
   svg.innerHTML+='<rect x="24" y="181" width="352" height="9" fill="#637575"/><rect x="24" y="181" width="'+22*energy+'" height="9" fill="'+(energy>12?'#ff998a':'#91e4c1')+'"/><path d="M288 175v21" stroke="white" stroke-width="3"/>';
   scene?.(v,Math.round(p*100));return;
 }
 // Keep axes fixed across trials so a change always has the same visual weight.
 const mint='#8df0ca',gold='#ffdb6b',red='#ff998a',grey='#b9cdc9';
 const line=(x,y,X,Y,color=grey,dash='')=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+color+'" stroke-width="1.6" stroke-dasharray="'+dash+'"/>';
 const text=(x,y,str,c=grey,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="system-ui" font-size="14" text-anchor="'+anchor+'">'+str+'</text>';
 const dot=(x,y,c=mint)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/>';
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+c+'"/>';
 let art='',caption='',description='';
 const guide=(y,label,c)=>line(40,y,370,y,c,'5 4')+text(366,y-6,label,c,'end');
 if(i===0){
  const y=h=>174-h*14;
  art=box(40,y(9),330,56,'#275346')+guide(y(9),'Ceiling · 9',red)+guide(y(5),'Wall · 5',gold)+line(40,174,370,174)+box(199,y(5),12,70,gold);
  art+='<path d="M40 174 Q205 '+(174-28*v)+' 370 174" fill="none" stroke="white" stroke-width="3"/>'+dot(205,y(v),ok?mint:red)+text(178,y(v)-5,v,'white')+text(205,198,'Jump height in blocks');
  caption='Clear the yellow wall and stay below the ceiling.';
  description='Peak '+v+' blocks. Wall 5, ceiling 9.';
 }else if(i===1){
  const x=n=>32+n*5.5;
  art=box(32,86,330,18,'#53676a')+box(32,86,x(v)-32,18,gold)+line(x(v),50,x(v),128,'white')+text(x(v),40,v+' lx','white');
  for(const n of [20,40])art+=dot(x(n),95,n<v?gold:grey)+text(x(n),149,n+' lx · '+(n<v?'on':'off'),'white');
  art+=text(32,121,0,grey)+text(362,121,60,grey)+text(195,185,'Light level (lux)');
  caption='Yellow marks readings that switch the light on.';
  description='Cutoff '+v+' lux. '+msg;
 }else if(i===2||i===4){
  const max=i===2?60:40,goal=i===2?28:24,top=i===2?32:40;
  const x=k=>42+316*k/nums.length,y=n=>168-140*n/max;
  art=box(42,y(top),316,y(goal)-y(top),'#2c5548');
  for(let n=0;n<=max;n+=max/4)art+=text(33,y(n)+5,n,grey,'end')+line(42,y(n),358,y(n),'#4a6363');
  art+=line(42,y(goal),358,y(goal),gold,'5 4');
  nums.forEach((n,k)=>{art+=line(x(k),y(nums[k-1]||0),x(k+1),y(n),'white')+dot(x(k+1),y(n))+text(x(k+1),192,names[k])+text(x(k+1),y(n)-10,n,mint)});
  caption=i===2?'Meters by step · finish in the 28–32 m band.':'MB sent over time · reach 24 MB at exactly 4 seconds.';
  description=nums.map((n,k)=>names[k]+': '+n).join(', ');
 }else{
  const x=n=>34+n*3.3;
  for(let k=0;k<4;k++){
   const y=29+k*40;
   art+=box(34,y,330,13,'#486060')+box(34,y,3.3*nums[k],13,nums[k]>=v?gold:mint)+text(34,y-5,names[k]+' · '+nums[k]+'%',grey,'start')+text(365,y-5,nums[k]>=v?'Flag':'Pass','white','end');
  }
  art+=line(x(v),25,x(v),175,'white','4 3')+text(200,197,'Threshold · '+v+'%','white');
  caption='The dashed line is the cutoff. Yellow bars trigger a review.';
  description=names.map((n,k)=>n+' '+nums[k]+'%').join(', ');
 }
 svg.innerHTML=art;
 $('readout').textContent=caption;
 svg.setAttribute('aria-label',description);
}
function historyList(){
 const runs=log[i],host=$('history');
 host.replaceChildren();
 if(!runs.length){host.textContent='Run a test to start your comparison.';return}
 const bar=document.createElement('div');bar.className='trace';
 const detail=document.createElement('p');detail.className='runDetail';
 const last=runs.length-1;
 const show=k=>{
  const r=runs[k];
  detail.textContent='Run '+(k+1)+' · '+setting(i,r.v)+' → '+model(i,r.v)[1];
  [...bar.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===k));
 };
 runs.forEach((r,k)=>{
  const b=document.createElement('button'),ok=model(i,r.v)[0];
  b.type='button';b.setAttribute('aria-label','Restore run '+(k+1)+', '+setting(i,r.v)+', '+model(i,r.v)[1]);
  b.innerHTML='<span style="height:'+Math.max(8,75*(i===3?model(i,r.v)[2][0]/16:r.v/labs[i][7]))+'px;background:'+(ok?'#138060':'#c68124')+'"></span>'+(ok?'✓ ':'')+(k+1);
  b.onclick=()=>{$('value').value=r.v;invalidate();trial=r;draw();show(k);$('feedback').textContent='Restored. Run again to test a change.'};
  bar.append(b)
 });
 const label=document.createElement('small');label.textContent=(i===3?'Energy used':labs[i][5])+' by run · ✓ target met'+(runs.length===40?' · Last 40 runs, retaining one pass':'');
 host.append(label,bar,detail);show(last);bar.scrollLeft=bar.scrollWidth;
}
function invalidate(){
 $('seeEvidence').hidden=true;trial=null;$('feedback').textContent='';$('pyStatus').textContent='';
 [...$('answers').children].forEach(b=>b.disabled=true);draw()
}
function select(j,start){
 i=j;$('manual').hidden=true;const l=labs[i];$('title').textContent=l[0];$('skill').textContent=l[2].toUpperCase();$('task').textContent=l[3];$('brief').textContent=l[4];$('why').textContent=l[9];
 Object.assign($('value'),{min:l[6],max:l[7],value:start??log[i].slice(-1)[0]?.v??l[8]});
 $('python').hidden=i!==2;$('replay').hidden=i!==3;
 svg.style.display=i===3&&scene?'none':'block';if($('mesh')){$('mesh').hidden=i!==3;$('view').textContent='Use 2D'}
 $('pair').textContent=l[13];$('answers').replaceChildren();
 l[10].forEach((a,k)=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>{
   syncStudios();
   if(!trial||trial.a!==null)return;
   trial.a=k;const result=studio.evaluate(i,trial.v,k),correct=result.explained,ok=result.passed;
   $('feedback').textContent=(correct?ok?'Practice passed. ':'Good explanation. Meet the test target next. ':'Run another test and reconsider. ')+l[12];
   [...$('answers').children].forEach(x=>x.disabled=true);
   if(persist()){
     $('seeEvidence').href='/passport?course='+result.course+'#studio-evidence';
     $('seeEvidence').hidden=false;
   }
   progress();
 };$('answers').append(b)});
 const order=[5,0,3,2,4,1];$('clubs').replaceChildren();
 [...new Set([order[i],0,1,2,3,4,5])].forEach(k=>{const [name,body,href]=clubs[k],a=document.createElement('a'),b=document.createElement('strong');a.href=href;a.rel='noreferrer';b.textContent=name+' ↗';a.append(b,body);$('clubs').append(a)});
 invalidate();progress();historyList();
}
labs.forEach((l,j)=>{const b=document.createElement('button');b.innerHTML='<img alt="" src="/'+l[1]+'-small.webp"><span></span>';b.onclick=()=>{select(j);history.replaceState(null,'','?lab='+j)};$('chooser').append(b)});
$('value').oninput=invalidate;$('replay').querySelector('input').oninput=draw;
$('run').onclick=()=>{syncStudios();
 $('seeEvidence').hidden=true;trial={v:value(),a:null,contract:1,release:window.aperturePassport.release,id:Math.random().toString(36).slice(2)};
 log[i].push(trial);log[i]=studio.retain(i,log[i]);persist();progress();draw();historyList();$('feedback').textContent='Choose an explanation.';[...$('answers').children].forEach(b=>b.disabled=false)};
$('share').onclick=async()=>{
 $('manual').hidden=true;const url=location.origin+'/studios?lab='+i+'&setting='+value();
 try{if(navigator.share)await navigator.share({title:'Aperture · '+labs[i][0],url});else{await navigator.clipboard.writeText(url);$('notice').textContent='Challenge link copied. No names, scores or history included.'}}
 catch(e){if(e.name==='AbortError')return;$('manual').hidden=false;$('manual').value=url;$('manual').select()}
};
$('save').onclick=()=>{
 const a=document.createElement('a');a.download='Aperture-practice.json';
 const data=labs.map((l,j)=>({project:l[0],skill:l[2],passed:passed(j),practice:log[j].map(r=>({setting:setting(j,r.v),outcome:model(j,r.v)[1],answer:l[10][r.a]||null}))}));
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
};
$('reset').onclick=()=>{if(confirm('Clear all six studio histories and the rescue award on this browser?')){log=studio.emptyLog();$('manual').value='';try{localStorage.removeItem(window.learningGraph.awardKey)}catch{}persist(true);select(i)}};
const params=new URLSearchParams(location.search),id=Number(params.get('lab')),first=Number.isInteger(id)&&labs[id]?id:0,n=Number(params.get('setting'));
select(first,params.has('setting')&&Number.isInteger(n)&&n>=labs[first][6]&&n<=labs[first][7]?n:undefined);
// Load the larger runtimes only when the learner asks for them.
$('python').onclick=async()=>{
 const v=value(),out=$('pyStatus');out.textContent='Loading the local Python runtime…';$('python').disabled=true;
 try{
 const manifest=await (await fetch('/studio-python.json')).json(),boot={op:'boot'};
 for(const [key,[paths,digest]] of Object.entries(manifest)){
   const bytes=await Promise.all(paths.map(async p=>(await fetch('/'+p)).arrayBuffer()));
   const buf=await new Response(new Blob(bytes).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   if(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')!==digest)throw Error();
   boot[key]=buf;
 }
 const code='distance = 0\nfor step in range(6):\n    distance += '+v+'\nprint(distance)';
 const result=await new Promise((resolve,reject)=>{
   python=new Worker('/studio-worker.js',{type:'module'});let line='';
   const timer=setTimeout(reject,30000);python.onerror=reject;
   python.onmessage=({data:d})=>{
    if(d.op==='ready')python.postMessage({op:'run',mode:'python',code});
    if(d.op==='line')line=d.message;
    if(d.op==='error')reject();
    if(d.op==='result'){clearTimeout(timer);resolve(line)}
   };python.postMessage(boot)
 });
 if(i===2&&v===value()){out.style.whiteSpace='pre-wrap';out.textContent=code+'\nPython output · '+result+' m'}
 }catch{out.textContent='Python unavailable. Use Run test for the same calculation.'}
 finally{python?.terminate();$('python').disabled=false}
};
$('view').onclick=async()=>{
 if(scene){$('mesh').hidden=!$('mesh').hidden;svg.style.display=$('mesh').hidden?'block':'none';$('view').textContent=$('mesh').hidden?'View in 3D':'Use 2D';return}
 $('view').disabled=true;$('view').textContent='Loading…';
 try{
 const {create}=await import('./studio-rover.js');
 scene=await create($('screen'));$('view').textContent='Use 2D';select(i,value());
 }catch{$('view').textContent='Retry 3D';$('notice').textContent='3D unavailable. The 2D route still works.'}
 $('view').disabled=false
};
