// Video & Photo: una fotocamera. L'obiettivo si estende e scatta il flash.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, box, cyl, puck, tube, ring, part, bake, canvasTex, COL, damp, clamp } from '../kit.js';

export function create() {
  const root = new THREE.Group();
  const skin = grain('#332b45', { rough: 0.75, shade: '#1a0b45' });
  const plate = grain(COL.yellow, { rough: 0.35, shade: '#d13a12' });
  const chrome = grain('#dcdce6', { rough: 0.22, metal: 0.8 });
  const dark = grain('#1c1728', { rough: 0.4 });
  const orange = grain(COL.orange, { rough: 0.35 });
  const face = [Math.PI / 2, 0, 0];

  // Corpo
  root.add(
    mesh(box(1.7, 0.66, 0.44, 0.1, 5), skin, [0, -0.08, 0]),
    mesh(box(1.7, 0.2, 0.44, 0.07, 5), plate, [0, 0.33, 0]),
    mesh(box(1.7, 0.1, 0.44, 0.045, 5), plate, [0, -0.44, 0]),
    mesh(box(0.72, 0.2, 0.4, 0.06, 5), plate, [0.02, 0.47, 0]),
    mesh(box(0.24, 0.6, 0.12, 0.055, 5), skin, [-0.68, -0.08, 0.24]),
  );
  for (let i = 0; i < 9; i++) root.add(mesh(box(0.2, 0.012, 0.02, 0.005), dark, [-0.68, -0.3 + i * 0.055, 0.302]));

  // Finestre frontali e flash
  root.add(mesh(box(0.2, 0.12, 0.03, 0.02), dark, [-0.2, 0.47, 0.2]), mesh(box(0.15, 0.08, 0.03, 0.01), grain('#7fa0ff', { rough: 0.08 }), [-0.2, 0.47, 0.206]));
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fdfbff', emissive: '#ffffff', emissiveIntensity: 0.15, roughness: 0.3 });
  root.add(mesh(box(0.3, 0.13, 0.03, 0.02), chrome, [0.19, 0.47, 0.2]));
  const lamp = mesh(box(0.26, 0.095, 0.03, 0.012), lampMat, [0.19, 0.47, 0.207]);
  root.add(lamp, mesh(cyl(0.028, 0.02), orange, [0.66, 0.33, 0.222], face));

  // Sopra: pulsante, ghiere, slitta
  const button = part(mesh(puck(0.055, 0.06, 0.015, 28), orange, [0, 0, 0]));
  button.position.set(-0.64, 0.47, 0.06);
  root.add(button, mesh(puck(0.095, 0.05, 0.015), chrome, [-0.64, 0.44, 0.06]));
  const dial = (x, r, h) => {
    root.add(mesh(puck(r, h, 0.015), chrome, [x, 0.43 + h / 2, 0]), mesh(cyl(r * 0.72, 0.01), dark, [x, 0.432 + h, 0]), mesh(box(0.012, 0.008, r * 0.5, 0.003), orange, [x, 0.439 + h, r * 0.35]));
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; root.add(mesh(box(0.012, h * 0.7, 0.012, 0.003), chrome, [x + Math.cos(a) * r, 0.43 + h / 2, Math.sin(a) * r], [0, -a, 0])); }
  };
  dial(0.52, 0.11, 0.1); dial(0.75, 0.07, 0.07);
  root.add(mesh(box(0.22, 0.02, 0.2, 0.006), chrome, [0.02, 0.578, -0.02]), mesh(box(0.14, 0.024, 0.21, 0.005), dark, [0.02, 0.58, -0.02]));

  // Attacchi e tracolla
  for (const s of [-1, 1]) root.add(mesh(ring(0.04, 0.012), chrome, [s * 0.88, 0.3, 0], [0, 0, 0]));
  const strap = new THREE.CatmullRomCurve3([[-0.9, 0.27, 0], [-1.06, -0.1, -0.12], [-0.92, -0.55, -0.05], [-0.4, -0.66, 0.12], [0.3, -0.62, -0.2], [0.9, -0.6, -0.08], [1.07, -0.15, -0.14], [0.9, 0.27, 0]].map((p) => new THREE.Vector3(...p)));
  const sh = new THREE.Shape(); sh.moveTo(-0.008, -0.045); sh.lineTo(0.008, -0.045); sh.lineTo(0.008, 0.045); sh.lineTo(-0.008, 0.045);
  root.add(mesh(new THREE.ExtrudeGeometry(sh, { steps: 120, extrudePath: strap, bevelEnabled: false }), grain(COL.violet, { rough: 0.7 })));

  // Obiettivo
  const lx = 0.1, ly = -0.06;
  root.add(mesh(puck(0.43, 0.08, 0.02), chrome, [lx, ly, 0.25], face));
  const barrel = (r, h, z, m, knurl) => {
    const p = part(mesh(puck(r, h, 0.02), m, [0, 0, z], face));
    if (knurl) for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2; p.add(mesh(box(0.026, 0.018, h * 0.62, 0.006), m, [Math.cos(a) * r, Math.sin(a) * r, z], [0, 0, a + Math.PI / 2])); }
    p.position.set(lx, ly, 0.28);
    root.add(p);
    return p;
  };
  const outer = barrel(0.385, 0.2, 0.08, dark, true);
  outer.add(mesh(ring(0.388, 0.009), orange, [0, 0, 0.188]));
  const innerB = barrel(0.34, 0.26, 0.12, skin, false);
  for (let i = 0; i < 12; i++) { const a = -0.9 + i * 0.16; innerB.add(mesh(box(i % 3 ? 0.006 : 0.01, 0.03, 0.006, 0.002), i % 3 ? chrome : orange, [Math.sin(a) * 0.342, Math.cos(a) * 0.342, 0.2], [Math.PI / 2 - 0.0, 0, -a])); }
  innerB.add(mesh(ring(0.305, 0.035), chrome, [0, 0, 0.25]), mesh(cyl(0.29, 0.01), dark, [0, 0, 0.247], face));
  innerB.add(mesh(ring(0.235, 0.012), dark, [0, 0, 0.262]));
  const coat = canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 8, 128, 128, 128);
    [[0, '#0b0620'], [0.24, '#120a33'], [0.3, '#4a22c9'], [0.46, '#2b55ff'], [0.6, '#7b3ff2'], [0.78, '#ff6b1a'], [0.9, '#4a1a70'], [1, '#160d2e']].forEach(([k, c]) => r.addColorStop(k, c));
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  const glass = new THREE.SphereGeometry(0.42, 40, 20, 0, Math.PI * 2, 0, 0.62);
  const gp = glass.attributes.position, uv = glass.attributes.uv;
  for (let i = 0; i < gp.count; i++) uv.setXY(i, 0.5 + gp.getX(i) / 0.5, 0.5 + gp.getZ(i) / 0.5);
  innerB.add(mesh(glass, new THREE.MeshStandardMaterial({ map: coat, roughness: 0.06, metalness: 0.15, envMapIntensity: 1.6 }), [0, 0, 0.256 - 0.342 + 0.0], face, [1, 0.98, 1]));
  const shine = mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), [-0.1, 0.11, 0.335], [0, 0, 0.7], [1.5, 0.8, 1]);
  shine.userData.noShadow = true;
  innerB.add(shine);

  bake(root);

  const burst = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTex(256, 256, (g) => {
      const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.14, 'rgba(255,246,205,.95)'); r.addColorStop(0.4, 'rgba(255,196,31,.35)'); r.addColorStop(1, 'rgba(255,107,26,0)');
      g.fillStyle = r; g.fillRect(0, 0, 256, 256);
      g.translate(128, 128); g.fillStyle = 'rgba(255,255,255,.95)';
      for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-5, 0); g.lineTo(0, i % 2 ? -80 : -124); g.lineTo(5, 0); g.fill(); }
    }), transparent: true, depthWrite: false, depthTest: false, opacity: 0,
  }));
  burst.position.set(0.19, 0.47, 0.3);
  root.add(burst);

  let zoom = 0, flash = 0, armed = true, held = 0;
  return {
    object: root,
    view: { x: 0.2, y: -0.46 },
    update(t, dt, h) {
      zoom = damp(zoom, h, 5, dt);
      outer.position.z = 0.28 + zoom * 0.07;
      innerB.position.z = 0.28 + zoom * 0.26;
      outer.rotation.z = -zoom * 0.9;
      held = h > 0.5 ? held + dt : 0;
      if (h < 0.2) armed = true;
      if (armed && held > 0.45) { armed = false; flash = 1; } // un solo scatto per ogni passaggio
      flash = Math.max(0, flash - dt * 2.4);
      const f = flash * flash;
      burst.material.opacity = clamp(f * 1.3);
      burst.scale.setScalar(0.7 + (1 - flash) * 1.5);
      lampMat.emissiveIntensity = 0.15 + f * 3;
      button.position.y = 0.47 - (held > 0.3 && held < 0.65 ? 0.025 : 0);
    },
  };
}
