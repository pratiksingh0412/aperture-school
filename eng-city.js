function mountCity(host) {
 'use strict';
 const count=60, tick=2, duration=8400;
 const defaults={policy:'adaptive', profile:'commute',minimumGreenSeconds:6,maxGreenSeconds:26,threshold:3,emptySwitch:true,sensorB:true};
 // A and B are one-way approaches. Each model step admits arrivals, reads the
 // detectors, chooses one signal state, then lets at most one car cross.
 function demand(name){
  const buckets=[0,0],initial=name==='reverse'?[2,5]:name==='pulse'?[3,3]:[5,2];
  let serial=0;
  return Array.from({length:count},(_,i)=>{
   const rates=name==='commute'?[62,14]:name==='reverse'?[14,62]:
     i<20?[20,35]:i<40?[36,112]:[68,4];
   return rates.map((rate,lane)=>{
    buckets[lane]+=rate;
    const arrivals=Math.floor(buckets[lane]/100)+(i===0?initial[lane]:0);
    buckets[lane]%=100;
    return Array.from({length:arrivals},()=>({id:serial++,time:i*tick}));
   })
  });
 }
 function simulate(params,arrivals){
  const queues=[[],[]],served=[0,0],delay=[0,0],peak=[0,0];
  let lane=0,age=0,changes=0,arrived=0,clearances=0,oldest=0;
  const frames=[];
  for(let i=0;i<count;i++){
   for(let k=0;k<2;k++){
    queues[k].push(...arrivals[i][k]);arrived+=arrivals[i][k].length;
    peak[k]=Math.max(peak[k],queues[k].length);
   }
   const actual=queues.map(a=>a.length),sensed=[actual[0],params.sensorB?actual[1]:0];
   const waiting=sensed[1-lane],open=sensed[lane],gap=waiting-open;
   let reason='keep';
   if(params.policy==='fixed'){
    if(age>=12)reason='timer';
   }else if(age>=params.maxGreenSeconds)reason='cap';
   else if(age>=params.minimumGreenSeconds){
    if(gap>=params.threshold)reason='gap';
    else if(params.emptySwitch&&open===0&&waiting>0)reason='empty';
   }
   const red=reason!=='keep',green=red?-1:lane,approach=lane;
   const start=queues.map(q=>q.slice()),seconds=i*tick,priorAge=age;
   let car=null;
   if(red){
    // One full step with both directions stopped before admitting the other lane.
    changes++;clearances+=tick;age=0;lane=1-lane;
   }else{
    car=queues[lane].shift()||null;
    if(car)served[lane]++;
    age+=tick;
   }
   const left=queues.map(q=>q.length);
   for(let k=0;k<2;k++){
    delay[k]+=left[k]*tick;
    if(left[k])oldest=Math.max(oldest,seconds+tick-queues[k][0].time);
   }
   const throughput=served[0]+served[1],waitingTotal=left[0]+left[1];
   const output={elapsedSeconds:seconds+tick,arrivals:arrived,throughput,waiting:waitingTotal,
    meanDelaySeconds:(delay[0]+delay[1])/arrived,queueSeconds:delay[0]+delay[1],
    longestWaitSeconds:oldest,served:served.slice(),queues:left,peak:peak.slice(),phaseChanges:changes,clearanceSeconds:clearances};
   frames.push({seconds,start,sensed,approach,reason,green,car,priorAge,gap,output});
  }
  return frames;
 }
 const names=['East','South'],reasons={timer:'Fixed timer expired',cap:'Green limit reached',gap:'Queue gap reached',empty:'Open road empty',keep:'Keep green'};
 const r1=v=>Math.round(v*10)/10,amount=v=>r1(v).toFixed(1),signed=v=>(r1(v)>0?'+':'')+r1(v);
 host.innerHTML='<section class="ct-console" aria-label="Smart city engineering experiment">'+
 '<div class="ct-head"><div><p class="ct-kicker">Traffic control lab</p><h2>Can the lights cut the wait?</h2></div>'+
 '<div class="ct-buttons"><button type="button" data-city="reset">Reset</button><button class="ct-primary" type="button" data-city="run">Run 120 s</button></div></div>'+
 '<div class="ct-desk"><div class="ct-visual"><canvas data-city="map" width="1440" height="810" role="img" aria-label="Model intersection. Eastbound traffic enters from the left. Southbound traffic enters from above."></canvas>'+
 '<div class="ct-seek"><label for="ct-replay">Replay</label><input type="range" id="ct-replay" data-city="replay" min="0" max="60" value="0" step="1"><output data-city="time" for="ct-replay">0 / 120 s</output></div></div>'+
 '<section class="ct-settings" aria-label="Controller settings">'+
 '<div class="ct-duo"><label>Controller<select data-city="policy"><option value="adaptive">Queue rule</option><option value="fixed">12 s timer</option></select></label>'+
 '<label>Traffic<select data-city="profile"><option value="commute">East rush</option><option value="reverse">South rush</option><option value="pulse">Arena exit</option></select></label></div>'+
 '<fieldset data-city="parameters"><legend>Green time</legend>'+
 '<label for="ct-gap">Queue lead <output data-city="gapText" for="ct-gap"></output></label><input id="ct-gap" data-city="gap" type="range" min="1" max="12" step="1">'+
 '<label for="ct-cap">Green limit <output data-city="capText" for="ct-cap"></output></label><input id="ct-cap" data-city="cap" type="range" min="12" max="40" step="2">'+
 '<label class="ct-box"><input type="checkbox" data-city="sensor">Disconnect sensor B</label></fieldset>'+
 '<p class="ct-note" data-city="rule"></p><div class="ct-signal"><span data-city="light"></span><b data-city="reason"></b></div></section></div>'+
 '<div class="ct-metrics" aria-label="Measured results">'+
 [['served','Cars through'],['wait','Mean wait'],['left','Still queued'],['worst','Longest wait']].map(([key,label])=>'<div><span>'+label+'</span><strong data-city="'+key+'"></strong><small data-city="'+key+'Diff"></small></div>').join('')+
 '</div><p data-city="summary" class="ct-summary" role="status"></p></section>'+
 '<section class="ct-lower"><div class="ct-schematic"><p class="ct-kicker">Logical circuit</p><h3>Read the queues and switch the lights</h3>'+
 '<div data-city="circuit"></div><p data-city="readout" class="ct-note"></p></div>'+
 '<div class="ct-editor"><p class="ct-kicker">Controller program</p><h3>Edit the timing rule</h3>'+
 '<label for="ct-code">Three commands for this simulator</label>'+
 '<textarea id="ct-code" data-city="code" rows="3" maxlength="80" autocapitalize="characters" spellcheck="false" aria-describedby="ct-help"></textarea>'+
 '<p id="ct-help" class="ct-note">MIN 4–10 and MAX 12–40 use even seconds. GAP 1–12 counts cars. EMPTY SWITCH changes lanes when the green lane clears and the other has a queue. EMPTY WAIT keeps the gap rule.</p>'+
 '<button type="button" data-city="apply">Apply and run</button><p data-city="error" role="status"></p></div></section>'+
 '<section class="ct-history"><div class="ct-head"><div><p class="ct-kicker">Matched comparison</p><h3>How many cars are still waiting?</h3></div>'+
 '<div class="ct-key"><span>Selected rule</span><span>12 s timer</span></div></div>'+
 '<div data-city="plot"></div><p class="ct-note">Same synthetic arrivals in both runs. Each green movement serves one car per 2 seconds. Changing direction costs 2 seconds with both lights red. Mean wait is accumulated queue time divided by all arrivals, including cars still waiting. Crossing time is excluded.</p>'+
 '<details><summary>Inspect the last six sensor readings</summary><div class="ct-table" data-city="rows"></div></details></section>';
 const ui=Object.fromEntries([...host.querySelectorAll('[data-city]')].map(el=>[el.dataset.city,el]));
 const say=(key,v)=>{const node=ui[key];if(node.textContent!==String(v))node.textContent=String(v)};
 let params,frames,baseline,level=0,status='ready',last=-1,handle=0,runStart=0,origin=0,lastPaint=0;
 const canvas=ui.map,g=canvas.getContext('2d'),back=document.createElement('canvas');
 back.width=canvas.width;back.height=canvas.height;
 const ctx=back.getContext('2d');
 ctx.scale(1.5,1.5);g.scale(1.5,1.5);
 const teal='#65ead7',gold='#ffd391',pink='#ff938c',paper='#f3f9ff',blue='#8dcfff',dark='#08142a',soft='#b7cbe1';
 const rect=(c,x,y,w,h,color,r=0,border=null,stroke=1)=>{
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=stroke;c.stroke()}
 };
 const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const line=(c,xy,col,w=2,dash=[])=>{
  c.beginPath();c.setLineDash(dash);xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])
 };
 const label=(c,x,y,s,size=28,color=paper,align='center',max=900)=>{
  c.fillStyle=color;c.font='bold '+size+'px "DM Sans",Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
 };
 const glow=(c,x,y,r,color)=>{
  const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');dot(c,x,y,r,f)
 };
 const slope=(c,x,y,w,h,colors)=>{
  const l=c.createLinearGradient(x,y,x+w,y+h);colors.forEach((k,i)=>l.addColorStop(i/(colors.length-1),k));return l
 };
 const cx=532,cy=292,stopA=cx-83,stopB=cy-83;

 function landscape(){
  const c=ctx;
  rect(c,0,0,960,540,slope(c,0,0,900,520,['#183957','#0d233f','#102542']));
  // A plan view of two one-way approaches. Everything except the live queues,
  // cars and output LEDs is painted once, including the street grid.
  for(const x of [0,602])for(const y of [0,362]){
   const w=x?387:494,h=y?213:259;
   rect(c,x-30,y-36,w,h,'#374b61',29,'#a3b1ba',3);
   rect(c,x-13,y-22,w-34,h-28,'#162e47',24,'#657382',2);
  }
  function tower(x,y,w,h,tint){
   rect(c,x+9,y+13,w,h,'#030e20b8',8);
   rect(c,x+3,y+5,w,h,slope(c,0,y,0,h,['#1d3e56','#132036']),7);
   rect(c,x,y,w,h,slope(c,x,y,w,h,['#456786','#203b57','#1c2e49']),7,'#6481a2',2);
   rect(c,x+8,y+8,w-16,h-16,'#152b46',5,'#526e83');
   for(let i=0;i<w-33;i+=15){
    rect(c,x+15+i,y+1,8,3,tint,1);
    rect(c,x+16+i,y+h-5,7,3,tint,1)
   }
   for(let i=0;i<Math.floor((w-16)/34);i++){
    const xx=x+16+i*34;
    rect(c,xx,y+14,25,h-32,'#273955',4,'#3b5570');
    for(let yy=y+23;yy<y+h-20;yy+=7)line(c,[[xx+4,yy],[xx+21,yy]],'#152a43',2)
   }
   for(const xx of [x+5,x+w-5])for(const yy of [y+5,y+h-5])dot(c,xx,yy,2,tint);
  }
  function tree(x,y,r=10){
   dot(c,x+5,y+5,r,'#03182d');dot(c,x,y,r,'#1b645d');dot(c,x-2,y-3,r*.78,'#287e70');dot(c,x-5,y-5,r*.36,'#4aa981')
  }
  tower(-20,84,164,97,blue);tower(159,87,101,96,gold);tower(350,-20,85,128,teal);
  tower(678,-34,130,128,gold);tower(815,2,158,95,blue);
  tower(96,393,152,154,gold);tower(-27,397,94,155,blue);
  tower(627,404,115,132,teal);tower(755,382,222,95,gold);
  for(let i=0;i<9;i++){tree(11+31*i,200,9+i%3);tree(682+31*i,198,9+i%2)}
  for(let i=0;i<6;i++){tree(16+45*i,372,11);tree(683+28*i,118,10)}
  for(let i=0;i<4;i++){tree(305+i*37,450,11);tree(303+i*37,491,9)}
  for(const [x,y] of [[303,112],[355,179],[894,144]]){
   dot(c,x,y,27,'#637994');dot(c,x,y,23,'#0b4e6a');dot(c,x,y,18,'#15688b');
   dot(c,x,y,7,'#90e2ee');glow(c,x,y,27,'#77dfff88')
  }
  for(let i=0;i<4;i++)line(c,[[827+i*36,397],[827+i*36,462]],'#977b55',3);
  rect(c,0,cy-60,960,120,'#121e31');rect(c,cx-60,0,120,540,'#121e31');
  for(const d of [-1,1]){
   line(c,[[0,cy+50*d],[cx-88,cy+50*d],[cx-50,cy+88*d]],'#4b657f',2);
   line(c,[[960,cy+50*d],[cx+88,cy+50*d],[cx+50,cy+88*d]],'#4b657f',2);
   for(const y of [0,540])line(c,[[cx+50*d,y],[cx+50*d,cy+(y?88:-88)]],'#4b657f',2);
  }
  for(let y of [-30,30]){
   line(c,[[0,cy+y],[cx-106,cy+y]],'#446078',2,[19,15]);
   line(c,[[cx+106,cy+y],[960,cy+y]],'#446078',2,[19,15]);
   line(c,[[cx+y,0],[cx+y,cy-106]],'#446078',2,[19,15]);
   line(c,[[cx+y,cy+106],[cx+y,540]],'#446078',2,[19,15]);
  }
  for(let x=0;x<8;x++){
   const off=-42+x*12;
   for(const sign of [-1,1]){
    rect(c,cx+56*sign-9,cy+off,18,6,'#768da1',1);
    rect(c,cx+off,cy+56*sign-9,6,18,'#768da1',1);
   }
  }
  line(c,[[stopA,cy-42],[stopA,cy+42]],paper,5);line(c,[[cx-42,stopB],[cx+42,stopB]],paper,5);
  for(const x of [699,821,921])line(c,[[x-10,cy-13],[x+2,cy],[x-10,cy+13]],'#536b83',5);
  for(const y of [436,514])line(c,[[cx-13,y-11],[cx,y+1],[cx+13,y-11]],'#536b83',5);
  for(const x of [32,131,229,697,802,916])for(const y of [226,359]){
   glow(c,x,y,28,'#ffbd5877');dot(c,x,y,3.5,gold)
  }
  for(const x of [465,599])for(const y of [31,112,412,513]){glow(c,x,y,24,'#81dbff77');dot(c,x,y,3,blue)}
  // Pavement sensor strips delineate the virtual detector zones.
  for(let j=0;j<3;j++){
   rect(c,stopA-63-55*j,cy-21,49,42,'#1d3845',5,'#236a71');
   rect(c,cx-21,stopB-63-55*j,42,49,'#1d3845',5,'#236a71');
  }
 }
 function vehicle(lane,id,x,active){
  const y=lane?cx:cy,color=[gold,teal,'#a5b8ff','#f2f2e7','#ff8f79','#62baf4'][id%6];
  g.save();g.translate(lane?y:x,lane?x:y);if(lane)g.rotate(Math.PI/2);
  if(active){g.fillStyle='#ffeeaf1a';g.beginPath();g.moveTo(16,-8);g.lineTo(67,-20);g.lineTo(67,20);g.lineTo(16,8);g.fill()}
  rect(g,-22,-12,47,28,'#030a18b8',6);
  for(const dx of [-15,12])for(const dy of [-14,10])rect(g,dx,dy,8,5,'#020c18',1);
  rect(g,-22,-12,45,24,color,7);
  rect(g,-14,-10,27,20,'#112a42',4);
  rect(g,-9,-9,15,18,color,3);
  line(g,[[9,-7],[11,0],[9,7]],'#507392',2);line(g,[[-15,-9],[-11,-9]],'#7999ad');
  for(const dr of [-8,8]){
   rect(g,19,dr-2,4,5,'#fffbc7',1);rect(g,-22,dr-2,3,5,'#e34f5d',1)
  }
  g.restore()
 }
 function led(x,y,lane,lit){
  const color=lit?teal:pink;
  glow(g,x,y,65,lit?'#4dffca44':'#ff84713d');
  rect(g,x-58,y-29,116,58,'#050e19',13,'#557792',2);
  label(g,x-38,y+1,lane?'B':'A',25,paper);
  for(const [dx,on,c] of [[-3,!lit,pink],[34,lit,teal]]){
   if(on)glow(g,x+dx,y,27,c+'9f');
   dot(g,x+dx,y,14,on?c:'#293852');
  }
  line(g,[[x-45,y+29],[x+40,y+29]],color,3)
 }
 function draw(){
  // A frozen frame shows the end of the last completed interval, before the next arrivals.
  const complete=level===count||(level>0&&status==='paused');
  const pos=Math.floor(level)-(complete?1:0),t=frames[pos],u=level-pos;
  g.drawImage(back,0,0,960,540);
  for(const k of [0,1]){
   const stop=k?stopB:stopA,departing=!!t.car&&t.green===k,left=t.start[k];
   for(let i=left.length-1;i>=0;i--){
    if(departing&&i===0)continue;
    const x=stop-32-i*55+(departing?55*u:0);
    if(x>-33)vehicle(k,left[i].id,x,false)
   }
   for(let i=Math.max(0,pos-3);i<=pos;i++){
    if(frames[i].green!==k||!frames[i].car)continue;
    const x=stop-32+199*(level-i);
    if(x<(k?585:1000))vehicle(k,frames[i].car.id,x,true)
   }
  }
  led(397,172,0,t.green===0);led(671,169,1,t.green===1);
  const A=complete?t.output.queues[0]:t.start[0].length,B=complete?t.output.queues[1]:t.start[1].length;
  for(const [x,name,number,col] of [[17,'A   EAST',A,teal],[617,'B   SOUTH',B,gold]]){
   rect(g,x,17,326,74,'#07142af5',16,'#44607d',2);
   label(g,x+20,54,name,32,col,'left');
   label(g,x+301,54,number+(number===1?' car':' cars'),31,paper,'right',121)
  }
  if(!params.sensorB){
   rect(g,615,97,318,42,'#532738',9);
   label(g,774,118,'B sensor offline',26,'#ffc9be')
  }
  const statusLabel=t.green===-1?'Both stop':t.green===0?'A flows east':'B flows south',color=t.green===-1?pink:teal;
  rect(g,18,444,407,76,'#07142af5',14,'#3c5979',2);dot(g,48,482,8,color);
  label(g,70,482,statusLabel,30,color,'left');label(g,397,482,Math.round(level*2)+' s',29,paper,'right');
  const off=Math.max(0,A-8)+Math.max(0,B-4);
  rect(g,625,456,308,55,'#07142af5',11,'#405a79');
  label(g,779,484,off?'+'+off+' upstream':'Two one-way roads',26,soft);
  return t
 }

 function zero(){
  const f=frames[0];
  return {elapsedSeconds:0,arrivals:f.start[0].length+f.start[1].length,throughput:0,waiting:f.start[0].length+f.start[1].length,meanDelaySeconds:0,queueSeconds:0,longestWaitSeconds:0,served:[0,0],queues:f.start.map(q=>q.length),peak:f.start.map(q=>q.length),phaseChanges:0,clearanceSeconds:0}
 }
 function measured(source=frames){return Math.floor(level)?source[Math.floor(level)-1].output:zero()}
 function circuit(f){
  const red= f.green===-1;
  const lines=(d,color,w=3)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linejoin="round" fill="none"/>';
  const text=(x,y,str,c=paper,size=22)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle" font-weight="680">'+str+'</text>';
  const chip=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="#102644" stroke="'+c+'" stroke-width="2"/>';
  let svg='<svg viewBox="0 0 654 260" role="img" aria-label="Detectors feed the timing rule. The rule drives a signal interlock, then two separate outputs.">'+
   lines('M128 57H158V94H192M128 199H158V162H192','#88b7de')+
   lines('M332 128H364M488 128H510V57H544M510 128V199H544','#88b7de')+
   lines('M263 42V72',gold)+text(263,30,'2 s clock',gold)+chip(192,73,140,111,teal)+
   text(262,104,params.policy==='fixed'?'Timer':'Gap')+
   text(262,144,params.policy==='fixed'?'12 s':signed(f.gap),teal,31)+
   chip(364,73,124,111,gold)+text(426,110,'Interlock',gold,21)+text(426,148,red?'STOP':f.green?'B only':'A only',red?pink:paper);
  for(let i=0;i<2;i++){
   const y=i?199:57,offline=i&&!params.sensorB,col=offline?pink:blue,enabled=f.green===i;
   svg+=chip(4,y-44,124,88,col)+text(66,y-10,i?'Sensor B':'Sensor A',col,21)+text(66,y+23,offline?'Off → 0':String(f.sensed[i]),paper,25);
   svg+=chip(544,y-44,106,88,enabled?teal:pink)+text(597,y-10,i?'B':'A')+text(597,y+22,enabled?'GO':'STOP',enabled?teal:pink,22);
  }
  ui.circuit.innerHTML=svg+'</svg>';
  const note=f.green<0?'All-red interval. The next lane opens after 2 seconds.':params.policy==='fixed'?'The timer ignores both sensors.':'Queue lead = waiting lane minus green lane. The controller reads '+f.sensed[0]+' on A and '+f.sensed[1]+' on B.';
  say('readout','At '+f.seconds+' s, before service. '+note+' The counters include upstream cars.');
 }
 function chart(){
  const k=Math.floor(level),a=[zero().waiting,...frames.slice(0,k).map(f=>f.output.waiting)],b=[zero().waiting,...baseline.slice(0,k).map(f=>f.output.waiting)];
  const upper=Math.ceil(Math.max(10,...a,...b)/10)*10;
  const small=host.clientWidth<560;
  const x=i=>44+732*i/count,y=v=>167-146*v/upper;
  let out='<svg viewBox="0 0 804 207" role="img" aria-label="Queue comparison after '+(k*tick)+' seconds. Selected '+a[k]+', fixed timer '+b[k]+'.">';
  for(let j=0;j<3;j++){
   const v=j*upper/2;
   out+='<path d="M44 '+y(v)+'H776" stroke="#344966" stroke-width="1"/><text x="32" y="'+(y(v)+6)+'" fill="'+soft+'" text-anchor="end" font-size="'+(small?25:16)+'">'+v+'</text>'
  }
  for(let i=0;i<=4;i+=(small?2:1))out+='<text x="'+x(15*i)+'" y="196" text-anchor="'+(i===4?'end':i===0?'start':'middle')+'" font-size="'+(small?25:17)+'" fill="'+soft+'">'+i*30+' s</text>';
  for(const [values,color,dash] of [[b,gold,'8 6'],[a,teal,'none']]){
   const pts=values.map((v,i)=>x(i).toFixed(1)+' '+y(v).toFixed(1));
   out+='<path d="M'+pts.join('L')+'" stroke="'+color+'" stroke-dasharray="'+dash+'" stroke-width="3.5" fill="none" stroke-linejoin="round"/>';
   out+='<circle cx="'+x(k)+'" cy="'+y(values[k])+'" r="5" fill="'+color+'"/>';
  }
  ui.plot.innerHTML=out+'</svg>';
  ui.rows.innerHTML='<table><thead><tr><th>Start</th><th>A</th><th>B</th><th>Light</th><th>Cars out</th><th>Queue left</th></tr></thead><tbody>'+
    frames.slice(Math.max(0,k-6),k).map(f=>'<tr><td>'+f.seconds+' s</td><td>'+f.sensed[0]+'</td><td>'+f.sensed[1]+'</td><td>'+(f.green<0?'Stop':f.green?'B':'A')+'</td><td>'+(f.car?1:0)+'</td><td>'+f.output.waiting+'</td></tr>').join('')+
    '</tbody></table>';
 }
 function render(force=false){
  const f=draw(),k=Math.floor(level);
  if(!force&&k===last)return;
  last=k;ui.replay.value=k;say('time',k*2+' / 120 s');
  const obs=measured(),ref=measured(baseline);
  const cells=[['served','throughput',''],['wait','meanDelaySeconds',' s'],['left','waiting',''],['worst','longestWaitSeconds',' s']];
  for(const [key,field,unit] of cells){
   const v=obs[field],delta=r1(v-ref[field]),good=key==='served'?delta>0:delta<0;
   say(key,(field==='meanDelaySeconds'?amount(v):v)+unit);
   say(key+'Diff',delta===0?'Same as timer':signed(delta)+unit+' vs timer');
   ui[key+'Diff'].className=delta===0?'':good?'ct-good':'ct-bad'
  }
  ui.map.setAttribute('aria-label','At '+obs.elapsedSeconds+' seconds, '+obs.throughput+' cars through and '+obs.waiting+' waiting. '+(f.green===-1?'Both stopped':names[f.green]+' green')+'.');
  say('light',f.green<0?'Both red':f.green?'B green':'A green');
  say('reason',f.green<0?reasons[f.reason]:(f.priorAge+' s on green'));
  ui.light.className=f.green<0?'ct-bad':'ct-good';
  circuit(f);chart();
 }
 function formatRule(){
  return 'MIN '+params.minimumGreenSeconds+' MAX '+params.maxGreenSeconds+'\nGAP '+params.threshold+'\nEMPTY '+(params.emptySwitch?'SWITCH':'WAIT')
 }
 function controls(){
  ui.policy.value=params.policy;ui.profile.value=params.profile;
  ui.gap.value=params.threshold;ui.cap.value=params.maxGreenSeconds;ui.sensor.checked=!params.sensorB;
  say('gapText',params.threshold+' car'+(params.threshold===1?'':'s'));say('capText',params.maxGreenSeconds+' s');
  ui.parameters.disabled=params.policy==='fixed';
  const line=params.policy==='fixed'?'Fixed program. Alternate every 12 green seconds, with 2 seconds of all red.':
   'After '+params.minimumGreenSeconds+' s, switch at a lead of '+params.threshold+(params.emptySwitch?' or when the open lane empties and another car waits.':'.')+' Switch by '+params.maxGreenSeconds+' s.';
  say('rule',line);if(ui.code.value!==formatRule())ui.code.value=formatRule();
  say('error','');ui.code.removeAttribute('aria-invalid')
 }
 function stop(){cancelAnimationFrame(handle);handle=0}
 function state(next){
  status=next;say('run',next==='running'?'Pause':next==='paused'?'Resume':next==='complete'?'Run again':'Run 120 s');
  if(next==='ready')say('summary','Run the same traffic through your controller and a 12 s timer. The replay takes about 8 seconds.');
  if(next==='running')say('summary','Running the same arrivals through both controllers. Pause to inspect any signal change.');
  if(next==='paused')say('summary','Replay paused. Move the slider to inspect a 2 s interval or resume the run.');
  if(next==='complete'){
   const m=measured(),base=measured(baseline);
   say('summary',m.arrivals+' arrivals in 120 s. Your run cleared '+m.throughput+' cars with '+amount(m.meanDelaySeconds)+' s mean wait. The fixed timer cleared '+base.throughput+' with '+amount(base.meanDelaySeconds)+' s mean wait. Compare both queues below.')
  }
 }
 function load(){
  stop();level=0;last=-1;
  const arrivals=demand(params.profile);
  frames=simulate(params,arrivals);baseline=simulate({...params,policy:'fixed',sensorB:true},arrivals);
  controls();state('ready');render(true)
 }
 function animate(now){
  if(status!=='running'||!host.isConnected){stop();return}
  level=Math.min(count,origin+Math.max(0,now-runStart)*count/duration);
  if(level>=count){
   stop();level=count;state('complete');render(true);return
  }
  if(now-lastPaint>=32||Math.floor(level)!==last){lastPaint=now;render()}
  handle=requestAnimationFrame(animate)
 }
 function play(from){
  stop();level=origin=from;lastPaint=runStart=performance.now();
  state('running');render(true);handle=requestAnimationFrame(animate)
 }
 function run(){play(0)}
 function reset(){params={...defaults};load()}
 function result(){
  const current=measured(),base=measured(baseline);
  const row=m=>({...m,meanDelaySeconds:r1(m.meanDelaySeconds)});
  const output={...row(current),baseline:row(base),difference:{throughput:current.throughput-base.throughput,meanDelaySeconds:r1(current.meanDelaySeconds-base.meanDelaySeconds),waiting:current.waiting-base.waiting}};
  const telemetry={columns:['startSeconds','sensorA','sensorB','green','carsThrough','queueA','queueB','reason'],
   rows:frames.slice(0,Math.floor(level)).map(f=>[f.seconds,...f.sensed,f.green<0?'none':f.green?'B':'A',f.car?1:0,...f.output.queues,f.reason])};
  return JSON.parse(JSON.stringify({status,inputs:{...params,program:params.policy==='fixed'?'FIXED 12':formatRule(),intervalSeconds:tick,windowSeconds:120},output,telemetry}))
 }
 ui.run.addEventListener('click',()=>{
  if(status==='running'){stop();level=Math.floor(level);state('paused');render(true)}
  else if(status==='paused')play(level);else run()
 });
 ui.reset.addEventListener('click',reset);
 ui.replay.addEventListener('input',()=>{stop();level=ui.replay.valueAsNumber;state(level===count?'complete':'paused');render(true)});
 for(const item of ['policy','profile','gap','cap','sensor'])ui[item].addEventListener('input',()=>{
  params={...params,policy:ui.policy.value,profile:ui.profile.value,threshold:ui.gap.valueAsNumber,maxGreenSeconds:ui.cap.valueAsNumber,sensorB:!ui.sensor.checked};
  if(params.policy==='fixed')params.sensorB=true;
  load()
 });
 ui.apply.addEventListener('click',()=>{
  const cmd=ui.code.value.trim().toUpperCase().match(/^MIN[ \t]+(4|6|8|10)[ \t]+MAX[ \t]+(1[2468]|[23][02468]|40)\s+GAP[ \t]+([1-9]|1[012])\s+EMPTY[ \t]+(SWITCH|WAIT)$/);
  if(!cmd){ui.code.setAttribute('aria-invalid','true');say('error','Rule unchanged. Use MIN 6 MAX 26, GAP 3 and EMPTY SWITCH on separate lines.');ui.code.focus();return}
  params={...params,policy:'adaptive',minimumGreenSeconds:+cmd[1],maxGreenSeconds:+cmd[2],threshold:+cmd[3],emptySwitch:cmd[4]==='SWITCH'};
  load();say('error','Program applied. Testing the same arrival sequence.');run();
  ui.run.scrollIntoView({block:'nearest'})
 });
 landscape();reset();
 return {run,reset,result}
}

