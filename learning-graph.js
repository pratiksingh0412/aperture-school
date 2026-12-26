// One directed graph. Only "requires" links gate access. Studio links suggest practice.
(()=>{
  'use strict';
  const ledger=window.aperturePassport;
  const {prior,paths,labs,routes,ready,complete,practice,steps,links}=ledger.graph;
  // @ts-check
// Public contract 1. Keep the inputs sufficient to reproduce the result offline.
/**
 * @param {import('./domain').SchoolGraph} graph
 * @returns {import('./domain').StudioRules}
 */
function studioRules(graph) {
  const limits=[[2,10],[10,60],[1,9],[0,2],[1,10],[10,95]];
  const answers=[1,0,2,0,1,2];
  // Identical rounded binary softmax scores for the four fixed parts in this exercise.
  const scores=[-2,.2,.9,2].map(x=>Math.round(100/(1+Math.exp(-x))));
  // Resolve associations from the release. Never accept a course from an uploaded run.
  const courses=limits.map((_,j)=>graph.links(`lab${j}`,'practice')[0]);
  /** @param {number} j @param {number} v */
  function validSetting(j,v){
    return Number.isInteger(j)&&j>=0&&j<limits.length&&Number.isInteger(v)&&v>=limits[j][0]&&v<=limits[j][1];
  }
  /** @param {number} j @param {number|null} a */
  function rightAnswer(j,a){
    return Number.isInteger(j)&&j>=0&&j<answers.length&&Number.isInteger(a)&&a===answers[j];
  }
  /** @param {number} j @param {number} v @param {number|null} a
   * @returns {import('./domain').SimulationResult|null} */
  function evaluate(j,v,a){
    if(!validSetting(j,v)||!courses[j]||(a!==null&&a!==0&&a!==1&&a!==2))return null;
    let meetsTarget=false,outcome='';
    /** @type {number[]} */
    let values=[];
    /** @type {string[]} */
    let labels=[];
    switch(j){
      case 0:
        meetsTarget=v>5&&v<9;
        outcome=v<=5?'Wall collision':v>=9?'Ceiling collision':'Clear jump';
        values=[5,v,9];labels=['Wall','Jump','Ceiling'];break;
      case 1:
        meetsTarget=20<v&&40>=v;
        outcome='20 lux '+(20<v?'on':'off')+' · 40 lux '+(40<v?'on':'off');
        values=[20,v,40];labels=['Dusk','Threshold','Day'];break;
      case 2:
        values=Array.from({length:6},(_,k)=>v*(k+1));labels=['1','2','3','4','5','6'];
        outcome=values[5]+' meters traveled';
        meetsTarget=values[5]>=28&&values[5]<=32;break;
      case 3:{
        const energy=2*[8,5,7][v],spare=12-energy;
        meetsTarget=spare>=0;
        outcome=energy+' units needed · '+(spare<0?-spare+' short':spare+' spare');
        values=[energy,12];labels=['Round trip','Battery'];break;
      }
      case 4:
        values=[v,v*2,v*3,v*4];labels=['1s','2s','3s','4s'];
        meetsTarget=values[3]>=24&&4*(v-1)<24;
        outcome=values[3]+' MB capacity · '+(v<6?'incomplete':v>6?'spare capacity':'exact fit');break;
      case 5:{
        values=scores.slice();labels=['Good','Good','Defect','Defect'];
        const flags=scores.filter(s=>s>=v).length,hits=Math.min(flags,2);
        meetsTarget=hits===2&&flags===hits;
        outcome='Precision '+(flags?Math.round(hits/flags*100)+'%':'undefined')+' · Recall '+hits*50+'%';break;
      }
    }
    const explained=rightAnswer(j,a);
    return {lab:`lab${j}`,course:courses[j],value:v,answer:a,meetsTarget,explained,
      passed:meetsTarget&&explained,outcome,values,labels};
  }
  /** @param {number} j @param {number} v */
  function onTarget(j,v){return evaluate(j,v,null)?.meetsTarget===true}
  return Object.freeze({evaluate,validSetting,onTarget,rightAnswer});
}

  // @ts-check
/**
 * Back up studio inputs only. The caller owns confirmation and storage.
 * A valid file is replayable practice evidence, not a verified credential.
 * @param {Pick<import('./domain').Passport, 'graph' | 'release'>} ledger
 * @param {Pick<import('./domain').StudioRules, 'evaluate'>} studio
 */
function studioBackup(ledger, studio) {
  const {graph, release} = ledger;
  const schema = 'aperture.studios/1';
  const maxBytes = 65536;
  const count = graph.routes.length;
  if (!release || typeof release !== 'string' || count !== 6 || graph.labs.length !== count)
    throw new Error('Studio release unavailable.');
  /** @param {unknown} row @param {string[]} required @param {string[]} [optional] */
  function fields(row, required, optional = []) {
    if (row === null || typeof row !== 'object' || Array.isArray(row) ||
        !required.every(k => Object.prototype.hasOwnProperty.call(row, k)) ||
        Object.keys(row).some(k => !required.includes(k) && !optional.includes(k)))
      throw new Error('Invalid studio backup fields.');
  }
  /** @param {string} raw */
  function bounded(raw) {
    // The schema uses ASCII identifiers and numbers. Reject oversize files before parsing.
    if (typeof raw !== 'string' || raw.length > maxBytes || /[^\x00-\x7f]/.test(raw))
      throw new Error('Expected a studio JSON backup of 64 KiB or less.');
    return raw;
  }
  /** @param {unknown} list */
  function checkStudios(list) {
    if (!Array.isArray(list) || list.length !== count)
      throw new Error('Expected all six studios.');
  }
  /** @param {unknown} rows */
  function checkRows(rows) {
    if (!Array.isArray(rows) || rows.length > 40)
      throw new Error('Expected up to 40 runs per studio.');
  }
  /**
   * Never take credit, status, or routing information from a file.
   * @param {number} j
   * @param {import('./domain').StudioAnswer} a
   * @param {number} v
   * @param {string|null} version
   * @param {number|null} contract
   * @returns {import('./domain').StudioRun}
   */
  function replay(j, a, v, version, contract) {
    const legacy = version === null && contract === null;
    if (!legacy && (version !== release || contract !== 1))
      throw new Error('Incompatible studio release or simulation version.');
    const result = studio.evaluate(j, v, a);
    if (!result || result.lab !== 'lab' + j || result.course !== graph.routes[j])
      throw new Error('Run does not match this studio.');
    const run = {v: result.value, a: result.answer};
    return legacy ? run : {...run, release, contract: 1};
  }
  /** @param {readonly (readonly import('./domain').StudioRun[])[]} log */
  function encode(log) {
    checkStudios(log);
    /** @type {import('./domain').StudioEvidence} */
    const backup = {
      schema, release,
      studios: graph.routes.map((course, j) => {
        const rows = log[j];
        checkRows(rows);
        const runs = Array.from(rows, row => {
          fields(row, ['v', 'a'], ['id', 'release', 'contract']);
          if ('id' in row && (typeof row.id !== 'string' || !/^[a-z0-9]{1,24}$/.test(row.id)))
            throw new Error('Invalid local studio run ID.');
          const legacy = !('release' in row || 'contract' in row);
          if (!legacy && (row.release !== release || row.contract !== 1))
            throw new Error('Incompatible local studio run.');
          const run = replay(j, row.a, row.v, legacy ? null : release, legacy ? null : 1);
          return {v: run.v, a: run.a, release: run.release ?? null, contract: run.contract ?? null};
        });
        return {lab: `lab${j}`, course, runs};
      })
    };
    return bounded(JSON.stringify(backup));
  }
  /** @param {string} raw */
  function decode(raw) {
    const backup = JSON.parse(bounded(raw));
    fields(backup, ['schema', 'release', 'studios']);
    if (backup.schema !== schema || backup.release !== release)
      throw new Error('This backup uses a different curriculum or file version.');
    checkStudios(backup.studios);
    return graph.routes.map((course, j) => {
      const entry = backup.studios[j];
      fields(entry, ['lab', 'course', 'runs']);
      if (entry.lab !== 'lab' + j || entry.course !== course)
        throw new Error('Studio or course mismatch.');
      checkRows(entry.runs);
      return Array.from(entry.runs, row => {
        fields(row, ['v', 'a', 'release', 'contract']);
        const r = /** @type {import('./domain').StudioEvidence['studios'][number]['runs'][number]} */ (row);
        return replay(j, r.a, r.v, r.release, r.contract);
      });
    });
  }
  return Object.freeze({encode, decode});
}

  const rules=studioRules(ledger.graph);
  const {evaluate,validSetting,onTarget,rightAnswer}=rules;
  const qualifies=(j,r)=>!!r&&evaluate(j,r.v,r.a)?.passed===true;
  const studioKey='aperture:studios:1';
  // Keep the most recent successful trial when it would otherwise roll out of
  // the replay window. Credit always has actual evidence and resets with it.
  function retain(j,runs){
    if(runs.length<=40)return runs;
    const recent=runs.slice(-40);
    if(!recent.some(r=>qualifies(j,r))){
      for(let n=runs.length-41;n>=0;n--){
        if(qualifies(j,runs[n])){recent[0]=runs[n];break}
      }
    }
    return recent;
  }
  function emptyLog(){return labs.map(()=>[])}
  function parseLog(raw){
    if(raw===null)return emptyLog();
    let saved;
    try{saved=JSON.parse(raw)}catch{return null}
    if(!Array.isArray(saved)||saved.length!==labs.length||!saved.every(Array.isArray))return null;
    // A different release may carry settings we cannot interpret. Never rewrite it.
    if(saved.some(rows=>rows.some(r=>r&&(r.contract!==undefined||r.release!==undefined)&&
       (r.release!==ledger.release||r.contract!==1))))return null;
    return saved.map((rows,j)=>retain(j,rows.filter(r=>r&&validSetting(j,r.v)&&[null,0,1,2].includes(r.a))
      .map(r=>({v:r.v,a:r.a,...(r.contract===1?{contract:1,release:ledger.release}:{}),...(typeof r.id==='string'&&/^[a-z0-9]{1,24}$/.test(r.id)?{id:r.id}:{})}))));
  }
  window.apertureStudios=Object.freeze({key:studioKey,emptyLog,parseLog,retain,...rules,backup:studioBackup(ledger,rules)});
  const awardKey='aperture:rescue:v1';
  function campaign(course,live){
    const root=document.getElementById('rescue');
    if(!root)return;
    let log=live;
    if(!log)try{log=parseLog(localStorage.getItem(studioKey))}catch{}
    const cleared=labs.map((_,j)=>Array.isArray(log?.[j])&&log[j].some(r=>qualifies(j,r)));
    const score=cleared.filter(Boolean).length;
    let victory=false;
    try{victory=score===6&&localStorage.getItem(awardKey)==='won'}catch{}
    // A check in another tab must not erase a dispatch in progress.
    if(score===6&&root.querySelector('#dispatch')){
      const station=root.querySelector('.station:last-child');
      station.classList.toggle('lit',victory);
      station.querySelector('span').textContent=victory?'✓ Cleared':'Ready';
      root.querySelector('.dock b').textContent=victory?'★ Rescue Commander · Replay':'Final mission · Bring it home';
      return;
    }
    const next=cleared.indexOf(false);
    const active=routes.indexOf(course);
    const points=[[11,50],[37,24],[37,76],[63,24],[63,76],[89,76],[89,24]];
    const icons=['lucent','library','courtside','brickworks','orbital-dawn','atelier'];
    const titles=['Arcade','Beacon','Courier','Rover','Satellite','Vision','Rescue'];
    const goals=['Jump the wall without hitting the ceiling.','Switch the harbor light on at dusk and off by day.','Deliver a supply pack in six equal steps.','Reach the beacon and bring the rover home.','Transmit a 24 MB map before the link closes.','Catch two damaged parts without rejecting a good one.'];
    const lines=[...paths,[3,6],[5,6]].map(([a,b])=>{
      const [x,y]=points[a],[u,v]=points[b],m=(x+u)/2;
      const lit=cleared[a]&&(b!==6||score===6);
      return `<path d="M${x} ${y} C${m} ${y} ${m} ${v} ${u} ${v}" stroke="${lit?'#75eac1':'#7794af'}" stroke-width="${lit?4:2}" stroke-dasharray="${lit?'none':'5 5'}" fill="none" vector-effect="non-scaling-stroke"/>`;
    }).join('');
    root.innerHTML=`<small>Expedition 01 · ${score} / 6 stations online</small><h2>Rescue after dark</h2>
      <p>A rover is stranded. Restore the ground crew and satellite link in any order. Pass each test and explain your choice to unlock the rescue.</p>
      <div class="sky"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${points.map(([x,y],j)=>{
        const done=j===6?victory:cleared[j];
        return `<button type="button" class="station ${done?'lit':''}" style="--x:${x}%;--y:${y}%;--mx:${100-y}%;--my:${x}%">
          ${j<6?`<img alt="" src="/${icons[j]}-small.webp">`:'<strong>★</strong>'}${titles[j]}<span>${done?'✓ Cleared':j===6?score===6?'Ready':'Locked':j===next?'Up next':'Available'}</span></button>`;
      }).join('')}</div><div class="dock"></div>`;
    const dock=root.querySelector('.dock'),buttons=[...root.querySelectorAll('.station')];
    let finalNodes;
    function select(j){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
      if(j<6){
        const id=routes[j],keys=steps(id),n=ledger.graph.result(id).passed;
        dock.innerHTML=`<b>${labs[j]}</b><p>${goals[j]} ${cleared[j]?'Station online.':''}</p><a href="/studios?lab=${j}#chooser">${cleared[j]?'Replay':'Play'} station →</a><a href="/passport?course=${id}#mission">Course checks · ${n}/${keys.length} →</a>`;
        return;
      }
      if(score<6){
        dock.innerHTML=`<b>Restore ${6-score} more ${score===5?'station':'stations'}</b><p>${labs.filter((_,k)=>!cleared[k]).join(' · ')}</p><a href="/studios?lab=${next}#chooser">Play ${labs[next]} →</a>`;
        return;
      }
      if(finalNodes){dock.replaceChildren(...finalNodes);return}
      dock.innerHTML=`<b>${victory?'★ Rescue Commander · Replay':'Final mission · Bring it home'}</b><p id="dispatch"></p>
      <label>Round trip <select aria-label="Round trip"><option value="16">Ridge · 16 units</option><option value="10">Valley · 10 units</option><option value="14">Tunnel · 14 units</option></select></label>
      <label>Radio speed · <span></span> MB/s<input type="range" min="1" max="10" value="4"></label>
      <svg role="img" viewBox="0 0 360 155" style="width:100%;height:auto;max-width:600px;display:block"></svg>
      <p>Radio speed runs left to right. Keep both markers on or above the zero line.</p><div></div><meter aria-label="Map transmitted" max="24"></meter><div></div><meter aria-label="Energy used" max="26" high="16" optimum="10"></meter>
      <button type="button">Run dispatch</button><button type="button" id="restartScout">Restart scout</button><output role="status"></output><div id="flightLog"></div>`;
      finalNodes=[...dock.childNodes];
      const speed=dock.querySelector('input'),route=dock.querySelector('select'),meters=dock.querySelectorAll('meter'),message=dock.querySelector('output');
      let storm=false,budget=18,seconds=4;
      const records=[];
      function brief(){
        dock.querySelector('#dispatch').textContent=(storm?
          '2 / 2 · Storm. The valley flooded. You have 20 fresh units plus '+(budget-20)+' saved. Send the rescue map in three seconds.':
          '1 / 2 · Scout. Send the first map in four seconds. Save energy for a storm on the second trip.')+
          ' Each map is 24 MB. Radio cost is one energy unit per MB/s of speed.';
        route.options[1].disabled=storm;
        meters[1].high=budget;
      }
      brief();
      const update=()=>{
        const rate=+speed.value,total=+route.value+rate;
        // Both limits are expressed in radio speed, so the two curves share a scale.
        const plot=dock.querySelector('svg'),limit=budget-Number(route.value),minimum=24/seconds;
        const x=n=>40+32*(n-1),y=n=>80-5*n;
        const feasible=limit>=minimum;
        plot.setAttribute('aria-label','Minimum speed '+minimum+' MB/s. Energy permits '+limit+' MB/s. Selected '+rate+' MB/s.');
        plot.innerHTML=`<g font-family="system-ui" font-size="11" fill="#c5dfef">
        <text x="6" y="13" fill="#7ce6c2">● Data margin</text><text x="138" y="13" fill="#ffda77">◆ Energy margin</text>
        <text x="352" y="13" text-anchor="end">MB/s</text>
        ${feasible?'<rect x="'+(x(minimum)-8)+'" y="20" width="'+(16+32*(limit-minimum))+'" height="111" fill="#70e5ba" opacity=".16"/>':''}
        ${[-8,-4,0,4,8].map(n=>`<path d="M34 ${y(n)}H338" stroke="${n?'#304458':'#eee'}"/><text x="25" y="${y(n)+4}" text-anchor="end">${n}</text>`).join('')}
        ${Array.from({length:10},(_,j)=>`<text x="${x(j+1)}" y="149" text-anchor="middle">${j+1}</text>`).join('')}
        <path d="M${x(rate)} 20V134" stroke="#fff" stroke-dasharray="3 3"/>
        <path d="M40 ${y(1-minimum)}L328 ${y(10-minimum)}" stroke="#7ce6c2" stroke-width="3"/>
        <path d="M40 ${y(limit-1)}L328 ${y(limit-10)}" stroke="#ffda77" stroke-width="3" stroke-dasharray="5 3"/>
        <circle cx="${x(rate)}" cy="${y(rate-minimum)}" r="6" fill="#7ce6c2"/>
        <path transform="translate(${x(rate)} ${y(limit-rate)})" d="M0 -4L4 0L0 4L-4 0Z" fill="#ffda77"/></g>`;
        dock.querySelector('span').textContent=rate;
        [Math.min(24,rate*seconds),total].forEach((v,k)=>{
          meters[k].value=v;meters[k].previousElementSibling.textContent=k?`Energy · ${v} / ${budget} units`:`Map · ${v} / 24 MB`;
        });
        message.textContent='';
      };
      speed.oninput=route.onchange=update;update();
      // A failed scout can make the storm impossible even after 12 retries.
      // Restarting is independent of the bounded replay list.
      dock.querySelector('#restartScout').onclick=()=>{
        storm=false;budget=18;seconds=4;brief();
        route.value='16';speed.value='4';update();route.focus();
        message.textContent='Scout restarted. Save at least two units for the storm.';
      };
      dock.querySelector('button').onclick=()=>{
        update();
        const short=24-meters[0].value,over=meters[1].value-budget;
        if(storm&&route.value==='10')return;
        records.unshift({storm,budget,speed:speed.value,route:route.value,name:route.selectedOptions[0].text,short,over});
        records.length=Math.min(records.length,12);
        const list=dock.querySelector('#flightLog');
        list.innerHTML='<p>Replay a dispatch to try a different choice. This log lasts while the mission stays open.</p>';
        records.forEach(record=>{
          const b=document.createElement('button');
          b.textContent=(record.storm?'Storm':'Scout')+' · '+record.name+' · '+record.speed+' MB/s · '+(record.short?record.short+' MB short':record.over>0?record.over+' over budget':-record.over+' saved')+' ↺';
          b.onclick=()=>{
            storm=record.storm;budget=record.budget;seconds=storm?3:4;brief();
            route.value=record.route;speed.value=record.speed;update();route.focus();
          };
          list.append(b);
        });
        if(storm&&budget<22){message.textContent='Even the tunnel needs 14 units plus 8 for the radio. Replay a scout dispatch or use Restart scout to save two units.';return}
        if(short||over>0){message.textContent=[short?`Missing ${short} MB. Increase radio speed.`:'',over>0?`Over budget by ${over}. Try a shorter route or slower radio.`:''].join(' ');return}
        if(!storm){
          storm=true;seconds=3;budget=20-over;route.value='16';brief();update();
          message.textContent='Scout complete. '+(-over)+' energy units carried forward. The radio window just shortened.';
          return;
        }
        victory=true;buttons[6].classList.add('lit');buttons[6].querySelector('span').textContent='✓ Cleared';
        message.textContent='★ Rescue Commander earned. The full map arrived and the rover returned on budget.';
        try{localStorage.setItem(awardKey,'won')}catch{message.textContent+=' Temporary result only.'}
      };
    }
    buttons.forEach((b,j)=>b.onclick=()=>select(j));
    select(score===6?6:active>=0&&!cleared[active]?active:next);
  }
  window.learningGraph=Object.freeze({campaign,qualifies,awardKey,prior,paths,labs,routes,links,ready,complete,practice,steps});
})();
