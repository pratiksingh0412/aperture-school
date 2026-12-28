(() => {
'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),keys=params.getAll('project');
const range=(id,text,a,b,x,step=1)=>'<label class="range" for="'+id+'">'+text+' <output for="'+id+'" id="'+id+'Value"></output></label><input id="'+id+'" type="range" min="'+a+'" max="'+b+'" value="'+x+'" step="'+step+'">';
const check=(id,txt)=>'<label class="box"><input type="checkbox" id="'+id+'"><span>'+txt+'</span></label>';
const set=(id,value)=>{$(id).textContent=value};
function val(id,unit=''){
 const n=$(id).valueAsNumber;
 set(id+'Value',n+unit);$(id).setAttribute('aria-valuetext',n+unit);return n
}
const ice='#ecf3ff',muted='#b6cce5',gold='#ffd487',mint='#78eed6',blue='#7cb8ff',peach='#ffac9e',dark='#09162d';
function text(x,y,label,col=ice,s=14,anchor='middle'){
 return '<text text-anchor="'+anchor+'" x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+s+'" font-weight="650">'+label+'</text>'
}
function line(x,y,a,b,c,w=1,d=''){
 return '<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'
}
function circle(x,y,r,c,b='none',w=1){
 return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'
}
function poly(points,c,b='none',w=1){return '<polygon fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" points="'+points.map(a=>a.join(',')).join(' ')+'"/>'}
function rect(x,y,w,h,c,r=4,s='none'){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" stroke="'+s+'"/>'}
function svg(art,alt,height=300){return '<svg role="img" aria-label="'+alt+'" viewBox="0 0 400 '+height+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#162854"/><stop offset="1" stop-color="#b06162"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffc97a" stop-opacity=".67"/><stop offset="1" stop-color="#ffc97a" stop-opacity="0"/></radialGradient></defs>'+art+'</svg>'}
const series=(n,func)=>Array.from({length:n},(_,i)=>func(i)).join('');
let notes=[],lastPass=false;
function testAttempt(){
 try{window.aperturePassport?.record(id,'sample',lastPass)}catch{/* The local check can run independently. */}
}
function result(old,newer,pass,reason,detail=[],label='Test again'){
 lastPass=pass;set('checked','');set('old',old);set('current',newer);set('state',pass?'Test passed':label);$('state').className=pass?'pass':'retry';set('why',reason);
 notes=['First attempt · '+old,'Current result · '+newer,'Check · '+$('state').textContent,reason,'',...detail];
}
function stage(html){$('diagram').innerHTML=html}
function lamp(){
 const raw=[84,58,49,52,48,33,48,51,57,86];
 const state=(on,off)=>{
  let lit=false,changes=0;
  const steps=raw.map(x=>{
   const before=lit;
   if(x<=on)lit=true;
   else if(x>=off)lit=false;
   if(before!==lit)changes++;
   return {lit,change:before!==lit};
  });
  return {steps,changes};
 };
 const first=state(49,50);
 $('controls').innerHTML=range('on','Switch on at or below',30,49,49)+range('off','Switch off at or above',50,90,50)+range('sample','Inspect reading',1,10,7);
 return ()=>{
  const on=val('on'),off=val('off'),i=val('sample')-1,run=state(on,off),lit=run.steps[i].lit,mid=raw[i]>on&&raw[i]<off;
  const light=lit?gold:'#647f99',x=j=>28+38.2*j;
  let art=rect(0,0,400,112,'url(#twilight)',2)+series(26,j=>circle(12+j*15,7+(j*19)%55,1+j%2*.5,ice))+
   poly([[0,93],[63,64],[86,77],[155,49],[215,91],[272,75],[400,93],[400,112],[0,112]],'#102640')+
   rect(0,91,400,30,'#124365',0)+series(16,j=>line((j*37)%380,95+(j*8)%25,(j*37)%380+19,95+(j*8)%25,'#7fc5e254',2))+
   (lit?circle(91,43,66,'url(#glow)')+poly([[92,38],[194,9],[194,61],[92,46]],'#ffd38040'):'')+
   poly([[74,97],[82,49],[101,49],[109,97]],ice)+poly([[78,77],[80,63],[103,63],[106,77]],'#db7562')+
   rect(80,30,23,20,light,2,dark)+poly([[75,31],[92,19],[108,31]],dark)+line(71,51,111,51,dark,4)+
   text(240,38,'Reading '+(i+1)+' · '+raw[i],ice,17,'start')+text(240,64,lit?'Light ON':'Light OFF',lit?gold:ice,18,'start')+
   text(240,86,mid?'Held from prior state':'Threshold reached',ice,13,'start')+
   rect(x(i)-17,129,34,168,'#1a3557',6,'#5485b3')+text(15,144,'Sensor readings',muted,13,'start')+
   series(10,j=>text(x(j),168,raw[j],i===j?gold:ice,14));
  for(const [row,y,name] of [[first,200,'First'],[run,263,'Revision']]){
   art+=text(14,y-10,name+' · '+row.changes+' switches',ice,14,'start');
   art+=series(10,j=>{
    const cell=row.steps[j];return rect(x(j)-15,y,30,25,cell.lit?gold:'#203953',5,cell.change?mint:'#5e748d')+
     text(x(j),y+17,cell.change?(cell.lit?'↑':'↓'):(cell.lit?'●':'–'),cell.lit?dark:ice,16)
   });
  }
  const summary=s=>s.steps.map(x=>x.lit?'on':'off').join(', ');
  stage(svg(art,'Reading '+(i+1)+' at '+raw[i]+'. First '+summary(first)+'. Revision '+summary(run)+'.',304)+'<p class="legend">↑ On switch &nbsp; ↓ Off switch &nbsp; ● Held on &nbsp; – Held off</p>');
  const pass=run.changes===2&&!run.steps.at(-1).lit&&run.steps[5].lit;
  const why=pass?'The light switches once at dusk and once at dawn. Inside the gap it remembers its last state. Compare readings 5 and 7.':
   !run.steps[5].lit?'The lamp missed dusk. Raise the on threshold until the dimmest sample turns it on.':
   run.steps.at(-1).lit?'The light is still on at dawn. Lower the off threshold to bring it within the daylight readings.':
   'Small changes near the cutoff trigger extra switches. Widen the gap between on and off. Inside that gap, the light keeps its previous state.';
  result(first.changes+' switches',run.changes+' switches',pass,why,['On ≤ '+on+' · Off ≥ '+off,'Sensor · '+raw.join(', '),'First · '+summary(first),'Revised · '+summary(run)]);
 };
}
function sorter(){
 // Ten fixed illustrated objects. These are deterministic feature scores, not classifier predictions from a service.
 const parts=[['G',1,95],['W',0,8],['W',1,21],['G',0,80],['G',1,73],['W',1,43],['G',0,95],['W',0,15],['G',1,44],['W',0,10]];
 const name=x=>x==='G'?'Gear':'Washer';
 const predict=(blueTable,edge,weight)=>(weight*edge+(100-weight)*(blueTable?90:10)>=5000?'G':'W');
 const object=(x,y,type,size)=>{
  const points=Array.from({length:32},(_,i)=>{const r=size*((i%4<2)?1:.76);return [x+r*Math.cos(Math.PI*i/16),y+r*Math.sin(Math.PI*i/16)]});
  return (type==='G'?poly(points,ice,dark,1.4):circle(x,y,size*.88,ice,dark,1.4))+circle(x,y,size*.37,dark);
 };
 const wrong=(w)=>parts.map(([part,bg,edge])=>predict(bg,edge,w)!==part);
 const first=wrong(15),count=x=>x.filter(Boolean).length;
 $('controls').innerHTML=range('shape','Weight on shape',0,100,15,5)+'<p class="minor">The rest goes to table color. The same ten objects stay out of training.</p>'+check('hide','Cover the gear to inspect the background');
 return ()=>{
  const w=val('shape','%'),cover=$('hide').checked,now=wrong(w);
  const outcomes=parts.map((p,j)=>first[j]?(now[j]?'Still wrong':'Fixed'):(now[j]?'New error':'Correct'));
  const pair=[0,1].map(bg=>predict(bg,cover?50:81,w));
  let art=text(12,22,cover?'Cover test · hidden edges':'Same gear, two backgrounds',ice,15,'start');
  art+=series(2,i=>{
   let x=i*192+10;
   return rect(x,35,186,73,i?'#275592':'#b06a38',10)+
    (cover?rect(x+12,48,47,47,dark,5):object(x+36,72,'G',23))+text(x+121,64,i?'Blue table':'Gold table',ice,14)+text(x+121,87,name(pair[i]),ice,17);
  });
  art+=text(12,139,'Ten reserved examples',ice,15,'start')+series(10,i=>{
   const x=42+79*(i%5),y=179+84*Math.floor(i/5);
   return rect(x-27,y-24,55,46,parts[i][1]?'#275592':'#b06a38',6)+object(x,y-1,parts[i][0],19)+
    text(x,y+42,outcomes[i],now[i]?peach:first[i]?mint:ice,13);
  });
  stage(svg(art,'Pair predictions '+pair.map(name).join(', ')+'. Reserved results '+outcomes.join(', '),320)+'<p class="legend">Illustrative scores only. No photos, webcam, training or remote model.</p>');
  const pass=count(now)<count(first)&&pair.every(x=>x==='G')&&!cover;
  const why=cover?'Both objects are hidden. What answer could a model give using the table alone? Uncover them before judging the comparison.':
   pair[0]!==pair[1]?'The identical gear gets two labels. Put more weight on its teeth and less on the table.':pass?'Both backgrounds now agree. Check the ten examples for new errors too. A better total can hide a new mistake.':'Check that both backgrounds say gear and the ten examples have fewer errors.';
  result(count(first)+'/10 errors',count(now)+'/10 errors',pass,why,['Shape weight · '+w+'%','Background test · '+pair.map(name).join(' / ')+(cover?' (covered)':''),...outcomes.map((a,i)=>'Object '+(i+1)+' · '+name(parts[i][0])+' · '+a)]);
 };
}
function stand(){
 const tilt=20*Math.PI/180,angle=Math.sin(tilt),upright=Math.cos(tilt),projection=75*angle,plug=12;
 $('controls').innerHTML=range('base','Base depth',36,94,36,2)+range('gap','Cable opening',4,26,6,2)+
  '<div class="views" role="group" aria-label="Drawing view"><button id="drawing" type="button" aria-pressed="true">Front + side</button><button id="solid" type="button" aria-pressed="false">3D view</button></div>';
 let solid=false;
 function render(){
  const depth=val('base',' mm'),gap=val('gap',' mm'),margin=depth/2-projection,clearance=(gap-plug)/2;
  const steady=margin>0,fits=clearance>=1;
  const side=299,face=100,cy=205;
  let art='';
  if(!solid){
   art+=text(face,23,'Front',ice,15)+text(side,23,'Side · 20°',ice,15)+line(200,15,200,269,'#394b67')+
    rect(face-36,cy-23-150*upright,72,150*upright,'#244775',8,blue)+
    rect(face-30,cy-16-150*upright,60,117,'#142856',5)+
    rect(face-6,cy-24,plug,47,gold,1)+line(face,cy+12,face,cy+34,gold,3)+
    rect(face-47,cy-20,47-gap/2,31,'#347576',2,mint)+rect(face+gap/2,cy-20,47-gap/2,31,'#347576',2,mint)+
    text(face,258,gap+' mm opening',fits?mint:peach,15)+
    line(side-72,cy+11,side+78,cy+11,muted)+
    rect(side-depth/2,cy-20,depth,31,'#28605d',2,mint)+line(side-18,cy-26,side-18,cy+21,gold,1.6,'3 3')+line(side+18,cy-26,side+18,cy+21,gold,1.6,'3 3')+
    '<g transform="translate('+side+' '+(cy-23)+') rotate(20)">'+rect(-5,-150,10,150,'#234777',3,blue)+'</g>'+
    line(side,cy-23,side,cy-141,muted,1,'4 3')+
    line(side+projection,cy-23-75*upright,side+projection,cy+24,steady?mint:peach,2,'5 3')+
    circle(side+projection,cy-23-75*upright,5,steady?mint:peach)+
    text(side,251,depth+' mm base',steady?mint:peach,15)+text(side,272,'Dashes · original 36',gold,13);
  }else{
   const p=([x,y,z])=>[176+1.52*x+.84*y,235+.29*x-.5*y-1.15*z];
   const panel=(verts,c,edge)=>poly(verts.map(p),c,edge,1.2);
   function slab(x0,x1,y0,y1,z,h,c){
    return panel([[x0,y0,z],[x1,y0,z],[x1,y0,z+h],[x0,y0,z+h]],c,mint)+
    panel([[x1,y0,z],[x1,y1,z],[x1,y1,z+h],[x1,y0,z+h]],'#154652',mint)+
    panel([[x0,y0,z+h],[x1,y0,z+h],[x1,y1,z+h],[x0,y1,z+h]],'#286c6e',mint);
   }
   art+=text(16,23,'Fixed 20° tilt',muted,15,'start')+text(383,23,'Depth '+depth+' mm',ice,15,'end');
   art+=series(9,i=>line(...p([-85,-60+i*15,0]),...p([85,-60+i*15,0]),'#263753'))+
    series(11,i=>line(...p([-80+i*16,-60,0]),...p([-80+i*16,60,0]),'#263753'));
   art+=slab(-47,-gap/2,-depth/2,depth/2,0,20,'#236669')+slab(gap/2,47,-depth/2,depth/2,0,20,'#236669');
   const device=(x,h,dy=0)=>[x,angle*h+dy,20+upright*h];
   art+=panel([device(-36,0),device(36,0),device(36,150),device(-36,150)],'#284f80',blue)+
    panel([device(36,0),device(36,0,8),device(36,150,8),device(36,150)],'#15355d',blue)+
    panel([device(-36,150),device(36,150),device(36,150,8),device(-36,150,8)],'#5883bc',blue)+
    panel([device(-31,12),device(31,12),device(31,141),device(-31,141)],'#122449',blue)+
    panel([[-6,0,20],[6,0,20],[6,-depth/2-13,11],[-6,-depth/2-13,11]],gold,gold)+
    line(...p(device(0,75)),...p([0,projection,0]),steady?mint:peach,2.5,'4 5')+
    circle(...p(device(0,75)),5,steady?mint:peach)+text(388,289,'Opening '+gap+' mm',fits?mint:peach,15,'end');
  }
  stage(svg(art,'Phone at 20 degrees. Base depth '+depth+' millimeters. Opening '+gap+' millimeters. Center projects '+projection.toFixed(1)+' millimeters behind the center line.')+
   '<p class="legend">Projection · '+projection.toFixed(1)+' mm from center &nbsp; / &nbsp; Plug · 12 mm wide</p>');
  result('Overhang · 7.7 mm',steady?'Inside · '+margin.toFixed(1)+' mm':'Overhang · '+(-margin).toFixed(1)+' mm',steady&&fits,
    !steady?'The phone center projects beyond the base. Increase its depth without changing the tilt.':
    !fits?'The projection fits. Widen the opening until the plug has at least 1 mm on each side.':
    'The center falls inside the base and the plug fits. Test actual balance, friction and cable routing on a physical prototype.',
    ['Phone · 150 mm high, fixed 20° tilt','Front view · '+gap+' mm slot, '+clearance+' mm per side','Side view · '+depth+' mm base, '+margin.toFixed(1)+' mm stability margin','Simplified geometry only. The stand mass and cable forces are not included.']);
  $('current').textContent+=' · '+clearance+' mm/side';
 }
 for(const id of ['drawing','solid'])$(id).onclick=()=>{
  solid=id==='solid';$('drawing').setAttribute('aria-pressed',String(!solid));$('solid').setAttribute('aria-pressed',String(solid));render()
 };
 return render;
}
function concertPass(){
 $('controls').innerHTML='<div class="views" role="group" aria-label="Layout width"><button id="narrow" type="button" aria-pressed="true">Up to 320 px</button><button id="wide" type="button" aria-pressed="false">Fit screen</button></div>'+
 '<p class="minor">Use Tab to reach the chooser. Select a show with the arrow keys. Press Tab again and Enter on Confirm.</p>';
 stage('<div class="layout"><div id="strip"><p>First version · 440 px</p><div aria-hidden="true" class="cut"><div>Pick a show <b>Confirm →</b></div></div><div class="passcase"><p>Working version · <span id="width"></span></p><label for="show">Choose a show</label><select id="show" size="3"><option selected value="">Select one</option><option>Midnight Keys</option><option>Neon Quartet</option></select><button id="confirm" type="button">Confirm sample pass</button><p id="receipt" role="status">No show confirmed</p></div></div></div><p class="legend">Practice only. No reservation or order. The clipped example is decorative.</p>');
 let narrow=true,tabbed=false,keyboard=false,confirmed='',method='none';
 const chooser=$('show'),button=$('confirm'),strip=$('strip');
 function render(){
  strip.style.maxWidth=narrow?'320px':'100%';
  const width=strip.clientWidth;
  set('width',width+' px');
  const overflow=$('strip').querySelector('.cut').scrollWidth-width,fit=$('strip').querySelector('.passcase').scrollWidth<=$('strip').querySelector('.passcase').clientWidth;
  const valid=confirmed!==''&&chooser.value===confirmed&&fit;
  const tested=valid&&method==='keyboard';
  result(overflow>0?overflow+' px clipped':'Fits this width',tested?'Keyboard passed':valid?'Pass confirmed':fit?'Fits · try a show':'Content clipped',tested,
   tested?'You moved from the chooser to confirmation with the keyboard. Change widths and try again.':valid?'Your pass works by touch or pointer. Now repeat with Tab and Enter to check keyboard access.':
   !chooser.value?'The old row is fixed at 440 px. The revised controls wrap. Choose a show to test confirmation.':'Now tab to Confirm sample pass. Watch for the focus outline before pressing Enter.',
   ['Rendered width · '+width+' px','Selected show · '+(confirmed||'Not confirmed'),'Keyboard route · '+(tested?'Chooser → Tab → Confirm → activation':'Not verified')],valid?'Keyboard check open':'Try the controls');
 }
 for(const id of ['narrow','wide'])$(id).onclick=()=>{
  narrow=id==='narrow';$('narrow').setAttribute('aria-pressed',String(narrow));$('wide').setAttribute('aria-pressed',String(!narrow));
  chooser.selectedIndex=0;confirmed='';method='none';tabbed=keyboard=false;set('receipt','Choose a show to test this width.');render()
 };
 chooser.onchange=()=>{confirmed='';method='none';tabbed=keyboard=false;set('receipt','No show confirmed');render()};
 chooser.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey)tabbed=true};
 button.onkeydown=e=>{keyboard=tabbed&&(e.key==='Enter'||e.key===' ')};
 button.onblur=()=>{keyboard=tabbed=false};
 button.onclick=e=>{
  confirmed=chooser.value;method=e.detail===0&&keyboard?'keyboard':'pointer';
  set('receipt',confirmed?'Sample pass · '+confirmed:'Choose a show first.');
  render();if(confirmed)testAttempt();
 };
 return render;
}
function weather(){
 $('controls').innerHTML=check('preserve','Reopen the old log after a restart')+check('dedup','Keep each timestamp only once')+check('gaps','Mark the missed minute as a gap');
 const first=[[0,12],[1,13],[2,13]],second=[[2,13],[4,15],[5,14]],last=[[5,14]],clock=m=>'09:0'+m;
 return ()=>{
  const keep=$('preserve').checked,dedup=$('dedup').checked,gaps=$('gaps').checked;
  let log=[];
  for(const batch of [first,second,last]){
   if(!keep)log=[];
   for(const [m,c]of batch)if(!dedup||!log.some(row=>row[0]===m))log.push([m,c]);
  }
  const count=m=>log.filter(row=>row[0]===m).length;
  const unique=new Set(log.map(s=>s[0])).size,dupes=log.length-unique;
  const missing=[];
  for(let m=log[0][0];m<log.at(-1)[0];m++)if(!count(m))missing.push(m);
  const flagged=gaps?missing.length:0,pass=unique===5&&!dupes&&flagged===1;
  let art=text(16,26,'Weather station · °C',ice,15,'start')+text(384,26,'Two restarts',muted,14,'end');
  art+=series(4,i=>line(13,67+i*40,385,67+i*40,'#2b4260',1,'4 5'));
  const stream=[];
  art+=series(6,i=>{
   const x=40+64*i,n=count(i),datum=log.find(row=>row[0]===i),gap=missing.includes(i)&&gaps;
   const color=gap?gold:n>1?peach:n?mint:muted;
   let part='';
   if(n){
    const h=42+(datum[1]-10)*22;
    part+=rect(x-17,230-h,34,h,'#16605b',6,color)+text(x,220-h,datum[1]+'°',color,16);
    if(n>1)part+=text(x,209,'×'+n,peach,15);
   }else part+=rect(x-17,77,34,153,'#10213c',6,gap?gold:'#2b4260')+text(x,157,gap?'Gap':'–',color,13);
   stream.push(clock(i)+' · '+(n?datum[1]+'°C × '+n:gap?'Gap · no reading':'No row'));
   return part+text(x,251,clock(i),color,14);
  });
  stage(svg(art,stream.join('. '),267)+'<p class="legend">'+dupes+' duplicate rows &nbsp; / &nbsp; '+flagged+' marked gaps &nbsp; / &nbsp; Clock time · 09:00–09:05</p>');
  result('1 of 5 retained',unique+' of 5 retained',pass,
    !keep?'Each restart replaces the previous file. Try reopening it before adding the latest sample.':dupes?'The station replays a timestamp after each restart. Two different minutes can both be 13°C. Compare the time first.':!flagged?'A minute is missing between 09:02 and 09:04. Label the gap without inventing a temperature.':'All five readings survive once each, including both 13°C observations. The missing minute is labeled and has no measurement.',
    ['Rows · '+log.length,'Duplicate timestamps · '+dupes,'Flagged gaps · '+flagged,...stream]);
 };
}
const projects={
 arduino:['Arduino · Simulated sensor','One light. Two thresholds.','A harbor lamp flickers near dusk. Aim for exactly one switch on and one off across ten readings. Lower numbers mean darker skies.','Harbor light','Remember the prior state','When two readings are identical, why can the lamp stay off on the way down and stay on during the return?',lamp],
 teachable:['Teachable Machine · Toy scores','Is it seeing the table?','One gear. Two backgrounds. Reduce the errors on ten fixed examples by changing the weight of a simulated shape signal. No images are trained here.','Parts sorter','Test for a shortcut','A model can appear accurate by using a background clue. Why should the final examples stay separate from training?',sorter],
 tinkercad:['Tinkercad · Geometry sample','Will the stand tip?','A 150 mm phone leans back 20°. Fit its center projection inside the base and leave 1 mm on each side of a 12 mm plug.','Pocket stand','Compare like with like','Keep the phone and angle fixed. How does the base change the stability margin, and what can only a physical prototype tell you?',stand],
 web:['HTML, CSS & JavaScript','A pass without a mouse.','A concert pass clips on narrow screens. Test a real wrapping layout and follow the focus ring all the way to confirmation.','Concert pass','Test access as well as fit','A button can fit perfectly and still be hard to reach. How would you verify the whole path with a keyboard on both screen sizes?',concertPass],
 pi:['Raspberry Pi · Simulation','Keep the missing minute.','A weather logger receives five readings and restarts twice. Each restart replays the latest timestamp. Keep every real reading once and flag the gap.','Weather log','Separate time from value','An equal temperature can be a new observation. Why would checking only temperature lose real samples during recovery?',weather]
};
const id=keys.length===1&&Object.hasOwn(projects,keys[0])?keys[0]:'arduino';
const [topic,title,brief,project,skill,prompt,init]=projects[id];
$('lab').hidden=false;$('take').hidden=false;
set('discipline',topic);set('title',title);set('brief',brief);set('stageTitle',project);set('skill',skill);set('reflection',prompt);
document.title=project+' · Aperture camp samples';
document.querySelector('[data-id="'+id+'"]').setAttribute('aria-current','page');
$('camp').href='/camps?project='+id;
$('ask').href='/contact?topic=camps&camp='+id;
let render;
function start(){
 render=init();render();
}
$('check').hidden=id==='web';
$('check').onclick=()=>{
 if(id==='web')return;
 render();testAttempt();
 set('checked',lastPass?'Passed. Save the comparison below.':'Try again. The comparison shows what to change.');
};
$('controls').addEventListener('input',()=>render());
$('reset').onclick=()=>{start();$('controls').querySelector('input,button')?.focus()};
$('save').onclick=()=>{
 const data=['Aperture School of Technology','Illustrative sample · '+project,brief,'',...notes,'',skill,prompt,'Practice only. No credential or purchase.'].join('\n');
 const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='Aperture-sample-'+id+'.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
start();
if(id==='web')window.addEventListener('resize',()=>render());
})();
