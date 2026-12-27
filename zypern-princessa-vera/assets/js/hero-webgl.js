import * as THREE from "../vendor/three.module.min.js";

(function initHeroShader() {
  const canvas = document.getElementById("heroWebgl");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    return; // Graceful fallback to crisp <img>
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTex: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImgRes: { value: new THREE.Vector2(16, 9) },
    uPointer: { value: new THREE.Vector2(0, 0) }
  };

  const vertexShader = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const fragmentShader = `
    precision highp float;
    uniform sampler2D uTex;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uImgRes;
    uniform vec2 uPointer;
    varying vec2 vUv;

    vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes) {
      float screenAspect = res.x / max(res.y, 1.0);
      float imgAspect = imgRes.x / max(imgRes.y, 1.0);
      vec2 scale = vec2(1.0);
      if (screenAspect > imgAspect) {
        scale.y = imgAspect / screenAspect;
      } else {
        scale.x = screenAspect / imgAspect;
      }
      return (uv - 0.5) * scale + 0.5;
    }

    void main() {
      vec2 uv = coverUv(vUv, uRes, uImgRes);

      // Subtle architectural depth parallax
      vec2 parallax = uPointer * 0.008;
      uv = clamp(uv * 0.985 + 0.0075 + parallax, 0.001, 0.999);

      // Localized Mediterranean courtyard pool water mask (lower-center)
      float waterX = 1.0 - smoothstep(0.14, 0.34, abs(uv.x - 0.50));
      float waterY = smoothstep(0.02, 0.10, uv.y) * (1.0 - smoothstep(0.28, 0.37, uv.y));
      float waterMask = waterX * waterY;

      // Gentle sunlight water ripple & caustics shimmer strictly on pool water
      float w1 = sin(uv.x * 46.0 + uTime * 1.15 + cos(uv.y * 28.0 - uTime * 0.7)) * 0.0018;
      float w2 = cos(uv.y * 54.0 - uTime * 0.95 + sin(uv.x * 32.0 + uTime * 0.6)) * 0.0014;
      vec2 displacedUv = uv + vec2(w1, w2) * waterMask;

      vec3 col = texture2D(uTex, displacedUv).rgb;

      // Whispered golden-hour caustic glint on water
      float glint = pow(max(0.0, sin(uv.x * 64.0 + uTime * 1.4) * cos(uv.y * 48.0 - uTime * 1.1)), 5.0);
      col += vec3(0.24, 0.21, 0.14) * glint * waterMask * 0.32;

      // Soft warm Mediterranean sunlight bloom in upper right
      float sunGlow = exp(-distance(vUv, vec2(0.82, 0.88)) * 2.4);
      col += vec3(0.12, 0.08, 0.04) * sunGlow * (0.28 + 0.06 * sin(uTime * 0.45));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: false
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(mesh);

  const loader = new THREE.TextureLoader();
  loader.load("assets/img/courtyard-golden.jpg", (tex) => {
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    uniforms.uTex.value = tex;
    if (tex.image) {
      uniforms.uImgRes.value.set(tex.image.width || 1600, tex.image.height || 900);
    }
    resize();
    animate();
  });

  const targetPtr = new THREE.Vector2(0, 0);
  window.addEventListener("pointermove", (e) => {
    targetPtr.x = (e.clientX / window.innerWidth - 0.5) * 2;
    targetPtr.y = -(e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }

  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uPointer.value.lerp(targetPtr, 0.04);
    renderer.render(scene, camera);
  }
})();
