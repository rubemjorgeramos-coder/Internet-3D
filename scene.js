/**
 * Cena 3D: Cliente → DNS → Router → Servidor
 * com pacote animado e mudança de estado por passo.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('scene3d');
if (!canvas) {
  console.error('Canvas #scene3d não encontrado');
}

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x070b12, 1);
renderer.shadowMap.enabled = true;

// ---------- Scene & Camera ----------
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070b12, 0.035);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 4.5, 11);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6;
controls.maxDistance = 22;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 0.8, 0);

// ---------- Lights ----------
const ambient = new THREE.AmbientLight(0x6b8cce, 0.45);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
keyLight.position.set(5, 10, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const fill = new THREE.DirectionalLight(0x4a6fa5, 0.35);
fill.position.set(-4, 3, -2);
scene.add(fill);

const pointBlue = new THREE.PointLight(0x3b82f6, 1.2, 18);
pointBlue.position.set(0, 2, 0);
scene.add(pointBlue);

// ---------- Materials ----------
const matClient = new THREE.MeshStandardMaterial({
  color: 0x1e3a5f,
  metalness: 0.3,
  roughness: 0.45,
  emissive: 0x0a1628
});
const matServer = new THREE.MeshStandardMaterial({
  color: 0x0f2a1f,
  metalness: 0.35,
  roughness: 0.4,
  emissive: 0x05140c
});
const matDns = new THREE.MeshStandardMaterial({
  color: 0x3b2a0f,
  metalness: 0.3,
  roughness: 0.5,
  emissive: 0x1a1005
});
const matRouter = new THREE.MeshStandardMaterial({
  color: 0x2a1f3d,
  metalness: 0.4,
  roughness: 0.4,
  emissive: 0x120c1c
});
const matCable = new THREE.MeshStandardMaterial({
  color: 0x334155,
  metalness: 0.6,
  roughness: 0.3
});
const matPacket = new THREE.MeshStandardMaterial({
  color: 0x3b82f6,
  emissive: 0x1d4ed8,
  emissiveIntensity: 0.9,
  metalness: 0.2,
  roughness: 0.3
});
const matGround = new THREE.MeshStandardMaterial({
  color: 0x0c1220,
  metalness: 0.1,
  roughness: 0.9
});

// ---------- Ground ----------
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(14, 64),
  matGround
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.02;
ground.receiveShadow = true;
scene.add(ground);

// Grid helper subtle
const grid = new THREE.GridHelper(20, 20, 0x1e293b, 0x152033);
grid.position.y = 0.01;
scene.add(grid);

// ---------- Node positions ----------
const positions = {
  client: new THREE.Vector3(-5.2, 0, 1.5),
  dns: new THREE.Vector3(-1.8, 0, -2.2),
  router: new THREE.Vector3(1.2, 0, 0.8),
  server: new THREE.Vector3(5.0, 0, -1.0)
};

// ---------- Create devices ----------
function createClient() {
  const group = new THREE.Group();
  // Monitor
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.95, 0.12),
    matClient
  );
  screen.position.y = 1.1;
  screen.castShadow = true;
  group.add(screen);
  // Screen face (brighter)
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.75, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.6
    })
  );
  face.position.set(0, 1.1, 0.07);
  group.add(face);
  // Stand
  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 0.55, 12),
    matClient
  );
  stand.position.y = 0.4;
  group.add(stand);
  // Base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.08, 0.45),
    matClient
  );
  base.position.y = 0.1;
  group.add(base);
  group.position.copy(positions.client);
  return group;
}

function createServer() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.8, 0.7),
    matServer
  );
  body.position.y = 0.95;
  body.castShadow = true;
  group.add(body);
  // Front LEDs
  for (let i = 0; i < 4; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.06, 0.02),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x22c55e : 0x3b82f6,
        emissive: i % 2 === 0 ? 0x16a34a : 0x2563eb,
        emissiveIntensity: 0.8
      })
    );
    led.position.set(-0.25 + i * 0.18, 1.5, 0.36);
    group.add(led);
  }
  // Label plate
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x14532d })
  );
  plate.position.set(0, 0.55, 0.36);
  group.add(plate);
  group.position.copy(positions.server);
  return group;
}

function createDns() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.65, 1.1, 16),
    matDns
  );
  body.position.y = 0.6;
  body.castShadow = true;
  group.add(body);
  // Top disc
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.4
    })
  );
  top.position.y = 1.2;
  group.add(top);
  group.position.copy(positions.dns);
  return group;
}

function createRouter() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.35, 0.7),
    matRouter
  );
  body.position.y = 0.35;
  body.castShadow = true;
  group.add(body);
  // Antennas
  for (let i = -1; i <= 1; i += 2) {
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8),
      matRouter
    );
    ant.position.set(i * 0.3, 0.9, 0);
    group.add(ant);
  }
  group.position.copy(positions.router);
  return group;
}

const client = createClient();
const server = createServer();
const dns = createDns();
const router = createRouter();
scene.add(client, server, dns, router);

// Labels (sprites)
function makeLabel(text, color = '#93c5fd') {
  const canvas2d = document.createElement('canvas');
  canvas2d.width = 256;
  canvas2d.height = 64;
  const ctx = canvas2d.getContext('2d');
  ctx.fillStyle = 'rgba(11, 15, 23, 0.85)';
  ctx.roundRect(0, 8, 256, 48, 8);
  ctx.fill();
  ctx.font = 'bold 28px Inter, system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 32);
  const tex = new THREE.CanvasTexture(canvas2d);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.2, 0.55, 1);
  return sprite;
}

const labelClient = makeLabel('Cliente', '#38bdf8');
labelClient.position.set(positions.client.x, 2.4, positions.client.z);
scene.add(labelClient);

const labelDns = makeLabel('DNS', '#fbbf24');
labelDns.position.set(positions.dns.x, 2.0, positions.dns.z);
scene.add(labelDns);

const labelRouter = makeLabel('Router', '#c4b5fd');
labelRouter.position.set(positions.router.x, 1.7, positions.router.z);
scene.add(labelRouter);

const labelServer = makeLabel('Servidor', '#4ade80');
labelServer.position.set(positions.server.x, 2.5, positions.server.z);
scene.add(labelServer);

// ---------- Cables (simple tubes) ----------
function createCable(from, to, height = 0.15) {
  const start = from.clone().add(new THREE.Vector3(0, height, 0));
  const end = to.clone().add(new THREE.Vector3(0, height, 0));
  const mid = start.clone().lerp(end, 0.5);
  mid.y += 0.35;

  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const geo = new THREE.TubeGeometry(curve, 24, 0.035, 8, false);
  const mesh = new THREE.Mesh(geo, matCable);
  mesh.castShadow = true;
  return { mesh, curve };
}

const cableClientDns = createCable(positions.client, positions.dns, 0.2);
const cableDnsRouter = createCable(positions.dns, positions.router, 0.2);
const cableClientRouter = createCable(positions.client, positions.router, 0.15);
const cableRouterServer = createCable(positions.router, positions.server, 0.2);

scene.add(
  cableClientDns.mesh,
  cableDnsRouter.mesh,
  cableClientRouter.mesh,
  cableRouterServer.mesh
);

// ---------- Packet ----------
const packet = new THREE.Mesh(
  new THREE.BoxGeometry(0.28, 0.28, 0.28),
  matPacket
);
packet.position.copy(positions.client);
packet.position.y = 0.9;
packet.visible = false;
scene.add(packet);

// Trail particles
const trailCount = 40;
const trailGeo = new THREE.BufferGeometry();
const trailPositions = new Float32Array(trailCount * 3);
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
const trailMat = new THREE.PointsMaterial({
  color: 0x60a5fa,
  size: 0.08,
  transparent: true,
  opacity: 0.6,
  depthWrite: false
});
const trail = new THREE.Points(trailGeo, trailMat);
scene.add(trail);
const trailHistory = [];

// ---------- Animation state ----------
let currentStep = 0;
let animProgress = 0;
let animating = false;
let animPath = null; // array of Vector3
let animDuration = 1.4;

const stepPaths = [
  // 0 - idle at client
  null,
  // 1 - DNS query: client → dns
  () => [positions.client.clone().setY(0.9), positions.dns.clone().setY(0.9)],
  // 2 - TCP handshake: client → router → server (and back conceptually, we show outbound)
  () => [
    positions.client.clone().setY(0.9),
    positions.router.clone().setY(0.9),
    positions.server.clone().setY(0.9)
  ],
  // 3 - TLS: client → server
  () => [
    positions.client.clone().setY(0.9),
    positions.router.clone().setY(0.9),
    positions.server.clone().setY(0.9)
  ],
  // 4 - HTTP GET
  () => [
    positions.client.clone().setY(0.9),
    positions.router.clone().setY(0.9),
    positions.server.clone().setY(0.9)
  ],
  // 5 - Response: server → client
  () => [
    positions.server.clone().setY(0.9),
    positions.router.clone().setY(0.9),
    positions.client.clone().setY(0.9)
  ],
  // 6 - done at client
  null
];

function setStep(step) {
  currentStep = step;
  animProgress = 0;
  trailHistory.length = 0;

  // Highlight materials
  resetHighlights();
  if (step === 1) {
    highlight(dns, 0xf59e0b);
    packet.visible = true;
    animPath = stepPaths[1]();
    animating = true;
  } else if (step >= 2 && step <= 4) {
    highlight(server, 0x22c55e);
    highlight(router, 0xa78bfa);
    packet.visible = true;
    animPath = stepPaths[step]();
    animating = true;
  } else if (step === 5) {
    highlight(client, 0x38bdf8);
    packet.visible = true;
    animPath = stepPaths[5]();
    animating = true;
  } else if (step === 6) {
    highlight(client, 0x38bdf8);
    packet.visible = true;
    packet.position.copy(positions.client).setY(0.9);
    animating = false;
  } else {
    packet.visible = false;
    animating = false;
  }
}

function resetHighlights() {
  matClient.emissive.setHex(0x0a1628);
  matServer.emissive.setHex(0x05140c);
  matDns.emissive.setHex(0x1a1005);
  matRouter.emissive.setHex(0x120c1c);
  matClient.emissiveIntensity = 1;
  matServer.emissiveIntensity = 1;
  matDns.emissiveIntensity = 1;
  matRouter.emissiveIntensity = 1;
}

function highlight(obj, color) {
  obj.traverse((child) => {
    if (child.isMesh && child.material && child.material.emissive) {
      child.material.emissive.setHex(color);
      child.material.emissiveIntensity = 0.55;
    }
  });
}

function samplePath(path, t) {
  if (!path || path.length < 2) return path ? path[0] : new THREE.Vector3();
  const segments = path.length - 1;
  const scaled = t * segments;
  const i = Math.min(Math.floor(scaled), segments - 1);
  const localT = scaled - i;
  return path[i].clone().lerp(path[i + 1], localT);
}

// ---------- Resize ----------
function resize() {
  const parent = canvas.parentElement;
  const w = parent.clientWidth;
  const h = parent.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();

// ---------- Loop ----------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  controls.update();

  // Slow idle rotation of devices
  client.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.05;
  server.rotation.y = Math.sin(clock.elapsedTime * 0.25 + 1) * 0.04;

  // Packet animation
  if (animating && animPath) {
    animProgress += dt / animDuration;
    if (animProgress >= 1) {
      animProgress = 1;
      animating = false;
      packet.position.copy(animPath[animPath.length - 1]);
    } else {
      const pos = samplePath(animPath, animProgress);
      packet.position.copy(pos);
      packet.rotation.x += dt * 4;
      packet.rotation.y += dt * 3;
    }

    // Trail
    trailHistory.unshift(packet.position.clone());
    if (trailHistory.length > trailCount) trailHistory.pop();
    for (let i = 0; i < trailCount; i++) {
      const p = trailHistory[i] || packet.position;
      trailPositions[i * 3] = p.x;
      trailPositions[i * 3 + 1] = p.y;
      trailPositions[i * 3 + 2] = p.z;
    }
    trail.geometry.attributes.position.needsUpdate = true;
  }

  // Soft pulse on point light
  pointBlue.intensity = 1.0 + Math.sin(clock.elapsedTime * 1.5) * 0.25;

  renderer.render(scene, camera);
}

animate();

// ---------- Public API ----------
window.Internet3D = {
  setStep
};

// Signal ready
window.dispatchEvent(new Event('Internet3DReady'));
