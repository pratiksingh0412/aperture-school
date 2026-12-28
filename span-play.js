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


const unit='pieces';
const levels=[
  {name:'River crossing',size:8,max:6,initial:['4 4','4 4'],limit:'8 studs',
   goal:'Fill both rows to 8 studs. Move the red joint so the car can cross.'},
  {name:'Canyon crossing',size:10,max:6,pieces:5,initial:['4 6','4 6'],limit:'10 studs',
   goal:'Build two 10-stud rows with five pieces or fewer. Use exactly one 6-stud brick and stagger every joint.'},
  {name:'Sky bridge',size:12,max:4,pieces:7,initial:['4 4 4','4 4 4'],limit:'12 studs',
   goal:'Cross 12 studs with at most seven pieces, each four studs or shorter. Stagger every joint.'}
];
const inputs=['top','bottom'];
const allowed=[1,2,3,4,6];
const colors={
  1:['#99ffe3','#23ae98','#06565d'],
  2:['#fff2a5','#ec951a','#823713'],
  3:['#efceff','#ae7add','#573178'],
  4:['#fff0ac','#f5ba46','#995015'],
  6:['#ffceb1','#ef764d','#8e382b']
};
$('editor').innerHTML=`
  <div class="line"><h2>Build the deck</h2><b id="used"></b></div>
  <p class="guide">Tap or drag a joint. To rebuild, choose a row and tap bricks from left to right.</p>
  <div class="rows">
    ${inputs.map((id,i)=>`<div class="brickrow" id="row-${i}">
     <button data-row="${i}" aria-pressed="false">${i?'Bottom':'Top'}</button>
     <input id="${id}" aria-label="${i?'Bottom':'Top'} row brick lengths" maxlength="40" spellcheck="false" autocomplete="off" placeholder="Add bricks">
     <b id="total-${i}"></b></div>`).join('')}
  </div>
  <div id="palette" role="group" aria-label="Add a brick">
   ${allowed.map(n=>`<button data-size="${n}" aria-label="Add a ${n}-stud brick"><i aria-hidden="true"></i>${n}</button>`).join('')}
  </div>
  <div class="tools"><p id="target"></p><button id="undo" aria-label="Undo last edit">Undo</button><button id="clear">Clear row</button></div>`;
$('instructions').innerHTML=`<p>Tap a joint to shift it. Drag it to resize two neighboring bricks. On a keyboard, focus Top or Bottom and use the left and right arrows. If a joint cannot move, rebuild that row.</p>
  <p>Each number is one brick’s length in studs. Select Top or Bottom. Tap the brick sizes to fill that row. On a full row, the first new brick starts a replacement. Undo restores the previous row.</p>
  <p>You can also type numbers separated by spaces. When you have two full rows, press Test bridge. A red line marks any joint shared by both rows. Try a different combination on just one row.</p>
  <p>The car celebrates a correct pattern. The puzzle checks brick placement only.</p>`;
