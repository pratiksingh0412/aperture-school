(()=>{
 const home=document.querySelector('#enroll');
 if(!home)return;
 if(Date.now()>=Date.parse('2027-01-12T17:00:00-08:00')){
  home.querySelector('#season').textContent='Winter enrollment is closed. Ask about the next session.';
 }
 // A request never books a place automatically.
 document.querySelectorAll('#enroll a, #pl-intro a, .pl-bar a.pl-dark').forEach(a=>{
  if(a.pathname!='/pricing'||a.hash!=='#choose')return;
  const tag=new URLSearchParams(location.search).get('utm_source');
  if(['nextdoor','facebook','pinterest'].includes(tag)){
   const url=new URL(a.href);url.searchParams.set('utm_source',tag);a.href=url.href;
  }
 });
})();

// Miniature teaching models, with fixed inputs for reproducible comparisons.
(()=>{
 const cards=document.querySelector('#enroll .en-options > .en-cards');
 if(!cards)return;
 const links=[...cards.children];
 const specs=[
 ['Jump height','Can you clear the wall without hitting the ceiling?',2,10,3,'blocks','The wall is 5 blocks high. The ceiling starts at 9.','Change a game rule, test the boundaries and hand your game to a friend.'],
 ['Turn timing','Can the rover make the turn on a slippery road?',0,8,2,'ticks','The corner is at tick 6. The rover slides 2 more ticks after your command.','Program a route, test ten deliveries and explain a missed turn.'],
 ['Confidence threshold','When should the model ask a person?',50,100,65,'%','A filled dot is a correct prediction. A cross is a mistake. Accept scores at or above your threshold.','Test incomplete data and explain which decisions need human review.']
 ];
 if(links.length!==3)return;
 const panel=document.createElement('div');
 panel.id='apTry';
 panel.innerHTML='<div class="trTabs" role="group" aria-label="Choose a sample challenge"></div><div class="trBody"><div class="trArt"><span>Sample simulation</span><svg viewBox="0 0 360 180" aria-hidden="true"></svg><output aria-live="polite"></output></div><div class="trControls"><h3></h3><p></p><label for="trSlider"></label><input id="trSlider" type="range"><div><button type="button">Save run</button> <button type="button">Reset</button></div><p role="status"></p><div class="trBook"></div></div></div>';
 const q=s=>panel.querySelector(s),slider=q('input'),tabs=q('.trTabs');
 let i=1;
 const states=specs.map(s=>({value:s[4],saved:''}));
 const line=(x,y,X,Y,c='#536064')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="2"/>';
 const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" fill="#fff" font-size="12" text-anchor="middle">'+t+'</text>';
 // A keyboard-accessible 3D journey reuses the exact turn and saved baseline.
 const art=q('.trArt'),box=document.createElement('div'),view=document.createElement('button');
 view.textContent='Explore in 3D';view.type='button';view.setAttribute('aria-pressed','false');
 view.style.cssText='color:white;background:#163934;align-self:flex-start;margin-top:12px';
 box.hidden=true;box.style.minWidth='0';
 box.innerHTML='<canvas style="width:100%;height:auto;aspect-ratio:1.7;display:block" aria-hidden="true"></canvas><label style="display:block;color:white;font-size:14px">Travel along route<input type="range" min="0" max="100" value="100"></label><label style="display:block;color:white;font-size:14px">Rotate view<input type="range" min="-65" max="65" value="-15"></label><small style="display:block;color:white"></small>';
 art.insertBefore(box,q('output'));art.append(view);
 const canvas=box.querySelector('canvas'),[travel,angle]=box.querySelectorAll('input');
 let api=null,open=false,observer;
 function repaint(){
   if(!open||!api||i!==1)return;
   const n=+slider.value,d=+travel.value/100,base=states[1].saved?states[1].baseline:null;
   api.render(n,d,+angle.value,base);
   const progress=d*(n+6);
   const where=progress<n?'Approaching command':progress<n+2?'Sliding to the turn':d===1?'Run complete':'After the turn';
   box.querySelector('small').textContent=where+' · Command at '+n+' · Turn at '+(n+2)+' · Target 6';
   travel.setAttribute('aria-valuetext',travel.value+'% · '+where);angle.setAttribute('aria-valuetext',angle.value+' degrees');
 }
 function swap(){
   view.hidden=i!==1;view.style.display=i===1?'':'none';
   const shown=i===1&&open;
   box.hidden=!shown;q('svg').style.display=shown?'none':'';
   view.setAttribute('aria-pressed',String(shown));
   view.textContent=shown?'Back to 2D':'Explore in 3D';
   repaint();
 }
 function unavailable(){
   api?.dispose();api=null;observer?.disconnect();open=false;swap();
   view.textContent='3D unavailable · 2D active';view.disabled=true;
 }
 canvas.addEventListener('webglcontextlost',unavailable);
 travel.oninput=angle.oninput=repaint;
 view.onclick=async()=>{
   if(api){open=!open;swap();return}
   view.disabled=true;view.textContent='Loading rover…';
   try{
     api=(await import('/rover-view.js')).createView(canvas);
     if(window.ResizeObserver){observer=new ResizeObserver(repaint);observer.observe(canvas)}
     open=true;view.disabled=false;swap();
   }catch{unavailable()}
 };
 window.addEventListener('pagehide',event=>{if(!event.persisted){observer?.disconnect();api?.dispose()}});

 function draw(){
  const n=+slider.value,s=specs[i],state=states[i];
  state.value=n;
  const unit=n+(i===2?'':' ')+s[5];
  q('label[for=trSlider]').textContent=s[0]+' · '+unit;
  slider.setAttribute('aria-valuetext',unit);
  let svg='',result='';
  if(i===0){
   const y=155-13*n;
   svg=line(12,155,348,155)+line(12,38,348,38,'#f78')+label(304,30,'Ceiling')+'<rect x="176" y="90" width="8" height="65" fill="#81dba4"/><path d="M20 155 Q180 '+(155-26*n)+' 340 155" fill="none" stroke="#ffe073" stroke-width="3" stroke-dasharray="6 4"/><circle cx="180" cy="'+y+'" r="4" fill="white"/>';
   result=n<=5?'Hit the wall':n>=9?'Hit the ceiling':'Clean jump';
  }else if(i===1){
   const x=30+30*(n+2);
   svg='<path d="M30 135H210V25" fill="none" stroke="#38484b" stroke-width="36" stroke-linejoin="round"/>'+label(210,15,'Drop-off')+line(30,135,x,135,'#80e2ad')+line(x,135,x,25,'#ffdc55');
   for(let k=0;k<=10;k++)svg+=label(30+30*k,172,k);
   svg+='<circle cx="'+(x-60)+'" cy="135" r="6" fill="#fff"/><rect x="'+(x-12)+'" y="31" width="24" height="30" rx="7" fill="#ffdc55"/><rect x="'+(x-8)+'" y="36" width="16" height="8" rx="3" fill="#152023"/>'+label(80,103,'● Command');
   result=n===4?'On route to drop-off':'Turned '+Math.abs(n-4)+' tick'+(Math.abs(n-4)===1?'':'s')+(n<4?' early':' late');
  }else{
   let errors=0,review=0;
   [52,59,66,73,80,87,94].forEach((v,j)=>{
    const x=30+6*(v-50),wrong=[1,3].includes(j);
    if(v<n)review++;else if(wrong)errors++;
    svg+=label(x,125,v+'%')+(wrong?line(x-6,76,x+6,88,'#ff9688')+line(x-6,88,x+6,76,'#ff9688'):'<circle fill="#85e5ad" cx="'+x+'" cy="82" r="7"/>');
   });
   const x=30+6*(n-50);
   svg='<rect x="'+x+'" y="38" width="'+(340-x)+'" height="66" fill="#28473e"/>'+svg+line(x,30,x,110,'#ffdc55')+label(180,157,'Review left  ·  Accept right');
   result=errors+' errors accepted · '+review+' of 7 for review';
  }
  if(state.saved&&state.baseline!==n){
   const base=state.baseline;
   const mark=i===0?'M20 155 Q180 '+(155-26*base)+' 340 155':i===1?'M30 135 H'+(90+30*base)+' V25':'M'+(30+6*(base-50))+' 28v86';
   svg+='<path d="'+mark+'" fill="none" stroke="#93e8ff" stroke-width="2.5" stroke-dasharray="4 4"/>';
  }
  q('svg').innerHTML=svg;
  q('output').textContent=result;
  swap();
  state.run=unit+' — '+result;
  q('[role=status]').textContent=state.saved?(state.baseline!==n?'Saved run (blue dashes) · ':'Saved run · ')+state.saved:'Save a run, then change the setting to compare.';
 }
 function choose(j){
  i=j;
  const s=specs[i];
  [...tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  q('h3').textContent=s[1];q('p').textContent=s[6];
  slider.min=s[2];slider.max=s[3];slider.value=states[i].value;
  const a=links[i];a.textContent='Choose '+tabs.children[i].firstChild.textContent+' dates →';
  q('.trBook').replaceChildren(document.createTextNode(s[7]),a);
  draw();
 }
 links.forEach((a,j)=>{
  const b=document.createElement('button');b.type='button';
  b.append(a.querySelector('b').cloneNode(true),Object.assign(document.createElement('span'),{textContent:a.querySelector('span').textContent+' · $'+[149,179,199][j]}));
  b.onclick=()=>choose(j);tabs.append(b);
 });
 slider.oninput=draw;
 const [save,reset]=panel.querySelectorAll('.trControls button');
 save.onclick=()=>{states[i].baseline=states[i].value;states[i].saved=states[i].run;draw()};
 reset.onclick=()=>{if(i===1){travel.value=100;angle.value=-15}states[i].saved='';slider.value=specs[i][4];draw()};
 cards.previousElementSibling.textContent='Try a camp challenge.';
 cards.replaceWith(panel);choose(1);
})();
