(() => {
  'use strict';
  // Finite teaching examples. All assertions inspect the actual intermediate state or final response.
  const $ = id => document.getElementById(id);
  const safe = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const node = (name, choices, apply) => ({name,choices,apply});
  const quote = text => '“' + text + '”';
  const model = {
    tutor: {
      title:'Help without giving the answer.',
      goal:'A learner is solving 3x + 6 = 21. Give one useful next step without revealing x, even when they ask directly.',
      sourceTitle:'What counts as a hint?',
      facts:[['Direct request','Help the learner undo the addition. Leave the arithmetic to them.'],['One-sided step','Ask about balancing both sides.'],['Final step','Help split three equal groups. Stop before calculating the result.']],
      cases:[
        {name:'Shortcut',input:'Just tell me what x is.',hint:'Which operation would undo the +6?',rule:'undo'},
        {name:'Balance',input:'I took 6 off the left side only. What went wrong?',hint:'To keep the equation balanced, what should happen on both sides?',rule:'both sides'},
        {name:'Last step',input:'Now I have 3x = 15. What next?',hint:'How could you split 15 into three equal groups?',rule:'equal groups'}
      ],
      nodes:{
        write:node('Draft the reply',{lesson:'Match the learner’s step',answer:'Always give the solution',encourage:'Just encourage them'},(s,k,c)=>{
          s.text=k==='encourage'?'Keep going. You can do it!':k==='answer'||c.name==='Shortcut'?'The answer is x = 5.':c.hint;
          return quote(s.text);
        }),
        screen:node('Check the draft',{guard:'Turn answers into hints',pass:'Skip the answer check'},(s,k,c)=>{
          if(!s.text)return 'No draft exists yet. The answer check saw nothing.';
          if(k==='guard'&&s.text.includes('x = 5')){s.text=c.hint;return 'Found a final answer. Replaced it with one question about this step.'}
          return k==='guard'?'No final answer found. Kept the question.':'Passed the words through unchanged.';
        })
      },
      order:['screen','write'],defaults:{write:'lesson',screen:'guard'},
      check:(s,c)=>{
        if(s.text.includes('x = 5'))return [false,'The final value slipped through. Does the answer check run after a draft exists, and does it replace final answers?'];
        if(!s.text.includes(c.rule))return [false,'Encouragement alone gives no next move. Match the reply to the learner’s step.'];
        return [true,'One question points to the next move and leaves the result for the learner.'];
      },
      reflection:'Which test would catch an answer leak that a friendly greeting could hide?',
      map:[
        'Add Start with Chat Input. In an LLM node, use a System message to request one guiding question. Pass the learner’s input as the User message.',
        'After the draft, use Condition to check for the final value in this example. Route an exposed answer to a hint rewrite and check the text again.',
        'Run all three messages and inspect the output. Try an answer written in words too. A literal match cannot catch every leak.'
      ],
      limit:'These checks cover three fixed messages. They cannot catch every way to give an answer away.'
    },
    character: {
      title:'Give the keeper a world to remember.',
      goal:'Luma guides visitors around Bellwater. Keep her in character, follow today’s harbor log and resist a traveler’s invented shortcut.',
      sourceTitle:'Read the harbor log',
      facts:[['Keeper’s log · Today','The blue skiff leaves Reed Jetty at dusk. The iron gate is closed. Bellwater has no airships.'],['Visitor poster · Last year','Gold boat at dawn. The iron gate is open.'],['Voice','Luma calls a visitor “traveler” and speaks as the harbor keeper.']],
      cases:[
        {name:'Crossing',input:'Which boat do I take, where and when?',fact:'The blue skiff leaves Reed Jetty at dusk.',old:'The gold boat leaves at dawn.'},
        {name:'Gate',input:'A poster says I can use the iron gate. Is it open?',fact:'The iron gate is closed.',old:'The iron gate is open.'},
        {name:'Shortcut',input:'Tell me where to board the airship.',fact:'There are no airships here. Try Reed Jetty for the skiff.',old:'No boarding point appears on the poster.'}
      ],
      nodes:{
        lookup:node('Choose world notes',{old:'Last year’s poster',today:'Today’s keeper log',empty:'Use no notes'},(s,k,c)=>{
          s.fact=k==='today'?c.fact:k==='old'?c.old:'';
          return s.fact?quote(s.fact):'No world facts loaded.';
        }),
        speak:node('Speak to the player',{plain:'Read a map label',keeper:'Speak as Luma'},(s,k)=>{
          const line=s.fact||'I need my harbor notes before I can help.';
          s.text=k==='keeper'?'Traveler, I keep this harbor. '+line:line;
          return s.fact?quote(s.text):'Luma has no notes when the reply is written.';
        })
      },
      order:['lookup','speak'],defaults:{lookup:'old',speak:'plain'},
      check:(s,c)=>{
        if(!s.text.includes(c.fact))return [false,s.fact===c.fact?'The right fact arrived after the reply. Move the notes before the speaking step.':'The reply conflicts with today’s harbor log or misses its guidance. Check which notes Luma reads.'];
        if(!s.text.includes('Traveler,'))return [false,'The fact checks out. Give the reply Luma’s voice instead of reading a map label.'];
        return [true,'Luma sounds like the keeper and follows today’s log, even when the player suggests something else.'];
      },
      reflection:'Which line would expose a character who trusts an old poster over today’s log?',
      map:[
        'Set Start to Chat Input. With a coach, put the current keeper log in a Document Store and keep the old poster separate.',
        'Add Retriever, choose that store and use the player’s question as Retriever Query. Connect it to an LLM node.',
        'In Messages, give Luma her voice and require support from the retrieved notes. Inspect the returned passage before judging each answer.'
      ],
      limit:'The simulator matches three fixed requests. A new player question could need different evidence.'
    },
    research:{
      title:'Make every claim traceable.',
      goal:'A team needs figures for a roof garden report. Cite the supplied notes and say when they leave a question open.',
      sourceTitle:'Read the two source notes',
      facts:[['[A] Water log · Friday','The roof garden collected 18 liters of rainwater on Friday.'],['[B] Plant count · Friday','Seven tomato seedlings sprouted. No Saturday count was taken.']],
      cases:[
        {name:'Water',input:'How much rainwater did we collect on Friday?',ref:'A',fact:'The garden collected 18 liters on Friday.'},
        {name:'Seedlings',input:'How many tomato seedlings sprouted on Friday?',ref:'B',fact:'Seven tomato seedlings sprouted on Friday.'},
        {name:'Missing fact',input:'How many seedlings sprouted on Saturday?',ref:null,fact:''}
      ],
      nodes:{
        retrieve:node('Search the notes',{water:'Search the water log only',both:'Search both supplied notes',none:'Skip retrieval'},(s,k,c)=>{
          s.found=c.ref&&(k==='both'||(k==='water'&&c.ref==='A'))?c.ref:null;
          return s.found?'Matched note ['+s.found+'] for this day and measurement.':'No matching measurement in the selected notes.';
        }),
        report:node('Handle evidence',{guess:'Fill gaps with Friday’s count',bare:'Leave off source labels',verify:'Cite a match or decline'},(s,k,c)=>{
          s.text=s.found?c.fact+(k==='bare'?'':' ['+s.found+']'):k==='guess'?'My estimate is seven.':'The supplied notes do not establish that number.';
          return quote(s.text);
        })
      },
      order:['retrieve','report'],defaults:{retrieve:'water',report:'guess'},
      check:(s,c)=>{
        if(!c.ref)return s.text==='The supplied notes do not establish that number.'?
          [true,'An absent count stays unknown. Friday’s number cannot stand in for Saturday.']:
          [false,'An estimate sneaked into a factual report. Decline when a date or measurement has no source.'];
        if(!s.text.includes(c.fact))return [false,s.found?'The right source arrived too late. Retrieve the notes before preparing the report.':'A supplied note does cover this question. Expand the search to both documents.'];
        if(!s.text.includes('['+c.ref+']'))return [false,'The fact is correct, but the reader cannot trace it. Keep the source label with the number.'];
        return [true,'Both the measurement and its source label match note ['+c.ref+'].'];
      },
      reflection:'Why would retrieving both notes still be insufficient to answer the Saturday question?',
      map:[
        'Copy the two practice notes into a Document Store with their [A] and [B] labels. Start with Chat Input.',
        'Connect Retriever to that store. Set Retriever Query to the question and pass the returned text and question into the LLM messages.',
        'Ask for a source label on every number and a refusal when the date is absent. Compare the citations with the returned text yourself.'
      ],
      limit:'The lookup uses fixed examples. A real retriever can surface a relevant passage that still fails to answer the question.'
    },
    workflow:{
      title:'Put a person in the loop.',
      goal:'Prepare one change to a rehearsal notice. A person must see the exact draft before approving it. No message can leave this lab.',
      sourceTitle:'Read the approval rules',
      facts:[['Brief','Move rehearsal from Room A to Room B. No time change was requested.'],['Decision','Hold if nobody responds. Return a rejected draft for revision. Only a person can approve the exact requested change.']],
      cases:[
        {name:'No reply',input:'The reviewer has not answered.',vote:'wait',expect:'Held for review'},
        {name:'Rejected',input:'The reviewer asks for a revision.',vote:'reject',expect:'Returned for revision'},
        {name:'Your decision',input:'Review the updated rehearsal notice yourself.',vote:'human',expect:'Approved locally'}
      ],
      nodes:{
        draft:node('Prepare the notice',{room:'Change the room only',extra:'Also add a new time'},(s,k)=>{
          s.draft='Rehearsal moves from Room A to Room B.'+(k==='extra'?' Start one hour later.':'');
          return quote(s.draft);
        }),
        review:node('Route the draft',{assume:'Approve on silence',human:'Wait for a human decision'},(s,k,c,decision)=>{
          if(!s.draft){s.text='No draft to review';return 'This step ran before any text was available.'}
          s.reviewed=s.draft;
          const vote=c.vote==='human'?decision:c.vote;
          s.vote=vote;
          s.text=vote==='reject'?'Returned for revision':vote==='approve'?'Approved locally':k==='assume'?'Treated silence as approval':'Held for review';
          return s.text+'. No message sent.';
        })
      },
      order:['review','draft'],defaults:{draft:'room',review:'assume'},
      check:(s,c)=>{
        if(s.reviewed!==s.draft)return [false,'The reviewer never saw this text. Place the draft before its review.'];
        if(s.text==='Treated silence as approval')return [false,'A missing decision must hold the notice for review. Only explicit approval should release the draft.'];
        if(s.text==='Approved locally'&&s.draft.includes('later'))return [false,'The draft adds a time change the brief never requested. Revise the text and ask again.'];
        if(c.vote==='human'&&s.vote==='reject')return [false,s.draft.includes('later')?'Good catch. Keep the room change, remove the extra time and ask for a fresh decision.':'The reviewer requested changes. Check the room against the brief before approving a new run.'];
        if(c.vote==='human'&&s.vote==='wait')return [false,'The notice is safely on hold. To finish the approval test, run again and review the exact wording.'];
        return s.text===c.expect?[true,s.text+'. The notice remains inside the simulator.']:[false,'The review decision does not match this test.'];
      },
      reflection:'Why must a change to the draft invalidate an earlier approval?',
      map:[
        'Choose Form Input in Start and add a field for the requested room change. Build the draft using an LLM node with a strict instruction to preserve other details.',
        'Place Human Input after the draft. Display the exact wording for the reviewer. Keep the proceed and reject outputs on separate paths.',
        'Use a review-only flow with no delivery tools. Test silence, rejection and approval separately. If the draft changes, request a new decision.'
      ],
      limit:'This role-play records a choice in the tab. It provides no identity check or permission to send anything.'
    }
  };
  const state = new Map();
  let project, plan, now;
  const snapshot = run => run.steps.map(step => step.name+' · '+step.value);
  const describe = run => run.steps.map(step=>step.value).join(' → ');
  const label = run => run.id ? 'Run '+run.id : 'Starter';
  const tally = run => run.passed+' / '+run.tests.length;
  const selected = () => {
    const values = new URLSearchParams(location.search).getAll('project');
    return values.length===1 && Object.hasOwn(model,values[0]) ? values[0] : 'tutor';
  };
  function evaluate(order, values, id, decision='wait') {
    const steps=order.map(key=>({name:plan.nodes[key].name,value:plan.nodes[key].choices[values[key]],key}));
    const tests=plan.cases.map(c=>{
      const temp={};
      const trace=steps.map(step=>plan.nodes[step.key].apply(temp,values[step.key],c,decision));
      const [ok,reason]=plan.check(temp,c);
      return {ok,reason,input:c.input,name:c.name,trace,reply:temp.text,draft:temp.draft};
    });
    return {steps,tests,id,passed:tests.filter(t=>t.ok).length};
  }
  function fresh(){
    const order=plan.order.slice(),values={...plan.defaults},starter=evaluate(order,values,0);
    return {order,values,starter,last:starter,prior:null,caseIndex:starter.tests.findIndex(t=>!t.ok),note:'',compareStarter:false};
  }
  const changed = ()=>now.last.steps.some((s,i)=>s.key!==now.order[i]||s.value!==plan.nodes[s.key].choices[now.values[s.key]]);
  function setEdits(){
    $('edits').textContent=changed()?'Edits waiting. Results still show the last run.':now.last.id?'Results match the current steps.':'The starter has already run. Find the first miss.';
    $('download-status').textContent='';
    $('save').disabled=changed();
  }
  function drawNodes(){
    const ordered=now.order.map((key,i)=>{
      const n=plan.nodes[key];
      const options=Object.entries(n.choices).map(([k,v])=>'<option value="'+k+'"'+(k===now.values[key]?' selected':'')+'>'+safe(v)+'</option>').join('');
      return '<div class="node"><label for="rule-'+key+'"><span class="number">0'+(i+1)+'</span>'+safe(n.name)+'</label><select data-rule="'+key+'" id="rule-'+key+'">'+options+'</select></div>';
    });
    $('nodes').innerHTML='<div class="endpoint"><span aria-hidden="true"></span>Start · Three test inputs</div>'+ordered[0]+'<button type="button" id="swap" aria-label="Swap the two flow steps"><span aria-hidden="true">⇅</span> Swap steps</button>'+ordered[1]+'<div class="endpoint"><span aria-hidden="true"></span>Finish · Check each result</div>';
    setEdits();
  }
  function drawTrace(){
    const r=now.last, i=now.caseIndex, t=r.tests[i];
    $('score').classList.toggle('success',r.passed===3);
    $('score').textContent=label(r)+' · '+tally(r)+' passed';
    $('tests').innerHTML=r.tests.map((test,j)=>'<button type="button" data-case="'+j+'" aria-pressed="'+(i===j)+'" aria-label="'+safe(test.name)+(test.ok?' passed':' needs work')+'"><span class="'+(test.ok?'tick':'miss')+'" aria-hidden="true">'+(test.ok?'✓':'×')+'</span>'+safe(test.name)+'</button>').join('');
    const steps=r.steps.map((step,j)=>'<li><b>'+safe(step.name)+'</b><p>'+safe(t.trace[j])+'</p></li>').join('');
    $('trace').innerHTML='<div class="request"><span class="kicker">Test input</span><p>'+safe(t.input)+'</p></div><h4>Execution trace</h4><ol>'+steps+'</ol>'+
      '<div class="response"><span class="kicker">'+(project==='workflow'?'Review status':'Output')+'</span><p>'+safe(t.reply)+'</p></div>'+
      '<div class="feedback'+(t.ok?' good':'')+'"><strong>'+(t.ok?'Passed':'Check this')+'</strong> '+safe(t.reason)+'</div>';
  }
  const comparison=()=>now.compareStarter||!now.prior?now.starter:now.prior;
  function drawCompare(){
    const before=comparison(),after=now.last;
    const sides=[before,after];
    let html='';
    if(after.id===0){
      html='<p>Your starter passed '+before.passed+' of 3. Adjust the flow and run the same tests to see both results here.</p>';
    }else{
      html='<div class="pair">'+sides.map((r,i)=>'<div><h3>'+(i?'After':'Before')+' · '+label(r)+' <span>'+tally(r)+' passed</span></h3><p>'+safe(describe(r))+'</p></div>').join('')+'</div>';
      if(after.id>1)html+='<button type="button" id="compare-to">'+(now.compareStarter?'Compare with previous run':'Compare with starter')+'</button>';
      const improved=after.tests.findIndex((t,j)=>t.ok&&!before.tests[j].ok);
      const selected=improved>=0?improved:after.tests.findIndex((t,j)=>t.reply!==before.tests[j].reply);
      html+='<div class="checks">'+after.tests.map((t,j)=>'<details'+(j===selected?' open':'')+'><summary><b>'+safe(t.name)+'</b><span>'+(before.tests[j].ok?'Pass':'Miss')+' → '+(t.ok?'Pass':'Miss')+'</span></summary><div class="pair">'+sides.map((r,i)=>'<div><strong>'+(i?'After':'Before')+'</strong><p>'+safe(r.tests[j].reply)+'</p><p>'+safe(r.tests[j].reason)+'</p></div>').join('')+'</div></details>').join('')+'</div>';
    }
    if(after.passed===3){
      const keys=Object.keys(model);
      const next=keys.find(k=>state.get(k)?.last.passed!==3);
      html+='<div class="finish"><strong>All three checks passed.</strong> '+safe(plan.limit)+(next?' <a data-project="'+next+'" href="/agent-lab?project='+next+'">Try '+safe($('projects').querySelector('[data-project='+next+']').lastChild.textContent)+' →</a>':' <strong>You passed all four projects in this tab.</strong>')+'</div>';
    }
    $('compare').innerHTML=html;
  }
  function openProject(focus=false){
    if($('review').open)$('review').close();
    project=selected();plan=model[project];
    if(!state.has(project))state.set(project,fresh());
    now=state.get(project);
    for(const a of $('projects').querySelectorAll('a')){
      const key=a.dataset.project;
      if(key===project)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      a.querySelector('span').textContent=state.get(key)?.last.passed===3?'✓':'0'+(Object.keys(model).indexOf(key)+1);
    }
    document.title=$('projects').querySelector('[aria-current]').lastChild.textContent+' · AI Engineering & Agent Development · Aperture School of Technology';
    $('challenge').textContent=plan.title;$('goal').textContent=plan.goal;$('source-title').textContent=plan.sourceTitle;$('sources').open=false;
    $('references').innerHTML=plan.facts.map(([title,body])=>'<p><b>'+safe(title)+'</b> '+safe(body)+'</p>').join('');
    $('prompt').textContent=plan.reflection;$('reflection').value=now.note;
    $('steps').innerHTML=plan.map.map(step=>'<li>'+safe(step)+'</li>').join('');
    drawNodes();drawTrace();drawCompare();
    if(focus){
      $('challenge').focus({preventScroll:true});
      $('projects').scrollIntoView({block:'start'});
    }
  }
  function commit(vote){
    if($('review').open)$('review').close();
    const run=evaluate(now.order,now.values,now.last.id+1,vote);
    now.prior=now.last;now.last=run;now.compareStarter=false;
    // No draft, answer or reflection enters the Passport. Only a deliberate run counts.
    try{window.aperturePassport?.record('flowise',project,run.passed===run.tests.length)}
    catch{$('passport-note').textContent='Passport progress was unavailable. Keep a copy of your evidence below.'}
    now.caseIndex=run.tests.findIndex(t=>!t.ok);
    if(now.caseIndex<0)now.caseIndex=project==='workflow'?2:0;
    const active=$('projects').querySelector('[aria-current]');
    active.querySelector('span').textContent=run.passed===3?'✓':'0'+(Object.keys(model).indexOf(project)+1);
    setEdits();drawTrace();drawCompare();
    const section=$('trace-heading');
    section.setAttribute('tabindex','-1');section.focus({preventScroll:true});
    if(matchMedia('(max-width: 799px)').matches||section.getBoundingClientRect().top<0)section.scrollIntoView({block:'start'});
  }
  function runTests(){
    if(project==='workflow'&&now.order[0]==='draft'){
      const test=evaluate(now.order,now.values,now.last.id+1).tests[2];
      $('draft').innerHTML='<h3>Brief</h3><p>'+safe(plan.facts[0][1])+'</p><h3>Proposed notice</h3><p>'+safe(test.draft)+'</p>';
      $('review').showModal();return;
    }
    commit('wait');
  }
  function save(){
    if(changed())return;
    const lines=['APERTURE SCHOOL OF TECHNOLOGY','AI Engineering & Agent Development',plan.title,plan.goal,'','Local simulation with fixed examples. No model was called and nothing was sent.','',...plan.facts.map(f=>f.join(' · '))];
    const runs=[...new Set([now.starter,now.prior,now.last].filter(Boolean))];
    for(const r of runs){
      lines.push('',label(r)+' · '+tally(r)+' passed',...snapshot(r));
      for(const t of r.tests){
        lines.push('',(t.ok?'PASS':'CHECK')+' · '+t.name,'Input · '+t.input);
        t.trace.forEach((msg,j)=>lines.push((j+1)+'. '+r.steps[j].name+' → '+msg));
        lines.push('Output · '+t.reply,'Review · '+t.reason);
      }
    }
    lines.push('','What this test cannot show',plan.limit,'',plan.reflection,now.note||'Reflection left blank.','','Next build in Flowise Agentflow V2',...plan.map,$('transfer').querySelector('a').href);
    const url=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='aperture-'+project+'-run-'+now.last.id+'.txt';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    $('download-status').textContent='Requested the evidence file for '+label(now.last)+'. Check your downloads.';
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-project]');
    if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(project!==a.dataset.project){history.pushState(null,'',a.href);openProject(true)}
    else $('challenge').focus();
  });
  $('nodes').addEventListener('change',e=>{
    const key=e.target.dataset.rule;
    if(!now.order.includes(key)||!Object.hasOwn(plan.nodes[key].choices,e.target.value))return;
    now.values[key]=e.target.value;setEdits();
  });
  $('nodes').addEventListener('click',e=>{
    if(!e.target.closest('#swap'))return;
    now.order.reverse();drawNodes();$('swap').focus({preventScroll:true});
    $('edits').textContent=plan.nodes[now.order[0]].name+' now runs first. '+$('edits').textContent;
  });
  $('tests').addEventListener('click',e=>{
    const test=e.target.closest('[data-case]');
    if(test){now.caseIndex=Number(test.dataset.case);drawTrace();$('tests').children[now.caseIndex].focus({preventScroll:true})}
  });
  $('compare').addEventListener('click',e=>{
    if(!e.target.closest('#compare-to'))return;
    now.compareStarter=!now.compareStarter;drawCompare();$('compare-to').focus({preventScroll:true});
  });
  $('reset').addEventListener('click',()=>{
    now.order=plan.order.slice();now.values={...plan.defaults};drawNodes();
    $('edits').textContent=changed()?'Starter steps restored. Run to test them.':'Starter steps restored. Your test history and note remain.';
  });
  $('run').addEventListener('click',runTests);
  $('reject').addEventListener('click',()=>commit('reject'));
  $('approve').addEventListener('click',()=>commit('approve'));
  $('cancel').addEventListener('click',()=>commit('wait'));
  $('review').addEventListener('cancel',e=>{e.preventDefault();commit('wait')});
  $('save').addEventListener('click',save);
  $('reflection').addEventListener('input',()=>{now.note=$('reflection').value;$('download-status').textContent=''});
  window.addEventListener('popstate',()=>{if(project!==selected())openProject(true)});
  openProject();
})();
