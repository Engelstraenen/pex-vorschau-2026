import * as THREE from "../vendor/three.module.min.js";

(function initSpatialStage() {
  const viewport = document.getElementById("spatialViewport");
  const canvas = document.getElementById("spatialWebgl");
  const fallbackImg = document.getElementById("spatialFallback");
  const sceneLabel = document.getElementById("spatialSceneLabel");
  if (!viewport || !canvas) return;

  const scenes = {
    morning: { img: "assets/img/courtyard-midday.jpg", i18nKey: "spatial.scene.morning", water: 1.0, warmth: 0.06 },
    golden: { img: "assets/img/courtyard-golden.jpg", i18nKey: "spatial.scene.golden", water: 1.0, warmth: 0.14 },
    twilight: { img: "assets/img/courtyard-twilight.jpg", i18nKey: "spatial.scene.twilight", water: 0.85, warmth: -0.04 },
    suite: { img: "assets/img/one-bedroom-apt.jpg", i18nKey: "spatial.scene.suite", water: 0.0, warmth: 0.05 }
  };

  let currentKey = "golden";
  let activeWing = "superior";

  function updateLabel() {
    if (!sceneLabel) return;
    const key = scenes[currentKey].i18nKey;
    sceneLabel.setAttribute("data-i18n", key);
    if (window.PV_I18N) {
      sceneLabel.textContent = window.PV_I18N.t(key);
    }
  }

  // Wing & Floorplan Pin Sync
  function setActiveWing(wing) {
    activeWing = wing;
    document.querySelectorAll(".wing-tab").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-wing") === wing);
    });
    document.querySelectorAll(".plan-pin").forEach((pin) => {
      pin.classList.toggle("is-active", pin.getAttribute("data-suite-pin") === wing);
    });
    if (wing === "apartment") {
      switchScene("suite");
    } else if (currentKey === "suite") {
      switchScene("golden");
    }
  }

  document.querySelectorAll(".wing-tab").forEach((btn) => {
    btn.addEventListener("click", () => setActiveWing(btn.getAttribute("data-wing")));
  });
  document.querySelectorAll(".plan-pin").forEach((pin) => {
    pin.addEventListener("click", () => setActiveWing(pin.getAttribute("data-suite-pin")));
  });

  const reserveBtn = document.getElementById("spatialReserveBtn");
  if (reserveBtn) {
    reserveBtn.addEventListener("click", () => {
      if (window.PV_BOOKING && typeof window.PV_BOOKING.selectSuite === "function") {
        window.PV_BOOKING.selectSuite(activeWing, true);
      }
    });
  }

  // WebGL Shader Engine
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    renderer = null;
  }

  const textures = {};
  const loader = new THREE.TextureLoader();

  const uniforms = {
    uTexA: { value: null },
    uTexB: { value: null },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uWaterStrength: { value: 1.0 },
    uWarmth: { value: 0.14 }
  };

  let targetMix = 0;
  let mixProgress = 0;
  let isTransitioning = false;

  function switchScene(key) {
    if (!scenes[key]) return;
    const prevKey = currentKey;
    currentKey = key;

    document.querySelectorAll(".daylight-btn").forEach((btn) => {
      const active = btn.getAttribute("data-scene") === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (fallbackImg) fallbackImg.src = scenes[key].img;
    updateLabel();

    if (renderer && textures[key] && textures[prevKey] && prevKey !== key) {
      uniforms.uTexA.value = textures[prevKey];
      uniforms.uTexB.value = textures[key];
      mixProgress = 0;
      targetMix = 1;
      isTransitioning = true;
      uniforms.uWaterStrength.value = scenes[key].water;
      uniforms.uWarmth.value = scenes[key].warmth;
    } else if (renderer && textures[key]) {
      uniforms.uTexA.value = textures[key];
      uniforms.uTexB.value = textures[key];
      uniforms.uMix.value = 0;
      uniforms.uWaterStrength.value = scenes[key].water;
      uniforms.uWarmth.value = scenes[key].warmth;
    }
  }

  document.querySelectorAll(".daylight-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchScene(btn.getAttribute("data-scene")));
  });

  window.addEventListener("pv:langchange", updateLabel);

  if (!renderer) return;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uMix;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uPointer;
      uniform float uWaterStrength;
      uniform float uWarmth;
      varying vec2 vUv;

      vec2 coverUv(vec2 uv, vec2 res) {
        float screenAspect = res.x / max(res.y, 1.0);
        float imgAspect = 16.0 / 9.0;
        vec2 scale = vec2(1.0);
        if (screenAspect > imgAspect) {
          scale.y = imgAspect / screenAspect;
        } else {
          scale.x = screenAspect / imgAspect;
        }
        return (uv - 0.5) * scale + 0.5;
      }

      void main() {
        vec2 uv = coverUv(vUv, uRes);
        // Smooth architectural parallax shift on hover/drag
        uv = clamp(uv * 0.975 + 0.0125 + uPointer * 0.012, 0.001, 0.999);

        // Localized pool water caustics
        float waterX = 1.0 - smoothstep(0.14, 0.34, abs(uv.x - 0.50));
        float waterY = smoothstep(0.12, 0.19, uv.y) * (1.0 - smoothstep(0.35, 0.44, uv.y));
        float mask = waterX * waterY * uWaterStrength;

        vec2 ripple = vec2(
          sin(uv.x * 48.0 + uTime * 1.1) * 0.0015,
          cos(uv.y * 42.0 - uTime * 0.9) * 0.0012
        ) * mask;

        vec3 colA = texture2D(uTexA, uv + ripple).rgb;
        vec3 colB = texture2D(uTexB, uv + ripple).rgb;
        float t = smoothstep(0.0, 1.0, uMix);
        vec3 col = mix(colA, colB, t);

        // Subtle atmospheric light sheen
        float sheen = exp(-distance(vUv, vec2(0.5 + uPointer.x * 0.2, 0.85)) * 2.2);
        col += vec3(0.09, 0.07, 0.04) * sheen * max(0.0, uWarmth);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  // Preload all 4 architectural photographs
  Object.entries(scenes).forEach(([k, cfg]) => {
    loader.load(cfg.img, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      textures[k] = tex;
      if (k === currentKey && !uniforms.uTexA.value) {
        uniforms.uTexA.value = tex;
        uniforms.uTexB.value = tex;
        resize();
      }
    });
  });

  const targetPtr = new THREE.Vector2(0, 0);
  viewport.addEventListener("pointermove", (e) => {
    const rect = viewport.getBoundingClientRect();
    targetPtr.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetPtr.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }, { passive: true });

  viewport.addEventListener("pointerleave", () => {
    targetPtr.set(0, 0);
  });

  function resize() {
    const w = viewport.clientWidth || 1200;
    const h = viewport.clientHeight || 675;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }

  window.addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    uniforms.uPointer.value.lerp(targetPtr, 0.055);

    if (isTransitioning) {
      mixProgress = Math.min(1, mixProgress + dt * 1.9);
      uniforms.uMix.value = mixProgress;
      if (mixProgress >= 1) {
        isTransitioning = false;
        uniforms.uTexA.value = uniforms.uTexB.value;
        uniforms.uMix.value = 0;
      }
    }

    if (uniforms.uTexA.value) {
      renderer.render(scene, camera);
    }
  }
  animate();
})();
