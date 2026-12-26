(() => {
'use strict';
const cards={"robot": ["Robot Delivery", "Robotics", "A rover drifts at every turn. Tune it for ten reliable deliveries.", "brickworks"], "basketball": ["Buzzer-Beater Lab", "Sports data", "Your team gets one shot. Change the play as the clock runs down.", "courtside"], "space": ["Satellite Rescue", "Networks", "A blackout cuts the signal. Connect five cities before a relay fails.", "orbital-dawn"], "ocean": ["Deep-Sea Rescue", "Ocean science", "The dive log goes silent. Rebuild a missing reading under the ice.", "relay"], "concert": ["Concert Lighting Lab", "Creative code", "A dancer needs a visual beat. Program the lights for a live finale.", "lucent"], "museum": ["The Museum After Midnight", "Game design", "Galleries are closing. Draw a route through the last open doors.", "library"]};
const catalog={
 robot:{
  role:'Robotics test intern',skill:'Repeatable testing',
  learn:'Compare ten runs on the same track. Steering trim changes where the rover lands. Speed changes its drift and its time.',
  work:'A test intern reports both failures and successes so an engineer can reproduce a fault before dispatch.',
  discussion:'Which setting did you hold steady, and what changed in the worst run?',
  methods:['Correct the drift first','Set the pace first'],
  names:['Calibrate the turn','Beat the dispatch clock','Tighten the landing zone']
 },
 basketball:{
  role:'Sports analytics intern',skill:'Expected value',
  learn:'Makes divided by attempts gives a hit rate. Multiply that fraction by the shot value to estimate points per shot.',
  work:'A sports analyst checks whether a forecast answers the coach’s actual question. Small samples make outcomes uncertain.',
  discussion:'When could a higher-scoring strategy be the wrong choice for one possession?',
  methods:['Compare accuracy first','Compare points first'],
  names:['Read the shot chart','Compare unequal samples','Play for one win']
 },
 space:{
  role:'Network planning intern',skill:'Coverage and redundancy',
  learn:'Each relay reaches a set of cities. Count distinct cities for coverage. An independent second connection can keep service running during a failure.',
  work:'A network planner tests an outage before recommending equipment. More connections can still leave a city isolated.',
  discussion:'Which city forced your choice, and what would you lose by removing one relay?',
  methods:['Start with isolated cities','Start with widest coverage'],
  names:['Light the coast','Cut the power budget','Survive an outage']
 },
 ocean:{
  role:'Data quality intern',skill:'Interpolation and uncertainty',
  learn:'Estimate a missing reading by multiplying the total depth change by the fraction of time elapsed, then add the starting depth. This assumes steady motion.',
  work:'A data quality intern marks gaps and uncertainty so a decision maker can tell measured values from model estimates.',
  discussion:'What assumption did you make about the dive, and when would you want another reading?',
  methods:['Use a change per second','Use a fraction of the trip'],
  names:['Find the midpoint','Trace an ascent','Report the uncertainty']
 },
 concert:{
  role:'Creative coding intern',skill:'Sequences and transforms',
  learn:'Each beat is a position in an ordered list. Repeating, reversing or shifting the list creates a new choreography with a testable rule.',
  work:'A show programmer compares a cue sheet with a preview before a rehearsal. Symbols let the team follow without sound or color.',
  discussion:'Which transformation was easiest to test, and what would happen if a beat were dropped?',
  methods:['Place the strong beats first','Work in four-beat phrases'],
  names:['Find the pulse','Mirror the solo','Shift the encore']
 },
 museum:{
  role:'Game design intern',skill:'Pathfinding under constraints',
  learn:'A room is a point on a map. A move connects adjacent rooms. Finding a short path means tracking walls, required exhibits and a step budget.',
  work:'A game designer tests whether a visitor can finish each path after a layout change. A repeatable move log makes a dead end easy to diagnose.',
  discussion:'How did a closed gallery change your route, and what other route could you test?',
  methods:['Trace backward from the exit','Connect the exhibits first'],
  names:['Find the first gallery','Take the detour','Collect all three clues']
 }
};
const symbols=['–','◆','●'], colors=['Off','Gold','Blue'];
const coords={A:[70,174],B:[202,149],C:[350,174],D:[134,230],E:[280,219]};
const moveSet={U:[0,-1,'↑','Up'],R:[1,0,'→','Right'],D:[0,1,'↓','Down'],L:[-1,0,'←','Left']};
const fmt=x=>Number(x.toFixed(2)).toString(), signed=x=>(x>0?'+':'')+x;
const choose=(title,choices)=>({title,choices,min:0,max:choices.length-1});
const slider=(title,min,max,unit,step=1)=>({title,min,max,unit,step});
function task(id,n){
 const base={id,n,title:catalog[id].names[n]};
 if(id==='robot'){
  const [drift,tol,limit,need]=[[3,3,30,9],[-6,3,23,9],[6,2,20,10]][n];
  return {...base,drift,tol,limit,need,fields:[slider('Steering trim',-12,12,' cm'),slider('Drive speed',3,9,'')],
   goal:'Land '+need+' of 10 deliveries within ±'+tol+' cm in '+limit+' seconds or less.',
   rule:'At speed 6, the track adds '+signed(drift)+' cm of drift. Each speed step adds 1 cm. Positive is right. Each trip takes 148 ÷ speed seconds.',
   hint:'Change one setting at a time. If the dots miss to the right, use less trim. Count the dots in the mint band and check the timer.',
   start:[0,6]};
 }
 if(id==='basketball'){
  const chart=[[[6,10,2],[3,10,3]],[[11,20,2],[6,15,3]],[[8,10,2],[6,10,3]]][n];
  return {...base,chart,fields:[slider('A · hit rate',0,100,'%',5),slider('B · hit rate',0,100,'%',5),choose('Run this play',['Undecided','A · two','B · three'])],
   goal:n<2?'Estimate both hit rates. Choose the play with more points per attempt.':'Down by one with a single attempt. Find both hit rates and choose the better chance of a win.',
   rule:'A made '+chart[0][0]+' of '+chart[0][1]+' two-point shots. B made '+chart[1][0]+' of '+chart[1][1]+' three-point shots. Assume the same conditions now.',
   hint:n<2?'Divide makes by tries, then compare hit rate × points. A larger sample alone does not win.':'Either shot wins if it goes in. Which has the higher chance of going in?',
   start:[25,25,0]};
 }
 if(id==='space'){
  const sites=[['ABC','AD','BC','CE','DE'],['AC','BD','BE','BC','AE','CD'],['ABCD','AE','BCE','DE','AC','BD']][n];
  const cost=[[1,1,1,1,1],[2,3,2,2,1,1],[3,1,2,1,2,2]][n],budget=[2,4,7][n];
  return {...base,sites,cost,budget,
   goal:n===2?'Keep all five cities online even after any one relay fails.':'Connect all five cities without exceeding the power budget.',
   rule:'Budget · '+budget+' power units. Each switch shows its cities and power cost. '+(n===2?'Each city needs two separate signals.':'Count each city only once.'),
   hint:n===2?'Look for a city reached by just one relay. Add a backup and compare costs.':'Start with the hardest city to reach. Look for overlaps you can remove.',
   start:Array(sites.length).fill(0)};
 }
 if(id==='ocean'){
  const [a,b,sec,gap,margin]=[[20,32,6,3,0],[54,26,7,2,0],[25,55,10,7,3]][n];
  return {...base,a,b,sec,gap,margin,fields:[slider('Depth at '+gap+' seconds',0,80,' m'),choose('Source',['Unknown','Sensor','Estimate']),...(margin?[slider('Deepest plausible reading',0,85,' m')]:[])],
   goal:'Recover the depth at '+gap+' seconds and identify its source.'+(margin?' Set the upper depth bound too.':''),
   rule:'Sensor · '+a+' m at 0 s and '+b+' m at '+sec+' s. There is no sample at '+gap+' s. Assume a constant rate.'+(margin?' Allow ±'+margin+' m around the recovered depth.':''),
   hint:'Depth increases downward. Start with ('+b+' − '+a+') ÷ '+sec+' meters per second. Did the sensor actually record the missing point?',
   start:margin?[10,0,10]:[10,0]};
 }
 if(id==='concert'){
  const source=[[1,2,0,2],[2,0,1,1],[1,0,2,1]][n];
  return {...base,source,
   goal:['Repeat the four-beat phrase twice.','Copy the first phrase. Play it backward for beats 5–8.','Copy the first phrase. For the second, swap gold with blue and rotate one beat to the right.'][n],
   rule:'Tap a cue to cycle through off (–), gold (◆) and blue (●). '+(n===2?'The last cue moves to the front. Off stays off during the color swap.':'Check the timing in the silent preview.'),
   hint:['Check that beats 1 and 5 match. Repeat for the next three pairs.','Compare the two cues at the center. Work out toward the ends.','Write the new colors first. Then move the last cue to position 5 and slide the other three right.'][n],
   start:Array(8).fill(0)};
 }
 const map=[['S..1..E','.##.##.','.......','.......'],['S....#E','.###.#.','..2..1.','.......'],['S.#...E','.1#.#..','....#2.','.#.3...']][n];
 const max=[8,12,13][n];
 return {...base,map,max,
  goal:'Visit '+(n+1)+' numbered exhibit'+(n?'s':'')+' and end at E in '+max+' moves or fewer.',
  rule:'Start at S. Use the arrows to draw your path. Crossed rooms are closed. Visit numbers in any order.',
  hint:'Count the horizontal and vertical distance to the exit. Work back from the last exhibit. Undo to just before a blocked step.',
  start:''};
}
function valid(t,v){
 if(t.id==='museum')return typeof v==='string'&&v.length<=t.max&&/^[UDLR]*$/.test(v);
 return Array.isArray(v)&&v.length===t.start.length&&v.every((x,i)=>{
  if(!Number.isInteger(x))return false;
  if(t.fields){const f=t.fields[i];return x>=f.min&&x<=f.max&&(x-f.min)%(f.step||1)===0}
  return x>=0&&x<=(t.id==='space'?1:2);
 });
}
function readout(t,v){
 if(t.id==='museum')return v.split('').map(x=>moveSet[x][2]).join(' ')||'No moves';
 if(t.id==='concert')return v.map(x=>colors[x]).join(' · ');
 if(t.id==='space')return v.map((x,i)=>x?'R'+(i+1):'').filter(Boolean).join(', ')||'No active relays';
 return v.map((x,i)=>{const f=t.fields[i];return f.title+' '+(f.choices?f.choices[x]:x+f.unit)}).join(' · ');
}
function assess(t,v){
 if(!valid(t,v))throw Error('Invalid entry');
 if(t.id==='robot'){
  const [trim,speed]=v,seconds=148/speed;
  const errors=[-1,0,1,0,-1,0,1,0,1,3].map(d=>d+trim+t.drift+speed-6);
  const land=errors.map(x=>Math.abs(x)<=t.tol),ok=land.filter(Boolean).length,pass=ok>=t.need&&seconds<=t.limit;
  const worst=errors.reduce((a,x)=>Math.abs(x)>Math.abs(a)?x:a);
  return {pass,land,errors,seconds,metric:ok+'/10 in zone · '+fmt(seconds)+' s each',
   tip:pass?'Dispatch cleared. Your widest offset was '+signed(worst)+' cm.':seconds>t.limit?'The rover is too slow. Raise the speed and check its new drift.':'The widest miss is '+signed(worst)+' cm. Shift the group '+(worst>0?'left':'right')+' with the trim.'};
 }
 if(t.id==='basketball'){
  const rates=t.chart.map(([made,tries])=>made*100/tries), score=t.chart.map(([,,pts],i)=>rates[i]*(t.n===2?1:pts)/100);
  const wrong=rates.findIndex((x,i)=>v[i]!==x), win=score[0]>score[1]?1:2;
  const pass=wrong===-1&&v[2]===win;
  const metric=wrong<0?(t.n===2?'Hit rates · A '+rates[0]+'% · B '+rates[1]+'%':'Points per try · A '+fmt(score[0])+' · B '+fmt(score[1])):'Your forecast · A '+v[0]+'% · B '+v[1]+'%';
  return {pass,metric,tip:pass?'Your play fits the objective. A single shot can still miss.':wrong>=0?'Recheck '+(wrong?'B':'A')+'. Your hit rate is too '+(v[wrong]>rates[wrong]?'high':'low')+'. Divide makes by attempts and multiply by 100.':!v[2]?'Pick a play using the confirmed rates.':t.n===2?'Only a make matters on this last shot. Compare the two hit rates.':'Your hit rates check out. Now compare the points per attempt.'};
 }
 if(t.id==='space'){
  const power=v.reduce((s,x,i)=>s+x*t.cost[i],0), counts=Object.keys(coords).map(city=>v.reduce((s,x,i)=>s+(t.sites[i].includes(city)?x:0),0));
  const need=t.n===2?2:1,missing=Object.keys(coords).filter((c,i)=>counts[i]<need);
  const pass=!missing.length&&power<=t.budget;
  return {pass,counts,power,metric:(5-missing.length)+'/5 '+(need===2?'backed up':'online')+' · '+power+'/'+t.budget+' power',
   tip:pass?need===2?'Every city has a second route. One outage can no longer cut a city off.':'Every city is online within budget. Which relay does the most work?':power>t.budget?'Over budget by '+(power-t.budget)+'. Find a cheaper combination.':(need===2?'Need another signal at ':'Still offline · ')+missing.join(', ')+'.'};
 }
 if(t.id==='ocean'){
  const depth=t.a+(t.b-t.a)*t.gap/t.sec,error=v[0]-depth;
  const pass=error===0&&v[1]===2&&(!t.margin||v[2]===v[0]+t.margin);
  return {pass,metric:v[0]+' m · '+t.fields[1].choices[v[1]]+(t.margin?' · max '+v[2]+' m':''),
   tip:pass?'The log is consistent. A change in speed would change the estimate.':error?'The reading is too '+(error>0?'deep':'shallow')+'. Check the elapsed fraction of the dive.':v[1]!==2?'The depth fits. Label how you obtained the missing number.':'Add the uncertainty to the depth for the deepest plausible reading.'};
 }
 if(t.id==='concert'){
  const second=[...t.source];
  if(t.n===1)second.reverse();
  if(t.n===2){second.unshift(second.pop());second.forEach((x,i)=>second[i]=x?3-x:0)}
  const misses=[...t.source,...second].reduce((list,x,i)=>v[i]===x?list:list.concat(i),[]);
  return {pass:!misses.length,misses,metric:(8-misses.length)+'/8 cues match',
   tip:misses.length?'Check beat '+(misses[0]+1)+'. '+(misses[0]<4?'Compare with the opening phrase.':t.hint):'The visual cue sheet is ready. Try reading it with the sound off.'};
 }
 let x=0,y=0,err='',seen=new Set(),path=[[x,y]];
 for(const ch of v){
  const [dx,dy]=moveSet[ch],dest=t.map[y+dy]?.[x+dx];
  if(!dest||dest==='#'){err='Step '+path.length+(dest?' hits a closed gallery.':' leaves the floor plan.')+' Undo to that point.';break}
  x+=dx;y+=dy;path.push([x,y]);if(/[123]/.test(dest))seen.add(dest);
 }
 const done=x===6&&y===0,pass=!err&&done&&seen.size===t.n+1;
 return {pass,err,path,seen,metric:seen.size+'/'+(t.n+1)+' clues · '+v.length+'/'+t.max+' moves',
  tip:err||(pass?'You made it through every exhibit. Which turn saved you the most steps?':v.length===t.max?'Your move budget is full. Undo a detour and test a shorter path.':done?'You reached the exit without every clue. Try including the missing exhibit.':'Finish at E after all numbered rooms. You are '+(6-x+y)+' squares from the exit before walls.')};
}

const palette={ice:'#eaf3ff',mint:'#70edcc',amber:'#ffd389',blue:'#76baff',hot:'#ff9f8b',slate:'#9eb2cc'};
const {ice,mint,amber,blue,hot,slate}=palette;
function rect(x,y,w,h,fill,r=5,stroke='none'){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>'}
function label(x,y,s,c=ice,size=14,a='middle'){return '<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="650" text-anchor="'+a+'">'+s+'</text>'}
function dot(x,y,r,c,border='none',w=1){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+w+'"/>'}
function line(x,y,u,w,c=slate,a=1,dash=''){return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+w+'" stroke="'+c+'" stroke-width="'+a+'" stroke-dasharray="'+dash+'"/>'}
function path(coords,c,w=2,dash=''){return '<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'" stroke="'+c+'" stroke-dasharray="'+dash+'" points="'+coords.map(p=>p.join(',')).join(' ')+'"/>'}
function routeColor(x){return x?mint:hot}
function svg(labelText,body){
 return '<svg viewBox="0 0 420 280" role="img" aria-label="'+labelText+'" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#164778"/><stop offset="1" stop-color="#07162e"/></linearGradient><radialGradient id="aura"><stop stop-color="#87edee" stop-opacity=".46"/><stop offset="1" stop-color="#62dac8" stop-opacity="0"/></radialGradient><linearGradient id="court" x2="0" y2="1"><stop stop-color="#372645"/><stop offset="1" stop-color="#933f3e"/></linearGradient></defs>'+
 rect(0,0,420,280,'#09182e',0)+body+'</svg>';
}
const field=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
function lights(s){
 return field(68,i=>dot((i*91+18)%420,(i*i*23+11)%s,1+i%3*.3,['#738ca6','#eed8a0','#6289ba'][i%3]));
}
function scene(t,v,r){
 const info=cards[t.id][0]+'. '+r.metric;
 let art='';
 if(t.id==='robot'){
  const width=Math.max(8,...r.errors.map(Math.abs))+2,scale=86/width,sy=d=>144-d*scale;
  art+=rect(22,46,376,191,'#08162b',9,'#233a54')+rect(22,sy(t.tol),376,t.tol*scale*2,'#123d42',0)+line(22,144,398,144,mint,1,'5 5');
  art+=label(24,27,'Ten stops · lateral error',ice,15,'start')+label(393,27,'±'+t.tol+' cm zone',mint,14,'end');
  art+=field(10,i=>{
   const x=43+i*37,y=sy(r.errors[i]),col=routeColor(r.land[i]);
   return line(x,144,x,y,col,3)+dot(x,y,6,col)+label(x,y+(y>144?19:-10),signed(r.errors[i]),col,13)+label(x,228,i+1,slate,13)
  });
  art+=label(24,261,'Time',slate,14,'start')+rect(70,251,230,9,'#263956',4)+rect(70,251,Math.min(230,r.seconds/50*230),9,routeColor(r.seconds<=t.limit),4)+line(70+t.limit/50*230,246,70+t.limit/50*230,266,ice,2)+label(402,261,fmt(r.seconds)+' s',ice,15,'end');
  return svg(info+'. Offsets in centimeters are '+r.errors.map(signed).join(', ')+'.',art);
 }
 if(t.id==='basketball'){
  art+=rect(16,16,388,247,'url(#court)',13,'#e9bd94')+field(17,i=>line(23+i*22,21,23+i*22,258,'#fff1bf12',1.3));
  art+=rect(151,17,118,123,'#222c4b',0,'#f5d7b0')+dot(210,140,38,'none','#f5d7b0')+'<path d="M42 16V52A168 157 0 0 0 378 52V16" fill="none" stroke="#f5d7b0" stroke-width="2"/>'+line(190,35,230,35,ice,3)+dot(210,49,10,'none','#ff985c',3);
  for(const [i,[x,y]] of [[126,115],[321,203]].entries()){
   const col=i?blue:amber;
   if(v[2]===i+1)art+=dot(x,y,41,'url(#aura)')+'<path d="M'+x+' '+y+' Q'+x+' 10 210 49" stroke="'+col+'" stroke-width="3" stroke-dasharray="5 4" fill="none"/>'+dot(x,y,31,'none',col,3);
   art+=dot(x,y,23,'#09172b',col,2)+label(x,y+6,i?'B':'A',col,20);
   const px=i?306:110,py=224;
   art+=rect(px-84,py,168,30,'#09182e',8)+label(px,py+20,(i?'B':'A')+' · '+fmt(v[i]/100*(i?3:2))+' pts / try',col,14)
  }
  return svg(info+'. Your predicted points per attempt are '+fmt(v[0]*.02)+' and '+fmt(v[1]*.03)+'.',art);
 }
 if(t.id==='space'){
  art+=lights(138)+dot(210,417,288,'url(#sea)','#559ae1',2)+dot(210,417,282,'none','#70edcc45')+dot(210,417,223,'none','#70edcc25');
  art+=field(t.sites.length,i=>{
    const x=40+340*i/(t.sites.length-1),y=48+15*(i%2);
    return (v[i]?t.sites[i].split('').map(c=>line(x,y+10,...coords[c],i%2?blue:mint,1.8)).join(''):'')+
    '<g transform="translate('+x+','+y+') rotate('+(i%2?-12:14)+')">'+rect(-23,-7,46,14,v[i]?'#375fa5':'#20304a',2,v[i]?blue:slate)+rect(-8,-10,16,20,v[i]?amber:'#546480',3)+'</g>'+label(x,y-20,'R'+(i+1),v[i]?amber:slate,13)
  });
  for(const [i,[c,[x,y]]] of Object.entries(coords).entries()){
   const count=r.counts[i],col=count>=(t.n===2?2:1)?mint:count?amber:hot;
   art+=dot(x,y,31,'url(#aura)')+dot(x,y,18,'#0f213a',col,2)+label(x,y+6,c,col,17)+label(x,y+35,count+' link'+(count===1?'':'s'),ice,13)
  }
  return svg(info+'. '+r.counts.map((x,i)=>'ABCDE'[i]+' has '+x+' links').join(', '),art);
 }
 if(t.id==='ocean'){
  const x=52+t.gap/t.sec*330,y=d=>40+d*2.36;
  art+=rect(0,0,420,280,'url(#sea)',0);
  art+=field(5,i=>line(48,y(i*20),390,y(i*20),'#6484a580',1,'4 5')+label(12,y(i*20)+5,i*20+'',ice,13,'start'));
  art+=label(18,21,'Depth · m',ice,14,'start')+label(400,21,'Elapsed · s',ice,14,'end');
  art+=line(x,40,x,237,'#85dfd2',1.2,'6 5')+path([[52,y(t.a)],[x,y(v[0])],[382,y(t.b)]],amber,3,'6 4');
  for(const [xx,dd,tt] of [[52,t.a,0],[382,t.b,t.sec],[x,v[0],t.gap]]){
   const mid=xx===x,col=mid?amber:mint;
   art+=dot(xx,y(dd),7,col,'#071629',1.5)+label(xx,262,tt+' s',col,15);
  }
  if(t.margin)art+=line(x-24,y(v[2]),x+24,y(v[2]),hot,3)+line(x,y(v[0]),x,y(v[2]),hot,2);
  art+=rect(x-30,y(v[0])+(v[0]<68?12:-40),60,24,'#081a30',6)+label(x,y(v[0])+(v[0]<68?29:-23),v[0]+' m',amber,15);
  return svg(info+'. Start and end points are readings, the middle point is your selected depth.',art);
 }
 if(t.id==='concert'){
  art+=lights(130)+rect(16,31,388,5,'#445479',2);
  art+=field(8,i=>{
   const x=41+i*48,col=[slate,amber,blue][v[i]],beam=[0,.36,.55][v[i]];
   return '<g data-lamp="'+i+'"><path d="M'+(x-6)+' 50 h12 L'+(x+28)+' 172 h-56 Z" fill="'+col+'" opacity="'+beam+'"/>'+rect(x-13,32,26,16,'#283655',4)+rect(x-11,46,22,4,col,2)+dot(x,169,14,v[i]?col:'#21314d')+label(x,174,symbols[v[i]],v[i]?'#08162b':ice,15)+label(x,204,i+1,slate,14)+'</g>'
  });
  art+=line(20,220,400,220,'#2d4363')+label(26,252,'Opening phrase',ice,15,'start')+field(4,i=>label(201+i*56,254,symbols[t.source[i]],[ice,amber,blue][t.source[i]],21));
  return svg(info+'. Opening phrase '+t.source.map(x=>colors[x]).join(', ')+'. Current sequence '+v.map(x=>colors[x]).join(', ')+'.',art);
 }
 const pos=(x,y)=>[42+56*x,49+52*y];
 art+=field(4,j=>field(7,i=>{
  const c=t.map[j][i],[x,y]=pos(i,j),col=r.seen.has(c)?mint:c==='E'?blue:amber;
  return rect(x-25,y-23,50,46,c==='#'?'#222b42':'#122842',6,c==='#'?'#475474':'#294464')+
         (c==='#'?path([[x-10,y-10],[x+10,y+10]],slate)+line(x+10,y-10,x-10,y+10,slate,2):'');
 }));
 art+=path(r.path.map(p=>pos(...p)),mint,5);
 art+=field(4,j=>field(7,i=>{
  const c=t.map[j][i],[x,y]=pos(i,j),col=r.seen.has(c)?mint:c==='E'?blue:amber;
  return c==='.'||c==='#'?'':dot(x,y,15,'#0b142c',col,1.3)+label(x,y+6,c,col,17)
 }));
 const [x,y]=pos(...r.path.at(-1));art+=dot(x,y,20,'none',r.err?hot:mint,3);
 art+=label(20,257,'S · Start',amber,14,'start')+label(210,257,'× Closed',slate,14)+label(396,257,'E · Exit',blue,14,'end');
 return svg(info+'. Your marker is at column '+(r.path.at(-1)[0]+1)+', row '+(r.path.at(-1)[1]+1)+'.',art);
}

const $=s=>document.getElementById(s),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const query=new URLSearchParams(location.search),ids=query.getAll('project');
const selected=ids.length===1&&Object.hasOwn(catalog,ids[0])?ids[0]:null;
const storeKey=id=>'aperture-camp-practice-v1-'+id;
const clone=v=>Array.isArray(v)?v.slice():v;
let writable=true;
function warn(){writable=false;$('storage').textContent='Browser storage unavailable. Keep this tab open and save a report before leaving.'}
function openBook(id){
 let stored=null;
 try{const text=localStorage.getItem(storeKey(id));if(text&&text.length<24000)stored=JSON.parse(text)}
 catch{warn()}
 const book={rounds:[],n:0};
 let eligible=true;
 for(let n=0;n<3;n++){
  const t=task(id,n),d=eligible&&stored?.rounds?.[n];
  const safe=val=>valid(t,val)?clone(val):null;
  const cur=safe(d?.current)??clone(t.start),first=safe(d?.first),last=safe(d?.last),saved=safe(d?.saved);
  const rec={current:cur,first,last,saved:saved!==null&&assess(t,saved).pass?saved:null,
    tries:Number.isSafeInteger(d?.tries)&&d.tries>0?Math.min(d.tries,99999):0,method:d?.method===1?1:0};
  if(eligible)book.n=n;
  book.rounds.push(rec);eligible=rec.saved!==null;
 }
 if(Number.isInteger(stored?.n)&&stored.n>=0&&stored.n<=book.n)book.n=stored.n;
 return book;
}
const done=b=>b.rounds.filter(r=>r.saved!==null).length;
function save(){
 if(!writable)return;
 try{localStorage.setItem(storeKey(selected),JSON.stringify(book))}catch{warn()}
}
const stage=$('workspace');
let book,round,t,v,desc,seqTimer;
function fieldHTML(f,i){
 if(f.choices)return '<fieldset><legend>'+f.title+'</legend><div class="options">'+f.choices.map((x,j)=>'<button type="button" data-field="'+i+'" data-pick="'+j+'" aria-pressed="'+(v[i]===j)+'">'+x+'</button>').join('')+'</div></fieldset>';
 return '<div class="dial"><label for="field'+i+'">'+f.title+' <output id="val'+i+'" for="field'+i+'">'+v[i]+f.unit+'</output></label><input type="range" id="field'+i+'" min="'+f.min+'" max="'+f.max+'" step="'+(f.step||1)+'" value="'+v[i]+'" data-slider="'+i+'"></div>';
}
function panel(){
 if(t.fields)return t.fields.map(fieldHTML).join('');
 if(t.id==='space')return '<fieldset><legend>Relay switches</legend><div class="switches">'+t.sites.map((s,i)=>'<button data-toggle="'+i+'" aria-pressed="'+Boolean(v[i])+'"><b>R'+(i+1)+' · '+s.split('').join(' ')+'</b><small>'+t.cost[i]+' power</small></button>').join('')+'</div></fieldset>';
 if(t.id==='concert')return '<fieldset><legend>Opening · '+t.source.map(x=>colors[x]).join(', ')+'</legend><div class="beats">'+v.map((x,i)=>'<button data-beat="'+i+'" data-color="'+x+'" aria-label="Beat '+(i+1)+', '+colors[x]+'"><small>'+(i+1)+'</small><b>'+symbols[x]+'</b></button>').join('')+'</div></fieldset><button class="link" id="preview">Preview sequence</button>';
 return '<div class="moves" role="group" aria-label="Move the visitor">'+Object.entries(moveSet).map(([key,p])=>'<button data-dir="'+key+'" aria-label="'+p[3]+'">'+p[2]+'</button>').join('')+'</div><div class="route"><span id="steps"></span><button id="undo" class="link">Undo</button></div><details><summary>Room list</summary><p>Coordinates start at the top left. S is the start, E is the exit.</p>'+t.map.map((s,i)=>'<p>Row '+(i+1)+' · '+[...s].map(c=>c==='#'?'closed':c==='.'?'open':c).join(', ')+'</p>').join('')+'</details>';
}
function endPreview(){
 clearInterval(seqTimer);
 if($('preview'))$('preview').textContent='Preview sequence';
 stage.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));
}
function preview(){
 if($('preview').textContent==='Stop preview'){endPreview();return}
 let beat=0;
 const step=()=>{
  stage.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));
  if(beat===8){endPreview();return}
  stage.querySelector('[data-beat="'+beat+'"]').classList.add('now');
  stage.querySelector('[data-lamp="'+beat+'"]').classList.add('now');
  beat++;
 };
 $('preview').textContent='Stop preview';step();seqTimer=setInterval(step,690);
}
function decide(submit=false){
 endPreview();
 round.current=clone(v);
 const r=assess(t,v);
 if(submit){
  round.tries++;
  if(round.first===null)round.first=clone(v);
  round.last=clone(v);
  if(r.pass)round.saved=clone(v);
  try{window.aperturePassport?.record(selected,'round'+(book.n+1),r.pass)}catch{/* Local practice still works without the passport. */}
 }
 save();
 $('visual').innerHTML=scene(t,v,r);
 $('metric').textContent=r.metric;
 $('record').textContent=round.tries+' test'+(round.tries===1?'':'s');
 const judged=same(v,round.last);
 $('result').className=judged?(r.pass?'passed':'failed'):'';
 $('result').textContent=judged?(r.pass?'Passed. ':'Try again. ')+r.tip:round.saved!==null?'Your passing version is saved. Test this new approach to compare.':'Your preview changes as you work. Test the round for feedback.';
 if(t.fields)for(const [i,f] of t.fields.entries())if(!f.choices){
  $('val'+i).textContent=v[i]+f.unit;
  $('field'+i).value=v[i];
  $('field'+i).setAttribute('aria-valuetext',v[i]+f.unit);
 }
 stage.querySelectorAll('[data-field]').forEach(el=>el.setAttribute('aria-pressed',v[+el.dataset.field]===+el.dataset.pick));
 stage.querySelectorAll('[data-toggle]').forEach(el=>el.setAttribute('aria-pressed',!!v[+el.dataset.toggle]));
 stage.querySelectorAll('[data-beat]').forEach(el=>{
  const i=+el.dataset.beat;
  el.dataset.color=v[i];el.querySelector('b').textContent=symbols[v[i]];
  el.setAttribute('aria-label','Beat '+(i+1)+', '+colors[v[i]]);
 });
 if(t.id==='museum'){
  $('steps').textContent=readout(t,v);
  $('undo').disabled=!v.length;
  stage.querySelectorAll('[data-dir]').forEach(el=>el.disabled=v.length>=t.max||!!r.err);
  if(r.err&&!judged)$('result').textContent=r.tip;
 }
 stage.querySelectorAll('[data-round]').forEach((b,i)=>{
  b.disabled=i>done(book);
  b.textContent=(book.rounds[i].saved!==null?'✓ ':'')+'Round '+(i+1);
 });
 $('advance').hidden=round.saved===null||book.n===2;
 $('evidence').hidden=done(book)===0;
 $('completion').hidden=done(book)!==3;
 $('tested').textContent=done(book)+' / 3 passed';
 $('compare').hidden=round.first===null;
 if(round.first!==null){
   const last=round.saved??round.last??round.first;
   $('compare').innerHTML='<b>First test</b><p>'+readout(t,round.first)+'<br>'+assess(t,round.first).metric+'</p><b>'+(round.saved!==null?'Passing test':'Latest test')+'</b><p>'+readout(t,last)+'<br>'+assess(t,last).metric+'</p>';
 }
 if(submit)$('announce').textContent='Test '+round.tries+'. '+r.metric+'. '+$('result').textContent;
}
function report(){
 const text=['APERTURE SCHOOL OF TECHNOLOGY','Camp Studio · Independent practice',cards[selected][0]+' · '+done(book)+' of 3 rounds passed',
 'Practice simulation on this device. This is not a credential or an internship outcome.','',desc.skill,desc.learn,'',desc.role,desc.work];
 for(const [n,d] of book.rounds.entries()){
  if(d.first===null)continue;
  const taskData=task(selected,n);
  text.push('','ROUND '+(n+1)+' · '+taskData.title,taskData.goal,taskData.rule,'Approach · '+desc.methods[d.method],'Tests · '+d.tries);
  for(const [tag,trial] of [['First test',d.first],[d.saved!==null?'Passing test':'Most recent test',d.saved??d.last]]){
   if(trial===null)continue;
   const result=assess(taskData,trial);
   text.push(tag+' · '+readout(taskData,trial),result.metric+' · '+(result.pass?'Pass':'Retry'),result.tip)
  }
 }
 text.push('','INTERVIEW PRACTICE',desc.discussion,'Explain what you tried, what changed and one limit of this simulation.');
 const href=URL.createObjectURL(new Blob([text.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
 const link=document.createElement('a');link.href=href;link.download='Aperture-'+selected+'-report.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),3000);
 $('announce').textContent='Report prepared. No contact details included.';
}
function show(n,focus){
 endPreview();
 book.n=n;t=task(selected,n);round=book.rounds[n];v=clone(round.current);
 stage.innerHTML='<div class="crumb"><a href="/camp-studio">← Six projects</a><span>Free · self-paced</span></div>'+
  '<div class="studioTitle"><div><p class="kicker">'+cards[selected][1]+' &nbsp; / &nbsp; '+desc.skill+'</p><h1 id="project">'+cards[selected][0]+'</h1></div>'+
  '<div class="navigator"><span id="tested"></span><div class="options" aria-label="Project stages" role="group">'+desc.names.map((_,i)=>'<button data-round="'+i+'" '+(i===n?'aria-current="step"':'')+'></button>').join('')+'</div></div></div>'+
  '<section class="studio"><div class="view"><div class="brief"><h2 id="round" tabindex="-1">'+t.title+'</h2><p>'+t.goal+'</p></div><div id="visual"></div>'+
  '<div class="meter"><strong id="metric"></strong><span id="record"></span></div></div>'+
  '<div class="control"><p class="rule">'+t.rule+'</p><div class="panel">'+panel()+'</div><div class="buttons"><button class="test" id="test">Test round →</button><button class="link" id="reset">Reset settings</button></div>'+
  '<p id="result"></p><button class="test next" id="advance" hidden>Next round →</button>'+
  '<details><summary>Need a hint?</summary><p>'+t.hint+'</p></details>'+
  '</div></section>'+
  '<section class="proof" id="evidence" hidden><div><p class="kicker">Your test record</p><h2 id="completion" hidden>Three rounds complete.</h2><p>Keep your settings and results. No name or contact details are included.</p></div><button class="test" id="download">Save report ↓</button></section>'+
  '<section class="learn"><div><p class="kicker">Core concept</p><h2>'+desc.skill+'</h2><p>'+desc.learn+'</p><label for="strategy">Approach to record</label><select id="strategy">'+desc.methods.map((m,i)=>'<option value="'+i+'" '+(i===round.method?'selected':'')+'>'+m+'</option>').join('')+'</select></div>'+
  '<div><p class="kicker">Internship practice</p><h2>'+desc.role+'</h2><p>'+desc.work+'</p><p class="ask">'+desc.discussion+'</p></div></section>'+
  '<section id="compare" class="compare" hidden></section>'+
  '<aside><div><b>Want a coach to review your work?</b><p>Live camps cost $149–$199. This free project is separate from live instruction and paid kits.</p></div><a href="/contact?topic=camps&amp;camp='+selected+'">Ask about live camp ↗</a></aside>';
 decide();
 $('strategy').onchange=e=>{round.method=+e.target.value;save()};
 if(focus){$('round').focus({preventScroll:true});stage.scrollIntoView({block:'start'})}
}
stage.addEventListener('input',e=>{
 if(e.target.hasAttribute('data-slider')){
  v[+e.target.dataset.slider]=e.target.valueAsNumber;decide();
 }
});
stage.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 const d=btn.dataset;
 if(d.round!==undefined)return show(+d.round,true);
 if(btn.id==='advance'&&round.saved!==null&&book.n<2)return show(book.n+1,true);
 if(btn.id==='test')return decide(true);
 if(btn.id==='download')return report();
 if(btn.id==='preview')return preview();
 if(btn.id==='reset'){v=clone(t.start);return decide()}
 if(d.field!==undefined)v[+d.field]=+d.pick;
 else if(d.toggle!==undefined)v[+d.toggle]=1-v[+d.toggle];
 else if(d.beat!==undefined)v[+d.beat]=(v[+d.beat]+1)%3;
 else if(d.dir!==undefined)v+=d.dir;
 else if(btn.id==='undo')v=v.slice(0,-1);
 else return;
 decide();
});
function refresh(){
 if(selected){
  $('chooser').hidden=true;stage.hidden=false;
  document.title=cards[selected][0]+' · Aperture Camp Studio';
  book=openBook(selected);desc=catalog[selected];show(book.n,false);
 }else{
  document.querySelectorAll('.tile').forEach(tile=>{
   const current=openBook(tile.dataset.project),count=done(current);
   tile.querySelector('.status b').textContent=count===3?'Review project →':count||current.rounds[0].tries?'Resume project →':'Start project →';
   tile.querySelector('.status span').textContent=count+' / 3';
  });
 }
}
refresh();
addEventListener('pageshow',e=>{if(e.persisted)refresh()});
addEventListener('pagehide',endPreview);
document.addEventListener('visibilitychange',()=>{if(document.hidden)endPreview()});

})();
