// ML & AI: un cervello da cui escono fibre nervose colorate che lampeggiano.
import * as THREE from '../../vendor/three.min.js';
import { grain, mesh, ball, tube, part, bake, COL, ease, damp } from '../kit.js';

const noise = new THREE.ImprovedNoise();
const n3 = (x, y, z) => noise.noise(x + 11.3, y + 4.7, z + 27.1);

// Raggio della superficie nella direzione n. Restituisce [distanza, quanto siamo in rilievo 0..1].
function surface(n) {
  const wx = n3(n.x * 2.1, n.y * 2.1, n.z * 2.1), wy = n3(n.x * 2.1 + 40, n.y * 2.1, n.z * 2.1), wz = n3(n.x * 2.1, n.y * 2.1 + 40, n.z * 2.1);
  const side = n.x < 0 ? -1 : 1; // i due emisferi hanno pieghe diverse
  const s = 2.7, w = 0.95;
  const a = Math.abs(n3(n.x * s + wx * w + side * 9, n.y * s + wy * w, n.z * s + wz * w));
  const b = Math.abs(n3(n.x * s * 1.25 + wy * w + side * 5, n.y * s * 1.25 + wz * w + 60, n.z * s * 1.25 + wx * w));
  // Solchi stretti dove il rumore passa per lo zero, dorso arrotondato altrove
  const gyrus = (1 - Math.exp(-((a / 0.085) ** 1.5))) * (1 - 0.8 * Math.exp(-((b / 0.07) ** 1.5)));
  const fissure = Math.exp(-((n.x / 0.075) ** 2)) * ease((n.y + 0.45) / 0.6);
  const temporal = Math.exp(-(((Math.abs(n.x) - 0.75) / 0.35) ** 2 + ((n.y + 0.42) / 0.26) ** 2 + ((n.z - 0.3) / 0.5) ** 2));
  const sylvian = Math.exp(-(((n.y + 0.12 - n.z * 0.18) / 0.06) ** 2)) * ease((Math.abs(n.x) - 0.45) / 0.3) * ease((n.z + 0.35) / 0.5);
  const r = 1 + 0.15 * (gyrus - 0.7) - 0.26 * fissure + 0.1 * temporal - 0.1 * sylvian;
  return [r, gyrus * (1 - fissure) * (1 - 0.7 * sylvian)];
}

const place = (n, r) => {
  const y = n.y < 0 ? n.y * 0.72 : n.y;
  return new THREE.Vector3(n.x * r * 0.63, y * r * 0.6, n.z * r * 0.8);
};

// ---------- Neuroni ----------
// Fibre sottili nei colori del sito: un lampo parte dalla corteccia e corre fino alle punte.
const FIBRE = {
  // Ogni ramificazione parte da un colore e sfuma nell'altro verso le punte
  colors: [[COL.orange, COL.yellow], [COL.violet, COL.blue], [COL.yellow, COL.orange], [COL.blue, COL.violet]],
  width: 0.0055, rate: 0.72, // spessore e lampi al secondo (non superare 3: può dare fastidio agli occhi)
};

const flash = /* glsl */`
  uniform float uTime, uHover;
  // x: distanza dalla corteccia 0..1, y: fase della fibra, z: 1 sulle punte
  float flash(vec3 k){
    float c = fract(uTime * (.8 + .5 * fract(k.y * 7.3)) + k.y - k.x * .3);
    float d = fract(c + .8);
    float hit = smoothstep(0., .05, c) * exp(-c * 4.8) + .55 * smoothstep(0., .05, d) * exp(-d * 9.);
    return clamp(hit * 1.25 + .12 * uHover, 0., 1.);
  }`;

const fibreVert = /* glsl */`
  attribute float aR; attribute vec3 aK, aC;
  uniform float uWide, uMin, uH;
  varying vec3 vK, vC, vN, vV;
  ${flash}
  void main(){
    vK = aK; vC = aC;
    vec4 c = modelViewMatrix * vec4(position, 1.);
    vec3 n = normalize(normalMatrix * normal);
    float px = -c.z * 2. / (projectionMatrix[1][1] * uH); // un pixel, in unità della scena
    float r = aR * length(modelViewMatrix[0].xyz) * (1. + aK.z * 1.1 * flash(aK));
    c.xyz += n * max(r, uMin * px) * mix(uWide, 1. + (uWide - 1.) * .55, aK.z); // alone più stretto sulle punte
    vN = n; vV = -c.xyz;
    gl_Position = projectionMatrix * c;
  }`;

