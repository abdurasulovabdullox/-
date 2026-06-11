// ============================================================================
//  scene.js — Cinematic 3D centerpiece (vanilla Three.js, kept strictly
//  separate from the React/HTML UI layer). Exposes a tiny imperative API on
//  window.PortfolioScene that the GSAP ScrollTrigger layer drives.
// ============================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---- Ashima 3D simplex noise (used for vertex displacement) ----------------
const SIMPLEX = /* glsl */`
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+1.0*C.xxx; vec3 x2=x0-i2+2.0*C.xxx; vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const PREFERS_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;

function init() {
  const canvas = document.getElementById('webgl');
  if (!canvas) return;

  const isMobile = window.innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5.2);

  // Studio environment for crisp reflections / refraction on the glass.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // ---- The morphing glass centerpiece ------------------------------------
  const group = new THREE.Group();
  scene.add(group);

  const detail = isMobile ? 24 : 64;
  const geo = new THREE.IcosahedronGeometry(1, detail);

  const uniforms = {
    uTime: { value: 0 },
    uDistort: { value: 0.34 },
    uFreq: { value: 1.35 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#aab2c8'),
    metalness: 0.1,
    roughness: 0.06,
    transmission: 1.0,
    thickness: 1.6,
    ior: 1.5,
    iridescence: 1.0,
    iridescenceIOR: 1.4,
    iridescenceThicknessRange: [120, 560],
    clearcoat: 1.0,
    clearcoatRoughness: 0.18,
    attenuationColor: new THREE.Color('#1a2030'),
    attenuationDistance: 2.4,
    envMapIntensity: 1.5,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDistort = uniforms.uDistort;
    shader.uniforms.uFreq = uniforms.uFreq;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>',
        `#include <common>\nuniform float uTime;\nuniform float uDistort;\nuniform float uFreq;\n${SIMPLEX}`)
      .replace('#include <begin_vertex>', /* glsl */`
        #include <begin_vertex>
        float n = snoise(position * uFreq + vec3(0.0, uTime * 0.35, uTime * 0.18));
        n += 0.5 * snoise(position * uFreq * 2.3 + vec3(uTime * 0.25, 0.0, 0.0));
        transformed += normal * n * uDistort;
      `);
  };

  const blob = new THREE.Mesh(geo, material);
  group.add(blob);

  // Glowing inner core — the bloom lives here.
  const coreGeo = new THREE.IcosahedronGeometry(0.42, 2);
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d6ff5a') });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  // Thin neon edge wireframe shell for that neo-brutalist tech read.
  const shellGeo = new THREE.IcosahedronGeometry(1.32, 1);
  const shellMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#5b6b8c'), wireframe: true, transparent: true, opacity: 0.18,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  group.add(shell);

  // Dramatic key + rim lights for moving speculars across the glass.
  const key = new THREE.PointLight('#ffffff', 30, 30);
  key.position.set(4, 5, 4);
  scene.add(key);
  const rim = new THREE.PointLight('#7aa2ff', 22, 30);
  rim.position.set(-5, -3, 2);
  scene.add(rim);
  const accent = new THREE.PointLight('#d6ff5a', 14, 24);
  accent.position.set(0, -4, -4);
  scene.add(accent);

  // ---- Interactive particle field ----------------------------------------
  const COUNT = isMobile ? 700 : 1700;
  const pPos = new Float32Array(COUNT * 3);
  const pRnd = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 3.4 + Math.random() * 6.5;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
    pPos[i * 3 + 2] = r * Math.cos(ph);
    pRnd[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.018, color: new THREE.Color('#cfd6e6'), transparent: true,
    opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ---- Post-processing: bloom + soft vignette ----------------------------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (!isMobile && !PREFERS_REDUCED) {
    bloom = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight), 0.62, 0.5, 0.82);
    composer.addPass(bloom);
  }
  const VignetteShader = {
    uniforms: { tDiffuse: { value: null }, uStrength: { value: 1.05 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uStrength;
      void main(){
        vec4 c = texture2D(tDiffuse, vUv);
        float d = distance(vUv, vec2(0.5));
        c.rgb *= smoothstep(0.95, 0.32, d * uStrength);
        gl_FragColor = c;
      }`,
  };
  composer.addPass(new ShaderPass(VignetteShader));
  composer.addPass(new OutputPass());

  // ---- State the scroll layer animates -----------------------------------
  // GSAP tweens `targets`; the render loop eases the live group toward it.
  const targets = {
    posX: 0, posY: 0, scale: 1.05, rotZ: 0,
    distort: 0.34, freq: 1.35, coreScale: 1, spin: 0.18,
    particleSpread: 1, hue: 0,
  };
  const live = { ...targets };

  const mouse = new THREE.Vector2(0, 0);
  const mouseTarget = new THREE.Vector2(0, 0);
  window.addEventListener('pointermove', (e) => {
    mouseTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseTarget.y = -((e.clientY / window.innerHeight) * 2 - 1);
  });

  const clock = new THREE.Clock();
  let raf = null;

  function frame() {
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    const k = PREFERS_REDUCED ? 1 : 0.06;

    for (const key in targets) live[key] = lerp(live[key], targets[key], k);

    uniforms.uTime.value = t;
    uniforms.uDistort.value = live.distort;
    uniforms.uFreq.value = live.freq;

    mouse.x = lerp(mouse.x, mouseTarget.x, 0.05);
    mouse.y = lerp(mouse.y, mouseTarget.y, 0.05);

    group.position.x = live.posX;
    group.position.y = live.posY;
    group.scale.setScalar(live.scale);
    group.rotation.y += live.spin * 0.01 * (PREFERS_REDUCED ? 0 : 1);
    group.rotation.x = lerp(group.rotation.x, mouse.y * 0.4, 0.04);
    group.rotation.z = live.rotZ + mouse.x * 0.18;
    group.rotation.y += mouse.x * 0.0006;

    core.scale.setScalar(live.coreScale * (1 + Math.sin(t * 1.6) * 0.05));
    coreMat.color.setHSL((0.22 + live.hue * 0.5) % 1, 0.9, 0.62);
    shell.rotation.y -= 0.0024;
    shell.rotation.x += 0.0012;

    particles.rotation.y = t * 0.02;
    particles.position.x = mouse.x * 0.6 * live.particleSpread;
    particles.position.y = mouse.y * 0.4 * live.particleSpread;
    particles.scale.setScalar(live.particleSpread);
    pMat.opacity = 0.35 + live.particleSpread * 0.4;

    composer.render();
  }
  frame();

  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    if (bloom) bloom.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // ---- Public API for the GSAP layer -------------------------------------
  window.PortfolioScene = {
    targets,
    set(obj) { Object.assign(targets, obj); },
    pause() { if (raf) cancelAnimationFrame(raf); raf = null; },
    resume() { if (!raf) frame(); },
  };
  window.dispatchEvent(new Event('scene-ready'));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
