
// Static preview. Only catalog keys and equipment checkboxes are saved in this tab.
var  purchaseList = (() => {
  const products = {
    college:['essay','Writing','Two essay drafts, an activities inventory and a portfolio worksheet.','#college'],
    coding:['python','Python','A runnable route planner, a 14-path map and 13 self-checks.','#project/7'],
    robot:['robot','Robotics','A build guide, calibration exercise and paired test log. Hardware is separate.','#project/4']
  };
  const supplies=[
    ['SPIKE Prime hub',1],['Drive motor',2],['Color sensor',1],['Laptop with SPIKE editor',1],
    ['Dark tape for the course',1],['Contrasting finish marker',1]
  ];
  const items=Object.keys(products);
  const state={selected:new Set(),library:new Set(),owned:new Set()};
  const storageKey='buildfolio-kit-list-v1';
  let saved=true;
  try {
    const old=JSON.parse(sessionStorage.getItem(storageKey)||'{}');
    for(const field of Object.keys(state)){
      const safe=field==='owned'?supplies.map((_,i)=>String(i)):items;
      state[field]=new Set(safe.filter(key=>Array.isArray(old?.[field]) && old[field].includes(key)));
    }
    for(const key of state.library)state.selected.delete(key);
  }catch{saved=false}
  function store(){
    try{sessionStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(Object.entries(state).map(([k,v])=>[k,[...v]]))))}catch{saved=false}
  }
  function amount(keys){return keys.reduce((sum,k)=>sum+orders[k][1],0)}
  function saveOrder(keys){
    for(const k of keys){if(!items.includes(k))continue;state.library.add(k);state.selected.delete(k)}
    store();
    if(document.querySelector('#purchase-page'))renderSummary();
  }
  function exportFile(file,blob){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function downloadList(){
    const table=[['Item','Type','Quantity','Demo USD','Status']];
    for (const key of items){
      const [name,cost]=orders[key];
      table.push([name,'Digital file',1,cost,state.library.has(key)?'In library':state.selected.has(key)?'Selected':'Available']);
    }
    table.push(['Selected total','Digital files',state.selected.size,amount([...state.selected]),'Simulation only']);
    supplies.forEach(([name,qty],i)=>table.push([name,'Rover equipment',qty,'',state.owned.has(String(i))?'Have':'Need']));
    const csv=table.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
    exportFile('aperture-purchase-list.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}));
  }
  function page(){
    return `<div id="purchase-page"><div class="kit-top"><div><div class="kicker"><i></i> Aperture practice kits</div>
      <h1>Practice kits &amp; demo checkout</h1><p>Practice checkout is free. Try the files here or open project essentials to buy optional supplies from the sellers.</p></div>
      <button id="list-csv" class="secondary">Save list as CSV <span aria-hidden="true">↓</span></button></div>
      <div class="kit-layout"><div class="kit-catalog"><h2>Digital kits</h2>
      ${items.map(k=>{const [img,track,copy,link]=products[k],[name,price,file]=orders[k];
      return `<article class="kit-line" data-line="${k}">
      <img alt="" width="116" height="106" src="/images/${img}.jpg">
      <div><small>${track} · ${file.endsWith('.py')?'Python script':'Markdown workbook'}</small><h3>${name}</h3>
      <p>${copy}</p><a href="${link}">View project <span aria-hidden="true">↗</span></a></div>
      <div class="kit-select"><b>$${price} demo</b><button type="button" data-pick="${k}" aria-pressed="false">Add</button></div></article>`}).join('')}
      </div><aside class="kit-side"><div class="kit-bill"><span class="kit-badge">Demo checkout</span><h2>Your selection</h2><div id="kit-summary" aria-live="polite"></div>
      <button id="kit-review" disabled>Review order</button><p>No charge, card or account required.</p></div>
      <div class="kit-library"><h2>My downloads</h2><div id="kit-files"></div>
      <p id="kit-storage"></p></div></aside></div>
      <section class="kit-hardware"><div><div class="kicker">Robot Delivery Kit</div><h2>Equipment checklist</h2>
      <p>Check what you already have. These materials are separate from the digital kit and the demo total.</p><strong id="need-count" role="status"></strong></div>
      <div class="kit-checks">${supplies.map(([name,qty],i)=>`<label><input type="checkbox" data-have="${i}" ${state.owned.has(String(i))?'checked':''}><span>${name}</span><b>× ${qty}</b></label>`).join('')}</div></section>
      <div class="kit-footer"><p>Looking for one-on-one help? <a href="#intern">Explore the internship consultation</a></p>
      <button class="secondary" id="kit-clear">Reset demo list</button></div></div>`;
  }
  function renderSummary(){
    const selected=items.filter(k=>state.selected.has(k));
    for(const k of items){
      const b=document.querySelector('[data-pick="'+k+'"]');
      const chosen=state.selected.has(k),delivered=state.library.has(k);
      b.textContent=delivered?'In library':chosen?'Remove':'Add';
      b.setAttribute('aria-label',b.textContent+' · '+orders[k][0]);b.setAttribute('aria-pressed',String(chosen));b.disabled=delivered;
      b.closest('article').classList.toggle('chosen',chosen);
    }
    document.querySelector('#kit-summary').innerHTML=(selected.length?selected.map(k=>`<div class="kit-cost"><span>${orders[k][0]}</span><strong>$${orders[k][1]}</strong></div>`).join(''):'<p>Add a kit to see its contents and total.</p>')+
      `<div class="kit-cost kit-total"><b>${selected.length} ${selected.length===1?'kit':'kits'}</b><strong>$${amount(selected)}</strong></div>`;
    document.querySelector('#kit-review').disabled=!selected.length;
    document.querySelector('#kit-files').innerHTML=state.library.size?items.filter(k=>state.library.has(k)).map(k=>`<button class="secondary" data-get="${k}">↓ ${orders[k][2]}</button>`).join(''):'<p>Complete a demo order to download your files.</p>';
    document.querySelector('#kit-storage').textContent=saved?'This list is saved in this tab only.':'Tab storage is unavailable. Changes will reset on reload.';
    const need=supplies.length-state.owned.size;
    document.querySelector('#need-count').textContent=need?need+' of '+supplies.length+' equipment types still needed':'All equipment accounted for';
  }
  function setup(){
    const root=document.querySelector('#purchase-page');if(!root)return;
    root.addEventListener('change',e=>{
      const id=e.target.dataset.have;
      if(id!==undefined){if(e.target.checked)state.owned.add(id);else state.owned.delete(id);store();renderSummary()}
    });
    root.addEventListener('click',e=>{
      const button=e.target.closest('button');if(!button)return;
      const key=button.dataset.pick,requested=button.dataset.get;
      if(items.includes(key)&&!state.library.has(key)){
        if(state.selected.has(key))state.selected.delete(key);else state.selected.add(key);
        store();renderSummary()
      }
      if(items.includes(requested)&&state.library.has(requested)){
        const file=orders[requested][2];exportFile(file,new Blob([downloadFiles[file]],{type:'text/plain;charset=utf-8'}));
      }
      if(button.id==='list-csv')downloadList();
      if(button.id==='kit-clear'){
        if(!Object.values(state).some(v=>v.size))return;
        if(!window.confirm('Clear this tab’s demo orders, selections and equipment checklist? Files you downloaded will stay on your device.'))return;
        for(const value of Object.values(state))value.clear();
        root.querySelectorAll('input[data-have]').forEach(box=>box.checked=false);store();renderSummary()
      }
      if(button.id==='kit-review'&&state.selected.size)showOrder(items.filter(k=>state.selected.has(k)));
    });
    renderSummary();
  }
  function showOrder(keys){
    keys=[...new Set(keys)].filter(k=>items.includes(k));
    if(!keys.length||checkout.open)return;
    const order=document.querySelector('#order');
    order.innerHTML=keys.map(k=>`<p><strong>${orders[k][0]}</strong><br><small>${orders[k][2]} · $${orders[k][1]}</small></p>`).join('')+
      `<p>Total <strong>$${amount(keys)}</strong></p><p>Simulation. No payment or account details required.</p><button id="finish">Complete demo order</button>`;
    order.querySelector('#finish').onclick=()=>{
      if(!keys.every(k=>typeof downloadFiles[orders[k][2]]==='string'&&downloadFiles[orders[k][2]].trim().length)){
        order.innerHTML='<p role="alert">A kit file is missing. No demo order was saved. Close this dialog and try again after refreshing.</p>';return;
      }
      const urls=keys.map(k=>downloadUrl(orders[k][2]));
      checkout.addEventListener('close',()=>urls.forEach(u=>URL.revokeObjectURL(u)),{once:true});
      saveOrder(keys);
      order.innerHTML='<p>Demo order complete. Download your files now or open My downloads in Practice kits.</p>'+
        keys.map((k,i)=>`<p><a class="button" href="${urls[i]}" download="${orders[k][2]}">Download ${orders[k][2]}</a></p>`).join('')+
        '<p><a id="find-purchases" href="#purchases">View practice kits →</a></p>';
      order.querySelector('#find-purchases').addEventListener('click',()=>checkout.close());
      order.querySelector('a').focus();
    };
    checkout.showModal();
  }
  return {page,setup,showOrder};
})();
// Only catalog IDs are read from the URL. Appointment links are resolved by approved configuration.
var  apertureCatalog = (() => {
  const groups = [['sessions','Consultations'],['camps','Winter camps'],['labs','Project labs'],['kits','Practice kits']];
  const titles = ['Internship strategy','Interview intensive'];
  const focus = [
    'Turn one project into a résumé bullet, a portfolio outline and a practiced answer.',
    'Work through the same application, then use the extra 30 minutes to rehearse follow-up questions and revise your answer.'
  ];
  const labData = [
    ['Rover lab','Watch the sensor readings and replay all ten delivery trials.','robot','#terrain'],
    ['Campus Pathfinder','Close a walkway and see how access, timing and the route change.','python','#project/7'],
    ['Project studio','Assign tasks and see what happens to the budget when the deadline shifts.','case','#studio/robot']
  ];
  const kitData = {
    college:['essay','Revise an essay using evidence, then track your application deadlines.','#college'],
    coding:['python','Test a route with closures, accessibility needs and a deadline.','#project/7'],
    robot:['robot','Prepare a delivery run and document the results of ten trials.','#project/4']
  };
  const formatTime = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  function items(group) {
    if(group==='coding')return tracks.map(([name,level,editor,artifact,extension],i)=>({
      name,level,price:'Free',unit:'Project preview',note:artifact+'. '+extension,
      detail:editor,image:['game','python','game','game','robot','game','case','python','python'][i],link:'#project/'+i
    }));
    if(group==='sessions')return consultationOptions.map(({minutes,usd},i)=>({
      name:titles[i],price:'$'+usd,unit:minutes+' min',note:focus[i],minutes,image:i?'case':'essay'
    }));
    if(group==='camps')return camps.map(c=>({name:c.name,price:campSeason.amount(c),unit:'3 days · 6 hours',level:c.level,estimated:false,note:c.output+'.',image:c.image,detail:c.equipment,link:'#camps'}));
    if(group==='kits')return Object.entries(kitData).map(([key,[image,note,link]])=>({
      name:orders[key][0],price:'$'+orders[key][1],unit:'Demo only',note,image,detail:orders[key][2],link
    }));
    return labData.map(([name,note,image,link])=>({name,note,image,link,price:'Free',unit:'Interactive'}));
  }
  const next = '<span aria-hidden="true">↗</span>';
  function productRows(group) {
    return items(group).map((item,i)=>`<article class="shop-item">
      <div class="shop-copy"><h3>${item.name}</h3><p>${item.note}</p></div>
      <div class="shop-cost"><strong>${item.price}</strong><span>${item.unit}</span></div>
      <button type="button" data-detail="${group}/${i}" aria-haspopup="dialog" aria-label="Details for ${item.name}">Details ${next}</button>
    </article>`).join('');
  }
  const footnotes = {
    sessions:'USD · One to one on Google Meet · Pay at booking',
    camps:'35 projects · Choose three live sessions on Google Meet. Two-hour blocks from 7 AM to 7 PM Pacific.',
    kits:'Practice checkout uses sample prices. No charge or payment information required.',
    labs:'Run these simulations in your browser. No hardware required.'
  };
  const groupForHash = () => {
    const [root,slug]=apertureRoutes.route().split('/');
    return root==='pricing'&&groups.some(g=>g[0]===slug)?slug:'sessions';
  };
  const goals={
    sessions:[
      ['I need a stronger application',0,'Focus on one role, a résumé bullet and a project outline.'],
      ['I want a mock interview',1,'Use the extra 30 minutes to practice follow-up questions.'],
      ['I need a first project',-1,'Try a free project before paying for coaching.']
    ],
    camps:[
      ['I’m new to coding',1,'Make a game with visual blocks. No typing experience needed.'],
      ['I’m ready to write code',2,'Build a game loop and test the score in Python.'],
      ['I want to work with hardware',0,'Calibrate a physical sensor and run ten trials.']
    ]
  };
  function guide(group){
    if(!goals[group])return '';
    const label=group==='sessions'?'Which session fits?':'Which camp fits?';
    return `<div class="offer-finder"><label for="offer-goal">${label}</label>
      <select id="offer-goal"><option value="">${group==='sessions'?'Choose your goal':'Choose your starting point'}</option>${goals[group].map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select>
      <div class="offer-result" aria-live="polite"></div></div>`;
  }
  function page(){
    const group=groupForHash();
    return `<section class="shop" id="pricing" aria-labelledby="shop-title">
      <div class="shop-header"><h1 id="shop-title" tabindex="-1">Products &amp; pricing</h1>
        <div class="shop-tabs" role="tablist" aria-label="Explore products">${groups.map(([g,title])=>`<button role="tab" type="button" aria-selected="${g===group}" id="tab-${g}" data-category="${g}" aria-controls="shop-list" tabindex="${g===group?0:-1}">${title}</button>`).join('')}</div>
      </div>
      ${discovery.offerGuide()}
      <div id="shop-help">${guide(group)}</div>
      <div id="shop-list" role="tabpanel" aria-labelledby="tab-${group}" tabindex="0">${productRows(group)}</div>
      <p class="shop-note" aria-live="polite">${footnotes[group]}</p>
    </section>`;
  }
  function preview(){
    return `<section class="role-demo"><label for="role-practice">Preview a project for your field</label>
    <select id="role-practice">${roles.map((row,i)=>`<option value="${i}">${row[1]}</option>`).join('')}</select>
    <div class="role-output" aria-live="polite"></div></section>`;
  }
  function sessionPanel(item){
    const settings=window.BUILDFOLIO_LAUNCH||{};
    const dst=settings.schedule==='booking'?consultationBookingLink(settings.booking?.[item.minutes],settings.bookingHost):'';
    const slots=(window.apertureTimes?.()||[]).filter(s=>s.minutes===Number(item.minutes));
    return `<p class="shop-blurb">${item.note}</p>${preview()}
      <h3>Choose a time <small>Pacific time</small></h3>
      ${dst&&slots.length?`<div class="slot-menu">${slots.map(slot=>{
        const url=new URL(dst);
        url.searchParams.set('slot',slot.id);
        return `<a href="${url.href}" class="direct-slot">${formatTime.format(slot.from)}</a>`;
      }).join('')}</div>`:'<p>No matching times are listed. Check the booking page for updates.</p>'}
      <p class="shop-policy">Google Meet · Pay on Stripe after you review the time and terms. Rescheduling is available. Cancel at least 24 hours before your session for a full refund. See our <a href="/terms">Terms of Service</a> for the full refund schedule.</p>
      <div class="shop-end"><a class="button" href="${dst||'book.html?minutes='+item.minutes}">View booking page →</a><a href="#intern">See consultation guide</a></div>`;
  }
  function projectPanel(item,group){
    const camp=group==='camps',kit=group==='kits',coding=group==='coding';
    const inCamps=camp&&apertureRoutes.route()==='camps';
    if(camp){
      const c=camps.find(c=>c.image===item.image);
      return `<p class="shop-blurb">${c.output}</p><h3>Three live sessions · ${item.price}</h3><p>${campSeason.schedule}</p><ol><li>${c.prep}</li><li>${c.build}</li><li>${c.goal}</li></ol><p>${c.equipment}</p>
        <div class="shop-end"><a class="button" href="${campSeason.link(c.image,campSeason.featured()?.id)}">Request Your Camp Spot →</a><a href="/camps?catalog=all">All dates and projects</a></div>`
    }
    const note=camp?(item.estimated?'Estimated tuition per student for three half days the week of December 21, 2026. Exact hours, location, eligible ages and seats are pending. Enrollment is closed until these are confirmed.':'See the camp page for current dates, location and availability.'):kit?'This practice kit is a simulated purchase. You can try the entire checkout without entering payment information.':'The lab runs in your browser using a fictional scenario. Try changing one decision and compare the result.';
    if(coding)return `<img class="shop-cover" alt="" src="/images/${item.image}.jpg"><p class="shop-blurb">${item.note}</p>
      <h3>${item.level} · ${item.detail}</h3><p>The project brief and practice tools are free. Some projects require separate software or equipment.</p>
      <div class="shop-end"><a class="button" href="${item.link}">Open project →</a><a href="#pace/${item.link.split('/')[1]}">Plan my pace →</a><a href="#curriculum/coding/${item.link.split('/')[1]}">See course outline →</a></div>`;
    return `<img class="shop-cover" alt="" src="/images/${item.image}.jpg">
    <p class="shop-blurb">${item.note}</p>
    ${camp?'<h3>'+item.level+' · Suggested plan</h3><ol class="shop-plan"><li>'+({robot:'Build and calibrate the rover.',game:'Sketch the goal and program one level.',python:'Build the input and movement loop.'}[item.image])+'</li><li>'+({robot:'Test the same route under different lighting.',game:'Playtest three levels and collect feedback.',python:'Add scoring and test restarts.'}[item.image])+'</li><li>'+({robot:'Explain an improvement with a ten-run log.',game:'Demo one change inspired by feedback.',python:'Show a working game and a repeatable test.'}[item.image])+'</li></ol>':''}
    ${item.detail?`<h3>${camp?'Equipment':'Kit file'}</h3><p>${item.detail}</p>`:''}
    <p>${note}</p><div class="shop-end"><a class="button" href="${inCamps?'#pricing/camps':item.link}">${inCamps?'Compare camp prices':camp?'Explore camps':kit?'Preview the kit':'Open the lab'} →</a>
    ${kit?'<a href="#purchases">Practice checkout</a>':camp?'<a href="#coding">Explore the coding lab</a><a href="#curriculum/camps/'+({game:0,python:8,robot:4}[item.image])+'">Sample camp plan →</a>':'<a href="#projects">Community projects</a>'}</div>`;
  }
  function setup(){
    const panel=document.getElementById('product-detail');
    const shop=document.querySelector('.shop');
    const host=document.getElementById('app');
    host.querySelectorAll('.camp-track-actions [data-detail],.rate-line[data-detail]').forEach(t=>t.onclick=()=>open(t));
    const parent=shop;
    if(parent){
      let help=parent.querySelector('#shop-help');
      if(!help){
        help=document.createElement('div');
        help.id='shop-help';
        help.innerHTML=guide('camps');
        parent.querySelector('.shop-tabs').after(help);
      }
      help.onchange=event=>{
        if(event.target.id!=='offer-goal')return;
        const selection=event.target.value;
        const output=help.querySelector('.offer-result');
        if(!selection){output.replaceChildren();return}
        const group=shop?shop.querySelector('.shop-tabs [aria-selected=true]').dataset.category:'camps';
        const [,index,reason]=goals[group][Number(selection)];
        if(index===-1){output.innerHTML=`<span>${reason}</span><a href="#pricing/labs">Explore free labs →</a>`;return}
        const current=items(group)[index];
        output.innerHTML=`<span>${reason}</span><button type="button" data-detail="${group}/${index}" aria-haspopup="dialog">${current.name} · ${current.price}${current.estimated?' estimate':''} →</button>`;
      };
      help.onclick=e=>{const trigger=e.target.closest('[data-detail]');if(trigger&&!panel.open)open(trigger)};
    }
    if(!shop)return;
    const tabs=Array.from(shop.querySelectorAll('[role="tab"]')),list=shop.querySelector('#shop-list');
    function select(tab){
      const group=tab.dataset.category;
      tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1});
      list.setAttribute('aria-labelledby',tab.id);
      shop.querySelector('#shop-help').innerHTML=guide(group);
      list.innerHTML=productRows(group);
      shop.querySelector('.shop-note').textContent=footnotes[group];
      if(location.protocol!=='file:')history.replaceState(null,'','#pricing/'+group);
      tab.focus({preventScroll:true});
    }
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>select(tab);
      tab.onkeydown=e=>{
        const j={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
        if(Number.isInteger(j)){e.preventDefault();select(tabs[j]);}
      };
    });
    function open(trigger){
      const [group,n]=trigger.dataset.detail.split('/');
      if(!(group==='coding'||groups.some(g=>g[0]===group))||!/^\d+$/.test(n))return;
      const item=items(group)[Number(n)];
      if(!item)return;
      const isSession=group==='sessions';
      const category=group==='coding'?'Coding projects':groups.find(g=>g[0]===group)[1];
      panel.innerHTML=`<div class="shop-toolbar"><span>Aperture / ${category}</span><button type="button" aria-label="Close product details" autofocus>×</button></div>
        <div class="shop-body"><h2 id="product-title">${item.name}</h2>
        <div class="shop-summary">${item.price}${isSession?' USD':''} <span>· ${item.unit}</span></div>
        ${quickFilm.tile(quickFilm.forItem(group,n),false,item.name)}${isSession?sessionPanel(item):projectPanel(item,group)}</div>`;
      if(isSession){
        const field=panel.querySelector('select');
        field.onchange=()=>{
          const [title,bullet,question]=roleExamples[Number(field.value)];
          panel.querySelector('.role-output').innerHTML=`<small>Sample résumé · ${title}</small><p>${bullet}</p><small>Interview question</small><p>${question}</p><a href="#role/${field.value}">Get the practice agenda →</a>`;
        };
        field.onchange();
      }
      // Restore focus synchronously. A queued close event can arrive after another
      // product has opened and must never clear that product or steal its focus.
      const dismiss=()=>{
        if(!panel.open)return;
        panel.close();
        if(trigger.isConnected)trigger.focus({preventScroll:true});
      };
      panel.oncancel=event=>{event.preventDefault();dismiss()};
      panel.querySelector('button').onclick=dismiss;
      panel.onclick=event=>{
        if(event.target.closest('a'))dismiss();
        else if(event.target===panel){
          const {left,right,top,bottom}=panel.getBoundingClientRect();
          if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dismiss();
        }
      };
      panel.onclose=()=>{if(!panel.open)panel.replaceChildren()};
      panel.showModal();panel.scrollTop=0;
    }

    list.onclick=e=>{const t=e.target.closest('[data-detail]');if(t&&!panel.open)open(t)};
    if(apertureRoutes.route().startsWith('pricing')){shop.scrollIntoView({block:'start'});shop.querySelector('#shop-title').focus({preventScroll:true});}
  }
  return {page,setup,items};
})();
// Each lesson has a source to examine, a worked example and three short checks.
// Choices are indexed from zero. Content is authored here and never sent to a service.
window.schoolContent=(()=>{
  'use strict';
  const bands=[['k-2','K–2'],['3-5','3–5'],['6-8','6–8'],['9-12','9–12']];
  const names={math:'Math',reading:'Reading',writing:'Writing',science:'Science',social:'Social studies'};
  const check=(prompt,choices,key,hint,why)=>({prompt,choices,key,hint,why});
  const lesson=(skill,source,model,checks,make,chart)=>({skill,source,model,checks,make,chart});
  const units={
    math:[
      lesson('Add and take away','The art table has 5 blue beads and 3 yellow beads.','Start at 5. Count on 3 more beats, “6, 7, 8.” There are 8 beads in all.',[
        check('How many beads are blue?',['3','5','8'],1,'Find the number beside “blue.”','There are 5 blue beads. The other 3 are yellow.'),
        check('Two blue beads roll away. How many blue beads are left?',['2','7','3'],2,'Start with 5. Count back twice.','Five minus two is three. The yellow beads stayed in place.'),
        check('With those two gone, how many beads are on the table?',['6','8','4'],0,'Combine the 3 blue beads that are left with the yellow ones.','There are 3 of each color. 3 + 3 = 6.')
      ],'Draw two rows of beads. Cross out one bead and write the new total.',['beads',5,3]),
      lesson('Fractions of one whole','One garden has 8 equal plots. Peas fill 4 plots, carrots fill 2 and the last 2 are empty.','Four of eight equal plots make 4/8. Divide the top and bottom by 4 to see that peas use 1/2 of the garden.',[
        check('Which fraction of the garden has carrots?',['2/6','1/4','1/2'],1,'Count all 8 plots in the whole garden.','Carrots take 2/8. Divide both numbers by 2 to get 1/4.'),
        check('Which fraction is planted?',['3/4','1/4','5/8'],0,'Count the pea and carrot plots together.','Six of eight plots are planted. 6/8 = 3/4.'),
        check('Plant one empty plot with peas. What fraction now has peas?',['4/7','1/8','5/8'],2,'The number of plots stays the same.','The pea count increases from 4 to 5. There are still 8 plots.')
      ],'Sketch a second garden with 12 plots. Keep half for peas and one quarter for carrots.',['plots',4,2,2]),
      lesson('Ratios and unit rates','A print shop makes 12 posters in 3 minutes at a steady rate. The next order needs 40 posters.','Share the 12 posters across the 3 minutes. The unit rate is 12 ÷ 3 = 4 posters per minute.',[
        check('How many posters can the shop make in 7 minutes?',['16','28','36'],1,'Multiply the time by the unit rate.','At 4 per minute, 7 × 4 = 28 posters.'),
        check('How long does the order of 40 take without a pause?',['10 minutes','12 minutes','13 minutes'],0,'Divide the number of posters by the rate.','40 ÷ 4 = 10 minutes of printing.'),
        check('The printer stops for 2 minutes during that order. Can the shop finish within 11 minutes?',['Yes, in 9','Yes, in 10','No, it takes 12'],2,'Separate printing time from the time spent waiting.','Printing takes 10 minutes, and the pause adds 2. The order misses the deadline by a minute.')
      ],'Make a time estimate for 56 posters. Show how a pause changes your promise to a customer.',['bars',['Minute 1','Minute 2','Minute 3'],[4,8,12],'posters so far']),
      lesson('Compare linear costs','A makerspace charges $12 plus $3 per print on Plan A. Plan B has no setup fee and costs $5 per print.','At 4 prints, A costs 12 + 3 × 4 = $24. B costs 5 × 4 = $20. The setup fee matters for small orders.',[
        check('Which expression gives the total in dollars for x prints on A?',['12x + 3','15x','12 + 3x'],2,'Which number changes with every print?','The $12 setup fee is paid once. Each print adds $3.'),
        check('When do the two plans cost the same?',['6 prints','4 prints','12 prints'],0,'Solve 12 + 3x = 5x by subtracting 3x from both sides.','12 = 2x, so x = 6. Each plan costs $30.'),
        check('With a budget of $40, what is the largest order either plan can cover?',['8 on B','9 on A','10 on A'],1,'Subtract the setup fee before dividing. Round down to whole prints.','A buys 9 prints for $39. A tenth would cost $42. B buys 8 for $40.')
      ],'Build a cost comparison for two other plans and explain where your recommendation changes.')
    ],
    reading:[
      lesson('Follow a story','Bo took a kite to the hill. The air was still. Bo waited. Leaves began to dance. Up went the kite!','First, look for the place. The words “to the hill” tell us where Bo went.',[
        check('What did Bo bring?',['A kite','A bike','A hat'],0,'Read the first sentence aloud.','The story says Bo took a kite.'),
        check('What happened just before the kite went up?',['Bo went home.','Rain fell.','Leaves began to dance.'],2,'Find the line before “Up went the kite!”','The leaves began to move just before the kite flew.'),
        check('What probably changed?',['The hill moved.','The wind began to blow.','The kite got wet.'],1,'What can move both a leaf and a kite?','Moving leaves and a rising kite are both clues that the wind picked up.')
      ],'Draw what happened at the start, in the middle and at the end. Tell the story to someone.'),
      lesson('Find the main idea','Every Friday, Jo counts the books in the little library. When the shelf looks empty, Jo asks neighbors for books. When it gets crowded, Jo takes extras to the community room.','“Every Friday” tells us how often Jo visits. To find the main idea, look for what connects all three actions.',[
        check('What does Jo do when the shelf is nearly empty?',['Builds a shelf','Asks for books','Takes books away'],1,'Find the sentence that mentions “empty.”','Jo asks neighbors to help fill the shelf.'),
        check('What is the passage mostly about?',['How Jo keeps a library stocked','Why Friday is fun','How to build a community room'],0,'Choose the idea that covers all three sentences.','Jo checks the book supply and moves books in or out to keep the library useful.'),
        check('Which new detail would fit best?',['Jo likes red hats.','The park has a pond.','Jo keeps a box of books for weeks when the shelf runs low.'],2,'Look for an action that helps maintain the supply of books.','The extra box solves the same problem as the other actions in the passage.')
      ],'Write a headline that fits the whole passage. Underline two details that support it.'),
      lesson('Use evidence to infer','On rehearsal day, Eli read from a script without looking up. By opening night, the script lay untouched on a chair. Eli met the audience’s gaze and held the last line until the room fell silent.','The contrast between “rehearsal day” and “opening night” signals a change. Look for an action on each day before drawing a conclusion.',[
        check('Which detail best suggests that Eli now knows the lines?',['The room fell silent.','The script lay untouched.','A chair was on stage.'],1,'What did Eli rely on during rehearsal?','Eli performs while the script remains on the chair. That is direct evidence of a change.'),
        check('Which inference fits both days?',['Eli forgot the show.','The audience left early.','Eli grew more confident.'],2,'Compare where Eli looks on each day.','Eli moves from looking down at the page to meeting the audience’s gaze.'),
        check('Which claim goes beyond the passage?',['Eli won a prize.','Eli performed for an audience.','Eli used a script at rehearsal.'],0,'Look for a claim that needs another source.','The passage says nothing about a contest or an award.')
      ],'Record a short interpretation using one quote and one inference. Explain the difference.'),
      lesson('Read a claim critically','A town newsletter reports, “Since the library extended evening hours, monthly visits rose from 800 to 1,000. Longer hours caused the entire increase.” A school also began requiring a library visit that month.','The counts support a 25% rise. A separate claim assigns the cause. Test whether another event might explain some of the rise.',[
        check('Which statement is directly supported by the reported counts?',['All extra visits were at night.','Visits increased by 200.','There were 200 new readers.'],1,'One person can make several visits.','1,000 − 800 = 200 additional visits. The counts tell us little about individual visitors.'),
        check('What weakens the claim about cause?',['The school changed its requirements at the same time.','The counts are monthly.','The library has a newsletter.'],0,'Consider a second reason someone might visit.','The school requirement could explain some visits, so the effect of hours alone is unclear.'),
        check('Which comparison would best test the evening-hours explanation?',['Building size and shelf count','Two readers’ favorite books','Visits by hour and school group before and after the change'],2,'Look for data that can separate the two possible causes.','Time and group breakdowns help distinguish evening demand from required visits. Further evidence may still be needed.')
      ],'Rewrite the headline with a defensible claim and list the next two data points you would request.')
    ],
    writing:[
      lesson('Build a sentence','A red bird sings. It sits on a branch.','A sentence can tell who and what happens. In “A red bird sings,” the bird is who, and sings is what it does.',[
        check('Which word tells what the bird does in the first sentence?',['red','sings','bird'],1,'Look for the action.','Sings tells what the bird does. Red tells us its color.'),
        check('Which is a whole sentence?',['The bird hops.','A red bird','On a branch'],0,'Find the bird and an action together.','“The bird hops” tells who and what happens.'),
        check('Which sentence is ready to print?',['it can fly.','It can fly','It can fly.'],2,'Check the start and the end.','It begins with a capital letter and ends with a period.')
      ],'Draw a bird doing something new. Say or write one full sentence about it.'),
      lesson('Put directions in order','Make a paper fan. First, fold a strip of paper back and forth. Next, pinch one end. Finally, spread the other end wide.','“First” marks the starting action. A reader can follow the directions because each step has an action and a place in the sequence.',[
        check('Which word introduces the last step?',['Next','First','Finally'],2,'Read the word before “spread.”','Finally signals that the process is ending.'),
        check('Which step is the most precise?',['Do something to it.','Pinch the bottom edge of the folded paper.','Get it ready.'],1,'Choose the line that names the action and where it happens.','“Pinch” names the action and “bottom edge” tells the reader exactly where.'),
        check('Which sentence helps the reader check the result?',['The fan should open wide at the top.','I like summer.','Paper comes in many colors.'],0,'Choose a sentence that describes a finished fan.','The shape of the open fan is something the reader can check.')
      ],'Write three steps for a paper design. Ask someone to follow them and revise a confusing step.'),
      lesson('Support a recommendation','Draft: “We should add a second water station at practice. It would be better.” On Tuesday, 12 players waited more than five minutes for water.','Replace a vague word with a result someone could observe. “Better” could mean “a shorter wait for water.”',[
        check('Which sentence gives the strongest evidence of a wait?',['Twelve players waited over five minutes on Tuesday.','Water is popular.','Everyone knows the line is bad.'],0,'Look for a measured detail with a time and a count.','The count and duration show the size of the problem on one day.'),
        check('Which revision explains how a second station could help?',['Water comes in bottles.','The station will fix everything.','Two lines could serve more players at once.'],2,'Explain the link between the action and the expected result.','Serving two lines gives a reason to expect shorter waits.'),
        check('Which ending fairly tests the idea?',['Everyone must agree.','Try two stations for a week and compare wait times.','The result is guaranteed.'],1,'What could the team measure again?','A trial allows the team to check the proposed benefit before committing.')
      ],'Write a recommendation in three sentences. Include a claim, a measured detail and a way to test it.'),
      lesson('Edit for precision','Draft: “Our new bus tracker totally fixed late pickups.” A two-week pilot on one route recorded late pickups falling from 8 to 3 out of 40 trips per period.','Match the strength of your language to the evidence. “During the pilot” establishes timing without attributing every change to the tracker.',[
        check('Which opening best fits a formal report?',['Our tracker changed everything.','On one route, late pickups fell from 8 to 3 per 40 trips.','Delays disappeared citywide.'],1,'Keep the sample and both measurements.','It gives the route scope, counts and denominator without adding an unsupported cause.'),
        check('Which word in “the tracker eliminated delays” should be revised first?',['tracker','the','eliminated'],2,'Three late pickups still occurred.','Eliminated implies zero delays. “Late pickups fell during the pilot” matches the data.'),
        check('What would strengthen the conclusion?',['Compare several similar routes with and without the tracker.','Remove the time period.','Add more adjectives.'],0,'Look for a way to check if the change holds up elsewhere.','Comparison routes can reveal other trends and help test whether the effect is consistent.')
      ],'Draft a 60-word executive summary. Include the denominator, a limitation and a decision to test.')
    ],
    science:[
      lesson('Observe a seed','Day 1, the seed has no leaf. Day 4, it has 1 leaf. Day 7, it has 3 leaves.','An observation is something you can see or count. “I counted one leaf on day 4” is an observation.',[
        check('How many leaves are there on day 7?',['7','3','1'],1,'Look at the last day in the notes.','The last count is 3 leaves.'),
        check('What changed over the week?',['The leaf count grew.','All leaves fell off.','The pot got bigger.'],0,'Compare 0 leaves with 3 leaves.','The count went from 0 to 3. We did not measure the pot.'),
        check('What could you do to see what happens next?',['Guess a color.','Stop looking.','Count the leaves again on day 8.'],2,'Choose an action that gives you a new observation.','Counting again gives a new number to compare.')
      ],'Draw a plant today. Draw it again in a few days and circle one change.',['bars',['Day 1','Day 4','Day 7'],[0,1,3],'leaves']),
      lesson('Compare melting times','Equal ice cubes sit on matching plates. In a sunny spot a cube melts in 6 minutes. In the shade a cube melts in 15 minutes.','The cube with the shorter melting time melted faster. In this test, 6 minutes is less than 15 minutes.',[
        check('Where did the ice melt faster in this test?',['Sun','Shade','Same speed'],0,'Find the smaller time.','The cube in the sun melted in only 6 minutes.'),
        check('How much longer did the shaded cube take?',['21 minutes','9 minutes','6 minutes'],1,'Subtract the shorter time from the longer time.','15 − 6 = 9 minutes.'),
        check('What should stay the same in a repeat test?',['The sunny and shady locations must both be sunny.','Change the cube sizes each time.','Keep the starting sizes of the cubes equal.'],2,'Try to compare only the effect of location.','Different starting sizes could affect the time needed to melt.')
      ],'Plan three repeats with equal cubes. Draw a chart to compare the times.',['bars',['Sun','Shade'],[6,15],'minutes']),
      lesson('Design a fair test','Three identical toy cars roll down the same ramp onto different surfaces. Average travel distance over three trials is 90 cm on tile, 62 cm on wood and 38 cm on carpet.','The factor being changed is the surface. The result being measured is how far each car travels after leaving the ramp.',[
        check('Which factor should be kept constant?',['The surface','The distance traveled','The release height'],2,'The height can affect how fast the car reaches the bottom.','Keeping height constant reduces the chance that speed differences explain the result.'),
        check('Which surface has the shortest average distance?',['Carpet','Wood','Tile'],0,'Compare the three distances in centimeters.','38 cm on carpet is the smallest average.'),
        check('How could you check whether one car rolls unusually well?',['Use one car only on tile.','Run each car on every surface.','Round all the distances.'],1,'Try to separate the effect of the car from the effect of the surface.','Testing each car on each surface makes individual car differences easier to detect.')
      ],'Design a rover test with one changing factor. Name two controls and show every trial, including a failed run.',['bars',['Tile','Wood','Carpet'],[90,62,38],'cm']),
      lesson('Model a sensor bias','A reference scale reads 10, 20 and 30 grams. A test sensor reads 12, 22 and 32 grams for those same masses.','Compute the signed error as sensor reading minus reference value. At 10 grams the error is +2 grams.',[
        check('What pattern fits all three errors?',['A constant +2 g offset','A 20% increase at every point','A random sign change'],0,'Subtract each reference value from its paired reading.','Each difference is +2 g. The relative percentage changes with mass.'),
        check('Assuming that pattern holds, which estimate fits a reading of 27 g?',['29 g','25 g','27 g'],1,'Reverse the observed offset.','Subtract the estimated 2 g bias to get 25 g.'),
        check('What would best test this correction on new data?',['Reuse only the first reading.','Round every answer to 10 g.','Measure several new known masses and examine the corrected errors.'],2,'Use values outside the three observations used to build the model.','Fresh reference points can show whether a constant offset remains a useful approximation.')
      ],'Build a calibration log with reference, reading, error and corrected value. Define an error limit before testing.')
    ],
    social:[
      lesson('Read a neighborhood map','Walk along one street from left to right. First is the park, next is the library and last is the market.','Find the library. The park is one stop to its left. The market is one stop to its right.',[
        check('What is between the park and the market?',['Market','Library','Park'],1,'Find the middle stop.','The library has a stop on each side.'),
        check('You are at the library. Walk one stop to the right. Where are you?',['Market','Park','Library'],0,'Follow the street toward the last stop.','The market is on the right.'),
        check('Start at the market. Walk left past the library. Where do you finish?',['Market','Library','Park'],2,'Move left twice.','From the market you pass the library and reach the park.')
      ],'Draw a street with three stops. Give someone directions from one end to the other.',['street','Park','Library','Market']),
      lesson('Use a map scale','A trail map uses 1 square for each 100 meters. The walk from the gate to the pond is 3 squares. The walk from the pond to the tower is 2 more squares.','Multiply the number of squares by 100 meters. From the gate to the pond, 3 × 100 = 300 meters.',[
        check('How far is it from the pond to the tower?',['2 meters','100 meters','200 meters'],2,'Use the second part of the walk.','Two squares at 100 meters each make 200 meters.'),
        check('How far is the full walk from gate to tower through the pond?',['500 meters','300 meters','600 meters'],0,'Add the two sections of the walk.','The path covers 5 squares, or 500 meters.'),
        check('A direct path is 4 squares. How much distance does it save?',['400 meters','100 meters','900 meters'],1,'Compare 5 squares with 4 squares.','The difference is one square, which represents 100 meters.')
      ],'Draw two ways to reach a landmark. Add a scale and label the difference in distance.'),
      lesson('Weigh two public needs','A town has $9,000 for improvements. A shaded bus stop costs $6,000. Bike racks cost $4,000. Of 80 bus riders surveyed, 60 asked for shade. No cyclists were surveyed.','A budget limits choices. The two proposals together cost $10,000, so the town would need $1,000 more to fund both in full.',[
        check('How much remains if the town funds the bus stop only?',['$1,000','$3,000','$5,000'],1,'Subtract $6,000 from the budget.','The remaining $3,000 is short of the full cost of the racks.'),
        check('Which claim accurately describes the survey?',['Most residents want shade.','No one wants racks.','Three quarters of surveyed bus riders asked for shade.'],2,'Check who answered the survey.','60 of 80 equals 75%. The survey only covered bus riders.'),
        check('Which next step would improve representation?',['Ask cyclists and other residents about their needs.','Ask only the same bus riders again.','Ignore the budget.'],0,'Consider whose views are missing.','A wider sample helps compare priorities across the town.')
      ],'Write a short budget proposal with a tradeoff, an excluded group and one question for that group.'),
      lesson('Compare historical sources','From a fictional town archive. Council minutes, 1932: “The bridge opened in May.” A merchant’s letter, June 1932: “Repairs still keep loaded carts off the bridge.” A 1975 brochure says traffic flowed freely from opening day.','The minutes record an opening. The letter describes access for one kind of traffic. Both can be accurate even if the brochure overstates access.',[
        check('Which source gives the most direct evidence of restrictions on loaded carts?',['The 1975 brochure','The 1932 minutes','The merchant’s June letter'],2,'Look for the observation that names the affected vehicles.','The letter explicitly describes a restriction on loaded carts.'),
        check('Which explanation can reconcile the two 1932 accounts?',['The bridge opened with limits on some traffic.','The bridge was never built.','There were no carts.'],0,'An opening does not describe every condition of use.','The bridge could open to some users before carrying loaded carts.'),
        check('Which additional source would best test the timing of full access?',['A modern scenic photo','A dated 1932 engineering log of load restrictions','An undated souvenir'],1,'Find an independent record that covers the timing and the restriction.','A dated engineering record could show when the restriction was imposed or lifted.')
      ],'Create a timeline that distinguishes a documented event, a claim and a question still open to research.')
    ]
  };
  return {bands,names,units};
})();
// Visitors can keep a comparison on this tab. No identities, payment details or owner files.
var  kitMarket=(()=>{
  const storage='aperture-kit-selection-v1';
  const price=k=>k.price?'$'+k.price:'Free';
  const link=k=>k.id==='brick-span'?'/span-play':'/orbit-play';
  const entries={
    'brickbot-rally':['Robotics','Program a 3D robot','Your rover has the power cell. Can it make the turn that brings the link back online?','Virtual robot + optional build','A route log plus a calibration sheet for your own set'],
    'buzzer-lab':['Sports','Beat the buzzer','The ball hit the front rim. Change your angle, then try the shot from farther back.','Basketball physics','An experiment log across three courts'],
    'neon-run':['Games','Fly a night circuit','You missed the gate by a beat. Change lanes earlier, then design a tougher course.','Flight game + Python projects','A custom course, a gate log and two bonus projects'],
    'checkpoint-circuit':['Games','Call a clean lap','Two drivers finish together. One skipped a gate. Write the rule that catches the missing checkpoint.','Race logic + Luau','A race log and tested checkpoint rules'],
    'orbit-signals':['Coding','Rescue a signal','The station is silent. Find its missing signals and bring the crew back on course.','Code + navigation','Your flight results, available to print during play'],
    'brick-span':['Robotics','Bridge a canyon','The bridge buckles in the middle. Rebuild it with the same eight studs and test it again.','Brick engineering','Your bridge test results, available to print during play']
  };
  const rank=['brickbot-rally','buzzer-lab','neon-run','checkpoint-circuit','orbit-signals','brick-span'];
  function open(root,slug,catalog,help){
    const all=rank.map(id=>catalog.find(k=>k.id===id));
    const valid=new Set(all.map(k=>k.id));
    const selected=new Set();
    try{const previous=JSON.parse(sessionStorage.getItem(storage)||'[]');if(Array.isArray(previous))previous.filter(k=>valid.has(k)).forEach(k=>selected.add(k))}catch{}
    const modes=['All','Robotics','Sports','Games','Coding'];
    const queryOK=slug&&valid.has(slug);
    const draw=k=>{
      const [theme,goal,,kind,takeaway]=entries[k.id];
      const prime=k.id==='brickbot-rally';
      return `<article data-kit="${k.id}" class="kit-card" data-theme="${theme}">
        <div class="kit-top">${quickFilm.tile(k.poster,true)}
         <div><div class="sch-tag">${kind}</div><b>${price(k)}</b><small>${k.level}</small></div></div>
        <h2>${k.name}</h2><p>${k.pitch}</p>
        <div class="kit-tail"><details><summary>What’s included</summary>
         <p>${k.contents}</p><p><strong>${k.price?'What you’ll keep':'Your results'}</strong><br>${takeaway}.</p>
         <p><strong>What you need</strong><br>${k.needs}</p>
         ${prime?`<p>The simulator runs on its own. With a LEGO® Education SPIKE™ Prime set, use the separate guide and <a href="https://spike.legoeducation.com/" rel="noreferrer noopener" target="_blank">official web app ↗</a> to program your physical robot. The simulator does not connect to the hub.</p>`:''}
         <a class="specific-kit" href="#kits/${k.id}" aria-label="Link to ${k.name}">Link to this kit ↗</a></details>
        <button type="button" class="market-save" data-save="${k.id}" aria-pressed="false" aria-label="Save to compare · ${k.name}">＋ Save to compare</button>
        <div class="kit-end">${k.price?`<span class="kit-soon">Sales on hold</span><a href="${help}" aria-label="General kit help via the private adult form">General kit help ↗</a>`:`<a class="sch-main" href="${link(k)}" aria-label="Play now · Free · ${k.name}"><span aria-hidden="true">▶</span> Play now · Free</a>`}</div></div></article>`;
    };
    root.innerHTML=`<article class="sch-page kits-page">
      <div class="sch-crumb"><a href="#home">← Programs</a><a href="#curriculum">Explore classes →</a></div>
      <div class="shop-showcase">
       <div class="shop-copy"><div class="sch-tag">Robotics &nbsp; / &nbsp; Sports &nbsp; / &nbsp; Games</div>
        <h1>Project kits</h1><p>Program a rover, analyze basketball shots or race through a neon city. See which project fits your goals.</p>
        <div class="price-glance"><button type="button" data-filter-price="1">Free</button><button type="button" data-filter-price="2">$29</button><button type="button" data-filter-price="3">$49</button></div>
        <a class="sl-go" href="/self-paced">Preview 4 self-paced kits <span aria-hidden="true">→</span></a>
        <p class="instant-label">Play free right now</p><div class="shop-select"><a href="/robotics"><span aria-hidden="true">▶</span> Drive a robot</a><a href="#play">All games →</a></div>
       </div>
       <div class="shop-art"><img src="/atelier.webp" srcset="/atelier-small.webp 780w, /atelier.webp 1672w" sizes="(max-width:700px) 94vw, (min-width:1680px) 53vw, 720px" width="1672" height="941" fetchpriority="high" alt="Illustrated kit collection with a basketball, a brick robot and a race circuit">
        <button class="hotspot shot" data-reel="buzzer" type="button" aria-haspopup="dialog" aria-label="Watch Buzzer Lab preview"><span>Buzzer Lab · $29</span></button>
        <button class="hotspot robot" data-reel="brickbot" type="button" aria-haspopup="dialog" aria-label="Watch Brickbot Rally preview"><span>Brickbot Rally · $29</span></button>
        <button class="hotspot racer" data-reel="circuit" type="button" aria-haspopup="dialog" aria-label="Watch Checkpoint Circuit preview"><span>Checkpoint Circuit · $49</span></button>
        <div class="shop-guide">Tap a play icon to see the kit</div>
       </div>
      </div>
      <div class="shop-info"><button class="pick-free" type="button" data-pick-free>2 free games ↓</button><span>4 more kit previews · $29 and $49</span><span>Digital only · No physical parts</span></div>
      <p class="kit-release">Play the free games here. Paid kits are preview-only. The adult help form takes general questions about these previews. <a href="/self-paced">Explore robotics, 3D design, games and energy →</a></p>
      <div class="market-bar">
       <div class="cur-tabs" role="group" aria-label="Kit price">${['All prices','Free','$29','$49'].map((s,i)=>`<button type="button" data-price="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
       <label class="market-category"><span>Interest</span><select data-themes>${modes.map(v=>`<option value="${v}">${v==='All'?'All interests':v}</option>`).join('')}</select></label>
       <label class="market-category"><span>Sort</span><select data-sort><option value="featured">Featured</option><option value="asc">Price, low first</option><option value="desc">Price, high first</option><option value="name">Name, A–Z</option></select></label>
       <button class="market-compare" data-open-comparison type="button" aria-haspopup="dialog">Compare kits</button>
      </div>
      <div class="market-info"><span role="status" data-count></span><button data-clear type="button">Reset filters</button></div>
      <div class="kit-list">${all.map(draw).join('')}</div>
      <section class="kit-coach"><div><div class="sch-tag">One-to-one coaching &nbsp; / &nbsp; Google Meet</div><h2>Already built something?</h2><p>Bring a project you can explain and the internship you want. Turn one design choice into a résumé bullet and an interview answer.</p></div><div><a href="book.html?minutes=60">Book 60 min · $250 ↗</a><a href="book.html?minutes=90">Add mock interview · $300 for 90 min ↗</a><small>Separate service. No kit purchase needed.</small></div></section>
      <section class="kit-pair">
        <div><h2>Play in your browser</h2><p>Choose Orbit Signals or Brick Span and try three levels. No account, installation or robotics set required. Your trial log stays on this page until you leave. Print it before closing if you want a copy.</p></div>
        <div><h2>Already have a robot?</h2><p>Brickbot Rally adds a guide for your own SPIKE Prime set. Compare the virtual route with the distance your real robot travels. Use the <a href="https://education.lego.com/en-us/downloads/spike-app/software/" rel="noreferrer noopener" target="_blank">official SPIKE app ↗</a> for the hardware.</p></div>
      </section>
      <div class="kit-terms"><h2>Paid kit terms</h2><p>One household per purchase. No physical parts are included. Prices are in USD. Final tax details will be shown before sales open. We refund duplicate charges and files we cannot deliver or repair. No change-of-mind refunds after download, except where required by law. An adult can <a href="${help}">request support privately</a>. Have an earlier kit? <a href="/kit-player">Open your files here</a>.</p>
        <p>These are independent Aperture projects. LEGO® and SPIKE™ are trademarks of the LEGO Group. Platform references describe optional tools. They do not imply sponsorship or endorsement.</p></div>
      <dialog class="compare-kits" aria-labelledby="compare-title"><div class="compare-box"><div class="compare-head"><h2 id="compare-title">Compare projects</h2><button type="button" class="close-compare" aria-label="Close comparison">×</button></div>
       <div class="compare-grid"></div><div class="compare-foot"></div></div></dialog>
      </article>`;
    const q=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)];
    q('[data-pick-free]').onclick=()=>{
      q('[data-clear]').click();const free=q('[data-price="1"]');free.click();
      free.focus({preventScroll:true});q('.market-bar').scrollIntoView({block:'center'});
    };
    const cards=many('[data-kit]'),priceBtns=many('[data-price]'),bar=q('[data-open-comparison]'),modal=q('.compare-kits');
    many('[data-filter-price]').forEach(btn=>btn.onclick=()=>{
       q('[data-clear]').click();
       const exact=priceBtns[+btn.dataset.filterPrice];exact.click();exact.focus({preventScroll:true});q('.market-bar').scrollIntoView({block:'center'});
    });
    let budget=0;
    const mark=()=>{
      const count=selected.size;
      bar.textContent=count?'Compare ('+count+')':'Compare all';
      many('[data-save]').forEach(b=>{
        const on=selected.has(b.dataset.save);
        b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'✓ Saved to compare':'＋ Save to compare')+' · '+all.find(k=>k.id===b.dataset.save).name);b.textContent=on?'✓ Saved to compare':'＋ Save to compare'
      });
      try{sessionStorage.setItem(storage,JSON.stringify([...selected]))}catch{}
    };
    const filter=()=>{
      const mode=q('[data-themes]').value,sort=q('[data-sort]').value;
      const order=all.slice();
      if(sort!=='featured')order.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):(a.price-b.price)*(sort==='asc'?1:-1));
      let count=0;
      for(const item of order){
        const card=cards[all.indexOf(item)];
        card.hidden=(mode!=='All'&&mode!==card.dataset.theme)||(budget!==0&&item.price!==[0,0,29,49][budget]);
        if(!card.hidden)count++;
        q('.kit-list').appendChild(card);
      }
      q('[data-count]').textContent=count?count+' of '+all.length+' projects':'No matches. Try another interest or reset the filters.';
      priceBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===budget)));
      q('[data-clear]').hidden=!budget&&mode==='All'&&sort==='featured';
    };
    const compare=()=>{
       const set=selected.size?all.filter(x=>selected.has(x.id)):all;
       const total=set.reduce((a,x)=>a+x.price,0);
       q('.compare-grid').innerHTML=set.map(k=>`<div class="compare-row">
         ${discovery.picture(({brickbot:'brickworks',buzzer:'courtside',neon:'maglev',circuit:'speedway',signals:'orbital-dawn',span:'causeway'})[k.poster],'')}<div><h3>${k.name}</h3><span>${k.level} · ${price(k)}</span><p>${entries[k.id][4]}.</p><small>${k.needs}</small></div>
         <div>${k.price?`<button type="button" data-reel="${k.poster}" aria-label="Watch 0:08 · ${k.name} preview" aria-haspopup="dialog">Watch 0:08</button>`:`<a href="${link(k)}" aria-label="Try free · ${k.name}">Try free →</a>`}
         ${selected.size?`<button type="button" data-remove="${k.id}" aria-label="Remove ${k.name} from comparison">Remove</button>`:''}</div>
       </div>`).join('');
       q('.compare-foot').innerHTML=`<div><strong>${selected.size?'Saved projects':'All projects'} · ${total?'$'+total:'Free'}</strong><p>${total?'Planning total in USD. Paid sales are on hold.':'No purchase needed.'}</p></div><button type="button" data-list>Save list ↓</button>`;
       q('[data-list]').onclick=()=>{
        const rows=set.map(k=>[k.name,price(k),entries[k.id][4],k.needs,'https://aperture-technology-group.pages.dev/kits#kits/'+k.id].join('\n'));
        const url=URL.createObjectURL(new Blob(['Aperture School of Technology\nProject kit comparison\n\n'+rows.join('\n\n')+'\n\n'+q('.compare-foot>div').innerText],{type:'text/plain;charset=utf-8'}));
        const a=document.createElement('a');a.href=url;a.download='aperture-project-list.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
       };
       many('[data-remove]').forEach(b=>b.onclick=()=>{selected.delete(b.dataset.remove);mark();compare();q('.close-compare').focus({preventScroll:true})});
    };
    priceBtns.forEach((b,i)=>b.onclick=()=>{budget=i;filter()});
    q('[data-themes]').onchange=q('[data-sort]').onchange=filter;
    q('[data-clear]').onclick=()=>{q('[data-themes]').value='All';q('[data-sort]').value='featured';budget=0;filter();priceBtns[0].focus()};
    many('[data-save]').forEach(b=>b.onclick=()=>{const v=b.dataset.save;selected.has(v)?selected.delete(v):selected.add(v);mark()});
    bar.onclick=()=>{compare();modal.showModal();q('.close-compare').focus()};
    q('.close-compare').onclick=()=>modal.close();modal.onclose=()=>bar.focus({preventScroll:true});
    modal.onclick=e=>{if(e.target===modal)modal.close()};
    filter();mark();
    if(queryOK){
      const card=cards[rank.indexOf(slug)],box=card.querySelector('details');box.open=true;
      requestAnimationFrame(()=>{if(card.isConnected){card.scrollIntoView({block:'center'});box.querySelector('summary').focus({preventScroll:true})}});
    }
  }
  return {open};
})();
// Public samples and customer-facing information only. The staff workspace has a separate server.
var  courseCatalog=(()=>{
  const items=[
    {"id":"orbit-signals","name":"Orbit Signals","type":"Space coding","price":0,"level":"First project","pitch":"Program a rescue flight. Reach the signal and return to the station before you run out of moves.","contents":"Three flight challenges with a command editor, animated playback and a trial log.","needs":"A phone, tablet or computer with a modern browser.","poster":"signals"},
    {"id":"brick-span","name":"Brick Span","type":"Brick design","price":0,"level":"First project","pitch":"Build a bridge over a canyon. Fit two rows together without lining up the seams.","contents":"Three bridge puzzles with a seam checker, animated tests and a printable trial log.","needs":"A phone, tablet or computer. You can try the design with paper squares or your own bricks.","poster":"span"},
    {"id":"brickbot-rally","name":"Brickbot Rally","type":"Virtual robotics","price":29,"level":"Builder","pitch":"Write a route for a brick robot. Collect a power cell, avoid blocked tiles and restore the signal.","contents":"A programmable brick robot, three courses, a balance challenge and an optional SPIKE Prime guide with a calibration calculator.","needs":"A modern desktop browser. A personal SPIKE Prime set is needed only for the optional physical build.","poster":"brickbot"},
    {"id":"buzzer-lab","name":"Buzzer Lab","type":"Basketball physics","price":29,"level":"Builder","pitch":"Find the shot that beats the buzzer. Change launch speed and angle, then follow the ball to the rim.","contents":"A 3D shot simulator, a shooting challenge and a trial log for comparing attempts.","needs":"Desktop browser with WebGL 2 for 3D, or use the 2D view. No other equipment required.","poster":"buzzer"},
    {"id":"neon-run","name":"Neon Run","type":"Arcade coding","price":49,"level":"Advanced","pitch":"Race through a neon city. Switch lanes to cross each signal gate, then change the timing and try again.","contents":"A 3D flight game, editable course rules and two bonus Python projects about routes and exploration.","needs":"Desktop browser with WebGL 2 for 3D, or use the 2D view. Python 3 for optional code projects.","poster":"neon"},
    {"id":"checkpoint-circuit","name":"Checkpoint Circuit","type":"Racing & Luau","price":49,"level":"Advanced","pitch":"Race through three checkpoints in order. Code a lap counter that keeps two drivers’ results separate.","contents":"A 3D circuit, a two-racer checkpoint lab, editable Luau files and instructions for using Roblox Studio.","needs":"Desktop browser with WebGL 2 for 3D, or use the 2D view. Roblox Studio is optional.","poster":"circuit"}
  ];
  const money=p=>p?'$'+p:'Free';
  const ask=t=>(apertureRoutes.clean?'/contact':'contact.html')+'?topic='+t;
  const go=(id,title)=>`<a class="sch-text" href="#${id}">${title} →</a>`;
  const trail=(href,text)=>`<div class="sch-crumb"><a href="#home">← Programs</a>${go(href,text)}</div>`;
  const symbol=i=>`<img class="kit-art" src="/${items[i].poster}.webp" alt="" width="330" height="186" loading="lazy">`;
  function front(){
    return `<section class="course-strip" aria-label="Hands-on programs">
      <a href="#curriculum/custom"><span>Custom instruction</span><small>Your subject and pace · Ask for pricing</small></a>
      <a href="#pathways"><span>College &amp; industry</span><small>See how we help you apply</small></a>
      <a href="#kits"><span>Digital project kits</span><small>2 free · $29 · $49</small></a></section>
      <section class="kit-shelf" aria-label="Play free games and preview project kits">${items.map((k,i)=>`<a href="${k.price?'#kits/'+k.id:k.id==='brick-span'?'/span-play':'/orbit-play'}">${symbol(i)}<span>${k.name}</span><small>${k.price?money(k.price)+' · Preview':'▶ Play free'}</small></a>`).join('')}</section>`;
  }
  function kits(root,slug){kitMarket.open(root,slug,items,ask('kits'))}
  function pathways(root,id){
    const kinds={
      industry:['Industry','Software internship','A role asks for debugging and reliable team handoffs.','Build a shortlist from the actual job requirements. Record location, eligibility, deadlines and one skill the application needs to demonstrate.','Turn your test log into a precise résumé bullet. Show the broken case, the fix and what remains unproven.','Practice a short answer, then handle a follow-up on the tradeoff. Track where you applied and what to revise before the next interview.','Review employer career pages','#directory/employers','Compare interview coaching','#intern'],
      college:['College','Computing or design program','A program asks how you developed an idea through feedback.','Compare program requirements and published deadlines. Identify where a portfolio or project explanation is permitted.','Choose an artifact, then outline a personal reflection in your own words. Explain your part in a team result.','Check the submission rules, rehearse a project explanation and make a follow-up checklist. You decide what to submit.','Review college admissions pages','#directory','Try a portfolio','#portfolio']
    };
    const projects={
      sensor:['Library seat finder','A disconnected sensor left the last seat count on screen.','I replaced stale counts with an unknown state and tested the display after reconnection.','What would you show while the sensor reconnects?','A sensor log and a before-and-after screen','projects'],
      route:['Campus Pathfinder','The shortest path used stairs. A closure made the accessible route late.','I tested the step-free route against the deadline and reported when no feasible route remained.','How would you explain the difference between late and unreachable?','A map with the closed path and a test of both outcomes','project/7'],
      launch:['Three-city launch','A delay put three launches at risk. Faster delivery added cost.','I compared three supplier plans, found the budget limit and documented what required a sponsor decision.','Which assumption would change your recommendation?','An annotated timeline and a cost comparison','prompts']
    };
    let kind=id==='college'?'college':'industry';
    root.innerHTML=`<article class="sch-page path-work">
      ${trail('portfolio','See a sample portfolio')}
      <div class="sch-heading"><div><div class="sch-tag">Application support</div><h1>College &amp; industry</h1></div>
        <div class="cur-tabs" role="group" aria-label="Your application goal">${Object.entries(kinds).map(([key,v])=>`<button type="button" data-destination="${key}">${v[0]}</button>`).join('')}</div></div>
      <p class="course-note">Your coach helps you find programs or roles that fit, prepare your application and practice explaining your work. Schools and employers make their own decisions. No placement, referral or admission is guaranteed.</p>
      ${quickFilm.tile('industry')}<div class="path-flow"></div>
      <section class="path-example"><div><div class="sch-tag">Fictional example · No placement claimed</div><h2 id="path-title"></h2><p id="path-goal"></p>
        <label for="path-project">Choose the supporting project</label><select id="path-project">${Object.entries(projects).map(([k,p])=>`<option value="${k}">${p[0]}</option>`).join('')}</select>
        <a id="path-visit">Try this project ↗</a></div>
        <div id="path-evidence" aria-live="polite"></div>
      </section>
      <div class="sch-support"><div><b>Take your next steps with you</b><p>Save a checklist for this goal. Use your own results and verify each requirement before applying.</p></div><button class="sch-main" id="path-save" type="button">Download checklist ↓</button></div>
      <div class="sch-actions" id="path-resources"></div></article>`;
    const q=n=>root.querySelector('#path-'+n);
    function update(){
      const a=kinds[kind],p=projects[q('project').value];
      const labels=['Match the requirements','Prepare your evidence','Practice and follow up'];
      root.querySelectorAll('[data-destination]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.destination===kind)));
      root.querySelector('.path-flow').innerHTML=labels.map((t,i)=>`<div><span>0${i+1}</span><h2>${t}</h2><p>${a[3+i]}</p></div>`).join('');
      q('title').textContent=a[1];q('goal').textContent=a[2];q('visit').href='#'+p[5];
      const emphasis=kind==='industry'?'An interview answer':'A reflection outline';
      const example=kind==='industry'?p[2]:'Start with the moment you noticed the problem. Explain the choice you made, who gave feedback and what you would test next.';
      q('evidence').innerHTML=`<h3>The problem</h3><p>${p[1]}</p><h3>${emphasis}</h3><p>${example}</p><h3>What to bring</h3><p>${p[4]}</p><h3>A question to practice</h3><p>${p[3]}</p>`;
      q('resources').innerHTML=`<a class="sch-text" href="${a[7]}">${a[6]} →</a><a class="sch-text" href="${a[9]}">${a[8]} →</a><a class="sch-text" href="${ask('coaching')}">Ask your coach privately ↗</a>`;
      q('save').onclick=()=>supplyShop.exportFile('application-'+kind+'.txt',
        ['Aperture School of Technology · '+a[0]+' checklist','Planning example only. No placement claimed.','Program or role ______\nOfficial link ______\nDeadline ______\nEligibility ______',
        ...labels.map((t,i)=>'[ ] '+t+'\n'+a[i+3]),'Practice project · '+p[0],p[1],p[4],p[3],
        'My contribution ______\nSupporting evidence ______\nWhat changed ______\nFollow-up date ______'].join('\n\n'));
    }
    q('project').onchange=update;
    root.querySelectorAll('[data-destination]').forEach(b=>b.onclick=()=>{kind=b.dataset.destination;update()});
    update();
  }
  const samples=[
    ['A player stays on the same coin for three animation frames. The game adds three points.','Award a point every frame','Mark the coin collected before awarding another point',1,'One pickup should give one point. Replay it while holding the same key.','Playtest three levels with a partner. Take home your original game, a feedback note and a revised level.'],
    ['The input contains 4, a missing value, 8 and 12. What should your report do first?','Flag the missing value and count the three readings','Treat every blank as zero',0,'Filling a missing value with zero changes the mean from 8 to 6. Make that choice explicit.','A chart, a reproducible script and a note about missing data.'],
    ['One racer skips checkpoint B. Should the finish count?','Award a lap','Keep the lap open',1,'Each racer needs an ordered record of their checkpoints.','An original race circuit and a test of independent racer progress.'],
    ['A four-tile row starts at cell zero. Where should the last tile go?','Cell three','Cell four',0,'The four cells are 0, 1, 2 and 3.','A repeatable build and a clean-world test.'],
    ['The rover loses a reading near its drop zone. What should the simulated rover do?','Keep using the last reading','Stop and flag the gap',1,'A missing reading needs its own state. Replay the failed run after changing one setting.','A simulated delivery, ten trial results and a comparison of two sensor settings.'],
    ['The timer runs twice as fast after a restart. Which check comes first?','Count the active timers','Add more time to every round',0,'An extra timer can survive a reset. Check how many are running.','An original game, an accessibility check and a playtest revision.'],
    ['The build needs the review, but the review needs the build. What is the issue?','A budget overrun','A dependency cycle',1,'A cycle leaves both tasks waiting. Change the prerequisite before adding capacity.','A working board with a test for invalid dependencies.'],
    ['The only step-free path takes seven minutes. The deadline is six. What do you report?','A feasible route that arrives a minute late','No route exists',0,'An accessible path still exists even though it misses the deadline.','A constrained route plan, alternate paths and a documented infeasible case.'],
    ['A player presses score after the game ends. How should the game respond?','Keep the final score unchanged','Add another point',0,'Scoring applies only while playing. Try a restart and make sure the score returns to zero.','Your Python game, a repeatable test script and a report on scoring, invalid inputs and restarts.']
  ];
  function courses(root,context){
    const {id,variant,band,subject}=context;
    const {bands,names,units}=schoolContent;
    const fromClass=Object.hasOwn(names,id);
    const modes={camps:'Camps',custom:'Custom instruction',coding:'Coding',projects:'Project-based learning'};
    let mode=fromClass?'custom':Object.hasOwn(modes,id)?id:'camps';
    let picked=fromClass?subject:Number.isInteger(Number(variant))?String(Number(variant)):'';
    const camps=[0,8,4,2,3,5,1,7,6],all=tracks.map((_,i)=>i);
    const list=()=>mode==='camps'?camps:mode==='custom'?[...Object.keys(names),...all]:mode==='projects'?[7,6,4,1]:all;
    root.innerHTML=`<article class="sch-page cs-page">${trail('kits','Project kits')}
      <div class="sch-heading"><div><div class="sch-tag">Free samples · Programs and pricing</div><h1>Explore a course</h1></div></div>
      <div class="cur-tabs" role="group" aria-label="Program type">${Object.entries(modes).map(([key,title])=>`<button type="button" data-program="${key}">${title}</button>`).join('')}</div>
      <div class="cur-work"><section class="cur-side">
       <label>Choose a project or subject<select id="cs-item"></select></label>
       <label id="cs-grades">Grade band<select id="cs-band">${bands.map(([k,v],i)=>`<option value="${i}" ${i===band?'selected':''}>${v}</option>`).join('')}</select></label>
       <label id="cs-pace">How much practice time do you have?<select id="cs-min"><option value="15">15 minutes</option><option value="30" selected>30 minutes</option><option value="60">60 minutes</option></select></label>
       <div id="cs-plan"></div><div class="cs-price"></div></section>
       <section class="cur-detail cs-sample"><div class="sch-tag">Interactive sample</div>
        <h2 id="cs-name"></h2><div id="cs-film"></div><p id="cs-question"></p><div class="sch-choices" id="cs-choices"></div><div id="cs-feedback" role="status"></div>
        <div class="cs-takeaway"><h3>What you can make</h3><p id="cs-proof"></p></div>
        <div class="sch-actions" id="cs-next"></div></section>
      </div><div class="sch-support"><div><b>Prefer a different project?</b><p>Ask about custom instruction for a school subject, coding goal or project timeline. An adult can request a private reply.</p></div><a class="sch-text" href="${ask('school')}">Ask about options ↗</a></div></article>`;
    const q=k=>root.querySelector('#cs-'+k);
    const pace=()=>{
      const minutes=+q('min').value;
      q('plan').textContent=mode==='camps'?'Three sessions · Build, test a change and present your result.':({
        15:'Try one decision and write down your prediction.',
        30:'Make a prediction, test it and describe one change.',
        60:'Test two versions, compare the evidence and rehearse a short demo.'
      }[minutes]);
    };
    function draw(){
      const grade=+q('band').value,k=q('item').value,academic=Object.hasOwn(names,k);
      q('grades').hidden=!academic;q('pace').hidden=mode==='camps';pace();
      const unit=academic?units[k][grade]:null,challenge=academic?unit.checks[0]:samples[k];
      const choices=academic?challenge.choices:challenge.slice(1,3),correct=academic?challenge.key:challenge[3];
      q('name').textContent=academic?unit.skill:tracks[k][0];
      q('film').innerHTML=quickFilm.tile(academic?'school':mode==='custom'?'plan':mode==='projects'?'team':quickFilm.coding[k]);
      q('question').textContent=academic?unit.source+' '+challenge.prompt:challenge[0];
      q('proof').textContent=academic?unit.make:challenge[5];
      q('feedback').textContent='';
      q('choices').innerHTML=choices.map((label,i)=>`<button type="button" data-response="${i}"><b>${'ABC'[i]}</b><span>${label}</span></button>`).join('');
      const btns=[...q('choices').querySelectorAll('button')];
      btns.forEach((b,i)=>b.onclick=()=>{
        btns.forEach(el=>{el.classList.remove('sch-right','sch-miss');el.setAttribute('aria-pressed',String(b===el))});
        b.classList.add(i===correct?'sch-right':'sch-miss');
        q('feedback').textContent=(i===correct?'Correct. ':'Try again. ')+(academic?(i===correct?challenge.why:challenge.hint):challenge[4]);
      });
      const more=academic?'subjects/'+k+'/'+bands[grade][0]:k==='4'?'terrain':'project/'+k;
      const price=root.querySelector('.cs-price'),isCamp=mode==='camps';
      const campItem=isCamp?apertureCatalog.items('camps').find(x=>x.name===tracks[k][0])||isCamp&&apertureCatalog.items('camps')[campSeason.tracks.findIndex(c=>c.track===Number(k))]:null;
      price.innerHTML=isCamp?`<b>${campItem?.price||'Pending'}${campItem?.estimated?' estimated':''}</b><p>Tuition per learner. Three days on Google Meet · two-hour blocks from 7 AM to 7 PM Pacific.</p>`:
        mode==='custom'?'<b>Request pricing</b><p>Choose a starting point with your coach. Session lengths and fees depend on the plan.</p>':
        '<b>Free project preview</b><p>Some builds need separate software or equipment. Live coaching is priced separately.</p>';
      q('next').innerHTML=`<a class="sch-main" href="#${more}">${academic?'Practice this subject':'Try the project'} →</a>${isCamp?go('camps','See camp details'):academic?'':go('pace/'+k,'Set my pace')}
        <a class="sch-text" href="${ask(isCamp?'camps':academic?'school':'coding')}">Ask privately ↗</a>`;
    }
    function choose(){
      root.querySelectorAll('[data-program]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.program===mode)));
      const ids=list();
      q('item').replaceChildren(...ids.map(k=>new Option(Object.hasOwn(names,k)?names[k]:tracks[k][0],String(k))));
      if(ids.map(String).includes(picked))q('item').value=picked;
      draw();
    }
    root.querySelectorAll('[data-program]').forEach(b=>b.onclick=()=>{
      picked=q('item').value;mode=b.dataset.program;choose();
    });
    q('band').onchange=draw;q('min').onchange=pace;q('item').onchange=draw;choose();
  }
  function mount(root,context){
    if(context.page==='kits')return kits(root,context.id);
    if(context.page==='pathways')return pathways(root,context.id);
    courses(root,context);
  }
  return {mount,front,items};
})();
// Each lesson is self-contained. The session record holds question numbers only.
window.schoolHelp=(()=>{
  'use strict';
  const {bands,names,units}=schoolContent;
  const ids=Object.keys(names);
  const art={
    math:'M4 4h6M7 1v6M15 4h6M4 15l6 6m-6 0 6-6m5 1h6m-6 4h6',
    reading:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14',
    writing:'m16 4 4 4m-2-6 4 4L8 20l-6 2 2-6L18 2Zm-14 14 4 4m5 1h9',
    science:'M9 2h6m-5 0v7L3 20q0 2 2 2h14q2 0 2-2L14 9V2M7 14q3-2 5 0t5 0m-4 4h.4M9 17h.3',
    social:'M2 12h20M12 2a10 10 0 1 0 .01 0ZM12 2c-6 5-6 15 0 20 6-5 6-15 0-20ZM4 6q8 4 16 0M4 18q8-4 16 0'
  };
  const icon=id=>`<span class="sch-icon sch-${id}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${art[id]}"/></svg></span>`;
  const storeKey='aperture:school:v1';
  let mem={};
  try{
    const saved=JSON.parse(sessionStorage.getItem(storeKey));
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))mem=saved;
  }catch{}
  function save(){
    try{sessionStorage.setItem(storeKey,JSON.stringify(mem));return true;}catch{return false;}
  }
  function progress(key){
    const old=mem[key];
    return {at:Number.isInteger(old?.at)&&old.at>=0&&old.at<3?old.at:0,done:Number.isInteger(old?.done)&&old.done>=0&&old.done<=7?old.done:0};
  }
  function download(filename,content){
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  const link=(id,band)=>'#subjects/'+id+(band?'/'+band:'');
  const bar=(id,band)=>`<div class="sch-tabs" role="group" aria-label="School subjects">${ids.map(n=>`<a href="${link(n,band)}" ${id===n?'aria-current="page"':''}>${icon(n)}<span>${names[n]}</span></a>`).join('')}</div>`;
  function preview(){
    return `<section class="sch-strip" aria-label="Free school practice">
      <div><a href="#subjects"><b>School subject help</b><span>Free · K–12</span></a></div>${bar()}
      <a class="sch-planlink" href="#curriculum">Kits &amp; courses <span aria-hidden="true">↗</span></a></section>`;
  }
  function chart(data){
    if(!data)return '';
    const [kind,a,b,c]=data;
    if(kind==='bars'){
      return `<div aria-hidden="true" class="sch-chart">${a.map((s,i)=>`<div><span>${s}</span><meter min="0" max="${Math.max(...b)}" value="${b[i]}"></meter><b>${b[i]}</b></div>`).join('')}<small>${c}</small></div>`;
    }
    if(kind==='street')return `<div aria-hidden="true" class="sch-road">${data.slice(1).map(n=>'<span>'+n+'</span>').join('')}</div>`;
    const tiles=(n,s)=>('<span>'+s+'</span>').repeat(n);
    return `<div aria-hidden="true" class="sch-tiles sch-${kind}">${kind==='beads'?tiles(a,'')+tiles(b,''):tiles(a,'P')+tiles(b,'C')+tiles(c,'')}</div>`;
  }
  const letter=i=>'ABC'[i];
  function worksheet(subject,band,unit){
    const {skill,source,model,make,checks}=unit;
    const questions=checks.map((c,j)=>(j+1)+'. '+c.prompt+'\n'+c.choices.map((s,i)=>'  '+letter(i)+'. '+s).join('\n')+'\n   Hint: '+c.hint);
    const key=checks.map((c,j)=>(j+1)+'. '+letter(c.key)+'   '+c.why);
    return ['Aperture School of Technology','Grades '+band+'  /  '+names[subject]+'  /  '+skill,source,'Worked example\n'+model,...questions,'Make something\n'+make,'––––– Answer key –––––',...key].join('\n\n');
  }
  function mount(root,page,id,variant){
    const subject=ids.includes(id)?id:'math';
    const band=[variant,mem.band,'6-8'].map(s=>bands.findIndex(b=>b[0]===s)).find(i=>i>=0);
    const [code,label]=bands[band], key=subject+'/'+code, unit=units[subject][band];
    if(page==='curriculum')return courseCatalog.mount(root,{subject,band,download,link,id,variant});
    const state=progress(key);
    mem.band=code;
    const saveHere=()=>{mem[key]=state;return save()};
    const stored=saveHere();
    const topic=`${apertureRoutes.clean?'/contact':'contact.html'}?topic=school`;
    root.innerHTML=`<article class="sch-page">
      <div class="sch-crumb"><a href="#home">← Programs</a><a href="#curriculum/${key}">Courses &amp; kits ↗</a></div>
      <div class="sch-heading"><div><div class="sch-tag">Free practice · K–12</div><h1>School subject help</h1></div>
      <label>Grades <select id="sch-band">${bands.map(([k,v],i)=>`<option value="${k}" ${band===i?'selected':''}>${v}</option>`).join('')}</select></label></div>
      ${quickFilm.tile('school')}
      ${bar(subject,code)}
      <div class="sch-work">
        <section class="sch-paper" aria-labelledby="sch-skill">
          <div class="sch-intro"><div><div class="sch-tag">${names[subject]} · Grades ${label}</div>
            <h2 id="sch-skill">${unit.skill}</h2><p>${unit.source}</p></div>${chart(unit.chart)}</div>
          <details class="sch-example"><summary>See a worked example</summary><p>${unit.model}</p></details>
          <div id="sch-question"></div>
        </section>
        <aside class="sch-rail" aria-label="Practice tools">
          <section class="sch-tally"><div class="sch-tag">Your progress</div><strong id="sch-count" role="status"></strong>
            <div id="sch-steps" role="group" aria-label="Choose a question"></div>
            <p id="sch-store">${stored?'Saved in this tab. No account needed.':'Storage is unavailable. Your progress lasts until reload.'}</p>
            <button type="button" id="sch-clear">Reset this lesson</button>
            <div id="sch-confirm" hidden><p>Clear all three answers for this lesson?</p><button type="button" id="sch-yes">Clear answers</button> <button type="button" id="sch-no">Keep them</button></div>
          </section>
          <section class="sch-more"><h3>Try it in a project</h3><p>${unit.make}</p>
            <a class="sch-text" href="#curriculum/${key}">Explore custom instruction →</a></section>
          <button type="button" id="sch-sheet" class="sch-ghost">Download worksheet &amp; key ↓</button>
        </aside>
      </div>
      <div class="sch-support"><div><b>Looking for help from a coach?</b><p>An adult can ask about availability and pricing. Please leave out student names and records.</p></div>
      <a class="sch-text" href="${topic}">Ask privately ↗</a></div>
    </article>`;
    const get=s=>root.querySelector(s);
    get('#sch-band').onchange=e=>{location.hash=link(subject,e.target.value);};
    get('#sch-sheet').onclick=()=>download('practice-'+subject+'-'+code+'.txt',worksheet(subject,label,unit));
    const clear=get('#sch-clear'),confirm=get('#sch-confirm');
    function ask(open){clear.hidden=open;confirm.hidden=!open;(open?get('#sch-no'):clear).focus();}
    clear.onclick=()=>ask(true);
    get('#sch-no').onclick=()=>ask(false);
    get('#sch-yes').onclick=()=>{state.done=0;ask(false);show(0,true);};
    const solved=i=>(state.done&(1<<i))!==0;
    function tally(){
      const total=unit.checks.filter((_,i)=>solved(i)).length;
      get('#sch-count').textContent=total===3?'Lesson complete':total+' of 3 solved';
      get('#sch-steps').innerHTML=unit.checks.map((_,i)=>`<button type="button" data-step="${i}" aria-label="Question ${i+1}${solved(i)?', solved':''}" ${state.at===i?'aria-current="step"':''} class="${solved(i)?'is-done':''}">${i+1}${solved(i)?' ✓':''}</button>`).join('');
      get('#sch-steps').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>show(i,true));
      if(!saveHere())get('#sch-store').textContent='Your progress lasts until reload.';
    }
    function show(index,focus=false){
      state.at=index;
      const current=unit.checks[index], box=get('#sch-question');
      box.innerHTML=`<div class="sch-qhead"><span class="sch-tag">Question ${index+1} of 3</span><button type="button" id="sch-tip" aria-controls="sch-clue" aria-expanded="false">Show hint</button></div>
        <h3 tabindex="-1" id="sch-ask">${current.prompt}</h3><p hidden id="sch-clue">${current.hint}</p>
        <div class="sch-choices" role="group" aria-labelledby="sch-ask">${current.choices.map((text,i)=>`<button type="button" data-choice="${i}"><b>${letter(i)}</b><span>${text}</span></button>`).join('')}</div>
        <div id="sch-reply" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="sch-actions"><button id="sch-next" type="button" class="sch-ghost">Skip for now →</button><a id="sch-next-lesson" class="sch-main" hidden href="${link(ids[(ids.indexOf(subject)+1)%ids.length],code)}">Try ${names[ids[(ids.indexOf(subject)+1)%ids.length]]} →</a></div>`;
      const clue=get('#sch-clue'),tip=get('#sch-tip'),reply=get('#sch-reply'),next=get('#sch-next');
      tip.onclick=()=>{clue.hidden=!clue.hidden;tip.setAttribute('aria-expanded',String(!clue.hidden));tip.textContent=clue.hidden?'Show hint':'Hide hint';};
      const options=[...box.querySelectorAll('[data-choice]')];
      function complete(){
        options.forEach((el,i)=>{el.setAttribute('aria-disabled','true');el.classList.toggle('sch-right',i===current.key);});
        reply.className='is-right';reply.textContent='Correct. '+current.why;
        next.className='sch-main';next.textContent='Next question →';
      }
      options.forEach((el,i)=>el.onclick=()=>{
        if(solved(index))return;
        options.forEach(btn=>btn.classList.remove('sch-miss'));
        if(i!==current.key){
          el.classList.add('sch-miss');reply.className='is-miss';reply.textContent='Try again. '+current.hint;
          return;
        }
        state.done|=1<<index;complete();tally();checkEnd();
      });
      function checkEnd(){
        next.hidden=state.done===7;
        get('#sch-next-lesson').hidden=!next.hidden;
        if(next.hidden)reply.textContent+=' You solved all three questions.';
      }
      if(solved(index))complete();
      checkEnd();tally();
      next.onclick=()=>{
        const first=[1,2,3].map(n=>(index+n)%3).find(i=>!solved(i));
        show(first===index?(index+1)%3:first,true);
      };
      if(focus)get('#sch-ask').focus();
    }
    show(state.at);
  }
  return {preview,mount};
})();