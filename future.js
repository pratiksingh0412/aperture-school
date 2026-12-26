(()=>{
const root=document.querySelector('#trio');if(!root)return;
const projects=[
['Solar School','How many panels can the school fit while keeping a clear route for maintenance?','Sketch two roof layouts and compare daily generation.','/guides?pathway=energy#pathways'],
['Rescue Beacon','How will rescuers spot the beacon when the main signal fails?','Design a backup signal and test three failure scenarios.','/guides?project=engineering-rover'],
['Urban Oasis','Where should a small city park put its trees?','Compare two shade plans and keep an accessible path to every bench.','/guides?project=engineering-city']
];
const node=document.createElement('div');node.id='future';
node.innerHTML=`
<section class="feature" id="gallery"><div><small>04　 Project Gallery</small><h2>Explore sample builds.</h2><button class="pill" aria-controls="viewer" aria-expanded="false">Explore in 3D</button></div>
<div class="models">${projects.map(([name],i)=>'<button aria-controls="viewer" data-mesh="'+i+'"><i></i>'+name+'</button>').join('')}</div></section>
<div id="viewer" hidden><div><canvas width="850" height="490" aria-label="Rotatable 3D project model"></canvas><label>Rotate model <input type="range" min="0" max="360" value="30"></label></div><article><small>3D design study</small><h3></h3><p></p><p></p><a>Related pathway →</a><button data-close>Close model</button></article></div>
<section class="feature" id="ethics"><div><small>05　 AI Ethics Lab</small><h2>Would you trust this answer?</h2><button class="pill" aria-controls="evidence" aria-expanded="false">Check the evidence</button></div><div class="proofArt" role="img" aria-label="Source verified, missing context, human review"></div></section>
<div id="evidence" hidden><h3>A school survey</h3><p>AI draft — “90% of students want a rooftop garden.” Nine of ten garden club members voted yes. No other students were surveyed.</p><fieldset><legend>What should you publish?</legend><button>Use the schoolwide claim</button><button>Report the club result only</button><button>Upload the names and votes</button></fieldset><p aria-live="polite"></p><a href="/guides?project=plan-review">Practice reviewing evidence →</a></div>
<section class="feature" id="career"><div><small>06　 Career Pathways</small><h2>From idea to interview.</h2><button class="pill" aria-controls="stages" aria-expanded="false">Find your path</button></div><div class="pathArt" role="img" aria-label="Plan, build and present a wind energy project"></div></section>
<div id="stages" hidden>${[['Plan','Map dependencies and identify the task that could delay launch.','launch'],['Build','Model battery storage and test what happens when demand spikes.','energy'],['Present','Draw your solution and defend a trade-off in a mock interview.','interview']].map(([n,p,k],i)=>'<article><small>0'+(i+1)+'</small><h3>'+n+'</h3><p>'+p+'</p><a href="/guides?pathway='+k+'#pathways">Open pathway →</a></article>').join('')}</div>`;
root.append(node);
const q=s=>node.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),slider=q('input');
let index=0;
function show(b,open){
 const panel=q('#'+b.getAttribute('aria-controls'));panel.hidden=!open;b.setAttribute('aria-expanded',String(open));
 if(open)panel.scrollIntoView({block:'nearest'});
}
node.querySelectorAll('.pill').forEach(b=>b.onclick=()=>show(b,b.getAttribute('aria-expanded')==='false'));
q('[data-close]').onclick=()=>{show(q('.pill'),false);q('.pill').focus()};
node.querySelectorAll('fieldset button').forEach((b,i)=>b.onclick=()=>{q('#evidence [aria-live]').textContent=['The sample came from one club. Ask a wider group before making a schoolwide claim.','Correct. Say “9 of 10 garden club members voted yes.” Ask a teacher to review it before publication.','Keep individual votes private. A reviewer can verify the count using anonymous totals.'][i]});
function render(){
 const a=slider.value*Math.PI/180,c=Math.cos(a),s=Math.sin(a),faces=[];
 function point([x,y,z]){
 const d=x*s+z*c,depth=d*.86+y*.51,k=1120/(12-depth);
 return [425+(x*c-z*s)*k,310+(d*.51-y*.86)*k,depth]
 }
 function face(v,color){const pts=v.map(point);faces.push([pts.reduce((n,p)=>n+p[2],0)/v.length,pts,color])}
 function box(x,y,z,w,h,l,palette){
 const v=[0,1].flatMap(t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+t*h,z+j*l/2]));
 for(let i=0;i<4;i++){const j=(i+1)%4;face([v[i],v[j],v[j+4],v[i+4]],palette[i%2+1])}face(v.slice(4),palette[0])
 }
 const stone=['#f8f6e8','#b7c6c1','#839ca0'],leaf=['#9ec951','#4d8845','#31704a'],glass=['#91d6dd','#477d92','#25536b'],ink=['#214e85','#14324a','#10283e'];
 ctx.clearRect(0,0,850,490);
 if(index===1){
 const ring=(u,v)=>[(1.53+.44*Math.cos(v))*Math.cos(u),.46+.44*Math.sin(v),(1.53+.44*Math.cos(v))*Math.sin(u)];
 for(let i=0;i<64;i++)for(let j=0;j<16;j++){
 const u=i*Math.PI/32,v=j*Math.PI/8;
 face([[0,0],[1,0],[1,1],[0,1]].map(([m,n])=>ring(u+m*Math.PI/32,v+n*Math.PI/8)),'hsl('+(i%16<3?'185,14%,' :'17,95%,')+(i%16<3?78:46+15*Math.sin(v))+'%)')
 }
 box(0,.7,-1.48,.65,.48,.56,ink);box(0,1.18,-1.48,.4,.24,.38,['#fff8a4','#ffb609','#f89400']);
 }else{
 box(0,-.25,0,4.6,.25,3.1,stone);
 if(index===0){
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
 box(i*.73,0,j*.74,.71,1.2,.72,glass);box(i*.73,1.2,j*.74,.73,.09,.74,stone);
 if(!j)continue;
 box(i*.73,1.31,j*.74,.64,.06,.62,ink)
 }
 }else{
 for(let i=-2;i<=2;i++)for(const z of [-.87,.87]){
 box(i*.84,0,z,.82,.09,1.1,leaf);
 if(i%2===0){box(i*.84,.09,z,.105,.74,.105,['#bc8551','#905629','#633314']);box(i*.84,.68,z,.52,.56,.53,leaf);box(i*.84,1.24,z,.34,.23,.35,leaf)}
 else box(i*.84,.09,z,.55,.28,.27,stone)
 }
 }
 }
 faces.sort((a,b)=>a[0]-b[0]);for(const [,v,color] of faces){ctx.beginPath();v.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.stroke()}
}
function select(i){
 index=i;const [name,brief,test,url]=projects[i];
 q('#viewer h3').textContent=name;q('#viewer p').textContent=brief;q('#viewer p+p').textContent=test;q('#viewer a').href=url;canvas.setAttribute('aria-label',name+' 3D model');render()
}
node.querySelectorAll('[data-mesh]').forEach((b,i)=>b.onclick=()=>{select(i);show(q('.pill'),true)});
slider.oninput=render;
let start;
canvas.onpointerdown=e=>{start=[e.clientX,+slider.value];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){slider.value=((start[1]+(e.clientX-start[0])*.75)%360+360)%360;render()}};
select(0);
})();
