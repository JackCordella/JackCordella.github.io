// Music: una chitarra elettrica con un paio di cuffie davanti.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, box, cyl, ball, puck, tube, ring, extrude, part, bake, COL } from '../kit.js';

const spline = (pts) => { const s = new THREE.Shape(); s.setFromPoints(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.5).getPoints(140).map((p) => new THREE.Vector2(p.x, p.y))); return s; };

const BODY = [[-0.1, 0.4], [-0.2, 0.48], [-0.3, 0.64], [-0.4, 0.67], [-0.45, 0.55], [-0.41, 0.36], [-0.355, 0.17], [-0.38, 0.0], [-0.47, -0.18], [-0.53, -0.4], [-0.44, -0.62], [-0.2, -0.74], [0.1, -0.76], [0.38, -0.68], [0.53, -0.48], [0.52, -0.24], [0.42, -0.04], [0.37, 0.12], [0.4, 0.3], [0.43, 0.44], [0.37, 0.53], [0.26, 0.5], [0.17, 0.4], [0.1, 0.34]];
const GUARD = [[-0.08, 0.33], [-0.2, 0.4], [-0.31, 0.5], [-0.35, 0.42], [-0.28, 0.2], [-0.2, 0.02], [-0.12, -0.12], [0.06, -0.2], [0.2, -0.42], [0.36, -0.5], [0.42, -0.4], [0.34, -0.2], [0.28, 0.0], [0.27, 0.2], [0.31, 0.36], [0.2, 0.34], [0.1, 0.28]];
const HEAD = [[-0.07, 0], [-0.1, 0.07], [-0.12, 0.2], [-0.11, 0.36], [-0.05, 0.46], [0.05, 0.47], [0.11, 0.41], [0.085, 0.3], [0.08, 0.16], [0.07, 0]];

