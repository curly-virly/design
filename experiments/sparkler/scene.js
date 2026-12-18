// Sparkler hero: a 3D toy duck with sunglasses holding a lit sparkler at night.
// Everything is procedural: rounded primitives in glossy vinyl.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';


export function mountSparkler(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;

  const scene = new THREE.Scene();
  scene.background = skyTexture();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0.2, 1.05, 4.4);
  camera.lookAt(0.15, 1.05, 0);

  // Dim indigo fill + warm key from the spark.
  scene.add(new THREE.HemisphereLight(0x5060c0, 0x1a1030, 0.7));
  const rim = new THREE.DirectionalLight(0x8090ff, 0.8);
  rim.position.set(-3, 3, -2);
  scene.add(rim);
  const sparkLight = new THREE.PointLight(0xffb347, 3, 3, 1.8);
  scene.add(sparkLight);

  // Ground: dark wet pavement.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(6, 48),
    new THREE.MeshStandardMaterial({ color: 0x10122a, roughness: 0.35, metalness: 0.2 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Bokeh city lights far behind.
  const bokehTex = discTexture();
  const bokehColors = [0xffb347, 0xe8553a, 0xfff6d8, 0x7a8cff, 0xff7aa8];
  for (let i = 0; i < 40; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: bokehTex, color: bokehColors[i % 5], transparent: true,
      opacity: 0.15 + Math.random() * 0.25, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const sz = 0.2 + Math.random() * 0.5;
    s.scale.set(sz, sz, 1);
    s.position.set(-5 + Math.random() * 10, 0.3 + Math.random() * 1.4, -6 - Math.random() * 3);
    scene.add(s);
  }

  // Duck pivot: everything that rocks together.
  const duck = new THREE.Group();
  scene.add(duck);

  // Sparkler stick, held in front of the duck.
  const stick = new THREE.Group();
  const stickMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.85, 16),
    new THREE.MeshStandardMaterial({ map: stripeTexture(), roughness: 0.5 })
  );
  stickMesh.position.y = 0.425;
  stick.add(stickMesh);
  stick.position.set(0.04, 0.66, 0.62);
  stick.rotation.x = 0.12;
  duck.add(stick);
  const tip = new THREE.Object3D();
  tip.position.y = 0.86;
  stick.add(tip);

  // Glowing core.
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 3.5) })
  );
  tip.add(core);

  // Spark particles (world space fountain).
  const N = 700;
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    size: 0.022, map: discTexture(), color: new THREE.Color(3, 2.4, 1.4),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(sparks);
  const tipWorld = new THREE.Vector3();
  const respawn = (i) => {
    tip.getWorldPosition(tipWorld);
    pos.set([tipWorld.x, tipWorld.y, tipWorld.z], i * 3);
    const a = Math.random() * Math.PI * 2, spread = Math.random() * 0.9;
    const sp = 1.2 + Math.random() * 1.8;
    vel.set([Math.cos(a) * spread * sp * 0.5, sp, Math.sin(a) * spread * sp * 0.5], i * 3);
    life[i] = 0.3 + Math.random() * 0.6;
  };
  for (let i = 0; i < N; i++) { respawn(i); life[i] = Math.random() * 0.9; }

  buildDuck(duck);

  // Post: bloom makes the spark and bokeh glow.
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.4, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const clock = new THREE.Clock();
  const g = -3.2;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    duck.rotation.y = 0.95 + Math.sin(t * 0.6) * 0.08;
    duck.rotation.x = Math.sin(t * 1.3) * 0.02;
    tip.getWorldPosition(sparkLight.position);
    sparkLight.intensity = 2.5 + Math.random() * 1.5;
    core.scale.setScalar(0.8 + Math.random() * 0.6);
    for (let i = 0; i < N; i++) {
      life[i] -= dt;
      if (life[i] <= 0) { respawn(i); continue; }
      vel[i * 3 + 1] += g * dt;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
    }
    sparkGeo.attributes.position.needsUpdate = true;
    composer.render();
  });
}

function discTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function stripeTexture() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 256;
  const x = c.getContext('2d');
  for (let y = 0; y < 256; y += 16) {
    x.fillStyle = (y / 16) % 2 ? '#ffcc33' : '#e8553a';
    x.fillRect(0, y, 32, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const vinyl = (color, rough = 0.3) => new THREE.MeshPhysicalMaterial({
  color, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: 0xffffff,
});

function blob(r, sx, sy, sz, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat);
  m.scale.set(sx, sy, sz);
  return m;
}

// Chunky toy duck: pear body, big head, wide bill, red cap, round dark shades, red feet and hands.
function buildDuck(duck) {
  const yellow = vinyl(0xffc81e), red = vinyl(0xe0452c, 0.35);
  const body = blob(0.42, 1, 1.15, 0.95, yellow); body.position.set(0, 0.5, 0); duck.add(body);
  const belly = blob(0.36, 1, 0.9, 1, yellow); belly.position.set(0, 0.4, 0.12); duck.add(belly);
  const head = blob(0.3, 1, 0.95, 1, yellow); head.position.set(0, 1.08, 0.06); duck.add(head);
  const bill = blob(0.2, 1.05, 0.38, 1, red); bill.position.set(0, 1.0, 0.34); bill.rotation.x = 0.1; duck.add(bill);
  const lip = blob(0.16, 1, 0.28, 0.9, red); lip.position.set(0, 0.93, 0.3); duck.add(lip);
  // Cap: dome + brim, tilted back.
  const cap = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.31, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), red);
  const brim = blob(0.2, 1, 0.12, 1.2, red); brim.position.set(0, 0.0, 0.24);
  cap.add(dome, brim); cap.position.set(0, 1.18, 0.0); cap.rotation.x = -0.25; duck.add(cap);
  // Shades.
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x08060c, roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x050308, roughness: 0.35 });
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 40), glass);
    lens.rotation.x = Math.PI / 2;
    g.add(lens, new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.016, 12, 40), frame));
    g.position.set(sx * 0.12, 1.15, 0.3);
    g.rotation.y = sx * 0.4;
    duck.add(g);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), frame);
  bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 1.16, 0.36); duck.add(bridge);
  // Hands holding the stick.
  const fist = blob(0.075, 1, 1, 1, red); fist.position.set(0.05, 0.7, 0.62); duck.add(fist);
  const fist2 = blob(0.07, 1, 1, 1, red); fist2.position.set(-0.07, 0.8, 0.55); duck.add(fist2);
  const arm = blob(0.09, 1.6, 0.8, 0.8, yellow); arm.position.set(0.16, 0.66, 0.38); arm.rotation.y = 0.9; duck.add(arm);
  // Feet.
  for (const sx of [-1, 1]) {
    const foot = blob(0.14, 1, 0.35, 1.5, red); foot.position.set(sx * 0.17, 0.05, 0.15); duck.add(foot);
  }
}

function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#060a24'); g.addColorStop(0.6, '#141b4d'); g.addColorStop(1, '#2a1f52');
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
