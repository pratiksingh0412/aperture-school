'use strict';
(() => {
// Shared shell for the public browser games. All trial data lives on this page.
const $ = id => document.getElementById(id);
const canvas = $('model');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
ctx.setTransform(2,0,0,2,0,0);
const TAU = Math.PI * 2;
function path(points, color, width=0, closed=false) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
  if (closed || !width) ctx.closePath();
  if (width) {ctx.lineWidth=width; ctx.strokeStyle=color; ctx.stroke()}
  else {ctx.fillStyle=color; ctx.fill()}
}
function ellipse(x,y,rx,ry,color) {
  ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();
}
function round(x,y,w,h,r,fill,edge,line=1) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if (fill) {ctx.fillStyle=fill;ctx.fill()}
  if (edge) {ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}
}
function gradient(x,y,x2,y2,...colors) {
  const g = ctx.createLinearGradient(x,y,x2,y2);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
}
function glow(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  ellipse(x,y,r,r,g);
}
function random(seed) {
  let n=seed;
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
}
function text(value,x,y,size,color,weight=700) {
  ctx.font=weight+' '+size+'px system-ui, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
  ctx.fillText(value,x,y);
}
function celebrate(t,x,y) {
  const rand=random(19);
  ctx.save();
  ctx.globalAlpha=Math.max(0,1-t*t);
  for(let i=0;i<68;i++){
    const a=TAU*rand(), d=30+rand()*155;
    const u=x+Math.cos(a)*d*t, v=y+(Math.sin(a)*d-90)*t+130*t*t;
    ctx.save();ctx.translate(u,v);ctx.rotate(a+t*6);
    round(-4,-2,10,5,2,['#80ffdb','#ffd15c','#ff7958','#ffffff'][i%4]);
    ctx.restore();
  }
  ctx.restore();
}
let frame;
function stopAnimation() {cancelAnimationFrame(frame)}
function animate(ms, draw) {
  stopAnimation();
  if(motion.matches) {draw(1);return}
  const start=performance.now();
  const tick=now=>{
    const t=Math.min(1,Math.max(0,(now-start)/ms));
    draw(t);
    if(t<1)frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
}
const scores=[null,null,null];
const completed=new Set();
const levelButtons=[...document.querySelectorAll('[data-level]')];
let current=0, trials=0;
function announce(message, tone='') {
  $('status').textContent=message;
  $('message').dataset.tone=tone;
  $('next').hidden=tone!=='win';
}
function updateProgress(){
  $('progress').textContent='Level '+(current+1)+' of 3';
  extras?.refreshDaily();
  levelButtons.forEach((button,i)=>{
    const done=completed.has(i);
    button.setAttribute('aria-pressed',String(i===current));
    button.setAttribute('aria-label','Level '+(i+1)+', '+levels[i].name+(done?', complete':''));
    button.textContent=done?'✓':String(i+1);
    button.classList.toggle('done',done);
  });
  $('best').textContent=scores[current]===null?levels[current].limit:'Best · '+scores[current]+' '+unit;
}
function record(input,feedback,score=null){
  const pass=score!==null;
  if(pass){
    if(current!==3)completed.add(current);
    scores[current]=Math.min(scores[current]??Infinity,score);
    updateProgress();
    extras.win(input,score);
    $('next').textContent=current===3?'Back to levels →':completed.size===3?'Play again ↻':'Next level →';
  }
  const li=document.createElement('li'), detail=document.createElement('span');
  li.textContent=(current===3?'Daily challenge':'Level '+(current+1))+' · '+input;
  detail.textContent=feedback;
  li.append(detail);$('history').prepend(li);
  if($('history').children.length>40)$('history').lastElementChild.remove();
  $('history').start=++trials;
  $('count').textContent=String(trials);
  $('log-note').textContent='Your last 40 trials stay here until you leave this page.';
  $('print').disabled=false;
  announce((pass&&current!==3&&completed.size===3?'All three levels complete! ':'')+feedback,pass?'win':'warn');
}
function selectLevel(i) {
  stopAnimation();
  current=i;
  $('stage').textContent=levels[i].name;
  $('goal').textContent=levels[i].goal;
  updateProgress();
  reset();
}
function start() {
  extras=setupPlayExtras();
  $('reset').onclick=reset;
  $('print').onclick=()=>window.print();
  levelButtons.forEach((button,i)=>button.onclick=()=>{if(i!==current)selectLevel(i)});
  $('next').onclick=()=>{
    const target=current===3?0:[1,2].map(n=>(current+n)%3).find(i=>!completed.has(i))??0;
    if(current!==3&&completed.size===3)completed.clear();
    selectLevel(target);
    levelButtons[target].focus({preventScroll:true});
    $('levels').scrollIntoView({block:'nearest'});
  };
  selectLevel(0);
}

// Solvable challenges seeded by a civil date. Neither date nor score is sent to Aperture.
function flightDistance(blocks, stars) {
 const avoid=new Set(blocks), complete=(1<<stars.length)-1, seen=new Set([0]);
 const queue=[[0,0,0]];
 for(const [cell,bits,cost] of queue){
  if(cell===24&&bits===complete)return cost;
  for(const delta of [-5,1,5,-1]){
   const next=cell+delta;
   if(next<0||next>24||avoid.has(next)||Math.abs(cell%5-next%5)>1)continue;
   const star=stars.indexOf(next), mask=star<0?bits:bits|(1<<star), id=32*mask+next;
   if(!seen.has(id)){seen.add(id);queue.push([next,mask,cost+1])}
  }
 }
 return Infinity;
}
function buildDaily(mode,seed) {
 const r=random(seed^0xaf69f271),sample=list=>list[Math.floor(r()*list.length)];
 if(mode==='orbit'){
   for(let t=0;t<100;t++){
     const available=Array.from({length:23},(_,i)=>i+1),take=()=>available.splice(Math.floor(r()*available.length),1)[0];
     const blocks=Array.from({length:sample([4,5,6,7])},take),stars=Array.from({length:sample([2,3])},take);
     const par=flightDistance(blocks,stars);
     if(par>=10&&par<=18){
       const budget=par+2;
       return {name:'Daily flight',blocks,stars,budget,par,limit:budget+' moves',goal:'Collect '+stars.length+' gold signals and dock at E5. Can you match the shortest path of '+par+' moves?'};
     }
   }
   return {name:'Daily flight',blocks:[2,7,11,18],stars:[9],budget:14,par:12,limit:'14 moves',goal:'Collect the signal and dock at E5 in 14 moves or fewer.'};
 }
 // Choose a legal pair of offset rows as a witness, then start with a repeated seam.
 const size=sample([8,9,10,11,12]),max=sample([3,4,6]),rows=[];
 function pack(prefix,remaining,mask){
  if(!remaining){rows.push({line:prefix.join(' '),mask,n:prefix.length});return}
  if(prefix.length>=5)return;
  for(const n of [1,2,3,4,6]){
    if(n<=max&&n<=remaining)pack([...prefix,n],remaining-n,mask|(n<remaining?1<<(remaining-n):0));
  }
 }
 pack([],size,0);
 const left=sample(rows.filter(x=>x.n<=Math.ceil(size/max)+1&&rows.some(y=>!(x.mask&y.mask))));
 const right=sample(rows.filter(x=>!(x.mask&left.mask))), pieces=left.n+right.n;
 return {name:'Daily span',size,max,pieces,limit:size+' studs',initial:[left.line,left.line],goal:'Fill two '+size+'-stud rows. Stagger the joints with at most '+pieces+' pieces, each '+max+' studs or shorter.'};
}
function setupPlayExtras(){
 const mode=document.body.className,now=new Date();
 $('quick-lab').href=mode==='span'?'#bridge-lab':'#flight-lab';
 const date=(now.getFullYear()*10000)+(now.getMonth()+1)*100+now.getDate();
 const key='aperture.best.'+mode+'.v1',check=$('keep-score'),note=$('save-note'), daily=$('daily');
 const title=now.toLocaleDateString('en-US',{month:'short',day:'numeric'});
 daily.textContent='Daily challenge · '+title;
 levels.push(buildDaily(mode,date));scores.push(null);
 let dailyDone=false;
 function write(){
    if(!check.checked)return;
    try{
      localStorage.setItem(key,JSON.stringify({date,scores}));
      note.textContent='Only this game’s scores and challenge date are saved here. Uncheck to clear.';
    }catch(e){check.checked=false;note.textContent='This browser can’t save scores. You can still play.'}
 }
 try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(saved?.scores)&&saved.scores.length===4){
      for(const [i,v] of saved.scores.entries()){
        const floor=mode==='orbit'?levels[i].par:Math.ceil(2*levels[i].size/levels[i].max);
        const ceiling=mode==='orbit'?levels[i].budget:levels[i].pieces||16;
        if(Number.isInteger(v)&&v>=floor&&v<=ceiling&&(i!==3||saved.date===date))scores[i]=v;
      }
      check.checked=true;write();
   }
 }catch{}
 check.addEventListener('change',()=>{
   if(check.checked){write();return}
   try{localStorage.removeItem(key);note.textContent='Saved scores cleared. Your current round stays open.'}
   catch{note.textContent='Use your browser’s site settings to clear stored scores.'}
 });
 daily.onclick=()=>{
   if(current!==3)selectLevel(3);
   else selectLevel(0);
 };
 function refreshDaily(){
   daily.setAttribute('aria-pressed',String(current===3));
   daily.textContent=current===3?'Back to level 1':(dailyDone?'✓ ':'')+'Daily challenge · '+title;
   if(current===3)$('progress').textContent='Today · '+title;
 }
 function win(input,score){
   if(current===3)dailyDone=true;
   write();refreshDaily();
   const out=$('work-sample');out.hidden=false;
   $('proof-title').textContent=mode==='orbit'?'Design a new flight path.':'Design a longer crossing.';
   $('proof').textContent=(current===3?title:levels[current].name)+' · '+score+' '+unit+' · '+input;
   $('proof-desc').textContent=mode==='orbit'?'Where would you put another signal? Explain how you would test the shortest route.':'How would you keep two rows stable with one fewer piece? Try it and explain what happened.';
 }
 return {refreshDaily,win};
}
let extras;


