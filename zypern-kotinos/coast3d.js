import * as THREE from "./assets/vendor/three.module.min.js";

const canvas = document.getElementById("coastCanvas");
const pinLayer = document.getElementById("pinLayer");

if (canvas) {
  const wrap = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1324);
  scene.fog = new THREE.FogExp2(0x0c182e, 0.022);

  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 140);

  // World scale: 24 x 24 units covering exact Zoom-13 bounds (N 35.072, S 34.940, W 33.950, E 34.104)
  const SIZE = 24.0;
  const V_SCALE = 0.0145; // 171m ridge -> ~2.48 world units (crisp architectural maquette relief)

  const lightUniforms = {
    uSunDir: { value: new THREE.Vector3(0.84, 0.42, -0.34).normalize() },
    uSunColor: { value: new THREE.Color(0xfff1d8) },
    uSkyColor: { value: new THREE.Color(0x284785) },
    uTime: { value: 0 },
  };

  const LIGHTS = {
    morning: {
      dir: new THREE.Vector3(0.84, 0.42, -0.34).normalize(),
      sun: new THREE.Color(0xfff1d8),
      sky: new THREE.Color(0x284785),
      bg: new THREE.Color(0x0b162a),
    },
    dusk: {
      dir: new THREE.Vector3(-0.86, 0.23, 0.44).normalize(),
      sun: new THREE.Color(0xffb074),
      sky: new THREE.Color(0x162442),
      bg: new THREE.Color(0x080f1e),
    },
  };

  let bounds = { north: 35.072, south: 34.94, west: 33.95, east: 34.104 };
  let demGrid = null;
  let demN = 200;

  function gpsToWorld(lat, lon) {
    const u = (lon - bounds.west) / (bounds.east - bounds.west);
    const v = (bounds.north - lat) / (bounds.north - bounds.south);
    const x = (u - 0.5) * SIZE;
    const z = (v - 0.5) * SIZE;
    let y = 0.2;
    if (demGrid) {
      const gx = Math.max(0, Math.min(demN - 1, Math.round(u * (demN - 1))));
      const gy = Math.max(0, Math.min(demN - 1, Math.round(v * (demN - 1))));
      y = Math.max(0.05, demGrid[gy][gx] * V_SCALE);
    }
    return new THREE.Vector3(x, y, z);
  }

  // Real GPS coordinates of Southeast Cyprus locations!
  const PLACES = {
    kapparis: {
      lat: 35.055, lon: 34.006,
      label: { en: "Kapparis · MLS 7117", el: "Κάππαρης · MLS 7117" },
      camOff: new THREE.Vector3(4.8, 3.8, 4.6),
    },
    pernera: {
      lat: 35.032, lon: 34.037,
      label: { en: "Pernera · MLS 7189", el: "Περνέρα · MLS 7189" },
      camOff: new THREE.Vector3(5.2, 3.6, 3.8),
    },
    ayianapa: {
      lat: 34.989, lon: 33.998,
      label: { en: "Ayia Napa · MLS 7114", el: "Αγία Νάπα · MLS 7114" },
      camOff: new THREE.Vector3(1.2, 3.9, 6.2),
    },
    capegreco: {
      lat: 34.962, lon: 34.081,
      label: { en: "Cape Greco · 130m", el: "Κάβο Γκρέκο · 130μ" },
      camOff: new THREE.Vector3(4.6, 3.5, 4.8),
    },
  };

  const overviewCam = new THREE.Vector3(10.5, 10.2, 13.8);
  const overviewTarget = new THREE.Vector3(0.6, 0.2, 0.8);

  let activeZone = "overview";
  let camPos = overviewCam.clone();
  let camTarget = overviewTarget.clone();
  let desiredPos = overviewCam.clone();
  let desiredTarget = overviewTarget.clone();
  let desiredSunDir = LIGHTS.morning.dir.clone();
  let desiredSunCol = LIGHTS.morning.sun.clone();
  let desiredSkyCol = LIGHTS.morning.sky.clone();
  let desiredBgCol = LIGHTS.morning.bg.clone();

  const beacons = {};

  async function initRelief() {
    const resp = await fetch("./assets/se-cyprus-dem.json");
    const data = await resp.json();
    bounds = data.bounds;
    demN = data.n;
    demGrid = data.elev;
    const seaDist = data.seaDist;

    // 1. Museum-Grade Honed Cypriot Travertine Architectural Relief Mesh
    const segs = 104;
    const terrainGeo = new THREE.PlaneGeometry(SIZE, SIZE, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const elevMeters = new Float32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const u = (x / SIZE + 0.5) * (demN - 1);
      const v = (z / SIZE + 0.5) * (demN - 1);
      const gx = Math.max(0, Math.min(demN - 1, Math.round(u)));
      const gy = Math.max(0, Math.min(demN - 1, Math.round(v)));
      const m = demGrid[gy][gx];
      elevMeters[i] = m;
      pos.setY(i, m > 0.0 ? m * V_SCALE : -0.18);
    }
    terrainGeo.setAttribute("aElevM", new THREE.BufferAttribute(elevMeters, 1));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: lightUniforms.uSunDir,
        uSunColor: lightUniforms.uSunColor,
        uSkyColor: lightUniforms.uSkyColor,
      },
      vertexShader: [
        "attribute float aElevM;",
        "varying vec3 vWorldPos;",
        "varying vec3 vNormal;",
        "varying float vElevM;",
        "void main() {",
        "  vec4 wp = modelMatrix * vec4(position, 1.0);",
        "  vWorldPos = wp.xyz;",
        "  vNormal = normalize(mat3(modelMatrix) * normal);",
        "  vElevM = aElevM;",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "precision highp float;",
        "uniform vec3 uSunDir;",
        "uniform vec3 uSunColor;",
        "uniform vec3 uSkyColor;",
        "varying vec3 vWorldPos;",
        "varying vec3 vNormal;",
        "varying float vElevM;",
        "void main() {",
        "  if (vElevM <= 0.1) discard;",
        "  vec3 N = normalize(vNormal);",
        "  vec3 L = normalize(uSunDir);",
        "  float ndl = max(dot(N, L), 0.0);",
        "  float hemi = N.y * 0.5 + 0.5;",
        "  float slope = 1.0 - clamp(N.y, 0.0, 1.0);",
        "  // Honed Cypriot architectural limestone maquette tones",
        "  vec3 coastStone = vec3(0.86, 0.83, 0.77);",
        "  vec3 highStone  = vec3(0.97, 0.96, 0.93);",
        "  vec3 cliffFace  = vec3(0.76, 0.72, 0.65);",
        "  vec3 albedo = mix(coastStone, highStone, smoothstep(2.0, 130.0, vElevM));",
        "  albedo = mix(albedo, cliffFace, smoothstep(0.14, 0.45, slope));",
        "  // Razor-sharp 1px architectural topographic contours (12m minor, 36m major)",
        "  float fMin = abs(fract(vElevM / 12.0 + 0.5) - 0.5) / max(fwidth(vElevM / 12.0), 0.002);",
        "  float fMaj = abs(fract(vElevM / 36.0 + 0.5) - 0.5) / max(fwidth(vElevM / 36.0), 0.002);",
        "  float lMin = 1.0 - smoothstep(0.45, 1.35, fMin);",
        "  float lMaj = 1.0 - smoothstep(0.65, 1.65, fMaj);",
        "  albedo = mix(albedo, vec3(0.58, 0.55, 0.50), lMin * 0.24);",
        "  albedo = mix(albedo, vec3(0.36, 0.34, 0.31), lMaj * 0.44);",
        "  // Crisp coastal limestone rim",
        "  float rim = 1.0 - smoothstep(0.4, 4.0, vElevM);",
        "  albedo = mix(albedo, vec3(0.99, 0.98, 0.95), rim * 0.35);",
        "  // Museum directional sun + sky bounce",
        "  vec3 ambient = mix(uSkyColor * 0.38, vec3(0.90, 0.92, 0.96) * 0.46, hemi);",
        "  vec3 col = albedo * (ambient + uSunColor * (ndl * 0.88 + pow(ndl, 3.0) * 0.14));",
        "  float dist = length(cameraPosition - vWorldPos);",
        "  float fogF = 1.0 - exp(-dist * dist * 0.00042);",
        "  col = mix(col, uSkyColor * 0.34, clamp(fogF, 0.0, 0.78));",
        "  gl_FragColor = vec4(col, 1.0);",
        "}",
      ].join("\n"),
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // 2. Real-Coastline GLSL Mediterranean Sea (using exact Euclidean coastal distance!)
    const seaGeo = new THREE.PlaneGeometry(SIZE * 1.9, SIZE * 1.9, 64, 64);
    seaGeo.rotateX(-Math.PI / 2);
    const sPos = seaGeo.attributes.position;
    const distAttr = new Float32Array(sPos.count);
    for (let i = 0; i < sPos.count; i++) {
      const x = sPos.getX(i), z = sPos.getZ(i);
      const u = x / SIZE + 0.5;
      const v = z / SIZE + 0.5;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
        const gx = Math.max(0, Math.min(demN - 1, Math.round(u * (demN - 1))));
        const gy = Math.max(0, Math.min(demN - 1, Math.round(v * (demN - 1))));
        distAttr[i] = seaDist[gy][gx];
      } else {
        distAttr[i] = 40.0;
      }
    }
    seaGeo.setAttribute("aSeaDist", new THREE.BufferAttribute(distAttr, 1));

    const seaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: lightUniforms.uTime,
        uSunDir: lightUniforms.uSunDir,
        uSunColor: lightUniforms.uSunColor,
        uSkyColor: lightUniforms.uSkyColor,
      },
      vertexShader: [
        "attribute float aSeaDist;",
        "uniform float uTime;",
        "varying vec3 vWorldPos;",
        "varying float vSeaDist;",
        "void main() {",
        "  vec3 p = position;",
        "  float wave = sin(p.x * 1.6 + uTime * 1.1) * 0.012 + cos(p.z * 1.9 - uTime * 0.85) * 0.010;",
        "  p.y += wave * smoothstep(0.0, 4.0, aSeaDist);",
        "  vec4 wp = modelMatrix * vec4(p, 1.0);",
        "  vWorldPos = wp.xyz;",
        "  vSeaDist = aSeaDist;",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "precision highp float;",
        "uniform float uTime;",
        "uniform vec3 uSunDir;",
        "uniform vec3 uSunColor;",
        "uniform vec3 uSkyColor;",
        "varying vec3 vWorldPos;",
        "varying float vSeaDist;",
        "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
        "float noise(vec2 p){",
        "  vec2 i = floor(p), f = fract(p);",
        "  vec2 u = f * f * (3.0 - 2.0 * f);",
        "  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);",
        "}",
        "void main() {",
        "  vec2 p = vWorldPos.xz;",
        "  float n1 = noise(p * 2.4 + vec2(uTime * 0.22, -uTime * 0.16));",
        "  float n2 = noise(p * 5.8 + vec2(-uTime * 0.28, uTime * 0.21));",
        "  float n3 = noise(p * 12.0 + vec2(uTime * 0.15, uTime * 0.24));",
        "  vec3 N = normalize(vec3((n1 - 0.5) * 0.24 + (n2 - 0.5) * 0.15, 1.0, (n2 - 0.5) * 0.24 + (n3 - 0.5) * 0.12));",
        "  vec3 V = normalize(cameraPosition - vWorldPos);",
        "  vec3 L = normalize(uSunDir);",
        "  // Authentic Cape Greco turquoise shallows -> deep Mediterranean Kotinos indigo",
        "  vec3 shallow = vec3(0.14, 0.58, 0.68);",
        "  vec3 midSea  = vec3(0.10, 0.27, 0.52);",
        "  vec3 deepSea = vec3(0.04, 0.08, 0.16);",
        "  vec3 water = mix(shallow, midSea, smoothstep(0.6, 5.5, vSeaDist));",
        "  water = mix(water, deepSea, smoothstep(5.5, 19.0, vSeaDist));",
        "  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8);",
        "  water = mix(water, uSkyColor * 0.65 + vec3(0.08, 0.14, 0.24), fresnel * 0.45);",
        "  // Subtle nautical coordinate hairlines on deep sea",
        "  vec2 g = abs(fract(p / 3.0 + 0.5) - 0.5) / max(fwidth(p / 3.0), 0.001);",
        "  float grid = 1.0 - min(min(g.x, g.y), 1.0);",
        "  water = mix(water, vec3(0.45, 0.62, 0.88), grid * 0.07 * smoothstep(3.0, 10.0, vSeaDist));",
        "  // Crisp Mediterranean sunlight glints",
        "  vec3 H = normalize(L + V);",
        "  float spec = pow(max(dot(N, H), 0.0), 120.0);",
        "  water += uSunColor * spec * 1.15;",
        "  // Delicate shoreline surf hugging real Zoom-13 coves",
        "  float foam = (1.0 - smoothstep(0.2, 1.85 + 0.35 * sin(uTime * 1.5 + p.x * 2.0), vSeaDist)) * (0.65 + 0.35 * n2);",
        "  water = mix(water, vec3(0.94, 0.96, 0.98), clamp(foam * 0.72, 0.0, 0.78));",
        "  float dist = length(cameraPosition - vWorldPos);",
        "  float fogF = 1.0 - exp(-dist * dist * 0.00042);",
        "  water = mix(water, uSkyColor * 0.34, clamp(fogF, 0.0, 0.85));",
        "  gl_FragColor = vec4(water, 1.0);",
        "}",
      ].join("\n"),
    });
    const seaMesh = new THREE.Mesh(seaGeo, seaMat);
    seaMesh.position.y = 0.015;
    scene.add(seaMesh);

    // 3. Precision Architectural Markers at Exact Real GPS Coordinates
    const ringGeo = new THREE.TorusGeometry(0.22, 0.011, 12, 40);
    ringGeo.rotateX(Math.PI / 2);
    const stemGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.72, 8);
    const tipGeo = new THREE.OctahedronGeometry(0.075, 0);

    for (const [key, pl] of Object.entries(PLACES)) {
      const wp = gpsToWorld(pl.lat, pl.lon);
      pl.world = wp;
      const grp = new THREE.Group();
      grp.position.copy(wp);

      const stemMat = new THREE.MeshBasicMaterial({ color: 0x304d8f });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = 0.36;
      grp.add(stem);

      const tipMat = new THREE.MeshBasicMaterial({ color: 0x9c2d1d });
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.y = 0.76;
      grp.add(tip);

      const ringMat = new THREE.MeshBasicMaterial({ color: 0x9c2d1d, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.06;
      grp.add(ring);

      scene.add(grp);

      let tagEl = null;
      if (pinLayer) {
        tagEl = document.createElement("button");
        tagEl.type = "button";
        tagEl.className = "pin-tag";
        tagEl.dataset.zone = key;
        tagEl.innerHTML = '<span class="pin-dot"></span><span class="pin-txt">' + pl.label.en + "</span>";
        tagEl.addEventListener("click", () => {
          const tab = document.querySelector('.zone-tab[data-zone="' + key + '"]');
          if (tab) tab.click();
        });
        pinLayer.appendChild(tagEl);
      }

      beacons[key] = { grp, ring, tip, ringMat, tipMat, tagEl, worldTop: wp.clone().add(new THREE.Vector3(0, 0.96, 0)) };
    }
  }

  let ptrX = 0, ptrY = 0, dragging = false, lastX = 0, orbitYaw = 0;
  let scrollProgress = 0;
  let manualLock = false;

  canvas.addEventListener("pointerdown", (e) => { dragging = true; manualLock = true; lastX = e.clientX; });
  window.addEventListener("pointerup", () => { dragging = false; });
  window.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ptrX = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
    ptrY = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
    if (dragging) {
      orbitYaw = Math.max(-0.6, Math.min(0.6, orbitYaw + (e.clientX - lastX) * 0.004));
      lastX = e.clientX;
    }
  });

  function setZone(key, fromUser = true) {
    if (fromUser) manualLock = true;
    activeZone = key;
    orbitYaw = 0;
    if (key === "overview" || !PLACES[key] || !PLACES[key].world) {
      desiredPos.copy(overviewCam);
      desiredTarget.copy(overviewTarget);
    } else {
      const pl = PLACES[key];
      desiredTarget.copy(pl.world).add(new THREE.Vector3(0, 0.3, 0));
      desiredPos.copy(pl.world).add(pl.camOff);
    }
  }

  function setScrollProgress(p) {
    scrollProgress = p;
    if (manualLock) return;
    // Cinematic coastal glide along the real peninsula as user scrolls
    const angle = p * 0.52;
    const rad = 16.5 - p * 4.2;
    desiredPos.set(Math.sin(0.68 + angle) * rad, 10.2 - p * 3.8, Math.cos(0.68 + angle) * rad);
    desiredTarget.set(0.6 + p * 1.4, 0.2, 0.8 + p * 1.2);
  }

  function setLight(key) {
    const L = LIGHTS[key];
    if (!L) return;
    desiredSunDir.copy(L.dir);
    desiredSunCol.copy(L.sun);
    desiredSkyCol.copy(L.sky);
    desiredBgCol.copy(L.bg);
  }

  function setLang(l) {
    for (const [key, b] of Object.entries(beacons)) {
      if (b.tagEl && PLACES[key].label) {
        b.tagEl.querySelector(".pin-txt").textContent = PLACES[key].label[l] || PLACES[key].label.en;
      }
    }
  }

  window.KOTINOS_3D = { setZone, setLight, setLang, setScrollProgress };

  function resize() {
    const w = wrap.clientWidth || 1280;
    const h = wrap.clientHeight || 720;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  let inView = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }, { threshold: 0.02 }).observe(wrap);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastT = performance.now() * 0.001;
  const projV = new THREE.Vector3();

  function tick(nowMs) {
    requestAnimationFrame(tick);
    if (!inView) return;
    const t = nowMs * 0.001;
    const dt = Math.min(Math.max(t - lastT, 0.001), 0.05);
    lastT = t;
    if (!reduced) lightUniforms.uTime.value = t;

    const ease = 1 - Math.exp(-dt * 4.2);
    camPos.lerp(desiredPos, ease);
    camTarget.lerp(desiredTarget, ease);

    lightUniforms.uSunDir.value.lerp(desiredSunDir, ease).normalize();
    lightUniforms.uSunColor.value.lerp(desiredSunCol, ease);
    lightUniforms.uSkyColor.value.lerp(desiredSkyCol, ease);
    scene.background.lerp(desiredBgCol, ease);
    scene.fog.color.copy(scene.background);

    const off = camPos.clone().sub(camTarget);
    const yaw = orbitYaw + (reduced ? 0 : ptrX * 0.06);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const rx = off.x * c - off.z * s, rz = off.x * s + off.z * c;
    off.x = rx; off.z = rz;
    off.y += reduced ? 0 : -ptrY * 0.14;

    camera.position.copy(camTarget).add(off);
    camera.lookAt(camTarget);

    const w = wrap.clientWidth || 1280, h = wrap.clientHeight || 720;
    for (const [key, b] of Object.entries(beacons)) {
      const isAct = key === activeZone;
      const pulse = 1 + (reduced ? 0 : Math.sin(t * 2.2 + key.length) * (isAct ? 0.16 : 0.05));
      b.ring.scale.setScalar(isAct ? 1.3 * pulse : 0.85 * pulse);
      b.tip.rotation.y = t * (isAct ? 1.3 : 0.5);
      b.ringMat.color.setHex(isAct ? 0x9c2d1d : 0x304d8f);
      b.tipMat.color.setHex(isAct ? 0x9c2d1d : 0x304d8f);
      if (b.tagEl) {
        projV.copy(b.worldTop).project(camera);
        const vis = projV.z < 1 && projV.x > -0.92 && projV.x < 0.92 && projV.y > -0.78 && projV.y < 0.78;
        if (vis) {
          const sx = (projV.x * 0.5 + 0.5) * w;
          const sy = (-projV.y * 0.5 + 0.5) * h;
          b.tagEl.style.opacity = "1";
          b.tagEl.style.visibility = "visible";
          b.tagEl.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`;
          b.tagEl.classList.toggle("active", isAct);
        } else {
          b.tagEl.style.opacity = "0";
          b.tagEl.style.visibility = "hidden";
        }
      }
    }
    renderer.render(scene, camera);
  }

  initRelief().then(() => {
    const active = document.querySelector(".zone-tab.active");
    if (window.KOTINOS && window.KOTINOS.coastReady) window.KOTINOS.coastReady();
    else if (active) setZone(active.dataset.zone, active.dataset.zone !== "overview");
    if (window.KOTINOS) setLang(window.KOTINOS.lang);
    const light = document.querySelector(".light-btn.active");
    if (light) setLight(light.dataset.light);
    requestAnimationFrame(tick);
  });
}
