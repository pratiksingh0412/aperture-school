/** Practice is private to this browser profile. Never send a score to an enrolment or billing endpoint. */
(()=>{
  'use strict';
  if(window.aperturePassport)return;
/* School graph: a directed, typed curriculum. Only requires edges affect admission.
   Evidence stays in the existing browser ledger. Graph exports never include records. */
function schoolGraph(schema, read) {
  const ensure=(value,why)=>{if(!value)throw new Error('School graph: '+why)};
  const dictionary=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string'&&x.trim().length>0;
  const slug=x=>typeof x==='string'&&/^[a-z][a-z0-9-]*$/.test(x);
  const stepId=x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x);
  ensure(dictionary(schema)&&typeof read==='function','schema and ledger required');
  const {courses, prerequisites, guides}=schema;
  ensure([courses,prerequisites,guides].every(dictionary)&&Object.keys(courses).length&&
    [schema.labs,schema.routes,schema.paths,schema.skills].every(Array.isArray),'invalid schema');
  // Own all arrays retained by the graph. The caller may still edit its curriculum.
  const labs=[...schema.labs],routes=[...schema.routes],paths=[],skills=new Map();
  const nodes=new Map(), edges=[], outgoing=new Map(), incoming=new Map();
  const deep=x=>{
    if(x && typeof x==='object' && !Object.isFrozen(x)){
      for(const v of Object.values(x))deep(v);
      Object.freeze(x);
    }
    return x;
  };
  function add(id,type,props={}){
    ensure(id&&!nodes.has(id),'duplicate or missing node '+id);
    nodes.set(id,deep({id,type,...props}));
    incoming.set(id,new Map());outgoing.set(id,new Map());
  }
  const relations={
    requires:['course','course'],includes:['course','check'],evidence:['check','award'],
    placement:['placement','course'],practice:['studio','course'],suggests:['studio','studio'],
    supports:['guide','course'],practices:['check','skill'],planning:['guide','plan'],
    applies:['skill','guide'], coaching:['guide','offer']
  };
  function connect(source,target,type){
    const [s,t]=relations[type];
    ensure(source!==target&&nodes.get(source)?.type===s&&nodes.get(target)?.type===t,
      'invalid '+type+' link '+source+' -> '+target);
    const index=(map,a,b)=>{
      const set=map.get(a);
      if(!set.has(type))set.set(type,[]);
      ensure(!set.get(type).includes(b),'duplicate '+type+' edge');
      set.get(type).push(b);
    };
    index(outgoing,source,target);index(incoming,target,source);
    edges.push(Object.freeze({source,target,type}));
  }
  const links=(id,type)=>[...(outgoing.get(id)?.get(type)||[])];
  const from=(id,type)=>[...(incoming.get(id)?.get(type)||[])];
  const ids=Object.keys(courses);
  for(const id of ids){
    const keys=courses[id];
    ensure(slug(id)&&Array.isArray(keys)&&keys.length>=4&&new Set(keys).size===keys.length&&
      ['predict','diagnose','transfer','placement'].every((k,i)=>keys[i]===k),'invalid checks for '+id);
    add(id,'course');add(id+'/award','award');
    for(const step of keys){
      ensure(stepId(step),'invalid step');
      const key=id+'/'+step;
      if(step==='placement'){
        // Legacy ledgers list this key for every course. Only gated courses offer it.
        if(Object.prototype.hasOwnProperty.call(prerequisites,id)){
          add(key,'placement');connect(key,id,'placement');
        }
      }else{
        add(key,'check',{course:id,step});
        connect(id,key,'includes');connect(key,id+'/award','evidence');
      }
    }
  }
  for(const [id,parent] of Object.entries(prerequisites))connect(parent,id,'requires');
  const prior=Object.create(null);
  for(const id of ids){
    const parent=from(id,'requires')[0];
    if(parent)prior[id]=parent;
  }
  for(const id of ids){
    const seen=new Set();
    for(let cursor=id;cursor;cursor=prior[cursor]){
      ensure(!seen.has(cursor),'cyclic prerequisites at '+cursor);
      seen.add(cursor);
    }
  }
  ensure(labs.length===routes.length&&labs.every(text)&&new Set(routes).size===routes.length,'studio routes');
  labs.forEach((title,j)=>{add('lab'+j,'studio',{title});connect('lab'+j,routes[j],'practice')});
  for(const pair of schema.paths){
    ensure(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger),'invalid studio path');
    connect('lab'+pair[0],'lab'+pair[1],'suggests');
    paths.push([...pair]);
  }
  for(const [id,guide] of Object.entries(guides)){
    ensure(slug(id)&&text(guide?.title),'invalid guide '+id);
    const {title,course}=guide;
    const ref='guide/'+id;
    add(ref,'guide',{title});
    if(course!==null)connect(ref,course,'supports');
    for(const step of ['sequence','schedule','review']){
      add(ref+'/'+step,'plan');connect(ref,ref+'/'+step,'planning');
    }
  }
  for(const skill of schema.skills){
    ensure(slug(skill?.id)&&text(skill.title)&&Array.isArray(skill.items)&&skill.items.length,'invalid skill');
    const ref='skill/'+skill.id;
    add(ref,'skill',{title:skill.title});
    const items=[];
    for(const item of skill.items){
      ensure(slug(item?.course)&&stepId(item.step)&&text(item.task),'invalid task in '+ref);
      const {course,step,task}=item;
      connect(course+'/'+step,ref,'practices');
      items.push({course,step,task});
    }
    skills.set(skill.id,{title:skill.title,items});
  }
  // A case is a free-standing practice option. Offers are leaves, with no path
  // to admission, evidence, earned credits or award calculations.
  if(schema.interviews!=null){
    const {offers,cases}=schema.interviews||{};
    ensure(Array.isArray(offers)&&offers.length&&dictionary(cases),'missing interview catalog');
    const matches=new Set();
    for(const offer of offers){
      const {id,title,minutes,usd}=offer;
      ensure(slug(id)&&text(title)&&Number.isSafeInteger(minutes)&&minutes>0&&
        Number.isSafeInteger(usd)&&usd>0,'invalid session');
      add('offer/'+id,'offer',{title,minutes,usd});
    }
    for(const [key,list] of Object.entries(cases)){
      ensure(slug(key)&&Array.isArray(list)&&list.length,'invalid case');
      const guide='guide/advanced-'+key;
      for(const skill of list){
        ensure(slug(skill)&&!matches.has(skill),'duplicate skill referral');
        connect('skill/'+skill,guide,'applies');
        matches.add(skill);
      }
      for(const offer of offers)connect(guide,'offer/'+offer.id,'coaching');
    }
    ensure(matches.size===skills.size,'unmapped skill');
  }
  const model=deep({schema:'aperture.school/1',nodes:[...nodes.values()],edges});
  const known=id=>nodes.get(id)?.type==='course';
  const steps=id=>links(id,'includes').map(k=>nodes.get(k).step);
  // An evaluation reads each contributing record at most once, including ancestors.
  function evaluate(){
    const memo=new Map();
    function result(id){
      if(!known(id))return null;
      if(memo.has(id))return memo.get(id);
      const parent=prior[id],placed=!!parent&&!!read(id,'placement')?.firstPass;
      const locked=!!parent&&!placed&&!result(parent).done;
      const checks=steps(id).map(step=>{
        // Freeze only the snapshot, including a copy of each bounded history pair.
        const entry=read(id,step);
        const record=entry?{tries:entry.tries,firstPass:entry.firstPass,last:entry.last,at:entry.at,
          history:entry.history?.map(pair=>pair.slice())||[]}:null;
        return {step,record,credited:!locked&&!!record?.firstPass,retry:!locked&&record?.last===false};
      });
      const total=checks.length,passed=checks.filter(c=>c.credited).length;
      const review=checks.filter(c=>c.retry).sort((a,b)=>b.record.at-a.record.at)[0]?.step||null;
      const done=!locked&&total>0&&passed===total;
      const state=deep({id,locked,placed,total,passed,done,checks,review,
        steps:checks.map(c=>c.step),tries:checks.reduce((n,c)=>n+(c.record?.tries||0),0),
        last:Math.max(0,...checks.map(c=>c.record?.at||0)),
        next:locked?null:review||checks.find(c=>!c.credited)?.step||null,
        banked:locked?checks.filter(c=>c.record?.firstPass).length:0});
      memo.set(id,state);return state;
    }
    return result;
  }
  const result=id=>evaluate()(id);
  const ready=id=>result(id)?.locked===false;
  const complete=id=>result(id)?.done===true;
  function nextIn(id,lookup){
    let state=lookup(id);
    if(!state)return null;
    while(state.locked)state=lookup(prior[state.id]);
    return state.next?{course:state.id,step:state.next,reason:state.id!==id?'prerequisite':state.review?'review':'practice'}:null;
  }
  const nextFor=id=>nextIn(id,evaluate());
  // Associations describe what a task practices, not measured independence.
  function skillState(key,focus){
    const skill=skills.get(key);
    if(!skill)return null;
    const lookup=evaluate();
    const items=skill.items.map(item=>{
      const state=lookup(item.course);
      const {record,retry,credited}=state.checks.find(c=>c.step===item.step);
      return {...item,record,credited,status:state.locked?'locked':retry?'retry':credited?'passed':'new'};
    });
    const recent=items.filter(i=>i.status==='retry').sort((a,b)=>b.record.at-a.record.at)[0];
    const active=items.find(i=>i.course===focus);
    const candidate=recent||items.find(i=>i.status==='new'&&i.course!==focus)||items.find(i=>i.status==='new');
    const blocked=items.find(i=>i.status==='locked');
    let next=null;
    if(candidate)next={course:candidate.course,step:candidate.step,task:candidate.task,
      reason:recent?'review':active?.status==='passed'&&focus!==candidate.course?'another-project':'practice'};
    else if(blocked)next={...nextIn(blocked.course,lookup),reason:'prerequisite',forCourse:blocked.course};
    return deep({id:key,title:skill.title,items,next});
  }
  return deep({model,prior,ids,paths,labs,routes,links,from,steps,ready,complete,result,nextFor,
    results:()=>ids.map(evaluate()),skillState,guideCourse:id=>links('guide/'+id,'supports')[0]||'',
    practice:id=>routes.indexOf(id),skillsFor:(id,step)=>links(id+'/'+step,'practices').map(k=>k.slice(6))});
}

  const schema={"courses":{"robot":["predict","diagnose","transfer","placement","round1","round2","round3"],"game":["predict","diagnose","transfer","placement","cue"],"python":["predict","diagnose","transfer","placement","flight"],"basketball":["predict","diagnose","transfer","placement","round1","round2","round3"],"blocks":["predict","diagnose","transfer","placement"],"racing":["predict","diagnose","transfer","placement"],"space":["predict","diagnose","transfer","placement","round1","round2","round3"],"ai":["predict","diagnose","transfer","placement"],"bridge":["predict","diagnose","transfer","placement"],"city":["predict","diagnose","transfer","placement"],"godot":["predict","diagnose","transfer","placement"],"teams":["predict","diagnose","transfer","placement"],"lego-drive":["predict","diagnose","transfer","placement","return"],"lego-park":["predict","diagnose","transfer","placement"],"lego-sound":["predict","diagnose","transfer","placement"],"minecraft-rail":["predict","diagnose","transfer","placement"],"minecraft-water":["predict","diagnose","transfer","placement"],"minecraft-code":["predict","diagnose","transfer","placement"],"concert":["predict","diagnose","transfer","placement","round1","round2","round3"],"ocean":["predict","diagnose","transfer","placement","round1","round2","round3"],"replay":["predict","diagnose","transfer","placement"],"museum":["predict","diagnose","transfer","placement","round1","round2","round3"],"stadium":["predict","diagnose","transfer","placement"],"weather":["predict","diagnose","transfer","placement"],"arduino":["predict","diagnose","transfer","placement","sample"],"teachable":["predict","diagnose","transfer","placement","sample"],"tinkercad":["predict","diagnose","transfer","placement","sample"],"web":["predict","diagnose","transfer","placement","sample"],"pi":["predict","diagnose","transfer","placement","sample"],"flowise":["predict","diagnose","transfer","placement","tutor","character","research","workflow"],"pixelpad":["predict","diagnose","transfer","placement","gate"],"jetson":["predict","diagnose","transfer","placement","sample"],"spatial":["predict","diagnose","transfer","placement","sample"],"twin":["predict","diagnose","transfer","placement","sample"],"meshy":["predict","diagnose","transfer","placement","sample"]},"prerequisites":{"flowise":"python","pi":"python","jetson":"teachable","twin":"robot","meshy":"tinkercad","spatial":"tinkercad","godot":"game","ai":"teachable","stadium":"basketball","city":"bridge","minecraft-code":"blocks","lego-sound":"lego-park"},"paths":[[0,1],[0,2],[1,3],[2,4],[4,5]],"labs":["Scratch Arcade","Harbor Lights","Skyline Relay","Rover Rescue","Satellite Engineering","AI & Computer Vision"],"routes":["game","arduino","python","robot","space","teachable"],"interviews":{"offers":[{"id":"story","title":"Project interview prep","minutes":60,"usd":250},{"id":"mock","title":"Project prep and mock interview","minutes":90,"usd":300}],"cases":{"retry":["duplicates","state"],"quality":["thresholds","testing"],"capacity":["limits","fit"],"funnel":["evidence","data"],"release":["routes","access"],"latency":["timing","calibration"]}},"guides":{"engineering-rover":{"title":"Rover Rescue Mission","course":"robot"},"engineering-satellite":{"title":"Satellite Engineering","course":"space"},"engineering-vision":{"title":"AI & Computer Vision","course":"teachable"},"engineering-city":{"title":"Smart City Engineering","course":"city"},"pathway-google":{"title":"Rank the useful guide","course":"python"},"pathway-microsoft":{"title":"Stop a retry from counting twice","course":"flowise"},"pathway-apple":{"title":"Fit a six-tool mobile editor","course":"web"},"pathway-nvidia":{"title":"Tell a crate from a reflection","course":"robot"},"pathway-stanford":{"title":"Decide who gets the new tutorial","course":"teachable"},"pathway-mit":{"title":"Plan a downlink before sunset","course":"space"},"pathway-berkeley":{"title":"Get two presses from a noisy button","course":"arduino"},"pathway-harvard":{"title":"Correct an uneven campus survey","course":"python"},"robot":{"title":"Robot Delivery","course":"robot"},"game":{"title":"Scratch Arcade","course":"game"},"python":{"title":"Python Game Lab","course":"python"},"basketball":{"title":"Buzzer-Beater Lab","course":"basketball"},"blocks":{"title":"Minecraft Island Lab","course":"blocks"},"racing":{"title":"Roblox Racing Studio","course":"racing"},"space":{"title":"Satellite Rescue","course":"space"},"ai":{"title":"AI Signal Lab","course":"ai"},"bridge":{"title":"Bridge Builders","course":"bridge"},"city":{"title":"City of Tomorrow","course":"city"},"godot":{"title":"Indie Game Studio","course":"godot"},"teams":{"title":"App Launch Team","course":"teams"},"lego-drive":{"title":"LEGO Robotics · Moon Courier","course":"lego-drive"},"lego-park":{"title":"LEGO Motion · Theme Park","course":"lego-park"},"lego-sound":{"title":"LEGO Robotics · Beat Machine","course":"lego-sound"},"minecraft-rail":{"title":"Minecraft Rail Rescue","course":"minecraft-rail"},"minecraft-water":{"title":"Minecraft Reef Architects","course":"minecraft-water"},"minecraft-code":{"title":"Minecraft Code Builders","course":"minecraft-code"},"concert":{"title":"Concert Lighting Lab","course":"concert"},"ocean":{"title":"Deep-Sea Rescue","course":"ocean"},"replay":{"title":"Sports Replay Lab","course":"replay"},"museum":{"title":"The Museum After Midnight","course":"museum"},"stadium":{"title":"Stadium Sound Engineer","course":"stadium"},"weather":{"title":"Sky City Weather Desk","course":"weather"},"arduino":{"title":"Arduino · Harbor Lights","course":"arduino"},"teachable":{"title":"Google Teachable Machine · Parts Sorter","course":"teachable"},"tinkercad":{"title":"Tinkercad · Pocket Stand","course":"tinkercad"},"web":{"title":"HTML, CSS & JavaScript · Concert Pass","course":"web"},"pi":{"title":"Raspberry Pi · Weather Station","course":"pi"},"flowise":{"title":"AI Engineering & Agent Development","course":"flowise"},"pixelpad":{"title":"PixelPAD · Skyline Courier","course":"pixelpad"},"jetson":{"title":"Physical AI · Vision Rover","course":"jetson"},"spatial":{"title":"Spatial Computing · Museum Lens","course":"spatial"},"twin":{"title":"Digital Twins · Warehouse Run","course":"twin"},"meshy":{"title":"Generative 3D · Lighthouse Lantern","course":"meshy"},"practice-robot":{"title":"Robot Delivery · A dispatch test","course":"robot"},"practice-basketball":{"title":"Buzzer-Beater Lab · Choose the play","course":"basketball"},"practice-space":{"title":"Satellite Rescue · Keep five cities connected","course":"space"},"practice-ocean":{"title":"Deep-Sea Rescue · Recover a missing reading","course":"ocean"},"practice-concert":{"title":"Concert Lighting Lab · Program the encore","course":"concert"},"practice-museum":{"title":"The Museum After Midnight · Route designer","course":"museum"},"practice-tutor":{"title":"Agent Lab · The algebra tutor","course":"flowise"},"practice-character":{"title":"Agent Lab · Luma and the harbor log","course":"flowise"},"practice-research":{"title":"Agent Lab · A garden report you can check","course":"flowise"},"practice-workflow":{"title":"Agent Lab · The rehearsal notice","course":"flowise"},"practice-jetson":{"title":"Vision Rover · When to stop the sorter","course":"jetson"},"practice-spatial":{"title":"Museum Lens · A moving label","course":"spatial"},"practice-twin":{"title":"Warehouse Run · Reroute a delivery","course":"twin"},"practice-meshy":{"title":"Lighthouse Lantern · A 3D design budget","course":"meshy"},"practice-moon":{"title":"Moon Courier · Calibrate the rover","course":"lego-drive"},"practice-arduino":{"title":"Harbor Lights · Stop the flicker","course":"arduino"},"practice-teachable":{"title":"Parts Sorter · Is it seeing the table?","course":"teachable"},"practice-tinkercad":{"title":"Pocket Stand · Balance and cable fit","course":"tinkercad"},"practice-web":{"title":"Concert Pass · Complete a keyboard test","course":"web"},"practice-pi":{"title":"Weather Station · Recover the missing minute","course":"pi"},"studio-scratch-light":{"title":"Scratch · Neon flight","course":"game"},"studio-scratch-rescue":{"title":"Scratch · Blackout Bay","course":"game"},"studio-scratch-music":{"title":"Scratch · Skyline soundcheck","course":"game"},"studio-scratch-pilot":{"title":"Scratch · Night pilot","course":"game"},"studio-scratch-patrol":{"title":"Scratch · Count the corners","course":"game"},"studio-scratch-blank":{"title":"Scratch · New block project","course":"game"},"studio-python-flight":{"title":"Python · Skyline Relay","course":"python"},"studio-python-rescue":{"title":"Python · Blackout Bay","course":"python"},"studio-python-orbit":{"title":"Python · Orbital ink","course":"python"},"studio-python-retry":{"title":"Python · Duplicate bookings","course":"python"},"studio-python-blank":{"title":"Python · New Python project","course":"python"},"studio-pixelpad-courier":{"title":"PixelPAD · Courier run","course":"pixelpad"},"studio-pixelpad-skyline":{"title":"PixelPAD · Skyline Courier","course":"pixelpad"},"studio-pixelpad-rescue":{"title":"PixelPAD · Blackout Bay","course":"pixelpad"},"studio-pixelpad-follow":{"title":"PixelPAD · City drift","course":"pixelpad"},"studio-pixelpad-jump":{"title":"PixelPAD · Rooftop jump","course":"pixelpad"},"studio-pixelpad-blank":{"title":"PixelPAD · New 2D project","course":"pixelpad"},"kit-rover-relay":{"title":"Rover Relay","course":"robot"},"kit-orbital-foundry":{"title":"Orbital Foundry","course":"space"},"kit-gravity-studio":{"title":"Gravity Studio","course":"python"},"kit-afterglow-grid":{"title":"Afterglow Grid","course":"game"},"game-orbit-play":{"title":"Orbit Signals","course":"space"},"game-span-play":{"title":"Brick Span","course":"bridge"},"advanced-activities":{"title":"Who did what? · Activities list","course":null},"advanced-capacity":{"title":"An impossible support backlog","course":null},"advanced-flight-1":{"title":"Skyline Relay 1 · Variables","course":"python"},"advanced-flight-2":{"title":"Skyline Relay 2 · Loops","course":"python"},"advanced-flight-3":{"title":"Skyline Relay 3 · Conditionals","course":"python"},"advanced-flight-4":{"title":"Skyline Relay 4 · Functions","course":"python"},"advanced-flight-5":{"title":"Skyline Relay 5 · Regression tests","course":"python"},"advanced-flight-6":{"title":"Skyline Relay 6 · Optimization","course":"python"},"advanced-funnel":{"title":"Did the new checkout improve conversion?","course":null},"advanced-interview":{"title":"A project changed after feedback","course":null},"advanced-latency":{"title":"The average hides a slowdown","course":null},"advanced-portfolio":{"title":"When the prototype fails in public","course":null},"advanced-program":{"title":"Two studios, one semester","course":null},"advanced-quality":{"title":"A model that misses urgent requests","course":null},"advanced-release":{"title":"The demo date cannot move","course":null},"advanced-retry":{"title":"The retry that doubled a booking","course":null},"progress-report":{"title":"Read your progress report","course":null},"skill-checks":{"title":"Passport skill checks","course":null},"check-placement":{"title":"Placement checks","course":null},"check-game-cue":{"title":"Game cue practice","course":"game"},"check-python-flight":{"title":"Python flight practice","course":"python"},"check-lego-return":{"title":"Moon Courier return trials","course":"lego-drive"},"check-pixelpad-gate":{"title":"PixelPAD gate practice","course":"pixelpad"},"check-flowise-tutor":{"title":"Tutor flow","course":"flowise"},"check-flowise-character":{"title":"Character flow","course":"flowise"},"check-flowise-research":{"title":"Research flow","course":"flowise"},"check-flowise-workflow":{"title":"Human approval flow","course":"flowise"},"track-0":{"title":"Scratch Arcade · Late jumps","course":"game"},"track-1":{"title":"Python Data Lab · Noisy sensor data","course":"python"},"track-2":{"title":"Roblox Racing · Race timing under load","course":"racing"},"track-3":{"title":"Minecraft Automation · An automated greenhouse","course":"minecraft-code"},"track-4":{"title":"Robot Delivery · Last-mile dispatch","course":"robot"},"track-5":{"title":"Godot Game · Accessible rendering","course":"godot"},"track-6":{"title":"TypeScript Tracker · Offline edits collide","course":"web"},"track-7":{"title":"Campus Pathfinder · Event entry and routing","course":"python"},"track-8":{"title":"Python Game Lab · The missing collision","course":"pixelpad"},"editor-robot":{"title":"Robot Delivery · Project studio","course":"robot"},"editor-route":{"title":"Campus Pathfinder · Project studio","course":"python"},"plan-project-planner":{"title":"Recover a missed robotics session","course":"teams"},"plan-project-management":{"title":"Negotiate a recovery plan for an inventory import","course":"teams"},"plan-project-prompts":{"title":"Stress-test a three-site rollout","course":null},"plan-operations-pilot":{"title":"Stop a retry from printing a second shipping label","course":null},"plan-tools":{"title":"Open a repair hub with limited staff","course":null},"plan-review":{"title":"Defend a seat display through a sensor outage","course":"arduino"},"plan-portfolio":{"title":"Write a portfolio case a reviewer can reproduce","course":null},"demo-rover-lab":{"title":"Rover test track","course":"robot"},"demo-deep-sea":{"title":"Deep-Sea Rescue","course":"ocean"},"demo-launch-simulator":{"title":"Three-site launch","course":null},"demo-basketball":{"title":"The last shot","course":"basketball"},"demo-robotics":{"title":"Skyline Robotics","course":"robot"},"demo-build":{"title":"World Studio map design","course":"spatial"},"demo-last-link":{"title":"The Last Link","course":"space"},"demo-wonders":{"title":"21 wonders","course":null}},"skills":[{"id":"routes","title":"Find a route","question":"How can a robot still reach its dock when an aisle closes?","items":[{"course":"museum","step":"diagnose","task":"Visit the exhibit and reach the exit around a closed room."},{"course":"minecraft-rail","step":"predict","task":"Count the links on the shortest open rail route."},{"course":"minecraft-water","step":"transfer","task":"Guide a garden robot around protected flower beds."},{"course":"city","step":"predict","task":"Find the shortest step-free path to all three stops."},{"course":"twin","step":"diagnose","task":"Route a warehouse robot around a blocked cell."}]},{"id":"limits","title":"Work within limits","question":"What can you cut when a project runs over budget?","items":[{"course":"teams","step":"diagnose","task":"Choose what to finish before a tester arrives."},{"course":"space","step":"diagnose","task":"Give every city a backup signal within the power budget."},{"course":"robot","step":"transfer","task":"Find the slowest cart speed that meets the deadline."},{"course":"meshy","step":"diagnose","task":"Keep the lantern features within a triangle budget."}]},{"id":"calibration","title":"Reason about offsets","question":"How much should you adjust a rover that always lands to the right?","items":[{"course":"robot","step":"diagnose","task":"Center the rover landings without changing travel time."},{"course":"lego-drive","step":"diagnose","task":"Adjust one movement to correct a return overshoot."},{"course":"stadium","step":"transfer","task":"Set the smallest delay that aligns two sound arrivals."},{"course":"spatial","step":"transfer","task":"Move an arrow with its hinge while keeping the same offset."}]},{"id":"duplicates","title":"Count each event once","question":"How can a scoreboard ignore a replay without losing a real point?","items":[{"course":"python","step":"diagnose","task":"Stop the score from rising every frame at the finish."},{"course":"racing","step":"diagnose","task":"Avoid counting two wheels as two gates."},{"course":"pixelpad","step":"diagnose","task":"Prevent duplicate points on adjacent frames."},{"course":"replay","step":"transfer","task":"Keep distinct plays when two courts reuse event numbers."},{"course":"pi","step":"transfer","task":"Keep simultaneous sensor readings and drop repeats."}]},{"id":"testing","title":"Design a fair test","question":"Did a stronger bridge bend less, or did someone move the truck?","items":[{"course":"bridge","step":"diagnose","task":"Compare seam patterns under the same truck load."},{"course":"lego-park","step":"diagnose","task":"Test whether a wider base reduces shaking."},{"course":"teachable","step":"transfer","task":"Isolate the effect of the background on plant labels."},{"course":"ai","step":"transfer","task":"Choose when to test the sorter on reserved images."}]},{"id":"data","title":"Check the data","question":"Is a sensor reading zero, offline or simply out of date?","items":[{"course":"weather","step":"diagnose","task":"Check whether a steady temperature feed has frozen."},{"course":"ocean","step":"diagnose","task":"Separate an estimated depth from a measured reading."},{"course":"flowise","step":"predict","task":"Decide what an assistant should do without an order number."},{"course":"ai","step":"diagnose","task":"Distinguish a disconnected sensor from a real zero."},{"course":"pi","step":"diagnose","task":"Keep repeated temperatures recorded at different times."}]},{"id":"thresholds","title":"Test alert rules","question":"When should a machine pause for a human to check its work?","items":[{"course":"arduino","step":"diagnose","task":"Set switching limits so a lamp stays steady at dusk."},{"course":"weather","step":"predict","task":"Decide if fresh sensor readings justify a wind alert."},{"course":"ai","step":"predict","task":"Count false alarms, missed signals and unknown readings."},{"course":"jetson","step":"transfer","task":"Catch damaged labels without delaying clean parcels."}]},{"id":"timing","title":"Reason about timing","question":"How do you keep a light show on the beat after a late cue?","items":[{"course":"concert","step":"diagnose","task":"Restore a missing pause in a lighting sequence."},{"course":"lego-sound","step":"transfer","task":"Calculate the wait after a late flash."},{"course":"stadium","step":"diagnose","task":"Realign two speakers after one sound path gets longer."},{"course":"teams","step":"predict","task":"Find when a test can finish after two parallel tasks."}]},{"id":"fit","title":"Make things fit","question":"Will a plug fit if it needs a gap on each side?","items":[{"course":"web","step":"predict","task":"Measure how far a ticket row overflows a phone screen."},{"course":"tinkercad","step":"diagnose","task":"Size a slot with clearance on both sides of a plug."},{"course":"minecraft-code","step":"transfer","task":"Fit three icons and their gaps before a protected menu."}]},{"id":"access","title":"Make instructions usable","question":"Can players solve a sound puzzle with the volume off?","items":[{"course":"blocks","step":"transfer","task":"Choose a landmark that works from opposite entrances."},{"course":"web","step":"diagnose","task":"Make a confirmation control usable by keyboard."},{"course":"city","step":"diagnose","task":"Repair a route that leads a wheelchair user to a curb."},{"course":"godot","step":"transfer","task":"Show the order of two audio cues to a muted player."}]},{"id":"evidence","title":"Choose the right evidence","question":"What would show that a new player can restart a game unaided?","items":[{"course":"game","step":"transfer","task":"Choose the result that supports moving the restart button."},{"course":"basketball","step":"diagnose","task":"Pick the statistic that matters for one last shot."},{"course":"teachable","step":"predict","task":"Account for both fixed and new sorting errors."},{"course":"spatial","step":"predict","task":"Check a label against the error limit in both views."},{"course":"pixelpad","step":"transfer","task":"Decide what three gate tests actually establish."},{"course":"flowise","step":"transfer","task":"Limit an assistant reliability claim to the cases tested."}]},{"id":"state","title":"Track what changes","question":"What must reset when a player starts a new round?","items":[{"course":"game","step":"diagnose","task":"Fix a score that survives a game restart."},{"course":"python","step":"transfer","task":"Check the score and win flag after a new round."},{"course":"racing","step":"transfer","task":"Track the next valid gate separately for each rider."},{"course":"arduino","step":"transfer","task":"Use earlier temperatures to predict the fan state."},{"course":"godot","step":"diagnose","task":"Restore the exit clue after the first playthrough."}]}]};
  const base='aperture-passport:v1:', valid=schema.courses, session=new Map();
  let persistent=true;
  try { localStorage.getItem(base) } catch { persistent=false }
  const key=(course,step)=>base+course+'/'+step;
  function allowed(course,step){
    return typeof course==='string'&&typeof step==='string'&&Object.hasOwn(valid,course)&&valid[course].includes(step)
  }
  function read(course,step){
    if(!allowed(course,step))return null;
    const id=key(course,step);
    let x;
    if(session.has(id))return {...session.get(id),history:session.get(id).history.map(pair=>pair.slice())};
    try{
      const raw=localStorage.getItem(id);
      if(!raw||raw.length>220)return null;
      x=JSON.parse(raw);
    }catch{return null}
    if(!x||typeof x!=='object'||!Number.isSafeInteger(x.tries)||x.tries<1||x.tries>99999||
      !Number.isSafeInteger(x.firstPass)||x.firstPass<0||x.firstPass>x.tries||
      typeof x.last!=='boolean'||(x.last&&!x.firstPass)||(!x.last&&x.firstPass===x.tries)||
      !Number.isSafeInteger(x.at)||x.at<1||x.at>8640000000000000)return null;
    const history=typeof x.h==='string'?x.h.split('.').slice(-7).filter(v=>/^[01][a-z0-9]{1,10}$/.test(v)).map(v=>[parseInt(v.slice(1),36),v[0]==='1']).filter(([t])=>t>0&&t<=8640000000000000):[];
    // Ignore inconsistent optional history without discarding a valid legacy summary.
    const last=history[history.length-1];
    if(history.length>x.tries || (last&&(last[0]!==x.at||last[1]!==x.last)) ||
       history.some(([,ok],i)=>{
         const n=x.tries-history.length+i+1;
         return ok?(!x.firstPass||n<x.firstPass):n===x.firstPass;
       })) history.length=0;
    return {tries:x.tries,firstPass:x.firstPass,last:x.last,at:x.at,history}
  }
  function record(course,step,ok){
    if(typeof ok!=='boolean'||!allowed(course,step))return false;
    const old=read(course,step),id=key(course,step);
    if(old?.tries===99999)return false;
    const tries=(old?.tries||0)+1;
    const x={tries,firstPass:old?.firstPass||(ok?tries:0),last:ok,at:Date.now()};
    // Compact bounded history keeps records readable by older clients.
    x.history=[...(old?.history||[]),[x.at,ok]].slice(-7);
    const {history,...stored}=x;
    stored.h=history.map(([at,pass])=>Number(pass)+at.toString(36)).join('.');
    try{
      localStorage.setItem(id,JSON.stringify(stored));session.delete(id)
    }catch{
      session.set(id,x);persistent=false;
      if(!document.querySelector('[data-pass-storage]')){
        const note=document.createElement('p');note.dataset.passStorage='';
        note.setAttribute('role','status');
        note.textContent='Passport storage is unavailable. This result lasts only in this tab. Save a copy before leaving.';
        (document.querySelector('main')||document.body).prepend(note);
      }
    }
    window.dispatchEvent(new CustomEvent('passport:change',{detail:{course,step}}));
    return true
  }
  function clear(){
    let ok=true;
    for(const [k,steps] of Object.entries(valid))for(const step of steps){
      const id=key(k,step);
      session.delete(id);try{localStorage.removeItem(id)}catch{ok=false}
    }
    window.dispatchEvent(new CustomEvent('passport:change'));return ok
  }
  const graph=schoolGraph(schema,read);
  window.aperturePassport=Object.freeze({release:"school-80d17b6e484253",graph,read,record,clear,available:()=>persistent,keys:course=>Object.hasOwn(valid,course)?[...valid[course]]:[]})
})();
