// Shared by the student pages and the editor. Only known projects and numeric
// lesson settings can become links. Draft contents stay inside Code Studio.
(() => {
  const index = 'aperture-recent-projects-v1', prefix = 'aperture-studio-v1-';
  const labels = {
    scratch:{rescue:'Blackout Bay',light:'Neon flight',music:'Skyline soundcheck',pilot:'Night pilot',patrol:'Count the corners',blank:'New block project'},
    python:{rescue:'Blackout Bay',flight:'Skyline Relay',orbit:'Orbital ink',retry:'Duplicate bookings',blank:'New Python project'},
    pixelpad:{rescue:'Blackout Bay',courier:'Courier run',skyline:'Skyline Courier',follow:'City drift',jump:'Rooftop jump',blank:'New 2D project'}
  };
  const tools = {scratch:'Scratch',python:'Python',pixelpad:'PixelPAD'};
  function flight(p) {
    const fields = [['course',1,6],['speed',6,16],['gravity',1,3],['delay',0,4]];
    const v = fields.map(([key,lo,hi]) => {
      const x=p.get(key);
      return /^\d{1,3}$/.test(x) && +x>=lo && +x<=hi ? +x : null
    });
    return v.includes(null)?null:v
  }
  function beat(p) {
    const score=p.get('score'),bpm=p.get('bpm');
    return /^(?:[0-5][0-2]){8}$/.test(score) && /^\d{2,3}$/.test(bpm) && +bpm>=72 && +bpm<=144 ? [score,+bpm] : null
  }
  function entry(mode,id,values=[]) {
    if (!Object.hasOwn(labels,mode)||!Object.hasOwn(labels[mode],id)) return null;
    const params=new URLSearchParams({mode,project:id});
    let title=labels[mode][id];
    if(values.length){
      if(mode==='scratch'&&id==='music'&&values.length===2){
        params.set('score',values[0]);params.set('bpm',values[1]);
        if(!beat(params))return null;
        title='Your eight beats · '+values[1]+' BPM'
      }else if((mode==='python'&&id==='flight'||mode==='pixelpad'&&id==='courier')&&values.length===4){
        ['course','speed','gravity','delay'].forEach((name,i)=>params.set(name,values[i]));
        if(!flight(params))return null;
        title+=' · '+values[0]
      }else return null
    }
    return {mode,id,title,tool:tools[mode],href:'/studio?'+params,
      key:prefix+[mode,id,...values].join('-')}
  }
  function parse(key){
    if(typeof key!=='string'||!key.startsWith(prefix)||key.length>90)return null;
    const [mode,id,...values]=key.slice(prefix.length).split('-');
    const spec=entry(mode,id,values);
    return spec?.key===key?spec:null
  }
  function fromParams(p){
    const mode=p.get('mode'),id=p.get('project');
    const args=mode==='scratch'&&id==='music'?beat(p):
      (mode==='python'&&id==='flight'||mode==='pixelpad'&&id==='courier')?flight(p):null;
    return entry(mode,id,args||[])
  }
  function recent(){
    try{
      let keys=[];
      try{const v=JSON.parse(localStorage.getItem(index));if(Array.isArray(v))keys=v.slice(0,24)}catch{}
      // Also discover drafts saved before the project list was introduced.
      const available=Object.keys(localStorage).filter(k=>k.startsWith(prefix));
      return [...new Set([...keys,...available.reverse()])].filter(k=>available.includes(k)).map(parse).filter(Boolean)
    }catch{return []}
  }
  function remember(key){
    try{
      const next=recent().map(r=>r.key).filter(k=>k!==key);
      if(key&&parse(key)&&localStorage.getItem(key)!==null)next.unshift(key);
      if(next.length)localStorage.setItem(index,JSON.stringify(next.slice(0,24)));
      else localStorage.removeItem(index)
    }catch{}
  }
  function syncEditor(){
    const shortcut=document.querySelector('.studio-now b');
    if(!shortcut)return;
    const draft=recent()[0];
    shortcut.textContent=(draft?'Resume '+draft.tool:'Code Studio')+' →'
  }
  globalThis.apertureProjects = Object.freeze({flight,beat,entry,fromParams,recent,remember,parse,syncEditor});
})();
var  githubEvidence = {
  endpoint(value) {
    const url = new URL(value);
    if (url.origin !== 'https://github.com' || url.username || url.password) {
      throw new Error('Use a github.com pull request or commit link.');
    }
    const match = url.pathname.match(/^\/([\w.-]+)\/([\w.-]+)\/(pull|commit)\/([\w]+)\/?$/);
    if (!match || ['.', '..'].includes(match[1]) || ['.', '..'].includes(match[2])) {
      throw new Error('Use a GitHub pull request or commit link.');
    }
    const [, owner, repo, kind, id] = match;
    if (!(kind === 'pull' ? /^[1-9][0-9]*$/ : /^[a-f0-9]{7,40}$/i).test(id)) {
      throw new Error('The pull request number or commit SHA is invalid.');
    }
    return {
      api: `https://api.github.com/repos/${owner}/${repo}/${kind === 'pull' ? 'pulls' : 'commits'}/${id}`,
      link: url.origin + url.pathname,
      kind, id
    };
  },
  async read(target) {
    const request = await fetch(target.api, {
      headers: {Accept: 'application/vnd.github+json'},
      signal: AbortSignal.timeout(8000)
    });
    if (request.status === 404) throw new Error('GitHub could not find public evidence at this link. Check the address or attach the link manually.');
    if (request.status === 403 || request.status === 429) throw new Error('GitHub limited this request. Try again later or attach the link manually.');
    if (!request.ok) throw new Error('GitHub did not return evidence. Try again or attach the link manually.');
    const unavailable = new Error('GitHub returned an incomplete or mismatched result. Retry or attach the link manually.');
    let data;
    try { data = await request.json(); } catch { throw unavailable; }
    if (target.kind === 'pull') {
      if (String(data?.number) !== target.id || typeof data.title !== 'string' || !data.title.trim() ||
          !['open', 'closed'].includes(data.state) || typeof data.merged !== 'boolean' ||
          (data.merged && data.state !== 'closed')) throw unavailable;
      return {title: data.title, state: data.merged ? 'Merged' : data.state === 'closed' ? 'Closed' : 'Open'};
    }
    const message = data?.commit?.message;
    if (typeof data?.sha !== 'string' || !/^[a-f0-9]{40}$/i.test(data.sha) ||
        !data.sha.toLowerCase().startsWith(target.id.toLowerCase()) ||
        typeof message !== 'string' || !message.trim()) throw unavailable;
    return {title: message.trim().split('\n')[0], state: 'Commit ' + data.sha.slice(0, 7)};
  }
};
// Public catalog only. No private curriculum, registrations or customer data.
var  campSeason=(()=>{
  const mode='request',tuition=149;
  const tracks=[
    ['robot','Robot Delivery','Robotics','Intermediate',tuition,'brickworks','robotcamp','Laptop for the simulator. Optional SPIKE Prime set.','A delivery rover and a log of ten runs','Get a parcel across a city without missing the drop.','Map pickup and drop-off','Write a route with two turns','The second turn misses its mark','Keep one route and adjust one turn','At least nine of ten deliveries reach the marked stop.','/robotics','Drive a robot',4],
    ['game','Scratch Arcade','Games','Beginner',tuition,'lucent','scratch','Laptop with the Scratch editor in a browser or the desktop app.','A three-level arcade game and playtest notes','A friend gets stuck on level two. Find out why.','Sketch the levels and controls','Connect the three levels','A player cannot find the restart','Keep the level art simple and add a restart cue','A new player finishes three levels and restarts without help.','/curriculum#curriculum/camps/0','Try a Scratch challenge',0],
    ['python','Python Game Lab','Games','Intermediate',tuition,'speedway','python','Laptop with Python 3 or a browser-based Python editor.','A Python game with a scoring test report','Catch the bug that doubles the winning score.','Write the scoring rules','Code the game loop','A win counts twice','Pause the bonus level and fix the scoring event','A win counts once and a restart clears every score.','/python-lab','Play Skyline Relay',8],
    ['basketball','Buzzer-Beater Lab','Sports','Beginner',tuition,'courtside','buzzer','Laptop or tablet with a browser','A shot chart and an overtime strategy','Down two with four seconds left. Decide which shot to take.','Define two shots and the tie rule','Plot ten shots from each range','The strongest shooter is out','Compare the next player using the same two ranges','Recalculate both percentages and justify the last shot with your chart.','/basketball#basketball/chart','Plot your shots',1],
    ['blocks','Minecraft Island Lab','Minecraft','Beginner',tuition,'gardens','span','Browser map editor. Minecraft Education access is optional.','An island map and a repeatable build plan','Design a way home when the main bridge closes.','Mark two shores and a detour','Build a path and a bridge','A flood closes the first crossing','Keep the second crossing and remove decoration','Two people can follow the detour using only your map.','/build?world=island','Build an island',3],
    ['racing','Roblox Racing Studio','Games','Intermediate',tuition,'maglev','circuit','Mac or Windows computer with Roblox Studio and eligible access. A browser alone cannot run the studio.','An original track and a checkpoint test log','Catch a shortcut before a player wins without finishing.','Draw three ordered gates','Script a lap counter in Luau','One gate fires twice','Remove the optional leaderboard and guard duplicate touches','A skipped gate never scores and a double touch counts once.','/technology#technology/roblox','Explore the tools',2],
    ['space','Satellite Rescue','Space & ocean','Intermediate',tuition,'orbital-dawn','signals','Computer with a modern browser','A satellite layout and coverage comparison','Bring five cities back online with only three satellites.','Set a coverage goal for five cities','Compare two possible satellite layouts','A relay loses its connection','Keep the three-relay cap and move the weakest link','All five cities connect and a second layout explains your choice.','/build?mission=signal','Try the rescue',7],
    ['ai','AI Signal Lab','AI & data','Advanced',tuition,'atelier','code','Laptop with Python 3 or a browser-based Python editor. Practice data supplied.','A signal classifier and an error report','A silent sensor and an empty seat look the same. Teach the display the difference.','Label examples and reserve unseen cases','Test a rule against the example data','A missing value looks like zero','Report unknown values separately and rerun the held-out cases','Report missed signals and false alarms, including one unseen case.','/projects','Explore the seat display',1],
    ['bridge','Bridge Builders','Robotics','Beginner',tuition,'causeway','span','Browser and paper. Building blocks optional.','A bridge model and a load-test comparison','You have eight studs. A truck needs to cross.','Set the span and parts limit','Stagger the seams on two designs','The deck sags under load','Reuse the same pieces and change the joint pattern','Compare two designs with the same simulated load and count the pieces.','/span-play','Test a bridge',3],
    ['city','City of Tomorrow','Worlds','Advanced',tuition,'horizon','method','Laptop with a modern browser','A 3D district, route map and change log','Make the new station accessible when the fastest street closes.','Mark three destinations and access needs','Build a step-free route','The shortest street closes','Protect the required stops and postpone the skyline details','All three stops remain reachable without stairs after a closure.','/build?world=city','Design a city',7],
    ['godot','Indie Game Studio','Games','Advanced',tuition,'mirage','design','Computer with Godot 4 installed. A storyboard can be started in a browser.','A playable original level and a release checklist','Your first player misses the door. Design a clue they can follow.','Sketch the win condition','Make one playable level','The clue works only with sound','Cut the extra level and add a visible cue','A player can finish with the sound off, then restart.','/curriculum#curriculum/coding/5','Explore Godot',5],
    ['teams','App Launch Team','AI & data','Intermediate',tuition,'builder','team','Laptop and a browser','A working prototype, task board and pitch','You promised a working demo. The team loses a day.','Choose one user problem and an owner','Prototype one end-to-end task','A reviewer misses the handoff','Drop a stretch feature and preserve the user test','Someone completes the main task and you can show the fix their test inspired.','/project-management','Lead a project',6],
    ['lego-drive','LEGO Robotics · Moon Courier','LEGO builds','Intermediate',tuition,'orbital-dawn','robotcamp','SPIKE Prime, two motors and the SPIKE app for a physical build. Use the browser rover instead if needed.','A lunar delivery route and a calibration log','Run the last delivery before the lunar base goes dark.','Measure a wheel turn or one simulator move','Program three stops and a return','A wheel slips at a crater','Shorten one move and recalibrate','Complete three return runs without moving the stops.','/moon-lab','Drive the moon rover',4],
    ['lego-park','LEGO Motion · Theme Park','LEGO builds','Beginner',tuition,'pavilion','span','Building bricks, axles and gears, or draw a mechanism on paper or in a browser.','A moving ride model or annotated mechanism sketch','The ride turns too quickly for the camera. Can you slow it with gears?','Count teeth on two gears','Build and label a turning platform','The platform wobbles under a toy load','Widen the base and remove a decorative tower','Show two gear ratios and predict the slower one correctly.','/span-play','Explore structures',4],
    ['lego-sound','LEGO Robotics · Beat Machine','LEGO builds','Advanced',tuition,'atelier','scratch','SPIKE Prime and the SPIKE app for the motor, or use our free browser music kit.','An eight-beat routine and a timing diagram','Get a mechanical drummer back in sync before the encore.','Write an eight-count score','Program a repeating motor or music cue','The drum drifts after two bars','Reset at each bar and simplify the fills','Play four loops and measure how far the last cue drifts.','/free-kit','Test the music',4],
    ['minecraft-rail','Minecraft Rail Rescue','Minecraft','Intermediate',tuition,'maglev','circuit','Minecraft Education with eligible access, or use the browser city map.','A station network and two rerouting rules','A line closes before the stadium empties. Find another way home.','Mark the stops and interchange','Connect two independent corridors','The busiest interchange closes','Add one short detour and protect the final stop','Every station can reach the exit after one closure.','/build?world=city','Map a route',3],
    ['minecraft-water','Minecraft Reef Architects','Minecraft','Beginner',tuition,'waterfalls','design','Minecraft Education access or our free browser island editor.','An underwater habitat plan and a guided tour','Build a research station without covering the reef.','Mark three protected areas','Place a viewing deck and access route','The deck crosses a protected boundary','Move the deck and shorten the walkway','The final route avoids all three protected areas.','/build?world=island','Shape an island',3],
    ['minecraft-code','Minecraft Code Builders','Minecraft','Advanced',tuition,'mirage','code','Minecraft Education with MakeCode or a browser and grid paper for pseudocode.','A repeatable building algorithm and its test maps','A city needs a new district. Your program has to build it twice.','Specify a block pattern','Write a loop with a size setting','A larger layout overlaps the road','Separate spacing from building width','Demonstrate two sizes without overlapping a protected street.','/curriculum#curriculum/coding/3','See automation',3],
    ['concert','Concert Lighting Lab','Creative tech','Beginner',tuition,'lucent','design','Laptop with a browser and our free music kit. Headphones optional.','An eight-beat show file with a visual cue sheet','A dancer cannot hear the track. Give the stage a visual rhythm.','Mark four beats and a change','Pair poses with visual cues','The sound cuts out','Make the downbeat visible with a gentle color change','Someone follows the final cue with the audio muted.','/free-kit','Mix a cue',0],
    ['ocean','Deep-Sea Rescue','Space & ocean','Intermediate',tuition,'relay','signals','Laptop with a browser spreadsheet. Simulated sensor data supplied.','A mission log and a recovered sensor timeline','A research sub loses contact beneath the ice. Use its last minute of signals to narrow the search.','Sort a log by time','Chart depth against signal strength','Two messages arrive in reverse order','Use packet times and flag missing readings','Identify the gap and separate measured depth from an estimate.','/deep-sea','Play Deep-Sea Rescue',1],
    ['replay','Sports Replay Lab','Sports','Intermediate',tuition,'courtside','buzzer','Laptop with a browser spreadsheet. No sports footage required.','A replay graphic and a short broadcast script','The score changes after the buzzer. Can your replay explain why?','Log the clock and shots','Draw a score sequence from ten plays','A basket appears twice','Track event IDs and replay the disputed play','The total matches the score log after a duplicate is removed.','/basketball','Call a play',1],
    ['museum','The Museum After Midnight','Creative tech','Beginner',tuition,'library','industry','Browser and paper or a slide editor.','A branching mystery and three interactive clues','The museum lights go out. A visitor needs clues they can follow in any order.','Draw a clue map','Link three rooms and a reveal','One visitor finds the last clue first','Make every clue useful on its own','Two visitors reach the ending by different routes.','/wonders','Scout a scene',0],
    ['stadium','Stadium Sound Engineer','Sports','Advanced',tuition,'speedway','buzzer','Laptop with a browser spreadsheet. Headphones optional.','A stadium sound map and a delay calculation','One crowd hears the winning call twice. Help it arrive together.','Measure two virtual distances','Calculate sound travel times','The far stand moves back twenty meters','Recompute the delay at the nearer speaker','Compare measured distances and predict the timing gap in milliseconds.','/basketball','Enter the arena',1],
    ['weather','Sky City Weather Desk','AI & data','Intermediate',tuition,'horizon','method','Laptop with a browser spreadsheet and practice data.','An alert dashboard and a one-minute forecast','A city concert needs a forecast. One weather sensor is frozen.','Agree on an alert rule','Plot three sensor feeds','One reading never changes','Flag stale readings and compare the other two','The report flags frozen readings and explains uncertainty.','/projects','Explore sensor tests',1],
    ["arduino","Arduino · Harbor Lights","Electronics","Intermediate",tuition,"relay","robotcamp","Computer with Tinkercad Circuits access. A simulated Arduino is enough.","A working harbor light and a chart of ten sensor readings","As dusk falls, the dock light flickers. Can you keep it steady?","Plot changing light levels","Write two switching rules","Clouds trigger rapid switching","Use different thresholds for dusk and dawn","Across ten readings the light turns on once and off once.","/camp-samples?project=arduino","Test the dock light",4],
    ["teachable","Google Teachable Machine · Parts Sorter","AI & data","Beginner",tuition,"atelier","method","Computer, browser and sample images of parts. No photos of people or camera needed.","A model comparison and two labeled error counts","A sorter works on a white table. Can it tell gears from washers on a dark one?","Reserve ten photos for a fair test","Train an image classifier on workshop parts","The model learns the background","Train again on varied backgrounds","Test both models on the same ten reserved images and compare errors.","/camp-samples?project=teachable","Test the sorter",1],
    ["tinkercad","Tinkercad · Pocket Stand","3D design","Beginner",tuition,"builder","design","Computer with Tinkercad access. A mouse helps. No printer needed.","A 3D phone stand and two dimensioned views for a print review","A phone tips over as soon as the cable goes in. Can the base stay put?","Measure a model phone and charging plug","Shape the stand and slot","The stand tips at a viewing angle","Widen the base and preserve the cable gap","Compare two bases with the same model phone and show the tilt and cable clearance.","/camp-samples?project=tinkercad","Tilt the model",0],
    ["web","HTML, CSS & JavaScript · Concert Pass","Web development","Intermediate",tuition,"lucent","scratch","Computer with a browser and text editor. No paid tools needed.","A responsive concert page and a keyboard test record","Tickets open in ten minutes and the button is missing on phones.","Sketch the path from show choice to pass","Build a show chooser and confirmation","The continue button slips off the phone screen","Reflow the layout and restore visible keyboard focus","Choose a show and confirm with only the keyboard at 320 pixels and on desktop.","/camp-samples?project=web","Try the pass page",8],
    ["pi","Raspberry Pi · Weather Station","Computer systems","Advanced",tuition,"horizon","python","Computer with a Python editor. Use simulated readings or an optional Raspberry Pi with Sense HAT.","A restartable Python logger and a timeline of missing readings","A station loses power during a storm. How much of the forecast can you trust?","Collect timestamped readings","Save each reading and reload the log","A restart repeats a sample and leaves a gap","Deduplicate timestamps and mark the missed interval","Keep five distinct samples through a simulated restart and flag the gap without inventing a reading.","/camp-samples?project=pi","Restart the logger",8],
    ["flowise","AI Engineering & Agent Development","AI & data","Intermediate",tuition,"atelier","method","Computer and browser. Use our local flow simulator and follow a coach’s Flowise walkthrough. No paid AI account needed.","A tested agent flow, two traces and a failure report","Your tutor blurts out the solution. Can you get it to give just enough help?","Define what the agent is allowed to do","Connect a decision and a response","The agent skips a rule","Route uncertain inputs to a safe fallback","Compare two runs and show when the agent should answer, ask or stop.","/agent-lab?project=tutor","Build a tutor flow",1],
    ["pixelpad","PixelPAD · Skyline Courier","Games","Intermediate",tuition,"maglev","python","Computer and browser. Start in our PixelPAD practice editor with a keyboard.","A 2D courier game and a side-by-side collision test","At top speed your courier flies through a checkpoint without scoring. Find the missed frame.","Sketch a flight path and two speeds","Check a moving sprite against the gate","Fast moves skip the gate","Compare the previous position with the next one","At both speeds score once for a crossing and zero for a miss.","/studio?mode=pixelpad&project=skyline","Open the practice editor",8],
    ["jetson","Physical AI · Vision Rover","Emerging tech","Advanced",tuition,"brickworks","method","Computer and browser. Simulated vision data inspired by NVIDIA Jetson workflows. No camera or device required.","A decision chart for six readings and a rover replay","A sorting rover needs to stop when its camera is unsure. When can it move again?","Decide which objects a rover may move. Use a confidence score to separate clear images from ambiguous ones.","Overlapping shapes fool the camera. Compare a risky threshold with a more cautious one using the same inputs.","An uncertain signal triggers the wrong move","Stop and request a second look below the threshold","Use all six signals. Stop on the uncertain reading and keep the clear objects moving.","/frontier?project=jetson","Try the simulation",4],
    ["spatial","Spatial Computing · Museum Lens","Emerging tech","Intermediate",tuition,"library","method","Computer and browser. A virtual exhibit with two viewpoints. No headset or camera required.","A two-view alignment test and annotated exhibit","A floating label hides a museum exhibit as you walk around. Can you anchor it?","Design a label for a museum exhibit. Sketch where the label should sit from the front and side.","Orbit the exhibit and compare attaching a label to the screen with anchoring it to the model.","The label drifts on a second view","Anchor the label to the object","Keep the label aligned to the same exhibit from two different viewpoints.","/frontier?project=spatial","Try the simulation",4],
    ["twin","Digital Twins · Warehouse Run","Emerging tech","Advanced",tuition,"maglev","method","Computer and browser. Browser model of a workflow used in NVIDIA Isaac Sim. No GPU software required.","A simulated warehouse map and a route comparison","A warehouse aisle closes after dispatch. Can a virtual robot still finish the delivery?","Map a warehouse pickup and drop. Measure the route a robot follows while all aisles are open.","Close one aisle, replay the old route and compare two alternatives without changing the pickup or destination.","A blocked aisle breaks the plan","Recompute a path on the updated map","Reach the same destination without using the closed aisle. Compare the two trip lengths.","/frontier?project=twin","Try the simulation",4],
    ["meshy","Generative 3D · Lighthouse Lantern","Emerging tech","Intermediate",tuition,"pavilion","method","Computer and browser. A local 3D simulation of a Meshy workflow. No account or credits needed.","A design prompt and a before-and-after mesh review","A lantern looks beautiful but slows down the scene. Which details should survive?","Describe a lighthouse lantern with three defining details. Inspect a sample model from several directions.","Compare the original mesh with a lighter version. Rotate the model to see which details disappeared.","A detailed mesh exceeds the budget","Simplify surfaces and keep the recognizable parts","Keep three defining features while bringing the lantern to 1,000 triangles or fewer.","/frontier?project=meshy","Try the simulation",4]
  ].map(([image,name,theme,level,estimate,art,film,equipment,output,story,prep,build,delay,fix,goal,sample,tryLabel,track],i)=>({image,name,theme,level,estimate:({Beginner:149,Intermediate:179,Advanced:199})[level],art,film,equipment,output,story,prep,build,delay,fix,goal,sample,tryLabel,track,i}));
  // Editorial fit guidance based on the activity, not a registration cutoff.
  const fit={
    robot:[9,14,'Follow a map and count repeated turns.'],
    game:[7,11,'Use a mouse or trackpad to move blocks. No coding needed.'],
    python:[11,16,'Type short commands and spot changes in a score.'],
    basketball:[9,14,'Read a tally chart and compare fractions. No coding needed.'],
    blocks:[8,12,'Read a map and give simple directions.'],
    racing:[10,15,'Move objects in a game editor and follow short scripts.'],
    space:[10,15,'Trace a route through points on a grid.'],
    ai:[13,17,'Read a table and work out a percentage.'],
    bridge:[8,13,'Compare lengths and count parts.'],
    city:[12,17,'Compare routes and keep track of multiple constraints.'],
    godot:[13,17,'Write basic conditions and use a game editor.'],
    teams:[10,15,'Explain a sketch and turn feedback into a change.'],
    'lego-drive':[10,14,'Follow block sequences and measure turns.'],
    'lego-park':[8,12,'Count rotations and follow a build diagram.'],
    'lego-sound':[12,17,'Use loops and count beats across more than one bar.'],
    'minecraft-rail':[10,15,'Navigate a building grid and read a network map.'],
    'minecraft-water':[8,13,'Follow a grid and identify protected squares.'],
    'minecraft-code':[12,17,'Understand loops and coordinates.'],
    concert:[8,13,'Tap a steady beat and recognize a repeating pattern.'],
    ocean:[10,15,'Sort values in a table and read a timeline.'],
    replay:[10,15,'Add scores and follow a game clock.'],
    museum:[7,12,'Read short clues and make a choice between two paths.'],
    stadium:[13,17,'Use decimals and convert between seconds and milliseconds.'],
    weather:[11,16,'Read a line chart and compare a set of measurements.'],
    arduino:[11,16,'Compare numbers and follow an if–then rule.'],
    teachable:[9,14,'Sort pictures and tally mistakes. No coding needed.'],
    tinkercad:[9,14,'Measure in millimeters and rotate a shape on screen.'],
    web:[11,17,'Type and edit short lines of text. Basic HTML helps.'],
    pi:[13,17,'Write Python loops and read lists or files.'],
    flowise:[12,17,'Follow if–then rules and explain why an answer is wrong. No AI account needed.'],
    pixelpad:[10,16,'Use coordinates and simple Python if statements.'],
    jetson:[13, 17, "Read percentages and write simple conditional rules."],
    spatial:[11, 17, "Follow coordinates and rotate a scene."],
    twin:[13, 17, "Read a grid map and compare alternate routes."],
    meshy:[12, 17, "Describe shapes and read dimensions."]
  };
  for (const c of tracks) {
    const [lo,hi,ready]=fit[c.image];
    c.ages=[lo,hi]; c.ready=ready;
  }
  // Each block has one group across all project choices. All winter dates are PST.
  const dates=[], clock=h=>(h%12||12)+(h<12?' AM':' PM');
  const day=offset=>new Date(Date.UTC(2026,11,16+offset));
  const short=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  const iso=d=>d.toISOString().slice(0,10);
  for(let i=0;i<30;i+=3){
    const first=day(i),last=day(i+2),start=iso(first),end=iso(last);
    const name=short(first)+'–'+(first.getUTCMonth()===last.getUTCMonth()?last.getUTCDate():short(last));
    const label=first.getUTCFullYear()===last.getUTCFullYear()?name+', '+start.slice(0,4):short(first)+', 2026–'+short(last)+', 2027';
    for(let hour=7;hour<19;hour+=2){
      const code=String(hour).padStart(2,'0');
      dates.push({id:start+'-'+code,start,end,name,label,hour,time:clock(hour)+'–'+clock(hour+2),
        cutoff:Date.parse(start+'T'+code+':00:00-08:00')});
    }
  }
  const hours='7 AM–7 PM Pacific',schedule='Three live days · '+hours+' · Google Meet';
  const amount=c=>c?'$'+c.estimate:'$149–$199';
  const remaining=(now=Date.now())=>dates.filter(d=>d.cutoff>now);
  const featured=(list=remaining())=>list.find(d=>d.hour===17)||list[0];
  const link=(id,week='')=>'/contact?topic=camps&camp='+encodeURIComponent(id)+(week?'&week='+encodeURIComponent(week):'');
  return {tracks,dates,mode,hours,remaining,featured,link,tuition,schedule,amount}
})();
function planWork(tasks) {
  const indexed = new Map(tasks.map(task => [task.key, task]));
  if (indexed.size !== tasks.length) throw Error('Duplicate task name');
  const pending = new Set(indexed.keys());
  const planned = new Map();
  while (pending.size) {
    const ready = [...pending].filter(key => indexed.get(key).depends.every(dep => planned.has(dep)));
    if (!ready.length) throw Error('Missing or circular prerequisite: ' + [...pending].join(', '));
    ready.forEach(key => {
      const task = indexed.get(key);
      const start = Math.max(0, ...task.depends.map(dep => planned.get(dep).end));
      planned.set(key, {...task, start, end:start + (task.days || 1)});
      pending.delete(key);
    });
  }
  return [...planned.values()];
}

