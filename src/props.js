import * as THREE from "three";

// Shapes for each section. They are built with YOUR toon + outline helpers
// (passed in from main.js), so they match the cartoon look of the island.

const INK = 0x333333;
const WHITE = 0xffffff;
const WOOD = 0xb9824f;
const YELLOW = 0xffd23f;

function put(group, mesh, [x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  group.add(mesh);
  return mesh;
}

// p(...) = outlined part, flat(...) = plain toon mesh with no outline
const builders = {
  // About
  doghouse(p, flat, accent) {
    p(new THREE.BoxGeometry(1.6, 1, 1.4), WHITE, [0, 0.5, 0]);
    p(new THREE.ConeGeometry(1.3, 0.8, 4), accent, [0, 1.4, 0], [0, Math.PI / 4, 0]);
    flat(new THREE.CircleGeometry(0.33, 24), 0x111111, [0, 0.4, 0.71]);
  },

  // Projects
  typewriter(p, flat, accent) {
    p(new THREE.BoxGeometry(1.6, 0.5, 1.1), accent, [0, 0.25, 0]);
    p(new THREE.BoxGeometry(1.4, 0.4, 0.6), WHITE, [0, 0.7, -0.25]);
    p(new THREE.CylinderGeometry(0.12, 0.12, 1.7, 16), INK, [0, 1.0, -0.45], [0, 0, Math.PI / 2]);
    p(new THREE.BoxGeometry(0.9, 0.7, 0.03), WHITE, [0, 1.35, -0.5]);
    for (let i = 0; i < 6; i++) {
      p(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), WHITE, [-0.5 + i * 0.2, 0.53, 0.3]);
    }
  },

  // Skills
  toolbox(p, flat, accent) {
    p(new THREE.BoxGeometry(1.6, 0.8, 0.8), accent, [0, 0.4, 0]);
    p(new THREE.BoxGeometry(1.64, 0.12, 0.84), WHITE, [0, 0.82, 0]);
    p(new THREE.TorusGeometry(0.4, 0.06, 8, 16, Math.PI), INK, [0, 0.88, 0]);
    p(new THREE.BoxGeometry(0.2, 0.2, 0.06), YELLOW, [0, 0.6, 0.42]);
  },

  // Services
  signpost(p, flat, accent) {
    p(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 12), WOOD, [0, 1.1, 0]);
    p(new THREE.BoxGeometry(1.2, 0.35, 0.08), accent, [0.45, 1.85, 0.1], [0, 0, 0.05]);
    p(new THREE.BoxGeometry(1.2, 0.35, 0.08), WHITE, [-0.45, 1.35, 0.1], [0, 0, -0.05]);
  },

  // What I'm Up to Now
  nest(p, flat, accent) {
    p(new THREE.CylinderGeometry(0.07, 0.09, 1.4, 12), WOOD, [0, 0.7, 0]);
    p(new THREE.TorusGeometry(0.5, 0.18, 8, 20), WOOD, [0, 1.5, 0], [Math.PI / 2, 0, 0]);
    flat(new THREE.CylinderGeometry(0.45, 0.35, 0.12, 20), 0x8a5a2b, [0, 1.45, 0]);
    [-0.18, 0, 0.18].forEach((x, i) => {
      const egg = p(
        new THREE.SphereGeometry(0.13, 12, 12),
        i === 1 ? accent : WHITE,
        [x, 1.62, i === 1 ? 0.1 : -0.05]
      );
      egg.scale.y = 1.25;
    });
  },

  // Contact
  mailbox(p, flat, accent) {
    p(new THREE.CylinderGeometry(0.07, 0.08, 1.4, 12), WOOD, [0, 0.7, 0]);
    p(new THREE.BoxGeometry(0.7, 0.3, 1.0), accent, [0, 1.45, 0]);
    p(new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16), accent, [0, 1.6, 0], [Math.PI / 2, 0, 0]);
    p(new THREE.BoxGeometry(0.05, 0.4, 0.2), YELLOW, [0.45, 1.8, 0.2]);
  },
};

// helpers = { part, toon } from main.js
export function createProp(type, color, helpers) {
  const { part, toon } = helpers;
  const group = new THREE.Group();
  const p = (geo, c, pos, rot) => put(group, part(geo, c), pos, rot);
  const flat = (geo, c, pos, rot) => put(group, new THREE.Mesh(geo, toon(c)), pos, rot);
  builders[type](p, flat, color);

  group.userData.base = 1.3; // overall size of every shape
  group.scale.setScalar(group.userData.base);
  return group;
}

// Call every frame. t = seconds, near = is the pup close, i = index
export function animateProp(group, t, near, i = 0) {
  group.rotation.y = Math.sin(t * 0.8 + i) * 0.25;
  group.position.y = near ? Math.abs(Math.sin(t * 5)) * 0.15 : group.position.y * 0.8;
  const target = group.userData.base * (near ? 1.12 : 1);
  group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, target, 0.1));
}
