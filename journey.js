(()=>{
const bar=document.querySelector('.ac-bar');
if(!bar||new URLSearchParams(location.search).has('project'))return;
const paths=[
['energy','Energy','Afterglow Grid','How much battery power can you use tonight and still keep a reserve?','A six-hour dispatch chart','Check sensor data|Flag a suspect reading and explain your correction.|track-1','Balance the grid|Compare forecast and actual demand for six hours. Mark the lowest reserve.|kit-afterglow-grid','Defend the choice|Show the chart, your reserve rule and one scenario that breaks it.|plan-portfolio'],
['interview','Internship','The whiteboard interview','A sensor stops reporting. Should the screen still show an empty seat?','A system diagram and a two-minute explanation','Trace the outage|Sketch how a reading travels from sensor to screen.|plan-review','Challenge the design|Use a repeated message to test whether an action runs twice.|plan-operations-pilot','Present your fix|Draw the revised flow and explain one trade-off to a reviewer.|plan-portfolio'],
['operations','Operations','Protecting the Center','Can a learning center add another class without overloading its coaches?','A staffing proposal and a launch decision','Map capacity|Practice with a repair hub. Adapt its staffing limits to a class schedule.|plan-tools','Test a delay|Compare launch options when one site falls behind.|plan-project-prompts','Make the call|Use the center dashboard to identify one risk and propose a measurable pilot.|https://protecting-the-center.netlify.app/'],
['launch','Project management','Three-site launch','Your supplier is late. Which tasks can move without risking the pilot?','A revised timeline and a budget decision','Set a baseline|Sketch the dependencies and locate the longest chain.|demo-launch-simulator','Compare recovery plans|Change the delay. Record the new finish date and extra cost.|plan-project-management','Brief the team|Compare three options and explain when to switch plans.|plan-project-prompts'],
['rover','Robotics','Rover Rescue Mission','Can your rover reach the beacon and still get home?','A tested route and a rescue demo','Plan the route|Calculate the cost of both legs before driving.|engineering-rover','Run the test|Drive the course and compare the result with your prediction.|demo-rover-lab','Document the fix|Show a failed run, a change and the result of a repeat test.|plan-portfolio']
];
const box=document.createElement('section');box.className='journey';box.id='pathways';bar.before(box);
bar.id='catalog';let p=paths.find(x=>x[0]===new URLSearchParams(location.search).get('pathway'))||paths[0],mode=0;
const flags={};
box.innerHTML='<header><h2>Choose a project pathway.</h2><a href="#catalog">Browse all guides ↓</a></header><div class="jPick">'+paths.map(([k,label],i)=>'<button data-p="'+i+'">'+label+'</button>').join('')+'</div><div class="jHero"><div></div><article></article></div><div class="jTools"><div><button data-m="0">Timeline</button><button data-m="1">Task board</button></div><output></output></div><div class="jSteps"></div><footer>Progress stays in this browser. <a href="/project-planner">Open project planner →</a></footer>';
const q=s=>box.querySelector(s);
function render(){
 const [key,label,name,question,result,...steps]=p;
 if(!flags[key]){try{flags[key]=JSON.parse(localStorage.getItem('journey:'+key))}catch{}if(!flags[key])flags[key]=[false,false,false]}
 const done=flags[key],next=done.indexOf(false),n=done.filter(Boolean).length;
 box.querySelectorAll('button[data-p]').forEach((b,i)=>b.setAttribute('aria-pressed',paths[i]===p));
 box.querySelectorAll('button[data-m]').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
 q('.jHero').dataset.key=key;
 q('article').innerHTML='<small>'+label+' / 03 stages</small><h3>'+name+'</h3><p>'+question+'</p><strong>Portfolio piece</strong><br>'+result;
 q('output').textContent=n===3?'Ready to present':n+' of 3 complete';
 const cards=steps.map((s,i)=>{
 const [title,detail,id]=s.split('|'),url=id.startsWith('https')?id:'/guides?project='+id;
 return '<article class="'+(done[i]?'finished':next===i?'current':'')+'"><small>0'+(i+1)+' / '+(done[i]?'Complete':next===i?'Up next':'Later')+'</small><h4>'+title+'</h4><p>'+detail+'</p><a href="'+url+'">'+(id.startsWith('https')?'Open case study ↗':'Open guide →')+'</a><label><input data-i="'+i+'" type="checkbox" '+(done[i]?'checked':'')+'> Step complete</label></article>'
 });
 q('.jSteps').classList.toggle('board',!!mode);
 q('.jSteps').innerHTML=mode?['Queued','Current','Complete'].map((t,j)=>'<div><strong>'+t+'</strong>'+(cards.filter((_,i)=>(done[i]?2:i===next?1:0)===j).join('')||'<p>—</p>')+'</div>').join(''):cards.join('');
}
box.onclick=e=>{const d=e.target.dataset;if(d.p!=null){p=paths[d.p];const u=new URL(location.href);u.searchParams.set('pathway',p[0]);history.replaceState(null,'',u);render()}if(d.m!=null){mode=+d.m;render()}};
box.onchange=e=>{const i=e.target.dataset.i;flags[p[0]][i]=e.target.checked;try{localStorage.setItem('journey:'+p[0],JSON.stringify(flags[p[0]]))}catch{q('footer').firstChild.textContent='Progress is temporary. '}render();q('[data-i="'+i+'"]').focus({preventScroll:true})};
render();
if(location.hash==='#pathways')box.scrollIntoView();
})();