$('key').innerHTML='<span><i class="seam"></i>Shared joint</span><span><i class="dot"></i>One stud</span><span id="rule">Two rows</span>';
let selected=0;
const edits=[];
const x0=90, span=540, topY=229, h=47;
const scene=document.createElement('canvas');
scene.width=canvas.width;scene.height=canvas.height;
// Two-dimensional, high-density canvas with a cached city and a moving foreground.
// The 720 × 530 artboard matches the shared game shell on every viewport.
const districts=[
  {sky:['#040d21','#142649','#684762','#f3a269'],moon:[463,76,40],glass:'#236081',accent:'#ffdd90'},
  {sky:['#0c112b','#31285b','#973e61','#ff8f40'],moon:[256,67,34],glass:'#613965',accent:'#ffbf78'},
  {sky:['#030e24','#10284a','#126183','#c99568'],moon:[428,65,33],glass:'#116885',accent:'#78ecf7'},
  {sky:['#100929','#333662','#834b8b','#e6a56e'],moon:[232,65,40],glass:'#415d9b',accent:'#ffdba0'}
];
function light(x,y,size,tint='#ffe5a7'){
  glow(x,y,size,tint+'62');
  ellipse(x,y,Math.max(1,size/10),Math.max(1,size/10),'#fff7db');
}
function starLight(x,y,r,alpha=1){
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);
  path([[0,-r],[r*.15,-r*.17],[r*.8,0],[r*.15,r*.17],[0,r],[-r*.15,r*.17],[-r*.8,0],[-r*.15,-r*.17]],'#fff4bd');
  ctx.restore();
}
function skylineTower(x,y,w,accent,rand,style){
  ctx.save();ctx.translate(x,y);
  const tall=260-y;
  const side=w*.27, trim=style===1?'#f3b265':'#97c8df';
  const fill=gradient(0,0,w,0,'#112148','#162440','#080e24');
  round(0,0,w,tall,1.5,fill);
  path([[w-side,0],[w,0],[w,tall],[w-side,tall]],'#09142c');
  round(0,0,1.7,tall,1,trim+'a5');
  if(style===1){
    for(let j=0;j<3;j++){
      const dx=(j+1)*w*.102;
      round(dx,-(j+1)*8,w-2*dx,9,1,'#122341');
      round(dx,-(j+1)*8,w-2*dx,1.5,1,'#f7c078');
    }
    path([[w*.38,-24],[w*.5,-49],[w*.62,-24]],'#183151');
    path([[w*.4,-24],[w*.5,-49],[w*.5,-24]],'#dd9d4c');
    light(w*.5,-49,10);
  }else if(style===2){
    path([[0,2],[w*.65,-20],[w,0]],'#0c1932');
    path([[0,2],[w*.65,-20],[w,-.5]],'#9fd9ff',1.5);
    for(let j=-17;j<148;j+=10)round(w*.65,j,1.8,6,1,'#fcd890');
  }else{
    round(w*.19,-6,w*.55,7,1,'#243755');
    round(w*.26,-15,1.6,11,1,'#ffd595');
    round(0,0,w,2,1,accent);
  }
  const spacing=w>39?7:6;
  for(let yy=7;yy<tall;yy+=7){
    for(let xx=5;xx<w-3;xx+=spacing){
      const z=rand();
      if(z<.37)continue;
      const window=z>.86?'#fff3c4':z>.66?'#ffb84d':z>.5?'#5689b0':'#304769';
      round(xx,yy,spacing-3,rand()<.5?3:4,.4,window);
    }
  }
  if(style===1){
    for(const xx of [4,w*.5,w-4])round(xx,0,2,tall,1,'#d9984fc4');
    for(let yy=10;yy<95;yy+=24)round(-2,yy,w+4,2,1,'#df9f53');
  }
  ctx.restore();
}
function towers(){
  for(const mirror of [0,1]){
    ctx.save();
    if(mirror){ctx.translate(720,0);ctx.scale(-1,1)}
    // Suspension lights and real parabolic suspension geometry.
    const cable=x=>94+90*(1-(1-(x-58)/302)**2);
    for(let x=0;x<=360;x+=15){
      const y=cable(x);
      path([[x,y],[x,214]],'#efbd7e52',1.3);
      if(x>78)ellipse(x,y,1.6,1.6,'#ffdf97');
    }
    const curve=Array.from({length:91},(_,i)=>[i*4,cable(i*4)]);
    path(curve,'#201836',5);path(curve,'#e6ad67',1.8);
    for(let x=0;x<=360;x+=30)light(x,cable(x),7);
    // Faceted golden approach pylons become the bridge portals.
    path([[31,221],[44,92],[70,92],[83,221]],'#09172f');
    path([[36,218],[46,94],[59,94],[46,218]],'#b9783d');
    path([[55,218],[57,94],[67,94],[73,218]],'#233658');
    for(const [x,y] of [[43,95],[72,95]])path([[x,y],[x+(x===43?-10:10),207]],'#efc077',2);
    for(let y=114;y<193;y+=17)path([[46,y],[69,y+15],[45,y+30]],'#d39a5b99',2);
    for(let i=0;i<3;i++)round(35+4*i,102-7*i,43-8*i,6,2,gradient(36,0,72,0,'#70402a','#ffde8a','#955f36'));
    path([[47,88],[56,66],[65,88]],'#b97137');path([[56,66],[56,88],[47,88]],'#ffeaab');
    light(56,65,18);starLight(56,65,7);
    ctx.restore();
  }
}
function cityNight(){
  const city=districts[current],rand=random(305+37*current),[mx,my,mr]=city.moon;
  ctx.fillStyle=gradient(0,0,0,247,...city.sky);
  ctx.fillRect(0,0,720,530);
  glow(mx,my,193,'#fcad755d');
  for(let i=0;i<150;i++){
    const x=rand()*720,y=rand()*140;
    const r=rand()**2*1.25+.23;
    ellipse(x,y,r,r,'rgba(255,235,174,'+(.22+rand()*.66)+')');
    if(i%31===0)starLight(x,y,4+rand()*4,.73);
  }
  glow(mx,my,mr*2,'#f7cb716a');
  ellipse(mx,my,mr,mr,gradient(mx,my-mr,mx,my+mr,'#fffadb','#ffd277','#ff9963'));
  for(let i=0;i<7;i++){
    const dy=mr*(.3+i*.1),dx=Math.sqrt(Math.max(0,mr*mr-dy*dy));
    rectSky(mx-dx,my+dy,dx*2,1+i*.25,'#7337504d');
  }
  // Clouds and the lower waterline behind the city.
  for(let i=0;i<21;i++){
    const x=rand()*670,y=85+rand()*73;
    rectSky(x,y,40+rand()*136,1+rand()*2,'#ffe3a028');
  }
  for(let d=0;d<2;d++){
    for(let x=-5;x<720;){
      const w=(d?17:8)+rand()*20,y=132+rand()*62+(d?25:0);
      round(x,y,w,275-y,1,d?'#182b49':'#3e3c61');
      round(x,y,w,2,0,'#e9ba8150');
      for(let yy=y+6;yy<255;yy+=5)for(let xx=x+2;xx<x+w;xx+=5)
        if(rand()>.5)round(xx,yy,2.8,2,.3,rand()>.4?'#edb15a':'#76aed5');
      x+=w+1;
    }
  }
  const focal=[
    [[-7,112,36,0],[90,120,29,0],[127,77,34,2],[167,98,37,0],[206,69,45,1],[251,127,21,0],[280,111,36,2],[328,139,39,0],[378,132,28,0],[414,148,27,2],[463,124,31,0],[505,110,42,2],[550,91,42,1],[598,112,32,0],[680,118,44,0]],
    [[-8,96,38,2],[95,90,27,2],[132,105,44,1],[179,125,30,0],[232,120,35,2],[285,109,34,2],[328,110,51,1],[394,122,38,0],[433,90,39,2],[479,65,53,1],[545,114,28,0],[576,103,44,1],[682,90,50,2]],
    [[3,129,38,2],[91,79,39,1],[134,60,33,2],[174,95,38,2],[229,86,46,1],[284,84,36,2],[336,130,31,0],[372,140,35,2],[432,116,31,2],[490,96,48,1],[554,80,35,2],[601,120,28,2],[689,84,26,2]],
    [[-9,112,38,2],[94,120,31,0],[137,69,39,1],[180,111,26,2],[225,140,27,0],[258,119,32,2],[300,69,46,1],[370,103,47,0],[430,121,39,2],[481,92,35,2],[557,62,42,1],[600,122,36,2],[672,80,49,2]]
  ][current];
  for(const [x,y,w,s] of focal)skylineTower(x,y,w,city.accent,rand,s);
  for(let i=0;i<18;i++)glow(75+rand()*565,185+rand()*40,rand()*25+9,'#ffbe4c50');
  towers();
}
function rectSky(x,y,w,h,c){round(x,y,w,h,h*.5,c)}
function river(){
  const rand=random(45+current),city=districts[current],mx=city.moon[0];
  ctx.fillStyle=gradient(0,325,0,530,'#1b384d','#102d52','#0b203c','#061429');
  ctx.fillRect(0,326,720,204);
  for(let i=0;i<46;i++){
    const x=rand()*720;
    const color=i%3===0?'#ffb44f':'#57c6f8';
    const height=22+rand()*167;
    ctx.fillStyle=gradient(x,333,x,height+333,color+'35',color+'00');
    ctx.fillRect(x,333,5+rand()*16,height);
  }
  for(const x of [mx,219,587]){
    ctx.fillStyle=gradient(x-73,0,x+73,0,'#ffca4f00','#ffab3461','#ffca4f00');
    ctx.fillRect(x-73,337,146,193);
  }
  for(let i=0;i<537;i++){
    const x=rand()*720,y=338+rand()*192,w=3+rand()**2*43;
    rectSky(x,y,w,.7+rand()*1.7,rand()>.6?'#6acbfe5a':'#05132daf');
  }
  for(const x of [mx,220,587]){
    for(let i=0;i<64;i++){
      const r=rand(),y=357+r*177,offset=(20+r*40)*(rand()-.5);
      rectSky(x+offset-rand()*15,y,rand()*28+3,1+rand()*1.9,['#ffcf6fcd','#ffb250ac','#ffeba4ec','#f799395e'][i%4]);
    }
  }
  // Gold-edged steel piers preserve an open central channel.
  for(const mirror of [0,1]){
    ctx.save();
    if(mirror){ctx.translate(720,0);ctx.scale(-1,1)}
    path([[0,238],[135,299],[145,347],[120,398],[88,435],[0,470]],'#07162b');
    for(let i=0;i<3;i++){
      const x=6+i*33;
      round(x,345,19,63+i*8,3,'#263548');
      rectSky(x,346,4,59+i*7,'#be8440');
    }
    const pier=114;
    path([[pier-18,353],[pier+19,353],[pier+32,429],[pier-35,429]],gradient(78,395,145,395,'#09162e','#32435c','#101e38'));
    path([[pier-12,353],[pier-19,428],[pier-10,428],[pier-4,353]],'#5e7385');
    round(pier-40,419,80,14,3,'#101e30');
    round(pier-40,420,80,3,1,'#f6ca7d');
    for(let i=0;i<5;i++)round(pier-26+i*13,424,6,3,1,'#f6d798');
    for(let i=0;i<41;i++){
      const y=429+rand()*68;
      rectSky(pier-47+rand()*72,y,10+rand()*33,rand()*2+1,'#0a152bcc');
    }
    glow(142,391,58,'#ec965323');light(143,384,16);
    ctx.restore();
  }
  ctx.fillStyle=gradient(0,472,0,530,'#06122500','#050e21a8');
  ctx.fillRect(0,472,720,58);
}
function landscape(){
  cityNight();
  river();
  // The unbuilt center stays open, with painted starting and finish lines.
  for(const mirror of [false,true]){
    ctx.save();
    if(mirror){ctx.translate(720,0);ctx.scale(-1,1)}
    const y=topY-16;
    round(-10,y,105,117,6,gradient(3,y,37,y+117,'#44486a','#101f36','#071124'));
    round(-10,y-3,104,6,2,'#ffca6c');
    round(-10,y+2,104,4,2,'#765744');
    round(-10,y+97,104,7,2,'#ad7f47');round(-10,y+100,104,3,2,'#ffd275');
    for(let j=0;j<5;j++)round(9+j*16,y+12,8,6,2,'#ffd678');
    for(let j=0;j<6;j++)path([[j*18,y+88],[j*18+12,y+65]],'#e8af55a1',5);
    ctx.restore();
  }
  scene.getContext('2d').drawImage(canvas,0,0);
}
// Directional highlights make the snap-fit pieces read as separate volumes.
function brick(x,y,w,len,step,row,offset=0){
  const [cap,main,base]=row===1&&len===4?['#a0e4ff','#257ba5','#123d68']:colors[len];
  const d=10;
  ctx.save();ctx.translate(0,offset);
  round(x+1,y+3,w-2,h-2,5,'#050e23');
  path([[x,y],[x+d,y-13],[x+w+d-1,y-13],[x+w-1,y]],gradient(x,y-14,x,y,main,cap,cap));
  path([[x+w-2,y],[x+w+d-1,y-13],[x+w+d-1,y+h-14],[x+w-2,y+h-1]],base);
  round(x+1,y,w-2,h-1,4,gradient(x,y,x+.2*w,y+h,cap,main,main,base),'#060e20',2);
  round(x+4,y+2,w-8,2,1,'#fff4baad');
  round(x+3,y+h-5,w-6,2,1,'#1226499c');
  round(x+3,y+2,2,h-8,1,'#ffffff70');
  for(let i=0;i<len;i++){
    const cx=x+step*(i+.5),cy=y+h*.5,r=Math.min(14,step*.252);
    ellipse(cx+.6,cy+1,r+1,r+1,'#fff6b34c');
    ellipse(cx,cy,r+1,r+1,gradient(cx,cy-r,cx,cy+r,base,main));
    ellipse(cx,cy,r-1,r-1,gradient(cx-r*.5,cy-r,cx+r,cy+r,cap,main,base));
    ellipse(cx,cy,r*.76,r*.76,gradient(cx,cy-r,cx,cy+r,main,cap));
    ellipse(cx,cy,r*.69,r*.69,gradient(cx,cy-r,cx,cy+r,cap,main));
    ellipse(cx-r*.26,cy-r*.55,r*.32,r*.1,'#ffffff9a');
    if(row===0){
      // Stud crowns project behind the road surface.
      const rx=Math.min(15,step*.205),sx=cx+5;
      ellipse(sx+3,y-5,rx+3,4,'#040a1f7d');
      round(sx-rx,y-16,rx*2,10,3,gradient(sx-rx,0,sx+rx,0,base,cap,main,base));
      ellipse(sx,y-16,rx,4,cap);
      ellipse(sx,y-16,rx*.71,2.4,main);
      ellipse(sx+1,y-15,rx*.56,1.8,cap);
    }
  }
  ctx.restore();
}
function wheel(x,y,a){
  ctx.save();ctx.translate(x,y);
  ellipse(0,0,10.8,10.8,'#040e1d');
  ellipse(0,0,8.2,8.2,gradient(0,-8,0,8,'#fff5c9','#748299','#ffdd91'));
  ellipse(0,0,6.3,6.3,'#09152a');
  ctx.rotate(a);
  for(let k=0;k<6;k++){
    ctx.rotate(TAU/6);
    path([[0,-2],[2.3,-6],[-.1,-6],[-1,-2]],'#c5d2d5');
  }
  ellipse(0,0,2.7,2.7,'#ffbb53');ctx.restore();
}
function car(x,y,velocity=0,brake=false){
  const metal=[
    ['#fffad1','#ffbd40','#bb5b1f'],['#fff5cd','#ec7041','#a2221e'],
    ['#f5fffc','#58d9fa','#2452a5'],['#fffcf0','#d7dce7','#8c82b7']
  ][current];
  ctx.save();ctx.translate(x,y);
  const glowWidth=106+velocity*43;
  path([[35,-18],[44+glowWidth,-25],[44+glowWidth,0],[37,-13]],gradient(39,0,44+glowWidth,0,'#fff3af99','#ffd79f00'));
  if(velocity>.02){
    rectSky(-35-105*velocity,-20,103*velocity,2,'#fff2acbc');
    rectSky(-35-78*velocity,-17,78*velocity,2,'#ff6c405e');
  }
  ellipse(0,-1,45,3.1,'#030c1c8c');
  ctx.save();ctx.rotate(brake ? .035 : velocity*-.018);
  round(-39,-16,78,11,4,'#051329');
  const body=[[-42,-22],[-32,-25],[-13,-37],[6,-37],[24,-24],[39,-20],[44,-15],[43,-10],[34,-8],[-37,-9],[-43,-14]];
  path(body,gradient(0,-35,0,-8,...metal));
  path([[-31,-24],[-12,-34],[2,-34],[18,-24]],'#101e33');
  path([[-8,-33],[2,-33],[16,-25],[-6,-25]],gradient(0,-34,0,-24,'#8fd6f7','#162d49'));
  path([[-26,-25],[-12,-33],[-11,-25]],'#48647f');
  path([[-40,-22],[24,-23],[38,-19],[0,-20],[-31,-17]],'#fff8bb99');
  path([[-18,-10],[-8,-18],[17,-18],[10,-10]],'#2021339c');
  round(-40,-10,82,3,1,'#16243a');
  round(-40,-24,8,4,1,'#ff3e24');
  round(-43,-29,15,3,1,metal[0]);round(-40,-28,3,6,1,metal[1]);
  round(34,-19,8,4,1,'#fffeef');
  glow(-39,-21,brake?20:11,'#ff3109b3');
  light(40,-17,17);
  ctx.restore();
  for(const at of [-26,26])wheel(at,-10.5,(x-46)/10.5);
  ctx.restore();
}
function fireworks(t,x,y,n,tint){
  if(t<=0||t>=1)return;
  const rand=random(n*101);
  ctx.save();ctx.globalAlpha=1-t*t;
  glow(x,y,88*t,tint+'58');
  for(let i=0;i<n;i++){
    const a=TAU*i/n, r=(.35+rand()*.8)*(1-(1-t)**3)*77;
    const c=Math.cos(a),s=Math.sin(a);
    const dx=x+c*r,dy=y+s*r+t*t*28;
    path([[x+c*r*.81,y+s*r*.81+t*t*21],[dx,dy]],i%2?tint:'#fff4be',1.4);
    ellipse(dx,dy,1.7,1.7,'#fffce2');
  }
  ctx.restore();
}
function reflections(time,carX,energy){
  const rand=random(151+current);
  ctx.save();
  for(let i=0;i<40;i++){
    const x=rand()*680,y=371+rand()*149;
    const v=Math.sin(time*5+i*10);
    ctx.globalAlpha=.18+.29*(1+v);
    rectSky(x+v*10,y,rand()*21+4,1.6,i%3?'#ffda89':'#8ddaf1');
  }
  if(energy>0){
    for(let i=0;i<23;i++){
      ctx.globalAlpha=energy*rand()*.74;
      rectSky(carX-38+rand()*65,372+rand()*130,rand()*25+3,1.9,'#ffdf87');
    }
  }
  for(let i=0;i<12;i++){
    const x=rand()*720,y=rand()*75;
    ctx.globalAlpha=.55;
    starLight(x,y,2+rand()*4,.55+.44*Math.sin(i+time*3));
  }
  ctx.restore();
}
function gate(open){
  ctx.save();ctx.translate(656,topY-16);
  round(-2,-60,5,61,1.5,'#8d6b4e');
  round(-9,-69,18,37,7,'#091327','#fac779',1.3);
  ellipse(0,-59,5.8,5.8,open?'#502439':'#ff615d');
  ellipse(0,-42,5.8,5.8,open?'#59ffb7':'#194833');
  glow(0,open?-42:-59,17,open?'#48ffa77e':'#ff514db1');
  ctx.restore();
}
function crossingMedal(pieces,t){
  const allOpen=[0,1,2].every(n=>n===current||completed.has(n));
  const progress=current===3?'Daily clear':allOpen?'All 3 open':'Bridge open';
  const fade=clamp((t-.67)/.13);
  if(!fade)return;
  ctx.save();ctx.globalAlpha=fade;ctx.translate(360,438+(1-fade)*19);
  glow(0,0,97,'#ffbf355c');
  round(-164,-27,328,55,27,'#081226f5','#ffda7f',2.2);
  ellipse(-131,0,15,15,'#ffd571');
  path([[-137,0],[-133,5],[-124,-5]],'#121936',3);
  text(progress+' · '+pieces+' pieces',12,1,21,'#fff2bb');
  ctx.restore();
}
function clamp(x){return Math.max(0,Math.min(1,x))}

