// Interactive enrollment-hero rover.
// Checks reduced-motion preferences and WebGL compatibility before dynamically
// importing /vendor/three.module.js once the hero is visible, with graceful
// static image fallback, context recovery, keyboard controls, and cleanup.
const MISSIONS = {
  route: {
    label: 'Route',
    duration: 2.4,
    href: '/rover-lab?mission=route',
    linkText: 'Route in Rover Lab',
    status: 'Route mission · Driving waypoint path across the course.',
  },
  turn: {
    label: 'Turn',
    duration: 2.3,
    href: '/rover-lab?mission=turn',
    linkText: 'Turn in Rover Lab',
    status: 'Turn mission · Pivoting early with differential wheel grip.',
  },
  deliver: {
    label: 'Deliver',
    duration: 2.6,
    href: '/rover-lab?mission=deliver',
    linkText: 'Deliver in Rover Lab',
    status: 'Deliver mission · Lowering payload onto the target zone.',
  },
};

const MISSION_ORDER = ['route', 'turn', 'deliver'];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const start = () => {
  const canvas = document.getElementById('hero3d');
  if (!canvas) return;

  const host = canvas.closest('.en-inner');
  const hud = host?.querySelector('.hero3d-hud') || null;
  const cueEl = hud?.querySelector('#hero3d-cue') || null;
  const cueTextEl = cueEl?.querySelector('[data-cue-text]') || null;
  const statusEl = hud?.querySelector('#hero3d-status') || null;
  const labLink = hud?.querySelector('#hero3d-lab') || null;
  const missionButtons = hud ? Array.from(hud.querySelectorAll('.hero3d-btn[data-mission]')) : [];
  const reducedMotionQuery = typeof matchMedia === 'function'
    ? matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let reducedMotion = Boolean(reducedMotionQuery?.matches);

  // Shared camera, steering, and mission state preserved across lazy load and WebGL context recovery.
  const state = {
    alive: true,
    visible: false,
    pageHidden: false,
    unavailable: false,
    contextLost: false,
    mobile: innerWidth <= 820,
    yaw: -0.18,
    pitch: 0.11,
    yawVelocity: 0,
    pitchVelocity: 0,
    autoDirection: 1,
    parallaxX: 0,
    parallaxY: 0,
    lastMove: performance.now(),
    pointerDown: null,
    keysHeld: new Set(),
    manualThrottle: 0,
    manualSteer: 0,
    activeMission: null,
    missionProgress: 0,
    selectedMission: null,
    lastKeyAnnounce: 0,
  };

  let THREE = null;
  let threePromise = null;
  let sceneHandle = null;
  let cachedContext = null;
  let loadTimer = null;
  let loadIdleId = null;
  let loadObserver = null;
  let renderObserver = null;
  let resizeObserver = null;
  let pointerBound = false;
  let glListenersBound = false;
  let resizeListenerBound = false;

  const setStatus = (message) => {
    if (statusEl) statusEl.textContent = message;
  };

  const markInteracted = () => {
    if (cueEl && cueEl.dataset.interacted !== 'true') {
      cueEl.dataset.interacted = 'true';
    }
  };

  const cancelScheduledLoad = () => {
    if (loadTimer !== null) {
      clearTimeout(loadTimer);
      loadTimer = null;
    }
    if (loadIdleId !== null && typeof cancelIdleCallback === 'function') {
      cancelIdleCallback(loadIdleId);
      loadIdleId = null;
    }
  };

  const probeWebGL = () => {
    if (cachedContext && !cachedContext.isContextLost?.()) return cachedContext;
    if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) return null;
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
        || canvas.getContext('webgl', { alpha: true, antialias: true });
      if (!gl || gl.isContextLost?.()) return null;
      cachedContext = gl;
      return gl;
    } catch (_) {
      return null;
    }
  };

  const enterUnavailableFallback = (
    message = 'Showing static rover preview · Open Rover Lab for simulation.',
    cueLabel = 'Static rover preview · Open Rover Lab',
  ) => {
    state.unavailable = true;
    cancelScheduledLoad();
    loadObserver?.disconnect();
    loadObserver = null;
    renderObserver?.disconnect();
    renderObserver = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    sceneHandle?.disposeScene();
    sceneHandle = null;
    cachedContext = null;
    host?.classList.remove('hero3d-on', 'hero3d-host', 'hero3d-lost');
    canvas.style.cursor = 'default';
    if (cueTextEl) cueTextEl.textContent = cueLabel;
    setStatus(message);
  };

  const updateHudSelection = (missionId) => {
    const cfg = MISSIONS[missionId];
    if (!cfg) return;
    state.selectedMission = missionId;
    missionButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mission === missionId));
    });
    if (labLink) {
      labLink.setAttribute('href', cfg.href);
      labLink.innerHTML = `${cfg.linkText} <span aria-hidden="true">↗</span>`;
      labLink.setAttribute('aria-label', `Open ${cfg.label} mission in Rover Lab`);
    }
  };

  const triggerMission = (missionId) => {
    const cfg = MISSIONS[missionId];
    if (!cfg) return;
    updateHudSelection(missionId);
    state.activeMission = missionId;
    state.missionProgress = 0.0001;
    state.lastMove = performance.now();
    markInteracted();

    if (reducedMotion) {
      setStatus(`${cfg.label} selected · Open Rover Lab to replay the full mission.`);
      return;
    }
    if (state.unavailable) {
      setStatus(`${cfg.label} selected · Open Rover Lab to run the full mission.`);
      return;
    }
    setStatus(cfg.status);
    ensureThreeLoaded(true);
  };

  // Wire HUD mission buttons immediately (even before Three.js lazy-loads).
  const onMissionClick = (event) => {
    const btn = event.currentTarget;
    const missionId = btn?.dataset?.mission;
    if (missionId) triggerMission(missionId);
  };
  missionButtons.forEach((btn) => btn.addEventListener('click', onMissionClick));

  // Keyboard controls (arrow keys + Enter/Space/1-3/R) on the canvas.
  const onKeyDown = (event) => {
    const { key } = event;
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      if (reducedMotion || state.unavailable) return;
      event.preventDefault();
      state.keysHeld.add(key);
      state.lastMove = performance.now();
      markInteracted();
      if (key === 'ArrowLeft') {
        state.yawVelocity -= 0.045;
        state.manualSteer = clamp(state.manualSteer + 0.16, -0.45, 0.45);
      } else if (key === 'ArrowRight') {
        state.yawVelocity += 0.045;
        state.manualSteer = clamp(state.manualSteer - 0.16, -0.45, 0.45);
      } else if (key === 'ArrowUp') {
        state.pitchVelocity += 0.032;
        state.manualThrottle = clamp(state.manualThrottle + 0.22, -0.55, 0.55);
      } else if (key === 'ArrowDown') {
        state.pitchVelocity -= 0.032;
        state.manualThrottle = clamp(state.manualThrottle - 0.22, -0.55, 0.55);
      }
      ensureThreeLoaded(true);
      const now = performance.now();
      if (now - state.lastKeyAnnounce > 900) {
        state.lastKeyAnnounce = now;
        const dir = key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : key === 'ArrowUp' ? 'forward' : 'back';
        setStatus(`Steering rover ${dir} · Press R to reset view or 1–3 for missions.`);
      }
      return;
    }

    if (key === '1' || key === '2' || key === '3') {
      event.preventDefault();
      triggerMission(MISSION_ORDER[Number(key) - 1]);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      const nextIndex = state.selectedMission ? (MISSION_ORDER.indexOf(state.selectedMission) + 1) % MISSION_ORDER.length : 0;
      triggerMission(MISSION_ORDER[nextIndex]);
    } else if (key === 'r' || key === 'R' || key === 'Home') {
      if (reducedMotion || state.unavailable) return;
      event.preventDefault();
      state.yaw = -0.18;
      state.pitch = 0.11;
      state.yawVelocity = 0;
      state.pitchVelocity = 0;
      state.manualThrottle = 0;
      state.manualSteer = 0;
      state.lastMove = performance.now();
      setStatus('View reset · Drag to orbit or use arrow keys to steer.');
    }
  };

  const onKeyUp = (event) => {
    state.keysHeld.delete(event.key);
  };

  const onCanvasBlur = () => {
    state.keysHeld.clear();
  };

  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('blur', onCanvasBlur);

  // Pointer orbit, parallax, and rover tap detection.
  const pointerNorm = { x: 0, y: 0 };
  const updatePointerNorm = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNorm.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNorm.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerDown = (event) => {
    if (reducedMotion || state.unavailable) return;
    state.pointerDown = { x: event.clientX, y: event.clientY, drag: false };
    state.lastMove = performance.now();
    canvas.focus?.({ preventScroll: true });
    canvas.setPointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grabbing';
    ensureThreeLoaded(true);
  };

  const onPointerMove = (event) => {
    if (reducedMotion || state.unavailable) return;
    updatePointerNorm(event);
    if (!state.pointerDown) {
      state.parallaxX = pointerNorm.x * 0.14;
      state.parallaxY = pointerNorm.y * 0.08;
      state.lastMove = performance.now();
      return;
    }
    const dx = event.clientX - state.pointerDown.x;
    const dy = event.clientY - state.pointerDown.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) state.pointerDown.drag = true;
    if (state.pointerDown.drag) {
      markInteracted();
      state.yawVelocity = -dx * 0.006;
      state.pitchVelocity = -dy * 0.004;
      state.yaw = clamp(state.yaw + state.yawVelocity, -0.95, 0.95);
      state.pitch = clamp(state.pitch + state.pitchVelocity, -0.38, 0.38);
      state.pointerDown.x = event.clientX;
      state.pointerDown.y = event.clientY;
      state.lastMove = performance.now();
    }
  };

  const onPointerUp = (event) => {
    if (reducedMotion || state.unavailable) return;
    canvas.releasePointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grab';
    if (state.pointerDown && !state.pointerDown.drag) {
      updatePointerNorm(event);
      if (sceneHandle?.hitTestRover(pointerNorm.x, pointerNorm.y)) {
        const nextIndex = state.selectedMission ? (MISSION_ORDER.indexOf(state.selectedMission) + 1) % MISSION_ORDER.length : 0;
        triggerMission(MISSION_ORDER[nextIndex]);
      }
    }
    state.pointerDown = null;
  };

  const onPointerCancel = (event) => {
    if (reducedMotion || state.unavailable) return;
    canvas.releasePointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grab';
    state.pointerDown = null;
  };

  // Build or rebuild the Three.js WebGL scene (used on initial lazy mount and on webglcontextrestored).
  const createScene = (THREEModule) => {
    const gl = probeWebGL();
    if (!gl) return null;

    let renderer = null;
    try {
      renderer = new THREEModule.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
      renderer.setClearColor(0x090e12, 0);
      renderer.toneMapping = THREEModule.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREEModule.SRGBColorSpace;

    const scene = new THREEModule.Scene();
    scene.fog = new THREEModule.FogExp2(0x090e12, 0.055);
    const camera = new THREEModule.PerspectiveCamera(32, 1, 0.1, 60);
    const clock = new THREEModule.Clock();
    const target = new THREEModule.Vector3();
    const parallaxVec = new THREEModule.Vector3();
    const lookAt = new THREEModule.Vector3();
    const raycaster = new THREEModule.Raycaster();
    const rayPointer = new THREEModule.Vector2();
    const baseEyeColor = new THREEModule.Color(0x35e0ff);
    const turnEyeColor = new THREEModule.Color(0xffc940);
    const deliverEyeColor = new THREEModule.Color(0x4ef2a1);
    const gold = 0xf5c518;

    scene.add(new THREEModule.HemisphereLight(0x9fd8ff, 0x0b0f14, 0.75));
    const key = new THREEModule.DirectionalLight(0xffdfa1, 3.1);
    key.position.set(5, 7, 6);
    scene.add(key);
    const cool = new THREEModule.DirectionalLight(0xbfe9ff, 1.1);
    cool.position.set(-6, 4, 5);
    scene.add(cool);
    const rim = new THREEModule.PointLight(0x35e0ff, 3.0, 12, 2);
    rim.position.set(-4, 3, -4);
    scene.add(rim);
    const fill = new THREEModule.PointLight(0xf5c518, 1.6, 10, 2);
    fill.position.set(2, 2, 4);
    scene.add(fill);

    const roundedBox = (width, height, depth, material) => new THREEModule.Mesh(new THREEModule.BoxGeometry(width, height, depth), material);
    const metal = (color, roughness = 0.4) => new THREEModule.MeshStandardMaterial({
      color, metalness: 0.35, roughness,
    });

    // Studio plinth + mission beacon props.
    const platform = new THREEModule.Group();
    const disk = new THREEModule.Mesh(new THREEModule.CylinderGeometry(2.25, 2.4, 0.26, 64), metal(0x151b20, 0.5));
    disk.position.y = -0.15;
    platform.add(disk);
    const rimMaterial = new THREEModule.MeshStandardMaterial({
      color: gold, metalness: 0.38, roughness: 0.28, emissive: gold, emissiveIntensity: 0.12,
    });
    const rimMesh = new THREEModule.Mesh(new THREEModule.TorusGeometry(2.3, 0.05, 8, 64), rimMaterial);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = 0.01;
    platform.add(rimMesh);
    const shadow = new THREEModule.Mesh(
      new THREEModule.CircleGeometry(1.7, 48),
      new THREEModule.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    platform.add(shadow);

    // Waypoint beacon ring on plinth (illuminates during Route / Turn / Deliver).
    const beaconMaterial = new THREEModule.MeshBasicMaterial({
      color: 0x35e0ff, transparent: true, opacity: 0.18, depthWrite: false,
    });
    const beaconRing = new THREEModule.Mesh(new THREEModule.TorusGeometry(0.46, 0.035, 8, 36), beaconMaterial);
    beaconRing.rotation.x = Math.PI / 2;
    beaconRing.position.set(1.2, 0.04, 0.9);
    platform.add(beaconRing);

    // Route guide track on plinth (illuminates during Route mission).
    const routeMaterial = new THREEModule.MeshBasicMaterial({
      color: 0x35e0ff, transparent: true, opacity: 0.1, depthWrite: false,
    });
    const routeStrip = new THREEModule.Mesh(new THREEModule.BoxGeometry(0.12, 0.015, 2.6), routeMaterial);
    routeStrip.position.set(0, 0.03, 0.2);
    platform.add(routeStrip);
    scene.add(platform);

    // Rover construction.
    const rover = new THREEModule.Group();
    rover.position.set(0, 0.38, 0);
    const body = roundedBox(2.35, 0.95, 1.6, metal(gold, 0.35));
    body.position.y = 0.84;
    rover.add(body);
    const skirt = roundedBox(2.25, 0.3, 1.5, metal(0x7f6509, 0.48));
    skirt.position.y = 0.4;
    rover.add(skirt);

    const leftWheels = [];
    const rightWheels = [];
    const treadMaterial = metal(0x252a30, 0.7);
    const trackMaterial = metal(0x1a1d21, 0.62);
    [-0.98, 0.98].forEach((side) => {
      const track = roundedBox(0.5, 0.78, 1.72, trackMaterial);
      track.position.set(side, 0.4, 0);
      rover.add(track);
      [-0.58, 0, 0.58].forEach((z) => {
        const wheel = new THREEModule.Mesh(new THREEModule.CylinderGeometry(0.3, 0.3, 0.56, 20), metal(0xd4a017, 0.3));
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(side, 0.4, z);
        rover.add(wheel);
        if (side < 0) leftWheels.push(wheel);
        else rightWheels.push(wheel);
      });
      for (let i = 0; i < 7; i += 1) {
        const tread = new THREEModule.Mesh(new THREEModule.BoxGeometry(0.54, 0.07, 0.13), treadMaterial);
        tread.position.set(side, i % 2 ? 0.77 : 0.02, -0.78 + i * 0.26);
        rover.add(tread);
      }
    });

    const headGroup = new THREEModule.Group();
    headGroup.position.set(-0.18, 1.66, 0.12);
    const head = roundedBox(1.45, 0.72, 1.05, metal(0x101418, 0.2));
    headGroup.add(head);
    const eyeMaterial = new THREEModule.MeshBasicMaterial({ color: 0x35e0ff, toneMapped: false });
    [-0.48, 0.48].forEach((x) => {
      const eye = new THREEModule.Mesh(new THREEModule.SphereGeometry(0.16, 20, 14), eyeMaterial);
      eye.position.set(x, 0.02, 0.54);
      headGroup.add(eye);
    });
    const eyeGlow = new THREEModule.PointLight(0x35e0ff, 1.3, 4, 2);
    eyeGlow.position.set(0, 0.02, 1.03);
    headGroup.add(eyeGlow);

    const antenna = new THREEModule.Mesh(new THREEModule.CylinderGeometry(0.025, 0.025, 0.55, 10), metal(0xb8c1c8, 0.25));
    antenna.position.set(0, 0.56, 0);
    headGroup.add(antenna);
    const antennaTipMaterial = new THREEModule.MeshStandardMaterial({
      color: 0x35e0ff, emissive: 0x35e0ff, emissiveIntensity: 0.8,
    });
    const antennaTip = new THREEModule.Mesh(new THREEModule.SphereGeometry(0.1, 14, 12), antennaTipMaterial);
    antennaTip.position.set(0, 0.86, 0);
    headGroup.add(antennaTip);
    rover.add(headGroup);

    const cargo = roundedBox(0.8, 0.62, 0.85, metal(0x8fd6b4, 0.42));
    cargo.position.set(0.68, 1.44, -0.1);
    rover.add(cargo);
    rover.scale.setScalar(0.92);
    scene.add(rover);

    // Star field and drifting translucent "code blocks".
    const stars = new Float32Array(400 * 3);
    for (let i = 0; i < stars.length; i += 3) {
      stars[i] = (Math.random() - 0.5) * 18;
      stars[i + 1] = Math.random() * 9 - 1;
      stars[i + 2] = (Math.random() - 0.5) * 12 - 3;
    }
    const starGeometry = new THREEModule.BufferGeometry();
    starGeometry.setAttribute('position', new THREEModule.BufferAttribute(stars, 3));
    scene.add(new THREEModule.Points(
      starGeometry,
      new THREEModule.PointsMaterial({ color: 0xcfefff, size: 0.035, transparent: true, opacity: 0.65, depthWrite: false }),
    ));

    const blocks = [];
    const blockMaterial = new THREEModule.MeshBasicMaterial({
      color: 0x65dfff, transparent: true, opacity: 0.1, wireframe: true, depthWrite: false,
    });
    for (let i = 0; i < 8; i += 1) {
      const block = new THREEModule.Mesh(
        new THREEModule.BoxGeometry(0.45 + Math.random() * 0.55, 0.45 + Math.random() * 0.75, 0.25 + Math.random() * 0.45),
        blockMaterial,
      );
      block.position.set((Math.random() - 0.5) * 10, 0.6 + Math.random() * 5, -2 - Math.random() * 4);
      block.rotation.set(Math.random(), Math.random(), Math.random());
      block.userData = { phase: Math.random() * Math.PI * 2, baseY: block.position.y };
      scene.add(block);
      blocks.push(block);
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.mobile = innerWidth <= 820;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };

    const spinWheels = (leftDelta, rightDelta) => {
      leftWheels.forEach((wheel) => { wheel.rotation.x += leftDelta; });
      rightWheels.forEach((wheel) => { wheel.rotation.x += rightDelta; });
    };

    const frame = () => {
      if (state.contextLost || !state.alive) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const now = performance.now();

      // Continuous held-key steering on the focused canvas.
      if (state.keysHeld.size > 0) {
        if (state.keysHeld.has('ArrowLeft')) {
          state.yawVelocity -= 0.9 * delta;
          state.manualSteer = clamp(state.manualSteer + 1.1 * delta, -0.45, 0.45);
        }
        if (state.keysHeld.has('ArrowRight')) {
          state.yawVelocity += 0.9 * delta;
          state.manualSteer = clamp(state.manualSteer - 1.1 * delta, -0.45, 0.45);
        }
        if (state.keysHeld.has('ArrowUp')) {
          state.pitchVelocity += 0.65 * delta;
          state.manualThrottle = clamp(state.manualThrottle + 1.4 * delta, -0.55, 0.55);
        }
        if (state.keysHeld.has('ArrowDown')) {
          state.pitchVelocity -= 0.65 * delta;
          state.manualThrottle = clamp(state.manualThrottle - 1.4 * delta, -0.55, 0.55);
        }
        state.lastMove = now;
      } else {
        state.manualThrottle *= Math.pow(0.04, delta);
        state.manualSteer *= Math.pow(0.04, delta);
      }

      if (!state.pointerDown && state.keysHeld.size === 0 && now - state.lastMove > 2500) {
        state.yaw += state.autoDirection * 0.15 * delta;
        if (state.yaw >= 0.9) state.autoDirection = -1;
        if (state.yaw <= -0.9) state.autoDirection = 1;
      }

      state.yaw = clamp(state.yaw + state.yawVelocity * delta * 6, -0.95, 0.95);
      state.pitch = clamp(state.pitch + state.pitchVelocity * delta * 6, -0.38, 0.38);
      state.yawVelocity *= Math.pow(0.001, delta);
      state.pitchVelocity *= Math.pow(0.001, delta);

      const roverX = state.mobile ? 0 : 1.75;
      platform.position.x = roverX;

      target.set(state.mobile ? 0 : -0.35, 0.85, 0);
      parallaxVec.set(state.parallaxX, state.parallaxY, 0);
      lookAt.copy(target).add(parallaxVec);
      const distance = state.mobile ? 8.8 : 11.6;
      camera.position.set(
        target.x + Math.sin(state.yaw) * distance + state.parallaxX,
        target.y + Math.sin(state.pitch) * distance * 0.62 + 1.0 + state.parallaxY,
        target.z + Math.cos(state.yaw) * distance,
      );
      camera.lookAt(lookAt);

      blocks.forEach((block, index) => {
        block.position.y = block.userData.baseY + Math.sin(now * 0.00045 + block.userData.phase) * 0.25;
        block.rotation.y += delta * (0.08 + index * 0.008);
      });

      const easeRate = Math.min(1, delta * 8);
      let targetRoverX = roverX + Math.sin(now * 0.0006) * 0.025;
      let targetRoverY = 0.38 + Math.sin(now * 0.0011) * 0.02;
      let targetRoverZ = state.manualThrottle;
      let targetRotY = state.manualSteer;
      let targetRotZ = 0;
      let targetHeadY = state.manualSteer * 0.5;
      let targetCargoX = 0.68;
      let targetCargoY = 1.44;
      let targetCargoZ = -0.1;
      let targetCargoRotZ = 0;
      let targetBeaconOpacity = 0.18;
      let targetBeaconScale = 1;
      let targetRouteOpacity = 0.09;
      let targetRimEmissive = 0.12;
      let targetEyeIntensity = 1.3;
      let targetAntennaEmissive = 0.8;

      if (Math.abs(state.manualThrottle) > 0.02) {
        const wDelta = delta * state.manualThrottle * 16;
        spinWheels(wDelta, wDelta);
      } else if (Math.abs(state.manualSteer) > 0.02) {
        const wDelta = delta * state.manualSteer * 10;
        spinWheels(-wDelta, wDelta);
      }

      if (state.activeMission && MISSIONS[state.activeMission]) {
        const cfg = MISSIONS[state.activeMission];
        state.missionProgress = Math.min(1, state.missionProgress + delta / cfg.duration);
        const t = state.missionProgress;

        if (state.activeMission === 'route') {
          const arc = Math.sin(t * Math.PI);
          const velocityDir = Math.cos(t * Math.PI);
          targetRoverZ = arc * 0.92;
          targetRoverX = roverX + Math.sin(t * Math.PI * 2) * 0.28;
          targetRotY = Math.cos(t * Math.PI * 2) * 0.22;
          targetHeadY = Math.sin(t * Math.PI * 4) * 0.38;
          const wheelStep = delta * (0.45 + Math.abs(velocityDir)) * (velocityDir >= 0 ? 15 : -15);
          spinWheels(wheelStep, wheelStep);
          beaconRing.position.set(0, 0.04, 1.35);
          beaconMaterial.color.setHex(0x35e0ff);
          targetBeaconOpacity = 0.28 + arc * 0.68;
          targetBeaconScale = 1 + arc * 0.28;
          targetRouteOpacity = 0.2 + arc * 0.65;
          targetEyeIntensity = 1.3 + arc * 2.2;
          targetAntennaEmissive = 0.8 + arc * 1.4;
          eyeMaterial.color.lerp(baseEyeColor, easeRate);
        } else if (state.activeMission === 'turn') {
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const bank = Math.sin(t * Math.PI);
          rover.rotation.y = ease * Math.PI * 2;
          targetRotY = rover.rotation.y;
          targetRotZ = -bank * 0.13;
          targetRoverZ = -bank * 0.2;
          targetHeadY = bank * 0.25;
          const spin = delta * (4 + bank * 20);
          spinWheels(spin, -spin);
          beaconRing.position.set(0, 0.04, 0);
          beaconMaterial.color.setHex(0xf5c518);
          targetBeaconOpacity = 0.22 + bank * 0.65;
          targetBeaconScale = 1.45 + bank * 0.4;
          targetRimEmissive = 0.15 + bank * 0.85;
          targetEyeIntensity = 1.4 + bank * 2.1;
          targetAntennaEmissive = 1.0 + bank * 1.3;
          eyeMaterial.color.lerp(turnEyeColor, easeRate);
        } else if (state.activeMission === 'deliver') {
          const approach = t < 0.28 ? t / 0.28 : t > 0.74 ? Math.max(0, (1 - t) / 0.26) : 1;
          const drop = t > 0.26 && t < 0.76 ? Math.sin(((t - 0.26) / 0.5) * Math.PI) : 0;
          targetRoverZ = approach * 0.52;
          targetRoverX = roverX - approach * 0.16;
          targetCargoX = 0.68 + drop * 0.68;
          targetCargoY = 1.44 - drop * 0.9;
          targetCargoZ = -0.1 + drop * 0.28;
          targetCargoRotZ = -drop * 0.42;
          targetHeadY = -drop * 0.35;
          if (t < 0.28) {
            spinWheels(delta * 14, delta * 14);
          } else if (t > 0.74) {
            spinWheels(-delta * 14, -delta * 14);
          }
          beaconRing.position.set(1.15, 0.04, 0.75);
          beaconMaterial.color.setHex(0x4ef2a1);
          targetBeaconOpacity = 0.25 + Math.max(approach * 0.35, drop * 0.72);
          targetBeaconScale = 0.95 + drop * 0.45;
          targetRimEmissive = 0.15 + drop * 0.55;
          targetEyeIntensity = 1.4 + drop * 2.3;
          targetAntennaEmissive = 0.9 + drop * 1.8;
          eyeMaterial.color.lerp(deliverEyeColor, easeRate);
        }

        if (state.missionProgress >= 1) {
          state.activeMission = null;
          state.missionProgress = 0;
          if (rover.rotation.y >= Math.PI * 1.9) rover.rotation.y = 0;
        }
      } else {
        eyeMaterial.color.lerp(baseEyeColor, easeRate);
      }

      rover.position.x += (targetRoverX - rover.position.x) * easeRate;
      rover.position.y += (targetRoverY - rover.position.y) * easeRate;
      rover.position.z += (targetRoverZ - rover.position.z) * easeRate;
      if (state.activeMission !== 'turn') {
        rover.rotation.y += (targetRotY - rover.rotation.y) * easeRate;
      }
      rover.rotation.z += (targetRotZ - rover.rotation.z) * easeRate;
      headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * easeRate;
      cargo.position.x += (targetCargoX - cargo.position.x) * easeRate;
      cargo.position.y += (targetCargoY - cargo.position.y) * easeRate;
      cargo.position.z += (targetCargoZ - cargo.position.z) * easeRate;
      cargo.rotation.z += (targetCargoRotZ - cargo.rotation.z) * easeRate;

      beaconMaterial.opacity += (targetBeaconOpacity - beaconMaterial.opacity) * easeRate;
      const nextScale = beaconRing.scale.x + (targetBeaconScale - beaconRing.scale.x) * easeRate;
      beaconRing.scale.setScalar(nextScale);
      routeMaterial.opacity += (targetRouteOpacity - routeMaterial.opacity) * easeRate;
      rimMaterial.emissiveIntensity += (targetRimEmissive - rimMaterial.emissiveIntensity) * easeRate;
      eyeGlow.intensity += (targetEyeIntensity - eyeGlow.intensity) * easeRate;
      eyeGlow.color.copy(eyeMaterial.color);
      antennaTipMaterial.emissive.copy(eyeMaterial.color);
      antennaTipMaterial.emissiveIntensity += (targetAntennaEmissive - antennaTipMaterial.emissiveIntensity) * easeRate;

      renderer.render(scene, camera);
    };

    const setRunning = (running) => {
      renderer.setAnimationLoop(running ? frame : null);
      if (running) clock.getDelta();
    };

    const hitTestRover = (nx, ny) => {
      rayPointer.set(nx, ny);
      raycaster.setFromCamera(rayPointer, camera);
      return raycaster.intersectObject(rover, true).length > 0;
    };

    const disposeScene = () => {
      renderer.setAnimationLoop(null);
      const disposed = new Set();
      scene.traverse((object) => {
        if (object.geometry && !disposed.has(object.geometry)) {
          object.geometry.dispose();
          disposed.add(object.geometry);
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (material && !disposed.has(material)) {
            material.dispose();
            disposed.add(material);
          }
        });
      });
      renderer.dispose();
    };

      resize();
      renderer.render(scene, camera);
      return { resize, setRunning, hitTestRover, disposeScene };
    } catch (_) {
      try { renderer?.dispose(); } catch (_) { /* ignore cleanup error */ }
      return null;
    }
  };

  const renderState = () => {
    const shouldRender = state.alive && state.visible && !state.pageHidden && !state.contextLost && !state.unavailable && !reducedMotion && !document.hidden;
    sceneHandle?.setRunning(shouldRender);
  };

  const onWindowResize = () => sceneHandle?.resize();

  // WebGL context loss and restoration recovery.
  const onContextLost = (event) => {
    event.preventDefault();
    state.contextLost = true;
    cachedContext = null;
    sceneHandle?.setRunning(false);
    host?.classList.remove('hero3d-on');
    host?.classList.add('hero3d-lost');
    setStatus('3D view paused — restoring graphics context…');
  };

  const onContextRestored = () => {
    state.contextLost = false;
    if (!state.alive || reducedMotion || state.unavailable || !THREE) return;
    sceneHandle?.disposeScene();
    sceneHandle = createScene(THREE);
    if (sceneHandle) {
      host?.classList.remove('hero3d-lost');
      host?.classList.add('hero3d-host', 'hero3d-on');
      sceneHandle.resize();
      renderState();
      setStatus('3D view restored · Drag to orbit or use arrow keys to steer.');
    } else {
      enterUnavailableFallback();
    }
  };

  const onVisibilityChange = () => renderState();

  const onReducedMotionChange = (event) => {
    if (!event.matches) return;
    reducedMotion = true;
    enterUnavailableFallback(
      'Reduced motion active · Choose a mission to open Rover Lab.',
      'Reduced motion · Open Rover Lab for replay',
    );
  };

  const mountLoadedThree = (THREEModule) => {
    if (!state.alive || reducedMotion || state.unavailable || sceneHandle) return;
    THREE = THREEModule;
    sceneHandle = createScene(THREE);
    if (!sceneHandle) {
      enterUnavailableFallback();
      return;
    }

    host?.classList.add('hero3d-host', 'hero3d-on');
    if (typeof ResizeObserver === 'function' && !resizeObserver) {
      resizeObserver = new ResizeObserver(() => sceneHandle?.resize());
      resizeObserver.observe(canvas);
    } else if (!resizeListenerBound) {
      resizeListenerBound = true;
      addEventListener('resize', onWindowResize);
    }
    if (typeof IntersectionObserver === 'function' && !renderObserver) {
      renderObserver = new IntersectionObserver(([entry]) => {
        state.visible = entry.isIntersecting;
        renderState();
      }, { threshold: 0.01 });
      renderObserver.observe(host || canvas);
    }
    renderState();
  };

  const loadThreeNow = () => {
    if (!state.alive || reducedMotion || state.unavailable || threePromise) return threePromise;
    cancelScheduledLoad();
    loadObserver?.disconnect();
    loadObserver = null;
    if (!probeWebGL()) {
      enterUnavailableFallback();
      return null;
    }
    threePromise = import('/vendor/three.module.js')
      .then((mod) => {
        if (!mod || typeof mod.WebGLRenderer !== 'function') {
          enterUnavailableFallback();
          return null;
        }
        mountLoadedThree(mod);
        return mod;
      })
      .catch(() => {
        enterUnavailableFallback();
        return null;
      });
    return threePromise;
  };

  const ensureThreeLoaded = (immediate = false) => {
    if (!state.alive || reducedMotion || state.unavailable || threePromise) return;
    if (innerWidth <= 820) {
      enterUnavailableFallback('Showing static rover preview · Open Rover Lab for simulation.', 'Static rover preview · Open Rover Lab');
      return;
    }
    if (!probeWebGL()) {
      enterUnavailableFallback();
      return;
    }
    if (immediate) {
      loadThreeNow();
      return;
    }
    if (loadTimer !== null || loadIdleId !== null) return;
    // Defer dynamic import past first paint / LCP so hero copy and poster paint first.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!state.alive || reducedMotion || state.unavailable || threePromise) return;
        if (typeof requestIdleCallback === 'function') {
          loadIdleId = requestIdleCallback(() => {
            loadIdleId = null;
            loadThreeNow();
          }, { timeout: 1200 });
        } else {
          loadTimer = setTimeout(() => {
            loadTimer = null;
            loadThreeNow();
          }, 250);
        }
      });
    });
  };

  const observeHeroVisibility = () => {
    if (!state.alive || reducedMotion || state.unavailable || threePromise || loadObserver) return;
    if (typeof IntersectionObserver === 'function') {
      loadObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          state.visible = true;
          loadObserver?.disconnect();
          loadObserver = null;
          ensureThreeLoaded(false);
        }
      }, { threshold: 0.01 });
      loadObserver.observe(host || canvas);
    } else {
      state.visible = true;
      ensureThreeLoaded(false);
    }
  };

  const onPageHide = (event) => {
    if (event.persisted) {
      // Preserve mission controls, keyboard handlers and listeners across bfcache.
      state.pageHidden = true;
      state.keysHeld.clear();
      state.pointerDown = null;
      cancelScheduledLoad();
      sceneHandle?.setRunning(false);
      canvas.style.cursor = (reducedMotion || state.unavailable) ? 'default' : 'grab';
      return;
    }
    dispose();
  };

  const onPageShow = (event) => {
    if (!event.persisted || !state.alive) return;
    state.pageHidden = false;
    state.keysHeld.clear();
    state.pointerDown = null;
    state.lastMove = performance.now();

    if (reducedMotionQuery?.matches && !reducedMotion) {
      reducedMotion = true;
      enterUnavailableFallback(
        'Reduced motion active · Choose a mission to open Rover Lab.',
        'Reduced motion · Open Rover Lab for replay',
      );
      return;
    }

    if (reducedMotion || state.unavailable) {
      canvas.style.cursor = 'default';
      return;
    }

    canvas.style.cursor = 'grab';
    if (sceneHandle) {
      if (cachedContext?.isContextLost?.()) {
        cachedContext = null;
        sceneHandle.disposeScene();
        sceneHandle = THREE ? createScene(THREE) : null;
        if (!sceneHandle) {
          enterUnavailableFallback();
          return;
        }
        host?.classList.remove('hero3d-lost');
        host?.classList.add('hero3d-host', 'hero3d-on');
      }
      sceneHandle.resize();
      renderState();
    } else if (!threePromise) {
      observeHeroVisibility();
    }
  };

  const dispose = () => {
    if (!state.alive) return;
    state.alive = false;
    cancelScheduledLoad();
    loadObserver?.disconnect();
    renderObserver?.disconnect();
    resizeObserver?.disconnect();
    removeEventListener('pagehide', onPageHide);
    removeEventListener('pageshow', onPageShow);
    reducedMotionQuery?.removeEventListener?.('change', onReducedMotionChange);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (resizeListenerBound) removeEventListener('resize', onWindowResize);
    if (glListenersBound) {
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
    }
    if (pointerBound) {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
    }
    canvas.removeEventListener('keydown', onKeyDown);
    canvas.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('blur', onCanvasBlur);
    missionButtons.forEach((btn) => btn.removeEventListener('click', onMissionClick));
    sceneHandle?.disposeScene();
    sceneHandle = null;
    cachedContext = null;
  };

  addEventListener('pagehide', onPageHide);
  addEventListener('pageshow', onPageShow);

  // If reduced motion is preferred, keep the static hero fallback and HUD deep-links without probing WebGL or importing Three.js.
  if (reducedMotion) {
    canvas.style.cursor = 'default';
    if (cueTextEl) cueTextEl.textContent = 'Reduced motion · Open Rover Lab for replay';
    setStatus('Reduced motion active · Choose a mission to open Rover Lab.');
    return;
  }

  reducedMotionQuery?.addEventListener?.('change', onReducedMotionChange);
  document.addEventListener('visibilitychange', onVisibilityChange);

  pointerBound = true;
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);

  glListenersBound = true;
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  // Defer WebGL check and dynamic import until the hero is actually visible.
  observeHeroVisibility();
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
