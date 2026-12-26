// Verify the versioned local runtime before passing it to a fresh network-isolated worker.
let cached;
// Retry only transient reads and only for files on the same deployment. The
// execution worker remains offline. Validate the complete payload before use.
async function readFile(path,format){
 for(let attempt=0;attempt<3;attempt++){
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),18000);
  try{
   const response=await fetch(path,{credentials:'omit',signal:ctl.signal,redirect:'error',cache:attempt?'reload':'default'});
   if(response.ok)return await response[format]();
   if(response.status<500&&![404,408].includes(response.status))break
  }catch{ /* a dropped connection can recover */ }
  finally{clearTimeout(timeout)}
  if(attempt<2)await new Promise(resolve=>setTimeout(resolve,attempt===0?450:1450))
 }
 throw Error('Python files unavailable. Check your connection, then press Run again.')
}
async function payload(){
 const spec=await readFile('/studio-python.json?v='+document.querySelector('meta[name=runtime]').content,'json');
 const read=async ([name,[chunks,sha]])=>{
  const parts=await Promise.all(chunks.map(async key=>{
   if(!/^studio-(?:wasm|stdlib|lock)-[0-9a-f]{16}\.bin$/.test(key))throw Error('Unexpected runtime file.');
   return readFile('/'+key,'arrayBuffer')
  }));
  const buf=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).map(x=>x.toString(16).padStart(2,'0')).join('');
  if(sha!==sum)throw Error('The Python package changed. Refresh the editor and try again.');
  return [name,buf];
 };
 return Object.fromEntries(await Promise.all(Object.entries(spec).map(read)))
}

function attachPython(id,save){
 const $=name=>document.getElementById(name);
 const source=$('python-code'),output=$('python-output'),start=$('run-python'),starter=source.value;
 let promise,active=null;
 const loaded=()=>{
   if(!promise)promise=payload().catch(error=>{promise=null;throw error});
   return promise;
 };
 // Use Code Studio's verified, versioned payload and its network-isolated worker.
 function finish(run,status){
   if(active!==run)return;
   clearTimeout(run.due);
   run.worker?.terminate();active=null;
   start.textContent='Run Python';
   output.textContent=(run.lines.length?run.lines.join('\n')+'\n\n':'')+status;
 }
 start.addEventListener('click',async ()=>{
   if(active)return finish(active,'Stopped.');
   const run={lines:[],due:null,worker:null},code=source.value;
   active=run;
   start.textContent='Stop';
   output.textContent='Loading Python…';
   try{
     const files=await loaded();
     if(active!==run)return;
     const worker=run.worker=new Worker(document.querySelector('meta[name=worker]').content,{type:'module',name:'Aperture Python'});
     const timeout=ms=>{clearTimeout(run.due);run.due=setTimeout(()=>finish(run,'Run stopped. Try a smaller calculation or check for a loop.'),ms)};
     worker.onerror=()=>finish(run,'Worker unavailable. Try again or download the Python file.');
     worker.onmessage=({data:m})=>{
       if(active!==run)return;
       if(m.op==='ready'){
         timeout(12000);
         output.textContent='Running…';
         worker.postMessage({op:'run',mode:'python',code:'__name__ = "__main__"\n'+code});
       }else if(m.op==='error')finish(run,String(m.message).replace(/"main.py", line (\d+)/g,(_,line)=>`${id}.py, line ${Math.max(1,+line-1)}`));
       else if(m.op==='line'&&run.lines.length<144)run.lines.push(String(m.message).slice(0,920));
       else if(m.op==='result')finish(run,'Python finished.');
     };
     timeout(20000);worker.postMessage({op:'boot',...files});
   }catch(error){finish(run,'Could not start Python. '+error.message)}
 });
 $('restore-python').onclick=()=>{
   if(source.value!==starter&&!confirm('Replace the Python editor contents with the original example?'))return;
   if(active)finish(active,'Stopped.');
   source.value=starter;output.textContent='Original example restored.';source.focus();
 };
 $('save-python').onclick=()=>save(id+'.py',source.value);
}