export function create() {
  const root = new THREE.Group();
  const g = part();
  const paint = grain(COL.orange, { rough: 0.22, shade: '#a3104a' });
  const guardM = grain(COL.bone, { rough: 0.35 });
  const maple = grain('#e9b779', { rough: 0.5, shade: '#8a3512' });
  const rose = grain('#4a2631', { rough: 0.6, shade: '#1c0a2a' });
  const chrome = grain('#d8d8e2', { rough: 0.2, metal: 0.85 });
  const dark = grain('#1d1828', { rough: 0.45 });
  const pearl = grain('#ffffff', { rough: 0.3 });

  g.add(mesh(extrude(spline(BODY), 0.1, 0.045, 4), paint));
  g.add(mesh(extrude(spline(GUARD), 0.012, 0.005, 4), guardM, [0, 0, 0.101]));

  // Manico, tastiera, tasti, segnatasti
  const n0 = 0.16, n1 = 1.42, len = n1 - n0, mid = (n0 + n1) / 2;
  g.add(mesh(box(0.135, len, 0.07, 0.03), maple, [0, mid, 0.1]), mesh(box(0.128, len, 0.022, 0.008), rose, [0, mid, 0.142]));
  const scale = n1 - -0.36, fretY = (i) => n1 - scale * (1 - 2 ** (-i / 12));
  for (let i = 1; i <= 20; i++) if (fretY(i) > n0) g.add(mesh(box(0.126, 0.007, 0.01, 0.003), chrome, [0, fretY(i), 0.155]));
  [3, 5, 7, 9, 12, 15, 17].forEach((i) => { const y = (fretY(i) + fretY(i - 1)) / 2; for (const x of i === 12 ? [-0.03, 0.03] : [0]) g.add(mesh(cyl(0.013, 0.004, 0.013, 16), pearl, [x, y, 0.1535], [Math.PI / 2, 0, 0])); });
  g.add(mesh(box(0.13, 0.018, 0.035, 0.006), pearl, [0, n1, 0.15]));

  // Paletta e meccaniche
  const head = new THREE.Group();
  head.position.set(0, n1, 0.1); head.rotation.x = -0.14;
  head.add(mesh(extrude(spline(HEAD), 0.045, 0.012, 4), maple));
  for (let i = 0; i < 6; i++) {
    const y = 0.09 + i * 0.056;
    head.add(mesh(cyl(0.012, 0.06, 0.012, 14), chrome, [-0.045 - i * 0.003, y, 0.045], [Math.PI / 2, 0, 0]), mesh(cyl(0.008, 0.08, 0.008, 10), chrome, [-0.14, y, 0], [0, 0, Math.PI / 2]), mesh(box(0.05, 0.032, 0.022, 0.01), chrome, [-0.19, y, 0]));
  }
  g.add(head);

  // Pickup, ponte, manopole, jack, leva
  [0.06, -0.1, -0.25].forEach((y, i) => {
    g.add(mesh(box(0.25, 0.075, 0.035, 0.03), i === 2 ? dark : pearl, [0, y, 0.12], [0, 0, i === 2 ? 0.14 : 0]));
    for (let k = 0; k < 6; k++) g.add(mesh(cyl(0.009, 0.01, 0.009, 10), chrome, [-0.085 + k * 0.034, y + (i === 2 ? (k - 2.5) * 0.005 : 0), 0.14], [Math.PI / 2, 0, 0]));
  });
  g.add(mesh(box(0.25, 0.12, 0.03, 0.012), chrome, [0, -0.4, 0.115]));
  for (let k = 0; k < 6; k++) g.add(mesh(box(0.026, 0.07, 0.025, 0.006), chrome, [-0.085 + k * 0.034, -0.385, 0.138]));
  [[0.24, -0.3], [0.31, -0.4], [0.38, -0.5]].forEach(([x, y], i) => g.add(mesh(puck(0.037, 0.04, 0.01, 24), i ? pearl : dark, [x, y, 0.13], [Math.PI / 2, 0, 0])));
  g.add(mesh(tube([[0.11, -0.4, 0.13], [0.16, -0.38, 0.19], [0.2, -0.24, 0.21], [0.22, -0.06, 0.2]], 0.009, 24, 8), chrome), mesh(ball(0.018, 14), pearl, [0.22, -0.05, 0.2]));
  g.add(mesh(cyl(0.016, 0.06, 0.02, 12), chrome, [0.0, -0.82, 0]));

  // Corde: linee che vibrano
  const strings = [];
  const sm = new THREE.LineBasicMaterial({ color: '#f4f2fa' }), sd = new THREE.LineBasicMaterial({ color: '#8c8799' });
  const SEG = 28, sy0 = -0.37, sy1 = n1 + 0.01;
  for (let k = 0; k < 6; k++) for (const [m, dz] of [[sm, 0], [sd, -0.003]]) {
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3));
    const l = new THREE.Line(geo, m);
    l.frustumCulled = false;
    strings.push({ l, k, dz });
    g.add(l);
  }
  const pluck = (t, amp) => strings.forEach(({ l, k, dz }) => {
    const p = l.geometry.attributes.position;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, x = -0.085 + k * 0.034, x1 = -0.05 + k * 0.02;
      p.setXYZ(i, x + (x1 - x) * u + amp * Math.sin(Math.PI * u) * Math.sin(t * (46 + k * 7) + k * 2) + (dz ? 0.004 : 0), sy0 + (sy1 - sy0) * u, 0.168 + dz);
    }
    p.needsUpdate = true;
  });
  pluck(0, 0);

  g.position.set(-0.3, -0.36, -0.1);
  g.rotation.set(0, 0, -0.5);
  root.add(g);

  // --- Cuffie ---
  const hp = part();
  const band = grain(COL.violet, { rough: 0.35 });
  const pad = grain(COL.dark, { rough: 0.8, shade: '#150b33' });
  const R = 0.36, a0 = -0.12;
  const arcPts = (r, from, to, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r * 1.06, 0]; });
  for (const z of [-0.045, 0, 0.045]) hp.add(mesh(tube(arcPts(R, 0.2, Math.PI - 0.2).map(([x, y]) => [x, y, z]), 0.032, 50, 12), band));
  hp.add(mesh(tube(arcPts(R - 0.045, 0.75, Math.PI - 0.75), 0.04, 40, 12), pad, [0, 0, 0], [0, 0, 0], [1, 1, 1.5]));
  const cups = [-1, 1].map((s) => {
    const c = part(
      mesh(puck(0.2, 0.11, 0.04), band, [s * 0.04, 0, 0], [0, 0, Math.PI / 2]),
      mesh(puck(0.13, 0.13, 0.02), grain(COL.yellow, { rough: 0.35 }), [s * 0.045, 0, 0], [0, 0, Math.PI / 2]),
      mesh(puck(0.075, 0.145, 0.015), pad, [s * 0.05, 0, 0], [0, 0, Math.PI / 2]),
      mesh(ring(0.135, 0.055), pad, [-s * 0.045, 0, 0], [0, Math.PI / 2, 0]),
      mesh(cyl(0.12, 0.03), pad, [-s * 0.02, 0, 0], [0, 0, Math.PI / 2]),
    );
    c.position.set(s * (R + 0.0), a0 - 0.04, 0);
    c.rotation.z = s * 0.08;
    hp.add(c, mesh(box(0.07, 0.07, 0.17, 0.03), band, [s * (R - 0.004), 0.06, 0], [0, 0, s * 0.1]), mesh(box(0.026, 0.2, 0.07, 0.012), chrome, [s * (R + 0.003), -0.02, 0], [0, 0, s * 0.03]));
    return c;
  });
  hp.position.set(0.52, -0.58, 0.44);
  hp.rotation.set(-0.12, -0.5, 0.1);
  root.add(hp);

  bake(root);

  return {
    object: root,
    view: { x: 0.06, y: -0.3 },
    update(t, dt, h) {
      pluck(t, 0.011 * h * (0.6 + 0.4 * Math.sin(t * 3.1)));
      g.rotation.z = -0.5 + 0.015 * Math.sin(t * 1.1);
      const beat = Math.abs(Math.sin(t * 4.2));
      hp.position.y = -0.58 + 0.015 * Math.sin(t * 1.3) + 0.09 * h * beat;
      hp.rotation.z = 0.1 + 0.07 * h * Math.sin(t * 4.2);
      cups.forEach((c) => c.scale.setScalar(1 + 0.05 * h * (1 - beat)));
    },
  };
}
