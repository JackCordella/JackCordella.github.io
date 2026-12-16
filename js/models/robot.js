// Robotics & Electronics: un manipolatore che inserisce un chip su una scheda ESP32.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, box, cyl, puck, tube, part, bake, canvasTex, COL, damp, ease, clamp } from '../kit.js';

const L1 = 0.82, L2 = 0.72, TOOL = 0.36;

export function create() {
  const root = new THREE.Group();
  const orange = grain(COL.orange, { rough: 0.38, shade: '#a3123f' });
  const dark = grain(COL.dark, { rough: 0.5, shade: '#150b33' });
  const steel = grain(COL.steel, { rough: 0.28, metal: 0.75 });
  const white = grain(COL.bone, { rough: 0.5 });

  // --- Braccio ---
  const arm = part();
  arm.position.set(-0.62, -0.78, -0.12);
  arm.add(mesh(puck(0.36, 0.1, 0.03), dark, [0, 0.05, 0]), mesh(puck(0.27, 0.12, 0.03), white, [0, 0.15, 0]));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; arm.add(mesh(cyl(0.025, 0.03, 0.025, 6), steel, [Math.cos(a) * 0.31, 0.11, Math.sin(a) * 0.31])); }

  const yaw = part();
  yaw.position.y = 0.21;
  yaw.add(mesh(puck(0.235, 0.16, 0.04), orange, [0, 0.08, 0]), mesh(box(0.1, 0.34, 0.3, 0.05), orange, [0, 0.26, 0.15]), mesh(box(0.1, 0.34, 0.3, 0.05), orange, [0, 0.26, -0.15], [0, 0, 0], [1, 1, 0.45]));
  arm.add(yaw);

  const joint = (g, r, w) => g.add(
    mesh(puck(r, w, 0.03), dark, [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(puck(r * 0.62, w + 0.05, 0.02), steel, [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(puck(r * 0.3, w + 0.08, 0.02), orange, [0, 0, 0], [Math.PI / 2, 0, 0]),
  );

  const shoulder = part();
  shoulder.position.y = 0.34;
  joint(shoulder, 0.17, 0.3);
  shoulder.add(mesh(box(0.2, L1, 0.17, 0.08, 4), orange, [0, L1 / 2, 0]), mesh(box(0.12, L1 * 0.5, 0.19, 0.04), white, [0, L1 * 0.5, 0]));
  shoulder.add(mesh(tube([[-0.1, 0.1, 0.06], [-0.2, 0.3, 0.08], [-0.17, 0.6, 0.08], [-0.06, L1, 0.1]], 0.02, 30, 8), dark));
  yaw.add(shoulder);

  const elbow = part();
  elbow.position.y = L1;
  joint(elbow, 0.145, 0.26);
  elbow.add(mesh(box(0.16, L2 * 0.95, 0.14, 0.065, 4), orange, [0, L2 * 0.5, 0]), mesh(puck(0.085, 0.14, 0.02), dark, [0, L2 * 0.84, 0]));
  shoulder.add(elbow);

  const wrist = part();
  wrist.position.y = L2;
  joint(wrist, 0.1, 0.19);
  wrist.add(mesh(puck(0.07, 0.12, 0.02), steel, [0, 0.12, 0]), mesh(box(0.26, 0.07, 0.12, 0.025), dark, [0, 0.2, 0]));
  elbow.add(wrist);

  const fingers = [-1, 1].map((s) => {
    const f = part(mesh(box(0.045, 0.17, 0.08, 0.015), steel, [0, 0.09, 0]), mesh(box(0.05, 0.06, 0.085, 0.015), orange, [-s * 0.008, 0.155, 0]));
    f.position.set(s * 0.08, 0.22, 0);
    wrist.add(f);
    return f;
  });
  root.add(arm);

  // --- Scheda ESP32 ---
  const board = part();
  board.position.set(0.54, -0.58, 0.36);
  board.rotation.set(0.12, 0.16, 0);
  board.scale.setScalar(1.12);
  const pcb = grain('#1d1840', { rough: 0.45, shade: '#0c0626' });
  const gold = grain(COL.gold, { rough: 0.3, metal: 0.7 });
  const black = grain('#17141f', { rough: 0.6 });
  board.add(mesh(box(1.24, 0.045, 0.66, 0.02), pcb));
  // Schermo metallico con la scritta incisa
  const label = canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#d6d6df'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a9a9b8'; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44);
    g.fillStyle = '#3a3548'; g.textAlign = 'center'; g.font = '800 92px "Mona Sans", Arial, sans-serif'; g.fillText('ESP32', w / 2, 178);
    g.font = '600 38px "Mona Sans", Arial, sans-serif'; g.fillText('Wi-Fi + Bluetooth', w / 2, 242);
    for (let i = 0; i < 18; i++) g.fillRect(150 + i * 12, 278, i % 3 ? 4 : 8, 46);
  });
  board.add(mesh(box(0.42, 0.06, 0.36, 0.015), steel, [0.28, 0.05, 0]));
  board.add(mesh(new THREE.PlaneGeometry(0.4, 0.34), grain('#ffffff', { map: label, rough: 0.35, metal: 0.35 }), [0.28, 0.0815, 0], [-Math.PI / 2, 0, 0]));
  // Antenna a serpentina
  board.add(mesh(box(0.1, 0.012, 0.36, 0.004), black, [0.555, 0.027, 0]));
  for (let i = 0; i < 6; i++) board.add(mesh(box(0.075, 0.01, 0.013, 0.003), gold, [0.555, 0.037, -0.14 + i * 0.055]));
  for (let i = 0; i < 5; i++) board.add(mesh(box(0.013, 0.01, 0.055, 0.003), gold, [0.555 + (i % 2 ? -0.032 : 0.032), 0.037, -0.1125 + i * 0.055]));
  // Pin: sotto la scheda, con le saldature dorate visibili sopra
  for (const z of [-0.285, 0.285]) {
    board.add(mesh(box(1.1, 0.06, 0.06, 0.01), black, [-0.02, -0.05, z]));
    for (let i = 0; i < 15; i++) board.add(mesh(box(0.018, 0.13, 0.018, 0.004), gold, [-0.53 + i * 0.073, -0.12, z]), mesh(puck(0.024, 0.012, 0.005, 16), gold, [-0.53 + i * 0.073, 0.026, z]));
  }
  // USB, pulsanti, componenti, piste
  board.add(mesh(box(0.15, 0.065, 0.19, 0.03), steel, [-0.58, 0.05, 0]), mesh(box(0.02, 0.035, 0.13, 0.015), black, [-0.656, 0.05, 0]));
  for (const z of [-0.17, 0.17]) board.add(mesh(box(0.08, 0.04, 0.08, 0.01), steel, [-0.45, 0.04, z]), mesh(puck(0.024, 0.03, 0.008, 20), black, [-0.45, 0.068, z]));
  [[0.02, -0.19], [0.02, 0.2], [-0.33, -0.2], [-0.3, 0.2], [-0.36, 0.03]].forEach(([x, z], i) => board.add(mesh(box(0.05, 0.025, 0.03, 0.006), i % 2 ? gold : white, [x, 0.035, z])));
  for (let i = 0; i < 7; i++) board.add(mesh(box(0.2, 0.004, 0.006, 0.002), gold, [-0.02, 0.0245, -0.09 + i * 0.03]));
  // Zoccolo per il chip
  board.add(mesh(box(0.22, 0.02, 0.22, 0.008), gold, [-0.17, 0.03, 0]), mesh(box(0.18, 0.024, 0.18, 0.008), black, [-0.17, 0.032, 0]));
  const ledMat = new THREE.MeshBasicMaterial({ color: '#3b2f55' });
  const led = mesh(box(0.045, 0.03, 0.045, 0.01), ledMat, [-0.34, 0.04, -0.1]);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,196,31,1)'); r.addColorStop(0.3, 'rgba(255,160,20,.45)'); r.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }),
    transparent: true, depthWrite: false, opacity: 0,
  }));
  halo.position.copy(led.position).y += 0.04;
  halo.scale.setScalar(0.42);
  board.add(led, halo);
  root.add(board);

  // Il chip tenuto dalla pinza
  const chip = part(mesh(box(0.15, 0.045, 0.15, 0.01), black), mesh(box(0.1, 0.006, 0.1, 0.003), grain(COL.violet, { rough: 0.3 }), [0, 0.024, 0]));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) chip.add(mesh(box(0.012, 0.03, 0.02, 0.003), gold, [-0.056 + i * 0.028, -0.022, s * 0.08]));
  root.add(chip);

  bake(root);
  root.updateMatrixWorld(true);

  // Posizione dello zoccolo rispetto alla base del braccio
  const socket = new THREE.Vector3(-0.17, 0.065, 0).multiplyScalar(1.12).applyEuler(board.rotation).add(board.position);
  const base = new THREE.Vector3(arm.position.x, arm.position.y + yaw.position.y + shoulder.position.y, arm.position.z);
  const target = new THREE.Vector3();
  let down = 0, held = 0;

  // Cinematica inversa: la pinza punta sempre verso il basso
  function reach(p) {
    const dx = p.x - base.x, dz = p.z - base.z;
    yaw.rotation.y = -Math.atan2(dz, dx);
    const r = Math.hypot(dx, dz), y = p.y + TOOL - base.y;
    const d = Math.min(Math.hypot(r, y), L1 + L2 - 0.001);
    const a = Math.atan2(y, r) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const b = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    shoulder.rotation.z = a - Math.PI / 2;
    elbow.rotation.z = -b;
    wrist.rotation.z = -Math.PI - (shoulder.rotation.z + elbow.rotation.z);
  }

  return {
    object: root,
    view: { x: 0.52, y: -0.26 },
    update(t, dt, h) {
      // Se il puntatore resta sopra, il chip viene tolto e rimesso a ciclo
      held = h > 0.5 ? held + dt : 0;
      down = damp(down, h > 0.5 && held % 6 < 3.8 ? 1 : 0, 3.4, dt);
      const k = ease(down), idle = 1 - k;
      target.set(
        socket.x + idle * (-0.02 + 0.16 * Math.sin(t * 0.7)),
        socket.y + idle * (0.52 + 0.07 * Math.sin(t * 1.1)),
        socket.z + idle * (-0.12 + 0.2 * Math.cos(t * 0.55)),
      );
      reach(target);
      fingers.forEach((f, i) => { f.position.x = (i ? 1 : -1) * 0.1; });
      chip.position.copy(target);
      chip.rotation.set(board.rotation.x * k, yaw.rotation.y * idle + board.rotation.y * k, 0);
      const on = clamp((down - 0.93) / 0.05);
      ledMat.color.set('#3b2f55').lerp(new THREE.Color('#ffd34d'), on);
      halo.material.opacity = on * (0.75 + 0.25 * Math.sin(t * 9));
    },
  };
}
