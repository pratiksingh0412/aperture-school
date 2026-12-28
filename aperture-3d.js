import * as THREE from '/vendor/three.module.js';

// Interactive enrollment-hero rover. It deliberately has no dependency on Three examples.
const start = () => {
  const canvas = document.getElementById('hero3d');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let gl;
  try {
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
      canvas.getContext('webgl', { alpha: true, antialias: true });
  } catch (_) { return; }
  if (!gl) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  } catch (_) { return; }

  // Renderer and scene setup.
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x090e12, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090e12, 0.055);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const clock = new THREE.Clock();
  const target = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const lookAt = new THREE.Vector3();
  const gold = 0xf5c518;

  scene.add(new THREE.HemisphereLight(0x9fd8ff, 0x0b0f14, 0.75));
  const key = new THREE.DirectionalLight(0xffdfa1, 3.1);
  key.position.set(5, 7, 6);
  scene.add(key);
  const cool = new THREE.DirectionalLight(0xbfe9ff, 1.1);
  cool.position.set(-6, 4, 5);
  scene.add(cool);
  const rim = new THREE.PointLight(0x35e0ff, 3.0, 12, 2);
  rim.position.set(-4, 3, -4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xf5c518, 1.6, 10, 2);
  fill.position.set(2, 2, 4);
  scene.add(fill);

  // Shared primitive helpers.
  const roundedBox = (width, height, depth, material) => new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  const metal = (color, roughness = 0.4) => new THREE.MeshStandardMaterial({
    color, metalness: 0.35, roughness
  });

  // Studio plinth.
  const platform = new THREE.Group();
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, 0.26, 64), metal(0x151b20, 0.5));
  disk.position.y = -0.15;
  platform.add(disk);
  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 64), metal(gold, 0.28));
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.01;
  platform.add(rimMesh);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  platform.add(shadow);
  scene.add(platform);

  // Rover construction.
  const rover = new THREE.Group();
  rover.position.set(0, 0.38, 0);
  const body = roundedBox(2.35, 0.95, 1.6, metal(gold, 0.35));
  body.position.y = 0.84;
  rover.add(body);
  const skirt = roundedBox(2.25, 0.3, 1.5, metal(0x7f6509, 0.48));
  skirt.position.y = 0.4;
  rover.add(skirt);

  const wheels = [];
  const treadMaterial = metal(0x252a30, 0.7);
  const trackMaterial = metal(0x1a1d21, 0.62);
  [-0.98, 0.98].forEach((side) => {
    const track = roundedBox(0.5, 0.78, 1.72, trackMaterial);
    track.position.set(side, 0.4, 0);
    rover.add(track);
    [-0.58, 0, 0.58].forEach((z) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.56, 20), metal(0xd4a017, 0.3));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side, 0.4, z);
      rover.add(wheel);
      wheels.push(wheel);
    });
    for (let i = 0; i < 7; i += 1) {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.13), treadMaterial);
      tread.position.set(side, i % 2 ? 0.77 : 0.02, -0.78 + i * 0.26);
      rover.add(tread);
    }
  });

  const head = roundedBox(1.45, 0.72, 1.05, metal(0x101418, 0.2));
  head.position.set(-0.18, 1.66, 0.12);
  rover.add(head);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x35e0ff, toneMapped: false });
  [-0.48, 0.48].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), eyeMaterial);
    eye.position.set(x - 0.18, 1.68, 0.66);
    rover.add(eye);
  });
  const eyeGlow = new THREE.PointLight(0x35e0ff, 1.3, 4, 2);
  eyeGlow.position.set(-0.18, 1.68, 1.15);
  rover.add(eyeGlow);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10), metal(0xb8c1c8, 0.25));
  antenna.position.set(-0.18, 2.22, 0.12);
  rover.add(antenna);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), new THREE.MeshStandardMaterial({ color: 0x35e0ff, emissive: 0x35e0ff, emissiveIntensity: 0.8 }));
  antennaTip.position.set(-0.18, 2.52, 0.12);
  rover.add(antennaTip);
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
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xcfefff, size: 0.035, transparent: true, opacity: 0.65, depthWrite: false })));
  const blocks = [];
  const blockMaterial = new THREE.MeshBasicMaterial({ color: 0x65dfff, transparent: true, opacity: 0.1, wireframe: true, depthWrite: false });
  for (let i = 0; i < 8; i += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.45 + Math.random() * 0.55, 0.45 + Math.random() * 0.75, 0.25 + Math.random() * 0.45), blockMaterial);
    block.position.set((Math.random() - 0.5) * 10, 0.6 + Math.random() * 5, -2 - Math.random() * 4);
    block.rotation.set(Math.random(), Math.random(), Math.random());
    block.userData = { phase: Math.random() * Math.PI * 2, baseY: block.position.y };
    scene.add(block);
    blocks.push(block);
  }

  // Camera placement and render lifecycle.
  let mobile = false;
  let visible = true;
  let alive = true;
  let yaw = -0.18;
  let pitch = 0.11;
  let yawVelocity = 0;
  let pitchVelocity = 0;
  let autoDirection = 1;
  let parallaxX = 0;
  let parallaxY = 0;
  let lastMove = performance.now();
  let pointerDown = null;
  let drive = 0;
  const updateSize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mobile = innerWidth < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };
  const renderState = () => {
    const shouldRender = alive && visible && !document.hidden;
    renderer.setAnimationLoop(shouldRender ? frame : null);
    if (shouldRender) clock.getDelta();
  };
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(updateSize) : null;
  resizeObserver?.observe(canvas);
  const intersectionObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    renderState();
  }, { threshold: 0.01 }) : null;
  intersectionObserver?.observe(canvas);
  document.addEventListener('visibilitychange', renderState);
  updateSize();

  // Pointer orbit, parallax, and rover tap detection.
  const pointerPosition = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  };
  const onPointerDown = (event) => {
    pointerDown = { x: event.clientX, y: event.clientY, drag: false };
    lastMove = performance.now();
    canvas.setPointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const onPointerMove = (event) => {
    pointerPosition(event);
    if (!pointerDown) {
      parallaxX = pointer.x * 0.14;
      parallaxY = pointer.y * 0.08;
      lastMove = performance.now();
      return;
    }
    const dx = event.clientX - pointerDown.x;
    const dy = event.clientY - pointerDown.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) pointerDown.drag = true;
    if (pointerDown.drag) {
      yawVelocity = -dx * 0.006;
      pitchVelocity = -dy * 0.004;
      yaw = THREE.MathUtils.clamp(yaw + yawVelocity, -0.9, 0.9);
      pitch = THREE.MathUtils.clamp(pitch + pitchVelocity, -0.35, 0.35);
      pointerDown.x = event.clientX;
      pointerDown.y = event.clientY;
      lastMove = performance.now();
    }
  };
  const onPointerUp = (event) => {
    canvas.releasePointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grab';
    if (pointerDown && !pointerDown.drag) {
      pointerPosition(event);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(rover, true).length) drive = 0.001;
    }
    pointerDown = null;
  };
  const onPointerCancel = (event) => {
    canvas.releasePointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grab';
    pointerDown = null;
  };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);

  function frame() {
    const delta = Math.min(clock.getDelta(), 0.05);
    const now = performance.now();
    if (!pointerDown && now - lastMove > 2500) {
      yaw += autoDirection * 0.15 * delta;
      if (yaw >= 0.9) autoDirection = -1;
      if (yaw <= -0.9) autoDirection = 1;
    }
    yaw = THREE.MathUtils.clamp(yaw + yawVelocity * delta * 6, -0.9, 0.9);
    pitch = THREE.MathUtils.clamp(pitch + pitchVelocity * delta * 6, -0.35, 0.35);
    yawVelocity *= Math.pow(0.001, delta);
    pitchVelocity *= Math.pow(0.001, delta);

    const roverX = mobile ? 0 : 1.75;
    rover.position.x = roverX + Math.sin(now * 0.0006) * 0.025;
    rover.position.y = 0.38 + Math.sin(now * 0.0011) * 0.02;
    platform.position.x = roverX;
    target.set(mobile ? 0 : -0.35, 0.85, 0);
    lookAt.copy(target).add(new THREE.Vector3(parallaxX, parallaxY, 0));
    const distance = mobile ? 8.8 : 11.6;
    camera.position.set(
      target.x + Math.sin(yaw) * distance + parallaxX,
      target.y + Math.sin(pitch) * distance * 0.62 + 1.0 + parallaxY,
      target.z + Math.cos(yaw) * distance
    );
    camera.lookAt(lookAt);

    blocks.forEach((block, index) => {
      block.position.y = block.userData.baseY + Math.sin(now * 0.00045 + block.userData.phase) * 0.25;
      block.rotation.y += delta * (0.08 + index * 0.008);
    });
    if (drive > 0) {
      drive = Math.min(1, drive + delta / 1.05);
      const pulse = Math.sin(drive * Math.PI);
      rover.position.z = -pulse * 0.6;
      wheels.forEach((wheel) => { wheel.rotation.x += delta * pulse * 16; });
      eyeMaterial.color.setRGB(0.21 + pulse * 0.55, 0.88 + pulse * 0.12, 1.0);
      eyeGlow.intensity = 1.3 + pulse * 2;
      if (drive >= 1) drive = 0;
    } else {
      rover.position.z = 0;
      eyeMaterial.color.lerp(new THREE.Color(0x35e0ff), Math.min(1, delta * 8));
      eyeGlow.intensity += (1.3 - eyeGlow.intensity) * Math.min(1, delta * 8);
    }
    renderer.render(scene, camera);
  }

  // Let the pre-existing CSS image remain in place until WebGL is usable.
  const host = canvas.closest('.en-inner');
  host?.classList.add('hero3d-host', 'hero3d-on');
  renderState();

  const dispose = () => {
    if (!alive) return;
    alive = false;
    renderer.setAnimationLoop(null);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', renderState);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerCancel);
    const disposed = new Set();
    scene.traverse((object) => {
      if (object.geometry && !disposed.has(object.geometry)) { object.geometry.dispose(); disposed.add(object.geometry); }
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => { if (material && !disposed.has(material)) { material.dispose(); disposed.add(material); } });
    });
    renderer.dispose();
  };
  addEventListener('pagehide', dispose, { once: true });
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
