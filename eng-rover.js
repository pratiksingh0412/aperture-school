'use strict';
function mountRover(host){
 const cols=12, rows=8, base=60, beacon=35;
 const rocks=new Set([3,5,10,14,19,21,28,31,37,49,54,57,62,66,69,74,76,80,83,88,92,94]);
 const soft=new Set([8,9,16,27,29,30,33,34,39,42,44,46,53,56,58,64,65,70,78,79]);
 const dirs=[[1,0],[0,-1],[0,1],[-1,0]],names=['E','N','S','W'];
 const cost=tile=>soft.has(tile)?3:1;
 function neighbor(tile,direction,distance=1){
   const x=tile%cols+direction[0]*distance,y=Math.floor(tile/cols)+direction[1]*distance;
   return x<0||y<0||x>=cols||y>=rows?null:y*cols+x;
 }
 // The plan knows surface costs. It can see only rocks already mapped by four range sensors.
 function plan(start,goal,known,avoidDrag){
   const pending=[[0,start,[]]],visited=new Set();
   while(pending.length){
     pending.sort((a,b)=>a[0]-b[0]);
     const [effort,current,path]=pending.shift();
     if(current===goal)return path;
     if(visited.has(current))continue;
     visited.add(current);
     for(const dir of dirs){
       const tile=neighbor(current,dir);
       if(tile===null||known.has(tile)||visited.has(tile))continue;
       pending.push([effort+(avoidDrag?cost(tile):1),tile,[...path,tile]]);
     }
   }
   return [];
 }
 host.innerHTML=`<div class="rv-map">
   <div class="rv-banner"><span>01 &nbsp; / &nbsp; Meridian Basin</span><strong data-rv="leg">Find beacon</strong></div>
   <canvas width="1560" height="912" aria-label="Isometric terrain. Start at the teal base and collect the orange beacon." role="img"></canvas>
   <div class="rv-key"><span>◆ Base</span><span>◉ Beacon</span><span>▰ Loose sand · 3 units</span><span>▲ Mapped rock</span></div>
   <div class="rv-log" role="status" data-rv="log"></div>
   <section class="rv-tape" aria-label="Mission replay">
     <label>Mission replay · <output data-rv="stamp"></output>
       <input type="range" data-rv="time" min="0" max="0" step="1" value="0" aria-label="Replay event">
     </label>
     <div><select aria-label="Route" data-rv="tracks"><option value="0">Original</option><option value="1">Alternate</option></select>
       <button data-rv="branch">Branch here</button><button data-rv="share">Copy replay link</button></div>
     <details><summary>Decision history</summary><p data-rv="actions"></p></details>
     <label><input type="checkbox" data-rv="low"> Low power</label>
     <small>Reset or changing settings clears both routes. Links include mission settings and moves only. On shared devices, clear the clipboard and browser history after use.</small>
     <input data-rv="link" readonly hidden aria-label="Replay link"><p role="status" data-rv="notice"></p>
   </section>
  </div><div class="rv-panel">
    <div class="rv-tele"><div>Steps<strong data-rv="steps">0</strong></div><div>Charge<strong data-rv="charge">54</strong></div><div>Mapped<strong data-rv="known">0</strong></div></div>
    <div class="rv-scan"><span>Range sensors</span><div data-rv="scan"></div><small>Tiles to rock ▲ or edge ◫. A dash means clear.</small></div>
    <label>Route plan<select data-rv="mode"><option value="energy">Use less charge</option><option value="short">Take fewer steps</option></select></label>
    <label>Sensor range<select data-rv="range"><option value="1">1 tile</option><option value="3" selected>3 tiles</option><option value="6">6 tiles</option></select></label>
    <label>Battery<select data-rv="budget"><option>42</option><option selected>54</option><option>72</option></select></label>
    <div class="rv-play"><button data-rv="play">Run mission</button><button data-rv="step">Step</button><button data-rv="reset">Reset</button></div>
    <details><summary>Drive manually</summary>
      <p>Pause first. Each move uses the same sensors and battery. Follow the map compass.</p>
      <div class="rv-drive"><button data-dir="1">↗ N</button><button data-dir="0">↘ E</button><button data-dir="2">↙ S</button><button data-dir="3">↖ W</button></div>
    </details>
  </div>`;
 const el=name=>host.querySelector(`[data-rv="${name}"]`);
 const canvas=host.querySelector('canvas'),context=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let state,frame,begin,last,from,angle,ray,path,instant;
 const inputs=()=>({scan:Number(el('range').value),battery:Number(el('budget').value),avoidDrag:el('mode').value==='energy'});
 const finished=()=>['Returned','Low charge','No route'].includes(state.status);
 const readouts={};
 for(const name of ['charge','steps','known','log','leg','scan','play','step'])readouts[name]=el(name);
 const mapTile=k=>String.fromCharCode(65+k%cols)+(Math.floor(k/cols)+1);
 // The public replay is a bounded command tape. Never deserialize scene objects.
 const tapes=[''], slider=el('time'), tracks=el('tracks');
 let active=0,cursor=0,restoring=false;
 const symbols='ENSW',maxEvents=96;
 function summary(){
   slider.max=tapes[active].length;slider.value=cursor;
   el('stamp').textContent='Event '+cursor+' of '+slider.max+' · '+mapTile(state.position);
   el('branch').disabled=tapes.length===2||finished()||cursor===maxEvents;
   tracks.disabled=tapes.length===1;tracks.value=String(active);
   el('actions').textContent=Array.from(tapes[active],(c,i)=>
     (i===cursor-1?'▶ ':'')+(i+1)+' '+(c==='A'?'Auto':c)).join(' · ')||'No moves yet.';
   el('link').hidden=true;el('link').value='';
 }
 function cleared(){
   tapes.splice(0,tapes.length,'');active=cursor=0;
   el('notice').textContent='';
   if(location.hash.startsWith('#rv1=')&&location.protocol!=='file:'){
     try{history.replaceState(null,'',location.pathname+location.search)}catch{}
   }
 }
 function seek(n){
   halt();restoring=true;
   try{
     reset();cursor=0;
     for(const cmd of tapes[active].slice(0,n)){
       if(finished())throw Error('Extra command');
       state.status='Paused';advance(cmd==='A'?null:symbols.indexOf(cmd));cursor++;
     }
   }finally{restoring=false}
   from=state.position;panel();paint(1,0);summary();
 }
 function fork(){
   tapes.push(tapes[active].slice(0,cursor));active=1;seek(cursor);
   el('notice').textContent='Alternate route ready. Steer manually or resume.';
 }
 function record(cmd){
   if(restoring)return true;
   if(cursor<tapes[active].length){
     if(tapes[active][cursor]!==cmd){
       if(tapes.length===2){
         halt();state.status='Paused';state.message='Two routes already saved. Select a route and scrub to its end, or reset to start over.';panel();return false;
       }
       tapes.push(tapes[active].slice(0,cursor));active=1;
     }
   }else if(cursor>=maxEvents){
     halt();state.status='Paused';state.message='Replay full. Copy the link before resetting.';panel();return false;
   }
   if(cursor===tapes[active].length)tapes[active]+=cmd;
   cursor++;el('notice').textContent='';return true;
 }
 slider.oninput=()=>seek(+slider.value);
 tracks.onchange=()=>{active=+tracks.value;seek(tapes[active].length)};
 el('branch').onclick=fork;
 el('share').onclick=async()=>{
   if(state.status==='Driving')play();
   const url=new URL(location.href);url.search='';
   url.hash='rv1='+[el('mode').value,el('range').value,el('budget').value,active,cursor,...tapes].join('.');
   const field=el('link');field.value=url.href;field.hidden=false;
   const note=el('notice');
   if(url.protocol==='file:'){field.value=url.hash;note.textContent='Offline replay. Append this fragment to the same lab address.';return}
   try{await navigator.clipboard.writeText(url.href);note.textContent='Replay link copied. Anyone with it can view both routes.'}
   catch{field.focus();field.select();note.textContent='Copy the selected link. It includes both routes.'}
 };
 function restore(hash){
   if(!hash.startsWith('#rv1='))return;
   const match=hash.length<240&&/^#rv1=(energy|short)\.([136])\.(42|54|72)\.([01])\.(\d{1,2})\.([AENSW]{0,96})(?:\.([AENSW]{0,96}))?$/.exec(hash);
   const defaults=[el('mode').value,el('range').value,el('budget').value];
   try{
     if(!match)throw Error('Format');
     const [,policy,scan,budget,which,n,a,b]=match;
     tapes[0]=a;if(b!==undefined)tapes.push(b);
     if(!tapes[+which]&&tapes[+which]!==''||+n>tapes[+which].length)throw Error('Cursor');
     el('mode').value=policy;el('range').value=scan;el('budget').value=budget;
     for(active=0;active<tapes.length;active++)seek(tapes[active].length);
     active=+which;seek(+n);el('notice').textContent='Replay loaded. Use the timeline to explore.';
   }catch{
     [el('mode').value,el('range').value,el('budget').value]=defaults;reset();
     el('notice').textContent='Invalid replay. A fresh mission is ready.';
   }
 }
 function sense(){
   const {position,known,settings}=state;
   ray=dirs.map(dir=>{
     let pass=[];
     for(let i=1;i<=settings.scan;i++){
       const tile=neighbor(position,dir,i);
       if(tile===null)return {pass,edge:true,distance:i};
       pass.push(tile);
       if(rocks.has(tile)){
         known.add(tile);
         return {pass,rock:tile,distance:i};
       }
     }
     return {pass,distance:null};
   });
   path=plan(position,state.recovered?base:beacon,known,settings.avoidDrag);
 }
 function panel(){
   if(restoring)return;
   summary();
   const s=state,active=s.status==='Driving';
   readouts.charge.textContent=s.charge+' / '+s.settings.battery;
   readouts.steps.textContent=s.route.length-1;
   readouts.known.textContent=s.known.size+(s.known.size===1?' rock':' rocks');
   readouts.scan.innerHTML=ray.map((r,i)=>`<b title="${r.edge?'Boundary':r.rock!=null?'Rock':'Clear'}">${names[i]} <em>${r.distance??'—'}</em>${r.edge?' ◫':r.rock!=null?' ▲':''}</b>`).join('');
   readouts.play.textContent=active?'Pause':finished()?'Run again':s.route.length===1?'Run mission':'Resume';
   readouts.step.disabled=active||finished();
   for(const b of host.querySelectorAll('[data-dir]'))b.disabled=active||finished();
   readouts.leg.textContent=s.status==='Returned'?'Mission complete':finished()?s.status:s.recovered?'Return to base':'Collect beacon';
   readouts.log.textContent=s.message;
   canvas.setAttribute('aria-label',`Rover at ${mapTile(s.position)}. ${s.message} ${s.charge} units left. ${s.known.size} rocks mapped.`);
 }
 function halt(){cancelAnimationFrame(frame);frame=null}
 function reset(){
   halt();
   if(!restoring)cleared();
   const settings=inputs();
   state={status:'Ready',position:base,charge:settings.battery,known:new Set(),recovered:false,route:[base],manual:0,changes:0,settings,message:'Collect the beacon and return. Solid ground costs 1 unit per move.'};
   angle=0;from=base;
   sense();if(!restoring){panel();paint(1,0);}
 }
 function advance(manual=null){
   const s=state,auto=manual===null,target=auto?path[0]:neighbor(s.position,dirs[manual]);
   if(finished())return;
   if(!record(auto?"A":symbols[manual]))return;
   if(!auto&&(target===null||rocks.has(target))){
     s.message=`${names[manual]} blocked at ${mapTile(s.position)}. Choose a clear direction.`;
     panel();return;
   }
   from=s.position;
   if(target==null)s.status='No route';
   else if(cost(target)>s.charge)s.status='Low charge';
   if(finished()){
     s.message=s.status==='No route'?'No known route. The rover stopped.':'Battery too low for the next move. Try a different plan or sensor range.';
     panel();return;
   }
   angle=dirs.findIndex(d=>neighbor(from,d)===target);
   const prior=path.slice(1);
   s.charge-=cost(target);s.position=target;s.route.push(target);
   if(!auto)s.manual++;
   if(!s.recovered&&target===beacon){
     s.recovered=true;s.message='Beacon secured. Replanning the return with the updated rock map.';
   }else if(s.recovered&&target===base){
     s.status='Returned';s.message=`Beacon recovered in ${s.route.length-1} steps. ${s.charge} charge left. ${s.changes} route changes.`;
   }else{
     s.message=`${names[angle]} to ${mapTile(target)}. ${soft.has(target)?'Sand took 3 units.':'Solid ground took 1 unit.'}`;
   }
   sense();
   if(auto&&target!==beacon&&prior.some(k=>s.known.has(k))){
     s.changes++;s.message=`Rock detected from ${mapTile(target)}. Updated the route before moving.`;
   }
   panel();
 }
 function tick(time){
   if(!host.isConnected)return halt();
   if(begin===null)begin=time;
   if(time-begin>=237){
     if(finished()){paint(1,time);return halt()}
     begin=time;advance();
   }
   if(time-last>=(el("low").checked||reduced.matches?220:0)||instant){
     last=time;instant=false;
     paint(reduced.matches||el('low').checked?1:Math.min(1,(time-begin)/210),time);
   }
   if(state.status==='Driving'||finished())frame=requestAnimationFrame(tick);
 }
 function play(){
   if(state.status==='Driving'){
    halt();state.status='Paused';state.message=`Paused at ${mapTile(state.position)}. Step once, steer or resume.`;panel();paint(1,0);return;
   }
   if(finished())reset();
   halt();begin=null;last=0;instant=true;from=state.position;
   state.status='Driving';state.message='Scanning four directions before each move. The dotted line is the current plan.';
   panel();frame=requestAnimationFrame(tick);
 }
 function step(d=null){if(finished())return;halt();state.status='Paused';advance(d);paint(1,0)}
 el('play').onclick=play;
 el('reset').onclick=reset;
 el('step').onclick=()=>step();
 for(const b of host.querySelectorAll('[data-dir]'))b.onclick=()=>step(+b.dataset.dir);
 for(const name of ['mode','range','budget'])el(name).onchange=reset;
 function result(){
   const s=state;
   return {status:s.status,inputs:s.settings,output:{steps:s.route.length-1,remaining:s.charge,rocksMapped:s.known.size,recovered:s.recovered,returned:s.status==='Returned',replans:s.changes,manualSteps:s.manual},
    telemetry:{route:s.route.slice(),rockMap:Array.from(s.known),lastScan:Object.fromEntries(names.map((name,i)=>[name,ray[i].distance]))}};
 }
  // The terrain is static. Only sensors, estimated route and rover move.
 const ground=document.createElement('canvas');
 ground.width=canvas.width;ground.height=canvas.height;
 let g=ground.getContext('2d');
 function drawPath(points,stroke,weight=1,fill=null){
   g.beginPath();
   for(const [i,[x,y]] of points.entries())if(!i)g.moveTo(x,y);else g.lineTo(x,y);
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
 }
 function disk(x,y,rx,ry,color,edge=null,width=1){
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fillStyle=color;g.fill();
   if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke()}
 }
 function word(x,y,label,color='#a3bed7',size=12){
   g.fillStyle=color;g.textAlign='center';g.font=`600 ${size}px ui-monospace, monospace`;g.fillText(label,x,y)
 }
 function iso(x,y,z=0){return [319+(x-y)*35,49+(x+y)*19-z]}
 function point(t){return iso(t%cols,Math.floor(t/cols))}
 function cell(tile){
   const [x,y]=point(tile);
   return [[x,y-19],[x+35,y],[x,y+19],[x-35,y]];
 }
 function paintLand(){
   g.scale(2,2);
   const sky=g.createRadialGradient(380,145,0,420,210,460);
   sky.addColorStop(0,'#23434e');sky.addColorStop(.6,'#0c2337');sky.addColorStop(1,'#060f1e');
   g.fillStyle=sky;g.fillRect(0,0,780,456);
   let seed=923;
   const roll=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<45;i++){
     drawPath([[-440+i*50,0],[400+i*50,456]],'#87bfda13');
     drawPath([[i*50,0],[-840+i*50,456]],'#87bfda13');
   }
   const edge=[iso(-.5,-.5),iso(11.5,-.5),iso(11.5,7.5),iso(-.5,7.5)];
   drawPath(edge.map(([x,y])=>[x,y+25]),'#276684',1,'#020b17');
   for(let h=20;h>=0;h-=2)drawPath(edge.map(([x,y])=>[x,y+h]),h===16?'#6bd7cc':'#1c3544',2,h>=14?'#0d222e':h>=6?'#334b55':'#537078');
   for(let tile=0;tile<96;tile++){
     const [x,y]=point(tile),sand=soft.has(tile);
     const shade=sand?['#ab683b','#b37648','#c48454']:['#42616a','#486870','#415d66','#38545f'];
     drawPath(cell(tile),'#8abbb376',1,shade[Math.floor(roll()*shade.length)]);
     for(let i=0;i<22;i++){
       const u=roll()-.5,v=roll()-.5,px=x+32*(u-v),py=y+17*(u+v);
       disk(px,py,.7+roll()*1.7,.4+roll()*.5,i%2?'#0d23292c':'#ffe0ae42');
     }
     if(sand)for(let i=-1;i<=1;i++){
       const px=x+i*7,py=y+i*4;
       drawPath([[px-12,py+5],[px-1,py+1],[px+10,py-6]],'#ffdeadc7',1);
     }
   }
   for(const k of rocks){
     const [x,y]=point(k),h=11+roll()*14;
     disk(x+4,y+3,22,10,'#0a192998');
     const pts=[[x-21,y+1],[x-14,y-8],[x-3,y-h],[x+14,y-h*.62],[x+21,y+4],[x+4,y+12],[x-10,y+9]];
     const hub=[x-4,y-3];
     drawPath(pts,'#152941',1,'#1b2c44');
     const tones=['#98adbe','#bad0d4','#889aaa','#354060','#1c293e','#384660','#687a8d'];
     pts.forEach((p,i)=>drawPath([p,hub,pts[(i+1)%pts.length]],null,0,tones[i]));
     disk(x-20,y+7,3,2,'#1b2734');disk(x+18,y-4,4,2,'#485667');
   }
   for(let x=0;x<cols;x++)word(...iso(x,-.94),String.fromCharCode(65+x));
   for(let y=0;y<rows;y++)word(...iso(-1,y),String(y+1));
   const [x,y]=point(base);
   drawPath(cell(base),'#69ffe4',2,'#064850');
   disk(x,y,21,11,'#163646','#6affdd',2);
   word(x,y+4,'H','#84ffec',14);
   word(684,39,'N','#8cf5ea',15);word(684,93,'E');word(611,93,'S');word(611,39,'W');
   disk(648,62,33,25,'#0c1c2c','#72b3cf60');
   drawPath([[624,77],[672,47]],'#68ffdf',2);
   drawPath([[624,47],[672,77]],'#9ab6c5',1);
   drawPath([[672,47],[652,54],[660,64]],null,0,'#87fff1');
   word(75,380,'PLANNED','#d5edff',12);
   g.setLineDash([4,5]);drawPath([[38,389],[110,389]],'#d5edff',2);g.setLineDash([]);
   word(75,413,'TRAVELED','#66ffe9',12);drawPath([[38,422],[110,422]],'#66ffe9',3);
 }
 paintLand();
 g=context;
 g.scale(2,2);
 function drawRover(x,y){
   g.save();g.translate(x,y);
   disk(0,0,32,20,'#2ef5de37','#63f9e4',1.6);
   disk(4,1,26,12,'#0c2034b5');
   if(angle===1||angle===2)g.scale(-1,1);
   const sign=angle===0||angle===2?1:-1;
   const proj=(x,y,z)=>[(x-y)*.91,(x+y)*.47-z];
   const slab=(x,y,w,d,z,t,colors)=>{
     const corner=i=>proj(x+(i===1||i===2?w:0),y+(i>1?d:0),z);
     const top=[0,1,2,3].map(corner),low=top.map(([a,b])=>[a,b+t]);
     for(let i of [1,2])drawPath([top[i],top[i+1],low[i+1],low[i]],'#0c2028',.8,colors[i]);
     drawPath(top,'#142931',.6,colors[0]);
   };
   const wheel=(x,y)=>{
     const [a,b]=proj(x,y,6);
     disk(a,b,6.5,8,'#0d2029','#090e13',2);disk(a-2,b+1,5,6,'#111d2b','#46545d',1.1);
     disk(a-2,b+1,2.7,3.2,'#ffc272','#71452b');
   };
   for(const i of [-15,0,15])wheel(i,-10);
   slab(-17,-10,34,20,16,8,['#fdcf85','#d68533','#dba269']);
   slab(-16,-10,32,19,19,4,['#f4f9fc','#d4dfe6','#8098be']);
   slab(-8,-8,16,15,20,1,['#1f4153','#466b85','#446281']);
   for(let i=-5;i<=5;i+=5)drawPath([proj(i,-7,20.2),proj(i,6,20.2)],'#65cbff',.8);
   for(const i of [-15,0,15])wheel(i,12);
   const [mx,my]=proj(sign*11,0,18);
   drawPath([[mx,my],[mx,my-16]],'#101e29',5);
   drawPath([[mx-1,my],[mx-1,my-16]],'#e7eced',2);
   slab(sign*11-4,-6,8,12,38,7,['#ddeaff','#354863','#fc9f50']);
   if(sign===1)for(const y of [-3,3])disk(...proj(15,y,34),2,2,'#7dfcf5');
   if(state.recovered)disk(...proj(-sign*12,0,27),6,6,'#ffad42','#ffebad',2);
   g.restore();
 }
 function paint(f,time){
   g.drawImage(ground,0,0,780,456);
   const s=state,a=point(from),b=point(s.position);
   const k=f*f*(3-2*f),x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;
   const pulse=reduced.matches?0:Math.sin(time/210);
   if(!s.recovered){
     const [u,v]=point(beacon);
     disk(u,v,27+pulse*3,14+pulse,'#e77d2866','#ffdb9a',2);
     drawPath([[u,v],[u,v-27]],'#ffb957',4);
     disk(u,v-29,11,11,'#f87f36','#fff5bf',2);
     drawPath([[u-6,v-29],[u+6,v-29]],'#fff',3);drawPath([[u,v-35],[u,v-23]],'#fff',3);
   }
   for(const t of s.known){
     const [u,v]=point(t);
     drawPath([[u-5,v+4],[u,v-5],[u+5,v+4]],null,0,'#ff9782');
   }
   for(const r of ray)for(const t of r.pass)if(!rocks.has(t))drawPath(cell(t),'#87ffdc7d',1,'#44ffdb45');
   if(path.length&&!finished()){
     g.setLineDash([4,6]);drawPath([[x,y],...path.map(point)],'#fff5d9',2.5);g.setLineDash([]);
   }
   const taken=s.route.slice(0,-1).map(point);
   if(taken.length){
     drawPath([...taken,[x,y]],'#072e37',6);drawPath([...taken,[x,y]],'#6dfff0',3);
     for(const [u,v] of taken)disk(u,v,3,3,'#c1fff0');
   }
   // Deterministic dust trail. Avoid per-frame allocations on low-power devices.
   if(!reduced.matches&&!el('low').checked&&from!==s.position&&f<1){
     for(let i=0;i<9;i++){
       const drift=(f+i/9)%1;
       disk(x+(a[0]-b[0])*drift*.55+Math.sin(i*8)*5,y+(a[1]-b[1])*drift*.55-9*drift,2.5-drift,1.6-drift,'#efc68085');
     }
   }
   drawRover(x,y);
   word(657,396,'POSITION','#849eb9',12);
   word(657,423,mapTile(s.position),'#aefff4',25);
 }
 el('low').checked=reduced.matches||Boolean(navigator.connection&&navigator.connection.saveData);
 el('low').onchange=()=>paint(1,0);
 const initialHash=location.hash;
 if(initialHash.startsWith('#rv1='))restore(initialHash);else reset();
 return {run:()=>{reset();play()},result,reset};
}
