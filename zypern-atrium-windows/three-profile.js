import * as THREE from "./assets/vendor/three.module.min.js";

export function initProfile3D(canvas) {
  if (!canvas) return { setMode() {} };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(4.6, 2.8, 5.4);
  camera.lookAt(0, 0.1, 0);

  // Bright Architectural Studio Lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xdbe6f2, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
  keyLight.position.set(6, 9, 7);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8bbbe8, 0.85);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xeef5fc, 0.65);
  fillLight.position.set(-3, -2, 6);
  scene.add(fillLight);

  // Architectural Ground Grid (subtle light technical blueprint lines)
  const grid = new THREE.GridHelper(10, 20, 0xc3d3e4, 0xdde7f0);
  grid.position.y = -1.75;
  scene.add(grid);

  const root = new THREE.Group();
  scene.add(root);

  // Materials
  const pvcWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.04,
  });
  const pvcChamberMat = new THREE.MeshStandardMaterial({
    color: 0xe6eef6,
    roughness: 0.45,
    metalness: 0.02,
  });
  const brandBlueMat = new THREE.MeshStandardMaterial({
    color: 0x004078,
    roughness: 0.32,
    metalness: 0.15,
    emissive: 0x001a33,
    emissiveIntensity: 0.08,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.26,
    metalness: 0.88,
  });
  const gasketMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.82,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec8ee,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.18,
  });
  const spacerMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.8,
  });

  // 1. Outer u-PVC Frame Extrusion (L-shaped architectural corner cut)
  const frameGroup = new THREE.Group();
  const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.95, 1.55), pvcWhiteMat);
  baseBlock.position.set(0, -1.05, 0);
  frameGroup.add(baseBlock);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.45, 0.42), pvcWhiteMat);
  backWall.position.set(0, -0.15, -0.56);
  frameGroup.add(backWall);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 0.36), pvcWhiteMat);
  frontLip.position.set(0, -0.45, 0.58);
  frameGroup.add(frontLip);

  // Subtle architectural edge lines on frame
  const frameEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.11, 0.96, 1.56)),
    new THREE.LineBasicMaterial({ color: 0x9cb3c9, transparent: true, opacity: 0.55 })
  );
  frameEdges.position.copy(baseBlock.position);
  frameGroup.add(frameEdges);
  root.add(frameGroup);

  // 2. Five Thermal Insulation Chambers (visible on cross-section face)
  const thermalGroup = new THREE.Group();
  const chamberSpecs = [
    [-0.52, -1.05, 0.32, 0.58],
    [-0.18, -1.05, 0.28, 0.58],
    [0.24, -1.05, 0.42, 0.58],
    [0.62, -1.05, 0.22, 0.58],
    [-0.52, -0.22, 0.24, 0.62],
  ];
  const chamberMeshes = [];
  for (const [z, y, d, h] of chamberSpecs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.14, h, d), pvcChamberMat.clone());
    m.position.set(0, y, z);
    thermalGroup.add(m);
    chamberMeshes.push(m);
  }
  root.add(thermalGroup);

  // 3. Galvanized Steel Reinforcement Core (inside main chamber) + Multi-Point Lock Bar
  const steelGroup = new THREE.Group();
  const steelCore = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.46, 0.32), steelMat.clone());
  steelCore.position.set(0, -1.05, 0.24);
  steelGroup.add(steelCore);

  const lockBar = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.12, 0.14), steelMat.clone());
  lockBar.position.set(0, -0.45, -0.25);
  steelGroup.add(lockBar);

  // Locking cam rollers
  for (const x of [-0.95, 0, 0.95]) {
    const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 20), brandBlueMat.clone());
    cam.rotation.x = Math.PI / 2;
    cam.position.set(x, -0.45, -0.14);
    steelGroup.add(cam);
  }
  root.add(steelGroup);

  // 4. Double Insulated Acoustic Glazing Unit + Warm-Edge Spacer + EPDM Gaskets
  const glazingGroup = new THREE.Group();
  const pane1 = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.25, 0.09), glassMat.clone());
  pane1.position.set(0, 0.62, 0.26);
  glazingGroup.add(pane1);

  const pane2 = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.25, 0.09), glassMat.clone());
  pane2.position.set(0, 0.62, -0.12);
  glazingGroup.add(pane2);

  const spacer = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.14, 0.28), spacerMat);
  spacer.position.set(0, -0.42, 0.07);
  glazingGroup.add(spacer);

  // Perimeter EPDM Gaskets
  const gasketFront = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.14, 0.08), gasketMat.clone());
  gasketFront.position.set(0, -0.18, 0.36);
  glazingGroup.add(gasketFront);

  const gasketBack = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.14, 0.08), gasketMat.clone());
  gasketBack.position.set(0, -0.18, -0.22);
  glazingGroup.add(gasketBack);

  // Subtle architectural glass border frame
  const glassOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.86, 2.25, 0.47)),
    new THREE.LineBasicMaterial({ color: 0x004078, transparent: true, opacity: 0.35 })
  );
  glassOutline.position.set(0, 0.62, 0.07);
  glazingGroup.add(glassOutline);
  root.add(glazingGroup);

  // Interaction state
  let mode = "thermal";
  let targetRotY = -0.58;
  let targetRotX = 0.16;
  let rotY = targetRotY;
  let rotX = targetRotX;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function applyMode(nextMode) {
    mode = nextMode;
    // Reset defaults
    chamberMeshes.forEach((m) => {
      m.material.color.setHex(nextMode === "thermal" ? 0x004078 : 0xe2ebf4);
      m.material.emissive.setHex(nextMode === "thermal" ? 0x003366 : 0x000000);
      m.material.emissiveIntensity = nextMode === "thermal" ? 0.35 : 0;
    });
    steelCore.material.color.setHex(nextMode === "security" ? 0x004078 : 0x64748b);
    steelCore.material.emissive.setHex(nextMode === "security" ? 0x002d56 : 0x000000);
    steelCore.material.emissiveIntensity = nextMode === "security" ? 0.45 : 0;
    lockBar.material.color.setHex(nextMode === "security" ? 0xb5945b : 0x64748b);

    pane1.material.color.setHex(nextMode === "acoustic" ? 0x3b82c4 : 0xbfddf7);
    pane1.material.opacity = nextMode === "acoustic" ? 0.58 : 0.4;
    pane2.material.color.setHex(nextMode === "acoustic" ? 0x004078 : 0xbfddf7);
    pane2.material.opacity = nextMode === "acoustic" ? 0.55 : 0.38;

    if (nextMode === "thermal") { targetRotY = -0.58; targetRotX = 0.18; }
    if (nextMode === "acoustic") { targetRotY = 0.45; targetRotX = 0.12; }
    if (nextMode === "security") { targetRotY = -1.05; targetRotX = 0.24; }
  }
  applyMode("thermal");

  // Pointer drag to orbit
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetRotY += dx * 0.0085;
    targetRotX = Math.max(-0.4, Math.min(0.65, targetRotX + dy * 0.0065));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;
    if (!dragging && !reducedMotion) {
      targetRotY += 0.0022;
    }
    rotY += (targetRotY - rotY) * 0.08;
    rotX += (targetRotX - rotX) * 0.08;
    root.rotation.y = rotY;
    root.rotation.x = rotX;
    // Gentle explode offset for active layer
    const lift = mode === "acoustic" ? 0.16 : 0;
    glazingGroup.position.y += (lift - glazingGroup.position.y) * 0.08;
    const steelOut = mode === "security" ? 0.16 : 0;
    steelGroup.position.x += (steelOut - steelGroup.position.x) * 0.08;
    renderer.render(scene, camera);
  }
  animate();

  return { setMode: applyMode };
}
