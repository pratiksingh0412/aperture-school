import { drawBoard, drawPieces } from './map.js';

const byId = id => document.getElementById(id);
const turn = byId('turn'), route = byId('route'), time = byId('time');
const plan = byId('plan'), pen = plan.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

// Fixed course coordinates and simulated sensor lag, in ticks. A positive
// offset carries the rover north of the target before it turns east.
const courses = [
  [230, 166, 1], [310, 198, 1], [292, 182, 3], [378, 168, 1],
  [254, 214, 2], [352, 198, 1], [212, 218, 5], [324, 182, 1],
  [400, 202, 2], [276, 162, 1]
].map(([corner, target, lag]) => ({corner, target, lag}));
const tick = 22;
const hit = offset => Math.abs(offset) <= 1;
const where = (offset, comparative=false) => offset === 0 ? 'center' :
  Math.abs(offset) + (Math.abs(offset) === 1 ? ' tick ' : ' ticks ') + (offset < 0 ? (comparative ? 'earlier' : 'early') : (comparative ? 'later' : 'late'));
const result = offset => (hit(offset) ? 'Hit' : 'Miss') + ' · ' + where(offset);
const duration = path => path[3][0] - path[0][0] + path[1][1] - path[2][1];
function pathFor({corner, target}, offset) {
  const y = target - tick * offset;
  return [[82, 378], [corner, 378], [corner, y], [682, y]];
}

// Both vehicles advance the same distance per frame, even on unequal paths.
function vehicle(path, distance, lane) {
  // Stop at the loading line and slide the parcel onto the pad. Split
  // overlapping deliveries horizontally so both offsets stay visible.
  const remaining = duration(path) - distance;
  if (remaining <= 93) {
    const drop = Math.min(1, 1 - remaining/93);
    return {x:589, y:path[3][1], north:false, drop, packageX:589 + (93+lane)*drop};
  }
  for (let i = 1; i < path.length; i++) {
    const [x,y] = path[i-1], [u,v] = path[i];
    const length = Math.hypot(u-x, v-y);
    if (distance < length) {
      const t = distance / length;
      return {x:x+(u-x)*t, y:y+(v-y)*t, north:x===u, drop:0};
    }
    distance -= length;
  }
}

