// Read the studio ledger directly. No copy of an outcome, name or score is imported.
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('studio-evidence'), studio=window.apertureStudios, ledger=window.aperturePassport;
  if(!root||!studio||!ledger)return;
  const graph=ledger.graph, picker=$('ev-project'), results=$('ev-results'), status=$('ev-status');
  const file=$('ev-import'), save=$('ev-export');
  const selectedCourse=()=>new URLSearchParams(location.search).get('course');
  function readHistory(){
    try{return studio.parseLog(localStorage.getItem(studio.key))}catch{return null}
  }
  function label(j,v){
    return [v+' blocks',v+' lux',v+' m per step',['Ridge','Valley','Tunnel'][v],v+' MB/s',v+'% cutoff'][j];
  }
  function node(tag,text){
    const n=document.createElement(tag);
    n.textContent=text;
    return n;
  }
  function show(log,j,k){
    const rows=log[j],run=rows[k],r=studio.evaluate(j,run.v,run.a);
    const title=node('strong',label(j,r.value)+' · '+r.outcome);
    const verdict=r.answer===null?'No explanation yet':r.explained?'Explanation correct':'Try another explanation';
    const note=node('p',(r.meetsTarget?'Target met':'Target missed')+' · '+verdict);
    const source=run.release?'':' · Earlier run, checked with current rules';
    const count=rows.filter(x=>studio.evaluate(j,x.v,x.a).passed).length;
    const meta=node('p',count+' of '+rows.length+' saved tests met both goals'+source+'. Studio practice is separate from course XP.');
    const replay=node('a','Replay this setting →');
    replay.href='/studios?lab='+j+'&setting='+r.value;
    const body=$('ev-body');
    body.dataset.passed=String(r.passed);
    body.replaceChildren(title,note,meta,replay);
  }
  function refresh(chooseDefault=false){
    const log=readHistory();
    const any=log?.some(rows=>rows.length);
    results.replaceChildren();
    save.disabled=!any;
    file.disabled=!log||!!any;
    picker.disabled=!log;
    if(!log){
      results.textContent='Studio history is unavailable. Check browser storage permissions or use another profile. Nothing has been overwritten.';
      return;
    }
    if(chooseDefault){
      const requested=graph.practice(selectedCourse());
      picker.value=String(requested>=0?requested:Math.max(0,log.findIndex(list=>list.length)));
    }
    const j=Number(picker.value),rows=log[j];
    if(!rows.length){
      const start=node('a','Open '+graph.labs[j]+' →');
      start.href='/studios?lab='+j;
      results.append(node('p','Run a test and choose an explanation to compare attempts here.'),start);
      return;
    }
    const labelNode=node('label','Saved test '),select=document.createElement('select');
    select.id='ev-run';
    for(let k=rows.length-1;k>=0;k--){
      const x=rows[k];
      select.add(new Option((k+1)+' · '+label(j,x.v)+(k===rows.length-1?' (latest)':''),String(k)));
    }
    select.onchange=()=>show(log,j,Number(select.value));
    labelNode.append(select);
    const body=document.createElement('div');body.id='ev-body';
    results.append(labelNode,body);
    show(log,j,rows.length-1);
  }
  graph.labs.forEach((name,i)=>picker.add(new Option(name,String(i))));
  picker.onchange=()=>refresh();
  $('ev-release').textContent='Curriculum '+ledger.release+' · Studio backup format 1';
  save.onclick=()=>{
    try{
      const data=studio.backup.encode(readHistory());
      const a=document.createElement('a');
      a.download='Aperture-studio-tests.json';
      a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      status.textContent='Download started. Keep your backup somewhere private.';
    }catch{status.textContent='Could not prepare a backup. Your saved tests are unchanged.'}
  };
  // Recheck the raw snapshot after reading the file. A new test in another tab wins.
  function vacant(raw){
    if(raw===null)return true;
    const lists=JSON.parse(raw);
    return Array.isArray(lists)&&lists.length===graph.labs.length&&lists.every(list=>Array.isArray(list)&&!list.length);
  }
  file.onchange=async()=>{
    const input=file.files[0];
    if(!input)return;
    file.value='';file.disabled=true;
    let restored=false;
    try{
      const before=localStorage.getItem(studio.key);
      if(!vacant(before))throw Error('occupied');
      if(input.size>65536)throw Error('size');
      const text=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);reader.onerror=reader.onabort=()=>reject(Error('read'));
        reader.readAsText(input);
      });
      const restoredLog=studio.backup.decode(text);
      const count=restoredLog.reduce((n,rows)=>n+rows.length,0);
      if(!count)throw Error('empty');
      if(localStorage.getItem(studio.key)!==before)throw Error('occupied');
      try{localStorage.setItem(studio.key,JSON.stringify(restoredLog))}
      catch{throw Error('storage')}
      restored=true;
      status.textContent='Restored '+count+' studio '+(count===1?'test':'tests')+' on this device. Course results are unchanged.';
    }catch(e){
      status.textContent=e.message==='occupied'?'History changed or already contains tests. Use an empty browser profile.':
        e.message==='storage'?'Browser storage is full or unavailable. No tests were restored.':
        'Nothing restored. Choose a valid studio backup from this release, up to 64 KB.';
    }
    refresh(restored);
    if(restored)window.learningGraph.campaign(selectedCourse());
  };
  window.addEventListener('storage',event=>{
    if(event.key===null||event.key===studio.key){status.textContent='';refresh()}
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
  window.addEventListener('popstate',()=>refresh(true));
  root.hidden=false;
  refresh(true);
  if(location.hash==='#studio-evidence')root.focus();
})();
