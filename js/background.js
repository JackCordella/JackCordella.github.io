// Sfondo bianco con macchie di colore molto sfumate, che scorrono, si spezzano e si ricompongono.
import * as THREE from '../vendor/three.min.js';
import { grainPx, damp, lerp, ease } from './kit.js';

// Da regolare a piacere
const SPEED = 0.68;   // velocità generale
const SIZE = 0.74;    // grandezza delle macchie
const GRAIN = 0.11;   // grana: 0 = liscio, 0.5 = molto granuloso
const BREAK = 1;      // quanto si spezzano: 0 = macchie intere

const V = '#7b3ff2', O = '#ff6b1a', B = '#2f5bff', Y = '#ffc41f';

// x, y: posizione di riposo in frazioni di schermo (-1..1); r: raggio; s: intensità; a, b: colori
const BLOBS = [
  { x: -0.86, y: 0.46, r: 0.5, s: 1, a: V, b: B, px: 0.2, py: 0.3, ph: 0.0 },
  { x: 0.6, y: 0.82, r: 0.44, s: 1, a: O, b: Y, px: 0.26, py: 0.2, ph: 1.7 },
  { x: 0.96, y: -0.3, r: 0.48, s: 0.95, a: V, b: O, px: 0.17, py: 0.32, ph: 3.1 },
  { x: -0.54, y: -0.86, r: 0.46, s: 1, a: O, b: O, px: 0.26, py: 0.18, ph: 4.4 },
  { x: 0.32, y: -1.0, r: 0.34, s: 0.9, a: B, b: V, px: 0.3, py: 0.18, ph: 5.2 },
  { x: -0.22, y: 1.02, r: 0.32, s: 0.9, a: Y, b: O, px: 0.28, py: 0.18, ph: 2.3 },
];
const M = 4, N = BLOBS.length * M; // ogni macchia è fatta di M frammenti

const frag = /* glsl */`
  precision highp float;
  uniform vec2 uRes; uniform float uTime, uGrainPx;
  uniform vec4 uBlob[${N}]; uniform vec3 uCol[${N}];
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 p = (gl_FragCoord.xy * 2. - uRes) / min(uRes.x, uRes.y);
    // Onde lente che piegano le macchie, così non sono mai cerchi
    vec2 q = p + .13 * sin(p.yx * vec2(2.1, 1.7) + uTime * vec2(.37, -.31) + vec2(0., 2.));
    q += .06 * sin(q.yx * vec2(3.9, 4.6) + uTime * vec2(-.52, .45) + vec2(4., 1.));
    float s = 0., w = 1e-5; vec3 c = vec3(0.);
    for (int i = 0; i < ${N}; i++) {
      vec2 d = (q - uBlob[i].xy) / uBlob[i].z;
      float f = exp(-.92 * dot(d, d)) * uBlob[i].w;
      s += f; f *= sqrt(f); w += f; c += uCol[i] * f;
    }
    // Le code si spengono dolcemente, così il bianco resta bianco
    float a = .8 * (1. - exp(-1.35 * s * s / (s + .2)));
    // Viola e arancione mescolati darebbero un malva spento: ravvivo la saturazione
    c /= w; c = clamp(mix(vec3(dot(c, vec3(.299, .587, .114))), c, 1.32), 0., 1.);
    a += (hash(floor(gl_FragCoord.xy / uGrainPx)) - .5) * (${GRAIN.toFixed(3)} * smoothstep(0., .35, a) + .006);
    gl_FragColor = vec4(mix(vec3(1.), c, clamp(a, 0., 1.)), 1.);
  }`;

// I colori vanno allo shader così come sono, già in sRGB.
const raw = (hex) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
const rnd = (i) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

export function createBackground() {
  const u = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uGrainPx: grainPx,
    uBlob: { value: Array.from({ length: N }, () => new THREE.Vector4()) },
    uCol: { value: Array.from({ length: N }, () => new THREE.Vector3()) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1., 1.); }',
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  quad.renderOrder = -1000;

  // I frammenti vanno dal colore a al colore b: uniti formano la sfumatura, divisi la separano.
  // Tra un colore caldo e uno freddo lo stacco è netto, perché le tinte intermedie sarebbero grigie.
  const warm = (c) => c.x > c.z;
  const target = Array.from({ length: N }, () => new THREE.Vector3());
  let spread = 1, spreadTo = 1, px = 0, py = 0;
  function setPalette(colors) {
    BLOBS.forEach((b, i) => {
      const from = raw(colors ? colors[i % colors.length] : b.a);
      const to = colors ? colors.map(raw).find((c) => !c.equals(from) && warm(c) === warm(from)) ?? from : raw(b.b);
      for (let j = 0; j < M; j++) target[i * M + j].copy(from).lerp(to, warm(from) === warm(to) ? j / (M - 1) : j < M / 2 ? 0 : 1);
    });
    spreadTo = colors ? 1.1 : 1;
  }
  setPalette();
  target.forEach((c, i) => u.uCol.value[i].copy(c));

  return {
    mesh: quad,
    resize(w, h) { u.uRes.value.set(w, h); },
    // Con una categoria aperta le macchie prendono i suoi colori e si scostano verso i bordi.
    setPalette,
    update(time, dt, pointer) {
      const t = time * SPEED;
      u.uTime.value = t;
      spread = damp(spread, spreadTo, 1.6, dt);
      px = damp(px, pointer.x, 1.5, dt); py = damp(py, pointer.y, 1.5, dt);
      const { x: w, y: h } = u.uRes.value, m = Math.min(w, h), ax = w / m, ay = h / m;
      const size = Math.sqrt(ax * ay), tint = 1 - Math.exp(-2 * dt);
      BLOBS.forEach((b, i) => {
        const k = 0.05 + 0.012 * i, r = b.r * SIZE * size;
        const cx = (b.x * spread + b.px * Math.sin(t * (0.34 + 0.05 * i) + b.ph) + px * k) * ax;
        const cy = (b.y * spread + b.py * Math.cos(t * (0.43 - 0.03 * i) + b.ph * 1.3) + py * k) * ay;
        // 0 = macchia intera, 1 = frammenti lontani; ogni macchia ha il suo ritmo
        const split = BREAK * ease(0.5 + 0.75 * Math.sin(t * (0.5 + 0.06 * rnd(i)) + b.ph * 2.1));
        for (let j = 0; j < M; j++) {
          const n = i * M + j, a = (j / M) * Math.PI * 2 + b.ph + t * (0.26 + 0.2 * rnd(n)) * (i % 2 ? -1 : 1);
          const far = r * lerp(0.3, 0.95 + 0.65 * rnd(n + 50), split) * (1 + 0.18 * Math.sin(t * 0.9 + n * 2.4));
          u.uBlob.value[n].set(
            cx + Math.cos(a) * far * 1.15,
            cy + Math.sin(a) * far,
            r * lerp(0.82, 0.52 + 0.2 * rnd(n + 80), split),
            b.s * lerp(0.62, 0.95, split),
          );
          u.uCol.value[n].lerp(target[n], tint);
        }
      });
    },
  };
}
