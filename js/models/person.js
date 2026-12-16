// L'omino al centro. I piedi sono a y = 0, l'altezza è circa 2.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, box, ball, capsule, ring, tube, puck, part, bake, COL, damp } from '../kit.js';

export function create(look) {
  const root = new THREE.Group();
  const skin = grain(look.skin, { rough: 0.6, shade: '#e0604f', amount: 0.3 });
  const hair = grain(look.hair, { rough: 0.75, shade: '#1d0b3a' });
  const hoodie = grain(look.hoodie, { rough: 0.8, shade: '#2c0d8a' });
  const trousers = grain(look.trousers, { rough: 0.8, shade: '#0d0626' });
  const shoes = grain(look.shoes, { rough: 0.5, shade: '#a3123f' });
  const white = grain('#ffffff', { rough: 0.6 });
  const ink = grain(COL.ink, { rough: 0.3 });

  // Gambe e scarpe
  for (const s of [-1, 1]) {
    root.add(mesh(capsule(0.1, 0.46), trousers, [s * 0.125, 0.4, 0], [0, 0, s * 0.035]));
    root.add(mesh(box(0.19, 0.13, 0.33, 0.06, 5), shoes, [s * 0.145, 0.095, 0.05], [0, s * 0.18, 0]), mesh(box(0.2, 0.045, 0.35, 0.02, 4), white, [s * 0.145, 0.025, 0.05], [0, s * 0.18, 0]));
  }

  // Busto
  const torso = part();
  torso.position.y = 0.66;
  torso.add(
    mesh(new THREE.LatheGeometry([[0.001, -0.02], [0.2, -0.02], [0.245, 0.03], [0.265, 0.16], [0.262, 0.32], [0.235, 0.46], [0.165, 0.555], [0.09, 0.6], [0.001, 0.61]].map((p) => new THREE.Vector2(...p)), 40), hoodie, [0, 0, 0], [0, 0, 0], [1.06, 1, 0.8]),
    mesh(ring(0.228, 0.028), hoodie, [0, 0.0, 0], [Math.PI / 2, 0, 0], [1.06, 0.8, 1]),
    mesh(ring(0.135, 0.062), hoodie, [0, 0.57, -0.035], [Math.PI / 2 - 0.28, 0, 0], [1.15, 1, 1]),
    mesh(box(0.29, 0.14, 0.06, 0.028, 4), hoodie, [0, 0.13, 0.195], [-0.04, 0, 0]),
    mesh(tube([[-0.05, 0.53, 0.14], [-0.055, 0.45, 0.185], [-0.05, 0.36, 0.212]], 0.0085, 12, 6), white),
    mesh(tube([[0.05, 0.53, 0.14], [0.06, 0.46, 0.185], [0.055, 0.39, 0.21]], 0.0085, 12, 6), white),
    mesh(puck(0.075, 0.12, 0.02), skin, [0, 0.63, 0]),
  );
  root.add(torso);

  // Braccia: spalla > gomito > mano
  const makeArm = (s) => {
    const sh = part(mesh(capsule(0.078, 0.2), hoodie, [0, -0.13, 0]));
    const el = part(mesh(capsule(0.07, 0.17), hoodie, [0, -0.11, 0]), mesh(ring(0.056, 0.022), hoodie, [0, -0.22, 0], [Math.PI / 2, 0, 0]), mesh(ball(0.072), skin, [0, -0.285, 0], [0, 0, 0], [0.95, 1.1, 0.8]), mesh(capsule(0.021, 0.05), skin, [-s * 0.062, -0.27, 0.02], [0, 0, -s * 0.5]));
    el.position.y = -0.27;
    sh.add(el);
    sh.position.set(s * 0.265, 0.47, 0);
    torso.add(sh);
    return { sh, el };
  };
  const L = makeArm(-1), R = makeArm(1);

  // Testa
  const head = part();
  head.position.y = 0.67;
  head.add(
    mesh(ball(0.275, 40), skin, [0, 0.26, 0], [0, 0, 0], [1, 1.07, 0.97]),
    mesh(ball(0.06), skin, [-0.272, 0.24, 0], [0, 0, 0], [0.6, 1, 0.8]), mesh(ball(0.06), skin, [0.272, 0.24, 0], [0, 0, 0], [0.6, 1, 0.8]),
    mesh(ball(0.034), skin, [0, 0.215, 0.268]),
    mesh(ring(0.075, 0.0115, Math.PI * 0.72, 24), ink, [0, 0.185, 0.246], [0.22, 0, Math.PI + Math.PI * 0.14]),
    mesh(capsule(0.0125, 0.05), hair, [-0.1, 0.365, 0.243], [0, 0, Math.PI / 2 + 0.12]), mesh(capsule(0.0125, 0.05), hair, [0.1, 0.365, 0.243], [0, 0, Math.PI / 2 - 0.12]),
  );
  // Capelli mossi: calotta più ciuffi
  head.add(mesh(new THREE.SphereGeometry(0.3, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.285, -0.025], [-0.42, 0, 0], [1.01, 1.04, 1.0]));
  [[-0.2, 0.44, 0.15, 0.09], [-0.11, 0.49, 0.2, 0.1], [0.0, 0.505, 0.21, 0.095], [0.11, 0.49, 0.195, 0.1], [0.2, 0.43, 0.14, 0.088], [-0.06, 0.575, 0.08, 0.115], [0.09, 0.575, 0.06, 0.115], [0, 0.59, -0.08, 0.12],
    [-0.255, 0.36, 0.02, 0.075], [0.255, 0.36, 0.02, 0.075], [-0.2, 0.52, 0.0, 0.1], [0.2, 0.52, 0.0, 0.1], [-0.19, 0.2, -0.17, 0.1], [0.19, 0.2, -0.17, 0.1], [0, 0.17, -0.23, 0.11], [-0.15, 0.47, -0.16, 0.12], [0.15, 0.47, -0.16, 0.12]]
    .forEach(([x, y, z, r], i) => head.add(mesh(ball(r, 18), hair, [x, y, z], [0, i, i * 0.7], [1.1, 0.9, 1])));
  const eyes = [-1, 1].map((s) => { const e = part(mesh(ball(0.031, 20), ink, [0, 0, 0], [0, 0, 0], [0.9, 1.25, 0.5]), mesh(ball(0.009, 10), white, [0.008, 0.014, 0.014])); e.position.set(s * 0.1, 0.285, 0.247); e.rotation.y = s * 0.3; head.add(e); return e; });
  torso.add(head);

  bake(root);

  let lx = 0, ly = 0, w = 0;
  return {
    object: root,
    view: { x: 0.05, y: 0 },
    // pointer: posizione del puntatore rispetto all'omino, da -1 a 1
    update(t, dt, h, pointer = { x: 0, y: 0 }) {
      lx = damp(lx, pointer.x, 5, dt); ly = damp(ly, pointer.y, 5, dt);
      w = damp(w, h, 6, dt);
      const br = Math.sin(t * 1.8);
      torso.scale.set(1 + 0.006 * br, 1 + 0.012 * br, 1 + 0.012 * br);
      torso.rotation.z = 0.02 * Math.sin(t * 0.9) - 0.05 * w;
      head.rotation.set(-ly * 0.3, lx * 0.6, 0.03 * Math.sin(t * 0.7) + 0.09 * w);
      L.sh.rotation.set(0.05 * Math.sin(t * 0.9), 0, -0.16 - 0.02 * br);
      L.el.rotation.set(-0.15, 0, 0.1);
      // Il braccio destro sale e saluta
      R.sh.rotation.set(0, 0, 0.16 + 0.02 * br + w * 2.05);
      R.el.rotation.set(-0.15 * (1 - w), 0, -0.1 * (1 - w) + w * (0.62 + 0.42 * Math.sin(t * 9)));
      const blink = t % 3.7 < 0.13 || (t + 1.1) % 8.3 < 0.12 ? 0.1 : 1;
      eyes.forEach((e) => { e.scale.y = damp(e.scale.y, blink, 40, dt); });
    },
  };
}
