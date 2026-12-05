import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// ---------- Scene, camera, renderer ----------
const SKY = 0xbfe3ff;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 80);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 6, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// ---------- Lights ----------
scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(8, 12, 6);
scene.add(sun);

// ---------- Cartoon helpers ----------
// 3-step shading gives the flat comic look
const gradient = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
gradient.needsUpdate = true;

const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: gradient });

// adds a thick black outline (an inflated black copy drawn behind the mesh)
function outlined(mesh, size = 1.08) {
  const line = new THREE.Mesh(
    mesh.geometry,
    new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide })
  );
  line.scale.setScalar(size);
  mesh.add(line);
  return mesh;
}

function part(geo, color, size = 1.08) {
  return outlined(new THREE.Mesh(geo, toon(color)), size);
}

// ---------- Ground (a little cartoon island) ----------
const ground = new THREE.Mesh(new THREE.CircleGeometry(20, 64), toon(0x8fd36b));
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const rim = new THREE.Mesh(
  new THREE.RingGeometry(20, 20.5, 64),
  new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
);
rim.rotation.x = -Math.PI / 2;
rim.position.y = 0.01;
scene.add(rim);

// ---------- Clouds ----------
function makeCloud(x, y, z) {
  const cloud = new THREE.Group();
  [[0, 0, 0, 1.6], [1.5, -0.2, 0, 1.2], [-1.5, -0.2, 0, 1.2], [0.6, 0.6, 0, 1.1]].forEach(([cx, cy, cz, r]) => {
    const puff = part(new THREE.SphereGeometry(r, 16, 12), 0xffffff, 1.06);
    puff.position.set(cx, cy, cz);
    cloud.add(puff);
  });
  cloud.position.set(x, y, z);
  scene.add(cloud);
  return cloud;
}
const clouds = [
  makeCloud(-18, 13, -22), makeCloud(10, 15, -28), makeCloud(24, 12, -10),
  makeCloud(-26, 14, 2), makeCloud(0, 16, -40),
];

// ---------- Text labels (comic style) ----------
function makeLabel(text) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const ctx = c.getContext("2d");
  const texture = new THREE.CanvasTexture(c);

  function draw() {
    ctx.clearRect(0, 0, 512, 128);
    ctx.font = "72px 'Patrick Hand', 'Comic Sans MS', cursive";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 16;
    ctx.strokeStyle = "#111111";
    ctx.strokeText(text, 256, 64);
    ctx.fillStyle = "#ffd23f";
    ctx.fillText(text, 256, 64);
    texture.needsUpdate = true;
  }
  draw();
  document.fonts.load("72px 'Patrick Hand'").then(draw); // redraw once the font is ready

  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.scale.set(4, 1, 1);
  return sprite;
}

// ---------- Your sections (EDIT THE TEXT HERE) ----------
const stations = [
  { name: "About", color: 0xffd23f, geo: new THREE.SphereGeometry(1, 20, 16), pos: [-9, 1.5, -3],
    text: "Hi, I'm Kenneth, a BSIT student at Batangas State University learning to become a full stack developer." },
  { name: "Skills", color: 0x4dabf7, geo: new THREE.BoxGeometry(1.6, 1.6, 1.6), pos: [-3, 1.5, -9],
    text: "HTML · CSS · JavaScript · Three.js · Git · VS Code." },
  { name: "Projects", color: 0xff6b6b, geo: new THREE.TorusGeometry(0.9, 0.4, 16, 40), pos: [4, 1.5, -8],
    text: "3D Profile Website (Three.js) · WebShield (CC100 group project) · Communicore Website" },
  { name: "Contact", color: 0x69db7c, geo: new THREE.ConeGeometry(1, 1.8, 6), pos: [9, 1.5, -2],
    text: "Email: devkendoit@gmail.com · GitHub: developerkencandoit" },
];

const meshes = stations.map((s) => {
  const mesh = part(s.geo, s.color, 1.1);
  mesh.position.set(...s.pos);
  scene.add(mesh);

  const label = makeLabel(s.name);
  label.position.set(s.pos[0], s.pos[1] + 2.2, s.pos[2]);
  scene.add(label);

  // flat colored pad with a thick black rim
  const pad = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), toon(s.color));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(s.pos[0], 0.02, s.pos[2]);
  scene.add(pad);

  const padRim = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.4, 48),
    new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
  );
  padRim.rotation.x = -Math.PI / 2;
  padRim.position.set(s.pos[0], 0.03, s.pos[2]);
  scene.add(padRim);

  return mesh;
});

