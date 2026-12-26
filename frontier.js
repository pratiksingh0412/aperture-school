(() => {
'use strict';
const $=id=>document.getElementById(id), text=(id,s)=>{$(id).textContent=s};
const gold='#ffd07e',mint='#73ecd0',red='#ff9d8e',blue='#7ebfff',white='#eef6ff',smoke='#adc8de',dark='#09172c';
const pi=Math.PI, sin=Math.sin,cos=Math.cos,rnd=x=>Math.round(x*10)/10;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,fill='none',stroke='none',w=1,more='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+more+'/>';
const dot=(x,y,r,fill,outline='none',w=1)=>'<circle cx="'+rnd(x)+'" cy="'+rnd(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+outline+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,color,r=5,s='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'" stroke="'+s+'"/>';
const label=(x,y,t,c=white,size=15,a='middle')=>'<text x="'+rnd(x)+'" y="'+rnd(y)+'" text-anchor="'+a+'" font-size="'+size+'" font-weight="700" fill="'+c+'">'+t+'</text>';
const pts=p=>p.map(([x,y])=>rnd(x)+','+rnd(y)).join(' ');
const poly=(p,c,s='none',w=1)=>path('M'+pts(p)+'Z',c,s,w);
const line=(p,c,w=1,dash='')=>path('M'+pts(p),'none',c,w,'stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"');
const glow=(x,y,r)=>dot(x,y,r,'url(#glow)');
function cube(x,y,w,d,h,top='#35618a',left='#193450',right='#112442',stroke='#78b3e4'){
 const a=[x-d,y-d*.47],b=[x+w-d,y-(w+d)*.47],c=[x+w,y-w*.47],e=[x,y];
 const up=([x,y])=>[x,y-h];
 return poly([a,e,up(e),up(a)],left,stroke,.65)+poly([e,c,up(c),up(e)],right,stroke,.65)+poly([a,b,c,e].map(up),top,stroke,.65);
}
function art(scene,alt){
 $('picture').innerHTML='<svg viewBox="0 0 500 318" role="img" xmlns="http://www.w3.org/2000/svg"><defs>'+
 '<linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0b1d3c"/><stop offset="1" stop-color="#533753"/></linearGradient>'+
 '<radialGradient id="glow"><stop stop-color="#ffbe59" stop-opacity=".65"/><stop offset="1" stop-color="#ffd156" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="night" x2="0" y2="1"><stop stop-color="#18395a"/><stop offset="1" stop-color="#08172e"/></linearGradient>'+
 '</defs>'+scene+'</svg>';
 $('picture').firstElementChild.setAttribute('aria-label',alt);
 text('caption',alt);
}
function dial(id,name,min,max,x,step=1){
 return '<label class="dial" for="'+id+'">'+name+'<output for="'+id+'" id="'+id+'Out"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+x+'" step="'+step+'">'
}
const read=(id,unit='')=>{
 const n=$(id).valueAsNumber;
 text(id+'Out',n+unit);$(id).setAttribute('aria-valuetext',n+unit);return n
};
const box=(id,title,checked=false)=>'<label class="option"><input id="'+id+'" type="checkbox" '+(checked?'checked':'')+'>'+title+'</label>';
const help=t=>'<p class="explain">'+t+'</p>';
const dims=(x,y,steps=1)=>Math.round(Math.hypot(x,y)*steps)/steps;
function jetson(){
 const signals=[97,92,83,56,75,88],types=['A','B','A','B','B','A'];
 $('inputs').innerHTML=box('guard','Hold parts below a confidence limit')+dial('limit','Confidence limit',50,99,50)+help('Sort A and B. A blurred signal at station 4 needs a person to check it. Let all five clear parts through.');
 function check(){
  const limit=read('limit','%'),guard=$('guard').checked;
  const actions=signals.map((n,i)=>guard&&n<limit?'Hold':types[i]);
  const wrong=actions.map((a,i)=>a!==(i===3?'Hold':types[i]));
  const extra=actions.filter((x,i)=>x==='Hold'&&i!==3).length;
  const pass=!wrong.some(Boolean);
  return {actions,limit,guard,pass,frames:6,metric:(5-extra)+' clear sorted · '+(actions[3]==='Hold'?'1 safe hold':'1 risky sort'),
   hint:wrong[3]?'Part 4 was sent to bin B on a blurry signal. Make the rover pause when confidence is low.':extra?extra+' clear part'+(extra>1?'s are':' is')+' waiting too. Compare the limit with the lowest clear score.':'Only part 4 waits for review. A higher limit can slow the line without catching another uncertain part.',
   proof:(guard?'Hold below '+limit+'%':'Always sort')+'. '+actions.map((x,i)=>'Part '+(i+1)+' · '+signals[i]+'% → '+x).join(', ')+'.'};
 }
 function draw(i,r){
  const x=46+81*i,brake=r.actions[i]==='Hold',light=brake?gold:mint;
  let s=rect(0,0,500,318,'url(#night)',0)+times(16,j=>line([[-330+j*64,230],[72+j*64,38]],'#264663',.9))+times(16,j=>line([[-270+j*64,38],[128+j*64,230]],'#254360',.9));
  s+=rect(0,116,500,97,'#101f34',0)+rect(0,128,500,67,'#35516a',0)+times(24,j=>line([[j*23,128],[j*23-27,195]],'#152c45',6))+line([[0,121],[500,121]],'#658fb0',3)+line([[0,202],[500,202]],'#7899b9',3);
  s+=times(6,j=>{
   const cx=46+81*j,u=types[j]==='A',ink=u?blue:gold;
   return cube(cx,186,32,32,22,u?'#477db7':'#be8538',u?'#1e476c':'#75501f',u?'#326ca3':'#865524',ink)+
    label(cx,140,j===3?'?':types[j],white,17)+label(cx,228,'#'+(j+1),j===i?white:smoke)+
    rect(cx-33,243,66,58,j===i?'#274766':'#0e2238',9,j===i?light:'#2c465f')+
    label(cx,265,signals[j]+'%',white,17)+label(cx,288,r.actions[j]==='Hold'?'Hold':'Bin '+r.actions[j],r.actions[j]==='Hold'?gold:mint,15)
  });
  s+=poly([[x-12,90],[x+12,90],[x+36,154],[x-36,154]],brake?'#ffd07e42':'#73ecd033')+line([[x-31,158],[x+31,158]],light,2);
  s+=rect(0,39,500,16,'#0f263b',0)+rect(0,43,500,3,'#557491',0)+rect(x-31,31,62,55,'#779abb',11,'#c1dbf2')+rect(x-25,36,50,42,dark,8)+dot(x,58,15,'#214969',light,2)+dot(x,58,9,'#050e19')+dot(x-3,55,4,white)+rect(x-16,85,32,6,light);
  art(s,'Station '+(i+1)+' · '+signals[i]+'% confidence. '+(brake?'Stop for human review.':'Route to bin '+types[i]+'.')+(i===3?' This part is unclear.':' This part is clear.'));
 }
 return {check,draw,step:'Part',start:3,delay:850};
}

function spatial(){
 $('inputs').innerHTML=box('anchor','Pin the label to the object')+dial('nudge','Horizontal adjustment',-36,36,15,3)+dial('height','Vertical adjustment',-24,24,-9,3)+help('Fit the white pin inside the mint target from both sides. A positive horizontal shift moves right. A positive vertical shift moves down.');
 const camera=n=>((n/20)-.5)*1.72;
 const center=n=>{const a=camera(n);return [250+sin(a)*133,92+sin(a)*17]};
 const marker=(n,r)=>{const [x,y]=center(r.anchor?n:0);return [x+r.x,y+r.y]};
 function check(){
  const r={anchor:$('anchor').checked,x:read('nudge',' px'),y:read('height',' px')};
  const errors=[0,20].map(i=>{const [x,y]=center(i),[u,v]=marker(i,r);return dims(x-u,y-v,10)});
  const pass=errors.every(e=>e<=6);
  return {...r,frames:21,pass,metric:'A '+errors[0]+' px · B '+errors[1]+' px',
    hint:!r.anchor?'A fixed screen position drifts when the camera moves. Try making the artifact the reference point.':!pass?'The label moves with the artifact. Reduce the leftover horizontal and vertical offsets together.':'The pin stays within six pixels at both viewpoints. A real headset would also need checks for tracking drift and occlusion.',
    proof:(r.anchor?'Object coordinates':'Screen coordinates')+'. Offset '+r.x+', '+r.y+' px. Errors in the 500 × 318 reference frame. Maximum '+Math.max(...errors)+' px.'};
 }
 function draw(n,r){
  const [x,y]=center(n),[mx,my]=marker(n,r),a=camera(n),drift=dims(mx-x,my-y,10),cx=x,cy=y+140;
  let s=rect(0,0,500,318,'url(#night)',0)+rect(0,166,500,152,'#112541',0)+times(14,i=>line([[i*65-220,318],[250+sin(a)*50+(i-6)*29,166]],'#233f5c'))+times(6,i=>line([[0,169+i*i*5],[500,169+i*i*5]],'#203b5b'));
  s+=times(6,i=>{const u=102*i-80+sin(a)*30;return rect(u,10,78,142,'#152c4c',34,'#36516b')+rect(u+6,17,66,134,'#253c5d',31)+rect(u+10,100,58,50,'#122440')+line([[u+39,20],[u+39,149]],'#42607e')});
  s+=poly([[cx-14,0],[cx+14,0],[cx+111,cy],[cx-111,cy]],'#fff0b012')+glow(cx,y+66,100);
  const project=([u,v,h])=>[cx+u*cos(a)-v*sin(a),cy+.38*(v*cos(a)+u*sin(a))-h];
  const box=(w,h,z)=>{
   let res='';
   const points=[[-w,w],[w,w],[w,-w],[-w,-w]];
   for(const j of [a<0?3:1,0]){
    const l=points[j],k=points[(j+1)%4];
    res+=poly([[...l,z],[...k,z],[...k,z+h],[...l,z+h]].map(project),j===0?'#385671':'#1d334f','#6a8bac',1);
   }
   return res+poly(points.map(pt=>project([...pt,z+h])),'#6889a8','#9bc3e2');
  };
  s+=box(52,40,0)+box(57,7,40);
  const body=[[0,53],[28,86],[21,125],[0,139],[-21,125],[-28,86]].map(([u,v])=>[cx+u,cy-v]);
  s+=poly(body,'#955823',gold,2);
  for(let j=0;j<6;j++)s+=poly([body[j],body[(j+1)%6],[cx+sin(a)*19,cy-100]],['#ce803a','#eca859','#ffe3a4','#ffcc75','#c68741','#714423'][j],gold,.65);
  s+=line([[mx,my-20],[mx,my]],white,2)+rect(mx-66,my-50,132,30,'#0a1427',8,white)+label(mx,my-30,'Solar crystal',white,16)+dot(x,y,11,'#08253388',mint,2)+dot(mx,my,4.5,white,dark,1);
  s+=rect(14,266,472,40,dark,10,'#294b69')+label(28,292,'View '+(n===0?'A':n===20?'B':n*5+'%'),smoke,16,'start')+label(470,292,drift+' px error',drift<=6?mint:gold,18,'end');
  art(s,'Label pin error '+drift+' px. '+(Math.abs(mx-x)<1?'Centered horizontally.':Math.abs(Math.round(mx-x))+' px '+(mx>x?'right':'left')+' of target.')+' '+(Math.abs(my-y)<1?'Centered vertically.':Math.abs(Math.round(my-y))+' px '+(my>y?'below':'above')+' target.'));
 }
 return {check,draw,start:0,step:'Camera',delay:110};
}
function twin(){
 const walls=new Set(['2,1','3,1','4,1','3,2','1,4','5,4']),move={U:[0,-1],L:[-1,0],D:[0,1],R:[1,0]};
 const next=([x,y],k)=>[x+move[k][0],y+move[k][1]];
 const valid=([x,y])=>x>=0&&x<7&&y>=0&&y<5&&!walls.has(x+','+y);
 const finished=([x,y])=>x===6&&y===2;
 function shortest(){
  const seen=new Set(['0,2']),queue=[[[0,2],0]];
  for(const [cell,d] of queue){
   if(finished(cell))return d;
   for(const k in move){const p=next(cell,k);if(valid(p)&&!seen.has(p.join(','))){seen.add(p.join(','));queue.push([p,d+1])}}
  }
 }
 const goal=shortest();
 let route='RRRRRR';
 $('inputs').innerHTML='<div id="move" role="group" aria-label="Edit route">'+['Left','Up','Down','Right'].map((name,i)=>'<button type="button" data-key="'+name[0]+'" aria-label="'+name+'">'+['←','↑','↓','→'][i]+'</button>').join('')+'</div>'+
 '<div class="row"><p id="route"></p><button id="undo" type="button">Undo</button><button id="clear" type="button">Clear</button></div>'+
 help('Clear the old plan. Move one square per arrow. Reach the dock in '+goal+' moves. One square takes 2 seconds.')+
 '<details><summary>Map coordinates</summary><p>Columns 1–7 run left to right, rows 1–5 run down. Start at 1,3. Dock at 7,3. Closure at 4,3. Stacks at 3,2 through 5,2 and at 2,5 and 6,5.</p></details>';
 function edit(key){
  if(key==='clear')route='';
  else if(key==='undo')route=route.slice(0,-1);
  else if(route.length<16)route+=key;
  update(true);
 }
 $('move').onclick=e=>{if(e.target.dataset.key)edit(e.target.dataset.key)};
 $('move').onkeydown=e=>{
  const k={ArrowLeft:'L',ArrowDown:'D',ArrowRight:'R',ArrowUp:'U'}[e.key];
  if(k){e.preventDefault();edit(k)}
 };
 $('clear').onclick=()=>edit('clear');$('undo').onclick=()=>edit('undo');
 function check(){
  const way=[[0,2]];
  let blocked=null;
  for(const k of route){
   const dest=next(way.at(-1),k);
   if(!valid(dest)){blocked=dest;break}
   way.push(dest);
  }
  const steps=way.length-1,arrived=!blocked&&finished(way.at(-1)),pass=arrived&&steps===goal;
  text('route',route||'No moves');
  const last=way.at(-1),stop=blocked?'Blocked at move '+(steps+1):arrived?'Docked':'At '+(last[0]+1)+','+(last[1]+1);
  return {route,way,blocked,pass,frames:way.length,metric:stop+' · '+steps*2+' s',
   hint:blocked?'The robot stops before the barrier. Undo through move '+(steps+1)+' or clear the plan. Take a free row around the closure.':
    !arrived?(steps>=16?'Undo or clear your 16 moves. ':'')+'Plan to reach column 7, row 3. Avoid the blocked lane and stacks.':
    pass?'A safe route in '+steps*2+' seconds. That is 4 seconds more than the direct trip before the closure.':'The dock is reachable. Remove extra steps to equal the shortest safe path of '+goal+' moves.',
   proof:'Original open route 12 s. Moves '+(route||'none')+'. Positions '+way.map(([x,y])=>'('+(x+1)+','+(y+1)+')').join(' → ')+'. Valid movements '+steps+'. Shortest open path '+goal+'.'};
 }
 function draw(n,r){
  const pos=([x,y])=>[88+53*x+14*(y-2),72+y*45],h=pos(r.way[n]);
  let s=rect(0,0,500,318,'url(#night)',0)+label(20,27,'PLAN VIEW  /  2 SEC PER CELL',smoke,13,'start')+label(480,27,(n*2)+' s',gold,18,'end');
  for(let y=0;y<5;y++)for(let x=0;x<7;x++){
   const [a,b]=pos([x,y]);
   s+=poly([[a-32,b-21],[a+18,b-21],[a+32,b+21],[a-18,b+21]],finished([x,y])?'#165b52':'#173450','#30536d');
   if(walls.has(x+','+y)){
    if(x===3&&y===2)s+=rect(a-20,b-17,40,34,'#723640',4,red)+label(a,b+6,'×',white,26);
    else s+=cube(a,b+16,19,19,21,'#ad8055','#875532','#593d2c',gold)+line([[a,b-23],[a,b-7]],'#f1bd7c',2);
   }
  }
  s+=line([[88,162],[406,162]],'#ff9d8e99',2,'5 8')+label(406,167,'D',white,17);
  if(r.way.length>1)s+=line(r.way.map(pos),mint,4);
  s+=r.way.map(p=>dot(...pos(p),4,white,dark)).join('');
  const [x,y]=h;
  s+=dot(x,y,18,'#0f223a',mint,2)+rect(x-12,y-10,24,20,'#309383',4)+rect(x-8,y-7,16,8,dark,3)+dot(x-4,y-3,2,white)+dot(x+4,y-3,2,white)+line([[x-7,y+6],[x+7,y+6]],mint,2);
  s+=label(18,299,'×  Closed',red,15,'start')+label(250,299,'D  Dock',mint)+label(480,299,'Gold  /  Stacks',gold,15,'end');
  const [cx,cy]=r.way[n];
  art(s,'Column '+(cx+1)+', row '+(cy+1)+' · '+n+' moves. '+(n===r.way.length-1&&r.blocked?'Next move blocked.':'The dotted line was the direct lane before closure.'));
 }
 return {check,draw,start:'end',step:'Move',delay:480};
}

function meshy(){
 $('inputs').innerHTML='<p class="prompt" id="prompt"></p><fieldset><legend>Choose the details</legend>'+
 box('roof','Peaked roof',true)+box('lens','Glowing lens',true)+box('rail','Gallery rail',true)+'</fieldset>'+
 dial('segments','Segments per ring',8,48,48,4)+help('Preserve all three details. Reduce the sides of each ring until the local model fits the budget.');
 const bronze=['#c8844a','#dc9e65','#eab679','#ffd88e','#b4713c'],steel=['#284665','#385879','#527797','#8fb0cc','#2f4a6a'],light=['#c48332','#e6a747','#ffc95a','#ffeb95','#d89431'];
 function check(){
  const sides=read('segments'),includes=['roof','lens','rail'].filter(k=>$(k).checked);
  const labels=includes.map(x=>({roof:'a peaked roof',lens:'a glowing lens',rail:'a gallery rail'})[x]);
  const prompt='Lighthouse lantern'+(labels.length?' with '+labels.join(', '):' base only')+'.';
  text('prompt','“'+prompt+'”');
  const triangles=[];
  function lathe(profile,palette,count=sides,dx=0,dz=0){
   const rings=profile.map(([r,h])=>Array.from({length:count},(_,i)=>[dx+r*cos(i*2*pi/count),h,dz+r*sin(i*2*pi/count)]));
   for(let k=0;k<rings.length-1;k++)for(let i=0;i<count;i++){
    const j=(i+1)%count,a=rings[k][i],b=rings[k][j],c=rings[k+1][j],d=rings[k+1][i];
    if(profile[k][0])triangles.push([[a,b,c],palette]);
    if(profile[k+1][0])triangles.push([[a,c,d],palette]);
   }
  }
  lathe([[0,0],[77,0],[70,59],[81,63],[82,69],[74,73],[0,73]],steel);
  lathe([[0,74],[41,74],[41,83],[35,88],[0,88]],bronze);
  if(includes.includes('lens'))lathe([[0,88],[28,88],[39,101],[40,123],[29,137],[0,137]],light);
  if(includes.includes('roof'))lathe([[0,137],[59,137],[59,141],[5,180],[0,186]],bronze);
  if(includes.includes('rail')){
   lathe([[71,105],[76,105],[76,110],[71,110],[71,105]],bronze);
   for(let j=0;j<8;j++)lathe([[2,73],[2,105]],bronze,5,73*cos(j*pi/4),73*sin(j*pi/4));
  }
  const count=triangles.length,pass=includes.length===3&&count<=1000;
  return {sides,includes,triangles,pass,frames:36,metric:count.toLocaleString('en-US')+' triangles · '+includes.length+'/3',
   hint:includes.length<3?'The count changed, but the design lost part of its identity. Restore each missing detail, then simplify the circular edges.':count>1000?'Over budget by '+(count-1000)+' triangles. Keep every detail and try fewer segments. Inspect the silhouette from several angles.':'The silhouette keeps all three features within budget. Compare the curved edges with the original. Would the difference matter from across the harbor?',
   proof:prompt+' '+sides+' sides per ring. '+count+' generated triangles in the local visualization. This is a procedural sketch, not a generated asset or CAD file.'};
 }
 function draw(n,r){
  const angle=n*pi/18,tilt=.31;
  function transform([x,y,z]){
   const u=x*cos(angle)-z*sin(angle),d=x*sin(angle)+z*cos(angle);
   return [250+1.25*u,267-1.25*(y*cos(tilt)-d*sin(tilt)),d*cos(tilt)+y*sin(tilt)];
  }
  const render=r.triangles.map(([vertices,palette])=>{
   const points=vertices.map(transform),depth=points.reduce((s,p)=>s+p[2],0)/3;
   const a=points[0],b=points[1],c=points[2];
   const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
   const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   const brightness=(.6*nx+.55*ny-.58*nz)/(Math.hypot(nx,ny,nz)||1);
   return {depth,points,fill:palette[Math.min(3,Math.max(0,Math.round((brightness+1)*1.6)))]};
  }).sort((a,b)=>a.depth-b.depth);
  let s=rect(0,0,500,318,'url(#sky)',0)+times(72,i=>dot((i*19+13)%500,(i*i*7)%168,i%3?.7:1.4,smoke))+dot(404,70,24,'#ffe9bf')+glow(404,70,51);
  s+=rect(0,187,500,131,'#182f50',0)+times(61,i=>line([[(i*37)%500,189+(i*11)%127],[(i*37)%500+5+i%25,189+(i*11)%127]],i%5?'#365577':'#906455',1.5));
  if(r.includes.includes('lens'))s+=glow(250,134,120)+poly([[250,131],[510,74],[510,153]],'#ffd65b29');
  s+=render.map(f=>poly(f.points,f.fill,'#13203765',.48)).join('');
  s+=label(15,25,'LOCAL MESH',smoke,14,'start')+label(483,25,n*10+'°',white,16,'end')+rect(12,262,107,36,dark,8)+label(65,285,r.sides+' sides',mint,16);
  art(s,'View '+(n*10)+'°. '+r.triangles.length+' triangles. '+r.includes.length+' of 3 signature details. The sketch follows your choices using geometry only.');
 }
 return {check,draw,start:0,step:'View',delay:160};
}
const projects={
 jetson:['Physical AI · NVIDIA Jetson concepts','When should a rover stop?','A line moves six parts through a scanner. Test the same signals twice. Can the rover sort every clear item and hold the uncertain one?','Sorting cell','Robotics testing','A good stop is a decision.','Which reading would you send to a person? Explain the cost of stopping too often and of sorting an uncertain part.',jetson],
 spatial:['Spatial computing · Object tracking','Keep a museum label in place.','A visitor walks around a solar crystal. Align the label pin within 6 pixels of its target in views A and B. Measurements use a 500 × 318 reference frame.','Museum gallery','Spatial design','Test both viewpoints.','Can one screenshot prove a label follows the object? Explain which reference point you chose and what you measured.',spatial],
 twin:['Digital twins · NVIDIA Isaac Sim concepts','Keep the dock in reach.','A warehouse closes one aisle. The old route took 12 seconds. Use this simplified model to find the shortest open route before changing a real robot.','Warehouse floor','Operations engineering','Measure the cost of a detour.','How much time did the closure add per trip? What could a moving forklift change about your plan?',twin],
 meshy:['Generative 3D · Meshy workflow concepts','Build a lighthouse in 1,000 triangles.','Shape a constrained design prompt. Reduce the mesh to 1,000 triangles or fewer without losing its peaked roof, glowing lens or gallery rail. This local sketch uses rules, no AI service.','Lantern model','Technical art','Protect the silhouette.','Which details make this shape recognizable? Explain one change that cuts the triangle count while keeping those details.',meshy]
};
const keys=new URLSearchParams(location.search).getAll('project');
const id=keys.length===1&&Object.hasOwn(projects,keys[0])?keys[0]:'jetson';
const [discipline,title,brief,sceneTitle,skill,lesson,reflection,init]=projects[id];
document.title=sceneTitle+' · Aperture Frontier labs';
for(const [k,v] of Object.entries({discipline,title,brief,sceneTitle,skill,lesson,reflection}))text(k,v);
document.querySelector('[data-id="'+id+'"]').setAttribute('aria-current','page');
$('lab').hidden=false;$('take').hidden=false;
$('passport').href='/passport?course='+id;
$('camp').href='/camps?project='+id;
let code,initial,current,previous,frame=0,timer=null,first,last,count=0;
function stop(){clearInterval(timer);timer=null;text('play','Play');$('play').setAttribute('aria-pressed','false')}
function show(n){
 frame=n;
 $('frame').value=n;
 const pos=id==='twin'?n+' / '+(current.frames-1):id==='spatial'?(n===0?'A':n===20?'B':n*5+'%'):id==='meshy'?n*10+'°':n+1+' / '+current.frames;
 text('position',code.step+' '+pos);
 $('frame').setAttribute('aria-valuetext',code.step+' '+pos);
 code.draw(n,current);
}
function update(follow=false){
 stop();
 current=code.check();
 if(!initial){initial=current;text('before',initial.metric)}
 text('after',current.metric);
 text('hint',current.hint);
 text('status','Preview');$('status').className='';
 $('frame').max=current.frames-1;
 $('frame').disabled=$('play').disabled=current.frames<2;
 if(follow)frame=code.start==='end'?current.frames-1:code.start;
 show(Math.min(frame,current.frames-1))
}
function test(){
 stop();
 const record={metric:current.metric,pass:current.pass,proof:current.proof,hint:current.hint};
 count++;
 if(!first)first=record;
 previous=last;last=record;
 text('status',record.pass?'Passed':'Retry');$('status').className=record.pass?'pass':'retry';
 text('hint',(record.pass?'Passed. ':'Try again. ')+record.hint);
 $('compare').hidden=false;
 text('evidence',(count===1?'First test · ':('Previous · '+previous.metric+'. Test '+count+' · '))+record.metric+'. '+record.proof);
 try{window.aperturePassport?.record(id,'sample',record.pass)}catch{/* Keep the test usable even if storage is unavailable. */}
}
$('frame').oninput=e=>{stop();show(e.target.valueAsNumber)};
$('play').onclick=()=>{
 if(timer!==null)return stop();
 if(frame===current.frames-1)show(0);
 text('play','Pause');$('play').setAttribute('aria-pressed','true');
 timer=setInterval(()=>{show(frame+1);if(frame===current.frames-1)stop()},code.delay)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
$('inputs').addEventListener('input',()=>update());
$('test').onclick=test;
$('reset').onclick=()=>{code=init();update(true);$('inputs').querySelector('input,button').focus()};
$('save').onclick=()=>{
 if(!last)return;
 const detail=(name,r)=>[name+' · '+(r.pass?'Passed':'Retry'),r.metric,r.proof,r.hint,''];
 const data=['Aperture School of Technology','Independent browser simulation · '+discipline,title,brief,'','Starting design · '+initial.metric,initial.proof,'',...detail('First test',first)];
 if(count>2)data.push(...detail('Previous test',previous));
 if(count>1)data.push(...detail('Test '+count,last));
 data.push(skill,reflection,'Simulated data. A practice record only.');
 const url=URL.createObjectURL(new Blob([data.join('\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Aperture-frontier-'+id+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
code=init();update(true);
})();
