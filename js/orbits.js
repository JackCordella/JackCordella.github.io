// I progetti di una categoria come pianeti su orbite irregolari.
import * as THREE from '../vendor/three.min.js';
import { grain, mesh, ball, COL, damp, ease } from './kit.js';

const noise = new THREE.ImprovedNoise();
const PAIRS = [[COL.violet, COL.orange], [COL.orange, COL.yellow], [COL.blue, COL.violet], [COL.yellow, COL.orange], [COL.violet, COL.blue], [COL.orange, COL.violet]];
const LINE = 140;

// Sfera irregolare sfumata tra due colori
function planet(i, r) {
  let g = new THREE.IcosahedronGeometry(1, 14);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = THREE.mergeVertices(g, 1e-4);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), c = new THREE.Color();
  const [a, b] = PAIRS[i % PAIRS.length].map((k) => new THREE.Color(k));
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k);
    const n = noise.noise(v.x * 1.4 + i * 7, v.y * 1.4, v.z * 1.4 + i * 3);
    const band = i % 3 === 1 ? 0.28 * Math.sin(v.y * 11 + n * 5) : 0;
    c.copy(a).lerp(b, ease(0.5 + v.y * 0.6 + n * 0.5 + band)).toArray(col, k * 3);
    v.multiplyScalar(r * (1 + 0.2 * n));
    p.setXYZ(k, v.x, v.y, v.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const root = new THREE.Group(), body = mesh(g, grain('#ffffff', { vertexColors: true, rough: 0.5 }));
  root.add(body);
  if (i % 3 === 2) root.add(mesh(new THREE.TorusGeometry(r * 1.62, r * 0.1, 10, 72), grain(PAIRS[(i + 1) % PAIRS.length][0], { rough: 0.5 }), [0, 0, 0], [Math.PI / 2 - 0.35, 0.3, 0], [1, 1, 0.35]));
  let moon = null;
  if (i % 3 === 0) { moon = mesh(ball(r * 0.24, 16), grain(PAIRS[(i + 2) % PAIRS.length][1], { rough: 0.5 })); root.add(moon); }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  return { root, body, moon, r };
}

export function createSystem(projects) {
  const group = new THREE.Group();
  group.visible = false;
  const n = projects.length;
  const sizes = [0.36, 0.28, 0.33, 0.3, 0.38, 0.27];
  const planets = projects.map((project, i) => {
    const pl = planet(i, sizes[i % sizes.length]);
    const lineMat = new THREE.LineBasicMaterial({ color: COL.ink, transparent: true, opacity: 0, depthWrite: false });
    const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINE * 3), 3)), lineMat);
    line.frustumCulled = false;
    group.add(line, pl.root);
    return {
      ...pl, project, line, hover: 0, pos: new THREE.Vector3(),
      // Ogni orbita ha raggio, inclinazione e irregolarità proprie
      size: 0.86 + 0.3 * ((i * 0.618) % 1), roll: (i % 2 ? -1 : 1) * (0.05 + 0.05 * (i % 3)),
      e1: 0.05 + 0.02 * (i % 3), e2: 0.06 + 0.02 * ((i + 1) % 3), f1: i * 1.9, f2: i * 2.7,
      start: (i / n) * Math.PI * 2 - 0.55,
    };
  });

  let phase = 0, speed = 1, show = 0;
  const point = (p, th, dim, out) => {
    const x = dim.a * p.size * Math.cos(th) * (1 + p.e1 * Math.sin(2 * th + p.f1));
    const y = dim.b * (0.92 + 0.16 * (p.size - 0.86) / 0.3) * Math.sin(th) * (1 + p.e2 * Math.sin(3 * th + p.f2));
    const c = Math.cos(p.roll * dim.roll), s = Math.sin(p.roll * dim.roll);
    return out.set(x * c - y * s, x * s + y * c, -dim.c * Math.sin(th));
  };

  return {
    group, planets,
    spin(d) { phase += d; },
    get visible() { return show > 0.004; },
    // dim: {a, b, c, roll} semiassi; active: pianeta sotto il puntatore; selected: scheda aperta
    update(t, dt, { on, dim, active, selected, still }) {
      show = damp(show, on ? 1 : 0, on ? 2.6 : 7, dt);
      group.visible = show > 0.004;
      if (!group.visible) return;
      speed = damp(speed, active ? 0 : selected ? 0.35 : 1, 5, dt);
      if (!still) phase += dt * 0.08 * speed;
      planets.forEach((p, i) => {
        const id = p.project.id, k = ease(show * (1.25 + 0.1 * n) - i * 0.1);
        p.hover = damp(p.hover, id === active || id === selected ? 1 : 0, 9, dt);
        const th = p.start + phase + 0.1 * Math.sin(phase * 2.3 + i * 2);
        point(p, th, dim, p.pos).multiplyScalar(0.35 + 0.65 * k);
        p.root.position.copy(p.pos);
        p.root.scale.setScalar(Math.max(0.001, k * dim.size * (1 + 0.28 * p.hover)));
        p.body.rotation.y = t * 0.25 + i; p.root.rotation.z = 0.25;
        if (p.moon) p.moon.position.set(Math.cos(t * 0.9 + i) * p.r * 1.65, Math.sin(t * 0.9 + i) * p.r * 0.5, Math.sin(t * 0.9 + i) * p.r * 1.5);
        const a = p.line.geometry.attributes.position, v = new THREE.Vector3();
        // La linea si interrompe attorno al pianeta
        const gap = (p.r * dim.size * (1.3 + 0.3 * p.hover)) / (dim.a * p.size * Math.abs(Math.sin(th)) + dim.b * Math.abs(Math.cos(th)));
        for (let j = 0; j < LINE; j++) { point(p, th + gap + (j / (LINE - 1)) * (Math.PI * 2 - 2 * gap), dim, v).multiplyScalar(0.35 + 0.65 * k); a.setXYZ(j, v.x, v.y, v.z); }
        a.needsUpdate = true;
        p.line.material.opacity = k * (0.2 + 0.5 * p.hover);
      });
    },
  };
}
