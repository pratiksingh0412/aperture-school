
function community(page) {
 const tabs = {projects:'Projects',portfolio:'Portfolio',review:'Review',share:'Share'};
 const pages = {
  projects: `<h1>Community project</h1><div class="create-band"><a href="#delivery">Commercial case study →</a><a href="#pace/own">Bring your own project →</a></div><div class="story"><div class="scene library" role="img" aria-label="Seat counter prototype at a library"></div><article><h2>Library Seat Finder</h2><p>6–8 hours · Occupancy sensor and e-ink display</p><p><strong>Library goal</strong> — Give readers a reliable seat count, even when the sensor connection drops.</p><details><summary>View brief</summary><p>Build a display that hides stale readings after two seconds. Disconnect the sensor, record the result and confirm that a fresh reading restores the count.</p></details><p><a class="button" href="#portfolio">Meet the student →</a></p></article></div>`,
  review: `<h1>Project defense</h1><h2>What if a sensor goes offline?</h2><p>“I unplugged the sensor. The old count stayed on screen, so I added a timeout.” — Maya</p><div class="story"><div id="device" class="scene connected" role="img" aria-label="Simulated seat display"></div><article><span class="label">Simulated sensor</span><h2 id="reading" aria-live="polite">12 seats available</h2><button id="disconnect">Disconnect sensor</button><p id="test-log" role="status">Connected · Receiving fresh readings</p><a href="#share">Preview sharing →</a></article></div>`,
  share: `<h1>Sharing preview</h1><div class="controls"><label>Audience <select id="audience"><option>School</option><option>Employer</option></select></label><label><input type="checkbox" checked id="include-test"> Include disconnect test</label></div><article class="panel" id="public-copy"><span class="label" id="recipient"></span><h2>Library Seat Finder</h2><p>Maya Chen · Fictional student project</p><p id="summary"></p><p id="test-copy">Disconnect test · After two seconds without a fresh reading, the display switches to “Availability unknown.”</p></article><p>Only the preview above appears in the downloadable copy. Private notes stay out.</p><button id="save-case">Download portfolio page</button>`
 };
 return '<nav class="project-nav" aria-label="Community project">'+Object.entries(tabs).map(([key,title])=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${title}</a>`).join('')+'</nav><section class="community"><span class="label">Fictional project · Local preview</span>'+pages[page]+'</section>';
}
function setupCommunity(page) {
 if(page==='review'){
  const control=document.querySelector('#disconnect');
  const log=document.querySelector('#test-log');
  const display=document.querySelector('#device');
  const reading=document.querySelector('#reading');
  control.onclick=()=>{
   if(display.classList.contains('offline')){
    display.className='scene connected';
    reading.textContent='12 seats available';
    log.textContent='Reconnected · Fresh reading restored';
    control.textContent='Disconnect sensor';
    return;
   }
   control.disabled=true;
   log.textContent='Signal lost · Waiting two seconds';
   setTimeout(()=>{
    display.className='scene offline';
    reading.textContent='Availability unknown';
    log.textContent='Simulated disconnect test passed · Stale count hidden';
    control.disabled=false;
    control.textContent='Reconnect sensor';
   },2000);
  };
 }
 if(page==='share'){
  const audience=document.querySelector('#audience');
  const include=document.querySelector('#include-test');
  const update=()=>{
   document.querySelector('#recipient').textContent=audience.value+' edition';
   document.querySelector('#summary').textContent=audience.value==='School'?
    'I learned to test a team prototype by deliberately interrupting its sensor signal. Our team used that finding to make the library display more reliable.':
    'I implemented a timeout for stale sensor readings and tested the offline and recovery states of our team’s e-ink display.';
   document.querySelector('#test-copy').hidden=!include.checked;
  };
  audience.onchange=include.onchange=update;
  update();
  document.querySelector('#save-case').onclick=()=>{
   const copy=document.querySelector('#public-copy').cloneNode(true);
   copy.querySelectorAll('[hidden]').forEach(item=>item.remove());
   const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Library Seat Finder</title><style>body{max-width:650px;margin:10% auto;padding:20px;background:#faf5e9;color:#183b2e;font:19px/1.6 Georgia}</style><main>'+copy.outerHTML+'</main></html>';
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));
   link.download='Maya-'+audience.value+'.html';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  };
 }
}

function mountChallenges() {
  const match = location.hash.match(/^#project\/([0-6])$/);
  const workspace = location.hash === '#workspace/robot';
  const root = document.getElementById('app');
  if ((!match && !workspace) || !root || root.querySelector('#project-challenge')) return;
  const project = workspace ? 4 : Number(match[1]);
  const challenge = buildfolioChallenges[project];
  const panel = document.createElement('details');
  panel.className = 'panel challenge-panel';
  panel.id = 'project-challenge';
  panel.open = project === 4 && !workspace;
  panel.innerHTML = `
    <summary>Try a simulation · ${challenge.title}</summary>
    <p>${challenge.question}</p>
    <label for="challenge-choice">${challenge.label}</label>
    <select id="challenge-choice">${challenge.choices.map(([value, label]) =>
      `<option value="${value}">${label}</option>`).join('')}</select>
    <p id="challenge-result" aria-live="polite"></p>
    <div class="challenge-table" tabindex="0" role="region" aria-label="Illustrative results">
      <table><caption>Simulated observations</caption><thead></thead><tbody></tbody></table>
    </div>
    <p class="challenge-note"></p>
    <button type="button" class="secondary" id="challenge-download">Download simulated evidence (CSV)</button>
    <p class="small">Practice only. Keep the settings, results and one limitation with your write-up. Real project reviews need your own test evidence.</p>`;

  const choice = panel.querySelector('#challenge-choice');
  const activeChoice = () => challenge.choices[choice.selectedIndex];
  const paint = () => {
    const result = challenge.run(activeChoice()[0]);
    panel.querySelector('#challenge-result').textContent = result.metric;
    panel.querySelector('.challenge-note').textContent = result.note;
    panel.querySelector('thead').innerHTML = '<tr>' + result.columns.map(title =>
      `<th scope="col">${title}</th>`).join('') + '</tr>';
    panel.querySelector('tbody').innerHTML = result.rows.map(([key, ...values]) =>
      `<tr><th scope="row">${key}</th>${values.map(value =>
        `<td>${value}</td>`).join('')}</tr>`).join('');
  };
  choice.addEventListener('change', paint);
  panel.querySelector('#challenge-download').onclick = () => {
    const [value, label] = activeChoice();
    const {columns, rows, metric} = challenge.run(value);
    const table = [
      ['Source', 'Decision', 'Summary', ...columns],
      ...rows.map(row => ['Simulation · ' + challenge.title, label, metric, ...row])
    ];
    const csv = table.map(row => row.map(cell =>
      '"' + String(cell).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    link.download = `simulation-project-${project}-${value}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  // Keep the read-only workspace replay independent of the student's simulation.
  const staticTrialPanel = project === 4 && !workspace && root.querySelector('.trial-table')?.closest('.panel');
  if (staticTrialPanel) staticTrialPanel.replaceWith(panel);
  else {
    const anchor = root.querySelector(workspace ? ':scope > .panel' : ':scope > .grid');
    if (anchor) anchor.after(panel);
    else root.append(panel);
  }
  paint();
}
(() => {
  'use strict';

  // Coordinates are percentages of the schematic, independent of walking times.
  const locations = {
    Library: [11, 50],
    Quad: [32, 28],
    Lab: [32, 72],
    Garden: [59, 10],
    Studio: [59, 90],
    Union: [63, 50],
    Gate: [89, 28],
    Dorms: [89, 72]
  };
  const paths = [
    ['Library', 'Quad', 2, true],
    ['Library', 'Lab', 4],
    ['Quad', 'Lab', 2],
    ['Quad', 'Union', 2],
    ['Lab', 'Union', 3],
    ['Quad', 'Garden', 3],
    ['Garden', 'Gate', 2],
    ['Gate', 'Union', 3],
    ['Lab', 'Studio', 2],
    ['Studio', 'Dorms', 3],
    ['Union', 'Dorms', 2, true],
    ['Gate', 'Dorms', 4],
    ['Garden', 'Union', 4],
    ['Studio', 'Union', 3]
  ].map(([a, b, minutes, stairs = false], id) => ({a, b, minutes, stairs, id}));

  function compareRoutes(a, b) {
    if (a.time !== b.time) return a.time - b.time;
    if (a.edges.length !== b.edges.length) return a.edges.length - b.edges.length;
    const left = a.route.join('/');
    const right = b.route.join('/');
    return left < right ? -1 : left > right ? 1 : 0;
  }

  function shortestRoute(start, end, stop = '', stepFree = false, closed = new Set()) {
    // Dijkstra over (location, visited required stop). With 16 possible states,
    // a small ordered queue keeps the example readable without a heap library.
    const queue = [{route:[start], time:0, edges:[], stopped:!stop || start === stop}];
    const visited = new Set();
    while (queue.length) {
      queue.sort(compareRoutes);
      const current = queue.shift();
      const node = current.route.at(-1);
      const key = node + '/' + current.stopped;
      if (visited.has(key)) continue;
      visited.add(key);
      if (node === end && current.stopped) return current;
      for (const edge of paths) {
        if (closed.has(edge.id) || (stepFree && edge.stairs)) continue;
        if (edge.a !== node && edge.b !== node) continue;
        const next = edge.a === node ? edge.b : edge.a;
        queue.push({
          route: [...current.route, next],
          time: current.time + edge.minutes,
          edges: [...current.edges, edge.id],
          stopped: current.stopped || next === stop
        });
      }
    }
    return null;
  }

  function routeDrawing() {
    const lines = paths.map(edge => {
      const [x1, y1] = locations[edge.a];
      const [x2, y2] = locations[edge.b];
      return `<line id="pf-line-${edge.id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" vector-effect="non-scaling-stroke"/>`;
    });
    const buttons = paths.map(edge => {
      const [x1, y1] = locations[edge.a];
      const [x2, y2] = locations[edge.b];
      const label = `Close ${edge.a}–${edge.b}, ${edge.minutes} minutes${edge.stairs?', stairs':''}`;
      return `<button type="button" id="pf-edge-${edge.id}" data-edge="${edge.id}"
        class="pf-edge" style="left:${(x1+x2)/2}%;top:${(y1+y2)/2}%"
        aria-label="${label}" aria-pressed="false"></button>`;
    });
    const nodes = Object.entries(locations).map(([name,[x,y]]) =>
      `<span class="pf-node" data-location="${name}" style="left:${x}%;top:${y}%">${name}</span>`
    );
    return `<div class="pf-map" role="group" aria-label="Campus paths. Press a numbered path to close it, or a cross to reopen it.">
      <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path fill="#dce8cf" d="M0 0H34L28 18Q25 24 14 26L0 43Z M71 100L79 84L100 81V100Z"/>
        <path fill="#c2dfde" d="M0 77Q8 60 15 83T46 100H0Z"/>
        <path fill="#e2e9d1" d="M35 31L57 15L58 42Z M35 70L56 57L57 84Z"/>
        <g stroke-linecap="round">${lines.join('')}</g>
      </svg>
      ${nodes.join('')}${buttons.join('')}
    </div>`;
  }

  function locationSelect(id, label, selected) {
    const options = Object.keys(locations).map(name =>
      `<option${name === selected ? ' selected' : ''}>${name}</option>`
    );
    if (!selected) options.unshift('<option value="">None</option>');
    return `<label>${label}<select id="pf-${id}">${options.join('')}</select></label>`;
  }

  function describeBudget(time, budget) {
    if (time === budget) return 'Exactly on budget';
    if (time > budget) return `${time-budget} min over budget`;
    return `${budget-time} min to spare`;
  }

  window.campusRoute = isClosed => shortestRoute('Library','Union','',false,new Set(isClosed ? [0] : []));
  window.mountPathfinder = function mountPathfinder({libraryClosed} = {}) {
    const hash = location.hash;
    if (hash !== '#project/7' && hash !== '#workspace/route') return;
    const app = document.getElementById('app');
    const hero = app?.querySelector('.hero');
    if (!hero || app.querySelector('#pathfinder')) return;
    const replay = hash === '#workspace/route' ? app.querySelector('#replay') : null;
    const startClosed = Boolean(replay ? (libraryClosed ?? replay.textContent.includes('Reset')) : window.previewClosed);
    window.previewClosed = false;
    const closed = new Set(startClosed ? [0] : []);
    const root = document.createElement('section');
    root.className = 'pf-panel';
    root.id = 'pathfinder';
    root.setAttribute('aria-labelledby', 'pf-heading');
    root.innerHTML = `
      <div class="pf-header">
        <div>
          <h2 id="pf-heading">Campus Pathfinder</h2>
          <p>${replay ? 'Experiment with the replay map. Changes here leave the review record intact.' : 'Explore a fictional campus. Tap a travel time to close a path, then tap × to reopen it.'}</p>
        </div>
        <button id="pf-reset" type="button" class="secondary">Reset map</button>
      </div>
      <div class="pf-layout">
        <div class="pf-picture">
          ${routeDrawing()}
          <div class="pf-legend">
            <span><i></i>Chosen route</span>
            <span><b>2</b>Minutes</span>
            <span><b>2↗</b>Stairs</span>
            <span><b class="pf-cross">×</b>Closed</span>
          </div>
        </div>
        <div class="pf-side">
          <div class="pf-places">
            ${locationSelect('from','From','Library')}
            ${locationSelect('to','To','Union')}
            ${locationSelect('stop','Required stop','')}
            <label class="pf-step"><input type="checkbox" id="pf-step-free">Step-free only</label>
          </div>
          <label class="pf-time" for="pf-budget">Walking budget <strong id="pf-minutes"></strong></label>
          <input type="range" id="pf-budget" min="1" max="30" value="8">
          <div id="pf-summary" role="status" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>
      <details class="pf-explain">
        <summary>How the route is calculated</summary>
        <p>Paths work in both directions. The planner excludes closures and, in step-free mode, all stairs. It uses Dijkstra’s algorithm to find the quickest walk that visits the required stop. Time spent at the stop is excluded. Ties favor fewer paths, then alphabetical order.</p>
        <p>The budget highlights a late arrival while keeping the fastest feasible walk visible. “No route” means the selected trip is disconnected.</p>
        <p>Reproduce this trip in the downloaded Python kit.</p>
        <code id="pf-command"></code>
      </details>`;
    (replay?.closest('.panel') || hero).after(root);
    const control = id => root.querySelector('#pf-' + id);
    const from = control('from');
    const to = control('to');
    const stop = control('stop');
    const stepFree = control('step-free');
    const budget = control('budget');
    const summary = control('summary');

    function paint() {
      const route = shortestRoute(from.value, to.value, stop.value, stepFree.checked, closed);
      const baseline = shortestRoute(from.value, to.value);
      const limit = Number(budget.value);
      control('minutes').textContent = limit + ' min';
      budget.setAttribute('aria-valuetext', limit + ' minutes');
      root.querySelectorAll('[data-location]').forEach(node => {
        const name = node.dataset.location;
        node.classList.toggle('pf-endpoint', name === from.value || name === to.value);
        node.classList.toggle('pf-waypoint', name === stop.value);
      });
      for (const edge of paths) {
        const blocked = closed.has(edge.id);
        const excluded = stepFree.checked && edge.stairs;
        const selected = Boolean(route?.edges.includes(edge.id));
        const state = blocked ? 'closed' : excluded ? 'stairs' : selected ? 'route' : 'open';
        const button = control('edge-' + edge.id);
        button.dataset.state = state;
        control('line-' + edge.id).dataset.state = state;
        button.textContent = blocked ? '×' : String(edge.minutes) + (edge.stairs ? '↗' : '');
        button.setAttribute('aria-pressed', String(blocked));
        button.title = `${blocked?'Reopen':'Close'} ${edge.a}–${edge.b} · ${edge.minutes} min${edge.stairs?' · stairs':''}`;
      }
      if (route) {
        const extra = route.time - baseline.time;
        const comparison = extra ? `Adds ${extra} min to the unrestricted ${baseline.time}-min walk.` : 'Matches the fastest unrestricted walk.';
        summary.dataset.state = route.time > limit ? 'late' : 'fits';
        summary.innerHTML = `<strong>${route.time} min</strong> · ${describeBudget(route.time,limit)}
          <p>${route.route.join(' → ')}</p><small>${comparison}</small>`;
      } else {
        summary.dataset.state = 'blocked';
        summary.innerHTML = '<strong>No route</strong><p>Reopen a path or change the required stop. Adding time alone cannot connect the trip.</p>';
      }
      const args = ['python3 route-planner.py', '--from', from.value, '--to', to.value, '--budget', limit];
      if (stop.value) args.push('--via', stop.value);
      if (stepFree.checked) args.push('--step-free');
      for (const id of closed) args.push('--close', paths[id].a + ':' + paths[id].b);
      control('command').textContent = args.join(' ');
    }

    root.addEventListener('input', paint);
    root.addEventListener('click', event => {
      const pathButton = event.target.closest('[data-edge]');
      if (pathButton) {
        const id = Number(pathButton.dataset.edge);
        if (closed.has(id)) closed.delete(id);
        else closed.add(id);
        paint();
      }
    });
    control('reset').onclick = () => {
      from.value = 'Library';
      to.value = 'Union';
      stop.value = '';
      stepFree.checked = false;
      budget.value = '8';
      closed.clear();
      if (startClosed) closed.add(0);
      paint();
    };
    paint();
  };
})();
(() => {
  'use strict';

  // Horizontal arc length in metres. A smooth bend joins two level approaches.
  const step = .05, length = 14, gravity = 9.81;
  const surfaces = {pavement: .55, gravel: .32, wet: .18};
  const sight = {day: 2.5, shade: 1.3, dusk: .7};
  const initial = {surface:'wet', light:'day', grade:12, speed:2.2, tread:false, lamp:false};
  const clamp = (v, min, max) => Math.max(min,Math.min(max,v));
  const {sin, cos, PI} = Math;
  const fmt = value => value.toFixed(2);

  function simulate(settings) {
    const grip = surfaces[settings.surface] + (settings.tread ? .11 : 0);
    const visible = sight[settings.light] + (settings.lamp ? 1.25 : 0);
    const lookAhead = .8 * settings.speed;
    let x=0, y=.13, z=0, distance=0;
    const points=[];
    let failure = null;
    for (let i=0; i<=Math.round(length/step); i++) {
      const s=i*step, phase=clamp((s-4)/6,0,1)*2*PI;
      const heading = -.39*(1-cos(phase));
      const curvature = Math.abs(.39*PI/3*sin(phase));
      const slope = settings.grade/100 * clamp(Math.min(s-2.5,11.5-s),0,1);
      const angle = Math.atan(slope);
      if(i) {
        x+=cos(heading)*step; z+=sin(heading)*step; y+=slope*step;
        distance+=step/ cos(angle);
      }
      const time=distance/settings.speed;
      const lateral=(settings.speed*cos(angle))**2 * curvature;
      const demand=Math.hypot(gravity*sin(angle),lateral);
      const load=demand/(grip*gravity*cos(angle));
      const point={x,y,z,heading,angle,load,time,distance,s,slope};
      points.push(point);
      if(!failure) {
        if (load>1) failure={point, reason:'grip'};
        else if (s>=4 && s<10 && visible<lookAhead) failure={point,reason:'sight'};
      }
    }
    for(const point of points) {point.x-=x/2; point.z-=z/2;}
    const last=points.at(-1);
    const end=failure?.point || last;
    const verdict=failure?.reason || (end.time>30?'late':'pass');
    return {settings:{...settings}, points, end, last, verdict, visible, lookAhead, grip,
            peak:Math.max(...points.filter(p=>p.time<=end.time).map(p=>p.load))};
  }

  // First preserve the environment and hardware. Add equipment only if speed alone cannot work.
  function recovery(run) {
    const list=[{}, {lamp:true}, {tread:true}, {lamp:true,tread:true}];
    for(const changes of list) {
      for(let n=24;n>=5;n--) {
        const next={...run.settings,...changes,speed:n/10};
        const candidate=simulate(next);
        if(candidate.verdict==='pass' && candidate.peak<=.96) return next;
      }
    }
    return null;
  }

  function pose(run, time) {
    if(time>=run.end.time) return run.end;
    let hi=run.points.length-1,lo=0;
    while(hi-lo>1) {
      const middle=(hi+lo)>>1;
      if(run.points[middle].time<time) lo=middle;
      else hi=middle;
    }
    const a=run.points[lo],b=run.points[hi],t=(time-a.time)/(b.time-a.time);
    const result={};
    for(const key of Object.keys(a)) result[key]=a[key]+(b[key]-a[key])*t;
    return result;
  }

  // Local body axes follow road heading and grade, including wheel contact and pitch.
  function frame(p) {
    const a=cos(p.heading),b=sin(p.heading),c=cos(p.angle),d=sin(p.angle);
    return (x,y,z)=>[p.x+(x*c-y*d)*a-z*b,p.y+x*d+y*c,p.z+(x*c-y*d)*b+z*a];
  }

  // Orthographic 3D projection, with depth-sorted solid faces drawn by Canvas 2D.
  function camera(width,height,view,focus) {
    const flat=view.mode==='2d';
    const az=flat?0:view.orbit*PI/180, el=flat?PI/2:35*PI/180;
    const a=cos(az),b=sin(az),c=cos(el),d=sin(el);
    const center=view.zoom?[focus.x,focus.y+.38,focus.z]:[0,.45,0];
    const spanX=16*Math.abs(a)+8.2*Math.abs(b);
    const spanY=(16*Math.abs(b)+8.2*Math.abs(a))*d+2.5*c;
    const k=view.zoom?Math.min(width/6.5,height/4.2):Math.min(width/(spanX+.65),height/(spanY+.6));
    function project([x,y,z]) {
      x-=center[0]; y-=center[1]; z-=center[2];
      const front=-b*x+a*z;
      return [width/2+(a*x+b*z)*k,height*.51+(front*d-y*c)*k,front*c+y*d];
    }
    return {project,k,flat,eye:[-b*c,d,a*c]};
  }

  const translated=(x,y,z)=>(u,v,w)=>[x+u,y+v,z+w];
  function scene(ctx,cam) {
    const queue=[];
    const draw=(vertices,color,outline)=>{
      ctx.beginPath();
      for(const [x,y] of vertices) ctx.lineTo(x,y);
      ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      if(outline) {ctx.strokeStyle=outline;ctx.lineWidth=.65;ctx.stroke();}
    };
    function poly(vertices,color,edge) {
      draw(vertices.map(cam.project),color,edge);
    }
    function face(vertices,color,edge) {
      const verts=vertices.map(cam.project);
      queue.push({verts,color,edge,depth:verts.reduce((s,v)=>s+v[2],0)/verts.length});
    }
    function flush() {
      queue.sort((a,b)=>a.depth-b.depth);
      for(const f of queue) draw(f.verts,f.color,f.edge);
      queue.length=0;
    }
    function box(place,x,y,z,w,h,l,palette) {
      const corners=[];
      for(const Y of [y,y+h]) for(const Z of [z-l/2,z+l/2]) for(const X of [x-w/2,x+w/2]) {
        corners.push(place(X,Y,Z));
      }
      const sides=[[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
      for(let i=0;i<sides.length;i++) {
        const points=sides[i].map(j=>corners[j]);
        if(i!==0) {
          const origin=place(x,y+h/2,z);
          const center=points[0].map((v,k)=>(v+points[2][k])/2);
          if(center.reduce((s,v,k)=>s+(v-origin[k])*cam.eye[k],0)<=0) continue;
        }
        face(points,palette[i===0?0:i<=2?1:2],palette[i===0?0:i<=2?1:2]);
      }
    }
    function oval(place,x,y,z,w,l,color) {
      poly(Array.from({length:20},(_,i)=>place(x+cos(i*PI/10)*w,y,z+sin(i*PI/10)*l)),color);
    }
    return {face,flush,poly,box,oval};
  }

  const white=['#fff9df','#e0e5ce','#afbfac'];
  const charcoal=['#384f46','#20372e','#122920'];
  const gold=['#ffcf61','#f29929','#cf6119'];

  function landscape(ctx,cam,run,w,h) {
    const {poly,box,face,flush,oval}=scene(ctx,cam);
    const gradient=ctx.createLinearGradient(0,0,w*.72,h);
    gradient.addColorStop(0,'#edf2e5');gradient.addColorStop(1,'#d8e5d6');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    const world=translated(0,0,0);
    for(let x=-14;x<=14;x++) for(let z=-11;z<=11;z++) {
      const [u,v]=cam.project([x,0,z]);
      ctx.fillStyle='#68817338';ctx.fillRect(u,v,1.6,1.6);
    }
    const base=[[-7.88,0,-3.5],[-7.42,0,-3.96],[7.42,0,-3.96],[7.88,0,-3.5],
      [7.88,0,3.5],[7.42,0,3.96],[-7.42,0,3.96],[-7.88,0,3.5]];
    ctx.save();
    ctx.shadowColor='#183b2e50';ctx.shadowBlur=cam.k*.37;ctx.shadowOffsetY=cam.k*.25;
    poly(base.map(([x,,z])=>[x,-.36,z]),'#7c9a70');
    ctx.restore();
    for(let i=0;i<base.length;i++) {
      const a=base[i],b=base[(i+1)%base.length];
      face([a,b,[b[0],-.38,b[2]],[a[0],-.38,a[2]]],i===4?'#577b5c':'#739270');
    }
    flush();
    poly(base,'#b4cc94');
    // Small survey grid and planted beds give scale without photographic textures.
    for(let i=-7;i<=7;i++) poly([[i,0,-3.8],[i+.018,0,-3.8],[i+.018,0,3.8],[i,0,3.8]],'#97b783');
    for(let i=-3;i<=3;i++) poly([[-7.8,0,i],[7.8,0,i],[7.8,0,i+.018],[-7.8,0,i+.018]],'#97b783');
    const trees=[[-6.6,-2.5,1.65],[-5.4,-2.95,1.1],[-4.5,-2.2,1.4],[-2.8,-3,1.3],
      [1.9,3.05,1.12],[3.4,2.4,1.55],[4.45,3.15,.97],[6.5,2.65,1.3]];
    for(const [x,z,size] of trees) {
      const local=translated(x,0,z);
      oval(local,.16,0,.12,size*.42,size*.27,'#42653835');
      box(local,0,0,0,.16,size*.46,.17,['#86765c','#705f42','#574534']);flush();
      for(let j=0;j<2;j++){
        const ring=[];
        for(let i=0;i<7;i++) {
          const t=i*2*PI/7,r=size*(.32-j*.08);
          ring.push(local(r*cos(t),size*(.24+j*.28),r*sin(t)));
        }
        for(let i=0;i<7;i++) face([ring[i],ring[(i+1)%7],local(0,size*(.79+j*.3),0)],
          ['#337456','#2b694d','#438562','#69996a','#4b8459','#437958','#31634d'][i]);
        flush();
      }
    }
    for(let i=0;i<32;i++) {
      const x=-7.15+(i*2.734)%14.2,z=(i%2?1:-1)*(3.1+.4*sin(i));
      oval(world,x,0,z,.12,.09,'#799b65');
      oval(world,x+.16,0,z-.08,.08,.06,'#d6df92');
    }

    const pavement={wet:'#496a73',gravel:'#a99270',pavement:'#656d68'}[run.settings.surface];
    const edge=(p,z)=>frame(p)(0,0,z);
    function band(a,b,z0,z1,color) {
      poly([edge(a,z0),edge(a,z1),edge(b,z1),edge(b,z0)],color,color);
    }
    const path=run.points;
    for(let i=0;i<path.length-1;i+=4) {
      const a=path[i],b=path[i+4];
      for(const side of [-1,1]) {
        const u=edge(a,1.13*side),v=edge(b,1.13*side);
        face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],i%20?'#8a9e88':'#708871','#80957e');
      }
    }
    // Extend the pads beyond the measured course to support both axles at start and finish.
    for(const direction of [-1,1]) {
      const endpoint=direction<0?path[0]:path.at(-1);
      const pad={...endpoint,x:endpoint.x+direction*1.08};
      for(const z of [-1.13,1.13]){
        const u=edge(endpoint,z),v=edge(pad,z);
        face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],'#819580');
      }
      const u=edge(pad,-1.13),v=edge(pad,1.13);
      face([u,v,[v[0],0,v[2]],[u[0],0,u[2]]],'#708871');
      flush();
      band(endpoint,pad,-1.13,1.13,'#7f9083');
    }
    flush();
    for(let i=0;i<path.length-1;i+=4) {
      const a=path[i],b=path[i+4];
      band(a,b,-1.13,1.13,pavement);
      for(const side of [-1,1]) band(a,b,side*1.02,side*1.13,i%16<8?'#fff1c8':'#df9953');
      if(i%16<8) band(a,b,-.025,.025,'#f9efa0');
      if(run.settings.surface==='wet' && i%12===4) {
        band(a,b,-.79,-.59,'#698992');
        band(a,b,.54,.6,'#7fa4ad');
      }
      if(run.settings.surface==='gravel') {
        for(let j=1;j<5;j++) oval(frame(a),.09,0,.93*sin(i*8+j*7),.042,.033,j%2?'#796747':'#d7bf98');
      }
    }
    for(const i of [0,272]) {
      for(let j=0;j<10;j++) for(let k=0;k<2;k++) {
        band(path[i+k*4],path[i+4+k*4],-1+j*.2,-.8+j*.2,(j+k)%2?'#fef9e7':'#22372c');
      }
      const place=frame(path[i===0?2:278]);
      for(const z of [-1.26,1.26]) {
        box(place,0,0,z,.16,1.02,.16,charcoal);
        box(place,0,.84,z,.24,.23,.24,i===0?gold:white);
      }
      flush();
    }
    if(run.settings.light!=='day'){
      ctx.fillStyle=run.settings.light==='dusk'?'#122c4d73':'#28465a30';
      ctx.fillRect(0,0,w,h);
    }
  }

  function vehicle(ctx,cam,p,settings) {
    const {poly,face,box,flush,oval}=scene(ctx,cam);
    const local=frame(p);
    oval(local,.05,.014,.04,1.08,.82,'#13291d59');
    if(settings.lamp) {
      poly([local(.74,.05,-.35),local(2.04,.046,-.83),local(2.04,.046,.83),local(.74,.05,.35)],'#fff69d80');
    }
    const near=cam.eye[2]*cos(p.heading)-cam.eye[0]*sin(p.heading)>0?1:-1;
    function wheel(x,side) {
      const count=16,r=.34;
      const ring=(n,radius,offset)=>{
        const angle=2*PI*n/count-p.distance/r;
        return local(x+cos(angle)*radius,r+sin(angle)*radius,side*offset);
      };
      for(let i=0;i<count;i++) {
        const colors=['#162d2a','#30423b'];
        face([ring(i,r,.4),ring(i+1,r,.4),ring(i+1,r,.74),ring(i,r,.74)],
          settings.tread && i%2?'#526257':colors[i%2]);
      }
      flush();
      if(side===near) {
        for(const [rad,color] of [[.34,'#132622'],[.23,'#54655f'],[.178,'#f3e6b9'],[.088,'#29493b']])
          poly(Array.from({length:count},(_,i)=>ring(i,rad,.75)),color);
        poly([ring(1,.11,.76),ring(2,.11,.76),ring(2,.17,.76),ring(1,.17,.76)],'#e18928');
      }
    }
    for(const x of [-.57,.57]) wheel(x,-near);
    box(local,0,.28,0,1.75,.32,.95,charcoal);
    box(local,-.04,.54,0,1.66,.33,.94,gold);
    box(local,.85,.46,0,.2,.18,1.02,white);
    box(local,-.83,.52,0,.15,.16,.96,white);
    flush();
    box(local,-.27,.87,0,.79,.23,.78,white);
    box(local,.36,.85,0,.2,.3,.23,charcoal);
    box(local,.39,1.11,0,.37,.2,.6,gold);
    box(local,.59,1.1,0,.09,.21,.52,charcoal);
    for(const z of [-.18,.18]) {
      box(local,.647,1.13,z,.06,.11,.11,white);
      box(local,.84,.69,z,.08,.13,.14,settings.lamp?['#fffcc4','#fffac3','#fffde5']:charcoal);
    }
    flush();
    for(let j=0;j<3;j++) box(local,-.49+j*.18,1.1,0,.09,.025,.5,charcoal);
    for(const z of [-.48,.48]) box(local,-.06,.64,z,.45,.12,.022,white);
    flush();
    for(const x of [-.57,.57]) wheel(x,near);
  }

  function timeline(ctx,cam,run,now) {
    ctx.save();
    ctx.beginPath();
    for(const p of run.points) {
      if(p.time>now) break;
      ctx.lineTo(...cam.project([p.x,p.y+.04,p.z]).slice(0,2));
    }
    ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='#ffe263';ctx.stroke();
    for(let t=0;t<=now;t+=Math.max(1,Math.ceil(run.end.time/6))) {
      const p=pose(run,t);
      const [u,v]=cam.project([p.x,p.y+.06,p.z]);
      ctx.beginPath();ctx.arc(u,v,4,0,2*PI);ctx.fillStyle='#fff5bf';ctx.fill();
      ctx.strokeStyle='#25483b';ctx.lineWidth=1.5;ctx.stroke();
      ctx.font='600 11px system-ui';ctx.textAlign='center';
      ctx.lineWidth=3;ctx.strokeStyle='#183b2e';ctx.strokeText(t+'s',u,v+19);
      ctx.fillText(t+'s',u,v+19);
    }
    ctx.restore();
  }

  const reasons={grip:'Grip limit exceeded',sight:'Line lost in low light',late:'Arrived after 30 seconds',pass:'Delivery completed'};
  const labels={wet:'Wet pavement',gravel:'Loose gravel',pavement:'Dry pavement',day:'Daylight',shade:'Shade',dusk:'Dusk'};

  function exportRun(previous,current) {
    const rows=[['Source','Attempt','Surface','Light','Ramp grade %','Speed m/s','Tread upgrade','Headlamp',
      'Grip coefficient','Visibility m','Required look-ahead m','Elapsed s','Travelled m','Local grade %','Grip used %',
      'Sample','Run verdict','Deadline s','Planned review day']];
    const ordered=previous?[previous,current]:[current];
    for(const [index,run] of ordered.entries()) {
      const s=run.settings;
      const points=run.points.filter(p=>p.time<=run.end.time);
      points.forEach((p,i)=>rows.push(['Aperture simulation',index+1,labels[s.surface],labels[s.light],s.grade,
        s.speed,s.tread?'yes':'no',s.lamp?'yes':'no',fmt(run.grip),fmt(run.visible),fmt(run.lookAhead),
        fmt(p.time),fmt(p.distance),fmt(p.slope*100),fmt(p.load*100),i===points.length-1?'End':'Trace',
        reasons[run.verdict],30,run.verdict==='pass'?(index===0?4:5):'Pending retest']));
    }
    const csv=rows.map(row=>row.join(',')).join('\r\n')+'\r\n';
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='rover-simulation.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.terrainPage = function terrainPage() {
    return `<section id="terrain-lab" aria-labelledby="terrain-title">
      <div class="terrain-title">
        <div><span class="terrain-kicker">Robotics lab · Simulation</span>
          <h1 id="terrain-title">Rover test track</h1>
          <p>Cross the hill in 30 seconds without losing grip or the guide line.</p>
        </div>
        <button type="button" class="secondary" id="terrain-reset">Reset challenge</button>
      </div>
      <div class="terrain-layout">
        <div class="terrain-scene">
          <div class="terrain-tools">
            <div class="terrain-view" role="group" aria-label="Course view">
              <button type="button" data-view="2d" aria-pressed="false">2D</button>
              <button type="button" data-view="3d" aria-pressed="true">3D</button>
              <button type="button" data-view="4d" aria-pressed="false">4D</button>
            </div>
            <button type="button" id="terrain-zoom" aria-pressed="false">Close-up</button>
          </div>
          <div class="terrain-window"><canvas id="terrain-canvas" role="img" aria-describedby="terrain-data">See the course readings and decision below.</canvas>
            <div id="terrain-view-label">3D · Turn the camera</div>
          </div>
          <div class="terrain-playback">
            <div class="terrain-meter">
              <button type="button" id="terrain-play">Replay</button>
              <label class="terrain-line"><span class="terrain-sr">Elapsed seconds</span>
                <input id="terrain-time" type="range" min="0" step="0.01" value="0"></label>
              <span id="terrain-clock"></span>
            </div>
            <label class="terrain-orbit">Camera angle <input id="terrain-angle" type="range" min="-40" max="45" step="1" value="18">
              <span id="terrain-degrees">18°</span></label>
          </div>
          <dl id="terrain-data">
            <div><dt>Travelled</dt><dd id="terrain-distance"></dd></div>
            <div><dt>Grip used</dt><dd id="terrain-grip"></dd></div>
            <div><dt>Line visible</dt><dd id="terrain-visible"></dd></div>
          </dl>
        </div>
        <div class="terrain-panel">
          <h2>Test conditions</h2>
          <div class="terrain-selects">
            <label>Surface<select id="terrain-surface">
              <option value="wet">Wet pavement</option><option value="pavement">Dry pavement</option><option value="gravel">Loose gravel</option>
            </select></label>
            <label>Light<select id="terrain-light">
              <option value="day">Daylight</option><option value="shade">Shade</option><option value="dusk">Dusk</option>
            </select></label>
          </div>
          <label class="terrain-slider">Hill grade <span id="terrain-grade-label"></span>
            <input id="terrain-grade" type="range" min="0" max="24" value="12" step="1"></label>
          <label class="terrain-slider">Speed <span id="terrain-speed-label"></span>
            <input id="terrain-speed" type="range" min="0.4" max="2.4" value="2.2" step="0.1"></label>
          <div class="terrain-options">
            <label><input id="terrain-tread" type="checkbox"> Extra tread</label>
            <label><input id="terrain-lamp" type="checkbox"> Headlamp</label>
          </div>
          <div id="terrain-verdict" role="status" aria-atomic="true">
            <strong id="terrain-outcome"></strong><p id="terrain-why"></p>
          </div>
          <button type="button" id="terrain-recover">Try a recovery</button>
          <button type="button" id="terrain-peak" hidden>Inspect peak grip</button>
        </div>
      </div>
      <div class="terrain-review">
        <div><h2>Review the evidence</h2><p id="terrain-plan"></p><p id="terrain-comparison" hidden></p></div>
        <div class="terrain-actions"><button type="button" id="terrain-download" class="secondary">Download trial CSV</button>
          <a class="button" href="#studio/robot">Open the rover project →</a></div>
      </div>
      <details class="terrain-method">
        <summary>How the model works</summary>
        <p>The 2D plan looks down from above. In 3D, turn the camera or follow the rover up close. The 4D replay adds time to the same 3D course. Scrub the timeline to inspect earlier positions. Readings follow the playhead. The verdict describes the complete run.</p>
        <p>The course covers 14 horizontal metres. Starting at the selected constant speed, the rover samples every 5 cm along the horizontal route. The grade is rise divided by horizontal distance. On the bend, the controller needs to see 0.8 seconds ahead.</p>
        <p>Grip used compares the combined uphill and turning acceleration with the available friction. The turn uses horizontal speed squared times horizontal curvature. Grip capacity is the friction coefficient times gravity times the cosine of the slope angle. A value above 100% stops the simulation.</p>
        <p>Assumed coefficients are 0.55 dry, 0.32 gravel and 0.18 wet. Extra tread adds 0.11. The line is visible for 2.5 m in daylight, 1.3 m in shade and 0.7 m at dusk. A headlamp adds 1.25 m. Recovery preserves the test environment and looks for a passing speed with at least 4% grip in reserve.</p>
        <p>These are teaching assumptions. There is no wheel slip or braking simulation after the first failure. The artwork is schematic. No hardware was tested. One simulated pass cannot replace the ten trials in the separate rover project. Settings stay in this tab and reset when you leave this page.</p>
      </details>
    </section>`;
  };

  let disposeLast=null;
  window.mountTerrain = function mountTerrain() {
    const root=document.getElementById('terrain-lab');
    if(disposeLast) disposeLast();
    if(!root) return;
    const get=key=>root.querySelector('#terrain-'+key);
    const canvas=get('canvas'), context=canvas.getContext('2d');
    const backdrop=document.createElement('canvas'), bg=backdrop.getContext('2d');
    const controls=['speed','grade','surface','light','tread','lamp'];
    const slider=get('time'),play=get('play'),recover=get('recover');
    const view={mode:'3d',orbit:18,zoom:false};
    let run=simulate(initial), previous=null, suggestion=null, time=run.end.time;
    let raf=0,origin=0,lastDraw=0,dirty=true;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');

    function draw() {
      if(!root.isConnected) return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const scale=Math.min(window.devicePixelRatio||1,2,1500/Math.max(w,1),960/Math.max(h,1));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(!width || !height) return;
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=backdrop.width=width;canvas.height=backdrop.height=height;
        dirty=true;
      }
      const point=pose(run,time);
      const cam=camera(w,h,view,point);
      if(context && bg) {
        if(dirty || view.zoom){
          bg.setTransform(scale,0,0,scale,0,0);
          landscape(bg,cam,run,w,h);
          dirty=false;
        }
        context.setTransform(scale,0,0,scale,0,0);
        context.drawImage(backdrop,0,0,w,h);
        if(view.mode==='4d') timeline(context,cam,run,time);
        vehicle(context,cam,point,run.settings);
      }
      const label=fmt(time)+' s';
      get('clock').textContent=label+' / '+fmt(run.end.time)+' s';
      slider.value=String(time);
      slider.setAttribute('aria-valuetext',label+' of '+fmt(run.end.time)+' s');
      get('distance').textContent=fmt(point.distance)+' m';
      get('grip').textContent=(point.load*100).toFixed(1)+'%';
      get('grip').classList.toggle('terrain-fault',point.load>1);
      get('visible').textContent=fmt(run.visible)+' m';
      canvas.setAttribute('aria-label',view.mode.toUpperCase()+' rover course. '+labels[run.settings.surface]+', '+
        labels[run.settings.light]+', '+run.settings.grade+'% hill. At '+label+' the rover has travelled '+fmt(point.distance)+' metres.');
    }

    function pause() {
      cancelAnimationFrame(raf);raf=0;
      play.textContent=time>=run.end.time?'Replay':'Play';
    }
    function animate(stamp) {
      if(!root.isConnected || document.hidden) {pause();return;}
      if(stamp-lastDraw>=(reduced.matches?100:33)) {
        lastDraw=stamp;time=clamp((stamp-origin)/1000,0,run.end.time);draw();
      }
      if(time>=run.end.time) pause();
      else raf=requestAnimationFrame(animate);
    }
    play.onclick=()=>{
      if(raf) {pause();return;}
      if(time>=run.end.time) time=0;
      play.textContent='Pause';origin=performance.now()-time*1000;lastDraw=0;
      draw();raf=requestAnimationFrame(animate);
    };
    slider.oninput=()=>{
      time=Math.min(run.end.time,slider.valueAsNumber);
      if(Math.abs(Number(slider.max)-time)<.005) time=run.end.time;
      pause();draw();
    };

    function changeView() {
      for(const b of root.querySelectorAll('[data-view]')) {
        b.setAttribute('aria-pressed',String(b.dataset.view===view.mode));
      }
      get('view-label').textContent={'2d':'2D · Overhead plan','3d':'3D · Turn the camera','4d':'4D · Position over time'}[view.mode];
      get('angle').disabled=view.mode==='2d';
      get('angle').value=String(view.orbit);
      get('degrees').textContent=view.mode==='2d'?'Top':view.orbit+'°';
      get('zoom').setAttribute('aria-pressed',String(view.zoom));
      get('zoom').textContent=view.zoom?'Full track':'Close-up';
      dirty=true;draw();
    }
    for(const b of root.querySelectorAll('[data-view]')) {
      b.onclick=()=>{view.mode=b.dataset.view;changeView();};
    }
    get('angle').oninput=()=>{view.orbit=get('angle').valueAsNumber;changeView();};
    get('zoom').onclick=()=>{view.zoom=!view.zoom;changeView();};

    function renderResult() {
      const s=run.settings;
      for(const key of controls) {
        const field=get(key);
        if(field.type==='checkbox') field.checked=s[key];
        else field.value=String(s[key]);
      }
      get('grade-label').textContent=s.grade+'%';
      get('speed-label').textContent=s.speed.toFixed(1)+' m/s';
      get('speed').setAttribute('aria-valuetext',s.speed.toFixed(1)+' metres per second');
      get('grade').setAttribute('aria-valuetext',s.grade+' percent');
      slider.max=fmt(run.end.time);time=run.end.time;
      pause();dirty=true;draw();
      const timed=fmt(time)+' s';
      const why={
        grip:'At '+fmt(run.end.distance)+' m, the '+(run.end.s<4?'hill':'bend')+' demands '+(run.end.load*100).toFixed(1)+'% of available grip. The run stops above 100%.',
        sight:'The controller needs '+fmt(run.lookAhead)+' m of guide line at the turn. It can see only '+fmt(run.visible)+' m.',
        late:'The rover finished in '+timed+', over the 30 s limit. Check the speed before another run.',
        pass:'Finished in '+timed+' with '+((1-run.peak)*100).toFixed(1)+'% grip in reserve at the toughest point.'
      };
      get('verdict').dataset.outcome=run.verdict;
      get('outcome').textContent=reasons[run.verdict];
      get('why').textContent=why[run.verdict];
      suggestion=run.verdict==='pass'?null:recovery(run);
      recover.hidden=!suggestion;
      get('peak').hidden=run.verdict!=='pass';
      get('peak').textContent='Inspect peak grip · '+(run.peak*100).toFixed(1)+'%';
      if(suggestion) recover.textContent='Retest at '+suggestion.speed.toFixed(1)+' m/s'+
        (suggestion.tread&&!s.tread?' + tread':'')+(suggestion.lamp&&!s.lamp?' + lamp':'');
      get('plan').textContent=run.verdict==='pass'?
        'Simulated review on day '+(previous?5:4)+'. Take the settings and the log into the separate ten-trial project.':
        'Review paused. In this example, one retest moves the planned review from day 4 to day 5.';
      get('comparison').hidden=!previous;
      const summary=r=>r.settings.speed.toFixed(1)+' m/s · '+reasons[r.verdict]+' at '+fmt(r.end.time)+' s';
      get('comparison').textContent=previous?'First run · '+summary(previous)+'  →  Retest · '+summary(run):'';
    }

    for(const key of controls) {
      const field=get(key);
      field.oninput=()=>{
        if(!previous && run.verdict!=='pass') previous=run;
        const value=field.type==='checkbox'?field.checked:field.type==='range'?field.valueAsNumber:field.value;
        run=simulate({...run.settings,[key]:value});
        renderResult();
      };
    }
    recover.onclick=()=>{
      if(!suggestion) return;
      previous=run;run=simulate(suggestion);
      renderResult();play.focus({preventScroll:true});
    };
    get('peak').onclick=()=>{
      time=run.points.find(p=>p.load===run.peak).time;
      pause();view.mode='4d';changeView();
      slider.focus();
    };
    get('reset').onclick=()=>{
      run=simulate(initial);previous=null;
      Object.assign(view,{mode:'3d',orbit:18,zoom:false});
      renderResult();changeView();
    };
    get('download').onclick=()=>exportRun(previous,run);
    const resize=new ResizeObserver(()=>{dirty=true;draw();});
    resize.observe(canvas);
    function visibility(){if(document.hidden) pause();}
    function cleanup() {
      pause();resize.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('hashchange',leave);
      backdrop.width=backdrop.height=0;
      if(disposeLast===cleanup) disposeLast=null;
    }
    function leave(){if(!root.isConnected || apertureRoutes.route()!=='terrain') cleanup();}
    disposeLast=cleanup;
    window.addEventListener('hashchange',leave);
    document.addEventListener('visibilitychange',visibility);
    renderResult();
  };
})();
var  basketballRoom=(()=>{
  const games=[
    ['Game 1','Down two.','You have the last shot. Take a two for overtime, or go for the win?',96,98,58,35,50],
    ['Game 2','The drive is open.','The defense has moved out to the arc. Is the three still the better play?',102,104,75,32,60],
    ['Game 3','One point behind.','Either basket would win it. Would you change your decision?',87,88,48,39,50],
    ['Game 4','A tie game.','Your best shooter has a wide-open three. A miss sends the game to overtime.',114,114,40,44,49]
  ];
  const pct=value=>Number((value*100).toFixed(2))+'%';
  function probability(p,margin,points,ot){
     const chance=m=>m>0?1:m===0?ot:0;
     return p*chance(margin+points)+(1-p)*chance(margin);
  }
  const source='https://www.nba.com/news/stephen-curry-bounce-back-games-3-pointers';
  const shortLink='https://www.youtube.com/shorts/4Jz1V3klUaY';
  function shortCard(){
    return `<a class="short-door" href="${shortLink}" target="_blank" rel="noopener noreferrer">
      <span class="movie-circle" aria-hidden="true">▶</span>
      <span><small>Count It · YouTube Short</small><strong>Steph Curry shot chart</strong><i>Watch on YouTube ↗</i></span>
    </a>`;
  }
  function banner(){
    return `<section class="hoop-front" aria-labelledby="hoop-top">
      <header><h2 id="hoop-top">NBA &amp; Basketball</h2><a href="#basketball/chart">Make your shot chart →</a></header>
      <div class="court-promo">
       <div class="hoop-copy">
        <div class="court-tag">A real comeback &nbsp; / &nbsp; November 2016</div>
        <h3>He missed all ten.<br><em>Then came Monday.</em></h3>
        <p>On Friday, Stephen Curry missed every three he took. Three days later, he made 13 of 17. <a class="proof-hoop" href="${source}" target="_blank" rel="noopener noreferrer">Read the NBA recap ↗</a></p>
        <div class="hoop-action"><a href="#basketball">Play The Last Shot <span aria-hidden="true">→</span></a><span>Free · Four seconds on the clock</span></div>
       </div>
       ${shortCard()}
      </div>
      <small>Independent Aperture basketball activities. No NBA or player affiliation.</small>
     </section>`;
  }
  // Coordinates are scaled to 10 screen units per foot on a 50-foot-wide offensive half.
  // A point on a three-point line is inside. This is a practice model, not a call on player feet.
  function pointsAt(x,y){
    return Math.abs(x-250)>220||Math.hypot(x-250,y-52.5)>237.5?3:2
  }
  function chartSection(){
    const y=(Math.sqrt(237.5**2-220**2)+52.5).toFixed(3);
    return `<section class="shot-work" aria-labelledby="chart-heading">
      <div class="nba-room">
       <div><div class="court-tag">NBA &amp; Basketball &nbsp; / &nbsp; Film room</div>
       <h2>A miss leaves a clue.</h2>
       <p>Stephen Curry went 0 for 10 from three on November 4, 2016. In his next game, he hit 13 of 17. Two nights tell very different stories about the same shooter.</p>
       <div class="court-ref"><a href="${source}" target="_blank" rel="noopener noreferrer">Read the NBA recap ↗</a><a href="https://www.nba.com/stats/player/201939/shooting" target="_blank" rel="noopener noreferrer">Curry’s shooting data ↗</a></div></div>
       ${shortCard()}
      </div>
      <div class="chart-row">
       <div class="mark-work">
        <div class="court-tag">Practice court &nbsp; / &nbsp; Your data</div>
        <h2 id="chart-heading" tabindex="-1">Where would you try again?</h2>
        <p>Tap the court or pick a spot below. Record your makes and misses, then use your percentages in the four-second game.</p>
        <div class="mark-zones" role="group" aria-label="Select a practice spot">
          ${[['At the rim',245,90],['Left corner',15,75],['Right corner',485,75],['Free throw line',250,190],['Top of the arc',250,317]].map(([s,x,y])=>`<button type="button" data-xy="${x},${y}">${s}</button>`).join('')}
        </div>
        <div class="mark-call"><b id="mark-location">2 points</b><span>Practice · No account</span></div>
        <div class="mark-record"><button id="mark-hit" type="button">✓ Made it</button><button id="mark-miss" type="button">× Missed</button></div>
        <div class="mark-report" role="status"><b id="mark-rates"></b><span id="mark-help"></span></div>
        <div class="chart-tools"><button type="button" id="mark-undo">Undo</button><button type="button" id="mark-game" disabled>Try my percentages ↑</button></div>
       </div>
       <div class="court-wood">
         <div class="mark-label"><span>Practice log</span><b id="shot-count">0 shots</b></div>
         <svg viewBox="0 0 500 410" id="mark-floor" role="img" aria-label="Practice half court. You can also use the five spot buttons to select a shot." xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grain" width="60" height="80" patternUnits="userSpaceOnUse"><path d="M0 0V80M20 0V80M40 0V80M0 34H20M20 60H40M40 20H60" stroke="#fff5db" opacity=".1"/><path fill="#fff" d="M0 0H20V80H0z" opacity=".035"/></pattern>
            <radialGradient id="parquet"><stop stop-color="#cf8348"/><stop offset="1" stop-color="#804221"/></radialGradient>
          </defs>
          <rect fill="url(#parquet)" width="500" height="410"/>
          <path d="M30 0V${y} A237.5 237.5 0 0 0 470 ${y}V0Z" fill="#170e1880"/>
          <rect fill="url(#grain)" width="500" height="410"/>
          <g stroke="#ffedc3" stroke-width="2.2" fill="none">
           <path d="M30 0V${y} A237.5 237.5 0 0 0 470 ${y}V0"/>
           <path d="M170 0V190H330V0" fill="#09192e"/>
           <path d="M190 190A60 60 0 0 0 310 190M210 40v12.5a40 40 0 0 0 80 0V40"/>
           <path d="M190 190A60 60 0 0 1 310 190" stroke-dasharray="12 9"/>
           <path d="M190 470a60 60 0 0 1 120 0M220 40H280" stroke-width="4"/>
           <circle cx="250" cy="52.5" r="7.5" stroke="#ff8954" stroke-width="4"/>
          </g>
          <g id="mark-layer"></g>
          <g id="mark-pointer" transform="translate(245 90)" fill="none" stroke="#fff" stroke-width="2.8"><circle r="16"/><circle r="12.6" stroke="#10192c"/><path d="M-20 0h8M12 0h8M0-20v8M0 12v8"/></g>
         </svg>
         <div class="shot-key"><span>● Made</span><span>× Missed</span><small>Tap or choose a spot</small></div>
       </div>
      </div>
      <p class="chart-fine">Your practice chart is local to this page. It resets when you leave. Shot locations represent points on the floor. Touching the arc counts as two. <a href="https://official.nba.com/rule-no-1-court-dimensions-equipment/" target="_blank" rel="noreferrer noopener">Court dimensions ↗</a></p>
     </section>`;
  }
  function setupChart($,use){
    let position=[245,90];const marks=[],svg=$('mark-floor');
    function aim(x,y){
      position=[Math.min(499,Math.max(1,x)),Math.min(409,Math.max(1,y))];
      $('mark-pointer').setAttribute('transform','translate('+position.join(' ')+')');
      const n=pointsAt(...position);$('mark-location').textContent=n+' points · '+(Math.hypot(position[0]-250,position[1]-52.5)/10).toFixed(1)+' ft';
      for(const b of document.querySelectorAll('[data-xy]'))b.setAttribute('aria-pressed',String(b.dataset.xy===position.join(',')));
    }
    const stat=n=>{
      const attempts=marks.filter(x=>x.n===n),hits=attempts.filter(t=>t.made).length,total=attempts.length;
      const percent=total?Math.round(hits/total*100):null;
      return {total,percent,line:hits+'/'+total+(total?' ('+percent+'%)':'')}
    };
    function render(){
      const inside=stat(2),outside=stat(3),both=inside.total*outside.total>0;
      $('mark-layer').replaceChildren(...marks.map(({xy,made})=>{
        const el=document.createElementNS('http://www.w3.org/2000/svg','g');
        el.setAttribute('transform','translate('+xy.join(' ')+')');
        el.innerHTML=made?'<circle r="7.5" fill="#78ffe0" stroke="#051526" stroke-width="3"/>':'<path stroke="#081224" stroke-width="8" d="M-6 -6L6 6M6 -6L-6 6"/><path stroke="#fff" stroke-width="3" d="M-6 -6L6 6M6 -6L-6 6"/>';
        return el;
      }));
      $('shot-count').textContent=marks.length+(marks.length===1?' shot':' shots');
      $('mark-rates').textContent='Twos '+inside.line+'  ·  Threes '+outside.line;
      $('mark-help').textContent=marks.length>=500?'500 shots recorded. Undo a shot to change the session.':both?'Try those rates in the game. Small samples can swing wildly.':'Record at least one two and one three to try your percentages.';
      $('mark-undo').disabled=!marks.length;$('mark-hit').disabled=$('mark-miss').disabled=marks.length>=500;
      $('mark-game').disabled=!both;
    }
    function add(made){if(marks.length<500)marks.push({xy:position,n:pointsAt(...position),made});render()}
    for(const b of document.querySelectorAll('[data-xy]'))b.onclick=()=>aim(...b.dataset.xy.split(',').map(Number));
    svg.addEventListener('click',e=>{
      const point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
      const result=point.matrixTransform(svg.getScreenCTM().inverse());aim(result.x,result.y);
    });
    $('mark-hit').onclick=()=>add(true);$('mark-miss').onclick=()=>add(false);
    $('mark-undo').onclick=()=>{marks.pop();render()};
    $('mark-game').onclick=()=>{if(stat(2).total&&stat(3).total)use(stat(2).percent,stat(3).percent)};
    aim(...position);render();
  }
  // Shot result is sampled once. This renderer only replays that recorded outcome.
  // Distances in the shooting plane are metres, then projected onto a 600 x 236 stage.
  function buildReplay(canvas){
    const ctx=canvas.getContext('2d');
    if(!ctx)return ()=>{};
    let raf=0;
    const backdrop=document.createElement('canvas');
    backdrop.width=canvas.width;backdrop.height=canvas.height;
    const b=backdrop.getContext('2d'),TAU=Math.PI*2;
    const line=(c,x,y,X,Y,color,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
    const disk=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()};
    const light=(c,x,y,r,color)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disk(c,x,y,r,g)};
    b.scale(2,2);
    const sky=b.createLinearGradient(0,0,0,236);
    ['#100e20','#14182e','#26375b','#111525','#4a2b26'].forEach((color,i)=>sky.addColorStop(i/4,color));
    b.fillStyle=sky;b.fillRect(0,0,600,236);
    for(let row=0;row<8;row++){
      const y=109+row*10;
      for(let k=0;k<98;k++){
        const s=Math.sin(1.1+k*157.4+row*82.1);
        disk(b,k*6.3,y+2*s-24*((k-48)/50)**2,1+Math.abs(s),s>.98?'#fcf0ac':s<-.67?'#586687':'#070f20');
      }
    }
    for(let i=0;i<6;i++){
      const x=35+i*105;
      light(b,x,9,89,'#faaf5c5f');
      b.beginPath();b.moveTo(x,6);b.lineTo(x+112,195);b.lineTo(x-50,195);b.closePath();b.fillStyle='#fccea210';b.fill();
      for(let k=-2;k<3;k++){disk(b,x+6*k,8,2.1,'#fffade');light(b,x+6*k,8,12,'#ffdb8b99')}
    }
    b.fillStyle='#211f33';b.fillRect(0,180,600,17);
    line(b,0,181,600,181,'#faca87',1.5);
    const floor=b.createLinearGradient(0,193,0,236);
    floor.addColorStop(0,'#bc7b3f');floor.addColorStop(.18,'#ffcf86');floor.addColorStop(.37,'#8b472a');floor.addColorStop(1,'#412320');
    b.fillStyle=floor;b.fillRect(0,193,600,43);
    for(let i=-7;i<=7;i++)line(b,300+i*47,193,300+i*65,236,'#ffe4b577',.6);
    line(b,0,203,600,203,'#ffffff9e',1.2);line(b,125,213,520,213,'#fcd799');
    b.beginPath();b.ellipse(368,211,78,11,0,0,TAU);b.strokeStyle='#fff8cf';b.stroke();
    b.fillStyle='#090e20';b.fillRect(560,136,19,72);b.fillRect(554,203,32,6);
    for(let y of [55,97])line(b,531,y,570,141,'#071122',7);
    line(b,570,140,570,170,'#e4ac52',1.7);
    b.fillStyle='#94c9ee45';b.fillRect(527,43,9,77);b.strokeStyle='#e4edfa';b.lineWidth=2;b.strokeRect(527,43,9,77);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    return (points,made)=>{
      cancelAnimationFrame(raf);
      if(!points)return;
      const fromX=points===2?175:50,hoop=500,rim=104,delta=hoop-fromX;
      const flight=points===2?.95:1.19,dt=flight/67;
      const sx=(points===2?5.1:7.3),vx=(sx-(made?0:.35))/flight;
      const start=1.96,vy=(3.05-start)/flight+4.905*flight;
      const yscale=31,xscale=delta/sx;
      function sample(t){
        let x=fromX+xscale*vx*t,y=rim+yscale*(3.05-start-vy*t+4.905*t*t);
        if(t>flight){
          let d=t-flight;
          if(made){
            x=hoop+8*(1-Math.exp(-10*d));y=rim+yscale*((9.81*flight-vy)*d+4.905*d*d);
          }else{
            x=fromX+xscale*vx*flight-111*d;y=rim-103*d+yscale*4.905*d*d;
          }
          if(y>191)y=191-(y-191)*.33;
        }
        return [x,y];
      }
      function frame(elapsed){
        const t=Math.min(flight+.48,elapsed),over=Math.max(0,t-flight),pulse=over>0?Math.sin(Math.min(1,over/.35)*Math.PI):0;
        ctx.setTransform(2,0,0,2,0,0);
        ctx.drawImage(backdrop,0,0,600,236);
        // Hand-knit net with a damped pull on a successful basket.
        for(let k=0;k<=8;k++){
          const top=hoop-17+k*4.25;
          const bot=hoop-10+k*2.5+(made?pulse*5:0);
          line(ctx,top,rim,bot,rim+28+(made?pulse*10:0),'#fbf7eba0',1.1);
          if(k>0)line(ctx,top,rim,bot-3,rim+28+(made?pulse*10:0),'#fbf7eba0',.9);
        }
        ctx.beginPath();ctx.ellipse(hoop,rim,18,3,0,0,TAU);ctx.strokeStyle='#f77e33';ctx.lineWidth=3.3;ctx.stroke();
        line(ctx,518,104,530,104,'#ff6730',4);
        for(let i=0;i<=67;i+=2){
          const [x,y]=sample(i*dt);
          disk(ctx,x,y,i*dt<t?2.6:1.5,i*dt<t?'#ffe2a2':'#ffffff6b');
        }
        if(made&&over>0){
          for(let i=0;i<19;i++){
            const x=hoop+Math.cos(i*2.3)*over*(70+i*6),y=rim-33-over*(i%6)*45+over*over*340;
            disk(ctx,x,y,Math.max(.1,2.5-4*over),i%2?'#ffd075':'#fff9e5');
          }
        }
        const [x,y]=sample(t);
        ctx.save();ctx.translate(x,y);ctx.rotate(-t*6);light(ctx,0,0,26,'#ff9d24b4');
        const g=ctx.createRadialGradient(-4,-6,1,0,0,10);
        g.addColorStop(0,'#ffd578');g.addColorStop(.52,'#f89330');g.addColorStop(1,'#9f3512');
        disk(ctx,0,0,10,g);line(ctx,-9,0,9,0,'#4d1510',1.3);line(ctx,0,-9,0,9,'#4d1510',1.3);
        for(let f of [-1,1]){
          ctx.beginPath();ctx.moveTo(-7,f*6);ctx.quadraticCurveTo(0,f*2.7,7,f*6);ctx.stroke();
        }ctx.restore();
        if(t>flight-.06&&made&&t<flight+.12)line(ctx,hoop-17,rim+2,hoop+17,rim+2,'#ff9e53',3);
        ctx.fillStyle='#ffdda5';ctx.font='bold 13px system-ui';ctx.fillText(points+' PT',20,34);
        if(t>=flight){
          ctx.font='bold 24px system-ui';ctx.fillStyle='#fffaf2';
          ctx.fillText(made?'Made it':'Off the rim',20,61);
        }
      }
      if(reduce.matches){frame(flight+.22);return}
      const startAt=performance.now();
      const animate=now=>{
        if(!canvas.isConnected||canvas.hidden)return;
        const t=(now-startAt)/1000;
        frame(t);if(t<flight+.48)raf=requestAnimationFrame(animate);
      };
      frame(0);raf=requestAnimationFrame(animate);
    }
  }
  function mount(root,id){
    let current=0,plays=[],results=[],finished=false;
    root.innerHTML=`<article class="court-main">
    <div class="court-board">
      <div class="court-pane">
       <div class="court-tag">NBA &amp; Basketball &nbsp; / &nbsp; Free game</div>
       <h1>The last shot.</h1>
       <p>Four seconds on the clock. You call the play.</p><div class="nba-jump"><a href="${shortLink}" target="_blank" rel="noopener noreferrer">▶ Curry shot chart · YouTube ↗</a><button type="button" id="open-chart">Chart your shots ↓</button></div>
       <div class="court-score"><div>Home<strong id="home-score"></strong></div><div>4th<span id="clock-sec">04.0</span></div><div>Away<strong id="away-score"></strong></div></div>
      </div>
    </div>
    <div class="court-grid">
      <section class="court-choice">
        <div class="court-stage"><strong id="court-counter"></strong><span id="court-right"></span></div>
        <h2 id="court-scene" tabindex="-1"></h2><p id="court-goal"></p>
        <div class="court-buttons"><button type="button" data-attempt="2"><span>Take the two</span><b id="shot-2"></b></button><button type="button" data-attempt="3"><span>Shoot a three</span><b id="shot-3"></b></button></div>
        <canvas id="court-replay" width="1200" height="472" hidden aria-hidden="true"></canvas>
        <div class="court-reveal" id="court-out" aria-live="polite"><strong id="court-verdict"></strong><p id="court-story"></p><p id="court-math"></p></div>
        <button type="button" class="court-motion" id="watch-shot" hidden>Replay animation ↻</button>
        <div class="court-buttons"><button type="button" id="next-game" hidden>Next game →</button><button type="button" id="try-game" hidden>Replay this shot ↻</button></div>
      </section>
      <section class="court-lab"><div class="court-stage"><strong>Set the odds</strong><button type="button" id="court-default">Reset odds</button></div><p>These are fictional shooting and overtime percentages. Change one and see if your choice changes.</p>
      ${['Two-point accuracy','Three-point accuracy','Overtime win rate'].map((label,i)=>`<label for="court-${i}">${label}<output id="cv-${i}" for="court-${i}"></output></label><input id="court-${i}" type="range" min="0" max="100" step="1">`).join('')}
      <div id="court-comparison" hidden>${[2,3].map(n=>`<div class="chance"><span>Win with a ${n} <strong id="win-${n}"></strong></span><div><b id="bar-${n}"></b></div></div>`).join('')}</div></section>
    </div>
    <section id="court-final" hidden tabindex="-1"><h2>Your four-game report</h2><p id="score-total"></p><div id="review-plays"></div><button type="button" id="restart-games">New series ↻</button></section>
    ${chartSection()}
    <section class="court-source">
      <div><h2>Take it to NBA Stats.</h2><p>Look up a team’s shot percentages or compare players in close games. Enter a percentage above and explain what you would call. A season average can hide differences in shot distance and defense.</p>
      <div><a href="https://www.nba.com/stats/teams/shooting" target="_blank" rel="noreferrer noopener">Team shooting ↗</a><a href="https://www.nba.com/stats/players/clutch-traditional" target="_blank" rel="noreferrer noopener">Clutch stats ↗</a><a href="https://official.nba.com/rule-no-5-scoring-and-timing/" target="_blank" rel="noreferrer noopener">Scoring rules ↗</a></div>
      <small>Independent Aperture exercise. No NBA affiliation or endorsement. No live data feed.</small></div>
      <div><h2>Build a sports analytics project.</h2><p>Write a decision rule, test it over a series and defend a play that missed. Bring the results to a coach.</p><a href="#kits/buzzer-lab">Buzzer Lab · $29 kit preview →</a><a href="#instruction/weekly">Explore weekly coaching →</a></div>
    </section>
    <details class="court-notes"><summary>How this model works</summary><p>Each possession ends at the buzzer. A made shot adds two or three. A lead wins, a tie goes to overtime, and a deficit loses. There are no rebounds, fouls or other possessions. Win probability is the chance of a make times its outcome, plus the chance of a miss times its outcome.</p><p>One simulated shot can miss even when it’s the better choice. Your decision score rewards the highest win probability. Equal choices both count.</p></details>
    </article>`;
    const $=s=>root.querySelector('#'+s),shots=[...root.querySelectorAll('[data-attempt]')];
    const recap=buildReplay($('court-replay'));
    const rates=()=>[0,1,2].map(i=>Number($('court-'+i).value)/100);
    function configure(){
      const g=games[current];for(let i=0;i<3;i++)$('court-'+i).value=String(g[i+5]);update();
    }
    function update(){
      const g=games[current],[a,b,c]=rates();
      [a,b,c].forEach((v,i)=>$('cv-'+i).textContent=pct(v));
      [a,b].forEach((v,i)=>$('shot-'+(i+2)).textContent=pct(v)+' to make');
      $('court-counter').textContent=g[0]+' of 4';
      $('court-right').textContent=results.filter(Boolean).length+' of '+results.length+' best calls';
      $('court-scene').textContent=g[1];$('court-goal').textContent=g[2];
      $('home-score').textContent=g[3];$('away-score').textContent=g[4];$('clock-sec').textContent='04.0';
      $('court-comparison').hidden=$('next-game').hidden=$('try-game').hidden=true;
      $('court-replay').hidden=$('watch-shot').hidden=true;recap(0);
      $('court-verdict').textContent='If the score is tied, your chance in overtime is '+pct(c)+'.';
      $('court-story').textContent='Pick a play to see your odds. Only your first call counts.';$('court-math').textContent='';
      $('court-out').removeAttribute('data-good');shots.forEach(b=>b.setAttribute('aria-pressed','false'));
    }
    function comparison(win2,win3){
      $('court-comparison').hidden=false;
      [win2,win3].forEach((w,i)=>{$('win-'+(i+2)).textContent=pct(w);$('bar-'+(i+2)).style.width=pct(w)});
    }
    function shoot(n){
      if(finished)return;
      const g=games[current],margin=g[3]-g[4],[a,b,c]=rates();
      const win2=probability(a,margin,2,c),win3=probability(b,margin,3,c);
      const best=Math.abs(win2-win3)<1e-9?0:win2>win3?2:3;
      const better=best===0||best===n;
      const score=g[3]+(Math.random()<(n===2?a:b)?n:0);
      const end=score===g[4]?(Math.random()<c?'overtime win':'overtime loss'):score>g[4]?'win':'loss';
      $('court-replay').hidden=false;
      $('watch-shot').hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('watch-shot').onclick=()=>recap(n,score>g[3]);
      recap(n,score>g[3]);
      $('home-score').textContent=score;$('clock-sec').textContent='00.0';
      shots.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.attempt===n)));
      $('court-verdict').textContent=best===0?'Both plays are equally strong.':better?'Best call.':'The '+(best===2?'two':'three')+' had better odds.';
      $('court-story').textContent='Simulated shot · '+(score>g[3]?'Made it':'Missed')+' · '+end+'.';
      $('court-out').dataset.good=String(better);
      $('court-math').textContent=margin===-2?'A two only ties. '+pct(a)+' × '+pct(c)+' = '+pct(win2)+' to win, versus '+pct(win3)+' for a three.':margin===-1?'Either make wins. Compare '+pct(win2)+' for two with '+pct(win3)+' for three.':'A miss still leaves overtime. The win chances are '+pct(win2)+' for two and '+pct(win3)+' for three.';
      $('court-comparison').hidden=$('next-game').hidden=$('try-game').hidden=false;
      comparison(win2,win3);
      $('next-game').textContent=current===games.length-1?'See results →':'Next game →';
      if(results.length===current){
        results.push(better);plays.push(g[0]+' · Chose '+n+' · '+pct(n===2?win2:win3)+' win probability · '+(better?'Best call':'Better play available'));
      }
      $('court-right').textContent=results.filter(Boolean).length+' of '+results.length+' best calls';
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('home-score').animate([{transform:'scale(.92)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:410});
    }
    shots.forEach(b=>b.onclick=()=>shoot(+b.dataset.attempt));
    [0,1,2].forEach(i=>$('court-'+i).oninput=()=>{
      update();const g=games[current],[a,b,c]=rates(),m=g[3]-g[4];
      comparison(probability(a,m,2,c),probability(b,m,3,c));
      $('court-story').textContent=results.length>current?'Test another play. Your first call is saved.':'Choose the play with the better odds.';
      if(results.length>current)$('next-game').hidden=false;
    });
    $('court-default').onclick=configure;
    $('try-game').onclick=()=>{update();shots[0].focus()};
    $('next-game').onclick=()=>{
      if(current+1<games.length){current++;configure();$('court-scene').focus();return}
      finished=true;$('court-final').hidden=false;root.querySelector('.court-grid').hidden=true;
      $('score-total').textContent=results.filter(Boolean).length+' of 4 best calls. Only your first decision in each game counts.';
      $('review-plays').replaceChildren(...plays.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));$('court-final').focus();
    };
    $('restart-games').onclick=()=>{current=0;finished=false;results=[];plays=[];$('court-final').hidden=true;root.querySelector('.court-grid').hidden=false;configure();$('court-scene').focus()};
    configure();
    setupChart($,(a,b)=>{
      if(finished)$('restart-games').click();
      $('court-0').value=a;$('court-1').value=b;
      $('court-1').dispatchEvent(new Event('input'));$('court-scene').focus();
      $('court-story').textContent='Using your practice rates. '+(results.length>current?'Your first call still counts.':'Which play gives your team a better chance?');
      $('court-scene').scrollIntoView({block:'center'});
    });
    const showChart=()=>{if($('chart-heading')?.isConnected){$('chart-heading').focus({preventScroll:true});root.querySelector('.shot-work').scrollIntoView({block:'start'})}};
    $('open-chart').onclick=showChart;
    if(id==='chart')requestAnimationFrame(showChart);
    if(id==='two'||id==='three'){shoot(id==='two'?2:3);$('court-scene').focus()}
  }
  return {mount,banner,probability,pointsAt};
})();
// The launch model is deterministic. No model, credential or remote project is needed.
var  futureWork=(()=>{
  const usd=v=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);
  const options=[
    ['Keep the plan',0,0,'Use the original delivery. The team absorbs the delay.'],
    ['Local handoff',1200,1,'Use a local partner for the last step. Confirm capacity before committing.'],
    ['Express delivery',2400,2,'Recover two supplier days. The product build may still determine the finish.']
  ];
  function predict(slip=3,option=0,scope=false,stress=0){
    if(!Number.isInteger(stress)||stress<0||stress>3)throw Error('Invalid stress test');
    if(!Number.isInteger(slip)||slip<0||slip>7||!Number.isInteger(option)||option<0||option>=options.length||typeof scope!=='boolean')throw Error('Invalid scenario');
    slip+=stress;
    const [name,cost,saved]=options[option];
    const jobs=[
      ['Brief','Project lead',1,1200,[]],
      ['Product','Engineering',scope?7:5,scope?8500:7000,[0]],
      ['Supply','Supplier',4+slip-saved,4500+cost,[0]],
      ['Training','Operations',3,2100,[0]],
      ['Integrate','Delivery lead',2,1800,[1,2,3]],
      ['Pilot','Quality lead',2,1400,[4]],
      ['Review','Sponsor',1,500,[5]]
    ];
    const plan=[];
    jobs.forEach(([task,owner,duration,price,needs],idx)=>{
      const start=Math.max(0,...needs.map(i=>plan[i].end));
      if(needs.some(i=>i>=idx))throw Error('Dependencies must come first');
      plan.push({task,owner,start,end:start+duration,duration,price,needs});
    });
    const finish=plan.at(-1).end,budget=plan.reduce((sum,s)=>sum+s.price,0);
    for(let i=plan.length-1;i>=0;i--){
      const next=plan.filter(j=>j.needs.includes(i)),last=Math.min(finish,...next.map(j=>j.latestStart));
      plan[i].latestStart=last-plan[i].duration;plan[i].slack=last-plan[i].end;
    }
    return {name,plan,finish,budget,valid:finish<=12&&budget<=20000,critical:plan.filter(j=>!j.slack).map(j=>j.task),slip,option,scope}
  }
  function context(m){
    return ['Illustrative project — launch a new service at three sites. Deadline day 12. Budget $20,000. All durations are working days.',
      'Supplier delay '+m.slip+' days. Extra scope '+(m.scope?'included (+2 engineering days, $1,500)':'deferred')+'. Selected option — '+m.name+'.',
      'Available supply choices — normal 4 days plus delay at $4,500, local 1 day faster at +$1,200, express 2 days faster at +$2,400. Recompute from the baseline for each alternative.',
      ...m.plan.map(j=>j.task+' / '+j.owner+' / '+j.duration+' days / '+usd(j.price)+' / follows '+(j.needs.map(i=>m.plan[i].task).join(', ')||'nothing')),
      'Current forecast — day '+m.finish+' at '+usd(m.budget)+'. No pilot evidence or sponsor approval supplied.'
    ].join('\n')
  }
  function download(file,body){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1600)
  }
  let active=predict();
  function mount(root){
    root.innerHTML=`<article class="future-lab">
      <nav class="studio-bar" aria-label="Launch simulation"><a href="#home">← All programs</a><span>Commercial simulation &nbsp; / &nbsp; Three-site launch</span><a href="#prompts/04">Compare decisions →</a></nav>
      <div class="future-title"><div><div class="studio-label">The future of project management</div><h1>Can we launch by day 12?</h1></div>
      <button id="future-reset" class="secondary">Reset scenario</button></div>
      <p class="future-intro">Three teams are preparing a service launch. A supplier is late. Find a plan that fits 12 working days and $20,000 while keeping the pilot and sponsor review.</p>
      <section class="future-live">
        <div class="future-choice">
          <label class="future-time" for="future-delay"><strong>Supplier delay</strong> <output id="future-days" for="future-delay"></output></label>
          <input id="future-delay" type="range" min="0" max="7" step="1">
          <fieldset><legend>Recovery plan</legend>${options.map(([label,cost,saved,detail],i)=>`<label><input type="radio" name="recovery" value="${i}"><span><strong>${label}</strong>${detail}<b>${cost?'+'+usd(cost)+' · Save '+saved+' supplier day'+(saved===1?'':'s'):'No added cost'}</b></span></label>`).join('')}</fieldset>
          <label class="future-extra"><input type="checkbox" id="future-scope"><span><b>Add a customer dashboard</b>+2 engineering days · +$1,500</span></label>
        </div>
        <div class="future-display"><div class="future-live-top"><span>Launch forecast</span><strong id="future-status" aria-live="polite"></strong></div>
          <div id="future-facts"></div>
          <div class="future-graph" role="img"></div>
          <p class="future-key"><span>Critical path</span><span>Parallel work with slack</span><span>Deadline</span></p>
          <p id="future-detail"></p>
        </div>
      </section>
      <section class="future-comparison"><h2>What changes the decision?</h2><div class="future-options"></div>
        <p id="future-explain" aria-live="polite"></p></section>
      <div class="future-decision">
        <div><span class="studio-label">Team review</span><h2>Who makes the call?</h2></div>
        <div><h3>Project lead</h3><p>Bring your forecast into the decision room. Compare supplier choices and see which plans hold up if the delay grows.</p><a href="#prompts/04">Stress-test this plan →</a></div>
        <div><h3>Quality lead &amp; sponsor</h3><p>Verify the supplier commitment and pilot evidence. The sponsor owns the release decision. A date within budget alone is insufficient.</p><button type="button" id="future-brief">Save decision brief ↓</button></div>
      </div>
      <p class="future-note">Simulated costs and durations. Your browser calculates the schedule from dependencies. The three parallel teams have separate resources.</p>
    </article>`;
    const q=s=>root.querySelector(s),delay=q('#future-delay'),extra=q('#future-scope'),radios=[...root.querySelectorAll('[name="recovery"]')];
    function refresh(){
      const m=active=predict(+delay.value,radios.findIndex(r=>r.checked),extra.checked);
      const all=options.map((_,i)=>predict(m.slip,i,m.scope)),baseline=all[0],best=all.filter(c=>c.valid).sort((a,b)=>a.budget-b.budget)[0];
      q('#future-days').textContent=m.slip+' day'+(m.slip===1?'':'s');
      delay.setAttribute('aria-valuetext',q('#future-days').textContent);
      const status=q('#future-status');
      status.textContent=m.valid?'Ready for review':m.finish>12?(m.budget>20000?'Late and over budget':'Past deadline'):'Over budget';
      status.classList.toggle('fit',m.valid);
      q('#future-facts').innerHTML=`<div><strong>Day ${m.finish}</strong><small>${m.finish===12?'On target':Math.abs(m.finish-12)+'d '+(m.finish>12?'late':'early')}</small></div>
        <div><strong>${usd(m.budget)}</strong><small>${usd(Math.abs(20000-m.budget))} ${m.budget>20000?'over':'left'}</small></div>`;
      const g=q('.future-graph'),max=Math.max(14,m.finish);
      g.setAttribute('aria-label',m.plan.map(j=>j.task+' days '+(j.start+1)+' to '+j.end+(j.slack?', '+j.slack+' days slack':', critical')).join('. '));
      g.innerHTML=m.plan.map(j=>`<div><span>${j.task}</span><i><b class="${j.slack?'':'urgent'}" style="left:${j.start*100/max}%;width:${j.duration*100/max}%;"></b><em style="left:${1200/max}%"></em></i><span>${j.duration}d</span></div>`).join('');
      q('#future-detail').textContent='Critical work · '+m.critical.join(' → ');
      const explanation=!best?'No option fits both limits. Review the deadline or defer extra scope. Keep integration, pilot and review intact.':best.option===0?'No acceleration is needed. Other work can absorb this delay.':best.name+' is the lowest-cost plan that fits. Verify the supplier’s commitment before spending '+usd(best.budget-baseline.budget)+'.';
      q('#future-explain').textContent=explanation;
      q('.future-options').innerHTML=all.map((a,i)=>`<button type="button" data-route="${i}" aria-pressed="${i===m.option}"><span>${a.name}</span><b>Day ${a.finish} &nbsp; · &nbsp; ${usd(a.budget)}</b><small>${a.valid?'Within plan':a.finish>12?'Past deadline':'Over budget'}${i===0?'':a.finish===baseline.finish?' · No time saved':' · '+usd((a.budget-baseline.budget)/(baseline.finish-a.finish))+' per day recovered'}</small></button>`).join('');
      q('#future-brief').onclick=()=>download('launch-decision.md',['# Launch review · Simulation',context(m),explanation,'Review status — '+status.textContent+'.','Required evidence — supplier confirmation, integration test record and pilot results.','Decision owner — project sponsor. Approval is outstanding.'].join('\n\n'))
    }
    function restore(){delay.value=active.slip;extra.checked=active.scope;radios[active.option].checked=true;refresh()}
    q('.future-options').onclick=e=>{const t=e.target.closest('[data-route]');if(t){const i=Number(t.dataset.route);radios[i].checked=true;refresh();q('[data-route="'+i+'"]').focus({preventScroll:true})}};
    delay.oninput=refresh;extra.onchange=refresh;radios.forEach(r=>r.onchange=refresh);
    q('#future-reset').onclick=()=>{active=predict();restore()};restore()
  }
  return {mount,predict,context,get current(){return active},setScenario(m){active=predict(m.slip,m.option,m.scope)}}
})();
// Synthetic order events. The two paths run the same input so the effect of replay is visible.
var  deliveryLab = (() => {
  const retries=[8,23,37,52,74,91];
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  function model(guard=false,report=false){
    const steps=[
      ['Map order events','Operations',2,1800],
      ['Connect the label printer','Engineering',4,5200],
      ['Run the first pilot','Quality lead',2,2600],
      ...(guard?[['Prevent duplicate labels','Engineering',1,1100],['Repeat the pilot','Quality lead',1,800]]:[]),
      ...(report?[['Add a reporting dashboard','Analytics',3,1900]]:[])
    ];
    let day=0;
    const plan=steps.map(([name,owner,duration,cost])=>({name,owner,duration,start:day+1,end:day+=duration,cost}));
    const total=plan.reduce((n,step)=>n+step.cost,0), log=[],printed=new Set();
    for(let id=1;id<=100;id++){
      const trigger=retries.includes(id)?['Received','Retry']:['Received'];
      for(const event of trigger){
        const duplicate=printed.has(id);
        const action=duplicate?guard?'Ignored':'Duplicate':'Printed';
        if(action!=='Ignored')printed.add(id);
        log.push({order:'ORD-'+String(id).padStart(3,'0'),event,action});
      }
    }
    const duplicate=log.filter(e=>e.action==='Duplicate').length;
    const checks=[
      {ok:duplicate===0&&printed.size===100,label:'One label per order',detail:duplicate?duplicate+' duplicates':'100 unique labels'},
      {ok:day<=10,label:'10 working days',detail:day>10?(day-10)+' days late':day===10?'On deadline':(10-day)+' days early'},
      {ok:total<=12000,label:'$12,000 budget',detail:money(Math.abs(12000-total))+(total<=12000?' left':' over')}
    ];
    const ready=checks.every(c=>c.ok);
    return {guard,report,plan,total,day,log,duplicate,checks,ready};
  }
  const options=()=>`<fieldset class="del-choices"><legend>Change the plan</legend>
    <label><input type="checkbox" id="del-guard"><span><b>Block duplicate labels</b>Check the order ID before printing, then repeat the pilot.<small>+2 working days · +$1,900</small></span></label>
    <label><input type="checkbox" id="del-report"><span><b>Add reporting before launch</b>Include a dashboard for the operations team.<small>+3 working days · +$1,900</small></span></label>
  </fieldset>`;
  function mount(root,initial){
    root.innerHTML=`<article class="delivery">
      <nav class="studio-bar" aria-label="Project delivery"><a href="#home">← All programs</a><span>Commercial case study · Simulation</span><a href="#pace/own">Plan my project →</a></nav>
      <div class="delivery-heading"><div><div class="studio-label">Operations &amp; engineering</div>
        <h1>One order, one label.</h1>
        <p>A distributor wants to automate shipping labels. When the network retries an order, the warehouse prints it twice. Can the team fix it before launch?</p></div>
        <dl><div><dt>Budget</dt><dd>$12,000</dd></div><div><dt>Deadline</dt><dd>10 workdays</dd></div><div><dt>Release owner</dt><dd>Operations lead</dd></div></dl>
      </div>
      <div class="delivery-work">${options()}<section id="del-out" aria-live="polite" aria-atomic="true"></section></div>
      <div class="del-tools"><button id="del-best" type="button">Try the recommended plan</button><button class="secondary" id="del-reset" type="button">Reset pilot</button></div>
      <section class="del-evidence">
        <div><h2>Delivery plan</h2><p>Each step starts when the previous one passes.</p><ol class="del-gantt"></ol></div>
        <div><h2>Order audit</h2><p>Six of 100 sample orders arrive twice. Check each retry below.</p><div id="del-events"></div>
          <details><summary>Inspect all 106 events</summary><div class="del-scroll" tabindex="0" role="region" aria-label="All order events"></div></details>
        </div>
      </section>
      <div class="del-hand"><h2>Release brief</h2><p id="del-decision"></p>
        <p><strong>After release</strong> &nbsp; The warehouse lead checks the first batch against order IDs. If a duplicate appears, stop automated printing, switch to manual review and replay the failing order before restarting.</p>
        <p class="del-note">This fictional project uses simulated events, fixed costs and sequential work. Figures illustrate planning choices. They describe the simulation only.</p>
        <div class="del-tools"><button id="del-print" type="button">Print or save as PDF</button><button class="secondary" id="del-csv" type="button">Export event log ↓</button><a href="#pace/own">Create your project plan →</a></div>
      </div></article>`;
    const q=s=>root.querySelector(s),guard=q('#del-guard'),report=q('#del-report');
    guard.checked=initial==='fixed';
    const current=()=>model(guard.checked,report.checked);
    const events=log=>`<table><thead><tr><th scope="col">Order</th><th scope="col">Event</th><th scope="col">Label</th></tr></thead><tbody>${log.map(e=>`<tr><th scope="row">${e.order}</th><td>${e.event}</td><td class="${e.action==='Duplicate'?'del-red':''}">${e.action}</td></tr>`).join('')}</tbody></table>`;
    function refresh(){
      const m=current();
      q('#del-out').classList.toggle('del-pass',m.ready);
      q('#del-out').innerHTML=`<div class="del-score"><span>Launch decision</span><b>${m.ready?'Ready for review':'Hold release'}</b></div>
        <div class="del-metrics">${[100+m.duplicate,'Day '+m.day,money(m.total)].map((n,i)=>`<div><b>${n}</b><span>${['labels printed','delivery', 'project cost'][i]}</span></div>`).join('')}</div>
        <ul>${m.checks.map(c=>`<li><b class="${c.ok?'del-ok':'del-fail'}">${c.ok?'Pass':'Fail'}</b><span>${c.label}</span><strong>${c.detail}</strong></li>`).join('')}</ul>`;
      q('.del-gantt').innerHTML=m.plan.map(s=>`<li><div><b>${s.name}</b><strong>${money(s.cost)}</strong></div><div><span>${s.owner}</span><span>${s.start===s.end?'Day '+s.end:'Days '+s.start+'–'+s.end}</span></div><div class="del-bar" aria-hidden="true">${Array.from({length:13},(_,i)=>`<i class="${i>=s.start-1&&i<s.end?'set':''} ${i>9?'late':''}"></i>`).join('')}</div></li>`).join('');
      q('#del-events').innerHTML=events(m.log.filter(e=>e.event==='Retry'));
      q('.del-scroll').innerHTML=events(m.log);
      q('#del-decision').textContent=m.ready?'Ask the operations lead to review the pilot. All 100 orders produced exactly one label. The team can deliver on day 10 with $500 left. Schedule reporting as a follow-up.':
        [m.duplicate?'Hold launch until duplicate printing is fixed. Replay all 106 events and confirm one label per order.':'The replay passes.','',m.report?'Move reporting into the next release to meet the budget and deadline.':''].filter(Boolean).join(' ');
      q('#del-best').disabled=m.ready;q('#del-reset').disabled=!m.guard&&!m.report;
    }
    guard.onchange=report.onchange=refresh;
    q('#del-best').onclick=()=>{guard.checked=true;report.checked=false;refresh()};
    q('#del-reset').onclick=()=>{guard.checked=false;report.checked=false;refresh()};
    q('#del-print').onclick=()=>window.print();
    q('#del-csv').onclick=()=>{
      const link=document.createElement('a');
      link.download='aperture-simulated-order-log.csv';
      link.href=URL.createObjectURL(new Blob(['order,event,label\r\n'+current().log.map(e=>[e.order,e.event,e.action].join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
    };
    refresh()
  }
  return {model,mount};
})();
var  projectPace=(()=>{
  // Calendar days are UTC ordinals. Only the user's initial "today" uses local time.
  const DAY=86400000,iso=n=>new Date(n*DAY).toISOString().slice(0,10);
  const ordinal=s=>{const n=typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')/DAY:NaN;return Number.isInteger(n)&&n>=0&&n<=60000&&iso(n)===s?n:NaN};
  const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY};
  const dayName=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const longName=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const weekday=n=>(n+3)%7;
  const dates=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const pretty=n=>dates.format(new Date(n*DAY));
  const hours=m=>(m>=60?Math.floor(m/60)+'h ':'')+(m%60?m%60+'m':m===0?'0m':'');
  const validId=id=>/^(own|[0-8])$/.test(id||'')?id:'0';
  const themes=[
    [4,'Sketch three levels','Build jumps and scoring','Watch a playtest','Revise a level and share the game'],
    [5,'Define the question','Clean and chart the data','Test missing values','Share a reproducible analysis'],
    [6,'Map checkpoints','Implement lap timing','Test ties and reconnects','Record a race and explain the result'],
    [4,'Sketch the layout','Write a build routine','Test in a clean world','Publish a repeatable build recipe'],
    [5,'Map the delivery route','Build and calibrate','Compare ten delivery runs','Document one failure and the fix'],
    [8,'Outline the game loop','Build a playable scene','Run an accessibility playtest','Release a revised build'],
    [7,'Define the data model','Build the tracker','Test validation and recovery','Publish the release checklist'],
    [5,'Model the campus graph','Implement constrained routes','Test delays and closures','Explain the chosen route'],
    [5,'Sketch scoring rules','Build the game loop','Check collisions and restarts','Share the game and test results']
  ];
  const custom=[8,'Agree on scope and success criteria','Build the smallest usable version','Test with the intended users','Review evidence and hand off the release'];
  const theme=id=>id==='own'?custom:themes[Number(validId(id))];
  const memory=new Map();
  const key=k=>'aperture.project.v1.'+k;
  function defaults(id,sample=false){
    const start=today();
    return {start:iso(start+(sample?(7-weekday(start))%7:0)),deadline:'',days:[0,2],length:60,total:theme(id)[0]*60,events:[],title:'',audience:'',test:''};
  }
  function validation(s){
    if(!s||!Number.isFinite(ordinal(s.start))||s.start<'2000-01-01'||s.start>'2099-12-31')return 'Choose a start date between 2000 and 2099.';
    if(s.deadline!==''&&(!Number.isFinite(ordinal(s.deadline))||s.deadline<s.start||s.deadline>'2105-12-31'))return 'Choose a target date on or after the start date.';
    if(!Array.isArray(s.days)||!s.days.length||new Set(s.days).size!==s.days.length||!s.days.every(n=>Number.isInteger(n)&&n>=0&&n<=6))return 'Choose at least one workday.';
    if(!Number.isInteger(s.length)||s.length<15||s.length>240||s.length%5!==0)return 'Use 15 to 240 minutes per session in five-minute steps.';
    if(!Number.isInteger(s.total)||s.total<60||s.total>4800||s.total%30!==0)return 'Estimate 1 to 80 hours in half-hour steps.';
    if(!Array.isArray(s.events)||s.events.length>1000||!s.events.every((e,i)=>e&&Number.isInteger(e.day)&&e.day>=0&&e.day<60000&&(!i||s.events[i-1].day<e.day)&&Number.isInteger(e.minutes)&&e.minutes>=0&&e.minutes<=240))return 'Clear this project history and start again.';
    if(s.events.reduce((n,e)=>n+e.minutes,0)>s.total)return 'Planned time cannot be shorter than the work already completed.';
    return '';
  }
  function load(id){
    const fallback=defaults(id);
    let s=memory.get(id);
    if(!s)try{s=JSON.parse(sessionStorage.getItem(key(id))||'null')}catch{}
    if(!s||validation(s))return fallback;
    for(const k of ['title','audience','test'])s[k]=typeof s[k]==='string'?s[k].slice(0,250):'';
    return s;
  }
  function save(id,s){
    memory.set(id,s);
    try{sessionStorage.setItem(key(id),JSON.stringify(s));return true}catch{return false}
  }
  function schedule(s){
    const error=validation(s);
    if(error)throw Error(error);
    const done=s.events.reduce((n,e)=>n+e.minutes,0),last=s.events.at(-1);
    const first=Math.max(ordinal(s.start),last?last.day+1:0);
    const slots=[];
    let day=first,progress=done;
    while(progress<s.total){
      if(s.days.includes(weekday(day))){
        const minutes=Math.min(s.length,s.total-progress);
        const from=Math.floor(progress*4/s.total), to=Math.ceil((progress+minutes)*4/s.total);
        slots.push({day,minutes,from,to});progress+=minutes;
      }
      day++;
    }
    const finish=slots.at(-1)?.day??last.day;
    const deadline=ordinal(s.deadline);
    let remainingDays=0;
    if(Number.isFinite(deadline)){
      for(let n=first;n<=deadline;n++)if(s.days.includes(weekday(n)))remainingDays++;
    }
    const required=remainingDays&&s.total>done?Math.ceil((s.total-done)/(5*remainingDays))*5:null;
    return {slots,finish,done,first,deadline,required};
  }
  function calendar(rows,id,name){
    const compact=n=>iso(n).replaceAll('-','');
    const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aperture//Project plan//EN','CALSCALE:GREGORIAN'];
    for(const [i,r] of rows.entries()){
      const day=compact(r.day);
      lines.push('BEGIN:VEVENT','UID:aperture-'+id+'-'+day+'@aperture-technology-group.pages.dev','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+compact(r.day+1),
        'SUMMARY:'+name+' - '+r.minutes+' min','DESCRIPTION:Work block '+(i+1)+' of '+rows.length,'TRANSP:TRANSPARENT','END:VEVENT');
    }
    return [...lines,'END:VCALENDAR',''].join('\r\n');
  }
  function readBrief(raw){
    const id=validId(raw),s=load(id);
    return {title:id==='own'?s.title:tracks[Number(id)][0],audience:s.audience,test:s.test,scope:id==='own'?'':tracks[Number(id)][3]};
  }
  function mount(root,raw,variant){
    const id=validId(raw),own=id==='own',sample=variant==='demo'&&id==='0';
    let s=sample?defaults('0',true):load(id),undo=null;
    const themesForProject=theme(id).slice(1);
    const name=own?'My project':tracks[+id][0];
    root.innerHTML=`<article class="pace">
      <nav class="studio-bar" aria-label="Project planner"><a href="#coding">← Coding projects</a><span>Project planner · Free</span><a href="#delivery">Commercial case →</a></nav>
      <div class="pace-top"><h1>${own?'Plan a project.':'Set your pace.'}</h1><label>Project<select id="pace-project">
        <option value="own">Bring your own project</option>${tracks.map(([t],i)=>`<option value="${i}">${t}</option>`).join('')}</select></label></div>
      ${sample?'<p class="pace-info">Film example · Four one-hour sessions on Mondays and Wednesdays. Mark the first complete, then skip the second to see the change. <a href="#pace/0">Use my own schedule →</a></p>':''}
      <div class="pace-layout">
        <section class="pace-inputs" aria-label="Plan settings">
        ${own?`<div class="pace-brief">
          <label>What are you building?<input id="pace-name" maxlength="85" placeholder="e.g. Order tracking portal" autocomplete="off"></label>
          <label>Who will use it?<input id="pace-for" maxlength="110" placeholder="e.g. Customer support team" autocomplete="off"></label>
          <label>What has to work?<textarea id="pace-test" rows="2" maxlength="240" placeholder="e.g. Agents can trace every order from invoice to delivery." autocomplete="off"></textarea></label>
        </div>`:`<div class="pace-kind"><span class="studio-label">${tracks[+id][1]}</span><h2>${tracks[+id][3]}</h2><a href="#project/${id}">View brief →</a></div>`}
        <div class="pace-fields"><label>Start date<input type="date" id="pace-start" required min="2000-01-01" max="2099-12-31"></label><label>Target <small>Optional</small><input type="date" id="pace-deadline" max="2105-12-31"></label></div>
        <fieldset><legend>Workdays</legend><div class="pace-days">${dayName.map((d,i)=>`<label><input aria-label="${longName[i]}" type="checkbox" value="${i}"><span>${d}</span></label>`).join('')}</div></fieldset>
        <div class="pace-fields"><label>Minutes per session<input required id="pace-min" type="number" min="15" max="240" step="5"></label><label>Project hours<input required id="pace-hours" type="number" min="1" max="80" step=".5"></label></div>
        <p class="pace-note" id="pace-privacy"></p><div class="pace-clear"><button id="pace-reset" type="button">Reset this plan</button><button id="pace-undo" type="button">Undo last change</button></div>
        </section>
        <section class="pace-calendar" aria-label="Your schedule">
          <p id="pace-error" role="alert" hidden></p>
          <div id="pace-report">
            <div class="pace-summary" aria-live="polite" aria-atomic="true"><div><span class="studio-label" id="pace-result">Estimated finish</span><b id="pace-end"></b></div>
              <div class="pace-status"></div><progress id="pace-progress" value="0" max="100" aria-label="Completed minutes"></progress>
              <p id="pace-compare"></p></div>
            <div id="pace-proposal" hidden><p></p><button type="button" class="secondary" id="pace-fit"></button></div>
            <div class="pace-actions"><button type="button" id="pace-done">Complete next session</button><button type="button" id="pace-skip" class="secondary">Skip next date</button></div>
            <div class="pace-print-brief"></div>
            <div id="pace-schedule"></div>
            <div class="pace-more"><button type="button" id="pace-export">Download calendar ↓</button><button type="button" id="pace-print">Print plan</button><a href="#portfolio/from-${id}">Write up the project →</a></div>
            <p class="pace-note">Calendar entries are all-day reminders for upcoming sessions. Custom project details stay out of the calendar.</p>
          </div>
        </section>
      </div></article>`;
    const q=v=>root.querySelector(v),days=[...root.querySelectorAll('.pace-days input')];
    const select=q('#pace-project'),fit=q('#pace-fit'),proposal=q('#pace-proposal');
    select.value=id;
    select.onchange=()=>{location.hash='#pace/'+validId(select.value)};
    function fill(){
      q('#pace-start').value=s.start;q('#pace-deadline').value=s.deadline;q('#pace-min').value=s.length;q('#pace-hours').value=s.total/60;
      days.forEach((d,i)=>d.checked=s.days.includes(i));
      if(own){q('#pace-name').value=s.title;q('#pace-for').value=s.audience;q('#pace-test').value=s.test}
    }
    function update(){
      const issue=validation(s),alert=q('#pace-error');
      alert.hidden=!issue;alert.textContent=issue;q('#pace-report').hidden=!!issue;q('#pace-undo').disabled=!undo;
      if(issue)return;
      const stored=!sample&&save(id,s);
      q('#pace-privacy').textContent=sample?'Example only. Your saved project is unchanged.':(stored?'Changes stay in this browser tab. ':'Changes last for this page only. ')+(own?'Leave out private client information. ':'')+'Hours are editable estimates.';
      const {slots,finish,done,deadline,required}=schedule(s);
      q('#pace-result').textContent=slots.length?'Estimated finish':'Plan complete';
      q('#pace-end').textContent=pretty(finish);
      const count=slots.length;
      q('.pace-status').textContent=count+' session'+(count===1?'':'s')+' left · '+hours(done).trim()+' of '+hours(s.total).trim()+' completed';
      q('#pace-progress').max=s.total;q('#pace-progress').value=done;
      const delta=finish-deadline;
      const baseline=schedule({...s,events:[]}).finish;
      const drift=finish-baseline;
      const caption=Number.isFinite(delta)?(delta===0?'On target':Math.abs(delta)+' calendar day'+(Math.abs(delta)===1?'':'s')+(delta>0?' after target':' ahead of target')):
        (drift>0?'Moved from '+pretty(baseline)+' after adjusting sessions.':(count?'Next session · '+longName[weekday(slots[0].day)]+', '+pretty(slots[0].day):'Review your work and record the result.'));
      q('#pace-compare').textContent=caption;
      proposal.hidden=!(count&&delta>0);
      const adjustable=required!==null&&required<=240;
      proposal.querySelector('p').textContent=adjustable?'A longer session on each selected day would meet this target.':'Add another workday or move the target date to fit the remaining hours.';
      fit.hidden=!adjustable;fit.textContent=adjustable?'Switch to '+required+' min sessions':'';
      fit.onclick=()=>{if(adjustable)commit({...s,length:required})};
      q('.pace-actions').hidden=!count;
      q('#pace-export').hidden=!count;
      const list=q('#pace-schedule');
      const dateLine=(r,label,kind)=>`<li class="${kind}"><time datetime="${iso(r.day)}">${dayName[weekday(r.day)]}<strong>${pretty(r.day)}</strong></time><span>${label}</span><b>${r.minutes?r.minutes+' min':'—'}</b></li>`;
      list.innerHTML=(s.events.length?`<details class="pace-history"><summary>Session history (${s.events.length})</summary><ol>${s.events.map(r=>dateLine(r,r.minutes?'Completed':'Skipped','')).join('')}</ol></details>`:'')+
        (count?`<h2>Work sessions</h2><ol class="pace-upcoming" tabindex="0" aria-label="Upcoming work sessions">${slots.map((r,i)=>dateLine(r,themesForProject.slice(r.from,r.to).join(' · '),i===0?'pace-next':'')).join('')}</ol>`:'<h2>All sessions completed</h2>');
      q('.pace-print-brief').textContent=[s.title||name,s.audience,s.test].filter(Boolean).join(' · ');
      q('#pace-export').onclick=()=>{
        const a=document.createElement('a');a.download='aperture-'+id+'-schedule.ics';
        a.href=URL.createObjectURL(new Blob([calendar(slots,id,name)],{type:'text/calendar;charset=utf-8'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
      };
    }
    function commit(next){
      if(!validation(s))undo=s;
      s=next;fill();update();
    }
    q('.pace-inputs').oninput=()=>{
      const next={...s,start:q('#pace-start').value,deadline:q('#pace-deadline').value,
        length:q('#pace-min').valueAsNumber,total:q('#pace-hours').valueAsNumber*60,
        days:days.filter(d=>d.checked).map(d=>Number(d.value))};
      if(own)Object.assign(next,{title:q('#pace-name').value,audience:q('#pace-for').value,test:q('#pace-test').value});
      if(!validation(s))undo=s;s=next;update()
    };
    function advance(work){
      if(validation(s))return;
      const first=schedule(s).slots[0];if(!first)return;
      commit({...s,events:[...s.events,{day:first.day,minutes:work?first.minutes:0}]});
    }
    q('#pace-done').onclick=()=>advance(true);q('#pace-skip').onclick=()=>advance(false);
    q('#pace-reset').onclick=()=>commit(defaults(id,sample));
    q('#pace-undo').onclick=()=>{if(undo){s=undo;undo=null;fill();update()}};
    q('#pace-print').onclick=()=>window.print();
    fill();update()
  }
  return {mount,schedule,validation,readBrief,calendar,defaults};
})();
var  studentPortfolio=(()=>{
  const states=[
    {label:'Connected',value:'12 seats available',img:'connected',copy:'The display shows a fresh count from the sensor.'},
    {label:'Offline',value:'Availability unknown',img:'offline',copy:'Two seconds after the last reading, the display hides the count. The reader sees an explicit warning.'},
    {label:'Restored',value:'12 seats available',img:'connected',copy:'The next valid reading brings the number back. Reconnecting alone never restores a saved count.'}
  ];
  const fields=[
    ['title','Project','Project title',85],
    ['author','Credit','Your name or team and your role',100],
    ['problem','Who needed it?','The person, the problem and why it mattered',300],
    ['work','What did you build?','Your contribution and the decision behind it',360],
    ['test','What had to work?','A specific acceptance test',280],
    ['result','What happened?','Observed results, before and after. Label simulations.',320],
    ['next','What is next?','One open risk or the next experiment',180]
  ];
  const drafts=new Map();
  function edit(root,id){
    const source=id.startsWith('from-')&&/^(own|[0-8])$/.test(id.slice(5))?id.slice(5):'';
    const lab=/^lab-[0-8]$/.test(id)?projectLab.report(Number(id.slice(-1))):null;
    const desk=id==='from-tools'?projectDesk.summaryForPortfolio():null;
    const code=desk?'desk-'+JSON.stringify(desk):lab?id:source;
    const plan=desk||lab||(source?projectPace.readBrief(source):{});
    const draft=drafts.get(code)||{title:plan.title||'',problem:plan.audience||'',test:plan.test||'',result:plan.result||''};
    drafts.set(code,draft);
    root.innerHTML=`<article class="pf pf-edit"><nav class="studio-bar" aria-label="Portfolio tools"><a href="#portfolio">← Example portfolio</a><span>Private working copy</span><a href="${desk?'#tools':'#pace/'+(lab?id.slice(-1):source||'own')}">Edit project plan →</a></nav>
      <div class="pf-head"><h1>Build a case study.</h1>
        <div class="del-tools"><button class="secondary" id="pf-clear" type="button">Clear form</button><button id="pf-print" type="button">Print or save as PDF</button></div></div>
      <div class="pf-grid">
        <section aria-label="Case study editor" class="pf-fields">
          ${lab?'<button type="button" id="pf-use-lab" class="secondary">Use latest simulation result</button>':''}
          <p>Use details you can share. Your draft stays on this page and clears on reload. Save a copy before leaving.</p>
          ${plan.scope?'<p class="pf-prompt">Project goal · '+plan.scope+'</p>':''}
          ${fields.map(([key,name,hint,limit],i)=>`<label>${name}${i<2?`<input id="pf-${key}" maxlength="${limit}" placeholder="${hint}" autocomplete="off">`:`<textarea id="pf-${key}" maxlength="${limit}" rows="3" placeholder="${hint}" autocomplete="off"></textarea>`}</label>`).join('')}
        </section>
        <div class="pf-live">
          <section class="pf-sheet" aria-label="Your portfolio preview"><div class="studio-label">Selected work &nbsp; / &nbsp; 01</div>
          <h2 data-field="title"></h2><p data-field="author"></p>
          ${fields.slice(2).map(([key,label])=>`<div class="pf-answer"><h3>${label}</h3><p data-field="${key}"></p></div>`).join('')}
          </section>
          <p id="pf-message" role="status"></p>
          <button type="button" class="secondary" id="pf-save">Download standalone page ↓</button>
        </div>
      </div></article>`;
    const q=s=>root.querySelector(s),msg=q('#pf-message');
    let cleared;
    function render(){
      for(const [key,,hint] of fields){
        const target=q('[data-field="'+key+'"]'),value=(draft[key]||'').trim();
        target.textContent=value||hint;target.classList.toggle('pf-placeholder',!value);
        if(target.closest('.pf-answer'))target.closest('.pf-answer').classList.toggle('pf-empty',!value)
      }
      const unfilled=['title','work','result'].filter(k=>!draft[k]?.trim()).map(k=>({title:'a project title',work:'your contribution',result:'a result'})[k]);
      q('#pf-save').disabled=q('#pf-print').disabled=unfilled.length>0;
      msg.textContent=unfilled.length?'To export, add '+unfilled.join(', ')+'.':'Ready to export. Empty sections stay out of your copy.';
    }
    function fill(){
      for(const [key] of fields)q('#pf-'+key).value=draft[key]||'';
      render()
    }
    for(const [key] of fields){
      q('#pf-'+key).oninput=e=>{draft[key]=e.target.value;cleared=null;q('#pf-clear').textContent='Clear form';render()}
    }
    q('#pf-clear').onclick=()=>{
      if(cleared){Object.assign(draft,cleared);cleared=null;q('#pf-clear').textContent='Clear form'}
      else{cleared={...draft};for(const [key] of fields)draft[key]='';q('#pf-clear').textContent='Undo clear'}
      fill();
    };
    if(lab)q('#pf-use-lab').onclick=()=>{
      if(draft.result&&draft.result!==lab.result&&!confirm('Replace the result you wrote with the latest simulation result?'))return;
      draft.result=lab.result;cleared=null;q('#pf-clear').textContent='Clear form';fill()
    };
    q('#pf-print').onclick=()=>window.print();
    q('#pf-save').onclick=()=>{
      const panel=q('.pf-sheet').cloneNode(true);
      panel.querySelectorAll('.pf-empty,.pf-placeholder').forEach(el=>el.remove());
      const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>Project portfolio</title><style>*{box-sizing:border-box}body{margin:0;background:#f6f8f2;color:#123c32;font:18px/1.5 system-ui,sans-serif}main{max-width:820px;margin:auto;padding:6vw 5%;overflow-wrap:anywhere}section{border-top:6px solid #174937;padding-top:32px}.studio-label{font-size:13px;letter-spacing:.12em;text-transform:uppercase}h1{font-size:clamp(35px,6.5vw,72px);font-weight:630;letter-spacing:-.055em;line-height:1.03;margin:25px 0 16px}h2{font-size:20px;line-height:1.23;margin:0 0 6px}p{margin:0 0 16px;white-space:pre-wrap}section>p{font:italic 25px Georgia,serif;color:#28624e;margin-bottom:40px}.pf-answer{padding:18px 0 6px;border-top:1px solid #c7d4c7;break-inside:avoid}@media print{main{padding:0}body{background:white;font-size:11pt}h1{font-size:27pt}h2{font-size:14pt}}</style></head><body><main>${panel.outerHTML.replace(/<(\/?)h([23])\b/g,(_,slash,n)=>'<'+slash+'h'+(Number(n)-1))}</main></body></html>`;
      const a=document.createElement('a');a.download='project-portfolio.html';a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1500)
    };
    fill();
  }
  function mount(root,id=''){
    if(id==='edit'||id.startsWith('from-')||/^lab-[0-8]$/.test(id)){edit(root,id);return}
    root.innerHTML=`<article class="pf pf-sample">
      <nav class="studio-bar" aria-label="Portfolio"><a href="#projects">← Project brief</a><span>Selected work · Fictional example</span><a href="#delivery">View commercial case →</a></nav>
      <div class="pf-head">
        <div class="pf-by"><img width="62" height="62" src="/images/maya.jpg" alt=""><div><b>Maya Chen</b><p>Prototype design &amp; testing</p></div></div>
        <div class="del-tools"><button class="secondary" id="pf-print" type="button">Print or save as PDF</button><a class="button" href="#portfolio/edit">Build my portfolio →</a></div>
      </div>
      <section class="pf-hero">
        <div><div class="studio-label">01 &nbsp; / &nbsp; Connected devices</div><h1>Library Seat <em>Finder.</em></h1>
          <p>A seat count is only useful while it’s current. I designed what readers see when a sensor stops responding.</p>
          <div class="pf-meta"><div><span>My role</span>Failure testing</div><div><span>Team output</span>E-ink prototype</div></div>
        </div>
        <figure><img src="/images/library.jpg" width="750" height="500" alt="A wooden display at the library desk showing 12 available seats"><figcaption>01 &nbsp; / &nbsp; Library desk prototype</figcaption></figure>
      </section>
      <section class="pf-decisions"><div><span>01 &nbsp; / &nbsp; The brief</span><h2>Can I trust this count?</h2><p>Our team built a desk display so people could check for a free seat before walking through the library.</p></div>
        <div><span>02 &nbsp; / &nbsp; My contribution</span><h2>I tested a lost signal.</h2><p>When I unplugged the sensor, the last count stayed on screen. I added a two-second timeout to hide stale readings.</p></div>
        <div><span>03 &nbsp; / &nbsp; The decision</span><h2>Unknown is different from zero.</h2><p>Zero would tell readers the library was full. I used “Availability unknown” until the next valid reading arrived.</p></div></section>
      <section class="pf-test">
        <figure><img id="pf-view" src="/images/offline.jpg" width="720" height="375" alt="Availability unknown"></figure>
        <div><span class="studio-label">Evidence &nbsp; / &nbsp; Simulated sensor</span><h2>What the reader sees</h2>
          <div class="pf-states" role="group" aria-label="Inspect a display state">${states.map((a,i)=>`<button type="button" aria-pressed="${i===1}" data-reading="${i}">${a.label}</button>`).join('')}</div>
          <div id="pf-inspect" aria-live="polite"><strong></strong><p></p></div>
          <div class="pf-printed">After two seconds without a signal, “12 seats available” becomes “Availability unknown.” A new reading restores the count.</div>
          <div class="pf-links"><a href="#review">Run the disconnect test →</a><a href="#share">Adapt for a reviewer →</a></div>
        </div>
      </section>
      <section class="pf-next"><h2>What I’d test next</h2><p>I’d log the gaps between normal readings on a busy day. That would tell me whether two seconds hides good counts too often.</p></section>
      <div class="pf-close"><a href="#portfolio/edit" class="button">Write my case study →</a><a href="#pace/own">Plan a new project →</a></div>
    </article>`;
    const q=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-reading]')];
    function show(i){
      const s=states[i];q('#pf-view').src='images/'+s.img+'.jpg';q('#pf-view').alt=s.value;
      q('#pf-inspect strong').textContent=s.value;q('#pf-inspect p').textContent=s.copy;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(1);
    q('#pf-print').onclick=()=>window.print();
  }
  return {mount}
})();
var  enterpriseDesk=(()=>{
  const fields=[
    ['name','Project name',68,'New service rollout'],
    ['customer','Who needs it?',68,'Operations teams at three sites'],
    ['test','How will you know it worked?',155,'Complete 20 handoffs with no duplicate orders'],
    ['lead','Who makes the decision?',65,'Program sponsor'],
    ['risk','What might stop delivery?',120,'The supplier misses the pilot window'],
    ['escape','Fallback if the pilot fails',130,'Keep the existing workflow and review the failed handoffs']
  ];
  const factors=[
    ['days','Working days',1,365,12],['budget','Budget · USD',1,100000000,20000],['build','Build days',1,365,5],['supply','Supply days',1,365,4],
    ['training','Training days',1,365,3],['delay','Delay to supply',0,365,3],['cost','Current estimate · USD',0,100000000,18500],['rate','Recovery cost · USD',0,100000000,1200]
  ];
  const templates=[
    ['Service launch','Three-site rollout','Local delivery teams','Process 20 pilot orders without a lost or duplicate handoff.','Operations lead','Supplier cannot reach all three sites in time.','Retain the current route until the handoff passes a second trial.',12,20000,5,4,3,3,18500,1200],
    ['Product update','Checkout redesign','Mobile shoppers','Complete checkout on five devices with accurate receipts and no duplicate orders.','Product owner','Test devices arrive late.','Keep the current checkout if any test receipt is incorrect.',16,14000,8,5,3,4,13000,950],
    ['Automation','Inventory import','Warehouse operations','Reconcile every item in a 100-row test batch and quarantine conflicts.','Operations manager','The sample data arrives two days late.','Use the previous import method and quarantine any duplicate rows.',13,8000,6,7,2,2,7300,900]
  ];
  const gates=['Partner confirmed capacity','Pilot results meet the test','Fallback has an owner','Decision maker has reviewed the evidence'];
  const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const present=n=>Object.is(n,-0)?0:n;
  function compute(s){
    const end=s.supply+s.delay,critical=Math.max(s.build,s.training,end),normal=critical+6;
    const revised=Math.max(s.build,s.training,Math.max(1,end-1))+6,slack=present(s.days-revised);
    const unspent=s.budget-s.cost-s.rate;
    const bottleneck=[['Build',s.build],['Supply',end],['Training',s.training]].filter(([,days])=>days===critical).map(([n])=>n).join(' and ');
    const viable=revised<=s.days&&unspent>=0,within=normal<=s.days&&s.cost<=s.budget;
    const decision=within?'Keep the original plan. It meets both limits.':viable?'Ask the partner to confirm the one-day recovery.':'Revisit scope, timing or funding before proceeding.';
    return {end,critical,normal,revised,slack,unspent,bottleneck,viable,within,decision}
  }
  let snapshot=null;
  function mount(root){
    root.innerHTML=`<div class="project-intake">
      <nav class="studio-bar" aria-label="Business workspace"><a href="#home">← Programs</a><span>Project planning · Free</span><a href="#future">Launch simulator →</a></nav>
      <div class="mini-tag">Business workspace</div><h1>Bring a project.</h1>
      <p class="brief-lede">Test a deadline, compare a recovery plan and leave with a decision brief. Your draft clears on reload. A copy you open in Project tools stays in this tab. Keep confidential details out.</p>
      <div class="brief-tools"><label>Start with a scenario <select id="case-source">${templates.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}<option value="own">My project</option></select></label><button id="brief-new" class="brief-alt">Clear draft</button></div>
      <div class="brief-desk"><div>
      <section><h2>01 &nbsp; Define the outcome</h2><div class="brief-fields">${fields.map(([id,label,max,placeholder],i)=>`<label class="${i===2||i===5?'broad':''}">${label}${max>100?`<textarea rows="2" id="bp-${id}" maxlength="${max}" placeholder="${placeholder}"></textarea>`:`<input id="bp-${id}" type="text" maxlength="${max}" placeholder="${placeholder}">`}</label>`).join('')}</div></section>
      <section><h2>02 &nbsp; Run the numbers</h2><div class="brief-fields">${factors.map(([id,label,min,max])=>`<label>${label}<input type="number" inputmode="numeric" id="bp-${id}" min="${min}" max="${max}" step="1" required></label>`).join('')}</div>
      <details><summary>How the schedule works</summary><p>The brief takes one day. Build, supply and training then run together on separate teams. Integration and the pilot take two days each. Review takes one day. The recovery plan cuts supply by at most one day and adds the recovery fee. All other work stays in scope.</p></details></section>
      <section><h2>03 &nbsp; Prepare the review</h2><p>Mark only what you’ve verified. A completed checklist records your own assessment.</p>
      <div class="brief-gates">${gates.map((g,i)=>`<label><input type="checkbox" data-gate="${i}">${g}</label>`).join('')}</div></section></div>
      <aside class="brief-ticket"><div class="mini-tag">Decision preview</div><h2 id="brief-title"></h2><p id="brief-test"></p>
      <div id="brief-out" role="status" aria-live="polite"></div>
      <div class="brief-actions"><button data-brief="export">Save brief</button><button data-brief="prompt">Save review sheet</button><button data-brief="print">Print</button></div>
      <p class="brief-warning">No AI request is sent. Use Project tools to turn either forecast into an editable timeline in this tab.</p>
      <div class="brief-transfer"><button data-brief="base">Plan current work</button><button data-brief="recovery">Plan recovery</button></div>
      <a href="#prompts">Stress-test a launch decision →</a>
      <div class="brief-paper"></div></aside></div></div>`;
    const q=s=>root.querySelector(s),box=q('.project-intake'),select=q('#case-source');
    const items=[...fields,...factors],input=id=>q('#bp-'+id);
    const checks=[...box.querySelectorAll('[data-gate]')],actions=[...box.querySelectorAll('[data-brief]')];
    const clearChecks=()=>checks.forEach(c=>c.checked=false);
    function apply(selected){
      select.value=selected;const meta=templates[Number(selected)];
      items.forEach(([id],j)=>{input(id).value=meta?meta[j+1]:j<fields.length?'':factors[j-fields.length][4]});clearChecks();render();
    }
    function read(){
      const s={};
      for(const [key] of fields)s[key]=input(key).value.trim();
      for(const [key] of factors)s[key]=input(key).valueAsNumber;
      return s
    }
    let brief='',prompt='';
    function render(){
      const d=read(),output=q('#brief-out'),count=checks.filter(c=>c.checked).length;
      q('#brief-title').textContent=d.name||'Your project';
      q('#brief-test').textContent=d.test||'Add a measurable test for this project.';
      snapshot={d,selection:select.value,flags:checks.map(c=>c.checked)};
      const bad=factors.find(([id])=>!input(id).validity.valid);
      actions.forEach(b=>b.disabled=Boolean(bad));
      if(bad){
        output.textContent='Enter a whole number for '+bad[1]+' between '+bad[2]+' and '+bad[3]+'.';q('.brief-paper').textContent='';return
      }
      const result=compute(d),{normal,revised,slack,unspent,bottleneck,within,viable}=result;
      const open=fields.filter(([id])=>!d[id]).length;
      const bar=(label,days,price,ok)=>`<div class="brief-scenario"><span>${label}</span><strong>Day ${days} &nbsp; · &nbsp; ${money(price)}</strong>
       <div class="brief-meter"><span class="${ok?'fits':'exceeds'}" style="width:${100*days/Math.max(normal,d.days)}%"></span><i style="left:${Math.min(99,100*d.days/Math.max(normal,d.days))}%"></i></div><small>${days>d.days?(days-d.days)+'d late':days===d.days?'On deadline':(d.days-days)+'d early'} · ${money(Math.abs(d.budget-price))} ${d.budget>=price?'available':'over budget'}</small></div>`;
      output.innerHTML=bar('Current plan',normal,d.cost,within)+bar('Local handoff',revised,d.cost+d.rate,viable)+`<p><b>${bottleneck}</b> sets the current finish. ${result.decision}</p>
        <p class="brief-state">${count}/4 checks · ${open?open+' missing brief fields':!within&&!viable?'Revise the plan':count<4?'Evidence pending':'Ready for a decision'}</p>`;
      brief=['APERTURE   /   DECISION BRIEF', ...fields.map(([id,label])=>label+' — '+(d[id]||'To confirm')),'',
       'PLANNING INPUTS',...factors.map(([id,label])=>label+' — '+d[id]),
       'One day to brief, three parallel tracks, two days to integrate, two pilot days, one review day. Local handoff saves at most one supply day.',
       '','FORECAST','Current plan — day '+normal+' at '+money(d.cost),'Local handoff — day '+revised+' at '+money(d.cost+d.rate),
       'Recovery margin — '+slack+' working days and '+money(unspent),'Current critical work — '+bottleneck,
       result.decision,'','SELF-REPORTED CHECKS',...gates.map((g,i)=>(checks[i].checked?'[x] ':'[ ] ')+g),'',
       'Reviewer decision and date ____________________','Reason and next experiment ____________________'].join('\n');
      prompt='Project review sheet\n\n'+brief+'\n\nDecision owner __________\nEvidence seen __________\nUnresolved risk __________\nChange tested __________\nDecision and follow-up __________';
      q('.brief-paper').textContent=brief
    }
    select.onchange=()=>{
      if(snapshot?.selection==='own'&&fields.some(([k])=>input(k).value.trim())&&!confirm('Replace your current brief with this example?')){select.value=snapshot.selection;return}
      apply(select.value)
    };
    q('#brief-new').onclick=()=>{if(confirm('Clear this brief and reset the estimate?')){apply('own');input('name').focus()}};
    for(const [id] of items)input(id).oninput=()=>{select.value='own';clearChecks();render()};
    for(const c of checks)c.onchange=render;
    for(const b of actions)b.onclick=()=>{
      const action=b.dataset.brief;if(action==='print'){window.print();return}
      if(action==='base'||action==='recovery'){projectDesk.offer(read(),action==='recovery');return}
      const ai=action==='prompt';supplyShop.exportFile('aperture-'+(ai?'review-sheet':'decision-brief')+'.txt',ai?prompt:brief)
    };
    if(snapshot){
      select.value=snapshot.selection;for(const [id] of items)input(id).value=Number.isNaN(snapshot.d[id])?'':snapshot.d[id];
      checks.forEach((c,i)=>c.checked=snapshot.flags[i]);render()
    }else apply('0')
  }
  function connect(page,root){
    const title=root.querySelector('h1')?.textContent?.trim();
    document.title='Aperture School of Technology · '+(page==='home'?'Programs & pricing':(title||'Programs & pricing')).slice(0,78);
    if(page==='future'){
      const target=root.querySelector('.future-intro');
      if(target){
        target.insertAdjacentHTML('afterend',`<div class="film-case"><span>Launch planning exercise</span><button class="brief-alt" id="film-choice">Apply the local handoff</button><a href="#enterprise">Use my numbers →</a></div>`);
        root.querySelector('#film-choice').onclick=()=>{
          root.querySelector('#future-reset').click();
          root.querySelector('[data-route="1"]').click();
          root.querySelector('#future-delay').focus({preventScroll:true})
        }
      }
    }
    if(page==='projects'){
      root.querySelector('.hero')?.insertAdjacentHTML('afterend','<div class="supply-bridge"><div><b>Running a real project?</b><p>Test a commercial launch or write a decision brief.</p></div><a href="#enterprise">Business workspace →</a><a href="#future">Simulate the launch →</a></div>')
    }
  }
  return {mount,connect,compute};
})();
// Fixed test fixtures and explicit rules make every result reproducible without a server.
var  projectLab=(()=>{
  const axis=(label,values,names=values.map(String))=>({label,values,names});
  const specs=[
    ['Late jumps','Recover intended jumps without accepting an extra tap on the way down.','Input tolerance',
      [axis('Grace, milliseconds',[50,100,200]),axis('Input delay, ms',[0,25,45]),axis('Display rate, fps',[30,60,120])],
      'Round the input time up to the next display frame. Only taps inside the grace period count. The first five players intended to jump. The last three taps were accidental.',
      'Compare the last intended tap with the first accidental tap. A bigger window can introduce false positives.',[0,1,0],
      (grace,delay,fps)=>[4,15,26,47,74,131,146,170].map((ms,i)=>{
        const t=Math.ceil((ms+delay)*fps/1000)*1000/fps,jump=t<=grace;
        return ['Tap '+(i+1)+' · '+ms+' ms',Math.round(t)+' ms · '+(jump?'jump':'ignore'),jump===(i<5),i<5?'Intended jump':'Ignore the extra tap']
      })],
    ['Noisy sensor data','Separate real spikes from sensor noise without losing a true event.','Data quality',
      [axis('Alert threshold',[5,10,16]),axis('Window size',[1,3,5]),axis('Sensor drift',[0,3,7])],
      'Each five-minute sample is centered on a known event or quiet interval. Add the drift to each value, average the chosen central window and alert at or above the threshold.',
      'A long window can hide brief spikes. High drift can make normal samples look urgent.',[1,0,1],
      (threshold,width,drift)=>[[[1,2,15,2,1],false],[[1,10,15,11,1],true],[[2,3,4,2,1],false],[[3,13,12,11,4],true],[[0,2,8,2,2],false],[[2,11,10,9,2],true]].map(([set,truth])=>{
        const start=(5-width)/2,mean=set.slice(start,start+width).reduce((s,x)=>s+x+drift,0)/width,alert=mean>=threshold;
        return [set.join(' · '),mean.toFixed(1)+' · '+(alert?'alert':'quiet'),alert===truth,truth?'Known event':'Quiet interval']
      })],
    ['Race timing under load','Recover delayed finishes, reject duplicate packets and keep the memory budget.','Network timing',
      [axis('Late window, ms',[60,120,220]),axis('Recent IDs stored',[4,8,16]),axis('Memory budget, bytes',[160,256,640])],
      'A finish is valid if the official event arrives in time. Ignore a duplicate if its original ID is still in the cache. Allow 32 bytes per stored ID and keep the wait under 200 ms.',
      'Choose the smallest cache that still recognizes the oldest duplicate. Check latency and memory separately.',[0,1,1],
      (window,cache,memory)=>[...[41,84,114].map((lat,i)=>['Racer '+(i+1),lat+' ms late',lat<=window,'Within the late window']),...[3,7].map(g=>['Duplicate after '+g+' IDs',g<cache?'ignored':'recounted',g<cache,'Ignore repeat IDs']),['Buffer',cache*32+' bytes',cache*32<=memory,'At most '+memory+' bytes'],['Wait',window+' ms',window<200,'Under 200 ms']]],
    ['An automated greenhouse','Schedule harvests around water, building supplies and a maintenance window.','Resource planning',
      [axis('Growing beds',[3,5,7]),axis('Water per bed',[2,3,5]),axis('Available water',[12,18,24])],
      'Each bed uses four blocks and two minutes of work. Up to three water units per bed improve yield. Each unit adds two harvest units per bed. Extra water is wasted.',
      'Separate the crop target from water capacity. Compare marginal yield before adding a bed.',[2,1,1],
      (beds,drink,supply)=>[['Harvest',beds*Math.min(drink,3)*2+' units',beds*Math.min(drink,3)*2>=30,'At least 30 units'],['Water',beds*drink+' units',beds*drink<=supply,'At most '+supply+' units'],['Blocks',beds*4,beds*4<=24,'At most 24 blocks'],['Maintenance',beds*2+' min',beds*2<=12,'Finish in 12 minutes']]],
    ['Last-mile dispatch','Deliver all three loads, keep the battery reserve and meet a pickup window.','Fleet operations',
      [axis('Route',[0,1,2],['Short & steep','Level route','Long detour']),axis('Drive power',[1,2,3],['Economy','Balanced','Fast']),axis('Charge at start, %',[62,80,100])],
      'The three legs take 2, 3 and 4 minutes before the route and power factors. Steep, level and detour routes multiply time by 0.9, 1 and 1.35. Their battery costs are 18, 12 and 16 points per leg. Each extra power level saves 16% of time and adds four points of drain per leg. Allow a 1, 2 or 3 point load penalty.',
      'The steep shortcut costs more energy. Compare the last stop with the reserve before increasing power. This is a planning model, separate from the sensor trials.',[0,2,1],
      (route,power,charge)=>{
        let t=0,c=charge;
        return [2,3,4].map((d,i)=>{
          t+=d*[.9,1,1.35][route]*(1-(power-1)*.16);c-=[18,12,16][route]+4*(power-1)+i+1;
          return ['Stop '+(i+1),t.toFixed(2)+' min · '+c+'% left',c>=20&&t<=[3,5,8][i],'By minute '+[3,5,8][i]+', ≥20% charge']
        })
      }],
    ['Accessible rendering','Preserve readable cues when the visual workload spikes.','Frame budgets',
      [axis('Particle load',[1,3,6],['Low','Medium','High']),axis('Cue mode',[0,1,2],['Color only','Shape + text','Flashing']),axis('Target fps',[30,45,60])],
      'Each scene has a fixed base frame cost. Add the particle load in milliseconds and one millisecond for shape and text. Compare with 1,000 divided by the target frame rate. This project requires at least 45 fps, a non-color cue and no flashing.',
      'Keep shape and text. Reduce decorative rendering before removing information.',[2,0,2],
      (fx,mode,fps)=>[...[9,12,15,11].map((n,i)=>['Scene '+(i+1),n+' + '+(fx+Number(mode===1))+' ms',n+fx+Number(mode===1)<=1000/fps,'≤ '+(1000/fps).toFixed(2)+' ms']),['Alternative cue',['Color only','Shape and text','Flashing'][mode],mode===1,'Shape and text'],['Frame rate',fps+' fps',fps>=45,'At least 45 fps']]],
    ['Offline edits collide','Merge edits from two devices and preserve the decision history.','Data integrity',
      [axis('Conflict policy',[0,1,2],['Last write','Review changes','Duplicate task']),axis('ID cache',[2,5,8]),axis('Review capacity',[1,2,4])],
      'Two fields have conflicting edits. Each needs a separate review. A retry after four newer events needs at least five remembered IDs. Each remembered ID uses 40 bytes of the 240-byte working limit.',
      'Fast writes can erase another contributor’s work. Save a review slot for each conflict.',[0,1,1],
      (mode,cache,capacity)=>[['Due date',['Overwritten','Held for review','Two copies'][mode],mode===1,'Keep one task and both edits'],['Owner',['Overwritten','Held for review','Two copies'][mode],mode===1,'Keep a review history'],['Replay',cache>4?'Ignored':'Applied twice',cache>4,'Reject a retry after four newer IDs'],['Memory',cache*40+' bytes',cache*40<=240,'At most 240 bytes'],['Reviews',capacity+' slots',mode===1&&capacity>=2,'Review both fields']]],
    ['A campus event change','Move a group through a step-free route before the venue closes.','Queue management',
      [axis('Entrance',[0,1,2],['Steps','East ramp','West lift']),axis('Group size',[4,10,18]),axis('Minutes available',[6,9,12])],
      'The stairs, ramp and lift take 3, 5 and 4 minutes to reach. Each entry batch adds two minutes. The entrances process 12, 8 and 4 people per batch. Everyone must use a step-free route without splitting across entrances.',
      'A shorter walk may hide a longer queue. This exercise models event entry separately from the route map.',[2,1,1],
      (gate,size,minutes)=>{
        const batches=Math.ceil(size/[12,8,4][gate]),end=[3,5,4][gate]+2*batches;
        return [['Entry',['Steps','East ramp','West lift'][gate],gate!==0,'Step-free access'],['Queue',batches+' batches',batches<=3,'At most three batches'],['Arrival',end+' min',end<=minutes,'By minute '+minutes]]
      }],
    ['The missing collision','Detect a fast object passing through a thin target without exhausting CPU time.','Physics simulation',
      [axis('Speed, px / frame',[10,24,40]),axis('Physics substeps',[1,3,5]),axis('Frame budget, ms',[8,12,16])],
      'A moving point travels from zero to the selected speed within one frame. Five targets start at different fractions of that distance and extend 8 px. A hit requires a sampled position inside the target. Rendering costs 5 ms and each step costs 2 ms.',
      'Look for a target between samples. More sampling can fix a miss but exceed the frame budget.',[2,0,1],
      (speed,steps,budget)=>[...[.01,.22,.39,.57,.75].map((q,i)=>{
        const x=q*speed,hit=Array.from({length:steps},(_,k)=>(k+1)*speed/steps).find(z=>z>=x&&z<=x+8);
        return ['Target '+(i+1)+' · '+x.toFixed(1)+' px',hit?'Hit at '+hit.toFixed(1)+' px':'Missed',Boolean(hit),'Sample inside 8 px']
      }),['Frame cost',5+steps*2+' ms',5+steps*2<=budget,'At most '+budget+' ms']]]
  ];
  function evaluate(i,choice){
    const spec=specs[i];if(!spec||choice.length!==3||choice.some(n=>!Number.isInteger(n)||n<0||n>2))throw Error('Unknown test settings');
    const labels=spec[3].map((x,n)=>x.names[choice[n]]),rows=spec[7](...choice.map((v,n)=>spec[3][n].values[v]));
    const passed=rows.filter(r=>r[2]).length;return {labels,rows,passed,ok:passed===rows.length}
  }
  function search(i,choice){
    let candidates=[];for(let n=0;n<27;n++){
      const options=[Math.floor(n/9),Math.floor(n/3)%3,n%3],r=evaluate(i,options);
      if(r.ok)candidates.push({options,labels:r.labels,changed:options.reduce((a,v,j)=>a+Number(v!==choice[j]),0),distance:options.reduce((a,v,j)=>a+Math.abs(v-choice[j]),0)})
    }
    return candidates.sort((a,b)=>a.changed-b.changed||a.distance-b.distance)
  }


  const style=[
    ['#2f3158','#45497a','#ffb27e','#e4edb1'],['#123f41','#126661','#cdff83','#85ded0'],['#15264b','#254375','#ff9578','#ffe192'],
    ['#133f32','#176146','#deee9c','#91d6c1'],['#0d3230','#13554e','#cced6f','#fee3ac'],['#402558','#67437e','#ffbd87','#e1c3ff'],
    ['#1c3749','#235b70','#8be2eb','#c9ff9f'],['#283841','#384e5f','#86e3ca','#ffe2a2'],['#142457','#233f75','#d2f87a','#82ccff']
  ];
  function visual(i,options=specs[i][6],slot='tile'){
    const [bg,panel,c,d]=style[i],path=(s,k=c,width=4,more='')=>`<path d="${s}" fill="none" stroke="${k}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
    const box=(x,y,w,h,k=c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${k}"/>`;
    const dot=(x,y,r,k=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`;
    const repeat=(count,fn)=>Array.from({length:count},(_,j)=>fn(j)).join('');
    const [a,b,z]=options,uid='scene-'+slot+i;
    let art='';
    if(i===0){
      art=repeat(4,j=>box(11+j*91,150-27*j,58,36,panel)+box(11+j*91,150-27*j,58,7,c))+
       path('M47 136 Q96 '+(24+a*15)+' 138 108 T232 83 Q282 2 311 46',d,3,'stroke-dasharray="5 8"')+box(118+25*b,69-11*z,24,24,d,5)+dot(135+25*b,77-11*z,2.3,bg)+dot(306,37,11,c);
    }else if(i===1){
      art=repeat(5,k=>path('M38 '+(47+k*24)+'h281','#ffffff26',1))+repeat(17,k=>{const y=121-16*Math.sin(k*1.27)-(k===5||k===12?56:0)-z*9;return box(42+k*16,y,10,153-y,k===5||k===12?d:panel,2)+dot(47+k*16,y-4,3.8,c)})+path('M34 '+(115-a*24)+'h284',c,2,'stroke-dasharray="5 8"');
    }else if(i===2){
      art=path('M-20 170 Q142 171 167 82T395 76',panel,88)+path('M-20 170 Q142 171 167 82T395 76',d,3,'stroke-dasharray="21 13"')+path('M-20 132 Q112 127 140 53T370 24',c,4);
      art+=repeat(3,k=>`<g transform="translate(${67+k*75+(k===0?15*a:0)},${139-k*42+z*6}) rotate(${[-14,-52,8][k]})">${box(-18,-11,36,22,k===1?c:d,6)}${box(-7,-9,16,18,bg,4)}${box(9,-5,4,10,'#fff')}</g>`);
    }else if(i===3){
      art=repeat(3+2*a,j=>{let x=118+50*(j%3)-36*Math.floor(j/3),y=58+16*(j%3)+31*Math.floor(j/3);return `<g transform="translate(${x} ${y})"><path d="M0 0l45 15-32 19-45-15z" fill="${d}"/><path d="M-32 19l45 15 32-19v17l-32 19-45-15z" fill="${panel}" stroke="${d}"/>${path('M6 14v-'+(11+b*5),c,4)}${dot(2,-1-b*4,6,c)}${dot(13,-7-b*4,8,c)}</g>`});
    }else if(i===4){
      art=path('M28 143h72V60h125v85h92',d,4,'stroke-dasharray="8 7"')+dot(29,143,9,c)+dot(317,145,9,c)+box(260,35,49,30,panel)+box(264,39,13+7*z,22,c)+box(308,44,6,12,c)+`<g transform="translate(${114+25*a} 49) rotate(-9)">${box(-36,-10,79,58,bg,11)}${box(-30,-9,66,53,c,9)}${box(-22,-2,50,28,bg,9)}${dot(-9,12,5,d)}${dot(16,12,5,d)}${box(-41,1,9,36,d)}${box(39,1,9,36,d)}</g>`;
    }else if(i===5){
      art=repeat(4+a*3,j=>dot(165+113*Math.sin(j*1.46),93+61*Math.cos(j*3.51),3+j%3,d))+box(96,36,157,112,panel,18)+path('M129 112l43-54 45 54z',c,6)+dot(172,93,8,d)+box(129,128,88,6,d,2);
    }else if(i===6){
      art=path('M58 96 H85Q110 96 110 71T135 45H216Q238 45 238 71T260 96H298',d,4)+path('M58 96 H85Q110 96 110 121T135 147H216Q238 147 238 121T260 96H298',c,4)+dot(55,96,14,d)+dot(292,96,14,c)+box(141,22,64,46,d,6)+box(148,28,50,32,bg)+box(141,124,64,46,c,6)+box(148,130,50,32,bg)+repeat(3,j=>box(157,34+j*8,19+(j+a)%3*6,3,d,1)+box(157,136+j*8,21+(j+b)%3*6,3,c,1));
    }else if(i===7){
      art=repeat(20,j=>box(35+(j%5)*59,21+Math.floor(j/5)*42,43,28,panel,6))+path(a===0?'M27 99h196V57h99':a===1?'M27 99h75V15h111v42h109':'M27 99h65v42h124V57h106',c,6)+dot(27,99,10,d)+dot(322,57,10,d)+repeat(3+jmod(b),k=>dot(40+9*k,80,3.2,d));
    }else{
      art=box(258,25,10,129,d,4)+path('M37 137L295 36',d,2,'stroke-dasharray="5 8"')+repeat(5+2*b,j=>dot(53+24*j,131-9.4*j,3+j*.84,c))+dot(261,49,17,c)+repeat(8,j=>path('M'+(261+26*Math.cos(j*.785))+' '+(49+26*Math.sin(j*.785))+'l'+12*Math.cos(j*.785)+' '+12*Math.sin(j*.785),c,3));
    }
    function jmod(x){return x*2}
    return `<svg class="lab-art" viewBox="0 0 350 190" aria-hidden="true"><defs><pattern id="${uid}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#ffffff30"/></pattern></defs><rect width="350" height="190" fill="${bg}"/><rect width="350" height="190" fill="url(#${uid})"/>${art}</svg>`
  }
  const recent=new Map();
  function gallery(root){
    const results=root.querySelector('#results');if(!results)return;
    results.classList.add('lab-gallery');
    [...results.children].forEach((el,i)=>{
      const [name,desc,area]=specs[i];
      el.insertAdjacentHTML('afterbegin',`<a class="lab-poster" href="#project/${i}" aria-label="Try ${name}">${visual(i)}<small>${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${area}</small></a>`);
      el.querySelector('p').innerHTML=`<b>${name}.</b> ${desc} <small>${tracks[i][2]}</small>`;
      el.querySelector('a.button').textContent='Run experiment';
    });
    const controls=root.querySelector('.controls');
    if(controls){
      controls.insertAdjacentHTML('beforeend','<button type="button" id="lab-clear" class="brief-alt">Reset filters</button><span id="lab-count" role="status">9 projects</span>');

      const search=controls.querySelector('[data-search]'),filter=controls.querySelector('[data-filter]');

      controls.querySelector('#lab-clear').onclick=()=>{search.value='';filter.value='All';search.dispatchEvent(new Event('input'));search.focus()}
    }
  }
  function experiment(i,root){
    const [title,desc,tag,axes,rule,hint,initial]=specs[i];let values=initial.slice(),last=null;
    const block=document.createElement('section');block.className='lab-bench';
    block.innerHTML=`<div class="lab-main"><div class="lab-scene"></div><div class="lab-editor"><div class="mini-tag">${tag} · Simulation</div><h2>${title}</h2><p>${desc}</p>
    <div class="lab-axes">${axes.map(({label,names},k)=>`<label>${label}<select id="setting-${k}" data-axis="${k}">${names.map((n,j)=>`<option value="${j}">${n}</option>`).join('')}</select></label>`).join('')}</div>
    <details><summary>Rules and assumptions</summary><p>${rule}</p></details></div></div>
    <div class="lab-out"><div class="lab-feedback" role="status"></div><div class="lab-matrix"></div>
    <div class="lab-tools"><button data-try="solve">Find a passing setup</button><button class="secondary" data-try="pin">Pin run</button><button class="secondary" data-try="reset">Reset</button><button class="secondary" data-try="download">Save evidence ↓</button></div>
    <p class="lab-hint" role="status"></p><div class="lab-comparison"></div>
    <details class="lab-table"><summary>Inspect each check</summary><table><thead><tr><th>Test</th><th>Observed</th><th>Required</th><th>Result</th></tr></thead><tbody></tbody></table></details>
    <div class="lab-links"><a href="#pace/${i}">Plan this build →</a><a href="#essentials/${['scratch','python','free','free','hardware','free','automate','pi','python'][i]}">Tools &amp; supplies →</a><a href="#portfolio/lab-${i}">Write a case study →</a></div></div>`;
    const anchor=root.querySelector('.hero');if(!anchor)return;anchor.after(block);
    const q=s=>block.querySelector(s),controls=Array.from(block.querySelectorAll('[data-axis]'));
    const run=()=>evaluate(i,values);
    function redraw(){
      controls.forEach((el,k)=>el.value=String(values[k]));
      const r=run();
      recent.set(i,{title:tracks[i][0],audience:desc,test:rule.slice(0,270),result:`Simulation · ${last?("Before "+last.passed+"/"+last.rows.length+". "):""}${r.passed}/${r.rows.length} checks passed with ${axes.map((a,k)=>a.label+" = "+r.labels[k]).join(", ")}.${r.ok?"":" Recheck "+r.rows.find(row=>!row[2])[0]+"."}`});
      q('.lab-scene').innerHTML=visual(i,values,'active')+`<span>${r.passed} / ${r.rows.length} checks</span>`;
      q('.lab-hint').textContent='';
      q('.lab-feedback').innerHTML=`<b>${r.ok?'All checks pass':(r.rows.length-r.passed)+' to resolve'}</b> <span>${r.ok?'Try the next constraint. Can you keep the result?':hint}</span>`;
      q('.lab-matrix').innerHTML=r.rows.map(([k,a,ok])=>`<span class="${ok?'meets':'misses'}" title="${k} · ${a}"><span aria-hidden="true">${ok?'✓':'×'}</span> ${k}</span>`).join('');
      q('tbody').innerHTML=r.rows.map(([k,a,ok,y])=>`<tr><th scope="row">${k}</th><td>${a}</td><td>${y}</td><td>${ok?'Pass':'Miss'}</td></tr>`).join('');
      q('.lab-comparison').innerHTML=last?`<b>Pinned run · ${last.passed}/${last.rows.length}</b><span>${last.labels.join(' / ')}</span><b>Now · ${r.passed}/${r.rows.length}</b><span>${r.labels.join(' / ')}</span>`:'';
      q('[data-try="pin"]').textContent=last?'Replace pinned run':'Pin run';
    }
    function save(){
      const table=[['Project','Run','Setting 1','Setting 2','Setting 3','Test','Observed','Required','Result']];
      for(const [label,r] of [['Pinned',last],['Current',run()]]){
        if(!r)continue;
        for(const [check,value,pass,required] of r.rows)table.push([tracks[i][0]+' simulation',label,...axes.map((a,k)=>a.label+' = '+r.labels[k]),check,value,required,pass?'Pass':'Miss'])
      }
      supplyShop.exportFile('aperture-lab-'+(i+1)+'.csv',table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n','text/csv');
    }
    controls.forEach((el,k)=>el.onchange=()=>{values[k]=Number(el.value);redraw()});
    q('[data-try="solve"]').onclick=()=>{
      const variants=search(i,values);if(!variants.length){q('.lab-hint').textContent='No setting passes all checks.';return}
      const {options,changed}=variants[0];if(!last)last=run();values=options.slice();redraw();
      q('.lab-hint').textContent=variants.length+' of 27 combinations pass. '+(changed?'Changed '+changed+' of 3 settings, the fewest needed. Compare the two runs.':'Your setup already passes.')
    };
    q('[data-try="pin"]').onclick=()=>{last=run();redraw()};
    q('[data-try="reset"]').onclick=()=>{last=null;values=initial.slice();redraw()};
    q('[data-try="download"]').onclick=save;redraw()
  }
  function mount(page,id,root){
    if(page==='coding')gallery(root);
    if(page==='project'&&/^[0-8]$/.test(id))experiment(Number(id),root);
  }
  return {mount,specs,evaluate,search,report:i=>recent.get(i)};
})();
// A bounded, deterministic plan model. No DOM, network, storage or model dependency.
var  projectEngine=(()=>{
 const profiles=[
   ['Open a repair hub',10,9200,'Can a second repair counter open on time and clear the day’s backlog?',[
    ['Set service targets','Operations',1,450,[],'Agree on a maximum wait of 15 minutes and 24 completed repairs per day.'],
    ['Set up the parts bench','Facilities',3,700,[0],'Simulate a return and replace a missing part from the reserve bin.'],
    ['Connect the booking system','Developer',4,680,[0],'Book the last time twice and confirm only one person can reserve it.'],
    ['Train the opening shift','Team lead',2,480,[1],'Three staff members can open, assign and close a trial repair.'],
    ['Run the peak-hour trial','Quality lead',2,790,[2,3],'Serve 24 simulated arrivals. Check the waiting time and the unserved count.'],
    ['Decide whether to open','Sponsor',1,500,[4],'Attach trial results and name the person who will stop the rollout if waits grow.']
   ]],
   ['Launch a ticket exchange',12,12000,'Can fans transfer a ticket without either person losing access or admitting two people?',[
    ['Map ticket ownership','Product lead',1,650,[],'Walk through transfer, cancellation and duplicate entry.'],
    ['Design the transfer flow','Designer',3,550,[0],'A keyboard user can start and undo a transfer.'],
    ['Build the ticket ledger','Engineer',4,890,[0],'Replaying the same transfer produces a single change.'],
    ['Test offline scanning','Venue staff',3,740,[0],'Simulate a lost connection and rejoin without duplicate entry.'],
    ['Rehearse a sold-out event','QA lead',3,840,[1,2,3],'Resolve all duplicate scans and count valid entries against capacity.'],
    ['Approve the pilot','Event director',1,660,[4],'Save a rollback plan and a decision with the trial results.']
   ]],
   ['Map the heat on a city block',14,6900,'Which sidewalk needs shade first when budgets cover only one block?',[
    ['Choose the survey area','Planner',1,380,[],'Agree on three sites, measurement times and a comparison block.'],
    ['Calibrate the sensors','Lab team',2,640,[0],'Paired readings at the same location differ by less than 0.5 °C.'],
    ['Map access and shade','Survey team',3,450,[0],'Mark existing shade, step-free routes and gaps on all three sites.'],
    ['Record midday readings','Analyst',4,410,[1],'Label missing readings and exclude incomplete periods from the comparison.'],
    ['Compare two designs','Designer',3,530,[2,3],'Show the change in shaded walking distance for each design.'],
    ['Present the tradeoff','Planner',1,500,[4],'Explain the recommended block and one uncertainty that could change the decision.']
   ]],
   ['My project',7,2000,'',[
    ['Define the outcome','Lead',1,100,[],'Record who needs the result and how to measure it.'],
    ['Build a first version','Builder',3,300,[0],'Demonstrate one complete use case.'],
    ['Check the result','Reviewer',1,150,[1],'Repeat a test and record whether it passed.']
   ]]
 ];
 // Create a separate, unverified schedule from the business brief. Do not invent per-task rates.
 function fromBrief(d,recover=false){
   const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f]+/g,' ').trim();
   const plan={format:1,title:clean(d.name)||'Business project',objective:clean(d.test),capacity:3,
     budget:d.budget,due:d.days,fixed:d.cost+(recover?d.rate:0)};
   const tasks=[
     ['Agree on the brief','Project lead',1,[],clean(d.customer)?'Confirm the goal with '+clean(d.customer)+'.':'Confirm the users, outcome and deadline.'],
     ['Build the change','Delivery team',d.build,[0],'Run the new workflow end to end with a test order.'],
     [recover?'Recover the supply delay':'Prepare supplies','Supply lead',Math.max(1,d.supply+d.delay-(recover?1:0)),[0],
       'Confirm capacity and review this risk. '+(clean(d.risk)||'Record the main risk.')],
     ['Train the team','Training lead',d.training,[0],'The team demonstrates both the normal and fallback workflow.'],
     ['Integrate the work','Operations',2,[1,2,3],'Check the fallback. '+(clean(d.escape)||'Assign someone to restore the previous process.')],
     ['Run the pilot','Quality lead',2,[4],clean(d.test)||'Define a measurable pilot target before review.'],
     ['Review the decision','Sponsor',1,[5],(clean(d.lead)||'The decision owner')+' reviews the pilot results and records whether to proceed.']
   ];
   plan.tasks=tasks.map(([name,role,days,needs,check],id)=>({id,name,role,days,rate:0,needs,check,note:'',passed:false}));
   validate(plan);return plan;
 }
 const keys=(v,names)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===names.length&&names.every(k=>Object.hasOwn(v,k));
 const ok=(test,msg)=>{if(!test)throw new Error(msg)};
 const num=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const text=(s,n,empty=false)=>typeof s==='string'&&s.length<=n&&(empty||s.trim())&&!/[\u0000-\u001f\u007f]/.test(s);
 const clone=o=>JSON.parse(JSON.stringify(o));
 function example(i=0){
   const [title,due,budget,objective,tasks]=profiles[i];
   return {format:1,title,objective,capacity:2,budget,due,tasks:tasks.map(([name,role,days,rate,needs,check],id)=>({id,name,role,days,rate,needs:[...needs],check,note:'',passed:false}))}
 }
 function validate(plan){
   ok(keys(plan,['format','title','objective','capacity','budget','due','tasks',...(plan&&Object.hasOwn(plan,'fixed')?['fixed']:[])])&&plan.format===1,'Choose an Aperture project file saved from Tools.');
   ok(text(plan.title,68)&&text(plan.objective,180,true),'Enter a project name and keep the goal under 181 characters.');
   ok(num(plan.capacity,1,4)&&num(plan.due,1,365)&&num(plan.budget,0,100000000)&&(!Object.hasOwn(plan,'fixed')||num(plan.fixed,0,200000000)),'Use 1–4 slots, a deadline of 1–365 working days and whole-dollar costs.');
   ok(Array.isArray(plan.tasks)&&num(plan.tasks.length,1,12),'Use between 1 and 12 tasks.');
   const ids=new Set();
   for(const t of plan.tasks){
     ok(keys(t,['id','name','role','days','rate','needs','check','note','passed'])&&num(t.id,0,999999)&&!ids.has(t.id),'Each task needs a unique ID.');
     ids.add(t.id);
     ok(text(t.name,60)&&text(t.role,36)&&text(t.check,200)&&text(t.note,300,true),'Enter a task, owner and acceptance test within the character limits.');
     ok(num(t.days,1,730)&&num(t.rate,0,99999),'Use 1–730 days and a daily cost between $0 and $99,999.');
     ok(Array.isArray(t.needs)&&new Set(t.needs).size===t.needs.length&&t.needs.length<=11,'List each prerequisite only once.');
     ok(typeof t.passed==='boolean'&&(!t.passed||t.note.trim().length>=8),'Record what you observed before marking a test as passed.');
   }
   const names=new Set(plan.tasks.map(t=>t.name.trim().toLowerCase()));
   ok(names.size===ids.size,'Use a distinct name for each task.');
   const sorted=[],seen=new Set();
   for(const t of plan.tasks)ok(t.needs.every(id=>ids.has(id)),'Remove missing prerequisites.');
   while(sorted.length<ids.size){
     const ready=plan.tasks.filter(t=>!seen.has(t.id)&&t.needs.every(id=>seen.has(id)));
     ok(ready.length,'This would create a loop. Remove a prerequisite and try again.');
     for(const t of ready){sorted.push(t);seen.add(t.id)}
   }
   const passed=new Set();
   for(const t of sorted)if(t.passed){
     ok(t.needs.every(id=>passed.has(id)),'Check the prerequisites before recording this result.');
     passed.add(t.id)
   }
   return sorted;
 }
 function resetAfter(tasks,id,includeSelf=true){
   const changed=new Set([id]);
   for(let n=0;n<tasks.length;n++)for(const t of tasks)if(t.needs.some(k=>changed.has(k)))changed.add(t.id);
   for(const t of tasks)if(changed.has(t.id)&&(includeSelf||t.id!==id))t.passed=false;
   return changed;
 }
 function evaluate(plan){
   const sorted=validate(plan);
   const by=new Map(sorted.map(t=>[t.id,t])),next=new Map(sorted.map(t=>[t.id,sorted.filter(o=>o.needs.includes(t.id))]));
   const tail=new Map();
   for(const t of [...sorted].reverse())tail.set(t.id,t.days+Math.max(0,...next.get(t.id).map(o=>tail.get(o.id))));
   const urgency=(a,b)=>tail.get(b.id)-tail.get(a.id)||a.id-b.id;
   const rules=[['Long chain first',urgency],['More follow-up tasks first',(a,b)=>next.get(b.id).length-next.get(a.id).length||urgency(a,b)],['Short task first',(a,b)=>a.days-b.days||urgency(a,b)]];
   const effort=sorted.reduce((n,t)=>n+t.days,0);
   function trial(slots,[rule,priority]){
     const waiting=new Set(sorted),end=new Map(),lanes=Array(slots).fill(0),bars=[];
     let now=0;
     while(waiting.size){
       const ready=[...waiting].filter(t=>t.needs.every(id=>end.get(id)<=now)).sort(priority);
       for(const t of ready){
         const lane=lanes.findIndex(d=>d<=now);if(lane<0)break;
         const earliest=Math.max(0,...t.needs.map(id=>end.get(id)));
         const finish=now+t.days;
         bars.push({...t,start:now,end:finish,lane,wait:now-earliest});
         waiting.delete(t);end.set(t.id,finish);lanes[lane]=finish;
       }
       if(waiting.size){
         now=Math.min(...lanes.filter(d=>d>now));ok(Number.isFinite(now),'This plan cannot be scheduled.');
       }
     }
     return result(slots,rule,bars);
   }
   function result(slots,rule,bars){
     const days=Math.max(...bars.map(t=>t.end)),last=bars.find(t=>t.end===days);
     const driving=new Set();let k=last;
     while(k){driving.add(k.id);k=bars.find(b=>k.needs.includes(b.id)&&b.end===k.start)||bars.find(b=>b.lane===k.lane&&b.end===k.start)}
     return {rule,bars,days,slots,driving,lower:Math.max(...tail.values(),Math.ceil(effort/slots)),peak:Math.max(...bars.map(t=>t.lane))+1};
   }
   // Try alternative dispatch orders if the three greedy rules miss the bound.
   // Frames start in chronological order. A slot may be reserved for a later
   // prerequisite. Stop at the lower bound or a fixed amount of work.
   function improve(incumbent){
     const {slots,lower}=incumbent;
     if(incumbent.days===lower)return incumbent;
     const order=[...sorted].sort(urgency),lanes=Array(slots).fill(0),end=new Map(),sequence=[];
     let remaining=2400;
     function explore(now,work){
       if(--remaining<0||incumbent.days===lower)return;
       if(!work){
          // Replay the selected order at each lane’s earliest valid start. This
          // also closes any idle gaps introduced by the search's time cursor.
          const freeAt=Array(slots).fill(0),finished=new Map();
          const bars=sequence.map(t=>{
             const earliest=Math.max(0,...t.needs.map(k=>finished.get(k)));
             const start=Math.max(freeAt[t.lane],earliest),end=start+t.days;
             freeAt[t.lane]=end;finished.set(t.id,end);
             return {...t,start,end,wait:start-earliest};
          }).sort((a,b)=>a.start-b.start||a.lane-b.lane);
          const trial=result(slots,'Alternative task order',bars);
          if(trial.days<incumbent.days)incumbent=trial;
          return
       }
       const free=Math.min(...lanes),first=Math.max(now,free),goal=incumbent.days-1;
       if(lanes.reduce((s,d)=>s+Math.max(0,goal-Math.max(d,now)),0)<work)return;
       const lane=lanes.indexOf(free);
       for(const t of order){
         if(remaining<0||incumbent.days===lower)return;
         if(end.has(t.id)||!t.needs.every(k=>end.has(k)))continue;
         const earliest=Math.max(0,...t.needs.map(k=>end.get(k)));
         const start=Math.max(first,earliest),stop=start+t.days;
         if(start+tail.get(t.id)>=incumbent.days)return; // This unscheduled chain can no longer improve.
         end.set(t.id,stop);lanes[lane]=stop;
         sequence.push({...t,start,end:stop,lane,wait:start-earliest});
         explore(start,work-t.days);
         sequence.pop();lanes[lane]=free;end.delete(t.id);
       }
     }
     explore(0,effort);
     return incumbent;
   }
   const choices=[];
   for(let i=1;i<=4;i++){
     const runs=rules.map(rule=>trial(i,rule));
     // An additional lane never has to be used if retaining a previous plan finishes earlier.
     if(i>1)runs.push({...choices.at(-1),slots:i,lower:Math.max(...tail.values(),Math.ceil(effort/i))});
     const greedy=runs.sort((a,b)=>a.days-b.days||a.peak-b.peak)[0];
     const bestRun=improve(greedy);
     choices.push({...bestRun,greedyDays:greedy.days});
   }
   const cost=sorted.reduce((sum,t)=>sum+t.rate*t.days,plan.fixed||0);
   const passing=sorted.filter(t=>t.passed);
   const eligible=sorted.filter(t=>!t.passed&&t.needs.every(id=>by.get(id).passed)).sort(urgency);
   const best=choices.find(x=>x.days<=plan.due)||choices.find(x=>x.days===choices[3].days);
   return {cost,effort,choices,best,by,eligible,passing,current:choices[plan.capacity-1]};
 }
 function csvCell(v){
    const s=String(v);
    return '"'+(/^[\s]*[=+\-@]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
 }
 function csv(plan){
   const {current,by}=evaluate(plan);
   const rows=[['Name','Description','Section']];
   for(const t of current.bars)rows.push([t.name,
    (t===current.bars[0]&&plan.fixed?'Fixed project cost (count once): $'+plan.fixed+'. ':'')+'Owner role: '+t.role+'. Days '+(t.start+1)+'–'+t.end+'. Planned cost: $'+t.rate*t.days+'. Wait for: '+(t.needs.map(k=>by.get(k).name).join(', ')||'none')+'. Test: '+t.check+(t.note?' Observation: '+t.note:''),
    t.passed?'Self-checked':t.needs.every(k=>by.get(k).passed)?'Ready':'Waiting']);
   return rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
 }
 return {example,fromBrief,validate,evaluate,clone,resetAfter,csv,profiles:profiles.map(p=>p[0])};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=projectEngine;
var  projectDesk=(()=>{
 const E=projectEngine,storageKey='aperture-plan-v1',usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
 const money=n=>usd.format(n);
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tabs=['Schedule','Evidence','Handoff'];
 const count=(n,s)=>n+' '+s+(n===1?'':'s');
 let plan=E.example(0),past=[],future=[],view=0,focusId=null,model,revision=0;
 let root,tabOnly=true,base=null,receipt=null,preview='',appState='',incoming=null;
 const q=s=>root.querySelector(s);
 const act=(id,name,extra='')=>`<button type="button" class="pt-action ${extra}" data-do="${id}">${name}</button>`;
 const status=msg=>{if(q('#pt-notice'))q('#pt-notice').textContent=msg};
 const copy=E.clone;
 function read(){
   try{
     const raw=sessionStorage.getItem(storageKey);
     if(raw){const p=JSON.parse(raw);E.validate(p);plan=p;appState='Restored this tab’s plan.'}
   }catch{appState='The saved plan could not be loaded. An example is open.'}
 }
 read();
 function save(){
   try{sessionStorage.setItem(storageKey,JSON.stringify(plan));tabOnly=true}
   catch{tabOnly=false;try{sessionStorage.removeItem(storageKey)}catch{}}
 }
 function output(name,body,type='text/plain'){
   const a=document.createElement('a');a.download=name;
   a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
 function replace(next,message,track=true){
   const nextModel=E.evaluate(next);
   if(track){past.push(copy(plan));if(past.length>24)past.shift();future=[]}
   plan=next;model=nextModel;revision++;
   save();render();status(message)
 }
 function changes(dir){
   const undo=dir==='undo',from=undo?past:future,to=undo?future:past;
   if(!from.length)return;
   to.push(copy(plan));replace(from.pop(),undo?'Change undone.':'Change restored.',false)
 }
 function statement(){
   const d=plan.due-model.current.days,b=plan.budget-model.cost;
   return [d===0?'On deadline':count(Math.abs(d),'day')+(d<0?' late':' early'),b===0?'On budget':money(Math.abs(b))+(b<0?' over':' left')];
 }
 function summary(){
   const {current:r,cost,eligible,passing}=model,[time,cash]=statement();
   return `<div class="pt-stats" aria-label="Plan forecast">
    <div><span>Finish</span><strong>Day ${r.days}</strong><small class="${r.days>plan.due?'late':''}">${time} · target ${plan.due}</small></div>
    <div><span>Planned cost</span><strong>${money(cost)}</strong><small class="${cost>plan.budget?'late':''}">${cash} of ${money(plan.budget)}</small></div>
    <div><span>Ready to check</span><strong>${eligible.length}</strong><small>${plan.tasks.length-eligible.length-passing.length} waiting on evidence</small></div>
    <div><span>Self-checked</span><strong>${passing.length} <i>of ${plan.tasks.length}</i></strong><div class="pt-meter"><span style="width:${100*passing.length/plan.tasks.length}%"></span></div></div>
   </div>`;
 }
 function schedule(){
   const r=model.current, scale=Math.max(r.days,Math.min(plan.due,r.days+3)),tick=Math.max(1,Math.ceil(scale/8)),ticks=[];
   for(let i=0;i<scale;i+=tick)ticks.push(`<span style="left:${100*i/scale}%">${i+1}</span>`);
   const delayed=r.bars.find(t=>r.driving.has(t.id)&&t.days<=728);
   const rows=r.bars.map(t=>{
     const names=t.needs.map(id=>model.by.get(id).name).join(', ');
     const days=t.start+1===t.end?'Day '+t.end:'Days '+(t.start+1)+'–'+t.end;
     return `<button type="button" data-edit-task="${t.id}" class="pt-gantt-row" aria-label="Edit ${h(t.name)}, ${days}, ${h(t.role)}${names?', after '+h(names):''}">
       <span class="pt-row-title"><b>${h(t.name)}</b><small>${h(t.role)} · ${count(t.days,'day')}</small></span>
       <span class="pt-track" aria-hidden="true"><span class="pt-bar ${r.driving.has(t.id)?'drives':''} ${t.end>plan.due?'late':''}" style="left:${100*t.start/scale}%;width:${100*t.days/scale}%"></span></span>
       <span class="pt-row-total">${money(t.rate*t.days)}<small>${days}</small></span>
     </button>`
   }).join('');
   const best=model.best, fastest=model.choices.at(-1).days;
   const saved=model.choices[0].days-r.days;
   const limiting=r.bars.filter(t=>r.driving.has(t.id)).sort((a,b)=>b.days-a.days)[0];
   const wait=r.bars.find(t=>t.wait);
   const explanation=wait?'“'+h(wait.name)+'” waits '+count(wait.wait,'day')+' for a free slot.':'“'+h(limiting.name)+'” is on the chain that sets the finish date.';
   const recommendation=best.days>plan.due?'Even the fastest plan tested is '+count(best.days-plan.due,'day')+' late. Shorten a task on the dark path or change the deadline.':best.slots===plan.capacity?'This is the smallest team tested that meets the deadline.':count(best.slots,'slot')+' can meet the deadline in '+count(best.days,'day')+'.';
   const difference=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
   const baseline=base?`<div class="pt-diff"><b>Compared with saved baseline</b><span>${difference(r.days-base.days)} working days · ${model.cost-base.cost<0?'−':model.cost===base.cost?'':'+'}${money(Math.abs(model.cost-base.cost))}</span>${act('unpin','Clear')}</div>`:'';
   return `<div class="pt-layout"><section class="pt-schedule">
    <div class="pt-chart-head"><h2>Project timeline</h2>${act('add','+ Add task')}</div>
    <p class="pt-desc">Select a task to edit its timing, cost or prerequisites.</p>
    ${plan.fixed?`<p class="pt-fixed">Includes ${money(plan.fixed)} in fixed costs. Task rates add to that amount.</p>`:''}
    <div class="pt-chart-bottom">${delayed?act('delay','Try a two-day delay','pt-dark'):''}${act('pin',base?'Replace baseline':'Save baseline')}${delayed?'<span class="pt-dim">Applies to “'+h(delayed.name)+'”</span>':''}</div>
    ${baseline}
    <div class="pt-axis" aria-hidden="true"><span>Task &amp; owner</span><span class="pt-ticks">${ticks.join('')}</span><span>Cost</span></div>
    <div style="--pt-step:${100*tick/scale}%;--pt-due:${100*Math.min(1,plan.due/scale)}%" class="pt-rows ${plan.due<r.days?'past-due':''}">${rows}</div>
    <div class="pt-legend"><b>Sets the finish date</b><b>Parallel work</b>${plan.due<r.days?'<b>Past deadline</b>':''}</div>
    </section><aside class="pt-capacity"><span class="pt-kicker">Staffing</span><h2>How many at once?</h2>
    <p>A slot handles one task at a time. Try a different team size.</p>
    <div class="pt-slots">${model.choices.map(c=>`<button type="button" data-capacity="${c.slots}" aria-pressed="${plan.capacity===c.slots}"><span>${count(c.slots,'slot')}</span><span class="pt-capbar"><i style="width:${c.days/model.choices[0].days*100}%"></i></span><b>${count(c.days,'day')}</b></button>`).join('')}</div>
    <p class="pt-insight">${saved?'You save '+count(saved,'day')+' compared with one slot. ':''}${saved&&fastest===r.days&&plan.capacity<4?'More slots won’t shorten this plan. ':''}${explanation}</p>
    <p>${recommendation}</p>
    ${act('settings','Edit budget & deadline','pt-white')}
    <details><summary>How the forecast works</summary><p>We compare three rules when a slot opens. Start the longest remaining chain, unlock the most tasks, or finish a short task first. If those rules miss the earliest possible bound, we also search up to 2,400 alternative partial schedules. We keep the fastest plan found, including smaller teams’ plans.</p><p>${r.rule}. ${r.greedyDays>r.days?'This saves '+count(r.greedyDays-r.days,'day')+' over the initial options. ':''}The longest chain and total workload require at least ${count(r.lower,'day')}. ${r.days===r.lower?'This schedule reaches that minimum.':'A faster arrangement may exist.'}</p><p>Each task runs without interruption. Slots are interchangeable. Names show responsibility. Cost is the sum of fixed costs and each daily task rate times working days. No charge is added for idle time.</p></details>
    </aside></div>`
 }
 function evidence(){
   const ready=model.eligible;
   const link=receipt?`<div class="pt-record"><b>${h(receipt.state)}</b><p>${h(receipt.title)}</p>
      <a href="${h(receipt.link)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
      <small>Checked ${h(new Date(receipt.at).toLocaleString())} · ${h(receipt.at)}</small>
      ${act('forget','Remove link')}</div>`:'';
   const tasks=[...model.current.bars].sort((a,b)=>Number(a.passed)-Number(b.passed)||Number(!ready.some(t=>t.id===a.id))-Number(!ready.some(t=>t.id===b.id)));
   return `<div class="pt-layout"><section class="pt-schedule">
    <h2>Acceptance checks</h2><p class="pt-desc">Record what happened. A task can pass once its prerequisites pass. These checks are your own assessment.</p>
    ${tasks.map(t=>{
      const needs=t.needs.filter(id=>!model.by.get(id).passed).map(id=>model.by.get(id).name);
      return `<article class="pt-proof"><span class="pt-flag ${t.passed?'complete':needs.length?'waiting':'open'}">${t.passed?'Self-checked':needs.length?'Waiting':'Ready'}</span><h3>${h(t.name)}</h3><p>${h(t.check)}</p>
      ${needs.length?'<p class="pt-reason">Waiting for '+h(needs.join(', '))+'</p>':''}
      ${t.note?'<p class="pt-observation">'+(t.passed?'Observed':'Saved note')+' · '+h(t.note)+'</p>':''}
      <button type="button" class="pt-action" data-proof="${t.id}">${t.passed?'Review result':needs.length?'Add a note':'Record result'}</button></article>`
    }).join('')}
   </section><aside class="pt-checker"><span class="pt-kicker">Optional source</span><h2>Check a GitHub link</h2>
    <p>Use a public pull request or commit. Only the public path is sent to GitHub when you press Check.</p>
    <form id="pt-github"><label>Public GitHub URL<input id="pt-url" type="url" required placeholder="https://github.com/…" autocomplete="off" maxlength="360"></label>
    <button type="submit" class="pt-action pt-dark">Check public link</button></form><p id="pt-github-status" role="status"></p>
    ${link}<p class="pt-desc">An open or merged request confirms its repository status. You still need to check the work.</p></aside></div>`
 }


 function memo(){
   const p=model.current;
   return [
    plan.title, plan.objective, '',
    'Working forecast · '+statement().join(' · '),
    'Finish on day '+p.days+' of '+plan.due+' with '+count(plan.capacity,'slot')+'.',
    'Planned cost '+money(model.cost)+' of '+money(plan.budget)+'.',
    ...(plan.fixed?['Includes '+money(plan.fixed)+' in fixed project costs plus the daily rates below.']:[]),
    model.passing.length+' of '+plan.tasks.length+' checks recorded as passed by the planner.',
    'Ready for a check: '+(model.eligible.map(t=>t.name).join(', ')||'no checks left')+'.','',
    ...p.bars.flatMap(t=>[t.name+' · '+t.role+' · days '+(t.start+1)+'–'+t.end+' · '+money(t.rate*t.days),
      'After: '+(t.needs.map(k=>model.by.get(k).name).join(', ')||'no dependencies'),
      'Acceptance: '+t.check,
      (t.passed?'Self-checked':'Open')+(t.note?' · '+t.note:''),'']),
    ...(receipt?['Public GitHub source · '+receipt.link+' · '+receipt.state+' · checked '+receipt.at]:[]),
    ...(preview?['Preview · '+preview]:[]),
    'This forecast assumes interchangeable slots. Actual work and independent approvals should be recorded separately.'
   ].join('\n')
 }
 function handoff(){
   const all=model.passing.length===plan.tasks.length,fit=model.current.days<=plan.due&&model.cost<=plan.budget;
   const prompt=memo()+'\n\nReviewer notes\nEvidence seen · \nRemaining risk · \nNext decision · ';
   return `<div class="pt-layout"><section class="pt-schedule"><div class="pt-chart-head"><h2>Review the handoff</h2><span class="pt-flag ${all&&fit?'complete':'waiting'}">${all&&fit?'Ready for review':!fit?'Plan needs work':'Checks remain'}</span></div>
     <p class="pt-desc">${!fit?'Resolve the cost or time overrun before review.':all?'Every task has an observation. A reviewer still needs to confirm the work.':'Carry open checks along with the plan so a reviewer can see what remains.'}</p>
     <div class="pt-links">${act('memo','Download brief ↓','pt-dark')}<a class="pt-action" href="#portfolio/from-tools">Write portfolio case →</a></div>
     <pre class="pt-summary">${h(memo())}</pre>
   </section><aside class="pt-checker"><h2>Use your tools</h2>
      <h3>Asana</h3><p>Import your CSV, then set real assignees and connect the dependencies listed in each description.</p>
      ${act('csv','Download task CSV ↓')}
      <h3>Review notes</h3><p>Attach your own observations before copying the handoff. Nothing is sent automatically.</p>
      <label>Review notes<textarea id="pt-prompt" rows="5" spellcheck="false">${h(prompt)}</textarea></label>
      ${act('prompt','Copy notes')}
      <h3>Vercel</h3><p>Add a public preview to the brief. Only the address is included. No deployment status is inferred.</p>
      <form id="pt-host"><label>Public preview URL<input id="pt-preview" type="url" value="${h(preview)}" autocomplete="off" maxlength="350" placeholder="https://project.vercel.app"></label>
      <button type="submit" class="pt-action">${preview?'Update preview':'Add preview'}</button></form>
      ${preview?`<p><a target="_blank" rel="noreferrer noopener" href="${h(preview)}">Open preview ↗</a></p>${act('clear-preview','Remove preview')}`:''}
   </aside></div>`
 }
 function render(){
   const prior=root.querySelector('dialog[open]');if(prior)prior.close();
   model=E.evaluate(plan);
   root.innerHTML=`<section class="pt" aria-labelledby="pt-title">
    <div class="pt-header"><div><span class="pt-kicker">Project tools</span><h1 id="pt-title">${h(plan.title)}</h1>
      <p class="pt-goal">${h(plan.objective||'Start with a goal, then edit each task to match your work.')}</p></div>
    <div class="pt-links">${act('choose','Change project')}${act('save','Save file ↓','pt-dark')}</div></div>
    <div class="pt-toolbar"><div class="pt-tabs" role="group" aria-label="Project sections">${tabs.map((t,i)=>`<button type="button" data-tab="${i}" aria-pressed="${i===view}">${t}</button>`).join('')}</div>
      <div class="pt-links"><button class="pt-action" type="button" data-do="undo" ${past.length?'':'disabled'}>↶ Undo</button><button class="pt-action" type="button" data-do="redo" ${future.length?'':'disabled'}>↷ Redo</button>${act('settings','Edit plan')}</div>
    </div>
    <p role="status" class="pt-message" id="pt-notice"></p>
    ${summary()}${[schedule,evidence,handoff][view]()}
    <div class="pt-foot"><span>${tabOnly?'Your plan stays in this tab.':'Tab storage is unavailable.'} Use Save file to keep a copy. Linked evidence and preview URLs stay in memory.</span>${act('discard','Clear plan')}</div>
    <dialog aria-labelledby="pt-modal-title" id="pt-modal"></dialog>
   </section>`;
 }
 const field=(label,key,value,max,kind='text',min=0)=>`<label>${label}<input required name="${key}" type="${kind}" value="${h(value)}" ${kind==='number'?`min="${min}" max="${max}" step="1" inputmode="numeric"`:`maxlength="${max}"`}></label>`;
 function modal(title,content,submit,apply){
   const dialog=q('#pt-modal');
   dialog.innerHTML=`<form id="pt-form" autocomplete="off"><div class="pt-chart-head"><h2 id="pt-modal-title">${title}</h2><button type="button" data-do="cancel" aria-label="Close" class="pt-action">✕</button></div>
   ${content}<p id="pt-error" role="alert" tabindex="-1"></p>
   ${submit?`<div class="pt-links"><button type="submit" class="pt-action pt-dark">${submit}</button>${act('cancel','Cancel')}</div>`:''}
   </form>`;
   dialog.showModal();
   q('#pt-form').onsubmit=e=>{
     e.preventDefault();if(!apply)return;
     try{apply(new FormData(e.target))}
     catch(err){q('#pt-error').textContent=err.message;q('#pt-error').focus()}
   };
   dialog.querySelector('input:not([type=hidden],[type=file]),select,textarea')?.focus();
 }
 function settings(){
   modal('Edit project',`${field('Project name','title',plan.title,68)}
     <label>Decision or goal<textarea name="objective" rows="2" maxlength="180">${h(plan.objective)}</textarea></label>
     <div class="pt-field-pair">${field('Deadline in days','due',plan.due,365,'number',1)}${field('Budget (USD)','budget',plan.budget,100000000,'number')}</div>
     ${field('Fixed cost in addition to daily rates (USD)','fixed',plan.fixed||0,200000000,'number')}
     <p class="pt-desc">Use working days from the start and whole dollars. Avoid names, credentials and customer information.</p>`,
     'Update plan',f=>replace({...plan,title:f.get('title').trim(),objective:f.get('objective').replace(/[\r\n]+/g,' ').trim(),budget:+f.get('budget'),fixed:+f.get('fixed'),due:+f.get('due')},'Plan updated.'))
 }
 function edit(id){
   const existing=model.by.get(id),t=existing||{id:Math.max(...model.by.keys())<999999?Math.max(...model.by.keys())+1:Array.from({length:13},(_,i)=>i).find(i=>!model.by.has(i)),name:'',days:1,role:'',rate:0,needs:[],check:'',note:'',passed:false};
   if(!existing&&plan.tasks.length>=12)return status('This planner can schedule up to 12 tasks.');
   const dependent=plan.tasks.some(o=>o.needs.includes(t.id));
   modal(existing?'Edit task':'Add a task',`${field('Task name','name',t.name,60)}${field('Owner role','role',t.role,36)}
     <div class="pt-field-pair">${field('Working days','days',t.days,730,'number',1)}${field('Daily cost (USD)','rate',t.rate,99999,'number')}</div>
     ${field('What must work?','check',t.check,200)}
     <fieldset class="pt-require"><legend>Wait for these tasks</legend>
       ${plan.tasks.filter(a=>a.id!==id).map(a=>`<label><input type="checkbox" name="needs" value="${a.id}" ${t.needs.includes(a.id)?'checked':''}>${h(a.name)}</label>`).join('')||'No other tasks yet.'}
     </fieldset>
     <p class="pt-desc">Editing a task reopens its checks and any that depend on it. Notes are kept.</p>
     ${existing&&plan.tasks.length>1?(dependent?'<p class="pt-desc">Remove this task from its follow-up tasks before deleting it.</p>':act('delete','Remove this task')):''}`,'Save task',f=>{
       const next=copy(plan);const row={...t,name:f.get('name').trim(),days:+f.get('days'),role:f.get('role').trim(),check:f.get('check').trim(),rate:+f.get('rate'),needs:f.getAll('needs').map(Number)};
       if(existing&&JSON.stringify(t)===JSON.stringify(row)){q('#pt-modal').close();return}
       if(existing)next.tasks=next.tasks.map(a=>a.id===t.id?row:a);else next.tasks.push(row);
       E.resetAfter(next.tasks,t.id);
       replace(next,'Timeline and checks updated.');
       q('[data-edit-task="'+row.id+'"]')?.focus({preventScroll:true})
     });
   focusId=id;
 }
 function proof(id){
   const t=model.by.get(id),ok=t.needs.every(n=>model.by.get(n).passed);
   modal('Record a check',`<h3>${h(t.name)}</h3><p>${h(t.check)}</p>
   <label>What happened?<textarea name="note" maxlength="300" rows="4">${h(t.note)}</textarea></label>
   <label class="pt-approved"><input name="passed" type="checkbox" ${t.passed?'checked':''} ${ok?'':'disabled'}> I checked this task against its acceptance test.</label>
   <p class="pt-desc">${ok?'Write at least eight characters for a passing check. Changing the result reopens dependent checks.':'Finish the prerequisites first. You can still keep an observation here.'}</p>`,'Save observation',f=>{
    const next=copy(plan),row=next.tasks.find(x=>x.id===id);
    row.note=f.get('note').replace(/[\r\n]+/g,' ').trim();row.passed=f.has('passed');
    if(t.passed!==row.passed||t.note!==row.note)E.resetAfter(next.tasks,id,false);
    replace(next,'Observation saved. '+(row.passed?'The next eligible checks are ready.':'This check remains open.'));
    q('[data-proof="'+id+'"]')?.focus({preventScroll:true})
   })
 }


 function openFile(p,msg){
   E.validate(p);view=0;receipt=null;preview='';base=null;past=[];future=[];
   replace(p,msg,false);q('[data-tab="0"]').focus()
 }
 function choose(){
   modal('Open a project',`<p>Save a file before switching. Opening a project replaces this tab’s plan.</p>
     <label>Start with a template<select name="project">${E.profiles.map((n,i)=>`<option value="${i}" ${i===3?'selected':''}>${h(n)}</option>`).join('')}</select></label>
     <label>Or reopen a saved plan<input type="file" accept=".json,application/json" name="projectFile"></label>
     <p class="pt-desc">JSON file, up to 64 KB. The file is read in your browser. Imported checks are treated as notes until you confirm them again.</p>`,'Open project',f=>{
       const file=f.get('projectFile');
       if(!file?.name){
         const i=+f.get('project');openFile(E.example(i),'Project opened.');
         if(i===3)settings();
         return
       }
       if(file.size>65536)throw new Error('Choose a plan under 64 KB.');
       const d=q('#pt-modal');const form=q('#pt-form');
       form.querySelector('[type=submit]').disabled=true;
       file.text().then(raw=>{
         if(!d.open||!form.isConnected)return;
         const p=JSON.parse(raw);E.validate(p);
         p.tasks.forEach(t=>t.passed=false);
         openFile(p,'Plan restored. Recheck the imported observations before review.')
       }).catch(()=>{
         if(!d.open||!form.isConnected)return;
         q('#pt-error').textContent='This file could not be opened. Choose a valid project JSON file.';
         form.querySelector('[type=submit]').disabled=false
       })
     })
 }
 function command(button){
   const a=button.dataset;
   if(a.tab!==undefined){
     view=+a.tab;render();q('[data-tab="'+view+'"]').focus({preventScroll:true});return
   }
   if(a.capacity!==undefined){
     if(+a.capacity!==plan.capacity)replace({...plan,capacity:+a.capacity},'Finish on day '+model.choices[+a.capacity-1].days+'.');
     q('[data-capacity="'+a.capacity+'"]').focus({preventScroll:true});return
   }
   if(a.editTask!==undefined)return edit(+a.editTask);
   if(a.proof!==undefined)return proof(+a.proof);
   switch(a.do){
     case 'choose':return choose();
     case 'cancel':return q('#pt-modal').close();
     case 'settings':return settings();
     case 'add':return edit(null);
     case 'delete':return replace({...plan,tasks:plan.tasks.filter(t=>t.id!==focusId)},'Task removed. Undo is available.');
     case 'discard':return modal('Clear the current plan?','<p>This removes the plan, history and evidence in this tab. Files you saved stay on your device.</p>','Clear plan',()=>{
       openFile(E.example(3),'Cleared. A blank project template is ready.');try{sessionStorage.removeItem(storageKey)}catch{}
     });
     case 'undo':case 'redo':changes(a.do);q('[data-do="'+(a.do==='undo'?'redo':'undo')+'"]')?.focus({preventScroll:true});return;
     case 'unpin':base=null;render();status('Baseline cleared.');return;
     case 'pin':base={days:model.current.days,cost:model.cost};render();q('[data-do=pin]').focus({preventScroll:true});status('Baseline saved for this session.');return;
     case 'delay':{
       const t=model.current.bars.find(a=>model.current.driving.has(a.id)&&a.days<=728);
       if(!t)break;
       if(!base)base={days:model.current.days,cost:model.cost};
       const next=copy(plan);next.tasks.find(a=>a.id===t.id).days+=2;E.resetAfter(next.tasks,t.id);
       replace(next,'Added two days to '+t.name+'. Undo to restore the original timing.');
       q('[data-do=delay]')?.focus({preventScroll:true});break;
     }
     case 'save':output('aperture-project.json',JSON.stringify(plan,null,2),'application/json');return status('Project file prepared. Notes are included. Public link checks are kept separate.');
     case 'csv':output('aperture-tasks.csv',E.csv(plan),'text/csv');return status('CSV prepared for import. No tasks were posted.');
     case 'memo':output('aperture-project-brief.txt',memo());return status('Project brief prepared.');
     case 'prompt':{
       const box=q('#pt-prompt');
       const fallback=()=>{box.select();status('The text is selected. Copy it with your keyboard.')};
       if(!navigator.clipboard?.writeText)return fallback();
       return navigator.clipboard.writeText(box.value).then(()=>status('Copied. Review before sharing.')).catch(fallback)
     }
     case 'forget':receipt=null;render();status('Source removed.');return;
     case 'clear-preview':preview='';render();status('Preview link removed.');return;
   }
 }
 function submit(e){
   if(!['pt-host','pt-github'].includes(e.target.id))return;
   e.preventDefault();
   if(e.target.id==='pt-host'){
     try{
       const url=new URL(q('#pt-preview').value);
       if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||url.search||
         !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.vercel\.app$/i.test(url.hostname))throw new Error();
       preview=url.href;render();status('Preview attached to this brief. No deployment was requested.')
     }catch{status('Enter a public https://project.vercel.app address without passwords or query parameters.');q('#pt-preview').focus()}
     return
   }
   const input=q('#pt-url'),out=q('#pt-github-status'),submitButton=e.target.querySelector('button');
   let ref;
   try{
     const url=new URL(input.value);
     if(url.hash||url.search)throw Error();
     ref=githubEvidence.endpoint(input.value);
   }catch{out.textContent='Use a public github.com pull request or commit URL with no query or fragment.';return}
   const rev=revision;
   submitButton.disabled=true;input.readOnly=true;out.textContent='Checking the public record…';
   githubEvidence.read(ref).then(d=>{
     if(!out.isConnected||rev!==revision)return;
     receipt={link:ref.link,title:d.title.slice(0,160),state:d.state,at:new Date().toISOString()};
     render();status('GitHub returned a matching public record. Project checks are unchanged.');q('[data-do=forget]').focus({preventScroll:true})
   }).catch(err=>{
     if(out.isConnected)out.textContent=(err.name==='TimeoutError'?'GitHub took too long. Try again.':err.message)+(receipt?' The previous source is still attached.':'')
   }).finally(()=>{submitButton.disabled=false;input.readOnly=false})
 }
 function offer(d,recover){
    incoming={plan:E.fromBrief(d,recover),type:recover?'Recovery plan':'Current plan'};
    location.hash='tools'
 }
 function mount(container){
    root=container;
    root.onclick=e=>{const b=e.target.closest('button[type=button]');if(b)command(b)};
    root.onsubmit=submit;render();status(appState);appState='';
    if(incoming){
      const choice=incoming;incoming=null;
      const p=choice.plan,m=E.evaluate(p);
      modal('Use this business brief?',`<h3>${h(p.title)}</h3>
        <p>${choice.type} · finish on day ${m.current.days} · ${money(m.cost)} · 3 slots</p>
        <p>The estimate becomes a fixed cost. Add task rates only for extra spending. Review checks start open.</p>
        <p>Opening a copy replaces the plan in this tab. Your business brief stays separate. Save your existing plan first if you need it.</p>
        ${act('save','Save existing plan ↓')}`,'Open a copy',()=>openFile(p,choice.type+' copied. Edit any task to try a change.'))
    }
 }
 function summaryForPortfolio(){
    model=E.evaluate(plan);
    return {title:plan.title,audience:plan.objective,
      test:plan.tasks.at(-1).check,
      result:'Planning estimate only. '+count(plan.capacity,'slot')+', '+count(model.current.days,'working day')+', '+money(model.cost)+'. '+count(model.passing.length,'self-check')+' recorded. No delivery or independent approval is implied.'}
 }
 return {mount,offer,summaryForPortfolio}
})();
var  decisionLab=(()=>{
  const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  const copy=m=>({slip:m.slip,scope:m.scope,option:m.option});
  const evaluate=(s,extra=1)=>{
    const plans=[0,1,2].map(option=>{
      const now=futureWork.predict(s.slip,option,s.scope),late=futureWork.predict(s.slip,option,s.scope,extra);
      return {...now,late,fits:now.valid&&late.valid};
    });
    const best=plans.find(p=>p.fits);
    return {plans,best,choice:plans[s.option]};
  };
  const delta=(n,fin=false)=>n===0?'No change':(fin?money(Math.abs(n)):Math.abs(n)+' day'+(Math.abs(n)===1?'':'s'))+(fin?(n>0?' more':' less'):(n>0?' later':' earlier'));
  const verdict=m=>m.fits?(m.slip===m.late.slip?'Fits the plan':'Fits both cases'):m.valid?'Exposed to delay':(m.finish>12&&m.budget>20000?'Over both limits':m.finish>12?'Misses deadline':'Over budget');
  const chart=m=>`<span class="dl-scale" aria-hidden="true">${Array.from({length:21},(_,i)=>`<i class="${i<m.finish?'filled':''} ${i>=m.finish&&i<m.late.finish?'risk':''} ${i>11?'over':''}"></i>`).join('')}</span>`;
  function mount(root){
    let start=copy(futureWork.current),s={...start},extra=1;
    const proof=['Supplier confirmed the handoff window.','Pilot passed the agreed checks at all three sites.'];
    root.innerHTML=`<article class="sch-page dl-page">
      <div class="sch-crumb"><a href="#future">← Launch simulator</a><a href="#tools">Plan your own project ↗</a></div>
      <div class="sch-heading"><div><div class="sch-tag">Commercial simulation · Three locations</div><h1>Decision room</h1></div>
        <button type="button" class="sch-ghost" id="dl-reset">Restore original plan</button></div>
      <section class="dl-hero" aria-label="Chosen plan">
        <div><div class="sch-tag">Your commitment · Day 12 · $20,000 limit</div><h2 id="dl-verdict"></h2>
          <p id="dl-advice"></p></div><div class="dl-data"><span>Forecast</span><b id="dl-time"></b><small id="dl-time-delta"></small></div>
        <div class="dl-data"><span>Total cost</span><b id="dl-cost"></b><small id="dl-cost-delta"></small></div>
      </section>
      <div class="dl-work">
        <section class="dl-controls"><h2>Change the brief</h2>
          <label for="dl-delay">Supplier delay <output id="dl-days" for="dl-delay"></output></label>
          <input id="dl-delay" type="range" min="0" max="7" step="1">
          <label for="dl-stress">Stress test</label><select id="dl-stress"><option value="0">No extra delay</option><option value="1" selected>1 more day</option><option value="2">2 more days</option><option value="3">3 more days</option></select>
          <label class="dl-check"><input id="dl-scope" type="checkbox"><span>Add a feature<small>2 more engineering days · +$1,500</small></span></label>
          <button id="dl-pin" class="sch-ghost" type="button">Pin as comparison</button>
          <p id="dl-pinned" role="status"></p>
        </section>
        <section class="dl-cases" aria-labelledby="dl-options"><h2 id="dl-options">Choose a recovery plan</h2>
          <p>Each block is one working day. The line marks day 12. Stripes show the extra time in your stress test.</p>
          <div class="dl-routes" role="group" aria-labelledby="dl-options">${[0,1,2].map(i=>`<button type="button" data-alternative="${i}"></button>`).join('')}</div>
          <p id="dl-critical"></p>
        </section>
      </div>
      <section class="dl-review"><div><div class="sch-tag">Practice review · Simulated evidence</div><h2>Would you take it to a sponsor?</h2>
       <p>Imagine you have these two records. Change either to see what holds the decision. A new plan needs fresh evidence.</p>
       ${proof.map((p,i)=>`<label class="dl-check"><input type="checkbox" data-proof="${i}"><span>${p}</span></label>`).join('')}</div>
       <div><strong id="dl-result" role="status"></strong><p id="dl-reason"></p>
       <div class="sch-actions"><button type="button" class="sch-main" id="dl-download">Save decision record ↓</button><a id="dl-use" class="sch-text" href="#future">Use plan in simulator →</a></div></div>
      </section>
    </article>`;
    const q=key=>root.querySelector('#dl-'+key),checks=[...root.querySelectorAll('[data-proof]')],buttons=[...root.querySelectorAll('[data-alternative]')];
    const initial=copy(start);
    const clear=()=>checks.forEach(c=>c.checked=false);
    const set=(key,v)=>q(key).textContent=v;
    let note='';
    function paint(changed=false){
      if(changed)clear();
      const pinned=futureWork.predict(start.slip,start.option,start.scope);
      const {plans,best,choice:m}=evaluate(s,extra);
      set('pinned',pinned.name+' · Day '+pinned.finish+' · '+money(pinned.budget));
      q('delay').value=s.slip;q('scope').checked=s.scope;q('stress').value=extra;
      set('days',s.slip+' day'+(s.slip===1?'':'s'));
      set('time','Day '+m.finish);set('cost',money(m.budget));set('verdict',verdict(m));
      set('time-delta',delta(m.finish-pinned.finish));set('cost-delta',delta(m.budget-pinned.budget,true));
      const advice=best?(best.option===m.option?'This is the lowest-cost plan that holds under the selected conditions.':best.name+' is the lowest-cost option that holds. Compare its finish on day '+best.finish+'.'):
        (s.scope?'The added feature pushes engineering beyond the deadline. Defer it and compare again.':'No option fits both limits in this test. Negotiate time or budget before proceeding.');
      set('advice',advice);
      buttons.forEach((button,i)=>{
        const p=plans[i];
        button.setAttribute('aria-pressed',String(s.option===i));
        button.innerHTML=`<span class="dl-row"><b>${p.name}</b><span>${money(p.budget)}</span></span>${chart(p)}
          <span class="dl-row"><span>Day ${p.finish} · Stress day ${p.late.finish}</span><strong>${verdict(p)}</strong></span>`;
      });
      set('critical','No spare time on these tasks · '+m.critical.join(', ')+'.');
      const gaps=checks.map((c,i)=>!c.checked?['supplier confirmation','pilot results'][i]:'').filter(Boolean);
      const status=m.fits&&!gaps.length?'Ready for sponsor review':'Hold for review';
      const reason=[...(!m.fits?[advice]:[]),...(gaps.length?['Still needed · '+gaps.join(' and ')+'.']:[])].join(' ')||'Both simulated checks are present. The sponsor still decides whether to launch.';
      set('result',status);set('reason',reason);
      note=['Aperture School of Technology · Decision room','Simulation only. No real approval or purchase.',
        'Pinned comparison · '+q('pinned').textContent,
        futureWork.context(m),'Extra delay · '+extra+' days','Stress forecast · day '+m.late.finish,
        'Compared choices',...plans.map(p=>p.name+' / day '+p.finish+' / stress day '+p.late.finish+' / '+money(p.budget)+' / '+verdict(p)),
        'Cost change · '+q('cost-delta').textContent,'Date change · '+q('time-delta').textContent,q('critical').textContent,
        ...proof.map((p,i)=>(checks[i].checked?'Simulated yes':'Missing')+' / '+p),status,reason].join('\n');
    }
    buttons.forEach((b,i)=>b.onclick=()=>{if(s.option!==i){s.option=i;paint(true);}});
    checks.forEach(el=>el.onchange=()=>paint());
    q('delay').oninput=()=>{s.slip=Number(q('delay').value);paint(true);};
    q('stress').onchange=()=>{extra=Number(q('stress').value);paint(true);};
    q('scope').onchange=()=>{s.scope=q('scope').checked;paint(true);};
    q('reset').onclick=()=>{start=copy(initial);s=copy(initial);extra=1;paint(true);};
    q('pin').onclick=()=>{start=copy(s);paint();};
    q('use').onclick=()=>futureWork.setScenario(s);
    q('download').onclick=()=>supplyShop.exportFile('aperture-decision.txt',note);
    paint();
  }
  return {mount,evaluate};
})();