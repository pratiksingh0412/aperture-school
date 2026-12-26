// Optional adult-selected planning. No reading of grades, identity, or booking history.
(() => {
  'use strict';
  const root=document.getElementById('interview-match'), graph=window.aperturePassport?.graph;
  if(!root||!graph||typeof campSeason==='undefined')return;
  const tracks=new Map(campSeason.tracks.map(c=>[c.image,c]));
  const nodes=new Map(graph.model.nodes.map(n=>[n.id,n]));
  const cases={
    retry:['Why did a repeated request create two bookings?','Bring a before-and-after log. Explain how you distinguished a retry from a second request.'],
    release:['Which task could move without delaying the demo?','Show a diagram of dependencies. Point out the choice that kept the demo usable.'],
    quality:['What would it cost to miss an urgent request?','Bring one false alarm and one missed case. Defend how you weighted them.'],
    capacity:['Can the team keep up when demand rises?','Sketch the bottleneck. Name the assumption that would change your estimate.'],
    latency:['How could an average hide a slowdown?','Show a slow run beside a typical run. Explain which measurement you would trust.'],
    funnel:['Did the new checkout actually improve conversion?','Show who counted in each group. Explain what else could account for the difference.']
  };
  const skills=id=>[...new Set(graph.steps(id).flatMap(step=>graph.skillsFor(id,step)))];
  const p=new URLSearchParams(location.search);
  const style=document.createElement('style');
  style.textContent=`
  #interview-match {background:#10221e;color:#fff;padding:clamp(32px,5vw,74px) 0}
  #interview-match .im-grid {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:center;gap:7%}
  #interview-match label{display:grid;font-size:14px;gap:6px;margin-top:15px;color:#c6ddd5}
  #interview-match select{min-width:0;max-width:100%;width:100%;padding:12px 9px;border:1px solid #8caaa0;background:#203d35;color:#fff;border-radius:12px;font:inherit;font-size:16px}
  #interview-match h2{font-size:clamp(29px,3vw,44px);color:#fff;letter-spacing:-.04em;line-height:1.06}
  #interview-match .im-label{font-size:13px;font-weight:700;color:#91e7c4;margin:0 0 12px}
  #interview-match #im-prep{margin:17px 0;color:#d3e3dc}
  #interview-match a{color:#ffdf87}
  #interview-match h3{font-size:clamp(26px,2.4vw,35px);line-height:1.12;letter-spacing:-.035em;color:white}
  @media(max-width:740px){#interview-match .im-grid{grid-template-columns:minmax(0,1fr);gap:30px}}
  `;
  document.head.append(style);
  root.innerHTML=`<section class="wrap im-grid" aria-labelledby="im-title">
    <div><p class="im-label">Practice before you book</p><h2 id="im-title">Try a question from your field.</h2>
    <label>Choose a project<select id="im-project"></select></label><label>Pick a skill to explain<select id="im-skill"></select></label></div>
    <div aria-live="polite" aria-atomic="true"><p class="im-label" id="im-title-case"></p><h3 id="im-question"></h3><p id="im-prep"></p><a id="im-link">Open the practice case →</a></div></section>`;
  const el=id=>root.querySelector('#im-'+id),project=el('project'),skill=el('skill');
  for(const id of graph.ids)if(tracks.has(id)&&skills(id).length)project.add(new Option(tracks.get(id).name,id));
  function show(){
    const guide=graph.links('skill/'+skill.value,'applies')[0], key=guide?.slice('guide/advanced-'.length);
    if(!guide || !Object.hasOwn(cases,key)){root.hidden=true;return}
    el('title-case').textContent=nodes.get(guide).title;
    el('question').textContent=cases[key][0];
    el('prep').textContent=cases[key][1];
    el('link').href='/internship-lab?case='+key;
    root.hidden=false;
  }
  function choose(requested){
    skill.replaceChildren();
    const available=skills(project.value);
    for(const key of available)skill.add(new Option(nodes.get('skill/'+key).title,key));
    if(available.includes(requested))skill.value=requested;
    show();
  }
  project.value=graph.ids.includes(p.get('project'))?p.get('project'):'python';
  project.onchange=()=>choose();
  skill.onchange=show;
  choose(p.get('skill'));
})();
