'use strict';
(()=>{
 const {element,save,archive,read,pair,safeNote}=proofFiles;
 const $=key=>document.getElementById(key);
 const key=$('content').dataset.path,lesson=pathwayExercise(key),starter=lesson.run(lesson.source);
 const editor=$('p-editor'),storeKey='aperture-path-1-'+key;
 const name=document.querySelector('.school-switch a[aria-current]').textContent.trim();
 let runs=[],writable=true,active=null;
 $('p-title').textContent=lesson.title;$('p-brief').textContent=lesson.brief;
 $('p-goal').textContent=lesson.goal;$('p-math').textContent=lesson.explain;
 function load(){
   try{
     const data=JSON.parse(localStorage.getItem(storeKey)||'[]');
     if(!Array.isArray(data)||data.length>2)throw Error('Invalid records');
     for(const cmd of data)lesson.run(cmd);
     runs=data;
   }catch{runs=[]}
 }
 function persist(){
   try{
     if(runs.length)localStorage.setItem(storeKey,JSON.stringify(runs));
     else localStorage.removeItem(storeKey);
   }catch{writable=false}
 }
 function compare(){
   $('p-change').replaceChildren();
   if(!runs.length)return;
   const list=element('dl',null,'result-changes');
   const prev=runs.length===2?lesson.run(runs[0]):starter,current=lesson.run(runs.at(-1));
   for(const [i,[k,v]] of prev.metrics.entries())pair(list,k,v+' → '+current.metrics[i][1]);
   const tip=runs.length<2?'Starter → your run':'Your first run → latest revision';
   $('p-change').append(element('h3',tip),list);
 }
 function show(run,code,label){
   active=code;
   $('p-error').textContent='';
   $('p-status').className=run.ok?'ok':'';
   $('p-status').textContent=run.ok?'Passed these cases':'Needs a revision';
   $('p-trial').textContent=label;
   const metrics=$('p-metrics');metrics.replaceChildren();
   for(const [k,v] of run.metrics){
     const box=element('div');box.append(element('b',v),document.createTextNode(k));metrics.append(box);
   }
   const table=$('p-table'),caption=element('caption','Test cases · simulated data');
   table.replaceChildren(caption);
   const head=document.createElement('thead'),line=head.insertRow();
   for(const label of lesson.tests){
     const th=element('th',label);th.scope='col';line.append(th);
   }
   table.append(head);
   const body=table.createTBody();
   for(const row of run.rows){
     const tr=body.insertRow();
     for(const val of row)tr.insertCell().textContent=val;
   }
   $('p-feedback').textContent=run.feedback;
   $('p-clear').hidden=!runs.length;
   $('p-export').disabled=!runs.length;
   updateState();
   compare();
 }
 function updateState(){
   if(runs.length && active!==runs.at(-1)){
     $('p-state').textContent='Starter shown. The download still contains your last saved run until you run again.';
     return;
   }
   $('p-state').textContent=!runs.length?'Run your own test to include your results.':(writable?'Your run is saved on this device. ':'Storage is unavailable. Download before leaving. ')+(runs.length<2?'Try a different program to record a revision.':'The download includes your first run and latest revision.');
 }
 editor.oninput=()=>{
   const changed=editor.value!==active;
   $('p-run').textContent=changed?'Run revision':'Run test';
   $('p-error').textContent='';
   if(changed)$('p-trial').textContent='Previous result · edits pending';
   else $('p-trial').textContent='Displayed settings';
   $('p-export').disabled=changed||!runs.length;
   if(changed)$('p-state').textContent='Run your edits before downloading.';
   else updateState();
 };
 function run(){
   try{
     const code=editor.value;
     const result=lesson.run(code);
     if(runs.at(-1)!==code)runs[Math.min(1,runs.length)]=code;
     persist();show(result,code,runs.length===1?'Your first run':'Latest revision');
     $('p-run').textContent='Run test';
     if(innerWidth<810)document.querySelector('.p-console').scrollIntoView({block:'nearest'});
   }catch(e){
     $('p-error').textContent=e.message;
     $('p-export').disabled=true;
     editor.focus();
   }
 }
 $('p-run').onclick=run;
 editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}});
 $('p-reset').onclick=()=>{
   editor.value=lesson.source;
   show(starter,lesson.source,'Starter result');
   $('p-run').textContent='Run test';
   editor.focus();
 };
 $('p-clear').onclick=()=>{
   if(!confirm('Remove both stored programs and your unsaved notes for this project?'))return;
   runs=[];persist();$('p-answer').value='';$('p-test').value='';$('p-reset').click();
 };
 $('p-export').onclick=async()=>{
   if(!runs.length||editor.value!==active)return;
   const results=runs.map(code=>({code,...lesson.run(code)}));
   const files={'settings.txt':runs.at(-1),'results.json':JSON.stringify(results,null,2)};
   const lines=['# '+lesson.title,'Independent Aperture practice · '+name+' project',
     'Synthetic data only. This is a learner-controlled practice report, not a third-party assessment.','## Task',lesson.brief,lesson.goal];
   for(const [i,r] of [{...starter,code:lesson.source},...results].entries()){
     lines.push('## '+['Aperture starter','My first test','My revised test'][i],safeNote(r.code),
       r.ok?'Met the exercise criteria.':'Needs a revision.',r.metrics.map(([k,v])=>'- '+k+' · '+v).join('\n'),r.feedback);
   }
   lines.push('## My contribution',safeNote($('p-answer').value)||'Describe the change in your own words.',
     '## Next test',safeNote($('p-test').value)||'Choose a case outside the starter set.',
     '## Prepare for review',document.querySelector('#evidence p').textContent,document.querySelector('.p-list').innerText,
     '## Reproduce','Run node replay.js in this folder with Node.js. Edit settings.txt to test a new configuration. The supplied JavaScript contains the original exercise and all fixtures.',
     '## Attribution','Aperture School of Technology supplied the starter code, simulated inputs and case checks. Label your own changes clearly and remove private details before publishing.',
     location.origin+location.pathname,document.querySelector('#practice a').href);
   files['README.md']=lines.join('\n\n')+'\n';
   files['replay.js']=`const run=require('./exercises.js')('${key}').run;\nconsole.log(JSON.stringify(run(require('node:fs').readFileSync(__dirname+'/settings.txt','utf8')),null,2));\n`;
   try{
     const code=await read($('challenge').querySelector('[download]').href);
     if(!code.startsWith('function pathwayExercise('))throw Error('Source unavailable');
     files['exercises.js']=code+'\nmodule.exports=pathwayExercise;\n';
     save('aperture-'+key+'.zip',archive(files));
     $('p-state').textContent='Ready. Unzip the files and open README.md. No information was submitted.';
   }catch{
     save(key+'-notes.md',files['README.md']);
     $('p-state').textContent='Saved the report only. Reconnect and download again for the code.';
   }
 };
 load();
 editor.value=runs.at(-1)||lesson.source;
 show(lesson.run(editor.value),editor.value,runs.length?'Saved result':'Starter result');
})();