const unit='moves';
const levels=[
  {name:'First contact', blocks:[2,7,11,18], stars:[9], budget:14, par:12,
   goal:'Collect the gold signal. Finish at the blue station in 14 moves or fewer.'},
  {name:'Twin beacons', blocks:[2,6,11,13,17], stars:[4,20], budget:18, par:16,
   goal:'Reach both signals at opposite corners, then dock in 18 moves or fewer.'},
  {name:'The long way home', blocks:[3,8,11,17,21], stars:[4,20,18], budget:20, par:20,
   goal:'Collect all three signals and dock in 20 moves. Every move counts.'}
].map(level=>({...level,limit:level.budget+' moves'}));
const moves={U:[-1,0,'↑','Up'],L:[0,-1,'←','Left'],D:[1,0,'↓','Down'],R:[0,1,'→','Right']};
$('editor').innerHTML=`
  <div class="line"><h2>Plot your route</h2><b id="used"></b></div>
  <p class="guide">Tap the next square or use the arrows. Run your flight when the route is ready.</p>
  <div class="directions" role="group" aria-label="Add a direction">
   ${['L','U','D','R'].map(d=>`<button data-dir="${d}" aria-label="${moves[d][3]}"><span aria-hidden="true">${moves[d][2]}</span></button>`).join('')}
  </div>
  <div class="plan"><code id="sequence" aria-label="Planned commands"></code><button id="undo" aria-label="Undo last move">Undo</button></div>`;
