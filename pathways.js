/* One specification for the server-ready first frame, the selector and the downloadable plans. */
(() => {
  'use strict';
  const paths = {
    camps: {
      label:'Coding camps', art:'brickworks', eyebrow:'Live online camp · Robot Delivery · Ages 9–14',
      title:'Code a rover\nin three days.',
      body:'Can your simulated rover deliver nine out of ten packages? Test the tricky second turn, then show your family the fix.',
      terms:'$149–$199 per learner · 6 live hours on Google Meet',
      link:['See camps & dates','/camps'],
      task:'The rover misses the turn.', sample:'Robot Delivery camp · Ages 9–14',
      scenario:'Six of ten deliveries landed on target. The rover keeps turning too late. How would you test a fix?',
      options:[['Change the speed and turn point','If the rover improves, which change helped? Keep one setting fixed so the next run tells you something.'],['Turn earlier at the same speed','Run the same route ten more times. Compare the landing marks to see whether turning earlier helped.']], correct:1,
      more:['Try the rover simulator','/rover-lab'],
      goal:'Aim for nine deliveries out of ten on the same route.',
      steps:[['Map the route','Mark the start, both turns and the delivery zone. Save a first run.'],['Test one change','Move the second turn. Mark where each of ten deliveries lands.'],['Show the evidence','Demo the route and explain what you would change after the next miss.']],
      result:'A route map, a ten-run test log and a working simulation.'
    },
    tutoring: {
      label:'Tutoring',art:'library',eyebrow:'Live online tutoring · Elementary through high school',
      title:'The next problem\nis theirs to solve.',
      body:'Bring one question that keeps coming back. Work it through with a tutor, then try a fresh version on your own.',
      terms:'Math through calculus, English, writing and debate · Ask for rates',
      link:['Ask about tutoring','/contact?topic=school'],
      task:'Will the posters be ready?',sample:'Sample lesson · Middle school math',
      scenario:'A printer makes 12 posters in 3 minutes. It stops once for 2 minutes. Your class needs 40 posters in 11 minutes. Will it make the deadline?',
      options:[['Yes, it takes 10 minutes','That covers the printing time at four posters a minute. Remember to add the two minutes when the printer stops.'],['No, it takes 12 minutes','Ten minutes of printing plus two minutes stopped is twelve. Now try 56 posters with the same delay.']],correct:1,
      more:['Open the math worksheet','/school-help#subjects/math/6-8'],
      goal:'Explain which part of the time changes with the order size.',
      steps:[['Find the rate','Use the first order to calculate how many posters print each minute.'],['Account for the stop','Separate time spent printing from time spent waiting.'],['Teach it back','Try 56 posters. Explain the extra two minutes without looking at the first solution.']],
      result:'A worked example and a second problem solved independently.'
    },
    internship: {
      label:'Internship prep',art:'builder',eyebrow:'One-to-one internship coaching',
      title:'Turn your project\ninto an answer.',
      body:'Bring a project and a role you want. Turn one decision you made into a résumé bullet, a portfolio example and an answer you can defend.',
      terms:'$250 for 60 minutes · $300 for 90 with a mock interview',
      link:['Choose your session','/internship-prep'],
      task:'What did you change?',sample:'Mock interview · Illustrative project',
      scenario:'A team’s rover completed six deliveries out of ten. You recalibrated one turn. On the same route it completed nine. Which answer will hold up to a follow-up?',
      options:[['“I adjusted the turn and compared ten runs before and after.”','That names your contribution and the test. Add the six-to-nine result, then explain the remaining miss. Use only your own results on a real résumé.'],['“I led the team to a breakthrough in robotics.”','The example gives no evidence that you led the team. Describe the specific change you made and how you measured it.']],correct:0,
      more:['Try an internship assignment','/internship-lab'],
      goal:'Connect one requirement in a role description to evidence from your own work.',
      steps:[['Pick a requirement','Choose one skill the role calls for and an example where you used it.'],['Write the bullet','Name your decision and a result you can support. Keep the original artifact nearby.'],['Rehearse the follow-up','Explain a trade-off, then answer what you would improve with another week.']],
      result:'A résumé bullet, a portfolio outline and a practiced interview answer.'
    },
    college: {
      label:'College prep',art:'horizon',eyebrow:'One-to-one college preparation',
      title:'Tell the part\nonly you know.',
      body:'Bring an activity, a draft or a project. Find the decision that made it yours, then practice explaining why it mattered in your own words.',
      terms:'$250 for 60 minutes · $300 for 90 with a mock interview',
      link:['Explore college prep','/college-prep'],
      task:'Which detail belongs in the application?',sample:'Activities entry · Illustrative example',
      scenario:'Your club built a satellite model. You found a loose connector during testing and added a preflight check. Which opening makes your contribution clear?',
      options:[['“I found a loose connector and added a check before each test.”','That makes your part clear. Now describe what the team learned or how the next test changed.'],['“Our club worked hard to build a successful satellite.”','That describes a team effort. A specific decision lets a reader see what you personally contributed.']],correct:0,
      more:['Try an activities entry','/college-lab'],
      goal:'Tell one accurate story in your own voice.',
      steps:[['Choose a moment','List a choice you made, the alternatives and the person it affected.'],['Support your account','Find a sketch, note or draft that shows your contribution. Check team credit.'],['Say it out loud','Draft a short activities entry and practice answering “Why did that matter to you?”']],
      result:'A focused activities entry and an example you can discuss in an interview.'
    },
    tests: {
      label:'Test prep',art:'pavilion',eyebrow:'Individual test preparation · By inquiry',
      title:'Find the pattern\nin missed points.',
      body:'Bring a missed question, the exam name and your test date. We’ll identify the skill to practice and plan a timed retry.',
      terms:'Ask about coverage and rates for your exam',
      link:['Ask about your exam','/contact?topic=school&path=tests'],
      task:'What can the numbers tell us?',sample:'Reading practice · High school',
      scenario:'Library visits rose from 800 to 1,000 when evening hours began. The school also introduced required reading that month. Which claim does the evidence support?',
      options:[['Evening hours caused all the extra visits.','Two things changed at once. You would need more evidence to isolate the effect of longer hours.'],['Visits increased by 25% that month.','The 200 extra visits divided by the original 800 gives 25%. Those numbers alone cannot tell us why.']],correct:1,
      more:['Try the reading worksheet','/school-help#subjects/reading/9-12'],
      goal:'Identify the reasoning behind a missed question and test it on a fresh example.',
      steps:[['Review the miss','Explain why the wrong answer seemed convincing. Underline the evidence you overlooked.'],['Change the approach','Write one rule you can use to eliminate the same mistake next time.'],['Retry under time','Apply the rule to a different passage. Record your reasoning and time.']],
      result:'A short error log and a targeted practice plan.'
    },
    management: {
      label:'Project management',art:'causeway',eyebrow:'Project management · Interactive simulation',
      title:'The deadline stays.\nWhat changes?',
      body:'A supplier slips three days. You have $20,000 and a launch on day 12. Decide where to spend, what to protect and who owns the next move.',
      terms:'Try the simulation or plan your own project online',
      link:['Run the launch simulator','/launch-simulator'],
      task:'Would you pay to recover a day?',sample:'Project decision · Simulated budget',
      scenario:'The updated forecast is day 13 at $18,500. A local handoff saves one day for $1,200. The sponsor requires day 12 and a budget of $20,000. Which plan meets both?',
      options:[['Use the local handoff.','Day 12 at $19,700 meets both limits. That leaves just $300. Who will confirm the handoff and what could still go wrong?'],['Keep the original supplier plan.','You save $1,200, but the forecast still misses the day 12 deadline. What would you need the sponsor to change?']],correct:0,
      more:['Create a project brief','/project-management'],
      goal:'Keep the pilot and review intact while bringing the launch back inside both limits.',
      steps:[['Name the owners','Map three teams, the handoffs between them and the pilot date.'],['Price the delay','Compare the new finish date and cost for each response. Record the budget remaining.'],['Make the call','Write the decision, the next owner and one fallback if the supplier slips again.']],
      result:'A decision brief with a schedule, cost, owner and fallback.'
    }
  };
  const keys = Object.keys(paths);
  const email = 'aperturelearning@proton.me';
  function intro(p) {
    return 'mailto:'+email+'?subject='+encodeURIComponent('Program question — '+p.label)+'&body='+encodeURIComponent('Hi Pratik,\n\nI’d like to ask about '+p.label.toLowerCase()+'.\n\nGrade or experience level: \nGoal: \nTwo possible times and time zone: \n\nPlease email me a meeting link once we agree on a time. Thank you!');
  }
  function markup(k,closed=false) {
    const p = paths[k],camp = k==='camps',expired=camp && closed;
    const title=expired?'Build it.\nTest it. Show it.':p.title;
    const [label,url]=expired?['Ask about future camps','/contact?topic=school']:p.link;
    return `<div class="pl-hero" data-story="${k}">
    <img class="pl-art" src="/${p.art}.webp" srcset="/${p.art}-small.webp 760w, /${p.art}.webp 1500w" sizes="(max-width:760px) 100vw, 70vw" fetchpriority="high" alt="">
    <div class="pl-inner"><div class="pl-copy">
      <p class="pl-eyebrow">${expired?'Online coding projects · Ages 7–17':p.eyebrow}</p>
      <h1>${title.replace('\n',' <br>')}</h1>
      <p class="pl-dek">${p.body}</p><p class="pl-terms">${expired?'Winter registration has closed. Ask about upcoming dates.':p.terms}</p>
      <div class="pl-actions"><a class="pl-primary" href="${url}">${label}</a><button type="button" data-jump="pl-try">Try the challenge <span aria-hidden="true">↓</span></button></div>
      ${camp&&!expired?'<a class="pl-other" href="/camps?catalog=all">Explore all 35 projects for ages 7–17 ›</a>':''}
    </div></div></div>
    <div class="pl-inner pl-sample" id="pl-try" tabindex="-1">
      <div><p class="pl-eyebrow">${p.sample}</p><h2>${p.task}</h2><p>${p.scenario}</p></div>
      <div class="pl-answer"><h3>Make your call</h3>
      ${p.options.map(([answer],i)=>`<button type="button" class="pl-option" aria-pressed="false" data-choice="${i}"><span>${i?'B':'A'}</span>${answer}</button>`).join('')}
      <p class="pl-feedback" role="status"></p><a class="pl-more" href="${p.more[1]}">${p.more[0]} <span aria-hidden="true">›</span></a></div>
    </div>
    <div class="pl-plan" id="pl-plan" tabindex="-1"><div class="pl-inner">
      <p class="pl-eyebrow">Sample project plan</p><h2>${p.goal}</h2>
      <div class="pl-planline"><progress aria-label="Milestones complete" max="3" value="0"></progress><span role="status" data-count>0 of 3 complete</span><button type="button" data-reset disabled>Reset</button></div>
      <div class="pl-steps">${p.steps.map(([name,desc],i)=>`<label><input type="checkbox" data-step="${i}"><span><small>0${i+1}</small><strong>${name}</strong>${desc}</span></label>`).join('')}</div>
      <p class="pl-output"><strong>What to show</strong> ${p.result}</p>
      <div class="pl-controls"><button type="button" data-save>Download plan <span aria-hidden="true">↓</span></button><a href="/project-planner">Start your own plan ›</a></div>
      <p class="pl-note" data-storage>Checkmarks stay in this tab. The separate planner starts a new project.</p>
    </div></div>
    ${camp&&!expired?`<div class="pl-inner pl-catalog">
      <p class="pl-eyebrow">Online winter camps</p><h2>What will they make?</h2><p>Pick three days through January 14, 2027. Meet for two hours each day. We’ll confirm your Pacific time slot by email before payment.</p>
      <div class="camp-tiles">
      <a href="/camps?project=game"><img src="/lucent-small.webp" alt="" loading="lazy"><small>Ages 7–11 · Beginner</small><strong>Scratch Arcade ›</strong>Build a game and fix the first spot where a player gets stuck.</a>
      <a href="/camps?project=robot"><img src="/brickworks-small.webp" alt="" loading="lazy"><small>Ages 9–14 · Intermediate</small><strong>Robot Delivery ›</strong>Code a simulated rover and check each landing against the target.</a>
      <a href="/camps?project=ai"><img src="/relay-small.webp" alt="" loading="lazy"><small>Ages 13–17 · Advanced</small><strong>AI Signal Lab ›</strong>Train a Python classifier and investigate its false alarms.</a></div>
      <a class="pl-more" href="/camps?catalog=all">Compare all 35 projects ›</a></div>`:''}`;
  }
  if(typeof document==='undefined'){module.exports={paths,markup,intro};return}
  const home=document.getElementById('edition');
  if(!home)return;
  const view=home.querySelector('#pl-current');
  let current;
  const one=s=>home.querySelector(s),all=s=>Array.from(home.querySelectorAll(s));
  const storeKey=()=> 'aperture:path:v1:'+current;
  function progress(save=false){
    const flags=all('[data-step]').map(c=>c.checked);
    const n=flags.filter(Boolean).length;
    view.querySelector('progress').value=n;
    one('[data-count]').textContent=n+' of 3 complete';
    one('[data-reset]').disabled=!n;
    if(save)try{
      if(n)sessionStorage.setItem(storeKey(),JSON.stringify(flags));else sessionStorage.removeItem(storeKey());
    }catch{one('[data-storage]').textContent='Storage unavailable. Download your plan before leaving.'}
  }
  function sync() {
    const param=new URLSearchParams(location.search).get('path');
    const key=keys.includes(param)?param:'camps';
    if(home.hidden)return;
    if(current===key){if(key!=='camps')document.title=paths[key].label+' · Aperture School of Technology';return;}
    const isClosed=Date.now()>=Date.parse('2027-01-12T17:00:00-08:00');
    if(current || key!=='camps'||isClosed)view.innerHTML=markup(key,isClosed);
    current=key;
    const p=paths[key];
    all('[data-path]').forEach(a=>{if(a.dataset.path===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    try{
      const flags=JSON.parse(sessionStorage.getItem(storeKey())||'[]');
      all('[data-step]').forEach(c=>c.checked=flags?.[+c.dataset.step]===true)
    }catch{one('[data-storage]').textContent='Storage unavailable. Download your plan before leaving.'}
    progress();
    one('[data-program]').textContent=p.label+' pathway';
    document.title=(key==='camps'?'Live coding camps from $149 and one-on-one coaching':p.label)+' · Aperture School of Technology';
    
  }
  function jump(id){
    const target=one('#'+id);
    if(!target)return;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  }
  function download(){
    const p=paths[current], title='Aperture | '+p.label+' | Sample project plan';
    const steps=p.steps.map(([name,note],i)=> (one('[data-step="'+i+'"]').checked?'[x] ':'[ ] ')+name+'\n'+note+'\nOwner: ______   Due date: ______   Evidence: ______');
    const content=[title,p.goal,...steps,'What to show\n'+p.result,'Risk and fallback\n________________________','Continue at https://aperture-technology-group.pages.dev/?path='+current].join('\n\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    a.download='Aperture-'+current+'-plan.txt';home.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  home.addEventListener('click',e=>{
    const a=e.target.closest('a,button'); if(!a)return;
    if(a.matches('[data-path]')&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&e.button===0){
      e.preventDefault();
      const u=new URL(location.href);u.hash='';u.searchParams.set('path',a.dataset.path);
      if(u.href!==location.href)history.pushState({},'',u);
      sync();window.scrollTo(0,0);
    }else if(a.dataset.jump)jump(a.dataset.jump);
    else if(a.matches('[data-choice]')){
      const id=Number(a.dataset.choice),p=paths[current];
      all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(a===b)));
      one('.pl-feedback').textContent=(id===p.correct?'Good choice. ':'Try again. ')+p.options[id][1];
    }else if(a.matches('[data-reset]')){
      all('[data-step]').forEach(c=>c.checked=false);progress(true);one('[data-step]').focus();
    }else if(a.matches('[data-save]'))download();
  });
  home.addEventListener('change',e=>{if(e.target.matches('[data-step]'))progress(true)});
  window.addEventListener('popstate',sync);
  window.addEventListener('pageshow',sync);
  new MutationObserver(()=>{if(!home.hidden){current=null;sync()}}).observe(home,{attributes:true,attributeFilter:['hidden']});
  sync();
})();
