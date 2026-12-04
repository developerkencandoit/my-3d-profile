import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// ---------- Scene, camera, renderer ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);
scene.fog = new THREE.Fog(0x0b1020, 20, 60);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 6, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// ---------- Lights ----------
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(8, 12, 6);
scene.add(sun);

// ---------- Ground ----------
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(20, 64),
  new THREE.MeshStandardMaterial({ color: 0x111a33 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
scene.add(new THREE.GridHelper(40, 40, 0x2a3a6a, 0x1a2547));

// ---------- Stars ----------
const starPts = Array.from({ length: 1200 }, () => (Math.random() - 0.5) * 120);
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPts, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12 })));

// ---------- Text labels floating above objects ----------
function makeLabel(text) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.font = "bold 64px system-ui";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 64);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true })
  );
  sprite.scale.set(4, 1, 1);
  return sprite;
}

// ---------- Your sections (EDIT THE TEXT HERE) ----------
const stations = [
  { name: "About", color: 0x60a5fa, geo: new THREE.IcosahedronGeometry(1), pos: [-9, 1.5, -3],
    text: "Hi, I'm Kenneth, a BSIT student at Batangas State University learning to become a full stack developer." },
  { name: "Skills", color: 0x34d399, geo: new THREE.BoxGeometry(1.6, 1.6, 1.6), pos: [-3, 1.5, -9],
    text: "HTML · CSS · JavaScript · Three.js · Git · VS Code." },
  { name: "Projects", color: 0xfbbf24, geo: new THREE.TorusGeometry(0.9, 0.35, 16, 40), pos: [4, 1.5, -8],
    text: "3D Profile Website (Three.js) · WebShield (CC100 group project) · Communicore Website" },
  { name: "Contact", color: 0xf472b6, geo: new THREE.ConeGeometry(1, 1.8, 6), pos: [9, 1.5, -2],
    text: "Email: devkendoit@gmail.com · GitHub: developerkencandoit" },
];

const meshes = stations.map((s) => {
  const mesh = new THREE.Mesh(
    s.geo,
    new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.35, roughness: 0.3 })
  );
  mesh.position.set(...s.pos);
  scene.add(mesh);

  const label = makeLabel(s.name);
  label.position.set(s.pos[0], s.pos[1] + 2, s.pos[2]);
  scene.add(label);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2, 2.2, 48),
    new THREE.MeshBasicMaterial({ color: s.color, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(s.pos[0], 0.02, s.pos[2]);
  scene.add(ring);

  return mesh;
});

// ---------- Player character ----------
const player = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 0.8, 8, 16),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
body.position.y = 0.9;
const nose = new THREE.Mesh(
  new THREE.BoxGeometry(0.2, 0.2, 0.3),
  new THREE.MeshStandardMaterial({ color: 0x60a5fa })
);
nose.position.set(0, 1.2, 0.4); // shows which way he is facing
player.add(body, nose);
scene.add(player);

// ---------- Controls (drag to look, scroll to zoom) ----------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 4;
controls.maxDistance = 25;
controls.target.set(0, 1, 0);

// ---------- Keyboard ----------
const keys = {};
addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

// ---------- Info panel ----------
const panel = document.getElementById("panel");
let currentStation = null;
function showStation(s) {
  if (s === currentStation) return;
  currentStation = s;
  if (s) {
    panel.innerHTML = `<h3>${s.name}</h3><p>${s.text}</p>`;
    panel.classList.add("open");
  } else {
    panel.classList.remove("open");
  }
}

// ---------- Game loop ----------
const clock = new THREE.Clock();
const speed = 6;
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const move = new THREE.Vector3();

renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  const t = clock.getElapsedTime();

  // movement relative to where the camera is looking
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  right.crossVectors(forward, new THREE.Vector3(0, 1, 0));

  move.set(0, 0, 0);
  if (keys["w"] || keys["arrowup"]) move.add(forward);
  if (keys["s"] || keys["arrowdown"]) move.sub(forward);
  if (keys["d"] || keys["arrowright"]) move.add(right);
  if (keys["a"] || keys["arrowleft"]) move.sub(right);

  const before = player.position.clone();
  if (move.lengthSq() > 0) {
    move.normalize().multiplyScalar(speed * dt);
    player.position.add(move);
    player.rotation.y = Math.atan2(move.x, move.z);
    // stay inside the circle
    if (player.position.length() > 19) player.position.setLength(19);
  }

  // camera follows the player
  const delta = player.position.clone().sub(before);
  camera.position.add(delta);
  controls.target.set(player.position.x, 1, player.position.z);

  // spin and float the shapes
  meshes.forEach((m, i) => {
    m.rotation.y += 0.01;
    m.position.y = 1.5 + Math.sin(t * 1.5 + i) * 0.2;
  });

  // open the panel when close to a shape
  let near = null;
  meshes.forEach((m, i) => {
    const d = Math.hypot(m.position.x - player.position.x, m.position.z - player.position.z);
    if (d < 2.4) near = stations[i];
  });
  showStation(near);

  controls.update();
  renderer.render(scene, camera);
});

// ---------- Resize ----------
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});