$('instructions').innerHTML=`<p>The white ship starts at A1. Each step travels one square. Collect every gold diamond in any order, then finish at the blue station in E5.</p>
  <p>Use the arrow keys, the direction buttons or the adjacent squares. Backspace removes the last move. A rock or a board edge stops the flight. Your plan stays editable after each run.</p>
  <p>Try to beat your best score with fewer moves. The trial log uses U, R, D and L for up, right, down and left.</p>`;
$('key').innerHTML='<span><i class="ship"></i>Ship</span><span><i class="star"></i>Signal</span><span><i class="rock"></i>Rock</span><span><i class="port"></i>Station</span>';
const pitch=92, boardX=130, boardY=35;
const center=i=>[boardX+pitch*(i%5+0.5),boardY+pitch*(Math.floor(i/5)+0.5)];
const tag=i=>'ABCDE'[Math.floor(i/5)]+(i%5+1);
const surface=document.createElement('canvas');
surface.width=canvas.width;surface.height=canvas.height;
const base=surface.getContext('2d');
const seq=[];
const dawn=new Image();dawn.src='/orbital-dawn.webp';
dawn.onload=()=>{background();draw(route())};
function rock(index){
  const rand=random(7*index);
  ctx.save();
  ctx.rotate(index*.9);
  const poly=Array.from({length:9},(_,i)=>{
    const a=i*TAU/9, radius=25+rand()*10;
    return [radius*Math.cos(a),radius*Math.sin(a)];
  });
  path(poly.map(([x,y])=>[x,y+5]),'#110f23');
  path(poly,gradient(-7,-28,16,30,'#fcad8a','#cc6673','#583965'));
  poly.forEach(([x,y],i)=>{
    const p=poly[(i+1)%9];
    path([[x,y],p,[3,-4]],['#fb907a','#db606d','#862d55','#5a3059','#ffc09e'][Math.floor(rand()*5)]+'8c');
  });
  for (const [x,y,r] of [[-8,-10,7],[11,4,5],[-11,12,3]]) {
    ellipse(x,y+1,r+1,r*.78,'#ffbea0');ellipse(x,y,r+1,r*.72,'#76314a');
  }
  for(let k=0;k<4;k++){
    const a=rand()*TAU;
    ellipse(36*Math.cos(a),36*Math.sin(a),rand()*2+1,rand()*2+1,'#ffb17f');
  }
  ctx.restore();
}
function diamond() {
  glow(0,0,43,'#f9a1238a');
  path([[0,-29],[22,0],[0,29],[-22,0]],'#ed8c22');
  path([[0,-29],[0,0],[-22,0]],'#fff7b0');
  path([[0,-29],[22,0],[0,0]],'#ffda3f');
  path([[0,28],[-22,0],[0,0]],'#ffbb37');
  path([[0,-14],[9,0],[0,14],[-9,0]],'#fff7c6');
}
function station() {
  glow(0,0,45,'#076aff');
  ellipse(0,2,32,32,'#0b3671');
  ellipse(0,0,29,29,'#7fe8ff');ellipse(0,0,23,23,'#1666de');
  ellipse(0,0,17,17,'#081840');
  for(let i=0;i<8;i++){
    ctx.rotate(Math.PI/4);
    round(-4,-34,8,12,2,i%2?'#f1fbff':'#96bdff');
  }
  text('✦',0,1,25,'#a4fbff');
}
function ship(angle) {
  ctx.save();ctx.rotate(angle);
  glow(1,20,32,'#398effa8');
  path([[-8,18],[0,40],[8,18]],'#5bffff');
  path([[-5,19],[0,32],[5,19]],'#fff');
  path([[0,-17],[-26,23],[0,15],[26,23]],'#3184ee');
  path([[0,-10],[-24,16],[0,7],[24,16]],'#67d5ff');
  ctx.beginPath();ctx.moveTo(0,-34);ctx.bezierCurveTo(14,-20,16,3,10,19);ctx.lineTo(-10,19);
  ctx.bezierCurveTo(-16,3,-14,-20,0,-34);
  ctx.fillStyle=gradient(-12,0,14,0,'#96b0d8','#fff','#d0ecff');ctx.fill();
  path([[-8,-20],[0,-34],[8,-20]],'#ff7444');
  ellipse(0,-6,8,9,'#1f3b82');ellipse(-1,-8,5,6,'#23cdf4');
  ellipse(-3,-10,2,2,'#ebffff');
  round(-10,17,20,4,2,'#7991b2');ctx.restore();
}
function background(){
  const stage=levels[current], rand=random(739);
  if(dawn.complete&&dawn.naturalWidth){ctx.drawImage(dawn,0,0,720,530)}else{
  ctx.fillStyle=gradient(0,0,680,530,'#110e36','#1c2551','#130c2c');
  ctx.fillRect(0,0,720,530);
  glow(638,168,283,'#6349d6ab');glow(11,399,312,'#167f9788');
  for(let i=0;i<550;i++){
    const x=rand()*720,y=rand()*530,r=rand()**3*1.75+.3;
    ellipse(x,y,r,r,'rgba(221,238,255,'+(.25+rand()*.7)+')');
    if(i%63===0){round(x-6,y-.5,12,1,1,'white');round(x-.5,y-6,1,12,1,'white')}
  }
  ctx.save();ctx.translate(669,96);ctx.rotate(-.4);
  ellipse(0,0,123,23,'#e5eaff5e');ellipse(0,0,114,17,'#574aa2');
  ellipse(0,0,65,65,gradient(-24,-61,16,62,'#f8d2c1','#b97ccc','#624caa','#202453'));
  ctx.beginPath();ctx.ellipse(0,0,119,21,0,0,Math.PI);
  ctx.strokeStyle='#ffe2b6a3';ctx.lineWidth=8;ctx.stroke();ctx.restore();
  glow(-38,534,227,'#00c6f4bf');
  ellipse(-31,553,159,159,'#8ffffe');
  ellipse(-35,559,160,160,gradient(-110,382,36,521,'#cafcff','#208bd8','#263b8c','#101932'));
  }
  round(boardX-5,boardY-5,470,470,19,'#030a1ebb','#ffdc9345');
  round(boardX-10,boardY-10,480,480,23,null,'#f5d2963b',1.4);
  for(let i=0;i<5;i++){
    text(i+1,center(i)[0],16,16,'#c1d4fb');
    text('ABCDE'[i],111,center(i*5)[1],16,'#c1d4fb');
  }
  for(let index=0;index<25;index++){
    ctx.save();ctx.translate(...center(index));
    const obstacle=stage.blocks.includes(index);
    round(-42,-40,84,84,13,'#03091d', '#517bb051');
    round(-42,-43,84,84,13,obstacle?gradient(-38,-41,36,40,'#462439','#1a1930'):gradient(-38,-42,38,42,'#263952e8','#0e1d3aea'),obstacle?'#da707455':'#89bcff4d',1.4);
    round(-34,-42,68,1.2,1,obstacle?'#fbcd9a5a':'#c9e3ff44');
    if(obstacle)rock(index);
    else if(index===24)station();
    else if(stage.stars.includes(index))diamond();
    else ellipse(0,0,3,3,'#5c749c');
    ctx.restore();
  }
  base.drawImage(canvas,0,0);
}

