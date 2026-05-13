
/**
 * NEXUS STUDIO — 3D Animation Section
 * Three.js procedural developer character with idle animations + mouse tracking
 */
(function () {
  'use strict';

  const canvas = document.getElementById('dev-canvas');
  if (!canvas) return;

  /* ─── Renderer ─────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  /* ─── Scene & Camera ────────────────────────────────────── */
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060010, 0.045);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 1.6, 5.5);
  camera.lookAt(0, 1.2, 0);

  /* ─── Resize helper ─────────────────────────────────────── */
  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = Math.max(520, Math.round(w * 0.56));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* ─── Materials helper ──────────────────────────────────── */
  function mat(color, rough = 0.4, metal = 0.1, emissive = 0x000000, emissiveI = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive, emissiveIntensity: emissiveI });
  }

  /* ════════════════════════════════════════════════════════
     FLOOR
  ════════════════════════════════════════════════════════ */
  const floorGeo = new THREE.PlaneGeometry(20, 20, 40, 40);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0a0020, roughness: 0.9, metalness: 0.1,
    wireframe: false
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* Grid overlay */
  const gridHelper = new THREE.GridHelper(20, 30, 0x2200ff, 0x110044);
  gridHelper.position.y = 0.002;
  scene.add(gridHelper);

  /* ════════════════════════════════════════════════════════
     CHARACTER — procedural humanoid
  ════════════════════════════════════════════════════════ */
  const charGroup = new THREE.Group();
  scene.add(charGroup);

  const skinMat  = mat(0xf5c8a0, 0.7, 0.0);
  const shirtMat = mat(0x1a0a3a, 0.8, 0.05, 0x4400cc, 0.15);
  const pantMat  = mat(0x111122, 0.9, 0.1);
  const shoeMat  = mat(0x090909, 0.6, 0.3);
  const hairMat  = mat(0x1a0d00, 0.95, 0.0);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x88ccff, roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.5 });
  const frameMat = mat(0x222222, 0.4, 0.8);
  const lapTopMat = mat(0x111111, 0.4, 0.7, 0x0088ff, 0.3);
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x001133, emissive: 0x00aaff, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2 });

  function box(w, h, d, mat, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  function cyl(rT, rB, h, seg, mat, px = 0, py = 0, pz = 0) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rT, rB, h, seg), mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    return m;
  }
  function sph(r, mat, px = 0, py = 0, pz = 0) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 20), mat);
    m.position.set(px, py, pz);
    m.castShadow = true;
    return m;
  }

  /* Torso */
  const torso = box(0.52, 0.65, 0.28, shirtMat, 0, 1.15, 0);
  charGroup.add(torso);

  /* Neck */
  const neck = cyl(0.075, 0.09, 0.14, 10, skinMat, 0, 1.54, 0);
  charGroup.add(neck);

  /* Head */
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  charGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), skinMat);
  headMesh.scale.set(1, 1.15, 0.95);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  /* Hair */
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.225, 20, 20), hairMat);
  hairTop.scale.set(1.02, 0.6, 1.02);
  hairTop.position.set(0, 0.1, -0.01);
  headGroup.add(hairTop);
  const hairBack = box(0.38, 0.22, 0.08, hairMat, 0, 0.02, -0.21);
  headGroup.add(hairBack);

  /* Eyes */
  [-0.075, 0.075].forEach(x => {
    const eyeWhite = sph(0.045, new THREE.MeshStandardMaterial({ color: 0xffffff }), x, 0.03, 0.19);
    headGroup.add(eyeWhite);
    const pupil = sph(0.025, new THREE.MeshStandardMaterial({ color: 0x111111 }), x, 0.03, 0.215);
    headGroup.add(pupil);
    const shine = sph(0.008, new THREE.MeshStandardMaterial({ color: 0xffffff }), x + 0.01, 0.04, 0.225);
    headGroup.add(shine);

    /* Eyelid (for blink) */
    const lid = box(0.1, 0.005, 0.04, skinMat, x, 0.03, 0.213);
    lid.userData.isLid = true;
    lid.scale.y = 0.01;
    headGroup.add(lid);
  });
  const lids = headGroup.children.filter(c => c.userData.isLid);

  /* Glasses */
  [-0.075, 0.075].forEach(x => {
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 24), frameMat);
    lens.position.set(x, 0.03, 0.19);
    lens.rotation.y = Math.PI / 2;
    headGroup.add(lens);
    const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20), glassMat);
    lensGlass.position.set(x, 0.03, 0.193);
    headGroup.add(lensGlass);
  });
  const bridge = box(0.06, 0.006, 0.006, frameMat, 0, 0.03, 0.195);
  headGroup.add(bridge);

  /* Ears */
  [- 0.22, 0.22].forEach(x => {
    const ear = sph(0.04, skinMat, x, 0.01, 0.0);
    headGroup.add(ear);
  });

  /* Shoulders / upper arms */
  const leftArm  = new THREE.Group(); leftArm.position.set(-0.32, 1.38, 0); charGroup.add(leftArm);
  const rightArm = new THREE.Group(); rightArm.position.set( 0.32, 1.38, 0); charGroup.add(rightArm);

  [leftArm, rightArm].forEach((arm, i) => {
    const side = i === 0 ? -1 : 1;
    const shoulder = cyl(0.1, 0.1, 0.05, 12, shirtMat, 0, 0, 0);
    shoulder.rotation.z = Math.PI / 2;
    arm.add(shoulder);
    const upper = cyl(0.085, 0.075, 0.32, 10, shirtMat, 0, -0.17, 0);
    arm.add(upper);
    const forearm = cyl(0.07, 0.06, 0.28, 10, skinMat, 0, -0.47, 0);
    arm.add(forearm);
    const hand = sph(0.065, skinMat, 0, -0.65, 0);
    arm.add(hand);
  });

  /* Rest arms naturally */
  leftArm.rotation.z  =  0.18;
  rightArm.rotation.z = -0.18;

  /* Torso bottom / pelvis */
  const pelvis = box(0.48, 0.15, 0.25, pantMat, 0, 0.79, 0);
  charGroup.add(pelvis);

  /* Legs */
  const leftLeg  = new THREE.Group(); leftLeg.position.set(-0.13, 0.72, 0); charGroup.add(leftLeg);
  const rightLeg = new THREE.Group(); rightLeg.position.set( 0.13, 0.72, 0); charGroup.add(rightLeg);

  [leftLeg, rightLeg].forEach(leg => {
    const thigh = cyl(0.11, 0.1, 0.38, 10, pantMat, 0, -0.19, 0);
    leg.add(thigh);
    const shin  = cyl(0.09, 0.08, 0.36, 10, pantMat, 0, -0.56, 0);
    leg.add(shin);
    const shoe  = box(0.16, 0.1, 0.28, shoeMat, 0, -0.78, 0.04);
    leg.add(shoe);
  });

  /* ─── DESK ─────────────────────────────────────────────── */
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, -0.4);
  scene.add(deskGroup);

  const deskTop = box(1.6, 0.05, 0.7, mat(0x1a1a2e, 0.5, 0.3), 0, 0.72, 0.1);
  deskGroup.add(deskTop);
  [-0.7, 0.7].forEach(x => {
    [-0.25, 0.25].forEach(z => {
      deskGroup.add(box(0.06, 0.72, 0.06, mat(0x0d0d1a, 0.6, 0.4), x, 0.36, z));
    });
  });

  /* ─── LAPTOP ─────────────────────────────────────────────── */
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.75, -0.1);
  deskGroup.add(laptopGroup);

  const laptopBase = box(0.5, 0.02, 0.35, lapTopMat, 0, 0, 0);
  laptopGroup.add(laptopBase);

  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 0.01, -0.165);
  laptopGroup.add(screenGroup);

  const screenHinge = box(0.5, 0.34, 0.02, lapTopMat, 0, 0.17, 0);
  screenHinge.rotation.x = -0.35;
  screenGroup.add(screenHinge);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.30), screenMat);
  screen.position.set(0, 0.17, 0.012);
  screen.rotation.x = -0.35;
  screenGroup.add(screen);

  /* Code lines on screen */
  // We'll use emissive shader trick — simple colored strips
  const codeColors = [0x00ff88, 0x00aaff, 0xaa00ff, 0xffaa00, 0x00ff88];
  codeColors.forEach((c, i) => {
    const codeLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.1 + Math.random() * 0.2, 0.012),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 })
    );
    codeLine.position.set(-0.12 + Math.random() * 0.05, 0.22 - i * 0.044, 0.0135);
    codeLine.rotation.x = -0.35;
    screenGroup.add(codeLine);
  });

  /* Reposition character to sit-ish pose at desk */
  charGroup.position.set(0, 0, 0.5);
  leftArm.rotation.x  = 0.7; leftArm.rotation.z  =  0.15;
  rightArm.rotation.x = 0.7; rightArm.rotation.z = -0.15;
  leftLeg.rotation.x  = 0.5;
  rightLeg.rotation.x = 0.5;

  /* ════════════════════════════════════════════════════════
     HOLOGRAPHIC FLOATING ELEMENTS
  ════════════════════════════════════════════════════════ */
  const holoGroup = new THREE.Group();
  scene.add(holoGroup);

  function makeHolo(geo, col, x, y, z) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 1.2,
      transparent: true, opacity: 0.55, wireframe: true
    }));
    m.position.set(x, y, z);
    holoGroup.add(m);
    return m;
  }

  const holoShapes = [
    makeHolo(new THREE.OctahedronGeometry(0.18), 0x00d4ff,  -1.8, 2.1,  0.3),
    makeHolo(new THREE.TetrahedronGeometry(0.16), 0xaa00ff,  1.9, 1.8,  0.2),
    makeHolo(new THREE.IcosahedronGeometry(0.14), 0x00ffaa, -1.5, 1.2,  0.5),
    makeHolo(new THREE.OctahedronGeometry(0.12), 0xff00aa,  1.6, 2.4, -0.2),
    makeHolo(new THREE.TorusGeometry(0.15, 0.03, 8, 24), 0x00d4ff, -1.3, 2.6, 0.1),
    makeHolo(new THREE.TorusGeometry(0.12, 0.025, 8, 24), 0xaa00ff, 2.0, 1.3, 0.3),
  ];

  /* Holographic orbit rings around character */
  [0x00d4ff, 0xaa00ff].forEach((c, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55 + i * 0.15, 0.008, 4, 60),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.4 })
    );
    ring.position.set(0, 1.4, 0.2);
    ring.rotation.x = Math.PI / 2 + i * 0.3;
    ring.rotation.z = i * 0.4;
    ring.userData.orbitRing = true;
    holoGroup.add(ring);
  });

  /* Data particles around character */
  const particleCount = 80;
  const pGeom = new THREE.BufferGeometry();
  const pPos  = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.8 + Math.random() * 1.2;
    pPos[i*3]   = Math.cos(angle) * radius;
    pPos[i*3+1] = 0.5 + Math.random() * 2.5;
    pPos[i*3+2] = Math.sin(angle) * radius * 0.5;
    const t = Math.random();
    pColors[i*3]   = t < 0.5 ? 0 : 0.67;
    pColors[i*3+1] = t < 0.5 ? 0.83 : 0;
    pColors[i*3+2] = t < 0.5 ? 1 : 1;
  }
  pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeom.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.85 });
  const particles = new THREE.Points(pGeom, pMat);
  particles.position.set(0, 0, 0.5);
  scene.add(particles);

  /* ════════════════════════════════════════════════════════
     LIGHTING
  ════════════════════════════════════════════════════════ */
  /* Ambient */
  scene.add(new THREE.AmbientLight(0x110022, 0.8));

  /* Key light — blue neon */
  const keyLight = new THREE.SpotLight(0x00d4ff, 4, 12, Math.PI / 5, 0.4, 1.5);
  keyLight.position.set(-3, 4.5, 3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);
  scene.add(keyLight.target);

  /* Fill light — purple */
  const fillLight = new THREE.SpotLight(0xaa00ff, 3, 10, Math.PI / 4, 0.5, 1.5);
  fillLight.position.set(3, 3.5, 2);
  fillLight.castShadow = false;
  scene.add(fillLight);

  /* Rim light — magenta */
  const rimLight = new THREE.DirectionalLight(0xff00aa, 1.2);
  rimLight.position.set(0, 5, -4);
  scene.add(rimLight);

  /* Screen glow point */
  const screenGlow = new THREE.PointLight(0x0088ff, 2, 1.5);
  screenGlow.position.set(0, 1.0, 0.1);
  scene.add(screenGlow);

  /* Floor neon strips */
  [-1.5, 1.5].forEach(x => {
    const strip = new THREE.PointLight(x < 0 ? 0x0044ff : 0x8800ff, 1.5, 4);
    strip.position.set(x, 0.05, 0);
    scene.add(strip);
  });

  /* ════════════════════════════════════════════════════════
     MOUSE INTERACTION
  ════════════════════════════════════════════════════════ */
  let mouseX = 0, mouseY = 0;
  let targetRotX = 0, targetRotY = 0;

  canvas.parentElement.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    mouseY = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
  });

  canvas.parentElement.addEventListener('mouseleave', () => {
    mouseX = 0; mouseY = 0;
  });

  /* ════════════════════════════════════════════════════════
     ANIMATION LOOP
  ════════════════════════════════════════════════════════ */
  const clock = new THREE.Clock();
  let blinkTimer = 0;
  let blinkDuration = 0;
  let isBlinking = false;
  let nextBlink = 2.5 + Math.random() * 2;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const dt = clock.getDelta ? 0.016 : 0.016;

    /* ── Breathing ── */
    torso.scale.y = 1 + Math.sin(t * 1.1) * 0.018;
    torso.scale.x = 1 - Math.sin(t * 1.1) * 0.008;

    /* ── Head bob ── */
    headGroup.position.y = 1.72 + Math.sin(t * 1.1) * 0.01;
    headGroup.rotation.z = Math.sin(t * 0.4) * 0.025;

    /* ── Hand typing movement ── */
    leftArm.rotation.x  = 0.7 + Math.sin(t * 3.2) * 0.06;
    rightArm.rotation.x = 0.7 + Math.sin(t * 3.2 + 1.0) * 0.06;
    leftArm.rotation.z  = 0.15 + Math.sin(t * 2.1) * 0.03;
    rightArm.rotation.z = -0.15 - Math.sin(t * 2.1 + 0.5) * 0.03;

    /* ── Mouse head tracking ── */
    targetRotY = mouseX * 0.22;
    targetRotX = mouseY * 0.12;
    headGroup.rotation.y += (targetRotY - headGroup.rotation.y) * 0.06;
    headGroup.rotation.x += (targetRotX - headGroup.rotation.x) * 0.06;

    /* ── Character slight body sway with mouse ── */
    charGroup.rotation.y += (mouseX * 0.08 - charGroup.rotation.y) * 0.04;

    /* ── Blink ── */
    blinkTimer += 0.016;
    if (!isBlinking && blinkTimer > nextBlink) {
      isBlinking = true;
      blinkDuration = 0;
      nextBlink = 2 + Math.random() * 4;
      blinkTimer = 0;
    }
    if (isBlinking) {
      blinkDuration += 0.016;
      const progress = blinkDuration / 0.12;
      const lidScale = progress < 0.5
        ? THREE.MathUtils.lerp(0.01, 45, progress * 2)
        : THREE.MathUtils.lerp(45, 0.01, (progress - 0.5) * 2);
      lids.forEach(l => { l.scale.y = Math.max(0.01, lidScale); });
      if (blinkDuration >= 0.12) { isBlinking = false; lids.forEach(l => l.scale.y = 0.01); }
    }

    /* ── Holographic shapes ── */
    holoShapes.forEach((h, i) => {
      h.rotation.x = t * (0.4 + i * 0.07);
      h.rotation.y = t * (0.3 + i * 0.05);
      h.position.y += Math.sin(t * 0.8 + i) * 0.0015;
    });

    /* ── Orbit rings ── */
    holoGroup.children.filter(c => c.userData.orbitRing).forEach((r, i) => {
      r.rotation.z = t * (0.4 + i * 0.2);
    });

    /* ── Data particles drift ── */
    const pos = pGeom.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      pos.array[i * 3 + 1] += 0.003;
      if (pos.array[i * 3 + 1] > 3.2) pos.array[i * 3 + 1] = 0.3;
    }
    pos.needsUpdate = true;

    /* ── Screen glow pulse ── */
    screenGlow.intensity = 1.5 + Math.sin(t * 2.5) * 0.5;

    /* ── Camera gentle sway ── */
    camera.position.x = mouseX * 0.3;
    camera.position.y = 1.6 + mouseY * -0.15;
    camera.lookAt(0, 1.2, 0);

    renderer.render(scene, camera);
  }

  animate();

  /* ── Intersection Observer: only animate when visible ── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) clock.start();
    });
  }, { threshold: 0.1 });
  io.observe(canvas);

})();
