// This inspector queries the public graph. It never opens the student's Passport ledger.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const tag = (name, text) => {
    const el = document.createElement(name);
    if (text != null) el.textContent = text;
    return el;
  };
  const titles = new Map(typeof campSeason === 'undefined' ? [] :
    campSeason.tracks.map(c => [c.image, c.name]));
  const words = s => s.replace(/-/g, ' ').replace(/([a-z])([0-9])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
  const views = [
    {key:'prerequisites', title:'Prerequisites', type:'course', first:'python', relations:['requires','placement'],
      hint:'Follow the arrows from a required course to the courses it opens. A placement check offers another way in.'},
    {key:'skills', title:'Skill practice', type:'skill', first:'skill/routes', relations:['practices','applies'],
      hint:'A skill can appear in several projects. These checks give students a chance to practice it. Each check measures one task.'},
    {key:'guides', title:'Project guides', type:'guide', first:'guide/engineering-rover', relations:['supports','planning','applies','coaching'],
      hint:'Each guide has three planning steps. When a related course exists, the guide points to it. Planning does not award course credit.'},
    {key:'studios', title:'Studio paths', type:'studio', first:'lab0', relations:['practice','suggests'],
      hint:'Studios offer hands-on practice. Follow the suggestions in either direction to explore related projects. Only course prerequisites affect access.'},
    {key:'awards', title:'Award evidence', type:'award', first:'python/award', relations:['evidence'],
      hint:'Complete each of these checks in an open course to earn the award. A placement check opens the course without earning its award.'},
    {key:'locked', title:'Locked course', hint:'No checks have been completed. The next step starts in the required course.'},
    {key:'partial', title:'One check left', hint:'One required check is still missing. The engine sends the learner to that exact check.'},
    {key:'complete', title:'Requirement met', hint:'All required checks passed. The learner can start the next course.'},
    {key:'placement', title:'Placement pass', hint:'The learner passed the placement check. This opens the course without adding credit to either course.'},
    {key:'retry', title:'Review after a miss', hint:'The learner passed the first check, then missed it on a later attempt. The credit stays and the next step is a review.'}
  ];
  const verbs = {applies:'can be tried in', coaching:'optional session', requires:'opens', placement:'allows entry to', practices:'practices',
    supports:'supports', planning:'includes', practice:'practices', suggests:'suggests', evidence:'counts toward'};
  let index, version, view, active, requestNo = 0, redraw;
  const buttons = new Map();
  const options = byId('choice');
  const label = id => {
    const n = index.get(id);
    if (n?.title) return n.title;
    const [course, part] = id.split('/');
    const name = titles.get(course) || words(course);
    if (n?.type === 'plan') return words(id.split('/').pop());
    if (part === 'placement') return 'Placement check';
    if (part === 'award') return name + ' award';
    if (part) return name + ' · ' + words(part);
    return name;
  };
  function menu() {
    let group;
    views.forEach((v, i) => {
      if (!i || i === 5) {
        const title = i ? 'Fictional examples' : 'Public curriculum';
        group = tag('optgroup');
        group.label = title;
        byId('view').append(group);
        const heading = tag('h2', title);
        heading.className = 'caps';
        byId('views').append(heading);
      }
      const number = String(i + 1).padStart(2, '0');
      const button = tag('button');
      button.type = 'button';
      button.append(tag('span', number), v.title);
      button.addEventListener('click', () => select(v, !v.type && !view?.type ? options.value : null));
      buttons.set(v, button);
      byId('views').append(button);
      group.append(new Option(number + '  ' + v.title, v.key));
    });
    byId('view').addEventListener('change', e => buttons.get(views.find(v => v.key === e.target.value)).click());
    options.addEventListener('change', () => select(view, options.value));
    byId('reload').addEventListener('click', () => select(view, options.value, true));
  }

  async function query(url, signal) {
    const res = await fetch(url, {signal, credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer'});
    if (!res.ok) throw Error('Graph response unavailable');
    const data = await res.json();
    return {data, store:res.headers.get('X-Graph-Store'), version:res.headers.get('X-Graph-Version')};
  }
  async function loadIndex(signal) {
    const page = await query('/api/graph', signal);
    if (signal.aborted) return;
    const {nodes, edges} = page.data;
    const gated = new Set(edges.filter(e => e.type === 'requires').map(e => e.target));
    version = page.version;
    index = new Map(nodes.map(n => [n.id, n]));
    for (const v of views) {
      v.ids = nodes.filter(n => v.type ? n.type === v.type : gated.has(n.id)).map(n => n.id);
    }
    byId('courses').textContent = views[0].ids.length;
    byId('checks').textContent = nodes.filter(n => n.type === 'check').length;
    byId('nodes').textContent = nodes.length;
    byId('links').textContent = edges.length;
  }
  async function select(v, preferred, reload = false) {
    const token = ++requestNo;
    active?.abort();
    active = new AbortController();
    const {signal} = active;
    const article = document.querySelector('article');
    view = v;
    byId('view').value = v.key;
    for (const [item, button] of buttons) button.setAttribute('aria-pressed', String(item === v));
    article.setAttribute('aria-busy', 'true');
    byId('loading').hidden = false;
    byId('problem').hidden = byId('result').hidden = byId('decision').hidden = true;
    byId('explanation').textContent = '';
    const badge = byId('status');
    badge.textContent = 'Reading curriculum…';
    delete badge.dataset.store;
    redraw = null;
    try {
      if (!index || reload) await loadIndex(signal);
      if (token !== requestNo) return;
      if (!v.ids.length) throw Error('Empty view');
      const demo = !v.type, id = [preferred, v.first, 'flowise'].find(key => v.ids.includes(key)) || v.ids[0];
      const items = v.ids.slice().sort((a,b) => label(a).localeCompare(label(b)));
      options.replaceChildren(...items.map(key => new Option(label(key), key)));
      options.value = id;
      byId('title').textContent = v.title;
      byId('mode').textContent = demo ? 'Fictional example' : 'Public curriculum';
      byId('mode').classList.toggle('demo', demo);
      byId('subject').textContent = demo ? 'Course with a prerequisite' : words(v.type);
      byId('control').hidden = false;
      const url = '/api/graph?' + new URLSearchParams(demo ? {course:id, scenario:v.key} : {node:id});
      const page = await query(url, signal);
      if (token !== requestNo) return;
      if (version !== page.version) {
        if (!reload) return select(v, id, true);
        throw Error('Version changed during refresh');
      }
      const {data, store} = page;
      byId('explanation').textContent = v.hint;
      byId('rows').replaceChildren();
      byId('result').hidden = false;
      if (demo) renderTrace(data, id, v.key);
      else renderNeighborhood(data, id, v);
      byId('request').href = url;
      if (location.search !== route(v, id)) history.replaceState(null, '', route(v, id));
      byId('raw').textContent = JSON.stringify(data, null, 2);
      const source = store === 'd1' ? 'Live · D1' : store === 'bundled' ? 'Bundled curriculum' : 'Public API';
      badge.dataset.store = store || '';
      badge.textContent = source + (version ? ' · ' + version : '');
    } catch (err) {
      if (token !== requestNo) return;
      byId('result').hidden = true;
      byId('problem').hidden = false;
      badge.textContent = 'Refresh needed';
      redraw = null;
    } finally {
      if (token === requestNo) {
        article.setAttribute('aria-busy', 'false');
        byId('loading').hidden = true;
      }
    }
  }

  function row(a, b, c, warn = false) {
    const item = tag('div');
    item.className = 'relation' + (warn ? ' warn' : '');
    item.append(tag('span', a), tag('span', b), tag('span', c));
    byId('rows').append(item);
  }
  function renderNeighborhood(data, id, v) {
    if (data.node.id !== id || !Array.isArray(data.edges)) throw Error('Mismatched node');
    const edges = data.edges.filter(e => v.relations.includes(e.type));
    byId('evidence').textContent = label(id);
    byId('caption').textContent = edges.length
      ? 'Showing ' + edges.length + ' of ' + data.edges.length + ' direct connections in this view.'
      : 'This course has no prerequisite and opens no other courses.';
    for (const e of edges) row(label(e.source), verbs[e.type], label(e.target));
    const cards = new Map([[id, {title:label(id), detail:words(v.type), color:'gold'}]]);
    for (const e of edges) {
      const key = e.source === id ? e.target : e.source;
      const n = index.get(key);
      const title = n.type === 'check' ? (v.type === 'award' ? words(n.step) : label(n.course)) : label(key);
      const detail = n.type === 'check' ? (v.type === 'award' ? 'Required check' : words(n.step))
        : e.type === 'requires' ? (e.target === id ? 'Required first' : 'Opens next')
        : e.type === 'placement' ? 'Alternate entry' : words(n.type);
      cards.set(key, {title, detail, color:e.source === id ? 'mint' : 'blue'});
    }
    diagram(id, cards, edges, {gold:'Selection', blue:'Incoming', mint:'Outgoing'});
  }
  function renderTrace(data, id, scenario) {
    if (data.source !== 'synthetic' || data.course !== id || data.scenario !== scenario) throw Error('Unknown example');
    const {trace, access, next} = data;
    const course = trace[trace.length - 1], prior = trace[trace.length - 2];
    const decision = byId('decision');
    decision.hidden = false;
    decision.replaceChildren(tag('strong', access.allowed ? 'Open. ' : 'Locked. '),
      next ? (next.reason === 'review' ? 'Review ' : 'Next up · ') + label(next.course + '/' + next.step) : 'All checks complete.');
    byId('evidence').textContent = 'How the engine decided';
    byId('caption').textContent = 'Simulated checks only. A review keeps credit from the first pass.';
    for (const state of trace) {
      row(label(state.course), state.passed + ' of ' + state.total + ' passed',
        state.done ? 'Complete' : state.locked ? 'Locked' : state.placed ? 'Open by placement' :
        state.review ? 'Review suggested' : 'Open', state.locked || state.review);
    }
    const focus = access.locked ? prior : course;
    for (const check of focus.checks) {
      row(words(check.step), label(focus.course), check.retry ? 'Credit kept · review' :
        check.credited ? 'Passed' : next?.course === focus.course && next.step === check.step ? 'Up next' : 'Not attempted',
        check.retry || next?.course === focus.course && next.step === check.step);
    }
    const key = focus.course;
    const cards = new Map();
    const edges = [];
    for (const state of [prior, course]) {
      cards.set(state.course, {title:label(state.course), detail:state.locked ? 'Locked' :
        state.placed ? 'Open by placement' : state.passed + ' of ' + state.total + ' passed',
        color:state.locked ? 'blue' : state.done || state.placed ? 'mint' : 'gold'});
    }
    edges.push({source:prior.course, target:course.course, type:'requires'});
    if (access.placed) {
      cards.set(id + '/placement', {title:'Placement check', detail:'Passed', color:'mint'});
      edges.push({source:id + '/placement', target:id, type:'placement'});
    } else {
      for (const check of focus.checks) {
        const checkId = key + '/' + check.step;
        const upNext = next?.course === key && next.step === check.step;
        cards.set(checkId, {title:words(check.step), detail:check.retry ? 'Credit kept · review' :
          check.credited ? 'Passed' : upNext ? 'Up next' : 'Not attempted',
          color:upNext ? 'gold' : check.credited ? 'mint' : 'blue'});
        edges.push({source:key, target:checkId, type:'includes'});
      }
    }
    diagram(key, cards, edges, {mint:'Passed', gold:'Current focus', blue:'Pending'});
  }

  // Each query is a star with the selected node in the center. Use the same
  // directed edges for navigation, the diagram, and its text equivalent.
  function directedNeighbors(key, cards, edges) {
    if (typeof window.cytoscape === 'function') {
      let graph;
      try {
        graph = window.cytoscape({headless:true, styleEnabled:false,
          elements: [...cards.keys()].map(id => ({data:{id}})).concat(edges.map(e => ({data:{...e}})))});
        const hub = graph.getElementById(key);
        return [hub.incomers('node').map(n => n.id()), hub.outgoers('node').map(n => n.id())];
      } catch {
        // An unavailable graphics library should never hide the engine response.
      } finally { graph?.destroy(); }
    }
    return [edges.filter(e => e.target === key).map(e => e.source),
      edges.filter(e => e.source === key).map(e => e.target)];
  }
  function route(v, id) {
    return '?'+new URLSearchParams(v.type ? {view:v.key, node:id} : {view:v.key, course:id});
  }
  function destination(id) {
    const n = index.get(id);
    if (!n) return;
    if (n.type === 'check') return [views[4], n.course + '/award'];
    if (n.type === 'placement') return [views[8], id.split('/')[0]];
    if (n.type === 'course' && view.type === 'course' && id === options.value) return [views[4], id + '/award'];
    const next = views.find(v => v.type === n.type);
    if (next && (next !== view || id !== options.value)) return [next, id];
  }
  function diagram(key, cards, edges, legend) {
    const [before, after] = directedNeighbors(key, cards, edges);
    const host = byId('drawing');
    const palette = {mint:'var(--mint)', blue:'var(--blue)', gold:'var(--gold)'};
    const blocks = new Map();
    const grid = tag('div');
    grid.className = 'tree';
    const column = (items, name) => {
      if (!items.length) return;
      const stack = tag('div');
      stack.className = name;
      for (const id of items) {
        const {title, detail, color} = cards.get(id);
        const dest = destination(id);
        const block = tag(dest ? 'a' : 'div');
        if (dest) {
          const [v, next] = dest;
          block.href = route(v, next);
          block.title = 'Explore ' + v.title.toLowerCase() + ' · ' + label(next);
          block.setAttribute('aria-label', title + ', ' + detail + '. ' + block.title);
          block.addEventListener('click', e => {
            if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
            e.preventDefault();
            history.pushState(null, '', block.href);
            byId('explore').focus({preventScroll:true});
            select(v, next);
          });
        }
        block.className = 'vertex';
        block.dataset.id = id;
        block.style.setProperty('--dot', palette[color]);
        block.append(tag('small', detail), tag('strong', title));
        blocks.set(id, block);
        stack.append(block);
      }
      grid.append(stack);
    };
    column(before, 'sources');
    column([key], 'pivot');
    column(after, 'targets');
    grid.dataset.layers = grid.children.length;
    const vector = (name, attrs) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', name);
      for (const [k, val] of Object.entries(attrs)) el.setAttribute(k, val);
      return el;
    };
    const svg = vector('svg', {'aria-hidden':'true', focusable:'false', fill:'none'});
    grid.prepend(svg);
    host.replaceChildren(grid);
    const used = new Set([...cards.values()].map(c => c.color));
    byId('legend').replaceChildren(...Object.entries(legend).filter(([c]) => used.has(c)).map(([c, text]) => {
      const item = tag('span', text);
      item.style.setProperty('--dot', palette[c]);
      return item;
    }));
    // Measure the actual cards after wrapping, including font zoom and late font loads.
    // At small widths both sets of neighbors share one column. Arrows still point
    // to the target of each edge regardless of where the card lands.
    redraw = () => {
      const rect = grid.getBoundingClientRect();
      const positions = new Map([...blocks].map(([id, el]) => [id, el.getBoundingClientRect()]));
      const paint = document.createDocumentFragment();
      for (const {source, target} of edges) {
        const a = positions.get(source), b = positions.get(target);
        const sign = b.left >= a.left ? 1 : -1;
        const start = (sign === 1 ? a.right : a.left) - rect.left;
        const end = (sign === 1 ? b.left : b.right) - rect.left;
        const y = a.top - rect.top + a.height / 2;
        const z = b.top - rect.top + b.height / 2;
        const mid = (start + end) / 2;
        const color = palette[cards.get(target === key ? source : target).color];
        paint.append(vector('path', {d:'M'+start+' '+y+' C'+mid+' '+y+' '+mid+' '+z+' '+(end-4*sign)+' '+z,
          stroke:color,'stroke-width':1.8, opacity:.78}));
        paint.append(vector('path', {d:'M'+end+' '+z+' l'+(-7*sign)+' -4 v8 Z', fill:color}));
      }
      svg.replaceChildren(paint);
    };
    redraw();
    window.apertureOrbit?.({key,cards,edges,blocks,verbs,redraw});
  }
  function fromAddress() {
    const p = new URLSearchParams(location.search);
    const v = views.find(item => item.key === p.get('view')) || views[0];
    select(v, p.get(v.type ? 'node' : 'course'));
  }
  menu();
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => redraw?.()).observe(byId('drawing'));
  } else window.addEventListener('resize', () => redraw?.());
  document.fonts?.ready.then(() => redraw?.());
  window.addEventListener('popstate', fromAddress);
  fromAddress();
})();
