import * as THREE from '../vendor/three.module.min.js';

export function initPy3DStage() {
  const canvas = document.getElementById('py3d-canvas');
  const wrap = canvas?.parentElement;
  if (!canvas || !wrap) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(4.8, 3.6, 5.6);
  camera.lookAt(0, 0.15, 0);

  // Bright Swiss Studio Lighting (matches pure white / light-grey brand aesthetic)
  const ambient = new THREE.AmbientLight(0xffffff, 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(6, 10, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd9f7ec, 0.85);
  fillLight.position.set(-6, 4, -5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0x00be7d, 0.5);
  rimLight.position.set(0, -4, 5);
  scene.add(rimLight);

  const root = new THREE.Group();
  scene.add(root);

  // Architectural helper grid on subtle light plane
  const grid = new THREE.GridHelper(7, 14, 0x00be7d, 0xcad6cf);
  grid.position.y = -1.35;
  grid.material.opacity = 0.45;
  grid.material.transparent = true;
  root.add(grid);

  // 4 Physical Layers of P.Y. Chemicals' real waterproofing system
  const layers = [];

  // Layer 0: Concrete Substrate Slab
  const gConcrete = new THREE.Group();
  const concreteMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.42, 2.3),
    new THREE.MeshStandardMaterial({ color: 0xdbe2de, roughness: 0.82, metalness: 0.04 })
  );
  const concreteEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.21, 0.43, 2.31)),
    new THREE.LineBasicMaterial({ color: 0x9aa8a0 })
  );
  gConcrete.add(concreteMesh, concreteEdges);
  gConcrete.userData = { baseY: -0.78, expY: -1.15 };
  root.add(gConcrete);
  layers.push(gConcrete);

  // Layer 1: Pariseal Pasta No. 3 Bitumen Primer Coat
  const gPrimer = new THREE.Group();
  const primerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.14, 0.14, 2.24),
    new THREE.MeshStandardMaterial({ color: 0x262c29, roughness: 0.55, metalness: 0.18 })
  );
  const primerRim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.15, 0.15, 2.25)),
    new THREE.LineBasicMaterial({ color: 0x00be7d })
  );
  gPrimer.add(primerMesh, primerRim);
  gPrimer.userData = { baseY: -0.34, expY: -0.32 };
  root.add(gPrimer);
  layers.push(gPrimer);

  // Layer 2: Elastomeric SBS Bituminous Membrane + Rolled Sheet
  const gMembrane = new THREE.Group();
  const memSheet = new THREE.Mesh(
    new THREE.BoxGeometry(3.12, 0.16, 2.22),
    new THREE.MeshStandardMaterial({ color: 0x141614, roughness: 0.42, metalness: 0.25 })
  );
  // Signature P.Y. emerald technical band on membrane
  const emeraldBand = new THREE.Mesh(
    new THREE.BoxGeometry(3.13, 0.04, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x00be7d, roughness: 0.28, metalness: 0.15 })
  );
  emeraldBand.position.set(0, 0.075, 0.55);

  // Architectural membrane roll on the back edge
  const rollGeo = new THREE.CylinderGeometry(0.24, 0.24, 2.18, 28);
  const rollMat = new THREE.MeshStandardMaterial({ color: 0x1b201d, roughness: 0.46, metalness: 0.2 });
  const roll = new THREE.Mesh(rollGeo, rollMat);
  roll.rotation.x = Math.PI / 2;
  roll.position.set(-1.18, 0.26, 0);

  const rollStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.246, 0.246, 0.24, 28),
    new THREE.MeshStandardMaterial({ color: 0x00be7d, roughness: 0.3, metalness: 0.1 })
  );
  rollStripe.rotation.x = Math.PI / 2;
  rollStripe.position.set(-1.18, 0.26, 0.55);

  gMembrane.add(memSheet, emeraldBand, roll, rollStripe);
  gMembrane.userData = { baseY: 0.08, expY: 0.48 };
  root.add(gMembrane);
  layers.push(gMembrane);

  // Layer 3: Reflective Aluminium Paint Protective Shield + Molecular Nodes
  const gShield = new THREE.Group();
  const shieldMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.08, 0.09, 2.18),
    new THREE.MeshStandardMaterial({ color: 0xeff5f2, roughness: 0.18, metalness: 0.65 })
  );
  const shieldBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.09, 0.1, 2.19)),
    new THREE.LineBasicMaterial({ color: 0x008a5b })
  );
  // Subtle geometric diamond emblem floating above (echoing P.Y. Chemicals logo diamond)
  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({ color: 0x00be7d, roughness: 0.22, metalness: 0.2 })
  );
  diamond.position.set(1.12, 0.42, -0.68);
  diamond.scale.set(1, 0.55, 1);

  gShield.add(shieldMesh, shieldBorder, diamond);
  gShield.userData = { baseY: 0.54, expY: 1.24 };
  root.add(gShield);
  layers.push(gShield);

  let activeLayer = -1; // -1 = exploded full overview
  let targetRotY = -0.35;
  let targetRotX = 0.06;
  let isDragging = false;
  let prevX = 0, prevY = 0;

  function resize() {
    const w = wrap.clientWidth || 520;
    const h = wrap.clientHeight || 420;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);

  wrap.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    targetRotY += (e.clientX - prevX) * 0.008;
    targetRotX = Math.max(-0.28, Math.min(0.32, targetRotX + (e.clientY - prevY) * 0.005));
    prevX = e.clientX;
    prevY = e.clientY;
  });

  // Wire up layer selector buttons
  const btns = document.querySelectorAll('.layer-btn');
  const stageCaption = document.getElementById('stage-active-label');
  const labels = [
    '01 Concrete Substrate — Primed for structural waterproofing',
    '02 Pariseal Pasta No. 3 — Water-based bitumen emulsion coat',
    '03 SBS Elastomeric Membrane — Torch-applied or self-adhesive barrier',
    '04 Aluminium Paint Coat — Solar heat reflection & crack reduction'
  ];

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const already = activeLayer === idx;
      activeLayer = already ? -1 : idx;
      btns.forEach((b, i) => b.classList.toggle('active', activeLayer === i));
      if (stageCaption) {
        stageCaption.textContent = activeLayer === -1
          ? '4-Layer System Architecture · Drag to inspect'
          : labels[activeLayer];
      }
    });
  });

  let clock = 0;
  function animate() {
    if (!prefersReduced) {
      clock += 0.012;
      if (!isDragging) targetRotY += 0.0022;
    }

    root.rotation.y += (targetRotY - root.rotation.y) * 0.08;
    root.rotation.x += (targetRotX - root.rotation.x) * 0.08;

    layers.forEach((grp, i) => {
      let targetY = grp.userData.expY;
      let targetScale = 1;
      if (activeLayer !== -1) {
        targetY = i === activeLayer ? grp.userData.expY + 0.16 : grp.userData.baseY;
        targetScale = i === activeLayer ? 1.05 : 0.94;
      } else if (!prefersReduced) {
        targetY += Math.sin(clock + i * 0.9) * 0.035;
      }
      grp.position.y += (targetY - grp.position.y) * 0.09;
      grp.scale.x += (targetScale - grp.scale.x) * 0.09;
      grp.scale.z += (targetScale - grp.scale.z) * 0.09;
    });

    diamond.rotation.y = clock * 1.4;
    renderer.render(scene, camera);
    if (!prefersReduced) requestAnimationFrame(animate);
  }
  animate();
}
