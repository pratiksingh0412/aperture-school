(()=>{
'use strict';
const index={"routes":{"index":{"title":"Aperture home","group":"discover","courses":[],"related":["guides","school-map","camps","pathways"],"mode":"inline"},"guides":{"title":"Project guides","group":"discover","courses":[],"related":["school-map","studios","project-planner","curriculum"],"mode":"inline"},"curriculum":{"title":"Courses and kits","group":"discover","courses":[],"related":["coding-robotics","self-paced","technology","school"],"mode":"inline"},"technology":{"title":"Technology guide","group":"discover","courses":["game","minecraft-code","racing","twin"],"related":["coding-robotics","frontier","studio","essentials"],"mode":"inline"},"play":{"title":"Games and creative projects","group":"discover","courses":[],"related":["robotics","sports","build","kits"],"mode":"inline"},"kits":{"title":"Project kits and games","group":"discover","courses":[],"related":["orbit-play","span-play","kit-player","self-paced"],"mode":"inline"},"essentials":{"title":"Project supplies","group":"discover","courses":[],"related":["technology","camp-samples","self-paced","coding-robotics"],"mode":"inline"},"sports":{"title":"Sports analytics","group":"discover","courses":["basketball","replay","stadium"],"related":["basketball","camp-studio","guides","opportunities"],"mode":"inline"},"coding-robotics":{"title":"Coding and robotics","group":"discover","courses":[],"related":["play","studio","moon-lab","engineering"],"mode":"inline"},"studios":{"title":"Project Studios","group":"build","courses":[],"related":["passport","engineering","python-lab","camp-studio"],"mode":"inline"},"studio":{"title":"Code Studio","group":"build","courses":["game","python","pixelpad"],"related":["free-kit","python-lab","guides","passport"],"mode":"quiet"},"agent-lab":{"title":"AI agent lab","group":"build","courses":["flowise"],"related":["pathway-microsoft","pathway-google","frontier","passport"],"mode":"inline"},"engineering":{"title":"Rover Rescue Mission","group":"build","courses":["robot"],"related":["rover-lab","pathway-nvidia","engineering-satellite","studios"],"mode":"inline"},"engineering-city":{"title":"Smart City Engineering","group":"build","courses":["city"],"related":["build","pathway-apple","projects","engineering-vision"],"mode":"inline"},"engineering-satellite":{"title":"Satellite Engineering","group":"build","courses":["space"],"related":["orbit-play","pathway-mit","engineering","engineering-city"],"mode":"inline"},"engineering-vision":{"title":"AI and computer vision","group":"build","courses":["teachable"],"related":["camp-samples","pathway-nvidia","pathway-stanford","agent-lab"],"mode":"inline"},"frontier":{"title":"Emerging technology labs","group":"build","courses":["jetson","spatial","twin","meshy"],"related":["engineering-vision","build","rover-lab","agent-lab"],"mode":"inline"},"python-lab":{"title":"Python flight puzzles","group":"build","courses":["python","pixelpad"],"related":["studio","studios","pathway-google","passport"],"mode":"inline"},"robotics":{"title":"Skyline Robotics","group":"build","courses":["robot"],"related":["moon-lab","engineering","rover-lab"],"mode":"quiet"},"moon-lab":{"title":"Moon Courier","group":"build","courses":["lego-drive"],"related":["robotics","engineering","pathway-berkeley","passport"],"mode":"inline"},"rover-lab":{"title":"Rover simulation replay","group":"build","courses":["robot"],"related":["engineering","studios","pathway-nvidia","portfolio"],"mode":"inline"},"build":{"title":"3D World Studio","group":"build","courses":["spatial"],"related":["wonders","engineering-city","frontier"],"mode":"quiet"},"wonders":{"title":"Explore 21 wonders","group":"build","courses":[],"related":["build","frontier","engineering-city"],"mode":"quiet"},"projects":{"title":"Community project studio","group":"build","courses":[],"related":["camp-samples","project-planner","tools","portfolio"],"mode":"inline"},"project-planner":{"title":"Project planner","group":"build","courses":["teams"],"related":["tools","project-management","project-prompts","projects"],"mode":"inline"},"tools":{"title":"Project tools and evidence","group":"build","courses":[],"related":["project-planner","portfolio","projects","internship-lab"],"mode":"inline"},"free-kit":{"title":"Scratch music project","group":"build","courses":["game"],"related":["studio","camp-studio","technology","kits"],"mode":"inline"},"camp-samples":{"title":"Sample projects","group":"practice","courses":[],"related":["camp-studio","engineering-vision","pathway-berkeley","essentials"],"mode":"inline"},"camp-studio":{"title":"Camp practice missions","group":"practice","courses":[],"related":["deep-sea","sports","camp-samples","passport"],"mode":"inline"},"basketball":{"title":"The Last Shot","group":"practice","courses":["basketball"],"related":["sports","camp-studio","passport"],"mode":"quiet"},"deep-sea":{"title":"Deep-Sea Rescue","group":"practice","courses":["ocean"],"related":["camp-studio","orbit-play","play"],"mode":"quiet"},"orbit-play":{"title":"Orbit Signals","group":"practice","courses":["space"],"related":["engineering-satellite","deep-sea","span-play"],"mode":"quiet"},"span-play":{"title":"Brick Span","group":"practice","courses":["bridge"],"related":["engineering-city","build","orbit-play"],"mode":"quiet"},"passport":{"title":"Technology Passport","group":"practice","courses":[],"related":["school-map","studios","portfolio","guides"],"mode":"inline"},"school-map":{"title":"My learning map","group":"practice","courses":[],"related":["passport","guides","graph-engine","studios"],"mode":"inline"},"school-help":{"title":"K–12 subject practice","group":"practice","courses":[],"related":["school","guides","programs"],"mode":"quiet"},"practice-kits":{"title":"Practice kit checkout demo","group":"practice","courses":["python","robot"],"related":["kit-player","portfolio","python-lab","rover-lab"],"mode":"quiet"},"kit-player":{"title":"Open a downloaded kit","group":"practice","courses":[],"related":["self-paced","orbit-play","span-play","contact"],"mode":"quiet"},"pathways":{"title":"College and internship paths","group":"pathways","courses":[],"related":["opportunities","college-lab","internship-lab","portfolio"],"mode":"inline"},"opportunities":{"title":"Opportunity map","group":"pathways","courses":[],"related":["colleges","employers","sports","pathways"],"mode":"inline"},"pathway-apple":{"title":"Apple challenge · Mobile design","group":"pathways","courses":["web"],"related":["engineering-city","camp-samples","internship-lab"],"mode":"inline"},"pathway-berkeley":{"title":"Berkeley challenge · Sensors","group":"pathways","courses":["arduino"],"related":["camp-samples","moon-lab","college-lab"],"mode":"inline"},"pathway-google":{"title":"Google challenge · Search ranking","group":"pathways","courses":["python"],"related":["python-lab","engineering-vision","internship-lab"],"mode":"inline"},"pathway-harvard":{"title":"Harvard challenge · Survey bias","group":"pathways","courses":["python"],"related":["pathway-stanford","projects","college-lab"],"mode":"inline"},"pathway-microsoft":{"title":"Microsoft challenge · Retries","group":"pathways","courses":["flowise"],"related":["agent-lab","engineering-satellite","internship-lab"],"mode":"inline"},"pathway-mit":{"title":"MIT challenge · Satellite data","group":"pathways","courses":["space"],"related":["engineering-satellite","orbit-play","college-lab"],"mode":"inline"},"pathway-nvidia":{"title":"NVIDIA challenge · Rover sensing","group":"pathways","courses":["robot"],"related":["engineering-vision","engineering","internship-lab"],"mode":"inline"},"pathway-stanford":{"title":"Stanford challenge · Rollout tests","group":"pathways","courses":["teachable"],"related":["engineering-vision","pathway-harvard","college-lab"],"mode":"inline"},"colleges":{"title":"College directory","group":"pathways","courses":[],"related":["pathway-mit","pathway-berkeley","pathway-stanford","pathway-harvard"],"mode":"inline"},"employers":{"title":"Employer directory","group":"career","courses":[],"related":["pathway-apple","pathway-google","pathway-microsoft","pathway-nvidia"],"mode":"inline"},"college-lab":{"title":"College application practice","group":"pathways","courses":[],"related":["portfolio","colleges","college-prep","opportunities"],"mode":"inline"},"internship-lab":{"title":"Internship assignments","group":"career","courses":[],"related":["portfolio","employers","operations-pilot","internship-prep"],"mode":"inline"},"portfolio":{"title":"Portfolio examples","group":"career","courses":[],"related":["tools","college-lab","internship-lab","coaching"],"mode":"inline"},"project-management":{"title":"Project management","group":"career","courses":["teams"],"related":["launch-simulator","operations-pilot","tools","research"],"mode":"inline"},"project-prompts":{"title":"Project decision room","group":"career","courses":[],"related":["operations-pilot","launch-simulator","project-management"],"mode":"inline"},"launch-simulator":{"title":"Launch planning simulator","group":"career","courses":[],"related":["operations-pilot","research","project-prompts","project-management"],"mode":"inline"},"operations-pilot":{"title":"Warehouse operations pilot","group":"career","courses":[],"related":["project-prompts","launch-simulator","tools","partnerships"],"mode":"inline"},"school":{"title":"Our school and standards","group":"school","courses":[],"related":["curriculum","school-help","research","partnerships"],"mode":"inline"},"graph-engine":{"title":"Curriculum graph","group":"school","courses":[],"related":["school-map","research","curriculum","pathways"],"mode":"quiet"},"partnerships":{"title":"Institutional partnerships","group":"school","courses":[],"related":["school","projects","sponsor","contact"],"mode":"inline"},"research":{"title":"Scheduling and verification studies","group":"school","courses":[],"related":["launch-simulator","project-management","graph-engine"],"mode":"inline"},"sponsor":{"title":"Sponsor a student cohort","group":"school","courses":[],"related":["partnerships","school","contact"],"mode":"inline"},"camps":{"title":"Live coding camps","group":"enroll","courses":[],"related":["camp-samples","curriculum","pricing","schedule"],"mode":"inline"},"pricing":{"title":"Programs and tuition","group":"enroll","courses":[],"related":["camps","self-paced","programs","schedule"],"mode":"inline"},"schedule":{"title":"Schedule and payment","group":"enroll","courses":[],"related":["pricing","reschedule","contact","privacy"],"mode":"quiet"},"self-paced":{"title":"Self-paced projects","group":"enroll","courses":["robot","space","python","game"],"related":["kit-player","practice-kits","kits","pricing"],"mode":"inline"},"programs":{"title":"Workshops and coaching","group":"enroll","courses":[],"related":["school-help","coaching","project-management","contact"],"mode":"inline"},"coaching":{"title":"Interview coaching","group":"enroll","courses":[],"related":["internship-lab","portfolio","internship-prep","book"],"mode":"inline"},"college-prep":{"title":"College coaching","group":"enroll","courses":[],"related":["college-lab","colleges","portfolio","book"],"mode":"inline"},"internship-prep":{"title":"Internship coaching","group":"enroll","courses":[],"related":["internship-lab","employers","portfolio","book"],"mode":"quiet"},"book":{"title":"Book a consultation","group":"enroll","courses":[],"related":["reschedule","contact","privacy"],"mode":"quiet"},"reschedule":{"title":"Change a booking","group":"support","courses":[],"related":["contact","privacy","schedule"],"mode":"quiet"},"contact":{"title":"Contact and support","group":"support","courses":[],"related":["reschedule","privacy","school"],"mode":"quiet"},"privacy":{"title":"Privacy and terms","group":"support","courses":[],"related":["contact","reschedule","index"],"mode":"quiet"},"404":{"title":"Find a page","group":"support","courses":[],"related":["index","guides","school-map","contact"],"mode":"quiet"}},"release":"school-80d17b6e484253","tracks":{"robot":{"name":"Robot Delivery","art":"brickworks","level":"Intermediate","age":"9–14","usd":179,"output":"A delivery rover and a log of ten runs","ids":["limits","calibration"],"skills":["Work within limits","Reason about offsets"]},"game":{"name":"Scratch Arcade","art":"lucent","level":"Beginner","age":"7–11","usd":149,"output":"A three-level arcade game and playtest notes","ids":["evidence","state"],"skills":["Choose the right evidence","Track what changes"]},"python":{"name":"Python Game Lab","art":"speedway","level":"Intermediate","age":"11–16","usd":179,"output":"A Python game with a scoring test report","ids":["duplicates","state"],"skills":["Count each event once","Track what changes"]},"basketball":{"name":"Buzzer-Beater Lab","art":"courtside","level":"Beginner","age":"9–14","usd":149,"output":"A shot chart and an overtime strategy","ids":["evidence"],"skills":["Choose the right evidence"]},"blocks":{"name":"Minecraft Island Lab","art":"gardens","level":"Beginner","age":"8–12","usd":149,"output":"An island map and a repeatable build plan","ids":["access"],"skills":["Make instructions usable"]},"racing":{"name":"Roblox Racing Studio","art":"maglev","level":"Intermediate","age":"10–15","usd":179,"output":"An original track and a checkpoint test log","ids":["duplicates","state"],"skills":["Count each event once","Track what changes"]},"space":{"name":"Satellite Rescue","art":"orbital-dawn","level":"Intermediate","age":"10–15","usd":179,"output":"A satellite layout and coverage comparison","ids":["limits"],"skills":["Work within limits"]},"ai":{"name":"AI Signal Lab","art":"atelier","level":"Advanced","age":"13–17","usd":199,"output":"A signal classifier and an error report","ids":["testing","data","thresholds"],"skills":["Design a fair test","Check the data","Test alert rules"]},"bridge":{"name":"Bridge Builders","art":"causeway","level":"Beginner","age":"8–13","usd":149,"output":"A bridge model and a load-test comparison","ids":["testing"],"skills":["Design a fair test"]},"city":{"name":"City of Tomorrow","art":"horizon","level":"Advanced","age":"12–17","usd":199,"output":"A 3D district, route map and change log","ids":["routes","access"],"skills":["Find a route","Make instructions usable"]},"godot":{"name":"Indie Game Studio","art":"mirage","level":"Advanced","age":"13–17","usd":199,"output":"A playable original level and a release checklist","ids":["access","state"],"skills":["Make instructions usable","Track what changes"]},"teams":{"name":"App Launch Team","art":"builder","level":"Intermediate","age":"10–15","usd":179,"output":"A working prototype, task board and pitch","ids":["limits","timing"],"skills":["Work within limits","Reason about timing"]},"lego-drive":{"name":"LEGO Robotics · Moon Courier","art":"orbital-dawn","level":"Intermediate","age":"10–14","usd":179,"output":"A lunar delivery route and a calibration log","ids":["calibration"],"skills":["Reason about offsets"]},"lego-park":{"name":"LEGO Motion · Theme Park","art":"pavilion","level":"Beginner","age":"8–12","usd":149,"output":"A moving ride model or annotated mechanism sketch","ids":["testing"],"skills":["Design a fair test"]},"lego-sound":{"name":"LEGO Robotics · Beat Machine","art":"atelier","level":"Advanced","age":"12–17","usd":199,"output":"An eight-beat routine and a timing diagram","ids":["timing"],"skills":["Reason about timing"]},"minecraft-rail":{"name":"Minecraft Rail Rescue","art":"maglev","level":"Intermediate","age":"10–15","usd":179,"output":"A station network and two rerouting rules","ids":["routes"],"skills":["Find a route"]},"minecraft-water":{"name":"Minecraft Reef Architects","art":"waterfalls","level":"Beginner","age":"8–13","usd":149,"output":"An underwater habitat plan and a guided tour","ids":["routes"],"skills":["Find a route"]},"minecraft-code":{"name":"Minecraft Code Builders","art":"mirage","level":"Advanced","age":"12–17","usd":199,"output":"A repeatable building algorithm and its test maps","ids":["fit"],"skills":["Make things fit"]},"concert":{"name":"Concert Lighting Lab","art":"lucent","level":"Beginner","age":"8–13","usd":149,"output":"An eight-beat show file with a visual cue sheet","ids":["timing"],"skills":["Reason about timing"]},"ocean":{"name":"Deep-Sea Rescue","art":"relay","level":"Intermediate","age":"10–15","usd":179,"output":"A mission log and a recovered sensor timeline","ids":["data"],"skills":["Check the data"]},"replay":{"name":"Sports Replay Lab","art":"courtside","level":"Intermediate","age":"10–15","usd":179,"output":"A replay graphic and a short broadcast script","ids":["duplicates"],"skills":["Count each event once"]},"museum":{"name":"The Museum After Midnight","art":"library","level":"Beginner","age":"7–12","usd":149,"output":"A branching mystery and three interactive clues","ids":["routes"],"skills":["Find a route"]},"stadium":{"name":"Stadium Sound Engineer","art":"speedway","level":"Advanced","age":"13–17","usd":199,"output":"A stadium sound map and a delay calculation","ids":["calibration","timing"],"skills":["Reason about offsets","Reason about timing"]},"weather":{"name":"Sky City Weather Desk","art":"horizon","level":"Intermediate","age":"11–16","usd":179,"output":"An alert dashboard and a one-minute forecast","ids":["data","thresholds"],"skills":["Check the data","Test alert rules"]},"arduino":{"name":"Arduino · Harbor Lights","art":"relay","level":"Intermediate","age":"11–16","usd":179,"output":"A working harbor light and a chart of ten sensor readings","ids":["thresholds","state"],"skills":["Test alert rules","Track what changes"]},"teachable":{"name":"Google Teachable Machine · Parts Sorter","art":"atelier","level":"Beginner","age":"9–14","usd":149,"output":"A model comparison and two labeled error counts","ids":["testing","evidence"],"skills":["Design a fair test","Choose the right evidence"]},"tinkercad":{"name":"Tinkercad · Pocket Stand","art":"builder","level":"Beginner","age":"9–14","usd":149,"output":"A 3D phone stand and two dimensioned views for a print review","ids":["fit"],"skills":["Make things fit"]},"web":{"name":"HTML, CSS & JavaScript · Concert Pass","art":"lucent","level":"Intermediate","age":"11–17","usd":179,"output":"A responsive concert page and a keyboard test record","ids":["fit","access"],"skills":["Make things fit","Make instructions usable"]},"pi":{"name":"Raspberry Pi · Weather Station","art":"horizon","level":"Advanced","age":"13–17","usd":199,"output":"A restartable Python logger and a timeline of missing readings","ids":["duplicates","data"],"skills":["Count each event once","Check the data"]},"flowise":{"name":"AI Engineering & Agent Development","art":"atelier","level":"Intermediate","age":"12–17","usd":179,"output":"A tested agent flow, two traces and a failure report","ids":["data","evidence"],"skills":["Check the data","Choose the right evidence"]},"pixelpad":{"name":"PixelPAD · Skyline Courier","art":"maglev","level":"Intermediate","age":"10–16","usd":179,"output":"A 2D courier game and a side-by-side collision test","ids":["duplicates","evidence"],"skills":["Count each event once","Choose the right evidence"]},"jetson":{"name":"Physical AI · Vision Rover","art":"brickworks","level":"Advanced","age":"13–17","usd":199,"output":"A decision chart for six readings and a rover replay","ids":["thresholds"],"skills":["Test alert rules"]},"spatial":{"name":"Spatial Computing · Museum Lens","art":"library","level":"Intermediate","age":"11–17","usd":179,"output":"A two-view alignment test and annotated exhibit","ids":["calibration","evidence"],"skills":["Reason about offsets","Choose the right evidence"]},"twin":{"name":"Digital Twins · Warehouse Run","art":"maglev","level":"Advanced","age":"13–17","usd":199,"output":"A simulated warehouse map and a route comparison","ids":["routes"],"skills":["Find a route"]},"meshy":{"name":"Generative 3D · Lighthouse Lantern","art":"pavilion","level":"Intermediate","age":"12–17","usd":179,"output":"A design prompt and a before-and-after mesh review","ids":["limits"],"skills":["Work within limits"]}},"guideUrls":{"engineering-rover":"/engineering","engineering-satellite":"/engineering-satellite","engineering-vision":"/engineering-vision","engineering-city":"/engineering-city","pathway-google":"/pathway-google","pathway-microsoft":"/pathway-microsoft","pathway-apple":"/pathway-apple","pathway-nvidia":"/pathway-nvidia","pathway-stanford":"/pathway-stanford","pathway-mit":"/pathway-mit","pathway-berkeley":"/pathway-berkeley","pathway-harvard":"/pathway-harvard","robot":"/camps?project=robot","game":"/camps?project=game","python":"/camps?project=python","basketball":"/camps?project=basketball","blocks":"/camps?project=blocks","racing":"/camps?project=racing","space":"/camps?project=space","ai":"/camps?project=ai","bridge":"/camps?project=bridge","city":"/camps?project=city","godot":"/camps?project=godot","teams":"/camps?project=teams","lego-drive":"/camps?project=lego-drive","lego-park":"/camps?project=lego-park","lego-sound":"/camps?project=lego-sound","minecraft-rail":"/camps?project=minecraft-rail","minecraft-water":"/camps?project=minecraft-water","minecraft-code":"/camps?project=minecraft-code","concert":"/camps?project=concert","ocean":"/camps?project=ocean","replay":"/camps?project=replay","museum":"/camps?project=museum","stadium":"/camps?project=stadium","weather":"/camps?project=weather","arduino":"/camps?project=arduino","teachable":"/camps?project=teachable","tinkercad":"/camps?project=tinkercad","web":"/camps?project=web","pi":"/camps?project=pi","flowise":"/camps?project=flowise","pixelpad":"/camps?project=pixelpad","jetson":"/camps?project=jetson","spatial":"/camps?project=spatial","twin":"/camps?project=twin","meshy":"/camps?project=meshy","practice-robot":"/camp-studio?project=robot","practice-basketball":"/camp-studio?project=basketball","practice-space":"/camp-studio?project=space","practice-ocean":"/camp-studio?project=ocean","practice-concert":"/camp-studio?project=concert","practice-museum":"/camp-studio?project=museum","practice-tutor":"/agent-lab?project=tutor","practice-character":"/agent-lab?project=character","practice-research":"/agent-lab?project=research","practice-workflow":"/agent-lab?project=workflow","practice-jetson":"/frontier?project=jetson","practice-spatial":"/frontier?project=spatial","practice-twin":"/frontier?project=twin","practice-meshy":"/frontier?project=meshy","practice-moon":"/moon-lab","practice-arduino":"/camp-samples?project=arduino","practice-teachable":"/camp-samples?project=teachable","practice-tinkercad":"/camp-samples?project=tinkercad","practice-web":"/camp-samples?project=web","practice-pi":"/camp-samples?project=pi","studio-scratch-light":"/studio?mode=scratch&project=light","studio-scratch-rescue":"/studio?mode=scratch&project=rescue","studio-scratch-music":"/studio?mode=scratch&project=music","studio-scratch-pilot":"/studio?mode=scratch&project=pilot","studio-scratch-patrol":"/studio?mode=scratch&project=patrol","studio-scratch-blank":"/studio?mode=scratch&project=blank","studio-python-flight":"/studio?mode=python&project=flight","studio-python-rescue":"/studio?mode=python&project=rescue","studio-python-orbit":"/studio?mode=python&project=orbit","studio-python-retry":"/studio?mode=python&project=retry","studio-python-blank":"/studio?mode=python&project=blank","studio-pixelpad-courier":"/studio?mode=pixelpad&project=courier","studio-pixelpad-skyline":"/studio?mode=pixelpad&project=skyline","studio-pixelpad-rescue":"/studio?mode=pixelpad&project=rescue","studio-pixelpad-follow":"/studio?mode=pixelpad&project=follow","studio-pixelpad-jump":"/studio?mode=pixelpad&project=jump","studio-pixelpad-blank":"/studio?mode=pixelpad&project=blank","kit-rover-relay":"/self-paced#rover-relay","kit-orbital-foundry":"/self-paced#orbital-foundry","kit-gravity-studio":"/self-paced#gravity-studio","kit-afterglow-grid":"/self-paced#afterglow-grid","game-orbit-play":"/orbit-play","game-span-play":"/span-play","advanced-activities":"/college-lab?case=activities","advanced-capacity":"/internship-lab?case=capacity","advanced-flight-1":"/python-lab?course=1&speed=10&gravity=1&delay=1","advanced-flight-2":"/python-lab?course=2&speed=10&gravity=1&delay=0","advanced-flight-3":"/python-lab?course=3&speed=10&gravity=2&delay=1","advanced-flight-4":"/python-lab?course=4&speed=11&gravity=2&delay=0","advanced-flight-5":"/python-lab?course=5&speed=9&gravity=1&delay=0","advanced-flight-6":"/python-lab?course=6&speed=10&gravity=1&delay=0","advanced-funnel":"/internship-lab?case=funnel","advanced-interview":"/college-lab?case=interview","advanced-latency":"/internship-lab?case=latency","advanced-portfolio":"/college-lab?case=portfolio","advanced-program":"/college-lab?case=program","advanced-quality":"/internship-lab?case=quality","advanced-release":"/internship-lab?case=release","advanced-retry":"/internship-lab?case=retry","progress-report":"/passport","skill-checks":"/passport","check-placement":"/passport","check-game-cue":"/free-kit","check-python-flight":"/python-lab","check-lego-return":"/moon-lab","check-pixelpad-gate":"/studio?mode=pixelpad&project=skyline","check-flowise-tutor":"/agent-lab?project=tutor","check-flowise-character":"/agent-lab?project=character","check-flowise-research":"/agent-lab?project=research","check-flowise-workflow":"/agent-lab?project=workflow","track-0":"/#project/0","track-1":"/#project/1","track-2":"/#project/2","track-3":"/#project/3","track-4":"/#project/4","track-5":"/#project/5","track-6":"/#project/6","track-7":"/#project/7","track-8":"/#project/8","editor-robot":"/#studio/robot","editor-route":"/#studio/route","plan-project-planner":"/project-planner","plan-project-management":"/project-management","plan-project-prompts":"/project-prompts","plan-operations-pilot":"/operations-pilot","plan-tools":"/tools","plan-review":"/#review","plan-portfolio":"/portfolio","demo-rover-lab":"/rover-lab","demo-deep-sea":"/deep-sea","demo-launch-simulator":"/launch-simulator","demo-basketball":"/basketball","demo-robotics":"/robotics","demo-build":"/build","demo-last-link":"/build?mission=signal","demo-wonders":"/wonders"}};
// Resolve public project selections only. No reads of drafts, personal fields or storage.
// A rendered selector wins over an initial URL because several pages update in place.
function pageFocus(stem,url,document,graph){
  const get=selector=>document.querySelector(selector);
  const arg=k=>{
    const values=url.searchParams.getAll(k);
    return values.length===1?values[0]:'';
  };
  const course=id=>graph.ids.includes(id)?id:'';
  const only=id=>({course:course(id),guide:''});
  const guide=(key,origin='')=>{
    if(!key||!graph.model.nodes.some(n=>n.type==='guide'&&n.id==='guide/'+key))return only('');
    return {course:course(graph.guideCourse(key))||course(origin),guide:key};
  };
  const lab=i=>only(/^[0-5]$/.test(i)?graph.routes[i]:'');
  const hash=stem==='index'||get('#app')||['passport','self-paced'].includes(stem)?url.hash:'';
  const track=hash.match(/^#(?:project|pace)\/([0-8])$/);
  if(track&&stem==='index')return guide('track-'+track[1]);
  const editor=hash.match(/^#(?:workspace|studio)\/(robot|route)$/);
  if(editor&&stem==='index')return guide('editor-'+editor[1]);
  if(stem==='index'&&hash==='#review')return guide('plan-review');
  const sample=get('#cs-item')?.value;
  if(/^[0-8]$/.test(sample))return guide('track-'+sample);
  switch(stem){
    case 'index':{
      const shown=get('#viewer:not([hidden]) a[href^="/guides?project="]');
      if(shown)return guide(new URL(shown.getAttribute('href'),url).searchParams.get('project'));
      if(get('#viewer:not([hidden]) a[href^="/guides?pathway=energy"]'))return guide('kit-afterglow-grid');
      const pick=get('#skill-map [data-as-course]')?.value;
      if(pick||arg('course'))return only(pick||arg('course'));
      const path=get('.pl-tabs [aria-current="page"]')?.dataset.path||arg('path');
      if(path==='management')return guide('plan-project-management');
      if(path==='camps'){
        const active=get('#apTry .trBook a[href*="camp="]');
        const id=active&&new URL(active.getAttribute('href'),url).searchParams.get('camp');
        return only(course(id)||'robot');
      }
      break;
    }
    case 'school-map': return only(get('#goal')?.value??arg('course'));
    case 'passport':{
      const evidence=get('#ev-project');
      if(evidence&&(hash==='#studio-evidence'||document.activeElement===evidence))return lab(evidence.value);
      return only(get('#list [data-course][aria-pressed="true"]')?.dataset.course||arg('course'));
    }
    case 'studios':{
      const index=Array.from(get('#chooser')?.children||[]).findIndex(b=>b.getAttribute('aria-pressed')==='true');
      return lab(index===-1?arg('lab'):String(index));
    }
    case 'guides':{
      if(arg('project'))return guide(arg('project'));
      const current=get('#pathways .jSteps article.current a[href^="/guides?project="]');
      if(current)return guide(new URL(current.getAttribute('href'),url).searchParams.get('project'));
      break;
    }
    case 'camps':{
      const dialog=get('#camp-example[open] [data-lesson]')?.dataset.lesson;
      const tile=get('[data-show-course][aria-current="true"]')?.dataset.showCourse;
      return guide(course(dialog||tile||arg('project')));
    }
    case 'pricing': return only(get('select#camp')?.value??arg('camp'));
    case 'contact':{
      const panel=get('#camp-preferences');
      if(panel)return only(panel.hidden?'':get('select#camp-project')?.value);
      return only(arg('topic')==='camps'?arg('camp'):'');
    }
    case 'schedule': return only(get('select[data-pc-project]')?.value);
    case 'internship-prep':{
      const id=course(get('#interview-match #im-project')?.value??arg('project'));
      const skill=get('#interview-match #im-skill')?.value||arg('skill');
      if(id&&skill&&graph.steps(id).some(step=>graph.skillsFor(id,step).includes(skill))){
        const next=graph.links('skill/'+skill,'applies')[0];
        if(next)return guide(next.slice(6),id);
      }
      return only(id);
    }
    case 'college-lab':
    case 'internship-lab':{
      const key=get('.wk-tabs [data-ticket][aria-pressed="true"]')?.dataset.ticket||arg('case');
      const academic=['activities','interview','portfolio','program'].includes(key);
      const allowed=stem==='college-lab'?academic:['retry','release','quality','capacity','latency','funnel'].includes(key);
      return allowed?guide('advanced-'+key,arg('from')):only(arg('from'));
    }
    case 'python-lab':{
      const tab=get('.wk-tabs [data-course][aria-pressed="true"]');
      const n=tab?String(Number(tab.dataset.course)+1):arg('course');
      return guide(/^[1-6]$/.test(n)?'advanced-flight-'+n:'check-python-flight');
    }
    case 'studio': return guide('studio-'+arg('mode')+'-'+arg('project'));
    case 'self-paced': return guide('kit-'+(get('#library [aria-current]')?.hash||hash).slice(1));
    case 'agent-lab':
    case 'camp-samples':
    case 'camp-studio':
    case 'frontier':{
      const pick=get('#projects [aria-current="page"][data-project]')?.dataset.project||
                 get('[data-id][aria-current="page"]')?.dataset.id||arg('project');
      const allowed={
        'camp-studio':['robot','basketball','space','ocean','concert','museum'],
        'camp-samples':['arduino','teachable','tinkercad','web','pi'],
        'agent-lab':['tutor','character','research','workflow'],
        frontier:['jetson','spatial','twin','meshy']
      };
      if(allowed[stem].includes(pick))return guide('practice-'+pick);
      break;
    }
    case 'graph-engine':{
      const key=get('select#choice')?.value||arg('node')||arg('course');
      const node=graph.model.nodes.find(n=>n.id===key);
      if(node?.type==='studio')return lab(key.slice(3));
      if(node?.type==='guide'||node?.type==='plan')return guide(key.split('/')[1]);
      if(node&&['course','award','placement','check'].includes(node.type))return only(key.split('/')[0]);
      break;
    }
    case 'build':if(arg('mission')==='signal')return guide('demo-last-link');break;
  }
  // Read the page's own active guide only where a static lesson has mounted.
  if(!['index','agent-lab','camp-samples','camp-studio','frontier','guides','contact'].includes(stem)){
    return guide(get('#study-companion[data-lesson]')?.dataset.lesson);
  }
  return only('');
}

// Project the public relationships of one selection. Never infer course credit from a link.
// Inputs are bare IDs (e.g. robot, engineering-rover, limits). A published skills.json
// can supply the task labels directly when a surface must avoid local progress reads.
function guideLinks(graph, course='', guide='', skill='', publicTasks) {
  const guides=[], cases=[], projects=[], skills=[], labs=[];
  const result={guides,cases,projects,skills,labs};
  if(!graph?.model?.nodes)return result;
  const nodes=new Map(graph.model.nodes.map(n=>[n.id,n]));
  const valid=(id,type)=>typeof id==='string'&&nodes.get(id)?.type===type;
  const ref=typeof guide==='string'&&valid('guide/'+guide,'guide')?'guide/'+guide:'';
  const owner=ref?graph.links(ref,'supports')[0]:'';
  const active=owner||(valid(course,'course')?course:'');
  const incoming=ref?graph.from(ref,'applies'):[];
  const selected=typeof skill==='string'&&valid('skill/'+skill,'skill')?'skill/'+skill:'';

  // Some interview and planning guides have no course of their own.
  const matches=new Set(ref?[ref]:[]);
  if(active){
    for(const id of graph.from(active,'supports'))matches.add(id);
    for(const id of graph.from(active,'practice')){
      if(/^lab\d+$/.test(id)&&valid(id,'studio'))
        labs.push({id,title:nodes.get(id).title,url:'/studios?lab='+id.slice(3)});
    }
  }
  for(const key of matches){
    const id=key.slice(6);
    guides.push({id,title:nodes.get(key).title,url:'/guides?project='+id,course:graph.links(key,'supports')[0]||''});
  }

  // A case can be reached from several skills. Preserve all choices in the picker
  // while limiting the project list to a selected skill when it belongs here.
  const options=new Set(incoming);
  if(!options.size&&active){
    for(const check of graph.links(active,'includes')){
      for(const id of graph.links(check,'practices'))options.add(id);
    }
  }
  if(!active&&!ref&&selected)options.add(selected);
  for(const id of options)skills.push({id:id.slice(6),title:nodes.get(id).title});
  const linkedCases=new Set(), seen=new Set([active]);
  for(const key of options.has(selected)?[selected]:options){
    const id=key.slice(6);
    for(const target of graph.links(key,'applies'))linkedCases.add(target);
    const checks=graph.from(key,'practices').map(k=>nodes.get(k)).filter(n=>!seen.has(n.course));
    if(!checks.length)continue;
    // Public task descriptions are the only fields needed from skillState.
    const source=Array.isArray(publicTasks)?publicTasks.find(s=>s.id===id):graph.skillState?.(id);
    for(const check of checks){
      const {course,step}=check;
      if(seen.has(course))continue;
      const item=source?.items.find(i=>i.course===course&&i.step===step);
      if(typeof item?.task!=='string')continue;
      projects.push({id:course,skill:id,step,task:item.task});
      seen.add(course);
    }
  }
  for(const key of linkedCases){
    const match=/^guide\/advanced-([a-z][a-z0-9-]*)$/.exec(key);
    if(match)cases.push({id:match[1],title:nodes.get(key).title,url:'/internship-lab?case='+match[1]});
  }
  return result;
}

// Public navigation edges form a second relation to the curriculum. They are never gates.
function siteNetwork(index){
  const {routes,tracks}=index;
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const groups={discover:'Explore',build:'Build',practice:'Practice',pathways:'College & pathways',
    career:'Careers',school:'Schools',enroll:'Programs & tuition',support:'Support'};
  const privatePages=new Set(['book','reschedule','contact','privacy','schedule','kit-player','404']);
  const siblings=new Map();
  for(const name of Object.keys(routes))for(const id of routes[name].courses){
    if(!siblings.has(id))siblings.set(id,[]);
    siblings.get(id).push(name);
  }
  // Breadth-first traversal gives the fewest curated steps, with stable editorial tie breaks.
  function path(a,b){
    if(!has(routes,a)||!has(routes,b))return [];
    const paths=[[a]],seen=new Set([a]);
    for(let i=0;i<paths.length;i++){
      const steps=paths[i],last=steps[steps.length-1];
      if(last===b)return steps;
      for(const child of routes[last].related){
        if(!seen.has(child)){seen.add(child);paths.push(steps.concat(child))}
      }
    }
    return [];
  }
  function url(name,course,skill=''){
    if(!has(routes,name)||name==='404')return '/';
    const base=name==='index'?'/':'/'+name;
    if(!has(tracks,course))return base;
    if(!tracks[course].ids.includes(skill))skill='';
    if(name==='guides')return base+'?project='+course;
    if(name==='school-map')return base+'?course='+course+(skill?'&skill='+encodeURIComponent(skill):'');
    if(name==='passport')return base+'?course='+course+'#learn';
    if(name==='pricing')return base+'?camp='+course+'#choose';
    if(name==='camps')return base+'?project='+course;
    if(name==='internship-prep'&&skill)return base+'?project='+course+'&skill='+encodeURIComponent(skill)+'#interview-match';
    return base;
  }
  function related(stem,course){
    const list=routes[stem].related;
    const near=(siblings.get(course)||[]).filter(id=>id!==stem&&!list.includes(id)&&routes[id].courses.length===1);
    return [...list,...near.slice(0,2)];
  }
  function current(origin,url){
    if(origin==='404')return origin;
    const stem=url.pathname.replace(/^\//,'').replace(/\.html$|\/$/,'')||'index';
    return has(routes,stem)?stem:origin;
  }
  return {groups,path,url,related,current,privatePages};
}

// A projection of the current page, curriculum and local results. This UI never writes grades.
function mount(host){
  const root=host.shadowRoot, box=root.querySelector('div');
  const {routes,tracks,release,guideUrls}=index;
  const net=siteNetwork(index),origin=host.dataset.route;
  const el=id=>root.getElementById(id);
  const E=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const group=k=>net.groups[routes[k].group];
  const a=(url,text,cls='go')=>'<a class="'+cls+'" href="'+E(url)+'">'+E(text)+'<span aria-hidden="true"> ↗</span></a>';
  const opt=(id,label,selected)=>'<option value="'+E(id)+'"'+(id===selected?' selected':'')+'>'+E(label)+'</option>';
  const mark='<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28"><path d="M5 14H11C16 14 13 5 20 5H23M11 14C16 14 13 23 20 23H23" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="5" cy="14" r="4" fill="#ffda77"/><circle cx="23" cy="5" r="4" fill="#8ce5bb"/><circle cx="23" cy="23" r="4" fill="#8ce5bb"/></svg>';
  const fork='<svg class="fork" aria-hidden="true" viewBox="0 0 64 240" preserveAspectRatio="none"><path d="M0 120 C40 120 21 40 64 40 M0 120 H64 M0 120 C40 120 21 200 64 200" stroke="currentColor" stroke-width="2.2" vector-effect="non-scaling-stroke" fill="none"/></svg>';
  const title=step=>({predict:'Predict',diagnose:'Debug',transfer:'Transfer'}[step]||String(step).replace(/-/g,' ').replace(/^./,x=>x.toUpperCase()));
  const node=(href,tag,text,note)=>'<a class="branch" href="'+E(href)+'"><span><small>'+E(tag)+'</small><b>'+E(text)+'</b>'+(note?'<span>'+E(note)+'</span>':'')+'</span><i aria-hidden="true">↗</i></a>';
  const stepLink=next=>'/passport?course='+next.course+'&step='+next.step+'#learn';
  const compact=course=>tracks[course].name.replace('Google Teachable Machine · ','');
  const icon=(c)=>'<img width="96" height="96" alt="" loading="lazy" src="/'+tracks[c].art+'-small.webp">';
  let stem,here,graph,focus,chosen='',selected='',skill='',to='',view='',open=false,dirty=true,prev='',guide='',scheduled=false;
  function nextCheck(c){
    const n=graph.nextFor(c);
    if(!n)return null;
    return {url:stepLink(n),tag:n.reason==='prerequisite'?'Prerequisite':n.reason==='review'?'Review':'Next check',
      text:compact(n.course)+' · '+title(n.step)};
  }
  function campus(){
    const near=net.related(stem,chosen);
    const choices=Object.entries(net.groups).map(([key,name])=>{
      const list=Object.keys(routes).filter(k=>k!=='404'&&k!==stem&&routes[k].group===key);
      return list.length?'<optgroup label="'+E(name)+'">'+list.map(k=>opt(k,routes[k].title,to)).join('')+'</optgroup>':'';
    }).join('');
    const jump=k=>net.url(k,chosen,skill);
    const path=to?net.path(stem,to):[];
    const diagram=path.length?
      '<ol class="steps">'+path.map((p,j)=>'<li>'+(j===0?'<strong>'+E(routes[p].title)+'</strong>':a(jump(p),routes[p].title))+'</li>').join('')+'</ol>':
      '<div class="flow"><div class="anchor"><small>'+E(group(stem))+'</small><h3>'+E(here.title)+'</h3><p>Choose a connection or trace a route to another page.</p></div>'+fork+'<div class="branches">'+
      near.slice(0,3).map(id=>node(jump(id),group(id),routes[id].title)).join('')+'</div></div>'+
      (near.length>3?'<div class="more">'+near.slice(3).map(id=>a(jump(id),routes[id].title)).join('')+'</div>':'');
    return '<div class="tools"><label>Destination<select id="destination">'+opt('','Nearby pages',to)+choices+'</select></label>'+
      (path.length?'<p>'+E((path.length-1)+' connection'+(path.length===2?'':'s'))+' · Open any step directly.</p>':'')+'</div>'+diagram;
  }
  function picker(publicOnly=false){
    const order=[...new Set([...here.courses,...Object.keys(tracks)])];
    const eligible=publicOnly&&skill?order.filter(c=>tracks[c].ids.includes(skill)):order;
    return '<label>Project<select id="project">'+eligible.map(c=>opt(c,tracks[c].name,chosen)).join('')+'</select></label>';
  }
  function landing(){
    const t=tracks[chosen];
    return '<div class="anchor photo">'+icon(chosen)+'<div><small>'+E(t.level)+' · Ages '+E(t.age)+'</small><h3>'+E(t.name)+'</h3><p>'+E(t.output)+'</p></div></div>';
  }
  function publicPath(){
    const t=tracks[chosen];
    if(!t)return campus();
    const entries=Object.entries(tracks),choices=new Map();
    for(const [,track] of entries)track.ids.forEach((key,i)=>choices.set(key,track.skills[i]));
    const pricing=stem==='pricing';
    const amount='$'+t.usd+' per learner';
    const tools=pricing?'<p>'+E(amount)+' · Change the camp in the tuition form.</p>':
      '<label>Skill<select id="area">'+opt('','All skills',skill)+Array.from(choices,([id,label])=>opt(id,label,skill)).join('')+'</select></label>'+picker(true);
    const guide=skill?'/guides?skill='+skill+'#catalog':'/guides?project='+chosen;
    return '<div class="tools">'+tools+'</div><div class="flow">'+landing()+fork+'<div class="branches">'+
      node(net.url('school-map',chosen,skill),'Skills',t.skills.join(' · '),'See related tasks')+
      node(guide,skill?'Compare projects':'Project guide',skill?choices.get(skill):'See the test plan')+
      (pricing?node(net.url('camps',chosen),'Live camp',t.name,amount):
       node(net.url('pricing',chosen),'Camp tuition',amount,'See dates and details'))+
      '</div></div>'+(here.group==='school'?'<div class="more">'+a('/school-links.json','Public site graph · JSON')+'</div>':'');
  }
  function groupOptions(list,active){
    return list.map(item=>opt(item.id,item.title,active)).join('');
  }
  function planner(){
    if(stem!=='guides'||!guide||!graph)return null;
    const key='guide/'+guide;
    const panel=Array.from(document.querySelectorAll('.as-project[data-guide]')).find(card=>card.dataset.guide===guide);
    const button=panel?.querySelector('[data-open-test]');
    const steps=graph.links(key,'planning').map(id=>id.split('/').pop());
    if(!button||steps.length!==3)return null;
    const items=panel.querySelectorAll('.as-track:last-of-type li');
    const rows=panel.querySelectorAll('.as-track');
    const checks=rows[rows.length-1]?.querySelectorAll('li')||items;
    // Reuse the guide's own displayed results. Planning never enters the course ledger.
    const passed=steps.map((_,i)=>!!checks[i]?.classList.contains('as-passed'));
    const info=window.apertureStudy?.registry[guide];
    const name=graph.model.nodes.find(n=>n.id===key).title;
    return {button,name,steps,passed,info};
  }
  function planningView(plan){
    const prompts={sequence:'Put the project steps in order.',schedule:'Find the earliest time the team can review.',review:'Pick the evidence that supports your decision.'};
    const next=plan.passed.indexOf(false);
    const tasks=plan.steps.map((key,i)=>'<div class="branch"><span><small>'+E(plan.passed[i]?'Passed':i===next?'Next':'Step '+(i+1))+'</small><b>'+E(title(key))+'</b><span>'+E(prompts[key])+'</span></span></div>');
    const activity=guideUrls[guide];
    return '<div class="tools"><p>'+plan.passed.filter(Boolean).length+' of 3 planning checks passed · Tracked separately from coding checks</p>'+
      '<button class="start" id="plan-action">'+(next===-1?'Review checks':'Try the planning check')+' →</button></div>'+
      '<div class="flow"><div class="anchor"><small>Project planning</small><h3>'+E(plan.name)+'</h3><p>'+E(plan.info?.improve?.planning||'Plan your project and explain the outcome.')+'</p>'+
      (activity?a(activity,'Open activity'):'')+'</div>'+fork+'<div class="branches">'+tasks.join('')+'</div></div>';
  }
  function pathView(){
    const ref=chosen===focus.course?guide:'';
    const data=guideLinks(graph,chosen,ref);
    const result=graph.result(chosen), next=nextCheck(chosen);
    const badge=result.passed+' of '+result.total+' checks passed';
    const chain=[chosen];
    while(graph.prior[chain[0]]&&!graph.result(chain[0]).placed)chain.unshift(graph.prior[chain[0]]);
    const chainHtml=chain.length<2?'':'<ol class="steps">'+chain.map(id=>'<li>'+a(net.url('school-map',id),compact(id))+'</li>').join('')+'</ol>';
    const target=data.labs[0], instudio=stem==='studios'&&focus.course===chosen;
    const nextBranch=next?node(next.url,next.tag,next.text,result.locked?'Complete this first or try placement in Passport.':badge):
      node('/passport?course='+chosen,'Checks complete',badge,'Open your course record.');
    const show=data.guides.filter(g=>g.id!==ref||stem!=='guides');
    const chosenGuide=show.find(g=>g.id!==chosen)||show[0];
    const preview=target&&!instudio?node(target.url,'Studio practice',target.title,'Test a setting and explain the result.'):
      chosenGuide?node(chosenGuide.url,'Project guide',chosenGuide.title,'Plan a test and defend your choice.'):
        node('/camps?project='+chosen,'Project brief',compact(chosen));
    const related=data.skills.map(s=>s.title).join(' · ');
    const skillBtn='<button class="branch" data-view="skills"><span><small>Use this skill elsewhere</small><b>'+E(related)+'</b><span>Compare tasks across projects.</span></span><i aria-hidden="true">→</i></button>';
    const plan=data.guides.filter(g=>g.id!==ref&&(!chosenGuide||g.id!==chosenGuide.id||target&&!instudio));
    const more=[];
    if(stem!=='school-map')more.push(a('/school-map?course='+chosen,'Learning map'));
    if(stem!=='camps'&&stem!=='pricing'&&stem!=='passport'&&stem!=='studios')more.push(a('/pricing?camp='+chosen+'#choose','Live camp · $'+tracks[chosen].usd));
    if(ref&&guideUrls[ref]&&stem==='guides'&&guideUrls[ref].split('?')[0]!=='/guides')more.unshift(a(guideUrls[ref],'Open activity'));
    if(plan.length)more.push('<details><summary>More guides ('+plan.length+')</summary><div class="guide-list">'+plan.map(g=>a(g.url,g.title)).join('')+'</div></details>');
    return '<div class="tools">'+picker()+'<p>Course progress on this device</p></div>'+chainHtml+
      '<div class="flow">'+landing()+fork+'<div class="branches">'+preview+nextBranch+skillBtn+'</div></div><div class="more">'+more.join('')+'</div>';
  }
  function skillsView(){
    const ref=chosen===focus.course?guide:'';
    const skills=graph.model.nodes.filter(n=>n.type==='skill').map(n=>({id:n.id.slice(6),title:n.title}));
    const options=guideLinks(graph,chosen,ref).skills;
    if(!skills.some(item=>item.id===skill))skill=options[0]?.id||skills[0].id;
    const state=graph.skillState(skill,chosen);
    const data=guideLinks(graph,'','',skill);
    // Display the evidence for each exact check. Do not infer competence from related items.
    const items=state.items.slice().sort((a,b)=>Number(b.course===chosen)-Number(a.course===chosen));
    const nodes=items.map(item=>{
      const {course,step,status}=item;
      const dest=status==='locked'?graph.nextFor(course):item;
      const label=status==='locked'?'Start with '+compact(dest.course):status==='passed'?'Passed':status==='retry'?'Review':'Ready';
      return node(stepLink(dest),label+' · '+title(dest.step),compact(course),item.task);
    });
    const met=items.filter(x=>x.credited).length;
    const interview=data.cases[0];
    const recommend=state.next;
    const actions=[a('/guides?skill='+skill+'#catalog','Guides for '+state.title)];
    if(recommend&&!items.slice(0,3).some(i=>i.course===recommend.course&&i.step===recommend.step&&i.status!=='locked'))
      actions.unshift(a(stepLink(recommend),'Suggested check · '+compact(recommend.course)));
    const lead=items.find(item=>item.course===chosen)||items[0];
    if(lead&&interview)actions.push(a(net.url('internship-prep',lead.course,skill),'Use this project in an interview'));
    return '<div class="tools"><label>Skill<select id="skill">'+groupOptions(skills,skill)+'</select></label><p>'+met+' of '+items.length+' linked checks passed on this device</p></div>'+
      '<div class="flow"><div class="anchor"><small>Skill connections</small><h3>'+E(state.title)+'</h3><p>Try the same idea in a different project.</p>'+
      (interview?a(interview.url,'Interview case · '+interview.title):'')+'</div>'+fork+'<div class="branches">'+nodes.slice(0,3).join('')+'</div></div>'+
      (nodes.length>3?'<details><summary>Show '+(nodes.length-3)+' more tasks</summary><div class="task-list">'+nodes.slice(3).join('')+'</div></details>':'')+'<div class="more">'+actions.join('')+'</div>';
  }
  function render(){
    const prior=root.activeElement,oldId=prior?.id,oldView=prior?.dataset.view;
    const canLearn=!!graph;
    const canCatalog=here.group==='school'||stem==='sports'||stem==='opportunities';
    const modes=canLearn?{project:'Project path',skills:'Skills',campus:'School map'}:
      canCatalog?{campus:'School map',catalog:'Find projects'}:chosen&&stem==='pricing'?{tuition:'Camp details',campus:'School map'}:{campus:'School map'};
    const plan=planner();
    if(plan)modes.plan='Planning';
    if(!Object.hasOwn(modes,view))view=Object.keys(modes)[0];
    const name=plan&&view==='plan'?plan.name:chosen&&(canLearn||stem==='pricing'||view==='catalog')?compact(chosen):here.title;
    const next=canLearn&&chosen?nextCheck(chosen):null;
    const near=here.related[0];
    const hint=next?a(next.url,next.tag+' · '+next.text,'hint'):a(net.url(near,chosen),routes[near].title,'hint');
    const label=open?'Close map':'Explore map';
    const expanded=open?
      '<div class="frame"><div class="tabs" role="group" aria-label="Explore connections">'+Object.entries(modes).map(([k,text])=>'<button data-view="'+k+'" aria-pressed="'+(k===view)+'">'+text+'</button>').join('')+'</div>'+
      (view==='plan'?planningView(plan):view==='campus'?campus():view==='skills'?skillsView():view==='tuition'||view==='catalog'?publicPath():pathView())+'</div>':'';
    const panel=box.querySelector('#connections');
    const summary=box.querySelector('.summary');
    if(!panel){
      box.innerHTML='<section aria-label="Aperture connections"><div class="strip"><div class="inner"><div class="summary"></div>'+
        '<button id="expand" aria-controls="connections"></button></div></div><div id="connections"></div></section>';
    }
    (summary||box.querySelector('.summary')).innerHTML=mark+'<strong>'+E(name)+'</strong>'+(open?'':hint);
    const button=el('expand');
    button.removeAttribute('aria-busy');
    button.setAttribute('aria-expanded',String(open));
    button.innerHTML=label+'<span aria-hidden="true">'+(open?'−':'+')+'</span>';
    el('connections').hidden=!open;
    el('connections').innerHTML=expanded;
    if(oldId&&el(oldId))el(oldId).focus({preventScroll:true});
    else if(oldView)root.querySelector('[data-view="'+oldView+'"]')?.focus({preventScroll:true});
  }
  function active(){
    scheduled=false;
    const url=new URL(location.href),page=net.current(origin,url);
    const local=!net.privatePages.has(page)&&!['pricing','sports','opportunities'].includes(page)&&routes[page].group!=='school';
    const ledger=local&&window.aperturePassport?.release===release?window.aperturePassport:null;
    graph=ledger?.graph||null;
    const visible=graph?pageFocus(page,url,document,graph):{course:'',guide:''};
    if(page==='pricing'){
      const selection=document.getElementById('camp')?.value||'';
      visible.course=Object.hasOwn(tracks,selection)?selection:'';
    }
    const filter=graph&&page==='guides'?document.querySelector('#ac-skill')?.value||'':'';
    const key=JSON.stringify([page,visible.course,visible.guide,filter,!!graph,host.hasAttribute('landing')]);
    if(key===prev&&!dirty)return;
    if(key!==prev){
      if(!prev)open=host.hasAttribute('landing')||host.dataset.open==='yes';
      else if(page!==stem)open=false;
      stem=page;here=routes[stem];focus=visible;guide=focus.guide;selected='';skill='';to='';view='';
      if(graph&&!visible.course&&!here.courses.length&&!guide&&['discover','build','practice'].includes(here.group)){
        const latest=graph.results().filter(r=>r.last&&!r.locked&&!r.done).sort((a,b)=>b.last-a.last)[0];
        selected=latest?.id||'';
      }
      chosen=focus.course||here.courses[0]||selected||'';
      if(graph&&!chosen){
        const skillId=guide&&graph.from('guide/'+guide,'applies')[0]?.slice(6);
        if(skillId){skill=skillId;view='skills';chosen=graph.from('skill/'+skill,'practices')[0].split('/')[0]}
        else view=planner()?'plan':'campus'
      }
      if(graph&&filter&&graph.model.nodes.some(n=>n.id==='skill/'+filter&&n.type==='skill')){
        view='skills';skill=filter;chosen='';
      }
      if(!graph&&stem!=='pricing')chosen='';
      prev=key;
    }
    dirty=false;
    render();
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.id==='plan-action'){
      const target=planner()?.button;
      if(target){
        if(target.getAttribute('aria-expanded')!=='true')target.click();
        const focus=target.closest('.as-project').querySelector('.as-test legend')||target;
        focus.focus();focus.scrollIntoView({block:'center'});
      }
      return;
    }
    if(b.id==='expand')open=!open;
    if(b.dataset.view){
      view=b.dataset.view;to='';
      if(view==='project'&&!chosen)chosen=here.courses[0]||graph.ids[0];
      if(view==='catalog'&&!chosen)chosen=here.courses[0]||Object.keys(tracks)[0];
      if(b.matches('.branch[data-view="skills"]'))skill='';
    }
    render();
  });
  root.addEventListener('change',event=>{
    const target=event.target;
    if(target.id==='project'){chosen=target.value;if(view!=='catalog')skill=''}
    if(target.id==='area'){
      skill=target.value;
      if(skill&&!tracks[chosen].ids.includes(skill))chosen=Object.keys(tracks).find(c=>tracks[c].ids.includes(skill));
    }
    if(target.id==='skill')skill=target.value;
    if(target.id==='destination')to=target.value;
    render();
  });
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&open){event.stopPropagation();open=false;render();el('expand').focus()}
  });
  function queue(){
    if(!scheduled){scheduled=true;requestAnimationFrame(active)}
  }
  for(const name of ['hashchange','popstate','pageshow'])window.addEventListener(name,queue);
  for(const name of ['storage','passport:change','planning:change'])window.addEventListener(name,e=>{
    if(name==='storage'&&e.key&&!e.key.startsWith('aperture-passport:v1:'))return;
    dirty=true;queue();
  });
  for(const name of ['change','click'])document.addEventListener(name,e=>{if(e.target!==host)queue()},true);
  const app=document.getElementById('app');
  if(app)new MutationObserver(queue).observe(app,{childList:true});
  new MutationObserver(queue).observe(host,{attributes:true,attributeFilter:['landing']});
  active();
  host.dispatchEvent(new Event('aperture:mounted'));
}
const host=document.querySelector('aperture-paths');
if(host?.shadowRoot)mount(host);

})();
