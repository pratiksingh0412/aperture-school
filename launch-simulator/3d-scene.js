// Launch simulator 3D scene — shared layer: Three.js r188 (self-hosted) + OrbitControls + raycast.
// Reuses the /rover-lab model rules: each route has a fixed delay at the second turn,
// and a delivery counts when its finish day is within the deadline.

import * as THREE from '/vendor/three.module.js';
import { OrbitControls } from '/vendor/OrbitControls.js';

// Three launch cities and their base plan (in days and dollars).
const CITIES = [
  { id: 'harbor', name: 'Harbor', ready: 2, cost: 180, color: 0x9ccc65 },
  { id: 'summit', name: 'Summit', ready: 3, cost: 240, color: 0x8ecae6 },
  { id: 'depot', name: 'Depot', ready: 1, cost: 150, color: 0xf2b95c },
];
const BASE_HANDOFF = 2; // days, per handoff in the default plan
const DEADLINE_DAY = 12;
const MAX_DELAY = 6; // days; the delay is capped so the plan stays explorable
const DELAY_COST_PER_DAY = 60; // dollars added per day of the fixed delay

// Compute the plan for a given delay (days). The delay is the fixed delay at the
// second handoff, like the rover lab's fixed delay at the second turn.
function computePlan(delay) {
  const handoffs = [BASE_HANDOFF, BASE_HANDOFF + delay];
  const finish = CITIES.map((city, i) =>
    city.ready + handoffs.slice(i).reduce((sum, h) => sum + h, 0));
  const total = Math.max.apply(null, finish);
  const cost = CITIES.reduce((sum, city) => sum + city.cost, 0) + delay * DELAY_COST_PER_DAY;
  const handoffDay = handoffs.map((h, i) =>
    CITIES[i].ready + handoffs.slice(0, i + 1).reduce((sum, x) => sum + x, 0));
  return {
    delay,
    handoffs,
    handoffDay,
    finish: total,
    deadline: DEADLINE_DAY,
    onTime: total <= DEADLINE_DAY,
    lateBy: Math.max(0, total - DEADLINE_DAY),
    cost,
    cities: CITIES.map((city, i) => ({
      id: city.id,
      name: city.name,
      ready: city.ready,
      finish: finish[i],
      live: finish[i] <= DEADLINE_DAY,
    })),
  };
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Build the scene: ground disc, stars, city nodes and handoff edges.
function buildScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0d1117, 45, 110);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshBasicMaterial({ color: 0x12231f, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Stars.
  const starCount = 350;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) starPositions[i] = (Math.random() - 0.5) * 2;
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x8fb3c8, size: 0.7, transparent: true, opacity: 0.8 })));

  // City nodes arranged in a triangle.
  const positions = CITIES.map((city, i) => {
    const angle = (i * 2 * Math.PI) / CITIES.length + Math.PI / 6;
    return new THREE.Vector3(Math.cos(angle) * 7, 0, Math.sin(angle) * 7);
  });
  const linePoints = positions.map((position) => new THREE.Vector3(position.x, position.y, position.z));
  const edges = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePoints),
    new THREE.LineBasicMaterial({ color: 0x2f5d50, transparent: true, opacity: 0.7 }));
  scene.add(edges);

  const cityMeshes = [];
  positions.forEach((position, i) => {
    const city = CITIES[i];
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 24, 16),
      new THREE.MeshBasicMaterial({ color: city.color }));
    mesh.position.copy(position);
    mesh.userData.city = city;
    mesh.userData.baseColor = city.color;
    mesh.userData.baseMaterial = mesh.material;
    cityMeshes.push(mesh);
    scene.add(mesh);
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(12, 20, 10);
  scene.add(sun);

  return { scene, cityMeshes };
}