function evaluateRows(preview={}){
  const stage=levels[current];
  const rows=inputs.map(id=>{
    const value=(preview[id]??$(id).value).trim();
    const raw=value?value.split(/\s+/):[];
    const ok=raw.length<=8&&raw.every(t=>/^[12346]$/.test(t)&&+t<=stage.max);
    const bricks=ok?raw.map(Number):[];
    let total=0;
    const seams=bricks.map(n=>(total+=n)).slice(0,-1);
    return {ok,bricks,total,seams};
  });
  const shared=rows[0].seams.filter(n=>rows[1].seams.includes(n)&&n<stage.size);
  const full=rows.every(row=>row.total===stage.size);
  const all=rows.flatMap(r=>r.bricks);
  const limit=stage.pieces&&all.length>stage.pieces;
  const six=current===1&&all.filter(n=>n===6).length!==1;
  return {rows,shared,full,count:all.length,limit,six};
}
// Keep every control subject to the same length rules as typed rows.
function movable(row,seamIndex){
  if(!row.ok||row.total!==levels[current].size)return [];
  const start=row.seams[seamIndex]-row.bricks[seamIndex];
  const sum=row.bricks[seamIndex]+row.bricks[seamIndex+1];
  return allowed.filter(n=>n<=levels[current].max&&sum-n<=levels[current].max&&allowed.includes(sum-n))
    .map(n=>({joint:start+n,pair:[n,sum-n]}));
}
function rowChange(row,index,split){
  const next=row.bricks.slice();
  next.splice(index,2,...split.pair);
  return next.join(' ');
}
function handles(data){
  const step=span/levels[current].size;
  const row=data.rows[selected],cy=topY+(selected+.5)*h;
  path([[64,cy-12],[78,cy],[64,cy+12]],'#fff3c4');
  path([[654,cy-12],[640,cy],[654,cy+12]],'#fff3c4');
  row.seams.forEach((n,i)=>{
    const x=x0+n*step;
    const choices=movable(row,i);
    if(choices.length<2)return;
    const shared=data.shared.includes(n);
    const line=shared?'#ff806d':'#ffedb9';
    round(x-16,cy-13,32,26,9,'#081733',line,2);
    if(choices[0].joint<n)path([[x-4,cy-5],[x-9,cy],[x-4,cy+5]],line,2.5);
    if(choices.at(-1).joint>n)path([[x+4,cy-5],[x+9,cy],[x+4,cy+5]],line,2.5);
  });
}
function drawDeck(data,editing=true,drop=0){
  const size=levels[current].size,step=span/size;
  ctx.drawImage(scene,0,0,720,530);
  round(x0-5,topY-5,span+10,h*2+10,8,'#07152c','#060f23',3);
  for(let r=1;r>=0;r--){
    const y=topY+r*h;
    for(let i=0;i<size;i++){
      round(x0+step*i+2,y+2,step-4,h-4,4,'#132844','#527793',1.4);
      ellipse(x0+step*(i+.5),y+h*.5,4,4,'#8dabbc');
    }
    let used=0;
    const row=data.rows[r];
    for(const [i,length] of row.bricks.entries()){
      if(used+length>size)break;
      const offset=r===selected&&i===row.bricks.length-1 ? drop:0;
      brick(x0+used*step,y,step*length,length,step,r,offset);
      used+=length;
    }
  }
  round(x0-5,topY+2*h+5,span+10,36,6,'#06142a','#b59c62',2);
  for(let i=0;i<size;i++){
    const xx=x0+step*i;
    text(i+1,xx+step*.5,topY+2*h+24,21,'#fff2cd',650);
    if(i>0)round(xx-1,topY+2*h+5,2,10,1,'#d1b779');
  }
  data.shared.forEach(n=>{
    const x=x0+step*n;
    round(x-4,topY-22,8,h*2+26,4,'#ffeed0');
    round(x-2.3,topY-22,4.6,h*2+26,3,'#e52546');
    glow(x,topY-34,29,'#ff546294');
    ellipse(x,topY-34,16.5,16.5,'#fff1c4');ellipse(x,topY-34,14.5,14.5,'#db2548');
    text('!',x,topY-33,22,'white',800);
  });
  if(editing)handles(data);
}
function draw(data,drop=0){
  drawDeck(data,true,drop);
  gate(false);
  car(46,topY-16);
}
function failedTest(data,t){
  draw(data);
  const pulse=Math.sin(Math.PI*t);
  if(data.shared.length){
    for(const n of data.shared){
      const x=x0+n*span/levels[current].size;
      glow(x,topY-34,33+15*pulse,'#fe334553');
      ctx.save();ctx.globalAlpha=pulse;
      ctx.beginPath();ctx.arc(x,topY-34,16+24*t,0,TAU);ctx.strokeStyle='#ff9373';ctx.lineWidth=4*(1-t)+1;ctx.stroke();
      ctx.restore();
    }
  }else if(!data.full){
    const step=span/levels[current].size;
    data.rows.forEach((row,i)=>{
      const from=Math.min(row.total,levels[current].size);
      if(from===levels[current].size)return;
      ctx.save();ctx.globalAlpha=pulse*.8;
      round(x0+from*step+4,topY+i*h+1,span-from*step-8,h-3,4,'#ffdc7658','#ffe09c',3);
      ctx.restore();
    });
  }
}
const readyDeck=document.createElement('canvas');
readyDeck.width=canvas.width;readyDeck.height=canvas.height;
function drive(data){
  drawDeck(data,false);
  gate(true);
  readyDeck.getContext('2d').drawImage(canvas,0,0);
  animate(2780,t=>{
    // Smooth acceleration from the left bank, gradual braking at the finish.
    const u=clamp((t-.045)/.715);
    const x=46+628*u*u*(3-2*u);
    const velocity=4*u*(1-u);
    ctx.drawImage(readyDeck,0,0,720,530);
    reflections(t*4,x,.2+velocity*.8);
    const passed=Math.max(0,Math.min(span,x-x0));
    if(passed>0){
      rectSky(x0,topY-19,passed,4,'#ffdf81');
      for(let i=0;i<passed;i+=18){
        light(x0+i,topY-17,9);
        if(i%72===0)starLight(x0+i,topY-17,7,.45+.45*Math.sin(15*t+i));
      }
    }
    if(t>.4){
      fireworks((t-.4)*2.25,156,92,20,'#ffc465');
      fireworks((t-.51)*2.9,330,64,26,'#ffe196');
      fireworks((t-.6)*2.5,545,102,25,'#9cdffc');
      fireworks((t-.71)*3.5,242,109,15,'#ff9472');
    }
    car(x,topY-16,velocity,u>.8&&u<1);
    crossingMedal(data.count,t);
    if(t>=.78){
      const shine=Math.sin(8*t);
      starLight(197,412,13,.75+.22*shine);starLight(519,455,9,.7-.25*shine);
    }
  });
}

