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

;
const downloadFiles = {
  "college-kit.md": "# Application Portfolio Kit\n\nSave a private copy of this Markdown file. Edit it in a text editor, duplicate the blank rows as needed and replace the examples with your own work. Keep names, contact details and confidential materials out of any copy you share for review.\n\n## Fictional essay revision\n\n**Draft 1**\n\nRobotics taught me perseverance and teamwork.\n\n**Feedback**\n\nDescribe a failed trial and specify what you did.\n\n**Draft 2**\n\nOur rover missed the second turn in six trials. I covered its sensor with cardboard to test whether glare was the cause. My teammate logged the runs, and we changed the calibration together.\n\n**What changed**\n\nThe second draft separates the writer\u2019s experiment from the teammate\u2019s logging. It treats glare as a hypothesis. To say glare caused the missed turns, the writer would need a comparison that held calibration and other conditions steady. This fictional essay has its own trial record, separate from the rover kit simulation.\n\n### Try a revision\n\nChoose one sentence that makes a broad claim. Ask a reader what they would need to see to believe it. Replace the claim with a moment you remember, an action you took and a detail you can verify.\n\n- My original sentence \u2014 _____\n- What my reader asked \u2014 _____\n- One detail I can verify \u2014 _____\n- My revised passage \u2014 _____\n- What another person contributed \u2014 _____\n\n## Revision log\n\nAdd a row whenever feedback changes a draft. Keep the earlier wording so your reviewer can compare versions.\n\n| Draft | Reader feedback | Change I made | Evidence or location | Next check |\n| --- | --- | --- | --- | --- |\n| Example 1 \u2192 2 | Show a failed trial | Added the second turn and the cardboard test | Practice notebook, entry 3 | Check who recorded the trials |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Application calendar\n\nStart from each program\u2019s official admissions page. Record its deadline, time zone and the date you checked it. Track your own earlier milestones separately. The practice schedule below uses relative dates only.\n\n| School and program | Official URL | Checked on | Published deadline and time zone | Status |\n| --- | --- | --- | --- | --- |\n| _____ | _____ | _____ | _____ | _____ |\n\n| Milestone | Owner | Depends on | Target | Completion evidence |\n| --- | --- | --- | --- | --- |\n| Example recommendation request | Student | Program requirements checked | Four weeks before the deadline | Request acknowledged |\n| Example first draft review | Student and reader | First draft saved | Two weeks before the deadline | Feedback in revision log |\n| Example final deadline check | Student | Official program page located | Before submission | Date and time zone reconfirmed |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Activities inventory\n\nUse one row per activity. Separate what you did from what your team accomplished. Use dates and time commitments you can support.\n\n| Activity | Dates and time | My role | My action | Team outcome | Supporting artifact |\n| --- | --- | --- | --- | --- | --- |\n| Example robotics team | Four spring sessions | Sensor tester | Tried a cardboard shade | Team changed calibration after repeated misses | Practice notebook, entry 3 |\n| _____ | _____ | _____ | _____ | _____ | _____ |\n\n## Recommendation checklist\n\n- [ ] Check how many recommendations the program accepts and who may write them.\n- [ ] Ask the recommender and confirm the deadline, time zone and submission method.\n- [ ] Offer a short activity summary and one example of work they observed.\n- [ ] Confirm that the invitation arrived. Record the portal status without copying a confidential letter.\n\nRequest date _____ \u00b7 Reminder date _____ \u00b7 Submission status _____\n\n## Portfolio evidence worksheet\n\nUse one row for each claim a reviewer might question. Choose a specific page, trial or timestamp. Check that the reader can access the artifact without seeing anyone else\u2019s personal information.\n\n| Claim | Artifact and location | What a reviewer can verify | Limit of the evidence | Next action |\n| --- | --- | --- | --- | --- |\n| Example \u2014 I tested a shade over the sensor | Practice notebook, entry 3, sketch B | The sketch records the shade and sensor position | Calibration also changed, so the effect of glare is uncertain | Plan two runs with calibration held constant |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Ready for review\n\n- [ ] Both drafts and one revision-log entry show how feedback changed my writing.\n- [ ] The calendar identifies an official source, a checked deadline, an owner and a next action.\n- [ ] My activity entry distinguishes my contribution from the team result.\n- [ ] I recorded the recommendation requirements and the next step.\n- [ ] A reader can find the evidence for one claim and explain what remains uncertain.\n\nIf a box is open, record the missing evidence and the next action before calling the packet complete. This is a writing and organization exercise. Each program sets its own application requirements.\n",
  "route-planner.py": "\"\"\"Campus Pathfinder, a standalone routing exercise for Python 3.9+.\n\nRun \"python3 route-planner.py\" to check the examples and see the default route.\nTry \"python3 route-planner.py --via Garden --budget 8 --close Library:Quad\"\nor \"python3 route-planner.py --step-free --to Dorms\". Use --help for options.\nAll travel times and accessibility information describe a fictional campus.\n\"\"\"\nimport argparse\nfrom heapq import heappop, heappush\n\n# Two-way paths: endpoint, endpoint, minutes, includes stairs.\nPATHS = (\n    (\"Library\", \"Quad\", 2, True),\n    (\"Library\", \"Lab\", 4, False),\n    (\"Quad\", \"Lab\", 2, False),\n    (\"Quad\", \"Union\", 2, False),\n    (\"Lab\", \"Union\", 3, False),\n    (\"Quad\", \"Garden\", 3, False),\n    (\"Garden\", \"Gate\", 2, False),\n    (\"Gate\", \"Union\", 3, False),\n    (\"Lab\", \"Studio\", 2, False),\n    (\"Studio\", \"Dorms\", 3, False),\n    (\"Union\", \"Dorms\", 2, True),\n    (\"Gate\", \"Dorms\", 4, False),\n    (\"Garden\", \"Union\", 4, False),\n    (\"Studio\", \"Union\", 3, False),\n)\nGRAPH = {}\nfor left, right, minutes, stairs in PATHS:\n    GRAPH.setdefault(left, {})[right] = (minutes, stairs)\n    GRAPH.setdefault(right, {})[left] = (minutes, stairs)\n\n\ndef shortest_route(start, destination, closed=(), *, step_free=False, via=None):\n    \"\"\"Return (minutes, path) or None. Prefer fewer hops, then alphabetical order.\n\n    The state is (location, required_stop_visited). The same location can be\n    useful again after collecting the stop, for example on an out-and-back trip.\n    \"\"\"\n    for node in (start, destination) + (() if via is None else (via,)):\n        if node not in GRAPH:\n            raise ValueError(f\"Unknown location: {node}\")\n\n    blocked = set()\n    for a, b in closed:\n        if b not in GRAPH.get(a, {}):\n            raise ValueError(f\"Unknown path: {a} to {b}\")\n        blocked.add(frozenset((a, b)))\n\n    queue = [(0, 0, (start,), via is None or start == via)]\n    visited = set()\n    while queue:\n        duration, hops, route, stopped = heappop(queue)\n        node = route[-1]\n        state = (node, stopped)\n        if state in visited:\n            continue\n        visited.add(state)\n        if node == destination and stopped:\n            return duration, route\n        for neighbor, (cost, stairs) in GRAPH[node].items():\n            if (step_free and stairs) or frozenset((node, neighbor)) in blocked:\n                continue\n            next_stopped = stopped or neighbor == via\n            if (neighbor, next_stopped) not in visited:\n                heappush(queue, (duration + cost, hops + 1, (*route, neighbor), next_stopped))\n    return None\n\n\ndef budget_note(duration, budget):\n    \"\"\"Keep the fastest feasible route visible even when it exceeds the budget.\"\"\"\n    difference = budget - duration\n    if difference == 0:\n        return \"Exactly on budget\"\n    if difference < 0:\n        return f\"{-difference} min over budget\"\n    return f\"{difference} min to spare\"\n\n\ndef run_checks():\n    \"\"\"Check closures, accessibility, stops, ties, round trips and budget boundaries.\"\"\"\n    def plan(**options):\n        return shortest_route(\"Library\", \"Union\", **options)\n\n    detour = (7, (\"Library\", \"Lab\", \"Union\"))\n    assert plan() == (4, (\"Library\", \"Quad\", \"Union\"))\n    assert plan(closed=[(\"Quad\", \"Library\")]) == detour\n    assert plan(step_free=True) == detour\n    assert plan(closed=[(\"Library\", \"Lab\"), (\"Library\", \"Quad\")]) is None\n    assert plan(closed=[(\"Library\", \"Lab\")], step_free=True) is None\n    assert plan(via=\"Garden\") == (9, (\"Library\", \"Quad\", \"Garden\", \"Union\"))\n    assert plan(via=\"Library\") == plan(via=\"Union\") == plan()\n    assert shortest_route(\"Library\", \"Gate\") == (7, (\"Library\", \"Quad\", \"Garden\", \"Gate\"))\n    assert shortest_route(\"Lab\", \"Lab\") == (0, (\"Lab\",))\n    assert shortest_route(\"Lab\", \"Lab\", via=\"Quad\") == (4, (\"Lab\", \"Quad\", \"Lab\"))\n    assert budget_note(9, 8) == \"1 min over budget\"\n    assert budget_note(4, 4) == \"Exactly on budget\"\n    assert budget_note(7, 8) == \"1 min to spare\"\n\n\ndef parse_path(value):\n    a, _, b = value.partition(\":\")\n    if b not in GRAPH.get(a, {}):\n        raise argparse.ArgumentTypeError(\"Use two connected locations, e.g. Library:Quad\")\n    return a, b\n\n\ndef main():\n    parser = argparse.ArgumentParser(description=\"Find a route across a fictional campus.\")\n    parser.add_argument(\"--from\", dest=\"start\", choices=GRAPH, default=\"Library\")\n    parser.add_argument(\"--to\", choices=GRAPH, default=\"Union\")\n    parser.add_argument(\"--via\", choices=GRAPH, help=\"Required stop, with no dwell time.\")\n    parser.add_argument(\"--step-free\", action=\"store_true\", help=\"Exclude all stairs.\")\n    parser.add_argument(\"--close\", type=parse_path, action=\"append\", default=[],\n                        metavar=\"A:B\", help=\"Close a two-way path. Repeat to close more.\")\n    parser.add_argument(\"--budget\", type=int, default=8, help=\"Minutes available to walk.\")\n    parser.add_argument(\"--check\", action=\"store_true\", help=\"Only run the built-in checks.\")\n    options = parser.parse_args()\n    if options.budget < 0:\n        parser.error(\"Budget must be zero or greater.\")\n    if __debug__:\n        run_checks()\n        print(\"All 13 checks passed.\")\n    elif options.check:\n        parser.error(\"Run without Python's -O flag to enable assertions.\")\n    if options.check:\n        return\n\n    result = shortest_route(options.start, options.to, options.close,\n                            step_free=options.step_free, via=options.via)\n    if result is None:\n        print(\"No route. Reopen a path or change the trip.\")\n        return\n\n    minutes, route = result\n    print(\" → \".join(route))\n    print(f\"{minutes} min · {budget_note(minutes, options.budget)}\")\n    baseline, _ = shortest_route(options.start, options.to)\n    print(f\"Extra walking time versus the unrestricted route: {minutes - baseline} min\")\n\n\nif __name__ == \"__main__\":\n    main()\n",
  "tasks.csv": "Name,Description\nRecord baseline route,Student records Library to Quad to Union with total travel time in minutes.\nImplement closure handling,Student removes closed edges from traversal and documents the detour.\nRun acceptance checks,Student runs baseline closure and unreachable checks and saves output.\nReview portfolio evidence,Reviewer waits for acceptance checks then verifies screenshot and test log.\n",
  "robot-kit.md": "# Robot Delivery Kit\n\nBuild a rover that follows a marked course and stops in a finish box. Compare two sensor settings under the same low light. Allow 4–6 hours.\n\n**Pass criterion.** At least nine of ten unassisted runs must stay on course, reach the finish box within 30 seconds, and stop inside it. A missed turn, manual correction, or timeout counts as a failure.\n\n## Setup and prerequisites\n\nUse a LEGO SPIKE Prime hub, two drive motors, a color sensor, a laptop with the SPIKE editor, a dark taped line, a contrasting floor and a colored finish marker. You should be able to connect the hub and run a word-block program. This guide gives a block sequence to build in the editor.\n\n1. Connect the left motor to A, right motor to B and color sensor to C, or substitute your own ports. Mount the sensor just above the floor, near the edge of the line.\n2. Mark a start position, two turns, a finish box and a colored marker inside the box. Verify that the sensor recognizes the finish color under test lighting.\n3. Run a short straight drive. Confirm motor directions, then check that the two steering commands below move the sensor toward opposite sides of the line.\n4. Record ten reflected-light readings on the line and ten on the floor. Estimate a threshold halfway between the two means. Repeat the measurements in low light. If readings overlap, check for glare, shadows or inconsistent sensor height.\n\n## Starter block sequence\n\nCreate a numeric variable named threshold. Start with the setting from normal lighting. Use the same motor speeds and steering direction for both designs.\n\n1. When the program starts, reset the timer.\n2. Repeat until the sensor detects the finish color or the timer reaches 30 seconds.\n3. Inside the loop, read reflected light from C. Below the threshold, run the left motor at 20% and the right at 8%. Otherwise, run the left at 8% and the right at 20%. Reverse the two steering actions if the sensor follows the opposite edge.\n4. Stop both motors immediately after the loop. Record the timer value, whether the marker was reached, and the final position.\n5. Keep every attempt in the log. A finish after a manual correction is still a failure.\n\n## Simulator and worked comparison\n\nThese ten **fictional inputs** match the Aperture simulation. They describe a simplified light classifier, not real hardware measurements. The model predicts a pass if the line reading is below the threshold, the floor reading is at least the threshold and the illustrated travel time is at most 30 seconds. For a missed turn, the simulator hides the time because there was no completed delivery.\n\n| Trial | Line | Floor | Model travel time (s) | A at 25 | B at 40 |\n| --- | --- | --- | --- | --- | --- |\n| 1 | 17 | 55 | 22 | Pass | Pass |\n| 2 | 19 | 47 | 23 | Pass | Pass |\n| 3 | 29 | 50 | 26 | Missed turn | Pass |\n| 4 | 15 | 46 | 21 | Pass | Pass |\n| 5 | 33 | 56 | 28 | Missed turn | Pass |\n| 6 | 21 | 49 | 24 | Pass | Pass |\n| 7 | 42 | 38 | 27 | Missed turn | Missed turn |\n| 8 | 18 | 45 | 25 | Pass | Pass |\n| 9 | 27 | 50 | 29 | Missed turn | Pass |\n| 10 | 20 | 46 | 24 | Pass | Pass |\n\nThe baseline passes 6/10 and the recalibrated setting passes 9/10. Threshold 40 recovers trials 3, 5 and 9. Trial 7 still fails because 42 is higher than 38. No single threshold can put that line below the cutoff and that floor at or above it. Raising the threshold to 48 also misclassifies floors in trials 2, 4, 8 and 10.\n\nIn the project simulation, export both settings as CSV files. Compare the failed trial numbers and explain why a higher threshold can introduce new errors. Label both files as simulations in your portfolio.\n\n## Your physical test\n\nUse your measured thresholds for A and B. Hold the route, start position, motor speeds, lighting and time limit fixed. Alternate which setting runs first to reduce order effects. Record every trial, including the failures. For a missed turn, record the location and elapsed time.\n\nA threshold _____ · B threshold _____ · Lighting _____ · Course revision _____\n\n| Trial | A seconds / result | B seconds / result | Failure location, observation or video timestamp |\n| --- | --- | --- | --- |\n| 1 | | | |\n| 2 | | | |\n| 3 | | | |\n| 4 | | | |\n| 5 | | | |\n| 6 | | | |\n| 7 | | | |\n| 8 | | | |\n| 9 | | | |\n| 10 | | | |\n\n## Review and portfolio\n\nThe student owns calibration and the retest. Submit your editable SPIKE project, a course photo, both settings, all twenty observed outcomes and a demo video. The reviewer checks the evidence against the pass criterion. Keep simulation results separate from observed results. If the target is missed, identify a likely cause, propose one change and repeat the series in a fresh log.\n\nUse your actual results to complete the claim. “I changed _____ while keeping _____ fixed. Successful deliveries changed from ___/10 to ___/10. The remaining failures occurred at _____. I would test _____ next.”\n",
  "robot-tasks.csv": "Name,Description\nCalibrate sensor,Student measures reflectance in low light.\nRetest ten deliveries,Student records each outcome.\nReview evidence,Reviewer checks trial log and video after retest.\n"
};

;
const githubEvidence = {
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

function createAsanaHandoff(kind, replayed) {
  const robot = kind === 'robot';
  const rows = robot ? [
    ['Calibrate sensor', 'Student measures reflected light using the baseline and low-light settings.', 'Build'],
    ['Retest ten deliveries', 'Student repeats ten low-light deliveries after calibration. Pass at least nine within 30 seconds.', 'Verify'],
    ['Review trial evidence', 'Reviewer checks the trial log and video after retest. ' + (replayed ? 'Replay records 9/10 passing.' : 'Retest remains pending.'), 'Review']
  ] : [
    ['Record baseline', 'Student records Library → Quad → Union plus the elapsed time.', 'Build'],
    ['Run acceptance checks', replayed ? 'Student verifies the Lab detour and reruns closed-path and unreachable checks.' : 'Student runs baseline, closure, and unreachable checks.', 'Verify'],
    ['Review portfolio evidence', 'Reviewer waits for acceptance checks, then verifies the route and test log.', 'Review']
  ];
  return [['Name', 'Description', 'Section'], ...rows].map(row =>
    row.map(value => '"' + value.replaceAll('"', '""') + '"').join(',')
  ).join('\r\n');
}

;
function community(page) {
 const tabs = {projects:'Projects',portfolio:'Portfolio',review:'Review',share:'Share'};
 const pages = {
  projects: `<h1>Community project</h1><div class="create-band"><a href="#delivery">Commercial case study →</a><a href="#pace/own">Bring your own project →</a></div><div class="story"><div class="scene library" role="img" aria-label="Seat counter prototype at a library"></div><article><h2>Library Seat Finder</h2><p>6–8 hours · Occupancy sensor and e-ink display</p><p><strong>Library goal</strong> — Give readers a reliable seat count, even when the sensor connection drops.</p><details><summary>View brief</summary><p>Build a display that hides stale readings after two seconds. Disconnect the sensor, record the result and confirm that a fresh reading restores the count.</p></details><p><a class="button" href="#portfolio">Meet the student →</a></p></article></div>`,
  review: `<h1>Project defense</h1><h2>What if a sensor goes offline?</h2><p>“I unplugged the sensor. The old count stayed on screen, so I added a timeout.” — Maya</p><div class="story"><div id="device" class="scene connected" role="img" aria-label="Simulated seat display"></div><article><span class="label">Simulated sensor</span><h2 id="reading" aria-live="polite">12 seats available</h2><button id="disconnect">Disconnect sensor</button><p id="test-log" role="status">Connected · Receiving fresh readings</p><a href="#share">Preview sharing →</a></article></div>`,
  share: `<h1>Sharing preview</h1><div class="controls"><label>Audience <select id="audience"><option>School</option><option>Employer</option></select></label><label><input type="checkbox" checked id="include-test"> Include disconnect test</label></div><article class="panel" id="public-copy"><span class="label" id="recipient"></span><h2>Library Seat Finder</h2><p>Maya Chen · Fictional student project</p><p id="summary"></p><p id="test-copy">Disconnect test · After two seconds without a fresh reading, the display switches to “Availability unknown.”</p></article><p>Only the preview above appears in the downloadable copy. Private notes stay out.</p><button id="save-case">Download portfolio page</button>`
 };
 return '<nav class="project-nav" aria-label="Community project">'+Object.entries(tabs).map(([key,title])=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${title}</a>`).join('')+'</nav><section class="community"><span class="label">Fictional project · Local preview</span>'+pages[page]+'</section>';
}
function setupCommunity(page) {
 if(page==='review'){
  const control=document.querySelector('#disconnect');
  const log=document.querySelector('#test-log');
  const display=document.querySelector('#device');
  const reading=document.querySelector('#reading');
  control.onclick=()=>{
   if(display.classList.contains('offline')){
    display.className='scene connected';
    reading.textContent='12 seats available';
    log.textContent='Reconnected · Fresh reading restored';
    control.textContent='Disconnect sensor';
    return;
   }
   control.disabled=true;
   log.textContent='Signal lost · Waiting two seconds';
   setTimeout(()=>{
    display.className='scene offline';
    reading.textContent='Availability unknown';
    log.textContent='Simulated disconnect test passed · Stale count hidden';
    control.disabled=false;
    control.textContent='Reconnect sensor';
   },2000);
  };
 }
 if(page==='share'){
  const audience=document.querySelector('#audience');
  const include=document.querySelector('#include-test');
  const update=()=>{
   document.querySelector('#recipient').textContent=audience.value+' edition';
   document.querySelector('#summary').textContent=audience.value==='School'?
    'I learned to test a team prototype by deliberately interrupting its sensor signal. Our team used that finding to make the library display more reliable.':
    'I implemented a timeout for stale sensor readings and tested the offline and recovery states of our team’s e-ink display.';
   document.querySelector('#test-copy').hidden=!include.checked;
  };
  audience.onchange=include.onchange=update;
  update();
  document.querySelector('#save-case').onclick=()=>{
   const copy=document.querySelector('#public-copy').cloneNode(true);
   copy.querySelectorAll('[hidden]').forEach(item=>item.remove());
   const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Library Seat Finder</title><style>body{max-width:650px;margin:10% auto;padding:20px;background:#faf5e9;color:#183b2e;font:19px/1.6 Georgia}</style><main>'+copy.outerHTML+'</main></html>';
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));
   link.download='Maya-'+audience.value+'.html';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  };
 }
}

;
'use strict';
// Public catalog only. No private curriculum, registrations or customer data.
const campSeason=(()=>{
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

;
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

const camps=campSeason.tracks;
const campEstimates=Object.freeze(Object.fromEntries(camps.map(c=>[c.image,c.estimate])));
function campPage(){return programsLive.campsPage()}
function setupCamps(){programsLive.mountCamps()}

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


;
const brandMarks = {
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

;
/* Keep the existing catalog names and destinations as the source of truth. */
const organizationKeys = new Map([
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
const directorySources = {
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

;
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

;
// Each lab replays the same illustrative inputs when the learner changes a rule.
const buildfolioChallenges = {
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

function mountChallenges() {
  const match = location.hash.match(/^#project\/([0-6])$/);
  const workspace = location.hash === '#workspace/robot';
  const root = document.getElementById('app');
  if ((!match && !workspace) || !root || root.querySelector('#project-challenge')) return;
  const project = workspace ? 4 : Number(match[1]);
  const challenge = buildfolioChallenges[project];
  const panel = document.createElement('details');
  panel.className = 'panel challenge-panel';
  panel.id = 'project-challenge';
  panel.open = project === 4 && !workspace;
  panel.innerHTML = `
    <summary>Try a simulation · ${challenge.title}</summary>
    <p>${challenge.question}</p>
    <label for="challenge-choice">${challenge.label}</label>
    <select id="challenge-choice">${challenge.choices.map(([value, label]) =>
      `<option value="${value}">${label}</option>`).join('')}</select>
    <p id="challenge-result" aria-live="polite"></p>
    <div class="challenge-table" tabindex="0" role="region" aria-label="Illustrative results">
      <table><caption>Simulated observations</caption><thead></thead><tbody></tbody></table>
    </div>
    <p class="challenge-note"></p>
    <button type="button" class="secondary" id="challenge-download">Download simulated evidence (CSV)</button>
    <p class="small">Practice only. Keep the settings, results and one limitation with your write-up. Real project reviews need your own test evidence.</p>`;

  const choice = panel.querySelector('#challenge-choice');
  const activeChoice = () => challenge.choices[choice.selectedIndex];
  const paint = () => {
    const result = challenge.run(activeChoice()[0]);
    panel.querySelector('#challenge-result').textContent = result.metric;
    panel.querySelector('.challenge-note').textContent = result.note;
    panel.querySelector('thead').innerHTML = '<tr>' + result.columns.map(title =>
      `<th scope="col">${title}</th>`).join('') + '</tr>';
    panel.querySelector('tbody').innerHTML = result.rows.map(([key, ...values]) =>
      `<tr><th scope="row">${key}</th>${values.map(value =>
        `<td>${value}</td>`).join('')}</tr>`).join('');
  };
  choice.addEventListener('change', paint);
  panel.querySelector('#challenge-download').onclick = () => {
    const [value, label] = activeChoice();
    const {columns, rows, metric} = challenge.run(value);
    const table = [
      ['Source', 'Decision', 'Summary', ...columns],
      ...rows.map(row => ['Simulation · ' + challenge.title, label, metric, ...row])
    ];
    const csv = table.map(row => row.map(cell =>
      '"' + String(cell).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    link.download = `simulation-project-${project}-${value}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  // Keep the read-only workspace replay independent of the student's simulation.
  const staticTrialPanel = project === 4 && !workspace && root.querySelector('.trial-table')?.closest('.panel');
  if (staticTrialPanel) staticTrialPanel.replaceWith(panel);
  else {
    const anchor = root.querySelector(workspace ? ':scope > .panel' : ':scope > .grid');
    if (anchor) anchor.after(panel);
    else root.append(panel);
  }
  paint();
}

;
(() => {
  'use strict';

  // Coordinates are percentages of the schematic, independent of walking times.
  const locations = {
    Library: [11, 50],
    Quad: [32, 28],
    Lab: [32, 72],
    Garden: [59, 10],
    Studio: [59, 90],
    Union: [63, 50],
    Gate: [89, 28],
    Dorms: [89, 72]
  };
  const paths = [
    ['Library', 'Quad', 2, true],
    ['Library', 'Lab', 4],
    ['Quad', 'Lab', 2],
    ['Quad', 'Union', 2],
    ['Lab', 'Union', 3],
    ['Quad', 'Garden', 3],
    ['Garden', 'Gate', 2],
    ['Gate', 'Union', 3],
    ['Lab', 'Studio', 2],
    ['Studio', 'Dorms', 3],
    ['Union', 'Dorms', 2, true],
    ['Gate', 'Dorms', 4],
    ['Garden', 'Union', 4],
    ['Studio', 'Union', 3]
  ].map(([a, b, minutes, stairs = false], id) => ({a, b, minutes, stairs, id}));

  function compareRoutes(a, b) {
    if (a.time !== b.time) return a.time - b.time;
    if (a.edges.length !== b.edges.length) return a.edges.length - b.edges.length;
    const left = a.route.join('/');
    const right = b.route.join('/');
    return left < right ? -1 : left > right ? 1 : 0;
  }

  function shortestRoute(start, end, stop = '', stepFree = false, closed = new Set()) {
    // Dijkstra over (location, visited required stop). With 16 possible states,
    // a small ordered queue keeps the example readable without a heap library.
    const queue = [{route:[start], time:0, edges:[], stopped:!stop || start === stop}];
    const visited = new Set();
    while (queue.length) {
      queue.sort(compareRoutes);
      const current = queue.shift();
      const node = current.route.at(-1);
      const key = node + '/' + current.stopped;
      if (visited.has(key)) continue;
      visited.add(key);
      if (node === end && current.stopped) return current;
      for (const edge of paths) {
        if (closed.has(edge.id) || (stepFree && edge.stairs)) continue;
        if (edge.a !== node && edge.b !== node) continue;
        const next = edge.a === node ? edge.b : edge.a;
        queue.push({
          route: [...current.route, next],
          time: current.time + edge.minutes,
          edges: [...current.edges, edge.id],
          stopped: current.stopped || next === stop
        });
      }
    }
    return null;
  }

  function routeDrawing() {
    const lines = paths.map(edge => {
      const [x1, y1] = locations[edge.a];
      const [x2, y2] = locations[edge.b];
      return `<line id="pf-line-${edge.id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" vector-effect="non-scaling-stroke"/>`;
    });
    const buttons = paths.map(edge => {
      const [x1, y1] = locations[edge.a];
      const [x2, y2] = locations[edge.b];
      const label = `Close ${edge.a}–${edge.b}, ${edge.minutes} minutes${edge.stairs?', stairs':''}`;
      return `<button type="button" id="pf-edge-${edge.id}" data-edge="${edge.id}"
        class="pf-edge" style="left:${(x1+x2)/2}%;top:${(y1+y2)/2}%"
        aria-label="${label}" aria-pressed="false"></button>`;
    });
    const nodes = Object.entries(locations).map(([name,[x,y]]) =>
      `<span class="pf-node" data-location="${name}" style="left:${x}%;top:${y}%">${name}</span>`
    );
    return `<div class="pf-map" role="group" aria-label="Campus paths. Press a numbered path to close it, or a cross to reopen it.">
      <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path fill="#dce8cf" d="M0 0H34L28 18Q25 24 14 26L0 43Z M71 100L79 84L100 81V100Z"/>
        <path fill="#c2dfde" d="M0 77Q8 60 15 83T46 100H0Z"/>
        <path fill="#e2e9d1" d="M35 31L57 15L58 42Z M35 70L56 57L57 84Z"/>
        <g stroke-linecap="round">${lines.join('')}</g>
      </svg>
      ${nodes.join('')}${buttons.join('')}
    </div>`;
  }

  function locationSelect(id, label, selected) {
    const options = Object.keys(locations).map(name =>
      `<option${name === selected ? ' selected' : ''}>${name}</option>`
    );
    if (!selected) options.unshift('<option value="">None</option>');
    return `<label>${label}<select id="pf-${id}">${options.join('')}</select></label>`;
  }

  function describeBudget(time, budget) {
    if (time === budget) return 'Exactly on budget';
    if (time > budget) return `${time-budget} min over budget`;
    return `${budget-time} min to spare`;
  }

  window.campusRoute = isClosed => shortestRoute('Library','Union','',false,new Set(isClosed ? [0] : []));
  window.mountPathfinder = function mountPathfinder({libraryClosed} = {}) {
    const hash = location.hash;
    if (hash !== '#project/7' && hash !== '#workspace/route') return;
    const app = document.getElementById('app');
    const hero = app?.querySelector('.hero');
    if (!hero || app.querySelector('#pathfinder')) return;
    const replay = hash === '#workspace/route' ? app.querySelector('#replay') : null;
    const startClosed = Boolean(replay ? (libraryClosed ?? replay.textContent.includes('Reset')) : window.previewClosed);
    window.previewClosed = false;
    const closed = new Set(startClosed ? [0] : []);
    const root = document.createElement('section');
    root.className = 'pf-panel';
    root.id = 'pathfinder';
    root.setAttribute('aria-labelledby', 'pf-heading');
    root.innerHTML = `
      <div class="pf-header">
        <div>
          <h2 id="pf-heading">Campus Pathfinder</h2>
          <p>${replay ? 'Experiment with the replay map. Changes here leave the review record intact.' : 'Explore a fictional campus. Tap a travel time to close a path, then tap × to reopen it.'}</p>
        </div>
        <button id="pf-reset" type="button" class="secondary">Reset map</button>
      </div>
      <div class="pf-layout">
        <div class="pf-picture">
          ${routeDrawing()}
          <div class="pf-legend">
            <span><i></i>Chosen route</span>
            <span><b>2</b>Minutes</span>
            <span><b>2↗</b>Stairs</span>
            <span><b class="pf-cross">×</b>Closed</span>
          </div>
        </div>
        <div class="pf-side">
          <div class="pf-places">
            ${locationSelect('from','From','Library')}
            ${locationSelect('to','To','Union')}
            ${locationSelect('stop','Required stop','')}
            <label class="pf-step"><input type="checkbox" id="pf-step-free">Step-free only</label>
          </div>
          <label class="pf-time" for="pf-budget">Walking budget <strong id="pf-minutes"></strong></label>
          <input type="range" id="pf-budget" min="1" max="30" value="8">
          <div id="pf-summary" role="status" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>
      <details class="pf-explain">
        <summary>How the route is calculated</summary>
        <p>Paths work in both directions. The planner excludes closures and, in step-free mode, all stairs. It uses Dijkstra’s algorithm to find the quickest walk that visits the required stop. Time spent at the stop is excluded. Ties favor fewer paths, then alphabetical order.</p>
        <p>The budget highlights a late arrival while keeping the fastest feasible walk visible. “No route” means the selected trip is disconnected.</p>
        <p>Reproduce this trip in the downloaded Python kit.</p>
        <code id="pf-command"></code>
      </details>`;
    (replay?.closest('.panel') || hero).after(root);
    const control = id => root.querySelector('#pf-' + id);
    const from = control('from');
    const to = control('to');
    const stop = control('stop');
    const stepFree = control('step-free');
    const budget = control('budget');
    const summary = control('summary');

    function paint() {
      const route = shortestRoute(from.value, to.value, stop.value, stepFree.checked, closed);
      const baseline = shortestRoute(from.value, to.value);
      const limit = Number(budget.value);
      control('minutes').textContent = limit + ' min';
      budget.setAttribute('aria-valuetext', limit + ' minutes');
      root.querySelectorAll('[data-location]').forEach(node => {
        const name = node.dataset.location;
        node.classList.toggle('pf-endpoint', name === from.value || name === to.value);
        node.classList.toggle('pf-waypoint', name === stop.value);
      });
      for (const edge of paths) {
        const blocked = closed.has(edge.id);
        const excluded = stepFree.checked && edge.stairs;
        const selected = Boolean(route?.edges.includes(edge.id));
        const state = blocked ? 'closed' : excluded ? 'stairs' : selected ? 'route' : 'open';
        const button = control('edge-' + edge.id);
        button.dataset.state = state;
        control('line-' + edge.id).dataset.state = state;
        button.textContent = blocked ? '×' : String(edge.minutes) + (edge.stairs ? '↗' : '');
        button.setAttribute('aria-pressed', String(blocked));
        button.title = `${blocked?'Reopen':'Close'} ${edge.a}–${edge.b} · ${edge.minutes} min${edge.stairs?' · stairs':''}`;
      }
      if (route) {
        const extra = route.time - baseline.time;
        const comparison = extra ? `Adds ${extra} min to the unrestricted ${baseline.time}-min walk.` : 'Matches the fastest unrestricted walk.';
        summary.dataset.state = route.time > limit ? 'late' : 'fits';
        summary.innerHTML = `<strong>${route.time} min</strong> · ${describeBudget(route.time,limit)}
          <p>${route.route.join(' → ')}</p><small>${comparison}</small>`;
      } else {
        summary.dataset.state = 'blocked';
        summary.innerHTML = '<strong>No route</strong><p>Reopen a path or change the required stop. Adding time alone cannot connect the trip.</p>';
      }
      const args = ['python3 route-planner.py', '--from', from.value, '--to', to.value, '--budget', limit];
      if (stop.value) args.push('--via', stop.value);
      if (stepFree.checked) args.push('--step-free');
      for (const id of closed) args.push('--close', paths[id].a + ':' + paths[id].b);
      control('command').textContent = args.join(' ');
    }

    root.addEventListener('input', paint);
    root.addEventListener('click', event => {
      const pathButton = event.target.closest('[data-edge]');
      if (pathButton) {
        const id = Number(pathButton.dataset.edge);
        if (closed.has(id)) closed.delete(id);
        else closed.add(id);
        paint();
      }
    });
    control('reset').onclick = () => {
      from.value = 'Library';
      to.value = 'Union';
      stop.value = '';
      stepFree.checked = false;
      budget.value = '8';
      closed.clear();
      if (startClosed) closed.add(0);
      paint();
    };
    paint();
  };
})();

;
(() => {
  'use strict';

  const cases = {
    route: {
      name: 'Campus Pathfinder',
      owner: 'Campus access coordinator',
      user: 'Students moving between the library and student union',
      brief: 'Plan a walk across campus. Give students a usable detour and tell them when a required stop makes them late.',
      scope: 'One fictional campus, fixed walking times and a step-free option. Live transit data is out of scope.',
      criteria: 'Verify the 4-minute baseline, a 7-minute accessible detour and a 9-minute walk via Garden that exceeds an 8-minute budget. Report no route when both Library exits close.',
      resource: 'Campus map data',
      supply: ['Reserve the map lab', 'Wait for the next lab slot', 'Hire a mapping specialist'],
      protocol: 'Specify route checks',
      build: 'Build the planner',
      buildCost: 40,
      baseline: 'Library → Quad → Union takes 4 minutes.',
      event: 'The Library–Quad path closes.',
      risk: 'The planner could direct students along a closed path. The coordinator needs an updated route before the next walk.',
      fix: 'Reroute around the closure',
      skip: 'Keep the original route',
      extra: 'Create a printable detour guide',
      extraDetail: 'Give the front desk a printed guide with the closure date and an alternate path.',
      extraEvidence: 'Guide draft · Check current closures at the front desk. If only the Library–Quad path is closed, allow 7 minutes via Lab.',
      testLabel: 'Check route scenarios',
      pass: 'The planner avoids the closure and warns when the Garden stop exceeds the walking budget.',
      fail: 'The planner still recommends the closed Quad path. Recalculate the detour and repeat the checks.',
      delivery: 'Hand the coordinator the route table, closure instructions and test report. Recheck the map when a path changes.',
      reflection: 'What would prevent an outdated route from reaching a student?',
      budget: 160,
      briefUrl: '#project/7'
    },
    robot: {
      name: 'Robot Delivery',
      owner: 'Lab coordinator',
      user: 'Lab teams moving parts between two workstations',
      brief: 'Prepare a sensor-guided delivery rover for a demonstration under low light. Decide what evidence justifies the reliability claim.',
      scope: 'One marked course and one lighting condition. A new chassis and a second route are out of scope.',
      criteria: 'At least 9 of 10 unassisted deliveries must finish within 30 seconds each. Retain the failed run in the log.',
      resource: 'Rover and sensor',
      supply: ['Reserve the lab kit', 'Wait for a shared kit', 'Rent an express kit'],
      protocol: 'Mark the test course',
      build: 'Program the rover',
      buildCost: 60,
      baseline: 'The original calibration passed 6 of 10 low-light trials.',
      event: 'The rover misses turns in low light.',
      risk: 'The sensor loses the line. The coordinator needs ten comparable runs before accepting the demonstration.',
      fix: 'Recalibrate in low light',
      skip: 'Keep the initial threshold',
      extra: 'Include a failure analysis for trial 7',
      extraDetail: 'Document the missed turn and specify the next controlled experiment before handoff.',
      extraEvidence: 'Trial 7 · Missed turn. Repeat with fixed lighting and record reflectance at the turn to isolate the cause.',
      testLabel: 'Repeat ten trials',
      pass: 'The simulated retest meets the 9/10 threshold. Trial 7 still misses the turn.',
      fail: 'Six of ten deliveries pass. Recalibrate the sensor before repeating the trials.',
      delivery: 'Hand the coordinator the calibration settings, trial log and setup checklist. Recalibrate if the lighting changes.',
      reflection: 'What would you change in the next trial to explain the missed turn?',
      budget: 200,
      briefUrl: '#project/4'
    }
  };
  const steps = ['Brief', 'Plan', 'Change', 'Test', 'Review'];
  const supplies = {
    reserved: {days: 2, cost: 15},
    standard: {days: 4, cost: 0},
    rush: {days: 1, cost: 65}
  };
  const deadline = 9;
  const sessions = new Map();

  function newSession() {
    return {
      stage: 0, charter: false, lead: 'Student lead', reporting: 'early',
      resource: 'reserved', changed: false, response: 'fix', scope: 'defer',
      tested: false, decision: '', delivered: false, reflection: '', history: []
    };
  }

  function estimate(project, state, changed = state.changed) {
    const kit = supplies[state.resource];
    const work = [
      {key:'Scope agreement', owner:project.owner, days:1, cost:20, depends:[]},
      {key:project.resource, owner:'Lab partner', ...kit, depends:['Scope agreement']},
      {key:project.protocol, owner:'Student lead', days:1, cost:10, depends:['Scope agreement']},
      {key:project.build, owner:'Student lead', days:2, cost:project.buildCost, depends:[project.resource,project.protocol]},
      {key:'Baseline test', owner:state.lead, days:1, cost:15, depends:[project.build]}
    ];
    function append(key, owner, days, cost) {
      work.push({key, owner, days, cost, depends:[work.at(-1).key]});
    }
    if (changed) {
      if (state.reporting === 'late') append('Confirm late change', project.owner, 1, 10);
      if (state.response === 'fix') append('Risk response', 'Student lead', 1, 20);
      if (state.scope === 'include') append('Additional scope', 'Student lead', 2, 40);
      append(project.testLabel, state.lead, 1, 15);
    }
    append('Review and handoff', project.owner, 1, 10);
    const tasks = planWork(work);
    const cost = tasks.reduce((sum, task) => sum + task.cost, 0);
    const end = Math.max(...tasks.map(task => task.end));
    return {tasks, cost, end};
  }

  function reviewGaps(project, state, plan) {
    const gaps = [];
    if (!state.charter) gaps.push('Confirm the acceptance criteria in Brief.');
    if (plan.cost > project.budget) gaps.push('Reduce cost in Plan or defer extra scope in Change.');
    if (plan.end > deadline) gaps.push('Recover time with an earlier resource, faster reporting or less scope.');
    if (!state.tested) gaps.push('Run tests for the current plan.');
    else if (state.response === 'accept') gaps.push(project.fail);
    return gaps;
  }

  function evidence(id, state) {
    const fixed = state.response === 'fix';
    if (id === 'route') {
      return [
        ['Open paths', 'Library → Quad → Union · 4 min', true],
        ['Library–Quad closed', fixed ? 'Library → Lab → Union · 7 min. With both exits closed, no route is available.' : 'Library → Quad → Union · 4 min through a closure', fixed],
        ['Step-free only', 'Library → Lab → Union · 7 min', true],
        ['Garden stop, paths open', 'Library → Quad → Garden → Union · 9 min, 1 min over budget', true]
      ];
    }
    return Array.from({length:10}, (_, index) => {
      const run = index + 1;
      const first = ![3,5,7,9].includes(run);
      const final = fixed ? run !== 7 : first;
      return ['Trial '+run, 'Baseline '+(first?'passed':'missed turn')+' → '+(final?'finished within 30 s':'missed turn'), final];
    });
  }

  function select(label, field, state, options) {
    return `<label class="studio-field">${label}
      <select id="studio-${field}" data-decision="${field}">
        ${options.map(([value,text])=>`<option value="${value}" ${state[field]===value?'selected':''}>${text}</option>`).join('')}
      </select>
    </label>`;
  }

  function forecast(project, state, plan) {
    const baseline = estimate(project, state, false);
    const expense = plan.cost - project.budget;
    const late = plan.end - deadline;
    const quality = state.tested ? (state.response === 'fix' ? 'Passed' : 'Failed') : 'Unverified';
    return `<div class="studio-stats" aria-live="polite" aria-atomic="true">
      <div class="${expense > 0 ? 'studio-issue' : ''}">
        <span>Forecast cost</span><strong id="studio-cost">$${plan.cost}</strong>
        <small>${expense > 0 ? '$'+expense+' over budget' : '$'+(-expense)+' left'} · $${project.budget} limit</small>
      </div>
      <div class="${late > 0 ? 'studio-issue' : ''}">
        <span>Handoff</span><strong id="studio-day">Day ${plan.end}</strong>
        <small>${late > 0 ? late+' day'+(late===1?'':'s')+' late' : late===0?'On deadline':(-late)+' day'+(late===-1?'':'s')+' early'} · Due day ${deadline}</small>
      </div>
      <div class="${quality === 'Failed' ? 'studio-issue' : ''}">
        <span>Quality</span><strong id="studio-quality">${quality}</strong>
        <small>${state.tested ? 'Simulated evidence' : 'Run the case tests'}</small>
      </div>
    </div>
    ${state.changed?`<p class="studio-impact">Change impact · +$${plan.cost-baseline.cost} and +${plan.end-baseline.end} day${plan.end-baseline.end===1?'':'s'} from the day ${baseline.end} plan with this resource.</p>`:''}`;
  }

  function schedule(project, state, plan) {
    const rows = plan.tasks.map(task => {
      const start = task.start + 1;
      const days = start === task.end ? 'D'+start : 'D'+start+'–'+task.end;
      return `<li>
        <div class="studio-line"><strong>${task.key}</strong><span>${days} · $${task.cost}</span></div>
        <div class="studio-track" aria-hidden="true"><i class="${task.end>deadline?'late':''}" style="margin-left:${100*task.start/plan.end}%;width:${100*task.days/plan.end}%"></i></div>
        <small>${task.owner}${task.depends.length?' · After '+task.depends.join(' and '):''}</small>
      </li>`;
    }).join('');
    return `<aside class="studio-schedule" aria-label="Task schedule">
      <h3>Who does what?</h3>
      <p>The lab partner secures resources while the student prepares the test. Both must finish before the build.</p>
      <ol>${rows}</ol>
      <small>Day numbers count working days. Costs include simulated time and supplies.</small>
    </aside>`;
  }

  function brief(project, state) {
    return `<h2>Agree on the outcome</h2><p>${project.brief}</p>
      <p><strong>For</strong> · ${project.user}</p>
      <p><strong>Approver</strong> · ${project.owner}</p>
      <p><strong>Scope</strong> · ${project.scope}</p>
      <div class="studio-callout">
        <strong>Acceptance criteria</strong><p>${project.criteria}</p>
        <label><input type="checkbox" id="studio-charter" data-decision="charter" ${state.charter?'checked':''}> I understand what the reviewer will check.</label>
      </div>
      ${select('Who records test evidence?', 'lead', state, [['Student lead','Student lead'],['Lab partner','Lab partner']])}
      ${select('When does the approver hear about risks?', 'reporting', state, [['early','Daily and at final review'],['late','Final review only']])}
      <small>Waiting until the final review adds a day and $10 if the plan changes.</small>`;
  }

  function planning(project, state) {
    return `<h2>Choose a resource</h2>
      <p>The initial test needs the right equipment and a prepared test plan. A late delivery holds up the build.</p>
      ${select('Access to '+project.resource.toLowerCase(), 'resource', state, Object.keys(supplies).map((key,index)=>[key, project.supply[index]]))}
      <ul class="studio-options">${Object.entries(supplies).map(([key,kit],i)=>`<li class="${key===state.resource?'selected':''}"><span>${project.supply[i]}</span><strong>${kit.days} day${kit.days===1?'':'s'} · $${kit.cost}</strong></li>`).join('')}</ul>
      <p>Check the schedule before you commit. Saving on supplies can use up the time available for retesting.</p>
      <div class="studio-callout"><strong>Baseline result</strong><p>${project.baseline}</p></div>`;
  }

  function change(project, state) {
    return `<h2>${project.event}</h2>
      <p>${project.risk}</p>
      ${select('How will you respond?', 'response', state, [['fix',project.fix],['accept',project.skip]])}
      <p class="studio-callout">${state.response==='fix'?'The corrective action adds $20 and one day.':'Skipping the fix saves time, but the original failure remains.'} The required retest costs $15 and takes one day.</p>
      <h3>New request from the approver</h3><p><strong>${project.extra}.</strong> ${project.extraDetail}</p>
      ${select('Scope decision', 'scope', state, [['defer','Defer to the next release'],['include','Include now · +$40, +2 days']])}
      <p>${state.reporting==='late'?'Late notice adds another day and $10 for the approver to confirm the change.':'The daily check-in gives the approver time to respond without delaying the work.'}</p>`;
  }

  function testing(id, project, state) {
    const rows = evidence(id, state);
    const score = rows.filter(row=>row[2]).length;
    return `<h2>Check the acceptance criteria</h2>
      <p>${project.criteria}</p>
      <button type="button" id="studio-run">${state.tested?'Repeat simulated tests':'Run simulated tests'}</button>
      ${state.tested?`<div class="studio-callout ${state.response==='fix'?'':'studio-issue'}" id="studio-result" role="status">
        <strong>${score}/${rows.length} passed</strong><p>${state.response==='fix'?project.pass:project.fail}</p>
       </div>
       <details open><summary>Simulated test log</summary>
       <ul class="studio-tests">${rows.map(([test,detail,pass])=>`<li>
        <strong>${test}</strong><span>${detail}</span><b class="${pass?'':'studio-failed'}">${pass?'Pass':'Fail'}</b></li>`).join('')}</ul>
       </details>
       ${state.scope==='include'?`<p><b>Additional evidence</b> · ${project.extraEvidence}</p>`:''}`
        :'<p>Test results will appear here. A change to the plan clears earlier results and reopens review.</p>'}`;
  }

  function review(project, state, plan) {
    const gaps = reviewGaps(project,state,plan);
    const outcome = state.delivered ? 'Simulated handoff complete' : state.decision || 'Awaiting simulated review';
    return `<h2>Make the release decision</h2><p>${project.owner} checks cost, schedule and evidence against the agreed scope.</p>
      <div class="studio-callout ${gaps.length?'studio-issue':''}" id="studio-decision" role="status">
       <strong>${outcome}</strong>
       ${gaps.length?`<ul>${gaps.map(gap=>`<li>${gap}</li>`).join('')}</ul>`:'<p>The budget, deadline and agreed test criteria are satisfied.</p>'}
      </div>
      <div class="studio-actions">
       <button type="button" id="studio-review" ${state.delivered?'disabled':''}>Simulate stakeholder review</button>
       <button type="button" class="secondary" id="studio-handoff" ${state.decision==='Approved in simulation' && !state.delivered?'':'disabled'}>Simulate handoff</button>
      </div>
      <p><b>Handoff checklist</b> · ${project.delivery}</p>
      <label class="studio-field" for="studio-reflection">Retrospective · ${project.reflection}</label>
      <textarea id="studio-reflection" rows="3" maxlength="1400" placeholder="Write your next experiment or lesson learned."></textarea>
      <small>Include this reflection in the downloaded record. Session notes clear when the page reloads.</small>`;
  }

  function downloadRecord(id, project, state, plan) {
    const gaps = reviewGaps(project, state, plan);
    const lines = [
      'BUILDFOLIO  /  ' + project.name.toUpperCase(),
      'Fictional project simulation. No real test results, authorization or delivery.',
      '',
      '1. BRIEF',
      project.brief,
      'Users · ' + project.user,
      'Scope · ' + project.scope,
      'Approver · ' + project.owner,
      'Acceptance · ' + project.criteria,
      'Criteria acknowledged · ' + (state.charter ? 'Yes' : 'No'),
      'Evidence owner · ' + state.lead,
      'Risk reporting · ' + (state.reporting === 'early' ? 'Daily and at final review' : 'Final review only'),
      '',
      '2. FORECAST',
      'Day ' + plan.end + ' of ' + deadline + ' · $' + plan.cost + ' of $' + project.budget,
      'Resource · ' + project.supply[Object.keys(supplies).indexOf(state.resource)],
      ...plan.tasks.map(task => 'Day ' + (task.start+1) + (task.days>1 ? '–'+task.end : '') +
        ' | ' + task.key + ' | ' + task.owner + ' | $' + task.cost +
        ' | Prerequisites · ' + (task.depends.join(', ') || 'None')),
      '',
      '3. CHANGE',
      ...(state.changed ? [
        project.baseline, project.event, project.risk,
        'Response · ' + (state.response === 'fix' ? project.fix : project.skip),
        'Request · ' + project.extra + (state.scope === 'include' ? ' · Included' : ' · Deferred')
      ] : ['Change not yet introduced.']),
      '',
      '4. SIMULATED EVIDENCE',
      ...(state.tested ? evidence(id,state).map(([name,detail,pass]) => (pass?'PASS':'FAIL')+' | '+name+' | '+detail) :
        ['No test results for the current plan.']),
      ...(state.tested && state.scope === 'include' ? [project.extraEvidence] : []),
      '',
      '5. REVIEW',
      state.decision || 'Awaiting simulated review',
      ...gaps.map(gap => 'Open · '+gap),
      state.delivered ? 'Simulated handoff complete.' : 'Handoff pending.',
      'Checklist · ' + project.delivery,
      'Retrospective · ' + (state.reflection.trim() || 'No reflection recorded.'),
      '',
      'DECISION LOG',
      ...(state.history.length ? state.history.map((item,index) => (index+1)+'. '+item) : ['No decisions recorded.'])
    ];
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([lines.join('\n')+'\n'], {type:'text/plain;charset=utf-8'}));
    link.href = url;
    link.download = 'buildfolio-'+id+'-project-record.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function content(id, state) {
    const project = cases[id];
    const plan = estimate(project,state);
    const page = [
      () => brief(project,state),
      () => planning(project,state),
      () => change(project,state),
      () => testing(id,project,state),
      () => review(project,state,plan)
    ][state.stage]();
    return '<div class="studio-head">'+
      '<div><div class="eyebrow">Project studio · Simulation</div><h1>'+project.name+'</h1></div>'+
      '<a href="'+project.briefUrl+'">Back to project</a></div>'+
      '<p class="studio-intro">Lead the team from brief to handoff. Change any decision to try another plan. All costs, tests and approvals are fictional.</p>'+
      '<div class="studio-stages" role="group" aria-label="Project stages">'+
        steps.map((name,i) => '<button type="button" data-stage="'+i+'" '+(i===state.stage?'aria-current="step"':'')+'>'+
          '<span>'+(i+1)+'</span>'+name+'</button>').join('')+
      '</div>'+forecast(project,state,plan)+
      '<div class="studio-grid"><div class="studio-content">'+
        '<div class="studio-sheet"><div class="eyebrow" id="studio-stage" tabindex="-1">Step '+(state.stage+1)+' of 5 · '+steps[state.stage]+'</div>'+
          page+
          '<div class="studio-actions studio-navigation">'+
           (state.stage > 0 ? '<button type="button" class="secondary" id="studio-back" data-stage="'+(state.stage-1)+'">Back</button>':'')+
           (state.stage < 4 ? '<button type="button" id="studio-next" data-stage="'+(state.stage+1)+'">Next · '+steps[state.stage+1]+' →</button>':'')+
          '</div>'+
        '</div>'+
        '<div class="studio-actions studio-files"><button class="secondary" type="button" id="studio-download">Download project record</button>'+
        '<button class="secondary" type="button" id="studio-reset">Reset case</button></div>'+
      '</div>'+schedule(project,state,plan)+'</div>';
  }

  window.studioPage = function studioPage(id) {
    if (!Object.hasOwn(cases,id)) return '<p>Choose a <a href="#coding">coding project</a> to open a case.</p>';
    if (!sessions.has(id)) sessions.set(id,newSession());
    return '<section id="studio" class="studio">'+
      '<div class="studio-live" role="status" aria-live="polite"></div>'+
      '<div class="studio-body">'+content(id,sessions.get(id))+'</div></section>';
  };

  window.setupStudio = function setupStudio(id) {
    const root = document.getElementById('studio');
    if (!root || !sessions.has(id)) return;
    let state = sessions.get(id);
    const project = cases[id];

    function restoreNotes() {
      const notes = root.querySelector('#studio-reflection');
      if (notes) notes.value = state.reflection;
    }
    function paint(focusId, status = '') {
      root.querySelector('.studio-body').innerHTML = content(id,state);
      restoreNotes();
      const target = root.querySelector('#'+focusId);
      if (target && !target.disabled) target.focus({preventScroll:true});
      if (focusId === 'studio-stage') {
        root.querySelector('.studio-stages').scrollIntoView({block:'start'});
      } else if (target) {
        target.scrollIntoView({block:'nearest'});
      }
      const plan = estimate(project,state);
      root.querySelector('.studio-live').textContent =
        status+' Forecast $'+plan.cost+', day '+plan.end+'.';
    }
    function invalidate() {
      state.tested = false;
      state.decision = '';
      state.delivered = false;
    }
    restoreNotes();
    root.oninput = event => {
      if (event.target.id === 'studio-reflection') state.reflection = event.target.value;
    };
    root.onchange = event => {
      const field = event.target.dataset.decision;
      if (!field) return;
      const control = event.target;
      const previous = state.tested || state.decision;
      state[field] = control.type === 'checkbox' ? control.checked : control.value;
      const label = control.type === 'checkbox' ? (control.checked ? 'Acknowledged criteria' : 'Reopened criteria') :
        control.selectedOptions[0].text;
      const plan = estimate(project,state);
      state.history.push(label+' · $'+plan.cost+' · day '+plan.end);
      invalidate();
      paint(control.id, previous ? 'Plan changed. Run the tests and review again.' : 'Plan updated.');
    };
    root.onclick = event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.hasAttribute('data-stage')) {
        state.stage = Number(button.dataset.stage);
        if (state.stage >= 2 && !state.changed) {
          state.changed = true;
          state.history.push('Change introduced · '+project.event);
        }
        paint('studio-stage', steps[state.stage]+'.');
        return;
      }
      const plan = estimate(project,state);
      switch (button.id) {
        case 'studio-run': {
          invalidate();
          state.tested = true;
          const rows = evidence(id,state);
          const message = rows.filter(row=>row[2]).length+'/'+rows.length+' simulated tests passed.';
          state.history.push(message);
          paint(button.id,message);
          break;
        }
        case 'studio-review': {
          const gaps = reviewGaps(project,state,plan);
          state.decision = gaps.length ? 'Release blocked' : 'Approved in simulation';
          state.history.push(state.decision+' · '+(gaps.join(' ') || project.owner));
          paint(button.id,state.decision+'. '+gaps.join(' '));
          break;
        }
        case 'studio-handoff':
          if (state.decision !== 'Approved in simulation' || reviewGaps(project,state,plan).length) return;
          state.delivered = true;
          state.history.push('Simulated handoff to '+project.owner);
          paint('studio-reflection','Simulated handoff complete. Record your retrospective.');
          break;
        case 'studio-download':
          downloadRecord(id,project,state,plan);
          break;
        case 'studio-reset':
          state = newSession();
          sessions.set(id,state);
          paint('studio-stage','Case reset.');
          break;
      }
    };
  };
})();

;
(() => {
  'use strict';

  // Horizontal arc length in metres. A smooth bend joins two level approaches.
  const step = .05, length = 14, gravity = 9.81;
  const surfaces = {pavement: .55, gravel: .32, wet: .18};
  const sight = {day: 2.5, shade: 1.3, dusk: .7};
  const initial = {surface:'wet', light:'day', grade:12, speed:2.2, tread:false, lamp:false};
  const clamp = (v, min, max) => Math.max(min,Math.min(max,v));
  const {sin, cos, PI} = Math;
  const fmt = value => value.toFixed(2);

  function simulate(settings) {
    const grip = surfaces[settings.surface] + (settings.tread ? .11 : 0);
    const visible = sight[settings.light] + (settings.lamp ? 1.25 : 0);
    const lookAhead = .8 * settings.speed;
    let x=0, y=.13, z=0, distance=0;
    const points=[];
    let failure = null;
    for (let i=0; i<=Math.round(length/step); i++) {
      const s=i*step, phase=clamp((s-4)/6,0,1)*2*PI;
      const heading = -.39*(1-cos(phase));
      const curvature = Math.abs(.39*PI/3*sin(phase));
      const slope = settings.grade/100 * clamp(Math.min(s-2.5,11.5-s),0,1);
      const angle = Math.atan(slope);
      if(i) {
        x+=cos(heading)*step; z+=sin(heading)*step; y+=slope*step;
        distance+=step/ cos(angle);
      }
      const time=distance/settings.speed;
      const lateral=(settings.speed*cos(angle))**2 * curvature;
      const demand=Math.hypot(gravity*sin(angle),lateral);
      const load=demand/(grip*gravity*cos(angle));
      const point={x,y,z,heading,angle,load,time,distance,s,slope};
      points.push(point);
      if(!failure) {
        if (load>1) failure={point, reason:'grip'};
        else if (s>=4 && s<10 && visible<lookAhead) failure={point,reason:'sight'};
      }
    }
    for(const point of points) {point.x-=x/2; point.z-=z/2;}
    const last=points.at(-1);
    const end=failure?.point || last;
    const verdict=failure?.reason || (end.time>30?'late':'pass');
    return {settings:{...settings}, points, end, last, verdict, visible, lookAhead, grip,
            peak:Math.max(...points.filter(p=>p.time<=end.time).map(p=>p.load))};
  }

  // First preserve the environment and hardware. Add equipment only if speed alone cannot work.
  function recovery(run) {
    const list=[{}, {lamp:true}, {tread:true}, {lamp:true,tread:true}];
    for(const changes of list) {
      for(let n=24;n>=5;n--) {
        const next={...run.settings,...changes,speed:n/10};
        const candidate=simulate(next);
        if(candidate.verdict==='pass' && candidate.peak<=.96) return next;
      }
    }
    return null;
  }

  function pose(run, time) {
    if(time>=run.end.time) return run.end;
    let hi=run.points.length-1,lo=0;
    while(hi-lo>1) {
      const middle=(hi+lo)>>1;
      if(run.points[middle].time<time) lo=middle;
      else hi=middle;
    }
    const a=run.points[lo],b=run.points[hi],t=(time-a.time)/(b.time-a.time);
    const result={};
    for(const key of Object.keys(a)) result[key]=a[key]+(b[key]-a[key])*t;
    return result;
  }

  // Local body axes follow road heading and grade, including wheel contact and pitch.
  function frame(p) {
    const a=cos(p.heading),b=sin(p.heading),c=cos(p.angle),d=sin(p.angle);
    return (x,y,z)=>[p.x+(x*c-y*d)*a-z*b,p.y+x*d+y*c,p.z+(x*c-y*d)*b+z*a];
  }

  // Orthographic 3D projection, with depth-sorted solid faces drawn by Canvas 2D.
  function camera(width,height,view,focus) {
    const flat=view.mode==='2d';
    const az=flat?0:view.orbit*PI/180, el=flat?PI/2:35*PI/180;
    const a=cos(az),b=sin(az),c=cos(el),d=sin(el);
    const center=view.zoom?[focus.x,focus.y+.38,focus.z]:[0,.45,0];
    const spanX=16*Math.abs(a)+8.2*Math.abs(b);
    const spanY=(16*Math.abs(b)+8.2*Math.abs(a))*d+2.5*c;
    const k=view.zoom?Math.min(width/6.5,height/4.2):Math.min(width/(spanX+.65),height/(spanY+.6));
    function project([x,y,z]) {
      x-=center[0]; y-=center[1]; z-=center[2];
      const front=-b*x+a*z;
      return [width/2+(a*x+b*z)*k,height*.51+(front*d-y*c)*k,front*c+y*d];
    }
    return {project,k,flat,eye:[-b*c,d,a*c]};
  }

  const translated=(x,y,z)=>(u,v,w)=>[x+u,y+v,z+w];
  function scene(ctx,cam) {
    const queue=[];
    const draw=(vertices,color,outline)=>{
      ctx.beginPath();
      for(const [x,y] of vertices) ctx.lineTo(x,y);
      ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      if(outline) {ctx.strokeStyle=outline;ctx.lineWidth=.65;ctx.stroke();}
    };
    function poly(vertices,color,edge) {
      draw(vertices.map(cam.project),color,edge);
    }
    function face(vertices,color,edge) {
      const verts=vertices.map(cam.project);
      queue.push({verts,color,edge,depth:verts.reduce((s,v)=>s+v[2],0)/verts.length});
    }
    function flush() {
      queue.sort((a,b)=>a.depth-b.depth);
      for(const f of queue) draw(f.verts,f.color,f.edge);
      queue.length=0;
    }
    function box(place,x,y,z,w,h,l,palette) {
      const corners=[];
      for(const Y of [y,y+h]) for(const Z of [z-l/2,z+l/2]) for(const X of [x-w/2,x+w/2]) {
        corners.push(place(X,Y,Z));
      }
      const sides=[[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
      for(let i=0;i<sides.length;i++) {
        const points=sides[i].map(j=>corners[j]);
        if(i!==0) {
          const origin=place(x,y+h/2,z);
          const center=points[0].map((v,k)=>(v+points[2][k])/2);
          if(center.reduce((s,v,k)=>s+(v-origin[k])*cam.eye[k],0)<=0) continue;
        }
        face(points,palette[i===0?0:i<=2?1:2],palette[i===0?0:i<=2?1:2]);
      }
    }
    function oval(place,x,y,z,w,l,color) {
      poly(Array.from({length:20},(_,i)=>place(x+cos(i*PI/10)*w,y,z+sin(i*PI/10)*l)),color);
    }
    return {face,flush,poly,box,oval};
  }

  const white=['#fff9df','#e0e5ce','#afbfac'];
  const charcoal=['#384f46','#20372e','#122920'];
  const gold=['#ffcf61','#f29929','#cf6119'];

  function landscape(ctx,cam,run,w,h) {
    const {poly,box,face,flush,oval}=scene(ctx,cam);
    const gradient=ctx.createLinearGradient(0,0,w*.72,h);
    gradient.addColorStop(0,'#edf2e5');gradient.addColorStop(1,'#d8e5d6');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    const world=translated(0,0,0);
    for(let x=-14;x<=14;x++) for(let z=-11;z<=11;z++) {
      const [u,v]=cam.project([x,0,z]);
      ctx.fillStyle='#68817338';ctx.fillRect(u,v,1.6,1.6);
    }
    const base=[[-7.88,0,-3.5],[-7.42,0,-3.96],[7.42,0,-3.96],[7.88,0,-3.5],
      [7.88,0,3.5],[7.42,0,3.96],[-7.42,0,3.96],[-7.88,0,3.5]];
    ctx.save();
    ctx.shadowColor='#183b2e50';ctx.shadowBlur=cam.k*.37;ctx.shadowOffsetY=cam.k*.25;
    poly(base.map(([x,,z])=>[x,-.36,z]),'#7c9a70');
    ctx.restore();
    for(let i=0;i<base.length;i++) {
      const a=base[i],b=base[(i+1)%base.length];
      face([a,b,[b[0],-.38,b[2]],[a[0],-.38,a[2]]],i===4?'#577b5c':'#739270');
    }
    flush();
    poly(base,'#b4cc94');
    // Small survey grid and planted beds give scale without photographic textures.
    for(let i=-7;i<=7;i++) poly([[i,0,-3.8],[i+.018,0,-3.8],[i+.018,0,3.8],[i,0,3.8]],'#97b783');
    for(let i=-3;i<=3;i++) poly([[-7.8,0,i],[7.8,0,i],[7.8,0,i+.018],[-7.8,0,i+.018]],'#97b783');
    const trees=[[-6.6,-2.5,1.65],[-5.4,-2.95,1.1],[-4.5,-2.2,1.4],[-2.8,-3,1.3],
      [1.9,3.05,1.12],[3.4,2.4,1.55],[4.45,3.15,.97],[6.5,2.65,1.3]];
    for(const [x,z,size] of trees) {
      const local=translated(x,0,z);
      oval(local,.16,0,.12,size*.42,size*.27,'#42653835');
      box(local,0,0,0,.16,size*.46,.17,['#86765c','#705f42','#574534']);flush();
      for(let j=0;j<2;j++){
        const ring=[];
        for(let i=0;i<7;i++) {
          const t=i*2*PI/7,r=size*(.32-j*.08);
          ring.push(local(r*cos(t),size*(.24+j*.28),r*sin(t)));
        }
        for(let i=0;i<7;i++) face([ring[i],ring[(i+1)%7],local(0,size*(.79+j*.3),0)],
          ['#337456','#2b694d','#438562','#69996a','#4b8459','#437958','#31634d'][i]);
        flush();
      }
    }
    for(let i=0;i<32;i++) {
      const x=-7.15+(i*2.734)%14.2,z=(i%2?1:-1)*(3.1+.4*sin(i));
      oval(world,x,0,z,.12,.09,'#799b65');
      oval(world,x+.16,0,z-.08,.08,.06,'#d6df92');
    }

    const pavement={wet:'#496a73',gravel:'#a99270',pavement:'#656d68'}[run.settings.surface];
    const edge=(p,z)=>frame(p)(0,0,z);
    function band(a,b,z0,z1,color) {
      poly([edge(a,z0),edge(a,z1),edge(b,z1),edge(b,z0)],color,color);
    }
    const path=run.points;
    for(let i=0;i<path.length-1;i+=4) {
      const a=path[i],b=path[i+4];
      for(const side of [-1,1]) {
        const u=edge(a,1.13*side),v=edge(b,1.13*side);
        face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],i%20?'#8a9e88':'#708871','#80957e');
      }
    }
    // Extend the pads beyond the measured course to support both axles at start and finish.
    for(const direction of [-1,1]) {
      const endpoint=direction<0?path[0]:path.at(-1);
      const pad={...endpoint,x:endpoint.x+direction*1.08};
      for(const z of [-1.13,1.13]){
        const u=edge(endpoint,z),v=edge(pad,z);
        face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],'#819580');
      }
      const u=edge(pad,-1.13),v=edge(pad,1.13);
      face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],'#708871');
      flush();
      band(endpoint,pad,-1.13,1.13,'#7f9083');
    }
    flush();
    for(let i=0;i<path.length-1;i+=4) {
      const a=path[i],b=path[i+4];
      band(a,b,-1.13,1.13,pavement);
      for(const side of [-1,1]) band(a,b,side*1.02,side*1.13,i%16<8?'#fff1c8':'#df9953');
      if(i%16<8) band(a,b,-.025,.025,'#f9efa0');
      if(run.settings.surface==='wet' && i%12===4) {
        band(a,b,-.79,-.59,'#698992');
        band(a,b,.54,.6,'#7fa4ad');
      }
      if(run.settings.surface==='gravel') {
        for(let j=1;j<5;j++) oval(frame(a),.09,0,.93*sin(i*8+j*7),.042,.033,j%2?'#796747':'#d7bf98');
      }
    }
    for(const i of [0,272]) {
      for(let j=0;j<10;j++) for(let k=0;k<2;k++) {
        band(path[i+k*4],path[i+4+k*4],-1+j*.2,-.8+j*.2,(j+k)%2?'#fef9e7':'#22372c');
      }
      const place=frame(path[i===0?2:278]);
      for(const z of [-1.26,1.26]) {
        box(place,0,0,z,.16,1.02,.16,charcoal);
        box(place,0,.84,z,.24,.23,.24,i===0?gold:white);
      }
      flush();
    }
    if(run.settings.light!=='day'){
      ctx.fillStyle=run.settings.light==='dusk'?'#122c4d73':'#28465a30';
      ctx.fillRect(0,0,w,h);
    }
  }

  function vehicle(ctx,cam,p,settings) {
    const {poly,face,box,flush,oval}=scene(ctx,cam);
    const local=frame(p);
    oval(local,.05,.014,.04,1.08,.82,'#13291d59');
    if(settings.lamp) {
      poly([local(.74,.05,-.35),local(2.04,.046,-.83),local(2.04,.046,.83),local(.74,.05,.35)],'#fff69d80');
    }
    const near=cam.eye[2]*cos(p.heading)-cam.eye[0]*sin(p.heading)>0?1:-1;
    function wheel(x,side) {
      const count=16,r=.34;
      const ring=(n,radius,offset)=>{
        const angle=2*PI*n/count-p.distance/r;
        return local(x+cos(angle)*radius,r+sin(angle)*radius,side*offset);
      };
      for(let i=0;i<count;i++) {
        const colors=['#162d2a','#30423b'];
        face([ring(i,r,.4),ring(i+1,r,.4),ring(i+1,r,.74),ring(i,r,.74)],
          settings.tread && i%2?'#526257':colors[i%2]);
      }
      flush();
      if(side===near) {
        for(const [rad,color] of [[.34,'#132622'],[.23,'#54655f'],[.178,'#f3e6b9'],[.088,'#29493b']])
          poly(Array.from({length:count},(_,i)=>ring(i,rad,.75)),color);
        poly([ring(1,.11,.76),ring(2,.11,.76),ring(2,.17,.76),ring(1,.17,.76)],'#e18928');
      }
    }
    for(const x of [-.57,.57]) wheel(x,-near);
    box(local,0,.28,0,1.75,.32,.95,charcoal);
    box(local,-.04,.54,0,1.66,.33,.94,gold);
    box(local,.85,.46,0,.2,.18,1.02,white);
    box(local,-.83,.52,0,.15,.16,.96,white);
    flush();
    box(local,-.27,.87,0,.79,.23,.78,white);
    box(local,.36,.85,0,.2,.3,.23,charcoal);
    box(local,.39,1.11,0,.37,.2,.6,gold);
    box(local,.59,1.1,0,.09,.21,.52,charcoal);
    for(const z of [-.18,.18]) {
      box(local,.647,1.13,z,.06,.11,.11,white);
      box(local,.84,.69,z,.08,.13,.14,settings.lamp?['#fffcc4','#fffac3','#fffde5']:charcoal);
    }
    flush();
    for(let j=0;j<3;j++) box(local,-.49+j*.18,1.1,0,.09,.025,.5,charcoal);
    for(const z of [-.48,.48]) box(local,-.06,.64,z,.45,.12,.022,white);
    flush();
    for(const x of [-.57,.57]) wheel(x,near);
  }

  function timeline(ctx,cam,run,now) {
    ctx.save();
    ctx.beginPath();
    for(const p of run.points) {
      if(p.time>now) break;
      ctx.lineTo(...cam.project([p.x,p.y+.04,p.z]).slice(0,2));
    }
    ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='#ffe263';ctx.stroke();
    for(let t=0;t<=now;t+=Math.max(1,Math.ceil(run.end.time/6))) {
      const p=pose(run,t);
      const [u,v]=cam.project([p.x,p.y+.06,p.z]);
      ctx.beginPath();ctx.arc(u,v,4,0,2*PI);ctx.fillStyle='#fff5bf';ctx.fill();
      ctx.strokeStyle='#25483b';ctx.lineWidth=1.5;ctx.stroke();
      ctx.font='600 11px system-ui';ctx.textAlign='center';
      ctx.lineWidth=3;ctx.strokeStyle='#183b2e';ctx.strokeText(t+'s',u,v+19);
      ctx.fillText(t+'s',u,v+19);
    }
    ctx.restore();
  }

  const reasons={grip:'Grip limit exceeded',sight:'Line lost in low light',late:'Arrived after 30 seconds',pass:'Delivery completed'};
  const labels={wet:'Wet pavement',gravel:'Loose gravel',pavement:'Dry pavement',day:'Daylight',shade:'Shade',dusk:'Dusk'};

  function exportRun(previous,current) {
    const rows=[['Source','Attempt','Surface','Light','Ramp grade %','Speed m/s','Tread upgrade','Headlamp',
      'Grip coefficient','Visibility m','Required look-ahead m','Elapsed s','Travelled m','Local grade %','Grip used %',
      'Sample','Run verdict','Deadline s','Planned review day']];
    const ordered=previous?[previous,current]:[current];
    for(const [index,run] of ordered.entries()) {
      const s=run.settings;
      const points=run.points.filter(p=>p.time<=run.end.time);
      points.forEach((p,i)=>rows.push(['Aperture simulation',index+1,labels[s.surface],labels[s.light],s.grade,
        s.speed,s.tread?'yes':'no',s.lamp?'yes':'no',fmt(run.grip),fmt(run.visible),fmt(run.lookAhead),
        fmt(p.time),fmt(p.distance),fmt(p.slope*100),fmt(p.load*100),i===points.length-1?'End':'Trace',
        reasons[run.verdict],30,run.verdict==='pass'?(index===0?4:5):'Pending retest']));
    }
    const csv=rows.map(row=>row.join(',')).join('\r\n')+'\r\n';
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='rover-simulation.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.terrainPage = function terrainPage() {
    return `<section id="terrain-lab" aria-labelledby="terrain-title">
      <div class="terrain-title">
        <div><span class="terrain-kicker">Robotics lab · Simulation</span>
          <h1 id="terrain-title">Rover test track</h1>
          <p>Cross the hill in 30 seconds without losing grip or the guide line.</p>
        </div>
        <button type="button" class="secondary" id="terrain-reset">Reset challenge</button>
      </div>
      <div class="terrain-layout">
        <div class="terrain-scene">
          <div class="terrain-tools">
            <div class="terrain-view" role="group" aria-label="Course view">
              <button type="button" data-view="2d" aria-pressed="false">2D</button>
              <button type="button" data-view="3d" aria-pressed="true">3D</button>
              <button type="button" data-view="4d" aria-pressed="false">4D</button>
            </div>
            <button type="button" id="terrain-zoom" aria-pressed="false">Close-up</button>
          </div>
          <div class="terrain-window"><canvas id="terrain-canvas" role="img" aria-describedby="terrain-data">See the course readings and decision below.</canvas>
            <div id="terrain-view-label">3D · Turn the camera</div>
          </div>
          <div class="terrain-playback">
            <div class="terrain-meter">
              <button type="button" id="terrain-play">Replay</button>
              <label class="terrain-line"><span class="terrain-sr">Elapsed seconds</span>
                <input id="terrain-time" type="range" min="0" step="0.01" value="0"></label>
              <span id="terrain-clock"></span>
            </div>
            <label class="terrain-orbit">Camera angle <input id="terrain-angle" type="range" min="-40" max="45" step="1" value="18">
              <span id="terrain-degrees">18°</span></label>
          </div>
          <dl id="terrain-data">
            <div><dt>Travelled</dt><dd id="terrain-distance"></dd></div>
            <div><dt>Grip used</dt><dd id="terrain-grip"></dd></div>
            <div><dt>Line visible</dt><dd id="terrain-visible"></dd></div>
          </dl>
        </div>
        <div class="terrain-panel">
          <h2>Test conditions</h2>
          <div class="terrain-selects">
            <label>Surface<select id="terrain-surface">
              <option value="wet">Wet pavement</option><option value="pavement">Dry pavement</option><option value="gravel">Loose gravel</option>
            </select></label>
            <label>Light<select id="terrain-light">
              <option value="day">Daylight</option><option value="shade">Shade</option><option value="dusk">Dusk</option>
            </select></label>
          </div>
          <label class="terrain-slider">Hill grade <span id="terrain-grade-label"></span>
            <input id="terrain-grade" type="range" min="0" max="24" value="12" step="1"></label>
          <label class="terrain-slider">Speed <span id="terrain-speed-label"></span>
            <input id="terrain-speed" type="range" min="0.4" max="2.4" value="2.2" step="0.1"></label>
          <div class="terrain-options">
            <label><input id="terrain-tread" type="checkbox"> Extra tread</label>
            <label><input id="terrain-lamp" type="checkbox"> Headlamp</label>
          </div>
          <div id="terrain-verdict" role="status" aria-atomic="true">
            <strong id="terrain-outcome"></strong><p id="terrain-why"></p>
          </div>
          <button type="button" id="terrain-recover">Try a recovery</button>
          <button type="button" id="terrain-peak" hidden>Inspect peak grip</button>
        </div>
      </div>
      <div class="terrain-review">
        <div><h2>Review the evidence</h2><p id="terrain-plan"></p><p id="terrain-comparison" hidden></p></div>
        <div class="terrain-actions"><button type="button" id="terrain-download" class="secondary">Download trial CSV</button>
          <a class="button" href="#studio/robot">Open the rover project →</a></div>
      </div>
      <details class="terrain-method">
        <summary>How the model works</summary>
        <p>The 2D plan looks down from above. In 3D, turn the camera or follow the rover up close. The 4D replay adds time to the same 3D course. Scrub the timeline to inspect earlier positions. Readings follow the playhead. The verdict describes the complete run.</p>
        <p>The course covers 14 horizontal metres. Starting at the selected constant speed, the rover samples every 5 cm along the horizontal route. The grade is rise divided by horizontal distance. On the bend, the controller needs to see 0.8 seconds ahead.</p>
        <p>Grip used compares the combined uphill and turning acceleration with the available friction. The turn uses horizontal speed squared times horizontal curvature. Grip capacity is the friction coefficient times gravity times the cosine of the slope angle. A value above 100% stops the simulation.</p>
        <p>Assumed coefficients are 0.55 dry, 0.32 gravel and 0.18 wet. Extra tread adds 0.11. The line is visible for 2.5 m in daylight, 1.3 m in shade and 0.7 m at dusk. A headlamp adds 1.25 m. Recovery preserves the test environment and looks for a passing speed with at least 4% grip in reserve.</p>
        <p>These are teaching assumptions. There is no wheel slip or braking simulation after the first failure. The artwork is schematic. No hardware was tested. One simulated pass cannot replace the ten trials in the separate rover project. Settings stay in this tab and reset when you leave this page.</p>
      </details>
    </section>`;
  };

  let disposeLast=null;
  window.mountTerrain = function mountTerrain() {
    const root=document.getElementById('terrain-lab');
    if(disposeLast) disposeLast();
    if(!root) return;
    const get=key=>root.querySelector('#terrain-'+key);
    const canvas=get('canvas'), context=canvas.getContext('2d');
    const backdrop=document.createElement('canvas'), bg=backdrop.getContext('2d');
    const controls=['speed','grade','surface','light','tread','lamp'];
    const slider=get('time'),play=get('play'),recover=get('recover');
    const view={mode:'3d',orbit:18,zoom:false};
    let run=simulate(initial), previous=null, suggestion=null, time=run.end.time;
    let raf=0,origin=0,lastDraw=0,dirty=true;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');

    function draw() {
      if(!root.isConnected) return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const scale=Math.min(window.devicePixelRatio||1,2,1500/Math.max(w,1),960/Math.max(h,1));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(!width || !height) return;
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=backdrop.width=width;canvas.height=backdrop.height=height;
        dirty=true;
      }
      const point=pose(run,time);
      const cam=camera(w,h,view,point);
      if(context && bg) {
        if(dirty || view.zoom){
          bg.setTransform(scale,0,0,scale,0,0);
          landscape(bg,cam,run,w,h);
          dirty=false;
        }
        context.setTransform(scale,0,0,scale,0,0);
        context.drawImage(backdrop,0,0,w,h);
        if(view.mode==='4d') timeline(context,cam,run,time);
        vehicle(context,cam,point,run.settings);
      }
      const label=fmt(time)+' s';
      get('clock').textContent=label+' / '+fmt(run.end.time)+' s';
      slider.value=String(time);
      slider.setAttribute('aria-valuetext',label+' of '+fmt(run.end.time)+' s');
      get('distance').textContent=fmt(point.distance)+' m';
      get('grip').textContent=(point.load*100).toFixed(1)+'%';
      get('grip').classList.toggle('terrain-fault',point.load>1);
      get('visible').textContent=fmt(run.visible)+' m';
      canvas.setAttribute('aria-label',view.mode.toUpperCase()+' rover course. '+labels[run.settings.surface]+', '+
        labels[run.settings.light]+', '+run.settings.grade+'% hill. At '+label+' the rover has travelled '+fmt(point.distance)+' metres.');
    }

    function pause() {
      cancelAnimationFrame(raf);raf=0;
      play.textContent=time>=run.end.time?'Replay':'Play';
    }
    function animate(stamp) {
      if(!root.isConnected || document.hidden) {pause();return;}
      if(stamp-lastDraw>=(reduced.matches?100:33)) {
        lastDraw=stamp;time=clamp((stamp-origin)/1000,0,run.end.time);draw();
      }
      if(time>=run.end.time) pause();
      else raf=requestAnimationFrame(animate);
    }
    play.onclick=()=>{
      if(raf) {pause();return;}
      if(time>=run.end.time) time=0;
      play.textContent='Pause';origin=performance.now()-time*1000;lastDraw=0;
      draw();raf=requestAnimationFrame(animate);
    };
    slider.oninput=()=>{
      time=Math.min(run.end.time,slider.valueAsNumber);
      if(Math.abs(Number(slider.max)-time)<.005) time=run.end.time;
      pause();draw();
    };

    function changeView() {
      for(const b of root.querySelectorAll('[data-view]')) {
        b.setAttribute('aria-pressed',String(b.dataset.view===view.mode));
      }
      get('view-label').textContent={'2d':'2D · Overhead plan','3d':'3D · Turn the camera','4d':'4D · Position over time'}[view.mode];
      get('angle').disabled=view.mode==='2d';
      get('angle').value=String(view.orbit);
      get('degrees').textContent=view.mode==='2d'?'Top':view.orbit+'°';
      get('zoom').setAttribute('aria-pressed',String(view.zoom));
      get('zoom').textContent=view.zoom?'Full track':'Close-up';
      dirty=true;draw();
    }
    for(const b of root.querySelectorAll('[data-view]')) {
      b.onclick=()=>{view.mode=b.dataset.view;changeView();};
    }
    get('angle').oninput=()=>{view.orbit=get('angle').valueAsNumber;changeView();};
    get('zoom').onclick=()=>{view.zoom=!view.zoom;changeView();};

    function renderResult() {
      const s=run.settings;
      for(const key of controls) {
        const field=get(key);
        if(field.type==='checkbox') field.checked=s[key];
        else field.value=String(s[key]);
      }
      get('grade-label').textContent=s.grade+'%';
      get('speed-label').textContent=s.speed.toFixed(1)+' m/s';
      get('speed').setAttribute('aria-valuetext',s.speed.toFixed(1)+' metres per second');
      get('grade').setAttribute('aria-valuetext',s.grade+' percent');
      slider.max=fmt(run.end.time);time=run.end.time;
      pause();dirty=true;draw();
      const timed=fmt(time)+' s';
      const why={
        grip:'At '+fmt(run.end.distance)+' m, the '+(run.end.s<4?'hill':'bend')+' demands '+(run.end.load*100).toFixed(1)+'% of available grip. The run stops above 100%.',
        sight:'The controller needs '+fmt(run.lookAhead)+' m of guide line at the turn. It can see only '+fmt(run.visible)+' m.',
        late:'The rover finished in '+timed+', over the 30 s limit. Check the speed before another run.',
        pass:'Finished in '+timed+' with '+((1-run.peak)*100).toFixed(1)+'% grip in reserve at the toughest point.'
      };
      get('verdict').dataset.outcome=run.verdict;
      get('outcome').textContent=reasons[run.verdict];
      get('why').textContent=why[run.verdict];
      suggestion=run.verdict==='pass'?null:recovery(run);
      recover.hidden=!suggestion;
      get('peak').hidden=run.verdict!=='pass';
      get('peak').textContent='Inspect peak grip · '+(run.peak*100).toFixed(1)+'%';
      if(suggestion) recover.textContent='Retest at '+suggestion.speed.toFixed(1)+' m/s'+
        (suggestion.tread&&!s.tread?' + tread':'')+(suggestion.lamp&&!s.lamp?' + lamp':'');
      get('plan').textContent=run.verdict==='pass'?
        'Simulated review on day '+(previous?5:4)+'. Take the settings and the log into the separate ten-trial project.':
        'Review paused. In this example, one retest moves the planned review from day 4 to day 5.';
      get('comparison').hidden=!previous;
      const summary=r=>r.settings.speed.toFixed(1)+' m/s · '+reasons[r.verdict]+' at '+fmt(r.end.time)+' s';
      get('comparison').textContent=previous?'First run · '+summary(previous)+'  →  Retest · '+summary(run):'';
    }

    for(const key of controls) {
      const field=get(key);
      field.oninput=()=>{
        if(!previous && run.verdict!=='pass') previous=run;
        const value=field.type==='checkbox'?field.checked:field.type==='range'?field.valueAsNumber:field.value;
        run=simulate({...run.settings,[key]:value});
        renderResult();
      };
    }
    recover.onclick=()=>{
      if(!suggestion) return;
      previous=run;run=simulate(suggestion);
      renderResult();play.focus({preventScroll:true});
    };
    get('peak').onclick=()=>{
      time=run.points.find(p=>p.load===run.peak).time;
      pause();view.mode='4d';changeView();
      slider.focus();
    };
    get('reset').onclick=()=>{
      run=simulate(initial);previous=null;
      Object.assign(view,{mode:'3d',orbit:18,zoom:false});
      renderResult();changeView();
    };
    get('download').onclick=()=>exportRun(previous,run);
    const resize=new ResizeObserver(()=>{dirty=true;draw();});
    resize.observe(canvas);
    function visibility(){if(document.hidden) pause();}
    function cleanup() {
      pause();resize.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('hashchange',leave);
      backdrop.width=backdrop.height=0;
      if(disposeLast===cleanup) disposeLast=null;
    }
    function leave(){if(!root.isConnected || apertureRoutes.route()!=='terrain') cleanup();}
    disposeLast=cleanup;
    window.addEventListener('hashchange',leave);
    document.addEventListener('visibilitychange',visibility);
    renderResult();
  };
})();

;
// This data also generates the crawlable entry pages in qa/build_student.py.
window.apertureRoutes=(()=>{
  const pages = [
    ["home","","Live coding camps from $149 and one-on-one coaching","Try a coding challenge, solve a school problem or prepare for an interview. Explore live online camps, tutoring, internship, college and test prep, and project management.","robotcamp"],
    ["play","play","Free games and creative projects","Drive a 3D robot, make a basketball decision, design a city or explore the wonders of the world. Free in the browser.","brickbot"],
    ["technology","technology","Technology guide","Discover free projects and compare Scratch, Minecraft Education, Roblox Studio and NVIDIA Omniverse tools.","code"],
    ["basketball","basketball","NBA & Basketball · The Last Shot","Make the last call of the game. Compare a two and a three, adjust your overtime odds, then explore NBA Stats. A free Aperture game with simulated percentages.","buzzer"],
    ["instruction","programs","Team workshops, interview clinics and coding coaching","Plan a working session for your team, practice interviews in a small group or get a weekly coding coach. Request an individual quote.","team"],
    ["partnerships","partnerships","Education and industry partnerships","Explore a pilot for your company, college or school. Compare example projects, choose a review plan and request a private conversation with Aperture.","team"],
    ["enterprise","project-management","Business project planning","Build a decision brief for a real project. Compare timelines, estimate the cost of a delay, check the evidence and export your recommendation.","future"],
    ["future","launch-simulator","Launch planning simulator","Can three cities go live by day twelve? Adjust a delay and compare handoffs, costs and deadlines in the launch challenge.","future"],
    ["kits","kits","Play online and explore project kits","Play Orbit Signals and Brick Span free in your browser. Preview original robotics, basketball physics and racing projects.","method"],
    ["pathways","pathways","College and internship preparation","Choose a college or internship goal. See how a coach helps you research fit, build project evidence and practice your application with fictional examples.","sessions"],
    ["subjects","school-help","School subject help","Try free K–12 math, reading, writing, science and social studies practice with examples, hints and explanations. No sign-in required.","plan"],
    ["curriculum","curriculum","Courses and project kits","Explore camp, coding and custom instruction projects. Compare course outlines, try a starter activity and find your enrolled materials.","plan"],
    ["coding","coding-robotics","Coding and robotics labs","Try nine free coding projects. Change an input, compare two runs, explain a failure and add the test evidence to a portfolio.","method"],
    ["college","college-prep","College application coaching","Find official admissions links, plan your activities entry, practice a college interview and book a one-to-one session.","industry"],
    ["python-lab","python-lab","Skyline Relay · Python game lab","Play six free flight puzzles and take home original Python 3 and PixelPAD starter material.","python"],
    ["internship-lab","internship-lab","Internship practice assignments","Solve six fictional work requests with runnable starters, sample data, tradeoffs and interview follow-ups.","sessions"],
    ["college-lab","college-lab","College application practice","Practice an activity description, project portfolio, program comparison and interview in four original cases.","industry"],
    ["deep-sea","deep-sea","Deep-Sea Rescue","Play a free underwater signal game. Recover four transmissions, steer a search drone and save your mission log.","signals"],
    ["free-kit","free-kit","Free Scratch music kit","Build an eight-beat performance, export a Scratch project and explore live coding and robotics camps.","scratch"],
    ["camps","camps","Winter coding camps","Choose among 35 projects from $149. Three sessions on Google Meet, two-hour blocks from 7 AM to 7 PM Pacific. See camp dates and register.","camps"],
    ["intern","coaching","Internship and interview coaching","Prepare a résumé bullet, a portfolio outline and a practiced answer. Compare 60 minutes for $250 and 90 minutes for $300 on Google Meet.","sessions"],
    ["portfolio","portfolio","Project portfolio examples","Explore a fictional library project. Compare résumé drafts, explain a test result and assemble a portfolio page you can print or save.","plan"],
    ["pricing","pricing","Compare all programs and prices","Explore paid consultations, guided camp tuition, free project labs and practice kits. Open a program to see the details and next steps.","sessions"],
    ["essentials","essentials","Camps, coaching and project supplies","Choose optional books, electronics and supplies. Compare free alternatives, mark what you own and take a priced list to the sellers.","method"],
    ["purchases","practice-kits","Practice kits and demo checkout","Try a practice order for an application portfolio, a Python route planner or a robot delivery kit. Get the sample files without a charge.","method"],
    ["prompts","project-prompts","Project decision room","Compare supplier choices, stress-test a launch decision and download a project review. Check the deadline, budget and evidence before deciding.","future"],
    ["delivery","operations-pilot","Operations pilot","Explore a warehouse project. Compare costs and capacity, test a delay and decide which operating plan to take to review.","future"],
    ["pace/own","project-planner","Custom project planner","Set a pace, choose working days and plan milestones. Recalculate after a missed session and export a calendar for your project.","plan"],
    ["projects","projects","Community project studio","Trace a library seat finder from a partner’s request to a working demo. Disconnect a simulated sensor and see how the team handles missing information.","plan"],
    ["tools","tools","Project tools and evidence","Build a timeline, compare staffing, check a public GitHub link and export your task list, project brief and portfolio case.","future"],
    ["terrain","rover-lab","Rover simulation lab","Inspect a simulated rover delivery in a flat view, in 3D and across time. Replay the test runs and check the evidence behind a result.","method"],
    ["directory","colleges","College research directory","Follow official college admissions links and consider how to document a project. The directory is independent of the listed schools.","sessions"],
    ["directory/employers","employers","Employer research directory","Explore official employer careers pages and prepare project evidence for an interview. The directory is independent of the listed companies.","sessions"]
  ];
  const clean=document.documentElement.hasAttribute('data-clean') && /^https?:$/.test(location.protocol) && !location.pathname.endsWith('.html');
  const byRoute=new Map(pages.map(p=>[p[0],p]));
  const byPath=new Map(pages.map(p=>['/'+p[1],p[0]]));
  const route=()=>location.hash.slice(1)||(clean&&byPath.get(location.pathname))||'home';
  const base='https://aperture-technology-group.pages.dev/';
  function refresh() {
    if(!clean)return;
    const key=route(), exact=byRoute.get(key);
    const parent=key.startsWith('technology/')?'technology':key.startsWith('basketball/')?'basketball':key.startsWith('instruction/')?'programs':key.startsWith('subjects/')?'school-help':key.startsWith('curriculum/')?'curriculum':key.startsWith('kits/')?'kits':key.startsWith('pathways/')?'pathways':key.startsWith('prompts/')?'project-prompts':'';
    const pathname=exact?'/'+exact[1]:'/'+parent+'#'+key;
    if(location.pathname+location.hash!==pathname)history.replaceState(history.state,'',pathname);
    const group={role:'intern',project:'coding',studio:'projects',workspace:'coding',review:'projects',share:'projects',coaching:'intern',pace:'pace/own'};
    const section=key.split('/')[0];
    const meta=exact||byRoute.get(section)||byRoute.get(Object.hasOwn(group,section)?group[section]:'home');
    if(exact||parent)document.title=meta[2]+' · Aperture School of Technology';
    const url=base+meta[1];
    document.querySelector('link[rel=canonical]').href=url;
    for(const [selector,value] of [
      ['name="description"',meta[3]],['property="og:description"',meta[3]],
      ['property="og:title"',document.title],['property="og:url"',url],
      ['property="og:image"',base+meta[4]+'-intro.jpg']
    ])document.querySelector('meta['+selector+']').content=value;
    document.querySelector('meta[property="og:image:alt"]').content=meta[2];
  }
  return {clean,route,refresh};
})();

;
'use strict';
// These examples describe the public activities. They are separate from any account of prior coaching.
const schoolPeople = (() => {
  function section() {
    const booking = apertureRoutes.clean ? '/book' : 'book.html';
    return `<section class="people" aria-labelledby="people-title">
      <div class="people-intro">
        <h2 id="people-title">Your coach</h2>
        <p class="people-label">Earlier coaching experience</p>
        <p>Before Aperture, your coach managed coding centers and guided students through their own projects.</p><p>Show your coach where you got stuck. Together you’ll test a new idea and practice explaining why you chose it.</p>
        <a href="${booking}">Book a session <span aria-hidden="true">↗</span></a>
      </div>
      <div class="people-examples">
        <a class="people-story" href="#curriculum/camps/4">
          <img src="young-builders.webp" alt="Two young builders testing a yellow brick robot." width="1024" height="576" loading="lazy" decoding="async">
          <span class="people-label">Robot Delivery camp</span>
          <h3>What if the sensor fails?</h3>
          <p>Two builders get their robot to the last turn. A reading goes missing. Should it wait, stop, or try the turn?</p>
          <span class="people-action" id="people-camp-link">Try the camp challenge <span aria-hidden="true">→</span></span>
        </a>
        <a class="people-story" href="#pathways">
          <img src="working-team.webp" alt="Two professionals reviewing a small satellite prototype with solar panels." width="1024" height="576" loading="lazy" decoding="async">
          <span class="people-label">Interview practice</span>
          <h3>How did you know it worked?</h3>
          <p>You’ve practiced the pitch. The interviewer wants proof. Find the test that changed your mind and tell that story.</p>
          <span class="people-action" id="people-career-link">See application support <span aria-hidden="true">→</span></span>
        </a>
      </div>
      <p class="people-disclosure">Illustrative scenes created with AI · Sample challenges</p>
    </section>`;
  }
  return {section};
})();

;
'use strict';
const basketballRoom=(()=>{
  const games=[
    ['Game 1','Down two.','You have the last shot. Take a two for overtime, or go for the win?',96,98,58,35,50],
    ['Game 2','The drive is open.','The defense has moved out to the arc. Is the three still the better play?',102,104,75,32,60],
    ['Game 3','One point behind.','Either basket would win it. Would you change your decision?',87,88,48,39,50],
    ['Game 4','A tie game.','Your best shooter has a wide-open three. A miss sends the game to overtime.',114,114,40,44,49]
  ];
  const pct=value=>Number((value*100).toFixed(2))+'%';
  function probability(p,margin,points,ot){
     const chance=m=>m>0?1:m===0?ot:0;
     return p*chance(margin+points)+(1-p)*chance(margin);
  }
  const source='https://www.nba.com/news/stephen-curry-bounce-back-games-3-pointers';
  const shortLink='https://www.youtube.com/shorts/4Jz1V3klUaY';
  function shortCard(){
    return `<a class="short-door" href="${shortLink}" target="_blank" rel="noopener noreferrer">
      <span class="movie-circle" aria-hidden="true">▶</span>
      <span><small>Count It · YouTube Short</small><strong>Steph Curry shot chart</strong><i>Watch on YouTube ↗</i></span>
    </a>`;
  }
  function banner(){
    return `<section class="hoop-front" aria-labelledby="hoop-top">
      <header><h2 id="hoop-top">NBA &amp; Basketball</h2><a href="#basketball/chart">Make your shot chart →</a></header>
      <div class="court-promo">
       <div class="hoop-copy">
        <div class="court-tag">A real comeback &nbsp; / &nbsp; November 2016</div>
        <h3>He missed all ten.<br><em>Then came Monday.</em></h3>
        <p>On Friday, Stephen Curry missed every three he took. Three days later, he made 13 of 17. <a class="proof-hoop" href="${source}" target="_blank" rel="noopener noreferrer">Read the NBA recap ↗</a></p>
        <div class="hoop-action"><a href="#basketball">Play The Last Shot <span aria-hidden="true">→</span></a><span>Free · Four seconds on the clock</span></div>
       </div>
       ${shortCard()}
      </div>
      <small>Independent Aperture basketball activities. No NBA or player affiliation.</small>
     </section>`;
  }
  // Coordinates are scaled to 10 screen units per foot on a 50-foot-wide offensive half.
  // A point on a three-point line is inside. This is a practice model, not a call on player feet.
  function pointsAt(x,y){
    return Math.abs(x-250)>220||Math.hypot(x-250,y-52.5)>237.5?3:2
  }
  function chartSection(){
    const y=(Math.sqrt(237.5**2-220**2)+52.5).toFixed(3);
    return `<section class="shot-work" aria-labelledby="chart-heading">
      <div class="nba-room">
       <div><div class="court-tag">NBA &amp; Basketball &nbsp; / &nbsp; Film room</div>
       <h2>A miss leaves a clue.</h2>
       <p>Stephen Curry went 0 for 10 from three on November 4, 2016. In his next game, he hit 13 of 17. Two nights tell very different stories about the same shooter.</p>
       <div class="court-ref"><a href="${source}" target="_blank" rel="noopener noreferrer">Read the NBA recap ↗</a><a href="https://www.nba.com/stats/player/201939/shooting" target="_blank" rel="noopener noreferrer">Curry’s shooting data ↗</a></div></div>
       ${shortCard()}
      </div>
      <div class="chart-row">
       <div class="mark-work">
        <div class="court-tag">Practice court &nbsp; / &nbsp; Your data</div>
        <h2 id="chart-heading" tabindex="-1">Where would you try again?</h2>
        <p>Tap the court or pick a spot below. Record your makes and misses, then use your percentages in the four-second game.</p>
        <div class="mark-zones" role="group" aria-label="Select a practice spot">
          ${[['At the rim',245,90],['Left corner',15,75],['Right corner',485,75],['Free throw line',250,190],['Top of the arc',250,317]].map(([s,x,y])=>`<button type="button" data-xy="${x},${y}">${s}</button>`).join('')}
        </div>
        <div class="mark-call"><b id="mark-location">2 points</b><span>Practice · No account</span></div>
        <div class="mark-record"><button id="mark-hit" type="button">✓ Made it</button><button id="mark-miss" type="button">× Missed</button></div>
        <div class="mark-report" role="status"><b id="mark-rates"></b><span id="mark-help"></span></div>
        <div class="chart-tools"><button type="button" id="mark-undo">Undo</button><button type="button" id="mark-game" disabled>Try my percentages ↑</button></div>
       </div>
       <div class="court-wood">
         <div class="mark-label"><span>Practice log</span><b id="shot-count">0 shots</b></div>
         <svg viewBox="0 0 500 410" id="mark-floor" role="img" aria-label="Practice half court. You can also use the five spot buttons to select a shot." xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grain" width="60" height="80" patternUnits="userSpaceOnUse"><path d="M0 0V80M20 0V80M40 0V80M0 34H20M20 60H40M40 20H60" stroke="#fff5db" opacity=".1"/><path fill="#fff" d="M0 0H20V80H0z" opacity=".035"/></pattern>
            <radialGradient id="parquet"><stop stop-color="#cf8348"/><stop offset="1" stop-color="#804221"/></radialGradient>
          </defs>
          <rect fill="url(#parquet)" width="500" height="410"/>
          <path d="M30 0V${y} A237.5 237.5 0 0 0 470 ${y}V0Z" fill="#170e1880"/>
          <rect fill="url(#grain)" width="500" height="410"/>
          <g stroke="#ffedc3" stroke-width="2.2" fill="none">
           <path d="M30 0V${y} A237.5 237.5 0 0 0 470 ${y}V0"/>
           <path d="M170 0V190H330V0" fill="#09192e"/>
           <path d="M190 190A60 60 0 0 0 310 190M210 40v12.5a40 40 0 0 0 80 0V40"/>
           <path d="M190 190A60 60 0 0 1 310 190" stroke-dasharray="12 9"/>
           <path d="M190 470a60 60 0 0 1 120 0M220 40H280" stroke-width="4"/>
           <circle cx="250" cy="52.5" r="7.5" stroke="#ff8954" stroke-width="4"/>
          </g>
          <g id="mark-layer"></g>
          <g id="mark-pointer" transform="translate(245 90)" fill="none" stroke="#fff" stroke-width="2.8"><circle r="16"/><circle r="12.6" stroke="#10192c"/><path d="M-20 0h8M12 0h8M0-20v8M0 12v8"/></g>
         </svg>
         <div class="shot-key"><span>● Made</span><span>× Missed</span><small>Tap or choose a spot</small></div>
       </div>
      </div>
      <p class="chart-fine">Your practice chart is local to this page. It resets when you leave. Shot locations represent points on the floor. Touching the arc counts as two. <a href="https://official.nba.com/rule-no-1-court-dimensions-equipment/" target="_blank" rel="noreferrer noopener">Court dimensions ↗</a></p>
     </section>`;
  }
  function setupChart($,use){
    let position=[245,90];const marks=[],svg=$('mark-floor');
    function aim(x,y){
      position=[Math.min(499,Math.max(1,x)),Math.min(409,Math.max(1,y))];
      $('mark-pointer').setAttribute('transform','translate('+position.join(' ')+')');
      const n=pointsAt(...position);$('mark-location').textContent=n+' points · '+(Math.hypot(position[0]-250,position[1]-52.5)/10).toFixed(1)+' ft';
      for(const b of document.querySelectorAll('[data-xy]'))b.setAttribute('aria-pressed',String(b.dataset.xy===position.join(',')));
    }
    const stat=n=>{
      const attempts=marks.filter(x=>x.n===n),hits=attempts.filter(t=>t.made).length,total=attempts.length;
      const percent=total?Math.round(hits/total*100):null;
      return {total,percent,line:hits+'/'+total+(total?' ('+percent+'%)':'')}
    };
    function render(){
      const inside=stat(2),outside=stat(3),both=inside.total*outside.total>0;
      $('mark-layer').replaceChildren(...marks.map(({xy,made})=>{
        const el=document.createElementNS('http://www.w3.org/2000/svg','g');
        el.setAttribute('transform','translate('+xy.join(' ')+')');
        el.innerHTML=made?'<circle r="7.5" fill="#78ffe0" stroke="#051526" stroke-width="3"/>':'<path stroke="#081224" stroke-width="8" d="M-6 -6L6 6M6 -6L-6 6"/><path stroke="#fff" stroke-width="3" d="M-6 -6L6 6M6 -6L-6 6"/>';
        return el;
      }));
      $('shot-count').textContent=marks.length+(marks.length===1?' shot':' shots');
      $('mark-rates').textContent='Twos '+inside.line+'  ·  Threes '+outside.line;
      $('mark-help').textContent=marks.length>=500?'500 shots recorded. Undo a shot to change the session.':both?'Try those rates in the game. Small samples can swing wildly.':'Record at least one two and one three to try your percentages.';
      $('mark-undo').disabled=!marks.length;$('mark-hit').disabled=$('mark-miss').disabled=marks.length>=500;
      $('mark-game').disabled=!both;
    }
    function add(made){if(marks.length<500)marks.push({xy:position,n:pointsAt(...position),made});render()}
    for(const b of document.querySelectorAll('[data-xy]'))b.onclick=()=>aim(...b.dataset.xy.split(',').map(Number));
    svg.addEventListener('click',e=>{
      const point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
      const result=point.matrixTransform(svg.getScreenCTM().inverse());aim(result.x,result.y);
    });
    $('mark-hit').onclick=()=>add(true);$('mark-miss').onclick=()=>add(false);
    $('mark-undo').onclick=()=>{marks.pop();render()};
    $('mark-game').onclick=()=>{if(stat(2).total&&stat(3).total)use(stat(2).percent,stat(3).percent)};
    aim(...position);render();
  }
  // Shot result is sampled once. This renderer only replays that recorded outcome.
  // Distances in the shooting plane are metres, then projected onto a 600 x 236 stage.
  function buildReplay(canvas){
    const ctx=canvas.getContext('2d');
    if(!ctx)return ()=>{};
    let raf=0;
    const backdrop=document.createElement('canvas');
    backdrop.width=canvas.width;backdrop.height=canvas.height;
    const b=backdrop.getContext('2d'),TAU=Math.PI*2;
    const line=(c,x,y,X,Y,color,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
    const disk=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()};
    const light=(c,x,y,r,color)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disk(c,x,y,r,g)};
    b.scale(2,2);
    const sky=b.createLinearGradient(0,0,0,236);
    ['#100e20','#14182e','#26375b','#111525','#4a2b26'].forEach((color,i)=>sky.addColorStop(i/4,color));
    b.fillStyle=sky;b.fillRect(0,0,600,236);
    for(let row=0;row<8;row++){
      const y=109+row*10;
      for(let k=0;k<98;k++){
        const s=Math.sin(1.1+k*157.4+row*82.1);
        disk(b,k*6.3,y+2*s-24*((k-48)/50)**2,1+Math.abs(s),s>.98?'#fcf0ac':s<-.67?'#586687':'#070f20');
      }
    }
    for(let i=0;i<6;i++){
      const x=35+i*105;
      light(b,x,9,89,'#faaf5c5f');
      b.beginPath();b.moveTo(x,6);b.lineTo(x+112,195);b.lineTo(x-50,195);b.closePath();b.fillStyle='#fccea210';b.fill();
      for(let k=-2;k<3;k++){disk(b,x+6*k,8,2.1,'#fffade');light(b,x+6*k,8,12,'#ffdb8b99')}
    }
    b.fillStyle='#211f33';b.fillRect(0,180,600,17);
    line(b,0,181,600,181,'#faca87',1.5);
    const floor=b.createLinearGradient(0,193,0,236);
    floor.addColorStop(0,'#bc7b3f');floor.addColorStop(.18,'#ffcf86');floor.addColorStop(.37,'#8b472a');floor.addColorStop(1,'#412320');
    b.fillStyle=floor;b.fillRect(0,193,600,43);
    for(let i=-7;i<=7;i++)line(b,300+i*47,193,300+i*65,236,'#ffe4b577',.6);
    line(b,0,203,600,203,'#ffffff9e',1.2);line(b,125,213,520,213,'#fcd799');
    b.beginPath();b.ellipse(368,211,78,11,0,0,TAU);b.strokeStyle='#fff8cf';b.stroke();
    b.fillStyle='#090e20';b.fillRect(560,136,19,72);b.fillRect(554,203,32,6);
    for(let y of [55,97])line(b,531,y,570,141,'#071122',7);
    line(b,570,140,570,170,'#e4ac52',1.7);
    b.fillStyle='#94c9ee45';b.fillRect(527,43,9,77);b.strokeStyle='#e4edfa';b.lineWidth=2;b.strokeRect(527,43,9,77);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    return (points,made)=>{
      cancelAnimationFrame(raf);
      if(!points)return;
      const fromX=points===2?175:50,hoop=500,rim=104,delta=hoop-fromX;
      const flight=points===2?.95:1.19,dt=flight/67;
      const sx=(points===2?5.1:7.3),vx=(sx-(made?0:.35))/flight;
      const start=1.96,vy=(3.05-start)/flight+4.905*flight;
      const yscale=31,xscale=delta/sx;
      function sample(t){
        let x=fromX+xscale*vx*t,y=rim+yscale*(3.05-start-vy*t+4.905*t*t);
        if(t>flight){
          let d=t-flight;
          if(made){
            x=hoop+8*(1-Math.exp(-10*d));y=rim+yscale*((9.81*flight-vy)*d+4.905*d*d);
          }else{
            x=fromX+xscale*vx*flight-111*d;y=rim-103*d+yscale*4.905*d*d;
          }
          if(y>191)y=191-(y-191)*.33;
        }
        return [x,y];
      }
      function frame(elapsed){
        const t=Math.min(flight+.48,elapsed),over=Math.max(0,t-flight),pulse=over>0?Math.sin(Math.min(1,over/.35)*Math.PI):0;
        ctx.setTransform(2,0,0,2,0,0);
        ctx.drawImage(backdrop,0,0,600,236);
        // Hand-knit net with a damped pull on a successful basket.
        for(let k=0;k<=8;k++){
          const top=hoop-17+k*4.25;
          const bot=hoop-10+k*2.5+(made?pulse*5:0);
          line(ctx,top,rim,bot,rim+28+(made?pulse*10:0),'#fbf7eba0',1.1);
          if(k>0)line(ctx,top,rim,bot-3,rim+28+(made?pulse*10:0),'#fbf7eba0',.9);
        }
        ctx.beginPath();ctx.ellipse(hoop,rim,18,3,0,0,TAU);ctx.strokeStyle='#f77e33';ctx.lineWidth=3.3;ctx.stroke();
        line(ctx,518,104,530,104,'#ff6730',4);
        for(let i=0;i<=67;i+=2){
          const [x,y]=sample(i*dt);
          disk(ctx,x,y,i*dt<t?2.6:1.5,i*dt<t?'#ffe2a2':'#ffffff6b');
        }
        if(made&&over>0){
          for(let i=0;i<19;i++){
            const x=hoop+Math.cos(i*2.3)*over*(70+i*6),y=rim-33-over*(i%6)*45+over*over*340;
            disk(ctx,x,y,Math.max(.1,2.5-4*over),i%2?'#ffd075':'#fff9e5');
          }
        }
        const [x,y]=sample(t);
        ctx.save();ctx.translate(x,y);ctx.rotate(-t*6);light(ctx,0,0,26,'#ff9d24b4');
        const g=ctx.createRadialGradient(-4,-6,1,0,0,10);
        g.addColorStop(0,'#ffd578');g.addColorStop(.52,'#f89330');g.addColorStop(1,'#9f3512');
        disk(ctx,0,0,10,g);line(ctx,-9,0,9,0,'#4d1510',1.3);line(ctx,0,-9,0,9,'#4d1510',1.3);
        for(let f of [-1,1]){
          ctx.beginPath();ctx.moveTo(-7,f*6);ctx.quadraticCurveTo(0,f*2.7,7,f*6);ctx.stroke();
        }ctx.restore();
        if(t>flight-.06&&made&&t<flight+.12)line(ctx,hoop-17,rim+2,hoop+17,rim+2,'#ff9e53',3);
        ctx.fillStyle='#ffdda5';ctx.font='bold 13px system-ui';ctx.fillText(points+' PT',20,34);
        if(t>=flight){
          ctx.font='bold 24px system-ui';ctx.fillStyle='#fffaf2';
          ctx.fillText(made?'Made it':'Off the rim',20,61);
        }
      }
      if(reduce.matches){frame(flight+.22);return}
      const startAt=performance.now();
      const animate=now=>{
        if(!canvas.isConnected||canvas.hidden)return;
        const t=(now-startAt)/1000;
        frame(t);if(t<flight+.48)raf=requestAnimationFrame(animate);
      };
      frame(0);raf=requestAnimationFrame(animate);
    }
  }
  function mount(root,id){
    let current=0,plays=[],results=[],finished=false;
    root.innerHTML=`<article class="court-main">
    <div class="court-board">
      <div class="court-pane">
       <div class="court-tag">NBA &amp; Basketball &nbsp; / &nbsp; Free game</div>
       <h1>The last shot.</h1>
       <p>Four seconds on the clock. You call the play.</p><div class="nba-jump"><a href="${shortLink}" target="_blank" rel="noopener noreferrer">▶ Curry shot chart · YouTube ↗</a><button type="button" id="open-chart">Chart your shots ↓</button></div>
       <div class="court-score"><div>Home<strong id="home-score"></strong></div><div>4th<span id="clock-sec">04.0</span></div><div>Away<strong id="away-score"></strong></div></div>
      </div>
    </div>
    <div class="court-grid">
      <section class="court-choice">
        <div class="court-stage"><strong id="court-counter"></strong><span id="court-right"></span></div>
        <h2 id="court-scene" tabindex="-1"></h2><p id="court-goal"></p>
        <div class="court-buttons"><button type="button" data-attempt="2"><span>Take the two</span><b id="shot-2"></b></button><button type="button" data-attempt="3"><span>Shoot a three</span><b id="shot-3"></b></button></div>
        <canvas id="court-replay" width="1200" height="472" hidden aria-hidden="true"></canvas>
        <div class="court-reveal" id="court-out" aria-live="polite"><strong id="court-verdict"></strong><p id="court-story"></p><p id="court-math"></p></div>
        <button type="button" class="court-motion" id="watch-shot" hidden>Replay animation ↻</button>
        <div class="court-buttons"><button type="button" id="next-game" hidden>Next game →</button><button type="button" id="try-game" hidden>Replay this shot ↻</button></div>
      </section>
      <section class="court-lab"><div class="court-stage"><strong>Set the odds</strong><button type="button" id="court-default">Reset odds</button></div><p>These are fictional shooting and overtime percentages. Change one and see if your choice changes.</p>
      ${['Two-point accuracy','Three-point accuracy','Overtime win rate'].map((label,i)=>`<label for="court-${i}">${label}<output id="cv-${i}" for="court-${i}"></output></label><input id="court-${i}" type="range" min="0" max="100" step="1">`).join('')}
      <div id="court-comparison" hidden>${[2,3].map(n=>`<div class="chance"><span>Win with a ${n} <strong id="win-${n}"></strong></span><div><b id="bar-${n}"></b></div></div>`).join('')}</div></section>
    </div>
    <section id="court-final" hidden tabindex="-1"><h2>Your four-game report</h2><p id="score-total"></p><div id="review-plays"></div><button type="button" id="restart-games">New series ↻</button></section>
    ${chartSection()}
    <section class="court-source">
      <div><h2>Take it to NBA Stats.</h2><p>Look up a team’s shot percentages or compare players in close games. Enter a percentage above and explain what you would call. A season average can hide differences in shot distance and defense.</p>
      <div><a href="https://www.nba.com/stats/teams/shooting" target="_blank" rel="noreferrer noopener">Team shooting ↗</a><a href="https://www.nba.com/stats/players/clutch-traditional" target="_blank" rel="noreferrer noopener">Clutch stats ↗</a><a href="https://official.nba.com/rule-no-5-scoring-and-timing/" target="_blank" rel="noreferrer noopener">Scoring rules ↗</a></div>
      <small>Independent Aperture exercise. No NBA affiliation or endorsement. No live data feed.</small></div>
      <div><h2>Build a sports analytics project.</h2><p>Write a decision rule, test it over a series and defend a play that missed. Bring the results to a coach.</p><a href="#kits/buzzer-lab">Buzzer Lab · $29 kit preview →</a><a href="#instruction/weekly">Explore weekly coaching →</a></div>
    </section>
    <details class="court-notes"><summary>How this model works</summary><p>Each possession ends at the buzzer. A made shot adds two or three. A lead wins, a tie goes to overtime, and a deficit loses. There are no rebounds, fouls or other possessions. Win probability is the chance of a make times its outcome, plus the chance of a miss times its outcome.</p><p>One simulated shot can miss even when it’s the better choice. Your decision score rewards the highest win probability. Equal choices both count.</p></details>
    </article>`;
    const $=s=>root.querySelector('#'+s),shots=[...root.querySelectorAll('[data-attempt]')];
    const recap=buildReplay($('court-replay'));
    const rates=()=>[0,1,2].map(i=>Number($('court-'+i).value)/100);
    function configure(){
      const g=games[current];for(let i=0;i<3;i++)$('court-'+i).value=String(g[i+5]);update();
    }
    function update(){
      const g=games[current],[a,b,c]=rates();
      [a,b,c].forEach((v,i)=>$('cv-'+i).textContent=pct(v));
      [a,b].forEach((v,i)=>$('shot-'+(i+2)).textContent=pct(v)+' to make');
      $('court-counter').textContent=g[0]+' of 4';
      $('court-right').textContent=results.filter(Boolean).length+' of '+results.length+' best calls';
      $('court-scene').textContent=g[1];$('court-goal').textContent=g[2];
      $('home-score').textContent=g[3];$('away-score').textContent=g[4];$('clock-sec').textContent='04.0';
      $('court-comparison').hidden=$('next-game').hidden=$('try-game').hidden=true;
      $('court-replay').hidden=$('watch-shot').hidden=true;recap(0);
      $('court-verdict').textContent='If the score is tied, your chance in overtime is '+pct(c)+'.';
      $('court-story').textContent='Pick a play to see your odds. Only your first call counts.';$('court-math').textContent='';
      $('court-out').removeAttribute('data-good');shots.forEach(b=>b.setAttribute('aria-pressed','false'));
    }
    function comparison(win2,win3){
      $('court-comparison').hidden=false;
      [win2,win3].forEach((w,i)=>{$('win-'+(i+2)).textContent=pct(w);$('bar-'+(i+2)).style.width=pct(w)});
    }
    function shoot(n){
      if(finished)return;
      const g=games[current],margin=g[3]-g[4],[a,b,c]=rates();
      const win2=probability(a,margin,2,c),win3=probability(b,margin,3,c);
      const best=Math.abs(win2-win3)<1e-9?0:win2>win3?2:3;
      const better=best===0||best===n;
      const score=g[3]+(Math.random()<(n===2?a:b)?n:0);
      const end=score===g[4]?(Math.random()<c?'overtime win':'overtime loss'):score>g[4]?'win':'loss';
      $('court-replay').hidden=false;
      $('watch-shot').hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('watch-shot').onclick=()=>recap(n,score>g[3]);
      recap(n,score>g[3]);
      $('home-score').textContent=score;$('clock-sec').textContent='00.0';
      shots.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.attempt===n)));
      $('court-verdict').textContent=best===0?'Both plays are equally strong.':better?'Best call.':'The '+(best===2?'two':'three')+' had better odds.';
      $('court-story').textContent='Simulated shot · '+(score>g[3]?'Made it':'Missed')+' · '+end+'.';
      $('court-out').dataset.good=String(better);
      $('court-math').textContent=margin===-2?'A two only ties. '+pct(a)+' × '+pct(c)+' = '+pct(win2)+' to win, versus '+pct(win3)+' for a three.':margin===-1?'Either make wins. Compare '+pct(win2)+' for two with '+pct(win3)+' for three.':'A miss still leaves overtime. The win chances are '+pct(win2)+' for two and '+pct(win3)+' for three.';
      $('court-comparison').hidden=$('next-game').hidden=$('try-game').hidden=false;
      comparison(win2,win3);
      $('next-game').textContent=current===games.length-1?'See results →':'Next game →';
      if(results.length===current){
        results.push(better);plays.push(g[0]+' · Chose '+n+' · '+pct(n===2?win2:win3)+' win probability · '+(better?'Best call':'Better play available'));
      }
      $('court-right').textContent=results.filter(Boolean).length+' of '+results.length+' best calls';
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('home-score').animate([{transform:'scale(.92)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:410});
    }
    shots.forEach(b=>b.onclick=()=>shoot(+b.dataset.attempt));
    [0,1,2].forEach(i=>$('court-'+i).oninput=()=>{
      update();const g=games[current],[a,b,c]=rates(),m=g[3]-g[4];
      comparison(probability(a,m,2,c),probability(b,m,3,c));
      $('court-story').textContent=results.length>current?'Test another play. Your first call is saved.':'Choose the play with the better odds.';
      if(results.length>current)$('next-game').hidden=false;
    });
    $('court-default').onclick=configure;
    $('try-game').onclick=()=>{update();shots[0].focus()};
    $('next-game').onclick=()=>{
      if(current+1<games.length){current++;configure();$('court-scene').focus();return}
      finished=true;$('court-final').hidden=false;root.querySelector('.court-grid').hidden=true;
      $('score-total').textContent=results.filter(Boolean).length+' of 4 best calls. Only your first decision in each game counts.';
      $('review-plays').replaceChildren(...plays.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));$('court-final').focus();
    };
    $('restart-games').onclick=()=>{current=0;finished=false;results=[];plays=[];$('court-final').hidden=true;root.querySelector('.court-grid').hidden=false;configure();$('court-scene').focus()};
    configure();
    setupChart($,(a,b)=>{
      if(finished)$('restart-games').click();
      $('court-0').value=a;$('court-1').value=b;
      $('court-1').dispatchEvent(new Event('input'));$('court-scene').focus();
      $('court-story').textContent='Using your practice rates. '+(results.length>current?'Your first call still counts.':'Which play gives your team a better chance?');
      $('court-scene').scrollIntoView({block:'center'});
    });
    const showChart=()=>{if($('chart-heading')?.isConnected){$('chart-heading').focus({preventScroll:true});root.querySelector('.shot-work').scrollIntoView({block:'start'})}};
    $('open-chart').onclick=showChart;
    if(id==='chart')requestAnimationFrame(showChart);
    if(id==='two'||id==='three'){shoot(id==='two'?2:3);$('court-scene').focus()}
  }
  return {mount,banner,probability,pointsAt};
})();

;
'use strict';
// One route per intent. Prices describe the destination, never a subscription or a bundled licence.
const discovery=(()=>{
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
    return `<img src="${art}-small.webp" srcset="${art}-small.webp 780w, ${big} ${art==='orbital-dawn'?1448:1672}w" sizes="(max-width: 720px) 90vw, (min-width: 1640px) 30vw, 470px" width="780" height="439" loading="lazy" alt="${alt}" ${opts}>`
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

;
'use strict';
// Public program proposals use synthetic briefs. Contacts go only through the established adult form.
const aperturePartners=(()=>{
 const pilots={
   industry:{title:'Companies',label:'Product engineering',name:'When is a device safe to launch?',ask:'A seat sensor drops offline during a library pilot. Can a visitor still trust the count?',
     role:'Bring a non-confidential reliability problem and a technical reviewer. Agree on one test the project must pass.',
     do:'Create a simulated outage. Replace stale counts with an unknown state and record how the display recovers.',
     proof:'A working demonstration, a failure log and an explanation of one design trade-off.',
     success:'Disconnect the sensor. The display must stop showing the old count. Reconnect and confirm a fresh reading.',
     next:'#portfolio',link:'See the sample portfolio'},
   colleges:{title:'Colleges',label:'Campus accessibility',name:'Can everyone reach the next class?',ask:'A walkway closes before a lab session. A student needs an accessible route that still arrives on time.',
     role:'Define an accessibility constraint with a program lead. Use fictional buildings and review the revised plan.',
     do:'Map the campus, close a path, add a required stop and compare the fastest route with a step-free route.',
     proof:'A route visual, test cases, a change log and a short presentation for a review panel.',
     success:'The route meets all constraints or the project reports that no route fits. It never silently drops the access requirement.',
     next:'#project/7',link:'Open the route example'},
   schools:{title:'Schools',label:'Classroom robotics',name:'Can a delivery robot recover?',ask:'A package needs to reach its destination after the shortest corridor closes. Which change helps most?',
     role:'Choose the learning objective and time available. Ask an educator to review the demonstration and the student’s explanation.',
     do:'Program a route, test a detour, adjust one setting and review ten simulated deliveries, including failed runs.',
     proof:'A replay, a trial table and an explanation of the change that made a difference.',
     success:'At least nine of ten simulated runs finish in 30 seconds. Show every result, including failures.',
     next:'#terrain',link:'Explore the rover simulation'}
 };
 function banner(){
   return `<section class="partner-spot" aria-labelledby="partner-spot-heading"><div><span>Education &amp; industry partnerships</span><h2 id="partner-spot-heading">Sponsor ten students.</h2></div>
   <p>Fund six live hours and ten project reviews for $1,490. See the proposed group outcomes and cost per student.</p><a href="/sponsor">View sponsor proposal <span aria-hidden="true">↗</span></a></section>`;
 }
 function mount(root){
   const contact=(apertureRoutes.clean?'/contact':'contact.html')+'?topic=business';
   root.innerHTML=`<article class="partnership-page">
    <section class="partner-lede"><div><div class="sch-tag">Education &amp; industry</div>
     <h1>Project partnerships</h1>
     <p>Bring one real problem from your company, college or school. Together we’ll set a test, give learners a chance to solve it and review a working demonstration.</p>
     <a href="${contact}" class="partner-primary">Discuss a partnership ↗</a>
     <small>Adults can request a private reply about business projects.</small>
     <p><a href="/sponsor"><b>Sponsor 10 students · $1,490 proposal →</b></a></p></div>
     <figure><img src="working-team.webp" width="704" height="396" alt="Illustration of professionals reviewing a prototype"><figcaption>Illustrative workshop image generated with AI</figcaption></figure>
    </section>
    <section class="uspa-partner" aria-labelledby="uspa-heading">
      <div><span>Education partner</span><h2 id="uspa-heading">US Performance Academy (USPA)</h2>
      <p>How would you fit a build around training and travel? Try the Aperture project planner. Move a test day and see which milestones need to change.</p></div>
      <div><a href="/project-planner">Try the planner →</a><a href="https://gouspa.org/" target="_blank" rel="noopener noreferrer">Visit USPA ↗</a></div>
    </section>
    <section class="pilot-box" aria-labelledby="pilot-picker">
      <div class="pilot-head"><h2 id="pilot-picker">Choose a pilot to explore</h2>
       <div class="pilot-tabs" role="group" aria-label="Organization type">${Object.entries(pilots).map(([key,v])=>`<button data-sector="${key}" type="button" aria-pressed="${key==='industry'}">${v.title}</button>`).join('')}</div></div>
      <p>These are proposals. Each example uses fictional data and makes no claim of a named sponsor, admission or hire.</p>
      <div id="pilot-brief" aria-live="polite" aria-atomic="true"></div>
      <div class="pilot-export"><button type="button" class="partner-primary" id="pilot-download">Download project brief ↓</button><a id="pilot-example"></a></div>
    </section>
    <section class="partner-road horizon"><h2>What inspires our next projects</h2><p>These public examples inspire our ideas. They do not represent announced Aperture partnerships or endorsements.</p>
      <div><article><small>Civic technology</small><h3>Congressional App Challenge</h3><p>Build an app that tackles a local need. Demonstrate it to a reviewer and explain what changed after feedback.</p><a href="https://www.congressionalappchallenge.us/" target="_blank" rel="noopener noreferrer">Explore the challenge ↗</a></article>
      <article><small>Sports analytics</small><h3>NBA Stats</h3><p>Use simulated shots to test a basketball strategy. Compare percentages and explain when a small sample can fool you.</p><a href="#basketball">Play The Last Shot →</a> <a href="https://www.nba.com/stats/" target="_blank" rel="noopener noreferrer">Explore NBA Stats ↗</a></article></div>
    </section>
    <section class="partner-road"><h2>Where Aperture is heading</h2>
     <div><article><small>Available now</small><h3>Build and document</h3><p>Use a free lab, create a portfolio or book a coaching session to explain a project in an interview.</p><a href="#pathways">Application examples →</a></article>
      <article><small>In preview</small><h3>Independent project kits</h3><p>Explore original robotics, sports and game projects. Four digital kits are in preview while we verify sales tax.</p><a href="#kits">See the collection →</a></article>
      <article><small>Seeking collaborators</small><h3>Live project reviews</h3><p>We want to bring educators and professionals into project reviews. Propose a brief or volunteer to assess a demonstration.</p><a href="${contact}">Request a conversation ↗</a></article>
     </div>
    </section>
    </article>`;
   const q=s=>root.querySelector(s);
   function show(key){
    const v=pilots[key];
    root.querySelectorAll('[data-sector]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sector===key)));
    const parts=[['Partner contribution',v.role],['Learner challenge',v.do],['What to present',v.proof],['Acceptance test',v.success]];
    q('#pilot-brief').innerHTML=`<div class="pilot-theme"><div class="sch-tag">Example · ${v.label}</div><h3>${v.name}</h3><p>${v.ask}</p></div>
     <div class="pilot-details">${parts.map(([title,body],i)=>`<div><b><span>0${i+1}</span> ${title}</b><p>${body}</p></div>`).join('')}</div>`;
    q('#pilot-example').href=v.next;q('#pilot-example').textContent=v.link+' →';
    q('#pilot-download').onclick=()=>supplyShop.exportFile('aperture-'+key+'-project-brief.txt',
     ['Aperture School of Technology','Proposed pilot · '+v.title+' · '+v.label,'Illustrative project only. No sponsorship, admission or placement is implied.',v.name,v.ask,...parts.map(a=>a.join('\n')),
      'Planning questions','Who can review the work? Which data can be made public? What constraint could change? Who approves the final demonstration?',
      'Use synthetic or approved public data. Leave private information out of the demonstration.','Contact an adult coordinator via the private support form.','https://aperture-technology-group.pages.dev/contact?topic=business'].join('\n\n'));
   }
   root.querySelectorAll('[data-sector]').forEach(b=>b.onclick=()=>show(b.dataset.sector));show('industry');
 }
 const offers={
  teams:{name:'Team workshops',for:'Companies & schools',headline:'Can your team teach a game to play fair?',image:'professionals',alt:'Professionals working through a project together',reel:'team',topic:'business',cta:'Plan a workshop',
   intro:'Build a scoring rule together, test what happens when two players tie, then show the result to the people who will use it.',
   steps:[['Bring a challenge','Choose a public or fictional scenario. We’ll agree on a decision the team can test.'],['Build the first version','Take turns leading design, testing and review. Try an AI-assisted prototype or work with a starter example.'],['Make a release decision','Demonstrate the rule, show a failed test and explain which change made it fair.']],
   result:'A working prototype, a test record and a decision brief.',example:'Try the team planning tool',href:'#enterprise',
   ask:'Start with your email. We’ll follow up about the group size, preferred week and skill you want to practice.'},
  clinics:{name:'Portfolio & interview clinics',for:'Applicants & cohorts',headline:'Bring the project. Practice the hard question.',image:'applicants',alt:'A project review with an applicant',reel:'portfolio',topic:'coaching',cta:'Request a clinic',
   intro:'In a small group, turn a project you already built into a portfolio example and a clear answer about your own contribution.',
   steps:[['Choose a decision','Bring a project you can discuss publicly. Pick one trade-off you made.'],['Compare the evidence','Show a screenshot, result or test. Explain what your teammates did and which part you owned.'],['Rehearse the follow-up','Take a question from the group and revise the answer with your coach.']],
   result:'A revised portfolio section, a résumé bullet and an answer you’ve rehearsed.',example:'See a sample portfolio',href:'#portfolio',
   ask:'Request a reply to discuss your group size and application goals.'},
  weekly:{name:'Weekly coding & robotics',for:'Families & individuals',headline:'Build a little more each week.',image:'learners',alt:'Young learners working on a robot',reel:'code',topic:'coding',cta:'Ask about weekly coaching',
   intro:'Set a pace with your coach and build an original game or robot. Start in the browser, then add code or hardware as the project grows.',
   steps:[['Pick a project','Choose a game rule, flight path or robot route. Agree on the first milestone.'],['Test one change each week','Try a new idea, measure the result and keep a record of what broke.'],['Show your work','Replay the project for someone else, explain a change and agree on the next goal.']],
   result:'A working project, a test log and a plan for your next build.',example:'Play Orbit Signals',href:'/orbit-play',
   ask:'An adult can request a reply to discuss the project, experience level and preferred days. No student name is needed.'}
 };
 function offerLinks(){
   return `<nav class="live-options" aria-label="Guided programs">${Object.entries(offers).map(([key,o])=>`<a href="#instruction/${key}"><div><small>${o.for}</small><strong>${o.name}</strong></div><span aria-hidden="true">↗</span></a>`).join('')}</nav>`;
 }
 function programs(root,key){
   const id=Object.hasOwn(offers,key)?key:'teams',o=offers[id];
   const contact=(apertureRoutes.clean?'/contact':'contact.html')+'?topic='+o.topic;
   root.innerHTML=`<article class="partnership-page coached">
     <nav class="pilot-tabs program-tabs" aria-label="Choose a program">${Object.entries(offers).map(([k,v])=>`<a href="#instruction/${k}" ${k===id?'aria-current="page"':''}>${v.name}</a>`).join('')}</nav>
     <section class="partner-lede"><div><div class="sch-tag">${o.for} &nbsp; / &nbsp; ${o.name}</div>
        <h1>${o.headline}</h1><p>${o.intro}</p>
        <a class="partner-primary" href="${contact}">${o.cta} ↗</a>
        <small>Custom quote · Adult inquiries only · No payment or reservation</small></div>
        <figure><img src="${o.image}.webp" width="768" height="432" alt="${o.alt}"><figcaption>Illustrative scene</figcaption></figure></section>
     <section class="partner-road"><h2>How it works</h2><div>${o.steps.map(([title,body],i)=>`<article><small>0${i+1}</small><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></section>
     <section class="guided-result"><div><h2>What you’ll leave with</h2><p>${o.result}</p><a href="${o.href}">${o.example} →</a></div>${quickFilm.tile(o.reel,true)}</section>
     <section class="partner-spot"><div><span>Private adult inquiry</span><h2>Request dates and pricing</h2></div><p>${o.ask} We’ll confirm the plan and price before you commit.</p><a href="${contact}">${o.cta} ↗</a></section>
     <div class="alt-instruction"><a href="#partnerships">Explore partnerships →</a><a href="#pricing">Compare one-to-one sessions →</a></div>
   </article>`;
 }
 return {banner,mount,offerLinks,programs};
})();

;
'use strict';
// This view contains a film prop. None of the paid kit code is sent to the browser.
const orbitalShow=(()=>{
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
    cover.src=item.art+'-small.webp';cover.alt=item.alt;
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
     still.hidden=false;still.removeAttribute('srcset');still.src=['scene-1.jpg','scene-2.jpg','relay.webp'][n];status.textContent=['Signal lost','Panels unfolding','Cities reconnecting'][n];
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
      if(!graph){still.src='relay.webp';still.hidden=false}
    }
    if(graph){rotate.hidden=!active;help.textContent=active?'Drag to rotate':'Move through time';draw();return}
    if(loading)return;
    loading=true;help.textContent='Loading 3D…';
    try{
      const px=Math.max(960,Math.min(3840,Math.round(media.getBoundingClientRect().width*(window.devicePixelRatio||1))));
      canvas.width=px;canvas.height=Math.round(px*9/16);
      const im=new Image();im.src=px>1350?'earth-night-4k.webp':'earth-night.jpg';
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

;
'use strict';
const quickFilm=(()=>{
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

;
'use strict';
// Injected with the exact projects that are supplied to the lab publisher.
const engineeringShow=(()=>{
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

'use strict';
// The homepage shows only the eight affiliations supplied by Aperture.
const frontPage = (() => {
  function row(type,title,chosen){
    const cards=chosen.map(([key,short])=>{
      const [name]=directorySources[type].find(row=>row[1]===key);
      return `<a class="target target-${key}" href="/pathway-${key}" aria-label="${name} · Open project"><img src="logos/${brandMarks[key][0]}" width="38" height="38" loading="lazy" alt=""><span>${short||name}</span></a>`;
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

;
// One route model, shown from above, in 3D and over project time.
function campusIntro(){
 return `<section class="home-intro" id="campus">
 <div class="welcome"><div class="kicker">Interactive project &nbsp; / &nbsp; 01</div>
 <h2>What if the fastest route closes?</h2>
 <p>Close a path and watch the route change. Switch to 3D to rotate the map, or use 4D to see how the delay affects review day.</p>
 <div class="welcome-links"><a class="button" href="#studio/route">Run the full project <span aria-hidden="true">↗</span></a><a href="#project/7">See the Python code →</a></div>
 </div>
 <div class="campus-lab" aria-label="Interactive campus demonstration">
 <div class="lab-toolbar"><strong>Campus Pathfinder</strong><div role="group" aria-label="Campus view" class="view-options">
 <button data-perspective="2" aria-pressed="false" title="Overhead map">2D</button><button data-perspective="3" aria-pressed="false" title="Rotate the model">3D</button><button data-perspective="4" aria-pressed="true" title="Model over time">4D</button></div></div>
 <div class="campus-picture"><canvas id="campus-model" width="1500" height="780" role="img" aria-label="Illustrated map of a fictional campus" aria-describedby="campus-note"></canvas><button id="rotate-campus" aria-label="Rotate campus by 90 degrees" title="Rotate campus">↻</button></div>
 <div class="campus-timeline"><label for="campus-day">Day <output id="today-label">2</output> of 4</label><input type="range" id="campus-day" value="2" min="1" max="4" step="1"><span id="campus-phase"></span></div>
 <div class="lab-foot"><div role="status"><strong id="walk-time"></strong><small id="campus-note"></small></div><button id="campus-toggle">Close a path</button></div>
 <a id="all-paths" href="#project/7">Explore all 14 paths →</a>
 </div></section>
 `;
}
function mountCampus(){
 const el=id=>document.getElementById(id);
 if(!el('campus-model'))return;
 let mode=4, quarter=0,closure=false;
 const day=el('campus-day'),toggle=el('campus-toggle');
 function paint(){
   const n=Number(day.value), shut=closure && n>=2;
   const walk=window.campusRoute(shut);
   const review=planWork([{key:'Plan',depends:[]},{key:'Check',depends:['Plan'],days:shut?2:1},{key:'Review',depends:['Check']}]).at(-1).end;
   el('today-label').textContent=n;
   el('campus-phase').textContent=(shut?['Plan','Detour','Retest','Review']:['Plan','Test','Review','Handoff'])[n-1];
   el('walk-time').textContent=walk.time+' min walk · Review day '+review;
   el('campus-note').textContent=walk.route.join(' → ')+(shut?' · +1 test day':'');
   day.setAttribute('aria-valuetext','Day '+n+' · '+el('campus-phase').textContent);
   toggle.textContent=shut?'Reopen path':'Close a path';
   toggle.title='Library to Quad';
   el('campus-model').setAttribute('aria-label',(mode===2?'Top view':mode===3?'Campus model':'Campus on day '+n)+'. '+(shut?'Library to Quad closed. ':'All paths open. ')+walk.route.join(' to '));
   document.querySelectorAll('[data-perspective]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.perspective===mode)));
   day.parentElement.hidden=mode!==4;
   drawCampus(el('campus-model'),mode,quarter,shut,n);
 }
 document.querySelectorAll('[data-perspective]').forEach(b=>b.onclick=()=>{mode=Number(b.dataset.perspective);paint()});
 day.oninput=paint;
 toggle.onclick=()=>{if(Number(day.value)===1){day.value=2;closure=true}else closure=!closure;paint()};
 el('all-paths').onclick=e=>{if(!e.metaKey&&!e.ctrlKey)window.previewClosed=closure&&Number(day.value)>=2};
 el('rotate-campus').onclick=()=>{quarter=(quarter+1)%4;paint()};
 paint();
}

// Orthographic view with depth-sorted objects. No animation loop or external assets.
function drawCampus(canvas,mode,turn,shut,n){
 const c=canvas.getContext('2d');if(!c)return;
 const flat=mode===2,angle=turn*Math.PI/2+(flat?0:Math.PI/4);
 const ca=Math.cos(angle),sa=Math.sin(angle);
 const depth=(x,y)=>x*sa+y*ca;
 const P=(x,y,z=0)=>[375+(x*ca-y*sa)*(flat?59:51),211+depth(x,y)*(flat?35:24)-z*(flat?0:47)];
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,750,390);c.lineJoin='round';c.lineCap='round';
 const poly=(pts,col,line,w=1)=>{
  c.beginPath();pts.forEach((v,i)=>c[i?'lineTo':'moveTo'](...P(...v)));
  if(col){c.closePath();c.fillStyle=col;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 };
 function plane(x,y,w,d,z,fill){poly([[x-w,y-d,z],[x+w,y-d,z],[x+w,y+d,z],[x-w,y+d,z]],fill)}
 function dot(pt,w,h,color){c.beginPath();c.ellipse(...pt,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function block(x,y,w,d,z,h,palette,windows=0){
   const [top,dark,light]=palette;
   if(!flat)for(const axis of [0,1]){
     const side=axis?Math.sign(ca):Math.sign(sa);
     const width=axis?w:d;
     const at=(u,l)=>axis?[x+u,y+side*d,l]:[x+side*w,y+u,l];
     const edge=[at(-width,z),at(width,z),at(width,z+h),at(-width,z+h)];
     poly(edge,axis?dark:light);
     for(let i=0;i<windows;i++)for(let j=0;j<2;j++){
       const u=-width+(i+.5)*width*2/windows, v=z+h*(.12+.46*j), a=width*.46/windows;
       poly([at(u-a,v),at(u+a,v),at(u+a,v+.24*h),at(u-a,v+.24*h)],j?'#346466':'#487378');
       poly([at(u-a,v),at(u+a,v)],null,'#fff4d2',1.2);
     }
   }
   plane(x,y,w,d,z+h,top)
 }
 const green=shut?'#c3d4a5':'#c7dca5';
 dot([380,236],285,125,'#214b3811');
 block(0,0,4.47,4.47,-.32,.3,[green,'#79946c','#a6b58a']);
 plane(0,0,4.36,4.36,0,green);
 const stops={Library:[-3,3],Quad:[-3,-3],Union:[3,-3],Lab:[3,3]};
 const roads=[['Library','Quad'],['Quad','Union'],['Library','Lab'],['Lab','Union']];
 for(const [a,b] of roads)poly([stops[a],stops[b]],null,'#fbf2d5',20);
 for(const x of [-1.25,1.25]){plane(x,0,.09,3,0,'#f9f1da');plane(0,x,3,.09,0,'#f9f1da')}
 for(let i=-2;i<=2;i++)plane(-2.18+i*.14,-.16,.05,.91,0,'#a4c788');
 dot(P(1.96,-.04),27,16,'#eef5cd');dot(P(1.96,-.04),24,13,'#70bac1');
 poly([[1.7,0],[1.94,-.07],[2.19,.05]],null,'#c1ebe3',2);
 const route=shut?'#af532b':'#106856';
 for(const [i,[a,b]] of roads.entries()){
   if((i<2)!==shut){poly([stops[a],stops[b]],null,route,10);c.setLineDash([3,11]);poly([stops[a],stops[b]],null,'#e9f5be',2);c.setLineDash([])}
 }
 const objects=[];
 function building(x,y,w,d,h,roof,trim,kind){
   objects.push({x,y,draw(){
    plane(x+.06,y+.11,w+.14,d+.17,0,'#51755c42');
    block(x,y,w+.04,d+.04,0,.12,['#e9d9bb','#bead93','#d5be99']);
    block(x,y,w,d,.12,h,['#ecd9b8','#d3ac79','#fff3cc'],4);
    block(x,y,w+.05,d+.05,h+.12,.115,[roof,trim,trim]);
    if(kind==='tower'){
      block(x,y,.31,.31,h+.23,.4,['#dfb06e','#c78a5d','#f5d495'],2);
      block(x,y,.35,.35,h+.63,.09,['#3b735e','#163e34','#1a4937']);
      poly([[x,y,h+.72],[x,y,h+1.14]],null,'#234a40',2);
      if(!flat){const [px,py]=P(x,y,h+1.14);c.fillStyle='#d65c34';c.fillRect(px,py,16,9)}
    }else{
      plane(x,y,w*.76,d*.72,h+.237,trim);
      for(const u of [-.4,.36])block(x+u*w,y,w*.21,d*.4,h+.24,.11,['#e7ebdb','#a2b4aa','#bac8b9'])
    }
   }})
 }
 building(-2.02,1.97,.69,.63,.86,'#bc6846','#944526');
 building(-.28,-.12,.8,.77,.94,'#317560','#20503d','tower');
 building(1.89,-1.98,.76,.64,.82,'#d78555','#ae502e');
 building(1.96,1.98,.72,.52,.54,'#448192','#205560');
 building(-1.98,-2,.47,.46,.39,'#809f74','#5a804f');
 const trees=[[-3.75,-2.3],[-3.79,1.34],[-3.84,.75],[3.74,-.5],[3.82,-2.4],[3.71,2.16],[.85,3.8],[-1.45,3.8],[-.85,3.75],[-2.7,-3.77],[.66,-3.74],[1.25,-3.76],[-.32,1.94],[.33,1.91],[.5,-2.11],[-.49,-2.24],[-1.93,-.73],[1.99,.68]];
 trees.forEach(([x,y],i)=>objects.push({x,y,draw(){
  const r=9+(i*17%6),pt=P(x,y,.36);
  dot(P(x+.08,y+.09),r+1,6,'#26583f47');
  if(!flat)poly([[x,y,0],[x,y,.37]],null,'#715239',4);
  dot(pt,r,r*1.18,['#387854','#508858','#3c7350','#759145'][i%4]);
  dot([pt[0]-3,pt[1]-4],r*.78,r*.82,['#619b5e','#72a659','#5b9b68','#91ae4b'][i%4])
 }}));
 for(const obj of objects.sort((a,b)=>depth(a.x,a.y)-depth(b.x,b.y)))obj.draw();
 if(shut){
   const [x,y]=P(-3,0);dot([x,y],17,17,'#fffaf0');dot([x,y],14,14,'#bb422e');c.fillStyle='white';c.fillRect(x-8,y-2,16,4);
 }
 for(const [name,pt] of Object.entries(stops)){
   const [x,y]=P(...pt),isActive=['Library','Union',shut?'Lab':'Quad'].includes(name);
   dot([x,y],11,11,'white');dot([x,y],7,7,isActive?route:'#8c9d84');
   c.font='bold 24px system-ui';const w=c.measureText(name).width+24;
   const labelX=flat?x+(x<375?-76:76):(Math.abs(x-375)>100?x+(x<375?-60:60):x);
   const labelY=flat?y-36:(Math.abs(x-375)>100?y-41:y+(y>211?37:-37));
   const top=Math.max(21,Math.min(367,labelY));
   c.beginPath();c.roundRect(labelX-w/2,top-19,w,38,11);
   c.fillStyle=isActive?'#133f35':'#fffef1';c.fill();c.fillStyle=isActive?'white':'#405441';c.textAlign='center';c.textBaseline='middle';c.fillText(name,labelX,top)
 }
 if(mode===4){
  const stop=shut?'Lab':'Quad',pos=[stops.Library,stops[stop],shut?stops.Lab:stops.Union,stops.Union][n-1];
  const [x,y]=P(...pos);c.beginPath();c.arc(x,y,15,0,Math.PI*2);c.strokeStyle='#eea222';c.lineWidth=5;c.stroke()
 }
}

;
// Static preview. Only catalog keys and equipment checkboxes are saved in this tab.
const purchaseList = (() => {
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
      <img alt="" width="116" height="106" src="images/${img}.jpg">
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

;
'use strict';
(() => {
  const zone = 'America/Los_Angeles';
  const leadTime = 24 * 60 * 60 * 1000;
  const rates = {60:250, 90:300};
  // Static previews use sibling files. Deployed clean routes keep their original paths.
  if (location.pathname.endsWith('.html')) {
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      const target = link.getAttribute('href').slice(1).split('#')[0] || 'index';
      link.setAttribute('href', './'+target+'.html'+link.hash);
    }
  }
  const byId = id => document.getElementById(id);
  const launch = () => window.BUILDFOLIO_LAUNCH || {};
  const local = options => new Intl.DateTimeFormat('en-US',{timeZone:zone,...options});
  const calendar = local({year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',
    hour:'2-digit',hourCycle:'h23',minute:'2-digit',second:'2-digit'});
  const dayLabel = local({weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const timeLabel = local({hour:'numeric',minute:'2-digit'});
  const exactTimeLabel = local({hour:'numeric',minute:'2-digit',second:'2-digit'});
  const clock = ms => (ms % 60000 ? exactTimeLabel : timeLabel).format(ms);
  function pacific(ms) {
    const v=Object.fromEntries(calendar.formatToParts(ms).map(x=>[x.type,x.value]));
    return {date:[v.year,v.month,v.day].join('-'),day:v.weekday,
      second:Number(v.hour)*3600+Number(v.minute)*60+Number(v.second)};
  }
  function parseStart(raw) {
    // An explicit offset prevents the visitor's local timezone from changing an appointment.
    if(typeof raw!=='string')return NaN;
    const iso=/^(\d{4})-(\d\d)-(\d\d)T([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.0+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/.exec(raw);
    if(!iso)return NaN;
    const [year,month,day]=iso.slice(1,4).map(Number);
    if(month<1 || month>12 || day<1 || day>new Date(Date.UTC(year,month,0)).getUTCDate())return NaN;
    return Date.parse(raw);
  }
  function scheduled(entry) {
    if(!entry || typeof entry!=='object')return null;
    const {id,start,minutes}=entry;
    if(!((typeof id==='string' && id.trim() && id===id.trim()) || Number.isSafeInteger(id)))return null;
    if(minutes!==60 && minutes!==90)return null;
    const from=parseStart(start);
    if(!Number.isFinite(from))return null;
    const to=from+minutes*60000, first=pacific(from), last=pacific(to);
    const saturday=first.day==='Sat' && first.date>='2026-12-19';
    const weekday=['Mon','Tue','Wed','Thu','Fri'].includes(first.day) && first.date>='2026-12-21';
    if((!saturday && !weekday) || first.date!==last.date)return null;
    if(first.second<(saturday?9:16)*3600 || last.second>(saturday?13:19)*3600)return null;
    return {id:String(id),from,to,minutes,date:first.date};
  }
  function available(now) {
    const entries=launch().slots;
    if(!Array.isArray(entries))return [];
    // Payment destinations are resolved only by the consent-gated checkout API.
    const ids=new Set(), repeated=new Set();
    for(const item of entries){
      if(!item || typeof item!=='object')continue;
      const id=String(item.id);
      if(ids.has(id))repeated.add(id);
      ids.add(id);
    }
    // Compare both durations together. Flag both sides of any overlap, including nested intervals.
    const candidates=entries.map(scheduled).filter(Boolean).filter(s=>s.to>now).sort((a,b)=>a.from-b.from);
    let previousEnd=0;
    return candidates.filter((s,i)=>{
      const overlap=s.from<previousEnd || s.to>candidates[i+1]?.from;
      previousEnd=Math.max(previousEnd,s.to);
      return !overlap && !repeated.has(s.id) && s.from>=now+leadTime;
    });
  }
  // Both pages use the same calendar rules. The catalog never receives Stripe URLs.
  if(!byId('slot-list')){
    window.apertureTimes=()=>available(Date.now()).map(({id,from,minutes})=>({id,from,minutes}));
    return;
  }
  // A calendar link may identify a published time, never its price or payment destination.
  const params=new URLSearchParams(location.search);
  const single=key=>params.getAll(key).length===1?params.get(key):null;
  const duration=single('minutes'), focus=single('focus');
  const validFocus=!params.has('focus')||focus==='college'||focus==='internship'||focus==='career';
  const requested=params.has('slot')||params.has('start');
  const slotId=single('slot'), start=single('start');
  // Existing catalog links have just minutes and slot. Calendar links also pin the start in epoch ms.
  const initial=slotId && validFocus && (duration==='60'||duration==='90')
    ? available(Date.now()).find(s=>s.id===slotId && s.minutes===Number(duration) &&
        (!params.has('start')||start===String(s.from)))||null
    : null;
  let minutes=duration==='90'?90:60;
  function setSelection(address,slot){
    address.searchParams.set('minutes',String(minutes));
    if(slot){
      address.searchParams.set('slot',slot.id);
      address.searchParams.set('start',String(slot.from));
    }else{
      address.searchParams.delete('slot');
      address.searchParams.delete('start');
    }
    if(validFocus&&focus)address.searchParams.set('focus',focus);
    else address.searchParams.delete('focus');
  }
  if(location.hostname.endsWith('.aperture-technology-group.pages.dev')){
    const link=document.createElement('a');
    const address=new URL('https://aperture-technology-group.pages.dev/book');
    setSelection(address,initial);
    link.href=address.href;
    link.textContent=initial?'Review this time on the live site →':'Choose a time on the live site →';
    link.className='official-form';
    const box=document.querySelector('.layout');
    box.replaceChildren(link);
    document.querySelector('h1').textContent='Booking preview';
    return;
  }
  const college=focus==='college',career=focus==='career';
  if(career){
    document.title='First-job coaching · Aperture School of Technology';
    document.querySelector('h1').textContent='Book first-job coaching';
    document.querySelector('.introduction>div:first-child p').textContent='Recent graduate? Use a class project, capstone or independent build to show how your skills fit a first job.';
    document.querySelector('.prep p').textContent='One project, an entry-level job posting and a draft résumé if you have one.';
    document.querySelector('.sessions .session-name').textContent='First-job application strategy';
    document.querySelector('.sessions .deliverable').textContent='Tailor a résumé bullet to the role, outline a portfolio project and practice an interview answer.';
    document.querySelector('.sessions label:nth-child(2) .session-name').textContent='First-job interview intensive';
    document.querySelector('#summary .explain').prepend('Tell your coach which entry-level role you’re targeting. ');
    byId('outcome-faq').querySelector('summary').textContent='Does coaching guarantee a job?';
    byId('outcome-faq').querySelector('p').textContent='No. You keep the materials you prepare. Employers decide whom to interview and hire.';
  }
  if(focus==='internship')document.querySelector('h1').textContent='Book internship coaching';
  if(college){
    const put=(s,v)=>{const n=document.querySelector(s);if(n)n.textContent=v};
    put('h1','Book college coaching');
    put('.introduction>div:first-child p','Turn a project into a college application story. Bring the program you’re considering and what you made.');
    put('.prep p','One project, a program description and an activities list if you have one.');
    put('.sessions .session-name','College application strategy');
    put('.sessions .deliverable','Draft an activities entry, outline a portfolio project and practice one admissions interview answer.');
    put('.sessions label:nth-child(2) .session-name','College interview intensive');
    document.querySelector('#summary .explain')?.prepend('Tell your coach you chose college preparation when you meet. ');
    const faqs=document.querySelectorAll('main details');
    const replace=(n,s)=>{const e=faqs[n]?.querySelector('p');if(e)e.textContent=s};
    replace(0,'Choose 60 minutes for an activities entry, portfolio outline and a practiced answer. Choose 90 minutes to add a mock interview with feedback and a second try.');
    replace(1,'Your coach meets you one-on-one on Google Meet. Bring a project you can explain and the description of a college program you’re considering.');
    if(faqs.length){const last=faqs[faqs.length-1];if(last.querySelector('summary')?.textContent.includes('internship')){last.querySelector('summary').textContent='Is admission guaranteed?';replace(faqs.length-1,'No. This is coaching. Each school makes its own admissions decisions.')}}
  }
  const radios=[...document.querySelectorAll('input[name="duration"]')];
  const list=byId('slot-list'), terms=byId('accept-terms'), pay=byId('payment-link');
  let chosen=initial, shown=[], expiry, signature='';
  const same=(a,b)=>a && b && a.id===b.id && a.from===b.from && a.minutes===b.minutes;
  const taxText=()=>launch().taxMode==='exclusive'?'+ applicable tax':launch().taxMode==='inclusive'?'includes any applicable tax':'';
  let approved=null, pendingReview=false, processing=false, selectionKey='';
  const consent=window.ApertureConsent,save=byId('save-consent'),note=byId('payment-note');
  const live=byId('live-consent');
  const matches=record=>record && chosen && record.offer==='coaching' && record.slot===chosen.id && record.status==='verified';
  function syncButtons(){
    const ready=Boolean(chosen && terms.checked && !processing && consent);
    save.disabled=!ready || !!approved || pendingReview;
    pay.disabled=!ready || !matches(approved);
    pay.setAttribute('aria-disabled',String(pay.disabled));
    save.hidden=Boolean(approved)||pendingReview;
    live.hidden=Boolean(approved)||pendingReview;
  }
  function invalidate(){
    approved=null;pendingReview=false;
    note.textContent=terms.checked?'Complete and sign the live video form.':'Review and accept the policy to continue.';
    syncButtons();
  }
  const permission=consent?.mount(live,{terms,describe:()=>chosen?
    (college?'College':career?'First-job':'Internship')+' coaching · '+dayLabel.format(chosen.from)+' · '+clock(chosen.from)+' Pacific · '+minutes+' minutes · $'+rates[minutes]:'Choose an appointment',
    changed:invalidate});
  consent?.manage(record=>{
    if(!matches(record))return 'Choose the original coaching time and check the code again to resume.';
    approved=record;pendingReview=false;terms.checked=false;syncButtons();
    note.textContent='Consent verified. Confirm the policy before continuing.';
    return 'Review the policy above to continue.';
  },id=>{if(approved?.id===id || pendingReview)permission.reset()});
  let displayedTax=taxText();
  function rememberChoice(){
    if(location.protocol==='file:')return;
    const address=new URL(location.href);
    setSelection(address,chosen);
    history.replaceState(null,'',address.href);
  }

  function showSummary() {
    byId('outcome').textContent=minutes===90?
      'Prepare a résumé bullet, a portfolio outline and an answer. Use the extra 30 minutes for a mock interview and a second attempt.':
      'Prepare a résumé bullet, a portfolio outline and one interview answer.';
    if(college)byId('outcome').textContent=minutes===90?'Prepare your application materials, then practice a college interview with feedback and a second try.':'Prepare an activities entry, a portfolio outline and an admissions interview answer.';
    if(career)byId('outcome').textContent=minutes===90?'Prepare your first-job application materials, then try a mock interview, get feedback and answer again.':'Write a résumé bullet for the role, outline a portfolio project and practice explaining your contribution.';
    byId('summary-date').textContent=chosen?dayLabel.format(chosen.from):'No time selected';
    byId('summary-time').textContent=chosen?clock(chosen.from)+' – '+clock(chosen.to)+' Pacific time':'';
    byId('summary-duration').textContent=minutes+' minutes';
    byId('summary-price').textContent='$'+rates[minutes]+' USD';
    for(const el of document.querySelectorAll('.tax')){
      el.textContent=taxText();
      el.hidden=!el.textContent;
    }
    byId('confirmation').hidden=!chosen;
    const selection=chosen?JSON.stringify([chosen.id,chosen.from,minutes,taxText()]):'';
    if(selection!==selectionKey){selectionKey=selection;permission?.reset()}
    if(!consent)note.textContent='Consent is unavailable. Reload before continuing.';
    syncButtons();
  }
  function showSlots(slots) {
    shown=slots.filter(s=>s.minutes===minutes);
    list.replaceChildren();
    byId('empty-slots').hidden=shown.length>0;
    byId('empty-message').textContent=slots.length?'No '+minutes+'-minute appointments are available.':'No appointments are available right now.';
    byId('alternative').textContent=slots.length?'Select the other session length to see available times.':'You can still preview the consultation and explore our programs.';
    let lastDay='', group;
    for(const [index,slot] of shown.entries()){
      const date=dayLabel.format(slot.from);
      if(lastDay!==slot.date){
        const day=document.createElement('div'), heading=document.createElement('h2');
        day.className='day';
        heading.textContent=date;
        group=document.createElement('div');
        group.className='times';
        day.append(heading,group);
        list.append(day);
        lastDay=slot.date;
      }
      const label=document.createElement('label'), radio=document.createElement('input');
      label.className='slot';
      radio.type='radio';
      radio.name='slot';
      radio.value=String(index);
      radio.checked=Boolean(same(chosen,slot));
      radio.setAttribute('aria-label',date+', '+clock(slot.from)+' to '+clock(slot.to)+' Pacific time');
      label.append(radio,clock(slot.from));
      group.append(label);
    }
  }
  function refresh(force=false) {
    const now=Date.now();
    const slots=available(now);
    const next=JSON.stringify([minutes,slots]);
    if(chosen && displayedTax!==taxText()){
      terms.checked=false;
      byId('notice').textContent='Tax information changed. Review the session price again.';
    }
    displayedTax=taxText();
    if(chosen && !slots.some(slot=>same(chosen,slot))){
      chosen=null;
      terms.checked=false;
      byId('notice').textContent='That time is no longer available. Please choose another.';
    }
    if(force || next!==signature){
      signature=next;
      showSlots(slots);
    }
    showSummary();
    clearTimeout(expiry);
    if(slots.length){
      const wait=slots[0].from-leadTime-now+1;
      expiry=setTimeout(()=>refresh(),Math.max(100,Math.min(wait,2147483647)));
    }
  }
  for(const radio of radios){
    radio.checked=Number(radio.value)===minutes;
    radio.addEventListener('change',()=>{
      minutes=Number(radio.value);
      terms.checked=false;
      chosen=null;
      byId('notice').textContent='';
      rememberChoice();
      refresh(true);
    });
  }
  list.addEventListener('change',event=>{
    if(!event.target.matches('input[name="slot"]'))return;
    chosen=shown[Number(event.target.value)]||null;
    rememberChoice();
    terms.checked=false;
    byId('notice').textContent='';
    refresh();
  });
  terms.checked=false;
  terms.addEventListener('change',()=>refresh());
  function lock(value){
    processing=value;
    for(const radio of [...radios,...list.querySelectorAll('input'),terms])radio.disabled=value;
    syncButtons();
  }
  save.addEventListener('click',async()=>{
    refresh();
    if(save.disabled || !chosen || !permission)return;
    const original=chosen;
    lock(true);
    try{
      const result=await permission.submit('coaching',original.id);
      refresh();
      if(!result || !same(chosen,original) || !terms.checked)return;
      pendingReview=result.status==='pending';
      if(!pendingReview)approved=result;
      note.textContent=pendingReview?'Guardian review pending. Keep the private code below. This time is not reserved.':'Consent verified. Save the private code below before continuing to Stripe.';
      byId('lc-code').focus();
    }finally{lock(false)}
  });
  pay.addEventListener('click',async()=>{
    refresh();
    if(pay.disabled || !matches(approved) || !terms.checked)return;
    const record=approved,original=chosen;
    lock(true);note.textContent='Checking the session and opening Stripe…';
    try{
      const data=await consent.post('checkout',{id:record.id,token:record.token});
      const url=new URL(data.url);
      if(url.origin!=='https://checkout.stripe.com'||url.username||url.password||!url.pathname.startsWith('/c/pay/'))throw Error('provider');
      refresh();
      if(!same(chosen,original)||!terms.checked||approved!==record)throw Error('changed');
      window.location.assign(url.href);
    }catch{
      note.textContent='Checkout could not be confirmed. Check your consent and appointment or contact support before paying again.';
    }finally{lock(false)}
  });
  window.addEventListener('pagehide',()=>{terms.checked=false;permission?.reset()});
  if(params.has('payment'))byId('notice').textContent='Check your Stripe receipt or ask the organizer before paying again. Returning here does not confirm payment.';
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.addEventListener('pageshow',event=>{
    // Returning from payment must not leave an old payment action armed.
    if(event.persisted){chosen=null;terms.checked=false;}
    refresh(event.persisted);
  });
  if(requested&&!chosen)byId('notice').textContent='We couldn’t confirm that time. Please choose another.';
  refresh(true);
})();

;
'use strict';
// Only catalog IDs are read from the URL. Appointment links are resolved by approved configuration.
const apertureCatalog = (() => {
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
      <p class="shop-policy">Google Meet · Pay on Stripe after you review the time and terms. Rescheduling is available. No refunds or cancellations except where required by law.</p>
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
    if(coding)return `<img class="shop-cover" alt="" src="images/${item.image}.jpg"><p class="shop-blurb">${item.note}</p>
      <h3>${item.level} · ${item.detail}</h3><p>The project brief and practice tools are free. Some projects require separate software or equipment.</p>
      <div class="shop-end"><a class="button" href="${item.link}">Open project →</a><a href="#pace/${item.link.split('/')[1]}">Plan my pace →</a><a href="#curriculum/coding/${item.link.split('/')[1]}">See course outline →</a></div>`;
    return `<img class="shop-cover" alt="" src="images/${item.image}.jpg">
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

;
'use strict';
// One Pacific calendar for the storefront and /schedule. Only /book can authorize a payment.
window.programCalendar = (() => {
  const zone='America/Los_Angeles', dayMs=86400000, firstHour=7, lastHour=22;
  const labels={all:'All programs',camp:'Camps',coding:'Coding',internship:'Internships',college:'College applications'};
  const format=options=>new Intl.DateTimeFormat('en-US',{timeZone:zone,...options});
  const ymd=format({year:'numeric',month:'2-digit',day:'2-digit'});

  const when=format({weekday:'long',month:'long',day:'numeric'});
  const offsetZone=format({timeZoneName:'short'});
  const parts=(fmt,t)=>Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]));
  const key=t=>{const p=parts(ymd,t);return `${p.year}-${p.month}-${p.day}`};
  const noon=d=>Date.parse(d+'T12:00:00Z');
  const move=(d,n)=>key(noon(d)+n*dayMs);
  const monday=d=>move(d,-((new Date(noon(d)).getUTCDay()+6)%7));
  const dayName=d=>when.format(noon(d));
  const clock=mins=>`${Math.floor(mins/60)%12||12}${mins%60?':'+String(mins%60).padStart(2,'0'):''} ${mins<720?'AM':'PM'}`;
  const minutes=t=>{const p=parts(wall,t);return Number(p.hour)*60+Number(p.minute)};
  const wall=format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  // The entire 07:00–22:00 window is after the Pacific daylight-saving transition.
  const instant=(d,m)=>{const anchor=noon(d)+4*3600000;return anchor+(m-minutes(anchor))*60000};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const routes='<a href="/camps">Camps</a><a href="/coding-robotics">Coding &amp; robotics</a><a href="/coaching">Internship prep</a><a href="/college-prep">College applications</a>';
  const shell=()=>`<section class="pc" id="program-schedule" tabindex="-1" aria-label="Weekly program schedule">
    <div class="pc-wait"><a href="/schedule">Open the full schedule &amp; payment options →</a>${routes}</div></section>`;
  function mount(){
    const root=document.getElementById('program-schedule');
    if(!root||root.dataset.ready)return;
    root.dataset.ready='1';
    const full=document.body.hasAttribute('data-schedule-page');
    const query=new URLSearchParams(location.search);
    const initial=query.get('program')||'all';
    let filter=full&&Object.hasOwn(labels,initial)&&query.getAll('program').length===1?initial:'all';
    let current=key(Date.now()),week=monday(current),date=current;
    const requested=full&&query.get('date');
    if(requested&&query.getAll('date').length===1&&/^\d{4}-\d{2}-\d{2}$/.test(requested)&&Number.isFinite(noon(requested))&&key(noon(requested))===requested&&requested>=current&&requested<=move(current,366)){
      date=requested;week=monday(date);
    }
    let choice=null, focus=filter==='college'?'college':'internship', track=campSeason.tracks[0].image;
    let selectedHour=10, lastPaint='', poll;
    const find=s=>root.querySelector(s);
    function sessions(){
      const result=[];
      if(['all','camp'].includes(filter)){
        for(const group of campSeason.remaining()){
          for(let i=0;i<3;i++){
            const date=move(group.start,i);
            result.push({id:'camp-'+date+'-'+group.hour,kind:'camp',date,start:group.hour*60,duration:120,group,day:i+1,label:'Camp · '+(i+1)+'/3'});
          }
        }
      }
      if(['all','internship','college'].includes(filter)){
        for(const entry of window.apertureTimes?.()||[]){
          const start=minutes(entry.from);
          if(start<firstHour*60||start+entry.minutes>lastHour*60)continue;
          const label=filter==='college'?'College prep':filter==='internship'?'Internship':'1:1 coaching';
          result.push({id:'coach-'+entry.from,kind:'coach',date:key(entry.from),start,duration:entry.minutes,entry,label});
        }
      }
      return result.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
    }
    const weekItems=()=>sessions().filter(x=>x.date>=week&&x.date<move(week,7));
    const coachingUrl=e=>'/book?'+new URLSearchParams({minutes:e.minutes,slot:e.id,focus,start:e.from});
    const campLink=g=>campSeason.link(track,g.id);
    function setFilter(value){
      filter=value;
      if(value==='internship'||value==='college')focus=value;
      choice=null;
      const next=sessions().find(s=>s.date>=current);
      if(!weekItems().length&&next){date=next.date;week=monday(date)}
      if(filter==='coding'){date=week<current?current:week;setPractice(date,10)}
    }
    function setPractice(d,h){
      const candidate=Math.max(firstHour,Math.min(lastHour-1,h));
      date=d;selectedHour=candidate;
      if(instant(date,selectedHour*60)<=Date.now()){
        const n=Math.floor(minutes(Date.now())/60)+1;
        if(n>=lastHour){date=move(current,1);week=monday(date);selectedHour=firstHour}
        else selectedHour=n;
      }
      choice='practice';
    }
    function details(e,emptyWeek){
      const help='<div class="pc-help"><a href="/reschedule">Reschedule</a><a href="/contact?topic=booking">Payment help</a><a href="/privacy">Terms &amp; privacy</a></div>';
      if(choice==='practice'){
        const from=selectedHour*60;
        return `<p class="pc-k">Self-paced coding</p><h3>Plan a coding hour</h3><p class="pc-date">${dayName(date)}</p>
        <label>Practice time<select data-pc-time>${Array.from({length:15},(_,i)=>i+7).filter(h=>instant(date,h*60)>Date.now()).map(h=>`<option value="${h}" ${h===selectedHour?'selected':''}>${clock(h*60)} – ${clock((h+1)*60)}</option>`).join('')}</select></label>
        <p>Work independently in Scratch, Python or PixelPAD. This reminder is for your own practice.</p>
        <div class="pc-cost"><strong>Free</strong> <span>60 min · No booking</span></div>
        <a class="pc-main" href="/studio">Open Code Studio →</a>
        <button class="pc-text" type="button" data-pc-act="save">Add ${clock(from)} to calendar ↓</button>
        <a class="pc-text" href="/contact?topic=coding">Ask about guided coding →</a>
        <a class="pc-text" href="/coding-robotics">Browse coding projects →</a>`;
      }
      if(!e){
        const next=sessions().find(x=>x.date>=move(week,7));
        return `<p class="pc-k">Schedule update</p><h3>${emptyWeek?'No live times this week':'No live times on this day'}</h3>
        <p>Only published times appear here. A blank hour is not an open appointment.</p>
        ${next?'<button class="pc-main" type="button" data-pc-act="next-live">Next scheduled session →</button>':''}
        ${filter==='camp'?'<a class="pc-text" href="/contact?topic=camps">Ask about camp dates →</a>':'<a class="pc-text" href="/contact?topic=coaching">Ask about coaching →</a>'}
        <a class="pc-text" href="/studio">Start free coding practice →</a>${help}`;
      }
      if(e.kind==='camp'){
        const c=campSeason.tracks.find(c=>c.image===track);
        return `<p class="pc-k">Guided camp · Google Meet</p><h3>${esc(e.group.label)}</h3>
          <p class="pc-date">${e.group.time} Pacific · All three days</p>
          <label>Choose a project<select data-pc-project>${campSeason.tracks.map(t=>`<option value="${esc(t.image)}" ${t.image===track?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
          <p>${esc(c.output)}. ${esc(c.level)} · Suggested ages ${esc(c.ages.join('–'))}.</p>
          <div class="pc-cost"><strong>${campSeason.amount(c)}</strong><span>Per learner · 6 hours</span></div>
          <a class="pc-main" data-pc-confirm href="${esc(campLink(e.group))}">Request Your Camp Spot →</a>
          <a class="pc-text" href="mailto:aperturelearning@proton.me?subject=Free%2030-minute%20camp%20introduction">Email for a free 30-minute intro →</a>
          <p class="pc-note">We confirm by email before payment. Switches subject to availability. Refunds follow Terms §7: full refund at least 7 days before the first session; 50% refund or full credit 2–7 days before; credit toward a future camp less than 48 hours before.</p>
          <a class="pc-text" href="/camps?project=${encodeURIComponent(track)}&amp;week=${encodeURIComponent(e.group.id)}">View project &amp; camp details →</a>${help}`;
      }
      const fee=e.duration===60?250:300;
      return `<p class="pc-k">1:1 coaching · Google Meet</p><h3>${dayName(e.date)}</h3>
        <p class="pc-date">${clock(e.start)} – ${clock(e.start+e.duration)} · ${parts(offsetZone,e.entry.from).timeZoneName}</p>
        <label>Coaching focus<select data-pc-focus><option value="internship" ${focus==='internship'?'selected':''}>Internship preparation</option><option value="college" ${focus==='college'?'selected':''}>College applications</option></select></label>
        <p>${focus==='college'?'Turn a project into an activities entry and practice a college interview answer.':'Draft a résumé bullet, outline your portfolio and practice an interview answer.'}${e.duration===90?' Includes a mock interview.':''}</p>
        <div class="pc-cost"><strong>$${fee}</strong><span>USD · ${e.duration} minutes</span></div>
        <a data-pc-confirm class="pc-main" href="${esc(coachingUrl(e.entry))}">Review &amp; pay $${fee} →</a>
        <p class="pc-note">Confirm the time and rescheduling terms before paying through Stripe. An adult books for a minor.</p>
        <a class="pc-text" href="${focus==='college'?'/college-prep':'/coaching'}">See what’s included →</a>${help}`;
    }
    function paint({manual=false,refocus='',announce=''}={}){
      current=key(Date.now());
      if(filter==='coding'&&choice!=='practice')setPractice(date,selectedHour);
      const days=Array.from({length:7},(_,i)=>move(week,i));
      const items=weekItems();
      if(date<week||date>days[6])date=week;
      let active=items.find(e=>e.id===choice);
      if(!active&&!manual&&choice!=='practice'){
        const first=items.find(e=>e.date===date)||items[0];
        active=first?.kind==='camp'?items.find(e=>e.date===first.date&&e.group?.hour===17)||first:first;
        choice=active?.id||null;
        if(active)date=active.date;
      }
      const month=format({month:'short',day:'numeric'});
      const caption=month.format(noon(week))+' – '+month.format(noon(days[6]))+', '+days[6].slice(0,4);
      const weekday=format({weekday:'short'});
      const practice=filter==='coding'||filter==='all';
      const gridEvent=e=>{
        const overlap=items.some(o=>o.kind!==e.kind&&o.date===e.date&&o.start<e.start+e.duration&&o.start+o.duration>e.start);
        const title=`${dayName(e.date)}, ${clock(e.start)} to ${clock(e.start+e.duration)}, ${e.label}`;
        return `<button class="pc-event ${e.kind}${overlap?' pc-pair':''}" type="button" style="--start:${e.start-420};--duration:${e.duration}" data-pc-pick="${e.id}" aria-pressed="${e.id===choice}" title="${esc(title)}"><strong>${e.label}</strong> <span>${clock(e.start)}</span><span class="pc-detail-time"> ${dayName(e.date)}, until ${clock(e.start+e.duration)}</span></button>`;
      };
      const cell=d=>`<div class="pc-col${d===date?' pc-selected':''}${d<current?' pc-past':''}">
        <button type="button" class="pc-day" aria-pressed="${d===date}" ${d<current?'disabled':''} data-pc-date="${d}" ><span>${weekday.format(noon(d))}</span><b>${Number(d.slice(-2))}</b>${d===current?'<i>Today</i>':''}</button>
        <div class="pc-open">${practice&&instant(d,21*60)>Date.now()?`<button type="button" data-pc-code="${d}" aria-label="Coding · plan free practice for ${dayName(d)}" aria-pressed="${choice==='practice'&&date===d}">Coding</button>`:'—'}</div>
        <div class="pc-daygrid">${items.filter(e=>e.date===d).map(gridEvent).join('')}${choice==='practice'&&date===d?`<div class="pc-event practice" style="--start:${selectedHour*60-420};--duration:60"><strong>Practice</strong><span>${clock(selectedHour*60)}</span></div>`:''}</div></div>`;
      const head=full?'h1':'h2';
      const live=items.filter(e=>e.date===date).map(e=>`<button type="button" data-pc-pick="${e.id}" aria-pressed="${e.id===choice}"><span>${weekday.format(noon(e.date))} ${Number(e.date.slice(-2))}</span><strong>${e.label}</strong><span>${clock(e.start)}</span></button>`).join('');
      root.innerHTML=`<div class="pc-header"><div><p class="pc-k">Aperture · Weekly schedule</p><${head}>Schedule &amp; payment</${head}></div><div class="pc-zone"><b>7 AM – 10 PM</b><span>Pacific time · ${parts(offsetZone,noon(week)).timeZoneName}</span></div></div>
       <div class="pc-tabs" role="group" aria-label="Filter schedule">${Object.entries(labels).map(([k,v])=>`<button type="button" data-pc-tab="${k}" aria-pressed="${filter===k}">${v}</button>`).join('')}</div>
       <div class="pc-body"><div class="pc-maincal"><div class="pc-tools">
       <strong aria-live="polite">${caption}</strong><div><button type="button" data-pc-act="prev" aria-label="Previous week" ${week<=monday(current)?'disabled':''}>←</button><button type="button" data-pc-act="now">Today</button><button type="button" data-pc-act="next" aria-label="Next week" ${week>=monday(move(current,366))?'disabled':''}>→</button></div></div>
       <div class="pc-week"><div class="pc-axis"><div class="pc-day">${parts(offsetZone,noon(week)).timeZoneName}</div><div class="pc-open">Anytime</div><div class="pc-daygrid">${Array.from({length:16},(_,i)=>`<span style="--n:${i}">${clock((firstHour+i)*60)}</span>`).join('')}</div></div>${days.map(cell).join('')}</div>
       <div class="pc-mobile">${practice?'<button type="button" data-pc-act="practice">Plan a free coding hour</button>':''}${live||'<p>No live sessions on this day. Choose another date.</p>'}</div>
       <p class="pc-key">${filter==='coding'?'Choose a day and time for independent practice.':'Choose a day and session. Camp times require email confirmation.'}</p></div>
       <div class="pc-side" tabindex="-1" role="region" aria-label="Selected session">${details(active,!items.length)}</div></div>
       <nav class="pc-links" aria-label="Schedule resources">${full?'<a href="/">Home</a>':'<a href="/schedule">Full schedule ↗</a>'}${routes}<a href="/opportunities">Opportunity map</a><a href="/guides">Projects</a><a href="/passport">Progress</a><a href="/sports">Sports</a><a href="/pricing">Tuition</a><a href="/practice-kits">Practice kits</a><a href="/contact">Support</a></nav>
       <span class="pc-sr" role="status"></span>`;
      lastPaint=JSON.stringify([current,items]);
      if(refocus)find(refocus)?.focus({preventScroll:true});
      if(announce)find('.pc-sr').textContent=announce;
      if(full&&location.protocol!=='file:'){
        const u=new URLSearchParams({program:filter,date});
        history.replaceState(null,'',location.pathname+'?'+u);
      }
    }
    function save(){
      if(choice!=='practice')return;
      const from=instant(date,selectedHour*60);
      if(from<=Date.now()){setPractice(current,selectedHour);paint();return}
      const stamp=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,'');
      const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aperture//Practice//EN','BEGIN:VEVENT','UID:practice-'+from+'@aperture-technology-group.pages.dev','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(from),'DTEND:'+stamp(from+3600000),'SUMMARY:Aperture - independent coding practice','URL:https://aperture-technology-group.pages.dev/studio','END:VEVENT','END:VCALENDAR',''].join('\r\n');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='coding-practice.ics';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
    root.addEventListener('click',event=>{
      const b=event.target.closest('button,a[data-pc-confirm]');
      if(!b||b.disabled)return;
      if(b.hasAttribute('data-pc-confirm')){
        const item=weekItems().find(x=>x.id===choice);
        if(!item||b.getAttribute('href')!==(item.kind==='coach'?coachingUrl(item.entry):campLink(item.group))){
          event.preventDefault();choice=null;paint({manual:true,refocus:'.pc-side',announce:'This time is no longer listed. Please choose another.'});
        }
        return;
      }
      const {pcTab:tab,pcAct:action,pcDate:day,pcCode:code,pcPick:id}=b.dataset;
      if(action==='save'){save();return}
      root.dataset.engaged='1';
      let manual=false,show=false;
      if(tab)setFilter(tab);
      else if(action==='next-live'){
        const next=sessions().find(x=>x.date>=move(week,7));
        if(next){date=next.date;week=monday(date);choice=next.id;show=true}
      }else if(['prev','now','next'].includes(action)){
        week=action==='now'?monday(current):move(week,action==='next'?7:-7);
        date=week<=current?current:week;choice=null;
      }else if(day){
        date=day;choice=itemsForDay(day);manual=true;
        if(filter==='coding')setPractice(day,selectedHour);
      }else if(code||action==='practice'){
        setPractice(code||date,selectedHour);show=true;
      }else if(id){
        const item=weekItems().find(x=>x.id===id);
        if(!item){paint();return}
        choice=id;date=item.date;show=true;
      }else return;
      const refocus=show?'.pc-side':tab?`[data-pc-tab="${tab}"]`:day?`[data-pc-date="${day}"]`:`[data-pc-act="${action}"]:not(:disabled)`;
      paint({manual,refocus,announce:show?'Session details updated':labels[filter]});
      if(show&&matchMedia('(max-width: 900px)').matches)find('.pc-side').scrollIntoView({block:'nearest'});
      if(!root.contains(document.activeElement))find('[data-pc-act="now"]')?.focus({preventScroll:true});
    });
    function itemsForDay(d){return weekItems().find(x=>x.date===d)?.id||null}
    root.addEventListener('change',event=>{
      const el=event.target;
      if(el.matches('[data-pc-project]')&&campSeason.tracks.some(t=>t.image===el.value)){
        track=el.value;paint({refocus:'[data-pc-project]'});
      }else if(el.matches('[data-pc-focus]')&&['college','internship'].includes(el.value)){
        focus=el.value;if(filter!=='all')filter=focus;paint({refocus:'[data-pc-focus]'});
      }else if(el.matches('[data-pc-time]')){setPractice(date,Number(el.value));paint({refocus:'[data-pc-time]'})}
    });
    function refresh(){
      if(!root.isConnected){clearInterval(poll);return}
      if(lastPaint!==JSON.stringify([key(Date.now()),weekItems()])){
        if(!weekItems().some(x=>x.id===choice))choice=null;
        paint({manual:true,announce:'Schedule updated. Check the time before booking.'});
      }
    }
    paint();
    poll=setInterval(refresh,60000);
    window.addEventListener('pageshow',refresh);
    root.stopCalendar=()=>{clearInterval(poll);window.removeEventListener('pageshow',refresh)};
  }
  function unmount(){document.getElementById('program-schedule')?.stopCalendar?.()}
  return {mount,unmount,shell};
})();
if(document.body.hasAttribute('data-schedule-page'))window.programCalendar.mount();


;
'use strict';
// The front page uses the same product data and details panel as the comparison pages.
const storefront = (() => {
  function item(group,i,context='') {
    const data=apertureCatalog.items(group)[i];
    const demo=group==='kits',camp=group==='camps',project=group==='coding';
    const name=demo?data.name.replace(/ Kit$/,''):data.name;
    const unit=demo?'demo':camp&&data.estimated?'est.':project?'preview':'';
    const rate=group==='sessions'?data.minutes+' min':'';
    return `<button type="button" class="rate-line" data-detail="${group}/${i}" aria-haspopup="dialog"><span class="rate-title">${name}${context?'<small>'+context+'</small>':''}</span>
      ${rate?'<span class="rate-min">'+rate+'</span>':''}
      <span class="rate-value">${data.price}${unit?' <small>'+unit+'</small>':''}</span>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg></button>`;
  }
  function section(group,heading,action,href,html,footer=''){
    return `<section class="rates rates-${group}" aria-labelledby="rate-head-${group}">
      <div class="rates-title"><h2 id="rate-head-${group}">${heading}</h2><a href="${href}">${action} <span aria-hidden="true">→</span></a></div>
      <div class="rate-lines">${html}</div>${footer?'<p class="rate-note">'+footer+'</p>':''}</section>`;
  }
  function page(){
    const studio='<a class="studio-now" href="/studio" data-enter-studio><span aria-hidden="true">&lt;/&gt;</span><b>Code Studio →</b></a>';
    return frontPage.resources(true)+'<aside class="lp-offer" aria-label="Winter camp offer"><a href="/camps"><b><span class="camp-full">35 camp projects · $149–$199</span><span class="camp-short">Camps · $149–$199</span></b><span>Dec 16–Jan 14 · 7 AM–7 PM PT</span><strong>Request Your Camp Spot →</strong></a><a href="/passport"><span class="camp-full">Technology Passport ↗</span><span class="camp-short">Passport</span></a><a href="/free-kit"><span class="camp-full">Free Scratch kit ↗</span><span class="camp-short">Free kit</span></a>'+studio+'</aside><div class="finder-ribbon"><nav class="front-jumps" aria-label="Explore this page"><a href="/schedule">Schedule &amp; payment</a><a href="/?section=engineering-lab" data-section="engineering-lab">Engineering Lab</a><a href="/?section=affiliations" data-section="affiliations">Affiliations</a><a href="/?section=skill-map" data-section="skill-map">Progress report</a></nav>'+programFinder.entry()+'</div>'+`${orbitalShow.hero()}
    ${window.programCalendar?.shell()||""}
    ${typeof engineeringShow==="undefined"?"":engineeringShow.gallery()}
    <section class="aw-network" id="national-opportunities" aria-labelledby="aw-h"><div><span class="as-kicker">Aperture · National opportunities</span><h2 id="aw-h">Where can you take your project?</h2>
      <p>Explore college programs, athletic associations, student aid and federal internships across all 50 states.</p>
      <a class="ar-request" href="/opportunities">Explore the U.S. map →</a>
      <div class="ar-links"><a href="/opportunities?source=government">Government programs</a><a href="/sports">Sports &amp; analytics</a></div>
    </div><a class="aw-geo" href="/opportunities" aria-label="Explore states on the national opportunity map"><img src="/national-map.svg" loading="lazy" alt="" width="860" height="530"></a></section>
    ${window.apertureStudy?.home()||''}
    <section class="offers-first" aria-label="Programs and prices">
      <div class="offers-main">
        <div class="rates rates-sessions">
          <div class="rates-title"><h2>Internship coaching</h2><a href="#pricing">Compare <span aria-hidden="true">→</span></a></div>
          <div class="rate-lines">${item('sessions',0,'Résumé, portfolio & interview prep')}${item('sessions',1,'Includes mock interview & feedback')}</div>
          <div class="book-pair"><a href="/book?minutes=60" class="book-direct" aria-label="Book 60 min for $250">Book 60 min <span aria-hidden="true">↗</span></a><a href="/book?minutes=90" class="book-direct" aria-label="Book 90 min for $300">Book 90 min <span aria-hidden="true">↗</span></a></div>
        </div>
        <div class="rates rates-commercial">
          <div class="rates-title"><h2>Project kits</h2><a href="#kits">All kits · $29 / $49 <span aria-hidden="true">→</span></a></div>
          <div class="first-kits">
            <a class="case-route" href="#kits/brickbot-rally"><img src="brickworks-small.webp" alt="" width="780" height="439" loading="lazy"><b>Brickbot Rally</b><span>$29</span><small>Robotics · Preview</small></a>
            <a class="prompt-route" href="#kits/buzzer-lab"><img src="courtside-small.webp" alt="" width="780" height="439" loading="lazy"><b>Buzzer Lab</b><span>$29</span><small>Basketball · Preview</small></a>
          </div>
          <a class="sl-store" href="/self-paced"><strong>4 self-paced kits</strong><span>$29 &amp; $49 →</span></a>
          <div class="first-play" aria-label="Free browser games"><a href="/orbit-play"><span aria-hidden="true">▶</span> Orbit Signals <small>Free</small></a><a href="/span-play"><span aria-hidden="true">▶</span> Brick Span <small>Free</small></a></div>
        </div>
        ${section('camps','Winter camps','35 projects','#camps',[1,2,0].map(i=>item('camps',i)).join(''),'Three days on Google Meet · two-hour blocks from 7 AM to 7 PM Pacific.')}
      </div>

    </section>
    <section class="apply-live" aria-label="College and company application help">
       <article><div class="apply-copy"><h2>College applications</h2>
       <p>Match your project to a program. Turn your contribution into an activities entry and practice a college interview.</p></div>
       <div class="apply-brands">${['yale','cornell','princeton','ucla'].map(k=>`<img width="26" height="26" src="logos/${brandMarks[k][0]}" alt="${directorySources.schools.find(r=>r[1]===k)[0]}">`).join('')}<a href="#directory">${directorySources.schools.length} colleges →</a></div>
       <a class="lp-link lp-more" href="/college-prep">Explore college prep →</a><a class="apply-book" href="/book?minutes=60&amp;focus=college">Book college coaching · $250 →</a></article>
       <article><div class="apply-copy"><h2>Company interviews</h2>
       <p>Choose a job listing. Explain a technical decision, take a follow-up question and try a second answer with your coach.</p></div>
       <div class="apply-brands">${['amazon','netflix','adobe','stripe'].map(k=>`<img width="26" height="26" src="logos/${brandMarks[k][0]}" alt="${directorySources.employers.find(r=>r[1]===k)[0]}">`).join('')}<a href="#directory/employers">${directorySources.employers.length} companies →</a></div>
       <a class="lp-link lp-more" href="/coaching">Explore internship prep →</a><a class="apply-book" href="/book?minutes=90">Book a mock interview · $300 →</a></article>
       <small>Aperture offers application support. Each school and employer makes its own decisions.</small>
    </section>
    ${discovery.front()}
    <section class="audience-lanes" aria-label="What you can do at Aperture">
      <a href="#curriculum/camps/4"><img src="learners.webp" alt="" width="1024" height="576" loading="lazy"><span>Kids &amp; teens</span><b>The robot missed the turn. What did it see?</b><small>Explore project classes →</small></a>
      <a href="#pathways"><img src="applicants.webp" alt="" width="768" height="432" loading="lazy"><span>College &amp; career</span><b>The interviewer asks for proof. What will you show?</b><small>See the application process →</small></a>
      <a href="#enterprise"><img src="professionals.webp" alt="" width="1024" height="576" loading="lazy"><span>Professionals &amp; teams</span><b>A supplier slips. Can your team keep its promise?</b><small>Build a project brief →</small></a>
    </section>
    ${aperturePartners.offerLinks()}
    ${aperturePartners.banner()}
    ${courseCatalog.front()}
    <nav class="build-path" aria-label="Project tools"><a href="#tools">Project tools ↗</a><a href="#prompts">Decision room ↗</a><a href="#future">Launch simulator ↗</a><a href="#terrain">3D rover lab ↗</a><a href="#pace">Set a project pace ↗</a></nav>
    ${schoolHelp.preview()}
    ${schoolPeople.section()}
    <section class="folio-teaser" aria-label="Sample student portfolio">
      <div><span>Fictional portfolio example</span><h2>Maya’s app showed an open seat. The library was full.</h2>
      ${quickFilm.tile("portfolio")} <a class="button" href="#portfolio">See the portfolio <span aria-hidden="true">→</span></a></div>
      ${frontPage.example()}
    </section>`;
  }
  const syncEditor=apertureProjects.syncEditor;
  window.addEventListener('pageshow',syncEditor);
  window.addEventListener('storage',e=>{if(!e.key||e.key==='aperture-recent-projects-v1')syncEditor()});
  return {page,syncEditor};
})();

;
'use strict';
// The launch model is deterministic. No model, credential or remote project is needed.
const futureWork=(()=>{
  const usd=v=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);
  const options=[
    ['Keep the plan',0,0,'Use the original delivery. The team absorbs the delay.'],
    ['Local handoff',1200,1,'Use a local partner for the last step. Confirm capacity before committing.'],
    ['Express delivery',2400,2,'Recover two supplier days. The product build may still determine the finish.']
  ];
  function predict(slip=3,option=0,scope=false,stress=0){
    if(!Number.isInteger(stress)||stress<0||stress>3)throw Error('Invalid stress test');
    if(!Number.isInteger(slip)||slip<0||slip>7||!Number.isInteger(option)||option<0||option>=options.length||typeof scope!=='boolean')throw Error('Invalid scenario');
    slip+=stress;
    const [name,cost,saved]=options[option];
    const jobs=[
      ['Brief','Project lead',1,1200,[]],
      ['Product','Engineering',scope?7:5,scope?8500:7000,[0]],
      ['Supply','Supplier',4+slip-saved,4500+cost,[0]],
      ['Training','Operations',3,2100,[0]],
      ['Integrate','Delivery lead',2,1800,[1,2,3]],
      ['Pilot','Quality lead',2,1400,[4]],
      ['Review','Sponsor',1,500,[5]]
    ];
    const plan=[];
    jobs.forEach(([task,owner,duration,price,needs],idx)=>{
      const start=Math.max(0,...needs.map(i=>plan[i].end));
      if(needs.some(i=>i>=idx))throw Error('Dependencies must come first');
      plan.push({task,owner,start,end:start+duration,duration,price,needs});
    });
    const finish=plan.at(-1).end,budget=plan.reduce((sum,s)=>sum+s.price,0);
    for(let i=plan.length-1;i>=0;i--){
      const next=plan.filter(j=>j.needs.includes(i)),last=Math.min(finish,...next.map(j=>j.latestStart));
      plan[i].latestStart=last-plan[i].duration;plan[i].slack=last-plan[i].end;
    }
    return {name,plan,finish,budget,valid:finish<=12&&budget<=20000,critical:plan.filter(j=>!j.slack).map(j=>j.task),slip,option,scope}
  }
  function context(m){
    return ['Illustrative project — launch a new service at three sites. Deadline day 12. Budget $20,000. All durations are working days.',
      'Supplier delay '+m.slip+' days. Extra scope '+(m.scope?'included (+2 engineering days, $1,500)':'deferred')+'. Selected option — '+m.name+'.',
      'Available supply choices — normal 4 days plus delay at $4,500, local 1 day faster at +$1,200, express 2 days faster at +$2,400. Recompute from the baseline for each alternative.',
      ...m.plan.map(j=>j.task+' / '+j.owner+' / '+j.duration+' days / '+usd(j.price)+' / follows '+(j.needs.map(i=>m.plan[i].task).join(', ')||'nothing')),
      'Current forecast — day '+m.finish+' at '+usd(m.budget)+'. No pilot evidence or sponsor approval supplied.'
    ].join('\n')
  }
  function download(file,body){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1600)
  }
  let active=predict();
  function mount(root){
    root.innerHTML=`<article class="future-lab">
      <nav class="studio-bar" aria-label="Launch simulation"><a href="#home">← All programs</a><span>Commercial simulation &nbsp; / &nbsp; Three-site launch</span><a href="#prompts/04">Compare decisions →</a></nav>
      <div class="future-title"><div><div class="studio-label">The future of project management</div><h1>Can we launch by day 12?</h1></div>
      <button id="future-reset" class="secondary">Reset scenario</button></div>
      <p class="future-intro">Three teams are preparing a service launch. A supplier is late. Find a plan that fits 12 working days and $20,000 while keeping the pilot and sponsor review.</p>
      <section class="future-live">
        <div class="future-choice">
          <label class="future-time" for="future-delay"><strong>Supplier delay</strong> <output id="future-days" for="future-delay"></output></label>
          <input id="future-delay" type="range" min="0" max="7" step="1">
          <fieldset><legend>Recovery plan</legend>${options.map(([label,cost,saved,detail],i)=>`<label><input type="radio" name="recovery" value="${i}"><span><strong>${label}</strong>${detail}<b>${cost?'+'+usd(cost)+' · Save '+saved+' supplier day'+(saved===1?'':'s'):'No added cost'}</b></span></label>`).join('')}</fieldset>
          <label class="future-extra"><input type="checkbox" id="future-scope"><span><b>Add a customer dashboard</b>+2 engineering days · +$1,500</span></label>
        </div>
        <div class="future-display"><div class="future-live-top"><span>Launch forecast</span><strong id="future-status" aria-live="polite"></strong></div>
          <div id="future-facts"></div>
          <div class="future-graph" role="img"></div>
          <p class="future-key"><span>Critical path</span><span>Parallel work with slack</span><span>Deadline</span></p>
          <p id="future-detail"></p>
        </div>
      </section>
      <section class="future-comparison"><h2>What changes the decision?</h2><div class="future-options"></div>
        <p id="future-explain" aria-live="polite"></p></section>
      <div class="future-decision">
        <div><span class="studio-label">Team review</span><h2>Who makes the call?</h2></div>
        <div><h3>Project lead</h3><p>Bring your forecast into the decision room. Compare supplier choices and see which plans hold up if the delay grows.</p><a href="#prompts/04">Stress-test this plan →</a></div>
        <div><h3>Quality lead &amp; sponsor</h3><p>Verify the supplier commitment and pilot evidence. The sponsor owns the release decision. A date within budget alone is insufficient.</p><button type="button" id="future-brief">Save decision brief ↓</button></div>
      </div>
      <p class="future-note">Simulated costs and durations. Your browser calculates the schedule from dependencies. The three parallel teams have separate resources.</p>
    </article>`;
    const q=s=>root.querySelector(s),delay=q('#future-delay'),extra=q('#future-scope'),radios=[...root.querySelectorAll('[name="recovery"]')];
    function refresh(){
      const m=active=predict(+delay.value,radios.findIndex(r=>r.checked),extra.checked);
      const all=options.map((_,i)=>predict(m.slip,i,m.scope)),baseline=all[0],best=all.filter(c=>c.valid).sort((a,b)=>a.budget-b.budget)[0];
      q('#future-days').textContent=m.slip+' day'+(m.slip===1?'':'s');
      delay.setAttribute('aria-valuetext',q('#future-days').textContent);
      const status=q('#future-status');
      status.textContent=m.valid?'Ready for review':m.finish>12?(m.budget>20000?'Late and over budget':'Past deadline'):'Over budget';
      status.classList.toggle('fit',m.valid);
      q('#future-facts').innerHTML=`<div><strong>Day ${m.finish}</strong><small>${m.finish===12?'On target':Math.abs(m.finish-12)+'d '+(m.finish>12?'late':'early')}</small></div>
        <div><strong>${usd(m.budget)}</strong><small>${usd(Math.abs(20000-m.budget))} ${m.budget>20000?'over':'left'}</small></div>`;
      const g=q('.future-graph'),max=Math.max(14,m.finish);
      g.setAttribute('aria-label',m.plan.map(j=>j.task+' days '+(j.start+1)+' to '+j.end+(j.slack?', '+j.slack+' days slack':', critical')).join('. '));
      g.innerHTML=m.plan.map(j=>`<div><span>${j.task}</span><i><b class="${j.slack?'':'urgent'}" style="left:${j.start*100/max}%;width:${j.duration*100/max}%;"></b><em style="left:${1200/max}%"></em></i><span>${j.duration}d</span></div>`).join('');
      q('#future-detail').textContent='Critical work · '+m.critical.join(' → ');
      const explanation=!best?'No option fits both limits. Review the deadline or defer extra scope. Keep integration, pilot and review intact.':best.option===0?'No acceleration is needed. Other work can absorb this delay.':best.name+' is the lowest-cost plan that fits. Verify the supplier’s commitment before spending '+usd(best.budget-baseline.budget)+'.';
      q('#future-explain').textContent=explanation;
      q('.future-options').innerHTML=all.map((a,i)=>`<button type="button" data-route="${i}" aria-pressed="${i===m.option}"><span>${a.name}</span><b>Day ${a.finish} &nbsp; · &nbsp; ${usd(a.budget)}</b><small>${a.valid?'Within plan':a.finish>12?'Past deadline':'Over budget'}${i===0?'':a.finish===baseline.finish?' · No time saved':' · '+usd((a.budget-baseline.budget)/(baseline.finish-a.finish))+' per day recovered'}</small></button>`).join('');
      q('#future-brief').onclick=()=>download('launch-decision.md',['# Launch review · Simulation',context(m),explanation,'Review status — '+status.textContent+'.','Required evidence — supplier confirmation, integration test record and pilot results.','Decision owner — project sponsor. Approval is outstanding.'].join('\n\n'))
    }
    function restore(){delay.value=active.slip;extra.checked=active.scope;radios[active.option].checked=true;refresh()}
    q('.future-options').onclick=e=>{const t=e.target.closest('[data-route]');if(t){const i=Number(t.dataset.route);radios[i].checked=true;refresh();q('[data-route="'+i+'"]').focus({preventScroll:true})}};
    delay.oninput=refresh;extra.onchange=refresh;radios.forEach(r=>r.onchange=refresh);
    q('#future-reset').onclick=()=>{active=predict();restore()};restore()
  }
  return {mount,predict,context,get current(){return active},setScenario(m){active=predict(m.slip,m.option,m.scope)}}
})();

;
'use strict';
// Synthetic order events. The two paths run the same input so the effect of replay is visible.
const deliveryLab = (() => {
  const retries=[8,23,37,52,74,91];
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  function model(guard=false,report=false){
    const steps=[
      ['Map order events','Operations',2,1800],
      ['Connect the label printer','Engineering',4,5200],
      ['Run the first pilot','Quality lead',2,2600],
      ...(guard?[['Prevent duplicate labels','Engineering',1,1100],['Repeat the pilot','Quality lead',1,800]]:[]),
      ...(report?[['Add a reporting dashboard','Analytics',3,1900]]:[])
    ];
    let day=0;
    const plan=steps.map(([name,owner,duration,cost])=>({name,owner,duration,start:day+1,end:day+=duration,cost}));
    const total=plan.reduce((n,step)=>n+step.cost,0), log=[],printed=new Set();
    for(let id=1;id<=100;id++){
      const trigger=retries.includes(id)?['Received','Retry']:['Received'];
      for(const event of trigger){
        const duplicate=printed.has(id);
        const action=duplicate?guard?'Ignored':'Duplicate':'Printed';
        if(action!=='Ignored')printed.add(id);
        log.push({order:'ORD-'+String(id).padStart(3,'0'),event,action});
      }
    }
    const duplicate=log.filter(e=>e.action==='Duplicate').length;
    const checks=[
      {ok:duplicate===0&&printed.size===100,label:'One label per order',detail:duplicate?duplicate+' duplicates':'100 unique labels'},
      {ok:day<=10,label:'10 working days',detail:day>10?(day-10)+' days late':day===10?'On deadline':(10-day)+' days early'},
      {ok:total<=12000,label:'$12,000 budget',detail:money(Math.abs(12000-total))+(total<=12000?' left':' over')}
    ];
    const ready=checks.every(c=>c.ok);
    return {guard,report,plan,total,day,log,duplicate,checks,ready};
  }
  const options=()=>`<fieldset class="del-choices"><legend>Change the plan</legend>
    <label><input type="checkbox" id="del-guard"><span><b>Block duplicate labels</b>Check the order ID before printing, then repeat the pilot.<small>+2 working days · +$1,900</small></span></label>
    <label><input type="checkbox" id="del-report"><span><b>Add reporting before launch</b>Include a dashboard for the operations team.<small>+3 working days · +$1,900</small></span></label>
  </fieldset>`;
  function mount(root,initial){
    root.innerHTML=`<article class="delivery">
      <nav class="studio-bar" aria-label="Project delivery"><a href="#home">← All programs</a><span>Commercial case study · Simulation</span><a href="#pace/own">Plan my project →</a></nav>
      <div class="delivery-heading"><div><div class="studio-label">Operations &amp; engineering</div>
        <h1>One order, one label.</h1>
        <p>A distributor wants to automate shipping labels. When the network retries an order, the warehouse prints it twice. Can the team fix it before launch?</p></div>
        <dl><div><dt>Budget</dt><dd>$12,000</dd></div><div><dt>Deadline</dt><dd>10 workdays</dd></div><div><dt>Release owner</dt><dd>Operations lead</dd></div></dl>
      </div>
      <div class="delivery-work">${options()}<section id="del-out" aria-live="polite" aria-atomic="true"></section></div>
      <div class="del-tools"><button id="del-best" type="button">Try the recommended plan</button><button class="secondary" id="del-reset" type="button">Reset pilot</button></div>
      <section class="del-evidence">
        <div><h2>Delivery plan</h2><p>Each step starts when the previous one passes.</p><ol class="del-gantt"></ol></div>
        <div><h2>Order audit</h2><p>Six of 100 sample orders arrive twice. Check each retry below.</p><div id="del-events"></div>
          <details><summary>Inspect all 106 events</summary><div class="del-scroll" tabindex="0" role="region" aria-label="All order events"></div></details>
        </div>
      </section>
      <div class="del-hand"><h2>Release brief</h2><p id="del-decision"></p>
        <p><strong>After release</strong> &nbsp; The warehouse lead checks the first batch against order IDs. If a duplicate appears, stop automated printing, switch to manual review and replay the failing order before restarting.</p>
        <p class="del-note">This fictional project uses simulated events, fixed costs and sequential work. Figures illustrate planning choices. They describe the simulation only.</p>
        <div class="del-tools"><button id="del-print" type="button">Print or save as PDF</button><button class="secondary" id="del-csv" type="button">Export event log ↓</button><a href="#pace/own">Create your project plan →</a></div>
      </div></article>`;
    const q=s=>root.querySelector(s),guard=q('#del-guard'),report=q('#del-report');
    guard.checked=initial==='fixed';
    const current=()=>model(guard.checked,report.checked);
    const events=log=>`<table><thead><tr><th scope="col">Order</th><th scope="col">Event</th><th scope="col">Label</th></tr></thead><tbody>${log.map(e=>`<tr><th scope="row">${e.order}</th><td>${e.event}</td><td class="${e.action==='Duplicate'?'del-red':''}">${e.action}</td></tr>`).join('')}</tbody></table>`;
    function refresh(){
      const m=current();
      q('#del-out').classList.toggle('del-pass',m.ready);
      q('#del-out').innerHTML=`<div class="del-score"><span>Launch decision</span><b>${m.ready?'Ready for review':'Hold release'}</b></div>
        <div class="del-metrics">${[100+m.duplicate,'Day '+m.day,money(m.total)].map((n,i)=>`<div><b>${n}</b><span>${['labels printed','delivery', 'project cost'][i]}</span></div>`).join('')}</div>
        <ul>${m.checks.map(c=>`<li><b class="${c.ok?'del-ok':'del-fail'}">${c.ok?'Pass':'Fail'}</b><span>${c.label}</span><strong>${c.detail}</strong></li>`).join('')}</ul>`;
      q('.del-gantt').innerHTML=m.plan.map(s=>`<li><div><b>${s.name}</b><strong>${money(s.cost)}</strong></div><div><span>${s.owner}</span><span>${s.start===s.end?'Day '+s.end:'Days '+s.start+'–'+s.end}</span></div><div class="del-bar" aria-hidden="true">${Array.from({length:13},(_,i)=>`<i class="${i>=s.start-1&&i<s.end?'set':''} ${i>9?'late':''}"></i>`).join('')}</div></li>`).join('');
      q('#del-events').innerHTML=events(m.log.filter(e=>e.event==='Retry'));
      q('.del-scroll').innerHTML=events(m.log);
      q('#del-decision').textContent=m.ready?'Ask the operations lead to review the pilot. All 100 orders produced exactly one label. The team can deliver on day 10 with $500 left. Schedule reporting as a follow-up.':
        [m.duplicate?'Hold launch until duplicate printing is fixed. Replay all 106 events and confirm one label per order.':'The replay passes.','',m.report?'Move reporting into the next release to meet the budget and deadline.':''].filter(Boolean).join(' ');
      q('#del-best').disabled=m.ready;q('#del-reset').disabled=!m.guard&&!m.report;
    }
    guard.onchange=report.onchange=refresh;
    q('#del-best').onclick=()=>{guard.checked=true;report.checked=false;refresh()};
    q('#del-reset').onclick=()=>{guard.checked=false;report.checked=false;refresh()};
    q('#del-print').onclick=()=>window.print();
    q('#del-csv').onclick=()=>{
      const link=document.createElement('a');
      link.download='aperture-simulated-order-log.csv';
      link.href=URL.createObjectURL(new Blob(['order,event,label\r\n'+current().log.map(e=>[e.order,e.event,e.action].join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
    };
    refresh()
  }
  return {model,mount};
})();

;
'use strict';
const projectPace=(()=>{
  // Calendar days are UTC ordinals. Only the user's initial "today" uses local time.
  const DAY=86400000,iso=n=>new Date(n*DAY).toISOString().slice(0,10);
  const ordinal=s=>{const n=typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')/DAY:NaN;return Number.isInteger(n)&&n>=0&&n<=60000&&iso(n)===s?n:NaN};
  const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY};
  const dayName=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const longName=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const weekday=n=>(n+3)%7;
  const dates=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const pretty=n=>dates.format(new Date(n*DAY));
  const hours=m=>(m>=60?Math.floor(m/60)+'h ':'')+(m%60?m%60+'m':m===0?'0m':'');
  const validId=id=>/^(own|[0-8])$/.test(id||'')?id:'0';
  const themes=[
    [4,'Sketch three levels','Build jumps and scoring','Watch a playtest','Revise a level and share the game'],
    [5,'Define the question','Clean and chart the data','Test missing values','Share a reproducible analysis'],
    [6,'Map checkpoints','Implement lap timing','Test ties and reconnects','Record a race and explain the result'],
    [4,'Sketch the layout','Write a build routine','Test in a clean world','Publish a repeatable build recipe'],
    [5,'Map the delivery route','Build and calibrate','Compare ten delivery runs','Document one failure and the fix'],
    [8,'Outline the game loop','Build a playable scene','Run an accessibility playtest','Release a revised build'],
    [7,'Define the data model','Build the tracker','Test validation and recovery','Publish the release checklist'],
    [5,'Model the campus graph','Implement constrained routes','Test delays and closures','Explain the chosen route'],
    [5,'Sketch scoring rules','Build the game loop','Check collisions and restarts','Share the game and test results']
  ];
  const custom=[8,'Agree on scope and success criteria','Build the smallest usable version','Test with the intended users','Review evidence and hand off the release'];
  const theme=id=>id==='own'?custom:themes[Number(validId(id))];
  const memory=new Map();
  const key=k=>'aperture.project.v1.'+k;
  function defaults(id,sample=false){
    const start=today();
    return {start:iso(start+(sample?(7-weekday(start))%7:0)),deadline:'',days:[0,2],length:60,total:theme(id)[0]*60,events:[],title:'',audience:'',test:''};
  }
  function validation(s){
    if(!s||!Number.isFinite(ordinal(s.start))||s.start<'2000-01-01'||s.start>'2099-12-31')return 'Choose a start date between 2000 and 2099.';
    if(s.deadline!==''&&(!Number.isFinite(ordinal(s.deadline))||s.deadline<s.start||s.deadline>'2105-12-31'))return 'Choose a target date on or after the start date.';
    if(!Array.isArray(s.days)||!s.days.length||new Set(s.days).size!==s.days.length||!s.days.every(n=>Number.isInteger(n)&&n>=0&&n<=6))return 'Choose at least one workday.';
    if(!Number.isInteger(s.length)||s.length<15||s.length>240||s.length%5!==0)return 'Use 15 to 240 minutes per session in five-minute steps.';
    if(!Number.isInteger(s.total)||s.total<60||s.total>4800||s.total%30!==0)return 'Estimate 1 to 80 hours in half-hour steps.';
    if(!Array.isArray(s.events)||s.events.length>1000||!s.events.every((e,i)=>e&&Number.isInteger(e.day)&&e.day>=0&&e.day<60000&&(!i||s.events[i-1].day<e.day)&&Number.isInteger(e.minutes)&&e.minutes>=0&&e.minutes<=240))return 'Clear this project history and start again.';
    if(s.events.reduce((n,e)=>n+e.minutes,0)>s.total)return 'Planned time cannot be shorter than the work already completed.';
    return '';
  }
  function load(id){
    const fallback=defaults(id);
    let s=memory.get(id);
    if(!s)try{s=JSON.parse(sessionStorage.getItem(key(id))||'null')}catch{}
    if(!s||validation(s))return fallback;
    for(const k of ['title','audience','test'])s[k]=typeof s[k]==='string'?s[k].slice(0,250):'';
    return s;
  }
  function save(id,s){
    memory.set(id,s);
    try{sessionStorage.setItem(key(id),JSON.stringify(s));return true}catch{return false}
  }
  function schedule(s){
    const error=validation(s);
    if(error)throw Error(error);
    const done=s.events.reduce((n,e)=>n+e.minutes,0),last=s.events.at(-1);
    const first=Math.max(ordinal(s.start),last?last.day+1:0);
    const slots=[];
    let day=first,progress=done;
    while(progress<s.total){
      if(s.days.includes(weekday(day))){
        const minutes=Math.min(s.length,s.total-progress);
        const from=Math.floor(progress*4/s.total), to=Math.ceil((progress+minutes)*4/s.total);
        slots.push({day,minutes,from,to});progress+=minutes;
      }
      day++;
    }
    const finish=slots.at(-1)?.day??last.day;
    const deadline=ordinal(s.deadline);
    let remainingDays=0;
    if(Number.isFinite(deadline)){
      for(let n=first;n<=deadline;n++)if(s.days.includes(weekday(n)))remainingDays++;
    }
    const required=remainingDays&&s.total>done?Math.ceil((s.total-done)/(5*remainingDays))*5:null;
    return {slots,finish,done,first,deadline,required};
  }
  function calendar(rows,id,name){
    const compact=n=>iso(n).replaceAll('-','');
    const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aperture//Project plan//EN','CALSCALE:GREGORIAN'];
    for(const [i,r] of rows.entries()){
      const day=compact(r.day);
      lines.push('BEGIN:VEVENT','UID:aperture-'+id+'-'+day+'@aperture-technology-group.pages.dev','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+compact(r.day+1),
        'SUMMARY:'+name+' - '+r.minutes+' min','DESCRIPTION:Work block '+(i+1)+' of '+rows.length,'TRANSP:TRANSPARENT','END:VEVENT');
    }
    return [...lines,'END:VCALENDAR',''].join('\r\n');
  }
  function readBrief(raw){
    const id=validId(raw),s=load(id);
    return {title:id==='own'?s.title:tracks[Number(id)][0],audience:s.audience,test:s.test,scope:id==='own'?'':tracks[Number(id)][3]};
  }
  function mount(root,raw,variant){
    const id=validId(raw),own=id==='own',sample=variant==='demo'&&id==='0';
    let s=sample?defaults('0',true):load(id),undo=null;
    const themesForProject=theme(id).slice(1);
    const name=own?'My project':tracks[+id][0];
    root.innerHTML=`<article class="pace">
      <nav class="studio-bar" aria-label="Project planner"><a href="#coding">← Coding projects</a><span>Project planner · Free</span><a href="#delivery">Commercial case →</a></nav>
      <div class="pace-top"><h1>${own?'Plan a project.':'Set your pace.'}</h1><label>Project<select id="pace-project">
        <option value="own">Bring your own project</option>${tracks.map(([t],i)=>`<option value="${i}">${t}</option>`).join('')}</select></label></div>
      ${sample?'<p class="pace-info">Film example · Four one-hour sessions on Mondays and Wednesdays. Mark the first complete, then skip the second to see the change. <a href="#pace/0">Use my own schedule →</a></p>':''}
      <div class="pace-layout">
        <section class="pace-inputs" aria-label="Plan settings">
        ${own?`<div class="pace-brief">
          <label>What are you building?<input id="pace-name" maxlength="85" placeholder="e.g. Order tracking portal" autocomplete="off"></label>
          <label>Who will use it?<input id="pace-for" maxlength="110" placeholder="e.g. Customer support team" autocomplete="off"></label>
          <label>What has to work?<textarea id="pace-test" rows="2" maxlength="240" placeholder="e.g. Agents can trace every order from invoice to delivery." autocomplete="off"></textarea></label>
        </div>`:`<div class="pace-kind"><span class="studio-label">${tracks[+id][1]}</span><h2>${tracks[+id][3]}</h2><a href="#project/${id}">View brief →</a></div>`}
        <div class="pace-fields"><label>Start date<input type="date" id="pace-start" required min="2000-01-01" max="2099-12-31"></label><label>Target <small>Optional</small><input type="date" id="pace-deadline" max="2105-12-31"></label></div>
        <fieldset><legend>Workdays</legend><div class="pace-days">${dayName.map((d,i)=>`<label><input aria-label="${longName[i]}" type="checkbox" value="${i}"><span>${d}</span></label>`).join('')}</div></fieldset>
        <div class="pace-fields"><label>Minutes per session<input required id="pace-min" type="number" min="15" max="240" step="5"></label><label>Project hours<input required id="pace-hours" type="number" min="1" max="80" step=".5"></label></div>
        <p class="pace-note" id="pace-privacy"></p><div class="pace-clear"><button id="pace-reset" type="button">Reset this plan</button><button id="pace-undo" type="button">Undo last change</button></div>
        </section>
        <section class="pace-calendar" aria-label="Your schedule">
          <p id="pace-error" role="alert" hidden></p>
          <div id="pace-report">
            <div class="pace-summary" aria-live="polite" aria-atomic="true"><div><span class="studio-label" id="pace-result">Estimated finish</span><b id="pace-end"></b></div>
              <div class="pace-status"></div><progress id="pace-progress" value="0" max="100" aria-label="Completed minutes"></progress>
              <p id="pace-compare"></p></div>
            <div id="pace-proposal" hidden><p></p><button type="button" class="secondary" id="pace-fit"></button></div>
            <div class="pace-actions"><button type="button" id="pace-done">Complete next session</button><button type="button" id="pace-skip" class="secondary">Skip next date</button></div>
            <div class="pace-print-brief"></div>
            <div id="pace-schedule"></div>
            <div class="pace-more"><button type="button" id="pace-export">Download calendar ↓</button><button type="button" id="pace-print">Print plan</button><a href="#portfolio/from-${id}">Write up the project →</a></div>
            <p class="pace-note">Calendar entries are all-day reminders for upcoming sessions. Custom project details stay out of the calendar.</p>
          </div>
        </section>
      </div></article>`;
    const q=v=>root.querySelector(v),days=[...root.querySelectorAll('.pace-days input')];
    const select=q('#pace-project'),fit=q('#pace-fit'),proposal=q('#pace-proposal');
    select.value=id;
    select.onchange=()=>{location.hash='#pace/'+validId(select.value)};
    function fill(){
      q('#pace-start').value=s.start;q('#pace-deadline').value=s.deadline;q('#pace-min').value=s.length;q('#pace-hours').value=s.total/60;
      days.forEach((d,i)=>d.checked=s.days.includes(i));
      if(own){q('#pace-name').value=s.title;q('#pace-for').value=s.audience;q('#pace-test').value=s.test}
    }
    function update(){
      const issue=validation(s),alert=q('#pace-error');
      alert.hidden=!issue;alert.textContent=issue;q('#pace-report').hidden=!!issue;q('#pace-undo').disabled=!undo;
      if(issue)return;
      const stored=!sample&&save(id,s);
      q('#pace-privacy').textContent=sample?'Example only. Your saved project is unchanged.':(stored?'Changes stay in this browser tab. ':'Changes last for this page only. ')+(own?'Leave out private client information. ':'')+'Hours are editable estimates.';
      const {slots,finish,done,deadline,required}=schedule(s);
      q('#pace-result').textContent=slots.length?'Estimated finish':'Plan complete';
      q('#pace-end').textContent=pretty(finish);
      const count=slots.length;
      q('.pace-status').textContent=count+' session'+(count===1?'':'s')+' left · '+hours(done).trim()+' of '+hours(s.total).trim()+' completed';
      q('#pace-progress').max=s.total;q('#pace-progress').value=done;
      const delta=finish-deadline;
      const baseline=schedule({...s,events:[]}).finish;
      const drift=finish-baseline;
      const caption=Number.isFinite(delta)?(delta===0?'On target':Math.abs(delta)+' calendar day'+(Math.abs(delta)===1?'':'s')+(delta>0?' after target':' ahead of target')):
        (drift>0?'Moved from '+pretty(baseline)+' after adjusting sessions.':(count?'Next session · '+longName[weekday(slots[0].day)]+', '+pretty(slots[0].day):'Review your work and record the result.'));
      q('#pace-compare').textContent=caption;
      proposal.hidden=!(count&&delta>0);
      const adjustable=required!==null&&required<=240;
      proposal.querySelector('p').textContent=adjustable?'A longer session on each selected day would meet this target.':'Add another workday or move the target date to fit the remaining hours.';
      fit.hidden=!adjustable;fit.textContent=adjustable?'Switch to '+required+' min sessions':'';
      fit.onclick=()=>{if(adjustable)commit({...s,length:required})};
      q('.pace-actions').hidden=!count;
      q('#pace-export').hidden=!count;
      const list=q('#pace-schedule');
      const dateLine=(r,label,kind)=>`<li class="${kind}"><time datetime="${iso(r.day)}">${dayName[weekday(r.day)]}<strong>${pretty(r.day)}</strong></time><span>${label}</span><b>${r.minutes?r.minutes+' min':'—'}</b></li>`;
      list.innerHTML=(s.events.length?`<details class="pace-history"><summary>Session history (${s.events.length})</summary><ol>${s.events.map(r=>dateLine(r,r.minutes?'Completed':'Skipped','')).join('')}</ol></details>`:'')+
        (count?`<h2>Work sessions</h2><ol class="pace-upcoming" tabindex="0" aria-label="Upcoming work sessions">${slots.map((r,i)=>dateLine(r,themesForProject.slice(r.from,r.to).join(' · '),i===0?'pace-next':'')).join('')}</ol>`:'<h2>All sessions completed</h2>');
      q('.pace-print-brief').textContent=[s.title||name,s.audience,s.test].filter(Boolean).join(' · ');
      q('#pace-export').onclick=()=>{
        const a=document.createElement('a');a.download='aperture-'+id+'-schedule.ics';
        a.href=URL.createObjectURL(new Blob([calendar(slots,id,name)],{type:'text/calendar;charset=utf-8'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
      };
    }
    function commit(next){
      if(!validation(s))undo=s;
      s=next;fill();update();
    }
    q('.pace-inputs').oninput=()=>{
      const next={...s,start:q('#pace-start').value,deadline:q('#pace-deadline').value,
        length:q('#pace-min').valueAsNumber,total:q('#pace-hours').valueAsNumber*60,
        days:days.filter(d=>d.checked).map(d=>Number(d.value))};
      if(own)Object.assign(next,{title:q('#pace-name').value,audience:q('#pace-for').value,test:q('#pace-test').value});
      if(!validation(s))undo=s;s=next;update()
    };
    function advance(work){
      if(validation(s))return;
      const first=schedule(s).slots[0];if(!first)return;
      commit({...s,events:[...s.events,{day:first.day,minutes:work?first.minutes:0}]});
    }
    q('#pace-done').onclick=()=>advance(true);q('#pace-skip').onclick=()=>advance(false);
    q('#pace-reset').onclick=()=>commit(defaults(id,sample));
    q('#pace-undo').onclick=()=>{if(undo){s=undo;undo=null;fill();update()}};
    q('#pace-print').onclick=()=>window.print();
    fill();update()
  }
  return {mount,schedule,validation,readBrief,calendar,defaults};
})();

;
'use strict';
const studentPortfolio=(()=>{
  const states=[
    {label:'Connected',value:'12 seats available',img:'connected',copy:'The display shows a fresh count from the sensor.'},
    {label:'Offline',value:'Availability unknown',img:'offline',copy:'Two seconds after the last reading, the display hides the count. The reader sees an explicit warning.'},
    {label:'Restored',value:'12 seats available',img:'connected',copy:'The next valid reading brings the number back. Reconnecting alone never restores a saved count.'}
  ];
  const fields=[
    ['title','Project','Project title',85],
    ['author','Credit','Your name or team and your role',100],
    ['problem','Who needed it?','The person, the problem and why it mattered',300],
    ['work','What did you build?','Your contribution and the decision behind it',360],
    ['test','What had to work?','A specific acceptance test',280],
    ['result','What happened?','Observed results, before and after. Label simulations.',320],
    ['next','What is next?','One open risk or the next experiment',180]
  ];
  const drafts=new Map();
  function edit(root,id){
    const source=id.startsWith('from-')&&/^(own|[0-8])$/.test(id.slice(5))?id.slice(5):'';
    const lab=/^lab-[0-8]$/.test(id)?projectLab.report(Number(id.slice(-1))):null;
    const desk=id==='from-tools'?projectDesk.summaryForPortfolio():null;
    const code=desk?'desk-'+JSON.stringify(desk):lab?id:source;
    const plan=desk||lab||(source?projectPace.readBrief(source):{});
    const draft=drafts.get(code)||{title:plan.title||'',problem:plan.audience||'',test:plan.test||'',result:plan.result||''};
    drafts.set(code,draft);
    root.innerHTML=`<article class="pf pf-edit"><nav class="studio-bar" aria-label="Portfolio tools"><a href="#portfolio">← Example portfolio</a><span>Private working copy</span><a href="${desk?'#tools':'#pace/'+(lab?id.slice(-1):source||'own')}">Edit project plan →</a></nav>
      <div class="pf-head"><h1>Build a case study.</h1>
        <div class="del-tools"><button class="secondary" id="pf-clear" type="button">Clear form</button><button id="pf-print" type="button">Print or save as PDF</button></div></div>
      <div class="pf-grid">
        <section aria-label="Case study editor" class="pf-fields">
          ${lab?'<button type="button" id="pf-use-lab" class="secondary">Use latest simulation result</button>':''}
          <p>Use details you can share. Your draft stays on this page and clears on reload. Save a copy before leaving.</p>
          ${plan.scope?'<p class="pf-prompt">Project goal · '+plan.scope+'</p>':''}
          ${fields.map(([key,name,hint,limit],i)=>`<label>${name}${i<2?`<input id="pf-${key}" maxlength="${limit}" placeholder="${hint}" autocomplete="off">`:`<textarea id="pf-${key}" maxlength="${limit}" rows="3" placeholder="${hint}" autocomplete="off"></textarea>`}</label>`).join('')}
        </section>
        <div class="pf-live">
          <section class="pf-sheet" aria-label="Your portfolio preview"><div class="studio-label">Selected work &nbsp; / &nbsp; 01</div>
          <h2 data-field="title"></h2><p data-field="author"></p>
          ${fields.slice(2).map(([key,label])=>`<div class="pf-answer"><h3>${label}</h3><p data-field="${key}"></p></div>`).join('')}
          </section>
          <p id="pf-message" role="status"></p>
          <button type="button" class="secondary" id="pf-save">Download standalone page ↓</button>
        </div>
      </div></article>`;
    const q=s=>root.querySelector(s),msg=q('#pf-message');
    let cleared;
    function render(){
      for(const [key,,hint] of fields){
        const target=q('[data-field="'+key+'"]'),value=(draft[key]||'').trim();
        target.textContent=value||hint;target.classList.toggle('pf-placeholder',!value);
        if(target.closest('.pf-answer'))target.closest('.pf-answer').classList.toggle('pf-empty',!value)
      }
      const unfilled=['title','work','result'].filter(k=>!draft[k]?.trim()).map(k=>({title:'a project title',work:'your contribution',result:'a result'})[k]);
      q('#pf-save').disabled=q('#pf-print').disabled=unfilled.length>0;
      msg.textContent=unfilled.length?'To export, add '+unfilled.join(', ')+'.':'Ready to export. Empty sections stay out of your copy.';
    }
    function fill(){
      for(const [key] of fields)q('#pf-'+key).value=draft[key]||'';
      render()
    }
    for(const [key] of fields){
      q('#pf-'+key).oninput=e=>{draft[key]=e.target.value;cleared=null;q('#pf-clear').textContent='Clear form';render()}
    }
    q('#pf-clear').onclick=()=>{
      if(cleared){Object.assign(draft,cleared);cleared=null;q('#pf-clear').textContent='Clear form'}
      else{cleared={...draft};for(const [key] of fields)draft[key]='';q('#pf-clear').textContent='Undo clear'}
      fill();
    };
    if(lab)q('#pf-use-lab').onclick=()=>{
      if(draft.result&&draft.result!==lab.result&&!confirm('Replace the result you wrote with the latest simulation result?'))return;
      draft.result=lab.result;cleared=null;q('#pf-clear').textContent='Clear form';fill()
    };
    q('#pf-print').onclick=()=>window.print();
    q('#pf-save').onclick=()=>{
      const panel=q('.pf-sheet').cloneNode(true);
      panel.querySelectorAll('.pf-empty,.pf-placeholder').forEach(el=>el.remove());
      const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>Project portfolio</title><style>*{box-sizing:border-box}body{margin:0;background:#f6f8f2;color:#123c32;font:18px/1.5 system-ui,sans-serif}main{max-width:820px;margin:auto;padding:6vw 5%;overflow-wrap:anywhere}section{border-top:6px solid #174937;padding-top:32px}.studio-label{font-size:13px;letter-spacing:.12em;text-transform:uppercase}h1{font-size:clamp(35px,6.5vw,72px);font-weight:630;letter-spacing:-.055em;line-height:1.03;margin:25px 0 16px}h2{font-size:20px;line-height:1.23;margin:0 0 6px}p{margin:0 0 16px;white-space:pre-wrap}section>p{font:italic 25px Georgia,serif;color:#28624e;margin-bottom:40px}.pf-answer{padding:18px 0 6px;border-top:1px solid #c7d4c7;break-inside:avoid}@media print{main{padding:0}body{background:white;font-size:11pt}h1{font-size:27pt}h2{font-size:14pt}}</style></head><body><main>${panel.outerHTML.replace(/<(\/?)h([23])\b/g,(_,slash,n)=>'<'+slash+'h'+(Number(n)-1))}</main></body></html>`;
      const a=document.createElement('a');a.download='project-portfolio.html';a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1500)
    };
    fill();
  }
  function mount(root,id=''){
    if(id==='edit'||id.startsWith('from-')||/^lab-[0-8]$/.test(id)){edit(root,id);return}
    root.innerHTML=`<article class="pf pf-sample">
      <nav class="studio-bar" aria-label="Portfolio"><a href="#projects">← Project brief</a><span>Selected work · Fictional example</span><a href="#delivery">View commercial case →</a></nav>
      <div class="pf-head">
        <div class="pf-by"><img width="62" height="62" src="images/maya.jpg" alt=""><div><b>Maya Chen</b><p>Prototype design &amp; testing</p></div></div>
        <div class="del-tools"><button class="secondary" id="pf-print" type="button">Print or save as PDF</button><a class="button" href="#portfolio/edit">Build my portfolio →</a></div>
      </div>
      <section class="pf-hero">
        <div><div class="studio-label">01 &nbsp; / &nbsp; Connected devices</div><h1>Library Seat <em>Finder.</em></h1>
          <p>A seat count is only useful while it’s current. I designed what readers see when a sensor stops responding.</p>
          <div class="pf-meta"><div><span>My role</span>Failure testing</div><div><span>Team output</span>E-ink prototype</div></div>
        </div>
        <figure><img src="images/library.jpg" width="750" height="500" alt="A wooden display at the library desk showing 12 available seats"><figcaption>01 &nbsp; / &nbsp; Library desk prototype</figcaption></figure>
      </section>
      <section class="pf-decisions"><div><span>01 &nbsp; / &nbsp; The brief</span><h2>Can I trust this count?</h2><p>Our team built a desk display so people could check for a free seat before walking through the library.</p></div>
        <div><span>02 &nbsp; / &nbsp; My contribution</span><h2>I tested a lost signal.</h2><p>When I unplugged the sensor, the last count stayed on screen. I added a two-second timeout to hide stale readings.</p></div>
        <div><span>03 &nbsp; / &nbsp; The decision</span><h2>Unknown is different from zero.</h2><p>Zero would tell readers the library was full. I used “Availability unknown” until the next valid reading arrived.</p></div></section>
      <section class="pf-test">
        <figure><img id="pf-view" src="images/offline.jpg" width="720" height="375" alt="Availability unknown"></figure>
        <div><span class="studio-label">Evidence &nbsp; / &nbsp; Simulated sensor</span><h2>What the reader sees</h2>
          <div class="pf-states" role="group" aria-label="Inspect a display state">${states.map((a,i)=>`<button type="button" aria-pressed="${i===1}" data-reading="${i}">${a.label}</button>`).join('')}</div>
          <div id="pf-inspect" aria-live="polite"><strong></strong><p></p></div>
          <div class="pf-printed">After two seconds without a signal, “12 seats available” becomes “Availability unknown.” A new reading restores the count.</div>
          <div class="pf-links"><a href="#review">Run the disconnect test →</a><a href="#share">Adapt for a reviewer →</a></div>
        </div>
      </section>
      <section class="pf-next"><h2>What I’d test next</h2><p>I’d log the gaps between normal readings on a busy day. That would tell me whether two seconds hides good counts too often.</p></section>
      <div class="pf-close"><a href="#portfolio/edit" class="button">Write my case study →</a><a href="#pace/own">Plan a new project →</a></div>
    </article>`;
    const q=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-reading]')];
    function show(i){
      const s=states[i];q('#pf-view').src='images/'+s.img+'.jpg';q('#pf-view').alt=s.value;
      q('#pf-inspect strong').textContent=s.value;q('#pf-inspect p').textContent=s.copy;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(1);
    q('#pf-print').onclick=()=>window.print();
  }
  return {mount}
})();

;
'use strict';
const enterpriseDesk=(()=>{
  const fields=[
    ['name','Project name',68,'New service rollout'],
    ['customer','Who needs it?',68,'Operations teams at three sites'],
    ['test','How will you know it worked?',155,'Complete 20 handoffs with no duplicate orders'],
    ['lead','Who makes the decision?',65,'Program sponsor'],
    ['risk','What might stop delivery?',120,'The supplier misses the pilot window'],
    ['escape','Fallback if the pilot fails',130,'Keep the existing workflow and review the failed handoffs']
  ];
  const factors=[
    ['days','Working days',1,365,12],['budget','Budget · USD',1,100000000,20000],['build','Build days',1,365,5],['supply','Supply days',1,365,4],
    ['training','Training days',1,365,3],['delay','Delay to supply',0,365,3],['cost','Current estimate · USD',0,100000000,18500],['rate','Recovery cost · USD',0,100000000,1200]
  ];
  const templates=[
    ['Service launch','Three-site rollout','Local delivery teams','Process 20 pilot orders without a lost or duplicate handoff.','Operations lead','Supplier cannot reach all three sites in time.','Retain the current route until the handoff passes a second trial.',12,20000,5,4,3,3,18500,1200],
    ['Product update','Checkout redesign','Mobile shoppers','Complete checkout on five devices with accurate receipts and no duplicate orders.','Product owner','Test devices arrive late.','Keep the current checkout if any test receipt is incorrect.',16,14000,8,5,3,4,13000,950],
    ['Automation','Inventory import','Warehouse operations','Reconcile every item in a 100-row test batch and quarantine conflicts.','Operations manager','The sample data arrives two days late.','Use the previous import method and quarantine any duplicate rows.',13,8000,6,7,2,2,7300,900]
  ];
  const gates=['Partner confirmed capacity','Pilot results meet the test','Fallback has an owner','Decision maker has reviewed the evidence'];
  const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const present=n=>Object.is(n,-0)?0:n;
  function compute(s){
    const end=s.supply+s.delay,critical=Math.max(s.build,s.training,end),normal=critical+6;
    const revised=Math.max(s.build,s.training,Math.max(1,end-1))+6,slack=present(s.days-revised);
    const unspent=s.budget-s.cost-s.rate;
    const bottleneck=[['Build',s.build],['Supply',end],['Training',s.training]].filter(([,days])=>days===critical).map(([n])=>n).join(' and ');
    const viable=revised<=s.days&&unspent>=0,within=normal<=s.days&&s.cost<=s.budget;
    const decision=within?'Keep the original plan. It meets both limits.':viable?'Ask the partner to confirm the one-day recovery.':'Revisit scope, timing or funding before proceeding.';
    return {end,critical,normal,revised,slack,unspent,bottleneck,viable,within,decision}
  }
  let snapshot=null;
  function mount(root){
    root.innerHTML=`<div class="project-intake">
      <nav class="studio-bar" aria-label="Business workspace"><a href="#home">← Programs</a><span>Project planning · Free</span><a href="#future">Launch simulator →</a></nav>
      <div class="mini-tag">Business workspace</div><h1>Bring a project.</h1>
      <p class="brief-lede">Test a deadline, compare a recovery plan and leave with a decision brief. Your draft clears on reload. A copy you open in Project tools stays in this tab. Keep confidential details out.</p>
      <div class="brief-tools"><label>Start with a scenario <select id="case-source">${templates.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}<option value="own">My project</option></select></label><button id="brief-new" class="brief-alt">Clear draft</button></div>
      <div class="brief-desk"><div>
      <section><h2>01 &nbsp; Define the outcome</h2><div class="brief-fields">${fields.map(([id,label,max,placeholder],i)=>`<label class="${i===2||i===5?'broad':''}">${label}${max>100?`<textarea rows="2" id="bp-${id}" maxlength="${max}" placeholder="${placeholder}"></textarea>`:`<input id="bp-${id}" type="text" maxlength="${max}" placeholder="${placeholder}">`}</label>`).join('')}</div></section>
      <section><h2>02 &nbsp; Run the numbers</h2><div class="brief-fields">${factors.map(([id,label,min,max])=>`<label>${label}<input type="number" inputmode="numeric" id="bp-${id}" min="${min}" max="${max}" step="1" required></label>`).join('')}</div>
      <details><summary>How the schedule works</summary><p>The brief takes one day. Build, supply and training then run together on separate teams. Integration and the pilot take two days each. Review takes one day. The recovery plan cuts supply by at most one day and adds the recovery fee. All other work stays in scope.</p></details></section>
      <section><h2>03 &nbsp; Prepare the review</h2><p>Mark only what you’ve verified. A completed checklist records your own assessment.</p>
      <div class="brief-gates">${gates.map((g,i)=>`<label><input type="checkbox" data-gate="${i}">${g}</label>`).join('')}</div></section></div>
      <aside class="brief-ticket"><div class="mini-tag">Decision preview</div><h2 id="brief-title"></h2><p id="brief-test"></p>
      <div id="brief-out" role="status" aria-live="polite"></div>
      <div class="brief-actions"><button data-brief="export">Save brief</button><button data-brief="prompt">Save review sheet</button><button data-brief="print">Print</button></div>
      <p class="brief-warning">No AI request is sent. Use Project tools to turn either forecast into an editable timeline in this tab.</p>
      <div class="brief-transfer"><button data-brief="base">Plan current work</button><button data-brief="recovery">Plan recovery</button></div>
      <a href="#prompts">Stress-test a launch decision →</a>
      <div class="brief-paper"></div></aside></div></div>`;
    const q=s=>root.querySelector(s),box=q('.project-intake'),select=q('#case-source');
    const items=[...fields,...factors],input=id=>q('#bp-'+id);
    const checks=[...box.querySelectorAll('[data-gate]')],actions=[...box.querySelectorAll('[data-brief]')];
    const clearChecks=()=>checks.forEach(c=>c.checked=false);
    function apply(selected){
      select.value=selected;const meta=templates[Number(selected)];
      items.forEach(([id],j)=>{input(id).value=meta?meta[j+1]:j<fields.length?'':factors[j-fields.length][4]});clearChecks();render();
    }
    function read(){
      const s={};
      for(const [key] of fields)s[key]=input(key).value.trim();
      for(const [key] of factors)s[key]=input(key).valueAsNumber;
      return s
    }
    let brief='',prompt='';
    function render(){
      const d=read(),output=q('#brief-out'),count=checks.filter(c=>c.checked).length;
      q('#brief-title').textContent=d.name||'Your project';
      q('#brief-test').textContent=d.test||'Add a measurable test for this project.';
      snapshot={d,selection:select.value,flags:checks.map(c=>c.checked)};
      const bad=factors.find(([id])=>!input(id).validity.valid);
      actions.forEach(b=>b.disabled=Boolean(bad));
      if(bad){
        output.textContent='Enter a whole number for '+bad[1]+' between '+bad[2]+' and '+bad[3]+'.';q('.brief-paper').textContent='';return
      }
      const result=compute(d),{normal,revised,slack,unspent,bottleneck,within,viable}=result;
      const open=fields.filter(([id])=>!d[id]).length;
      const bar=(label,days,price,ok)=>`<div class="brief-scenario"><span>${label}</span><strong>Day ${days} &nbsp; · &nbsp; ${money(price)}</strong>
       <div class="brief-meter"><span class="${ok?'fits':'exceeds'}" style="width:${100*days/Math.max(normal,d.days)}%"></span><i style="left:${Math.min(99,100*d.days/Math.max(normal,d.days))}%"></i></div><small>${days>d.days?(days-d.days)+'d late':days===d.days?'On deadline':(d.days-days)+'d early'} · ${money(Math.abs(d.budget-price))} ${d.budget>=price?'available':'over budget'}</small></div>`;
      output.innerHTML=bar('Current plan',normal,d.cost,within)+bar('Local handoff',revised,d.cost+d.rate,viable)+`<p><b>${bottleneck}</b> sets the current finish. ${result.decision}</p>
        <p class="brief-state">${count}/4 checks · ${open?open+' missing brief fields':!within&&!viable?'Revise the plan':count<4?'Evidence pending':'Ready for a decision'}</p>`;
      brief=['APERTURE   /   DECISION BRIEF', ...fields.map(([id,label])=>label+' — '+(d[id]||'To confirm')),'',
       'PLANNING INPUTS',...factors.map(([id,label])=>label+' — '+d[id]),
       'One day to brief, three parallel tracks, two days to integrate, two pilot days, one review day. Local handoff saves at most one supply day.',
       '','FORECAST','Current plan — day '+normal+' at '+money(d.cost),'Local handoff — day '+revised+' at '+money(d.cost+d.rate),
       'Recovery margin — '+slack+' working days and '+money(unspent),'Current critical work — '+bottleneck,
       result.decision,'','SELF-REPORTED CHECKS',...gates.map((g,i)=>(checks[i].checked?'[x] ':'[ ] ')+g),'',
       'Reviewer decision and date ____________________','Reason and next experiment ____________________'].join('\n');
      prompt='Project review sheet\n\n'+brief+'\n\nDecision owner __________\nEvidence seen __________\nUnresolved risk __________\nChange tested __________\nDecision and follow-up __________';
      q('.brief-paper').textContent=brief
    }
    select.onchange=()=>{
      if(snapshot?.selection==='own'&&fields.some(([k])=>input(k).value.trim())&&!confirm('Replace your current brief with this example?')){select.value=snapshot.selection;return}
      apply(select.value)
    };
    q('#brief-new').onclick=()=>{if(confirm('Clear this brief and reset the estimate?')){apply('own');input('name').focus()}};
    for(const [id] of items)input(id).oninput=()=>{select.value='own';clearChecks();render()};
    for(const c of checks)c.onchange=render;
    for(const b of actions)b.onclick=()=>{
      const action=b.dataset.brief;if(action==='print'){window.print();return}
      if(action==='base'||action==='recovery'){projectDesk.offer(read(),action==='recovery');return}
      const ai=action==='prompt';supplyShop.exportFile('aperture-'+(ai?'review-sheet':'decision-brief')+'.txt',ai?prompt:brief)
    };
    if(snapshot){
      select.value=snapshot.selection;for(const [id] of items)input(id).value=Number.isNaN(snapshot.d[id])?'':snapshot.d[id];
      checks.forEach((c,i)=>c.checked=snapshot.flags[i]);render()
    }else apply('0')
  }
  function connect(page,root){
    const title=root.querySelector('h1')?.textContent?.trim();
    document.title='Aperture School of Technology · '+(page==='home'?'Programs & pricing':(title||'Programs & pricing')).slice(0,78);
    if(page==='future'){
      const target=root.querySelector('.future-intro');
      if(target){
        target.insertAdjacentHTML('afterend',`<div class="film-case"><span>Launch planning exercise</span><button class="brief-alt" id="film-choice">Apply the local handoff</button><a href="#enterprise">Use my numbers →</a></div>`);
        root.querySelector('#film-choice').onclick=()=>{
          root.querySelector('#future-reset').click();
          root.querySelector('[data-route="1"]').click();
          root.querySelector('#future-delay').focus({preventScroll:true})
        }
      }
    }
    if(page==='projects'){
      root.querySelector('.hero')?.insertAdjacentHTML('afterend','<div class="supply-bridge"><div><b>Running a real project?</b><p>Test a commercial launch or write a decision brief.</p></div><a href="#enterprise">Business workspace →</a><a href="#future">Simulate the launch →</a></div>')
    }
  }
  return {mount,connect,compute};
})();


const programFinder=(()=>{
  const paths=[
    ['subjects','School help','Math','K–12 • Numbers, fractions, ratios, algebra and linear models.','Free','#subjects/math'],
    ['subjects','School help','Reading','K–12 • Find details, understand a story and evaluate a claim.','Free','#subjects/reading'],
    ['subjects','School help','Writing','K–12 • Practice sentences, transitions, precision and revision.','Free','#subjects/writing'],
    ['subjects','School help','Science','K–12 • Plants, physical science, fair tests and data.','Free','#subjects/science'],
    ['subjects','School help','Social studies','K–12 • Geography, history, civics and sources.','Free','#subjects/social'],
    ['subjects','Programs','Course previews and kits','Explore camps, coding, custom instruction and project-based learning.','Free','#curriculum'],
    ['pathways','Application support','College and industry pathways','Prepare, match and practice with a fictional college or internship example.','Free','#pathways'],
    ['labs','Play','Skyline Robotics','Drive a robot or program a courier for three 3D missions.','Free','/robotics'],
    ['labs','Build','World Studio','Design a map, space station or city. Export 4K and OpenUSD files.','Free','/build'],
    ['labs','Explore','21 wonders','Explore the ancient, modern and natural wonders in 3D.','Free','/wonders'],
    ['coding','Technology','Technology guide','Scratch, Minecraft Education, Roblox Studio and NVIDIA Omniverse.','Free','#technology'],
    ['labs','Basketball','The last shot','Choose between two and three points in four games. Explore NBA Stats.','Free','#basketball'],
    ['business','Guided programs','Team workshops','Build a game together and test a scoring rule with your team.','Inquire','#instruction/teams'],
    ['pathways','Guided programs','Portfolio and interview clinics','Practice explaining a project in a small group.','Inquire','#instruction/clinics'],
    ['coding','Guided programs','Weekly coding and robotics','Develop a project with a coach at your own pace.','Inquire','#instruction/weekly'],
    ['business','Partnerships','Companies, colleges and schools','Explore a project partnership or a team workshop.','Inquire','#partnerships'],
    ['business','Business','Project tools','Plan a timeline, check GitHub evidence and export a task CSV for Asana.','Free','#tools'],
    ['business','Business','Launch simulator','Compare timing, cost and project risk.','Free','#future'],
    ['business','Business','Create a decision brief','Test a business project with your numbers.','Free','#enterprise'],
    ['business','Business','Decision room','Stress-test a delay and compare plans before a project review.','Free','#prompts'],
    ['business','Business','Operations pilot','Find duplicate orders before release.','Free','#delivery'],
    ['portfolio','Portfolio','Portfolio builder','Draft a one-page project case study.','Free','#portfolio/edit'],
    ['portfolio','Portfolio','Portfolio example','Inspect results from a library seat finder.','Free','#portfolio'],
    ['supplies','Supplies','Project essentials','Optional books, project supplies and boards.','From $12.95','#essentials'],
    ['supplies','Supplies','Software and editors','Get the tools for your first prototype.','Free','#essentials/free']
  ];
  const groups={all:'All options',subjects:'School subjects',digital:'Digital kits',pathways:'Application support',sessions:'Coaching',camps:'Camps',business:'Business',coding:'Coding',labs:'Labs',portfolio:'Portfolio',kits:'Practice kits',supplies:'Supplies'};
  function options(){
    const data=paths.map(([category,label,name,description,price,href])=>({category,label,name,description,price,href,amount:price==='Free'?0:price==='Inquire'?Infinity:12.95}));
    for(const item of courseCatalog.items)data.push({category:'digital',label:'Digital kit',name:item.name,description:item.type+' · '+item.pitch,price:item.price?'$'+item.price+' preview':'Play free',amount:item.price,href:item.price?'#kits/'+item.id:item.id==='brick-span'?'/span-play':'/orbit-play'});
    for(const category of ['sessions','camps','coding','labs','kits']){
      for(const [i,item] of apertureCatalog.items(category).entries()){
        const demo=category==='kits',price=demo?'Free demo':item.price+(item.estimated?' est.':'');
        const description=[item.minutes?item.minutes+' min':item.level||'',item.note].filter(Boolean).join(' · ');
        data.push({category,label:groups[category],name:item.name,description,price,amount:demo||price==='Free'?0:Number(item.price.slice(1)),detail:category+'/'+i})
      }
    }
    return data
  }
  function entry(){
    const sessions=apertureCatalog.items('sessions');
    return `<div class="ap-jump" aria-label="Program shortcuts" role="group"><button id="program-open" type="button" aria-haspopup="dialog">
     <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Find a program</button>
     <div class="quick-rates"><span>1:1 sessions</span>${sessions.map((s,i)=>`<div class="aq-rate"><button type="button" data-fast="sessions/${i}" aria-label="${s.minutes} min · coaching details">${s.minutes} min</button><a data-product="${s.minutes}" aria-label="Book ${s.minutes} minutes for ${s.price}" href="/book?minutes=${s.minutes}">${s.price}</a></div>`).join('')}</div>
     <a class="quick-shop" href="#essentials">Shop essentials <span aria-hidden="true">↗</span></a></div>
     <dialog id="program-search" aria-labelledby="finder-title"><div class="finder-head"><h2 id="finder-title">Find your next project</h2><button type="button" id="program-close" aria-label="Close program finder">×</button></div>
       <div class="finder-filters"><label><span>Search</span><input autofocus id="program-query" type="search" placeholder="Python, interview, business…"></label><label>Program<select id="program-type">${Object.entries(groups).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
       <label>Budget<select id="program-budget"><option value="any">Any budget</option><option value="0">Free only</option><option value="250">Up to $250</option><option value="300">Up to $300</option></select></label></div>
       <div class="finder-info"><p role="status" id="program-count"></p><button type="button" class="brief-alt" id="program-reset">Reset</button></div>
       <div id="program-matches"></div><small>Guided camps cost ${campSeason.amount()} per learner. An adult registers and receives confirmation by email before payment.</small></dialog>`
  }
  function connect(root){
    const q=s=>root.querySelector(s),panel=q('#program-search');if(!panel)return;
    const trigger=q('#program-open'),search=q('#program-query'),type=q('#program-type'),budget=q('#program-budget'),all=options();
    const open=key=>root.querySelector('.rate-line[data-detail="'+key+'"]')?.click();
    for(const b of root.querySelectorAll('[data-fast]'))b.onclick=()=>open(b.dataset.fast);
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    function filter(){
      const words=normalize(search.value.trim()).split(/\s+/),results=all.filter(o=>(type.value==='all'||type.value===o.category)&&(budget.value==='any'||o.amount<=Number(budget.value))&&words.every(w=>normalize([o.name,o.label,o.description,o.price,o.href==='#tools'?'Gantt dependencies handoff scheduling Vercel Codex blockers budget staffing':''].join(' ')).includes(w)));
      q('#program-count').textContent=results.length?(results.length+' '+(results.length===1?'option':'options')):'No matches. Try a shorter search or reset.';
      q('#program-matches').innerHTML=results.map(o=>{const inner=`<span><small>${o.label}</small><strong>${o.name}</strong><em>${o.description}</em></span><b>${o.price} →</b>`;
        return o.href?`<a href="${o.href}">${inner}</a>`:`<button type="button" data-match="${o.detail}">${inner}</button>`
      }).join('');
      q('#program-matches').scrollTop=0;
    }
    trigger.onclick=()=>{q('.watch video')?.pause();filter();panel.showModal();search.focus()};
    const heroButton=q('[data-discover]');
    if(heroButton)heroButton.onclick=()=>{q('#program-reset').click();trigger.onclick();panel.addEventListener('close',()=>{if(!document.querySelector('dialog[open]')&&heroButton.isConnected)heroButton.focus({preventScroll:true})},{once:true})};
    q('#program-close').onclick=()=>panel.close();search.oninput=filter;type.onchange=budget.onchange=filter;
    q('#program-reset').onclick=()=>{search.value='';budget.value='any';type.value='all';filter();search.focus()};
    q('#program-matches').onclick=e=>{
      const b=e.target.closest('[data-match],a');if(!b)return;
      panel.close();
      if(b.dataset.match)open(b.dataset.match)
    };
    panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
  }
  return {entry,connect,options}
})();

;
'use strict';
// Product references are public links. No cart, session, personal info or referral code leaves the page.
const supplyShop=(()=>{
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

;
'use strict';
// Fixed test fixtures and explicit rules make every result reproducible without a server.
const projectLab=(()=>{
  const axis=(label,values,names=values.map(String))=>({label,values,names});
  const specs=[
    ['Late jumps','Recover intended jumps without accepting an extra tap on the way down.','Input tolerance',
      [axis('Grace, milliseconds',[50,100,200]),axis('Input delay, ms',[0,25,45]),axis('Display rate, fps',[30,60,120])],
      'Round the input time up to the next display frame. Only taps inside the grace period count. The first five players intended to jump. The last three taps were accidental.',
      'Compare the last intended tap with the first accidental tap. A bigger window can introduce false positives.',[0,1,0],
      (grace,delay,fps)=>[4,15,26,47,74,131,146,170].map((ms,i)=>{
        const t=Math.ceil((ms+delay)*fps/1000)*1000/fps,jump=t<=grace;
        return ['Tap '+(i+1)+' · '+ms+' ms',Math.round(t)+' ms · '+(jump?'jump':'ignore'),jump===(i<5),i<5?'Intended jump':'Ignore the extra tap']
      })],
    ['Noisy sensor data','Separate real spikes from sensor noise without losing a true event.','Data quality',
      [axis('Alert threshold',[5,10,16]),axis('Window size',[1,3,5]),axis('Sensor drift',[0,3,7])],
      'Each five-minute sample is centered on a known event or quiet interval. Add the drift to each value, average the chosen central window and alert at or above the threshold.',
      'A long window can hide brief spikes. High drift can make normal samples look urgent.',[1,0,1],
      (threshold,width,drift)=>[[[1,2,15,2,1],false],[[1,10,15,11,1],true],[[2,3,4,2,1],false],[[3,13,12,11,4],true],[[0,2,8,2,2],false],[[2,11,10,9,2],true]].map(([set,truth])=>{
        const start=(5-width)/2,mean=set.slice(start,start+width).reduce((s,x)=>s+x+drift,0)/width,alert=mean>=threshold;
        return [set.join(' · '),mean.toFixed(1)+' · '+(alert?'alert':'quiet'),alert===truth,truth?'Known event':'Quiet interval']
      })],
    ['Race timing under load','Recover delayed finishes, reject duplicate packets and keep the memory budget.','Network timing',
      [axis('Late window, ms',[60,120,220]),axis('Recent IDs stored',[4,8,16]),axis('Memory budget, bytes',[160,256,640])],
      'A finish is valid if the official event arrives in time. Ignore a duplicate if its original ID is still in the cache. Allow 32 bytes per stored ID and keep the wait under 200 ms.',
      'Choose the smallest cache that still recognizes the oldest duplicate. Check latency and memory separately.',[0,1,1],
      (window,cache,memory)=>[...[41,84,114].map((lat,i)=>['Racer '+(i+1),lat+' ms late',lat<=window,'Within the late window']),...[3,7].map(g=>['Duplicate after '+g+' IDs',g<cache?'ignored':'recounted',g<cache,'Ignore repeat IDs']),['Buffer',cache*32+' bytes',cache*32<=memory,'At most '+memory+' bytes'],['Wait',window+' ms',window<200,'Under 200 ms']]],
    ['An automated greenhouse','Schedule harvests around water, building supplies and a maintenance window.','Resource planning',
      [axis('Growing beds',[3,5,7]),axis('Water per bed',[2,3,5]),axis('Available water',[12,18,24])],
      'Each bed uses four blocks and two minutes of work. Up to three water units per bed improve yield. Each unit adds two harvest units per bed. Extra water is wasted.',
      'Separate the crop target from water capacity. Compare marginal yield before adding a bed.',[2,1,1],
      (beds,drink,supply)=>[['Harvest',beds*Math.min(drink,3)*2+' units',beds*Math.min(drink,3)*2>=30,'At least 30 units'],['Water',beds*drink+' units',beds*drink<=supply,'At most '+supply+' units'],['Blocks',beds*4,beds*4<=24,'At most 24 blocks'],['Maintenance',beds*2+' min',beds*2<=12,'Finish in 12 minutes']]],
    ['Last-mile dispatch','Deliver all three loads, keep the battery reserve and meet a pickup window.','Fleet operations',
      [axis('Route',[0,1,2],['Short & steep','Level route','Long detour']),axis('Drive power',[1,2,3],['Economy','Balanced','Fast']),axis('Charge at start, %',[62,80,100])],
      'The three legs take 2, 3 and 4 minutes before the route and power factors. Steep, level and detour routes multiply time by 0.9, 1 and 1.35. Their battery costs are 18, 12 and 16 points per leg. Each extra power level saves 16% of time and adds four points of drain per leg. Allow a 1, 2 or 3 point load penalty.',
      'The steep shortcut costs more energy. Compare the last stop with the reserve before increasing power. This is a planning model, separate from the sensor trials.',[0,2,1],
      (route,power,charge)=>{
        let t=0,c=charge;
        return [2,3,4].map((d,i)=>{
          t+=d*[.9,1,1.35][route]*(1-(power-1)*.16);c-=[18,12,16][route]+4*(power-1)+i+1;
          return ['Stop '+(i+1),t.toFixed(2)+' min · '+c+'% left',c>=20&&t<=[3,5,8][i],'By minute '+[3,5,8][i]+', ≥20% charge']
        })
      }],
    ['Accessible rendering','Preserve readable cues when the visual workload spikes.','Frame budgets',
      [axis('Particle load',[1,3,6],['Low','Medium','High']),axis('Cue mode',[0,1,2],['Color only','Shape + text','Flashing']),axis('Target fps',[30,45,60])],
      'Each scene has a fixed base frame cost. Add the particle load in milliseconds and one millisecond for shape and text. Compare with 1,000 divided by the target frame rate. This project requires at least 45 fps, a non-color cue and no flashing.',
      'Keep shape and text. Reduce decorative rendering before removing information.',[2,0,2],
      (fx,mode,fps)=>[...[9,12,15,11].map((n,i)=>['Scene '+(i+1),n+' + '+(fx+Number(mode===1))+' ms',n+fx+Number(mode===1)<=1000/fps,'≤ '+(1000/fps).toFixed(2)+' ms']),['Alternative cue',['Color only','Shape and text','Flashing'][mode],mode===1,'Shape and text'],['Frame rate',fps+' fps',fps>=45,'At least 45 fps']]],
    ['Offline edits collide','Merge edits from two devices and preserve the decision history.','Data integrity',
      [axis('Conflict policy',[0,1,2],['Last write','Review changes','Duplicate task']),axis('ID cache',[2,5,8]),axis('Review capacity',[1,2,4])],
      'Two fields have conflicting edits. Each needs a separate review. A retry after four newer events needs at least five remembered IDs. Each remembered ID uses 40 bytes of the 240-byte working limit.',
      'Fast writes can erase another contributor’s work. Save a review slot for each conflict.',[0,1,1],
      (mode,cache,capacity)=>[['Due date',['Overwritten','Held for review','Two copies'][mode],mode===1,'Keep one task and both edits'],['Owner',['Overwritten','Held for review','Two copies'][mode],mode===1,'Keep a review history'],['Replay',cache>4?'Ignored':'Applied twice',cache>4,'Reject a retry after four newer IDs'],['Memory',cache*40+' bytes',cache*40<=240,'At most 240 bytes'],['Reviews',capacity+' slots',mode===1&&capacity>=2,'Review both fields']]],
    ['A campus event change','Move a group through a step-free route before the venue closes.','Queue management',
      [axis('Entrance',[0,1,2],['Steps','East ramp','West lift']),axis('Group size',[4,10,18]),axis('Minutes available',[6,9,12])],
      'The stairs, ramp and lift take 3, 5 and 4 minutes to reach. Each entry batch adds two minutes. The entrances process 12, 8 and 4 people per batch. Everyone must use a step-free route without splitting across entrances.',
      'A shorter walk may hide a longer queue. This exercise models event entry separately from the route map.',[2,1,1],
      (gate,size,minutes)=>{
        const batches=Math.ceil(size/[12,8,4][gate]),end=[3,5,4][gate]+2*batches;
        return [['Entry',['Steps','East ramp','West lift'][gate],gate!==0,'Step-free access'],['Queue',batches+' batches',batches<=3,'At most three batches'],['Arrival',end+' min',end<=minutes,'By minute '+minutes]]
      }],
    ['The missing collision','Detect a fast object passing through a thin target without exhausting CPU time.','Physics simulation',
      [axis('Speed, px / frame',[10,24,40]),axis('Physics substeps',[1,3,5]),axis('Frame budget, ms',[8,12,16])],
      'A moving point travels from zero to the selected speed within one frame. Five targets start at different fractions of that distance and extend 8 px. A hit requires a sampled position inside the target. Rendering costs 5 ms and each step costs 2 ms.',
      'Look for a target between samples. More sampling can fix a miss but exceed the frame budget.',[2,0,1],
      (speed,steps,budget)=>[...[.01,.22,.39,.57,.75].map((q,i)=>{
        const x=q*speed,hit=Array.from({length:steps},(_,k)=>(k+1)*speed/steps).find(z=>z>=x&&z<=x+8);
        return ['Target '+(i+1)+' · '+x.toFixed(1)+' px',hit?'Hit at '+hit.toFixed(1)+' px':'Missed',Boolean(hit),'Sample inside 8 px']
      }),['Frame cost',5+steps*2+' ms',5+steps*2<=budget,'At most '+budget+' ms']]]
  ];
  function evaluate(i,choice){
    const spec=specs[i];if(!spec||choice.length!==3||choice.some(n=>!Number.isInteger(n)||n<0||n>2))throw Error('Unknown test settings');
    const labels=spec[3].map((x,n)=>x.names[choice[n]]),rows=spec[7](...choice.map((v,n)=>spec[3][n].values[v]));
    const passed=rows.filter(r=>r[2]).length;return {labels,rows,passed,ok:passed===rows.length}
  }
  function search(i,choice){
    let candidates=[];for(let n=0;n<27;n++){
      const options=[Math.floor(n/9),Math.floor(n/3)%3,n%3],r=evaluate(i,options);
      if(r.ok)candidates.push({options,labels:r.labels,changed:options.reduce((a,v,j)=>a+Number(v!==choice[j]),0),distance:options.reduce((a,v,j)=>a+Math.abs(v-choice[j]),0)})
    }
    return candidates.sort((a,b)=>a.changed-b.changed||a.distance-b.distance)
  }


  const style=[
    ['#2f3158','#45497a','#ffb27e','#e4edb1'],['#123f41','#126661','#cdff83','#85ded0'],['#15264b','#254375','#ff9578','#ffe192'],
    ['#133f32','#176146','#deee9c','#91d6c1'],['#0d3230','#13554e','#cced6f','#fee3ac'],['#402558','#67437e','#ffbd87','#e1c3ff'],
    ['#1c3749','#235b70','#8be2eb','#c9ff9f'],['#283841','#384e5f','#86e3ca','#ffe2a2'],['#142457','#233f75','#d2f87a','#82ccff']
  ];
  function visual(i,options=specs[i][6],slot='tile'){
    const [bg,panel,c,d]=style[i],path=(s,k=c,width=4,more='')=>`<path d="${s}" fill="none" stroke="${k}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
    const box=(x,y,w,h,k=c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${k}"/>`;
    const dot=(x,y,r,k=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`;
    const repeat=(count,fn)=>Array.from({length:count},(_,j)=>fn(j)).join('');
    const [a,b,z]=options,uid='scene-'+slot+i;
    let art='';
    if(i===0){
      art=repeat(4,j=>box(11+j*91,150-27*j,58,36,panel)+box(11+j*91,150-27*j,58,7,c))+
       path('M47 136 Q96 '+(24+a*15)+' 138 108 T232 83 Q282 2 311 46',d,3,'stroke-dasharray="5 8"')+box(118+25*b,69-11*z,24,24,d,5)+dot(135+25*b,77-11*z,2.3,bg)+dot(306,37,11,c);
    }else if(i===1){
      art=repeat(5,k=>path('M38 '+(47+k*24)+'h281','#ffffff26',1))+repeat(17,k=>{const y=121-16*Math.sin(k*1.27)-(k===5||k===12?56:0)-z*9;return box(42+k*16,y,10,153-y,k===5||k===12?d:panel,2)+dot(47+k*16,y-4,3.8,c)})+path('M34 '+(115-a*24)+'h284',c,2,'stroke-dasharray="5 8"');
    }else if(i===2){
      art=path('M-20 170 Q142 171 167 82T395 76',panel,88)+path('M-20 170 Q142 171 167 82T395 76',d,3,'stroke-dasharray="21 13"')+path('M-20 132 Q112 127 140 53T370 24',c,4);
      art+=repeat(3,k=>`<g transform="translate(${67+k*75+(k===0?15*a:0)},${139-k*42+z*6}) rotate(${[-14,-52,8][k]})">${box(-18,-11,36,22,k===1?c:d,6)}${box(-7,-9,16,18,bg,4)}${box(9,-5,4,10,'#fff')}</g>`);
    }else if(i===3){
      art=repeat(3+2*a,j=>{let x=118+50*(j%3)-36*Math.floor(j/3),y=58+16*(j%3)+31*Math.floor(j/3);return `<g transform="translate(${x} ${y})"><path d="M0 0l45 15-32 19-45-15z" fill="${d}"/><path d="M-32 19l45 15 32-19v17l-32 19-45-15z" fill="${panel}" stroke="${d}"/>${path('M6 14v-'+(11+b*5),c,4)}${dot(2,-1-b*4,6,c)}${dot(13,-7-b*4,8,c)}</g>`});
    }else if(i===4){
      art=path('M28 143h72V60h125v85h92',d,4,'stroke-dasharray="8 7"')+dot(29,143,9,c)+dot(317,145,9,c)+box(260,35,49,30,panel)+box(264,39,13+7*z,22,c)+box(308,44,6,12,c)+`<g transform="translate(${114+25*a} 49) rotate(-9)">${box(-36,-10,79,58,bg,11)}${box(-30,-9,66,53,c,9)}${box(-22,-2,50,28,bg,9)}${dot(-9,12,5,d)}${dot(16,12,5,d)}${box(-41,1,9,36,d)}${box(39,1,9,36,d)}</g>`;
    }else if(i===5){
      art=repeat(4+a*3,j=>dot(165+113*Math.sin(j*1.46),93+61*Math.cos(j*3.51),3+j%3,d))+box(96,36,157,112,panel,18)+path('M129 112l43-54 45 54z',c,6)+dot(172,93,8,d)+box(129,128,88,6,d,2);
    }else if(i===6){
      art=path('M58 96 H85Q110 96 110 71T135 45H216Q238 45 238 71T260 96H298',d,4)+path('M58 96 H85Q110 96 110 121T135 147H216Q238 147 238 121T260 96H298',c,4)+dot(55,96,14,d)+dot(292,96,14,c)+box(141,22,64,46,d,6)+box(148,28,50,32,bg)+box(141,124,64,46,c,6)+box(148,130,50,32,bg)+repeat(3,j=>box(157,34+j*8,19+(j+a)%3*6,3,d,1)+box(157,136+j*8,21+(j+b)%3*6,3,c,1));
    }else if(i===7){
      art=repeat(20,j=>box(35+(j%5)*59,21+Math.floor(j/5)*42,43,28,panel,6))+path(a===0?'M27 99h196V57h99':a===1?'M27 99h75V15h111v42h109':'M27 99h65v42h124V57h106',c,6)+dot(27,99,10,d)+dot(322,57,10,d)+repeat(3+jmod(b),k=>dot(40+9*k,80,3.2,d));
    }else{
      art=box(258,25,10,129,d,4)+path('M37 137L295 36',d,2,'stroke-dasharray="5 8"')+repeat(5+2*b,j=>dot(53+24*j,131-9.4*j,3+j*.84,c))+dot(261,49,17,c)+repeat(8,j=>path('M'+(261+26*Math.cos(j*.785))+' '+(49+26*Math.sin(j*.785))+'l'+12*Math.cos(j*.785)+' '+12*Math.sin(j*.785),c,3));
    }
    function jmod(x){return x*2}
    return `<svg class="lab-art" viewBox="0 0 350 190" aria-hidden="true"><defs><pattern id="${uid}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#ffffff30"/></pattern></defs><rect width="350" height="190" fill="${bg}"/><rect width="350" height="190" fill="url(#${uid})"/>${art}</svg>`
  }
  const recent=new Map();
  function gallery(root){
    const results=root.querySelector('#results');if(!results)return;
    results.classList.add('lab-gallery');
    [...results.children].forEach((el,i)=>{
      const [name,desc,area]=specs[i];
      el.insertAdjacentHTML('afterbegin',`<a class="lab-poster" href="#project/${i}" aria-label="Try ${name}">${visual(i)}<small>${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${area}</small></a>`);
      el.querySelector('p').innerHTML=`<b>${name}.</b> ${desc} <small>${tracks[i][2]}</small>`;
      el.querySelector('a.button').textContent='Run experiment';
    });
    const controls=root.querySelector('.controls');
    if(controls){
      controls.insertAdjacentHTML('beforeend','<button type="button" id="lab-clear" class="brief-alt">Reset filters</button><span id="lab-count" role="status">9 projects</span>');

      const search=controls.querySelector('[data-search]'),filter=controls.querySelector('[data-filter]');

      controls.querySelector('#lab-clear').onclick=()=>{search.value='';filter.value='All';search.dispatchEvent(new Event('input'));search.focus()}
    }
  }
  function experiment(i,root){
    const [title,desc,tag,axes,rule,hint,initial]=specs[i];let values=initial.slice(),last=null;
    const block=document.createElement('section');block.className='lab-bench';
    block.innerHTML=`<div class="lab-main"><div class="lab-scene"></div><div class="lab-editor"><div class="mini-tag">${tag} · Simulation</div><h2>${title}</h2><p>${desc}</p>
    <div class="lab-axes">${axes.map(({label,names},k)=>`<label>${label}<select id="setting-${k}" data-axis="${k}">${names.map((n,j)=>`<option value="${j}">${n}</option>`).join('')}</select></label>`).join('')}</div>
    <details><summary>Rules and assumptions</summary><p>${rule}</p></details></div></div>
    <div class="lab-out"><div class="lab-feedback" role="status"></div><div class="lab-matrix"></div>
    <div class="lab-tools"><button data-try="solve">Find a passing setup</button><button class="secondary" data-try="pin">Pin run</button><button class="secondary" data-try="reset">Reset</button><button class="secondary" data-try="download">Save evidence ↓</button></div>
    <p class="lab-hint" role="status"></p><div class="lab-comparison"></div>
    <details class="lab-table"><summary>Inspect each check</summary><table><thead><tr><th>Test</th><th>Observed</th><th>Required</th><th>Result</th></tr></thead><tbody></tbody></table></details>
    <div class="lab-links"><a href="#pace/${i}">Plan this build →</a><a href="#essentials/${['scratch','python','free','free','hardware','free','automate','pi','python'][i]}">Tools &amp; supplies →</a><a href="#portfolio/lab-${i}">Write a case study →</a></div></div>`;
    const anchor=root.querySelector('.hero');if(!anchor)return;anchor.after(block);
    const q=s=>block.querySelector(s),controls=Array.from(block.querySelectorAll('[data-axis]'));
    const run=()=>evaluate(i,values);
    function redraw(){
      controls.forEach((el,k)=>el.value=String(values[k]));
      const r=run();
      recent.set(i,{title:tracks[i][0],audience:desc,test:rule.slice(0,270),result:`Simulation · ${last?("Before "+last.passed+"/"+last.rows.length+". "):""}${r.passed}/${r.rows.length} checks passed with ${axes.map((a,k)=>a.label+" = "+r.labels[k]).join(", ")}.${r.ok?"":" Recheck "+r.rows.find(row=>!row[2])[0]+"."}`});
      q('.lab-scene').innerHTML=visual(i,values,'active')+`<span>${r.passed} / ${r.rows.length} checks</span>`;
      q('.lab-hint').textContent='';
      q('.lab-feedback').innerHTML=`<b>${r.ok?'All checks pass':(r.rows.length-r.passed)+' to resolve'}</b> <span>${r.ok?'Try the next constraint. Can you keep the result?':hint}</span>`;
      q('.lab-matrix').innerHTML=r.rows.map(([k,a,ok])=>`<span class="${ok?'meets':'misses'}" title="${k} · ${a}"><span aria-hidden="true">${ok?'✓':'×'}</span> ${k}</span>`).join('');
      q('tbody').innerHTML=r.rows.map(([k,a,ok,y])=>`<tr><th scope="row">${k}</th><td>${a}</td><td>${y}</td><td>${ok?'Pass':'Miss'}</td></tr>`).join('');
      q('.lab-comparison').innerHTML=last?`<b>Pinned run · ${last.passed}/${last.rows.length}</b><span>${last.labels.join(' / ')}</span><b>Now · ${r.passed}/${r.rows.length}</b><span>${r.labels.join(' / ')}</span>`:'';
      q('[data-try="pin"]').textContent=last?'Replace pinned run':'Pin run';
    }
    function save(){
      const table=[['Project','Run','Setting 1','Setting 2','Setting 3','Test','Observed','Required','Result']];
      for(const [label,r] of [['Pinned',last],['Current',run()]]){
        if(!r)continue;
        for(const [check,value,pass,required] of r.rows)table.push([tracks[i][0]+' simulation',label,...axes.map((a,k)=>a.label+' = '+r.labels[k]),check,value,required,pass?'Pass':'Miss'])
      }
      supplyShop.exportFile('aperture-lab-'+(i+1)+'.csv',table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n','text/csv');
    }
    controls.forEach((el,k)=>el.onchange=()=>{values[k]=Number(el.value);redraw()});
    q('[data-try="solve"]').onclick=()=>{
      const variants=search(i,values);if(!variants.length){q('.lab-hint').textContent='No setting passes all checks.';return}
      const {options,changed}=variants[0];if(!last)last=run();values=options.slice();redraw();
      q('.lab-hint').textContent=variants.length+' of 27 combinations pass. '+(changed?'Changed '+changed+' of 3 settings, the fewest needed. Compare the two runs.':'Your setup already passes.')
    };
    q('[data-try="pin"]').onclick=()=>{last=run();redraw()};
    q('[data-try="reset"]').onclick=()=>{last=null;values=initial.slice();redraw()};
    q('[data-try="download"]').onclick=save;redraw()
  }
  function mount(page,id,root){
    if(page==='coding')gallery(root);
    if(page==='project'&&/^[0-8]$/.test(id))experiment(Number(id),root);
  }
  return {mount,specs,evaluate,search,report:i=>recent.get(i)};
})();

;
'use strict';
// A bounded, deterministic plan model. No DOM, network, storage or model dependency.
const projectEngine=(()=>{
 const profiles=[
   ['Open a repair hub',10,9200,'Can a second repair counter open on time and clear the day’s backlog?',[
    ['Set service targets','Operations',1,450,[],'Agree on a maximum wait of 15 minutes and 24 completed repairs per day.'],
    ['Set up the parts bench','Facilities',3,700,[0],'Simulate a return and replace a missing part from the reserve bin.'],
    ['Connect the booking system','Developer',4,680,[0],'Book the last time twice and confirm only one person can reserve it.'],
    ['Train the opening shift','Team lead',2,480,[1],'Three staff members can open, assign and close a trial repair.'],
    ['Run the peak-hour trial','Quality lead',2,790,[2,3],'Serve 24 simulated arrivals. Check the waiting time and the unserved count.'],
    ['Decide whether to open','Sponsor',1,500,[4],'Attach trial results and name the person who will stop the rollout if waits grow.']
   ]],
   ['Launch a ticket exchange',12,12000,'Can fans transfer a ticket without either person losing access or admitting two people?',[
    ['Map ticket ownership','Product lead',1,650,[],'Walk through transfer, cancellation and duplicate entry.'],
    ['Design the transfer flow','Designer',3,550,[0],'A keyboard user can start and undo a transfer.'],
    ['Build the ticket ledger','Engineer',4,890,[0],'Replaying the same transfer produces a single change.'],
    ['Test offline scanning','Venue staff',3,740,[0],'Simulate a lost connection and rejoin without duplicate entry.'],
    ['Rehearse a sold-out event','QA lead',3,840,[1,2,3],'Resolve all duplicate scans and count valid entries against capacity.'],
    ['Approve the pilot','Event director',1,660,[4],'Save a rollback plan and a decision with the trial results.']
   ]],
   ['Map the heat on a city block',14,6900,'Which sidewalk needs shade first when budgets cover only one block?',[
    ['Choose the survey area','Planner',1,380,[],'Agree on three sites, measurement times and a comparison block.'],
    ['Calibrate the sensors','Lab team',2,640,[0],'Paired readings at the same location differ by less than 0.5 °C.'],
    ['Map access and shade','Survey team',3,450,[0],'Mark existing shade, step-free routes and gaps on all three sites.'],
    ['Record midday readings','Analyst',4,410,[1],'Label missing readings and exclude incomplete periods from the comparison.'],
    ['Compare two designs','Designer',3,530,[2,3],'Show the change in shaded walking distance for each design.'],
    ['Present the tradeoff','Planner',1,500,[4],'Explain the recommended block and one uncertainty that could change the decision.']
   ]],
   ['My project',7,2000,'',[
    ['Define the outcome','Lead',1,100,[],'Record who needs the result and how to measure it.'],
    ['Build a first version','Builder',3,300,[0],'Demonstrate one complete use case.'],
    ['Check the result','Reviewer',1,150,[1],'Repeat a test and record whether it passed.']
   ]]
 ];
 // Create a separate, unverified schedule from the business brief. Do not invent per-task rates.
 function fromBrief(d,recover=false){
   const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f]+/g,' ').trim();
   const plan={format:1,title:clean(d.name)||'Business project',objective:clean(d.test),capacity:3,
     budget:d.budget,due:d.days,fixed:d.cost+(recover?d.rate:0)};
   const tasks=[
     ['Agree on the brief','Project lead',1,[],clean(d.customer)?'Confirm the goal with '+clean(d.customer)+'.':'Confirm the users, outcome and deadline.'],
     ['Build the change','Delivery team',d.build,[0],'Run the new workflow end to end with a test order.'],
     [recover?'Recover the supply delay':'Prepare supplies','Supply lead',Math.max(1,d.supply+d.delay-(recover?1:0)),[0],
       'Confirm capacity and review this risk. '+(clean(d.risk)||'Record the main risk.')],
     ['Train the team','Training lead',d.training,[0],'The team demonstrates both the normal and fallback workflow.'],
     ['Integrate the work','Operations',2,[1,2,3],'Check the fallback. '+(clean(d.escape)||'Assign someone to restore the previous process.')],
     ['Run the pilot','Quality lead',2,[4],clean(d.test)||'Define a measurable pilot target before review.'],
     ['Review the decision','Sponsor',1,[5],(clean(d.lead)||'The decision owner')+' reviews the pilot results and records whether to proceed.']
   ];
   plan.tasks=tasks.map(([name,role,days,needs,check],id)=>({id,name,role,days,rate:0,needs,check,note:'',passed:false}));
   validate(plan);return plan;
 }
 const keys=(v,names)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===names.length&&names.every(k=>Object.hasOwn(v,k));
 const ok=(test,msg)=>{if(!test)throw new Error(msg)};
 const num=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const text=(s,n,empty=false)=>typeof s==='string'&&s.length<=n&&(empty||s.trim())&&!/[\u0000-\u001f\u007f]/.test(s);
 const clone=o=>JSON.parse(JSON.stringify(o));
 function example(i=0){
   const [title,due,budget,objective,tasks]=profiles[i];
   return {format:1,title,objective,capacity:2,budget,due,tasks:tasks.map(([name,role,days,rate,needs,check],id)=>({id,name,role,days,rate,needs:[...needs],check,note:'',passed:false}))}
 }
 function validate(plan){
   ok(keys(plan,['format','title','objective','capacity','budget','due','tasks',...(plan&&Object.hasOwn(plan,'fixed')?['fixed']:[])])&&plan.format===1,'Choose an Aperture project file saved from Tools.');
   ok(text(plan.title,68)&&text(plan.objective,180,true),'Enter a project name and keep the goal under 181 characters.');
   ok(num(plan.capacity,1,4)&&num(plan.due,1,365)&&num(plan.budget,0,100000000)&&(!Object.hasOwn(plan,'fixed')||num(plan.fixed,0,200000000)),'Use 1–4 slots, a deadline of 1–365 working days and whole-dollar costs.');
   ok(Array.isArray(plan.tasks)&&num(plan.tasks.length,1,12),'Use between 1 and 12 tasks.');
   const ids=new Set();
   for(const t of plan.tasks){
     ok(keys(t,['id','name','role','days','rate','needs','check','note','passed'])&&num(t.id,0,999999)&&!ids.has(t.id),'Each task needs a unique ID.');
     ids.add(t.id);
     ok(text(t.name,60)&&text(t.role,36)&&text(t.check,200)&&text(t.note,300,true),'Enter a task, owner and acceptance test within the character limits.');
     ok(num(t.days,1,730)&&num(t.rate,0,99999),'Use 1–730 days and a daily cost between $0 and $99,999.');
     ok(Array.isArray(t.needs)&&new Set(t.needs).size===t.needs.length&&t.needs.length<=11,'List each prerequisite only once.');
     ok(typeof t.passed==='boolean'&&(!t.passed||t.note.trim().length>=8),'Record what you observed before marking a test as passed.');
   }
   const names=new Set(plan.tasks.map(t=>t.name.trim().toLowerCase()));
   ok(names.size===ids.size,'Use a distinct name for each task.');
   const sorted=[],seen=new Set();
   for(const t of plan.tasks)ok(t.needs.every(id=>ids.has(id)),'Remove missing prerequisites.');
   while(sorted.length<ids.size){
     const ready=plan.tasks.filter(t=>!seen.has(t.id)&&t.needs.every(id=>seen.has(id)));
     ok(ready.length,'This would create a loop. Remove a prerequisite and try again.');
     for(const t of ready){sorted.push(t);seen.add(t.id)}
   }
   const passed=new Set();
   for(const t of sorted)if(t.passed){
     ok(t.needs.every(id=>passed.has(id)),'Check the prerequisites before recording this result.');
     passed.add(t.id)
   }
   return sorted;
 }
 function resetAfter(tasks,id,includeSelf=true){
   const changed=new Set([id]);
   for(let n=0;n<tasks.length;n++)for(const t of tasks)if(t.needs.some(k=>changed.has(k)))changed.add(t.id);
   for(const t of tasks)if(changed.has(t.id)&&(includeSelf||t.id!==id))t.passed=false;
   return changed;
 }
 function evaluate(plan){
   const sorted=validate(plan);
   const by=new Map(sorted.map(t=>[t.id,t])),next=new Map(sorted.map(t=>[t.id,sorted.filter(o=>o.needs.includes(t.id))]));
   const tail=new Map();
   for(const t of [...sorted].reverse())tail.set(t.id,t.days+Math.max(0,...next.get(t.id).map(o=>tail.get(o.id))));
   const urgency=(a,b)=>tail.get(b.id)-tail.get(a.id)||a.id-b.id;
   const rules=[['Long chain first',urgency],['More follow-up tasks first',(a,b)=>next.get(b.id).length-next.get(a.id).length||urgency(a,b)],['Short task first',(a,b)=>a.days-b.days||urgency(a,b)]];
   const effort=sorted.reduce((n,t)=>n+t.days,0);
   function trial(slots,[rule,priority]){
     const waiting=new Set(sorted),end=new Map(),lanes=Array(slots).fill(0),bars=[];
     let now=0;
     while(waiting.size){
       const ready=[...waiting].filter(t=>t.needs.every(id=>end.get(id)<=now)).sort(priority);
       for(const t of ready){
         const lane=lanes.findIndex(d=>d<=now);if(lane<0)break;
         const earliest=Math.max(0,...t.needs.map(id=>end.get(id)));
         const finish=now+t.days;
         bars.push({...t,start:now,end:finish,lane,wait:now-earliest});
         waiting.delete(t);end.set(t.id,finish);lanes[lane]=finish;
       }
       if(waiting.size){
         now=Math.min(...lanes.filter(d=>d>now));ok(Number.isFinite(now),'This plan cannot be scheduled.');
       }
     }
     return result(slots,rule,bars);
   }
   function result(slots,rule,bars){
     const days=Math.max(...bars.map(t=>t.end)),last=bars.find(t=>t.end===days);
     const driving=new Set();let k=last;
     while(k){driving.add(k.id);k=bars.find(b=>k.needs.includes(b.id)&&b.end===k.start)||bars.find(b=>b.lane===k.lane&&b.end===k.start)}
     return {rule,bars,days,slots,driving,lower:Math.max(...tail.values(),Math.ceil(effort/slots)),peak:Math.max(...bars.map(t=>t.lane))+1};
   }
   // Try alternative dispatch orders if the three greedy rules miss the bound.
   // Frames start in chronological order. A slot may be reserved for a later
   // prerequisite. Stop at the lower bound or a fixed amount of work.
   function improve(incumbent){
     const {slots,lower}=incumbent;
     if(incumbent.days===lower)return incumbent;
     const order=[...sorted].sort(urgency),lanes=Array(slots).fill(0),end=new Map(),sequence=[];
     let remaining=2400;
     function explore(now,work){
       if(--remaining<0||incumbent.days===lower)return;
       if(!work){
          // Replay the selected order at each lane’s earliest valid start. This
          // also closes any idle gaps introduced by the search's time cursor.
          const freeAt=Array(slots).fill(0),finished=new Map();
          const bars=sequence.map(t=>{
             const earliest=Math.max(0,...t.needs.map(k=>finished.get(k)));
             const start=Math.max(freeAt[t.lane],earliest),end=start+t.days;
             freeAt[t.lane]=end;finished.set(t.id,end);
             return {...t,start,end,wait:start-earliest};
          }).sort((a,b)=>a.start-b.start||a.lane-b.lane);
          const trial=result(slots,'Alternative task order',bars);
          if(trial.days<incumbent.days)incumbent=trial;
          return
       }
       const free=Math.min(...lanes),first=Math.max(now,free),goal=incumbent.days-1;
       if(lanes.reduce((s,d)=>s+Math.max(0,goal-Math.max(d,now)),0)<work)return;
       const lane=lanes.indexOf(free);
       for(const t of order){
         if(remaining<0||incumbent.days===lower)return;
         if(end.has(t.id)||!t.needs.every(k=>end.has(k)))continue;
         const earliest=Math.max(0,...t.needs.map(k=>end.get(k)));
         const start=Math.max(first,earliest),stop=start+t.days;
         if(start+tail.get(t.id)>=incumbent.days)return; // This unscheduled chain can no longer improve.
         end.set(t.id,stop);lanes[lane]=stop;
         sequence.push({...t,start,end:stop,lane,wait:start-earliest});
         explore(start,work-t.days);
         sequence.pop();lanes[lane]=free;end.delete(t.id);
       }
     }
     explore(0,effort);
     return incumbent;
   }
   const choices=[];
   for(let i=1;i<=4;i++){
     const runs=rules.map(rule=>trial(i,rule));
     // An additional lane never has to be used if retaining a previous plan finishes earlier.
     if(i>1)runs.push({...choices.at(-1),slots:i,lower:Math.max(...tail.values(),Math.ceil(effort/i))});
     const greedy=runs.sort((a,b)=>a.days-b.days||a.peak-b.peak)[0];
     const bestRun=improve(greedy);
     choices.push({...bestRun,greedyDays:greedy.days});
   }
   const cost=sorted.reduce((sum,t)=>sum+t.rate*t.days,plan.fixed||0);
   const passing=sorted.filter(t=>t.passed);
   const eligible=sorted.filter(t=>!t.passed&&t.needs.every(id=>by.get(id).passed)).sort(urgency);
   const best=choices.find(x=>x.days<=plan.due)||choices.find(x=>x.days===choices[3].days);
   return {cost,effort,choices,best,by,eligible,passing,current:choices[plan.capacity-1]};
 }
 function csvCell(v){
    const s=String(v);
    return '"'+(/^[\s]*[=+\-@]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
 }
 function csv(plan){
   const {current,by}=evaluate(plan);
   const rows=[['Name','Description','Section']];
   for(const t of current.bars)rows.push([t.name,
    (t===current.bars[0]&&plan.fixed?'Fixed project cost (count once): $'+plan.fixed+'. ':'')+'Owner role: '+t.role+'. Days '+(t.start+1)+'–'+t.end+'. Planned cost: $'+t.rate*t.days+'. Wait for: '+(t.needs.map(k=>by.get(k).name).join(', ')||'none')+'. Test: '+t.check+(t.note?' Observation: '+t.note:''),
    t.passed?'Self-checked':t.needs.every(k=>by.get(k).passed)?'Ready':'Waiting']);
   return rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
 }
 return {example,fromBrief,validate,evaluate,clone,resetAfter,csv,profiles:profiles.map(p=>p[0])};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=projectEngine;

;
'use strict';
const projectDesk=(()=>{
 const E=projectEngine,storageKey='aperture-plan-v1',usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
 const money=n=>usd.format(n);
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tabs=['Schedule','Evidence','Handoff'];
 const count=(n,s)=>n+' '+s+(n===1?'':'s');
 let plan=E.example(0),past=[],future=[],view=0,focusId=null,model,revision=0;
 let root,tabOnly=true,base=null,receipt=null,preview='',appState='',incoming=null;
 const q=s=>root.querySelector(s);
 const act=(id,name,extra='')=>`<button type="button" class="pt-action ${extra}" data-do="${id}">${name}</button>`;
 const status=msg=>{if(q('#pt-notice'))q('#pt-notice').textContent=msg};
 const copy=E.clone;
 function read(){
   try{
     const raw=sessionStorage.getItem(storageKey);
     if(raw){const p=JSON.parse(raw);E.validate(p);plan=p;appState='Restored this tab’s plan.'}
   }catch{appState='The saved plan could not be loaded. An example is open.'}
 }
 read();
 function save(){
   try{sessionStorage.setItem(storageKey,JSON.stringify(plan));tabOnly=true}
   catch{tabOnly=false;try{sessionStorage.removeItem(storageKey)}catch{}}
 }
 function output(name,body,type='text/plain'){
   const a=document.createElement('a');a.download=name;
   a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 function replace(next,message,track=true){
   const nextModel=E.evaluate(next);
   if(track){past.push(copy(plan));if(past.length>24)past.shift();future=[]}
   plan=next;model=nextModel;revision++;
   save();render();status(message)
 }
 function changes(dir){
   const undo=dir==='undo',from=undo?past:future,to=undo?future:past;
   if(!from.length)return;
   to.push(copy(plan));replace(from.pop(),undo?'Change undone.':'Change restored.',false)
 }
 function statement(){
   const d=plan.due-model.current.days,b=plan.budget-model.cost;
   return [d===0?'On deadline':count(Math.abs(d),'day')+(d<0?' late':' early'),b===0?'On budget':money(Math.abs(b))+(b<0?' over':' left')];
 }
 function summary(){
   const {current:r,cost,eligible,passing}=model,[time,cash]=statement();
   return `<div class="pt-stats" aria-label="Plan forecast">
    <div><span>Finish</span><strong>Day ${r.days}</strong><small class="${r.days>plan.due?'late':''}">${time} · target ${plan.due}</small></div>
    <div><span>Planned cost</span><strong>${money(cost)}</strong><small class="${cost>plan.budget?'late':''}">${cash} of ${money(plan.budget)}</small></div>
    <div><span>Ready to check</span><strong>${eligible.length}</strong><small>${plan.tasks.length-eligible.length-passing.length} waiting on evidence</small></div>
    <div><span>Self-checked</span><strong>${passing.length} <i>of ${plan.tasks.length}</i></strong><div class="pt-meter"><span style="width:${100*passing.length/plan.tasks.length}%"></span></div></div>
   </div>`;
 }
 function schedule(){
   const r=model.current, scale=Math.max(r.days,Math.min(plan.due,r.days+3)),tick=Math.max(1,Math.ceil(scale/8)),ticks=[];
   for(let i=0;i<scale;i+=tick)ticks.push(`<span style="left:${100*i/scale}%">${i+1}</span>`);
   const delayed=r.bars.find(t=>r.driving.has(t.id)&&t.days<=728);
   const rows=r.bars.map(t=>{
     const names=t.needs.map(id=>model.by.get(id).name).join(', ');
     const days=t.start+1===t.end?'Day '+t.end:'Days '+(t.start+1)+'–'+t.end;
     return `<button type="button" data-edit-task="${t.id}" class="pt-gantt-row" aria-label="Edit ${h(t.name)}, ${days}, ${h(t.role)}${names?', after '+h(names):''}">
       <span class="pt-row-title"><b>${h(t.name)}</b><small>${h(t.role)} · ${count(t.days,'day')}</small></span>
       <span class="pt-track" aria-hidden="true"><span class="pt-bar ${r.driving.has(t.id)?'drives':''} ${t.end>plan.due?'late':''}" style="left:${100*t.start/scale}%;width:${100*t.days/scale}%"></span></span>
       <span class="pt-row-total">${money(t.rate*t.days)}<small>${days}</small></span>
     </button>`
   }).join('');
   const best=model.best, fastest=model.choices.at(-1).days;
   const saved=model.choices[0].days-r.days;
   const limiting=r.bars.filter(t=>r.driving.has(t.id)).sort((a,b)=>b.days-a.days)[0];
   const wait=r.bars.find(t=>t.wait);
   const explanation=wait?'“'+h(wait.name)+'” waits '+count(wait.wait,'day')+' for a free slot.':'“'+h(limiting.name)+'” is on the chain that sets the finish date.';
   const recommendation=best.days>plan.due?'Even the fastest plan tested is '+count(best.days-plan.due,'day')+' late. Shorten a task on the dark path or change the deadline.':best.slots===plan.capacity?'This is the smallest team tested that meets the deadline.':count(best.slots,'slot')+' can meet the deadline in '+count(best.days,'day')+'.';
   const difference=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
   const baseline=base?`<div class="pt-diff"><b>Compared with saved baseline</b><span>${difference(r.days-base.days)} working days · ${model.cost-base.cost<0?'−':model.cost===base.cost?'':'+'}${money(Math.abs(model.cost-base.cost))}</span>${act('unpin','Clear')}</div>`:'';
   return `<div class="pt-layout"><section class="pt-schedule">
    <div class="pt-chart-head"><h2>Project timeline</h2>${act('add','+ Add task')}</div>
    <p class="pt-desc">Select a task to edit its timing, cost or prerequisites.</p>
    ${plan.fixed?`<p class="pt-fixed">Includes ${money(plan.fixed)} in fixed costs. Task rates add to that amount.</p>`:''}
    <div class="pt-chart-bottom">${delayed?act('delay','Try a two-day delay','pt-dark'):''}${act('pin',base?'Replace baseline':'Save baseline')}${delayed?'<span class="pt-dim">Applies to “'+h(delayed.name)+'”</span>':''}</div>
    ${baseline}
    <div class="pt-axis" aria-hidden="true"><span>Task &amp; owner</span><span class="pt-ticks">${ticks.join('')}</span><span>Cost</span></div>
    <div style="--pt-step:${100*tick/scale}%;--pt-due:${100*Math.min(1,plan.due/scale)}%" class="pt-rows ${plan.due<r.days?'past-due':''}">${rows}</div>
    <div class="pt-legend"><b>Sets the finish date</b><b>Parallel work</b>${plan.due<r.days?'<b>Past deadline</b>':''}</div>
    </section><aside class="pt-capacity"><span class="pt-kicker">Staffing</span><h2>How many at once?</h2>
    <p>A slot handles one task at a time. Try a different team size.</p>
    <div class="pt-slots">${model.choices.map(c=>`<button type="button" data-capacity="${c.slots}" aria-pressed="${plan.capacity===c.slots}"><span>${count(c.slots,'slot')}</span><span class="pt-capbar"><i style="width:${c.days/model.choices[0].days*100}%"></i></span><b>${count(c.days,'day')}</b></button>`).join('')}</div>
    <p class="pt-insight">${saved?'You save '+count(saved,'day')+' compared with one slot. ':''}${saved&&fastest===r.days&&plan.capacity<4?'More slots won’t shorten this plan. ':''}${explanation}</p>
    <p>${recommendation}</p>
    ${act('settings','Edit budget & deadline','pt-white')}
    <details><summary>How the forecast works</summary><p>We compare three rules when a slot opens. Start the longest remaining chain, unlock the most tasks, or finish a short task first. If those rules miss the earliest possible bound, we also search up to 2,400 alternative partial schedules. We keep the fastest plan found, including smaller teams’ plans.</p><p>${r.rule}. ${r.greedyDays>r.days?'This saves '+count(r.greedyDays-r.days,'day')+' over the initial options. ':''}The longest chain and total workload require at least ${count(r.lower,'day')}. ${r.days===r.lower?'This schedule reaches that minimum.':'A faster arrangement may exist.'}</p><p>Each task runs without interruption. Slots are interchangeable. Names show responsibility. Cost is the sum of fixed costs and each daily task rate times working days. No charge is added for idle time.</p></details>
    </aside></div>`
 }
 function evidence(){
   const ready=model.eligible;
   const link=receipt?`<div class="pt-record"><b>${h(receipt.state)}</b><p>${h(receipt.title)}</p>
      <a href="${h(receipt.link)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
      <small>Checked ${h(new Date(receipt.at).toLocaleString())} · ${h(receipt.at)}</small>
      ${act('forget','Remove link')}</div>`:'';
   const tasks=[...model.current.bars].sort((a,b)=>Number(a.passed)-Number(b.passed)||Number(!ready.some(t=>t.id===a.id))-Number(!ready.some(t=>t.id===b.id)));
   return `<div class="pt-layout"><section class="pt-schedule">
    <h2>Acceptance checks</h2><p class="pt-desc">Record what happened. A task can pass once its prerequisites pass. These checks are your own assessment.</p>
    ${tasks.map(t=>{
      const needs=t.needs.filter(id=>!model.by.get(id).passed).map(id=>model.by.get(id).name);
      return `<article class="pt-proof"><span class="pt-flag ${t.passed?'complete':needs.length?'waiting':'open'}">${t.passed?'Self-checked':needs.length?'Waiting':'Ready'}</span><h3>${h(t.name)}</h3><p>${h(t.check)}</p>
      ${needs.length?'<p class="pt-reason">Waiting for '+h(needs.join(', '))+'</p>':''}
      ${t.note?'<p class="pt-observation">'+(t.passed?'Observed':'Saved note')+' · '+h(t.note)+'</p>':''}
      <button type="button" class="pt-action" data-proof="${t.id}">${t.passed?'Review result':needs.length?'Add a note':'Record result'}</button></article>`
    }).join('')}
   </section><aside class="pt-checker"><span class="pt-kicker">Optional source</span><h2>Check a GitHub link</h2>
    <p>Use a public pull request or commit. Only the public path is sent to GitHub when you press Check.</p>
    <form id="pt-github"><label>Public GitHub URL<input id="pt-url" type="url" required placeholder="https://github.com/…" autocomplete="off" maxlength="360"></label>
    <button type="submit" class="pt-action pt-dark">Check public link</button></form><p id="pt-github-status" role="status"></p>
    ${link}<p class="pt-desc">An open or merged request confirms its repository status. You still need to check the work.</p></aside></div>`
 }


 function memo(){
   const p=model.current;
   return [
    plan.title, plan.objective, '',
    'Working forecast · '+statement().join(' · '),
    'Finish on day '+p.days+' of '+plan.due+' with '+count(plan.capacity,'slot')+'.',
    'Planned cost '+money(model.cost)+' of '+money(plan.budget)+'.',
    ...(plan.fixed?['Includes '+money(plan.fixed)+' in fixed project costs plus the daily rates below.']:[]),
    model.passing.length+' of '+plan.tasks.length+' checks recorded as passed by the planner.',
    'Ready for a check: '+(model.eligible.map(t=>t.name).join(', ')||'no checks left')+'.','',
    ...p.bars.flatMap(t=>[t.name+' · '+t.role+' · days '+(t.start+1)+'–'+t.end+' · '+money(t.rate*t.days),
      'After: '+(t.needs.map(k=>model.by.get(k).name).join(', ')||'no dependencies'),
      'Acceptance: '+t.check,
      (t.passed?'Self-checked':'Open')+(t.note?' · '+t.note:''),'']),
    ...(receipt?['Public GitHub source · '+receipt.link+' · '+receipt.state+' · checked '+receipt.at]:[]),
    ...(preview?['Preview · '+preview]:[]),
    'This forecast assumes interchangeable slots. Actual work and independent approvals should be recorded separately.'
   ].join('\n')
 }
 function handoff(){
   const all=model.passing.length===plan.tasks.length,fit=model.current.days<=plan.due&&model.cost<=plan.budget;
   const prompt=memo()+'\n\nReviewer notes\nEvidence seen · \nRemaining risk · \nNext decision · ';
   return `<div class="pt-layout"><section class="pt-schedule"><div class="pt-chart-head"><h2>Review the handoff</h2><span class="pt-flag ${all&&fit?'complete':'waiting'}">${all&&fit?'Ready for review':!fit?'Plan needs work':'Checks remain'}</span></div>
     <p class="pt-desc">${!fit?'Resolve the cost or time overrun before review.':all?'Every task has an observation. A reviewer still needs to confirm the work.':'Carry open checks along with the plan so a reviewer can see what remains.'}</p>
     <div class="pt-links">${act('memo','Download brief ↓','pt-dark')}<a class="pt-action" href="#portfolio/from-tools">Write portfolio case →</a></div>
     <pre class="pt-summary">${h(memo())}</pre>
   </section><aside class="pt-checker"><h2>Use your tools</h2>
      <h3>Asana</h3><p>Import your CSV, then set real assignees and connect the dependencies listed in each description.</p>
      ${act('csv','Download task CSV ↓')}
      <h3>Review notes</h3><p>Attach your own observations before copying the handoff. Nothing is sent automatically.</p>
      <label>Review notes<textarea id="pt-prompt" rows="5" spellcheck="false">${h(prompt)}</textarea></label>
      ${act('prompt','Copy notes')}
      <h3>Vercel</h3><p>Add a public preview to the brief. Only the address is included. No deployment status is inferred.</p>
      <form id="pt-host"><label>Public preview URL<input id="pt-preview" type="url" value="${h(preview)}" autocomplete="off" maxlength="350" placeholder="https://project.vercel.app"></label>
      <button type="submit" class="pt-action">${preview?'Update preview':'Add preview'}</button></form>
      ${preview?`<p><a target="_blank" rel="noreferrer noopener" href="${h(preview)}">Open preview ↗</a></p>${act('clear-preview','Remove preview')}`:''}
   </aside></div>`
 }
 function render(){
   const prior=root.querySelector('dialog[open]');if(prior)prior.close();
   model=E.evaluate(plan);
   root.innerHTML=`<section class="pt" aria-labelledby="pt-title">
    <div class="pt-header"><div><span class="pt-kicker">Project tools</span><h1 id="pt-title">${h(plan.title)}</h1>
      <p class="pt-goal">${h(plan.objective||'Start with a goal, then edit each task to match your work.')}</p></div>
    <div class="pt-links">${act('choose','Change project')}${act('save','Save file ↓','pt-dark')}</div></div>
    <div class="pt-toolbar"><div class="pt-tabs" role="group" aria-label="Project sections">${tabs.map((t,i)=>`<button type="button" data-tab="${i}" aria-pressed="${i===view}">${t}</button>`).join('')}</div>
      <div class="pt-links"><button class="pt-action" type="button" data-do="undo" ${past.length?'':'disabled'}>↶ Undo</button><button class="pt-action" type="button" data-do="redo" ${future.length?'':'disabled'}>↷ Redo</button>${act('settings','Edit plan')}</div>
    </div>
    <p role="status" class="pt-message" id="pt-notice"></p>
    ${summary()}${[schedule,evidence,handoff][view]()}
    <div class="pt-foot"><span>${tabOnly?'Your plan stays in this tab.':'Tab storage is unavailable.'} Use Save file to keep a copy. Linked evidence and preview URLs stay in memory.</span>${act('discard','Clear plan')}</div>
    <dialog aria-labelledby="pt-modal-title" id="pt-modal"></dialog>
   </section>`;
 }
 const field=(label,key,value,max,kind='text',min=0)=>`<label>${label}<input required name="${key}" type="${kind}" value="${h(value)}" ${kind==='number'?`min="${min}" max="${max}" step="1" inputmode="numeric"`:`maxlength="${max}"`}></label>`;
 function modal(title,content,submit,apply){
   const dialog=q('#pt-modal');
   dialog.innerHTML=`<form id="pt-form" autocomplete="off"><div class="pt-chart-head"><h2 id="pt-modal-title">${title}</h2><button type="button" data-do="cancel" aria-label="Close" class="pt-action">✕</button></div>
   ${content}<p id="pt-error" role="alert" tabindex="-1"></p>
   ${submit?`<div class="pt-links"><button type="submit" class="pt-action pt-dark">${submit}</button>${act('cancel','Cancel')}</div>`:''}
   </form>`;
   dialog.showModal();
   q('#pt-form').onsubmit=e=>{
     e.preventDefault();if(!apply)return;
     try{apply(new FormData(e.target))}
     catch(err){q('#pt-error').textContent=err.message;q('#pt-error').focus()}
   };
   dialog.querySelector('input:not([type=hidden],[type=file]),select,textarea')?.focus();
 }
 function settings(){
   modal('Edit project',`${field('Project name','title',plan.title,68)}
     <label>Decision or goal<textarea name="objective" rows="2" maxlength="180">${h(plan.objective)}</textarea></label>
     <div class="pt-field-pair">${field('Deadline in days','due',plan.due,365,'number',1)}${field('Budget (USD)','budget',plan.budget,100000000,'number')}</div>
     ${field('Fixed cost in addition to daily rates (USD)','fixed',plan.fixed||0,200000000,'number')}
     <p class="pt-desc">Use working days from the start and whole dollars. Avoid names, credentials and customer information.</p>`,
     'Update plan',f=>replace({...plan,title:f.get('title').trim(),objective:f.get('objective').replace(/[\r\n]+/g,' ').trim(),budget:+f.get('budget'),fixed:+f.get('fixed'),due:+f.get('due')},'Plan updated.'))
 }
 function edit(id){
   const existing=model.by.get(id),t=existing||{id:Math.max(...model.by.keys())<999999?Math.max(...model.by.keys())+1:Array.from({length:13},(_,i)=>i).find(i=>!model.by.has(i)),name:'',days:1,role:'',rate:0,needs:[],check:'',note:'',passed:false};
   if(!existing&&plan.tasks.length>=12)return status('This planner can schedule up to 12 tasks.');
   const dependent=plan.tasks.some(o=>o.needs.includes(t.id));
   modal(existing?'Edit task':'Add a task',`${field('Task name','name',t.name,60)}${field('Owner role','role',t.role,36)}
     <div class="pt-field-pair">${field('Working days','days',t.days,730,'number',1)}${field('Daily cost (USD)','rate',t.rate,99999,'number')}</div>
     ${field('What must work?','check',t.check,200)}
     <fieldset class="pt-require"><legend>Wait for these tasks</legend>
       ${plan.tasks.filter(a=>a.id!==id).map(a=>`<label><input type="checkbox" name="needs" value="${a.id}" ${t.needs.includes(a.id)?'checked':''}>${h(a.name)}</label>`).join('')||'No other tasks yet.'}
     </fieldset>
     <p class="pt-desc">Editing a task reopens its checks and any that depend on it. Notes are kept.</p>
     ${existing&&plan.tasks.length>1?(dependent?'<p class="pt-desc">Remove this task from its follow-up tasks before deleting it.</p>':act('delete','Remove this task')):''}`,'Save task',f=>{
       const next=copy(plan);const row={...t,name:f.get('name').trim(),days:+f.get('days'),role:f.get('role').trim(),check:f.get('check').trim(),rate:+f.get('rate'),needs:f.getAll('needs').map(Number)};
       if(existing&&JSON.stringify(t)===JSON.stringify(row)){q('#pt-modal').close();return}
       if(existing)next.tasks=next.tasks.map(a=>a.id===t.id?row:a);else next.tasks.push(row);
       E.resetAfter(next.tasks,t.id);
       replace(next,'Timeline and checks updated.');
       q('[data-edit-task="'+row.id+'"]')?.focus({preventScroll:true})
     });
   focusId=id;
 }
 function proof(id){
   const t=model.by.get(id),ok=t.needs.every(n=>model.by.get(n).passed);
   modal('Record a check',`<h3>${h(t.name)}</h3><p>${h(t.check)}</p>
   <label>What happened?<textarea name="note" maxlength="300" rows="4">${h(t.note)}</textarea></label>
   <label class="pt-approved"><input name="passed" type="checkbox" ${t.passed?'checked':''} ${ok?'':'disabled'}> I checked this task against its acceptance test.</label>
   <p class="pt-desc">${ok?'Write at least eight characters for a passing check. Changing the result reopens dependent checks.':'Finish the prerequisites first. You can still keep an observation here.'}</p>`,'Save observation',f=>{
    const next=copy(plan),row=next.tasks.find(x=>x.id===id);
    row.note=f.get('note').replace(/[\r\n]+/g,' ').trim();row.passed=f.has('passed');
    if(t.passed!==row.passed||t.note!==row.note)E.resetAfter(next.tasks,id,false);
    replace(next,'Observation saved. '+(row.passed?'The next eligible checks are ready.':'This check remains open.'));
    q('[data-proof="'+id+'"]')?.focus({preventScroll:true})
   })
 }


 function openFile(p,msg){
   E.validate(p);view=0;receipt=null;preview='';base=null;past=[];future=[];
   replace(p,msg,false);q('[data-tab="0"]').focus()
 }
 function choose(){
   modal('Open a project',`<p>Save a file before switching. Opening a project replaces this tab’s plan.</p>
     <label>Start with a template<select name="project">${E.profiles.map((n,i)=>`<option value="${i}" ${i===3?'selected':''}>${h(n)}</option>`).join('')}</select></label>
     <label>Or reopen a saved plan<input type="file" accept=".json,application/json" name="projectFile"></label>
     <p class="pt-desc">JSON file, up to 64 KB. The file is read in your browser. Imported checks are treated as notes until you confirm them again.</p>`,'Open project',f=>{
       const file=f.get('projectFile');
       if(!file?.name){
         const i=+f.get('project');openFile(E.example(i),'Project opened.');
         if(i===3)settings();
         return
       }
       if(file.size>65536)throw new Error('Choose a plan under 64 KB.');
       const d=q('#pt-modal');const form=q('#pt-form');
       form.querySelector('[type=submit]').disabled=true;
       file.text().then(raw=>{
         if(!d.open||!form.isConnected)return;
         const p=JSON.parse(raw);E.validate(p);
         p.tasks.forEach(t=>t.passed=false);
         openFile(p,'Plan restored. Recheck the imported observations before review.')
       }).catch(()=>{
         if(!d.open||!form.isConnected)return;
         q('#pt-error').textContent='This file could not be opened. Choose a valid project JSON file.';
         form.querySelector('[type=submit]').disabled=false
       })
     })
 }
 function command(button){
   const a=button.dataset;
   if(a.tab!==undefined){
     view=+a.tab;render();q('[data-tab="'+view+'"]').focus({preventScroll:true});return
   }
   if(a.capacity!==undefined){
     if(+a.capacity!==plan.capacity)replace({...plan,capacity:+a.capacity},'Finish on day '+model.choices[+a.capacity-1].days+'.');
     q('[data-capacity="'+a.capacity+'"]').focus({preventScroll:true});return
   }
   if(a.editTask!==undefined)return edit(+a.editTask);
   if(a.proof!==undefined)return proof(+a.proof);
   switch(a.do){
     case 'choose':return choose();
     case 'cancel':return q('#pt-modal').close();
     case 'settings':return settings();
     case 'add':return edit(null);
     case 'delete':return replace({...plan,tasks:plan.tasks.filter(t=>t.id!==focusId)},'Task removed. Undo is available.');
     case 'discard':return modal('Clear the current plan?','<p>This removes the plan, history and evidence in this tab. Files you saved stay on your device.</p>','Clear plan',()=>{
       openFile(E.example(3),'Cleared. A blank project template is ready.');try{sessionStorage.removeItem(storageKey)}catch{}
     });
     case 'undo':case 'redo':changes(a.do);q('[data-do="'+(a.do==='undo'?'redo':'undo')+'"]')?.focus({preventScroll:true});return;
     case 'unpin':base=null;render();status('Baseline cleared.');return;
     case 'pin':base={days:model.current.days,cost:model.cost};render();q('[data-do=pin]').focus({preventScroll:true});status('Baseline saved for this session.');return;
     case 'delay':{
       const t=model.current.bars.find(a=>model.current.driving.has(a.id)&&a.days<=728);
       if(!t)break;
       if(!base)base={days:model.current.days,cost:model.cost};
       const next=copy(plan);next.tasks.find(a=>a.id===t.id).days+=2;E.resetAfter(next.tasks,t.id);
       replace(next,'Added two days to '+t.name+'. Undo to restore the original timing.');
       q('[data-do=delay]')?.focus({preventScroll:true});break;
     }
     case 'save':output('aperture-project.json',JSON.stringify(plan,null,2),'application/json');return status('Project file prepared. Notes are included. Public link checks are kept separate.');
     case 'csv':output('aperture-tasks.csv',E.csv(plan),'text/csv');return status('CSV prepared for import. No tasks were posted.');
     case 'memo':output('aperture-project-brief.txt',memo());return status('Project brief prepared.');
     case 'prompt':{
       const box=q('#pt-prompt');
       const fallback=()=>{box.select();status('The text is selected. Copy it with your keyboard.')};
       if(!navigator.clipboard?.writeText)return fallback();
       return navigator.clipboard.writeText(box.value).then(()=>status('Copied. Review before sharing.')).catch(fallback)
     }
     case 'forget':receipt=null;render();status('Source removed.');return;
     case 'clear-preview':preview='';render();status('Preview link removed.');return;
   }
 }
 function submit(e){
   if(!['pt-host','pt-github'].includes(e.target.id))return;
   e.preventDefault();
   if(e.target.id==='pt-host'){
     try{
       const url=new URL(q('#pt-preview').value);
       if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||url.search||
         !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/i.test(url.hostname))throw new Error();
       preview=url.href;render();status('Preview attached to this brief. No deployment was requested.')
     }catch{status('Enter a public https://project.vercel.app address without passwords or query parameters.');q('#pt-preview').focus()}
     return
   }
   const input=q('#pt-url'),out=q('#pt-github-status'),submitButton=e.target.querySelector('button');
   let ref;
   try{
     const url=new URL(input.value);
     if(url.hash||url.search)throw Error();
     ref=githubEvidence.endpoint(input.value);
   }catch{out.textContent='Use a public github.com pull request or commit URL with no query or fragment.';return}
   const rev=revision;
   submitButton.disabled=true;input.readOnly=true;out.textContent='Checking the public record…';
   githubEvidence.read(ref).then(d=>{
     if(!out.isConnected||rev!==revision)return;
     receipt={link:ref.link,title:d.title.slice(0,160),state:d.state,at:new Date().toISOString()};
     render();status('GitHub returned a matching public record. Project checks are unchanged.');q('[data-do=forget]').focus({preventScroll:true})
   }).catch(err=>{
     if(out.isConnected)out.textContent=(err.name==='TimeoutError'?'GitHub took too long. Try again.':err.message)+(receipt?' The previous source is still attached.':'')
   }).finally(()=>{submitButton.disabled=false;input.readOnly=false})
 }
 function offer(d,recover){
    incoming={plan:E.fromBrief(d,recover),type:recover?'Recovery plan':'Current plan'};
    location.hash='tools'
 }
 function mount(container){
    root=container;
    root.onclick=e=>{const b=e.target.closest('button[type=button]');if(b)command(b)};
    root.onsubmit=submit;render();status(appState);appState='';
    if(incoming){
      const choice=incoming;incoming=null;
      const p=choice.plan,m=E.evaluate(p);
      modal('Use this business brief?',`<h3>${h(p.title)}</h3>
        <p>${choice.type} · finish on day ${m.current.days} · ${money(m.cost)} · 3 slots</p>
        <p>The estimate becomes a fixed cost. Add task rates only for extra spending. Review checks start open.</p>
        <p>Opening a copy replaces the plan in this tab. Your business brief stays separate. Save your existing plan first if you need it.</p>
        ${act('save','Save existing plan ↓')}`,'Open a copy',()=>openFile(p,choice.type+' copied. Edit any task to try a change.'))
    }
 }
 function summaryForPortfolio(){
    model=E.evaluate(plan);
    return {title:plan.title,audience:plan.objective,
      test:plan.tasks.at(-1).check,
      result:'Planning estimate only. '+count(plan.capacity,'slot')+', '+count(model.current.days,'working day')+', '+money(model.cost)+'. '+count(model.passing.length,'self-check')+' recorded. No delivery or independent approval is implied.'}
 }
 return {mount,offer,summaryForPortfolio}
})();

;
'use strict';
const decisionLab=(()=>{
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  const copy=m=>({slip:m.slip,scope:m.scope,option:m.option});
  const evaluate=(s,extra=1)=>{
    const plans=[0,1,2].map(option=>{
      const now=futureWork.predict(s.slip,option,s.scope),late=futureWork.predict(s.slip,option,s.scope,extra);
      return {...now,late,fits:now.valid&&late.valid};
    });
    const best=plans.find(p=>p.fits);
    return {plans,best,choice:plans[s.option]};
  };
  const delta=(n,fin=false)=>n===0?'No change':(fin?money(Math.abs(n)):Math.abs(n)+' day'+(Math.abs(n)===1?'':'s'))+(fin?(n>0?' more':' less'):(n>0?' later':' earlier'));
  const verdict=m=>m.fits?(m.slip===m.late.slip?'Fits the plan':'Fits both cases'):m.valid?'Exposed to delay':(m.finish>12&&m.budget>20000?'Over both limits':m.finish>12?'Misses deadline':'Over budget');
  const chart=m=>`<span class="dl-scale" aria-hidden="true">${Array.from({length:21},(_,i)=>`<i class="${i<m.finish?'filled':''} ${i>=m.finish&&i<m.late.finish?'risk':''} ${i>11?'over':''}"></i>`).join('')}</span>`;
  function mount(root){
    let start=copy(futureWork.current),s={...start},extra=1;
    const proof=['Supplier confirmed the handoff window.','Pilot passed the agreed checks at all three sites.'];
    root.innerHTML=`<article class="sch-page dl-page">
      <div class="sch-crumb"><a href="#future">← Launch simulator</a><a href="#tools">Plan your own project ↗</a></div>
      <div class="sch-heading"><div><div class="sch-tag">Commercial simulation · Three locations</div><h1>Decision room</h1></div>
        <button type="button" class="sch-ghost" id="dl-reset">Restore original plan</button></div>
      <section class="dl-hero" aria-label="Chosen plan">
        <div><div class="sch-tag">Your commitment · Day 12 · $20,000 limit</div><h2 id="dl-verdict"></h2>
          <p id="dl-advice"></p></div><div class="dl-data"><span>Forecast</span><b id="dl-time"></b><small id="dl-time-delta"></small></div>
        <div class="dl-data"><span>Total cost</span><b id="dl-cost"></b><small id="dl-cost-delta"></small></div>
      </section>
      <div class="dl-work">
        <section class="dl-controls"><h2>Change the brief</h2>
          <label for="dl-delay">Supplier delay <output id="dl-days" for="dl-delay"></output></label>
          <input id="dl-delay" type="range" min="0" max="7" step="1">
          <label for="dl-stress">Stress test</label><select id="dl-stress"><option value="0">No extra delay</option><option value="1" selected>1 more day</option><option value="2">2 more days</option><option value="3">3 more days</option></select>
          <label class="dl-check"><input id="dl-scope" type="checkbox"><span>Add a feature<small>2 more engineering days · +$1,500</small></span></label>
          <button id="dl-pin" class="sch-ghost" type="button">Pin as comparison</button>
          <p id="dl-pinned" role="status"></p>
        </section>
        <section class="dl-cases" aria-labelledby="dl-options"><h2 id="dl-options">Choose a recovery plan</h2>
          <p>Each block is one working day. The line marks day 12. Stripes show the extra time in your stress test.</p>
          <div class="dl-routes" role="group" aria-labelledby="dl-options">${[0,1,2].map(i=>`<button type="button" data-alternative="${i}"></button>`).join('')}</div>
          <p id="dl-critical"></p>
        </section>
      </div>
      <section class="dl-review"><div><div class="sch-tag">Practice review · Simulated evidence</div><h2>Would you take it to a sponsor?</h2>
       <p>Imagine you have these two records. Change either to see what holds the decision. A new plan needs fresh evidence.</p>
       ${proof.map((p,i)=>`<label class="dl-check"><input type="checkbox" data-proof="${i}"><span>${p}</span></label>`).join('')}</div>
       <div><strong id="dl-result" role="status"></strong><p id="dl-reason"></p>
       <div class="sch-actions"><button type="button" class="sch-main" id="dl-download">Save decision record ↓</button><a id="dl-use" class="sch-text" href="#future">Use plan in simulator →</a></div></div>
      </section>
    </article>`;
    const q=key=>root.querySelector('#dl-'+key),checks=[...root.querySelectorAll('[data-proof]')],buttons=[...root.querySelectorAll('[data-alternative]')];
    const initial=copy(start);
    const clear=()=>checks.forEach(c=>c.checked=false);
    const set=(key,v)=>q(key).textContent=v;
    let note='';
    function paint(changed=false){
      if(changed)clear();
      const pinned=futureWork.predict(start.slip,start.option,start.scope);
      const {plans,best,choice:m}=evaluate(s,extra);
      set('pinned',pinned.name+' · Day '+pinned.finish+' · '+money(pinned.budget));
      q('delay').value=s.slip;q('scope').checked=s.scope;q('stress').value=extra;
      set('days',s.slip+' day'+(s.slip===1?'':'s'));
      set('time','Day '+m.finish);set('cost',money(m.budget));set('verdict',verdict(m));
      set('time-delta',delta(m.finish-pinned.finish));set('cost-delta',delta(m.budget-pinned.budget,true));
      const advice=best?(best.option===m.option?'This is the lowest-cost plan that holds under the selected conditions.':best.name+' is the lowest-cost option that holds. Compare its finish on day '+best.finish+'.'):
        (s.scope?'The added feature pushes engineering beyond the deadline. Defer it and compare again.':'No option fits both limits in this test. Negotiate time or budget before proceeding.');
      set('advice',advice);
      buttons.forEach((button,i)=>{
        const p=plans[i];
        button.setAttribute('aria-pressed',String(s.option===i));
        button.innerHTML=`<span class="dl-row"><b>${p.name}</b><span>${money(p.budget)}</span></span>${chart(p)}
          <span class="dl-row"><span>Day ${p.finish} · Stress day ${p.late.finish}</span><strong>${verdict(p)}</strong></span>`;
      });
      set('critical','No spare time on these tasks · '+m.critical.join(', ')+'.');
      const gaps=checks.map((c,i)=>!c.checked?['supplier confirmation','pilot results'][i]:'').filter(Boolean);
      const status=m.fits&&!gaps.length?'Ready for sponsor review':'Hold for review';
      const reason=[...(!m.fits?[advice]:[]),...(gaps.length?['Still needed · '+gaps.join(' and ')+'.']:[])].join(' ')||'Both simulated checks are present. The sponsor still decides whether to launch.';
      set('result',status);set('reason',reason);
      note=['Aperture School of Technology · Decision room','Simulation only. No real approval or purchase.',
        'Pinned comparison · '+q('pinned').textContent,
        futureWork.context(m),'Extra delay · '+extra+' days','Stress forecast · day '+m.late.finish,
        'Compared choices',...plans.map(p=>p.name+' / day '+p.finish+' / stress day '+p.late.finish+' / '+money(p.budget)+' / '+verdict(p)),
        'Cost change · '+q('cost-delta').textContent,'Date change · '+q('time-delta').textContent,q('critical').textContent,
        ...proof.map((p,i)=>(checks[i].checked?'Simulated yes':'Missing')+' / '+p),status,reason].join('\n');
    }
    buttons.forEach((b,i)=>b.onclick=()=>{if(s.option!==i){s.option=i;paint(true);}});
    checks.forEach(el=>el.onchange=()=>paint());
    q('delay').oninput=()=>{s.slip=Number(q('delay').value);paint(true);};
    q('stress').onchange=()=>{extra=Number(q('stress').value);paint(true);};
    q('scope').onchange=()=>{s.scope=q('scope').checked;paint(true);};
    q('reset').onclick=()=>{start=copy(initial);s=copy(initial);extra=1;paint(true);};
    q('pin').onclick=()=>{start=copy(s);paint();};
    q('use').onclick=()=>futureWork.setScenario(s);
    q('download').onclick=()=>supplyShop.exportFile('aperture-decision.txt',note);
    paint();
  }
  return {mount,evaluate};
})();

;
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

;
'use strict';
// Visitors can keep a comparison on this tab. No identities, payment details or owner files.
const kitMarket=(()=>{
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
       <div class="shop-art"><img src="atelier.webp" srcset="atelier-small.webp 780w, atelier.webp 1672w" sizes="(max-width:700px) 94vw, (min-width:1680px) 53vw, 720px" width="1672" height="941" fetchpriority="high" alt="Illustrated kit collection with a basketball, a brick robot and a race circuit">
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

;
'use strict';
// Public samples and customer-facing information only. The staff workspace has a separate server.
const courseCatalog=(()=>{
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
  const symbol=i=>`<img class="kit-art" src="${items[i].poster}.webp" alt="" width="330" height="186" loading="lazy">`;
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

;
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

;
// Encore Signal — an original two-bar composition and animated performance.
// The Web Audio player and downloaded project use the same in-memory score.
function mountEncoreStudio() {
  'use strict';
  const root=document.querySelector('#beat-studio');
  if(!root||root.dataset.encore==='on')return;
  root.dataset.encore='on';
  const notes=['C4','D4','E4','G4','A4','C5'];
  const frequency=[261.626,293.665,329.628,391.995,440,523.251];
  const rhythms=['Rest','Single','Double'];
  const starter=[[0,1],[0,1],[0,0],[0,1],[0,1],[4,2],[3,1],[0,1]];
  const fresh=()=>starter.map(pair=>pair.slice());
  let score=fresh(),bpm=108,selected=2,free=false;
  const pad=n=>String(n).padStart(2,'0');
  const clamp=(n,m,M)=>Math.max(m,Math.min(M,n));
  const tau=Math.PI*2;
  const svg=(contents)=>`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">${contents}</svg>`;
  const round=n=>Math.round(n*10)/10;
  const pt=(x,y)=>[round(x),round(y)];
  const at=(p,dx,dy)=>pt(p[0]+dx,p[1]+dy);
  const ray=(p,l,degrees)=>at(p,l*Math.sin(degrees*tau/360),l*Math.cos(degrees*tau/360));
  const mark=(p,r,color,opacity=1)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${round(r)}" fill="${color}" opacity="${round(opacity)}"/>`;
  const line=(d,color,w,opacity=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${round(w)}" stroke-linejoin="round" stroke-linecap="round" opacity="${round(opacity)}"/>`;
  const shape=(d,color,opacity=1)=>`<path d="${d}" fill="${color}" opacity="${round(opacity)}"/>`;
  const gradient=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const glow=(id,a,b)=>`<radialGradient id="${id}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
  const oval=(x,y,rx,ry,c,opacity=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${opacity}"/>`;

  // A proscenium, reflected light, balcony rails and individual audience lights.
  function theatre(){
    let scene=`<defs>${gradient('enWall','#040b1b','#142a4d','#1b2239')}${gradient('enFloor','#533f47','#18263e','#071126')}${glow('enLamp','#ffde95','#f3b663')}${glow('enPool','#f8c387','#fdcda1')}${glow('enDusk','#536b97','#1b3455')}${gradient('enBeam','#ffe4b4','#ffcb7e','#ebaa71')}</defs>`+
      shape('M0 0H480V360H0Z','url(#enWall)')+oval(240,161,244,240,'url(#enDusk)',.88);
    let seed=7775;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<63;i++){
      const x=rnd()*480;
      scene+=line(`M${round(x)} 0v264`,i%3?'#334168':'#020919',.4+rnd()*5,.2);
    }
    for(let j=0;j<4;j++){
      const x=20+j*20,k=253-j*4;
      scene+=line(`M${x} 259 Q${x} ${-31+j*21} 240 ${14+j*18} Q${480-x} ${-31+j*21} ${480-x} 259`,j%2?'#7a684d':'#0d192f',j%2?1.5:12,.7);
      for(let i=0;i<4;i++)scene+=line(`M${x+2} ${k-i*17}h10M${480-x-2} ${k-i*17}h-10`,'#edbd74',1.1,.8);
    }
    for(const s of [-1,1]){
      const side=s===1?480:0;
      for(let j=0;j<3;j++){
        const y=142+j*38;
        const dx=-s*(106+j*12);
        scene+=shape(`M${side} ${y} q${dx/2} -22 ${dx} -12v19q${-dx/2} -10 ${-dx} 14Z`,'#0a1428');
        scene+=line(`M${side} ${y+1}q${dx/2} -22 ${dx} -12`,'#d2a96f',1.5,.9);
        for(let i=0;i<38;i++){
          const t=rnd();
          scene+=mark(pt(side+t*dx,y-3-44*t+32*t*t-rnd()*16),rnd()*1.1+.35,rnd()<.65?'#f3c383':'#91ccfc',rnd()*.7+.15);
        }
      }
    }
    scene+=shape('M0 260 Q240 213 480 260V360H0Z','url(#enFloor)')+oval(240,269,220,38,'url(#enPool)',.87);
    for(let j=-7;j<=7;j++)scene+=line(`M${240+j*29} 248L${240+j*108} 352`,'#0b1728',.8,.35);
    for(let i=0;i<4;i++)scene+=line(`M0 ${285+i*5}Q240 ${319+i*5} 480 ${285+i*5}`,i===1?'#efc980':'#192644',i===1?1.3:2.4,.85);
    for(let j=0;j<7;j++){
      const x=39+j*67,y=45+Math.abs(j-3)*11;
      const t=240+(x-240)*.31;
      scene+=shape(`M${x-4} ${y}H${x+4}L${round(t+62)} 271L${round(t-62)} 271Z`,'url(#enBeam)',j%2?.11:.06);
      scene+=mark([x,y],32,'url(#enLamp)',.85)+mark([x,y],4,'#ffedb1')+mark([x,y],2.3,'#fffcf2');
    }
    for(let i=0;i<178;i++){
      const y=rnd()*214+44;
      scene+=mark(pt(101+rnd()*279,y),rnd()*.77+.25,i%3?'#ffde92':'#e0f5ff',.18+rnd()*.67);
    }
    for(let i=0;i<23;i++){
      const x=i*22-2,y=round(297-11*((x-240)/240)**2);
      scene+=mark([x,y],5,'url(#enLamp)',.7)+mark([x,y],1,'#ffdf95');
    }
    return scene;
  }

  // Hip position, torso angle, planted ankle positions and the angles of the
  // upper and lower arms. The knees are solved from the hip and ankle targets.
  const poses=[
    [185,198,-4,163,269,199,269,-18,-19,28,43],
    [192,197,4,161,267,206,269,-68,-55,59,78],
    [199,201,8,182,269,225,269,-96,-71,88,100],
    [216,219,21,179,269,226,269,-62,-53,14,101],
    [248,152,-7,179,175,318,163,-112,-116,146,138],
    [274,219,24,237,269,278,269,-72,-49,58,67],
    [280,196,-5,256,267,283,269,-105,-122,128,148],
    [287,197,-7,273,269,309,269,-46,-32,152,178]
  ];
  const interpolate=(a,b,t)=>a+(b-a)*t;
  const safePose=[246,198,3,235,269,265,269,-46,-22,49,41];
  const keyPose=(i,leap)=>i===4&&!leap?safePose:poses[i];
  function movement(i,t,leap){
    const start=keyPose(i,leap),end=keyPose(Math.min(i+1,7),leap);
    const ease=t*t*(3-2*t);
    const pose=start.map((v,j)=>interpolate(v,end[j],ease));
    // The airborne centre of mass follows a parabola through the jump.
    if(leap&&(i===3||i===4))pose[1]=152+67*(i===3?1-t:t)**2;
    return pose;
  }
  function knee(hip,ankle){
    const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.max(1,Math.hypot(dx,dy));
    const bend=Math.sqrt(Math.max(0,37.4**2-d*d/4));
    return at(hip,dx/2+dy*bend/d,dy/2-dx*bend/d);
  }
  function figure(data){
    const [x,y,lean,ax,ay,bx,by,u,v,w,z]=data;
    const hip=pt(x,y),neck=ray(hip,45,180-lean),head=at(neck,3,-12);
    const left=at(hip,-3,0),right=at(hip,3,0);
    const back=pt(ax,ay),front=pt(bx,by);
    const skin='#c9845c',light='#ffe0a0',shade='#18253b',velvet='#061122',silk='#ffd492';
    const piece=(a,b,r,s,color)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
      const p=(start,size)=>at(start,-dy*size/d,dx*size/d);
      return shape(`M${p(a,r)}L${p(b,s)}L${p(b,-s)}L${p(a,-r)}Z`,color)+mark(a,r,color)+mark(b,s,color);
    };
    const leg=(start,foot,far)=>{
      const k=knee(start,foot),fabric=far?shade:velvet;
      const toe=at(foot,foot[0]<x-41?-11:10,foot[1]<258?4.5:2.25);
      return line(`M${start}L${k}L${foot}`,light,7.1,.8)+piece(start,k,7.4,4.3,fabric)+
        piece(k,foot,4.6,2.65,fabric)+piece(foot,toe,3,1.7,fabric)+line(`M${foot}L${toe}`,silk,1.4)+
        line(`M${at(start,-3,0)}L${at(k,-1,0)}`,far?'#3f536a':'#314761',1.3);
    };
    const arm=(a,j,k,far)=>{
      const b=ray(a,26,j),c=ray(b,23,k),d=ray(c,8,k+3),tone=far?'#a7684c':skin;
      return line(`M${a}L${b}L${c}L${d}`,light,4.8,.9)+piece(a,b,4.65,3.2,tone)+
        piece(b,c,3.34,1.8,tone)+piece(c,d,2.3,.84,tone)+piece(a,ray(a,12,j),5.1,4,velvet)+mark(c,2.26,light);
    };
    const a=at(neck,-4,5),b=at(neck,5,4),belt=ray(hip,9,180-lean);
    return arm(a,u,v,true)+leg(left,back,true)+leg(right,front,false)+
      piece(at(neck,0,11),head,4.45,4.7,skin)+
      shape(`M${at(a,-5,-4)}Q${at(neck,0,9)} ${at(b,5,-4)} Q${at(b,10,11)} ${at(b,4,18)} L${at(hip,10,-3)} Q${at(hip,2,15)} ${at(hip,-10,1)} L${at(a,-5,13)}Z`,velvet)+
      line(`M${a}L${at(b,4,10)}L${at(b,-3,24)}L${at(hip,3,-2)}`,'#385478',2,.88)+
      line(`M${at(a,-4,-2)}L${at(hip,-8,-4)}`,silk,1.55)+
      line(`M${at(belt,-10,-2)}L${at(belt,9,2)}`,silk,3.7)+
      shape(`M${at(belt,-7,-3)}q-26 -9 -46 6q-18 14 -39 2q19 19 42 5q22 -13 43 -6Z`,'#e4a33e',.96)+
      line(`M${at(belt,-7,-3)}q-26 -9 -46 6q-18 14 -39 2`,light,1.6)+
      oval(head[0],head[1],9.1,11,skin)+
      shape(`M${at(head,7,-2)}l4 6h-5Z`,skin)+
      shape(`M${at(head,-4,9)} q-9 -5 -5 -15q6 -12 17 -1l2 3q-10 -3 -14 13Z`,velvet)+
      mark(at(head,-9,-8),6.6,velvet)+mark(at(head,-4.5,4),1.7,light)+
      line(`M${at(head,-13,-12)}q6 -6 9 1`,silk,1.1)+arm(b,w,z,false);
  }
  function lights(data,beat,loud){
    const [x,y]=data;
    const a=round(x);
    const color=loud?'#ffdc8d':'#94abc7';
    return shape(`M${a-12} 23H${a+12}L${a+86} 272H${a-86}Z`,color,loud?.13:.05)+
      oval(a,272,85,10,color,loud?.28:.12)+oval(a,272,44,5,'#101229',y<177?.14:.42)+
      Array.from({length:8},(_,j)=>mark([107+38*j,320],j===beat?4.3:2.7,
        j===beat?'#fff4c8':'#a1b7ca',j===beat?1:.6)).join('');
  }
  const stage=theatre();

  // Synthesize one beat of original mono PCM. Browser playback and Scratch
  // both use the exact sample count, including the rest after the note.
  const rate=22050;
  function tone([pitch,mode],speed){
    const len=Math.round(rate*60/speed),pcm=new Int16Array(len);
    if(!mode)return pcm;
    const f=frequency[pitch];
    for(let j=0;j<mode;j++){
      const first=Math.round(j*len/mode),end=Math.round((j+1)*len/mode);
      for(let i=first;i<end;i++){
        const t=(i-first)/rate,angle=tau*f*t;
        const env=clamp(t/.006,0,1)*clamp((end-i-1)/(rate*.055),0,1);
        const chime=Math.sin(angle+.11*Math.sin(angle*2)*Math.exp(-16*t))*Math.exp(-4*t)+
          .3*Math.sin(angle*2.001)*Math.exp(-7*t)+.14*Math.sin(angle*3)*Math.exp(-10*t);
        const pulse=Math.sin(tau*(51*t+1.3*(1-Math.exp(-38*t))))*Math.exp(-22*t);
        pcm[i]=Math.round(26400*env*(j?.85:1)*(.52*chime+.25*pulse));
      }
    }
    return pcm;
  }
  const utf=s=>new TextEncoder().encode(s);
  const words=n=>{const a=new Uint8Array(n);return [a,new DataView(a.buffer)]};
  function wav(data){
    const [a,v]=words(44+data.byteLength);
    a.set(utf('RIFF'));v.setUint32(4,a.length-8,true);a.set(utf('WAVEfmt '),8);
    v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,rate,true);v.setUint32(28,2*rate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
    a.set(utf('data'),36);v.setUint32(40,data.byteLength,true);
    data.forEach((val,i)=>v.setInt16(44+i*2,val,true));
    return a;
  }

  // Scratch addresses assets by the MD5 of their actual contents. This is
  // just its file naming convention. No credentials, hashing service or uploads.
  function md5(bytes){
    const len=Math.ceil((bytes.length+9)/64)*64;
    const [p,v]=words(len);
    p.set(bytes);p[bytes.length]=128;
    v.setUint32(len-8,bytes.length*8,true);
    const seed=[0x67452301,0xefcdab89,0x98badcfe,0x10325476];
    const amounts=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
    const constants=Array.from({length:64},(_,i)=>Math.floor(4294967296*Math.abs(Math.sin(i+1))));
    for(let base=0;base<len;base+=64){
      let [a,b,c,d]=seed;
      for(let i=0;i<64;i++){
        const round=i>>4,n=amounts[4*round+(i&3)];
        let fn,offset;
        if(!round){fn=(b&c)|(~b&d);offset=i}
        else if(round===1){fn=(d&b)|(~d&c);offset=i*5+1}
        else if(round===2){fn=b^c^d;offset=i*3+5}
        else{fn=c^(b|~d);offset=i*7}
        const t=a+fn+constants[i]+v.getUint32(base+4*(offset%16),true)|0;
        const next=b+((t<<n)|(t>>>(32-n)))|0;
        a=d;d=c;c=b;b=next;
      }
      seed[0]=(seed[0]+a)|0;seed[1]=(seed[1]+b)|0;
      seed[2]=(seed[2]+c)|0;seed[3]=(seed[3]+d)|0;
    }
    return seed.map(x=>[0,8,16,24].map(n=>((x>>>n)&255).toString(16).padStart(2,'0')).join('')).join('');
  }
  // Write a self-contained, uncompressed ZIP. Its members are all generated
  // right here. The only inputs are integer pitch, beat type and tempo.
  function archive(files){
    const local=[],directory=[];
    const table=Uint32Array.from({length:256},(_,i)=>{
      for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);
      return i;
    });
    let pos=0,dirLength=0;
    for(const [filename,bytes] of files){
      let crc=-1;
      for(const b of bytes)crc=(crc>>>8)^table[(crc^b)&255];
      const name=utf(filename);
      const [h,v]=words(30),[c,d]=words(46);
      v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);
      v.setUint16(12,33,true);v.setUint32(14,~crc,true);
      v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);
      v.setUint16(26,name.length,true);
      d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);
      c.set(h.subarray(4),6);d.setUint32(42,pos,true);
      local.push(h,name,bytes);directory.push(c,name);
      pos+=h.length+name.length+bytes.length;dirLength+=c.length+name.length;
    }
    const [end,last]=words(22);
    last.setUint32(0,0x06054b50,true);
    last.setUint16(8,files.size,true);last.setUint16(10,files.size,true);
    last.setUint32(12,dirLength,true);last.setUint32(16,pos,true);
    return new Blob([...local,...directory,end],{type:'application/x.scratch.sb3'});
  }

  function project(){
    const files=new Map(),blocks={},costumes=[],sounds=[],samples=new Map();
    const art=(name,source)=>{
      const bytes=utf(svg(source)),assetId=md5(bytes),md5ext=assetId+'.svg';
      files.set(md5ext,bytes);
      return {name,assetId,md5ext,bitmapResolution:1,dataFormat:'svg',rotationCenterX:240,rotationCenterY:180};
    };
    const common={variables:{},lists:{},broadcasts:{},comments:{},currentCostume:0,volume:100};
    const backdrop={...common,isStage:true,name:'Stage',blocks:{},costumes:[art('Midnight theatre',stage)],sounds:[],
      layerOrder:0,tempo:bpm,videoTransparency:50,videoState:'off',textToSpeechLanguage:null};
    const dancer={...common,isStage:false,name:'Dancer',blocks,costumes,sounds,
      layerOrder:1,visible:true,x:0,y:0,size:100,direction:90,draggable:false,rotationStyle:"don't rotate"};
    let previous=null;
    function block(id,opcode,inputs={}){
      blocks[id]={opcode,next:null,parent:previous,inputs,fields:{},shadow:false,topLevel:!previous};
      if(previous)blocks[previous].next=id;
      else Object.assign(blocks[id],{x:64,y:64});
      previous=id;
    }
    function menu(id,opcode,input,child,name){
      const shadow=id+'menu';
      block(id,opcode,{[input]:[1,shadow]});
      blocks[shadow]={opcode:child,next:null,parent:id,inputs:{},fields:{[input]:[name,null]},shadow:true,topLevel:false};
    }
    block('start','event_whenflagclicked');
    const leap=canLeap();
    for(const [i,pair] of score.entries()){
      const [pitch,rhythm]=pair;
      const key=rhythm?notes[pitch]+' '+rhythms[rhythm].toLowerCase():'Rest';
      const label='Beat '+(i+1);
      const pose=keyPose(i,leap);
      costumes.push(art(label,lights(pose,i,rhythm)+figure(pose)));
      menu('show'+i,'looks_switchcostumeto','COSTUME','looks_costume',label);
      if(!rhythm){
        block('rest'+i,'control_wait',{DURATION:[1,[4,String(60/bpm)]]});
        continue;
      }
      if(!samples.has(key)){
        const pcm=tone(pair,bpm),bytes=wav(pcm),assetId=md5(bytes),md5ext=assetId+'.wav';
        files.set(md5ext,bytes);
        sounds.push({name:key,assetId,md5ext,rate,sampleCount:pcm.length,dataFormat:'wav',format:''});
        samples.set(key,true);
      }
      menu('sound'+i,'sound_playuntildone','SOUND_MENU','sound_sounds_menu',key);
    }
    const doc={targets:[backdrop,dancer],monitors:[],extensions:[],
      meta:{semver:'3.0.0',vm:'0.2.0',agent:'Aperture School of Technology'}};
    files.set('project.json',utf(JSON.stringify(doc)));
    return archive(files);
  }

  // A steady count gives the dancer a reference pitch. Beat five must rise.
  function assess(){
    if(free){
      if(!score.some(([,r])=>r))return {at:0,text:'Every beat is silent. Put a note on one beat to get started.'};
      if(!score.some(([p,r],i)=>r!==starter[i][1]||(r&&p!==starter[i][0])))
        return {at:selected,text:'Give the cue your own sound. Change a note or rhythm, then play all eight beats.'};
      return {ok:true,text:'Your remix is ready. Try another tempo or take the project into Scratch.'};
    }
    for(let i=0;i<4;i++){
      const [pitch,r]=score[i];
      if(r!==1)return {at:i,text:'Beat '+(i+1)+(r?' has two hits.':' is silent.')+' Choose Single to keep the count steady.'};
      if(pitch!==score[0][0])return {at:i,text:'Match beat '+(i+1)+' to '+notes[score[0][0]]+', the note on beat 1.'};
    }
    if(score[0][0]===notes.length-1)return {at:0,text:'C5 is the highest note. Use a lower note for the count so beat 5 can rise.'};
    if(score[4][1]!==1)return {at:4,text:'Give beat 5 one clear hit. Select Single, then pick a higher note.'};
    if(score[4][0]<=score[0][0])return {at:4,text:'Beat 5 needs a lift. Choose a note above '+notes[score[0][0]]+' to cue the jump.'};
    return {ok:true,text:'She caught the jump. Four steady counts and a higher fifth note gave her a clear cue.'};
  }
  const canLeap=()=>free?!!score[4][1]:!!assess().ok;
  const paths={
    play:'M6 4l13 8-13 8Z',
    stop:'M5 5h14v14H5Z',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    reset:'M4 6v6h6M4 12a8 8 0 1 1 2 6',
    down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
  };
  const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="${paths[id]}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="${id==='play'||id==='stop'?'currentColor':'none'}"/></svg>`;
  const keyButtons=(items,type)=>items.map((name,i)=>`<button type="button" data-${type}="${i}" aria-pressed="false">${name}</button>`).join('');
  root.innerHTML=`
  <section class="es-shell" aria-label="Encore Signal" aria-describedby="beat-goal">
    <div class="es-hero">
      <div class="es-theatre">
        <svg aria-hidden="true" viewBox="0 32 480 306" preserveAspectRatio="xMidYMid meet">
          ${stage}<g id="beat-figure"></g>
        </svg>
        <button id="beat-stop" type="button" hidden aria-label="Stop performance">${icon('stop')}Stop</button>
      </div>
      <div class="es-copy">
        <div class="es-mode" role="group" aria-label="Choose a project mode">
          <button type="button" id="beat-cue" aria-pressed="true">Cue challenge</button>
          <button type="button" id="beat-remix" aria-pressed="false">Free remix</button>
        </div>
        <h2 id="beat-heading">Cue the <em>leap.</em></h2>
        <p id="beat-goal">Give the dancer four single beats on the same note. On beat 5, play one higher note to signal her jump.</p>
        <p id="beat-result" aria-hidden="true" hidden></p>
        <div class="es-tempo">
          <label for="beat-tempo">Tempo</label>
          <input id="beat-tempo" type="range" min="72" max="144" step="2" value="108" aria-valuetext="108 beats per minute">
          <span id="beat-tempo-value">108 BPM</span>
        </div>
      </div>
    </div>
    <div class="es-console">
      <div class="es-track-title">
        <h3>Choose a beat</h3><span id="beat-progress">Two bars · 4/4</span>
      </div>
      <div class="es-sequence" role="group" aria-label="Eight beats, two bars" aria-describedby="beat-keys">
        ${starter.map((_,i)=>`<button type="button" data-pad="${i}" aria-pressed="false">
          <span>${pad(i+1)}</span> <b></b> <span class="es-signal" aria-hidden="true"></span>
        </button>`).join('')}
      </div>
      <div class="es-edit">
        <div role="group" aria-labelledby="beat-note-label">
          <h3 id="beat-note-label">Beat 3 · Note</h3>
          <div class="es-bank es-notes">${keyButtons(notes,'pitch')}</div>
        </div>
        <div role="group" aria-label="Rhythm">
          <h3>Rhythm</h3>
          <div class="es-bank es-rhythms">${keyButtons(rhythms,'rhythm')}</div>
        </div>
      </div>
      <div id="beat-feedback" role="status" aria-atomic="true"></div>
      <div class="es-transport">
        <button id="beat-play" type="button">${icon('play')}Play cue</button>
        <button id="beat-hear" type="button">${icon('sound')}Hear beat</button>
        <button id="beat-retry" type="button">${icon('reset')}Reset</button>
        <button id="beat-export" type="button">${icon('down')}Export .sb3</button>
      </div>
      <div class="ap-editor-links"><span>Your eight beats</span><a href="/studio?mode=scratch&project=music" id="beat-blocks">Edit as Scratch blocks ↗</a></div>
      <p id="beat-file" role="status" aria-atomic="true"></p>
      <details>
        <summary>Keyboard controls and Scratch export</summary>
        <p id="beat-keys">Focus a beat and use ← or → to move. Use ↑ or ↓ to change pitch, or press R to cycle through rest, single and double hits. Tab to any control and press Enter or Space.</p>
        <p>A single hit sounds once. A double hit splits the same time into two notes. A rest keeps the beat silent. Each bar has four beats. The last three beats are yours to compose.</p>
        <p>Choose <b>Export .sb3</b> to save the performance on this device. In the Scratch editor, save any open work first. Choose <b>File → Load from your computer</b>, select your .sb3 file, then click the green flag.</p>
        <p>Select Dancer to change the sound and pose blocks. Sounds are recorded at the tempo selected here. Change the tempo here and export again to make new sounds.</p>
      </details>
    </div>
  </section>`;
  const id=part=>root.querySelector('#beat-'+part);
  const all=what=>Array.from(root.querySelectorAll('[data-'+what+']'));
  const pads=all('pad'),pitches=all('pitch'),rhythmKeys=all('rhythm');
  const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const noteName=([p,r])=>r?notes[p]+' · '+rhythms[r]:'Rest';
  const label=()=>free?'Play remix':'Play cue';
  function show(text,kind='hint'){
    const box=id('feedback');
    box.dataset.tone=kind;
    if(box.textContent!==text)box.textContent=text;
    id('result').hidden=kind!=='win'&&kind!=='retry';
    id('result').textContent=text;
    id('result').dataset.tone=kind;
  }
  function paint(pose,i){
    id('figure').innerHTML=lights(pose,i,score[i][1])+figure(pose);
  }
  function selection(){
    const [pitch,rhythm]=score[selected];
    pads.forEach((b,i)=>press(b,i===selected));
    pitches.forEach((b,i)=>press(b,i===pitch&&!!rhythm));
    rhythmKeys.forEach((b,i)=>press(b,i===rhythm));
    id('note-label').textContent='Beat '+(selected+1)+' · Note';
    id('hear').disabled=!rhythm;
  }
  function updateEditor(){
    id('blocks').href='/studio?mode=scratch&project=music&score='+score.map(v=>v.join('')).join('')+'&bpm='+bpm+'&beat='+selected+'&remix='+(free?1:0);
  }
  function display(hint){
    updateEditor();
    pads.forEach((b,i)=>{
      const [n,r]=score[i];
      b.querySelector('b').textContent=r?notes[n]:'Rest';
      b.setAttribute('aria-description','Beat '+(i+1)+'. '+rhythms[r]+'.');
      b.dataset.hits=r;b.dataset.pos=n;
    });
    selection();
    id('tempo').value=bpm;
    id('tempo').setAttribute('aria-valuetext',bpm+' beats per minute');
    id('tempo-value').textContent=bpm+' BPM';
    id('file').textContent='';
    const check=assess();
    if(hint)show(hint);
    else if(!check.ok)show(check.text);
    else show(free?'Your remix is ready to hear. Play it from the top.':'The count is in place. Play the cue to see the jump.');
  }
  let current=null,audio=null,serial=0,undo=null,previousWin='';
  function stop(){
    serial++;
    const job=current;
    if(!job)return;
    cancelAnimationFrame(job.frame);
    if(job.source){
      try{job.source.stop()}catch{}
      job.source.disconnect();
    }
    current=null;
    id('stop').hidden=true;
    pads.forEach(b=>b.classList.remove('es-playing'));
    id('play').innerHTML=icon('play')+label();
    id('progress').textContent='Two bars · 4/4';
  }
  function move(i,focus=false){
    selected=(i+8)%8;selection();updateEditor();
    if(focus)pads[selected].focus({preventScroll:true});
  }
  function edit(){
    stop();undo=null;
    id('retry').innerHTML=icon('reset')+'Reset';
    display();paint(keyPose(selected,canLeap()),selected);
  }
  function changePitch(i){
    score[selected][0]=i;
    if(!score[selected][1])score[selected][1]=1;
    edit();
  }
  function changeRhythm(i){
    score[selected][1]=i;edit();
  }
  function setMode(mode){
    if(free===mode)return;
    free=mode;stop();press(id('cue'),!free);press(id('remix'),free);
    id('heading').innerHTML=free?'Write the <em>encore.</em>':'Cue the <em>leap.</em>';
    id('goal').textContent=free?'Make the last eight beats your own. Change a note or rhythm, then play the full remix.':
      'Give the dancer four single beats on the same note. On beat 5, play one higher note to signal her jump.';
    id('play').innerHTML=icon('play')+label();
    display();paint(keyPose(selected,canLeap()),selected);
  }
  function finish(job){
    stop();
    if(job.preview){
      show('Beat '+(job.start+1)+' · '+noteName(score[job.start])+'. '+(job.silent?'Visual preview only. Sound is unavailable.':''));
      return;
    }
    const check=assess();
    const alt=job.silent?' Sound is unavailable. The visual cue still plays.':'';
    if(!free)window.aperturePassport?.record('game','cue',!!check.ok);
    if(!check.ok){
      move(check.at);show(check.text+alt,'retry');return;
    }
    show(check.text+alt,'win');
    const summary=(free?'Made an eight-beat remix':'Cued the leap with four steady beats and a higher note')+' at '+bpm+' BPM.';
    const signature=JSON.stringify([free,score,bpm]);
    if(previousWin!==signature){
      previousWin=signature;
      document.dispatchEvent(new CustomEvent('aperture:solved',{detail:{summary}}));
    }
  }

  async function perform(preview){
    if(current){
      const sameMode=current.preview===preview;
      stop();
      if(sameMode){show('Stopped. Change a beat or play again.');return}
    }
    const token=++serial;
    const job=current={start:preview?selected:0,preview,leap:canLeap(),silent:true,frame:0,source:null};
    id('play').innerHTML=preview?icon('play')+label():icon('stop')+'Stop';
    if(!preview){
      const theatre=root.querySelector('.es-theatre');
      const bounds=theatre.getBoundingClientRect();
      if(bounds.top<0||bounds.bottom>innerHeight)theatre.scrollIntoView({block:'start',behavior:'instant'});
      id('stop').hidden=id('play').getBoundingClientRect().bottom<=innerHeight;
    }
    const voices=(preview?[score[selected]]:score).map(pair=>tone(pair,bpm));
    const segment=voices[0].length/rate;
    const duration=segment*voices.length;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio){
        if(!audio||audio.state==='closed')audio=new Audio();
        if(audio.state!=='running')await Promise.race([audio.resume(),new Promise(resolve=>setTimeout(resolve,500))]);
        if(token!==serial)return;
        if(audio.state==='running'){
          const buffer=audio.createBuffer(1,voices[0].length*voices.length,rate);
          const channel=buffer.getChannelData(0);
          voices.forEach((pcm,i)=>{for(let j=0;j<pcm.length;j++)channel[i*pcm.length+j]=pcm[j]/32768});
          const source=audio.createBufferSource();
          source.buffer=buffer;source.connect(audio.destination);
          job.t0=audio.currentTime+.024;
          source.start(job.t0);
          job.silent=false;job.source=source;
        }
      }
    }catch{/* A blocked or unavailable audio device still allows a visual performance. */}
    if(token!==serial)return;
    const begin=performance.now();
    let previous=-1,lastPaint=-100;
    show(job.silent?'Visual performance. Sound is unavailable.':preview?'Playing beat '+(job.start+1)+'.':'Listen for the downbeat on 5.');
    function frame(time){
      if(token!==serial)return;
      const wall=(time-begin)/1000;
      if(!job.silent&&audio.state!=='running'){stop();show('Sound was interrupted. Play again to restart the performance.');return}
      const sec=Math.max(0,job.silent?wall:audio.currentTime-job.t0);
      const local=Math.min(voices.length-1,Math.floor(sec/segment)),i=job.start+local;
      const t=clamp(sec/segment-local,0,1);
      const changed=i!==previous;
      if(changed){
        pads.forEach((b,j)=>b.classList.toggle('es-playing',j===i));
        id('progress').textContent='Beat '+(i+1)+' · '+noteName(score[i]);
        previous=i;
      }
      if(changed||(!reduced.matches&&!preview&&time-lastPaint>=32)){
        const pose=reduced.matches||preview?keyPose(i,job.leap):movement(i,t,job.leap);
        paint(pose,i);lastPaint=time;
      }
      if(sec>=duration){finish(job);return}
      if(wall>duration+3){stop();show('Playback paused. Play the cue again to restart.');return}
      job.frame=requestAnimationFrame(frame);
    }
    frame(begin);
  }
  pads.forEach((button,i)=>{
    button.addEventListener('click',()=>move(i));
    button.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const key=e.key.toLowerCase();
      if(key==='arrowright'||key==='arrowleft')move(i+(key==='arrowright'?1:-1),true);
      else if(key==='arrowup'||key==='arrowdown'){
        move(i);changePitch(clamp(score[i][0]+(key==='arrowup'?1:-1),0,notes.length-1));
      }else if(key==='r'){
        move(i);changeRhythm((score[i][1]+1)%3);
      }else return;
      e.preventDefault();
    });
  });
  pitches.forEach((b,i)=>b.addEventListener('click',()=>changePitch(i)));
  rhythmKeys.forEach((b,i)=>b.addEventListener('click',()=>changeRhythm(i)));
  id('tempo').oninput=e=>{bpm=clamp(Number(e.target.value),72,144);edit()};
  id('play').onclick=()=>perform(false);
  id('stop').onclick=()=>{stop();show('Stopped. Change a beat or play again.');id('play').focus({preventScroll:true})};
  id('hear').onclick=()=>perform(true);
  id('cue').onclick=()=>setMode(false);
  id('remix').onclick=()=>setMode(true);
  id('retry').onclick=()=>{
    stop();
    if(undo){({bpm,score,selected}=undo);undo=null}
    else{undo={score,bpm,selected};score=fresh();bpm=108;selected=2}
    id('retry').innerHTML=icon('reset')+(undo?'Undo reset':'Reset');
    display();paint(poses[1],1);
  };
  id('export').onclick=()=>{
    try{
      const url=URL.createObjectURL(project());
      const a=document.createElement('a');
      a.download='Encore-Signal-'+bpm+'bpm.sb3';a.href=url;
      root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      id('file').textContent='Your .sb3 file is ready. In the Scratch editor, choose File → Load from your computer, then click the green flag.';
    }catch{
      id('file').textContent='This browser could not prepare the file. Try the project in a browser that allows local downloads.';
    }
  };
  const ctl=new AbortController();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&current){stop();show('Paused while you were away. Press Play to start from the top.')}
  },{signal:ctl.signal});
  window.addEventListener('pagehide',()=>{stop();if(audio?.state==='running')audio.suspend().catch(()=>{})},{signal:ctl.signal});
  const params=new URLSearchParams(location.search);
  const original=apertureProjects.beat(params);
  if(original){
    score=original[0].match(/../g).map(pair=>[+pair[0],+pair[1]]);bpm=original[1];
    if(/^[0-7]$/.test(params.get('beat')))selected=+params.get('beat');
    if(params.get('remix')==='1')setMode(true);
    display();paint(keyPose(selected,canLeap()),selected);
  }else{display();paint(poses[1],1)}
  return ()=>{ctl.abort();stop();if(audio&&audio.state!=='closed')audio.close().catch(()=>{})}
}

;
'use strict';
// A fictional, local-only sonar simulation. No learner accounts or remote score service.
const deepSeaLab=(()=>{
  const scenarios=[
    {id:'ice',title:'Beneath the ice',data:[60,75,90,null,120],order:[0,3,1,2]},
    {id:'rift',title:'The blue rift',data:[40,60,null,100,120],order:[2,0,3,1]},
    {id:'rise',title:'Return current',data:[120,null,90,75,60],order:[1,3,0,2]}
  ];
  function mission(index=0){
    const s=scenarios[index%scenarios.length],hole=s.data.indexOf(null);
    const packets=s.data.map((depth,i)=>({time:i*15,depth})).filter(p=>p.depth!==null);
    return {...s,hole,packets,target:(s.data[hole-1]+s.data[hole+1])/2};
  }
  const rect=(g,x,y,w,h,r,color)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()};
  function ocean(canvas,reduce){
    const g=canvas.getContext('2d'),W=940,H=638;
    canvas.width=W*2;canvas.height=H*2;g.scale(2,2);
    const back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;
    const c=back.getContext('2d');c.scale(2,2);
    let seed=90210;
    function rnd(){seed=48271*seed%2147483647;return seed/2147483647}
    const gradient=(ctx,x1,y1,x2,y2,...colors)=>{const grad=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad};
    const dot=(ctx,x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
    const shape=(ctx,pts,fill)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
    const bloom=(ctx,x,y,r,col)=>{const halo=ctx.createRadialGradient(x,y,0,x,y,r);halo.addColorStop(0,col);halo.addColorStop(1,'transparent');dot(ctx,x,y,r,halo)};
    c.fillStyle=gradient(c,0,0,0,H,'#0c7590','#0b5276','#073756','#051934','#030e22');c.fillRect(0,0,W,H);
    bloom(c,478,0,390,'#65f2f8bd');
    for(let i=0;i<36;i++){
      let x=220+rnd()*500,r=rnd()*68;
      shape(c,[[x,0],[x+10+r,0],[x-50+r,520],[x-254,520]],gradient(c,x,0,x-20,480,'#abefff13','#7ae1ff04','#2c8bab00'))
    }
    for(let i=0;i<7;i++){
      let y=10+i*2;let pts=[[0,0],[W,0]];
      for(let x=W;x>=-20;x-=25)pts.push([x,y+14*rnd()+15*Math.sin(x*.011+i)+Math.max(0,Math.abs(W/2-x)-248)*.25*rnd()]);
      shape(c,pts,['#cef8ff50','#baf1ff30','#a6e5ff26','#8fd2ec27','#0063854a','#0d517c52','#0e44603d'][i]);
    }
    for(let i=0;i<70;i++){
      const x=rnd()*W,y=30+rnd()*78;
      c.fillStyle='#d8ffff37'; c.fillRect(x,y,4+rnd()*52,.4+rnd());
    }
    for(let layer=0;layer<4;layer++){
      const ridge=[[0,H],[W,H]];
      for(let x=W;x>=-25;x-=17){
        const edge=(Math.abs(x-W/2)/(W/2))**2.8;
        const y=490+layer*49-290*edge+65*Math.sin(x/138+layer*2)+rnd()*35;
        ridge.push([x,y])
      }
      shape(c,ridge,['#0d3850a1','#072e47','#051c32','#031124'][layer])
    }
    for(let i=0;i<85;i++){
      const x=rnd()*W,y=H-rnd()*92-103*(Math.abs(x-W/2)/(W/2))**2.7;
      const h=5+rnd()*37;
      c.beginPath();c.moveTo(x,y+60);c.quadraticCurveTo(x+19,y,x,y-h);
      c.lineWidth=1+rnd()*2;c.strokeStyle='#0c3340';c.stroke();
      dot(c,x,y-h,1+rnd()*2,'#34c2c2ab');bloom(c,x,y-h,11,'#22fbb539')
    }
    for(let i=0;i<22;i++){
      const x=520+rnd()*240,y=100+rnd()*85,r=2+rnd()*4;
      shape(c,[[x-r,y],[x+1,y-r*.4],[x+r,y],[x+1,y+r*.4]],'#04334d83');
      shape(c,[[x+r*.75,y],[x+1.65*r,y-r*.55],[x+1.6*r,y+r*.55]],'#04334d83')
    }
    const bubbles=Array.from({length:90},()=>[rnd()*W,rnd()*H,1+rnd()*2,rnd()]);
    let y=250,v=0,tick=0,frame=0,last=0,tx=0,model,visible=true,active=true;
    const depthY=d=>116+(d-30)*3.6;
    function draw(now){
      if(!active||!visible||document.hidden)return;
      const dt=Math.min(Math.max((now-last)/1000,0),.04);last=now;
      if(!reduce)tick+=dt;
      const dest=depthY(model.depth);
      if(reduce)y=dest;else{v+=((dest-y)*54-v*13.5)*dt;y+=v*dt}
      g.drawImage(back,0,0,W,H);
      for(const [x0,y0,r,a] of bubbles){
        const x=x0+Math.sin(tick*.32+y0)*13,by=H-(y0+tick*(7+a*17))%H;
        dot(g,x,by,r*.62,'#a0f3ff75')
      }
      // Grid and recovered sensor trail.
      for(let depth=40;depth<=140;depth+=20){
        const yy=depthY(depth);
        g.fillStyle='#c3f8ff2b';g.fillRect(94,yy,774,1.25);
        g.fillStyle='#ccf6ff';g.font='500 19px ui-monospace,monospace';g.fillText(depth+'m',19,yy+6)
      }
      const beaconX=165+model.hole*148;
      const points=model.known.map(({time,depth})=>[165+time/15*148,depthY(depth)]);
      g.lineWidth=3;g.setLineDash([7,8]);g.strokeStyle='#8cfff7ba';g.beginPath();
      points.forEach(([x,py],i)=>i?g.lineTo(x,py):g.moveTo(x,py));g.stroke();g.setLineDash([]);
      points.forEach(([x,py])=>{bloom(g,x,py,25,'#47f9e263');dot(g,x,py,7,'#87fff0')});
      const lock=model.phase===3;
      const x=model.phase>=2?beaconX:180+Math.min(model.known.length,3)*103;
      tx=reduce||!tx?x:tx+(x-tx)*(1-Math.exp(-dt*6));
      if(model.phase>0)for(let i=0;i<3;i++){
        const p=(tick*.34+i/3)%1;
        g.beginPath();g.arc(beaconX,lock?depthY(model.target):y,20+p*155,0,Math.PI*2);g.lineWidth=2;
        g.strokeStyle='rgba(109,255,230,'+(.68*(1-p))+')';g.stroke()
      }
      const dy=y+(reduce?0:Math.sin(tick*1.55)*4);
      g.save();g.translate(tx,dy);g.rotate(reduce?0:Math.max(-.19,Math.min(.19,v/2100))+.014*Math.sin(tick*1.3));
      const beam=gradient(g,63,5,350,40,'#f5ffffaa','#b7f9ff24','#a3eeff00');
      shape(g,[[71,7],[345,-49],[374,116],[71,16]],beam);
      bloom(g,0,2,160,lock?'#29ffc762':'#27cfff55');
      rect(g,-52,31,99,10,4,'#072439');rect(g,-48,25,10,12,2,'#b4d9df');rect(g,24,25,10,12,2,'#a1c3cf');
      rect(g,-77,-17,22,36,8,'#112739');rect(g,-89,-11,13,24,5,'#e19a37');rect(g,-19,-43,28,19,6,'#b87722');
      rect(g,-5,-61,4,24,1,'#c9edf1');dot(g,-3,-60,4,'#fdb560');bloom(g,-3,-60,18,'#ff8a548a');
      rect(g,-65,-31,134,65,30,gradient(g,0,-31,0,34,'#fff4bb','#ffbe44','#d16e0c','#50261b'));
      rect(g,-51,-22,38,7,3,'#fff0a6');rect(g,-48,5,32,11,5,'#5d3d1f');
      for(let i=0;i<3;i++)rect(g,-43+9*i,7,5,7,2,'#191f2e');
      dot(g,39,-1,33,'#b46014');dot(g,39,-1,30,'#132838');dot(g,39,-1,25,gradient(g,16,-23,62,22,'#b5faff','#1284a4','#061934','#03223a'));
      dot(g,46,-14,6,'#eaffffbf');dot(g,69,12,6,'#fffde9');bloom(g,69,12,20,'#e1fafbbd');
      for(let i=0;i<7;i++){
        const p=(tick*.6+i/7)%1;dot(g,-95-p*106,Math.sin(tick*3+i)*10-p*26,1.5+(1-p)*3,'#b0fbff96')
      }
      g.restore();
      if(lock){g.beginPath();g.arc(beaconX,depthY(model.target),57,0,Math.PI*2);g.strokeStyle='#fff4b0';g.lineWidth=3;g.stroke()}
      if(!reduce)frame=requestAnimationFrame(draw)
    }
    function wake(){cancelAnimationFrame(frame);if(model)frame=requestAnimationFrame(draw)}
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake()}):null;
    observer?.observe(canvas);document.addEventListener('visibilitychange',wake);
    return {set(data){model=data;wake()},close(){active=false;cancelAnimationFrame(frame);observer?.disconnect();document.removeEventListener('visibilitychange',wake)}}
  }
  function markup(){
    return `<section class="ds" aria-label="Deep-Sea Rescue">
      <div class="ds-head"><div><span class="ds-kicker">Ocean lab &nbsp; / &nbsp; Free mission</span><h1>Deep-Sea Rescue</h1></div>
      <div class="ds-util"><button data-sea-audio aria-pressed="false">Sound off</button><button data-sea-retry>Restart</button></div></div>
      <div class="ds-play"><div class="ds-view"><canvas aria-hidden="true"></canvas><span class="ds-station" data-sea-location></span><span class="ds-read" data-sea-read></span><span class="ds-social" data-sea-signal></span></div>
      <div class="ds-room"><div data-sea-state></div><div data-sea-buttons></div><p data-sea-message role="status"></p><div data-sea-extra></div></div></div>
      <details class="ds-how"><summary>How to play</summary><p>Tap the four transmissions in the order they were sent. Spot the gap, then guide the yellow search drone to an estimated depth. Use the slider or the arrow keys to adjust the depth. There’s no countdown. You can retry as often as you like.</p><p>This is a fictional signal puzzle. No login, personal details or sound needed.</p></details>
      <div class="ds-next"><div><small>For families · Three live sessions</small><h2>Build your own rescue console.</h2><p>Make a sensor timeline, test a lost signal and present your mission log with a coach. ${campSeason.schedule} · ${campSeason.amount()} per learner.</p></div><div><label>Choose dates<select data-sea-week></select></label><a class="lp-cta" data-sea-request>Request Your Camp Spot ↗</a><a href="/camps">Compare all 35 projects →</a></div></div>
    </section>`;
  }

  function mount(root,index=0){
    const get=t=>root.querySelector('[data-sea-'+t+']');
    const panel=get('buttons'),message=get('message'),extra=get('extra');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world=ocean(root.querySelector('canvas'),reduced);
    let run=mission(index),phase=0,depth=60,known=[],mistakes=0,hints=0,activeSound=false,ctx=null;
    const weeks=campSeason.remaining();
    get('week').replaceChildren(...(weeks.length?weeks.map(d=>new Option(d.label+' · '+d.time,d.id)):[new Option('Ask for new dates','')]));
    function dates(){get('request').href=campSeason.link('ocean',get('week').value);if(!get('week').value)get('request').textContent='Ask for new dates ↗'}
    get('week').onchange=dates;dates();
    function tone(hz){
      if(!activeSound||!ctx)return;
      const o=ctx.createOscillator(),a=ctx.createGain(),now=ctx.currentTime;o.type='sine';o.frequency.value=hz;
      a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(.055,now+.012);a.gain.exponentialRampToValueAtTime(.0001,now+.29);
      o.connect(a);a.connect(ctx.destination);o.start(now);o.stop(now+.3)
    }
    get('audio').onclick=()=>{
      try{ctx??=new AudioContext();ctx.resume();activeSound=!activeSound;get('audio').setAttribute('aria-pressed',activeSound);get('audio').textContent=activeSound?'Sound on':'Sound off';tone(880)}
      catch{get('audio').textContent='No audio'}
    };
    function refresh(){
      world.set({depth,known,phase,hole:run.hole,target:run.target});
      get('location').textContent='Dive 0'+(index+1)+'  /  '+run.title;
      get('read').textContent=depth+' m';
      get('signal').textContent=phase===3?'✓ Signal restored':phase===2?'Search mode':known.length+' / 4 packets';
    }
    const dataLine=()=>`<div class="ds-data">${run.data.map((d,i)=>`<span><small>${i*15} s</small><b>${d===null?(phase===3?'≈ '+run.target:'?'):d}${d!==null||phase===3?' m':''}</b></span>`).join('')}</div>`;
    function miss(msg){mistakes++;message.textContent=msg;tone(164)}
    function draw(focus=false){
      refresh();
      const copy=[
        ['Restore the timeline','A research sub went silent. Tap its messages from earliest to latest. Use the time stamp, not the depth.'],
        ['Find the missing ping','One transmission arrives every 15 seconds. Which time stamp is missing?'],
        ['Guide the beacon','Assume a steady rate between the two readings around the gap. Set the search depth for '+run.hole*15+' seconds.'],
        ['Signal restored','Your beacon reached the search zone at '+run.target+' m. That depth is an estimate. The original packet is still missing.']
      ][phase];
      get('state').innerHTML=`<div class="ds-progress">${[0,1,2].map(i=>`<i class="${i<=phase?'on':''}"></i>`).join('')}</div>
      <small>${phase<3?'Mission '+(phase+1)+' of 3':'Dive complete'}</small><h2 tabindex="-1">${copy[0]}</h2><p>${copy[1]}</p>`;
      message.textContent='';extra.innerHTML=phase<3?'<button class="ds-help" data-hint>Get a hint</button>':'';
      const hint=extra.querySelector('button');
      if(hint)hint.onclick=()=>{hints++;message.textContent=[
        'Start with the smallest unused number ending in s. Tap '+run.packets[known.length].time+' s next.',
        'Count up from 0 in steps of 15. Which value is absent from the four time stamps?',
        'Add '+run.data[run.hole-1]+' m and '+run.data[run.hole+1]+' m, then divide by two. One packet is missing, so you inferred its depth.'
      ][phase]};
      if(phase===0){
        panel.innerHTML=`<div class="ds-packets">${run.order.map(n=>`<button data-packet="${n}"><b>${run.packets[n].time} s</b><span>${run.packets[n].depth} m deep</span></button>`).join('')}</div>`;
        for(const b of panel.querySelectorAll('[data-packet]'))b.onclick=()=>{
          const n=Number(b.dataset.packet);
          if(n!==known.length){miss('An earlier message is still waiting. Keep the signals you already restored.');return}
          known.push(run.packets[n]);depth=known.at(-1).depth;b.disabled=true;b.querySelector('span').textContent='✓ Recovered';tone(390+110*n);
          if(known.length===4){phase++;draw(true)}else{refresh();message.textContent=known.length+' of 4 ordered. Find the next time stamp.'}
        };
      }else if(phase===1){
        panel.innerHTML=`<div class="ds-data">${known.map(p=>`<span><small>${p.time} s</small><b>${p.depth} m</b></span>`).join('')}</div>
          <div class="ds-choice">${[15,30,45].map(t=>`<button data-gap="${t}">${t} s</button>`).join('')}</div>`;
        for(const b of panel.querySelectorAll('[data-gap]'))b.onclick=()=>{
          if(+b.dataset.gap!==run.hole*15){miss('You have a reading at '+b.dataset.gap+' seconds. Look for the longer gap.');return}
          phase=2;depth=run.data[run.hole-1];tone(620);draw(true)
        };
      }else if(phase===2){
        panel.innerHTML=`${dataLine()}<label class="ds-gauge">Search depth <output>${depth} m</output><input type="range" min="30" max="140" step="1" value="${depth}" aria-label="Search depth in meters" data-depth></label>
          <div class="ds-choice"><button data-trim="-1" aria-label="One meter shallower">−1 m</button><button data-trim="1" aria-label="One meter deeper">+1 m</button></div>
          <div class="ds-tag">Log this depth as</div><div class="ds-choice"><button data-kind="read">Measured</button><button data-kind="model">Estimated</button></div>`;
        const slider=panel.querySelector('[data-depth]');
        slider.oninput=()=>{depth=Number(slider.value);panel.querySelector('output').textContent=depth+' m';message.textContent='';refresh()};
        for(const b of panel.querySelectorAll('[data-trim]'))b.onclick=()=>{slider.value=depth+Number(b.dataset.trim);slider.oninput()};
        for(const b of panel.querySelectorAll('[data-kind]'))b.onclick=()=>{
          if(b.dataset.kind==='read'){miss('The sub sent no reading at this time. Which label acknowledges that gap?');return}
          if(depth!==run.target){miss('Your beacon is too '+(depth<run.target?'shallow. Move deeper.':'deep. Move up.')+' Aim halfway between the neighboring depths.');return}
          phase=3;tone(990);draw(true)
        }
      }else{
        const result='Recovered 4 signals. '+mistakes+' retries · '+hints+' hints.';
        panel.innerHTML=`${dataLine()}<p>${result}</p><div class="ds-win"><button data-next-dive>${index===2?'Replay first dive':'Next dive →'}</button><button data-log>Save log ↓</button></div>`;
        panel.querySelector('[data-next-dive]').onclick=()=>{index=(index+1)%scenarios.length;restart()};
        panel.querySelector('[data-log]').onclick=()=>{
          const log=['Deep-Sea Rescue · Simulated dive',run.title,result,'','Time (s),Depth (m),Source',...run.data.map((d,i)=>[i*15,d??run.target,d===null?'Estimated':'Measured'].join(',')),'','Assumption: Constant rate between adjacent observations.','The real depth at '+run.hole*15+' s remains unknown.'].join('\n');
          const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([log],{type:'text/plain'}));a.download='rescue-'+run.id+'.txt';root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
        }
      }
      if(focus)get('state').querySelector('h2').focus({preventScroll:true})
    }
    function restart(){run=mission(index);phase=0;depth=run.packets[0].depth;known=[];mistakes=hints=0;draw(true)}
    get('retry').onclick=restart;draw();
    return ()=>{world.close();if(ctx)ctx.close()}
  }
  return {markup,mount,mission}
})();


;
'use strict';
const skylineLab=(()=>{
const gates=[[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]],python="\"\"\"Aperture · Skyline Relay. Run with Python 3. No packages or internet needed.\"\"\"\nGATES = [[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]]\n\ndef height(tick, speed, gravity, delay):\n    steps = max(0, tick - delay)\n    return max(0, speed * steps - gravity * steps * (steps - 1) // 2)\n\ndef score(level, speed, gravity, delay):\n    if not 1 <= level <= len(GATES):\n        raise ValueError(\"Choose a course from 1 to 6.\")\n    if speed not in range(6, 17) or gravity not in range(1, 4) or delay not in range(5):\n        raise ValueError(\"Set speed 6-16, gravity 1-3 and delay 0-4.\")\n    rows = []\n    for tick, low, high in GATES[level-1]:\n        y = height(tick, speed, gravity, delay)\n        status = \"below\" if y < low else \"above\" if y > high else \"clear\"\n        rows.append((tick, low, high, y, status))\n    return rows\n\ndef run():\n    solved = set()\n    print(\"SKYLINE RELAY | Match the height of every gate.\")\n    print(\"Your lift starts at speed, then drops by gravity each step.\")\n    print(\"After launch, the first step adds the full speed.\")\n    while len(solved) < len(GATES):\n        print(\"Cleared:\", sorted(solved), \"| Gates are [tick, minimum, maximum].\")\n        current = next(n for n in range(1, 7) if n not in solved)\n        print(\"Course\", current, GATES[current-1])\n        command = input(\"Speed (6-16), gravity (1-3), delay (0-4), e.g. 7 2 0. Q quits: \")\n        if command.lower().strip() == \"q\":\n            return\n        try:\n            speed, gravity, delay = map(int, command.split())\n            rows = score(current, speed, gravity, delay)\n        except ValueError as error:\n            print(\"Try again.\", error)\n            continue\n        for tick, low, high, y, status in rows:\n            print(f\"Step {tick:2} | target {low}-{high} | height {y} | {status}\")\n        if all(row[-1] == \"clear\" for row in rows):\n            print(\"Course clear!\")\n            solved.add(current)\n        else:\n            print(\"Use the first miss to choose a different launch.\")\n    print(\"City link restored. Remix the GATES table and test your new course.\")\n\nif __name__ == \"__main__\":\n    run()\n",pixel="Skyline Relay · PixelPAD 2D companion\nUse a new private project. Add a small original sprite to a class named Courier.\nPut exactly one Courier in the room. Use the Start and Loop tabs of that object.\nOpen the output console. Choose the course and adjust speed, gravity and delay in Start.\nPress the up arrow to run each attempt. Keep a note of the first failed gate.\nPressing up again restarts the same trial. Re-run the project after changing Start.\nThe screen positions are scaled for display. Gate checks use the model units.\nThis is a source recipe. Test it in PixelPAD before teaching.\n\n--- START ---\nself.course = 1\nself.speed = 7\nself.gravity = 2\nself.delay = 0\nself.gates = [[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]]\nself.x = -160\nself.y = -70\nself.frame = 0\nself.running = False\nself.clear = 0\nprint(self.gates[self.course - 1])\n\n--- LOOP ---\nif key_was_pressed(\"arrowUp\"):\n    self.running = True\n    self.frame = 0\n    self.clear = 0\n\nif self.running:\n    if self.frame % 8 == 0:\n        tick = self.frame // 8\n        steps = max(0, tick - self.delay)\n        height = max(0, self.speed * steps - self.gravity * steps * (steps - 1) // 2)\n        self.x = -160 + 18 * tick\n        self.y = -70 + 2 * height\n        for gate in self.gates[self.course - 1]:\n            if gate[0] == tick:\n                if gate[1] <= height and height <= gate[2]:\n                    self.clear = self.clear + 1\n                    print(\"Gate cleared\", tick, height)\n                else:\n                    print(\"Missed at step\", tick, \"height\", height)\n        if tick == 17:\n            self.running = False\n            print(\"Gates cleared\", self.clear, \"of\", len(self.gates[self.course - 1]))\n    self.frame = self.frame + 1\n\n--- END ---\nRemix. Add an original gate marker at x = -160 + 18 * tick.\nFor a companion challenge, add a second route that uses a different gravity.\nEditor references\nhttps://pixelpad.io/docs/?c=start-loop\nhttps://pixelpad.io/docs/?c=input\n";

  const focus=['Variables','Loops','Conditionals','Functions','Regression tests','Optimization'];
  const target=[
    'Predict a height after three ticks. Change one number and test it.',
    'A loop repeats the same motion. Match both the early and late gate.',
    'Delay the launch. Use a condition so the courier stays at ground level before takeoff.',
    'Separate your height function from the rule that checks all three gates.',
    'Record the result at each gate. Changing the last gate must not break the first two.',
    'All three heights must be exact. Find a pattern, or write loops to test the 165 possible combinations.'
  ];
  const height=(t,v,g,d)=>{const steps=Math.max(0,t-d);return Math.max(0,v*steps-g*steps*(steps-1)/2)};
  const run=(i,v,g,d)=>gates[i].map(([t,lo,hi])=>{const y=height(t,v,g,d);return [t,lo,hi,y,y<lo?'below':y>hi?'above':'clear']});
  const markup=()=>`<section class="wk sk"><div class="wk-head"><div><small>Python lab / PixelPAD companion</small><h1>Skyline Relay</h1><p>Fly a courier across six rooftop routes. Set a launch, pass through the gold gates and take the Python game home.</p></div><a href="/camps?theme=games">Explore game camps ↗</a></div>
    <nav class="ap-editor-links" aria-label="Open this course in Code Studio"><span>Edit this flight</span><a data-open-py href="/studio?mode=python">Python IDE ↗</a><a data-open-pixel href="/studio?mode=pixelpad">PixelPAD practice ↗</a></nav>
    <div class="wk-tabs">${focus.map((n,i)=>`<button data-course="${i}">${i+1} · ${n}</button>`).join('')}</div>
    <div class="sk-board"><div><div class="sk-window"><canvas width="1300" height="720" aria-label="Simulation of your launch path. Gate heights and results appear below."></canvas></div>
    <div class="sk-report"></div><div class="sk-log" role="status"></div></div>
    <div class="sk-tune"><small class="sk-count"></small><h2></h2><p class="sk-goal"></p>
    ${[['speed',6,16,7],['gravity',1,3,2],['delay',0,4,0]].map(([id,min,max,val])=>`<label><code>${id} = <output>${val}</output></code><input aria-label="${id}" type="range" step="1" data-control="${id}" min="${min}" max="${max}" value="${val}"></label>`).join('')}
    <div class="sk-actions"><button data-run>Launch ▶</button><button data-reset>Reset</button><button data-next hidden>Next →</button></div></div></div>
    <div class="wk-board"><article><small>From play to Python</small><h2>Change the flight rule.</h2>
       <p>You rise by the launch speed on the first tick. Each later tick adds less lift, until you fall. A delay keeps the courier on the roof before takeoff.</p>
       <div class="wk-sheet"><div>Flight model</div><pre class="sk-code"></pre></div>
       <p class="wk-muted">The sliders use a simulation. Open Python IDE above to run your settings as Python or download the standalone game. Try <code>python3 skyline_relay.py</code>.</p>
       <button data-py>Get the Python game ↓</button>
    </article><aside><small>PixelPAD 2D</small><h2>Bring your own character.</h2><p>Create a Courier object with an original sprite. Put the setup code in Start and the motion in Loop. Use the up arrow to launch. Read the gate results in the console.</p>
       <button data-pixel>Get Start + Loop code ↓</button><p class="wk-muted">The recipe needs a PixelPAD project. Test it in the editor before sharing.</p><a href="https://pixelpad.io/docs/?c=start-loop" target="_blank" rel="noopener noreferrer">PixelPAD guide ↗</a>
       <h3>Advanced challenge</h3><p>Find every solution to course six, then prove why no other setting works. Write a test for a gate exactly on its boundary.</p>
       <a href="/internship-lab?case=retry">Try a Python bug report →</a></aside></div>
     <div class="wk-session"><div><small>Live camp · Python Game Lab</small><h2>Make your own game.</h2><p>Three sessions on Google Meet · ${campSeason.hours} · ${campSeason.amount()} per learner</p></div><div><a href="${campSeason.link('python',campSeason.featured()?.id)}">Request Your Camp Spot ↗</a><a href="/camps">See all dates →</a></div></div></section>`;
  function mount(root){
    const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
    const cn=q('canvas'),ctx=cn.getContext('2d'),knobs=all('[data-control]'),solved=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i=0,frame=0,values;
    const restore=apertureProjects.flight(new URLSearchParams(location.search));
    const key='aperture-skyline-cleared-v1';
    const cleared={};
    // A return visit restores only routes with still-reproducible passing inputs.
    try{
      const previous=JSON.parse(sessionStorage.getItem(key)||'{}');
      for(let n=0;n<gates.length;n++){
        const v=previous[n];if(!Array.isArray(v)||v.length!==3)continue;
        const valid=apertureProjects.flight(new URLSearchParams({course:n+1,speed:v[0],gravity:v[1],delay:v[2]}));
        if(valid&&run(n,...valid.slice(1)).every(row=>row[4]==='clear')){solved.add(n);cleared[n]=valid.slice(1)}
      }
    }catch{}
    const x=t=>48+t*70,y=h=>635-h*7;
    function paint(time,rows=null){
      const g=ctx,grad=g.createLinearGradient(0,0,0,720);grad.addColorStop(0,'#070f2b');grad.addColorStop(.63,'#363775');grad.addColorStop(1,'#f19270');g.fillStyle=grad;g.fillRect(0,0,1300,720);
      for(let s=0;s<99;s++){g.fillStyle='#defaffaf';g.fillRect(s*737%1300,s*3127%376,1+s%3,1+s%3)}
      const sunset=g.createRadialGradient(1060,180,4,1060,180,178);sunset.addColorStop(0,'#fff0af');sunset.addColorStop(.56,'#ffbc6c');sunset.addColorStop(.57,'#ffae6566');sunset.addColorStop(1,'#fd966300');g.fillStyle=sunset;g.fillRect(876,0,380,365);
      for(let layer=0;layer<3;layer++)for(let n=0;n<20;n++){
        const top=290+layer*100+((n+4)*1291+layer*113)%209;
        g.fillStyle=['#6761a8','#323965','#131f43'][layer];const left=n*74-layer*12;g.fillRect(left,top,70,720-top);
        for(let m=0;m<24;m++){g.fillStyle=(m+n)%4?'#82acde49':'#ffdaa7ad';g.fillRect(left+6+(m%4)*15,top+12+Math.floor(m/4)*19,9,6)}
      }
      g.fillStyle='#0a192f';g.fillRect(0,635,1300,85);
      g.fillStyle='#bbe6ed';g.font='600 27px monospace';g.fillText('ROUTE 0'+(i+1),34,50);
      for(let t=0;t<=17;t++){g.fillStyle='#f1f7ff96';g.fillRect(x(t),630,2,19);g.fillText(t,x(t)-10,691)}
      for(const [t,lo,hi] of gates[i]){
        const hit=rows?.find(r=>r[0]===t),color=hit?(hit[4]==='clear'?'#93ffcb':'#ff9799'):'#ffdb84';
        g.fillStyle=color;g.globalAlpha=.21;g.fillRect(x(t)-12,y(hi)-11,24,y(lo)-y(hi)+22);g.globalAlpha=1;
        g.fillRect(x(t)-27,y(hi)-12,54,6);g.fillRect(x(t)-27,y(lo)+6,54,6);
        g.font='bold 30px monospace';g.fillStyle='#10162fcf';g.fillRect(x(t)-57,y(hi)-61,114,41);g.fillStyle=color;g.textAlign='center';g.fillText(lo===hi?lo:lo+'–'+hi,x(t),y(hi)-30);g.textAlign='left'
      }
      const pos=t=>{const a=Math.floor(t),f=t-a;return Math.max(28,y((1-f)*height(a,...values)+f*height(a+1,...values)))};
      if(time>0){
        g.beginPath();g.lineWidth=6;g.strokeStyle='#a6eeff';g.moveTo(x(0),y(0));for(let t=0;t<=time;t+=.1)g.lineTo(x(t),pos(t));g.stroke()
      }
      g.save();g.translate(x(time),pos(time)-2);g.fillStyle='#f8c060';g.beginPath();g.roundRect(-29,-19,58,32,12);g.fill();g.fillStyle='#083454';g.fillRect(-8,-12,27,16);g.fillStyle='#7df7e8';g.fillRect(0,-10,16,6);g.fillRect(-46,-11,17,9);g.fillStyle='#f7f6ff';g.fillRect(-31,-24,54,5);g.restore()
    }
    function show(rows){
      const header=`<div><b>Tick</b><b>Target height</b><b>Your height</b></div>`;
      q('.sk-report').innerHTML=header+gates[i].map(([t,l,h],j)=>`<div><span>${t}</span><span>${l===h?l:l+'–'+h}</span><span>${rows?rows[j][3]+' · '+rows[j][4]:'—'}</span></div>`).join('')
    }
    function reset(defaults=false){
      cancelAnimationFrame(frame);
      if(defaults)knobs.forEach(k=>k.value=k.defaultValue);
      values=knobs.map(k=>+k.value);knobs.forEach(k=>k.parentElement.querySelector('output').textContent=k.value);
      const params='&course='+(i+1)+'&speed='+values[0]+'&gravity='+values[1]+'&delay='+values[2];
      q('[data-open-py]').href='/studio?mode=python&project=flight'+params;
      q('[data-open-pixel]').href='/studio?mode=pixelpad&project=courier'+params;
      q('[data-next]').hidden=true;q('[data-run]').disabled=false;
      q('.sk-count').textContent='Course '+(i+1)+' of 6 · '+solved.size+' cleared';
      q('.sk-tune h2').textContent=focus[i];q('.sk-goal').textContent=target[i];all('[data-course]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
      q('.sk-code').textContent=knobs.map(k=>k.dataset.control+' = '+k.value).join('\n')+'\n\ny = 0\nfor tick in range(1, 18):\n    if tick > delay:\n        y = max(0, y + speed)\n        speed -= gravity\n    print(tick, y)';
      q('.sk-log').textContent='Set the flight variables, then launch.';paint(0);show()
    }
    q('[data-run]').onclick=()=>{
      const rows=run(i,...values),failed=rows.find(r=>r[4]!=='clear'),start=performance.now();
      q('[data-run]').disabled=true;q('[data-next]').hidden=true;q('.sk-log').textContent='In flight…';
      function draw(now){
        const t=reduced?17:Math.min(17,Math.max(0,(now-start)/110));
        paint(t,t===17?rows:null);
        if(t<17){frame=requestAnimationFrame(draw);return}
        show(rows);q('[data-run]').disabled=false;
        if(i===0)window.aperturePassport?.record('python','flight',!failed);
        if(failed)q('.sk-log').textContent='At tick '+failed[0]+' you were '+failed[4]+' the gate. Change one variable and compare.';
        else{
          cleared[i]=values.slice();
          try{sessionStorage.setItem(key,JSON.stringify(cleared))}catch{}
          solved.add(i);q('.sk-count').textContent='Course '+(i+1)+' of 6 · '+solved.size+' cleared';
          q('.sk-log').textContent=solved.size===6?'All six routes cleared. Now try the Python version.':'Route clear. Try another course.';
          q('[data-next]').hidden=solved.size===6
        }
      }
      frame=requestAnimationFrame(draw)
    };
    const save=(name,text)=>{const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)};
    q('[data-py]').onclick=()=>save('skyline_relay.py',python);
    q('[data-pixel]').onclick=()=>save('pixelpad-courier.txt',pixel);
    q('[data-next]').onclick=()=>{i=gates.findIndex((_,n)=>!solved.has(n));reset(true)};
    all('[data-course]').forEach((b,j)=>b.onclick=()=>{i=j;reset(true)});
    q('[data-reset]').onclick=()=>reset(true);knobs.forEach(k=>k.oninput=()=>reset());
    if(restore){i=restore[0]-1;knobs.forEach((k,n)=>k.value=restore[n+1]);reset()}
    else reset(true);
    return ()=>cancelAnimationFrame(frame)
  }
  return {markup,mount,run,height,gates,python,pixel}
})();

;
'use strict';
const practiceDesk=(()=>{
  const examples=[
 [
  "retry",
  "Software engineering",
  "The retry that doubled a booking",
  "An enrollment service sometimes delivers the same confirmation twice. Operations wants an accurate count before the afternoon report.",
  "45 min",
  "starter.py",
  "events = [\n    (\"u01\", \"booked\"), (\"u02\", \"booked\"),\n    (\"u01\", \"booked\"), (\"u02\", \"void\"),\n    (\"u03\", \"booked\"), (\"u02\", \"void\")\n]\n\ndef active_count(events):\n    # Reported bug. A repeated event changes the total.\n    total = 0\n    for booking, state in events:\n        if state == \"booked\":\n            total += 1\n    return total\n\nif __name__ == \"__main__\":\n    print(active_count(events))",
  "How many active bookings remain after the ordered events? Every event describes the current state of one booking ID.",
  "active IDs",
  "Change the Python function. Include tests for a repeat, a void, a rebooking, an empty list and two customers with similar IDs. Write a five-line review note about memory use.",
  "Now a delayed booked event arrives after a void. What information do you need to avoid reviving a canceled booking?",
  "A set can remember an ID, but it cannot prove which event is newer. What would you change at the source?",
  0
 ],
 [
  "funnel",
  "Data analytics",
  "Did the new checkout improve conversion?",
  "Marketing reports five successful checkouts. Finance sees fewer paid customers. Reconcile the two counts before recommending a launch.",
  "50 min",
  "events.csv",
  "visitor,event,source\nA,view,mobile\nB,view,mobile\nA,paid,mobile\nA,paid,mobile\nC,view,web\nD,view,web\nD,paid,web\nE,paid,web\nF,view,mobile\nF,paid,mobile\nG,view,web",
  "What percentage of distinct visitors with a view also have a payment? Count each viewer once. Exclude payments with no matching view.",
  "%",
  "Write SQL or Python to reconcile the totals. Show each channel’s numerator and denominator. Attach a chart and define the conversion window you would request before comparing weeks.",
  "The same visitor can switch devices. Describe an identity rule and how it could bias the result.",
  "Which result can you defend from this file, and which causal claim needs another experiment?",
  1
 ],
 [
  "quality",
  "Machine learning",
  "A model that misses urgent requests",
  "A support queue uses a score to flag urgent cases. Every missed urgent case costs five points and every false alarm costs one. Decide whether the threshold should change.",
  "60 min",
  "holdout.csv",
  "id,score,urgent\nA,0.94,1\nB,0.87,0\nC,0.78,1\nD,0.68,0\nE,0.63,1\nF,0.51,0\nG,0.32,1\nH,0.15,0",
  "Flag a case when its score is at least 0.70. What is the total weighted cost?",
  "cost points",
  "Build a confusion matrix for 0.70 and 0.60. Show false positives, false negatives, recall and cost. Propose an evaluation on fresh data before changing production.",
  "The team can check only four cases per shift. Compare taking the four highest scores with fixed thresholds.",
  "Why could a threshold tuned on these eight cases perform poorly next week?",
  1
 ],
 [
  "release",
  "Program management",
  "The demo date cannot move",
  "A product team has two people, eight working days and a demo at the end of day eight. Decide which work can overlap without skipping review.",
  "40 min",
  "release.csv",
  "task,duration_days,depends_on\nbrief,1,-\ndesign,2,brief\ndata,3,brief\nbuild,2,design+data\ntest,1,build\ndemo,1,test",
  "Each task needs one worker. Tasks start the day after their dependencies finish. What is the earliest demo completion day?",
  "day",
  "Draw a two-person plan. Name the critical path and owner of each handoff. Draft an update with a release decision, a risk and a fallback.",
  "Data arrives two days late. Compare a smaller validated dataset with moving the date. Keep a complete test in both plans.",
  "What evidence would justify accepting the smaller scope? Who makes the final call?",
  2
 ],
 [
  "latency",
  "Reliability engineering",
  "The average hides a slowdown",
  "A release looks healthy on average, but the slowest requests now delay the dashboard. The service objective is a 95th percentile below 500 ms.",
  "55 min",
  "requests.csv",
  "request,duration_ms\nA,112\nB,107\nC,99\nD,221\nE,1300\nF,120\nG,106\nH,180\nI,130\nJ,115\nK,520\nL,100\nM,105\nN,143\nO,155\nP,155\nQ,230\nR,263\nS,157\nT,108",
  "Use nearest rank. Sort the durations, then take the item at position ceil(0.95 × count), counting from one. What is p95?",
  "ms",
  "Write a small program that reports count, median, p95, maximum and the IDs that missed the objective. Add a rollback rule and a chart showing why the mean is insufficient.",
  "A retry appears as a second request. Explain the difference between per-attempt and user-perceived latency.",
  "What would you log to isolate the delay without collecting personal information?",
  3
 ],
 [
  "capacity",
  "Product operations",
  "An impossible support backlog",
  "There are 120 open tickets. Every day 32 arrive and three reviewers can close 14 each. Leadership wants the queue below 50 in five working days.",
  "40 min",
  "queue.csv",
  "metric,value\nopening_backlog,120\ndaily_arrivals,32\nreviewers,3\ndaily_closures_per_reviewer,14\ntarget_day,5\nexclusive_target,50",
  "Assume arrivals are handled on the same day. With no staffing changes, how many tickets are open at the end of day five?",
  "tickets",
  "Model the baseline and two alternatives. Calculate the smallest extra daily capacity needed, set an escalation trigger and draft a one-paragraph decision memo.",
  "One reviewer is unavailable on day three. Keep quality checks and recalculate the gap.",
  "How would you know whether faster closure simply created more reopens?",
  2
 ],
 [
  "activities",
  "Activities list",
  "Who did what?",
  "A team ran a community coding night. An applicant needs a concise account of their own work without taking credit for the whole team.",
  "25 min",
  "roles.csv",
  "activity,team_total,personal_contribution\nworkshops,8,3\nregistrations,96,unknown\nlesson_drafts,10,4\nfeedback_forms,30,12",
  "What share of the workshops did the applicant personally lead?",
  "%",
  "Write a 150-character practice entry using one action, its scope and evidence. Keep total registration separate from personal impact.",
  "A teammate co-led two sessions. Adjust the wording so it credits the collaboration.",
  "How would you substantiate this account if an interviewer asked?",
  -1
 ],
 [
  "portfolio",
  "Engineering portfolio",
  "When the prototype fails in public",
  "A delivery robot completed 7 of 10 trials before calibration and 9 of 10 afterward. Two afternoon runs occurred in different lighting.",
  "35 min",
  "trials.csv",
  "version,successes,trials\nbefore,7,10\nafter,9,10",
  "How many percentage points did the observed success rate increase?",
  "percentage points",
  "Make a one-page portfolio case. Include a diagram, the failed run and what changed. Propose a controlled retest.",
  "The reviewer asks whether lighting rather than code explains the improvement.",
  "What can you claim confidently and what still needs testing?",
  -1
 ],
 [
  "program",
  "College research",
  "Two studios, one semester",
  "A student has six hours per week for one project and wants to learn both design and data visualization. These are fictional programs.",
  "30 min",
  "studios.csv",
  "studio,studio_hours,independent_hours,prerequisite\nA,4,3,none\nB,3,2,portfolio\nC,2,4,none",
  "How many studios fit the time limit if the applicant already has a portfolio?",
  "studios",
  "Pick two real program pages from the directory. Compare current offerings, requirements and project access. Save the official source, date and a specific question for each.",
  "The portfolio is unavailable. Recheck which of the example choices can still work.",
  "Which program feature connects to a project you have already begun?",
  -1
 ],
 [
  "interview",
  "Interview practice",
  "A project changed after feedback",
  "A student shortened a public form after watching volunteers struggle. The second group used the revised version.",
  "25 min",
  "testing.csv",
  "version,completed,participants\nfirst,4,10\nsecond,9,12",
  "What was the completion rate in the second test?",
  "%",
  "Record a private 60-second rehearsal or write notes. Identify the original problem, your contribution, the evidence and a limitation. Use your own real experience for applications.",
  "The second group used different devices. Explain why you would repeat the test.",
  "What decision would you make differently if you had one extra week?",
  -1
 ]
];
  const sources=["https://stripe.com/careers/listing/software-engineer-intern-summer/8128745","https://www.amazon.jobs/en/jobs/10592140/amazon-intern-program-2027-data-analytics","https://www.amazon.jobs/en/jobs/10575248/program-manager-intern-summer-2027","https://www.amazon.jobs/en/jobs/10513277/software-development-engineer-intern-may-2027-2-month-amazon-university-talent-acquisition"];

  const capabilities=['Stripe engineering internship','Amazon data and analytics internship','Amazon program management internship','Amazon software engineering internship'];
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save=(file,s)=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s+'\n'],{type:'text/plain;charset=utf-8'}));a.download=file;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
  };
  const results={
    retry:src=>{
      const m=new Map(Array.from(src.matchAll(/\("([^"]+)", "([^"]+)"\)/g),r=>[r[1],r[2]]));
      return [...m.values()].filter(x=>x==='booked').length
    },
    funnel:(_,r)=>{
      const views=new Set(r.filter(a=>a[1]==='view').map(a=>a[0]));
      return 100*new Set(r.filter(a=>a[1]==='paid'&&views.has(a[0])).map(a=>a[0])).size/views.size
    },
    quality:(_,r)=>r.reduce((s,[,v,urgent])=>s+(+v>=.7?(+urgent?0:1):5*(+urgent)),0),
    release:(_,r)=>{
      const finish=new Map([['-',0]]);
      for(const [id,d,dep] of r)finish.set(id,+d+Math.max(...dep.split('+').map(k=>finish.get(k))));
      return finish.get('demo')
    },
    latency:(_,r)=>r.map(a=>+a[1]).sort((a,b)=>a-b)[Math.ceil(.95*r.length)-1],
    capacity:(_,r)=>+r[0][1]+(+r[1][1]-r[2][1]*r[3][1])*r[4][1],
    activities:(_,r)=>100*r[0][2]/r[0][1],
    portfolio:(_,r)=>100*(r[1][1]/r[1][2]-r[0][1]/r[0][2]),
    program:(_,r)=>r.filter(a=>+a[1]+Number(a[2])<=6).length,
    interview:(_,r)=>100*r[1][1]/r[1][2]
  };
  const cues={retry:'Trace each ID separately. Repeating an event may leave the state unchanged.',funnel:'Start from unique viewers. Count the overlap with distinct paid IDs.',quality:'Count false alarms separately from missed urgent cases. The two errors carry different weights.',release:'A task with two predecessors waits for the slower one. Use both people where possible.',latency:'Preserve both copies of 155. Round the rank up before choosing the value.',capacity:'Subtract daily closures from arrivals, then apply the net change to the initial queue.',activities:'Divide your workshops by all workshops, then multiply by 100.',portfolio:'Subtract the earlier percentage from the later percentage.',program:'Add the two time columns for each studio and include exact fits.',interview:'Use the second group only. Divide completions by participants.'};
  // Each variation derives its result from the starter rows and a second brief.
  // The two methods ask different questions about the same decision.
  function alternative(label,method,question,unit,result,hint,reason){
    return {label,method,question,unit,result,hint,reason}
  }
  const percent=(part,total)=>100*part/total;
  const changes={
    retry(starter){
      const versions=new Map();
      for(const [,key,state] of starter.matchAll(/\("([^"]+)", "([^"]+)"\)/g))versions.set(key,{rev:3,state});
      const late=[['u02',2,'booked'],['u04',1,'booked'],['u04',1,'booked']];
      let stale=0;
      for(const [key,rev,state] of late){
        const prior=versions.get(key);
        if(!prior||rev>prior.rev)versions.set(key,{rev,state});
        else if(rev<prior.rev)stale++;
      }
      const active=[...versions.values()].filter(v=>v.state==='booked').length;
      return {
        evidence:"The last event for each ID decides it. u01 and u03 are booked. u02 ends with a void.",
        bridge:'Pick one event in your project. What would break if the same event arrived twice?',
        twist:'Treat the last state of each original ID as revision 3. Three confirmations arrive, in order. One is u02 at revision 2. The other two are u04 at revision 1.',
        options:[
          alternative('Latest state','Keep only the highest revision for each ID. This makes the live count cheap to read.',
            'After these three confirmations, how many IDs are active?','IDs',active,
            'An earlier revision cannot undo a later void. Add a new ID only once.',
            'The void for u02 stands. Only the first u04 event adds a booking.'),
          alternative('Event audit','Retain the full history. Label each event as new, late or an exact repeat.',
            'How many incoming confirmations are strictly older than the revision already held for that ID?','late events',stale,
            'Compare revision numbers within each ID. Equal revisions are repeats.',
            'The u02 event is older. The second u04 has the same revision as the first.')
        ],
        review:'The Python starter checks two examples. Record your own test evidence for the five cases below.',
        items:['A repeat leaves the count unchanged.','A void removes an active booking.','A new booking after a void restores the ID.','Empty input returns zero.','Two similar IDs stay separate.','My note explains how memory grows.']
      }
    },
    funnel(_,rows){
      const viewers=new Map(),payers=new Set();
      for(const [id,event,channel] of rows){
        const customer=id==='D'?'A':id;
        if(event==='view'&&!viewers.has(customer))viewers.set(customer,channel);
        if(event==='paid')payers.add(customer);
      }
      const converted=[...payers].filter(id=>viewers.has(id));
      return {
        evidence:"A, D and F paid among six viewers. The extra payment from A is a repeat and E has no recorded view.",
        bridge:'Choose a milestone in your project. How would you distinguish repeat attempts from different people?',
        twist:'A and D belong to the same customer. Every other ID is distinct. Read the rows from top to bottom and keep excluding payments without a view.',
        options:[
          alternative('Merge identities','Group the rows by customer before counting viewers and buyers.',
            'What percentage of the remaining distinct viewers paid?','%',percent(converted.length,viewers.size),
            'Merge both payments and views. The number of people changes on both sides of the fraction.',
            'Two paying customers remain among five viewers. This estimate depends on the identity match.'),
          alternative('First channel','Credit a payment to the device that recorded the customer’s first view.',
            'How many distinct paying customers now count toward mobile?','buyers',converted.filter(k=>viewers.get(k)==='mobile').length,
            'Read the first view for the combined A and D account. Count a customer only once.',
            'The shared account first appeared on mobile. F also started there. E still lacks a view.')
        ],
        items:['I reconciled duplicate and unmatched payments.','My chart labels each channel’s buyers and viewers.','I defined the observation window and one possible source of bias.']
      }
    },
    quality(_,rows){
      const ranked=[...rows].sort((a,b)=>Number(b[1])-Number(a[1]));
      const tally=selected=>rows.reduce((cost,row)=>cost+(selected.includes(row)?(row[2]==='0'?1:0):(row[2]==='1'?5:0)),0);
      return {
        evidence:"B costs one point as a false alarm. The missed urgent cases E and G cost five each.",
        bridge:'Name one false alarm and one missed signal in your project. Would you value those mistakes equally?',
        twist:'Only four review slots remain. An urgent case outside the review list costs 5 points. An unnecessary review costs 1. Correct decisions cost zero.',
        options:[
          alternative('Rank by score','Take the four highest scores, even if the fourth falls below the old threshold.',
            'What is the total cost of reviewing exactly the top four?','points',tally(ranked.slice(0,4)),
            'Sort by score. Count unneeded reviews in the top four and urgent requests outside them.',
            'B and D cost one point each. Missed cases E and G cost five each.'),
          alternative('Raise the cutoff','Review only scores of 0.80 or above. Leave unused slots empty.',
            'How much does this stricter rule cost?','points',tally(ranked.filter(row=>Number(row[1])>=.8)),
            'Check how many of the urgent cases fall below 0.80. Each one costs five.',
            'Only A and B get reviewed. B is a false alarm, and C, E and G go unseen.')
        ],
        items:['I counted both kinds of error at each threshold.','I compared recall and cost against reviewer capacity.','I named fresh data to test before changing the rule.']
      }
    },
    release(_,rows){
      const day=delta=>results.release('',rows.map(([task,duration,parents])=>[task,+duration+(task==='data'?delta:0),parents]));
      return {
        evidence:"Design and data can overlap. Data finishes on day 4, so the build takes days 5 and 6. Testing and the demo take the last two days.",
        bridge:'Identify one handoff in your project. Which deadline could move if the handoff slipped?',
        twist:'Full data preparation takes two extra days. A smaller validated sample could instead be ready after two days of data work. Both options need the original design, build, test and demo.',
        options:[
          alternative('Keep full scope','Let design and data run together. Delay the build until both inputs are ready.',
            'If the team waits for the full dataset, on which day does the demo finish?','day',day(2),
            'Start data after the brief. Give it five days, then schedule the build, test and demo.',
            'Data finishes on day 6. The build takes days 7 and 8, testing day 9 and the demo day 10.'),
          alternative('Narrow the scope','Use the validated sample for the demo and record the limits of the smaller release.',
            'With two days of data work, on which day can the demo finish?','day',day(2-Number(rows.find(row=>row[0]==='data')[1])),
            'Design and data start together after the brief and each takes two days. Wait for both.',
            'Both inputs are ready on day 3. Build on days 4 and 5, test on day 6 and demo on day 7.')
        ],
        items:['I mapped dependencies and the critical path.','I assigned each handoff to one of the two people.','My recommendation names a decision owner, a test and a fallback.']
      }
    },
    latency(_,rows){
      const visits=rows.filter(([key])=>!['E','K'].includes(key));
      const times=Object.fromEntries(rows);
      visits.push(['combined',+times.E+80+Number(times.K)]);
      return {
        evidence:"The 19th of 20 sorted requests is K at 520 ms. Only E took longer. The service misses its target.",
        bridge:'Choose one retry in your project. How long did the person using it actually wait?',
        twist:'E and K are consecutive attempts by one visitor, with an 80 ms delay between them. Every other request is a separate visit. Count the delay in the combined visit.',
        options:[
          alternative('Measure the tail','Replace the two attempts with their combined duration, then apply nearest rank to the visits.',
            'What is the new 95th percentile across visits?','ms',results.latency('',visits),
            'The sample loses one row. Round the new rank up, and include both attempts plus the delay.',
            'The new rank is 19 out of 19. The combined visit lasted 1,300 + 80 + 520 ms.'),
          alternative('Count good visits','Test every complete visit against the original service objective.',
            'How many visits took strictly less than 500 ms?','visits',visits.filter(v=>Number(v[1])<500).length,
            'Treat E and K as one long visit. Check each other row against the time limit.',
            'One of the 19 visits exceeds the limit. The retry joins the earlier request in that same visit.')
        ],
        items:['I reported the median, tail, maximum and sample size.','My chart distinguishes attempts from full visits.','I specified a rollback trigger and the minimum data to diagnose it.']
      }
    },
    capacity(_,rows){
      const {daily_closures_per_reviewer:rate,target_day:days,exclusive_target:limit}=Object.fromEntries(rows);
      const revised=results.capacity('',rows)+Number(rate);
      const extra=Math.max(0,revised-(Number(limit)-1));
      return {
        evidence:"The team closes 42 tickets while 32 arrive each day. After five days, 50 fewer tickets are open.",
        bridge:'Think of a teammate who owned an important step. How could you cover that work for one day?',
        twist:'The team learns on the morning of day 3 that one reviewer will miss that day. Maintain the same review standards and aim for fewer than 50 open tickets.',
        options:[
          alternative('Forecast the gap','Keep the existing schedule. Account for the missed shift before promising a date.',
            'How many tickets remain after day 5 with no extra coverage?','tickets',revised,
            'The lost shift removes one reviewer’s normal output for one day.',
            'The missed shift adds 14 open tickets to the original five-day forecast.'),
          alternative('Arrange coverage','Add an equal whole number of extra closures each day on days 3, 4 and 5.',
            'What is the smallest extra daily capacity that reaches the target?','per day',Math.ceil(extra/(days-2)),
            'Aim for 49 or fewer open tickets. Divide the remaining gap across three days and round up.',
            'The missed shift leaves 84 tickets. The team needs at least 35 extra closures spread over three days.')
        ],
        items:['I compared the baseline with two alternatives.','My plan keeps reviews intact and includes an escalation trigger.','My memo names a way to track reopened tickets.']
      }
    },
    activities(_,rows){
      const [,total,led]=rows.find(row=>row[0]==='workshops');
      return {
        evidence:"The applicant led 3 of 8 workshops. That share says nothing about who recruited the 96 participants.",
        bridge:'Name what you personally made in the project. Which part did someone else help you finish?',
        twist:'Two of the applicant’s three workshops were co-led with a teammate. Those sessions are already in the team total.',
        options:[
          alternative('Name your role','Describe the sessions you led alone and credit your co-leader separately.',
            'How many workshops did the applicant lead independently?','workshops',led-2,
            'Subtract the two shared sessions from the applicant’s three.',
            'One session was independent. The other two deserve shared credit.'),
          alternative('Show team context','Use the whole event as the denominator and identify the work done together.',
            'What percentage of all team workshops did the applicant co-lead?','%',percent(2,+total),
            'Divide the two co-led workshops by the total number of workshops held.',
            'Two shared workshops out of eight make a quarter of the event.')
        ],
        items:['My entry uses a specific action and its scope.','I credited shared work separately.','Every number can be traced to a record.']
      }
    },
    portfolio(_,rows){
      const [before,after]=rows;
      const matched=percent(after[1]-2,after[2]-2);
      return {
        evidence:"The observed success rate rose from 70% to 90%. The two groups had ten trials each, so one run changes the rate by ten percentage points.",
        bridge:'Pick one test from your project and a condition you would keep constant on a second run.',
        twist:'The two differently lit runs both occurred after calibration, and both succeeded. Compare only trials under the original lighting.',
        options:[
          alternative('Check the retest','Remove the two changed-light runs from both the successful runs and all attempts.',
            'What success rate remains after calibration under matched lighting?','%',matched,
            'Remove two from each after count before dividing.',
            'Seven of eight attempts under the original lighting succeeded.'),
          alternative('Compare the change','Compare the matched after rate with the original before rate.',
            'How many percentage points did the observed rate increase under matched lighting?','points',matched-percent(+before[1],+before[2]),
            'Subtract the original rate from the matched after rate. Use percentage points.',
            'The matched rates are 70% before and 87.5% after. This small sample still leaves uncertainty.')
        ],
        items:['I included one failed run and what I changed.','I separated observed improvement from its possible causes.','My retest keeps the important conditions fixed.']
      }
    },
    program(_,rows){
      const fits=hours=>rows.filter(([,a,b,prereq])=>+a+Number(b)<=hours&&prereq==='none').length;
      return {
        evidence:"Studio A needs seven hours. B needs five hours and a portfolio. C needs six hours with no prerequisite.",
        bridge:'Use a skill you practiced in your project to decide which studio to investigate.',
        twist:'The portfolio is unavailable this term. Independent work counts toward the weekly limit. A studio fits only if both the time and entry requirements are met.',
        options:[
          alternative('Check eligibility','Screen for the prerequisite before comparing the two time columns.',
            'How many studios can the student still take at six hours per week?','studios',fits(6),
            'Remove any studio requiring a portfolio. An exact six-hour fit still counts.',
            'Studio C fits exactly. Studio A takes seven hours and studio B requires a portfolio.'),
          alternative('Protect study time','Reserve one hour of the original six for another class and apply the same entry rules.',
            'How many options still work within five hours a week?','studios',fits(5),
            'Check both conditions. A result of zero is possible.',
            'Only studio B fits the new time limit. Its portfolio requirement still applies.')
        ],
        items:['I checked the weekly commitment and entry requirements.','I recorded two official sources and the date I checked each.','I wrote a specific question for each program.']
      }
    },
    interview(_,rows){
      const [before,after]=rows,phone=percent(after[1]-4,after[2]-4);
      return {
        evidence:"Nine of twelve people finished the second form. To compare versions fairly, check whether the groups had similar conditions.",
        bridge:'Recall one suggestion that changed your project. How did you test the revision?',
        twist:'Everyone in the first group used a phone. In the second group, four people used laptops and all four finished. The other participants used phones.',
        options:[
          alternative('Compare devices','Separate the laptop results from the second group before reporting the phone outcome.',
            'What percentage of phone users finished the revised form?','%',phone,
            'Remove all four laptop completions and participants before dividing.',
            'Five of the eight phone users in the second group completed the form.'),
          alternative('Explain the gain','Compare the two phone groups and identify what the test still cannot establish.',
            'How many percentage points did completion rise among phone users?','points',phone-percent(+before[1],+before[2]),
            'Compare the original 4 of 10 with the revised phone-only result.',
            'The phone rates were 40% and 62.5%. Device matching still leaves different people in the two groups.')
        ],
        items:['I described my specific contribution.','I quoted both a count and a comparison group.','I stated one limitation and what I would test next.']
      }
    }
  };
  // Only a single exact match in the public camp catalog can become a link.
  function incomingCamp(){
    const values=new URLSearchParams(location.search).getAll('from');
    if(values.length!==1||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values[0]))return;
    if(typeof campSeason==='undefined'||!Array.isArray(campSeason.tracks))return;
    return campSeason.tracks.find(track=>track.image===values[0]);
  }
  function page(college=false){
    const heading=college?'Make your work specific.':'Your first day on the team.';
    const intro=college?'Practice with a fictional case. Check a claim, question the evidence and draft an answer in your own words.':
      'Choose a team. Check the starter file, test a new requirement and prepare a handoff.';
    return `<section class="wk">
      <div class="wk-head"><div><small>${college?'Application studio':'Internship studio'} / Independent practice</small><h1>${heading}</h1>
        <p>${intro}</p></div>
        <div class="wk-direct"><a data-paths href="/pathways">All learning paths →</a><a href="${college?'/college-prep':'/coaching'}">${college?'Explore colleges':'Explore companies'} ↗</a></div>
      </div>
      <div class="wk-tabs" role="group" aria-label="${college?'Application cases':'Team assignments'}">${examples.filter(e=>(e[12]<0)===college).map((row,i)=>`<button type="button" data-ticket="${row[0]}"><span>${String(i+1).padStart(2,'0')}</span> ${row[1]}</button>`).join('')}</div>
      <div id="wk-case"></div>
      <div class="wk-credit">${college?'The sample figures are fictional. Check requirements with each college.':'Aperture created these practice problems using fictional data. The linked job descriptions illustrate job skills. Employers did not supply these exercises or endorse them.'}</div>
    </section>`
  }

  function mount(root){
    const el=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-ticket]')];
    const drafts=new Map(),camp=incomingCamp();
    const blank=()=>({value:'',valid:null});
    const statusName=s=>s.valid==null?'Unchecked':s.valid?'Passed':'Retry';
    const testing=(text,ok,title)=>title+' — '+(ok==null?'Unchecked':ok?'Passed':'Try again')+(text?' · '+text:'');
    function change(id,update=true){
      const row=examples.find(r=>r[0]===id);
      const [,role,name,request,mins,filename,starter,question,unit,task,challenge,follow,source]=row;
      const college=source<0,lines=starter.split('\n').slice(1).map(x=>x.split(','));
      const accept=results[id](starter,lines),scenario=changes[id](starter,lines);
      const pitchLabel=id==='activities'?'My entry in 150 characters':'My practice answer';
      const pitchLimit=id==='activities'?150:900;
      if(!drafts.has(id))drafts.set(id,{base:blank(),attempts:[blank(),blank()],path:0,ticks:new Set(),note:'',pitch:''});
      const draft=drafts.get(id),current=()=>draft.attempts[draft.path],option=()=>scenario.options[draft.path];
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ticket===id)));
      if(update){
        const u=new URL(location.href);u.searchParams.set('case',id);
        if(!camp)u.searchParams.delete('from');
        history.replaceState(history.state,'',u)
      }
      el('#wk-case').innerHTML=`
        ${camp?`<div class="wk-bridge"><a data-camp-bridge href="/camps?project=${esc(camp.image)}">← ${esc(camp.name)}</a><span>${esc(scenario.bridge)}</span></div>`:''}
        <div class="wk-board"><article>
          <div class="wk-context"><small>${role} · ${mins}</small><a data-concept href="${window.apertureStudy?.guide?.('advanced-'+id)||'/guides?project=advanced-'+id}">Explore the concept →</a></div>
          <h2>${name}</h2><p>${esc(request)}</p>
          ${id==='retry'?`<a class="wk-invite" href="/studio?mode=python&amp;project=retry" data-open-ticket="retry"><b>Debug this booking in Python</b><span>Open the starter and run both checks →</span></a>`:''}
          <div class="wk-sheet"><div><strong>${filename}</strong><button type="button" data-starter>Download ↓</button></div>
          <pre tabindex="0" aria-label="Starter file">${esc(starter)}</pre></div>
          <div class="wk-stage"><span>1</span><h3>Check the starting point</h3></div>
          <form class="wk-form"><label for="wk-result">${esc(question)}</label><div>
            <input id="wk-result" type="number" step="any" required inputmode="decimal" autocomplete="off" aria-describedby="wk-unit wk-first-output"><span id="wk-unit">${unit}</span><button type="submit">Check</button></div>
          </form>
          <output role="status" data-outcome id="wk-first-output" for="wk-result"></output>
          <details class="wk-hint"><summary>Need a hint?</summary><p>${cues[id]}</p></details>
          <div class="wk-stage"><span>2</span><h3>What changes?</h3></div>
          <p data-requirement>${esc(scenario.twist)}</p>
          <div class="wk-approaches" role="group" aria-label="Choose how to investigate">
          ${scenario.options.map((o,i)=>`<button type="button" data-approach="${i}" aria-pressed="false" aria-controls="wk-method">${esc(o.label)}</button>`).join('')}
          </div>
          <div id="wk-method">
            <p data-method></p>
            <form class="wk-variation"><label for="wk-retest" data-question></label><div>
              <input type="number" id="wk-retest" step="any" required inputmode="decimal" autocomplete="off" aria-describedby="wk-new-unit wk-recheck">
              <span id="wk-new-unit"></span><button type="submit">Test again</button>
            </div></form>
            <output id="wk-recheck" data-recheck for="wk-retest" role="status"></output>
          </div>
        </article>
        <aside>
          <small>${college?'Your application exercise':'What your lead needs'}</small>
          <h2>${college?'Draft your response':'Prepare a handoff'}</h2>
          <p>${task}</p>
          <div class="wk-proof">
            <h3>Number checks</h3>
            <div class="wk-verdict"><span>Starting point</span><strong data-verified="first"></strong></div>
            <div class="wk-verdict"><span data-choice></span><strong data-verified="second"></strong></div>
          </div>
          <div class="wk-stage"><span>3</span><h3>Review your evidence</h3></div>
          <p class="wk-muted">${scenario.review||'Check each item yourself. Only the two calculations above are tested automatically.'}</p>
          <fieldset class="wk-list">
            <legend data-progress aria-live="polite"></legend>
            ${scenario.items.map((item,i)=>`<label><input type="checkbox" data-evidence="${i}" autocomplete="off"><span>${esc(item)}</span></label>`).join('')}
          </fieldset>
          <details><summary>Change the constraints</summary><p>${challenge}</p></details>
          <h3>Interview follow-up</h3><p id="wk-follow">${follow}</p>
          <div class="wk-caption"><label for="wk-pitch">${pitchLabel}</label><span data-pitch-count></span></div>
          <textarea id="wk-pitch" maxlength="${pitchLimit}" rows="3" autocomplete="off" aria-describedby="wk-follow" placeholder="${id==='activities'?'I led… and co-led…':'What I did, what I learned, what I would change…'}"></textarea>
          <label for="wk-note">My result, evidence and next step</label>
          <textarea id="wk-note" rows="4" maxlength="3000" autocomplete="off" placeholder="Keep names, contacts and private records out of your practice notes."></textarea>
          <button type="button" data-summary>Save practice notes ↓</button>
          <p class="wk-muted">Notes stay in this tab until you leave. Save a copy to keep your checks and writing.</p>
          ${college?'<a href="/colleges">Check official college pages ↗</a>':`<a class="wk-source" href="${sources[source]}" target="_blank" rel="noopener noreferrer">Role reference · ${capabilities[source]} ↗</a>`}
        </aside></div>
        <div class="wk-session"><div><small>One-to-one on Google Meet</small><h2>Get feedback on your work.</h2><p>Bring your draft for a 60-minute review. Add 30 minutes for a mock interview and a second attempt.</p></div><div><a href="/book?minutes=60${college?'&amp;focus=college':''}">60 min · $250 ↗</a><a href="/book?minutes=90${college?'&amp;focus=college':''}">90 min · $300 ↗</a></div></div>`;

      const input=el('#wk-result'),out=el('[data-outcome]'),retest=el('#wk-retest'),after=el('[data-recheck]');
      const memo=el('#wk-note'),pitch=el('#wk-pitch'),modes=[...root.querySelectorAll('[data-approach]')];
      const ticks=[...root.querySelectorAll('[data-evidence]')];
      function verdict(which,record){
        const line=el(`[data-verified="${which}"]`);
        line.textContent=statusName(record);line.dataset.state=statusName(record).toLowerCase();
      }
      function feedback(field,box,record,right,wrong){
        if(record.valid==null){
          box.textContent='';delete box.dataset.valid;field.removeAttribute('aria-invalid');return
        }
        box.textContent=record.valid?right:wrong;
        box.dataset.valid=String(record.valid);
        field.setAttribute('aria-invalid',String(!record.valid));
      }
      function baseReview(){
        feedback(input,out,draft.base,'Your number checks out. '+scenario.evidence,'Try again. '+cues[id]);
        verdict('first',draft.base);
      }
      function reviewChange(){
        const value=current(),route=option();
        const message=Math.abs(Number(value.value)-accept)<.00001&&accept!==route.result?'That is the starting result. ':'Try again. ';
        feedback(retest,after,value,'Correct. '+route.reason,message+route.hint);
        verdict('second',value);
      }
      function choose(i){
        draft.path=i;
        modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
        const route=option();
        el('[data-method]').textContent=route.method;
        el('[data-question]').textContent=route.question;
        el('#wk-new-unit').textContent=route.unit;
        el('[data-choice]').textContent=route.label;
        retest.value=current().value;
        reviewChange();
      }
      function wire(form,field,getRecord,answer,updateFeedback){
        field.oninput=()=>{const a=getRecord();a.value=field.value;a.valid=null;updateFeedback()};
        form.onsubmit=e=>{
          e.preventDefault();
          const a=getRecord();a.value=field.value;
          a.valid=Number.isFinite(field.valueAsNumber)&&Math.abs(field.valueAsNumber-answer())<.00001;
          updateFeedback()
        }
      }
      function progress(){
        el('[data-progress]').textContent=`Your review · ${draft.ticks.size} of ${ticks.length}`;
      }
      const showLength=()=>el('[data-pitch-count]').textContent=pitch.value.length+' / '+pitchLimit;
      input.value=draft.base.value;memo.value=draft.note;pitch.value=draft.pitch;
      memo.oninput=()=>{draft.note=memo.value};
      pitch.oninput=()=>{draft.pitch=pitch.value;showLength()};
      ticks.forEach((b,i)=>{
        b.checked=draft.ticks.has(i);
        b.onchange=()=>{if(b.checked)draft.ticks.add(i);else draft.ticks.delete(i);progress()}
      });
      modes.forEach((b,i)=>b.onclick=()=>choose(i));
      wire(el('.wk-form'),input,()=>draft.base,()=>accept,baseReview);
      wire(el('.wk-variation'),retest,current,()=>option().result,reviewChange);
      baseReview();choose(draft.path);progress();showLength();
      el('[data-starter]').onclick=()=>save(filename,starter);
      el('[data-summary]').onclick=()=>{
        const responses=scenario.options.flatMap((route,i)=>{
          const answer=draft.attempts[i];
          if(i!==draft.path&&!answer.value)return [];
          return [route.label+(draft.path===i?' · selected':''),route.method,route.question,
            'My new result — '+(answer.value||'Pending')+' '+route.unit,
            testing(answer.valid?route.reason:'',answer.valid,'Calculation')]
        });
        const review=scenario.items.map((text,i)=>(draft.ticks.has(i)?'[x] ':'[ ] ')+text).join('\n');
        save(id+'-practice.txt',[
          name,'Aperture • Independent exercise with fictional data',request,starter,question,
          'My calculation — '+(input.value||'Pending')+' '+unit,testing(out.textContent,draft.base.valid,'Starting point'),
          'New requirement',scenario.twist,...responses,task,'My own review\n'+review,
          challenge,follow,pitchLabel,pitch.value,'My result, evidence and next step',memo.value
        ].join('\n\n'))
      };
    }
    const wanted=new URLSearchParams(location.search).get('case');
    buttons.forEach(b=>b.onclick=()=>change(b.dataset.ticket));
    change((buttons.find(b=>b.dataset.ticket===wanted)||buttons[0]).dataset.ticket,false)
  }
  return {page,mount,results,examples}
})();

;
'use strict';
const programsLive=(()=>{
  const $=(s,n=document)=>n.querySelector(s);
  const $$=(s,n=document)=>[...n.querySelectorAll(s)];
  const attr=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cover=(art,alt='',priority=false)=>`<img src="${art}${priority?'':'-small'}.webp" srcset="${art}-small.webp 780w, ${art}${['horizon','lucent','courtside','builder','orbital-dawn'].includes(art)?'-large':''}.webp 1672w" sizes="${priority?'(max-width: 720px) 100vw, 70vw':'(max-width: 640px) 96vw, (max-width: 1020px) 48vw, 400px'}" width="1280" height="720" loading="${priority?'eager':'lazy'}" alt="${alt}">`;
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
        <details><summary>What if we have a scheduling or equipment question?</summary><p><a href="/contact?topic=camps">An adult can ask privately</a> before making a payment. Review the switch and refund terms before enrolling. Refunds follow Terms §7: full refund at least 7 days before the first session; 50% refund or full credit 2–7 days before; credit toward a future camp less than 48 hours before. To switch dates or projects, reply to your confirmation email. Your original booking remains in place until the organizer confirms the switch.</p></details>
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
       <div class="cl-summary"><div>An adult requests a spot for one project. We confirm the time by email before payment. Switches are allowed subject to availability. Refunds follow Terms §7: full refund at least 7 days before the first session; 50% refund or full credit 2–7 days before; credit toward a future camp less than 48 hours before.</div><div><a href="#parents" data-family>Meet your coach &amp; FAQs</a><a href="#day-plan" data-day>Sample session</a></div></div>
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
      <div class="lp-brands" role="group" aria-label="Choose a practice target">${all.slice(0,8).map((x,i)=>`<button type="button" data-destination="${i}" aria-pressed="${i===0}"><img width="32" height="32" src="logos/${x.icon}" alt=""><span>${attr(({stanford:'Stanford',berkeley:'UC Berkeley',harvard:'Harvard',yale:'Yale',cornell:'Cornell',princeton:'Princeton'})[x.key]||x.name)}</span></button>`).join('')}</div>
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
    if(page==='python-lab')cleanup=skylineLab.mount(app.querySelector('.sk'));
    if(page==='internship-lab'||page==='college-lab')practiceDesk.mount(app.querySelector('.wk'));
    if(page==='coding')app.insertAdjacentHTML('afterbegin',editors()+'<a class="wk-invite" href="/python-lab"><b>Play Skyline Relay</b><span>6 Python challenges · PixelPAD companion →</span></a>');
    if(page==='free-kit')cleanup=mountEncoreStudio();
    if(page==='technology'&&id==='scratch')app.insertAdjacentHTML('afterbegin',editors('game'));
    if(page==='project'&&tracks[id]&&/Scratch|Python/.test(tracks[id][2]))app.insertAdjacentHTML('afterbegin',editors(tracks[id][2].includes('Scratch')?'game':'python'));
    if(page==='deep-sea')cleanup=deepSeaLab.mount(app.querySelector('.ds'));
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

;
'use strict';
window.apertureLeadership=(()=>{
 const stages=[
 ['Foundation','Coding & engineering','Build a working prototype','Program a delivery rover. Log ten trials and compare two routes.','Route map and test log','Explore winter camps','/camps'],
 ['Competition','USACO · App Challenge','Solve under constraints','Compare two algorithms on a large input or test a civic app with a user.','Benchmark or tested app demo','Explore opportunities','/opportunities'],
 ['Academic','Berkeley · Stanford · MIT','Defend a research decision','Compare two satellite layouts. Explain which cities each serves and where the model falls short.','Research brief and limitations','College coaching','/college-prep'],
 ['Industry','NASA · Google · NVIDIA','Ship a reliable product','Evaluate an AI route planner on unfamiliar trips. Explain a failure, the repair and the retest.','Incident report and interview story','Internship coaching','/book?minutes=60&focus=internship'],
 ['Management','Project & program leads','Coordinate three workstreams','Reconcile a release deadline with a failed AI check. Assign owners, manage dependencies and recommend a recovery plan.','Costed schedule and decision record','Book project coaching','/book'],
 ['Executive','Director · VP · Senior management','Decide what earns investment','Allocate $28,000 across three programs. Defend the services you protect when the board cuts funding.','Executive briefing and investment criteria','Schools & sponsors','/sponsor']
 ];
 const phases=[['Define','Reach every required stop without sending a vehicle down a closed street.'],['Plan','Map the dependencies below. Find the work that controls the launch date.'],['Delegate','Assign parallel work to delivery teams. AI can propose routes. The safety lead owns the release test.'],['Build','Integrate the stop feed, route planner and operator console.'],['Verify','Replay ten trips against the closure list. Inspect any mismatch before launch.'],['Govern','Compare cost, time and service coverage. Record a decision and an owner.'],['Present','Export the briefing. Explain what changed, the remaining risk and the next test.']];
 const money=n=>'$'+n.toLocaleString('en-US');
 function forecast(s){
 const fix=s.mode===1,manual=s.mode===2;
 const rows=[
 ['Agree service limits','Program lead',1,450,[],'Approve coverage and closure rules.'],
 ['Build stop feed','Software',3,620,[0],'All stop IDs resolve.'],
 ['Validate street data','AI team',2,700,[0],'Every closure has an expiry.'],
 ['Prepare depot','Deployment',3,450,[0],'Dispatchers complete a dry run.'],
 [manual?'Set manual routes':'Integrate routing AI',manual?'Operations':'AI team',manual?1:3,750,[1,2],'No trip enters a closed street.'],
 ['Build dispatch view','Software',s.full?4:2,600,[1],s.full?'Both districts appear.':'Pilot district appears.'],
 ...(fix?[['Repair closure filter','AI team',2,760,[4],'Reject each closed edge before routing.']]:[]),
 ['Replay ten trips','Safety lead',1,550,[fix?6:4,5],'All ten trips comply with the closure list.'],
 ['Authorize rollout','Director',1,500,[3,fix?7:6],'Confirm cost, schedule and safety evidence.']];
 const plan={format:1,title:'CityLink transit pilot',objective:phases[0][1],capacity:s.teams,due:s.due,budget:12500,fixed:(s.teams-1)*650,tasks:rows.map(([name,role,days,rate,needs,check],id)=>({id,name,role,days,rate,needs,check,note:'',passed:false}))};
 const {current,cost,effort}=projectEngine.evaluate(plan)
 return {plan,cost,effort,...current}
 }
 function mount(host,standalone=false){
 const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id)
 const link=p=>(location.protocol==='file:'?'https://aperture-technology-group.pages.dev':'')+p
 let stage=Number(new URLSearchParams(location.search).get('stage')??0)
 if(!Number.isInteger(stage)||!stages[stage])stage=0
 const initial={teams:2,due:11,mode:0,full:true}
 let s={...initial},tested=false,decision='';const log=[]
 const baseline=forecast(initial)
 root.innerHTML=`<style>:host{display:block;max-width:100%;min-width:0;--ink:#10273e;--gold:#ffd184;--green:#006456;--line:#cdd9d7;color:var(--ink);font:16px/1.45 system-ui,sans-serif;text-align:left;letter-spacing:normal;margin:0 auto 32px;width:100%}
*{box-sizing:border-box}button,select,textarea,a{font:inherit;color:inherit}button,select,textarea{border:1px solid #a2b2b5;border-radius:6px;padding:10px 14px;background:white;min-height:44px;cursor:pointer;font-size:14px;font-weight:600}button:hover,button[aria-pressed=true],#go,#brief{color:white;background:var(--green)}button:disabled,#go:disabled{background:#e7eeec;color:#576777;cursor:default}a{color:var(--green);font-weight:650;text-underline-offset:4px}a:focus-visible,button:focus-visible,summary:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #ce6600;outline-offset:3px}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}.left{justify-content:flex-start}.top{padding:22px 0;font-size:14px}.hero{color:white;padding:clamp(22px,4vw,51px);background:linear-gradient(110deg,#0c2036 25%,#123c4c);border-radius:16px 16px 0 0}
.ey,small,.note{font-size:13px}.ey,.steps small{font:700 12px/1.5 ui-monospace,monospace;letter-spacing:1.6px;text-transform:uppercase;color:var(--green)}.hero .ey,.steps small{color:var(--gold)}
h1,h2,h3{font:normal clamp(34px,5.3vw,74px)/1.03 Georgia,serif;margin:14px 0;letter-spacing:-.038em}h1 em{color:var(--gold)}h2{font-size:clamp(32px,4vw,49px)}h3{font-size:27px;letter-spacing:-.02em}.hero p{color:#dae9ed;font-size:18px;max-width:640px}.steps{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;margin-top:32px}.steps button{text-align:left;border:1px solid #74909c;background:#112e44;color:#e3eef0;font-weight:400;padding:13px 10px;font-size:13px;display:flex;flex-direction:column}.steps b{font-size:clamp(14px,1.25vw,18px);margin:14px 0 5px}.steps button[aria-pressed=true],.steps button:hover{background:var(--gold);color:var(--ink)}.steps button:is(:hover,[aria-pressed=true]) small{color:var(--ink)}
.focus{display:flex;gap:22px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:22px 4%;background:#e2efeb}.focus>div:first-child{flex:1 1 400px}.focus h3{margin:0 0 6px}.proof{color:var(--green);font-weight:650;margin-top:8px;font-size:14px}.focus button{background:var(--ink);color:white;margin:0 10px 6px 0}.note{color:#46596b;margin:12px 0 24px}
#desk{background:#fff;padding:clamp(15px,2.65vw,36px);border:1px solid var(--line);border-top:5px solid var(--ink);scroll-margin-top:80px}#desk>p{max-width:810px;margin-top:6px}.bar,.controls,#metrics,.two{display:grid;gap:10px;grid-template-columns:repeat(4,minmax(0,1fr))}.bar{grid-template-columns:repeat(7,1fr);gap:4px}.bar button{padding:8px}#tip{color:var(--green);font-size:14px;padding:6px 0}
#metrics{background:var(--ink);padding:18px;color:#c9d9e2;font-size:13px;border-radius:8px}#metrics div{padding-left:12px;border-left:2px solid #579b93}#metrics strong{display:block;color:white;font:normal 32px/1.35 Georgia}#metrics div:last-child strong{color:var(--gold)}
label{font-size:14px;font-weight:650;display:block}select,textarea{width:100%;display:block;margin-top:7px;padding:10px 6px}textarea{min-height:83px;cursor:text;margin-bottom:14px;font-weight:400}.controls{margin:19px 0 8px}
.task{display:grid;grid-template-columns: minmax(162px,23%) 1fr;border-bottom:1px solid #e2eae9;font-size:14px;align-items:center;min-height:32px}.axis{display:flex;text-align:center;font-size:11px}.axis span{flex:1}.track{position:relative;height:26px;background:linear-gradient(90deg,#dbe4e3 1px,transparent 1px) 0 0/calc(100% / var(--n)) 100%}.block{position:absolute;background:#16776e;top:5px;height:16px;border-radius:3px}.key{background:#e6a333;border:1px solid #9a5c00}#chain{background:#fff4dd;padding:12px;font-size:14px}.two{grid-template-columns:1fr 1fr;margin:20px 0}.two>div{background:#f0f5f4;padding:20px}.two p,#work,li,#status{font-size:14px;overflow-wrap:anywhere}.two h3{margin:7px 0}summary{cursor:pointer;font-weight:650;padding:14px 0}details{border-block:1px solid var(--line);margin:18px 0}#verdict{font-weight:bold;color:var(--green)}
@media(max-width:970px){.steps{grid-template-columns:repeat(3,1fr)}.bar{display:flex;flex-wrap:wrap}.bar button{flex:auto}.controls{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.steps,#metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.hero{padding:18px}.hero p{font-size:16px}.steps{margin-top:16px}.steps b{margin:4px 0}.steps button{padding:8px;overflow-wrap:anywhere}.two{grid-template-columns:1fr}.task{display:block;font-size:13px;padding-top:5px}.task>b{display:none}.axis{font-size:10px}#metrics{padding:10px}#metrics strong{font-size:24px}.focus>div{min-width:0}.row{gap:8px}.top{font-size:12px}select{font-size:13px}.controls{grid-template-columns:1fr 1fr}#desk{padding:12px}}
@media(max-width:385px){.controls{grid-template-columns:1fr}.steps button{font-size:12px}.steps b{font-size:13px}}
@media print{button,.top,.bar,.left{display:none}.two{break-inside:avoid}}

.quick{color:var(--gold);font-size:15px}.steps{margin-top:20px}
#proof{margin-top:20px;padding:clamp(12px,3vw,30px);border-top:5px solid var(--green);background:#eff5f2}#proof[hidden]{display:none}#sheet p{margin:3px 0 16px;overflow-wrap:anywhere;white-space:pre-wrap}#sheet table{width:100%;background:white;margin-bottom:20px;border-collapse:collapse;font-size:clamp(12px,2vw,16px)}#sheet caption{text-align:left;font-weight:bold;margin-bottom:6px}#sheet td,#sheet th{padding:7px 4px;text-align:left;border-bottom:1px solid var(--line)}#sheet th{background:#10273e;color:white}#downloadCase:enabled{background:#006456;color:white}
#board[hidden],#desk[hidden]{display:none}#board{background:white;border-top:5px solid var(--ink);padding:clamp(14px,3vw,36px);scroll-margin-top:72px}#boardButton{margin:0 0 20px}.boardMetrics,.alloc{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}.boardMetrics{background:var(--ink);padding:20px;color:#ccdde2;font-size:13px}.boardMetrics strong{display:block;font:32px Georgia;color:white;margin:5px 0}.boardMetrics div:last-child strong{color:var(--gold)}.alloc{margin:18px 0;grid-template-columns:repeat(3,minmax(0,1fr))}.alloc section{background:#f0f5f4;border-top:3px solid var(--green);padding:16px;font-size:14px}.alloc section>p{min-height:3em}.alloc h3{margin:8px 0}.alloc label,.alloc details{margin:12px 0 0}.alloc input{box-sizing:border-box;font:inherit;color:inherit;margin:6px 0 12px;width:100%;padding:10px;border:1px solid #94a9a9;border-radius:6px;min-height:44px}.alloc [id^=forecast]{padding:10px;background:white}.alloc summary{padding:10px 0}#board [aria-pressed=true]{background:var(--ink);color:var(--gold);opacity:1}#checks{background:#fff3d9;padding:14px;margin-bottom:14px}#boardExport:enabled,#commit:enabled{background:var(--green);color:white}#reviewBoard pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 system-ui;background:#eef4f4;padding:15px}#reviewBoard p{overflow-wrap:anywhere}#board label{margin-top:12px}
@media(max-width:850px){.alloc{grid-template-columns:1fr}.alloc section>p{min-height:0}.boardMetrics{grid-template-columns:1fr 1fr;padding:12px}.boardMetrics strong{font-size:24px}}
</style>
 ${standalone?'<div class="row top"><b>◉ &nbsp; A P E R T U R E &nbsp; / &nbsp; School of Technology</b><a href="'+link('/camps')+'">Winter camps ↗</a></div>':''}
 <div class="hero"><div class="ey">Aperture &nbsp; / &nbsp; Technology leadership</div>
 <h1>Build technology. Lead projects.<br><em>Shape industries.</em></h1>
 <p>AI can propose a solution. You decide what to build, how to test it and when it’s ready to launch.</p>
 <a class="quick" href="${link('/camps')}">Explore winter camps · $149–$199 ↗</a><div class="steps">${stages.map(([a,b],i)=>`<button data-stage="${i}"><small>0${i+1} &nbsp; ↗</small><b>${a}</b>${b}</button>`).join('')}</div></div>
 <div class="focus" id="focus" aria-live="polite"></div>
 <div class="note">Independent learning paths. These examples illustrate career goals, without promises of admission, employment or affiliation.</div>
 <div id="board" tabindex="-1" hidden></div><div id="desk" tabindex="-1"><button id="boardButton">Manage three programs →</button>
 <div class="row"><div><div class="ey">Simulation &nbsp; / &nbsp; Program 01 &nbsp; • &nbsp; CityLink</div><h2>Can the transit pilot launch?</h2></div><button id="reset">Reset simulation</button></div>
 <p>Software, AI and deployment share a $12,500 budget. A generated route crosses a closed street. As program lead, choose a recovery plan and defend your decision.</p>
 <div class="bar">${phases.map(([p],i)=>`<button data-phase="${i}">${p}</button>`).join('')}</div><p id="tip" aria-live="polite"></p>
 <div id="metrics" aria-live="polite"></div>
 <div class="controls"><label>Parallel teams<select id="teams"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
 <label>Service area<select id="full"><option value="1">Two districts</option><option value="0">Pilot district</option></select></label>
 <label>Deadline<select id="due">${[9,11,13,15].map(d=>'<option value="'+d+'">Day '+d+'</option>').join('')}</select></label>
 <label>Routing decision<select id="mode"><option value="0">Keep AI proposal</option><option value="1">Repair AI filter</option><option value="2">Manual fallback</option></select></label></div>
 <div class="row"><h3>Delivery schedule</h3><small>Gold · Launch-driving tasks &nbsp; / &nbsp; Teal · Other work</small></div>
 <div id="chart"></div><div id="chain"></div>
 <div class="two"><div><div class="ey">01 / Quality gate</div><h3>AI route review</h3><div id="test"></div><button id="run">Replay 10 test trips</button></div>
 <div><div class="ey">02 / Executive oversight</div><h3>Risk register</h3><div id="risks"></div></div></div>
 <details><summary>Work breakdown · owners, dependencies and acceptance tests</summary><div id="work"></div></details>
 <div class="row"><h3>Make the call</h3><span id="verdict"></span></div>
 <label>Explain the trade-off, then record a decision to build your portfolio case study. Keep personal details out.
 <textarea id="why" maxlength="600" placeholder="I recommend … because … The next check is …"></textarea></label>
 <div class="row left"><button id="hold">Record hold</button><button id="go">Recommend launch</button><button id="brief">Export briefing ↓</button><button id="csv">Schedule CSV ↓</button><button id="json">Project plan ↓</button></div>
 <p role="status" id="status"></p><div id="proof" hidden>
 <div id="sheet"></div>
 <label>Finish your case study · What would you test next, and what would count as a pass?
 <textarea id="nextTest" maxlength="360" placeholder="Try a second road closure during rush hour. Check whether …"></textarea></label>
 <div class="row left"><button id="downloadCase">Download case study ↓</button><a target="_blank" rel="noopener noreferrer" href="${link('/book?minutes=60&focus=internship')}">Practice explaining it with a coach ↗</a></div>
 <p class="note">Open the downloaded page to print or save as PDF. Notes stay in this tab until you download them. No upload or automatic sharing.</p></div>
 <details><summary>Decision history · this visit</summary><ol id="history"></ol></details>
 <p class="note">Illustrative costs and test cases. Export before leaving. The project plan opens in Aperture’s project desk. The briefing includes your notes and simulated results.</p>
 <div class="row left"><a href="${link('/tools')}">Open project desk ↗</a><a href="${link('/portfolio')}">Build a portfolio ↗</a><a href="${link('/book')}">Review with a coach ↗</a></div></div>`
 function executive(board){
 const q=id=>board.querySelector('#'+id)
 const names=['Repair network','Ticket exchange','City heat map']
 const goals=['Process 24 repairs a day with waits under 15 minutes.','Protect ticket ownership and avoid duplicate entry.','Prioritize shade where it improves pedestrian access.']
 const programs=names.map((name,i)=>{
   const plan=projectEngine.example(i)
   return {name,plan,model:projectEngine.evaluate(plan)}
 })
 const limits=[[28000,5],[23000,4]]
 let history=[]

 board.innerHTML=`<div class="row"><div><div class="ey">Executive portfolio &nbsp; / &nbsp; Board simulation</div><h2>Which programs earn funding?</h2></div><button id="restartBoard">Reset portfolio</button></div>
 <p>Lead three programs through one funding cycle. Commit up to five teams and $28,000. Balance service, trust and access. Then defend your choices when the board cuts funding.</p>
 <div class="row left"><button id="baseRound">01 · Operating plan</button><button id="cutRound">02 · Budget cut</button></div>
 <p id="mandate"></p><div class="boardMetrics" id="balance" aria-live="polite"></div>
 <div class="alloc">${programs.map(({name,plan,model},i)=>`<section><div class="ey">0${i+1} · Due day ${plan.due}</div><h3>${name}</h3><p>${goals[i]}</p>
 <label>Teams assigned<select id="teams${i}" aria-label="${name} teams">${[0,1,2,3,4].map(n=>'<option value="'+n+'">'+(n||'Defer')+'</option>').join('')}</select></label>
 <label>Funding · USD<input type="number" id="fund${i}" aria-label="${name} funding" step="1" min="0" max="28000" value="${model.cost}"></label>
 <div id="forecast${i}"></div>
 <details><summary>Work &amp; delivery risks</summary><p>${plan.objective}</p><div id="jobs${i}"></div></details></section>`).join('')}</div>
 <div class="row"><h3>Delivery forecast</h3><small>Bar length · Working days &nbsp; | &nbsp; Marker · Deadline</small></div><div id="runway"></div>
 <p class="note">Each extra team costs $400 to onboard. Teams stay assigned for the cycle. Funding above forecast is a reserve. Adding teams only helps when work can run in parallel.</p>
 <div class="row"><h3>Board recommendation</h3><b id="gate"></b></div>
 <div id="checks" aria-live="polite"></div>
 <label>Why this allocation? Who benefits, and who waits?<textarea id="rationale" maxlength="700"></textarea></label>
 <label>What evidence would change your decision? Name the owner and a measurable trigger.<textarea id="trigger" maxlength="500"></textarea></label>
 <div class="row left"><button id="commit">Record operating plan</button><button id="boardExport" disabled>Download board brief ↓</button></div>
 <p role="status" id="boardStatus"></p><div id="reviewBoard"></div>
 <p class="note">This exercise checks feasibility and captures your reasoning. It does not award a credential. No personal information is needed. Download before leaving.</p>
 <div class="row left"><a href="${link('/book?minutes=60&focus=internship')}" target="_blank" rel="noopener noreferrer">Practice your board presentation with a coach ↗</a><button id="single">Open CityLink program</button></div>`
 function evaluateBoard(){
   const round=history.length?1:0,[limit,max]=limits[round]
   const rows=programs.map(({name,model,plan},i)=>{
     const n=+q('teams'+i).value,field=q('fund'+i),amount=n?field.valueAsNumber:0
     const valid=!n||Number.isSafeInteger(amount)&&amount>=0&&amount<=28000
     const cost=n?model.cost+(n-1)*400:0,days=n?model.choices[n-1].days:0
     const status=!n?'Deferred':!valid?'Use whole dollars':amount<cost?'Short by '+money(cost-amount):days>plan.due?(days-plan.due)+' days late':'On plan'
     return {name,n,amount:valid?amount:0,cost,days,due:plan.due,status,valid}
   })
   const spend=rows.reduce((a,r)=>a+r.amount,0),count=rows.reduce((a,r)=>a+r.n,0),active=rows.filter(r=>r.n),onTime=rows.filter(r=>r.status==='On plan').length
   const errors=[]
   if(!rows.every(r=>r.valid))errors.push('Enter whole amounts from $0 to $28,000.')
   if(count>max)errors.push('Release '+(count-max)+(count-max===1?' team.':' teams.'))
   if(spend>limit)errors.push('Reduce commitments by '+money(spend-limit)+'.')
   if(!round&&active.length<3)errors.push('The original mandate covers all three programs.')
   if(round&&active.length<2)errors.push('Keep at least two services active.')
   if(onTime<active.length)errors.push('Resolve late or underfunded work, or explicitly defer it.')
   return {rows,round,limit,max,spend,count,onTime,errors}
 }
 function redraw(){
   const {rows,round,limit,max,spend,count,onTime,errors}=evaluateBoard()
   q('baseRound').setAttribute('aria-pressed',!round);q('cutRound').setAttribute('aria-pressed',!!round)
   q('baseRound').disabled=true;q('cutRound').disabled=true
   q('mandate').textContent=round?'Board update · Funding fell by $5,000 and one team moved to incident response. Keep at least two services running.':'Fund all three programs on time. Record your plan to reveal the second round.'
   q('balance').innerHTML=[['Committed',money(spend),'of '+money(limit)],['Teams',count+' / '+max,'Assigned this cycle'],['On plan',onTime+' / 3','Funded and on time'],[spend>limit?'Over budget':'Unassigned',money(Math.abs(limit-spend)),'Funding balance']].map(([a,b,c])=>'<div>'+a+'<strong>'+b+'</strong>'+c+'</div>').join('')
   rows.forEach((r,i)=>{
     const {model,plan}=programs[i]
     q('fund'+i).disabled=!r.n
     q('forecast'+i).innerHTML='<b>'+r.status+'</b><br>'+(r.n?'Cost '+money(r.cost)+' · Day '+r.days:'Funding released')
     q('jobs'+i).innerHTML=r.n?model.choices[r.n-1].bars.map(t=>'<p><b>D'+(t.start+1)+'–'+t.end+' · '+t.role+'</b><br>'+t.name+' · '+money(t.days*t.rate)+'<br>'+t.check+'</p>').join(''):'No work scheduled.'
   })
   q('runway').innerHTML=rows.map(r=>'<div class="task"><b>'+r.name+'</b><div class="track" style="--n:15"><div class="block '+(r.status==='On plan'?'':'key')+'" style="width:'+r.days/15*100+'%"></div><i style="position:absolute;height:100%;border-left:3px solid #10273e;left:'+r.due/15*100+'%"></i></div></div>').join('')
   q('gate').textContent=errors.length?'Revise plan':'Feasible'
   q('checks').textContent=errors.join(' ')||'Capacity, funding and deadlines fit. Explain the trade-off below.'
   q('commit').disabled=!!errors.length||history.length===2
   q('commit').textContent=round?'Record revised plan':'Record operating plan'
   q('boardExport').disabled=history.length!==2
 }
 function brief(){
   return history.map((h,i)=>[i?'02 / Revised plan':'01 / Operating plan',money(h.spend)+' of '+money(h.limit)+' · '+h.count+' of '+h.max+' teams',...h.rows.map(r=>r.name+' — '+r.status+' · '+r.n+(r.n===1?' team · ':' teams · ')+money(r.amount)+' allocated · '+money(r.cost)+' forecast'+(r.n?' · Day '+r.days+' / due '+r.due:'')),'Decision: '+h.reason,'Review trigger: '+h.trigger].join('\n')).join('\n\n')
 }
 function compare(){
   if(!history.length){q('reviewBoard').replaceChildren();return}
   const section=document.createElement('div'),title=document.createElement('h3')
   title.textContent=history.length===1?'Original board record':'What changed under pressure?';section.append(title)
   if(history.length===2){
     const [a,b]=history
     for(const [i,r] of a.rows.entries()){
       const p=document.createElement('p'),after=b.rows[i]
       p.textContent=r.name+' · '+money(r.amount)+' → '+money(after.amount)+' · '+r.n+' → '+after.n+' teams · '+after.status
       section.append(p)
     }
     const feedback=document.createElement('p')
     feedback.textContent='Review with a mentor · Did you explain the impact on the deferred service? Is there a measurable condition for restarting it? Who will make that decision?'
     section.append(feedback)
   }
   const copy=document.createElement('pre');copy.textContent=brief();section.append(copy);q('reviewBoard').replaceChildren(section)
 }
 function fresh(){
   history=[];programs.forEach(({model},i)=>{q('teams'+i).value=2;q('fund'+i).value=model.cost+400})
   for(const k of ['rationale','trigger'])q(k).value=''
   q('boardStatus').textContent='';compare();redraw()
 }
 board.oninput=e=>{
   if(history.length===2){history.pop();compare()}
   q('boardStatus').textContent=''
   if(e.target.tagName==='SELECT'){
     const i=+e.target.id.slice(-1),n=+e.target.value
     q('fund'+i).value=n?programs[i].model.cost+400*(n-1):0
   }
   redraw()
 }
 q('commit').onclick=()=>{
   const state=evaluateBoard(),reason=q('rationale').value.trim(),trigger=q('trigger').value.trim()
   if(state.errors.length||history.length>=2)return
   if(!reason||!trigger){q('boardStatus').textContent='Explain your allocation and name a review trigger first.';q(!reason?'rationale':'trigger').focus();return}
   history.push({...state,reason,trigger})
   if(history.length===1){q('rationale').value='';q('trigger').value='';q('boardStatus').textContent='Baseline recorded. Rebalance the reduced budget above.';q('mandate').scrollIntoView({block:'center'});q('teams0').focus({preventScroll:true})}
   else q('boardStatus').textContent='Two decisions recorded. Review your comparison and download the briefing.'
   redraw();compare()
 }
 q('boardExport').onclick=()=>{
   if(history.length!==2)return
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['APERTURE / EXECUTIVE PORTFOLIO · SIMULATION\nIllustrative forecasts. No real deployment or assessed credential.\n\n'+brief()+'\n\n'+q('reviewBoard').querySelector('p:last-of-type').textContent],{type:'text/plain'}))
   a.href=url;a.download='Aperture-board-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
 }
 q('restartBoard').onclick=fresh;fresh()
 }

 executive($('board'))
 function showBoard(active,scroll=true){
   $('board').hidden=!active;$('desk').hidden=active
   const panel=active?$('board'):$('desk')
   if(scroll){panel.focus({preventScroll:true});panel.scrollIntoView()}
 }
 $('single').onclick=()=>{journey(4);showBoard(false)}
 $('boardButton').onclick=()=>{journey(5);showBoard(true)}
 function journey(i){
 showBoard(i===5,false)
 stage=i
 root.querySelectorAll('[data-stage]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 const [,,title,task,proof,cta,path]=stages[i]
 $('focus').innerHTML=`<div><h3>${title}</h3>${task}<div class="proof">Evidence · ${proof}</div></div><div><button id="jump">${i===5?"Run the portfolio ↓":"Lead a program ↓"}</button> <a href="${link(path)}">${cta} ↗</a></div>`
 $('jump').onclick=()=>showBoard(i===5)
 }
 root.querySelectorAll('[data-stage]').forEach((b,i)=>b.onclick=()=>journey(i));journey(stage)
 root.querySelectorAll('[data-phase]').forEach((b,i)=>b.onclick=()=>{
 root.querySelectorAll('[data-phase]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('tip').textContent=phases[i][1]})
 root.querySelector('[data-phase="4"]').click()
 const tripResults=()=>Array.from({length:10},(_,i)=>{
 const closed=i===6?'B4':'Z9',suggested=i===6?'B4':'A'+i
 const route=s.mode===2?'D'+i:s.mode===1&&suggested===closed?'C2':suggested
 return {trip:i+1,closed,route,pass:route!==closed}
 })
 const describe=()=>[s.teams+(s.teams===1?' team':' teams'),s.full?'two districts':'pilot district','due day '+s.due,$('mode').selectedOptions[0].text].join(' · ')
 function record(text){
 log.push(text);const li=document.createElement('li');li.textContent=text;$('history').append(li);$('status').textContent=text
 }
 function draw(){
 const m=forecast(s),n=Math.max(m.days,s.due),delta=m.cost-baseline.cost
 const results=tripResults(),passed=results.filter(t=>t.pass).length,ok=tested&&passed===10
 const ready=ok&&m.cost<=m.plan.budget&&m.days<=s.due
 $('metrics').innerHTML=[['Forecast','Day '+m.days,(m.days-baseline.days||0)+' d vs original'],['Cost',money(m.cost),(delta>0?'+':delta<0?'−':'')+money(Math.abs(delta))+' vs original'],['Effort',m.effort+' days','Combined workload'],['Release',ready?'Ready':'Hold',tested?passed+'/10 trips passed':'Retest required']].map(([a,b,c])=>`<div>${a}<strong>${b}</strong>${c}</div>`).join('')
 const rows=[...m.bars].sort((a,b)=>a.id-b.id)
 $('chart').innerHTML='<div class="task"><b>Work package</b><div class="axis">'+Array.from({length:n},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div></div>'+rows.map(t=>`<div class="task"><span>${t.id+1}. ${t.name}</span><div class="track" style="--n:${n}"><div class="block ${m.driving.has(t.id)?'key':''}" style="left:${t.start/n*100}%;width:${t.days/n*100}%" aria-label="Days ${t.start+1} through ${t.end}"></div></div></div>`).join('')
 $('chain').textContent='Critical sequence with staffing constraints · '+m.bars.filter(t=>m.driving.has(t.id)).map(t=>t.name).join(' → ')
 $('work').innerHTML=rows.map(t=>`<p><b>${t.id+1}. ${t.name} · ${t.role}</b> · Days ${t.start+1}–${t.end} · ${money(t.days*t.rate)} · After ${t.needs.map(id=>id+1).join(', ')||'start'}<br>${t.check}</p>`).join('')+'Team setup · '+money(m.plan.fixed)
 $('test').innerHTML='<p>Trip 7 · The AI chose B4 despite a road closure. All ten trips must avoid blocked streets.</p>'+(tested?'<p><b>'+passed+'/10 passed</b> · Trip 7 used '+results[6].route+'. '+(ok?'Closure avoided.':'Repair the filter or use manual routing.')+'</p>':'<p>Run the simulation to verify your plan.</p>')
 $('risks').innerHTML=['Finance · '+money(Math.abs(12500-m.cost))+(m.cost>12500?' over budget. Reduce scope or staffing.':' remaining.'),'Delivery · '+(m.days>s.due?(m.days-s.due)+' days late. Replan capacity.':(s.due-m.days)+' days of slack.'),'Operations · '+(!s.full?'Second district deferred. ': 'Both districts included. ')+(s.mode===2?'Dispatchers must maintain routes.':ok?'Monitor new closures.':'Safety review pending.')].map(x=>'<p>'+x+'</p>').join('')
 $('go').disabled=!ready;$('verdict').textContent=decision||(ready?'Ready for your decision':'Launch blocked')
 updateCase();return m
 }
 function reset(){
 s={...initial};tested=true;decision='';log.length=0;$('nextTest').value='';$('history').replaceChildren();$('why').value='';$('status').textContent=''
 for(const k of Object.keys(s))$(k).value=Number(s[k]);draw()
 }
 for(const k of Object.keys(s))$(k).onchange=()=>{
 s[k]=k==='full'?!!Number($(k).value):Number($(k).value);tested=false;decision='';$('nextTest').value='';const m=draw();record(describe()+' · Day '+m.days+' · '+money(m.cost)+'. Replay the safety test.')}
 $('run').onclick=()=>{tested=true;draw();record($('test').lastChild.textContent)}
 for(const k of ['go','hold'])$(k).onclick=()=>{
 const why=$('why').value.trim()
 if(!why){$('status').textContent='Add your reasoning before recording a decision.';$('why').focus();return}
 decision=k==='go'?'Launch recommended':'Hold recorded';record(decision+' · '+describe()+' — '+why);draw()
 }
 function evidence(){
   const m=forecast(s)
   const score=tested?tripResults().filter(t=>t.pass).length+'/10':'Untested'
   const rows=[['AI proposal','Day '+baseline.days,money(baseline.cost),'9/10'],['My plan','Day '+m.days,money(m.cost),score]]
   const grid='<table><caption>Simulated launch forecasts</caption><thead><tr><th>Plan</th><th>Finish</th><th>Cost</th><th>Safe trips</th></tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
   const copy=document.createElement('article')
   copy.innerHTML='<div class="ey">Aperture / Simulated program · Student work</div><h3>CityLink · '+decision+'</h3><p>As program lead, I evaluated a transit launch against a $12,500 budget and a ten-trip safety test. The original AI route crossed a closed street on trip 7.</p>'+grid
   const paragraph=(heading,text)=>{
     const label=document.createElement('b'),p=document.createElement('p')
     label.textContent=heading;p.textContent=text;copy.append(label,p)
   }
   paragraph('My delivery plan',describe())
   paragraph('My reasoning',$('why').value.trim())
   paragraph('Evidence',tested?'Trip 7 used '+tripResults()[6].route+'. '+(score==='10/10'?'All ten simulated trips avoided closures.':'The proposed route still crossed the closure.'):'The revised plan has not been tested. The release stays on hold.')
   paragraph('Remaining risks',Array.from($('risks').children,p=>p.textContent).join(' '))
   if($('nextTest').value.trim())paragraph('What I would test next',$('nextTest').value.trim())
   paragraph('Scope','Independent practice simulation. Figures are modeled. No real deployment or instructor assessment.')
   return copy
 }
 function updateCase(){
   $('proof').hidden=!decision
   if(!decision){$('sheet').replaceChildren();return}
   $('sheet').replaceChildren(evidence())
   $('downloadCase').disabled=!$('nextTest').value.trim()
 }
 $('nextTest').oninput=updateCase
 $('why').oninput=()=>{if(decision){decision='';draw();$('status').textContent='Record your revised decision to update the portfolio.'}}
 $('downloadCase').onclick=()=>{
   if(!decision||!$('nextTest').value.trim())return
   const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;;style-src &#39;unsafe-inline&#39;"><title>CityLink · Student case study</title><style>body{max-width:720px;margin:4% auto;padding:4%;font:16px/1.45 system-ui;color:#10273e;border-top:7px solid #006456}h3{font:34px Georgia;margin:12px 0}b,.ey{color:#006456}p{margin:4px 0 17px;overflow-wrap:anywhere;white-space:pre-wrap}table{width:100%;margin:16px 0;border-collapse:collapse;font-size:clamp(12px,3vw,16px)}td,th{padding:6px;text-align:left;border-bottom:1px solid #bdcfce}th{background:#e6f2ef}@media print{body{font-size:11pt;margin:0}}</style><main>'+evidence().outerHTML+'</main></html>'
   save('CityLink-case-study.html',html)
 }
 function save(file,text){
 const u=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'})),a=document.createElement('a');a.href=u;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)
 }
 $('csv').onclick=()=>save('CityLink.csv',projectEngine.csv(forecast(s).plan))
 $('json').onclick=()=>save('CityLink.json',JSON.stringify(forecast(s).plan,null,2))
 $('brief').onclick=()=>{const m=draw();save('CityLink-briefing.txt',['APERTURE / CITYLINK • SIMULATED PROGRAM',describe(),$('verdict').textContent,'Day '+m.days+' · '+money(m.cost)+' of $12,500',$('chain').textContent,$('risks').innerText,$('test').innerText,'Working notes', $('why').value,'Decision history',...log,'Work packages',...m.bars.map(t=>t.name+' / '+t.role+' / Days '+(t.start+1)+'–'+t.end+' / '+money(t.days*t.rate)+' / '+t.check)].join('\n'))}
 $('reset').onclick=reset;reset()
 }
 return {mount,forecast}
})();
if(document.getElementById('leadership-root'))window.apertureLeadership.mount(document.getElementById('leadership-root'),true)

;
(() => {
  'use strict';

  // Each link opens a practice stage. Visits never award credit.
  const project = [0, 'Project foundations', 'Choose one test that would show your project works. Compare the first result with your revision.', 'Plan a first test', '.hero, .community > .story'];
  const academic = [2, 'Academic research', 'Turn a project into a question. Explain how you tested it and what your results cannot tell you.', 'Practice a research explanation', '.wk-invite'];
  const industry = [3, 'Industry practice', 'Bring one design decision to your coach. Explain the trade-off and ask what evidence would change their mind.', 'Prepare for a project review', '.wk-invite'];
  const team = [4, 'Team management', 'Give each task an owner. If a test fails, decide together what to change and when to try again.', 'Plan a team project', '.partner-lede, .facts'];
  const contexts = {
    school: [0, 'Project foundations', 'Students choose a goal, test an idea and explain one change they made after feedback.', 'Explore the leadership program', '.ac-hero'],
    guides: [0, 'Project foundations', 'Before you build, decide what a passing result looks like. Save an example to explain to a teammate.', 'Set a project goal', '.ac-handout > header, .ac-lead'],
    projects: project,
    project,
    camps: [1, 'Competition', 'Agree on a scoring rule, compare two attempts and explain which change helped your team.', 'Try a team challenge', '.winter-start'],
    college: academic,
    'college-prep': academic,
    'college-lab': academic,
    coaching: industry,
    intern: industry,
    portfolio: [3, 'Industry practice', 'Show which decision was yours, how you tested it and what changed for the person using your project.', 'Practice presenting your work', '.pf-decisions'],
    schools: team,
    partnerships: team,
    instruction: team,
    enterprise: team,
    sponsor: [5, 'Executive decisions', 'Weigh the cost of a cohort against the work students produce. What evidence would justify funding a second group?', 'Review a funding decision', '.evidence']
  };

  function leadershipContext(page, app) {
    if (!app || !Object.hasOwn(contexts, page) || app.querySelector('.leadership-context')) return;
    // Keep the learner's editable and printable portfolio free of promotional copy.
    if (page === 'portfolio' && !app.querySelector('.pf-sample')) return;
    const [stage, name, prompt, action, selector] = contexts[page];
    const note = document.createElement('aside');
    note.className = 'leadership-context';
    note.setAttribute('aria-label', 'Leadership practice');
    const title = document.createElement('strong');
    title.textContent = 'Leadership · ' + name;
    const text = document.createElement('p');
    text.textContent = prompt;
    const link = document.createElement('a');
    link.href = '/?stage=' + stage;
    link.textContent = action + ' →';
    note.append(title, text, link);
    const anchor = app.querySelector(selector);
    if (anchor) anchor.after(note);
    else app.append(note);
  }
  window.leadershipContext = leadershipContext;

  // These three pages render outside the main application router.
  function standalone() {
    const page = location.pathname.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
    if (['school', 'guides', 'sponsor'].includes(page)) leadershipContext(page, document.querySelector('main'));
  }
  if (document.readyState === 'complete') standalone();
  else document.addEventListener('DOMContentLoaded', standalone, {once: true});
})();

;
const downloadUrl = file => URL.createObjectURL(new Blob([downloadFiles[file]], {type:'text/plain'}));
const taskExport = downloadUrl('tasks.csv');
const app = document.querySelector('#app');
const checkout = document.querySelector('#checkout');
const button = (label, href, secondary = false) => `<a class="button ${secondary ? 'secondary' : ''}" href="${href}">${label}</a>`;
const hero = (title, copy, label) => `<section class="hero"><span class="label">${label}</span><h1>${title}</h1><p>${copy}</p></section>`;
const card = (title, copy, cta = '', label = '') => `<article class="card">${label ? `<span class="label">${label}</span>` : ''}<h3>${title}</h3><p>${copy}</p>${cta}</article>`;
const orderButton = (key, label) => `<button data-order="${key}">${label}</button>`;
const tracks = [
 ['Scratch Arcade','Beginner','Scratch / CreatiCode','Three playable levels','Redesign a level from playtest feedback.','https://scratch.mit.edu/'],
 ['Python Data Lab','Intermediate','Python','A chart and reproducible analysis','Validate inputs and test edge cases.','https://www.python.org/'],
 ['Roblox Racing','Intermediate','Roblox Studio / Luau','A checkpoint racing game','Handle simultaneous finishes and reconnects.','https://create.roblox.com/'],
 ['Minecraft Automation','Beginner','Minecraft Education / MakeCode','A repeatable automated build','Parameterize the layout and test in a clean world.','https://minecraft.makecode.com/'],
 ['Robot Delivery','Intermediate','LEGO SPIKE Prime / VEX IQ','A sensor-guided delivery rover','Compare designs and document failure modes.','https://education.lego.com/'],
 ['Godot Game','Advanced','Godot','A playable original release','Add accessibility options and publish a playtest revision.','https://godotengine.org/'],
 ['TypeScript Tracker','Advanced','TypeScript','A deployable tracker','Add persistence, validation, and release checks.','https://www.typescriptlang.org/'],
 ['Campus Pathfinder','Advanced','Python','A route planner with competing constraints','Find a step-free detour, visit a required stop and check the clock.','https://www.python.org/'],
 ['Python Game Lab','Intermediate','Python 3','A playable Python game and a test report','Build an input loop, add scoring rules and verify scoring and restart behavior with a peer.','https://www.python.org/']
];
const roles = [
 ['Microsoft','Software Engineering Intern','Software','https://careers.microsoft.com/'],
 ['NVIDIA','Machine Learning Intern','AI','https://www.nvidia.com/en-us/about-nvidia/careers/'],
 ['JPMorgan Chase','Finance Analyst Intern','Finance','https://careers.jpmorgan.com/'],
 ['Siemens','Engineering Intern','Engineering','https://www.siemens.com/global/en/company/jobs.html'],
 ['Amazon','Operations Intern','Operations','https://www.amazon.jobs/']
];
const colleges = [
 ['MIT','https://mitadmissions.org/apply/firstyear/deadlines-requirements/','First-year requirements include two teacher recommendations. Source checked December 14, 2026.'],
 ['Stanford University','https://admission.stanford.edu/'],
 ['UC Berkeley','https://admissions.berkeley.edu/']
];
const orders = {
 college:['Application Portfolio Kit',39,'college-kit.md'],
 coding:['Python Route Planner Kit',29,'route-planner.py'],
 robot:['Robot Delivery Kit',29,'robot-kit.md']
};
const toolList = [
 ['Codex','Inspect a bug, propose tests, and record what you accepted and verified.','https://chatgpt.com/codex'],
 ['GitHub','Commit source and attach the review, test log, and release to your portfolio.','https://github.com/'],
 ['Asana','Import the task CSV, then assign owners and connect the review dependency.','https://asana.com/'],
 ['Vercel','Deploy a compatible web build and link the preview URL to the release.','https://vercel.com/']
];
const consultationOptions = [{minutes:'60',usd:250},{minutes:'90',usd:300}];
const consultationFees = consultationOptions.map(({minutes,usd}) => minutes+' minutes · $'+usd+' USD').join(' / ');
let consultationMinutes = consultationOptions[0].minutes;

function landing() {
 return storefront.page() + campusIntro();
}
const milestones = [
 ['recommendation','Request recommendations'],
 ['draft','Revise the first essay draft'],
 ['deadline','Verify each program deadline'],
 ['evidence','Review portfolio evidence']
];
function collegePage() {
 return programsLive.prep(true)+`
 <section class="panel"><h2>Essay revision</h2><div class="grid"><div class="draft"><h3>Draft 1</h3><p>Robotics taught me perseverance and teamwork.</p></div><div class="draft"><h3>Draft 2</h3><p>Our rover missed the second turn in six trials. I covered its sensor with cardboard to test whether glare was the cause. My teammate logged the runs, and we changed the calibration together.</p></div></div><p><strong>Feedback.</strong> Describe a failed trial and specify what you did.</p><p><strong>Revision note.</strong> The student replaced a broad claim with an observed failure, their own action, and a teammate’s contribution.</p></section>
 <section class="grid">${card('Application calendar','Example milestones: request a recommendation, review the first draft, and check the actual program deadline.')}
 ${card('Activities and evidence','Robotics team · Calibration trials · Link to a trial log or demo.')}
 ${card('Kit contents','college-kit.md includes a revision log, application calendar, activities inventory, recommendation checklist, and portfolio evidence worksheet.')}</section>
 <section class="panel"><h2>My application checklist</h2>
 <p>Track milestones in this tab. Keep essays and identifying information in your own private storage.</p>
 <ul>${milestones.map(([key,label])=>`<li><label><input type="checkbox" data-milestone="${key}"> ${label}</label></li>`).join('')}</ul>
 <p id="milestone-status" aria-live="polite"></p></section>`;
}
function directory() {
 return hero('College Directory','Explore admissions offices. Confirm program requirements and deadlines on the official site.','Sample directory')+
 `<label>Search colleges <input data-search type="search"></label><section class="grid" id="results">${colleges.map(([name,url,note])=>card(name,note||'Official admissions information',button('Admissions website',url,true))).join('')}</section>`;
}
// Chrome blocks sibling VTT files under file://. Derive local captions from the transcript.
const consultationCues = [
 ["00:00:00.000 --> 00:00:05.202", "What to bring", "Bring one internship posting, a résumé draft, and a project you can explain."],
 ["00:00:05.720 --> 00:00:10.714", "Role fit", "You and your coach will pick one requirement from the posting and find evidence of it in your work."],
 ["00:00:11.240 --> 00:00:17.346", "Résumé", "For example, replace “worked on a dashboard” with what you built, what you checked, and what happened."],
 ["00:00:17.880 --> 00:00:25.248", "Portfolio", "Choose a screenshot or test log. Explain the problem, the change you made, and the result a reviewer can verify."],
 ["00:00:25.760 --> 00:00:33.552", "Project management", "Map the tasks that can run together. Assign an owner, identify blockers, and agree on a passing test before review."],
 ["00:00:34.080 --> 00:00:40.693", "Interview practice", "Practice answering a follow-up question. What would your dashboard show if the latest result had no timestamp?"],
 ["00:00:41.200 --> 00:00:51.553", "Takeaways", "Take away a revised résumé bullet, a portfolio outline, an interview question, and a project checklist. The fee and session length are confirmed before booking."],
];
const consultationCaptions = location.protocol === 'file:'
 ? 'data:text/vtt;charset=utf-8,' + encodeURIComponent('WEBVTT\n\n' +
     consultationCues.map(([time,,copy]) => time + '\n' + copy).join('\n\n') + '\n')
 : 'consultation.vtt';

// Only the configured scheduling host can offer a session with payment at booking.
function consultationBookingLink(value,host) {
 if (typeof host !== 'string' || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(host)) return '';
 if (typeof value !== 'string' || !/^https:\/\/[^@/?#]+\//i.test(value) || /[\s\\]/.test(value)) return '';
 try {
  const url = new URL(value);
  if (url.host !== host.toLowerCase() || url.username || url.password || url.hostname === 'buy.stripe.com') return '';
  return /[^/]/.test(url.pathname) ? url.href : '';
 } catch { return ''; }
}
function consultationEmail(value) {
 if (typeof value !== 'string' || !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value)) return '';
 const input = document.createElement('input');
 input.type = 'email';
 input.value = value;
 return input.validity.valid && value === input.value ? value : '';
}
function setupConsultation(roleIndex) {
 const form = app.querySelector('.consultation-choice');
 if (!form) return;
 const output = form.querySelector('.consultation-handoff');
 const agenda = app.querySelector('.consultation-actions a[download]');
 function update() {
  const value = form.querySelector('input:checked').value;
  const session = consultationOptions.find(option=>option.minutes===value);
  if (!session) return;
  consultationMinutes = session.minutes;
  if (agenda) agenda.href = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(consultationAgenda(roleIndex));
  const launch = window.BUILDFOLIO_LAUNCH || {};
  const booking = launch.schedule === 'booking' ? consultationBookingLink(launch.booking?.[value],launch.bookingHost) : '';
  const email = consultationEmail(launch.contact);
  output.replaceChildren();
  const status = document.createElement('span');
  if (booking) {
   const link = document.createElement('a');
   link.className = 'button consultation-book';
   link.href = booking;
   link.rel = 'noreferrer noopener';
   link.textContent = 'Choose a time · $'+session.usd+' USD';
   output.append(link);
   status.textContent = 'Payment is collected at booking.';
  } else {
   status.textContent = 'Payment is due at booking. Online booking is unavailable for this session.';
  }
  output.append(status);
  if (email) {
   const contact = document.createElement('a');
   contact.className = 'consultation-contact';
   contact.href = 'mailto:'+email+'?subject='+encodeURIComponent('Aperture · '+value+'-minute consultation dates');
   contact.textContent = 'Ask about dates';
   output.append(contact);
  }
 }
 form.addEventListener('change',update);
 update();
}
function consultationIntro(title, label, description, action = '') {
 return `<section class="consultation-intro">
  <div>
   <span class="label">${label}</span>
   <h1>${title}</h1>
   <p>${description}</p>
   <p>Your coach works with you one-on-one on Google Meet. You’ll explain what you did, test your answer against the job description and revise it together. Reschedules are welcome. No cancellations or refunds except where required by law.</p>
   <fieldset class="consultation-choice">
    <legend>Choose a session</legend>
    <div class="consultation-prices">
     ${consultationOptions.map(({minutes,usd})=>`<label>
      <input type="radio" name="consultation-length" value="${minutes}" ${minutes===consultationMinutes?'checked':''}>
      <span>${minutes} minutes</span><strong>$${usd} <small>USD</small></strong>
     </label>`).join('')}
    </div>
    <div class="consultation-handoff" role="status" aria-live="polite"></div>
   </fieldset>
   ${action}
  </div>
  <figure>
   <video controls playsinline preload="metadata" poster="consultation.png" aria-label="What to expect in an internship consultation">
    <source src="consultation.mp4" type="video/mp4">
    <track kind="captions" label="English" srclang="en" src="${consultationCaptions}">
    <a href="consultation.mp4">Open the consultation video</a>
   </video>
   <figcaption>Narrated overview · English captions</figcaption>
   <details>
    <summary>Read transcript</summary>
    <div class="consultation-transcript">
      ${consultationCues.map(([,heading,copy]) => `<p><b>${heading}</b> — ${copy}</p>`).join('')}
    </div>
   </details>
  </figure>
 </section>`;
}

function internships() {
 return programsLive.prep(false)+`<section class="consultation-roles">
  <a class="sch-text" href="#pathways/industry">How industry application support works →</a>
  <h2>Find a role to practice</h2>
  <p>These fictional exercises illustrate how a session can focus on your chosen role. Visit the employer’s careers page to check current openings.</p>
  <div class="controls">
   <label>Company or role <input data-search type="search"></label>
   <label>Sector <select data-filter><option>All</option>${roles.map(r=>`<option>${r[2]}</option>`).join('')}</select></label>
  </div>
  <div class="grid" id="results">
   ${roles.map(([company,role,sector],i)=>card(company+' · '+role,roleExamples[i][0],button('View role','#role/'+i),sector)).join('')}
  </div>
 </section>`;
}
const roleExamples = [
 ['Build Status Dashboard','Built a status dashboard for eight simulated builds and verified that stale or failed runs were flagged.','How did you verify the dashboard reported stale data?'],
 ['Model Evaluation Report','Compared two baseline classifiers on a labeled practice dataset and documented the largest error category.','How did you prevent data leakage?'],
 ['Forecast Variance Workbook','Built a workbook comparing planned and actual results across six simulated cost centers.','Which assumptions most affect your forecast?'],
 ['Sensor Reliability Study','Compared two sensor calibrations across ten practice trials per setting and logged failure conditions.','How would you isolate the source of an intermittent failure?'],
 ['Order Handoff Study','Mapped a simulated order handoff and measured the wait at each of four steps.','Which bottleneck would you address first and why?']
];
const consultationPlans = [
 {
  goal: 'Show how you detect failed builds and avoid reporting stale results as current.',
  work: 'Prepare eight simulated build events while a teammate sketches dashboard states. Agree on the freshness rule before implementing it.',
  check: 'Run successful, failed and missing-timestamp cases. The last case should show an unknown status.',
  evidence: 'Pair a dashboard screenshot with the three test results and a note explaining your freshness rule.'
 },
 {
  goal: 'Compare two models on equal terms and explain a recurring error.',
  work: 'Freeze a train and evaluation split before training. In parallel, prepare a shared error table for both models.',
  check: 'Confirm the sets have no overlapping examples and score both models on the same held-out records.',
  evidence: 'Bring a comparison table, a confusion matrix and one misclassified example. Describe what you would test next.'
 },
 {
  goal: 'Explain a budget variance and the assumption that drives it.',
  work: 'Collect planned costs and actual costs in parallel. Match all six cost centers before calculating the differences.',
  check: 'Reconcile the six variances to the total difference, then change one assumption and record its effect.',
  evidence: 'Present a sanitized workbook and a chart showing which cost center contributed the largest difference.'
 },
 {
  goal: 'Explain why two sensor settings produce different outcomes.',
  work: 'Prepare a controlled test route and trial log in parallel. Fix lighting, starting position and timing before testing both calibrations.',
  check: 'Repeat the test ten times per setting. Count successes and keep the failed trials in your log.',
  evidence: 'Bring the paired trial results and a diagram showing sensor placement. Explain one failure and how you would reproduce it.'
 },
 {
  goal: 'Identify the step that contributes most to order delays.',
  work: 'Map the four steps and collect anonymized timestamps in parallel. Agree on entry and exit events before comparing waits.',
  check: 'Reconcile the four wait times with the end-to-end result, accounting for work time. Flag missing timestamps.',
  evidence: 'Show a handoff diagram and the measured wait at each step. Explain how you would check that a proposed change helped.'
 }
];

function consultationAgenda(i) {
 const [company, role, , official] = roles[i];
 const [project, bullet, question] = roleExamples[i];
 const plan = consultationPlans[i];
 return `# Internship consultation agenda — ${company} · ${role}

Independent preparation with your coach. The exercise below is fictional.
${consultationFees}
Selected duration — ${consultationMinutes} minutes. Payment is collected at booking.
This agenda does not reserve a date.

## Bring to the session

- An internship posting and the date you checked it. [Employer careers page](${official})
- A résumé draft and a project you can explain, with personal or confidential information removed.

## Role fit

${plan.goal}
Which requirement from the posting does your work demonstrate?

## Project plan — ${project}

- [ ] ${plan.work}
- [ ] Assign an owner to each task and name anything blocking it.
- [ ] ${plan.check}

## Résumé

Worked example — ${bullet}

Write your own bullet using only results you can support. What did you personally do, how did you test it, and what changed?

## Portfolio

${plan.evidence}
Outline your problem, decision, result and evidence. Distinguish your contribution from the team’s work.

## Interview practice

${question}
Rehearse an answer using one decision, a tradeoff and a supporting artifact.

## Follow-up

- [ ] Save your revised résumé bullet and portfolio outline.
- [ ] Record your next task, its owner and the test that proves it is complete.
`;
}

function rolePage(i) {
 const [company, role, sector, official] = roles[i];
 const [project, bullet, question] = roleExamples[i];
 const plan = consultationPlans[i];
 const filename = (company+'-'+role).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-consultation-agenda.md';
 const content = 'data:text/markdown;charset=utf-8,'+encodeURIComponent(consultationAgenda(i));
 const actions = `<div class="consultation-actions">
   <a class="button" href="${content}" download="${filename}">Download consultation agenda</a>
   <a href="#intern">Explore other roles</a>
  </div>`;
 return consultationIntro(role, company+' · '+sector+' · Independent preparation', plan.goal, actions)+
  `<section class="consultation-roles">
   <h2>${project}</h2>
   <p>Fictional worked example for a consultation. Bring your own posting and evidence to the session. <a href="${official}">Official employer careers</a></p>
   <div class="grid">
    ${card('Project plan',plan.work+' '+plan.check)}
    ${card('Worked résumé bullet',bullet)}
    ${card('Portfolio case',plan.evidence)}
    ${card('Interview practice',question+' Use one decision, a tradeoff and an artifact to support your answer.')}
   </div>
  </section>`;
}
function coding() {
 return hero('Coding & Robotics','Filter by level. Every core project is designed to be completable without AI.','Project catalog')+
 `<div class="controls"><label>Search projects <input data-search type="search"></label><label> Level <select data-filter><option>All</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>${button('AI development track','#ai',true)} </div>
 <section class="featured"><strong>Project labs</strong><a href="#curriculum/coding">Courses &amp; kits →</a><a href="#pace">Set your pace →</a><a href="#terrain">3D rover test track →</a><a href="#project/7">Campus Pathfinder →</a><a href="#studio/route">Run a project →</a></section>
 <section class="create-band"><div><h2>Bring your own project</h2><p>Define your first release and schedule it around the time you have.</p></div>${button('Plan my project →','#pace/own')}</section><section class="grid" id="results">${tracks.map(([name,level,editor,artifact],i)=>card(name,artifact+' · '+editor,button('Preview brief','#project/'+i)+' '+button('Set my pace','#pace/'+i,true),level)).join('')}</section>`;
}
function projectPage(i) {
 const [name,level,editor,artifact,extension,url] = tracks[i];
 return hero(name,artifact+'. '+extension,level+' · '+editor)+
 `<section class="grid">${card('Set up',i===7?'Python 3 with no additional dependencies. Allow 4–6 hours for the guided project.':'Install or confirm access to '+editor+'.',button('Open editor website',url,true))}
 ${card('Acceptance criteria',i===7?'Find the fastest permitted route via a required stop. Explain the time penalty for a detour and distinguish a late arrival from an unreachable destination.':'Complete the base deliverable and retain evidence of a successful run. '+extension)}
 ${card('Optional AI assistance','Ask Codex to suggest a candidate test. Run it yourself and record what you changed and verified.',button('Open tools','#tools',true))}</section>
 ${i===6?`<section class="panel"><h2>Release handoff</h2><p>Deploy your compatible tracker build to Vercel and keep its preview URL with the GitHub commit and release checks.</p>${button('Open Vercel','https://vercel.com/',true)} <label>Vercel preview URL <input id="vercel-url" type="url" placeholder="https://your-project.vercel.app"></label> <button id="attach-vercel">Attach for this session</button> <span id="vercel-status" aria-live="polite"></span></section>`:''}
 ${i===7?`<section class="panel"><h2>Get the practice kit</h2><p>Download route-planner.py with the same map, route constraints and 13 self-checks. Compare the result with your browser experiment. Run with <code>python3 route-planner.py</code>.</p><div class="controls">${orderButton('coding','Try $29 demo checkout')} ${button('Replay workspace','#workspace/route',true)}</div></section>`:i===4?`<section class="panel"><h2>Get the rover kit</h2><p>Allow 4–6 hours. You’ll need a LEGO SPIKE hub, two motors, a color sensor, a test surface, and the SPIKE editor. The download contains <code>robot-kit.md</code> with setup, a starter block sequence, a trial sheet, and a worked retest.</p><p>Acceptance check: at least 9 out of 10 low-light deliveries finish within 30 seconds without help.</p><div class="controls">${orderButton('robot','Try $29 rover kit checkout')} ${button('View engineering workspace','#workspace/robot',true)}</div></section>`:'<p>Keep the experiment record with your project brief. A full starter kit for this project is in development.</p>'}`;
}
let closed = false;
let retested = false;
let roverDecision = false;
const evidenceLinks = {};
const verifiedEvidence = {};
function workspace(kind) {
 const robot = kind === 'robot';
 const status = robot ? (retested?'Retest recorded · 9/10 deliveries':'Review pending · calibration retest required') : (closed?'Library path closed · detour through Lab':'Library path open · route through Quad');
 return hero(robot?'Robot Delivery':'Campus Pathfinder','Replay the original decision, then change one constraint and compare the evidence.','Workspace')+
 `<section class="panel"><div class="alert" role="status">${status}</div><div class="controls"><button id="replay">${robot?(retested?'Reset retest':'Replay calibration retest'):(closed?'Reset replay':'Replay library closure')}</button><button id="export-asana" class="secondary">Export Asana tasks</button></div>
 <div class="grid">${card('Board',robot?'Student · Calibrate the sensor under low light. Repeat 10 deliveries on the same route and mark every result.':'Student · Verify the shortest route and rerun both closure and no-route checks.')}
 ${card('Timeline',robot?'Calibration → 10 low-light trials → reviewer approval.':(closed?'Closure → reroute → rerun checks → review on Day 4.':'Baseline checks → review on Day 3.'))}
 ${card('Risk and decision',robot?'Low light caused missed turns. Compare two thresholds under the same lighting.':(closed?'The Quad path is unavailable. Use Library → Lab → Union.':'Baseline is Library → Quad → Union.'))}
 ${card('Evidence and portfolio',robot?'Reviewer · Check all 10 trial results and the demo video. Approve the claim only if 9 of 10 runs finish within 30 seconds without help.':'Attach the before-and-after route and passing test log before claiming closure handling.',button('Tools and handoffs','#tools',true))}</div></section>
 <section class="panel"><h2>Review tools</h2>
 <label>Public GitHub URL · only public links are checked with GitHub <input id="evidence-url" type="url" placeholder="https://github.com/…"></label>
 <div class="controls"><button id="check-evidence">Check public GitHub evidence</button><button id="attach-evidence" class="secondary">Attach link manually</button></div><p id="evidence-status" aria-live="polite"></p>
 ${robot?`<section class="panel"><h2>Record a demo review</h2><p>Replay the retest, attach evidence, and confirm you reviewed all ten outcomes and the demo video. The approval threshold is 9/10 successful deliveries.</p>
 <label><input type="checkbox" id="review-confirm" ${roverDecision?'checked':''}> I reviewed the trial log and video</label>
 <div class="controls"><button id="record-review">Record demo approval</button></div>
 <p id="review-status" role="status">${roverDecision?'Demo approval recorded for the fictional rover trial.':'Awaiting review'}</p></section>`:''}
 <p><button id="copy-prompt" class="secondary">Copy test record</button> <span id="prompt-status" role="status"></span></p>
 <textarea id="prompt-text" readonly aria-label="Test record" rows="3" style="width:100%">${robot?'Case · Low light on approach':'Case · Closed path and unreachable destination'}\nExpected result · \nObservation · \nNext test · </textarea>
 </section>`;
}
function toolsPage() {
 return '<div id="pt-main"></div>'+
 `<div class="create-band"><a href="#future">Run a launch →</a><a href="#prompts">Practice a decision →</a><a href="#pace/own">Plan a project →</a><a href="#portfolio/edit">Write a case study →</a></div>`+
 `
 <section class="panel"><h2>More simulations</h2><p>Walk through a change request, check the test evidence, or compare scheduling rules.</p><div class="controls"><a class="button" href="#terrain">Test a rover</a><a class="button secondary" href="#studio/route">Manage Pathfinder</a><a class="button secondary" href="#studio/robot">Manage a rover</a><a class="button secondary" href="research.html">Review the studies</a></div></section>
 <section class="grid pt-integrations">${toolList.map(([name,copy,url])=>card(name,copy,button('Open '+name,url,true),name==='GitHub'?'Live public lookup':name==='Asana'?'Project CSV handoff':name==='Codex'?'Test notes':'Preview link')).join('')}</section>
 <details class="panel pt-samples"><summary>Practice with a sample task list</summary><p>Download the example CSV. After import, assign the student and reviewer in Asana, and link the review task to its prerequisite. Add your GitHub commit or pull request URL to the evidence field.</p><a class="button" href="${taskExport}" download="tasks.csv">Download sample task CSV</a></details>
 `;
}
const menuToggle = document.querySelector('#menu-toggle');
const topNav = menuToggle.closest('nav');
const tray=topNav.querySelector('.nav-more');
const trayToggle=tray.querySelector('button');
function trayState(open){
  trayToggle.setAttribute('aria-expanded',String(open));
  tray.classList.toggle('reveal',open);
}
trayToggle.onclick=()=>trayState(!tray.classList.contains('reveal'));
document.addEventListener('click',event=>{if(!tray.contains(event.target))trayState(false)});
topNav.addEventListener('focusout',event=>{if(!tray.contains(event.relatedTarget))trayState(false)});
topNav.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 if(tray.classList.contains('reveal')){trayState(false);trayToggle.focus()}
 else if(topNav.classList.contains('expanded')){topNav.classList.remove('expanded');menuToggle.setAttribute('aria-expanded','false');menuToggle.focus()}
});
menuToggle.onclick = () => {
 const expanded = topNav.classList.toggle('expanded');
 menuToggle.setAttribute('aria-expanded',String(expanded));
};
topNav.addEventListener('click',event=>{
 if(event.target.closest('a')){
  trayState(false);
  topNav.classList.remove('expanded');
  menuToggle.setAttribute('aria-expanded','false');
 }
});
function render() {
 programsLive.unmount();
 quickFilm.unmount();frontPage.unmount();
 trayState(false);
 const currentDialog=document.querySelector('#product-detail[open]');
 if(currentDialog)currentDialog.close();
 const [page,id,variant] = apertureRoutes.route().split('/');
 if(page==='home' && document.getElementById('pl-current') && !new URLSearchParams(location.search).has('stage')){
   if(app.childNodes.length)app.replaceChildren();
   apertureRoutes.refresh();
   return;
 }
 const pages = {home:landing,'internship-lab':()=>practiceDesk.page(false),'college-lab':()=>practiceDesk.page(true),'python-lab':skylineLab.markup,'deep-sea':deepSeaLab.markup,'free-kit':programsLive.freeKit,pricing:apertureCatalog.page,purchases:purchaseList.page,terrain:terrainPage,camps:campPage,college:collegePage,directory,intern:internships,coding,tools:toolsPage,
  ai:()=>hero('AI Development Track','Prototype an AI feature, build a held-out evaluation set, compare errors, and document changes after review.','Separate track'),
  coaching:()=>hero('One-to-one coaching','Bring a project, decision or interview question. Work with your coach on a plan you can use after the session.','Aperture School of Technology')+button('Compare session lengths','#intern')+' '+button('Choose a time','book.html',true)};
 if (page==='studio') {app.innerHTML=studioPage(id); setupStudio(id);}
 else if (page==='pathways'||page==='kits'){courseCatalog.mount(app,{page,id,variant});}
 else if (page==='subjects'||page==='curriculum') {schoolHelp.mount(app,page,id,variant);}
 else if (page==='portfolio') {studentPortfolio.mount(app,id);}
 else if(page==='play'){discovery.play(app);}
 else if(page==='technology'){discovery.learn(app,id);}
 else if(page==='basketball'){basketballRoom.mount(app,id);}
 else if (page==='instruction'){aperturePartners.programs(app,id);}
 else if (page==='partnerships'){aperturePartners.mount(app);}
 else if (page==='enterprise') {enterpriseDesk.mount(app);}
 else if (page==='essentials') {supplyShop.mount(app,id);}
 else if (page==='future') {futureWork.mount(app);}
 else if (page==='prompts') {decisionLab.mount(app);}
 else if (page==='delivery') {deliveryLab.mount(app,id);}
 else if (page==='pace') {projectPace.mount(app,id,variant);}
 else if (['projects','review','share'].includes(page)) {app.innerHTML=community(page); setupCommunity(page);}
 else if (page==='role' && /^\d+$/.test(id) && roles[id]) app.innerHTML = rolePage(Number(id));
 else if (page==='project' && /^\d+$/.test(id) && tracks[id]) app.innerHTML = projectPage(Number(id));
 else if (page==='workspace' && ['route','robot'].includes(id)) app.innerHTML = workspace(id);
 else if(page==='home' && app.hasAttribute('data-first-paint') && app.querySelector('#engineering-lab')){
  // Reuse the static first screen once. All subsequent route visits render fresh content.
  app.querySelector(':scope > noscript')?.remove();
 }
 else app.innerHTML = Object.hasOwn(pages,page)?pages[page]():landing();
 app.removeAttribute('data-first-paint');
 if(page==='home')storefront.syncEditor();
 if(page==='project'&&(id==='4'||id==='7')){
   const path=id==='4'?'robot':'route';
   app.querySelector('.hero').insertAdjacentHTML('beforeend','<a class="button" href="#studio/'+path+'">Run the full project →</a>');
 }
 if(page==='project' && app.querySelector('.hero') && tracks[id]) app.querySelector('.hero').insertAdjacentHTML('beforeend',' '+button('Set my pace →','#pace/'+Number(id),true));
 apertureCatalog.setup();
 frontPage.mount();
 if(page==='terrain') mountTerrain();
 if(page==='purchases')purchaseList.setup();
 if(page==='tools')projectDesk.mount(app.querySelector('#pt-main'));
 if(page==='project'&&id==='4') app.querySelector('.hero').insertAdjacentHTML('beforeend',' <a class="button secondary" href="#terrain">Try the 3D rover lab</a>');
 if(page==='camps') setupCamps();
 if(page==='intern' || page==='role') setupConsultation(Number(id));

 decorateOrganizations();
 mountStories(page,id,app);
 mountCampus();
 mountChallenges();
 mountPathfinder({libraryClosed:closed});
 projectLab.mount(page,id,app);
 enterpriseDesk.connect(page,app);
 supplyShop.connect(page,app);
 programFinder.connect(app);
 programsLive.connect(page,id,app);
 if(typeof engineeringShow!=='undefined')engineeringShow.mount(page,app);
 window.apertureStudy?.sync(page,id);
 const showreel={enterprise:'team',portfolio:'portfolio',college:'industry',intern:'sessions',coaching:'sessions',role:'sessions',coding:'code',pace:'plan',studio:'method',terrain:'robotcamp',tools:'team',future:'team',prompts:'team',delivery:'method',ai:'code',projects:'method',project:quickFilm.coding[Number(id)]||'code'};
 if(!['intern','college'].includes(page)&&Object.hasOwn(showreel,page)&&!app.querySelector('[data-reel]')&&!(page==='portfolio'&&id==='edit')){
   const heading=app.querySelector('h1');
   if(heading)heading.insertAdjacentHTML('afterend','<div class="route-preview">'+quickFilm.tile(showreel[page])+'</div>');
 }
 if(page==='home'){
   app.querySelector('[data-ap-lead]')?.remove();
   const area=document.createElement('div');
   area.dataset.apLead='';
   app.prepend(area);
   window.apertureLeadership.mount(area);
 }else window.leadershipContext?.(page,app);
 apertureRoutes.refresh();

 document.querySelectorAll('header nav a').forEach(link=>{
  if(link.hash==='#'+page)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 });
 const checklist = [...document.querySelectorAll('[data-milestone]')];
 const checklistStatus = document.querySelector('#milestone-status');
 if (checklist.length) {
  const update = () => {
   checklistStatus.textContent = checklist.filter(item=>item.checked).length+' of '+checklist.length+' complete';
  };
  for (const item of checklist) {
   const key = 'buildfolio:milestone:'+item.dataset.milestone;
   try {item.checked = sessionStorage.getItem(key)==='true';} catch {}
   item.onchange = () => {
    update();
    try {sessionStorage.setItem(key,String(item.checked));}
    catch {checklistStatus.textContent += ' · Browser storage unavailable.';}
   };
  }
  update();
 }
 const replay = document.querySelector('#replay');
 if (replay) replay.onclick = () => {
  if (id==='robot') {retested = !retested; roverDecision = false;}
  else closed = !closed;
  render();
  document.querySelector('#replay').focus();
 };
 const exportAsana = document.querySelector('#export-asana');
 if (exportAsana) exportAsana.onclick = () => {
  const csv = createAsanaHandoff(id, id==='robot'?retested:closed);
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = id+'-asana-tasks.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
 };
 const review = document.querySelector('#record-review');
 const reviewStatus = document.querySelector('#review-status');
 const resetReview = () => {
  if (!review) return;
  roverDecision = false;
  document.querySelector('#review-confirm').checked = false;
  reviewStatus.textContent = 'Awaiting review';
 };
 if (review) review.onclick = () => {
  if (!retested || !evidenceLinks.robot || !document.querySelector('#review-confirm').checked) {
   roverDecision = false;
   reviewStatus.textContent = 'Replay the retest, attach evidence, and confirm your review before recording approval.';
   return;
  }
  roverDecision = true;
  reviewStatus.textContent = 'Demo approval recorded for the fictional rover trial.';
 };
 const attach = document.querySelector('#attach-evidence');
 if (attach) {
  const input = document.querySelector('#evidence-url');
  const status = document.querySelector('#evidence-status');
  const check = document.querySelector('#check-evidence');
  const showEvidence = (href, verified) => {
   const link = document.createElement('a');
   link.href = href;
   link.textContent = 'Open attached evidence';
   status.replaceChildren(verified ? verified.state+' · '+verified.title+' · Checked '+new Date(verified.checkedAt).toLocaleString()+' · ' : 'Manually attached · ', link);
  };
  if (evidenceLinks[id]) {
   input.value = evidenceLinks[id];
   showEvidence(evidenceLinks[id], verifiedEvidence[id]);
  }
  // A late public lookup must never attach evidence for a different input.
  let lookup=0;
  const clearEvidence = () => {
   if (evidenceLinks[id]) resetReview();
   delete evidenceLinks[id];
   delete verifiedEvidence[id];
  };
  input.oninput = () => {
   lookup++;
   check.disabled = attach.disabled = false;
   clearEvidence();
   status.textContent = input.value ? 'Check this link or attach it manually.' : '';
  };
  check.onclick = async () => {
   const attempt=++lookup;
   clearEvidence();
   let target;
   try {target = githubEvidence.endpoint(input.value);}
   catch (error) {
    status.textContent = error instanceof TypeError ? 'Enter a full GitHub pull request or commit URL.' : error.message;
    return;
   }
   status.textContent = 'Checking public GitHub evidence…';
   check.disabled = attach.disabled = true;
   try {
    const result = await githubEvidence.read(target);
    if (!status.isConnected || lookup !== attempt) return;
    if (evidenceLinks[id] !== target.link) resetReview();
    evidenceLinks[id] = target.link;
    input.value = target.link;
    result.checkedAt = Date.now();
    verifiedEvidence[id] = result;
    showEvidence(target.link, result);
   } catch (error) {
    if (!status.isConnected || lookup !== attempt) return;
    status.textContent = error instanceof TypeError || error.name === 'TimeoutError'
     ? 'Could not reach GitHub. You can attach the link manually.' : error.message;
   } finally {if (lookup === attempt) check.disabled = attach.disabled = false;}
  };
  attach.onclick = () => {
   try {
    const url = new URL(input.value);
    if (url.origin !== 'https://github.com' || url.username || url.password || !/^\/[^/]+\/[^/]+/.test(url.pathname)) throw new Error();
    if (evidenceLinks[id] !== url.href) resetReview();
    evidenceLinks[id] = url.href;
    delete verifiedEvidence[id];
    showEvidence(url.href);
   } catch {
    status.textContent = 'Enter an HTTPS github.com repository, commit or pull request link.';
   }
  };
  document.querySelector('#copy-prompt').onclick = async () => {
   const prompt = document.querySelector('#prompt-text');
   const caption = document.querySelector('#prompt-status');
   prompt.select();
   try {
    await navigator.clipboard.writeText(prompt.value);
    caption.textContent = 'Test record copied. Nothing was sent.';
   } catch {
    caption.textContent = 'Test record selected. Use your keyboard to copy it.';
   }
  };
 }
 const attachVercel = document.querySelector('#attach-vercel');
 if (attachVercel) {
  const field = document.querySelector('#vercel-url');
  const status = document.querySelector('#vercel-status');
  field.value = evidenceLinks.vercel || '';
  field.oninput = () => {
   delete evidenceLinks.vercel;
   status.textContent = '';
  };
  attachVercel.onclick = () => {
   try {
    const url = new URL(field.value);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.vercel.app') || url.username || url.password || url.port) throw new Error();
    evidenceLinks.vercel = url.href;
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = 'Open attached preview';
    status.replaceChildren('Manually attached. Deployment status has not been checked. ', link);
   } catch {
    status.textContent = 'Enter an HTTPS vercel.app preview URL.';
   }
  };
  if (field.value) attachVercel.click();
 }
 const search = document.querySelector('[data-search]');
 const filter = document.querySelector('[data-filter]');
 if (search) {
  const results = document.querySelector('#results');
  const cards = Array.from(results.children);
  const empty = document.createElement('p');
  empty.role = 'status';
  empty.textContent = 'No matches. Try a different search or filter.';
  empty.hidden = true;
  results.after(empty);
  const update = () => {
   const term = search.value.trim().toLowerCase();
   for (const item of cards) {
    const text = item.textContent.toLowerCase();
    item.hidden = !text.includes(term) || !!(filter && filter.value!=='All' && item.querySelector('.label')?.textContent!==filter.value);
   }
   empty.hidden = cards.some(item=>!item.hidden);
   const counter=app.querySelector('#lab-count');
   if(counter){const n=cards.filter(item=>!item.hidden).length;counter.textContent=n+(n===1?' project':' projects')}
  };
  search.oninput = update;
  if (filter) filter.onchange = update;
 }
}
app.addEventListener('click', event => {
 const button = event.target.closest('[data-order]');
 if (!button) return;
 const key = button.dataset.order;
 if (!Object.hasOwn(orders,key)) return;
 purchaseList.showOrder([key]);
});
let lastView;
function viewRoute(first=false){
 if(!first && lastView===location.href)return;
 const reset=!first&&apertureRoutes.route().split('/')[0]!=='pricing';
 if(reset)window.scrollTo(0,0);
 render();
 lastView=location.href;
 if(reset&&!document.querySelector('dialog[open]'))app.focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>viewRoute());
if(apertureRoutes.clean)window.addEventListener('popstate',()=>viewRoute());
viewRoute(true);

;
// Use the same links at both widths so active state and bag counts never diverge.
(()=>{
  const nav=document.querySelector('header nav'), drawer=nav.querySelector('#nav-links');
  const toggle=nav.querySelector('#menu-toggle');
  const media=matchMedia('(max-width:1080px)');
  const labels=[
    ['Business projects',['tools','enterprise','future','delivery','prompts','pace/own','partnerships']],
    ['School subjects',['subjects','curriculum','instruction']],
    ['Coding and robotics',['coding','camps','terrain','projects','basketball','/robotics','/wonders']],
    ['Coaching and portfolios',['intern','portfolio','college','pathways']],
    ['Tools and resources',['essentials','purchases','directory','launch']]
  ];
  const moved=[];
  const book=nav.querySelector('.nav-book');
  const price=nav.querySelector('.nav-pricing');
  const mobilePanel=document.createElement('div');
  mobilePanel.className='mobile-sections';
  drawer.append(mobilePanel);
  const close=()=>{
    nav.classList.remove('expanded');
    toggle.setAttribute('aria-expanded','false');
    mobilePanel.querySelectorAll('details').forEach(d=>d.open=false);
  };
  function move(el,dest) {
    if(!el)return;
    const place=document.createComment('desktop link');
    el.replaceWith(place);
    moved.push([place,el]);
    dest.append(el);
  }
  function resize(){
    close();
    for(const [place,el] of moved)place.replaceWith(el);
    moved.length=0;
    mobilePanel.replaceChildren();
    if(!media.matches)return;
    // The booking link stays next to the menu in tab order.
    const place=document.createComment('booking link');
    book.replaceWith(place);
    moved.push([place,book]);
    toggle.before(book);
    for(const target of ['/school','/guides','/opportunities','/sports','/studio','#play','/build','#technology','#kits'])move(nav.querySelector('a[href="'+target+'"]'),mobilePanel);
    move(price,mobilePanel);
    for(const [label,items] of labels){
      const group=document.createElement('details'), trigger=document.createElement('summary');
      trigger.textContent=label;
      group.append(trigger);
      group.addEventListener('toggle',()=>{
        if(group.open)for(const sibling of mobilePanel.querySelectorAll('details[open]')){
          if(group!==sibling)sibling.open=false;
        }
      });
      for(const id of items)move(nav.querySelector('a[href="'+(id.startsWith('/')?'':'#')+id+'"]'),group);
      mobilePanel.append(group);
    }
    move(nav.querySelector('a[href="/contact"],a[href="contact.html"]'),mobilePanel);
  }
  media.addEventListener('change',resize);
  resize();
  nav.addEventListener('click',e=>{
    if(e.target.closest('a')||toggle.getAttribute('aria-expanded')==='false')close();
  });
  nav.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&media.matches)close();
  });
  document.addEventListener('click',e=>{if(!nav.contains(e.target))close()});
  nav.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!nav.contains(e.relatedTarget))close();
  });
  document.querySelector('.skip-main').onclick=e=>{
    e.preventDefault();
    close();
    const main=document.getElementById('app');
    main.focus({preventScroll:true});
    main.scrollIntoView({block:'start'});
  };
  // Keep one path for all real requests. Do not share personal data or URL parameters.
  if(location.hostname.endsWith('.aperture-technology-group.pages.dev')){
    const banner=document.createElement('div');
    banner.className='preview-note';
    banner.innerHTML='Site preview · <a href="https://aperture-technology-group.pages.dev/">Open the live website →</a>';
    document.querySelector('header').before(banner);
  }
})();