const scene = document.createElement('canvas');
scene.width = plan.width;
scene.height = plan.height;
let frame = 0, view3d, model, active = false;
const play = byId('play');
function draw() {
  const distance = model.length * time.valueAsNumber / 100;
  const pieces = model.paths.map((path,i) => vehicle(path, distance, i ? model.lane : -model.lane));
  if (active) view3d.render(pieces, byId('angle').valueAsNumber);
  else {
    pen.drawImage(scene, 0, 0);
    drawPieces(pen, pieces);
  }
  time.setAttribute('aria-valuetext', time.value + '% of route');
}
function pause() {
  cancelAnimationFrame(frame);
  frame = 0;
  play.textContent = motion.matches ? 'Step both' : time.valueAsNumber > 0 && time.valueAsNumber < 100 ? 'Resume' : 'Replay both';
}
function finish() {
  time.value = 100;
  pause();
  draw();
}
play.onclick = () => {
  if (frame) return pause();
  if (time.valueAsNumber === 100) time.value = 0;
  if (motion.matches) {
    time.value = Math.min(100, time.valueAsNumber + 10);
    draw();
    return;
  }
  const start = performance.now(), initial = time.valueAsNumber;
  let last = -1;
  function animate(now) {
    time.value = Math.min(100, initial + (now-start)*0.02);
    if (time.valueAsNumber !== last) draw();
    last = time.valueAsNumber;
    if (last === 100) pause();
    else frame = requestAnimationFrame(animate);
  }
  play.textContent = 'Pause';
  frame = requestAnimationFrame(animate);
};
time.oninput = () => { pause(); draw(); };
byId('end').onclick = finish;
motion.addEventListener('change', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

function compare() {
  const index = Number(route.value), change = turn.valueAsNumber;
  const course = courses[index], offset = course.lag + change;
  const paths = [pathFor(course,course.lag), pathFor(course,offset)];
  const lane = Math.abs(change*tick) < 36 ? 19 : 0;
  model = {paths, course, lane, length: Math.max(...paths.map(duration))};
  drawBoard(scene.getContext('2d'), model);
  view3d?.refresh();
  finish();
  routeButtons.forEach((button,i) => button.setAttribute('aria-pressed', i===index));
  const caption = 'Original: ' + result(course.lag) + '. Yours: ' + result(offset) + '.';
  byId('landing').textContent = caption;
  byId('map').setAttribute('aria-label', 'Route ' + (index+1) + '. Drive right, then up at turn 1, then right at turn 2.');
}

function test() {
  const change = turn.valueAsNumber;
  const timing = change === 0 ? 'Original timing' : where(change, true);
  byId('value').textContent = timing;
  turn.setAttribute('aria-valuetext', timing);
  byId('earlier').disabled = change === Number(turn.min);
  byId('later').disabled = change === Number(turn.max);
  const offsets = courses.map(c => c.lag + change);
  const count = offsets.filter(hit).length;
  byId('total').textContent = count + '/10';
  byId('verdict').textContent = !change ? 'Can you beat 6/10?' : count > 6 ?
    'You beat 6/10!' : count === 6 ? 'You tied 6/10.' : 'Below 6/10. Try again.';
  byId('hint').textContent = count >= 9 ? 'Goal reached! Replay route 7. Why does that one still miss?' :
    change < -2 ? 'Some packages landed too early. Try one tick later.' :
    'Look at route 3. Try turning earlier to bring the package closer to the center.';
  offsets.forEach((offset,i) => {
    const button = routeButtons[i];
    button.lastChild.textContent = hit(offset) ? 'Hit' : 'Miss';
    button.toggleAttribute('data-miss', !hit(offset));
    button.setAttribute('aria-label', 'Route ' + (i+1) + ', ' + result(offset));
    byId('log').rows[i].cells[2].textContent = result(offset);
  });
  compare();
}

const routeButtons = courses.map((course,i) => {
  route.add(new Option((i+1)+' of 10', i));
  const row = byId('log').insertRow();
  const number = document.createElement('th');
  number.scope = 'row';
  number.textContent = i+1;
  row.append(number);
  row.insertCell().textContent = result(course.lag);
  row.insertCell();
  const button = document.createElement('button');
  button.append(String(i+1), document.createElement('span'));
  button.onclick = () => {
    route.value = i;
    compare();
    route.focus({preventScroll:true});
    byId('map').parentElement.scrollIntoView({block:'start'});
  };
  byId('routes').append(button);
  return button;
});
route.onchange = compare;
turn.oninput = test;
byId('earlier').onclick = () => {turn.stepDown(); test();};
byId('later').onclick = () => {turn.stepUp(); test();};
const flat = byId('flat'), depth = byId('depth'), notice = byId('notice');
const logDetails = document.querySelector('.log details');
const game = byId('game');
const MISSIONS = {
  route: {
    routeIndex: 0,
    turnValue: 0,
    timeValue: 55,
    openLog: false,
    notice: 'Route mission · Inspecting the waypoint course on Route 1. Press Resume or pick any route below.',
  },
  turn: {
    routeIndex: 2,
    turnValue: -2,
    timeValue: 72,
    openLog: false,
    notice: 'Turn mission · Turning 2 ticks earlier at corner 2 on Route 3 (9/10 deliveries). Adjust the turn slider to compare.',
  },
  deliver: {
    routeIndex: 4,
    turnValue: -2,
    timeValue: 100,
    openLog: true,
    notice: 'Deliver mission · Package landed on target center for Route 5 (9/10 deliveries). Compare all ten landings below.',
  },
};

function applyMission(id) {
  const cfg = MISSIONS[id];
  if (!cfg) return false;
  route.value = String(cfg.routeIndex);
  turn.value = String(cfg.turnValue);
  byId('angle').value = -12;
  test();
  if (cfg.timeValue !== 100) {
    time.value = String(cfg.timeValue);
    pause();
    draw();
  }
  if (logDetails) logDetails.open = cfg.openLog;
  notice.textContent = cfg.notice;
  game.dataset.mission = id;
  return true;
}

byId('reset').onclick = () => {
  delete game.dataset.mission;
  notice.textContent = '';
  if (logDetails) logDetails.open = false;
  route.value = 2;
  turn.value = 0;
  byId('angle').value = -12;
  test();
};
let requested = false;
function switchView(on) {
  active = on;
  plan.hidden = on;
  if (view3d) view3d.canvas.hidden = !on;
  flat.setAttribute('aria-pressed', !on);
  depth.setAttribute('aria-pressed', on);
  byId('camera').hidden = !on;
  draw();
}
function fallback() {
  requested = false;
  switchView(false);
  view3d?.dispose();
  view3d = null;
  notice.textContent = '3D is unavailable here. All ten routes and replays work in 2D.';
}
flat.onclick = () => {requested = false; notice.textContent = ''; switchView(false);};
depth.onclick = async () => {
  requested = true;
  if (view3d) return switchView(true);
  if (depth.getAttribute('aria-busy') === 'true') return;
  depth.setAttribute('aria-busy','true');
  notice.textContent = 'Loading 3D…';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {antialias:true});
    if (!gl) return fallback();
    const {createView} = await import('./scene.js');
    if (!requested) return;
    view3d = createView(canvas, gl, scene);
    canvas.addEventListener('webglcontextlost', fallback, {once:true});
    byId('map').append(canvas);
    notice.textContent = '';
    switchView(true);
  } catch {
    if (requested) fallback();
  } finally {
    depth.removeAttribute('aria-busy');
  }
};
byId('angle').oninput = draw;
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) {
    pause();
    view3d?.dispose();
    view3d = null;
  }
});
const missionParam = (new URLSearchParams(location.search).get('mission') || '').toLowerCase();
if (!applyMission(missionParam)) byId('reset').click();
game.hidden = false;