function feedback(data){
  const stage=levels[current];
  if(data.rows.some(r=>!r.ok))return 'Use one to eight brick lengths per row, separated by spaces. Choose '+allowed.filter(n=>n<=stage.max).join(', ')+'.';
  if(!data.full)return 'Fill both rows to exactly '+stage.size+' studs. '+data.rows.map(r=>r.total).join(' and ')+' studs so far.';
  if(data.shared.length)return 'Seams align after stud '+data.shared.join(', ')+'. Shift a joint by changing the brick lengths in one row.';
  if(data.limit)return 'The seams are staggered. Try using '+stage.pieces+' pieces or fewer.';
  if(data.six)return 'The seams are staggered. Use exactly one 6-stud brick across both rows.';
  return '';
}
function refresh(message,placing=false) {
  drag=null;
  stopAnimation();
  const result=evaluateRows(), stage=levels[current];
  if(placing)animate(185,t=>draw(result,-16*(1-t)**2));
  else draw(result);
  canvas.setAttribute('aria-label','Bridge with '+stage.size+' studs per row. Top '+($('top').value||'empty')+'. Bottom '+($('bottom').value||'empty')+'. '+(result.shared.length?'Matching seams after '+result.shared.join(', ')+'.':''));
  inputs.forEach((id,i)=>{
    const row=result.rows[i];
    $('total-'+i).textContent=row.ok?row.total+'/'+stage.size:'Check';
    $('row-'+i).querySelector('button').setAttribute('aria-pressed',String(i===selected));
    $(id).setAttribute('aria-invalid',String(!row.ok||row.total>stage.size));
  });
  const row=result.rows[selected];
  const full=row.total>=stage.size||!row.ok||row.bricks.length>=8;
  $('used').textContent=result.count+(stage.pieces?' / '+stage.pieces+' pieces':result.count===1?' piece':' pieces');
  $('target').textContent=(full?'Replace ':'Add to ')+inputs[selected]+' row';
  $('clear').disabled=!$(inputs[selected]).value;
  $('undo').disabled=!edits.length;
  document.querySelectorAll('[data-size]').forEach(button=>{
    const len=+button.dataset.size;
    // The palette previews the active row's finish.
    button.style.setProperty('--piece',len===4&&selected===1?'#257ba5':colors[len][1]);
    button.disabled=len>stage.max||(!full&&row.total+len>stage.size);
  });
  const hint=full?'Tap a brick to start a new '+inputs[selected]+' row. Keep the other row as your guide.':
    'Add '+(stage.size-row.total)+(row.total===stage.size-1?' more stud':' more studs')+' to the '+inputs[selected]+' row.';
  const canSlide=row.seams.some((n,i)=>result.shared.includes(n)&&movable(row,i).length>=2);
  const cue=result.shared.length
    ? (canSlide?'Tap a red joint to move it. Test the bridge when no red lines remain.':'Try shorter bricks. The red joints need a different arrangement.')
    : feedback(result)||'No shared joints. Test the bridge to send the car across.';
  announce(message||(result.full?cue:hint));
}
function choose(i){selected=i;refresh()}
function stash(){
  edits.push({values:inputs.map(id=>$(id).value),selected});
  if(edits.length>60)edits.shift();
}
function reset(){
  edits.length=0;selected=0;
  const stage=levels[current];
  inputs.forEach((id,i)=>$(id).value=stage.initial[i]);
  $('rule').textContent=stage.pieces?'Max '+stage.pieces+' pieces':'Two rows';
  landscape();
  refresh();
}
document.querySelectorAll('[data-row]').forEach(el=>el.onclick=()=>choose(+el.dataset.row));
inputs.forEach((id,i)=>{
  $(id).onfocus=()=>choose(i);
  $(id).onbeforeinput=stash;
  $(id).oninput=()=>refresh();
  $(id).onkeydown=e=>{if(e.key==='Enter'){$(id).blur();$('test').click()}};
});
document.querySelectorAll('[data-size]').forEach(el=>el.onclick=()=>{
  const row=evaluateRows().rows[selected],size=levels[current].size;
  if(el.disabled)return;
  stash();
  const bricks=row.ok&&row.total<size&&row.bricks.length<8?row.bricks:[];
  $(inputs[selected]).value=[...bricks,+el.dataset.size].join(' ');
  refresh(null,true);
});
$('clear').onclick=()=>{stash();$(inputs[selected]).value='';refresh()};
$('undo').onclick=()=>{
  const edit=edits.pop();if(!edit)return;
  selected=edit.selected;inputs.forEach((id,i)=>$(id).value=edit.values[i]);refresh('Last edit undone.');
};
// A pointer drag changes only the lengths of the two neighboring pieces.
// It is one undoable edit. No implicit test or successful crossing is triggered.
let drag=null;
function hitPosition(event){
  const bounds=canvas.getBoundingClientRect();
  return {x:(event.clientX-bounds.left)*720/bounds.width,y:(event.clientY-bounds.top)*530/bounds.height};
}
function jointAt(data,x,y){
  const rowIndex=Math.floor((y-topY)/h);
  const atBadge=y>=topY-54&&y<topY;
  if((rowIndex!==0&&rowIndex!==1)&&!atBadge)return null;
  const r=atBadge?selected:rowIndex;
  const row=data.rows[r],step=span/levels[current].size;
  const index=row.seams.findIndex(n=>Math.abs(x-x0-n*step)<=Math.min(.48*step,27)&&(!atBadge||data.shared.includes(n)));
  if(index<0)return atBadge?null:{r,index};
  return {r,index,row,choices:movable(row,index),start:row.seams[index]};
}
function shiftJoint(hit,split){
  if(!split||split.joint===hit.start){choose(hit.r);return}
  selected=hit.r;
  stash();
  $(inputs[selected]).value=rowChange(hit.row,hit.index,split);
  refresh();
}
function cycleJoint(hit,dir=1){
  if(hit.index<0){choose(hit.r);return}
  if(hit.choices.length<2){
    selected=hit.r;
    refresh('These two bricks have no other legal split. Tap a brick below to rebuild the '+inputs[selected]+' row.');
    return;
  }
  const i=hit.choices.findIndex(c=>c.joint===hit.start);
  shiftJoint(hit,hit.choices[(i+dir+hit.choices.length)%hit.choices.length]);
}
canvas.style.touchAction='pan-y';
canvas.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  const {x,y}=hitPosition(event);
  const hit=jointAt(evaluateRows(),x,y);
  if(!hit)return;
  stopAnimation();
  drag={pointer:event.pointerId,x,hit,preview:null};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
  if(!drag||drag.pointer!==event.pointerId)return;
  const {x}=hitPosition(event),{hit}=drag;
  if(!hit.choices||hit.choices.length<2||(!drag.preview&&Math.abs(x-drag.x)<9))return;
  const at=(x-x0)*levels[current].size/span;
  const target=hit.choices.reduce((a,b)=>Math.abs(b.joint-at)<Math.abs(a.joint-at)?b:a);
  if(target===drag.preview)return;
  drag.preview=target;
  const previous=selected;
  selected=hit.r;
  draw(evaluateRows({[inputs[hit.r]]:rowChange(hit.row,hit.index,target)}));
  selected=previous;
});
canvas.addEventListener('pointerup',event=>{
  if(!drag||drag.pointer!==event.pointerId)return;
  const {hit,preview}=drag;
  drag=null;
  if(preview)shiftJoint(hit,preview);
  else cycleJoint(hit);
});
canvas.addEventListener('lostpointercapture',event=>{
  if(!drag||drag.pointer!==event.pointerId)return;
  drag=null;draw(evaluateRows());
});
document.querySelectorAll('[data-row]').forEach(button=>{
  button.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight');
  button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const data=evaluateRows(),r=+button.dataset.row,row=data.rows[r];
    const shared=row.seams.findIndex(n=>data.shared.includes(n));
    const movableIndex=row.seams.findIndex((_,i)=>movable(row,i).length>1);
    const index=shared>=0&&movable(row,shared).length>1?shared:movableIndex;
    if(index<0){selected=r;refresh('Select a brick size to rebuild this row.');return}
    cycleJoint({r,row,index,start:row.seams[index],choices:movable(row,index)},event.key==='ArrowLeft'?-1:1);
  });
});

