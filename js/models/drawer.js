// Research: uno schedario. Il cassetto si apre e ne escono i documenti.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, box, tube, part, bake, canvasTex, COL, damp, ease, clamp, lerp } from '../kit.js';

const W = 1.2, H = 1.34, D = 1.0, T = 0.05;

// Una pagina: titolo, due colonne di testo e una figura diversa per ogni foglio.
const page = (k) => canvasTex(384, 512, (g, w, h) => {
  g.fillStyle = '#fffdf9'; g.fillRect(0, 0, w, h);
  const ink = '#2a2438', soft = '#b9b4c6', acc = [COL.orange, COL.violet, COL.blue, COL.yellow, COL.orange][k];
  g.fillStyle = ink; g.fillRect(48, 44, 250, 18); g.fillRect(48, 72, 170 + k * 18, 18);
  g.fillStyle = acc; g.fillRect(48, 104, 70, 8);
  g.fillStyle = soft;
  const line = (x, y, l) => g.fillRect(x, y, l, 6);
  for (let i = 0; i < 24; i++) { const y = 138 + i * 14.5; if (y < 300 || y > 424) line(48, y, i % 6 === 5 ? 80 : 134); if (i > 9) line(204, y, i % 5 === 4 ? 90 : 134); }
  g.save(); g.translate(204, 138);
  g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(0, 0, 134, 122); g.beginPath(); g.rect(0, 0, 134, 122); g.clip();
  g.strokeStyle = acc; g.fillStyle = acc; g.lineWidth = 6;
  if (k % 3 === 0) { g.beginPath(); for (let x = 0; x <= 134; x += 4) g.lineTo(x, 100 - 84 / (1 + Math.exp((x - 66) / 11))); g.stroke(); }
  else if (k % 3 === 1) for (let i = 0; i < 5; i++) g.fillRect(14 + i * 23, 110 - (24 + ((i * 37) % 70)), 15, 110);
  else for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 6 + i * 1.9; g.beginPath(); g.arc(67 + Math.cos(a) * r, 61 + Math.sin(a) * r * 0.8, 4, 0, 7); g.fill(); }
  g.restore();
});

// Foglio leggermente incurvato
function sheet(w, h, bend) {
  const g = new THREE.PlaneGeometry(w, h, 8, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, bend * ((p.getY(i) / h + 0.5) ** 2) + bend * 0.5 * ((p.getX(i) / w) ** 2));
  g.translate(0, h / 2, 0);
  g.computeVertexNormals();
  return g;
}