function route(){
  const cells=[0], stage=levels[current];
  for(const d of seq){
    const last=cells.at(-1), row=Math.floor(last/5)+moves[d][0], col=last%5+moves[d][1], cell=row*5+col;
    if(row<0 || col<0 || row>4 || col>4 || stage.blocks.includes(cell))
      return {cells,block:cells.length};
    cells.push(cell);
  }
  return {cells,block:0};
}
function draw({cells,block},progress=null,win=false){
  ctx.drawImage(surface,0,0,720,530);
  const full=cells.length-1, last=cells[full], plan=progress===null;
  const steps=plan?0:Math.min(1,progress/.8)*full, index=Math.floor(steps);
  const points=cells.map(center);
  ctx.lineCap='round';ctx.lineJoin='round';
  if(full){
    ctx.setLineDash([6,11]);path(points,'#7affe0e0',5);ctx.setLineDash([]);
    points.forEach(([x,y],j)=>{if(j>0)ellipse(x,y,5,5,'#9bffea')});
    if(plan)round(points.at(-1)[0]-38,points.at(-1)[1]-38,76,76,11,null,block?'#ffa082':'#79ffe5',4);
  }
  const [x0,y0]=points[index], [x1,y1]=points[index+1]||points[index];
  const x=x0+(x1-x0)*(steps-index), y=y0+(y1-y0)*(steps-index);
  if(!plan&&full)path([...points.slice(0,index+1),[x,y]],'#92ffe8',5);
  if(!plan){
    for(const id of levels[current].stars){
      if(cells.indexOf(id)<0||cells.indexOf(id)>index)continue;
      const [a,b]=center(id);
      ellipse(a,b,18,18,'#7affe0');text('✓',a,b+1,23,'#0c2937');
    }
  }
  const d=plan||!full?'U':seq[Math.min(index,full-1)];
  if(!plan&&full&&progress<.8){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let k=1;k<=24;k++){
      const step=steps-k*.018;if(step<0)break;
      const j=Math.floor(step),u=step-j;
      const px=points[j][0]*(1-u)+points[j+1][0]*u,py=points[j][1]*(1-u)+points[j+1][1]*u;
      ctx.globalAlpha=(1-k/25)*.55;ellipse(px+Math.sin(k*8)*k/4,py+Math.cos(k*5)*k/4,4-k/8,4-k/8,k%2?'#ffe3ae':'#75c9fa');
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(x,y);ship(({U:0,R:1,D:2,L:-1})[d]*Math.PI/2);ctx.restore();
  if(block&&progress>=.8)text('×',x+24,y-24,36,'#ff977c');
  if(win && progress>.8)celebrate((progress-.8)*5,...center(last));
}
function update(message){
  stopAnimation();
  const stage=levels[current], result=route(), endpoint=result.cells.at(-1);
  draw(result);
  $('field').setAttribute('role','group');
  canvas.setAttribute('aria-label','Five by five grid, rows A to E from top to bottom, columns 1 to 5 from left to right. Ship starts at A1. Signals '+stage.stars.map(tag).join(', ')+'. Rocks '+stage.blocks.map(tag).join(', ')+'. Station E5. Planned stop '+tag(endpoint)+'.');
  $('used').textContent=seq.length+' / '+stage.budget;
  $('sequence').textContent=seq.length?seq.map(d=>moves[d][2]).join(' '):'Your moves appear here';
  $('sequence').setAttribute('aria-label',seq.length?seq.map(d=>moves[d][3]).join(', '):'No moves yet');
  $('sequence').classList.toggle('ready',seq.length>0);
  $('run').disabled=$('undo').disabled=!seq.length;
  const count=stage.stars.filter(i=>result.cells.includes(i)).length;
  const hint=result.block?'Blocked on move '+result.block+'. Undo to change course.':
    'Planned stop '+tag(endpoint)+' · '+count+'/'+stage.stars.length+' signals'+(endpoint===24&&count===stage.stars.length?'. Run to dock.':'.');
  announce(message||hint, result.block?'warn':'');
}
function add(d){
  if(seq.length>=levels[current].budget)return announce('Move limit reached. Run your flight or undo a move.','warn');
  seq.push(d);update();
}
function undo(){
  if(seq.length){seq.pop();update()}
}
function reset(){
  seq.length=0;background();
  const stage=levels[current];
  update('Start at A1. Collect '+stage.stars.map(tag).join(', ')+' and dock at E5. Avoid the rocks.');
}
document.querySelectorAll('[data-dir]').forEach(el=>el.onclick=()=>add(el.dataset.dir));
$('undo').onclick=undo;
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest('input,select,textarea,[contenteditable],.flight-lab,.game-extra,.extras'))return;
  const dir={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];
  if(dir){e.preventDefault();add(dir)}
  if(e.key==='Backspace'&&seq.length){e.preventDefault();undo()}
});
canvas.addEventListener('click',e=>{
  const {x,y,width,height}=canvas.getBoundingClientRect();
  const row=Math.floor(((e.clientY-y)*530/height-boardY)/pitch),col=Math.floor(((e.clientX-x)*720/width-boardX)/pitch);
  if(row<0||col<0||row>=5||col>=5)return;
  const {cells,block}=route();
  if(block)return announce('Undo the blocked move before picking another square.','warn');
  const last=cells.at(-1);
  const dir=Object.keys(moves).find(d=>row===Math.floor(last/5)+moves[d][0] && col===last%5+moves[d][1]);
  if(dir) add(dir);
  else announce('Choose a square next to '+tag(last)+'. Move one square at a time.');
});
$('run').onclick=()=>{
  const result=route(), {cells,block}=result, end=cells.at(-1);
  const stage=levels[current], missed=stage.stars.filter(i=>!cells.includes(i));
  const won=!block && end===24 && !missed.length;
  const feedback=block?'Blocked on move '+block+' after '+tag(end)+'. Undo to change course.':
    missed.length?'Still need '+missed.map(tag).join(', ')+'. Route through the gold signals before docking.':
    end!==24?'Signals collected. Extend your route from '+tag(end)+' to E5.':
    'Delivered in '+seq.length+' moves. '+(stage.par===seq.length?'Shortest possible flight!':'Try to save '+(seq.length-stage.par)+' moves.');
  record(seq.join(''),feedback,won?seq.length:null);
  animate(470+Math.min(1800,cells.length*110),t=>draw(result,t,won));
};
start();
// Fixed public starters contain no recipient data and leave the player in control.
if(location.hash==='#south'||location.hash==='#east'){
  const south=location.hash==='#south';
  for(const d of (south?'DDD':'RR'))add(d);
  if(south)announce('Three steps south. You’re at D1. Can you get the gold signal at B5?');
  else announce('A rock blocks A3. Undo the last move and try a different route.','warn');
}

})();

