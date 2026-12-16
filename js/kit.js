// Materiale granuloso condiviso e funzioni per costruire i modelli.
import * as THREE from '../vendor/three.min.js';

export const COL = {
  ink: '#16121f', dark: '#2a2438', white: '#ffffff', bone: '#f3efe9',
  violet: '#7b3ff2', orange: '#ff6b1a', blue: '#2f5bff', yellow: '#ffc41f',
  steel: '#c9c9d4', gold: '#e8b04a',
};

// Dimensione della grana in pixel fisici, aggiornata al resize.
export const grainPx = { value: 1 };

// MeshStandardMaterial le cui ombre si sgranano in un colore, come lo sfondo.
export function grain(color, opts = {}) {
  const { shade = '#4a1fb0', rough = 0.55, metal = 0, amount = 0.65, ...rest } = opts;
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });
  m.onBeforeCompile = (s) => {
    s.uniforms.uShade = { value: new THREE.Color(shade) };
    s.uniforms.uGrainPx = grainPx;
    s.uniforms.uAmount = { value: amount };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uShade; uniform float uGrainPx, uAmount;
        float gHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
      .replace('#include <opaque_fragment>', `{
          float n = (gHash(floor(gl_FragCoord.xy / uGrainPx)) - .5) * uAmount;
          vec3 L = vec3(.299, .587, .114);
          float lit = dot(outgoingLight, L) / (dot(diffuseColor.rgb, L) + .05);
          float k = smoothstep(.2, .95, lit + n * .6);
          vec3 sh = mix(outgoingLight, uShade * (.25 + .6 * lit), .5);
          outgoingLight = mix(sh, outgoingLight, k) * (1. + n * .09);
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'grain';
  return m;
}

export function mesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (scale) m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  return m;
}

export const box = (w, h, d, r = 0.03, seg = 3) =>
  new THREE.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
export const cyl = (r, h, r2 = r, seg = 40) => new THREE.CylinderGeometry(r2, r, h, seg);
export const ball = (r, seg = 28) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7));
export const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 20);
export const ring = (r, t, arc = Math.PI * 2, seg = 64) => new THREE.TorusGeometry(r, t, 14, seg, arc);

// Cilindro con spigoli smussati, asse lungo Y.
export function puck(r, h, b = 0.03, seg = 48) {
  b = Math.min(b, r, h / 2);
  const pts = [new THREE.Vector2(0.0001, -h / 2)];
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.sin(a) * b, -h / 2 + b - Math.cos(a) * b)); }
  for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
  pts.push(new THREE.Vector2(0.0001, h / 2));
  return new THREE.LatheGeometry(pts, seg);
}

export const tube = (points, r, seg = 40, radial = 10, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed), seg, r, radial, closed);

export function extrude(shape, depth, bevel = 0.02, curveSegments = 24) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments });
  g.translate(0, 0, -depth / 2);
  return g;
}

// Texture disegnata su canvas.
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Gruppo che si muove: le mesh al suo interno non vengono fuse con quelle esterne.
export function part(...children) {
  const g = new THREE.Group();
  g.userData.part = true;
  if (children.length) g.add(...children);
  return g;
}

// Fonde le mesh statiche che condividono il materiale, per ridurre le chiamate di disegno.
export function bake(root) {
  root.updateMatrixWorld(true);
  const parts = [root];
  root.traverse((o) => { if (o !== root && o.userData.part) parts.push(o); });
  for (const p of parts) {
    const inv = p.matrixWorld.clone().invert();
    const byMat = new Map();
    const collect = (o) => {
      for (const c of [...o.children]) {
        if (c.userData.part) continue;
        if (c.isMesh && !c.userData.keep) {
          if (!byMat.has(c.material)) byMat.set(c.material, []);
          byMat.get(c.material).push(c);
        } else if (!c.userData.keep) collect(c);
      }
    };
    collect(p);
    for (const [mat, list] of byMat) {
      if (list.length < 2) continue;
      const geos = list.map((m) => {
        let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        g.morphAttributes = {};
        g.clearGroups();
        return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      });
      const merged = new THREE.Mesh(THREE.mergeGeometries(geos), mat);
      list.forEach((m) => { m.removeFromParent(); m.geometry.dispose(); });
      geos.forEach((g) => g.dispose());
      p.add(merged);
    }
  }
  root.traverse((o) => {
    if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; }
  });
  return root;
}

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const damp = (a, b, lambda, dt) => lerp(b, a, Math.exp(-lambda * dt));
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
