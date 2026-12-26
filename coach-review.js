(()=>{
'use strict';
const topics={
  software:['Software engineering','Show an input that used to fail and the smallest change that fixes it.','What test would catch this bug if it came back?','Write a test for an edge case.','Estimate the work behind a repair.','Explain a code change with a failing and passing example.','engineering-rover'],
  robotics:['Robotics','Mark the instant the robot leaves the expected route. Bring both runs.','How would you distinguish a bad sensor reading from a bad instruction?','Trace a sensor reading to a turn.','Plan a repeatable control run.','Defend a decision with the route log.','robot'],
  data:['Data science and AI','Bring a case your model got wrong and a case it got right.','How might a different sample change your recommendation?','Recognize when a prediction is unreliable.','Select a fair comparison group.','Explain uncertainty in everyday language.','engineering-vision'],
  management:['Project management','Bring the first plan and the revision you made when a test failed.','Which commitment would you change first, and who needs to know?','Read a test result before changing scope.','Find a dependency that affects the deadline.','Give a concise project update with a next step.','plan-project-planner'],
  sports:['Sports analytics','Bring a shot chart or replay log with one disputed call.','Would the same decision hold with a different game situation?','Calculate a rate from game events.','Define a consistent process for tagging plays.','Explain a recommendation and its limits to a coach.','replay']
};
function body(k){
 const [name,prep,ask,c,p,e,key]=topics[k];
 return `<p>${prep}</p><blockquote>“${ask}”</blockquote>
  <details class="as-goals"><summary>What your student will improve</summary><dl><div><dt>Technical skills</dt><dd>${c}</dd></div><div><dt>Project management</dt><dd>${p}</dd></div><div><dt>Communication</dt><dd>${e}</dd></div></dl></details>
  <div class="ar-links"><a href="/guides?project=${key}">Prepare with a project →</a><button type="button" data-coach-save>Save questions ↓</button></div>`;
}
function home(){
 return `<section id="coach-review" class="ar-coach" aria-labelledby="ar-title"><div>
 <span class="as-kicker">Academic advising</span><h2 id="ar-title">Industry coaching</h2>
 <p>Bring a project to a conversation with a coach. Practice explaining one technical decision, respond to feedback and agree on what to improve next.</p>
 <a href="/contact?topic=coaching" class="ar-request">Request a coach →</a>
 <small>Parents and adult learners can request a field. Aperture confirms the coach’s experience, availability and fee before scheduling.</small></div>
 <div class="ar-practice"><label>Practice a project review<select data-coach-topic>${Object.entries(topics).map(([key,[name]])=>`<option value="${key}">${name}</option>`).join('')}</select></label>
 <div data-coach-brief aria-live="polite">${body('software')}</div></div></section>`;
}
function mount(){
 const root=document.querySelector('#coach-review');
 if(!root||root.dataset.ready)return;
 root.dataset.ready='1';
 const list=root.querySelector('select');
 list.addEventListener('change',()=>{root.querySelector('[data-coach-brief]').innerHTML=body(list.value)});
 root.addEventListener('click',e=>{
  if(!e.target.closest('[data-coach-save]'))return;
  const [name,prep,ask,c,p,proof]=topics[list.value];
  const url=URL.createObjectURL(new Blob([['Aperture School of Technology',name,'',prep,ask,'','What I observed','','What I changed','','What I would try next','','Review criteria',c,p,proof,'','Use sample data and leave out private information.'].join('\n')],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Aperture-'+list.value+'-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 });
}
window.apertureCoach=Object.freeze({home,mount});
})();
