import * as THREE from "three";

// A "paper doll" walker. Your character picture is cut into three pieces
// (body, left leg, right leg) that move separately, so he really walks.
// He always faces the camera and turns when you change direction.
//
// Usage: const walker = createWalker("/character/kenneth.png", 2.5);
//        rig.add(walker.group);
//        walker.update(t, dt, walking, side, camera, player);   // every frame

export function createWalker(url, height = 2.5) {
  const group = new THREE.Group(); // turns to face the camera
  const flip = new THREE.Group();  // mirrors left/right when you change direction
  group.add(flip);

  const parts = {};
  let ready = false;

  new THREE.TextureLoader().load(url, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const H = height;
    const W = height * (tex.image.width / tex.image.height);

    // Make one piece of the picture.
    // u0..u1 / v0..v1 = which part of the image (0-1, v measured from the feet up)
    // pivotU / pivotV = the joint it swings around (hip for legs)
    function piece({ u0, u1, v0, v1, pivotU, pivotV, z, order }) {
      const geo = new THREE.PlaneGeometry((u1 - u0) * W, (v1 - v0) * H);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
      }
      const mat = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = order;

      const px = (pivotU - 0.5) * W;
      const py = pivotV * H;
      mesh.position.set(((u0 + u1) / 2 - 0.5) * W - px, ((v0 + v1) / 2) * H - py, z);

      const pivot = new THREE.Group();
      pivot.position.set(px, py, 0);
      pivot.userData.baseY = py;
      pivot.add(mesh);
      flip.add(pivot);
      return pivot;
    }

    // These numbers match your standing picture (legs split at the gap between them).
    parts.legL = piece({ u0: 0, u1: 0.535, v0: 0, v1: 0.4, pivotU: 0.36, pivotV: 0.38, z: 0, order: 1 });
    parts.legR = piece({ u0: 0.535, u1: 1, v0: 0, v1: 0.4, pivotU: 0.69, pivotV: 0.38, z: 0, order: 1 });
    parts.body = piece({ u0: 0, u1: 1, v0: 0.32, v1: 1, pivotU: 0.5, pivotV: 0.32, z: 0.01, order: 2 });
    ready = true;
  });

  let blend = 0;  // 0 = standing, 1 = fully walking (smooth changes)
  let facing = 1; // 1 = normal, -1 = mirrored

  function update(t, dt, walking, side, camera, player) {
    if (!ready) return;

    // always face the camera
    group.rotation.y = Math.atan2(
      camera.position.x - player.position.x,
      camera.position.z - player.position.z
    );

    // turn to face the direction you walk (a quick squash-and-flip)
    if (walking && Math.abs(side) > 0.01) facing = side > 0 ? 1 : -1;
    flip.scale.x = THREE.MathUtils.lerp(flip.scale.x, facing, Math.min(1, dt * 18));

    blend += ((walking ? 1 : 0) - blend) * Math.min(1, dt * 10);

    const phase = t * 11;
    const swing = Math.sin(phase);

    // legs swing from the hips, and the lifted foot rises a little
    parts.legL.rotation.z = swing * 0.38 * blend;
    parts.legR.rotation.z = -swing * 0.38 * blend;
    parts.legL.position.y = parts.legL.userData.baseY + Math.max(0, swing) * 0.12 * blend;
    parts.legR.position.y = parts.legR.userData.baseY + Math.max(0, -swing) * 0.12 * blend;

    // body bounces and sways while walking, and breathes gently while standing
    parts.body.position.y =
      parts.body.userData.baseY + Math.abs(swing) * 0.07 * blend + Math.sin(t * 2.2) * 0.012 * (1 - blend);
    parts.body.rotation.z = swing * 0.05 * blend;
  }

  return { group, update };
}
