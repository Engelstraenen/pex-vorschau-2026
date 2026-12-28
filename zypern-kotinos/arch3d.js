import * as THREE from "./assets/vendor/three.module.min.js";

const canvas = document.getElementById("archCanvas");
if (canvas) init();

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTex: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImg: { value: new THREE.Vector2(1600, 1200) },
    uHour: { value: 13 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: [
      "precision highp float;",
      "varying vec2 vUv;",
      "uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uImg; uniform float uHour; uniform vec2 uMouse; uniform float uTime;",
      "vec2 cover(vec2 uv){",
      "  float sa = uRes.x / uRes.y; float ia = uImg.x / uImg.y;",
      "  vec2 s = sa > ia ? vec2(1.0, ia / sa) : vec2(sa / ia, 1.0);",
      "  s *= 0.94;",
      "  return (uv - 0.5) * s + 0.5 + uMouse * 0.018;",
      "}",
      "float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }",
      "void main(){",
      "  vec2 uv = cover(vUv);",
      "  vec3 col = texture2D(uTex, uv).rgb;",
      "  float dayT = clamp((uHour - 6.5) / 12.5, 0.0, 1.0);",
      "  float elev = sin(dayT * 3.14159);",
      "  float low = 1.0 - smoothstep(0.15, 0.75, elev);",
      "  float side = dayT < 0.5 ? -1.0 : 1.0;",
      "  vec2 sunPos = vec2(mix(0.08, 0.92, dayT), 0.55 + elev * 0.38);",
      "  float dir = (vUv.x - 0.5) * side;",
      "  float lightGrad = 1.0 + dir * (0.10 + low * 0.28);",
      "  float shadow = 0.0;",
      "  float len = 0.02 + low * 0.16;",
      "  for (int i = 1; i <= 10; i++){",
      "    float f = float(i) / 10.0;",
      "    vec2 o = vec2(-side * len * f, len * f * (0.25 + elev * 0.4));",
      "    vec3 smp = texture2D(uTex, clamp(uv + o, 0.001, 0.999)).rgb;",
      "    float edge = smoothstep(0.35, 0.85, lum(smp)) * (1.0 - smoothstep(0.55, 0.95, lum(col)));",
      "    shadow = max(shadow, edge * (1.0 - f) * 0.55);",
      "  }",
      "  col *= 1.0 - shadow * low;",
      "  vec3 warm = vec3(1.10, 0.93, 0.74);",
      "  col *= mix(vec3(1.0), warm, low);",
      "  col *= lightGrad;",
      "  col *= 0.90 + 0.10 * elev;",
      "  float d = distance(vUv * vec2(uRes.x / uRes.y, 1.0), sunPos * vec2(uRes.x / uRes.y, 1.0));",
      "  float glow = exp(-d * d * 5.0) * (0.10 + low * 0.22);",
      "  col += vec3(1.0, 0.86, 0.62) * glow;",
      "  float waterBand = smoothstep(0.0, 0.12, 0.30 - vUv.y) * smoothstep(0.25, 0.45, vUv.x) * smoothstep(0.85, 0.65, vUv.x);",
      "  float shimmer = sin(vUv.x * 90.0 + uTime * 1.4) * sin(vUv.y * 70.0 - uTime * 1.1);",
      "  col += shimmer * 0.018 * waterBand * (0.5 + elev * 0.5);",
      "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
      "}",
    ].join("\n"),
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  new THREE.TextureLoader().load("assets/img/villa-stone.jpg", (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    uniforms.uTex.value = tex;
    uniforms.uImg.value.set(tex.image.width, tex.image.height);
    canvas.dataset.ready = "1";
  });

  let hour = 13, targetHour = 13;
  const slider = document.getElementById("sunSlider");
  const readout = document.getElementById("sunReadout");
  const buttons = document.querySelectorAll(".stage-ui button");
  function setHour(h) {
    targetHour = h;
    if (slider) slider.value = h;
    buttons.forEach((b) => b.classList.toggle("active", Math.abs(parseFloat(b.dataset.time) - h) < 0.3));
  }
  if (slider) slider.addEventListener("input", () => setHour(parseFloat(slider.value)));
  buttons.forEach((b) => b.addEventListener("click", () => setHour(parseFloat(b.dataset.time))));

  const mouse = new THREE.Vector2(), targetMouse = new THREE.Vector2();
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    targetMouse.set(((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2);
  });
  canvas.addEventListener("pointerleave", () => targetMouse.set(0, 0));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }
  window.addEventListener("resize", resize);
  resize();

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const k = 1 - Math.pow(0.02, dt);
    hour += (targetHour - hour) * k;
    uniforms.uHour.value = hour;
    mouse.lerp(targetMouse, k);
    uniforms.uMouse.value.copy(mouse);
    if (!reduce) uniforms.uTime.value += dt;
    if (readout) {
      const hh = Math.floor(hour), mm = Math.round((hour - hh) * 60);
      readout.textContent = String(mm === 60 ? hh + 1 : hh).padStart(2, "0") + ":" + String(mm === 60 ? 0 : mm).padStart(2, "0");
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
}