'use strict';
(()=>{
 const {save,archive,element,pair,safeNote,read}=proofFiles;
 const $=key=>document.getElementById(key);
 const main=$('content'),id=main.dataset.lab;
 const title=main.querySelector('h1').textContent;
 const capital=id[0].toUpperCase()+id.slice(1);
 const mount=window['mount'+capital];
 const host=$('experiment');
 if(typeof mount!=='function'){
   host.textContent='The lab did not load. Refresh or open the recording below.';
   return;
 }
 const lab=mount(host);
 const storageKey='aperture-demo-2-'+id;
 const ready=s=>s&&(['Returned','No route','Low charge','complete'].includes(s.status))&&!!s.output;
 const metrics={
   rover:[['steps','Steps'],['rocksMapped','Rocks mapped'],['remaining','Charge left'],['replans','Route changes'],['manualSteps','Manual moves'],['returned','Returned']],
   satellite:[['receivedMB','Received · MB'],['lostMB','Lost · MB'],['minimumBatteryWh','Min charge · Wh'],['radioSeconds','On air · s'],['passed','Met target']],
   city:[['throughput','Cars through'],['waiting','Still waiting'],['meanDelaySeconds','Mean wait · s'],['phaseChanges','Signal changes']],
   vision:[['detections','Detections'],['targets','Labels'],['matched','Matches'],['falsePositives','False alarms'],['missed','Missed'],['precision','Precision'],['recall','Recall']]
 }[id];
 const value=(k,x)=>x==null?'Unscored':typeof x==='boolean'?(x?'Yes':'No'):['precision','recall'].includes(k)?Math.round(1000*x)/10+'%':String(x);
 const summary=record=>metrics.filter(([k])=>Object.hasOwn(record.output,k)).map(([k,label])=>[label,value(k,record.output[k])]);
 let saved=[],current='',writable=true;
 try{
   const stored=JSON.parse(localStorage.getItem(storageKey)||'[]');
   if(Array.isArray(stored)&&stored.length<=2&&stored.every(s=>ready(s)&&s.id===id&&typeof s.output==='object'&&typeof s.at==='string'&&s.config&&typeof s.config==='object'))saved=stored;
 }catch{writable=false}
 function store(){
   try{
     if(saved.length)localStorage.setItem(storageKey,JSON.stringify(saved));
     else localStorage.removeItem(storageKey);
   }catch{writable=false}
   if(!writable)document.querySelector('.lab-record small').textContent='Storage unavailable. Download your report before leaving this page.';
 }
 const identical=(a,b)=>a&&b&&JSON.stringify([a.config,a.output,a.telemetry])===JSON.stringify([b.config,b.output,b.telemetry]);
 const capture=()=>{
   const raw=lab.result();
   return ready(raw)?{id,status:raw.status,config:raw.inputs||raw.input,output:raw.output,telemetry:raw.telemetry}:null;
 };
 function tiles(){
   const list=$('results'),diff=$('comparison');
   list.replaceChildren();diff.replaceChildren();
   for(const i of [0,1]){
     const a=saved[i],tile=element('article',null,'trial-tile');
     tile.append(element('h3',i?'Run B · Revision':'Run A · Baseline'));
     if(a){
       const dl=element('dl'),details=element('details');
       pair(dl,'Status',a.status);
       for(const row of summary(a))pair(dl,...row);
       const pre=element('pre',JSON.stringify(a,null,2));pre.tabIndex=0;
       details.append(element('summary','Settings and raw results'),pre);
       tile.append(dl,details);
     } else {
       tile.append(element('p',i?'Change one setting. Run again, then save the revision.':'Run the example, including a failed attempt. Select “Save run A” below the controls.'));
     }
     list.append(tile);
   }
   $('clear-runs').hidden=!saved.length;
   if(saved.length===2){
     const [a,b]=saved,dl=element('dl',null,'result-changes');
     const changes=Object.keys({...a.config,...b.config}).filter(k=>JSON.stringify(a.config[k])!==JSON.stringify(b.config[k]));
     diff.append(element('h3','What changed?'));
     diff.append(element('p',changes.length?'Settings changed · '+changes.join(', '):'Same saved settings. Check the inputs and any manual steps.'));
     const revised=new Map(summary(b));
     for(const [label,x] of summary(a))if(revised.has(label)&&x!==revised.get(label))pair(dl,label,x+' → '+revised.get(label));
     if(dl.childElementCount)diff.append(dl);
     else diff.append(element('p','The displayed metrics stayed the same. Look at the raw results or try a larger change.'));
   }
   $('report-status').textContent=saved.length===2?'Ready to export both saved runs.':saved.length?'A single-run report is available. Save a second run for comparison.':'Save a run above to include your measured results.';
   $('download-report').disabled=$('download-bundle').disabled=saved.length===0;
 }
 const saveBtn=$('save-trial');
 function update(){
   const run=capture(),key=JSON.stringify([!!run,run?.status,saved.length,!!identical(saved.at(-1),run)]);
   if(key===current)return;
   current=key;
   const repeated=identical(saved.at(-1),run);
   saveBtn.disabled=!run||!!repeated;
   saveBtn.textContent=!saved.length?'Save run A':saved.length===1?'Save run B':'Replace run B';
   $('run-message').textContent=repeated?(saved.length===2?'Both results saved. Compare A and B below.':'Run A saved. Change one setting and try again.'):run?'Results ready. Save this run to your report.':saved.length?'Finish your next run to compare results.':'Finish a run to save your first result.';
 }
 // Watch the real experiment through its public result, never award credit for a click.
 let timer=0;
 function watch(){
   clearTimeout(timer);timer=0;
   update();
   const status=lab.result().status;
   if(['running','Driving','loading'].includes(status))timer=setTimeout(watch,170);
 }
 for(const event of ['input','change','click','keydown','pointerup','drop'])host.addEventListener(event,()=>requestAnimationFrame(watch));
 const observer=new MutationObserver(()=>{if(!timer)requestAnimationFrame(watch)});
 observer.observe(host,{childList:true,subtree:true});
 window.addEventListener('pageshow',watch);
 saveBtn.onclick=()=>{
   const run=capture();
   if(!run||identical(saved.at(-1),run))return update();
   saved[Math.min(saved.length,1)]=JSON.parse(JSON.stringify({...run,at:new Date().toISOString()}));
   store();tiles();update();
 };
 $('clear-runs').onclick=()=>{
   if(!confirm('Clear the saved runs for this project in this browser? Download a report first if you want to keep them.'))return;
   saved=[];store();tiles();update();
 };
 function report(){
   const text=['# '+title+' · Build report','Aperture School of Technology · Independent practice',
    'Browser results saved by the learner. This is an unverified practice record. No physical measurements, admission, employment or credentials are implied.',
    '## My contribution',safeNote($('change').value)||'Add your own change here.','## Evidence',safeNote($('evidence').value)||'State your prediction and compare the numbers.'];
   saved.forEach((r,i)=>{
     text.push('## Run '+(i?'B':'A')+' · '+r.status,r.at,
       summary(r).map(([k,v])=>'- '+k+' · '+v).join('\n'),
       '### Settings and telemetry','    '+JSON.stringify(r,null,2).replaceAll('\n','\n    '));
   });
   text.push('## Limitations and next test',safeNote($('next').value)||'Name one untested assumption.',
      document.querySelector('#measure ul').innerText,'## Interview practice',
      document.querySelector('#report ol').innerText,
      '## Attribution','Starter software and examples by Aperture School of Technology. The learner’s changes and interpretation are described above.',
      'Lab and sample recording · '+location.origin+location.pathname+'#watch',
      'The supplied recording is an Aperture demonstration. Record your own revision and check filenames and content before sharing.');
   return text.join('\n\n')+'\n';
 }
 $('download-report').onclick=()=>{if(saved.length)save(id+'-build-report.md',report())};
 async function getProject(include){
   const target=$(include?'report-status':'file-status');
   target.textContent='Collecting the project files…';
   try{
     const [css,src]=await Promise.all([read(main.dataset.css),read(main.dataset.js)]);
     if(!src.includes('function mount'+capital+'(')||css.length<200)throw Error('Check your connection and try again.');
     const starter=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><link rel="stylesheet" href="base.css"><link rel="stylesheet" href="${id}.css">
<body><main><p>Aperture School of Technology · Independent practice</p><h1>${title}</h1><div id="experiment" class="eng-${id}"></div></main>
<script src="${id}.js"></script><script src="start.js"></script></body></html>`;
     const files={
       'README.md':[
         '# '+title,'An independent browser project from Aperture School of Technology. This is a learning model. It does not certify a device or measure a learner’s eligibility.',
         '## Run it','Unzip into a new folder. Open index.html in a browser. The included starter needs no server. Edit '+id+'.js in a text editor and reload.',
         document.querySelector('#inspect .eng-flow').innerText,
         '## Reproduce a test',document.querySelector('#measure ol').innerText,
         '## Build your version',document.querySelector('#build ol').innerText,
         '## Prepare your repository','Create your own repository. Add a changelog, document your role and include evidence from a revised trial. Credit the Aperture example. Remove private data. Choose what you want to publish.',
         'The included web files start from the original settings. '+(include?'The report records your saved settings, which you can reproduce with the controls.':'Save your trials and download Project + report to add evidence.'),
         $('python-code')?'Run python3 '+id+'.py to try the separate Python model. The file includes the current Python editor contents.':''
       ].join('\n\n'),
       'index.html':starter,'base.css':'*{box-sizing:border-box}body{margin:3vw auto;background:#08142a;color:white;width:min(1180px,94vw);font:16px/1.5 system-ui;color-scheme:dark}button,input,select{font:inherit}button{cursor:pointer}',
       [id+'.js']:src,[id+'.css']:css,'start.js':`mount${capital}(document.getElementById('experiment'));`
     };
     if($('python-code'))files[id+'.py']=$('python-code').value;
     if(include){
       files['build-report.md']=report();
       files['trials.json']=JSON.stringify(saved,null,2);
     }
     save(id+(include?'-with-report':'-starter')+'.zip',archive(files));
     target.textContent='Prepared '+Object.keys(files).length+' files. Unzip and open index.html to run the project.';
   }catch(error){target.textContent=error.message||'Check your connection and download again.'}
 }
 $('download-source').onclick=()=>getProject(false);
 $('download-bundle').onclick=()=>{if(saved.length)getProject(true)};
 function tab(){
   let hash=location.hash;
   if(hash==='#python-source'||hash==='#js-source'){
     $(hash.slice(1)).open=true;hash='#inspect';
   }
   if(!['#run','#watch','#inspect','#measure','#build','#report'].includes(hash))hash='#run';
   for(const a of document.querySelectorAll('.lab-actions a')){
     if(a.hash===hash)a.setAttribute('aria-current','location');
     else a.removeAttribute('aria-current');
   }
   if(hash!=='#watch')$('watch').querySelector('video').pause();
 }
 window.addEventListener('hashchange',tab);
 if($('python-code'))attachPython(id,save);
 tab();tiles();watch();
})();
