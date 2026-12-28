
var  downloadFiles = {
  "college-kit.md": "# Application Portfolio Kit\n\nSave a private copy of this Markdown file. Edit it in a text editor, duplicate the blank rows as needed and replace the examples with your own work. Keep names, contact details and confidential materials out of any copy you share for review.\n\n## Fictional essay revision\n\n**Draft 1**\n\nRobotics taught me perseverance and teamwork.\n\n**Feedback**\n\nDescribe a failed trial and specify what you did.\n\n**Draft 2**\n\nOur rover missed the second turn in six trials. I covered its sensor with cardboard to test whether glare was the cause. My teammate logged the runs, and we changed the calibration together.\n\n**What changed**\n\nThe second draft separates the writer\u2019s experiment from the teammate\u2019s logging. It treats glare as a hypothesis. To say glare caused the missed turns, the writer would need a comparison that held calibration and other conditions steady. This fictional essay has its own trial record, separate from the rover kit simulation.\n\n### Try a revision\n\nChoose one sentence that makes a broad claim. Ask a reader what they would need to see to believe it. Replace the claim with a moment you remember, an action you took and a detail you can verify.\n\n- My original sentence \u2014 _____\n- What my reader asked \u2014 _____\n- One detail I can verify \u2014 _____\n- My revised passage \u2014 _____\n- What another person contributed \u2014 _____\n\n## Revision log\n\nAdd a row whenever feedback changes a draft. Keep the earlier wording so your reviewer can compare versions.\n\n| Draft | Reader feedback | Change I made | Evidence or location | Next check |\n| --- | --- | --- | --- | --- |\n| Example 1 \u2192 2 | Show a failed trial | Added the second turn and the cardboard test | Practice notebook, entry 3 | Check who recorded the trials |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Application calendar\n\nStart from each program\u2019s official admissions page. Record its deadline, time zone and the date you checked it. Track your own earlier milestones separately. The practice schedule below uses relative dates only.\n\n| School and program | Official URL | Checked on | Published deadline and time zone | Status |\n| --- | --- | --- | --- | --- |\n| _____ | _____ | _____ | _____ | _____ |\n\n| Milestone | Owner | Depends on | Target | Completion evidence |\n| --- | --- | --- | --- | --- |\n| Example recommendation request | Student | Program requirements checked | Four weeks before the deadline | Request acknowledged |\n| Example first draft review | Student and reader | First draft saved | Two weeks before the deadline | Feedback in revision log |\n| Example final deadline check | Student | Official program page located | Before submission | Date and time zone reconfirmed |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Activities inventory\n\nUse one row per activity. Separate what you did from what your team accomplished. Use dates and time commitments you can support.\n\n| Activity | Dates and time | My role | My action | Team outcome | Supporting artifact |\n| --- | --- | --- | --- | --- | --- |\n| Example robotics team | Four spring sessions | Sensor tester | Tried a cardboard shade | Team changed calibration after repeated misses | Practice notebook, entry 3 |\n| _____ | _____ | _____ | _____ | _____ | _____ |\n\n## Recommendation checklist\n\n- [ ] Check how many recommendations the program accepts and who may write them.\n- [ ] Ask the recommender and confirm the deadline, time zone and submission method.\n- [ ] Offer a short activity summary and one example of work they observed.\n- [ ] Confirm that the invitation arrived. Record the portal status without copying a confidential letter.\n\nRequest date _____ \u00b7 Reminder date _____ \u00b7 Submission status _____\n\n## Portfolio evidence worksheet\n\nUse one row for each claim a reviewer might question. Choose a specific page, trial or timestamp. Check that the reader can access the artifact without seeing anyone else\u2019s personal information.\n\n| Claim | Artifact and location | What a reviewer can verify | Limit of the evidence | Next action |\n| --- | --- | --- | --- | --- |\n| Example \u2014 I tested a shade over the sensor | Practice notebook, entry 3, sketch B | The sketch records the shade and sensor position | Calibration also changed, so the effect of glare is uncertain | Plan two runs with calibration held constant |\n| _____ | _____ | _____ | _____ | _____ |\n\n## Ready for review\n\n- [ ] Both drafts and one revision-log entry show how feedback changed my writing.\n- [ ] The calendar identifies an official source, a checked deadline, an owner and a next action.\n- [ ] My activity entry distinguishes my contribution from the team result.\n- [ ] I recorded the recommendation requirements and the next step.\n- [ ] A reader can find the evidence for one claim and explain what remains uncertain.\n\nIf a box is open, record the missing evidence and the next action before calling the packet complete. This is a writing and organization exercise. Each program sets its own application requirements.\n",
  "route-planner.py": "\"\"\"Campus Pathfinder, a standalone routing exercise for Python 3.9+.\n\nRun \"python3 route-planner.py\" to check the examples and see the default route.\nTry \"python3 route-planner.py --via Garden --budget 8 --close Library:Quad\"\nor \"python3 route-planner.py --step-free --to Dorms\". Use --help for options.\nAll travel times and accessibility information describe a fictional campus.\n\"\"\"\nimport argparse\nfrom heapq import heappop, heappush\n\n# Two-way paths: endpoint, endpoint, minutes, includes stairs.\nPATHS = (\n    (\"Library\", \"Quad\", 2, True),\n    (\"Library\", \"Lab\", 4, False),\n    (\"Quad\", \"Lab\", 2, False),\n    (\"Quad\", \"Union\", 2, False),\n    (\"Lab\", \"Union\", 3, False),\n    (\"Quad\", \"Garden\", 3, False),\n    (\"Garden\", \"Gate\", 2, False),\n    (\"Gate\", \"Union\", 3, False),\n    (\"Lab\", \"Studio\", 2, False),\n    (\"Studio\", \"Dorms\", 3, False),\n    (\"Union\", \"Dorms\", 2, True),\n    (\"Gate\", \"Dorms\", 4, False),\n    (\"Garden\", \"Union\", 4, False),\n    (\"Studio\", \"Union\", 3, False),\n)\nGRAPH = {}\nfor left, right, minutes, stairs in PATHS:\n    GRAPH.setdefault(left, {})[right] = (minutes, stairs)\n    GRAPH.setdefault(right, {})[left] = (minutes, stairs)\n\n\ndef shortest_route(start, destination, closed=(), *, step_free=False, via=None):\n    \"\"\"Return (minutes, path) or None. Prefer fewer hops, then alphabetical order.\n\n    The state is (location, required_stop_visited). The same location can be\n    useful again after collecting the stop, for example on an out-and-back trip.\n    \"\"\"\n    for node in (start, destination) + (() if via is None else (via,)):\n        if node not in GRAPH:\n            raise ValueError(f\"Unknown location: {node}\")\n\n    blocked = set()\n    for a, b in closed:\n        if b not in GRAPH.get(a, {}):\n            raise ValueError(f\"Unknown path: {a} to {b}\")\n        blocked.add(frozenset((a, b)))\n\n    queue = [(0, 0, (start,), via is None or start == via)]\n    visited = set()\n    while queue:\n        duration, hops, route, stopped = heappop(queue)\n        node = route[-1]\n        state = (node, stopped)\n        if state in visited:\n            continue\n        visited.add(state)\n        if node == destination and stopped:\n            return duration, route\n        for neighbor, (cost, stairs) in GRAPH[node].items():\n            if (step_free and stairs) or frozenset((node, neighbor)) in blocked:\n                continue\n            next_stopped = stopped or neighbor == via\n            if (neighbor, next_stopped) not in visited:\n                heappush(queue, (duration + cost, hops + 1, (*route, neighbor), next_stopped))\n    return None\n\n\ndef budget_note(duration, budget):\n    \"\"\"Keep the fastest feasible route visible even when it exceeds the budget.\"\"\"\n    difference = budget - duration\n    if difference == 0:\n        return \"Exactly on budget\"\n    if difference < 0:\n        return f\"{-difference} min over budget\"\n    return f\"{difference} min to spare\"\n\n\ndef run_checks():\n    \"\"\"Check closures, accessibility, stops, ties, round trips and budget boundaries.\"\"\"\n    def plan(**options):\n        return shortest_route(\"Library\", \"Union\", **options)\n\n    detour = (7, (\"Library\", \"Lab\", \"Union\"))\n    assert plan() == (4, (\"Library\", \"Quad\", \"Union\"))\n    assert plan(closed=[(\"Quad\", \"Library\")]) == detour\n    assert plan(step_free=True) == detour\n    assert plan(closed=[(\"Library\", \"Lab\"), (\"Library\", \"Quad\")]) is None\n    assert plan(closed=[(\"Library\", \"Lab\")], step_free=True) is None\n    assert plan(via=\"Garden\") == (9, (\"Library\", \"Quad\", \"Garden\", \"Union\"))\n    assert plan(via=\"Library\") == plan(via=\"Union\") == plan()\n    assert shortest_route(\"Library\", \"Gate\") == (7, (\"Library\", \"Quad\", \"Garden\", \"Gate\"))\n    assert shortest_route(\"Lab\", \"Lab\") == (0, (\"Lab\",))\n    assert shortest_route(\"Lab\", \"Lab\", via=\"Quad\") == (4, (\"Lab\", \"Quad\", \"Lab\"))\n    assert budget_note(9, 8) == \"1 min over budget\"\n    assert budget_note(4, 4) == \"Exactly on budget\"\n    assert budget_note(7, 8) == \"1 min to spare\"\n\n\ndef parse_path(value):\n    a, _, b = value.partition(\":\")\n    if b not in GRAPH.get(a, {}):\n        raise argparse.ArgumentTypeError(\"Use two connected locations, e.g. Library:Quad\")\n    return a, b\n\n\ndef main():\n    parser = argparse.ArgumentParser(description=\"Find a route across a fictional campus.\")\n    parser.add_argument(\"--from\", dest=\"start\", choices=GRAPH, default=\"Library\")\n    parser.add_argument(\"--to\", choices=GRAPH, default=\"Union\")\n    parser.add_argument(\"--via\", choices=GRAPH, help=\"Required stop, with no dwell time.\")\n    parser.add_argument(\"--step-free\", action=\"store_true\", help=\"Exclude all stairs.\")\n    parser.add_argument(\"--close\", type=parse_path, action=\"append\", default=[],\n                        metavar=\"A:B\", help=\"Close a two-way path. Repeat to close more.\")\n    parser.add_argument(\"--budget\", type=int, default=8, help=\"Minutes available to walk.\")\n    parser.add_argument(\"--check\", action=\"store_true\", help=\"Only run the built-in checks.\")\n    options = parser.parse_args()\n    if options.budget < 0:\n        parser.error(\"Budget must be zero or greater.\")\n    if __debug__:\n        run_checks()\n        print(\"All 13 checks passed.\")\n    elif options.check:\n        parser.error(\"Run without Python's -O flag to enable assertions.\")\n    if options.check:\n        return\n\n    result = shortest_route(options.start, options.to, options.close,\n                            step_free=options.step_free, via=options.via)\n    if result is None:\n        print(\"No route. Reopen a path or change the trip.\")\n        return\n\n    minutes, route = result\n    print(\" → \".join(route))\n    print(f\"{minutes} min · {budget_note(minutes, options.budget)}\")\n    baseline, _ = shortest_route(options.start, options.to)\n    print(f\"Extra walking time versus the unrestricted route: {minutes - baseline} min\")\n\n\nif __name__ == \"__main__\":\n    main()\n",
  "tasks.csv": "Name,Description\nRecord baseline route,Student records Library to Quad to Union with total travel time in minutes.\nImplement closure handling,Student removes closed edges from traversal and documents the detour.\nRun acceptance checks,Student runs baseline closure and unreachable checks and saves output.\nReview portfolio evidence,Reviewer waits for acceptance checks then verifies screenshot and test log.\n",
  "robot-kit.md": "# Robot Delivery Kit\n\nBuild a rover that follows a marked course and stops in a finish box. Compare two sensor settings under the same low light. Allow 4–6 hours.\n\n**Pass criterion.** At least nine of ten unassisted runs must stay on course, reach the finish box within 30 seconds, and stop inside it. A missed turn, manual correction, or timeout counts as a failure.\n\n## Setup and prerequisites\n\nUse a LEGO SPIKE Prime hub, two drive motors, a color sensor, a laptop with the SPIKE editor, a dark taped line, a contrasting floor and a colored finish marker. You should be able to connect the hub and run a word-block program. This guide gives a block sequence to build in the editor.\n\n1. Connect the left motor to A, right motor to B and color sensor to C, or substitute your own ports. Mount the sensor just above the floor, near the edge of the line.\n2. Mark a start position, two turns, a finish box and a colored marker inside the box. Verify that the sensor recognizes the finish color under test lighting.\n3. Run a short straight drive. Confirm motor directions, then check that the two steering commands below move the sensor toward opposite sides of the line.\n4. Record ten reflected-light readings on the line and ten on the floor. Estimate a threshold halfway between the two means. Repeat the measurements in low light. If readings overlap, check for glare, shadows or inconsistent sensor height.\n\n## Starter block sequence\n\nCreate a numeric variable named threshold. Start with the setting from normal lighting. Use the same motor speeds and steering direction for both designs.\n\n1. When the program starts, reset the timer.\n2. Repeat until the sensor detects the finish color or the timer reaches 30 seconds.\n3. Inside the loop, read reflected light from C. Below the threshold, run the left motor at 20% and the right at 8%. Otherwise, run the left at 8% and the right at 20%. Reverse the two steering actions if the sensor follows the opposite edge.\n4. Stop both motors immediately after the loop. Record the timer value, whether the marker was reached, and the final position.\n5. Keep every attempt in the log. A finish after a manual correction is still a failure.\n\n## Simulator and worked comparison\n\nThese ten **fictional inputs** match the Aperture simulation. They describe a simplified light classifier, not real hardware measurements. The model predicts a pass if the line reading is below the threshold, the floor reading is at least the threshold and the illustrated travel time is at most 30 seconds. For a missed turn, the simulator hides the time because there was no completed delivery.\n\n| Trial | Line | Floor | Model travel time (s) | A at 25 | B at 40 |\n| --- | --- | --- | --- | --- | --- |\n| 1 | 17 | 55 | 22 | Pass | Pass |\n| 2 | 19 | 47 | 23 | Pass | Pass |\n| 3 | 29 | 50 | 26 | Missed turn | Pass |\n| 4 | 15 | 46 | 21 | Pass | Pass |\n| 5 | 33 | 56 | 28 | Missed turn | Pass |\n| 6 | 21 | 49 | 24 | Pass | Pass |\n| 7 | 42 | 38 | 27 | Missed turn | Missed turn |\n| 8 | 18 | 45 | 25 | Pass | Pass |\n| 9 | 27 | 50 | 29 | Missed turn | Pass |\n| 10 | 20 | 46 | 24 | Pass | Pass |\n\nThe baseline passes 6/10 and the recalibrated setting passes 9/10. Threshold 40 recovers trials 3, 5 and 9. Trial 7 still fails because 42 is higher than 38. No single threshold can put that line below the cutoff and that floor at or above it. Raising the threshold to 48 also misclassifies floors in trials 2, 4, 8 and 10.\n\nIn the project simulation, export both settings as CSV files. Compare the failed trial numbers and explain why a higher threshold can introduce new errors. Label both files as simulations in your portfolio.\n\n## Your physical test\n\nUse your measured thresholds for A and B. Hold the route, start position, motor speeds, lighting and time limit fixed. Alternate which setting runs first to reduce order effects. Record every trial, including the failures. For a missed turn, record the location and elapsed time.\n\nA threshold _____ · B threshold _____ · Lighting _____ · Course revision _____\n\n| Trial | A seconds / result | B seconds / result | Failure location, observation or video timestamp |\n| --- | --- | --- | --- |\n| 1 | | | |\n| 2 | | | |\n| 3 | | | |\n| 4 | | | |\n| 5 | | | |\n| 6 | | | |\n| 7 | | | |\n| 8 | | | |\n| 9 | | | |\n| 10 | | | |\n\n## Review and portfolio\n\nThe student owns calibration and the retest. Submit your editable SPIKE project, a course photo, both settings, all twenty observed outcomes and a demo video. The reviewer checks the evidence against the pass criterion. Keep simulation results separate from observed results. If the target is missed, identify a likely cause, propose one change and repeat the series in a fresh log.\n\nUse your actual results to complete the claim. “I changed _____ while keeping _____ fixed. Successful deliveries changed from ___/10 to ___/10. The remaining failures occurred at _____. I would test _____ next.”\n",
  "robot-tasks.csv": "Name,Description\nCalibrate sensor,Student measures reflectance in low light.\nRetest ten deliveries,Student records each outcome.\nReview evidence,Reviewer checks trial log and video after retest.\n"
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
    ["camps","camps","Winter coding camps","Choose among 35 projects from $149. Three sessions on Google Meet, two-hour blocks from 7 AM to 7 PM Pacific, through January 14, 2027. Request a spot. We confirm dates by email before payment. Two siblings from $288.","camps"],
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
  const route=()=>location.hash.slice(1)||(clean&&byPath.get(location.pathname.replace(/\/+$/,'')||'/'))||'home';
  const base='https://aperture-technology-group.pages.dev/';
  function refresh() {
    if(!clean)return;
    const key=route(), exact=byRoute.get(key);
    const parent=key.startsWith('technology/')?'technology':key.startsWith('basketball/')?'basketball':key.startsWith('instruction/')?'programs':key.startsWith('subjects/')?'school-help':key.startsWith('curriculum/')?'curriculum':key.startsWith('kits/')?'kits':key.startsWith('pathways/')?'pathways':key.startsWith('prompts/')?'project-prompts':'';
    const pathname=exact?'/'+exact[1]:'/'+parent+'#'+key;
    if(location.pathname+location.hash!==pathname)history.replaceState(history.state,'',pathname+location.search);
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
var  downloadUrl = file => URL.createObjectURL(new Blob([downloadFiles[file]], {type:'text/plain'}));
var  taskExport = downloadUrl('tasks.csv');
var  app = document.querySelector('#app');
var  checkout = document.querySelector('#checkout');
var  button = (label, href, secondary = false) => `<a class="button ${secondary ? 'secondary' : ''}" href="${href}">${label}</a>`;
var  hero = (title, copy, label) => `<section class="hero"><span class="label">${label}</span><h1>${title}</h1><p>${copy}</p></section>`;
var  card = (title, copy, cta = '', label = '') => `<article class="card">${label ? `<span class="label">${label}</span>` : ''}<h3>${title}</h3><p>${copy}</p>${cta}</article>`;
var  orderButton = (key, label) => `<button data-order="${key}">${label}</button>`;
var  tracks = [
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
var  roles = [
 ['Microsoft','Software Engineering Intern','Software','https://careers.microsoft.com/'],
 ['NVIDIA','Machine Learning Intern','AI','https://www.nvidia.com/en-us/about-nvidia/careers/'],
 ['JPMorgan Chase','Finance Analyst Intern','Finance','https://careers.jpmorgan.com/'],
 ['Siemens','Engineering Intern','Engineering','https://www.siemens.com/global/en/company/jobs.html'],
 ['Amazon','Operations Intern','Operations','https://www.amazon.jobs/']
];
var  colleges = [
 ['MIT','https://mitadmissions.org/apply/firstyear/deadlines-requirements/','First-year requirements include two teacher recommendations. Source checked December 14, 2026.'],
 ['Stanford University','https://admission.stanford.edu/'],
 ['UC Berkeley','https://admissions.berkeley.edu/']
];
var  orders = {
 college:['Application Portfolio Kit',39,'college-kit.md'],
 coding:['Python Route Planner Kit',29,'route-planner.py'],
 robot:['Robot Delivery Kit',29,'robot-kit.md']
};
var  toolList = [
 ['Codex','Inspect a bug, propose tests, and record what you accepted and verified.','https://chatgpt.com/codex'],
 ['GitHub','Commit source and attach the review, test log, and release to your portfolio.','https://github.com/'],
 ['Asana','Import the task CSV, then assign owners and connect the review dependency.','https://asana.com/'],
 ['Vercel','Deploy a compatible web build and link the preview URL to the release.','https://vercel.com/']
];
var  consultationOptions = [{minutes:'60',usd:250},{minutes:'90',usd:300}];
var  consultationFees = consultationOptions.map(({minutes,usd}) => minutes+' minutes · $'+usd+' USD').join(' / ');
var  consultationMinutes = consultationOptions[0].minutes;
var  milestones = [
 ['recommendation','Request recommendations'],
 ['draft','Revise the first essay draft'],
 ['deadline','Verify each program deadline'],
 ['evidence','Review portfolio evidence']
];
function directory() {
 return hero('College Directory','Explore admissions offices. Confirm program requirements and deadlines on the official site.','Sample directory')+
 `<label>Search colleges <input data-search type="search"></label><section class="grid" id="results">${colleges.map(([name,url,note])=>card(name,note||'Official admissions information',button('Admissions website',url,true))).join('')}</section>`;
}
// Chrome blocks sibling VTT files under file://. Derive local captions from the transcript.
var  consultationCues = [
 ["00:00:00.000 --> 00:00:05.202", "What to bring", "Bring one internship posting, a résumé draft, and a project you can explain."],
 ["00:00:05.720 --> 00:00:10.714", "Role fit", "You and your coach will pick one requirement from the posting and find evidence of it in your work."],
 ["00:00:11.240 --> 00:00:17.346", "Résumé", "For example, replace “worked on a dashboard” with what you built, what you checked, and what happened."],
 ["00:00:17.880 --> 00:00:25.248", "Portfolio", "Choose a screenshot or test log. Explain the problem, the change you made, and the result a reviewer can verify."],
 ["00:00:25.760 --> 00:00:33.552", "Project management", "Map the tasks that can run together. Assign an owner, identify blockers, and agree on a passing test before review."],
 ["00:00:34.080 --> 00:00:40.693", "Interview practice", "Practice answering a follow-up question. What would your dashboard show if the latest result had no timestamp?"],
 ["00:00:41.200 --> 00:00:51.553", "Takeaways", "Take away a revised résumé bullet, a portfolio outline, an interview question, and a project checklist. The fee and session length are confirmed before booking."],
];
var  consultationCaptions = location.protocol === 'file:'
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
   <p>Your coach works with you one-on-one on Google Meet. You’ll explain what you did, test your answer against the job description and revise it together. Reschedules are welcome. Cancel at least 24 hours before your session for a full refund. See our <a href="/terms">Terms of Service</a> for the full refund schedule.</p>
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
var  roleExamples = [
 ['Build Status Dashboard','Built a status dashboard for eight simulated builds and verified that stale or failed runs were flagged.','How did you verify the dashboard reported stale data?'],
 ['Model Evaluation Report','Compared two baseline classifiers on a labeled practice dataset and documented the largest error category.','How did you prevent data leakage?'],
 ['Forecast Variance Workbook','Built a workbook comparing planned and actual results across six simulated cost centers.','Which assumptions most affect your forecast?'],
 ['Sensor Reliability Study','Compared two sensor calibrations across ten practice trials per setting and logged failure conditions.','How would you isolate the source of an intermittent failure?'],
 ['Order Handoff Study','Mapped a simulated order handoff and measured the wait at each of four steps.','Which bottleneck would you address first and why?']
];
var  consultationPlans = [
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
var libraryClosed = false;
var  retested = false;
var  roverDecision = false;
var  evidenceLinks = {};
var  verifiedEvidence = {};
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
var  menuToggle = document.querySelector('#menu-toggle');
var  topNav = menuToggle.closest('nav');
var  tray=topNav.querySelector('.nav-more');
var  trayToggle=tray.querySelector('button');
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
const BUNDLE_URLS = {
  shared: '/aperture-route-shared.js?v=1',
  landing: '/aperture-route-landing.js?v=1',
  catalog: '/aperture-route-catalog.js?v=1',
  labs: '/aperture-route-labs.js?v=1',
  projects: '/aperture-route-projects.js?v=1'
};
const PAGE_BUNDLES = {
  play:['shared'], technology:['shared'], directory:['shared'], role:['shared'], ai:['shared'], coaching:['shared'], essentials:['shared'],
  instruction:['shared','landing'], partnerships:['shared','landing'], studio:['shared','landing'], schedule:['shared','landing'],
  camps:['shared','labs'], college:['shared','labs'], intern:['shared','labs'], 'python-lab':['shared','labs'], 'internship-lab':['shared','labs'], 'college-lab':['shared','labs'], 'deep-sea':['shared','labs'], 'free-kit':['shared','labs'],
  coding:['shared','projects'], project:['shared','projects'], workspace:['shared','projects'], review:['shared','projects'], share:['shared','projects'], projects:['shared','projects'], portfolio:['shared','projects'], pace:['shared','projects'], tools:['shared','projects'], enterprise:['shared','projects'], future:['shared','projects'], prompts:['shared','projects'], delivery:['shared','projects'], terrain:['shared','projects'], basketball:['shared','projects'],
  pathways:['shared','catalog'], kits:['shared','catalog'], subjects:['shared','catalog'], curriculum:['shared','catalog'], pricing:['shared','catalog'], purchases:['shared','catalog']
};
const bundlePromises = new Map();
function loadBundle(name) {
  if (bundlePromises.has(name)) return bundlePromises.get(name);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = BUNDLE_URLS[name];
    s.async = false;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Failed to load ' + name));
    document.head.append(s);
  });
  bundlePromises.set(name, p);
  return p;
}
async function loadBundles(names) {
  for (const name of names) await loadBundle(name);
}
const STUDY_URLS = ['/api/graph/passport.js?v=school-80d17b6e484253','/coach-review.js?v=48da19457b51','/skill-map.js?v=school1'];
let studyPromise = null;
function loadStudy() {
  if (window.apertureStudy) return Promise.resolve();
  if (studyPromise) return studyPromise;
  studyPromise = STUDY_URLS.reduce((p, src) => p.then(() => new Promise((resolve) => {
    if ((src.includes('passport') && window.aperturePassport) || (src.includes('coach') && window.apertureCoach) || (src.includes('skill-map') && window.apertureStudy)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = resolve;
    document.head.append(s);
  })), Promise.resolve());
  return studyPromise;
}
function bundlesFor(page, id) {
  if (page === 'home') return new URLSearchParams(location.search).has('stage') ? ['shared','landing','catalog','labs','projects'] : [];
  if (page === 'directory' && id === 'employers') return ['shared'];
  return PAGE_BUNDLES[page] || ['shared'];
}
function updateBagBadge() {
  const b = document.querySelector('#nav-units');
  if (!b) return;
  let units = 0;
  try {
    const data = JSON.parse(sessionStorage.getItem('aperture-essentials-v1') || '{}');
    const list = data && typeof data.list === 'object' && data.list ? data.list : {};
    for (const n of Object.values(list)) if (Number.isInteger(n) && n >= 1 && n <= 12) units += n;
  } catch {}
  b.hidden = !units;
  b.textContent = String(units);
  b.setAttribute('title', units + ' selected items');
}
let renderToken = 0;
async function render() {
  const token = ++renderToken;
  const [page,id,variant] = apertureRoutes.route().split('/');
  if(page==='home' && document.getElementById('pl-current') && !new URLSearchParams(location.search).has('stage')){
    if(app.childNodes.length)app.replaceChildren();
    apertureRoutes.refresh();
    return;
  }
  await loadBundles(bundlesFor(page,id));
  if (token !== renderToken) return;
  window.programsLive?.unmount();
  window.quickFilm?.unmount();window.frontPage?.unmount();
  trayState(false);
  const currentDialog=document.querySelector('#product-detail[open]');
  if(currentDialog)currentDialog.close();
  const pages = {home:()=>window.landing(),'internship-lab':()=>window.practiceDesk.page(false),'college-lab':()=>window.practiceDesk.page(true),'python-lab':()=>window.skylineLab.markup(),'deep-sea':()=>window.deepSeaLab.markup(),'free-kit':()=>window.programsLive.freeKit(),pricing:()=>window.apertureCatalog.page(),purchases:()=>window.purchaseList.page(),terrain:()=>window.terrainPage(),camps:()=>window.campPage(),college:()=>window.collegePage(),directory,intern:()=>window.internships(),coding,tools:toolsPage,
  ai:()=>hero('AI Development Track','Prototype an AI feature, build a held-out evaluation set, compare errors, and document changes after review.','Separate track'),
  coaching:()=>hero('One-to-one coaching','Bring a project, decision or interview question. Work with your coach on a plan you can use after the session.','Aperture School of Technology')+button('Compare session lengths','#intern')+' '+button('Choose a time','book.html',true)};
 if (page==='studio') {app.innerHTML=window.studioPage(id); window.setupStudio(id);}
 else if (page==='pathways'||page==='kits'){window.courseCatalog.mount(app,{page,id,variant});}
 else if (page==='subjects'||page==='curriculum') {window.schoolHelp.mount(app,page,id,variant);}
 else if (page==='portfolio') {window.studentPortfolio.mount(app,id);}
 else if(page==='play'){window.discovery.play(app);}
 else if(page==='technology'){window.discovery.learn(app,id);}
 else if(page==='basketball'){window.basketballRoom.mount(app,id);}
 else if (page==='instruction'){window.aperturePartners.programs(app,id);}
 else if (page==='partnerships'){window.aperturePartners.mount(app);}
 else if (page==='enterprise') {window.enterpriseDesk.mount(app);}
 else if (page==='essentials') {window.supplyShop.mount(app,id);}
 else if (page==='future') {window.futureWork.mount(app);}
 else if (page==='prompts') {window.decisionLab.mount(app);}
 else if (page==='delivery') {window.deliveryLab.mount(app,id);}
 else if (page==='pace') {window.projectPace.mount(app,id,variant);}
 else if (['projects','review','share'].includes(page)) {app.innerHTML=window.community(page); window.setupCommunity(page);}
 else if (page==='role' && /^\d+$/.test(id) && roles[id]) app.innerHTML = rolePage(Number(id));
 else if (page==='project' && /^\d+$/.test(id) && tracks[id]) app.innerHTML = projectPage(Number(id));
 else if (page==='workspace' && ['route','robot'].includes(id)) app.innerHTML = workspace(id);
 else if(page==='home' && app.hasAttribute('data-first-paint') && app.querySelector('#engineering-lab')){
  // Reuse the static first screen once. All subsequent route visits render fresh content.
  app.querySelector(':scope > noscript')?.remove();
 }
 else app.innerHTML = Object.hasOwn(pages,page)?pages[page]():window.landing();
 app.removeAttribute('data-first-paint');
 if(page==='home')window.storefront?.syncEditor();
 if(page==='project'&&(id==='4'||id==='7')){
   const path=id==='4'?'robot':'route';
   app.querySelector('.hero').insertAdjacentHTML('beforeend','<a class="button" href="#studio/'+path+'">Run the full project →</a>');
 }
 if(page==='project' && app.querySelector('.hero') && tracks[id]) app.querySelector('.hero').insertAdjacentHTML('beforeend',' '+button('Set my pace →','#pace/'+Number(id),true));
 if(page==='pricing'||page==='home')window.apertureCatalog?.setup();
 if(page==='home')window.frontPage?.mount();
 if(page==='terrain') window.mountTerrain?.();
 if(page==='purchases')window.purchaseList?.setup();
 if(page==='tools')window.projectDesk?.mount(app.querySelector('#pt-main'));
 if(page==='project'&&id==='4') app.querySelector('.hero').insertAdjacentHTML('beforeend',' <a class="button secondary" href="#terrain">Try the 3D rover lab</a>');
 if(page==='camps') window.setupCamps?.();
 if(page==='intern' || page==='role') setupConsultation(Number(id));

 if(['college','directory','intern','role','tools','benchmark'].includes(page))window.decorateOrganizations?.();
 if(page==='pace'||page==='coding'||page==='internship-lab'||page==='review'||(page==='project'&&id==='4'))window.mountStories?.(page,id,app);
 if(page==='home')window.mountCampus?.();
 if(/^#project\/[0-6]$/.test(location.hash)||location.hash==='#workspace/robot')window.mountChallenges?.();
 if(location.hash==='#project/7'||location.hash==='#workspace/route')window.mountPathfinder?.({libraryClosed});
 if(page==='coding'||page==='project')window.projectLab?.mount(page,id,app);
 if(page==='future'||page==='projects')window.enterpriseDesk?.connect(page,app);
 if(['purchases','coding','pricing'].includes(page))window.supplyShop?.connect(page,app);
 if(page==='home')window.programFinder?.connect(app);
 if(['college','intern','role','camps','free-kit','python-lab','internship-lab','college-lab','coding','technology','project','deep-sea','kits','pace','curriculum','subjects','portfolio','partnerships','instruction','enterprise','basketball','terrain','pathways','ai','delivery','projects'].includes(page))window.programsLive?.connect(page,id,app);
 if(app.querySelector('.ex-lab')||['intern','college','coding','kits','essentials','portfolio','instruction','partnerships','pathways','camps'].includes(page))window.engineeringShow?.mount(page,app);
 if (!window.apertureStudy) await loadStudy();
 if (token !== renderToken) return;
 window.apertureStudy?.sync(page,id);
 const showreel={enterprise:'team',portfolio:'portfolio',college:'industry',intern:'sessions',coaching:'sessions',role:'sessions',coding:'code',pace:'plan',studio:'method',terrain:'robotcamp',tools:'team',future:'team',prompts:'team',delivery:'method',ai:'code',projects:'method',project:window.quickFilm?.coding[Number(id)]||'code'};
 if(!['intern','college'].includes(page)&&Object.hasOwn(showreel,page)&&!app.querySelector('[data-reel]')&&!(page==='portfolio'&&id==='edit')){
   const heading=app.querySelector('h1');
   if(heading)heading.insertAdjacentHTML('afterend','<div class="route-preview">'+window.quickFilm.tile(showreel[page])+'</div>');
 }
 if(page==='home'){
   app.querySelector('[data-ap-lead]')?.remove();
   const area=document.createElement('div');
   area.dataset.apLead='';
   app.prepend(area);
   window.apertureLeadership?.mount(area);
 }else window.leadershipContext?.(page,app);
 const title=app.querySelector('h1')?.textContent?.trim();
 document.title='Aperture School of Technology · '+(page==='home'?'Programs & pricing':(title||'Programs & pricing')).slice(0,78);
 updateBagBadge();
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
  else libraryClosed = !libraryClosed;
  render();
  document.querySelector('#replay').focus();
 };
 const exportAsana = document.querySelector('#export-asana');
 if (exportAsana) exportAsana.onclick = () => {
  const csv = createAsanaHandoff(id, id==='robot'?retested:libraryClosed);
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
   try {target = window.githubEvidence.endpoint(input.value);}
   catch (error) {
    status.textContent = error instanceof TypeError ? 'Enter a full GitHub pull request or commit URL.' : error.message;
    return;
   }
   status.textContent = 'Checking public GitHub evidence…';
   check.disabled = attach.disabled = true;
   try {
    const result = await window.githubEvidence.read(target);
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
 if (window.purchaseList) window.purchaseList.showOrder([key]);
 else loadBundles(['catalog']).then(()=>window.purchaseList.showOrder([key]));
});
var  lastView;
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