(() => {
  'use strict';
  // Exact course/guide identifiers mirror the packaged catalogs. Only the names of
  // matching keys are inspected. Values never enter the document, a file, or a request.
  const guides = new Set(["engineering-rover","engineering-satellite","engineering-vision","engineering-city","pathway-google","pathway-microsoft","pathway-apple","pathway-nvidia","pathway-stanford","pathway-mit","pathway-berkeley","pathway-harvard","robot","game","python","basketball","blocks","racing","space","ai","bridge","city","godot","teams","lego-drive","lego-park","lego-sound","minecraft-rail","minecraft-water","minecraft-code","concert","ocean","replay","museum","stadium","weather","arduino","teachable","tinkercad","web","pi","flowise","pixelpad","jetson","spatial","twin","meshy","practice-robot","practice-basketball","practice-space","practice-ocean","practice-concert","practice-museum","practice-tutor","practice-character","practice-research","practice-workflow","practice-jetson","practice-spatial","practice-twin","practice-meshy","practice-moon","practice-arduino","practice-teachable","practice-tinkercad","practice-web","practice-pi","studio-scratch-light","studio-scratch-rescue","studio-scratch-music","studio-scratch-pilot","studio-scratch-patrol","studio-scratch-blank","studio-python-flight","studio-python-rescue","studio-python-orbit","studio-python-retry","studio-python-blank","studio-pixelpad-courier","studio-pixelpad-skyline","studio-pixelpad-rescue","studio-pixelpad-follow","studio-pixelpad-jump","studio-pixelpad-blank","kit-rover-relay","kit-orbital-foundry","kit-gravity-studio","kit-afterglow-grid","game-orbit-play","game-span-play","advanced-activities","advanced-capacity","advanced-flight-1","advanced-flight-2","advanced-flight-3","advanced-flight-4","advanced-flight-5","advanced-flight-6","advanced-funnel","advanced-interview","advanced-latency","advanced-portfolio","advanced-program","advanced-quality","advanced-release","advanced-retry","progress-report","skill-checks","check-placement","check-game-cue","check-python-flight","check-lego-return","check-pixelpad-gate","check-flowise-tutor","check-flowise-character","check-flowise-research","check-flowise-workflow","track-0","track-1","track-2","track-3","track-4","track-5","track-6","track-7","track-8","editor-robot","editor-route","plan-project-planner","plan-project-management","plan-project-prompts","plan-operations-pilot","plan-tools","plan-review","plan-portfolio","demo-rover-lab","demo-deep-sea","demo-launch-simulator","demo-basketball","demo-robotics","demo-build","demo-last-link","demo-wonders"]);
  const courses = new Set(["robot","game","python","basketball","blocks","racing","space","ai","bridge","city","godot","teams","lego-drive","lego-park","lego-sound","minecraft-rail","minecraft-water","minecraft-code","concert","ocean","replay","museum","stadium","weather","arduino","teachable","tinkercad","web","pi","flowise","pixelpad","jetson","spatial","twin","meshy"]);
  const extra = {"game":["cue"],"python":["flight"],"lego-drive":["return"],"pixelpad":["gate"],"flowise":["tutor","character","research","workflow"],"robot":["round1","round2","round3"],"basketball":["round1","round2","round3"],"space":["round1","round2","round3"],"ocean":["round1","round2","round3"],"concert":["round1","round2","round3"],"museum":["round1","round2","round3"],"arduino":["sample"],"teachable":["sample"],"tinkercad":["sample"],"web":["sample"],"pi":["sample"],"jetson":["sample"],"spatial":["sample"],"twin":["sample"],"meshy":["sample"]};
  const common = new Set(['predict','diagnose','transfer','placement']);
  const profile = new Map(), tab = new Map();
  function add(target,group,prefix,suffixes) {
    for(const id of suffixes) target.set(prefix+id,group);
  }
  add(profile,'Saved opportunities','aperture-directory-v1',['','-space-grant']);
  add(profile,'Studio practice','aperture:',['studios:1','rescue:v1']);
  add(profile,'Planning checks','aperture-planning:v1:',guides);
  for(const id of courses) add(profile,'Passport practice','aperture-passport:v1:'+id+'/',[...common,...(extra[id]||[])]);
  add(profile,'Camp workbooks','aperture-camp-practice-v1-',["robot","basketball","space","ocean","concert","museum"]);
  add(profile,'Lab comparisons','aperture-demo-2-',['rover','satellite','city','vision']);
  add(profile,'Lab comparisons','aperture-path-1-',["google","microsoft","apple","nvidia","stanford","mit","berkeley","harvard"]);
  add(profile,'Project kit progress','aperture-kit-v1-',["rover-relay","orbital-foundry","gravity-studio","afterglow-grid"]);
  add(profile,'Game scores','aperture.best.',['span.v1','orbit.v1']);
  const studio='Editor drafts and recent work';
  add(profile,studio,'aperture-',['blackout-route-v1','recent-projects-v1']);
  add(profile,studio,'aperture-studio-v1-scratch-',['rescue','light','music','pilot','patrol','blank']);
  add(profile,studio,'aperture-studio-v1-python-',['rescue','flight','orbit','retry','blank']);
  add(profile,studio,'aperture-studio-v1-pixelpad-',['rescue','courier','skyline','follow','jump','blank']);
  add(tab,'Project plans in this tab','aperture.project.v1.',['own','0','1','2','3','4','5','6','7','8']);
  add(tab,'Plans and practice in this tab','',['aperture-plan-v1','aperture:school:v1','aperture-skyline-cleared-v1']);
  add(tab,'Practice lists in this tab','',['aperture-essentials-v1','aperture-kit-selection-v1','buildfolio-kit-list-v1']);
  add(tab,'Application milestones in this tab','buildfolio:milestone:',['recommendation','draft','deadline','evidence']);

  function group(store,key) {
    if(store===tab) return tab.get(key);
    if(profile.has(key)) return profile.get(key);
    // Only the parameterized music and flight variants defined by studio-links.js.
    const music=/^aperture-studio-v1-scratch-music-(?:[0-5][0-2]){8}-(\d{2,3})$/.exec(key);
    if(music&&+music[1]>=72&&+music[1]<=144) return studio;
    const flight=/^aperture-studio-v1-(?:python-flight|pixelpad-courier)-(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d{1,3})$/.exec(key);
    if(flight&&+flight[1]>=1&&+flight[1]<=6&&+flight[2]>=6&&+flight[2]<=16&&
        +flight[3]>=1&&+flight[3]<=3&&+flight[4]<=4) return studio;
  }
  function inspect() {
    const rows=[];
    for(const [store,scope] of [[window.localStorage,profile],[window.sessionStorage,tab]]){
      const length=store.length;
      for(let i=0;i<length;i++){
        const key=store.key(i);
        if(key===null)throw new Error('Changed storage');
        const label=group(scope,key);
        if(label)rows.push({store,key,label});
      }
      if(store.length!==length)throw new Error('Changed storage');
    }
    return rows.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
  }
  function same(a,b){
    return a.length===b.length && a.every((x,i)=>x.store===b[i].store&&x.key===b[i].key);
  }
  const node=id=>document.getElementById('device-'+id);
  const review=node('review'),dialog=node('confirm'),agree=node('agree'),erase=node('erase');
  const list=node('records'),status=node('status'),cancel=node('cancel');
  let snapshot=null;
  if(!dialog||typeof dialog.showModal!=='function')return;
  review.hidden=false;
  status.textContent='Review the categories before deleting anything.';
  function reset(){
    snapshot=null;
    agree.checked=false;
    erase.disabled=true;
    list.replaceChildren();
  }
  function report(message){
    if(dialog.open)dialog.close();
    reset();
    status.textContent=message;
    status.focus();
  }
  function abort(){
    report('Canceled. No saved records were removed.');
  }
  review.addEventListener('click',()=>{
    reset();
    try{
      snapshot=inspect();
      if(!snapshot.length)return report('No matching practice records found in this browser profile or tab.');
      const labels=[...new Set(snapshot.map(item=>item.label))].sort();
      for(const title of labels){
        const line=document.createElement('li');
        line.textContent=title;
        list.append(line);
      }
      dialog.showModal();
      cancel.focus();
    }catch{
      report('Could not review browser storage. Nothing was erased. Check the browser settings and try again.');
    }
  });
  agree.addEventListener('change',()=>{erase.disabled=!agree.checked});
  cancel.addEventListener('click',abort);
  dialog.addEventListener('cancel',event=>{event.preventDefault();abort()});
  erase.addEventListener('click',()=>{
    if(!dialog.open||!snapshot?.length||!agree.checked||erase.disabled)return;
    erase.disabled=true;
    let started=false;
    try{
      if(!same(snapshot,inspect()))return report('The saved records changed. Nothing was erased. Review the list again.');
      started=true;
      for(const {store,key} of snapshot)store.removeItem(key);
      if(inspect().length)throw new Error('Incomplete');
      report('The listed practice records were erased. Close this tab before handing over the device.');
    }catch{
      report(started?'Erasure could not be verified. Some records may remain. Close other Aperture tabs, then review again.':'Browser storage could not be checked. Nothing was erased.');
    }
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();reset()});
})();
