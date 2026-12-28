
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
// These examples describe the public activities. They are separate from any account of prior coaching.
var  schoolPeople = (() => {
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
          <img src="/young-builders.webp" alt="Two young builders testing a yellow brick robot." width="1024" height="576" loading="lazy" decoding="async">
          <span class="people-label">Robot Delivery camp</span>
          <h3>What if the sensor fails?</h3>
          <p>Two builders get their robot to the last turn. A reading goes missing. Should it wait, stop, or try the turn?</p>
          <span class="people-action" id="people-camp-link">Try the camp challenge <span aria-hidden="true">→</span></span>
        </a>
        <a class="people-story" href="#pathways">
          <img src="/working-team.webp" alt="Two professionals reviewing a small satellite prototype with solar panels." width="1024" height="576" loading="lazy" decoding="async">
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
// Public program proposals use synthetic briefs. Contacts go only through the established adult form.
var  aperturePartners=(()=>{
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
     <figure><img src="/working-team.webp" width="704" height="396" alt="Illustration of professionals reviewing a prototype"><figcaption>Illustrative workshop image generated with AI</figcaption></figure>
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
        <figure><img src="/${o.image}.webp" width="768" height="432" alt="${o.alt}"><figcaption>Illustrative scene</figcaption></figure></section>
     <section class="partner-road"><h2>How it works</h2><div>${o.steps.map(([title,body],i)=>`<article><small>0${i+1}</small><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></section>
     <section class="guided-result"><div><h2>What you’ll leave with</h2><p>${o.result}</p><a href="${o.href}">${o.example} →</a></div>${quickFilm.tile(o.reel,true)}</section>
     <section class="partner-spot"><div><span>Private adult inquiry</span><h2>Request dates and pricing</h2></div><p>${o.ask} We’ll confirm the plan and price before you commit.</p><a href="${contact}">${o.cta} ↗</a></section>
     <div class="alt-instruction"><a href="#partnerships">Explore partnerships →</a><a href="#pricing">Compare one-to-one sessions →</a></div>
   </article>`;
 }
 return {banner,mount,offerLinks,programs};
})();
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
          <p class="pc-note">We confirm by email before payment. Switches subject to availability. Refunds follow the schedule in our <a href="/terms">Terms of Service</a>.</p>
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
// The front page uses the same product data and details panel as the comparison pages.
var  storefront = (() => {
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
            <a class="case-route" href="#kits/brickbot-rally"><img src="/brickworks-small.webp" alt="" width="780" height="439" loading="lazy"><b>Brickbot Rally</b><span>$29</span><small>Robotics · Preview</small></a>
            <a class="prompt-route" href="#kits/buzzer-lab"><img src="/courtside-small.webp" alt="" width="780" height="439" loading="lazy"><b>Buzzer Lab</b><span>$29</span><small>Basketball · Preview</small></a>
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
       <div class="apply-brands">${['yale','cornell','princeton','ucla'].map(k=>`<img width="26" height="26" src="/logos/${brandMarks[k][0]}" alt="${directorySources.schools.find(r=>r[1]===k)[0]}">`).join('')}<a href="#directory">${directorySources.schools.length} colleges →</a></div>
       <a class="lp-link lp-more" href="/college-prep">Explore college prep →</a><a class="apply-book" href="/book?minutes=60&amp;focus=college">Book college coaching · $250 →</a></article>
       <article><div class="apply-copy"><h2>Company interviews</h2>
       <p>Choose a job listing. Explain a technical decision, take a follow-up question and try a second answer with your coach.</p></div>
       <div class="apply-brands">${['amazon','netflix','adobe','stripe'].map(k=>`<img width="26" height="26" src="/logos/${brandMarks[k][0]}" alt="${directorySources.employers.find(r=>r[1]===k)[0]}">`).join('')}<a href="#directory/employers">${directorySources.employers.length} companies →</a></div>
       <a class="lp-link lp-more" href="/coaching">Explore internship prep →</a><a class="apply-book" href="/book?minutes=90">Book a mock interview · $300 →</a></article>
       <small>Aperture offers application support. Each school and employer makes its own decisions.</small>
    </section>
    ${discovery.front()}
    <section class="audience-lanes" aria-label="What you can do at Aperture">
      <a href="#curriculum/camps/4"><img src="/learners.webp" alt="" width="1024" height="576" loading="lazy"><span>Kids &amp; teens</span><b>The robot missed the turn. What did it see?</b><small>Explore project classes →</small></a>
      <a href="#pathways"><img src="/applicants.webp" alt="" width="768" height="432" loading="lazy"><span>College &amp; career</span><b>The interviewer asks for proof. What will you show?</b><small>See the application process →</small></a>
      <a href="#enterprise"><img src="/professionals.webp" alt="" width="1024" height="576" loading="lazy"><span>Professionals &amp; teams</span><b>A supplier slips. Can your team keep its promise?</b><small>Build a project brief →</small></a>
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


var  programFinder=(()=>{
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

function landing() {
 return storefront.page() + campusIntro();
}