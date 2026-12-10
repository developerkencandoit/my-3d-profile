import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sections } from "./sections.js";
import { createProp, animateProp } from "./props.js";
import { createWalker } from "./walker.js";

// ---------- Scene, camera, renderer ----------
const SKY = 0xbfe3ff;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 80);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 6, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
const isTouch = matchMedia("(pointer: coarse)").matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2)); // lighter on phones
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

// ---------- Your sections (edit the text in src/sections.js) ----------
const stations = sections.map((s) => {
  const prop = createProp(s.prop, s.color, { part, toon });
  prop.position.set(...s.position);
  scene.add(prop);

  const label = makeLabel(s.label ?? s.title);
  label.position.set(s.position[0], 3.4, s.position[2]);
  scene.add(label);

  // flat colored pad with a thick black rim
  const pad = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), toon(s.color));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(s.position[0], 0.02, s.position[2]);
  scene.add(pad);

  const padRim = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.4, 48),
    new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
  );
  padRim.rotation.x = -Math.PI / 2;
  padRim.position.set(s.position[0], 0.03, s.position[2]);
  scene.add(padRim);

  return { ...s, prop };
});

// ---------- Grass tufts ----------
for (let i = 0; i < 70; i++) {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.sqrt(Math.random()) * 18.5;
  const x = Math.cos(angle) * dist;
  const z = Math.sin(angle) * dist;
  if (stations.some((s) => Math.hypot(s.position[0] - x, s.position[2] - z) < 3.2)) continue; // keep pads clear
  const tuft = part(new THREE.ConeGeometry(0.14, 0.55, 5), 0x4caf50, 1.25);
  tuft.position.set(x, 0.27, z);
  scene.add(tuft);
}

// ---------- Player: your own character (a cut-out that always faces the camera) ----------
const player = new THREE.Group();
const rig = new THREE.Group(); // this part hops while walking
player.add(rig);

// soft round shadow on the ground
const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.75, 24),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })
);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = 0.04;
player.add(shadow);

// the character walks! (see walker.js)
const walker = createWalker("/character/kenneth.png", 2.5);
rig.add(walker.group);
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

// ---------- Touch joystick (phones and tablets) ----------
const joy = { x: 0, y: 0, active: false };
if (isTouch) {
  document.body.classList.add("touch");
  const hint = document.querySelector("#hud small");
  if (hint) hint.innerHTML = "Stick to walk · drag to look · pinch to zoom<br>Step onto a colored ring, or tap a shape";

  const base = document.createElement("div");
  base.id = "stick";
  base.setAttribute("aria-label", "Walking joystick");
  const knob = document.createElement("div");
  knob.id = "knob";
  base.appendChild(knob);
  document.body.appendChild(base);

  const RADIUS = 46; // how far the knob can move
  let pointerId = null;

  function setStick(e) {
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const strength = Math.hypot(dx, dy) / RADIUS;
    if (strength < 0.15) {
      joy.x = 0;
      joy.y = 0; // small dead zone so it does not drift
    } else {
      joy.x = dx / RADIUS;
      joy.y = dy / RADIUS;
    }
    joy.active = joy.x !== 0 || joy.y !== 0;
  }

  base.addEventListener("pointerdown", (e) => {
    pointerId = e.pointerId;
    base.setPointerCapture(pointerId);
    setStick(e);
    e.preventDefault();
  });
  base.addEventListener("pointermove", (e) => {
    if (e.pointerId === pointerId) setStick(e);
  });
  const releaseStick = (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    knob.style.transform = "";
    joy.x = 0;
    joy.y = 0;
    joy.active = false;
  };
  base.addEventListener("pointerup", releaseStick);
  base.addEventListener("pointercancel", releaseStick);
}

// ---------- Info panel (speech bubble) ----------
const panel = document.getElementById("panel");
let currentStation = null;
function showStation(s) {
  if (s === currentStation) return;
  currentStation = s;
  if (s) {
    panel.innerHTML =
      (s.pose ? `<img class="pose" src="${s.pose}" alt="" />` : "") +
      `<div class="body"><h3>${s.title}</h3>${s.html}</div>`;
    panel.style.setProperty("--accent", "#" + s.color.toString(16).padStart(6, "0"));
    panel.classList.add("open");
  } else {
    panel.classList.remove("open");
  }
}

// ---------- Quick menu (jump to a section) ----------
function goTo(s) {
  const before = player.position.clone();
  player.position.set(s.position[0], 0, s.position[2] + 2);
  camera.position.add(player.position.clone().sub(before)); // camera follows the character
  controls.target.set(player.position.x, 1, player.position.z);
}

const menu = document.createElement("nav");
menu.id = "menu";
const cta = document.createElement("button");
cta.className = "cta";
cta.textContent = "Start a project";
cta.addEventListener("click", () => {
  goTo(stations.find((s) => s.id === "contact"));
  cta.blur(); // keep WASD working after a click
});
menu.appendChild(cta);
document.getElementById("hud").appendChild(menu);

// ---------- Tap (or click) a shape to walk to it ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let tapStart = null;
renderer.domElement.addEventListener("pointerdown", (e) => {
  tapStart = { x: e.clientX, y: e.clientY, time: performance.now() };
});
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!tapStart) return;
  const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
  const quick = performance.now() - tapStart.time < 350;
  tapStart = null;
  if (moved > 8 || !quick) return; // it was a drag to look around, not a tap
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(stations.map((s) => s.prop), true);
  if (!hits.length) return;
  const tapped = stations.find((s) => {
    for (let o = hits[0].object; o; o = o.parent) if (o === s.prop) return true;
    return false;
  });
  if (tapped) goTo(tapped);
});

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
  if (joy.active) {
    move.addScaledVector(forward, -joy.y); // stick up = walk forward
    move.addScaledVector(right, joy.x);
  }

  const before = player.position.clone();
  const walking = move.lengthSq() > 0;
  if (walking) {
    const strength = Math.min(1, move.length()); // gentle push = slow walk
    move.normalize().multiplyScalar(speed * dt * strength);
    player.position.add(move);
    if (player.position.length() > 19) player.position.setLength(19);
  }

  // character walk animation (legs swing, body bounces, turns toward your direction)
  walker.update(t, dt, walking, walking ? move.dot(right) / Math.max(speed * dt, 1e-4) : 0, camera, player);

  // camera follows the player
  const delta = player.position.clone().sub(before);
  camera.position.add(delta);
  controls.target.set(player.position.x, 1, player.position.z);

  // clouds drift
  clouds.forEach((c, i) => {
    c.position.x += Math.sin(t * 0.2 + i) * 0.004;
    c.position.y += Math.sin(t * 0.5 + i) * 0.002;
  });

  // shapes sway and hop when you are close, and the panel opens
  let near = null;
  stations.forEach((s, i) => {
    const d = Math.hypot(s.prop.position.x - player.position.x, s.prop.position.z - player.position.z);
    const isNear = d < 2.4;
    animateProp(s.prop, t, isNear, i);
    if (isNear) near = s;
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