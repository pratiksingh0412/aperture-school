/* School graph: a directed, typed curriculum. Only requires edges affect admission.
   Evidence stays in the existing browser ledger. Graph exports never include records. */
function schoolGraph(schema, read) {
  const ensure=(value,why)=>{if(!value)throw new Error('School graph: '+why)};
  const dictionary=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string'&&x.trim().length>0;
  const slug=x=>typeof x==='string'&&/^[a-z][a-z0-9-]*$/.test(x);
  const stepId=x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x);
  ensure(dictionary(schema)&&typeof read==='function','schema and ledger required');
  const {courses, prerequisites, guides}=schema;
  ensure([courses,prerequisites,guides].every(dictionary)&&Object.keys(courses).length&&
    [schema.labs,schema.routes,schema.paths,schema.skills].every(Array.isArray),'invalid schema');
  // Own all arrays retained by the graph. The caller may still edit its curriculum.
  const labs=[...schema.labs],routes=[...schema.routes],paths=[],skills=new Map();
  const nodes=new Map(), edges=[], outgoing=new Map(), incoming=new Map();
  const deep=x=>{
    if(x && typeof x==='object' && !Object.isFrozen(x)){
      for(const v of Object.values(x))deep(v);
      Object.freeze(x);
    }
    return x;
  };
  function add(id,type,props={}){
    ensure(id&&!nodes.has(id),'duplicate or missing node '+id);
    nodes.set(id,deep({id,type,...props}));
    incoming.set(id,new Map());outgoing.set(id,new Map());
  }
  const relations={
    requires:['course','course'],includes:['course','check'],evidence:['check','award'],
    placement:['placement','course'],practice:['studio','course'],suggests:['studio','studio'],
    supports:['guide','course'],practices:['check','skill'],planning:['guide','plan'],
    applies:['skill','guide'], coaching:['guide','offer']
  };
  function connect(source,target,type){
    const [s,t]=relations[type];
    ensure(source!==target&&nodes.get(source)?.type===s&&nodes.get(target)?.type===t,
      'invalid '+type+' link '+source+' -> '+target);
    const index=(map,a,b)=>{
      const set=map.get(a);
      if(!set.has(type))set.set(type,[]);
      ensure(!set.get(type).includes(b),'duplicate '+type+' edge');
      set.get(type).push(b);
    };
    index(outgoing,source,target);index(incoming,target,source);
    edges.push(Object.freeze({source,target,type}));
  }
  const links=(id,type)=>[...(outgoing.get(id)?.get(type)||[])];
  const from=(id,type)=>[...(incoming.get(id)?.get(type)||[])];
  const ids=Object.keys(courses);
  for(const id of ids){
    const keys=courses[id];
    ensure(slug(id)&&Array.isArray(keys)&&keys.length>=4&&new Set(keys).size===keys.length&&
      ['predict','diagnose','transfer','placement'].every((k,i)=>keys[i]===k),'invalid checks for '+id);
    add(id,'course');add(id+'/award','award');
    for(const step of keys){
      ensure(stepId(step),'invalid step');
      const key=id+'/'+step;
      if(step==='placement'){
        // Legacy ledgers list this key for every course. Only gated courses offer it.
        if(Object.prototype.hasOwnProperty.call(prerequisites,id)){
          add(key,'placement');connect(key,id,'placement');
        }
      }else{
        add(key,'check',{course:id,step});
        connect(id,key,'includes');connect(key,id+'/award','evidence');
      }
    }
  }
  for(const [id,parent] of Object.entries(prerequisites))connect(parent,id,'requires');
  const prior=Object.create(null);
  for(const id of ids){
    const parent=from(id,'requires')[0];
    if(parent)prior[id]=parent;
  }
  for(const id of ids){
    const seen=new Set();
    for(let cursor=id;cursor;cursor=prior[cursor]){
      ensure(!seen.has(cursor),'cyclic prerequisites at '+cursor);
      seen.add(cursor);
    }
  }
  ensure(labs.length===routes.length&&labs.every(text)&&new Set(routes).size===routes.length,'studio routes');
  labs.forEach((title,j)=>{add('lab'+j,'studio',{title});connect('lab'+j,routes[j],'practice')});
  for(const pair of schema.paths){
    ensure(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger),'invalid studio path');
    connect('lab'+pair[0],'lab'+pair[1],'suggests');
    paths.push([...pair]);
  }
  for(const [id,guide] of Object.entries(guides)){
    ensure(slug(id)&&text(guide?.title),'invalid guide '+id);
    const {title,course}=guide;
    const ref='guide/'+id;
    add(ref,'guide',{title});
    if(course!==null)connect(ref,course,'supports');
    for(const step of ['sequence','schedule','review']){
      add(ref+'/'+step,'plan');connect(ref,ref+'/'+step,'planning');
    }
  }
  for(const skill of schema.skills){
    ensure(slug(skill?.id)&&text(skill.title)&&Array.isArray(skill.items)&&skill.items.length,'invalid skill');
    const ref='skill/'+skill.id;
    add(ref,'skill',{title:skill.title});
    const items=[];
    for(const item of skill.items){
      ensure(slug(item?.course)&&stepId(item.step)&&text(item.task),'invalid task in '+ref);
      const {course,step,task}=item;
      connect(course+'/'+step,ref,'practices');
      items.push({course,step,task});
    }
    skills.set(skill.id,{title:skill.title,items});
  }
  // A case is a free-standing practice option. Offers are leaves, with no path
  // to admission, evidence, earned credits or award calculations.
  if(schema.interviews!=null){
    const {offers,cases}=schema.interviews||{};
    ensure(Array.isArray(offers)&&offers.length&&dictionary(cases),'missing interview catalog');
    const matches=new Set();
    for(const offer of offers){
      const {id,title,minutes,usd}=offer;
      ensure(slug(id)&&text(title)&&Number.isSafeInteger(minutes)&&minutes>0&&
        Number.isSafeInteger(usd)&&usd>0,'invalid session');
      add('offer/'+id,'offer',{title,minutes,usd});
    }
    for(const [key,list] of Object.entries(cases)){
      ensure(slug(key)&&Array.isArray(list)&&list.length,'invalid case');
      const guide='guide/advanced-'+key;
      for(const skill of list){
        ensure(slug(skill)&&!matches.has(skill),'duplicate skill referral');
        connect('skill/'+skill,guide,'applies');
        matches.add(skill);
      }
      for(const offer of offers)connect(guide,'offer/'+offer.id,'coaching');
    }
    ensure(matches.size===skills.size,'unmapped skill');
  }
  const model=deep({schema:'aperture.school/1',nodes:[...nodes.values()],edges});
  const known=id=>nodes.get(id)?.type==='course';
  const steps=id=>links(id,'includes').map(k=>nodes.get(k).step);
  // An evaluation reads each contributing record at most once, including ancestors.
  function evaluate(){
    const memo=new Map();
    function result(id){
      if(!known(id))return null;
      if(memo.has(id))return memo.get(id);
      const parent=prior[id],placed=!!parent&&!!read(id,'placement')?.firstPass;
      const locked=!!parent&&!placed&&!result(parent).done;
      const checks=steps(id).map(step=>{
        // Freeze only the snapshot, including a copy of each bounded history pair.
        const entry=read(id,step);
        const record=entry?{tries:entry.tries,firstPass:entry.firstPass,last:entry.last,at:entry.at,
          history:entry.history?.map(pair=>pair.slice())||[]}:null;
        return {step,record,credited:!locked&&!!record?.firstPass,retry:!locked&&record?.last===false};
      });
      const total=checks.length,passed=checks.filter(c=>c.credited).length;
      const review=checks.filter(c=>c.retry).sort((a,b)=>b.record.at-a.record.at)[0]?.step||null;
      const done=!locked&&total>0&&passed===total;
      const state=deep({id,locked,placed,total,passed,done,checks,review,
        steps:checks.map(c=>c.step),tries:checks.reduce((n,c)=>n+(c.record?.tries||0),0),
        last:Math.max(0,...checks.map(c=>c.record?.at||0)),
        next:locked?null:review||checks.find(c=>!c.credited)?.step||null,
        banked:locked?checks.filter(c=>c.record?.firstPass).length:0});
      memo.set(id,state);return state;
    }
    return result;
  }
  const result=id=>evaluate()(id);
  const ready=id=>result(id)?.locked===false;
  const complete=id=>result(id)?.done===true;
  function nextIn(id,lookup){
    let state=lookup(id);
    if(!state)return null;
    while(state.locked)state=lookup(prior[state.id]);
    return state.next?{course:state.id,step:state.next,reason:state.id!==id?'prerequisite':state.review?'review':'practice'}:null;
  }
  const nextFor=id=>nextIn(id,evaluate());
  // Associations describe what a task practices, not measured independence.
  function skillState(key,focus){
    const skill=skills.get(key);
    if(!skill)return null;
    const lookup=evaluate();
    const items=skill.items.map(item=>{
      const state=lookup(item.course);
      const {record,retry,credited}=state.checks.find(c=>c.step===item.step);
      return {...item,record,credited,status:state.locked?'locked':retry?'retry':credited?'passed':'new'};
    });
    const recent=items.filter(i=>i.status==='retry').sort((a,b)=>b.record.at-a.record.at)[0];
    const active=items.find(i=>i.course===focus);
    const candidate=recent||items.find(i=>i.status==='new'&&i.course!==focus)||items.find(i=>i.status==='new');
    const blocked=items.find(i=>i.status==='locked');
    let next=null;
    if(candidate)next={course:candidate.course,step:candidate.step,task:candidate.task,
      reason:recent?'review':active?.status==='passed'&&focus!==candidate.course?'another-project':'practice'};
    else if(blocked)next={...nextIn(blocked.course,lookup),reason:'prerequisite',forCourse:blocked.course};
    return deep({id:key,title:skill.title,items,next});
  }
  return deep({model,prior,ids,paths,labs,routes,links,from,steps,ready,complete,result,nextFor,
    results:()=>ids.map(evaluate()),skillState,guideCourse:id=>links('guide/'+id,'supports')[0]||'',
    practice:id=>routes.indexOf(id),skillsFor:(id,step)=>links(id+'/'+step,'practices').map(k=>k.slice(6))});
}