export function create() {
  const root = new THREE.Group();
  const blue = grain(COL.blue, { rough: 0.42, shade: '#2a0c8c' });
  const inner = grain('#1b2f9e', { rough: 0.7, shade: '#14084a' });
  const steel = grain(COL.steel, { rough: 0.25, metal: 0.75 });
  const dark = grain(COL.dark, { rough: 0.6 });
  const card = grain('#fffaf0', { rough: 0.8 });

  // Mobile cavo
  const y0 = -0.98;
  const shell = part(
    mesh(box(T, H, D, 0.02), blue, [-W / 2 + T / 2, y0 + H / 2, 0]),
    mesh(box(T, H, D, 0.02), blue, [W / 2 - T / 2, y0 + H / 2, 0]),
    mesh(box(W, T, D, 0.02), blue, [0, y0 + H - T / 2, 0]),
    mesh(box(W, T, D, 0.02), blue, [0, y0 + T / 2, 0]),
    mesh(box(W - T, 0.03, D - 0.04, 0.01), inner, [0, y0 + H / 2, 0]),
    mesh(box(W - T, H - T, T, 0.01), inner, [0, y0 + H / 2, -D / 2 + T / 2]),
  );
  for (const x of [-1, 1]) for (const z of [-1, 1]) shell.add(mesh(box(0.1, 0.07, 0.1, 0.02), dark, [x * (W / 2 - 0.09), y0 - 0.035, z * (D / 2 - 0.09)]));
  root.add(shell);

  const dh = H / 2 - 0.06, dw = W - 2 * T - 0.03, dd = D - 0.12;
  function makeDrawer(y) {
    const d = part();
    d.position.set(0, y, 0);
    d.add(
      mesh(box(dw, dh, 0.06, 0.025), blue, [0, 0, D / 2]),
      mesh(box(0.025, dh * 0.78, dd, 0.01), inner, [-dw / 2 + 0.03, -0.04, D / 2 - dd / 2]),
      mesh(box(0.025, dh * 0.78, dd, 0.01), inner, [dw / 2 - 0.03, -0.04, D / 2 - dd / 2]),
      mesh(box(dw - 0.05, 0.025, dd, 0.01), inner, [0, -dh / 2 + 0.05, D / 2 - dd / 2]),
      mesh(box(dw - 0.05, dh * 0.6, 0.025, 0.01), inner, [0, -0.1, D / 2 - dd]),
      mesh(tube([[-0.15, -0.14, D / 2 + 0.02], [-0.14, -0.14, D / 2 + 0.1], [0, -0.14, D / 2 + 0.115], [0.14, -0.14, D / 2 + 0.1], [0.15, -0.14, D / 2 + 0.02]], 0.022, 30, 12), steel),
      mesh(box(0.36, 0.16, 0.02, 0.01), steel, [0, 0.07, D / 2 + 0.032]),
      mesh(box(0.31, 0.115, 0.02, 0.005), card, [0, 0.07, D / 2 + 0.036]),
      mesh(box(0.2, 0.018, 0.02, 0.004), dark, [-0.03, 0.085, D / 2 + 0.039]),
      mesh(box(0.13, 0.014, 0.02, 0.004), dark, [-0.065, 0.052, D / 2 + 0.039]),
    );
    root.add(d);
    return d;
  }
  makeDrawer(y0 + H * 0.25 + 0.005);
  const top = makeDrawer(y0 + H * 0.75 - 0.01);

  // Cartelline con linguetta
  [COL.yellow, COL.orange, COL.violet, COL.yellow].forEach((c, i) => {
    const m = grain(c, { rough: 0.7 }), z = D / 2 - 0.2 - i * 0.16;
    top.add(mesh(box(dw - 0.1, 0.4, 0.014, 0.006), m, [0, -0.03, z], [-0.08, 0, 0]), mesh(box(0.2, 0.08, 0.014, 0.006), m, [-0.33 + i * 0.22, 0.19, z - 0.018], [-0.08, 0, 0]));
  });

  // Documenti: [x, y, z, rotX, rotY, rotZ] quando sono fuori
  const out = [
    [-0.5, 0.62, 0.34, -0.1, 0.25, 0.3], [0.03, 0.86, 0.2, -0.12, 0.0, -0.05], [0.55, 0.58, 0.36, -0.1, -0.25, -0.33],
    [-0.27, 0.38, 0.56, -0.22, 0.12, 0.14], [0.3, 0.34, 0.6, -0.22, -0.1, -0.15],
  ];
  const docs = out.map((o, i) => {
    const p = part(mesh(sheet(0.46, 0.61, 0.06), grain('#ffffff', { map: page(i), rough: 0.85, side: THREE.DoubleSide, shade: '#5a48c8' })));
    top.add(p);
    return { p, o, z: D / 2 - 0.26 - i * 0.13, x: (i - 2) * 0.09 };
  });

  bake(root);
  let open = 0;

  return {
    object: root,
    view: { x: 0.34, y: -0.52 },
    update(t, dt, h) {
      open = damp(open, h > 0.5 ? 1 : 0, h > 0.5 ? 3.2 : 4.2, dt);
      top.position.z = 0.1 + 0.02 * Math.sin(t * 0.9) + 0.56 * ease(open * 1.5);
      docs.forEach(({ p, o, z, x }, i) => {
        const k = ease((open - 0.22 - i * 0.07) / 0.5);
        const arc = Math.sin(Math.PI * k) * 0.12, f = k * 0.025 * Math.sin(t * 1.5 + i * 1.9);
        p.position.set(lerp(x, o[0], k), lerp(-0.3, o[1] - 0.3, k) + arc + f, lerp(z, o[2] - 0.35, k));
        p.rotation.set(lerp(-0.08, o[3], k), o[4] * k + f, o[5] * k + f * 1.4);
        p.scale.setScalar(lerp(0.98, 1.04, clamp(k)));
      });
    },
  };
}
