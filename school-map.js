// Public project descriptions + the same local, prerequisite-aware evidence as Passport.
(() => {
  'use strict';
  const graph=window.aperturePassport.graph, $=id=>document.getElementById(id);
  const catalog=new Map(campSeason.tracks.map(c=>[c.image,c]));
  const node=new Map(graph.model.nodes.map(n=>[n.id,n]));
  const skills=graph.model.nodes.filter(n=>n.type==='skill').map(n=>n.id.slice(6));
  const label=id=>catalog.get(id).name;
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const title=step=>({predict:'Predict',diagnose:'Debug',transfer:'Transfer'}[step]||step.replace(/-/g,' ').replace(/^./,s=>s.toUpperCase()));
  const link=(id,step)=>'/passport?course='+id+(step?'&amp;step='+step:'')+'#learn';
  const related=id=>Array.from(new Set(graph.steps(id).flatMap(k=>graph.skillsFor(id,k))));
  const goal=$('goal'),focus=$('focus');
  for(const id of graph.ids)goal.add(new Option(label(id),id));
  for(const key of skills)focus.add(new Option(node.get('skill/'+key).title,key));
  function restore(){
    const params=new URLSearchParams(location.search);
    const recent=graph.results().filter(r=>r.tries&&!r.locked).sort((a,b)=>b.last-a.last)[0];
    goal.value=graph.ids.includes(params.get('course'))?params.get('course'):recent?.id||'flowise';
    focus.value=skills.includes(params.get('skill'))?params.get('skill'):related(goal.value)[0]||skills[0];
    paint();
  }
  function paint(){
    const id=goal.value,c=catalog.get(id),rows=new Map(graph.results().map(r=>[r.id,r]));
    const course=rows.get(id),next=graph.nextFor(id),path=[id];
    while(graph.prior[path[0]]&&!rows.get(path[0]).placed)path.unshift(graph.prior[path[0]]);
    const plan=path.map((key,i)=>{
      const r=rows.get(key);
      const status=r.locked?'Locked · finish '+label(graph.prior[key])+' or pass placement':
        [r.passed+' of '+r.total+' checks passed',r.placed?'Placement passed':'',r.review?'Review '+title(r.review):''].filter(Boolean).join(' · ');
      return '<li class="'+(next?.course===key?'now':r.done?'past':'')+'"><span class="dot">'+(r.done?'✓':i+1)+'</span><b>'+esc(label(key))+'</b><p class="muted">'+esc(status)+'</p></li>';
    }).join('');
    const guides=graph.from(id,'supports').map(k=>'<li><a href="/guides?project='+k.slice(6)+'">'+esc(node.get(k).title)+'</a></li>').join('');
    const checks=course.checks.map(k=>{
      let evidence='No attempts yet';
      if(k.record){
        evidence=course.locked?'Saved · credit waits for access':k.retry?(k.credited?'Review · pass retained':'Try again'):
          k.record.firstPass>1?'Passed on attempt '+k.record.firstPass:'Passed on first attempt';
      }
      return '<li>'+esc(title(k.step))+' · '+evidence+'</li>';
    }).join('');
    const action=next?'<a class="action" href="'+link(next.course,next.step)+'">'+
      (next.reason==='review'?'Review':next.reason==='prerequisite'?'Start with':'Continue')+' '+esc(label(next.course))+' · '+esc(title(next.step))+' →</a>':
      '<p>All checks passed. Try one of the related projects below.</p>';
    const i=graph.practice(id);
    $('project').innerHTML='<section class="hero"><div><span class="k">'+esc(c.level)+' · Ages '+c.ages.join('–')+'</span><h2>'+esc(c.name)+'</h2><p>'+esc(c.story)+'</p><p class="build"><b>What you’ll make</b><br>'+esc(c.output)+'</p></div><img alt="" src="/'+c.art+'-small.webp"></section>'+
      '<div class="columns"><section class="plate"><span class="k">Your path</span><h2>What comes next</h2><ol class="steps">'+plan+'</ol>'+action+
      (course.locked?'<p><a href="'+link(id)+'">Already know the basics? Try placement →</a></p>':'')+
      (i>=0?'<p><a href="/studios?lab='+i+'">Try '+esc(graph.labs[i])+' in the studio →</a></p>':'')+
      (guides?'<details><summary>Project guides ('+graph.from(id,'supports').length+')</summary><ul>'+guides+'</ul></details>':'')+'</section>'+
      '<section class="plate proof"><span class="k">Family view</span><h2>Show your reasoning</h2><p><b>Test</b><br>'+esc(c.goal)+'</p><p><b>Defend</b><br>What did you change when this happened? “'+esc(c.delay)+'” Show one result that supports your choice.</p><details><summary>'+course.passed+' of '+course.total+' project checks passed</summary><ul>'+checks+'</ul></details></section></div>';
    const group=graph.skillState(focus.value,id);
    $('skillTitle').textContent=group.title;
    $('skillList').innerHTML=group.items.map(item=>{
      const {course:key,step,status}=item,r=rows.get(key);
      const labelText={locked:'Needs '+label(graph.prior[key]||key),passed:'Passed',retry:'Review',new:'Ready to try'}[status];
      const dest=r.locked?graph.nextFor(key):{course:key,step};
      return '<a href="'+link(dest.course,dest.step)+'"'+(key===id?' aria-current="true"':'')+'><small>'+esc(labelText)+'</small><h3>'+esc(label(key))+'</h3><p>'+esc(item.task)+'</p><progress value="'+r.passed+'" max="'+r.total+'" aria-label="Project checks"></progress><small>'+r.passed+' / '+r.total+' project checks · '+(r.locked?'Start prerequisite':esc(title(step)))+' →</small></a>';
    }).join('');
    // Only a deliberate adult choice opens coaching. Progress never changes prices.
    const family=document.createElement('details');
    const chosen=related(id).includes(focus.value)?focus.value:related(id)[0];
    const matched=graph.links('skill/'+chosen,'applies')[0];
    if(matched){
      const prices=graph.links(matched,'coaching').map(k=>node.get(k))
        .map(o=>'$'+o.usd+' for '+o.minutes+' minutes').join(' · ');
      family.innerHTML='<summary>For families · Interview prep</summary><p>Practice explaining “'+esc(node.get('skill/'+chosen).title)+'” in a new setting. Optional coaching costs '+prices+'.</p><a href="/internship-prep?project='+id+'&amp;skill='+chosen+'">See the session and practice case →</a>';
      document.querySelector('.proof').append(family);
    }
    $('skill').hidden=false;
    $('update').textContent=group.items.filter(t=>t.status==='passed'||t.status==='retry'&&t.record.firstPass).length+' of '+group.items.length+' checks passed for “'+group.title+'”.';
  }
  function change(){history.pushState(null,'','?course='+goal.value+'&skill='+focus.value);paint()}
  goal.onchange=()=>{focus.value=related(goal.value)[0]||focus.value;change()};
  focus.onchange=change;
  window.addEventListener('popstate',restore);
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('aperture-passport:v1:'))paint()});
  window.addEventListener('passport:change',paint);
  window.addEventListener('pageshow',e=>{if(e.persisted)paint()});
  restore();
})();