var  camps=campSeason.tracks;
var  campEstimates=Object.freeze(Object.fromEntries(camps.map(c=>[c.image,c.estimate])));

// The confirmed week and the interactive model have separate sources of truth.
function campListing(raw) {
  const data = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const field = value => {
    if (typeof value !== 'string' || value.length > 140 || /[<>\u0000-\u001f\u007f]/.test(value)) return '';
    const text = value.trim();
    return /^(?:[-?–—]+|tbd|tbc|tba|n\/a|unknown|pending|to be (?:confirmed|decided|announced)|coming soon|details coming)$/i.test(text) ? '' : text;
  };
  const positive = n => Number.isSafeInteger(n) && n > 0 ? n : null;
  const start = field(data.start);
  const date = start.match(/^(?:(Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?),?\s+)?(?:Dec(?:ember)?\.?\s+(2[1-7])(?:,?\s+2026)?|12\/(2[1-7])(?:\/(?:20)?26)?|2026-12-(2[1-7]))$/i);
  const weekday = date && ['mon','tue','wed','thu','fri','sat','sun'][Number(date[2] || date[3] || date[4]) - 21];
  const confirmed = date && (!date[1] || date[1].slice(0,3).toLowerCase() === weekday);
  const hours = field(data.hours);
  const ages = field(data.ages);
  const range = ages.match(/^(?:ages?\s+)?(\d{1,2})(?:\s*(?:[-–—]|to|through|and)\s*(\d{1,2})|\+)?(?:\s+years?(?:\s+old)?)?$/i);
  const validAges = /^all ages$/i.test(ages) || (range && Number(range[1]) > 0 && (!range[2] || Number(range[2]) >= Number(range[1])));
  const capacity = positive(data.capacity);
  const seats = capacity && Number.isSafeInteger(data.seats) && data.seats >= 0 && data.seats <= capacity ? data.seats : null;
  const info = {
    start: confirmed ? start : '',
    hours: /\b(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:0?[1-9]|1[0-2])(?::[0-5]\d)?\s*[ap]\.?m|noon)\b/i.test(hours) ? hours : '',
    place: field(data.place),
    ages: validAges ? ages : '',
    price: positive(data.price), capacity, seats
  };
  const full = Object.values(info).every(x => x !== '' && x !== null);
  const url = typeof data.url === 'string' && /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+$/.test(data.url) ? data.url : '';
  return {...info, full, checkout: full && seats > 0 ? url : ''};
}
var  brandMarks = {
  "berkeley": [
    "berkeley.png",
    "https://admissions.berkeley.edu/wp-content/uploads/cropped-B_Favicon_512x512-1-192x192.png"
  ],
  "github": [
    "github.png",
    "https://github.com/fluidicon.png"
  ],
  "microsoft": [
    "microsoft.ico",
    "https://www.microsoft.com/favicon.ico?v2"
  ],
  "peachjar": [
    "peachjar.ico",
    "https://ms.peachjar.com/hubfs/Backgrounds/favicon.ico"
  ],
  "asana": [
    "asana.ico",
    "https://asana.com/assets/img/brand/asana-logo-favicon.ico"
  ],
  "nvidia": [
    "nvidia.ico",
    "https://www.nvidia.com/favicon.ico"
  ],
  "siemens": [
    "siemens.svg",
    "https://www.siemens.com/_static/favicon.svg"
  ],
  "jpmorgan": [
    "jpmorgan.png",
    "https://www.jpmorganchase.com/etc.clientlibs/cws/clientlibs/clientlib-base/resources/jpmc/images/jpmc-favicon-76.png"
  ],
  "vercel": [
    "vercel.ico",
    "https://assets.vercel.com/image/upload/q_auto/front/favicon/vercel/favicon.ico"
  ],
  "amazon": [
    "amazon.ico",
    "https://static.amazon.jobs/assets/favicon-933ee4605ae64f3181e0fcd88f9205be7b5f8a15643c342e53a9f03bb673732c.ico"
  ],
  "stanford": [
    "stanford.jpg",
    "https://admission.stanford.edu/assets/cardinal/images/stanford_block_s_logo2.jpg"
  ],
  "mit": [
    "mit.png",
    "https://mitadmissions.org/wp-content/themes/mit-admissions-theme/static/img/favicon/apple-icon-144x144.png?v=1.3.8"
  ],
  "codex": [
    "codex.png",
    "https://openai.com/apple-icon.png?apple-icon.3o0tf8iy4mx7y.png"
  ],
  "harvard": [
    "harvard.png",
    "https://college.harvard.edu/themes/custom/harvard_college/assets/dependencies/favicon/apple-touch-icon.png"
  ],
  "princeton": [
    "princeton.png",
    "https://admission.princeton.edu/themes/custom/princeton/favicon.ico"
  ],
  "yale": [
    "yale.png",
    "https://admissions.yale.edu/sites/default/files/styles/favicon_180x180/public/favicons/Babs-WebIcon_transparent.png?itok=UzDOUEXB"
  ],
  "cornell": [
    "cornell.png",
    "https://admissions.cornell.edu/themes/custom/Clocktower/favicon.ico"
  ],
  "brown": [
    "brown.png",
    "https://admission.brown.edu/themes/custom/brown/static/apple-touch-icon.png"
  ],
  "dartmouth": [
    "dartmouth.ico",
    "https://admissions.dartmouth.edu/sites/all/themes/dartmouth_base/favicon.ico"
  ],
  "columbia": [
    "columbia.png",
    "https://undergrad.admissions.columbia.edu/themes/custom/cua/favicoadmissions128.png"
  ],
  "ucla": [
    "ucla.ico",
    "https://admission.ucla.edu/themes/custom/admissions2020/favicon.ico"
  ],
  "ucdavis": [
    "ucdavis.png",
    "https://www.ucdavis.edu/sites/default/files/ucd-favicon5_0.png"
  ],
  "ucirvine": [
    "ucirvine.ico",
    "https://cdn.enrollment.uci.edu/favicon.ico"
  ],
  "ucsandiego": [
    "ucsandiego.ico",
    "https://admissions.ucsd.edu/favicon.ico"
  ],
  "caltech": [
    "caltech.png",
    "https://www.admissions.caltech.edu/static/core/img/favicon-128.png?v=7.17.4"
  ],
  "carnegiemellon": [
    "carnegiemellon.ico",
    "https://www.cmu.edu/admission/themes/cmu_admission/favicon.ico"
  ],
  "usc": [
    "usc.png",
    "https://admission.usc.edu/wp-content/themes/usc-communications-2023/favicon/apple-touch-icon.png"
  ],
  "illinois": [
    "illinois.ico",
    "https://cdn.brand.illinois.edu/favicon.ico"
  ],
  "duke": [
    "duke.png",
    "https://admissions.duke.edu/wp-content/uploads/2019/11/cropped-cropped-favicon-192x192.png"
  ],
  "northwestern": [
    "northwestern.png",
    "https://common.northwestern.edu/v8/icons/favicon-180.png"
  ],
  "apple": [
    "apple.ico",
    "https://www.apple.com/favicon.ico"
  ],
  "google": [
    "google.ico",
    "https://www.google.com/favicon.ico"
  ],
  "adobe": [
    "adobe.png",
    "https://cdn.phenompeople.com/CareerConnectResources/ADOBUS/en_us/desktop/assets/images/m/apple-touch-icon.png"
  ],
  "netflix": [
    "netflix.ico",
    "https://jobs.netflix.com/favicon.ico?favicon.31g8txut8qe8_.ico"
  ],
  "salesforce": [
    "salesforce.ico",
    "https://www.salesforce.com/c2/public/app/favicon.ico"
  ],
  "cisco": [
    "cisco.png",
    "https://cdn.phenompeople.com/CareerConnectResources/CISCISGLOBAL/en_global/desktop/assets/images/touch-icon-iphone.png?v=1727778099283"
  ],
  "airbnb": [
    "airbnb.ico",
    "https://careers.airbnb.com/wp-content/themes/airbnb-careers/favicon.ico"
  ],
  "stripe": [
    "stripe.png",
    "https://images.stripeassets.com/fzn2n1nzq965/4vVgZi0ZMoEzOhkcv7EVwK/8cce6fdcf2733b2ec8e99548908847ed/favicon.png?w=96&h=96"
  ],
  "spotify": [
    "spotify.png",
    "https://www.lifeatspotify.com/icons/icon-72x72.png"
  ],
  "disney": [
    "disney.png",
    "https://cdn.phenompeople.com/CareerConnectResources/TWNTWDUS/en_global/desktop/assets/images/apple-touch-icon.png?v=1780490118675"
  ],
  "visa": [
    "visa.ico",
    "https://corporate.visa.com/content/dam/VCOM/Brand/favicon.ico"
  ],
  "goldmansachs": [
    "goldmansachs.png",
    "https://cdn.gs.com/images/goldman-sachs/v2/gs-favicon-180.png"
  ],
  "intuit": [
    "intuit.png",
    "https://www.intuit.com/oidam/intuit/ic/en_us/images/01-g/Intuit_FavIcon_48x48.png"
  ],
  "linkedin": [
    "linkedin.png",
    "https://content.linkedin.com/lem/static/etc.clientlibs/linkedin-experience-manager/clientlibs/clientlib-site/resources/icons/favicon.png"
  ],
  "atlassian": [
    "atlassian.ico",
    "https://www.atlassian.com/favicon.ico"
  ]
};
/* Keep the existing catalog names and destinations as the source of truth. */
var  organizationKeys = new Map([
  ['MIT', 'mit'],
  ['Stanford University', 'stanford'],
  ['UC Berkeley', 'berkeley'],
  ['JPMorgan Chase', 'jpmorgan'],
  ['Peachjar flyer', 'peachjar']
]);

function organizationLink(name, url, context) {
  const link = document.createElement('a');
  link.className = 'organization-link';
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', name + ' · ' + context + ' (opens in a new tab)');

  const key = organizationKeys.get(name) || name.toLowerCase();
  const file = typeof brandMarks !== 'undefined' && brandMarks[key]?.[0];
  if (file) {
    const icon = document.createElement('img');
    icon.alt = '';
    icon.src = 'logos/' + file;
    icon.width = 34;
    icon.height = 34;
    icon.addEventListener('error', () => icon.remove(), {once: true});
    link.append(icon);
  }
  const caption = document.createElement('span');
  caption.textContent = name;
  link.append(caption);
  return link;
}

function addAdmissionsStrip(root) {
  const controls = root.querySelector('.controls');
  if (!controls || root.querySelector('.admissions-strip')) return;

  const strip = document.createElement('section');
  strip.className = 'admissions-strip';
  const heading = document.createElement('h2');
  heading.textContent = 'Official admissions links';
  strip.append(heading);
  for (const [name, url] of colleges) {
    strip.append(organizationLink(name, url, 'Admissions'));
  }
  controls.after(strip);
}

// Name, local icon, filter, short description, additional official destination.
// A null URL reuses the original college or role link in site.js.
var  directorySources = {
  schools: [
    ["MIT", "mit", "Massachusetts", "Cambridge", null],
    ["Stanford University", "stanford", "California", "Stanford", null],
    ["UC Berkeley", "berkeley", "California", "Berkeley", null],
    ["Harvard University", "harvard", "Massachusetts", "Cambridge", "https://college.harvard.edu/admissions"],
    ["Princeton University", "princeton", "New Jersey", "Princeton", "https://admission.princeton.edu/"],
    ["Yale University", "yale", "Connecticut", "New Haven", "https://admissions.yale.edu/"],
    ["Cornell University", "cornell", "New York", "Ithaca", "https://admissions.cornell.edu/"],
    ["Brown University", "brown", "Rhode Island", "Providence", "https://admission.brown.edu/"],
    ["Dartmouth College", "dartmouth", "New Hampshire", "Hanover", "https://admissions.dartmouth.edu/"],
    ["Columbia University", "columbia", "New York", "New York City", "https://undergrad.admissions.columbia.edu/"],
    ["UCLA", "ucla", "California", "Los Angeles", "https://admission.ucla.edu/"],
    ["UC Davis", "ucdavis", "California", "Davis", "https://www.ucdavis.edu/admissions/undergraduate"],
    ["UC Irvine", "ucirvine", "California", "Irvine", "https://admissions.uci.edu/"],
    ["UC San Diego", "ucsandiego", "California", "San Diego", "https://admissions.ucsd.edu/"],
    ["Caltech", "caltech", "California", "Pasadena", "https://www.admissions.caltech.edu/"],
    ["Carnegie Mellon University", "carnegiemellon", "Pennsylvania", "Pittsburgh", "https://www.cmu.edu/admission/"],
    ["USC", "usc", "California", "Los Angeles", "https://admission.usc.edu/"],
    ["University of Illinois Urbana-Champaign", "illinois", "Illinois", "Urbana-Champaign", "https://www.admissions.illinois.edu/"],
    ["Duke University", "duke", "North Carolina", "Durham", "https://admissions.duke.edu/"],
    ["Northwestern University", "northwestern", "Illinois", "Evanston", "https://admissions.northwestern.edu/"],
  ],
  employers: [
    ["Microsoft", "microsoft", "Technology", "Cloud & developer tools", null],
    ["NVIDIA", "nvidia", "Hardware", "AI computing", null],
    ["JPMorgan Chase", "jpmorgan", "Finance", "Banking", null],
    ["Siemens", "siemens", "Engineering", "Industrial automation", null],
    ["Amazon", "amazon", "Technology", "E-commerce & cloud", null],
    ["Apple", "apple", "Hardware", "Consumer devices", "https://www.apple.com/careers/us/"],
    ["Google", "google", "Technology", "Search & cloud", "https://www.google.com/about/careers/applications/"],
    ["Adobe", "adobe", "Technology", "Creative software", "https://careers.adobe.com/us/en"],
    ["Netflix", "netflix", "Media", "Streaming video", "https://jobs.netflix.com/"],
    ["Salesforce", "salesforce", "Technology", "Customer management", "https://careers.salesforce.com/en/"],
    ["Cisco", "cisco", "Engineering", "Networking", "https://careers.cisco.com/"],
    ["Airbnb", "airbnb", "Technology", "Travel marketplace", "https://careers.airbnb.com/"],
    ["Stripe", "stripe", "Finance", "Payment infrastructure", "https://stripe.com/jobs"],
    ["Spotify", "spotify", "Media", "Audio streaming", "https://www.lifeatspotify.com/"],
    ["Disney", "disney", "Media", "Entertainment", "https://www.disneycareers.com/en"],
    ["Visa", "visa", "Finance", "Payments", "https://corporate.visa.com/en/careers.html"],
    ["Goldman Sachs", "goldmansachs", "Finance", "Investment banking", "https://www.goldmansachs.com/careers"],
    ["Intuit", "intuit", "Finance", "Financial software", "https://www.intuit.com/careers/"],
    ["LinkedIn", "linkedin", "Technology", "Professional networking", "https://careers.linkedin.com/"],
    ["Atlassian", "atlassian", "Technology", "Team software", "https://www.atlassian.com/company/careers"],
  ],
};

// Reuse the app's search and filter handlers. Additional employers are destinations,
// not extra practice roles. Existing role links always keep their original indices.
function populateDirectory(root, employers) {
  const title = employers ? 'Employer directory' : 'College directory';
  const items = employers ? directorySources.employers : directorySources.schools;
  const destination = employers ? 'Careers' : 'Admissions';
  const filterName = employers ? 'Industry' : 'State';
  const original = employers
    ? roles.map(([company, , , url]) => [company, url]) : colleges;
  const primary = new Map(original.map(([name,url]) => [name,url]));
  const hero = root.querySelector('.hero');
  const results = root.querySelector('#results');
  const search = root.querySelector('[data-search]');
  if (!hero || !results || !search || root.querySelector('.directory-top')) return;

  hero.classList.add('directory-top');
  const consult=document.createElement('a');
  consult.className='apply-book';
  consult.href=employers?'/book?minutes=90':'/book?minutes=60&focus=college';
  consult.textContent=employers?'Book an interview intensive · $300 →':'Book a college consultation · $250 →';
  hero.append(consult);
  hero.querySelector('.label').textContent = 'Independent directory';
  hero.querySelector('h1').textContent = title;
  hero.querySelector('p').textContent = employers
    ? 'Check openings directly with each employer. Aperture is independent and makes no placement claims.'
    : 'Confirm requirements and deadlines directly with each school. Listing a college here does not guarantee admission.';
  const tabs = document.createElement('div');
  tabs.className = 'directory-choices';
  for (const [label, count, url, selected] of [
    ['Colleges', directorySources.schools.length, '#directory', !employers],
    ['Employers', directorySources.employers.length, '#directory/employers', employers]
  ]) {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = label + ' · ' + count;
    if (selected) a.setAttribute('aria-current','page');
    tabs.append(a);
  }
  const map=document.createElement('a');
  map.href=employers?'/opportunities?type=Internships':'/opportunities';
  map.textContent='National opportunity map →';
  tabs.append(map);
  hero.append(tabs);

  const controls = document.createElement('div');
  controls.className = 'directory-controls';
  const searchLabel = search.closest('label');
  searchLabel.replaceChildren(employers ? 'Search employers' : 'Search colleges', search);
  search.placeholder = employers ? 'Company or field' : 'College or city';
  search.setAttribute('aria-controls','results');
  const filterLabel = document.createElement('label');
  const filter = document.createElement('select');
  filter.dataset.filter = '';
  filter.setAttribute('aria-controls','results');
  filter.add(new Option(employers ? 'All industries' : 'All states', 'All'));
  for (const category of [...new Set(items.map(item => item[2]))].sort()) {
    filter.add(new Option(category,category));
  }
  filterLabel.append(filterName,filter);
  const count = document.createElement('output');
  count.setAttribute('aria-live','polite');
  hero.after(controls);
  controls.append(searchLabel,filterLabel,count);

  const featured = new Map([...results.children].map(item => [item.querySelector('h3').textContent,item]));
  const ordered = [...items].sort(([a],[b]) => a.localeCompare(b, 'en'));
  results.classList.add('directory-results');
  results.setAttribute('aria-label',title);
  results.replaceChildren();
  for (const [name, key, category, detail, url] of ordered) {
    organizationKeys.set(name,key);
    const entry = featured.get(name) || document.createElement('article');
    if (!entry.children.length) {
      entry.className = 'card';
      const heading = document.createElement('h3');
      heading.textContent = name;
      const link = document.createElement('a');
      link.className = 'button secondary';
      link.href = primary.get(name) || url;
      entry.append(heading,link);
    }
    const link = entry.querySelector('.button');
    link.textContent = destination + ' website';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label',destination + ' website for ' + name + ' (opens in a new tab)');
    const location = document.createElement('p');
    location.className = 'directory-detail';
    const tag = document.createElement('span');
    tag.className = 'label';
    tag.textContent = category;
    location.append(detail + ' · ',tag);
    const note = entry.querySelector('p');
    if (note?.textContent === 'Official admissions information') note.remove();
    entry.querySelector('h3').after(location);
    results.append(entry);
  }
  const reportCount = () => {
    const shown = results.querySelectorAll('.card:not([hidden])').length;
    count.textContent = shown + ' of ' + items.length + (employers ? ' employers' : ' colleges');
  };
  // Input and change events bubble after the shared site handlers mark cards hidden.
  controls.addEventListener('input',reportCount);
  controls.addEventListener('change',reportCount);
  reportCount();
}