$('test').onclick=()=>{
  const data=evaluateRows(), error=feedback(data);
  const ok=data.rows.every(row=>row.ok);
  const input=ok?data.rows.map(row=>row.bricks.join('+')||'empty').join(' / '):'Invalid row';
  stopAnimation();
  if(error)animate(440,t=>failedTest(data,t));
  else drive(data);
  record(input,error||'No matching seams. Both rows cover the span with '+data.count+' pieces.',error?null:data.count);
};
start();
if(location.hash==='#stagger'||location.hash==='#align'){
  $('top').value=location.hash==='#stagger'?'2 4 2':'4 4';refresh();
  $('test').click();
}

})();

// Independent from the brick puzzle. This illustration runs entirely in the current tab.
;(() => {
  'use strict';
  const extras = document.querySelector('body.span main#lab > .extras');
  if (!extras || document.getElementById('bridge-lab')) return;

  const lab = document.createElement('section');
  lab.id = 'bridge-lab';
  lab.setAttribute('aria-labelledby', 'bl-title');
  lab.innerHTML = `
    <div class="bl-heading">
      <div>
        <p class="bl-eyebrow"><span aria-hidden="true"></span> Bridge physics</p>
        <h2 id="bl-title">How far will it bend?</h2>
      </div>
      <p>Drag the cart across a 12 m span. Change the load or the depth of the girder, then compare the curves.</p>
    </div>
    <div class="bl-workbench">
      <div class="bl-view">
        <div class="bl-sky">
          <canvas id="bl-canvas" width="2000" height="1050" role="img" aria-label="A cart crossing a simply supported beam" aria-describedby="bl-caption"></canvas>

        </div>
        <div class="bl-legend" id="bl-caption">
          <span class="bl-scale">Drop shown at 14×</span>
          <span>Bending stress</span>
          <span class="bl-ramp">0 <i aria-hidden="true"></i> 112 MPa</span>
        </div>
        <dl class="bl-stats">
          <div><dt>Drop at cart</dt><dd><b id="bl-drop"></b> mm</dd><dd class="bl-diff" id="bl-drop-diff"></dd></div>
          <div><dt>Peak stress</dt><dd><b id="bl-stress"></b> MPa</dd><dd class="bl-diff" id="bl-stress-diff"></dd></div>
          <div><dt>Stiffness EI</dt><dd><b id="bl-stiffness"></b> MN·m²</dd><dd class="bl-diff" id="bl-stiffness-diff"></dd></div>
        </dl>
      </div>
      <div class="bl-desk">
        <div class="bl-controls-title">
          <h3>Run an experiment</h3>
          <button id="bl-reset" type="button">Reset</button>
        </div>
        <div class="bl-adjust">
          <label for="bl-position">Cart position <span id="bl-position-value">6.0 m</span></label>
          <input type="range" id="bl-position" min="0" max="12" step="0.1" value="6" aria-label="Cart position in meters from the left support">
          <div aria-hidden="true"><span>0 m</span><span>12 m</span></div>
        </div>
        <div class="bl-adjust">
          <label for="bl-force">Cart load <span id="bl-force-value">8.0 kN</span></label>
          <input type="range" id="bl-force" min="1" max="12" step="0.5" value="8" aria-label="Cart load in kilonewtons">
          <div aria-hidden="true"><span>1 kN</span><span>12 kN</span></div>
        </div>
        <div class="bl-adjust">
          <label for="bl-depth">Girder depth <span id="bl-depth-value">160 mm</span></label>
          <input type="range" id="bl-depth" min="140" max="320" step="10" value="160" aria-label="Girder depth in millimeters">
          <div aria-hidden="true"><span>140 mm</span><span>320 mm</span></div>
        </div>
        <div class="bl-buttons">
          <button type="button" id="bl-go">Drive across</button>
          <button type="button" id="bl-pin" aria-pressed="false">Pin curve</button>
        </div>
        <p id="bl-reference" hidden></p>
        <p id="bl-status" role="status" aria-atomic="true"></p>
      </div>
    </div>
    <div class="bl-prompt">
      <div><h3>What if the girder were twice as deep?</h3>
        <p>Compare 160 mm and 320 mm girders under the same 8 kN load at the center.</p>
      </div>
      <button type="button" id="bl-compare">Compare depths <span aria-hidden="true">↗</span></button>
    </div>
    <p class="bl-assumption">Educational model only. One point load on a uniform, simply supported beam. Each frame assumes the cart is at rest.</p>
    <details class="bl-method">
      <summary>How the model works</summary>
      <div>
        <p><b>What changes.</b> The cart applies a downward force at its center. A dashed white line shows the unloaded beam. The colored strip shows the magnitude of the outer surface bending stress, from blue to gold to orange. The shape magnifies vertical movement 14 times. The readouts use the calculated values.</p>
        <p><b>What stays fixed.</b> The span is 12 m. The rectangular girder is 100 mm wide. Its elastic modulus E is 200 GPa. Its bending stiffness is E multiplied by the second moment of area I. For this shape, I equals width times depth cubed, divided by 12.</p>
        <p><b>How to check a result.</b> For force P at distances a and b from the two ends of span L, the drop under the force is P a² b² / (3 E I L). Peak stress is (P a b / L) × depth / (2 I). Use newtons and meters to get meters and pascals. The largest drop along the beam can occur away from the cart.</p>
        <p><b>What this leaves out.</b> This small-deflection beam model omits self-weight, vibration, joint behavior, material limits and the wheel spacing. It is separate from the puzzle and cannot evaluate a real structure.</p>
      </div>
    </details>`;
  extras.before(lab);
  const byId = name => lab.querySelector('#bl-' + name);
  const canvas = byId('canvas'), context = canvas.getContext('2d');
  const position = byId('position'), force = byId('force'), depth = byId('depth');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const L = 12, E = 200e9, B = 0.1, magnification = 14;
  const W = 1000, H = 525, left = 100, right = 900, track = 230, scale = (right-left) / L;
  const clamp = (x, low, high) => Math.min(high, Math.max(low,x));

  // Euler-Bernoulli solution for a simply supported beam with one point force.
  // Sign convention: positive deflection points down. All mechanics use SI.
  // https://courses.grainger.illinois.edu/tam251/fa2016/BeamDeflectionTables.pdf
  // https://mechref.engr.illinois.edu/sol/bending.html
  function beam(a, kN, depthMM) {
    const b = L-a, P = kN*1000, d = depthMM/1000;
    const I = B*d*d*d/12, EI = E*I;
    function deflect(x) {
      const along = x<=a ? x : L-x;
      const opposite = x<=a ? b : a;
      return P*opposite*along*(L*L-opposite*opposite-along*along)/(6*EI*L);
    }
    function stress(x) {
      const moment = P*Math.min(b*x, a*(L-x))/L;
      return moment*d/(2*I)/1e6;
    }
    const ordinate = x => track+deflect(clamp((x-left)/scale,0,L))*scale*magnification;
    return { a, kN, depthMM, ordinate, stress, drop:deflect(a)*1000, peak:stress(a), EI:EI/1e6 };
  }
  let snapshot = null, active = false, paused = false, frame = 0, lastPaint = 0;
  let cart = 6, pointer = null;
  const calculate = () => beam(cart,force.valueAsNumber,depth.valueAsNumber);

  // Paint the still landscape once. Every moving frame redraws only the beam,
  // the articulated vehicle and its measurement marks over this backing canvas.
  const backdrop = document.createElement('canvas');
  backdrop.width=canvas.width; backdrop.height=canvas.height;
  let g=backdrop.getContext('2d');
  const TAU = 2*Math.PI;
  function rect(x,y,w,h,r,c) {
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
  }
  function ellipse(x,y,rx,ry,c) {
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill();
  }
  function poly(pts,c,width) {
    g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke()}
    else{g.closePath();g.fillStyle=c;g.fill()}
  }
  function ramp(x1,y1,x2,y2,colors) {
    const gr=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((color,i)=>gr.addColorStop(i/(colors.length-1),color));
    return gr;
  }
  function glow(x,y,r,c) {
    const gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,c);gr.addColorStop(1,c.substring(0,7)+'00');ellipse(x,y,r,r,gr);
  }
  function text(s,x,y,size,color) {
    g.font='650 '+size+'px "DM Sans", system-ui, sans-serif';
    g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y);
  }
  function drawLandscape(){
    let seed=782;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    g.scale(2,2);
    g.fillStyle=ramp(0,0,0,337,['#07162d','#182e51','#564966','#d58569','#ffcf86']);
    g.fillRect(0,0,W,H);
    glow(735,225,305,'#f89f706b');
    for(let i=0;i<199;i++){
      const x=rand()*W,y=rand()*192,r=rand()**3*1.5+.4;
      ellipse(x,y,r,r,'rgba(248,242,221,'+(.22+rand()*.55)+')');
    }
    // Last light above the distant ridge.
    ellipse(737,183,62,62,ramp(710,120,718,243,['#fff3b5','#ffb057','#d66f5b']));
    for(let i=0;i<8;i++){
      rect(643+i*6,184+7*i,170,1+i*.25,1,'#8653728c');
    }
    for(let i=0;i<21;i++){
      rect(rand()*W,134+rand()*102,rand()*163+34,rand()*4+1,4,'#f9cb9c38');
    }
    for(const [base,amp,offset,shade] of [[210,90,3,'#6c5166'],[253,109,10,'#393752'],[283,115,15,'#22334d']]){
      const heights=Array.from({length:23},(_,i)=>{
        const x=i*46;
        const ridge=(1-Math.cos(i*.44+offset))*.25+rand()*.46;
        return [x,base-amp*ridge+50*Math.sin(Math.PI*i/22)];
      });
      poly([[0,347],...heights,[W,347]],shade);
      for(let i=1;i<22;i++){
        const [x,y]=heights[i],next=heights[i+1];
        if(y<next[1])poly([[x,y],next,[x-22,y+55]],'#ffe2b315');
      }
    }
    for(const side of [false,true]){
      g.save();if(side){g.translate(W,0);g.scale(-1,1)}
      for(let i=0;i<26;i++){
        const x=rand()*389,y=270+rand()*66,w=9+rand()*19;
        rect(x,y,w,117,1,'#182643');
        for(let j=0;j<7;j++)if(rand()>.34)rect(x+4,y+6+j*8,3+rand()*7,2,1,'#ffbf75aa');
      }
      g.restore();
    }
    g.fillStyle=ramp(0,342,0,H,['#285676','#17314b','#10283d','#0c1c32']);
    g.fillRect(0,342,W,H-342);
    for(let i=0;i<270;i++){
      const x=rand()*W,y=345+rand()*139;
      const c=Math.abs(x-718)<rand()*119?'#f7be7885':rand()>.5?'#9ad5e63b':'#09223e61';
      rect(x,y,5+rand()*51,rand()*2+.6,1,c);
    }
    for(const side of [false,true]){
      g.save();
      if(side){g.translate(W,0);g.scale(-1,1)}
      poly([[0,238],[97,245],[151,428],[0,455]],'#091930');
      poly([[0,294],[70,269],[109,381],[52,357],[0,375]],'#162c48');
      poly([[57,422],[110,273],[128,273],[162,422]],'#284061');
      poly([[81,280],[115,280],[128,407],[66,407]],'#5c6978');
      poly([[78,281],[94,281],[86,406],[64,406]],'#b0b7b6');
      rect(46,406,107,17,4,'#162d47');rect(47,406,106,5,2,'#697d87');
      rect(62,270,76,16,3,'#697c8a');rect(62,270,76,4,2,'#b4c1c4');
      rect(81,262,38,10,2,'#1a2b42');
      rect(0,track,98,19,1,'#283a4a');rect(0,track,99,5,2,'#d1d5c1');
      rect(11,320,15,3,1,'#ffd27d');glow(19,320,19,'#ffb8416b');
      g.restore();
    }
    // Horizontal distance scale.
    rect(0,420,W,105,0,ramp(0,420,0,H,['#09193200','#061528dd','#061528']));
    poly([[left,458],[right,458]],'#869bab',1.7);
    for(let i=0;i<=12;i++){
      const x=left+i*scale;
      rect(x-1,450,2,i%3?11:17,1,'#c5d1dc');
      if(i%3===0)text(i+' m',x,491,24,'#f3f2e8');
    }
  }
  const heatStops=[[72,206,245],[255,210,95],[255,125,62]];
  function heat(stress) {
    const t=clamp(stress/56,0,2),i=t>1?1:0;
    return 'rgb('+heatStops[i].map((v,k)=>Math.round(v+(heatStops[i+1][k]-v)*(t-i))).join(',')+')';
  }
  function cartBody(x,m){
    // Each wheel touches its own point on the bent deck. The cart body follows
    // the chord between the two wheel centers, even when one is on an approach.
    const front=m.ordinate(x+40),rear=m.ordinate(x-40);
    const centerY=(front+rear)/2;
    const tilt=Math.atan2(front-rear,80), wheelOffset=Math.hypot(40,(front-rear)/2);
    g.save();g.translate(x,centerY);g.rotate(tilt);
    ellipse(0,-4,67,6,'#02081271');
    rect(-59,-37,118,21,5,'#081328');
    rect(-63,-43,126,18,5,ramp(0,-44,0,-26,['#ffde84','#ffae29','#d47721']));
    rect(-55,-37,110,3,1,'#ffe5a3');
    rect(-63,-35,11,6,2,'#ff6e57');rect(53,-35,11,6,2,'#fffed3');
    poly([[13,-46],[17,-77],[37,-77],[55,-54],[55,-43]],'#f2a225');
    poly([[20,-51],[23,-72],[35,-72],[47,-54],[45,-51]],'#164161');
    poly([[24,-72],[35,-72],[42,-62],[24,-65]],'#78cadb');
    rect(11,-79,28,5,2,'#ffcf5c');
    rect(21,-49,9,2,1,'#7c501b');
    const high=10+m.kN*2.65;
    rect(-55,-43-high,61,high,4,ramp(-53,-81,2,-42,['#fff2a8','#ffcc59','#f8a52d']));
    for(let j=4;j<high-2;j+=6)rect(-53,-43-j,56,2,1,'#ad701b7d');
    for(const x of [-46,-9])rect(x,-43-high,5,high,1,'#5a491e');
    for(const w of [-wheelOffset,wheelOffset]){
      g.save();g.translate(w,-14);
      ellipse(0,0,16,16,'#061427');ellipse(0,0,10,10,'#c4d0d3');
      ellipse(0,0,7,7,'#344558');ellipse(0,0,3,3,'#ffcd63');
      g.rotate((x-left)/14);
      for(let k=0;k<5;k++){g.rotate(TAU/5);ellipse(0,-7.5,1.2,1.2,'#071a2e')}
      g.restore();
    }
    g.restore();
    // The arrow stays vertical, even at a sloped section.
    const top=centerY-108;
    poly([[x,top-26],[x,top]],'#ffdb78',5);
    poly([[x-9,top-5],[x+9,top-5],[x,top+9]],'#ffdb78');
    rect(x-56,top-72,112,39,11,'#07172ded');
    text(m.kN.toFixed(1)+' kN',x,top-52,24,'#ffe197');
  }
  function draw(m){
    const x=left+m.a*scale;
    g.drawImage(backdrop,0,0,W,H);
    const girder=12+m.depthMM*.052, length=128;
    const outline=Array.from({length:length+1},(_,i)=>{
      const u=left+(right-left)*i/length;
      return [u,m.ordinate(u)];
    });
    const shift=dy=>outline.map(([u,v])=>[u,v+dy]);
    const shade=g.createLinearGradient(left,0,right,0);
    for(let i=0;i<=48;i++)shade.addColorStop(i/48,heat(m.stress(L*i/48)));
    // A single idealized beam and its stress strip, not separate structural members.
    g.save();
    g.lineJoin='round';g.lineCap='butt';
    poly([...outline,...shift(girder+4).reverse()],'#08172b');
    poly(shift(girder/2+3),'#1b3141',girder-3);
    poly(shift(girder-2),shade,6);
    poly(shift(girder/2),shade,Math.max(4,girder-13));
    poly(shift(4),'#a6bac6',4);
    for(const u of [left,right]){
      rect(u-14,track+girder+2,28,32-girder,2,'#223950');
      rect(u-20,track+girder+2,40,4,2,'#afc4d5');
    }
    g.setLineDash([9,8]);poly([[left,track-2],[right,track-2]],'#fffff2c4',2);
    g.setLineDash([7,6]);poly([[x,m.ordinate(x)+girder+6],[x,448]],'#ffe1939c',2);
    if(snapshot){
      g.setLineDash([14,9]);
      const pinned=outline.map(([u])=>[u,snapshot.ordinate(u)]);
      poly(pinned,'#0b192bab',7);poly(pinned,'#fff8de',4.3);
    }
    g.restore();
    ellipse(x,458,12,12,'#0b1b33');ellipse(x,458,8,8,'#ffda75');
    cartBody(x,m);
  }

  drawLandscape();
  g=context;g.scale(2,2);
  const go=byId('go'),pin=byId('pin'),status=byId('status'),reference=byId('reference');
  function readout(id,value,digits,pinned){
    byId(id).textContent=value.toFixed(digits);
    const delta=byId(id+'-diff');
    if(pinned==null){delta.textContent='';return}
    const diff=+(value-pinned).toFixed(digits);
    delta.textContent=(diff>0?'+':'')+diff.toFixed(digits)+' vs pin';
  }
  function refresh(){
    const m=calculate();
    position.value=cart.toFixed(1);
    byId('position-value').textContent=cart.toFixed(1)+' m';
    byId('force-value').textContent=m.kN.toFixed(1)+' kN';
    byId('depth-value').textContent=m.depthMM+' mm';
    readout('drop',m.drop,1,snapshot?.drop);
    readout('stress',m.peak,1,snapshot?.peak);
    readout('stiffness',m.EI,2,snapshot?.EI);
    draw(m);
  }
  function describe(message){
    status.textContent=message;
    canvas.setAttribute('aria-label','Cart at '+cart.toFixed(1)+' meters on a 12 meter beam. Drop under the cart is '+byId('drop').textContent+' millimeters. Peak surface stress is '+byId('stress').textContent+' megapascals.');
    go.textContent=motion.matches?(cart>=L?'Return to start':'Step 1 m'):active?'Pause':cart>=L?'Replay':paused?'Resume':'Drive across';
    go.dataset.action=active?'pause':cart>=L?'replay':'drive';
    reference.hidden=!snapshot;
    pin.setAttribute('aria-pressed',String(!!snapshot));
    pin.textContent=snapshot?'Clear pin':'Pin curve';
    if(snapshot)reference.textContent='Pinned curve · '+snapshot.a.toFixed(1)+' m · '+snapshot.kN.toFixed(1)+' kN · '+snapshot.depthMM+' mm girder';
  }
  function explain(){
    if(cart===0||cart===L)return 'The cart is over a support. The load goes straight into that support, so the beam stays level.';
    if(cart===6)return 'At the center, both supports carry half the cart load. Drop under the cart is greatest here.';
    const near=cart<6?'left':'right';
    const share=Math.round(Math.max(cart,L-cart)/L*100);
    return 'The '+near+' support carries about '+share+'% of the load. Move toward the center to increase the drop.';
  }
  function pause(){
    cancelAnimationFrame(frame);
    if(active)paused=true;
    active=false;
  }
  function tick(now){
    if(!active)return;
    if(!lab.isConnected){pause();return}
    if(now-lastPaint<30){frame=requestAnimationFrame(tick);return}
    // Constant 2 m/s viewing speed. The elastic solution does not depend on frame rate.
    cart=Math.min(L,cart+(now-lastPaint)/500);
    lastPaint=now;
    refresh();
    if(cart>=L){
      active=false;paused=false;
      describe('Crossing complete. Replay or move the cart to inspect another position.');
    }else frame=requestAnimationFrame(tick);
  }
  go.addEventListener('click',()=>{
    if(active){pause();describe('Paused at '+cart.toFixed(1)+' m. '+explain());return}
    if(motion.matches){
      cart=cart>=L?0:Math.min(L,cart+1);
      refresh();describe('Step mode. '+explain());return;
    }
    if(!paused||cart>=L)cart=0;
    active=true;paused=false;
    refresh();describe('Crossing the span. Pause to inspect the readings or adjust the load as the cart moves.');
    lastPaint=performance.now();
    frame=requestAnimationFrame(tick);
  });
  function inspect(value){
    pause();
    cart=clamp(Math.round(value*10)/10,0,L);
    paused=cart>0&&cart<L;
    refresh();describe(explain());
  }
  position.addEventListener('input',()=>inspect(position.valueAsNumber));
  for(const el of [force,depth])el.addEventListener('input',()=>{
    refresh();
    if(!active)describe(snapshot?'Compare the new values with the pinned reading.':explain());
  });
  function drag(e){
    const box=canvas.getBoundingClientRect();
    inspect(((e.clientX-box.left)*W/box.width-left)/scale);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);drag(e);
  });
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer)drag(e)});
  canvas.addEventListener('lostpointercapture',()=>{pointer=null});
  pin.addEventListener('click',()=>{
    pause();
    snapshot=snapshot?null:calculate();
    refresh();
    describe(snapshot?'The white curve is pinned. Adjust the controls to see the difference.':'Pin cleared. '+explain());
  });
  byId('compare').addEventListener('click',()=>{
    pause();paused=false;
    cart=6;force.value='8';depth.value='320';
    snapshot=beam(6,8,160);
    refresh();
    describe('Twice the depth gives eight times the stiffness. Drop falls from '+snapshot.drop.toFixed(1)+' to '+calculate().drop.toFixed(1)+' mm.');
    if(canvas.getBoundingClientRect().top<0)lab.scrollIntoView({block:'start'});
  });
  function reset(){
    pause();paused=false;snapshot=null;
    cart=6;force.value='8';depth.value='160';
    refresh();
    describe(motion.matches?'Step mode is on. Move the cart one meter at a time or drag it to inspect any point.':'Pin this curve to compare it with your next experiment.');
  }
  byId('reset').addEventListener('click',reset);
  function interrupt(){
    if(active)pause();
    describe(motion.matches?'Step mode is on. Press Step 1 m to move the cart.':explain());
  }
  motion.addEventListener('change',interrupt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)interrupt()});
  reset();
  if(document.fonts)document.fonts.ready.then(()=>{if(lab.isConnected)refresh()});
})();
