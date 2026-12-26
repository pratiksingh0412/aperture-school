'use strict';
(()=>{
 const get=id=>document.getElementById(id);
 const {tracks,remaining}=campSeason;
 const camp=get('camp'),week=get('week'),party=get('party'),form=camp.form;
 const level=get('level'),period=get('period'),warning=get('selectionWarning');
 const two=()=>party.selectedIndex===1;
 const params=new URLSearchParams(location.search);
 const one=key=>params.getAll(key).length===1?params.get(key):'';
 const choose=()=>tracks.find(t=>t.image===camp.value);
 const timeGroup=hour=>hour<12?'am':hour<17?'pm':'late';
 const extras=[];
 if(!remaining().length)document.querySelector('.date').textContent='Ask about the next session.';
 get('addCamp').onclick=()=>{
   const row=document.createElement('fieldset');
   row.style.cssText='border:1px solid #abb8b3;border-radius:14px;padding:12px;margin:12px 0;min-width:0';
   row.innerHTML='<legend>Additional camp</legend><label>Project<select required></select></label><label>Session · Pacific time<select required></select></label><button type="button">Remove camp</button>';
   const [project,session]=row.querySelectorAll('select');
   project.add(new Option('Select a project',''));
   tracks.forEach(c=>project.add(new Option(c.name+' · $'+c.estimate,c.image)));
   session.add(new Option('Choose dates',''));
   remaining().forEach(d=>session.add(new Option(d.label+' · '+d.time,d.id)));
   if(!remaining().length)session.add(new Option('Next session','new'));
   const item={project,session};extras.push(item);
   row.querySelector('button').onclick=()=>{extras.splice(extras.indexOf(item),1);row.remove();get("requestTitle").textContent="Choose dates & project";update();get('addCamp').focus()};
   get('moreCamps').append(row);update();if(!one("path"))project.focus();
 };
 function projects(wanted){
   const options=tracks.filter(t=>!level.value||t.level===level.value);
   camp.replaceChildren(new Option('Select a project ('+options.length+')',''));
   for(const c of options)camp.add(new Option(c.name+' · '+c.level+' · $'+c.estimate,c.image));
   if(options.some(c=>c.image===wanted))camp.value=wanted;
 }
 function dates(wanted){
   const available=remaining();
   week.replaceChildren(new Option('Select dates and time',''));
   period.disabled=!available.length;
   if(!available.length){
     week.add(new Option('Ask for the next session','new'));
     week.value='new';
     document.querySelectorAll('.date').forEach(p=>p.textContent='Winter registration has closed. Ask about upcoming dates.');
     return;
   }
   for(const d of available){
     if(!period.value||timeGroup(d.hour)===period.value)week.add(new Option(d.label+' · '+d.time,d.id));
   }
   if(week.length===1){
     warning.textContent='No upcoming starts at that time. Showing all Pacific times.';
     period.value='';
     dates(wanted);
     return;
   }
   if([...week.options].some(o=>o.value===wanted))week.value=wanted;
 }
 function update(e){
   if(e&&e.target){
     warning.textContent='';
     if(e.target===level)projects(camp.value);
     if(e.target===period)dates(week.value);
   }
   const c=choose();
   get('projectInfo').hidden=!c;
   get('outcome').textContent=c?'Take home · '+c.output:'';
   get('gear').textContent=c?'Equipment · '+c.equipment:'';
   if(c){
     get('plan').replaceChildren(...[c.prep,c.build,c.fix].map(step=>{
       const item=document.createElement('li');item.textContent=step;return item;
     }));
     get('goal').textContent='Final test · '+c.goal;
   }
   const slot=week.value==='new'?'Ask for the next session':week.value?week.selectedOptions[0].text+' Pacific each day':'';
   const picks=[{project:camp,session:week},...extras], used=new Set(), lines=[];
   let total=0,complete=true;
   const breakdown=[];
   for(const {project,session} of picks){
     const track=tracks.find(t=>t.image===project.value);
     const code=session.value;
     const clash=code&&code!=='new'&&used.has(code);
     session.setCustomValidity(clash?'Choose a different session for each camp.':'');
     used.add(code);
     if(!track||!code||clash)complete=false;
     if(!track)continue;
     const fee=two()?2*track.estimate-10:track.estimate;
     breakdown.push({label:track.name,fee});
     total+=fee;
     lines.push(track.name+' · $'+fee+(code?' · '+session.selectedOptions[0].text+' PT':''));
   }
   let chart=get('costChart');
   if(!chart){chart=document.createElement('div');chart.id='costChart';get('summary').before(chart)}
   chart.replaceChildren();chart.hidden=breakdown.length<2;
   if(!chart.hidden){
    chart.textContent='Share of tuition by camp';
    for(const {label,fee} of breakdown){
      const row=document.createElement('div');row.style.cssText='margin:10px 0;font-size:15px';row.textContent=label+' · $'+fee+' · '+Math.round(fee*100/total)+'%';
      const line=document.createElement('div');line.style.cssText='margin-top:5px;height:9px;background:#cddbd7;border-radius:6px;overflow:hidden';
      const bar=document.createElement('div');bar.style.cssText='height:100%;background:#116152;width:'+100*fee/total+'%';
      line.append(bar);row.append(line);chart.append(row)
    }
   }
   get('summary').textContent=lines.join(' / ');
   get('total').textContent=total?'$'+total+(lines.length===picks.length?' total':' subtotal')+(two()?' · $'+(10*lines.length)+' saved':''):'Choose a project for your total';
   const multi=two()||extras.length>0;
   form.querySelector('button[type=submit]').textContent=multi?'Continue by email':'Continue to enrollment';
   get('how').textContent='An adult confirms dates with Aperture before payment.';
   get('alternate').hidden=!complete;
   get('copyStatus').textContent='';
   get('emailText').value=complete?['Please confirm availability for '+(two()?'two siblings':'one learner')+'.',...lines,get('total').textContent].join('\n'):'';
 }
 function fresh(){
   if(extras.some(x=>x.session.value==='new'?remaining().length:!remaining().some(d=>d.id===x.session.value))){
     warning.textContent='An additional session has expired. Please select another time.';return false;
   }
   if(week.value==='new'&&!remaining().length)return true;
   if(remaining().some(d=>d.id===week.value))return true;
   dates('');update();warning.textContent='The schedule has changed. Please check your session before continuing.';week.focus();return false;
 }
 get('siblings').onclick=()=>{party.selectedIndex=1;update();get("choose").scrollIntoView?.();party.focus({preventScroll:true})};
 form.onchange=e=>{
   if(e&&(e.target===camp||e.target===level||extras.some(x=>x.project===e.target)))get('requestTitle').textContent='Choose dates & project';
   update();
 };
 get('copy').onclick=async()=>{
   if(!form.reportValidity()||!fresh())return;
   const field=get('emailText');
   try{
     await navigator.clipboard.writeText(field.value);
     get('copyStatus').textContent='Copied. Paste into your email app to send.';
   }catch{
     field.focus();field.select();get('copyStatus').textContent='Select Copy on your device to copy the request.';
   }
 };
 form.onsubmit=e=>{
   if(!form.reportValidity()||!fresh()){e.preventDefault();return}
   if(!two()&&!extras.length)return;
   e.preventDefault();
   location.href='mailto:aperturelearning@proton.me?subject=Camp%20enrollment&body='+encodeURIComponent(get('emailText').value);
 };
 projects(one('camp'));dates(one('week'));
 if(one('siblings')==='2')party.selectedIndex=1;
 // Only public catalog IDs travel in the link. Rates come from the same catalog as checkout.
 const paths=[
   ['maker','Games & robotics',['game','robot'],'Build a playable game, then test a delivery rover.'],
   ['orbit','Space systems',['robot','space'],'Route a rover and design a satellite network.'],
   ['vision','AI & automation',['teachable','ai','jetson'],'Train a sorter, test missing inputs and decide when a rover should stop.']
 ];
 const planner=get('paths');
 const drawPlans=()=>{
   get('pathCards').replaceChildren();
   for(const [key,title,keys,copy] of paths){
     const list=keys.map(id=>tracks.find(t=>t.image===id));
     const fee=list.reduce((s,c)=>s+c.estimate,0);
     const double=get('pathFamily').checked;
     const link=new URL('/pricing',location.href);
     link.searchParams.set('path',key);
     if(double)link.searchParams.set('siblings','2');
     link.hash='choose';
     const card=document.createElement('article');
     card.innerHTML=`<small>Ages ${Math.max(...list.map(t=>t.ages[0]))}–${Math.min(...list.map(t=>t.ages[1]))} · ${6*list.length} live hours per learner</small><h3>${title}</h3><p>${copy}</p><p>${list.map(c=>c.name+' · $'+c.estimate).join('<br>')}</p><strong>$${double?fee*2-10*keys.length:fee} total</strong><p>${double?'Two siblings · $'+10*keys.length+' saved':'One learner'}</p><a href="${link.pathname+link.search+link.hash}">Choose ${keys.length} sessions →</a>`;
     get('pathCards').append(card);
   }
 };
 get('pathFamily').checked=one('siblings')==='2';
 get('pathFamily').onchange=drawPlans;drawPlans();planner.hidden=false;
 const pathway=paths.find(p=>p[0]===one('path'));
 if(pathway&&!params.has('camp')){
   const [first,...rest]=pathway[2];
   projects(first);
   for(const id of rest){
     get('addCamp').click();
     extras[extras.length-1].project.value=id;
   }
   get('requestTitle').textContent=pathway[1]+' · Choose dates';
   if(location.hash==='#choose')camp.focus({preventScroll:true});
 }
 const seats=get('seats'),sites=get('sites');
 function license(){
   const n=seats.valueAsNumber,s=sites.valueAsNumber;
   const valid=seats.checkValidity()&&sites.checkValidity()&&n>=s;
   const fee=s===1&&n<=120?4800:s<=5&&n<=600?18000:0;
   get('rate').textContent=!valid?'Enter whole numbers with at least one learner per school.':!fee?'This group exceeds the published plan limits. Email Aperture for a larger rollout.':
     (fee===4800?'School':'District network')+' · $'+fee.toLocaleString('en-US')+' per year · $'+(fee/n).toFixed(2)+' per learner per year. Check the educator limits below.';
 }
 sites.oninput=seats.oninput=license;license();
 if(params.has('camp')&&!choose())warning.textContent='Check the project in your link. Please choose from the list.';
 if(params.has('week')&&(!one('week')||one('week')!==week.value))warning.textContent+=' Please select a current session.';
 update();get('options').hidden=false;get('fallback').hidden=true;
 const target={'#pricing/labs':'/guides','#pricing/kits':'/kits','#pricing/camps':'#choose','#pricing/sessions':'#sessions'}[location.hash];
 if(target)location.replace(target);
})();