function decorateOrganizations() {
  const root = document.querySelector('#app');
  const [page, id] = apertureRoutes.route().split('/');
  if (!root || !['college', 'directory', 'intern', 'role', 'tools', 'benchmark'].includes(page)) return;
  if (page === 'college') {
    addAdmissionsStrip(root);
    return;
  }

  if (page === 'directory') populateDirectory(root, id === 'employers');
  const introduction = root.querySelector('.hero p') || (page === 'role' && root.querySelector('.consultation-intro .label'));
  if (page === 'role') {
    const entry = roles[id];
    if (!entry || !introduction || introduction.querySelector('.organization-link')) return;
    const [company, , , site] = entry;
    introduction.classList.add('employer-intro');
    introduction.replaceChildren(organizationLink(company, site, 'Careers'), 'Independent preparation · Illustrative role');
    return;
  }
  if (page === 'intern') {
    const intro = root.querySelector('.consultation-intro > div');
    if (intro && !intro.querySelector('.career-directory-link')) {
      const browse = document.createElement('a');
      browse.className = 'career-directory-link';
      browse.href = '#directory/employers';
      browse.textContent = 'Browse ' + directorySources.employers.length + ' employer careers pages →';
      intro.append(browse);
    }
  }
  if (page === 'intern' && introduction) {
    introduction.textContent = 'Independent preparation by Aperture. Check each employer’s careers page for current openings.';
  }

  const contexts = {directory: id === 'employers' ? 'Careers' : 'Admissions', tools: 'Open tool', benchmark: 'Source listing'};
  for (const heading of root.querySelectorAll('.card h3')) {
    if (heading.querySelector('.organization-link')) continue;
    const card = heading.closest('.card');
    if (page === 'intern') {
      const target = card.querySelector('a[href^="#role/"]');
      const entry = target && roles[target.hash.split('/')[1]];
      if (!entry) continue;
      const [company, role, , url] = entry;
      const roleName = document.createElement('span');
      roleName.className = 'organization-role';
      roleName.textContent = role;
      heading.replaceChildren(organizationLink(company, url, 'Careers'), roleName);
    } else {
      const target = card.querySelector('a[href^="https://"]');
      if (!target) continue;
      heading.replaceChildren(organizationLink(heading.textContent, target.href, contexts[page]));
    }
    heading.classList.add('organization-title');
  }
}
// Put the decision where a learner can try it. The walkthrough is optional.
function mountStories(page,id,app) {
  const robot=page==='pace'||(page==='project'&&id==='4');
  const library=page==='coding'||page==='internship-lab'||page==='review';
  if((!robot&&!library)||app.querySelector('.field-case'))return;
  const key=robot?'rover':'library',name=robot?'Robot Delivery':'Library Seat Finder';
  const card=document.createElement('section');
  card.className='field-case';
  card.setAttribute('aria-labelledby','field-title');
  const summary=robot?
    'The team starts on Monday. It needs one day for the course and two for calibration. Testing and the demo each take a full day. Can you absorb a delay and still present on Friday?':
    'The library showed 12 seats at the last update. Stop the feed and decide how long to trust the last count.';
  const body=robot?`<label>Extra calibration days
        <select id="field-delay"><option value="0">None</option><option value="1">One day</option><option value="2">Two days</option></select></label>
        <label><input type="checkbox" id="field-team" checked> A teammate prepares the course in parallel</label>
        <ol id="field-plan"></ol><output class="field-result" for="field-delay field-team"></output>
        <p>Which task is holding up the demo? Keep the test day in your plan and explain what you would change.</p>
        <a href="#project/4">Run the ten sensor trials →</a>`:
      `<label>Reading expires after
        <select id="field-age"><option value="1">1 second</option><option value="2" selected>2 seconds</option><option value="5">5 seconds</option></select></label>
        <div class="field-steps"><button type="button" data-loss>Disconnect sensor</button><button type="button" data-next disabled>Advance 1 second</button></div>
        <output class="field-result" for="field-age"></output>
        <p>Try a longer timeout. How could you reduce false alarms without sending a student to a full room?</p>
        <a href="#review">Test a live two-second timeout →</a>`;
  card.innerHTML=`<div><small>${name} &nbsp; / &nbsp; Simulation</small><h2 id="field-title">${robot?'Can the team still demo on Friday?':'When is a seat count too old?'}</h2>
    <p>${page==='review'?'Explain why the old count disappeared. What would a student see if the connection came back a second later?':summary}</p></div>
    ${page==='review'?'':`<div class="field-setup">${body}</div>`}
    <details><summary>Watch the example · 20 seconds</summary>
     <video controls preload="none" playsinline aria-label="${name} silent walkthrough"></video>
     <p>${robot?'A teammate sets up the course while the sensor is calibrated. One extra day moves the demo from Thursday to Friday. The report keeps the failed seventh trial.':'A two-second timeout hides a stale seat count after the sensor disconnects. A fresh reading restores the display when the feed returns.'}</p>
    </details>`;
  const q=selector=>card.querySelector(selector);
  if(page==='review')app.querySelector('.story').after(card);
  else if(page==='coding'&&app.querySelector('.hero'))app.querySelector('.hero').after(card);
  else app.append(card);
  const video=q('video');
  q('details').ontoggle=e=>{
   if(!e.currentTarget.open){video.pause();return}
   if(!video.hasAttribute('src')){video.poster='/'+key+'-story.jpg';video.src='/'+key+'-story.mp4'}
  };
  if(page==='review')return;
  const result=q('output');
  if(robot){
    const delay=q('#field-delay'),team=q('#field-team');
    const calculate=()=>{
      const rows=planWork([
        {key:'Course setup',days:1,depends:[]},
        {key:'Calibration',days:2+Number(delay.value),depends:team.checked?[]:['Course setup']},
        {key:'Sensor trials',days:1,depends:['Course setup','Calibration']},
        {key:'Demo',days:1,depends:['Sensor trials']}
      ]);
      const day=n=>['Mon','Tue','Wed','Thu','Fri','Next Mon','Next Tue'][n];
      q('#field-plan').replaceChildren(...rows.map(row=>{
        const item=document.createElement('li'),b=document.createElement('b');
        b.textContent=day(row.start)+(row.end-row.start>1?' – '+day(row.end-1):'');
        item.append(row.key,b);
        return item;
      }));
      const end=rows.at(-1).end;
      result.textContent=day(end-1)+' demo · '+(end===5?'On the deadline':end<5?'One day to spare':(end-5)+' workday'+(end>6?'s':'')+' late');
    };
    delay.onchange=team.onchange=calculate;
    calculate();
  }else{
    const feed=q('[data-loss]'),next=q('[data-next]'),limit=q('#field-age');
    let offline=false,age=0;
    const render=()=>{
      feed.textContent=offline?'Reconnect sensor':'Disconnect sensor';
      next.disabled=!offline||age>=10;
      const stale=age>=Number(limit.value);
      result.textContent=offline?(stale?'Availability unknown':'Last count was 12')+' · '+age+' s since last update':'12 seats available · Fresh reading';
    };
    feed.onclick=()=>{offline=!offline;age=0;render()};
    next.onclick=()=>{age++;render()};
    limit.onchange=render;
    render();
  }
}
// Each lab replays the same illustrative inputs when the learner changes a rule.
var  buildfolioChallenges = {
  0: {
    title: 'How forgiving should a jump be?',
    question: 'Six players intended to jump just after leaving a ledge. Two pressed again while falling. Rescue the six jumps without triggering an unintended second jump.',
    label: 'Frames of grace at 30 frames per second',
    choices: [[0, 'No grace'], [2, '2 frames'], [4, '4 frames'], [6, '6 frames']],
    run(grace) {
      const inputs = [0, 1, 2, 2, 3, 4, 5, 6];
      const rows = inputs.map((frame, i) => {
        const intended = i < 6;
        const jumped = frame <= grace;
        return [i + 1, frame, intended ? 'Jump' : 'Fall', jumped ? 'Jump' : 'Fall'];
      });
      const saved = rows.filter(row => row[2] === 'Jump' && row[3] === 'Jump').length;
      const accidental = rows.filter(row => row[2] === 'Fall' && row[3] === 'Jump').length;
      return {
        metric: saved + '/6 intended jumps · ' + accidental + ' accidental',
        note: 'A jump fires through the last allowed frame. Compare the shortest working window with a longer one. Check the result with a fresh playtest.',
        columns: ['Player', 'Frame', 'Intent', 'Result'], rows
      };
    }
  },
  1: {
    title: 'Which readings belong in the average?',
    question: 'Model a room with 50 seats. Keep the real lunch rush, exclude impossible counts and treat missing readings separately. A manual tally is available for six periods.',
    label: 'Maximum accepted occupancy',
    choices: [[35, '35 people'], [50, '50 people'], [100, '100 people']],
    run(limit) {
      const readings = [12, 19, 45, null, 22, 49, 71, 15];
      const valid = readings.filter(value => value !== null && value <= limit);
      const mean = valid.reduce((sum, value) => sum + value, 0) / valid.length;
      const rows = readings.map((value, i) => [
        i + 1, value ?? 'Missing', value === null ? 'No reading' : value > limit ? 'Excluded' : 'Kept',
        value === null || value > 50 ? 'Unavailable' : value
      ]);
      return {
        metric: mean.toFixed(1) + ' mean occupancy · ' + valid.length + '/8 included',
        note: 'The six hand counts average 27.0. A low cutoff loses the rush. A high cutoff admits a reading above capacity. Use the count of kept observations as the denominator.',
        columns: ['Period', 'Reading', 'Decision', 'Hand count'], rows
      };
    }
  },
  2: {
    title: 'When should the race result become final?',
    question: 'Two racers finished on the same server tick. A reconnect replays one finish, and a third racer skipped a checkpoint. Publish the tie within 200 ms and count each racer once.',
    label: 'Wait after the first valid finish',
    choices: [[0, 'Publish immediately'], [80, '80 ms'], [160, '160 ms'], [300, '300 ms']],
    run(wait) {
      const arrivals = [['Rowan', 0, true], ['Pax', 30, false], ['Rowan', 65, true], ['Kei', 150, true]];
      const finishers = new Set();
      const rows = arrivals.map(([name, time, complete]) => {
        let decision;
        if (!complete) decision = 'Skipped checkpoint';
        else if (time > wait) decision = 'Too late';
        else if (finishers.has(name)) decision = 'Duplicate';
        else {
          decision = 'Counted';
          finishers.add(name);
        }
        return [name, time, decision];
      });
      return {
        metric: finishers.size + '/2 finishers credited · ' + wait + ' ms latency',
        note: (wait > 200 ? 'The publication deadline was missed. ' : 'The deadline was met. ') +
          'The server tick defines the tie. Arrival time only determines whether the result is available at publication.',
        columns: ['Racer', 'Arrival (ms)', 'Server decision'], rows
      };
    }
  },
  3: {
    title: 'How many modules fit a fresh world?',
    question: 'Lay 4 × 4 floor tiles in two rows. Leave a one-block path between tiles and one block clear around the edge. The plot is 20 × 12 and the floor budget is 100 blocks.',
    label: 'Columns per row',
    choices: [[2, '2 columns'], [3, '3 columns'], [4, '4 columns'], [5, '5 columns']],
    run(count) {
      const width = count * 4 + count - 1 + 2;
      const height = 11;
      const cost = count * 2 * 16;
      const rows = [['Plot width', width, 20], ['Plot depth', height, 12], ['Floor blocks', cost, 100]]
        .map(([name, value, limit]) => [name, value, limit, value <= limit ? 'Fits' : 'Over by ' + (value - limit)]);
      return {
        metric: count * 2 + ' modules · ' + cost + ' floor blocks',
        note: 'Each new column adds five blocks of width and 32 floor blocks. Choose the largest layout that passes every check, then compare two clean-world builds.',
        columns: ['Measure', 'Used', 'Limit', 'Result'], rows
      };
    }
  },
  4: {
    title: 'What changes after rover calibration?',
    question: 'Try a threshold for ten low-light trials. Each run must stay on course and finish unassisted within 30 seconds. The target is at least nine passes.',
    label: 'Reflected light threshold',
    choices: [[25, '25 · Baseline'], [32, '32 · Partial adjustment'], [40, '40 · Recalibrated'], [48, '48 · High threshold']],
    run(threshold) {
      // Recorded inputs are fictional. Trial 7 has overlapping sensor signals.
      const samples = [[17,55,22], [19,47,23], [29,50,26], [15,46,21], [33,56,28],
        [21,49,24], [42,38,27], [18,45,25], [27,50,29], [20,46,24]];
      const rows = samples.map(([line, floor, seconds], i) => {
        const passes = line < threshold && threshold <= floor && seconds <= 30;
        return [i + 1, line, floor, passes ? seconds + ' s' : '—', passes ? 'Pass' : 'Missed turn'];
      });
      const passed = rows.filter(row => row[4] === 'Pass').length;
      return {
        metric: 'Target ≥ 9/10 · Observed ' + passed + '/10 deliveries · ' + (passed >= 9 ? 'Target met' : 'Retest needed') + ' · Trial 7 missed the turn.',
        note: 'A line reading must be below the threshold and the floor at or above it. Trial 7 reverses that order. A threshold alone cannot rescue it. Inspect glare or sensor height next.',
        columns: ['Trial', 'Line', 'Floor', 'Time', 'Outcome'], rows
      };
    }
  },
  5: {
    title: 'Can players respond to the warning?',
    question: 'A hazard crosses the screen every 2 seconds. Give at least five of six players time to respond and leave at least 1 second between warning cues.',
    label: 'Visual and audio warning duration',
    choices: [[400, '400 ms'], [700, '700 ms'], [1000, '1,000 ms'], [1400, '1,400 ms']],
    run(duration) {
      const reactions = [320, 470, 540, 680, 920, 1280];
      const rows = reactions.map((time, i) => [i + 1, time, duration - time, time <= duration ? 'In time' : 'Late']);
      const reached = reactions.filter(time => time <= duration).length;
      return {
        metric: reached + '/6 in time · ' + (2000 - duration) + ' ms cue gap',
        note: 'A longer warning helps slower reactions but uses more of the two-second cycle. Try a slower optional mode for players who still miss the cue.',
        columns: ['Player', 'Response (ms)', 'Spare ms', 'Result'], rows
      };
    }
  },
  6: {
    title: 'Can two edits survive a reconnect?',
    question: 'At version 3 the task is Open and belongs to Ali. Jules changes the owner to Sam. A stale browser then submits Done twice, still naming Ali. Preserve both edits and suppress the retry.',
    label: 'Persistence rule',
    choices: [['replace', 'Replace the whole record'], ['reject', 'Reject stale versions'], ['merge', 'Merge changed fields and deduplicate']],
    run(rule) {
      let owner = 'Ali';
      let status = 'Open';
      let version = 3;
      const rows = [['Initial', owner, status, version]];
      owner = 'Sam';
      rows.push(['Reassigned', owner, status, ++version]);
      const applied = new Set();
      for (const attempt of ['Offline edit', 'Retry']) {
        if (rule === 'replace') {
          owner = 'Ali';
          status = 'Done';
          version++;
        } else if (rule === 'merge' && !applied.has('close-task')) {
          applied.add('close-task');
          status = 'Done';
          version++;
        }
        rows.push([attempt, owner, status, version]);
      }
      return {
        metric: owner + ' · ' + status + ' · ' + (version - 3) + ' writes',
        note: 'The intended result is Sam, Done, and two writes. A version check protects the new owner but requires a retry strategy. Merge only disjoint fields and surface competing edits to the same field for review.',
        columns: ['Event', 'Owner', 'Status', 'Version'], rows
      };
    }
  }
};
// One route per intent. Prices describe the destination, never a subscription or a bundled licence.
var  discovery=(()=>{
  const tools=[
    ['scratch','Scratch','Block coding','Free editor','Make a beat with color.','Your dancer keeps missing the beat. Make a shape flash on the count, then speed up until the dancer can follow.','Use the browser editor. To save on this device, choose File and Save to your computer. Online sharing requires a Scratch account.','https://scratch.mit.edu/projects/editor/','Open Scratch','https://scratch.mit.edu/help/about/','About Scratch','maglev','/studio?mode=scratch','Open the block editor'],
    ['minecraft','Minecraft Education','World design','Free demo','Design a crossing.','The river cuts through the only route home. Pick a crossing, count the blocks and sketch a second way back.','Make the plan in Aperture. To try the official Hour of Code demo, install Minecraft Education on a supported device. The full product requires access from a school or a separate licence.','https://education.minecraft.net/en-us/resources/hour-code-2024','Find the free demo','https://education.minecraft.net/en-us/get-started/download','Get the app','causeway','/build?world=island','Design an island'],
    ['roblox','Roblox Studio','3D game design','Free editor','Make a city worth exploring.','Your first tester gets lost before the finish. Add two landmarks and see if the next player can find the route without help.','Plan a city here. To create inside Roblox, sign in to Roblox Studio on Windows or Mac. Follow Roblox’s own rules for publishing.','https://create.roblox.com/docs/studio/setup','Set up Roblox Studio','https://create.roblox.com/docs/tutorials/curriculums/coding','Learn Luau','speedway','/build?world=city','Plan a city'],
    ['nvidia','NVIDIA Omniverse','Simulation & OpenUSD','Free scene export','Take a build into 3D.','A delivery route ends at the river. Place a bridge and three towers, export your scene and compare two layouts.','Choose Save & export, then 3D scene in World Studio. The USDA file contains geometry and colors. Omniverse tools run separately and may have hardware or licence requirements.','https://developer.nvidia.com/omniverse','See Omniverse tools','https://blogs.nvidia.com/blog/developers-simulation-frontier-ai-agents/','NVIDIA simulation examples','atelier','/build?world=city','Build an OpenUSD scene']
  ];
  const games=[
    ['Skyline Relay','Python game lab','Tune a courier’s flight. Find one route that clears every gate, then change the Python code.','/python-lab','maglev','Play the lab'],
    ['Deep-Sea Rescue','Data challenge','A sub went silent. Put the packets in order and guide the search beacon.','/deep-sea','waterfalls','Play the mission'],
    ['Skyline Robotics','Robot control','The courier reached the dock facing the wrong way. Drive a better route and turn the moves into code.','/robotics','brickworks','Drive a robot'],
    ['The Last Shot','Basketball','Down two with four seconds left. Your teammate is open. Do you take the tie or go for the win?','/basketball','courtside','Call the play'],
    ['Orbit Signals','Space coding','A station has gone quiet. Dodge the rocks, collect its lost signals and guide your ship home.','/orbit-play','orbital-dawn','Start flying'],
    ['Brick Span','Bridge engineering','The bridge holds until the car reaches the middle. Move the seams and send it across again.','/span-play','causeway','Build a bridge'],
    ['World Studio','Map design','A river separates two neighborhoods. Build the crossing they need, or start your own world from scratch.','/build','maglev','Create a world'],
    ['21 wonders','World tour','The garden lights lost their symmetry. Solve one puzzle at each landmark and add it to your world.','/wonders','mirage','Take the tour']
  ];
  const picture=(art,alt,opts='')=>{
    const boosted=['horizon','lucent','builder','courtside','orbital-dawn'].includes(art),big=art+(boosted?'-large':'')+'.webp';
    return `<img src="/${art}-small.webp" srcset="/${art}-small.webp 780w, /${big} ${art==='orbital-dawn'?1448:1672}w" sizes="(max-width: 720px) 90vw, (min-width: 1640px) 30vw, 470px" width="780" height="439" loading="lazy" alt="${alt}" ${opts}>`
  };
  function front(){
    return `<section class="studio-doors" aria-labelledby="explore-heading">
      <div class="section-lead"><h2 id="explore-heading">What would you try next?</h2><a href="#play">All free activities →</a></div>
      <div class="door-grid">${[
         ['Play','Drive a robot','Missed the dock? Rewrite the route.','/robotics','brickworks'],
         ['Build','Design a world','Put a city, an island or a moon on the map.','/build','mirage'],
         ['Learn','Choose a technology','Turn a hard problem into a first build.','#technology','maglev']
      ].map(([name,title,desc,url,art])=>`<a href="${url}" class="studio-door">${picture(art,'')}<span>${name}</span><div><strong>${title}</strong><small>${desc}</small></div><b aria-hidden="true">↗</b></a>`).join('')}</div>
      <nav class="technology-entry" aria-label="Technology guides"><a href="/studio">Code Studio <span>↗</span></a>${tools.map(([id,title])=>`<a href="#technology/${id}">${title} <span aria-hidden="true">↗</span></a>`).join('')}<a href="/wonders">21 wonders <span aria-hidden="true">↗</span></a></nav>
    </section>`;
  }
  function play(root){
    root.innerHTML=`<article class="arcade-view">
      <div class="arcade-head"><div><small>Free in your browser</small><h1>Pick your challenge.</h1></div><p>A lost signal. A bridge that won’t hold. A team counting on your next shot. Play free on your phone or computer.</p></div>
      <div class="arcade-grid">${games.map(([title,kicker,desc,href,art,cta],index)=>`<a class="arcade-card" href="${href}"><div>${picture(art,'').replace('loading="lazy"',index===0?'fetchpriority="high"':'loading="lazy"')}<span>Free</span></div><section><small>${kicker}</small><h2>${title}</h2><p>${desc}</p><b>${cta} <span aria-hidden="true">→</span></b></section></a>`).join('')}</div>
      <div class="arcade-links"><a href="#terrain">3D rover lab →</a><a href="#project/7">Route planning →</a><a href="#studio/robot">Project management →</a><a href="#kits">Digital kits · $29 and $49 previews →</a></div>
    </article>`;
  }
  function learn(root,id){
    const t=tools.find(x=>x[0]===id)||tools[0];
    root.innerHTML=`<article class="tech-view">
      <div class="arcade-head"><div><small>Learning guide</small><h1>Choose a technology.</h1></div><p>Start a free project here, then see which editor, device or account you’ll need to go further.</p></div>
      <nav class="tech-pick" aria-label="Choose your tool">${tools.map(([key,title,tag,cost])=>`<a href="#technology/${key}" ${key===t[0]?'aria-current="page"':''}><span>${title}</span><small>${cost}</small></a>`).join('')}</nav>
      <section class="tech-scene">
        <div>${picture(t[11],'').replace('loading="lazy"','fetchpriority="high"').replace('90vw','95vw').replace('30vw, 470px','48vw, 750px')}</div>
        <div class="tech-detail"><small>${t[1]} &nbsp; / &nbsp; ${t[2]}</small><h2>${t[4]}</h2><p>${t[5]}</p><a class="tech-primary" href="${t[12]}">${t[13]} →</a><hr><h3>What you need</h3><p>${t[6]}</p><p class="guide-links"><a href="${t[7]}" target="_blank" rel="noreferrer noopener">${t[8]} ↗</a><a href="${t[9]}" target="_blank" rel="noreferrer noopener">${t[10]} ↗</a></p></div>
      </section>
      <p class="tech-explain">These are independent Aperture activities. External editors have their own terms. Minecraft and Roblox projects are built in those tools. Aperture maps do not import directly.</p>
      <nav class="arcade-links" aria-label="More ways to learn"><a href="#subjects">School subjects · Free →</a><a href="#curriculum">Camps &amp; coding samples →</a><a href="#coding">Coding lab →</a><a href="#instruction/weekly">Custom instruction · Ask for a quote →</a></nav>
    </article>`;
  }
  function offerGuide(){
    return `<section class="quick-prices" aria-label="Program prices">
       <a href="#play"><b>Free</b><span>Games &amp; World Studio</span></a>
       <a href="#kits"><b>$29 <i>/</i> $49</b><span>Digital kits · Preview</span></a>
       <a href="/camps"><b>${campSeason.amount()}</b><span>Guided camp · 3 sessions</span></a>
       <a href="/book"><b>$250 <i>/</i> $300</b><span>60 / 90 min coaching</span></a>
       <a href="#instruction"><b>By quote</b><span>Instruction &amp; teams</span></a>
    </section>`;
  }
  return {front,play,learn,offerGuide,picture}
})();
// This view contains a film prop. None of the paid kit code is sent to the browser.
var  orbitalShow=(()=>{
 let module,release=()=>{};
 function engine(){
   if(!module)module=new Promise((resolve,reject)=>{
     const tag=document.createElement('script');tag.src='relay-engine.js?v=1';
     tag.onload=()=>resolve(window.ApertureGame);tag.onerror=()=>{module=null;tag.remove();reject(Error('3D unavailable'))};
     document.head.append(tag);
   });
   return module;
 }
 function hero(){
   return `<div class="offer-picker" role="group" aria-label="Choose a program">
     <button type="button" data-pick="overview" aria-pressed="true">Overview</button>
     <button type="button" data-pick="internships" aria-pressed="false">Internships</button>
     <button type="button" data-pick="college" aria-pressed="false">College</button>
     <button type="button" data-pick="camps" aria-pressed="false">Camps</button>
     <button type="button" data-pick="coding" aria-pressed="false">Coding</button>
     <button type="button" data-pick="kits" aria-pressed="false"><span>Store &amp; </span>Kits</button>
   </div><section class="relay-stage curriculum-record" aria-labelledby="last-link" data-cover="0">
    <div class="course-body">
      <div class="course-text">
        <div class="course-label">Aperture School of Technology &nbsp;·&nbsp; Academic approach</div>
        <h2 id="last-link" aria-live="polite">Why project-based learning matters</h2>
        <p class="course-intro"><span data-brief>How can a longer route use less energy? In a rover project, students turn that question into a test. They use mathematics and code to compare routes, then defend a design decision with their own measurements.</span> <button hidden class="proof-open" type="button" aria-haspopup="dialog">See an example ↗</button></p>
      </div>
      <img hidden class="cover-photo" width="780" height="439" alt="">
    </div>
    <div class="course-overview">
      <div class="course-columns">
        <article><h3>Engineering design</h3>
          <p>Students define what a successful trip requires. They hold the battery budget constant, change the route and record how far the rover travels. A stalled rover gives the team a reason to revise its model.</p>
          <a href="/engineering#measure">Compare the two routes →</a></article>
        <article><h3>Project management</h3>
          <p>The team assigns roles, identifies which tasks depend on others and sets a test date. If calibration takes an extra day, students revise the schedule and explain how they will protect time for testing.</p>
          <a href="/project-planner">Plan a project →</a></article>
      </div>
      <div class="course-proof"><h3>What your student will improve</h3>
        <p>In coding, engineering and sports analytics, students learn to isolate a variable, manage a deadline and explain a trade-off. Instructors review the original plan, test log and revision with each team.</p>
      </div>
      <details class="course-research"><summary>Research and academic frameworks</summary>
        <p>In a randomized study of 2,371 third graders across 46 Michigan schools, students using a project-based science curriculum scored higher on a science assessment than peers receiving usual instruction. The study evaluated that curriculum and its teacher training. The study did not evaluate Aperture.</p>
        <p><a href="https://eric.ed.gov/?id=EJ1364916">Krajcik et al. (2023)</a> · <a href="https://ies.ed.gov/ncee/WWC/Study/92570">U.S. Department of Education evidence review</a> · <a href="https://www.nationalacademies.org/read/13165/chapter/12">National Research Council on engineering design</a></p>
      </details>
    </div>
    <div class="course-options" role="group" aria-label="Academic programs and projects">
      <a href="/school"><span>Explore the school</span><small>Programs &amp; enrollment</small></a>
      <a href="/guides"><span>Project catalog</span><small>Guides &amp; skill checks</small></a>
    </div>
    <div class="course-actions">
      <a href="/school#engineering-standards" data-standards>Academic &amp; engineering standards</a>
      <a href="/build?mission=signal" data-quick-flight>Play the rescue →</a>
      <a href="/orbit-play" class="start-play" hidden>Play Orbit Signals <span aria-hidden="true">→</span></a>
    </div>
    <dialog class="application-proof" aria-labelledby="proof-title">
     <form method="dialog"><strong>Illustrative coaching example</strong><button value="close" aria-label="Close example" autofocus>×</button></form>
     <div class="proof-body">
       <h2 id="proof-title">When the rover missed a turn</h2>
       <p class="draft">Rough note · “I coded a robot and tested it.”</p>
       <div data-resume><h3>60 minutes · $250</h3>
       <p><b>Résumé bullet</b> · Recalibrated a virtual delivery rover after it missed a corner, raising successful deliveries from 6 to 9 in 10 trials on the same route.</p>
       <p><b>Portfolio outline</b> · Show the failed turn, the one setting you changed and both sets of ten results.</p>
       <p><b>Interview answer</b> · “I held the route constant and changed one steering setting. The misses dropped from four to one.”</p></div>
       <div data-admit hidden><h3>60 minutes · $250</h3>
       <p><b>Activity draft</b> · Tested a delivery rover on the same course 20 times. Recalibrated the turns and raised successful trips from 6 to 9 out of 10.</p>
       <p><b>Portfolio outline</b> · Show a route diagram, your test notes and the turn that still needs work.</p>
       <p><b>Discussion prompt</b> · “Why was the single failed run more useful than the nine that worked?”</p></div>
       <h3>90 minutes · $300</h3>
       <p>Use the extra 30 minutes for a mock interview and a second take. Your coach asks, “How do you know the fix will work on a new route?”</p>
       <p><b>Revised answer</b> · “I only tested one route. I’d keep the new setting, try three tighter corners and record where it misses.”</p>
       <div class="proof-book"><a data-duration="60" href="/book?minutes=60">60 min · $250 ↗</a><a data-duration="90" href="/book?minutes=90">90 min · $300 ↗</a></div>
       <small>These numbers illustrate a practice exercise. Use your own results in an application.</small>
     </div>
    </dialog>
    <div class="course-examples" role="group" aria-label="Featured projects">
     <span>Examples</span><button type="button" data-cover="0" aria-pressed="true">Overview</button><button type="button" data-cover="1" aria-pressed="false">Bridge design</button><button type="button" data-cover="2" aria-pressed="false">Interview practice</button><button type="button" data-cover="3" aria-pressed="false">Basketball</button><button type="button" data-cover="4" aria-pressed="false">World landmarks</button><button type="button" data-cover="5" aria-pressed="false">Robotics</button>
    </div>
    <div class="course-viewer">
    <div class="relay-media">
      <img class="relay-still" alt="Model of a satellite restoring connections on Earth" width="1100" height="618" hidden>
      <canvas width="960" height="540" hidden aria-hidden="true"></canvas>
    </div>
    <button type="button" data-orbit class="open-relay" aria-label="Explore in 3D · Satellite relay" aria-pressed="false" aria-controls="relay-controls"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 2 7.5v10L12 23l10-5.5v-10ZM2 7.5 12 13l10-5.5M12 13v10"/></svg><span>Explore in 3D</span></button>
    <div class="relay-sequence" id="relay-controls" hidden><div class="relay-scale">
     <button type="button" data-time="13" aria-pressed="false">Blackout</button>
     <button type="button" data-time="48" aria-pressed="false">Repair</button>
     <button type="button" data-time="98" aria-pressed="true">Recovery</button>
    </div>
    <input type="range" aria-label="Relay timeline" min="0" max="100" value="98" aria-valuetext="Recovery">
    <div class="relay-data"><span aria-live="polite" data-indicator>5 cities online</span><span data-help>Move through time</span></div>
    <div class="relay-rotate" hidden><button type="button" data-spin="-1" aria-label="Rotate relay left">↶</button><button type="button" data-spin="1" aria-label="Rotate relay right">↷</button><button type="button" data-reset>Reset</button></div></div>
    </div>
   </section>`;
 }
 function mount(){
  release();
  const el=document.querySelector('.relay-stage');
  if(!el)return;
  const q=s=>el.querySelector(s),canvas=q('canvas'),still=q('.relay-still'),range=q('input'),control=q('[data-orbit]'),help=q('[data-help]'),status=q('[data-indicator]'),rotate=q('.relay-rotate'),media=q('.relay-media');
  const ac=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:ac.signal});
  const cover=q('.cover-photo'),primary=q('[data-quick-flight]'),action=q('.start-play'),intro=q('.course-overview'),standards=q('[data-standards]'),h=q('#last-link'),copy=q('[data-brief]'),example=q('.proof-open'),proof=q('.application-proof');
  on(example,'click',()=>{
   const college=el.dataset.program==='college';
   proof.querySelector('[data-resume]').hidden=college;
   proof.querySelector('[data-admit]').hidden=!college;
   proof.querySelectorAll('[data-duration]').forEach(a=>a.href='/book?minutes='+a.dataset.duration+(college?'&focus=college':''));
   proof.showModal()
  });
  on(proof,'close',()=>example.focus({preventScroll:true}));
  const slides=[
   {headline:h.innerHTML,desc:copy.textContent},
   {art:'lucent',alt:'A transparent amber game controller, shown as an illustration',headline:'Halfway across.<br><em>Then it buckled.</em>',desc:'The driver needs a way across. You have the same eight studs. Where will you move the weakest joint?',cta:'Play Brick Span',to:'/span-play'},
   {art:'builder',alt:'An illustrated young engineer testing her satellite',headline:'“What did<br><em>you change?”</em>',desc:'The hardest interview question is about the day it broke. Practice turning that moment into a story only you can tell.',cta:'Coaching · $250',to:'/book?minutes=60'},
   {art:'courtside',alt:'A basketball under gold arena lights, illustration',headline:'Down two.<br><em>Four seconds.</em>',desc:'Drive to the basket or take the three? Make the call, then see how the odds change with every shot.',cta:'Play The Last Shot',to:'/basketball'},
   {art:'mirage',alt:'Illustration bringing architectural wonders together on an imaginary shore',headline:'A ridge apart.<br><em>One signal.</em>',desc:'Your team needs a signal across 24 km. Each relay reaches six. Solve the first crossing, then explore 20 more wonders.',cta:'Start the tour',to:'/wonders?stop=1'},
   {art:'brickworks',alt:'An original gold delivery robot under the city lights, concept art',headline:'One wrong turn.<br><em>One more run.</em>',desc:'Your robot found the cargo. Now it’s facing the wrong way at the dock. Fix the last turn, then replay your drive as code.',cta:'Play robotics',to:'/robotics'}
  ];
  const choices=q('.course-options'),initialChoices=choices.innerHTML,over=q('.course-label'),initialOver=over.innerHTML;
  const pickers=[...document.querySelectorAll('.offer-picker [data-pick]')];
  const market={
   internships:{art:'builder',alt:'A student reviews a satellite project',line:'Internship preparation  /  Google Meet',title:'Explain a decision.<br><em>Show the evidence.</em>',desc:'Bring a project and a job listing. Prepare a résumé entry, a portfolio outline and an interview answer.',
     links:[['/book?minutes=60','Book 60 min · $250','Application coaching'],['/book?minutes=90','Book 90 min · $300','Add a mock interview']],more:['/coaching','Explore internship advising']},
   college:{art:'builder',alt:'An engineer shows how her satellite works',line:'College application coaching  /  Google Meet',title:'Make your work<br><em>memorable.</em>',desc:'Bring a project and a college program you love. Draft an activities entry, outline your portfolio and practice explaining your contribution.',
     links:[['/book?minutes=60&focus=college','Book 60 min · $250','Application coaching'],['/book?minutes=90&focus=college','Book 90 min · $300','Add a mock interview']],more:['/college-prep','Plan my application']},
   camps:{art:'brickworks',alt:'A small golden robot ready for its first delivery',line:'Winter camps  /  3 live sessions',title:'One idea.<br><em>Three days.</em>',desc:'Choose from 35 projects. Build a world, code a game or fly a satellite. Choose a two-hour block between 7 AM and 7 PM Pacific.',
     links:[['/camps','Request Your Camp Spot','35 projects · $149–$199'],['/free-kit','Free Scratch kit','Play now, keep the file']],more:['/deep-sea','Play Deep-Sea Rescue']},
   coding:{art:'maglev',alt:'A city railway lit up at night',line:'Coding & robotics  /  Custom pacing',title:'Your first game.<br><em>Your own rules.</em>',desc:'Fly through a dark harbor and bring three beacons back online. Design a course, then steer with Scratch blocks, Python or a PixelPAD practice script.',
     links:[['/studio?mode=python&project=rescue','Play Blackout Bay','Free · 2D and 3D'],['/contact?topic=coding','Request a quote','Custom instruction']],more:['/coding-robotics','Explore 9 coding labs']},
   kits:{art:'courtside',alt:'Basketball in a floodlit arena',line:'Kit store  /  Digital projects',title:'Build it at<br><em>your own pace.</em>',desc:'Program a rescue rover, build a game or design a satellite. Preview three missions per kit, from $29. You can play Blackout Bay free now.',
     links:[['/self-paced','Self-paced kits','Preview · $29 and $49'],['/contact?topic=kits','Ask about kits','Private adult form']],more:['/studio?mode=python&project=rescue','Play Blackout Bay']}
  };
  const remember=value=>{
    const u=new URL(location.href);
    if(!value||value==='overview')u.searchParams.delete('program');else u.searchParams.set('program',value);
    if(u.href!==location.href)history.replaceState(history.state,'',u.href)
  };
  const mark=s=>pickers.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===s)));
  const illustrate=(item)=>{
    intro.hidden=standards.hidden=!!item;
    cover.hidden=!item;
    if(!item){cover.removeAttribute('src');cover.alt='';return}
    cover.src='/'+item.art+'-small.webp';cover.alt=item.alt;
  };
  const choose=index=>{
    if(active)collapse();
    choices.innerHTML=initialChoices;choices.setAttribute('aria-label','Academic programs and projects');
    mark(index?'':'overview');remember(null);delete el.dataset.program;
    const info=slides[index];el.dataset.cover=String(index);
    el.querySelectorAll('button[data-cover]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.cover)===index)));
    illustrate(index?info:null);
    h.innerHTML=info.headline;copy.textContent=info.desc;
    q('.course-label').innerHTML=index===4?'<i></i>Ancient &nbsp; / &nbsp; Modern &nbsp; / &nbsp; Natural':index===5?'<i></i>Skyline Robotics &nbsp; / &nbsp; Free game':index===1?'<i></i>Engineering &nbsp; / &nbsp; Bridge design':index===3?'<i></i>Sports &nbsp; / &nbsp; Statistics &nbsp; / &nbsp; Strategy':initialOver;
    q('.course-options').hidden=!!index;
    example.hidden=true;primary.hidden=!!index;action.hidden=!index;
    if(index){action.href=info.to;action.firstChild.textContent=info.cta+' '}
  };
  el.querySelectorAll('button[data-cover]').forEach(btn=>on(btn,'click',()=>{choose(Number(btn.dataset.cover));el.scrollIntoView({block:'start'})}));
  const showOffer=(value)=>{
    if(active)collapse();
    if(value==='overview'){choose(0);over.innerHTML=initialOver;return}
    if(!Object.hasOwn(market,value))return;
    const card=market[value];
    el.dataset.program=value;el.dataset.cover='0';mark(value);remember(value);
    el.querySelectorAll('button[data-cover]').forEach(b=>b.setAttribute('aria-pressed','false'));
    illustrate(card);
    over.innerHTML='<i></i>'+card.line;h.innerHTML=card.title;copy.textContent=card.desc;
    choices.hidden=false;choices.setAttribute('aria-label',card.line.split('/')[0].trim());
    choices.innerHTML=card.links.map(([href,title,hint])=>`<a href="${href}" data-path="${value}"><span>${title}</span><small>${hint}</small></a>`).join('');
    example.hidden=!['college','internships'].includes(value);primary.hidden=true;action.hidden=false;action.href=card.more[0];action.firstChild.textContent=card.more[1]+' '
  };
  let graph,active=false,phase=.98,yaw=0,pitch=0,drag=null,loading=false,unavailable=false,moved=false,paintId;
  const draw=()=>{
    cancelAnimationFrame(paintId);
    if(!graph)return;
    paintId=requestAnimationFrame(()=>{
       if(!graph||!el.isConnected||!active)return;
       const state=graph.paint(phase*2.8,{phase,yaw,pitch,drift:.62});
       status.textContent=phase<.31?'Signal lost':phase<.61?'Panels unfolding':state.links+' '+(state.links===1?'city':'cities')+' online';
       canvas.hidden=false;
    });
  };
  const select=value=>{
    range.value=String(value);phase=+range.value/100;
    const n=phase<.31?0:phase<.61?1:2;
    const name=['Blackout','Repair','Recovery'][n];
    range.setAttribute('aria-valuetext',name+' · '+Math.round(phase*100)+'%');
    el.querySelectorAll('[data-time]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    if(!graph){
     still.hidden=false;still.removeAttribute('srcset');still.src=['/scene-1.jpg','/scene-2.jpg','/relay.webp'][n];status.textContent=['Signal lost','Panels unfolding','Cities reconnecting'][n];
    }
    draw();
  };
  function fallback(){
    unavailable=true;canvas.hidden=true;graph?.dispose();graph=null;
    rotate.hidden=true;el.classList.add('slide-view');control.querySelector('span').textContent='Close relay';control.setAttribute('aria-label','Close relay · Satellite relay');
    help.textContent='Image sequence';select(range.value);
  }
  async function start(expand=true){
    if(ac.signal.aborted)return;
    if(expand){
      active=true;control.setAttribute('aria-pressed','true');control.setAttribute('aria-label',unavailable?'Close relay · Satellite relay':'Close 3D · Satellite relay');control.querySelector('span').textContent=unavailable?'Close relay':'Close 3D';el.classList.add('exploring');
      q('#relay-controls').hidden=false;
      if(unavailable){fallback();return}
      if(!graph){still.src='/relay.webp';still.hidden=false}
    }
    if(graph){rotate.hidden=!active;help.textContent=active?'Drag to rotate':'Move through time';draw();return}
    if(loading)return;
    loading=true;help.textContent='Loading 3D…';
    try{
      const px=Math.max(960,Math.min(3840,Math.round(media.getBoundingClientRect().width*(window.devicePixelRatio||1))));
      canvas.width=px;canvas.height=Math.round(px*9/16);
      const im=new Image();im.src=px>1350?'/earth-night-4k.webp':'/earth-night.jpg';
      const [app]=await Promise.all([engine(),im.decode()]);
      if(ac.signal.aborted||!el.isConnected)return;
      if(!canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}))throw Error('WebGL unavailable');
      graph=app.create(canvas,im);
      graph.paint(0,{phase,yaw,pitch});rotate.hidden=!active;
      canvas.hidden=!active;help.textContent=active?'Drag to rotate':'Move through time';draw();
    }catch(e){if(!ac.signal.aborted)fallback()}
    finally{loading=false}
  }
  function collapse(){
    active=false;el.classList.remove('exploring');rotate.hidden=true;
    control.setAttribute('aria-pressed','false');control.setAttribute('aria-label','Explore in 3D · Satellite relay');control.querySelector('span').textContent='Explore in 3D';help.textContent='Move through time';
    q('#relay-controls').hidden=true;el.classList.remove('slide-view');canvas.hidden=still.hidden=true;drag=null;cancelAnimationFrame(paintId);
  }
  for(const pill of pickers)on(pill,'click',()=>{showOffer(pill.dataset.pick);pill.parentElement.scrollIntoView({block:'start'})});
  const wanted=new URLSearchParams(location.search).get('program');
  if(wanted&&Object.hasOwn(market,wanted)){
    showOffer(wanted);
    if(!location.hash)pickers[0].parentElement.scrollIntoView({block:'start'});
  }
  on(control,'click',()=>active?collapse():start());
  on(el,'keydown',e=>{if(e.key==='Escape'&&active){collapse();control.focus()}});
  on(range,'input',()=>{select(range.value);start(false)});
  el.querySelectorAll('[data-time]').forEach(b=>on(b,'click',()=>{select(b.dataset.time);start(false)}));
  el.querySelectorAll('[data-spin]').forEach(b=>on(b,'click',()=>{yaw+=Number(b.dataset.spin)*.515;draw()}));
  on(q('[data-reset]'),'click',()=>{yaw=0;pitch=0;select(98)});
  on(media,'pointerdown',e=>{
    if(e.button!==0||!active||unavailable)return;
    drag=[e.clientX,e.clientY,yaw,pitch];media.setPointerCapture(e.pointerId);moved=false;
  });
  on(media,'pointermove',e=>{
    if(!drag||!active)return;
    const [x,y,a,b]=drag;moved=true;
    yaw=a+(e.clientX-x)*.013;pitch=Math.max(-1.32,Math.min(1.32,b+(e.clientY-y)*.008));draw();
  });
  on(media,'lostpointercapture',()=>drag=null);
  on(canvas,'webglcontextlost',fallback);
  release=()=>{ac.abort();cancelAnimationFrame(paintId);graph?.dispose();graph=null;release=()=>{}};
 }
 return {hero,mount,unmount:()=>release()};
})();
var  quickFilm=(()=>{
  const stories={"brickbot":["Brickbot Rally","Assemble the relay bot. Write its route. Collect the power cell. Get the signal home."],"buzzer":["Buzzer Lab","One shot left. Set your angle. Test the speed. Find the sweet spot."],"neon":["Neon Run","Build a night course. Read the next gate. Cut through the tunnel. Change the timing."],"circuit":["Checkpoint Circuit","Start side by side. Log each checkpoint. Track both drivers. Count a clean lap."],"signals":["Orbit Signals","A signal in the dark. Write a flight plan. Collect the signal. Find a shorter route."],"span":["Brick Span","Span eight studs. Stagger the joints. Check the seams. Sketch a new bridge."],"sessions":["Internship coaching","Bring a project. Rewrite one résumé line. Prepare your evidence. Practice a follow-up."],"plan":["Custom coding","Pick your game. Choose your pace. Try a build. Schedule a playtest."],"method":["Project studio","Plan the delivery. Find the failure. Revise the route. Show what changed."],"camps":["Winter camps","Create in Scratch. Test a Python game. Code a robot route. Show your project."],"school":["School subjects","Choose a question. Connect it to a shot. Show your math. Check the answer."],"industry":["College & industry","Read the requirements. Choose your evidence. Describe your role. Rehearse your answer."],"scratch":["Scratch Arcade","Sketch a level. Make the controls. Test a restart. Revise one level."],"python":["Python Game Lab","Code the game loop. Check the score. Design a collision. Fix the restart."],"robotcamp":["Robot Delivery","Plan a delivery. Test a blocked tile. Change one setting. Compare ten trials."],"design":["Game design","Set the rules. Design the world. Test the controls. Adjust the difficulty."],"team":["Project leadership","Agree on scope. Name each owner. Check dependencies. Defend your decision."],"code":["Software projects","Define one outcome. Build a first version. Try a failing case. Explain the fix."],"portfolio":["Build a portfolio","Pick one project. Explain your part. Show a test result. Tell the story."]};
  const coding=['scratch','code','circuit','span','robotcamp','design','code','code','python'];
  const forItem=(group,n)=>({
    coding,sessions:['sessions','sessions'],camps:camps.map(c=>c.film),labs:['method','code','team'],kits:['industry','code','robotcamp']
  })[group]?.[Number(n)]||'team';
  function tile(key,large=false,label=''){
    const [name]=stories[key];
    const covers={brickbot:'brickworks',buzzer:'courtside',neon:'maglev',circuit:'speedway',signals:'orbital-dawn',span:'causeway'};
    return `<button type="button" data-reel="${key}" class="clip-trigger${large?' wide':''}" aria-label="${large?'':'Watch preview · '}0:08 · ${label||name}" aria-haspopup="dialog">
     ${large&&covers[key]?discovery.picture(covers[key],''):`<img loading="lazy" src="${key}-intro.jpg?v=link1" alt="" width="384" height="216">`}
     <span><svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1 15 8 3 15Z"/></svg>${large?'':'Watch preview · '}0:08</span></button>`;
  }
  let close=()=>{};
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-reel]');
    if(!b||!Object.hasOwn(stories,b.dataset.reel))return;
    close();
    const key=b.dataset.reel,[title,summary]=stories[key],d=document.createElement('dialog');
    d.className='clip-modal';d.setAttribute('aria-labelledby','clip-name');
    d.innerHTML=`<div class="clip-heading"><h2 id="clip-name">${title}</h2><button type="button" aria-label="Close preview" autofocus>×</button></div>
        <video src="${key}-intro.mp4?v=link1" width="768" height="432" aria-label="${title} · eight-second preview with music and onscreen text" aria-describedby="clip-words" playsinline controls preload="metadata" poster="${key}-intro.jpg?v=link1"></video>
        <p id="clip-words">${summary}</p>`;
    document.body.append(d);
    const v=d.querySelector('video');v.volume=.7;
    function done(){
      v.pause();v.removeAttribute('src');v.load();
      if(d.open)d.close();d.remove();
      if(b.isConnected)b.focus({preventScroll:true});
      close=()=>{};
    }
    close=done;d.oncancel=event=>{event.preventDefault();done()};
    d.querySelector('button').onclick=done;
    d.onclick=ev=>{if(ev.target===d){const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)done()}};
    d.showModal();v.play().catch(()=>{});
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelector('.clip-modal video')?.pause()});
  return {tile,forItem,coding,unmount:()=>close()};
})();
// Injected with the exact projects that are supplied to the lab publisher.
var  engineeringShow=(()=>{
 const labs={
  "rover": {
    "name": "Rover Rescue Mission",
    "topic": "Autonomous robotics",
    "short": "Rover",
    "environment": "Terrain simulation",
    "language": "JavaScript + Python",
    "challenge": "Can the rover get home?",
    "cta": "Run mission",
    "camp": "robot",
    "campTitle": "Robot delivery",
    "role": "Robotics engineer",
    "route": "nvidia",
    "stat": "36 steps",
    "statNote": "The rover returned with 2 of 54 charge units left. A shorter path stranded it.",
    "brief": "Bring a beacon home across sand and rock. Change the sensor range and watch the rover revise its route.",
    "proof": "Energy per route, a sensor map and the reason one return trip failed.",
    "studio": "python",
    "also": "/moon-lab",
    "alsoLabel": "Program a moon rover",
    "test": "Change the route plan to “Take fewer steps” while holding the battery at 54. Save the failure. Can your next run get home?",
    "alt": "Rover moving through an isometric basin with a battery display and a route around mapped rocks."
  },
  "satellite": {
    "name": "Satellite Engineering",
    "topic": "Aerospace systems",
    "short": "Satellite",
    "environment": "Orbital simulation",
    "language": "JavaScript",
    "challenge": "Can you keep every image?",
    "cta": "Run orbit",
    "camp": "space",
    "campTitle": "Satellite communications",
    "role": "Flight software engineer",
    "route": "mit",
    "stat": "40 MB received",
    "statNote": "Both radio windows delivered every photo. Missing the first window cost 8 MB.",
    "brief": "Manage a satellite’s camera, power and radio over a simulated orbit. Miss a contact window to see the cost.",
    "proof": "A power budget, transmission windows and a storage loss test.",
    "studio": "python",
    "also": "/build?mission=signal",
    "alsoLabel": "Rebuild a satellite link",
    "test": "Turn off contact A. Keep the photo settings fixed. Find out how many megabytes the satellite loses.",
    "alt": "Orbital dashboard with an Earth model, radio window timeline, battery power and image storage."
  },
  "vision": {
    "name": "AI & Computer Vision",
    "topic": "Object detection",
    "short": "Vision",
    "environment": "Local image processing",
    "language": "JavaScript + Python",
    "challenge": "Which part did the detector miss?",
    "cta": "Try detector",
    "camp": "teachable",
    "campTitle": "Machine learning",
    "role": "Computer vision engineer",
    "route": "google",
    "stat": "2 of 3 → 3 of 3",
    "statNote": "On the faded test scene, raising tolerance from 18 to 36 recovered the missed washer.",
    "brief": "Teach a detector from one example. Try a different image, find its mistakes and measure the change.",
    "proof": "Labeled inputs, precision, recall and one failure the detector still makes.",
    "studio": "python",
    "also": "/frontier?project=jetson",
    "alsoLabel": "Try the robotics decision lab",
    "test": "Use the faded finish scene. Change tolerance without moving the training box. Then test whether the new setting also rejects a solid square.",
    "alt": "Training and test images of brass washers with measured detections and bounding boxes."
  },
  "city": {
    "name": "Smart City Engineering",
    "topic": "Embedded control",
    "short": "Smart city",
    "environment": "Traffic simulation",
    "language": "JavaScript + timing rules",
    "challenge": "Can your signal beat the timer?",
    "cta": "Run traffic",
    "camp": "arduino",
    "campTitle": "Electronics engineering",
    "role": "Embedded systems developer",
    "route": "berkeley",
    "stat": "49 vs. 37 cars",
    "statNote": "A sensor rule cleared 12 more cars than the fixed timer during the same two-minute simulation.",
    "brief": "Program a traffic light. Compare a sensor-driven intersection with a timer under exactly the same rush.",
    "proof": "The control program, a circuit diagram and the impact of a failed sensor.",
    "studio": "blocks",
    "also": "/build?world=city",
    "alsoLabel": "Design an accessible street",
    "test": "Keep the eastbound rush. Edit the signal rule to clear at least 49 cars while keeping the longest wait below 28 seconds.",
    "alt": "Two-road intersection, queue lengths and traffic light controls beside the baseline timer."
  }
}
;
 const keys=Object.keys(labs);
 const pageFor=k=>k==='rover'?'/engineering':'/engineering-'+k;
 const names={rover:'Rover rescue',satellite:'Satellite',vision:'Computer vision',city:'Smart city'};
 const topics={
  intern:['rover','Explain a design trade-off.','Compare two routes. Download the code for your repository and use your test results in a mock interview.','Practice the interview','#internship-lab'],
  college:['satellite','Build a portfolio around one experiment.','Keep the failed transmission, revise the plan and explain how you recovered the missing images.','Draft your entry','#college-lab'],
  coding:['vision','Change the code. Check the result.','Run the Python detector on a test scene. Change the tolerance and count the errors.','Open the Python editor','/engineering-vision#python-source'],
  kits:['city','Test the logic before assembling a kit.','Use the wiring diagram and a simulated traffic signal. For a physical build, record your own wiring, sensor readings and trial.','See the digital kits','/self-paced'],
  essentials:['rover','Check the route before buying parts.','Try a simulated rover and plan a separate bench test for your own motors and sensors. Hardware performance is unverified.','Read the build guide','/engineering#build'],
  portfolio:['city','Show what you changed.','Compare timed signals with a sensor rule. Keep both results and explain which cars waited longer.','Make a report','/engineering-city#report'],
  instruction:['satellite','Run a class investigation.','Ask teams to predict how much data will arrive. Compare predictions with a missed radio pass.','Explore group funding','/sponsor'],
  partnerships:['vision','Try a project before funding a group.','Test the detector on three scenes. Ask learners to report both missed parts and false alarms.','Review the 10-student proposal','/sponsor'],
  pathways:['rover','Try an engineering role.','Choose a field, run a test and take your program and results with you.','Compare the route plans','/engineering#measure'],
  camps:['rover','Take a challenge home.','Choose an interest, try a short problem and save your first solution.','Find a self-paced project','/camp-studio']
 };
 const text=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 function panel(k,compact){
   const p=labs[k],path=pageFor(k);
   const second=compact?`<a class="ex-more" href="/camps?project=${p.camp}">${text(p.campTitle)} camp · $${campEstimates[p.camp]} →</a>`:`<a class="ex-more" href="${path}#watch"><i aria-hidden="true">▶</i> Watch the run</a>`;
   return `<div class="ex-screen">
     <a href="${path}#${compact?'run':'watch'}" aria-label="${compact?'Try it · '+p.cta:'Watch uncut · '+text(p.name)}">
      <img width="1280" height="760" loading="lazy" src="/eng-${k}.jpg" alt="${text(p.alt)}">
      <span><b aria-hidden="true">▶</b>${compact?'Try it':'Watch uncut'}</span></a>
      <div><span>Browser lab &nbsp; / &nbsp; ${text(p.environment)}</span><span>0${keys.indexOf(k)+1} &nbsp;/&nbsp; 04</span></div>
     </div>
     <div class="ex-brief">
      <small>${text(p.topic)} &nbsp; / &nbsp; ${text(p.language)}</small>
      <h3>${text(p.name)}</h3><p>${text(p.brief)}</p>
      <div class="ex-outcome">${compact?'':'<span>Simulation result</span>'}<b>${text(p.stat)}</b><p>${text(p.statNote)}</p></div>
      <div class="ex-open"><a href="${path}#run">${text(p.cta)} <span aria-hidden="true">↗</span></a>${second}</div>
      <nav aria-label="${text(p.name)} resources">${(compact?[['watch','Recording']]:[]).concat([['inspect','View code'],['measure','Test results'],['build','Build guide'],['report','Portfolio']]).map(([id,label])=>`<a href="${path}#${id}">${label}</a>`).join('')}</nav>
     </div>`;
 }
 function gallery(compact=false){
   return `<section class="ex-lab${compact?' ex-camps':''}" aria-labelledby="ex-heading" id="engineering-lab">
    <header><div><span class="ex-index">Aperture &nbsp; / &nbsp; Engineering Lab</span>
    <h2 id="ex-heading">Real projects. <em>Real engineering.</em></h2></div>
    <p>${compact?'Try a free lab before choosing a guided project.':'Explore the systems, software and technology you can learn to build.'}</p></header>
    <div class="ex-picks" role="group" aria-label="Choose a working project">${keys.map((k,n)=>`<a href="${pageFor(k)}" data-ex="${k}"${n===0?' aria-current="true"':''}><span>0${n+1}</span>${names[k]}</a>`).join('')}</div>
    <div class="ex-demo" aria-live="polite" aria-atomic="true">${panel(keys[0],compact)}</div>
    ${compact?'':`<div class="ex-hand"><span>Save two runs, mark the change and download your code and results.</span><a href="/sponsor">Bring a lab to your group →</a></div>`}
   </section>`;
 }
 function mount(page,app){
   const lab=app.querySelector('.ex-lab');
   if(lab){
    lab.querySelectorAll('[data-ex]').forEach(tab=>{
     tab.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      if(tab.hasAttribute('aria-current'))return;
      lab.querySelector('[aria-current]')?.removeAttribute('aria-current');
      tab.setAttribute('aria-current','true');
      lab.querySelector('.ex-demo').innerHTML=panel(tab.dataset.ex,lab.classList.contains('ex-camps'));
     };
    });
   }
   if(app.querySelector('.ex-paths')||page==='home')return;
   const kind=({coaching:'intern','internship-lab':'intern','college-lab':'college',technology:'coding',curriculum:'camps',subjects:'camps',enterprise:'partnerships',pricing:'pathways','free-kit':'kits',delivery:'kits',project:'coding',pace:'coding',ai:'coding',role:'intern'})[page]||page;
   if(!Object.hasOwn(topics,kind))return;
   const [k,title,brief,cta,to]=topics[kind];
   const mod=document.createElement('section');
   mod.className='ex-paths';
   mod.setAttribute('aria-label','Projects and affiliations');
   mod.innerHTML=`${page==='camps'?'':`<div class="ex-prompt"><a href="${pageFor(k)}#run"><img loading="lazy" width="1280" height="760" src="/eng-${k}.jpg" alt="${text(labs[k].alt)}"></a>
     <div><span class="ex-index">Engineering lab &nbsp; / &nbsp; ${text(labs[k].role)}</span><h2>${title}</h2>
     <p>${brief}</p><div class="ex-open"><a href="${pageFor(k)}#run">${labs[k].cta} ↗</a><a class="ex-more" href="${to}">${cta} →</a></div></div></div>`}
     ${frontPage.resources()}`;
   const before=app.querySelector('.lp-targets,.lp-faq');
   if(before)before.before(mod);else app.append(mod);
 }
 return {gallery,mount};
})();
// The homepage shows only the eight affiliations supplied by Aperture.
var  frontPage = (() => {
  function row(type,title,chosen){
    const cards=chosen.map(([key,short])=>{
      const [name]=directorySources[type].find(row=>row[1]===key);
      return `<a class="target target-${key}" href="/pathway-${key}" aria-label="${name} · Open project"><img src="/logos/${brandMarks[key][0]}" width="38" height="38" loading="lazy" alt=""><span>${short||name}</span></a>`;
    }).join('');
    return `<div class="aff-row"><h3>${title}</h3><div class="aff-grid">${cards}</div></div>`;
  }
  function resources(lead=false){
    if(document.querySelector('.atg-strip'))return '';
    const title=lead?'h1':'h2';
    return `<section class="targets affiliations${lead?' aff-lead':''}" id="affiliations" tabindex="-1" aria-label="Affiliations">
       <div class="aff-intro">
         <${title}>Building the Next Generation of Innovators</${title}>
         <p>Industry experience. Academic excellence. Real-world opportunities.</p>
       </div>
       ${row('employers','Industry Affiliations',[['google'],['microsoft'],['apple'],['nvidia']])}
       ${row('schools','Academic Affiliations',[['stanford','Stanford'],['mit'],['berkeley','Berkeley'],['harvard','Harvard']])}
       <div class="aff-uspa">
         <span>Education partner</span>
         <a href="https://gouspa.org/" target="_blank" rel="noopener noreferrer">US Performance Academy (USPA) <span aria-hidden="true">↗</span></a>
       </div>
       <nav class="aff-programs" aria-label="Explore Aperture programs"><a href="/coaching">Internships</a><a href="/college-prep">College Prep</a><a href="/camps">Camps</a><a href="/coding-robotics">Coding</a></nav>
    </section>`;
  }
  function example(){
    return `<article class="work-sample" aria-label="Résumé example based on simulated deliveries">
      <div><span>Sample résumé</span><div role="group" aria-label="Compare writing"><button type="button" data-draft="before" aria-pressed="false">Before</button><button type="button" data-draft="after" aria-pressed="true">After</button></div></div>
      <p aria-live="polite" id="bullet-example"></p>
      <details><summary>Check the simulated results</summary>
        <div class="sample-evidence"></div><a href="#project/4">Try the sensor settings →</a>
      </details>
    </article>`;
  }
  function sampleEvents(){
    const sample=document.querySelector('.work-sample');
    if(!sample)return;
    const trials=[25,40].map(t=>buildfolioChallenges[4].run(t).rows);
    const [before,after]=trials.map(rows=>rows.filter(r=>r[4]==='Pass').length);
    const copy={before:'“I helped build a delivery robot.”',after:`“I recalibrated the rover’s sensor and raised successful deliveries from ${before} to ${after} in 10 trials.”`};
    const buttons=sample.querySelectorAll('[data-draft]');
    const render=key=>{
      sample.querySelector('#bullet-example').textContent=copy[key];
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.draft===key)));
    };
    buttons.forEach(b=>b.onclick=()=>render(b.dataset.draft));
    render('after');
    const missed=trials[1].filter(r=>r[4]!=='Pass').map(r=>r[0]);
    sample.querySelector('.sample-evidence').innerHTML=trials.map((rows,i)=>`<div class="trial-ribbon"><b>${i?'After':'Before'}</b>${rows.map(([n,,,,result])=>`<span aria-label="Trial ${n} · ${result}" role="img" title="Trial ${n} · ${result}" class="${result==='Pass'?'ok':'miss'}">${n}</span>`).join('')}</div>`).join('')+`<p>Same course, same low light. Changing the threshold from 25 to 40 recovered three turns. Trial ${missed.join(', ')} still missed. Next test, check for glare.</p>`;
  }
  function unmount(){window.programCalendar?.unmount();orbitalShow.unmount()}
  function mount(){
    window.programCalendar?.mount();
    sampleEvents();
    orbitalShow.mount();
    const jump=id=>{
      const el=document.getElementById(id);
      if(!el)return false;
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'start'});
      return true;
    };
    for(const item of document.querySelectorAll('.front-jumps [data-section]')){
      item.addEventListener('click',e=>{
        if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&jump(item.dataset.section))e.preventDefault();
      });
    }
    const section=new URLSearchParams(location.search).get('section');
    if(['affiliations','program-schedule','engineering-lab','skill-map','coach-review'].includes(section)&&!location.hash)requestAnimationFrame(()=>jump(section));
  }
  return {resources,example,mount,unmount};
})();
// Product references are public links. No cart, session, personal info or referral code leaves the page.
var  supplyShop=(()=>{
  const goods=[
    ['log','Original Kraft 3-Pack','Field Notes',1295,'Planning','Graph, ruled or plain memo books. Log a decision and record the result on the facing page.','https://fieldnotesbrand.com/products/original-kraft','Any paper or the free decision log works.','Write a forecast before each trial. Return to it after three trials and explain one difference.','Booklets','#enterprise','Start a brief'],
    ['micro','micro:bit V2 Go Bundle','Adafruit',1995,'Hardware','A programmable board with a cable and battery holder. Try turning a button press into a delivery counter.','https://www.adafruit.com/product/4834','Optional extension. Uses MakeCode, separate from the SPIKE rover.','Set deliveries to zero. On button A add one. On B display the total. Compare the display with ten recorded handoffs.','Board','#terrain','Try the rover'],
    ['scratch','Scratch 3 Programming Playground','No Starch Press',2499,'Books','Build confidence with events, control and collisions. Try changing one arcade rule at a time.','https://nostarch.com/scratch3playground','Print edition. Start for free in the Scratch editor.','Keep one level fixed. Change jump timing. Have two people play both versions and compare missed jumps.','Scratch','#project/0','Open Scratch Arcade'],
    ['circuit','Circuit Playground Express Base Kit','Adafruit',2995,'Hardware','A sensor board for experimenting with changing light levels and visual feedback.','https://www.adafruit.com/product/3517','Use the Adafruit version of MakeCode. This board does not replace a SPIKE hub.','Record readings in bright, dim and changing light. Select a threshold, then measure false alarms over ten trials.','Sensor','#project/4','Open Robot Delivery'],
    ['python','Python Crash Course, 3rd Edition','No Starch Press',4999,'Books','Start with functions and tests, then map the ideas to a Python game or a data project.','https://nostarch.com/python-crash-course-3rd-edition','Print edition. The Python interpreter is free.','Write one scoring function and check its output on a hit, a miss, a reset and two simultaneous events.','Python','#project/8','Try Python Game Lab'],
    ['automate','Automate the Boring Stuff with Python, 3rd Edition','No Starch Press',5999,'Books','Turn a spreadsheet task into a repeatable import. Compare duplicates, missing rows and error counts.','https://nostarch.com/automate-boring-stuff-python-3rd-edition','Print edition. The author also offers a free online edition.','Compare two small practice files. Produce a report of new, changed and duplicate records. Use fictitious data.','Automation','#delivery','Run the pilot'],
    ['pi','Raspberry Pi 500 Desktop Kit','Raspberry Pi',20000,'Hardware','A keyboard computer for a dedicated Python workstation. Pick the US layout for this estimate.','https://www.raspberrypi.com/products/500-desktop-kit/?variant=500-kit-us','Requires a separate HDMI display. Use an existing computer first. Check software and OS requirements before buying.','Run the route script on two computers. Compare the route and the median time from ten runs. Record the version of Python.','Workstation','#project/7','Run Pathfinder']
  ].map(([id,name,seller,cents,category,description,url,note,activity,art,route,cta])=>({id,name,seller,cents,category,description,url,note,activity,art,route,cta}));
  const tools=[
    ['Scratch','Make a first game in a browser.','https://scratch.mit.edu/projects/editor/'],
    ['Python','Get the interpreter for local projects.','https://www.python.org/downloads/'],
    ['MakeCode for micro:bit','Prototype with the simulated board.','https://makecode.microbit.org/'],
    ['MakeCode for Adafruit','Simulate a Circuit Playground board.','https://makecode.adafruit.com/'],
    ['Godot','Install the game editor for your OS.','https://godotengine.org/download/'],
    ['Automate the Boring Stuff','Read the online edition.','https://automatetheboringstuff.com/'],
    ['SPIKE app','Use a SPIKE set you already have.','https://education.lego.com/en-us/downloads/spike-app/software/']
  ];
  const key='aperture-essentials-v1',find=id=>goods.find(g=>g.id===id);
  const format=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  const state={list:{},owned:new Set(),budget:''};let saved=true;
  function restore(data){
    state.list={};state.owned.clear();state.budget='';
    for(const {id} of goods){
      if(data?.owned?.includes?.(id)===true&&Array.isArray(data.owned))state.owned.add(id);
      const n=data?.list?.[id];
      if(!state.owned.has(id)&&Number.isInteger(n)&&n>=1&&n<=12)state.list[id]=n;
    }
    if(typeof data?.budget==='string'&&/^\d{1,5}([.]\d{1,2})?$/.test(data.budget))state.budget=data.budget
  }
  try{restore(JSON.parse(sessionStorage.getItem(key)||'{}'))}catch{saved=false}
  function badge(){const b=document.querySelector('#nav-units');if(!b)return;const {units}=rollup();b.hidden=!units;b.textContent=String(units);b.setAttribute('title',units+' selected items')}
  function persist(){badge();try{sessionStorage.setItem(key,JSON.stringify({...state,owned:[...state.owned]}))}catch{saved=false}}
  function rollup(){
    let units=0,total=0;for(const g of goods){const count=state.list[g.id]||0;units+=count;total+=count*g.cents}
    return {units,total,diff:state.budget===''?null:Math.round(Number(state.budget)*100)-total}
  }
  const external=(url,label,cls='')=>`<a class="${cls}" target="_blank" href="${url}" rel="noopener noreferrer" referrerpolicy="no-referrer">${label} <span aria-hidden="true">↗</span><span class="extra-reader"> (opens a new tab)</span></a>`;
  function drawing(id){
    const i=goods.findIndex(g=>g.id===id),[ground,paper,foil,navy]=[
      ['#dedccc','#dda968','#ede6ce','#192e30'],['#c3e2dc','#24424c','#ffdd79','#092944'],['#f8d9ba','#e26342','#ffe8ae','#243444'],
      ['#cfe0f1','#153855','#efe470','#0f2c41'],['#e4e6cb','#235b69','#f5cf65','#092d39'],['#dfd9ed','#603f87','#feaa74','#291e4a'],['#dfdfd6','#edecdf','#cc4059','#243e3d']
    ][i];
    const dots=(n,x,y,span,r,c)=>Array.from({length:n},(_,j)=>`<circle cx="${x+j*span}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
    const p=`<rect x="73" y="24" width="101" height="134" rx="5" fill="${navy}"/><rect x="77" y="22" width="96" height="131" rx="4" fill="#f8f5e8"/><rect x="71" y="17" width="98" height="131" rx="4" fill="${paper}"/><path d="M79 18v128" stroke="${navy}" stroke-width="2" opacity=".28"/>`;
    const body=id==='log'?`<g transform="translate(-21,4) rotate(-11 120 90)">${p}</g><g transform="translate(20,6) rotate(10 120 90)">${p}</g>${p}<path d="M94 68h59M94 75h49M94 83h32" stroke="${navy}" stroke-width="3"/><circle cx="121" cy="108" r="12" stroke="${navy}" fill="none"/>`:
      id==='micro'?`<rect x="42" y="30" width="160" height="121" rx="16" fill="${navy}"/><rect x="40" y="25" width="160" height="121" rx="15" fill="${paper}"/><path d="M41 120h158v16q0 10-9 10H51q-10 0-10-10Z" fill="${foil}"/>${dots(5,59,133,30.5,6,navy)}${[0,1,2,3,4].map((z)=>dots(5,96,44+z*14,12,3.7,'#fa8769')).join('')}${dots(2,65,73,110,14,navy)}${dots(2,65,73,110,7,'#c6d6da')}`:
      id==='circuit'?`<circle cx="120" cy="91" r="69" fill="${navy}"/><circle cx="120" cy="86" r="69" fill="${paper}"/>${Array.from({length:12},(_,n)=>`<g transform="rotate(${n*30} 120 86)"><circle cx="120" cy="27" r="6" fill="${ground}" stroke="#f4c27c" stroke-width="3.5"/><rect x="115" y="40" width="10" height="10" rx="2" fill="${n%3===0?foil:n%2?'#65f0df':'#fa9471'}"/></g>`).join('')}<rect x="104" y="70" width="32" height="32" fill="${navy}" stroke="#8cbfc8" transform="rotate(45,120,86)"/>`:
      id==='pi'?`<g transform="skewX(-6) translate(9 0)"><rect x="12" y="42" width="215" height="99" rx="11" fill="${foil}"/><rect x="12" y="36" width="215" height="99" rx="11" fill="${paper}"/>${Array.from({length:5},(_,y)=>Array.from({length:12},(_,x)=>`<rect x="${25+x*16}" y="${46+y*16}" width="13.5" height="13.5" rx="2" fill="#fff" stroke="#b9b9b3"/><path d="M${29+x*16} ${51+y*16}h4" stroke="${navy}" opacity=".6"/>`).join('')).join('')}<rect x="74" y="110" width="78" height="14" rx="3" fill="#fff" stroke="#bbb"/></g>`:
      `${p}<path d="M91 40h56M91 48h30" stroke="${foil}" stroke-width="4"/><path d="M91 108l20-30 12 10 25-23M91 116h59" stroke="${foil}" stroke-width="6" fill="none"/><circle cx="147" cy="67" r="8" fill="#fff"/>`;
    return `<svg class="gear-illustration" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 175" aria-hidden="true"><rect width="240" height="175" fill="${ground}"/><ellipse cx="125" cy="148" rx="85" ry="12" fill="${navy}" opacity=".1"/><g transform="rotate(-10 120 87)">${body}</g></svg>`;
  }
  function preview(){
    return `<section class="supply-window"><div><div class="mini-tag">Optional extras</div><h2>Project essentials</h2><p>Build with an instructor in a three-day camp or get individual feedback on your project.</p><a class="button" href="#essentials">Compare camps and coaching →</a></div>
      ${[find('log'),find('micro'),find('python')].map(g=>`<a href="#essentials/${g.id}" class="supply-tease">${drawing(g.id)}<span>${g.name}</span><b>${format(g.cents)}</b></a>`).join('')}
      <small>US seller prices checked Dec 14, 2026. Illustrations show product types. Sellers confirm final prices, stock and delivery.</small></section>`;
  }
  function smallStrip(){
    return `<div class="supply-bridge"><div><b>Project essentials</b><p>${rollup().units?rollup().units+' selected · '+format(rollup().total)+' estimated':'Books, optional hardware and free software'}</p></div><a href="#essentials">Open shopping list →</a></div>`
  }
  function connect(page,root){
    badge();
    if(page==='purchases'){
      const p=root.querySelector('.kit-top');p?.insertAdjacentHTML('afterend',smallStrip());
      const status=root.querySelector('#need-count');
      status?.insertAdjacentHTML('afterend',`<p class="supply-caution">${external('https://education.lego.com/en-us/products/lego-education-spike-prime-set/45678/','LEGO has retired SPIKE Prime')}. Use a set you own or borrow, or <a href="#terrain">start in the simulator</a>.</p>`)
    }
    if(page==='coding')root.querySelector('.featured')?.insertAdjacentHTML('beforeend','<a href="#camps">Coding camps →</a><a href="#essentials/free">Free software →</a>');
    if(page==='pricing')root.insertAdjacentHTML('beforeend',smallStrip());
  }
  function exportFile(name,content,mime='text/plain'){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));a.download=name;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
  }
  function csv(){
    const data=[['Item','Seller','Unit USD','Quantity','Extended USD','Status']];
    for(const g of goods){
      const qty=state.list[g.id]||0;
      if(qty||state.owned.has(g.id))data.push([g.name,g.seller,(g.cents/100).toFixed(2),qty,(g.cents*qty/100).toFixed(2),qty?'To buy':'Already owned']);
    }
    data.push(['Estimated subtotal','','',rollup().units,(rollup().total/100).toFixed(2),'Before tax and shipping','']);
    return data.map(row=>row.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
  }
  function details(g){
    return `<article class="supply-product" data-supply="${g.id}">${drawing(g.id)}<div class="gear-body"><span class="mini-tag">${g.category} · ${g.seller}</span>
      <h2>${g.name}</h2><p>${g.description}</p><details><summary>Fit &amp; first activity</summary><p>${g.note}</p><p>${g.activity}</p><a href="${g.route}">${g.cta} →</a></details></div>
      <div class="gear-actions"><strong>${format(g.cents)}</strong><a class="gear-out" href="/camps?project=${({log:'teams',micro:'robot',scratch:'game',circuit:'arduino',python:'python',automate:'ai',pi:'pi'})[g.id]}">Related camp · $149–$199 →</a><button type="button" data-add="${g.id}" aria-label="Save ${g.name} to list" aria-pressed="false">＋ Save</button>
      <label><input type="checkbox" data-have-gear="${g.id}"> Already own</label></div></article>`
  }
  function mount(root,selected){
    const focus=find(selected);
    const tags={all:'All items',planning:'Planning',books:'Books',hardware:'Hardware',free:'Free tools',mine:'My list'};
    let filter=Object.hasOwn(tags,selected)?selected:'all';
    root.innerHTML=`<div class="supplies"><style>
#app .ap-sales{margin:0 0 32px;display:grid;grid-template-columns:1.2fr 1fr;gap:16px;color:#10273e;font:16px/1.45 system-ui;text-align:left}
#app .ap-sales article{border:1px solid #bfcecd;background:white;border-radius:15px;padding:clamp(16px,2.1vw,28px);margin:0;display:flex;flex-direction:column;align-items:start;gap:9px}
#app .ap-sales article:first-child{background:#10273e;color:white;grid-row:span 2;justify-content:center}
#app .ap-sales h2,#app .ap-sales p{margin:0;color:inherit;font:inherit}
#app .ap-sales h2{font:bold 23px/1.15 system-ui;letter-spacing:-.02em}
#app .ap-sales article:first-child h2{font:normal clamp(30px,3vw,42px)/1.06 Georgia}
#app .ap-sales b{color:#006258;font:700 13px/1.4 system-ui;text-transform:uppercase;letter-spacing:.06em}
#app .ap-sales article:first-child b{color:#ffd287}
#app .ap-sales a{display:inline-block;border-radius:8px;background:#006259;color:white;text-decoration:none;font:700 16px/1.4 system-ui;padding:12px 15px;margin-top:4px}
#app .ap-sales article:first-child a{background:#ffcf76;color:#10273e}
#app .ap-sales img{width:100%;height:clamp(110px,13vw,180px);object-fit:cover;border-radius:8px;margin-bottom:5px}
#app .ap-sales a:hover{text-decoration:underline}
#app .ap-sales a:focus-visible{outline:3px solid #c57815;outline-offset:3px}
@media(max-width:740px){#app .ap-sales{grid-template-columns:1fr}#app .ap-sales article:first-child{grid-row:auto}}
</style>
<div class="supply-top"><div><div class="mini-tag">Aperture School of Technology</div><h1>Camps &amp; coaching</h1></div><a href="#purchases">Practice kits &amp; downloads →</a></div>
<div class="ap-sales">
<article><img src="/robotcamp-intro.jpg" alt="A simulated delivery rover"><b>Winter camp · $149–$199 per learner</b><h2>Build a project in three days</h2><p>Choose from 35 projects, including Scratch, robotics and AI. Get six live hours on Google Meet, a test sheet and two projects to try at home.</p><p>Dec 16–Jan 14 · Two hours daily. Times confirmed by email.</p><a href="/camps">Choose a camp · $149–$199 →</a></article>
<article><b>Internship coaching · 60 minutes</b><h2>Turn a project into an interview answer</h2><p>Work one-on-one on a résumé bullet, a portfolio outline and an answer you can practice.</p><a href="/book?minutes=60&amp;focus=internship">Book internship coaching · $250 →</a></article>
<article><b>College coaching · 90 minutes</b><h2>Prepare for a college interview</h2><p>Draft an activities entry, practice an interview and try again after feedback.</p><a href="/book?minutes=90&amp;focus=college">Book college coaching · $300 →</a></article>
</div>
<h2>Optional project supplies</h2>
<p class="gear-intro">Use this list to plan a budget. Supply prices are estimates only. The camp fee covers instruction. Check the project’s equipment list before registering.</p>
<details class="starter-pick"><summary>Start with a short list</summary><p>Pick a project. These optional lists add one of each missing item and skip anything you already own or saved.</p>
      <div><button data-starter="planning">Business planning · $12.95</button><button data-starter="arcade">Scratch studio · $37.94</button><button data-starter="python">Python studio · $62.94</button><button data-starter="board">Sensor journal · $32.90</button></div>
      <p id="starter-report" role="status"></p></details><div class="gear-controls"><label><span class="extra-reader">Search essentials</span><input type="search" id="gear-query" placeholder="Find a book or tool"></label>
    <div role="group" aria-label="Filter essentials">${Object.keys(tags).map(key=>`<button type="button" data-gear-type="${key}">${tags[key]}</button>`).join('')}</div>
    <label><span class="extra-reader">Sort items</span><select id="gear-sort"><option value="low">Lowest price</option><option value="high">Highest price</option><option value="name">Name A–Z</option></select></label></div>
    <div class="gear-container"><div><p id="gear-count" role="status"></p><div id="gear-shelf">${goods.map(details).join('')}</div>
    <p id="gear-empty" hidden>Nothing here yet. <button class="soft-action" id="gear-show">Show all items</button></p>
    <section class="free-tools"><h2>Start for free</h2><p>Choose only what your project needs.</p><div>${tools.map(([n,d,u])=>`<article>${external(u,n)}<p>${d}</p></article>`).join('')}</div>
    <p>Using a physical rover? LEGO retired SPIKE Prime in June 2026. ${external('https://education.lego.com/en-us/products/lego-education-spike-prime-set/45678/','Check product support')} or <a href="#terrain">run the free rover</a>.</p></section></div>
    <button class="gear-return" id="gear-return" hidden></button><aside class="gear-total" tabindex="-1" aria-label="Essentials list"><div class="gear-summary"><h2>Shopping list</h2><span id="gear-units"></span></div>
    <div id="gear-items"></div><div id="gear-owned"></div><label>Budget in USD <input inputmode="decimal" id="gear-limit" type="number" min="0" max="99999" step="0.01" placeholder="Optional"></label>
    <div class="gear-summary"><b>Estimate</b><strong id="gear-cost"></strong></div><p id="gear-vs" role="status"></p>
    <div class="gear-save"><button id="gear-export">Save CSV</button><button id="gear-print">Print</button><button id="gear-reset">Clear list</button></div>
    <p id="gear-msg" role="status"></p><small>US estimates checked Dec 14, 2026. Tax and shipping are extra. Sellers confirm prices, availability and returns. Illustrations are for orientation.</small></aside></div></div>`;
    const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
    const shelf=q('#gear-shelf'),limit=q('#gear-limit'),search=q('#gear-query'),sort=q('#gear-sort');
    limit.value=state.budget;
    function update(reorder=false){
      for(const b of all('[data-gear-type]'))b.setAttribute('aria-pressed',String(b.dataset.gearType===filter));
      const term=search.value.toLowerCase().trim();
      const byPrice=(a,b)=>(sort.value==='high'?-1:1)*(a.cents-b.cents);
      const order=[...goods].sort((a,b)=>sort.value==='name'?a.name.localeCompare(b.name):byPrice(a,b));
      if(focus&&!sort.dataset.touched)order.unshift(...order.splice(order.indexOf(focus),1));
      let count=0;
      for(const g of order){
        const el=q('[data-supply="'+g.id+'"]'),btn=el.querySelector('[data-add]'),have=el.querySelector('[data-have-gear]'),picked=Boolean(state.list[g.id]);
        const fits=filter==='mine'?picked||state.owned.has(g.id):filter==='all'||g.category.toLowerCase()===filter;
        el.hidden=!(fits&&[g.name,g.seller,g.category,g.description,g.activity].join(' ').toLowerCase().includes(term));
        if(!el.hidden)count++;
        have.checked=state.owned.has(g.id);btn.disabled=have.checked;
        btn.setAttribute('aria-pressed',String(picked));btn.textContent=have.checked?'Owned':picked?'✓ Saved':'＋ Save';
        btn.setAttribute('aria-label',(picked?'Remove ':'Save ')+g.name+(picked?' from list':' to list'));
        if(reorder)shelf.append(el)
      }
      let free=0;
      for(const a of all('.free-tools article')){
        a.hidden=!(filter==='free'||filter==='all')||!a.textContent.toLowerCase().includes(term);if(!a.hidden)free++
      }
      q('.free-tools').hidden=!free;q('#gear-empty').hidden=Boolean(count||free);
      q('#gear-count').textContent=count+' optional '+(count===1?'item':'items')+' · '+free+' free tools';
      const {total,units}=rollup();
      q('#gear-return').hidden=units===0;
      q('#gear-return').textContent='View list · '+units+' · '+format(total)+' ↑';
      q('#gear-cost').textContent=format(total);q('#gear-units').textContent=units+' to buy';
      q('#gear-items').innerHTML=goods.filter(g=>state.list[g.id]).map(g=>`<div class="gear-choice"><span>${g.name}</span><div><button type="button" data-change="${g.id}" data-step="-1" aria-label="Remove one ${g.name}">−</button><b>${state.list[g.id]}</b><button type="button" data-change="${g.id}" data-step="1" aria-label="Add one ${g.name}" ${state.list[g.id]>=12?'disabled':''}>+</button><span>${format(state.list[g.id]*g.cents)}</span></div></div>`).join('')||'<p>Save an item to see the cost.</p>';
      q('#gear-owned').textContent=state.owned.size?'Already owned · '+goods.filter(g=>state.owned.has(g.id)).map(g=>g.name).join(', '):'';
      const any=units||state.owned.size;
      q('#gear-export').disabled=q('#gear-print').disabled=!any;
      q('#gear-reset').disabled=!any&&state.budget==='';q('#gear-msg').textContent=saved?'Saved in this tab only.':'Temporary list. Save a CSV before leaving.';
      budget()
    }
    function budget(){
      const {diff,total}=rollup(),p=q('#gear-vs');
      if(!limit.validity.valid){p.textContent='Use $0 to $99,999 with up to two decimal places.';return}
      p.textContent=diff===null?format(total)+' before tax and shipping':diff>=0?format(diff)+' remaining':format(-diff)+' over budget';
      p.classList.toggle('gear-over',diff!==null&&diff<0)
    }
    search.oninput=()=>update();
    const bundles={planning:['log'],arcade:['scratch','log'],python:['python','log'],board:['micro','log']};
    for(const b of all('[data-starter]'))b.onclick=()=>{
      const old=rollup();
      const ids=bundles[b.dataset.starter];
      for(const id of ids)if(!state.owned.has(id)&&!state.list[id])state.list[id]=1;
      filter='mine';search.value='';persist();update();
      const sum=rollup(),added=sum.units-old.units;
      q('#starter-report').textContent=added?('Added '+added+' · '+format(sum.total-old.total)+' extra. '+(ids.length-added)+' already owned or saved.'):'Everything in this starter list is owned or saved.';
    };
    sort.onchange=()=>{sort.dataset.touched='1';update(true)};
    limit.oninput=()=>{if(limit.validity.valid)state.budget=limit.value===''?'':String(Number(limit.value));budget();persist();q('#gear-reset').disabled=false};
    for(const b of all('[data-gear-type]'))b.onclick=()=>{filter=b.dataset.gearType;update()};
    q('#gear-show').onclick=()=>{filter='all';search.value='';update();search.focus()};
    for(const b of all('[data-add]'))b.onclick=()=>{const id=b.dataset.add;if(state.list[id])delete state.list[id];else state.list[id]=1;persist();update();if(b.closest('article').hidden)q('[data-gear-type="mine"]').focus()};
    for(const b of all('[data-have-gear]'))b.onchange=()=>{const id=b.dataset.haveGear;if(b.checked){state.owned.add(id);delete state.list[id]}else state.owned.delete(id);persist();update();if(b.closest('article').hidden)q('[data-gear-type="mine"]').focus()};
    q('#gear-items').onclick=e=>{
      const b=e.target.closest('[data-change]');if(!b)return;
      const id=b.dataset.change,step=Number(b.dataset.step);state.list[id]+=step;if(state.list[id]<1)delete state.list[id];persist();update();
      (q('[data-change="'+id+'"][data-step="'+step+'"]:not(:disabled)')||q('[data-change="'+id+'"]')||q('#gear-limit')).focus({preventScroll:true})
    };
    q('#gear-return').onclick=()=>{q('.gear-total').focus();q('.gear-total').scrollIntoView({block:'center'})};
    q('#gear-export').onclick=()=>exportFile('aperture-essentials.csv',csv(),'text/csv');
    q('#gear-print').onclick=()=>window.print();
    q('#gear-reset').onclick=()=>{if(confirm('Clear your saved items, owned items and budget in this tab?')){restore(null);limit.value='';q('#starter-report').textContent='';persist();update()}};
    update(true);if(focus)q('[data-supply="'+focus.id+'"] details').open=true;
  }
  return {mount,connect,preview,exportFile,goods,tools,rollup};
})();
var  programsLive=(()=>{
  const $=(s,n=document)=>n.querySelector(s);
  const $$=(s,n=document)=>[...n.querySelectorAll(s)];
  const attr=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cover=(art,alt='',priority=false)=>`<img src="/${art}${priority?'':'-small'}.webp" srcset="/${art}-small.webp 780w, /${art}${['horizon','lucent','courtside','builder','orbital-dawn'].includes(art)?'-large':''}.webp 1672w" sizes="${priority?'(max-width: 720px) 100vw, 70vw':'(max-width: 640px) 96vw, (max-width: 1020px) 48vw, 400px'}" width="1280" height="720" loading="${priority?'eager':'lazy'}" alt="${alt}">`;
  const sessions=college=>`<div class="lp-sessions">${[60,90].map(n=>`<a class="lp-cta" href="/book?minutes=${n}${college?'&amp;focus=college':''}">Book ${n} min · $${n===60?250:300} <span aria-hidden="true">↗</span></a>`).join('')}</div>`;
  const printPlan=(title,text)=>{
    const file=new Blob([title+'\nAperture School of Technology\n\n'+text+'\n'],{type:'text/plain;charset=utf-8'});
    const a=document.createElement('a');a.download=title.replace(/[^a-z0-9]+/gi,'-')+'-plan.txt';
    a.href=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
  };
  let serial=0,cleanup;
  function planShell(camp=false){
    const k='field-plan-'+(++serial);
    return `<section class="lp-cycle" data-method aria-labelledby="${k}">
      <div class="lp-cycle-top"><div><span class="lp-label">Interactive project plan</span><h2 id="${k}">${camp?'Three days to demo':'Take it from plan to proof'}</h2></div><button type="button" class="lp-light" data-out>Save my plan ↓</button></div>
      <div class="lp-plan-body"></div>
      <div class="lp-risk"><label><input type="checkbox" data-slip><span><b>Try a setback</b><span data-obstacle></span></span></label>
       <label hidden data-fixwrap><input type="checkbox" data-fix><span><b>Recover the plan</b><span data-recovery></span></span></label></div>
      <p class="lp-decision" aria-live="polite" data-decision></p>
      <div class="lp-review"><div><span class="lp-label">Review standard</span><b data-goal></b></div><label><input type="checkbox" data-verified> Evidence checked</label></div>
      <div class="lp-foot"><output data-check></output><button type="button" data-resetplan>Start over</button></div>
    </section>`
  }
  function mountPlan(root,info,camp=false){
    if(!root)return;
    const e=t=>$('[data-'+t+']',root);
    const tags=camp?['Day 1','Day 2','Day 3']:['Plan','Build','Review'];
    const proof=info.proof||'Test log + short demo';
    e('obstacle').textContent=info.delay;e('recovery').textContent=info.fix;e('goal').textContent=info.goal;
    const describe=()=>{
      const delayed=e('slip').checked,save=delayed&&e('fix').checked;
      const tasks=planWork([
        {key:'scope',depends:[]},{key:'review brief',depends:[]},
        {key:'build',days:2+(delayed?1:0),depends:['scope','review brief']},
        {key:'test',depends:['build']},{key:'show',days:save?1:2,depends:['test']}
      ]);
      return {delayed,save,tasks,finish:tasks.at(-1).end}
    };
    const actions=[info.prep,info.build,info.test||'Test the result, revise it and show what changed'];
    const evidence=[info.scope||'A sketch with one goal',info.artifact||info.output,proof];
    const owner=info.owner||'Builder',partner=info.partner||'Coach';
    const body=$('.lp-plan-body',root);
    body.innerHTML=tags.map((tag,i)=>`<label class="lp-stage"><span class="lp-label">${tag} <span>${i===2?partner+' + '+owner:owner}</span></span>
      <b>${attr(actions[i])}</b><span class="lp-evidence">${attr(evidence[i])}</span><span class="lp-step"><input type="checkbox" data-step="${i}"><span>${['Scope agreed','First version ready','Review completed'][i]}</span></span></label>`).join('');
    const boxes=$$('[data-step]',root);
    const draw=()=>{
      const {delayed,save,finish}=describe();
      e('fixwrap').hidden=!delayed;
      if(!delayed)e('fix').checked=false;
      const excess=finish>6;
      const reminder=camp?'Three days include six one-hour blocks. ':'Use six work blocks. ';
      const line=excess?'7 of 6 blocks needed. Cut a stretch feature to keep the review and finish on time.':save?'6 of 6 blocks. Spend one block on the fix and give a shorter demo. Keep the test.':reminder+owner+' sets the scope while the '+partner.toLowerCase()+' prepares a test. Both finish before the build starts.';
      e('decision').textContent=line;e('decision').dataset.late=String(excess);
      let done=0;
      boxes.forEach((b,i)=>{b.disabled=(i>0&&!boxes[i-1].checked)||(i===2&&excess);if(b.disabled)b.checked=false;
        if(b.checked)done++;b.closest('label').dataset.complete=String(b.checked)});
      e('verified').disabled=done<3;if(done<3)e('verified').checked=false;
      e('check').textContent=e('verified').checked?'Self-check complete. Save what changed and why.':done===3?'Review your evidence against the standard.':excess&&done===2?'Review blocked. Recover the plan first.':done+' of 3 stages · Next up — '+actions[done];
    };
    root.onchange=ev=>{
      if(ev.target===e('slip')||ev.target===e('fix')){boxes[1].checked=false;boxes[2].checked=false}
      draw()
    };
    e('resetplan').onclick=()=>{$$('input',root).forEach(b=>b.checked=false);draw()};
    e('out').onclick=()=>{
      const {delayed,save}=describe();
      const lines=tags.map((tag,i)=>(boxes[i].checked?'[x] ':'[ ] ')+tag+' — '+actions[i]+'\n    '+(i===2?partner+' and ':'')+owner+' · '+evidence[i]);
      const chosen=info.dates?.();
      const details=info.lesson?[chosen?chosen.label+' · '+chosen.time+' Pacific · Google Meet':'Ask for new dates',ageText(info)+' · '+info.level,info.equipment,info.lesson.question,'Coach review — '+info.lesson.coaching,'Interview practice — '+info.lesson.bridge]:[];
      printPlan(info.name,[info.output,...details,...lines,'Risk — '+info.delay+' '+(delayed?'Observed in scenario.':'Potential issue.'),'Response — '+info.fix+' '+(save?'Applied in scenario.':''),e('decision').textContent,'Review standard — '+info.goal,e('check').textContent,'My first result ____________________','The change I made ____________________','What I would try next ____________________'].join('\n\n'))
    };
    draw()
  }
  const remaining=()=>campSeason.remaining();
  const units=()=>[...new Set(remaining().map(d=>d.name))].join('  ·  ');
  const money=c=>campSeason.amount(c);
  function campAction(index,week){
     const c=camps[index],href=campSeason.link(c.image,week);
     return `<a class="lp-cta" data-reserve="${index}" href="${attr(href)}">${week?'Request Your Camp Spot':'Ask for new dates'} <span aria-hidden="true">↗</span></a>`
  }
  function editors(where){
    const choices=where==='game'?['scratch']:where==='python'?['python','pixelpad']:['scratch','python','pixelpad'];
    const draft=where?null:apertureProjects.recent()[0];
    const resume=draft?'<a class="resume-code" data-enter-studio href="/studio">Resume '+draft.title+' →</a>':'';
    const flight=where?'':'<a class="bay-link" href="/studio?mode=python&amp;project=rescue">Play Blackout Bay · 3D ↗</a><a class="sl-lab" href="/self-paced">Self-paced kits · $29 / $49 →</a>';
    return `<nav class="ap-editor-links" aria-label="Open a coding workspace"><span>Code Studio</span>${resume}${choices.map(k=>`<a href="/studio?mode=${k}">${{scratch:'Scratch blocks',python:'Python IDE',pixelpad:'PixelPAD practice'}[k]} ↗</a>`).join('')}${flight}</nav>`
  }
  function weekOptions(chosen){
    const starts=new Map(remaining().map(d=>[d.start,d.label]));
    return [...starts].map(([start,label])=>`<option value="${start}" ${chosen===start?'selected':''}>${new Date(start+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'})}, ${label}</option>`).join('')||'<option value="">More dates soon</option>'
  }
  const guides={"robot":{"question":"Can a delivery rover hit the same doorstep nine times in ten after a tricky second turn?","days":["Mark the pickup and doorstep, program two turns and draw where the first delivery actually ends.","When turn two misses, compare a wider turn with a tighter one and measure each miss from the doorstep.","Lock the better route, replay ten deliveries and show where each parcel landed against the marked stop."],"coaching":"Your coach can overlay two paths and ask the group to find their first difference, even if both miss.","proof":"Keep a route map and ten landing marks, with at least nine parcels inside the delivery zone.","bridge":"A robotics team asks, “How did you rule out a different starting position when you tested the second turn?”"},"game":{"question":"How can a friend get past level two and start again without asking you which key to press?","days":["Connect three short Scratch levels, sketch the controls and circle the spot where a player gets stuck on level two.","Try a restart sign beside the character and another beside the score, then record which one a player notices first.","Watch a new player finish all three levels and restart while you stay quiet and record any wrong turns."],"coaching":"Your coach can play the stuck moment for the group and ask everyone to point to the next move.","proof":"Pair your game with playtest notes showing whether a new player cleared three levels and restarted without hints.","bridge":"In a game design interview, which player action would you show to explain moving the restart sign?"},"python":{"question":"How can a Python game award just one win when a player stays on the finish line?","days":["Build a game loop, hold the player on the finish line for several frames and log the score each frame.","Compare scoring on every touch with scoring on first entry, then walk away and back to expose a second award.","Lock scoring after a win, restart the round and replay both tests while showing the score and win flag."],"coaching":"The coach can trace one round on a shared screen and ask everyone when the win flag should reset.","proof":"Save the Python game and a test table showing one award per win and every score cleared on restart.","bridge":"In a software testing interview, how would you prove your fix still lets the next player score?"},"basketball":{"question":"Down two with four seconds left, should your substitute shoot for overtime or the win?","days":["Plot ten shots from each range, count makes and agree on what happens if the game ends tied.","Your top shooter sits out, so chart the substitute’s two ranges and compare each percentage with the starter’s.","Choose the last shot, show both fractions on your chart and explain what a tie would mean for your plan."],"coaching":"Your coach can swap one miss for a make and ask whether such a small change should flip the call.","proof":"Keep a shot chart with both percentages recalculated for the substitute and a play that explains your overtime choice.","bridge":"A sports analyst asks, “Which extra shots would you record before trusting this call in the next game?”"},"blocks":{"question":"Can two visitors find their way home from your island when a flood closes the main bridge?","days":["Draw both shores, build two crossings and trace the usual path home on a copy of your island map.","Block the main bridge and compare arrows at the fork with a sign at the water’s edge.","Hand two visitors the revised map separately, stay silent and mark any place where they turn back."],"coaching":"In a group review, the coach can cover the map key and ask which landmark still shows where to turn.","proof":"Save your island map and build steps with two traced journeys home using only the detour signs.","bridge":"A park design team asks, “Where would you put the first detour sign, and what did your visitors do there?”"},"racing":{"question":"Can your track reject a shortcut without counting a single driver’s double touch as two checkpoints?","days":["Build three gates in Roblox Studio, script a Luau lap counter and log the gate order for one clean lap.","Touch one gate twice and skip another, then compare a touch counter with a rule that checks the next gate.","Run the clean lap, shortcut and double touch again, showing the expected gate after each event."],"coaching":"A coach can shuffle three gate cards and ask everyone to predict which touches the counter must ignore.","proof":"Keep your track and a three-case test log showing a skipped gate earns nothing and a double touch counts once.","bridge":"A gameplay engineer asks, “What should your code remember about each driver when two players reach one gate together?”"},"space":{"question":"Can you reconnect five cities after a relay loses its signal using only three satellites?","days":["Place three satellites, draw their links and record which satellite serves each of the five cities.","Break one link, then compare moving the nearest satellite with moving the one covering the fewest cities.","Trace a working connection for every city and switch between layouts to show which links you gained or lost."],"coaching":"Your coach can hide one relay and ask the group to identify the city with no backup connection.","proof":"Show two labeled coverage maps, one connecting all five cities with three satellites, and explain the deciding tradeoff.","bridge":"On a network team, which connection would you monitor first and how many cities depend on it?"},"ai":{"question":"How can a display tell an empty seat from a sensor that has stopped reporting?","days":["Label the practice readings, reserve one unseen example and record predictions from a rule with just two possible answers.","Compare replacing a missing reading with zero against displaying “unknown” and count which errors each approach hides.","Freeze your rule, test the unseen example and demonstrate how the display changes when the sensor goes silent."],"coaching":"A coach can show an accuracy score that ignores unknowns and ask the group to find the missing examples.","proof":"Pair your classifier with counts of missed signals, false alarms and unknowns, including the result for the unseen case.","bridge":"In a data science interview, when would you withhold a prediction and what information would you show instead?"},"bridge":{"question":"Can you carry the same truck across eight studs with less sag and no extra pieces?","days":["Make an eight-stud bridge, count the pieces and mark where the deck dips most under the simulated truck.","Compare stacked seams with staggered seams using the same pieces, keeping the truck weight and position fixed.","Replay the load test on both bridges and point to the joint where changing the pattern mattered most."],"coaching":"Your coach can line up the two models and ask the group to spot anything besides the seams that changed.","proof":"Keep two labeled bridge sketches with piece counts, matching simulated loads and the dip you observed in each design.","bridge":"A design team asks, “How did you keep the truck test fair when you moved the seams?”"},"city":{"question":"When the shortest street closes, can a rider reach all three stops without using stairs?","days":["Build a district in 3D, mark three required stops and trace a route that avoids every staircase.","Close the shortest street and compare two detours by distance, checking each crossing for a hidden step.","Walk through the chosen route from station level, visit all three stops and annotate the change on your map."],"coaching":"Your coach can pause at a crossing and ask the group what the overhead view fails to reveal.","proof":"Present a district model, route map and change log showing three reachable stops and zero stair crossings after closure.","bridge":"In an accessibility review, which part of your route would you ask a rider to test first and why?"},"godot":{"question":"How can a player find the exit in your Godot level when the sound is off?","days":["Build one room with a sound cue, sketch its exit and record the first path a player takes while muted.","Compare a pool of light near the door with a trail of floor marks and count wrong turns.","Ask a player to finish and restart with sound off, then show the clue that guided their last turn."],"coaching":"During a group playtest, the coach can freeze the scene and ask which object draws attention away from the door.","proof":"Keep a playable level and a release checklist showing a completed route and a successful restart with audio muted.","bridge":"A level designer asks, “How would you tell whether the clue helped or the player simply remembered the route?”"},"teams":{"question":"When a reviewer misses a handoff, what can your team cut and still prove the prototype works?","days":["Choose one user task, assign each step to a teammate and mark the first working sequence on your board.","Compare delaying the user test with dropping an optional feature, then mark the blocked handoff on your task board.","Watch someone try the main task, fix the first snag and demonstrate the same task again from start to finish."],"coaching":"Your coach can ask each group who receives the finished work and what that person needs to check.","proof":"Show a prototype, revised board and short pitch explaining which fix helped a tester complete the main task.","bridge":"In a project management interview, how would you defend keeping the user test when the schedule slipped?"},"lego-drive":{"question":"Can a Moon courier visit three stops and return to base even when one wheel slips?","days":["Measure one wheel turn or simulator move, program three stops and mark how far the rover finishes from base.","At the crater, compare the original move with a shorter one and measure the return error for each.","Keep the stops fixed, run the revised route three times and show each landing against the same base marker."],"coaching":"The coach can mark the first sign of drift and ask whether changing the final turn would help.","proof":"Keep a lunar delivery map and calibration log showing three returns to base without moving any stop.","bridge":"In a robotics interview, how would you tell whether a missed landing came from wheel slip or a wrong command?"},"lego-park":{"question":"How can you slow a spinning ride enough for a photo while keeping its platform steady?","days":["Draw or build a spinning platform, count each gear’s teeth and mark how far one handle turn moves the ride.","Compare a narrow base with a wider one under the same toy load and mark where the platform might wobble.","On the steadier base, predict which gear pair turns slower and check by tracing one handle turn for each."],"coaching":"Your coach can swap the driving gear and ask the group to act out which wheel turns more slowly.","proof":"Show a model or labeled sketch with two gear ratios and a checked prediction of the slower ride.","bridge":"A mechanical designer asks, “How would you slow the ride if the handle must keep turning at the same speed?”"},"lego-sound":{"question":"Can you keep a mechanical drummer on the beat when a tiny delay grows with every loop?","days":["Program eight beats with a motor or browser instrument and draw the expected and actual cue positions.","Compare a pause after each beat with restarting each bar on its scheduled beat, keeping the rhythm unchanged.","Play four loops of each version, measure the final cue against the beat grid and demonstrate the tighter rhythm."],"coaching":"Your coach can clap a steady pulse while the group marks the first beat that lands late.","proof":"Keep the eight-beat routine and timing diagram with four loops and a measured final offset for each version.","bridge":"An automation engineer asks, “How would you distinguish one late beat from a delay that grows with every loop?”"},"minecraft-rail":{"question":"Can every station still reach the stadium exit if the busiest connection closes?","days":["Draw two rail corridors, label the interchange and record a path from each station to the exit.","Close the interchange link and compare sending riders around the outer line with adding one short connecting track.","Trace every station’s new path, then demonstrate two rerouting rules by starting riders on opposite sides of the closure."],"coaching":"Your coach can choose the station farthest from the stadium and challenge the group to trace its entire journey.","proof":"Pair your network map with two rerouting rules and a checked path from every station after one closure.","bridge":"On a transit planning team, which connection would you improve first and which riders would benefit?"},"minecraft-water":{"question":"Can you lead a tour through an underwater research station without crossing any of three protected reef areas?","days":["Mark three reef areas on your map, place a viewing deck and trace the first tour from the entrance.","When the deck crosses a reef boundary, compare moving the deck with bending the walkway around the coral.","Guide a visitor along your revised route and pause at each reef to show the boundary stays clear."],"coaching":"The coach can slide a paper strip around a narrow corner and ask the group whether the full walkway fits.","proof":"Save a habitat map and tour that show one continuous walkway staying clear of all three reef areas.","bridge":"A planning team asks, “How did you keep a good view for visitors without crossing the reef?”"},"minecraft-code":{"question":"Can one building loop grow a district without spilling into the street when the buildings get wider?","days":["Write or sketch a loop for one row of buildings and record the width and gap on a test map.","Increase building width and compare fixed starting positions with positions calculated from the new width plus a gap.","Run the same rule at two sizes and mark the closest building edge to the protected street on each map."],"coaching":"The coach can trace the second building with the group and pause just before the first overlapping square.","proof":"Keep one reusable building rule and two labeled maps showing different sizes with zero protected street overlaps.","bridge":"During a code review, which test would you add to catch a building that overlaps the street by one square?"},"concert":{"question":"If the music drops out, can a dancer still land the final pose on beat eight?","days":["Mark eight beats, pair each change with a pose and record where the dancer first needs a cue.","Mute the music and compare a gentle color change with a large shape change before the final pose.","Run the show silently for another person and mark which beat they choose for the final pose."],"coaching":"Your coach can cover the beat numbers and ask the group to follow the cue using the shape alone.","proof":"Save the eight-beat show and a visual cue sheet recording whether a performer followed the final cue without sound.","bridge":"A stage manager asks, “Which cue would still work if a performer missed both the sound and the color change?”"},"ocean":{"question":"Which part of the sub’s final minute is missing, and how much of its dive can you reconstruct?","days":["Plot the last minute of depth and signal readings in arrival order and mark the final reliable message.","Compare arrival order with the timestamps the sub recorded, then flag the reversed messages and the gap that remains.","Replay the corrected timeline, mark the missing interval and use a dotted line for any depth you estimate."],"coaching":"Your coach can hide one real reading and ask the group how closely their estimates match it when revealed.","proof":"Keep a mission log and a timeline identifying the missing interval and clearly separating measured depths from estimates.","bridge":"In a data analysis interview, which part of your timeline would you trust least and what evidence would help?"},"replay":{"question":"Can you explain why the scoreboard changed after the buzzer without erasing a real basket?","days":["Log ten plays with their clock readings, shot values and event numbers, then draw the running score.","Try deleting entries with matching clocks, then try matching event numbers and check which method preserves every real basket.","Replay the disputed sequence, recalculate the total and explain the correction aloud while pointing to the practice score log."],"coaching":"A coach can give two different baskets the same clock reading and ask the group how to preserve both.","proof":"Save a replay graphic and broadcast script showing the corrected total matches the score log after one duplicate is removed.","bridge":"A data team asks, “What would your rule do with two real baskets recorded at exactly the same time?”"},"museum":{"question":"Can two visitors solve the same museum mystery if one finds your final clue first?","days":["Link three museum rooms, put one clue in each and draw the first route to the reveal.","Try the last room first, then compare a clue that depends on another room with one that stands alone.","Give two visitors different starting rooms and trace their choices until each can explain the ending."],"coaching":"A coach can read one clue out of order and ask what a visitor entering that room first might misunderstand.","proof":"Keep the mystery, three interactive clues and two visitor maps showing different routes to the same ending.","bridge":"A storytelling team asks, “Which clue did you rewrite when a visitor started in an unexpected room?”"},"stadium":{"question":"How much should you delay the closer speaker so one fan hears the winning call only once?","days":["Measure both paths from the virtual speakers to one seat and record each travel time using the same sound speed.","Move the far stand back twenty meters and compare the original delay with one calculated from the new path lengths.","Apply the new delay to the nearer speaker, then overlay both arrival marks and report the remaining gap in milliseconds."],"coaching":"Your coach can reverse which speaker gets delayed and ask the group to predict whether the gap shrinks or grows.","proof":"Pair your stadium sound map with both measured distances, a predicted gap in milliseconds and the revised speaker delay.","bridge":"An audio engineering team asks, “Why might a delay that works at one seat fail across the aisle?”"},"weather":{"question":"Should the concert team trust a forecast when one sensor keeps sending exactly the same reading?","days":["Choose an alert rule, plot all three sensor feeds and save the first forecast before checking for errors.","Compare the alert from all three readings with the alert after flagging one frozen feed and checking the other two.","Replay the feeds on your dashboard and give a one-minute forecast explaining what changed and what remains uncertain."],"coaching":"In a group review, the coach can hide the timestamps and ask whether a flat line alone proves a fault.","proof":"Present a three-feed dashboard and a one-minute forecast that flags the frozen reading and names one remaining uncertainty.","bridge":"An operations team asks, “What evidence would you want to see before trusting the flagged sensor again?”"},"arduino":{"question":"Can your harbor light switch on at dusk and off at dawn without flickering as the sensor readings wobble?","days":["Build a simulated Arduino lamp with one threshold and log its state through ten readings from daylight to dusk and back.","Replay the flicker using separate on and off thresholds, keeping the previous lamp state between them.","Run both rules on the same ten readings and highlight every switch on a shared timeline."],"coaching":"The coach can pause between the thresholds and ask the group which earlier reading determines whether the lamp stays on.","proof":"Show two lamp timelines with the revised rule switching on once and off once across all ten readings.","bridge":"An embedded systems engineer asks, “Why should the same sensor reading sometimes leave the lamp on and sometimes off?”"},"teachable":{"question":"Is your image model sorting washers from gears, or has it simply learned the color of the table?","days":["Reserve ten object photos, train a first sorter in Teachable Machine and record its mistakes on those ten photos.","Compare one gear on different backgrounds, then retrain using both parts on varied surfaces while keeping the test photos separate.","Run both models on the same ten reserved photos and show which errors disappeared, remained or appeared."],"coaching":"Your coach can cover the part in a training photo and ask whether the background alone gives away the answer.","proof":"Keep a comparison sheet with both error counts across the same ten reserved photos and one illustrated background test.","bridge":"A machine learning team asks, “Why would adding the ten test photos to training make your comparison less trustworthy?”"},"tinkercad":{"question":"Can a pocket stand keep the same tilted phone upright while leaving room for its charging cable?","days":["Model a phone and stand in Tinkercad, then mark the tilt angle and base width on a side view.","Compare narrow and wider bases at the same tilt by tracing where the mock phone’s center falls above the base.","Add a cable opening, check the plug clearance and demonstrate both versions in dimensioned front and side views."],"coaching":"A coach can overlay the two side views and ask whether changing the phone angle would spoil the comparison.","proof":"Save two dimensioned CAD views showing a wider base, unchanged phone tilt and measured clearance for the cable.","bridge":"A product designer asks, “What can your digital model show, and what still needs a physical test?”"},"web":{"question":"Can someone choose a concert and confirm their pass using only a keyboard on a narrow screen?","days":["Build a concert pass with HTML, CSS and JavaScript, then capture the desktop layout and the clipped phone view.","Compare fixed widths with a wrapping layout at 320 pixels, then trace where the keyboard focus disappears.","Make focus visible and use only the keyboard to choose a show and reach confirmation on both screen sizes."],"coaching":"Your coach can put the mouse aside and ask the group to predict where the next Tab press should land.","proof":"Pair unclipped 320px and desktop screenshots with a keyboard test showing the show chooser and confirmation both work.","bridge":"A frontend team asks, “How would you prove a page that looks fixed also works without a mouse?”"},"pi":{"question":"Can a Raspberry Pi weather logger survive a restart without losing readings or inventing weather during the gap?","days":["Log five simulated weather samples with timestamps, restart the program and record which rows are still there.","Compare replacing the log with reopening it, then replay the last timestamp to expose a duplicate row.","Preserve each timestamp once, simulate another restart and mark the missed interval without filling in a measurement."],"coaching":"Your coach can show two equal temperatures at different times and ask which rows a duplicate check should keep.","proof":"Present a timestamped weather log with five samples preserved after a simulated restart, zero duplicates and one clearly marked gap.","bridge":"A data engineer asks, “How would you tell a repeated message from two real readings with the same temperature?”"},"flowise":{"question":"What should a tutor say when someone asks it to do their homework instead of helping?","days":["Choose a tutor, game character, research helper or approval flow. Write two requests that should get different replies.","Trace the first mistake. Compare changing the instructions with adding a decision before the response.","Run the same two requests again, including the tricky one. Demonstrate where your flow now stops or asks for help."],"coaching":"Your coach follows a failed request through the nodes with you and asks which decision would prevent the mistake.","proof":"Keep a flow diagram and two execution traces showing which rule changed an answer and when a person should step in.","bridge":"An AI product team asks how you could prove that your tutor gives a useful hint without revealing the answer."},"pixelpad":{"question":"How can a courier cross a gate on screen and still miss the point?","days":["Place a scoring gate in a 2D scene. Record the courier’s position one frame before and after crossing.","Compare checking a single frame with testing the whole movement between frames. Try a speed that skips the gate.","Show a slow crossing, a fast crossing and a miss. Replay each and check that a single pass never scores twice."],"coaching":"Your coach freezes the two frames around the gate and asks where the game should register a point.","proof":"Show a playable courier run with a table proving one point per crossing at both speeds and zero for a miss.","bridge":"A gameplay engineer asks why your test still works if the animation slows down on an older computer."},"jetson":{"question":"A sorting rover needs to stop when its camera is unsure. When can it move again?","days":["Decide which objects a rover may move. Use a confidence score to separate clear images from ambiguous ones.","Overlapping shapes fool the camera. Compare a risky threshold with a more cautious one using the same inputs.","Replay all six signals and explain each time the rover sorts an object or stops to ask for help."],"coaching":"A coach can pause a bad decision and ask if the robot has enough evidence to move.","proof":"A decision chart for six readings and a rover replay. Use all six signals. Stop on the uncertain reading and keep the clear objects moving.","bridge":"What mistake did your new threshold prevent, and what useful work might it slow down?"},"spatial":{"question":"A floating label hides a museum exhibit as you walk around. Can you anchor it?","days":["Design a label for a museum exhibit. Sketch where the label should sit from the front and side.","Orbit the exhibit and compare attaching a label to the screen with anchoring it to the model.","Show both views with the same anchor. Describe how the label stays readable as the visitor moves."],"coaching":"Your coach can freeze the second view and ask which coordinates changed when the visitor moved.","proof":"A two-view alignment test and annotated exhibit. Keep the label aligned to the same exhibit from two different viewpoints.","bridge":"How would you explain the difference between a screen position and a point in the room?"},"twin":{"question":"A warehouse aisle closes after dispatch. Can a virtual robot still finish the delivery?","days":["Map a warehouse pickup and drop. Measure the route a robot follows while all aisles are open.","Close one aisle, replay the old route and compare two alternatives without changing the pickup or destination.","Demonstrate a route around the closure. Log distance before and after and explain the cost of the detour."],"coaching":"Your coach can compare a simulated route against the map and ask which real-world details the model missed.","proof":"A simulated warehouse map and a route comparison. Reach the same destination without using the closed aisle. Compare the two trip lengths.","bridge":"What would you measure in the warehouse before trusting a successful simulation?"},"meshy":{"question":"A lantern looks beautiful but slows down the scene. Which details should survive?","days":["Describe a lighthouse lantern with three defining details. Inspect a sample model from several directions.","Compare the original mesh with a lighter version. Rotate the model to see which details disappeared.","Show the simplified model beside the original and prove it fits the triangle budget without losing the three features."],"coaching":"Your coach can compare silhouettes and help decide where extra geometry changes what viewers see.","proof":"A design prompt and a before-and-after mesh review. Keep three defining features while bringing the lantern to 1,000 triangles or fewer.","bridge":"Which detail would you protect if you had to halve the graphics budget again?"}};
  const films={"ai":{"beats":["A reading of eight or more marks a seat occupied.","A silent sensor makes a loaded seat look empty.","Mark missing readings as unknown and keep real zeros.","The empty test seat reads eight and triggers a false alarm."],"src":"/camp-film-ai.mp4?v=e4df8019bf47","poster":"/camp-film-ai.jpg?v=8ab94d624fea"},"arduino":{"beats":["Read light levels to switch a lamp.","Readings of 49 and 50 make the lamp flicker.","Use separate 40 and 60 thresholds.","Check that small changes now leave the lamp steady."],"src":"/camp-film-arduino.mp4?v=e4351d9d2e6d","poster":"/camp-film-arduino.jpg?v=a760aa7f3817"},"basketball":{"beats":["Make a final play while trailing by two.","Compare the two shooters’ shot records.","Choose the 7-in-10 option to tie.","Check the score at 70–70."],"src":"/camp-film-basketball.mp4?v=da1c842516fa","poster":"/camp-film-basketball.jpg?v=577dbd9b69ea"},"blocks":{"beats":["Bridge a gap between the riverbanks.","Rising water reaches the low crossing.","Build a higher, alternate crossing.","Trace the route above the flood mark."],"src":"/camp-film-blocks.mp4?v=edc5ffda4dd1","poster":"/camp-film-blocks.jpg?v=e6a4fbf9e166"},"bridge":{"beats":["Span a gap with interlocking bricks.","Aligned seams let the deck sag.","Overlap the seams to distribute the load.","Compare deflection under the same load."],"src":"/camp-film-bridge.mp4?v=bcd277827126","poster":"/camp-film-bridge.jpg?v=d7565e42b3b1"},"city":{"beats":["Connect three stops on an accessible route.","A closed street breaks one connection.","Reroute using an accessible crossing.","Confirm that a traveler can reach all three stops."],"src":"/camp-film-city.mp4?v=662beb65db17","poster":"/camp-film-city.jpg?v=dd73b0d9f1fe"},"concert":{"beats":["Program eight counts of light cues.","Mute the sound to test the visual rhythm.","Refine the light cue on the last beat.","Check the star pose on count eight."],"src":"/camp-film-concert.mp4?v=58dc1f26db14","poster":"/camp-film-concert.jpg?v=6d8d9ab35c1f"},"flowise":{"beats":["Compare a hint request and a solution request.","The tutor gives away the answer.","Route each request through a decision.","Offer a drawing hint or ask a tutor."],"src":"/camp-film-flowise.mp4?v=84338334c681","poster":"/camp-film-flowise.jpg?v=25eebaff0081"},"game":{"beats":["Jump across the first level.","The player stalls on level two.","Move the R key sign beside the player.","Clear level three and restart."],"src":"/camp-film-game.mp4?v=7829111774df","poster":"/camp-film-game.jpg?v=b4163f6ee443"},"godot":{"beats":["Find the exit with sound muted.","The first path hits a dead end.","Light the door and mark the turns.","Follow the trail and restart in silence."],"src":"/camp-film-godot.mp4?v=44dd6d1417d4","poster":"/camp-film-godot.jpg?v=19adcfe5663b"},"jetson":{"beats":["Guide the rover with a camera signal.","A weak reading makes the next move uncertain.","Pause for another reading before moving.","Check that the rover waits and then drives on."],"src":"/camp-film-jetson.mp4?v=10fb5f1cddc1","poster":"/camp-film-jetson.jpg?v=3a5954ffa933"},"lego-drive":{"beats":["Program three stops and a trip home.","A 32-unit drive slips beyond the first marker.","Reduce the drive to 28 and align the turn.","Check all three stops and the return."],"src":"/camp-film-lego-drive.mp4?v=eaff96f2e136","poster":"/camp-film-lego-drive.jpg?v=5de74f89444b"},"lego-park":{"beats":["Turn a ride with two equal gears.","Watch for wobble at the original speed.","Widen the base and use a 10-to-20 gear pair.","Check half a turn per crank revolution."],"src":"/camp-film-lego-park.mp4?v=c6ad984d1580","poster":"/camp-film-lego-park.jpg?v=248754424e0e"},"lego-sound":{"beats":["Repeat a rhythm over four loops.","The beat drifts 155 milliseconds late.","Restart the clock at each bar.","Check the revised gap of 15 milliseconds."],"src":"/camp-film-lego-sound.mp4?v=3bca163c2c83","poster":"/camp-film-lego-sound.jpg?v=90e4166e9062"},"meshy":{"beats":["Describe the lens, rail and roof of a lantern.","A 48-sided form has 1,904 triangles.","Reduce the form to 24 sides.","Check the outline at 992 triangles."],"src":"/camp-film-meshy.mp4?v=972e8bbcbba6","poster":"/camp-film-meshy.jpg?v=2fe5834bd8e3"},"minecraft-code":{"beats":["Generate buildings with a repeating rule.","A wider building overlaps its neighbor.","Advance by the new width plus a gap.","Check the spacing across the street."],"src":"/camp-film-minecraft-code.mp4?v=b3b885fcef15","poster":"/camp-film-minecraft-code.jpg?v=df1d75541ca7"},"minecraft-rail":{"beats":["Join the stations by rail.","One station ends in a dead track.","Add a connection around the gap.","Trace a complete run through the stations."],"src":"/camp-film-minecraft-rail.mp4?v=7da460c9792a","poster":"/camp-film-minecraft-rail.jpg?v=c59ae168ac9e"},"minecraft-water":{"beats":["Plan an underwater route.","A direct line cuts through the coral.","Move the path around the reef.","Check the final route for coral crossings."],"src":"/camp-film-minecraft-water.mp4?v=1f9b98e65236","poster":"/camp-film-minecraft-water.jpg?v=03f1ec7f4918"},"museum":{"beats":["Create an exhibit with three clues.","The second clue arrives out of order.","Record each clue separately.","Test the exit after collecting clues in another order."],"src":"/camp-film-museum.mp4?v=abd6c62c3ae4","poster":"/camp-film-museum.jpg?v=e7991632c0d0"},"ocean":{"beats":["The sub records its depth every 15 seconds.","The 60-second reading arrives before the 15-second one.","Sorting by time reveals a gap at 45 seconds.","A steady descent puts the missing depth near 105 meters."],"src":"/camp-film-ocean.mp4?v=749de550f8e7","poster":"/camp-film-ocean.jpg?v=da8364abf63d"},"pi":{"beats":["The weather station logs five readings.","Restarting repeats the 09:02 and 09:05 records.","Keep each timestamp once, even when temperatures match.","All five readings survive, with 09:03 still missing."],"src":"/camp-film-pi.mp4?v=57deadecf94b","poster":"/camp-film-pi.jpg?v=a4b3c365452c"},"pixelpad":{"beats":["A slow courier earns one point.","Two fast frames skip the gate.","Check the path between the frames.","Both crossings score once. A miss earns zero."],"src":"/camp-film-pixelpad.mp4?v=f081cd95226e","poster":"/camp-film-pixelpad.jpg?v=3cfa6c85dd73"},"python":{"beats":["Watch the car reach the finish.","The score rises on every frame.","Lock the win, even on a second visit.","Restart clears the score and win flag."],"src":"/camp-film-python.mp4?v=1ad69036153d","poster":"/camp-film-python.jpg?v=e6636eebec3c"},"racing":{"beats":["Build a lap with ordered checkpoints.","A shortcut skips a gate.","Route the car through each gate in order.","Test that only a complete lap scores."],"src":"/camp-film-racing.mp4?v=7f2d7acc59c8","poster":"/camp-film-racing.jpg?v=6bd18bbf88b5"},"replay":{"beats":["Reconstruct a 22-point game feed.","Removing every repeated clock drops the score to 20.","Remove only the duplicate event numbered 09.","Recheck the corrected total of 21 points."],"src":"/camp-film-replay.mp4?v=87b09bc2ad20","poster":"/camp-film-replay.jpg?v=09d1b51b54ec"},"robot":{"beats":["Pick up supplies at the launch pad.","A wide turn misses the street by one tile.","Shorten the approach before turning.","Deliver the supplies and stop inside the target."],"src":"/camp-film-robot.mp4?v=871c6e59f3f0","poster":"/camp-film-robot.jpg?v=ec5d76fae00a"},"space":{"beats":["Three satellites connect five cities.","City B loses its only link.","Move the satellite serving E closer to B.","All five cities reconnect with the same three satellites."],"src":"/camp-film-space.mp4?v=95c3a547fa8a","poster":"/camp-film-space.jpg?v=f5bc560572ee"},"spatial":{"beats":["Place a marker on a 3D object.","Orbit the camera and look for drift.","Tie the marker to the object’s coordinates.","Verify alignment from another angle."],"src":"/camp-film-spatial.mp4?v=102634524ead","poster":"/camp-film-spatial.jpg?v=8170975e81a3"},"stadium":{"beats":["Compare sound at two seating distances.","The far seat moves from 40 to 60 meters.","Delay the nearer signal to match arrival times.","Check the simulated offset of 116.6 milliseconds."],"src":"/camp-film-stadium.mp4?v=d2868803c965","poster":"/camp-film-stadium.jpg?v=1a2eaff09a27"},"teachable":{"beats":["Teach a model to recognize a gear.","Try the same shape in a new color.","Add color variation to the examples.","Test the model with a separate gear."],"src":"/camp-film-teachable.mp4?v=4a2a49ac0e25","poster":"/camp-film-teachable.jpg?v=8886d4af578c"},"teams":{"beats":["Build a three-step ticket check.","A late review blocks verification.","Drop the sparkle effect to keep the test.","Scan, verify and open the gate."],"src":"/camp-film-teams.mp4?v=444ff120203c","poster":"/camp-film-teams.jpg?v=4b5263cb054c"},"tinkercad":{"beats":["Design a stand tilted at 20 degrees.","The charging cable has too little room.","Widen the opening in the model.","Check the clearance and viewing angle together."],"src":"/camp-film-tinkercad.mp4?v=3ecbc9cd8321","poster":"/camp-film-tinkercad.jpg?v=ef3f560e2a9a"},"twin":{"beats":["Map a warehouse route in a digital model.","A blocked aisle cuts the route short.","Plan a detour around the obstruction.","Trace the new route to the delivery bay."],"src":"/camp-film-twin.mp4?v=4002c7e63503","poster":"/camp-film-twin.jpg?v=cd327a0359c5"},"weather":{"beats":["Two wind readings at or above 30 km/h trigger an alert.","The 36 km/h reading comes from yesterday.","Only 31 and 28 km/h are current.","Only one fresh reading qualifies, so no alert yet."],"src":"/camp-film-weather.mp4?v=338b85bf08ec","poster":"/camp-film-weather.jpg?v=76a6cb1ceb8d"},"web":{"beats":["Choose the eight o’clock concert.","Confirm disappears at 320 pixels.","Wrap the button and show keyboard focus.","Press Enter to confirm at both widths."],"src":"/camp-film-web.mp4?v=ad2d266dfe41","poster":"/camp-film-web.jpg?v=b5db9ece6e84"}};
  const independent=new Set(['robot','basketball','space','ocean','concert','museum']);
  const featured=[
    ['flowise','Flowise','AI engineering & agent development'],
    ['game','Scratch','Visual coding'],
    ['python','Python','Software programming'],
    ['pixelpad','PixelPAD','Game development'],
    ['lego-drive','LEGO Robotics','Robotics & engineering']
  ];
  const nextLabs=[
    ['arduino','Arduino','Electronics engineering'],
    ['teachable','Google Teachable Machine','AI & machine learning'],
    ['tinkercad','Tinkercad','3D design & printing'],
    ['web','HTML, CSS & JavaScript','Web development'],
    ['pi','Raspberry Pi','Computer systems'],
    ['jetson','NVIDIA Jetson concepts','Physical AI & computer vision'],
    ['spatial','Spatial computing','Augmented & mixed reality'],
    ['twin','NVIDIA Isaac Sim concepts','Digital twins & simulation'],
    ['meshy','Meshy workflow','Generative 3D modeling']
  ];
  const labTitles=new Map([...featured,...nextLabs].map(([k,t,s])=>[k,t+' · '+s]));
  const ageText=c=>`Ages ${c.ages[0]}–${c.ages[1]}`;
  const guidedTimes=(c,d,compact=false)=>{
    const date=d?d.label:'Ask for the next dates';
    return `<div class="cl-times" data-times="${c.image}">
      <b>${date}${d?' · '+d.time+' Pacific':''}</b>
      <span>Guided on Google Meet${d?' · 3 days':''}</span>
      ${d&&!compact?`<button type="button" data-change-week aria-label="Change dates or time for ${attr(c.name)} and all other camps">Change dates or time</button>`:''}</div>`
  };
  const selfLink=c=>independent.has(c.image)?`<a class="cl-solo" href="/camp-studio?project=${c.image}" data-solo="${c.image}">Start self-paced <span>Free →</span></a>`:'';
  const simpleSample=c=>nextLabs.some(([id])=>c.image===id)||['flowise','pixelpad','lego-drive','ocean','python','concert','game'].includes(c.image);
  const classLinks=group=>group.map(([id,t,s])=>`<a href="/camps?project=${id}" data-show-course="${id}"><strong>${attr(t)}</strong><span>${attr(s)} ↗</span></a>`).join('');
  function parentGuide(){
    return `<section id="parents" aria-label="For parents" class="cl-family">
       <div class="cl-coach"><span class="lp-label">Your coach</span><h2>Find the moment it went wrong.</h2>
       <p>Your coach brings a specialist’s eye to the build. A rover misses a turn? Compare the paths side by side. A game scores twice? Freeze the exact frame. Students learn to spot the cause, test a fix and explain it in their own words.</p></div>
       <div class="cl-faq"><h2>Parent FAQs</h2>
        <details id="day-plan"><summary>How do the two hours work?</summary>
         <p>Sample plan for the 5–7 PM Pacific group. On day one, build a first version. On day two, test a failure. On day three, show what changed.</p>
         <dl>${[['5:00–5:15','Coach demo and today’s goal'],['5:15–5:45','Build with guidance'],['5:45–5:55','Screen break'],['5:55–6:30','Try another approach and compare results'],['6:30–6:50','Test the project with the group'],['6:50–7:00','Save the work and explain one decision']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></details>
        <details><summary>Is my child ready?</summary><p>The age ranges are suggestions. Start with Beginner for a first build. Choose Intermediate for someone comfortable editing a project. Advanced students should be ready to troubleshoot and explain a test. Check the specific starting skill and equipment on each card.</p></details>
        <details><summary>How do groups work?</summary><p>Students in the same time block meet together on Google Meet. Each learner works on one project for three days. There is no fixed enrollment cap. We confirm times by email before payment.</p></details>
        <details><summary>What does camp tuition include?</summary><p>Three two-hour online sessions for one learner, guided project work, a test plan and a final demonstration. Devices, physical kits and third-party accounts or licenses are separate. Check the project’s setup before registering.</p></details>
        <details><summary>How do we enroll?</summary><p>Choose a three-day session, a daily time and a project. Select Request Your Camp Spot and enter an adult’s email address. We’ll confirm availability by email before payment. Sending a request does not reserve a seat.</p></details>
        <details><summary>Can we start without a live class?</summary><p>Six free browser projects have three short rounds each. Pause and return in the same browser, then save a report. These are independent exercises without a coach. <a href="/camp-studio">Choose a self-paced project →</a></p></details>
        <details><summary>What if we have a scheduling or equipment question?</summary><p><a href="/contact?topic=camps">An adult can ask privately</a> before making a payment. Review the switch and refund terms before enrolling: cancel at least 7 days before the first session for a full refund; 2 to 7 days before for a 50% refund or full credit; less than 48 hours before for credit toward a future camp, valid 12 months. Full schedule in our <a href="/terms">Terms of Service</a>. To switch dates or projects, reply to your confirmation email. Your original booking remains in place until the organizer confirms the switch.</p></details>
       </div>
    </section>`
  }
  // Recommend two independent activities, ranking shared ages and subject.
  function followUps(c){
    const score=t=>Math.min(c.ages[1],t.ages[1])-Math.max(c.ages[0],t.ages[0])+(c.theme===t.theme?2:0)+(t.level===c.level?1:0);
    return camps.filter(t=>t!==c&&Math.min(c.ages[1],t.ages[1])>=Math.max(c.ages[0],t.ages[0])).sort((a,b)=>score(b)-score(a)).slice(0,2)
  }
  function projectCard(c,week){
    const i=c.i;
    const clip=films[c.image];
    return `<article data-camp-track="${c.image}" class="lp-card" id="camp-${c.image}">
       <div class="lp-image">${clip?`<img src="${clip.poster}" alt="" loading="lazy" width="960" height="540">`:cover(c.art)}
        <span>${attr(c.theme)}</span>${clip?`<button type="button" data-reel="camp-${c.image}" data-camp-film="${c.image}" aria-haspopup="dialog" aria-label="Preview · 0:10 · Watch the illustrated project for ${attr(c.name)}">▶ &nbsp;Preview · 0:10</button>`:''}</div>
        <div class="lp-card-info camp-track-copy">
        <div class="lp-title"><span class="lp-label">${ageText(c)} · ${c.level}</span><strong>${money(c)}</strong></div>
        <h3>${attr(c.name)}</h3><p>${attr(c.story)}</p>
        ${guidedTimes(c,week)}
        <div class="lp-keep"><span>Take home</span>${attr(c.output)}</div>
        <div class="lp-tools"><span>Start here</span>${attr(c.ready)}</div>
        <div class="lp-tools"><span>What you need</span>${attr(c.equipment)}</div>
        <div class="lp-finish"><span>Finish test</span>${attr(c.goal)}</div>
        <div class="lp-actions">${campAction(i,week?.id)}<button type="button" class="lp-link" data-try-plan="${i}" aria-haspopup="dialog" aria-label="See plan · Three days of ${attr(c.name)}">See plan ↗</button><a class="lp-link" href="/guides?project=${c.image}">Study guide</a></div>
        <p class="camp-reviews"><a href="/school#family-feedback">Read reviews from Pratik’s time at theCoderSchool Pleasanton →</a></p>
        <details class="camp-extra"><summary>Test sheet + two free projects</summary>
        <button type="button" class="lp-link" data-test-sheet="${c.image}">Download test sheet (.txt) ↓</button>
        <p>Try these independently. Check the suggested ages and equipment first.</p>
        ${followUps(c).map(t=>`<a href="/guides?project=${t.image}">${attr(t.name)} · ${ageText(t)} →</a>`).join('')}</details>
        ${selfLink(c)}
        ${simpleSample(c)&&!independent.has(c.image)?`<a class="lp-link" href="${attr(c.sample)}">▶ ${attr(c.tryLabel)}</a>`:''}
       </div></article>`
  }
  function campsPage(){
    const draft=new URLSearchParams(location.search),date=draft.get('week');
    const weeks=remaining(),week=weeks.find(d=>d.id===date)||campSeason.featured(weeks);
    const types=['All',...new Set(camps.map(c=>c.theme))];
    const first=['flowise','game','lego-drive','arduino','teachable','tinkercad','python','pixelpad','web','pi','jetson','spatial','twin','meshy','basketball','robot','blocks','concert','ocean','museum','space'];
    const list=first.map(k=>camps.find(c=>c.image===k)).concat(camps.filter(c=>!first.includes(c.image)));
    return `<div class="lp-season cl-school">
       <section class="winter-track" aria-label="Winter project series">
          <div><h1>Live winter coding camps for ages 7–17</h1>
          <p>Build a project with a coach over three days. Bring home the project, a test sheet and two ideas to try next.</p>
          <p><a href="/school#instructor">Meet Pratik “Parry” Singh</a> · B.S. in Computer Science · Former manager of theCoderSchool Pleasanton</p>
          <p><a href="/school#family-feedback">Pleasanton parent reviews</a> · <a href="/school#sample-report">Sample progress report</a></p></div>
          <aside><b>Need help choosing?</b><a class="intro-action" href="mailto:aperturelearning@proton.me?subject=Free%2030-minute%20camp%20introduction">Request a free 30-minute intro →</a><span>We’ll arrange a time by email.</span></aside>
       </section>
          ${date&&date!=='new'&&!weeks.some(d=>d.id===date)?'<p role="status">That time is unavailable. Review the new dates and time above before registering.</p>':''}
       <section class="lp-dates" aria-label="Winter camp registration">
        <label><span class="cl-status" data-deadline>${week?'Choose a three-day session':'Registration closed'}</span><select data-campweek aria-label="Choose a three-day camp session">${weekOptions(week?.start)}</select></label>
        <div class="camp-hours"><b>Daily time · 7 AM–7 PM Pacific</b><section aria-label="Choose one time for all three days" data-blocks></section></div>
        <div><b>${money()} per learner · 6 live hours</b><span data-clock role="status"></span><span>${campSeason.remaining().length?'Limited Pacific-time slots remaining for January':'Ask about the next session'}</span></div>
       </section>
       <section class="winter-start" aria-label="Featured camp challenges">
        ${[['game','Can a friend beat your game?','Build a level, watch a player get stuck and test a better way to restart.'],['robot','Can your rover go 9 for 10?','Plot a route, fix a missed turn and log ten deliveries in a simulator.'],['ai','Can you fool your AI?','Build a classifier, try an unseen signal and count the false alarms.']].map(([id,title,desc])=>`<a data-show-course="${id}" href="/camps?project=${id}"><img src="${films[id].poster}" alt="" width="320" height="180"><div><small>${ageText(camps.find(c=>c.image===id))} · ${camps.find(c=>c.image===id).level}</small><b>${attr(camps.find(c=>c.image===id).name)}</b><span>${desc}</span><strong>View camp &amp; request a spot →</strong></div></a>`).join('')}
       </section>
       <button type="button" class="camp-more" data-catalog aria-controls="camp-catalog" aria-expanded="false">Explore more projects</button>
       <div id="camp-catalog" hidden>
       <section class="camp-picker" aria-label="Browse camp projects">
         <div><strong>Choose from ${camps.length} winter projects</strong><button type="button" data-shift="-1" aria-label="Previous projects">←</button><button type="button" data-shift="1" aria-label="Next projects">→</button></div>
         <div class="camp-strip">${camps.map(c=>`<a href="/camps?project=${c.image}" data-show-course="${c.image}"><img loading="lazy" width="320" height="180" alt="" src="${films[c.image].poster}"><b>${attr(c.name)}</b><span>${ageText(c)}</span></a>`).join('')}</div>
       </section>
       <details class="cl-line"><summary>Explore courses by technology <span>Flowise, Scratch, Python, PixelPAD, LEGO Robotics + 9</span></summary><div class="cl-line-grid">${classLinks(featured)}${classLinks(nextLabs)}</div></details>
       <div class="lp-shelf" id="camp-launch">
        <div class="lp-section"><h2 id="camp-week" tabindex="-1">Find their project</h2>
          <label class="lp-select">Recommended age<select data-age><option value="">All ages</option>${Array.from({length:11},(_,i)=>`<option value="${i+7}">${i+7} years</option>`).join('')}</select></label>
          <label class="lp-select">Experience<select data-level><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          <label class="lp-select">Format<select data-format><option value="all">All guided</option><option value="solo">Also self-paced</option></select></label>
          <label class="lp-select">Search<input type="search" placeholder="AI, LEGO, music…" data-campfind></label></div>
        <div class="lp-tabs" role="group" aria-label="Filter by project">${types.map((v,i)=>`<button type="button" data-theme="${v}" aria-pressed="${!i}">${attr(v)}</button>`).join('')}<span aria-live="polite" data-count></span></div>
        <div class="cl-target" hidden><span data-selected></span><button data-clear>Show all projects</button></div>
        <div class="lp-grid">${list.map(c=>projectCard(c,week)).join('')}</div>
        <div data-noresults hidden>No projects match those filters. Try a different age or topic. <button data-clear>Show all camps</button></div>
       </div>
       </div>
       <dialog class="lp-dialog" id="camp-example" aria-labelledby="plan-title"><div class="lp-dialog-tools"><span>Guided project</span><button type="button" data-closeplan aria-label="Close camp plan">Close ×</button></div><div class="lp-dialog-body"></div></dialog>
       <div class="cl-summary"><div>An adult requests a spot for one project. We confirm the time by email before payment. Switches are allowed subject to availability. Refunds follow the schedule in our <a href="/terms">Terms of Service</a>.</div><div><a href="#parents" data-family>Meet your coach &amp; FAQs</a><a href="#day-plan" data-day>Sample session</a></div></div>
       ${parentGuide()}
       <a class="cl-pass" href="/passport"><span><b>Technology Passport</b> Keep your test results, see the next skill or test into a course.</span><strong>Open dashboard →</strong></a>
       <section class="lp-lead lp-camp-lead">${cover('brickworks','Golden robot on a city delivery course',true)}
        <div><span class="lp-eyebrow">Online winter camps · Recommended ages 7–17</span>
          <h2>Show what<br><em>changed.</em></h2>

          <p>Start with your own idea or a camp challenge. On day one, save a working first version. On day two, test a change with your coach. On day three, show your family both versions and explain the results.</p>
          <div class="lp-actions"><button class="lp-cta" data-browse>Choose dates · ${money()} ↑</button><a class="lp-mini" href="/camp-studio">Self-paced · Free →</a></div>
        </div>
       </section>
       ${typeof engineeringShow==='undefined'?'':engineeringShow.gallery(true)}
       <div class="lp-note">Aperture teaches independently. Tool names describe the projects and do not imply sponsorship. An adult should check any account requirements before camp. No physical kit is included.</div>
       <section class="lp-gift"><span class="lp-label">Free starter kit</span><h2>Make a dancer hit the beat.</h2><p>Try the eight-beat challenge, then keep the Scratch project. No signup needed.</p><a class="lp-cta" href="/free-kit">Open the kit →</a></section>
    </div>`
  }
  function screenFilm(c,week,opener,show,root){
    const clip=films[c.image], d=document.createElement('dialog'), k=c.image;
    d.className='clip-modal cl-picture'; d.setAttribute('aria-labelledby','cl-movie-title');
    const beats=clip.beats, tags=['The brief','The setback','The change','The test'];
    d.innerHTML=`<div class="clip-heading"><h2 id="cl-movie-title">${attr(c.name)}</h2><button type="button" aria-label="Close demonstration" autofocus>×</button></div>
      <div class="cl-theater"><div class="cl-screen"><video width="1280" height="720" playsinline controls preload="metadata" aria-label="Illustrated project preview with original music" aria-describedby="cl-text" poster="${clip.poster}" src="${clip.src}"></video></div>
      <div class="cl-words"><div class="cl-chapter"><b data-beat></b><span data-now></span></div>
      <p hidden data-failure>Can’t play right now. Read the four steps below or open the plan.</p>
      <details id="cl-text"><summary>Read the demo · 10 seconds</summary><ol>${beats.map((b,i)=>`<li><b>${tags[i]}</b> ${attr(b)}</li>`).join('')}</ol></details>
      ${guidedTimes(c,week,true)}<div class="lp-actions">${campAction(c.i,week?.id)}<button type="button" class="lp-link" data-plan>See plan ↗</button>${selfLink(c)}</div></div></div>`;
    root.append(d);
    const video=$('video',d),label=$('[data-beat]',d),message=$('[data-now]',d);
    let last=-1;
    function update(){
      const i=Math.min(3,Math.floor(video.currentTime/2.5));
      if(last===i)return;
      last=i;label.textContent=tags[i]+' · '+(i+1)+'/4';message.textContent=beats[i]
    }
    video.addEventListener('error',()=>{$('[data-failure]',d).hidden=false;$('#cl-text',d).open=true});
    video.ontimeupdate=video.onseeked=update;update();video.volume=.65;
    let openPlan=false;
    $('[data-plan]',d).onclick=()=>{openPlan=true;d.close()};
    $('.clip-heading button',d).onclick=()=>d.close();
    d.onclick=e=>{if(e.target===d)d.close()};
    d.onclose=()=>{
      video.pause();video.removeAttribute('src');video.load();d.remove();
      if(opener.isConnected){opener.focus({preventScroll:true});if(openPlan)show(c.i)}
    };
    d.showModal();video.play().catch(()=>{});return d
  }
  function mountCamps(){
    const root=$('.cl-school'),select=$('[data-campweek]',root),dialog=$('#camp-example',root),level=$('[data-level]',root),tabs=$$('[data-theme]',root);
    const search=$('[data-campfind]',root),age=$('[data-age]',root),format=$('[data-format]',root),grid=$('.lp-grid',root);
    const byId=new Map(camps.map(c=>[c.image,c])),url=new URL(location.href);
    let theme=tabs.find(t=>t.dataset.theme.toLowerCase().split(' ')[0]===url.searchParams.get('theme'))?.dataset.theme||'All';
    let only=byId.get(url.searchParams.get('project'))?.image||'';
    if(url.searchParams.get('format')==='solo')format.value='solo';
    if(only){theme='All';format.value='all'}
    const jump=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start'})};
    function remember(){
      const u=new URL(location.href);
      for(const [key,v] of Object.entries({project:only,catalog:!only&&!catalog.hidden?'all':'',theme:theme==='All'?'':theme.toLowerCase().split(' ')[0],week:active?.id,format:format.value==='solo'?'solo':''})){
        if(v)u.searchParams.set(key,v);else u.searchParams.delete(key)
      }
      history.replaceState(history.state,'',u);
    }
    const catalog=$('#camp-catalog',root),toggle=$('[data-catalog]',root);
    function expandCatalog(open){
      catalog.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent=open?'Hide project list':'Explore more · See all '+camps.length+' projects ↓';
    }
    const strip=$('.camp-strip',root);
    for(const arrow of $$('[data-shift]',root))arrow.onclick=()=>strip.scrollBy({left:Number(arrow.dataset.shift)*strip.clientWidth*.85});
    function filter(){
      for(const tile of strip.children){
        tile.setAttribute('aria-current',String(tile.dataset.showCourse===only));
        tile.href='/camps?project='+tile.dataset.showCourse+'&week='+encodeURIComponent(active?.id||'');
      }
      let count=0;
      const term=search.value.trim().toLowerCase(),years=Number(age.value);
      for(const el of $$('[data-camp-track]',grid)){
        const c=byId.get(el.dataset.campTrack);
        const matches=(!only||only===c.image)&&(!years||(years>=c.ages[0]&&years<=c.ages[1]))&&
          (format.value!=='solo'||independent.has(c.image))&&(!level.value||level.value===c.level)&&
          (theme==='All'||theme===c.theme)&&
          [c.name,c.theme,c.story,c.equipment,c.output,c.ready,labTitles.get(c.image)].join(' ').toLowerCase().includes(term);
        el.hidden=!matches;if(matches)count++
      }
      for(const b of tabs)b.setAttribute('aria-pressed',String(theme===b.dataset.theme));
      $('[data-count]',root).textContent=count+' of '+camps.length+' projects';
      $('[data-noresults]',root).hidden=count>0;
      $('.cl-target',root).hidden=!only;
      $('[data-selected]',root).textContent=only?(labTitles.get(only)||byId.get(only).name):'';
      grid.classList.toggle('cl-one',!!only);
      catalog.classList.toggle('one-project',!!only);
      $('#camp-week',root).textContent=only?'Your selected project':'Find their project';
    }
    let active=remaining().find(d=>d.id===url.searchParams.get('week')),player=null,timeout;
    const times=$('[data-blocks]',root);
    function sync(hour=active?.hour){
      const weeks=remaining();
      if(!weeks.some(d=>d.start===select.value)||select.options.length!==new Set(weeks.map(d=>d.start)).size)
        select.innerHTML=weekOptions(select.value);
      const choices=weeks.filter(d=>d.start===select.value);
      active=choices.find(d=>d.hour===hour)||campSeason.featured(choices);
      const keys=choices.map(d=>d.id.slice(-2)).join(',');
      if(times.dataset.keys!==keys){
        times.dataset.keys=keys;
        times.innerHTML=choices.map(d=>`<button type="button" data-camptime="${d.id.slice(-2)}">${d.time}</button>`).join('');
      }
      for(const b of times.children)b.setAttribute('aria-pressed',String(Number(b.dataset.camptime)===active.hour));
      for(const tile of $$('[data-show-course]',root))tile.href='/camps?project='+tile.dataset.showCourse+'&week='+encodeURIComponent(active?.id||'');
      $('[data-deadline]',root).textContent=active?'Choose a three-day session':'Registration closed';
      $('[data-clock]',root).textContent=active?active.name+' · '+active.time+' PST':'New times to be confirmed';
      for(const el of $$('[data-times]',root))el.outerHTML=guidedTimes(byId.get(el.dataset.times),active,!el.closest('.lp-card'));
      for(const a of $$('[data-reserve]',root)){
         a.href=campSeason.link(camps[a.dataset.reserve].image,active?.id);
         a.firstChild.textContent=active?'Request Your Camp Spot ':'Ask for new dates ';
      }
      for(const el of $$('[data-daily]',root))el.textContent=dayLabel(active,Number(el.dataset.daily));
      clearTimeout(timeout);
      if(active)timeout=setTimeout(sync,Math.min(2147483000,50+weeks[0].cutoff-Date.now()))
    }
    const reset=()=>{search.value='';level.value='';only='';age.value='';format.value='all';theme='All'};
    const refresh=()=>{only='';filter();remember()};
    toggle.onclick=()=>{
      const show=catalog.hidden;
      reset();expandCatalog(show);refresh();
      if(show) jump($('#camp-week',root));
    };
    tabs.forEach(b=>b.onclick=()=>{theme=b.dataset.theme;refresh()});
    level.onchange=age.onchange=format.onchange=refresh;
    search.oninput=()=>{if(only)refresh();else filter()};
    $$('[data-clear]',root).forEach(b=>b.onclick=()=>{reset();refresh();jump($('#camp-week'))});
    $$('[data-show-course]',root).forEach(a=>a.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();reset();only=a.dataset.showCourse;expandCatalog(true);filter();remember();jump($('#camp-week'))
    });
    for(const [name,id] of [['family','parents'],['day','day-plan']]){
      $('[data-'+name+']',root).onclick=e=>{
        e.preventDefault();e.stopPropagation();
        const el=$('#'+id,root);if(name==='day')el.open=true;el.tabIndex=-1;jump(el)
      }
    }
    root.addEventListener('click',e=>{
      if(e.target.closest('[data-change-week],[data-browse]')){select.focus({preventScroll:true});$('.lp-dates',root).scrollIntoView({block:'start'})}
    });
    for(const b of $$('[data-test-sheet]',root))b.onclick=()=>{
      const c=byId.get(b.dataset.testSheet);
      printPlan(c.name+' | Test sheet',[
        'Goal — '+c.goal,'Setup — '+c.equipment,'Keep a copy of your first attempt.',
        ...guides[c.image].days.map((task,i)=>'Day '+(i+1)+' — '+task),
        '1. Before — What did you expect? What happened instead? ____________________',
        '2. Change — What one thing did you change? ____________________',
        '3. After — Repeat the same test. Record the new result. ____________________',
        'Show both versions. What evidence supports your decision? What still needs work?',
        'Two independent projects to try next',
        ...followUps(c).map(t=>t.name+' — https://aperture-technology-group.pages.dev/guides?project='+t.image)
      ].join('\n\n'))
    };
    times.onclick=e=>{
      const b=e.target.closest('[data-camptime]');
      if(b){sync(Number(b.dataset.camptime));remember()}
    };
    select.onchange=()=>{sync();remember()};
    const dayLabel=(week,i)=>{
      if(!week)return 'Day '+(i+1);
      const d=new Date(week.start+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);
      return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
    };
    function show(index){
      sync();const c=camps[index],lesson=guides[c.image],days=lesson?.days||[c.prep,c.build,c.goal];
      const labels=days.map((_,i)=>dayLabel(active,i));
      $('.lp-dialog-body',dialog).innerHTML=`<div class="lp-section"><h2 id="plan-title">${attr(c.name)}</h2><strong>${money(c)}</strong></div>
       <span class="lp-label">${ageText(c)} · ${c.level}</span>
       <p class="cl-question">${attr(lesson?.question||c.story)}</p>${guidedTimes(c,active,true)}
       <div class="cl-brief"><div><b>Starting skill</b>${attr(c.ready)}</div><div><b>Equipment</b>${attr(c.equipment)}</div></div>
       <div class="lp-actions">${campAction(index,active?.id)}${selfLink(c)}${simpleSample(c)?`<a class="lp-link" href="${attr(c.sample)}">${attr(c.tryLabel)} ↗</a>`:''}</div>
       ${['game','python'].includes(c.image)?editors(c.image):''}
       ${window.apertureStudy?.companion(c.image)||''}
       ${planShell(true)}
       <a class="cl-pass" href="/passport?course=${c.image}"><span><b>Skill check</b> Try a project decision and save the result on this device.</span><strong>Open Passport →</strong></a><div class="cl-notes"><div><b>How your coach helps</b>${attr(lesson?.coaching||c.fix)}</div><div><b>Portfolio evidence</b>${attr(lesson?.proof||c.output)}</div><div><b>Practice the interview</b>${attr(lesson?.bridge||c.goal)}</div></div>
       <div class="lp-actions">${campAction(index,active?.id)}<a class="lp-link" href="/camps?project=${c.image}${active?'&amp;week='+active.id:''}">Link to this project ↗</a></div>`;
      mountPlan($('[data-method]',dialog),{...c,prep:days[0],build:days[1],test:days[2],proof:lesson?.proof||c.output,scope:'Keep the first result for comparison',artifact:c.output,lesson,dates:()=>active},true);
      $$('.lp-stage .lp-label',dialog).forEach((el,i)=>el.innerHTML=`Day ${i+1} <span data-daily="${i}">${attr(labels[i])}</span>`);
      dialog.showModal();dialog.scrollTop=0
    }
    $$('[data-try-plan]',root).forEach(b=>b.onclick=()=>show(+b.dataset.tryPlan));
    $('[data-closeplan]',root).onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    $$('[data-camp-film]',root).forEach(b=>b.onclick=()=>{
      sync();player=screenFilm(byId.get(b.dataset.campFilm),active,b,show,root)
    });
    function returnToTab(){if(!document.hidden){sync();remember()}}
    document.addEventListener('visibilitychange',returnToTab);
    window.addEventListener('pageshow',returnToTab);
    cleanup=()=>{clearTimeout(timeout);player?.close();document.removeEventListener('visibilitychange',returnToTab);window.removeEventListener('pageshow',returnToTab)};
    const initialOpen=!!only||format.value==='solo'||theme!=='All'||url.searchParams.get('catalog')==='all'||['#camp-week','#camp-launch'].includes(url.hash);
    expandCatalog(initialOpen);sync();filter();
    if(initialOpen)requestAnimationFrame(()=>{if(root.isConnected)jump($('#camp-week',root))});
  }
  function goals(isCollege){
    const schools=directorySources.schools,employers=directorySources.employers;
    const rows=isCollege?schools:employers;
    const order=isCollege?['stanford','mit','berkeley','harvard','ucla','yale','cornell','princeton']:['google','nvidia','apple','microsoft','amazon','adobe','stripe','netflix'];
    const sorted=[...order.map(k=>rows.find(x=>x[1]===k)),...rows.filter(x=>!order.includes(x[1]))];
    const primary=new Map(isCollege?colleges:roles.map(r=>[r[0],r[3]]));
    return sorted.map(([name,key,category,info,url])=>({name,key,category,info,link:url||primary.get(name),icon:brandMarks[key][0]}))
  }
  function prep(college){
    const all=goals(college),kind=college?'college':'industry';
    return `<div class="lp-prep" data-prep="${kind}">
    <section class="lp-lead">${cover(college?'builder':'horizon','',true)}
       <div><span class="lp-eyebrow">${college?'College applications':'Internship prep'} · Live 1:1 on Google Meet</span>
       <h1>${college?'More than<br><em>a list of clubs.</em>':'Go beyond<br><em>the résumé.</em>'}</h1>
       <p>${college?'Bring one project and a program you care about. Draft an activities entry, select portfolio evidence and practice a college interview.':'Bring a listing and one project. Write a résumé bullet, plan a portfolio case and rehearse your answer to a tough follow-up.'}</p>
       ${sessions(college)}<p class="lp-extra">90 minutes includes a mock interview, feedback and a second try.</p></div>
    </section>
    <a class="wk-invite" href="${college?'/college-lab':'/internship-lab'}"><b>${college?'Practice an application':'Try an intern assignment'}</b><span>${college?'4 cases · Activities, portfolios and interviews':'6 cases · Code, analytics and project delivery'} →</span></a>
    <section class="lp-targets">
      <div class="lp-section"><h2>${college?'Where do you want to study?':'Where do you want to work?'}</h2><a class="lp-link" href="${college?'/colleges':'/employers'}">${all.length} official ${college?'admissions':'career'} pages ↗</a></div>
      <p>Choose a ${college?'college':'company'} to shape a practice plan. These practice plans are written by Aperture. Admission and hiring decisions belong to each organization.</p>
      <div class="lp-brands" role="group" aria-label="Choose a practice target">${all.slice(0,8).map((x,i)=>`<button type="button" data-destination="${i}" aria-pressed="${i===0}"><img width="32" height="32" src="/logos/${x.icon}" alt=""><span>${attr(({stanford:'Stanford',berkeley:'UC Berkeley',harvard:'Harvard',yale:'Yale',cornell:'Cornell',princeton:'Princeton'})[x.key]||x.name)}</span></button>`).join('')}</div>
      <div class="lp-practice">
        <div><label>${college?'Choose from all 20 colleges':'Choose from all 20 companies'}<select data-organization>${all.map((row,i)=>`<option value="${i}">${attr(row.name)}</option>`).join('')}</select></label>
        <label>${college?'Application focus':'Role focus'}<select data-focus>${(college?['Activities & leadership','Engineering & computing','Design & communication','Community impact']:['Software engineering','AI & data','Operations & project management','Product & design']).map((name,i)=>`<option value="${i}">${attr(name)}</option>`).join('')}</select></label>
        <a class="lp-link" data-official target="_blank" rel="noopener noreferrer"></a></div>
        <div aria-live="polite" data-assignment></div>
      </div>
    </section>
    ${planShell()}
    <div class="lp-apply-links"><a href="#pathways/${kind}">See how we prepare an applicant →</a><a href="/portfolio">See a portfolio →</a><a href="/contact?topic=coaching">Ask your coach →</a></div></div>`
  }
  function mountPrep(root){
    const college=root.dataset.prep==='college',all=goals(college);
    const tracks=college?[
     ['Lead a team','Name one decision you owned and how teammates responded.','Draft one activities entry in your own words','Compare with a teammate’s account of the same decision.','A draft credits the whole result to one person','Separate your action from the team outcome'],
     ['Build a prototype','Which failed test changed the design?','Connect a design choice to one course interest','Show a test result before and after your change.','Your latest prototype is unfinished','Keep the first working part and explain its limit'],
     ['Tell a visual story','What did a first viewer misunderstand?','Select a draft, a critique and the revision','A new reader can point to the change and its reason.','You cannot publish a teammate’s sketch','Use your own sketches and explain the collaboration'],
     ['Improve a public space','Who could not use the first version?','Explain a change you made after listening to a user','Use a recorded observation without disclosing someone’s identity.','One observation contradicts your conclusion','Narrow the claim and preserve the contrary evidence']
    ]:[
     ['Debug a service','How did you catch the same request being counted twice?','Write a résumé bullet about the bug and your fix','A duplicate counts once and two separate requests count twice.','The demo fails on the second attempt','Keep the failing test and show the fix locally'],
     ['Evaluate a model','What happened when you tested a new example?','Compare one baseline and one revised model','Show errors on the same held-out cases.','A high average conceals a missed category','Report errors per category before claiming an improvement'],
     ['Lead a release','What did you change when delivery slipped?','Map a dependency and give the handoff an owner','Show what ran in parallel and which review stayed mandatory.','A reviewer has two meetings at the same time','Move the independent work forward and reserve the review'],
     ['Design for a user','How did your first playtest change the interface?','Pair an observed problem with one revision','A second user completes the task without coaching.','The research notes contain personal details','Replace the notes with an anonymous example']
    ];
    const org=$('[data-organization]',root),focus=$('[data-focus]',root),buttons=$$('[data-destination]',root),a=$('[data-official]',root);
    function refresh(){
      const row=all[Number(org.value)],[title,question,build,goal,delay,fix]=tracks[Number(focus.value)];
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.destination===org.value));
      a.textContent= row.name+(college?' admissions':' careers')+' ↗';a.href=row.link;
      const prep=college?'Read the official program page and choose one interest.':'Find a current listing and highlight one requirement.';
      $('[data-assignment]',root).innerHTML=`<span class="lp-label">Independent practice · ${attr(row.name)}</span><h3>${title}</h3><p>${prep} ${build}.</p><b>“${question}”</b><p>${goal}</p><a class="lp-cta" href="/book?minutes=${college?'60&focus=college':'90'}">${college?'Book application prep · $250':'Book interview practice · $300'} →</a>`;
      const slot=$('[data-method]',root);
      $('input',slot).checked=false;$$('input',slot).forEach(n=>n.checked=false);
      mountPlan(slot,{name:row.name+' — '+title,owner:'Applicant',partner:'Coach',scope:college?'One program, one personal connection':'One job requirement',prep,build,output:college?'Activities entry and supporting project':'Résumé bullet with project evidence',test:'Rehearse the answer and ask for one follow-up',goal,delay,fix,proof:question});
    }
    buttons.forEach(b=>b.onclick=()=>{org.value=b.dataset.destination;refresh()});
    org.onchange=focus.onchange=refresh;refresh()
  }
  function freeKit(){
     return `<div class="lp-kit"><div class="lp-section"><div><span class="lp-label">Free project kit · Scratch · No signup</span><h1>Eight beats to opening night.</h1></div><a class="lp-cta" href="/camps">Find a live camp · ${money()} →</a></div>
       <p>The stage is set but the dancer missed her cue. Repair the rhythm, play your show and export an editable Scratch project. Keep the file even if you never book.</p>
       ${editors('game')}
       <div id="beat-studio"></div>
       <section class="lp-gift"><span class="lp-label">The next project is yours</span><h2>Build a game with a live coach.</h2><p>${campSeason.schedule} · ${money()} per learner</p><div class="lp-actions"><a class="lp-cta" href="${campSeason.link('game',campSeason.featured()?.id)}">Request Your Camp Spot →</a><a class="lp-mini" href="/camps">Compare all 35 camps ↗</a></div></section></div>`
  }
  function connect(page,id,app){
    const intro=$('[data-prep]',app);
    if(intro)mountPrep(intro);
    if(page==='python-lab')cleanup=window.skylineLab?.mount(app.querySelector('.sk'));
    if(page==='internship-lab'||page==='college-lab')window.practiceDesk?.mount(app.querySelector('.wk'));
    if(page==='coding')app.insertAdjacentHTML('afterbegin',editors()+'<a class="wk-invite" href="/python-lab"><b>Play Skyline Relay</b><span>6 Python challenges · PixelPAD companion →</span></a>');
    if(page==='free-kit')cleanup=window.mountEncoreStudio?.();
    if(page==='technology'&&id==='scratch')app.insertAdjacentHTML('afterbegin',editors('game'));
    if(page==='project'&&tracks[id]&&/Scratch|Python/.test(tracks[id][2]))app.insertAdjacentHTML('afterbegin',editors(tracks[id][2].includes('Scratch')?'game':'python'));
    if(page==='deep-sea')cleanup=window.deepSeaLab?.mount(app.querySelector('.ds'));
    if(['coding','kits','project','pace','curriculum','subjects','portfolio','partnerships','instruction','enterprise','technology','basketball','terrain','pathways','ai','delivery','projects','role'].includes(page)&&!$('[data-method]',app)&&!(page==='portfolio'&&id==='edit')){
       const examples={ai:'ai',terrain:'robot',projects:'ai',technology:'blocks',basketball:'basketball',kits:({'buzzer-lab':'basketball','brickbot-rally':'robot','neon-run':'python','checkpoint-circuit':'racing'})[id]||'bridge',coding:'game',subjects:'basketball',enterprise:'teams',partnerships:'teams',delivery:'teams',instruction:'teams',role:'teams',pathways:'teams',portfolio:'teams'};
       const target=camps.find(c=>c.image===examples[page])||camps.find(c=>c.track===Number(id))||camps[11];
       let model={...target};
       if(['role','pathways','portfolio'].includes(page))model={name:'Application evidence',prep:'Identify one request and your role',build:'Match a personal contribution to an artifact',output:'A project summary with one clear example',delay:'A team result hides your contribution',fix:'Describe your own action and credit the team',goal:'A reviewer can explain your contribution and check it.',test:'Ask a reader to explain what you did',owner:'Applicant',partner:'Reviewer',proof:'Feedback and a revised answer'};
       if(page==='project'&&tracks[id])model={...model,name:tracks[id][0],output:tracks[id][3],build:'Build '+tracks[id][3],goal:tracks[id][4]};
       app.insertAdjacentHTML('beforeend',`<details class="lp-expand"><summary>Plan a project · ${attr(model.name)}</summary>${planShell()}</details>`);
       mountPlan($('.lp-expand [data-method]',app),model)
    }
  }
  function unmount(){if(typeof cleanup==='function')cleanup();cleanup=null;const dlg=$('#camp-example[open]');if(dlg)dlg.close()}
  return {campsPage,mountCamps,prep,connect,freeKit,unmount,units,campAction}
})();