function startLaunchScene() {
  const host = document.getElementById('launch-scene');
  if (!host) return;

  // Static fallback: the host keeps its HTML content when JavaScript is unavailable
  // or WebGL is not supported.
  if (host.querySelector('canvas')) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'launch-scene-canvas';
  host.appendChild(canvas);

  const api = { scene: null, camera: null, controls: null, raycaster: null, setDelay: null, plan: null };

  let renderer = null;
  try {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  } catch (error) {
    console.warn('Launch scene: WebGL unavailable, keeping the static fallback.');
    return;
  }

  const built = buildScene();
  const scene = built.scene;

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
  const aspect = clamp(host.clientWidth / Math.max(1, host.clientHeight), 0.1, 4);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();

  // Start with a pleasant three-quarter view; OrbitControls owns the rest.
  camera.position.set(0, 14, 18);

  // OrbitControls gives pointer drag (orbit), wheel zoom and touch rotate/pinch/pan.
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 4;
  controls.maxDistance = 60;
  controls.target.set(0, 0, 0);

  // Raycast for picking city nodes.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;
  let downPos = null;

  const raycastPick = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const targets = built.cityMeshes.filter((mesh) => mesh.userData && mesh.userData.city);
    const hits = raycaster.intersectObjects(targets, false);
    return hits.length ? hits[0].object.userData.city : null;
  };

  const delayInput = document.getElementById('launch-delay');
  const statusEl = document.getElementById('launch-status');
  const compareEl = document.getElementById('launch-compare');
  const delayValueEl = document.getElementById('launch-delay-value');
  const cityInfoEl = document.getElementById('launch-city');
  let plan = computePlan(0);
  let selectedCity = null;

  const renderPlan = (next) => {
    plan = next;
    if (delayValueEl) delayValueEl.textContent = `${next.delay} day${next.delay === 1 ? '' : 's'}`;
    if (statusEl) {
      const verdict = next.onTime ? 'On deadline' : `Late by ${next.lateBy} day(s)`;
      statusEl.textContent = `Day ${next.finish} of ${next.deadline} · $${next.cost.toLocaleString()} · ${verdict}`;
    }
    if (compareEl) {
      const base = computePlan(0);
      const baseVerdict = base.onTime ? 'On deadline' : `Late by ${base.lateBy} day(s)`;
      compareEl.innerHTML = `<p><b>Current plan</b> — day ${base.finish} · $${base.cost.toLocaleString()} · ${baseVerdict}</p>` +
        `<p><b>With delay ${plan.delay} day${plan.delay === 1 ? '' : 's'}</b> — day ${plan.finish} · $${plan.cost.toLocaleString()} · ${plan.onTime ? 'On deadline' : `Late by ${plan.lateBy} day(s)`}</p>` +
        `<p>Handoffs complete: ${plan.handoffDay.map((day, i) => `${CITIES[i].name} → ${CITIES[i + 1].name} day ${day}`).join(' · ')}</p>`;
    }
  };

  const updateCityInfo = (city) => {
    if (!cityInfoEl) return;
    if (!city) {
      cityInfoEl.textContent = 'Tap a city to inspect it.';
      return;
    }
    const entry = plan.cities.find((item) => item.id === city.id);
    if (!entry) return;
    cityInfoEl.innerHTML = `<p><b>${city.name}</b> — ready day ${entry.ready} · finish day ${entry.finish} · ${entry.live ? 'live by the deadline' : 'misses the deadline'}</p>`;
  };

  const selectCity = (city) => {
    if (!city) {
      selectedCity = null;
      built.cityMeshes.forEach((mesh) => {
        mesh.userData.baseMaterial.color.set(mesh.userData.baseColor);
      });
      updateCityInfo(null);
      return;
    }
    selectedCity = city;
    built.cityMeshes.forEach((mesh) => {
      const base = mesh.userData.baseColor;
      mesh.userData.baseMaterial.color.set(mesh.userData.city === city ? 0xffd54a : base);
    });
    updateCityInfo(city);
  };

  // Pointer down/up: a click (no drag) picks the city under the pointer.
  host.addEventListener('pointerdown', (event) => {
    downAt = performance.now();
    downPos = { x: event.clientX, y: event.clientY };
  });
  host.addEventListener('pointerup', (event) => {
    if (downAt === null || !downPos) return;
    const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
    const duration = performance.now() - downAt;
    downAt = null;
    downPos = null;
    if (moved > 6 || duration > 500) return; // was a drag; OrbitControls owns the camera
    selectCity(raycastPick(event));
  });

  if (delayInput) {
    delayInput.addEventListener('input', () => renderPlan(computePlan(clamp(Math.round(Number(delayInput.value) || 0), 0, MAX_DELAY))));
  }
  renderPlan(plan);

  // Resize handling.
  const resize = () => {
    const width = clamp(host.clientWidth, 10, 1600);
    const height = clamp(host.clientHeight, 10, 900);
    canvas.width = width * renderer.getPixelRatio();
    canvas.height = height * renderer.getPixelRatio();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined' && host.parentElement) {
    new ResizeObserver(resize).observe(host);
  }

  const animate = () => {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  animate();

  // Expose the shared layer for reuse.
  api.scene = scene;
  api.camera = camera;
  api.controls = controls;
  api.raycaster = raycaster;
  api.setDelay = (delay) => renderPlan(computePlan(clamp(Math.round(Number(delay) || 0), 0, MAX_DELAY)));
  api.plan = () => plan;
  api.cityMeshes = built.cityMeshes;
  api.selectCity = selectCity;
  window.LAUNCH_SIM_3D = window.LAUNCH_SIM_3D || api;

  return api;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startLaunchScene);
} else {
  startLaunchScene();
}