const fibreFrag = /* glsl */`
  uniform float uHalo;
  varying vec3 vK, vC, vN, vV;
  ${flash}
  void main(){
    float f = flash(vK), face = max(0., dot(normalize(vN), normalize(vV)));
    float a = uHalo > .5 ? pow(face, 2.2) * (.55 * f) : .36 + .64 * smoothstep(0., .45, f);
    gl_FragColor = vec4(vC, a);
  }`;

function neurons() {
  const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  const P = [], Nn = [], R = [], K = [], C = [], idx = [], colA = new THREE.Vector3(), colB = new THREE.Vector3(), mix = new THREE.Vector3();
  const push = (c, n, r, u, ph, end = 0) => { P.push(c.x, c.y, c.z); Nn.push(n.x, n.y, n.z); R.push(r); K.push(u, ph, end); mix.lerpVectors(colA, colB, u); C.push(mix.x, mix.y, mix.z); return R.length - 1; };
  const n = new THREE.Vector3(), c = new THREE.Vector3();

  // Un tubo: i vertici restano sull'asse e lo shader li allarga, così lo spessore non scende mai sotto il pixel
  function strand(curve, r0, r1, u0, u1, ph) {
    const S = 14, Q = 6, fr = curve.computeFrenetFrames(S);
    let prev = 0;
    for (let i = 0; i <= S; i++) {
      const k = i / S, first = R.length;
      curve.getPoint(k, c);
      for (let j = 0; j < Q; j++) {
        const a = (j / Q) * Math.PI * 2;
        n.copy(fr.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
        push(c, n, r0 + (r1 - r0) * k, u0 + (u1 - u0) * k, ph);
        if (i) { const b = (j + 1) % Q; idx.push(prev + j, first + j, prev + b, first + j, first + b, prev + b); }
      }
      prev = first;
    }
  }
  function tip(at, r, u, ph) {
    const g = ball(r, 10), q = g.attributes.position, first = R.length;
    for (let i = 0; i < q.count; i++) push(at, n.fromBufferAttribute(q, i).normalize(), r, u, ph, 1);
    for (const i of g.index.array) idx.push(first + i);
    g.dispose();
  }
  const raw = (hex) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)); // sRGB diretto, come lo sfondo
  let seed = 1;
  const away = (dir, amount) => new THREE.Vector3(rnd(seed++) - 0.5, rnd(seed++) - 0.5, rnd(seed++) - 0.5).cross(dir).normalize().multiplyScalar(amount);
  function grow(from, dir, len, level, u, ph) {
    const bend = away(dir, len * 0.16), turn = away(dir, 0.3), to = dir.clone().add(turn).normalize();
    const a = from.clone().addScaledVector(dir, len * 0.36).add(bend);
    const b = from.clone().addScaledVector(dir, len * 0.68).addScaledVector(bend, -0.7);
    const end = from.clone().addScaledVector(dir, len * 0.72).addScaledVector(to, len * 0.28);
    const next = Math.min(1, u + [0.45, 0.32, 0.23][level]), w = FIBRE.width;
    strand(new THREE.CatmullRomCurve3([from, a, b, end]), w * [1, 0.75, 0.55][level], w * [0.75, 0.55, 0.4][level], u, next, ph);
    if (level === 2) return tip(end, 0.0075 + rnd(seed++) * 0.003, next, ph);
    const many = level ? 2 : 2 + (rnd(seed++) > 0.6 ? 1 : 0), axis = away(dir, 1);
    for (let i = 0; i < many; i++) {
      const d = dir.clone().addScaledVector(axis.clone().applyAxisAngle(dir, (i / many) * Math.PI * 2 + rnd(seed++) * 0.6), 0.5 + rnd(seed++) * 0.4).normalize();
      grow(end, d, len * (0.55 + rnd(seed++) * 0.25), level + 1, next, ph + (i - 0.5) * 0.04);
    }
  }
  // Radici distribuite sulla corteccia (spirale di Fibonacci), tranne sotto, dove c'è il tronco
  const ROOTS = 19;
  for (let i = 0; i < ROOTS; i++) {
    const y = 0.97 - (i / (ROOTS - 1)) * 1.4, q = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.5;
    const dir = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q), root = place(dir, 0.95), pair = FIBRE.colors[i % FIBRE.colors.length];
    colA.copy(raw(pair[0])); colB.copy(raw(pair[1]));
    grow(root, root.clone().normalize(), 0.2 + rnd(i + 7) * 0.12, 0, 0, rnd(i + 200));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  geo.setAttribute('aR', new THREE.Float32BufferAttribute(R, 1));
  geo.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3));
  geo.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3));
  geo.setIndex(idx);

  const shared = { uTime: { value: 0 }, uHover: { value: 0 }, uH: { value: 900 } };
  const layer = (halo) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...shared, uHalo: { value: halo ? 1 : 0 }, uWide: { value: halo ? 5.5 : 1 }, uMin: { value: halo ? 0.75 : 0.6 } },
      vertexShader: fibreVert, fragmentShader: fibreFrag, transparent: true, depthWrite: !halo, toneMapped: false,
    }));
    m.userData.keep = m.userData.noShadow = true;
    m.renderOrder = halo ? 1 : 2;
    m.onBeforeRender = (renderer) => { shared.uH.value = renderer.getDrawingBufferSize(size).y / renderer.getPixelRatio(); };
    return m;
  };
  const size = new THREE.Vector2(), group = new THREE.Group();
  group.add(layer(true), layer(false));

  let last = null;
  return {
    group, hover: 0,
    update(t, dt, h) {
      this.hover = damp(this.hover, h, 6, dt);
      shared.uHover.value = this.hover;
      // Con "riduci movimento" t è fermo, quindi i fili restano accesi senza lampeggiare
      shared.uTime.value += Math.min(0.1, Math.max(0, t - (last ?? t))) * FIBRE.rate * (1 + 0.6 * this.hover);
      last = t;
    },
  };
}