;(() => {
'use strict';
// Distances in km, time in seconds. Source constants at JPL Astro Parameters and Planetary Physical Parameters.
const flightModel=(()=>{
  const R=6371.0084,mu=398600.435507,distance=R+400;
  const circular=Math.sqrt(mu/distance),escape=circular*Math.SQRT2;
  const periodAt=a=>2*Math.PI*Math.sqrt(a**3/mu);
  const gravity=(x,y)=>{
    const f=-mu/Math.hypot(x,y)**3;
    return [x*f,y*f];
  };
  function predict(speed,angle) {
    if(!Number.isFinite(speed)||!Number.isFinite(angle)||speed<6||speed>12||Math.abs(angle)>30)throw new RangeError('Outside the flight lab');
    const theta=angle*Math.PI/180;
    let x=0,y=-distance,u=speed*Math.cos(theta),v=-speed*Math.sin(theta),t=0;
    const energy=speed*speed/2-mu/distance,h=distance*u,e=Math.sqrt(Math.max(0,1+2*energy*h*h/(mu*mu)));
    const perigee=h*h/(mu*(1+e))-R,unbound=energy>=-1e-10,a=unbound?Infinity:-mu/(2*energy);
    const apogee=unbound?Infinity:a*(1+e)-R,period=unbound?Infinity:periodAt(a);
    const impact=perigee<=0&&(!unbound||angle<0);
    const stable=!unbound&&perigee>=250-1e-6&&apogee<=600+1e-6;
    const kind=impact?'return':unbound?'escape':stable?'hold':'ellipse';
    const predictedDuration=Math.min(period,14400);
    const trace=[{x,y,u,v,t,alt:400}];
    // Velocity Verlet. Finish the last step at the period, and bisect the last ground crossing.
    let [ax,ay]=gravity(x,y);
    while(t+1e-7<predictedDuration){
      let dt=Math.min(5,predictedDuration-t);
      const pos=d=>[x+d*(u+.5*d*ax),y+d*(v+.5*d*ay)];
      let [xx,yy]=pos(dt);
      const hit=Math.hypot(xx,yy)<=R;
      if(hit){
        let l=0,r=dt;
        for(let k=0;k<25;k++){
          const m=(l+r)/2;
          if(Math.hypot(...pos(m))>R)l=m;else r=m;
        }
        dt=r;[xx,yy]=pos(dt);
      }
      const [nx,ny]=gravity(xx,yy);
      u+=(ax+nx)*dt*.5;v+=(ay+ny)*dt*.5;
      x=xx;y=yy;ax=nx;ay=ny;t+=dt;
      const alt=Math.max(0,Math.hypot(x,y)-R);
      trace.push({x,y,u,v,t,alt});
      if(hit||alt>3*R)break;
    }
    return {speed,angle,perigee,apogee,period,kind,energy,trace};
  }
  return {R,mu,circular,escape,predict};
})();



// Gravity challenge is independent of the pathfinding puzzle. It never requests location or telemetry.
;(()=>{
  const extras=document.querySelector('body.orbit main#lab > .extras');
  if(!extras||document.getElementById('flight-lab'))return;
  const lab=document.createElement('section');
  lab.id='flight-lab';lab.className='flight-lab';lab.setAttribute('aria-labelledby','fl-title');
  lab.innerHTML=`
    <div class="fl-lede">
      <div><span>Satellite physics</span><h2 id="fl-title">Can you stay in orbit?</h2></div>
      <p>Release a satellite 400 km above Earth. Keep its entire orbit between 250 and 600 km. A small change in speed can send it thousands of kilometres away.</p>
    </div>
    <div class="fl-grid">
      <div class="fl-view">
        <canvas id="fl-canvas" width="1440" height="960" role="img" aria-label="Orbit calculated from speed and angle"></canvas>
        <div class="fl-data">
          <div>Time <strong id="fl-elapsed"></strong></div>
          <div>Height <strong id="fl-height"></strong></div>
          <div>Speed <strong id="fl-current"></strong></div>
        </div>
        <div class="fl-transport">
          <button type="button" id="fl-run">Fly path</button>
          <input type="range" min="0" max="1000" value="0" id="fl-time" aria-label="Time along trajectory">
          <button type="button" id="fl-reset" aria-label="Restart flight" title="Restart flight">↺</button>
        </div>
      </div>
      <div class="fl-panel">
        <div class="fl-presets" role="group" aria-label="Flight examples">
          <button type="button" data-example="0">Return</button>
          <button type="button" data-example="1">Circle</button>
          <button type="button" data-example="2">Escape</button>
        </div>
        <label for="fl-speed">Release speed <output id="fl-speed-value" for="fl-speed"></output></label>
        <input type="range" id="fl-speed" min="6.5" max="11.5" step="0.01" value="8.2">
        <label for="fl-angle">Angle to horizon <output id="fl-angle-value" for="fl-angle"></output></label>
        <input type="range" id="fl-angle" min="-20" max="20" step="0.5" value="0">
        <div class="fl-result" role="status" aria-live="polite" aria-atomic="true">
           <strong id="fl-result"></strong><p id="fl-reason"></p>
        </div>
        <button type="button" id="fl-pin">Pin this path to compare</button>
        <p id="fl-compare" hidden></p>
      </div>
    </div>
    <details class="fl-about"><summary>What the simulation includes</summary>
      <p>Gravity pulls toward the centre of a spherical Earth. A positive angle points away from Earth. Time advances in steps of up to five seconds, with a smaller final step for impact or the end of one orbit. The blue ring marks Earth’s surface. The gold path shows the new flight. Dashed white shows a pinned flight.</p>
      <p>The result uses the whole predicted orbit. The view stops at the first of impact, one orbit, four simulated hours or about four Earth radii. Spacecraft size is exaggerated. Air drag, terrain, thrust, rotation, other bodies and Earth’s shape are left out.</p>
      <p>Earth’s mean radius is 6,371.0084 km. The gravitational parameter is 398,600.435507 km³/s². JPL provides the <a href="https://ssd.jpl.nasa.gov/astro_par.html" target="_blank" rel="noopener noreferrer">gravity constant ↗</a> and <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener noreferrer">planetary data ↗</a>. Earth at Night imagery courtesy of NASA Earth Observatory.</p>
    </details>`;
  extras.before(lab);
  const by=id=>lab.querySelector('#fl-'+id),canvas=by('canvas'),ctx=canvas.getContext('2d');
  const speed=by('speed'),angle=by('angle'),slider=by('time'),play=by('run');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),examples=[[7.12,0],[7.67,0],[11.2,0]];
  const format=v=>Math.round(v).toLocaleString('en-US');
  const height=v=>format(v)+' km';
  const {R,predict}=flightModel,TAU=2*Math.PI,W=720,H=480;
  const stage=document.createElement('canvas');stage.width=canvas.width;stage.height=canvas.height;
  const sky=stage.getContext('2d'),earth=document.createElement('canvas');earth.width=earth.height=500;
  let plotted=false,trial,pin,zoom,frame=0,progress=0,last=0,go=false,panX,panY;
  // Map the public night-light texture onto a lit sphere once, then cache each trajectory.
  function globe(image){
    const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;
    const raw=source.getContext('2d');raw.drawImage(image,0,0);
    const pixels=raw.getImageData(0,0,source.width,source.height).data;
    const layer=earth.getContext('2d'),buff=layer.createImageData(500,500),dst=buff.data;
    for(let row=0;row<500;row++){
      const y=(249.5-row)/250;
      for(let col=0;col<500;col++){
        const x=(col-249.5)/250,d=1-x*x-y*y;
        if(d<=0)continue;
        const z=Math.sqrt(d),lat=Math.asin(.94*y+.341*z),lon=Math.atan2(x,.94*z-.341*y)-1.35;
        const u=Math.floor(((.5+lon/TAU+1)%1)*source.width),v=Math.min(source.height-1,Math.max(0,Math.floor((.5-lat/Math.PI)*source.height)));
        const i=4*(row*500+col),k=4*(v*source.width+u);
        const rim=(1-z)**3,day=Math.max(0,x*.84+y*.57-z*.21)**2;
        const lit=Math.min(1,Math.max(0,(pixels[k]-24)/96)),sea=pixels[k+2]*.65;
        dst[i]=9+pixels[k]*1.64+100*lit+65*rim+40*day;
        dst[i+1]=18+pixels[k+1]*1.27+57*lit+176*rim+103*day;
        dst[i+2]=39+sea+174*rim+166*day;
        dst[i+3]=255;
      }
    }
    layer.putImageData(buff,0,0);plotted=true;prepare();draw(progress);
  }
  const texture=new Image();
  texture.onload=()=>{try{globe(texture)}catch{/* procedural globe remains available */}};
  const load=()=>{if(!texture.src)texture.src='/earth-night.jpg'};
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){load();io.disconnect()}},{rootMargin:'150px'});io.observe(lab);
  }else load();
  const circle=(c,x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  };
  const bloom=(c,x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(c,x,y,r,g);
  };
  const pos=p=>[panX+p.x*zoom,panY+p.y*zoom];
  function prepare(){
    const paths=pin?[trial,pin]:[trial];
    let xlo=-R,xhi=R,ylo=-R,yhi=R;
    for(const t of paths)for(const v of t.trace){
      xlo=Math.min(xlo,v.x);xhi=Math.max(xhi,v.x);ylo=Math.min(ylo,v.y);yhi=Math.max(yhi,v.y);
    }
    zoom=Math.min((W-110)/(xhi-xlo),(H-94)/(yhi-ylo));panX=.5*(W-(xhi+xlo)*zoom);panY=.5*(H-(yhi+ylo)*zoom);
    sky.setTransform(2,0,0,2,0,0);sky.fillStyle='#060d20';sky.fillRect(0,0,W,H);
    bloom(sky,125,135,320,'#2f35825e');bloom(sky,680,80,305,'#a9643740');
    let state=90321;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    for(let n=0;n<630;n++){
      const x=W*rand(),y=H*rand(),r=rand()**5;
      circle(sky,x,y,.26+r*1.22,r>.65?'#fff1c7':'#b9dbea85');
      if(r>.87)bloom(sky,x,y,7,'#bbb9fb8c');
    }
    const r=R*zoom;
    sky.save();sky.translate(panX,panY);
    sky.strokeStyle='#a9d6ff1c';sky.lineWidth=1;
    for(let i=1.4;i<4;i+=.7){sky.beginPath();sky.arc(0,0,r*i,0,TAU);sky.stroke()}
    sky.shadowColor='#3a9fff';sky.shadowBlur=32;circle(sky,0,0,r+1.9,'#6ec8ff');sky.shadowBlur=0;
    if(plotted)sky.drawImage(earth,-r,-r,2*r,2*r);
    else{
      const g=sky.createRadialGradient(r*.5,-r*.76,3,0,0,r);
      g.addColorStop(0,'#6ec8ff');g.addColorStop(.45,'#164996');g.addColorStop(.95,'#081837');g.addColorStop(1,'#3983c8');
      circle(sky,0,0,r,g);
    }
    sky.restore();
    for(const t of paths.slice().reverse()){
      sky.lineWidth=t===trial?2.6:2.1;sky.strokeStyle=t===trial?'#ffce7d':'#ffffffb5';
      sky.setLineDash(t===trial?[]:[6,8]);sky.beginPath();
      t.trace.forEach((p,i)=>{const [x,y]=pos(p);if(i)sky.lineTo(x,y);else sky.moveTo(x,y)});
      sky.stroke();sky.setLineDash([]);
    }
    const a=pos(trial.trace[0]);circle(sky,...a,5,'#ffdd99');
    sky.fillStyle='#f3e4c6';sky.font='bold 15px system-ui';sky.fillText('400 km',a[0]+16,a[1]-11);
  }
  function draw(value){
    progress=Math.min(1,Math.max(0,value));
    const arr=trial.trace,at=(arr.length-1)*progress,i=Math.floor(at),p=arr[i],q=arr[Math.min(arr.length-1,i+1)];
    const sample=key=>p[key]+(q[key]-p[key])*(at-i);
    const t=sample('t'),alt=sample('alt'),v=Math.hypot(sample('u'),sample('v'));
    slider.value=Math.round(progress*1000);
    slider.setAttribute('aria-valuetext',(t/60).toFixed(1)+' minutes, '+height(alt)+' above Earth');
    by('elapsed').textContent=(t/60).toFixed(1)+' min';
    by('height').textContent=height(alt);
    by('current').textContent=v.toFixed(2)+' km/s';
    ctx.setTransform(2,0,0,2,0,0);ctx.drawImage(stage,0,0,W,H);
    const [x,y]=pos({x:sample('x'),y:sample('y')});
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(sample('v'),sample('u')));
    bloom(ctx,0,0,42,'#ffd2697d');
    ctx.fillStyle='#ffd384';ctx.fillRect(-29,-2,58,4);
    for(let dir of [-1,1]){
      const dx=dir>0?11:-33;
      ctx.fillStyle='#13234c';ctx.strokeStyle='#cce4ff';ctx.lineWidth=1.1;
      ctx.fillRect(dx,-8,22,16);ctx.strokeRect(dx,-8,22,16);
      ctx.fillStyle='#477bcb';for(let j=0;j<4;j++)for(let k=0;k<3;k++)ctx.fillRect(dx+1+j*5,-7+k*5,4,4);
    }
    ctx.fillStyle='#bc7226';ctx.fillRect(-8,-11,16,22);ctx.fillStyle='#ffe9b1';ctx.fillRect(-8,-11,13,17);ctx.fillStyle='#a97930';ctx.fillRect(-6,-8,8,10);
    circle(ctx,-2,0,3,'#ffe9ae');ctx.restore();
  }
  function pause(){
    cancelAnimationFrame(frame);go=false;play.textContent=progress>=1?'Replay':motion.matches?'Step path':'Fly path';
  }
  function fly(now){
    if(!go)return;
    const delta=Math.min(Math.max(0,(now-last)/8500),.03);last=now;
    draw(progress+delta);
    if(progress>=1){pause();return}
    frame=requestAnimationFrame(fly);
  }
  function refresh(){
    pause();
    const s=Number(speed.value),a=Number(angle.value);
    trial=predict(s,a);
    by('speed-value').textContent=s.toFixed(2)+' km/s';by('angle-value').textContent=a+'°';
    speed.setAttribute('aria-valuetext',by('speed-value').textContent);angle.setAttribute('aria-valuetext',a+' degrees');
    for(const el of lab.querySelectorAll('[data-example]')){
      const [u,v]=examples[+el.dataset.example];
      el.setAttribute('aria-pressed',String(u===s&&v===a));
    }
    const {kind,apogee,perigee}=trial;
    const limits='Lowest '+height(perigee)+' · Highest '+height(apogee)+'.';
    const info={
      return:['Surface crossing','The path meets Earth. Try a more level release or a little more speed.'],
      hold:['Orbit achieved',limits+' Your satellite stays inside the target band.'],
      ellipse:['Outside the target band',limits+(apogee>600?' Try less speed or a smaller angle.':' Try a little more speed.')],
      escape:['Escape trajectory','Gravity bends the path, but the satellite has enough energy to leave Earth. Reduce the speed.']
    }[kind];
    by('result').textContent=info[0];by('result').parentElement.dataset.kind=kind;
    by('reason').textContent=info[1];
    canvas.setAttribute('aria-label',info.join('. ')+' Release at '+s.toFixed(2)+' km/s and '+a+' degrees.');
    by('compare').hidden=!pin;
    if(pin)by('compare').textContent='Dashed path · '+pin.speed.toFixed(2)+' km/s, '+pin.angle+'°. '+(pin.kind==='return'?'Surface crossing.':pin.kind==='escape'?'Escape trajectory.':'Highest '+height(pin.apogee)+'.');
    by('pin').textContent=pin?'Clear pinned path':'Pin this path to compare';
    prepare();draw(0);pause();
  }
  for(const el of lab.querySelectorAll('[data-example]'))el.onclick=()=>{
     const [u,v]=examples[+el.dataset.example];speed.value=u;angle.value=v;refresh();
  };
  play.onclick=()=>{
    if(go){pause();return}
    if(progress===1)draw(0);
    if(motion.matches){draw(Math.min(1,Math.round((progress+.1)*1000)/1000));pause();if(progress<1)play.textContent='Step path';return}
    go=true;last=performance.now();play.textContent='Pause';frame=requestAnimationFrame(fly);
  };
  by('reset').onclick=()=>{draw(0);pause()};
  by('pin').onclick=()=>{pin=pin?null:trial;refresh()};
  slider.oninput=()=>{draw(Number(slider.value)/1000);pause()};
  speed.oninput=angle.oninput=refresh;
  motion.addEventListener('change',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  refresh();
})();

})();
