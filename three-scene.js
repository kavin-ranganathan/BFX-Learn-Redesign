// ============================================================
// BFX LEARN — WebGL hero scene (Three.js)
// Particle field + glowing wireframe icosahedron + outer torus
// ============================================================

import * as THREE from 'three';

const canvas = document.getElementById('webgl');
const hero = document.querySelector('.hero');
if (!canvas || !hero) {
  // No-op if scene mounts are missing
} else {

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0A0A0A, 0.06);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
camera.position.set(0, 0, 7);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// =============== PARTICLE FIELD ===============
const PARTICLE_COUNT = 1800;
const positions = new Float32Array(PARTICLE_COUNT * 3);
const colors = new Float32Array(PARTICLE_COUNT * 3);
const sizes = new Float32Array(PARTICLE_COUNT);

const palette = [
  new THREE.Color('#5B8DEF'),
  new THREE.Color('#9D7BFF'),
  new THREE.Color('#34D399'),
  new THREE.Color('#C8B0FF'),
];

for (let i = 0; i < PARTICLE_COUNT; i++) {
  // Distribute in a soft sphere shell with depth
  const r = 6 + Math.random() * 6;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos((Math.random() * 2) - 1);
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
  positions[i * 3 + 2] = r * Math.cos(phi);

  const c = palette[Math.floor(Math.random() * palette.length)];
  colors[i * 3]     = c.r;
  colors[i * 3 + 1] = c.g;
  colors[i * 3 + 2] = c.b;

  sizes[i] = Math.random() * 1.4 + 0.4;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

const particleMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  },
  vertexShader: `
    attribute float aSize;
    varying vec3 vColor;
    uniform float uTime;
    uniform float uPixelRatio;

    void main() {
      vColor = color;
      vec3 p = position;
      float wobble = sin(uTime * 0.4 + p.x * 0.3) * 0.08
                   + cos(uTime * 0.3 + p.y * 0.4) * 0.08;
      p.z += wobble;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPixelRatio * (260.0 / -mv.z);
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      float alpha = smoothstep(0.5, 0.0, d);
      // soft inner core
      float core = smoothstep(0.18, 0.0, d);
      vec3 col = vColor + core * 0.6;
      gl_FragColor = vec4(col, alpha * 0.9);
    }
  `,
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// =============== ICOSAHEDRON WIREFRAME ===============
const icoGeo = new THREE.IcosahedronGeometry(1.6, 1);
const icoEdges = new THREE.EdgesGeometry(icoGeo);
const icoLineMat = new THREE.LineBasicMaterial({
  color: 0x9D7BFF,
  transparent: true,
  opacity: 0.55,
});
const icoLines = new THREE.LineSegments(icoEdges, icoLineMat);
icoLines.position.set(2.6, 0.2, 0);
scene.add(icoLines);

// Inner glowing fill
const icoFillMat = new THREE.MeshBasicMaterial({
  color: 0x5B8DEF,
  transparent: true,
  opacity: 0.06,
  depthWrite: false,
});
const icoFill = new THREE.Mesh(icoGeo, icoFillMat);
icoFill.position.copy(icoLines.position);
scene.add(icoFill);

// Soft glow sphere inside
const glowGeo = new THREE.SphereGeometry(0.6, 32, 32);
const glowMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPos;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    uniform float uTime;
    void main() {
      float fres = pow(1.0 - abs(dot(vNormal, vec3(0.0,0.0,1.0))), 2.5);
      vec3 col = mix(vec3(0.36,0.55,0.94), vec3(0.62,0.48,1.0), 0.5 + 0.5 * sin(uTime*0.6));
      gl_FragColor = vec4(col, fres * 0.55);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const glow = new THREE.Mesh(glowGeo, glowMat);
glow.position.copy(icoLines.position);
scene.add(glow);

// =============== OUTER TORUS RING ===============
const torusGeo = new THREE.TorusGeometry(2.6, 0.012, 16, 200);
const torusMat = new THREE.MeshBasicMaterial({
  color: 0x34D399,
  transparent: true,
  opacity: 0.4,
});
const torus = new THREE.Mesh(torusGeo, torusMat);
torus.position.copy(icoLines.position);
torus.rotation.x = Math.PI * 0.32;
torus.rotation.y = Math.PI * 0.18;
scene.add(torus);

const torus2Geo = new THREE.TorusGeometry(3.1, 0.008, 12, 200);
const torus2Mat = new THREE.MeshBasicMaterial({
  color: 0x5B8DEF,
  transparent: true,
  opacity: 0.28,
});
const torus2 = new THREE.Mesh(torus2Geo, torus2Mat);
torus2.position.copy(icoLines.position);
torus2.rotation.x = Math.PI * 0.55;
torus2.rotation.z = Math.PI * 0.25;
scene.add(torus2);

// =============== RESIZE ===============
function resize() {
  const rect = hero.getBoundingClientRect();
  const w = window.innerWidth;
  const h = Math.max(rect.height, window.innerHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  particleMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
}
resize();
window.addEventListener('resize', resize);

// =============== INTERACTION ===============
let mx = 0, my = 0;
let tmx = 0, tmy = 0;

window.addEventListener('mousemove', (e) => {
  tmx = (e.clientX / window.innerWidth - 0.5) * 2;
  tmy = (e.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

let scrollY = 0;
window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
}, { passive: true });

// =============== ANIMATION LOOP ===============
const clock = new THREE.Clock();
let running = true;

// Pause render when hero is offscreen
const heroObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => { running = e.isIntersecting; }),
  { threshold: 0 }
);
heroObserver.observe(hero);

function tick() {
  requestAnimationFrame(tick);
  if (!running) return;

  const t = clock.getElapsedTime();
  const speed = reduced ? 0 : 1;

  // Smooth mouse interpolation
  mx += (tmx - mx) * 0.05;
  my += (tmy - my) * 0.05;

  // Particle drift
  particles.rotation.y = t * 0.025 * speed;
  particles.rotation.x = Math.sin(t * 0.1) * 0.05 * speed;
  particleMat.uniforms.uTime.value = t;

  // Icosahedron rotation + scroll-driven scale
  const scrollProgress = Math.min(scrollY / window.innerHeight, 1);
  const baseScale = 1 - scrollProgress * 0.25;

  icoLines.rotation.y = t * 0.25 * speed;
  icoLines.rotation.x = t * 0.18 * speed;
  icoLines.scale.setScalar(baseScale);

  icoFill.rotation.copy(icoLines.rotation);
  icoFill.scale.copy(icoLines.scale);

  // Pulsing glow
  glow.scale.setScalar(baseScale * (1 + Math.sin(t * 1.4) * 0.08));
  glowMat.uniforms.uTime.value = t;

  // Counter-rotating torus
  torus.rotation.z = t * 0.18 * speed;
  torus.scale.setScalar(baseScale);
  torus2.rotation.x = t * -0.12 * speed + Math.PI * 0.55;
  torus2.scale.setScalar(baseScale);

  // Camera mouse parallax
  camera.position.x = mx * 0.6;
  camera.position.y = -my * 0.4;
  camera.position.z = 7 - scrollProgress * 1.5;
  camera.lookAt(1.2, 0, 0);

  renderer.render(scene, camera);
}
tick();

// Reveal canvas after first frame
requestAnimationFrame(() => canvas.classList.add('is-ready'));

}