export function create() {
  const root = new THREE.Group();
  const body = part();

  // Corteccia
  let geo = new THREE.IcosahedronGeometry(1, 56);
  geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
  geo = THREE.mergeVertices(geo, 1e-4);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const low = new THREE.Color('#8a3df0'), high = new THREE.Color('#ff8f7a'), pit = new THREE.Color('#3d1391'), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const [r, g] = surface(v);
    c.copy(low).lerp(high, ease((v.y * 0.7 + v.z * 0.45 + 0.6) / 1.25)).lerp(pit, (1 - g) * 0.8);
    c.toArray(col, i * 3);
    const p = place(v, r);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  body.add(mesh(geo, grain('#ffffff', { vertexColors: true, rough: 0.42, shade: '#3a12a0' })));

  // Cervelletto e tronco
  const under = grain('#a04df0', { rough: 0.5, shade: '#2c0d80' });
  for (let i = 0; i < 6; i++) body.add(mesh(new THREE.TorusGeometry(0.2 - Math.abs(i - 2.5) * 0.022, 0.045, 10, 36), under, [0, -0.36 - i * 0.04, -0.46 + i * 0.012], [Math.PI / 2 + 0.25, 0, 0], [1.35, 0.85, 1]));
  body.add(mesh(ball(0.19), under, [0, -0.46, -0.44], [0, 0, 0], [1.5, 0.7, 0.9]));
  body.add(mesh(tube([[0, -0.3, -0.12], [0, -0.55, -0.2], [0, -0.82, -0.27]], 0.085, 20, 16), under));
  root.add(body);

  const wires = neurons();
  root.add(wires.group);

  body.rotation.x = 0.12;
  bake(root);

  return {
    object: root,
    view: { x: 0.18, y: -0.62 },
    update(t, dt, h) {
      wires.update(t, dt, h);
      body.scale.setScalar(1 + 0.012 * Math.sin(t * 1.6) + 0.02 * wires.hover);
    },
  };
}