// ---------- Grass tufts ----------
for (let i = 0; i < 70; i++) {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.sqrt(Math.random()) * 18.5;
  const x = Math.cos(angle) * dist;
  const z = Math.sin(angle) * dist;
  if (stations.some((s) => Math.hypot(s.pos[0] - x, s.pos[2] - z) < 3.2)) continue; // keep pads clear
  const tuft = part(new THREE.ConeGeometry(0.14, 0.55, 5), 0x4caf50, 1.25);
  tuft.position.set(x, 0.27, z);
  scene.add(tuft);
}

// ---------- Player: a cartoon pup (original design) ----------
const player = new THREE.Group();
const rig = new THREE.Group(); // this part bobs while walking
player.add(rig);

const body = part(new THREE.CapsuleGeometry(0.45, 0.5, 6, 16), 0xffffff);
body.position.y = 0.85;

const head = part(new THREE.SphereGeometry(0.55, 20, 16), 0xffffff);
head.position.set(0, 1.65, 0.1);

const snout = part(new THREE.SphereGeometry(0.25, 16, 12), 0xffffff);
snout.position.set(0, 1.5, 0.55);

const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon(0x111111));
nose.position.set(0, 1.58, 0.78);

const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), toon(0x111111));
eyeL.position.set(-0.2, 1.8, 0.55);
const eyeR = eyeL.clone();
eyeR.position.x = 0.2;

const earL = part(new THREE.CapsuleGeometry(0.17, 0.5, 6, 12), 0x222222, 1.12);
earL.position.set(-0.52, 1.6, 0.05);
earL.rotation.z = 0.35;
const earR = part(new THREE.CapsuleGeometry(0.17, 0.5, 6, 12), 0x222222, 1.12);
earR.position.set(0.52, 1.6, 0.05);
earR.rotation.z = -0.35;

const tail = part(new THREE.SphereGeometry(0.16, 12, 10), 0xffffff);
tail.position.set(0, 1.0, -0.55);

const legL = part(new THREE.SphereGeometry(0.2, 12, 10), 0xffffff);
legL.position.set(-0.22, 0.22, 0.05);
const legR = part(new THREE.SphereGeometry(0.2, 12, 10), 0xffffff);
legR.position.set(0.22, 0.22, 0.05);

rig.add(body, head, snout, nose, eyeL, eyeR, earL, earR, tail, legL, legR);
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

// ---------- Info panel (speech bubble) ----------
const panel = document.getElementById("panel");
let currentStation = null;
function showStation(s) {
  if (s === currentStation) return;
  currentStation = s;
  if (s) {
    panel.innerHTML = `<h3>${s.name}</h3><p>${s.text}</p>`;
    panel.style.background = "#" + s.color.toString(16).padStart(6, "0") + "33";
    panel.style.backgroundColor = "#fff";
    panel.style.borderColor = "#111";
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
const up = new THREE.Vector3(0, 1, 0);

renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  // movement relative to where the camera is looking
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  right.crossVectors(forward, up);

  move.set(0, 0, 0);
  if (keys["w"] || keys["arrowup"]) move.add(forward);
  if (keys["s"] || keys["arrowdown"]) move.sub(forward);
  if (keys["d"] || keys["arrowright"]) move.add(right);
  if (keys["a"] || keys["arrowleft"]) move.sub(right);

  const before = player.position.clone();
  const walking = move.lengthSq() > 0;
  if (walking) {
    move.normalize().multiplyScalar(speed * dt);
    player.position.add(move);
    player.rotation.y = Math.atan2(move.x, move.z);
    if (player.position.length() > 19) player.position.setLength(19);
  }

  // pup animation: hop while walking, wag tail, swing legs, flap ears
  if (walking) {
    rig.position.y = Math.abs(Math.sin(t * 12)) * 0.15;
    legL.position.z = 0.05 + Math.sin(t * 12) * 0.18;
    legR.position.z = 0.05 - Math.sin(t * 12) * 0.18;
    earL.rotation.z = 0.35 + Math.sin(t * 12) * 0.15;
    earR.rotation.z = -0.35 - Math.sin(t * 12) * 0.15;
  } else {
    rig.position.y *= 0.8;
    legL.position.z = 0.05;
    legR.position.z = 0.05;
    earL.rotation.z = 0.35;
    earR.rotation.z = -0.35;
  }
  tail.position.x = Math.sin(t * 14) * 0.18;

  // camera follows the player
  const delta = player.position.clone().sub(before);
  camera.position.add(delta);
  controls.target.set(player.position.x, 1, player.position.z);

  // stations spin and float
  meshes.forEach((m, i) => {
    m.rotation.y += 0.012;
    m.position.y = 1.5 + Math.sin(t * 1.5 + i) * 0.25;
  });

  // clouds drift
  clouds.forEach((c, i) => {
    c.position.x += Math.sin(t * 0.2 + i) * 0.004;
    c.position.y += Math.sin(t * 0.5 + i) * 0.002;
  });

  // open the panel when close to a station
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