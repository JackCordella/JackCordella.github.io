// Avvio, camera, ghiera e ciclo di rendering.
import * as THREE from '../vendor/three.min.js';
import { PROFILE, CATEGORIES, PROJECTS } from '../data/content.js';
import { grainPx, damp, clamp, ease, COL } from './kit.js';
import { createBackground } from './background.js';
import { createSystem } from './orbits.js';
import { parse, listen, go, up } from './router.js';
import { $, buildHome, buildPlanets, buildList, showPanel, showTitle } from './ui.js';
import * as person from './models/person.js';
import * as brain from './models/brain.js';
import * as robot from './models/robot.js';
import * as drawer from './models/drawer.js';
import * as guitar from './models/guitar.js';
import * as photocamera from './models/photocamera.js';

const MODELS = { ml: [brain, 2.6], robotics: [robot, 2.45], research: [drawer, 1.9], music: [guitar, 2.4], video: [photocamera, 2.2] }; // modello e misura
const FOV = 30, TAN = Math.tan((FOV / 2) * Math.PI / 180), D = 20, N = CATEGORIES.length, TAU = Math.PI * 2;

buildList();
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: true, powerPreference: 'high-performance' });
} catch {
  // Senza WebGL resta l'elenco testuale
  document.body.classList.add('no3d');
  $('#list').hidden = false;
}
if (renderer) start();

function start() {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60);
  camera.position.set(0, 0, D);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const key = new THREE.DirectionalLight('#fff6ea', 2.6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key, key.target, new THREE.HemisphereLight('#ffffff', '#c9b8ff', 0.9));

  const bg = createBackground();
  scene.add(bg.mesh);

  // ---------- Stato ----------
  let route = parse();
  let hoverId = null, activePlanet = null;
  let W = 1, H = 1, vw = 1, vh = 1, portrait = false, ratio = 1, cap = 2, itemScale = 1, floor = -9;
  const block = { x: 0, top: 0, bottom: 0 }; // ingombro del nome, in unità della scena
  let dial = 0, dialTo = 0, out = 1, ringT = 0, ringAlpha = 0;
  const pointer = { x: 0, y: 0 };
  const dom = buildHome();

  // ---------- Elementi della ghiera ----------
  const items = CATEGORIES.map((cat, i) => ({
    cat, i, el: dom.cats[i], holder: new THREE.Group(), tilt: new THREE.Group(),
    model: null, system: null, links: [], nav: null, hover: 0, scale: 0, age: 0, turn: 0, turnV: 0, focusT: 0, half: 1,
    dim: { a: 3, b: 1.7, c: 1.6, roll: 1, size: 1 },
  }));
  const me = { el: dom.me, holder: new THREE.Group(), tilt: new THREE.Group(), model: null, hover: 0, scale: 0, age: 0, feet: 0, height: 1.9 };
  items.forEach((it) => scene.add(it.holder));
  scene.add(me.holder);

  // Centra il modello e lo porta a una misura comune
  function mount(entry, mod, size) {
    const m = (entry.model = mod.create(PROFILE.look));
    entry.tilt.rotation.set(m.view.x, m.view.y, 0);
    entry.tilt.add(m.object);
    for (let i = 0; i < 90; i++) m.update(i / 60, 1 / 60, 0);
    if (size) {
      entry.tilt.updateMatrixWorld(true);
      const box = new THREE.Box3(), b = new THREE.Box3();
      entry.tilt.traverse((o) => { if (o.isMesh) box.union(b.setFromObject(o, true)); });
      const s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = size / Math.max(s.x, s.y);
      const fit = new THREE.Group();
      fit.scale.setScalar(k);
      fit.position.copy(c).multiplyScalar(-k);
      fit.add(entry.tilt);
      entry.holder.add(fit);
      entry.half = (s.y * k) / 2;
    } else entry.holder.add(entry.tilt);
  }

  (async () => {
    const frame = () => new Promise((r) => setTimeout(r, 30));
    await frame();
    mount(me, person, 0);
    for (const it of items) { await frame(); mount(it, ...MODELS[it.cat.id]); it.el.classList.add('ready'); }
  })();

  // ---------- Curva della ghiera ----------
  const SAMPLES = 240, TICKS = 180;
  let path = [];
  function shapeRing() {
    const x1 = Math.min(vw, 20) * 0.372, x2 = Math.min(vw, 20) * 0.25;
    const slots = portrait
      ? [[-vw * 0.245, 3.9], [vw * 0.245, 3.9], [vw * 0.265, -1.7], [0, -3.25], [-vw * 0.265, -1.7]]
      : [[0, 3.7], [x1, 1.1], [x2, -2.8], [-x2, -2.8], [-x1, 1.1]];
    const curve = new THREE.CatmullRomCurve3(slots.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.62);
    path = Array.from({ length: SAMPLES }, (_, i) => {
      const p = curve.getPoint(i / SAMPLES), t = curve.getTangent(i / SAMPLES);
      return { x: p.x, y: p.y, nx: -t.y, ny: t.x };
    });
  }
  // Punto sulla ghiera: u da 0 a 1, con l'ondeggiamento del blob
  function onRing(u, o, extra = 0) {
    u = ((u % 1) + 1) % 1;
    const f = u * SAMPLES, i = Math.floor(f) % SAMPLES, j = (i + 1) % SAMPLES, k = f - Math.floor(f);
    const a = path[i], b = path[j], amp = portrait ? 0.45 : 1;
    const w = amp * (0.15 * Math.sin(TAU * 2 * u + ringT * 0.6) + 0.1 * Math.sin(TAU * 3 * u - ringT * 0.45 + 1) + 0.05 * Math.sin(TAU * 5 * u + ringT * 0.9)) + extra;
    const nx = a.nx + (b.nx - a.nx) * k, ny = a.ny + (b.ny - a.ny) * k;
    o.x = (a.x + (b.x - a.x) * k) * out + nx * w;
    o.y = (a.y + (b.y - a.y) * k) * out + ny * w;
    return o;
  }
  const tickPos = new Float32Array(TICKS * 6);
  const ticks = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(tickPos, 3)),
    new THREE.LineBasicMaterial({ color: COL.ink, transparent: true, opacity: 0, depthWrite: false }),
  );
  ticks.frustumCulled = false;
  ticks.position.z = -0.9;
  scene.add(ticks);

  // ---------- Misure ----------
  function resize() {
    W = innerWidth; H = innerHeight;
    ratio = Math.min(devicePixelRatio || 1, cap);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    bg.resize(W * ratio, H * ratio);
    grainPx.value = Math.max(1, ratio * 0.7);
    vh = 2 * D * TAN; vw = vh * camera.aspect;
    portrait = camera.aspect < 0.85;
    const short = !portrait && H < 520; // telefono in orizzontale
    itemScale = portrait ? Math.min((vw * 0.33) / 2.2, 0.85) * clamp(H / 760, 0.76, 1) : clamp(vw / 17, 0.55, short ? 0.84 : 1.06);
    shapeRing();
    // L'omino sta in piedi sopra il nome: la misura arriva dal testo HTML
    const px = H / vh, box = me.el.getBoundingClientRect(), y = portrait ? 1.2 : short ? -1.35 : -0.3;
    me.el.style.transform = `translate(${W / 2 - box.width / 2}px, ${H / 2 - y * px - box.height / 2}px)`;
    const s = $('.stand', me.el).getBoundingClientRect();
    me.feet = (H / 2 - s.bottom) / px + 0.01;
    me.height = (s.height / px) * 0.97;
    Object.assign(block, { x: box.width / px / 2, top: y + box.height / px / 2, bottom: y - box.height / px / 2 - 0.15 });
    // Spazi da rispettare: la testa dell'omino e i collegamenti in basso
    const links = $('#social').getBoundingClientRect();
    floor = (H / 2 - (links.height && links.top > H / 2 ? links.top + 8 : H - 4)) / px;
    for (const it of items) {
      const l = it.el.lastChild, text = document.createRange();
      text.selectNodeContents(l); // la casella di un'etichetta su due righe è più larga del testo
      it.tag = (l.offsetHeight + 8) / px;
      it.reach = Math.max(0, ...[...text.getClientRects()].map((b) => b.width)) / px / 2 + me.height * 0.22;
    }
  }
  // Solleva un modello quando la sua etichetta toccherebbe l'omino o i collegamenti
  function clear(it) {
    const q = it.holder.position, below = it.half * itemScale + it.tag; // dal centro del modello al fondo dell'etichetta
    const near = clamp((it.reach * 1.25 - Math.abs(q.x)) / (it.reach * 0.25));
    if (q.y > 0) q.y += Math.max(0, me.feet + me.height + below + 0.12 - q.y) * near;
    else q.y = Math.max(q.y, floor + below);
  }
  resize();
  addEventListener('resize', resize);
  document.fonts?.ready.then(resize);

  // ---------- Navigazione ----------
  const itemOf = (view) => items.find((it) => it.cat.id === view);
  function apply(r, first) {
    const prev = route;
    route = r;
    document.body.dataset.view = r.view;
    document.body.toggleAttribute('data-open', !!(r.item || r.view === 'about'));
    const it = itemOf(r.view);
    activePlanet = null;
    if (it && !it.system) {
      const projects = PROJECTS.filter((p) => p.in.includes(it.cat.id));
      it.system = createSystem(projects);
      scene.add(it.system.group);
      Object.assign(it, buildPlanets(it.cat, projects));
      it.links.forEach((a, i) => hoverable(a, (on) => { if (on) activePlanet = projects[i].id; else if (activePlanet === projects[i].id) activePlanet = null; }));
    }
    items.forEach((o) => {
      if (o.nav) o.nav.hidden = o !== it;
      o.links.forEach((a, i) => { if (o.system.planets[i].project.id === r.item) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (o !== it) o.focusT = 0;
    });
    showTitle(it?.cat);
    showPanel(r);
    $('#list').hidden = r.view !== 'list';
    bg.setPalette(it?.cat.colors);
    const name = `${PROFILE.first} ${PROFILE.last}`;
    const page = r.item ? PROJECTS.find((p) => p.id === r.item).title : it ? it.cat.label : r.view === 'about' ? 'About me' : r.view === 'list' ? 'Everything as a list' : '';
    document.title = page ? `${page} | ${name}` : name;
    if (first || r.item || r.view === 'about') return;
    // Il focus segue la vista: utile con tastiera e lettori di schermo
    if (r.view === 'home') (prev.view === 'about' ? me.el : prev.view === 'list' ? $('#to-list') : itemOf(prev.view)?.el)?.focus({ preventScroll: true });
    else if (prev.item && it) it.links[it.system.planets.findIndex((p) => p.project.id === prev.item)]?.focus({ preventScroll: true });
    else $('#back').focus({ preventScroll: true });
  }
  $('#back').addEventListener('click', (e) => { e.preventDefault(); up(route); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && route.view !== 'home') up(route);
    if (route.view === 'home' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.ctrlKey && !e.metaKey) dialTo = Math.round(dialTo) + (e.key === 'ArrowRight' ? 1 : -1);
  });

  // ---------- Puntatore ----------
  function hoverable(el, fn) {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') fn(true); });
    el.addEventListener('pointerleave', () => fn(false));
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) fn(true); });
    el.addEventListener('blur', () => fn(false));
  }
  items.forEach((it) => hoverable(it.el, (on) => { if (on) hoverId = it.cat.id; else if (hoverId === it.cat.id) hoverId = null; }));
  hoverable(me.el, (on) => { if (on) hoverId = 'me'; else if (hoverId === 'me') hoverId = null; });

  let drag = null, dragged = false;
  const angle = (e) => Math.atan2(H / 2 - e.clientY, (e.clientX - W / 2) * (portrait ? 1.6 : 0.65));
  addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.button || !e.target.closest('#stage, .cat, .planet, .me')) return;
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, a: angle(e), v: 0, t: e.timeStamp };
  });
  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / W) * 2 - 1; pointer.y = 1 - (e.clientY / H) * 2;
    if (!drag) return;
    if (!dragged && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { dragged = true; drag.a = angle(e); drag.lx = e.clientX; document.body.classList.add('dragging'); }
    if (!dragged) return;
    const dt = Math.max(8, e.timeStamp - drag.t) / 1000;
    drag.t = e.timeStamp;
    const it = itemOf(route.view);
    if (route.view === 'home') {
      let da = angle(e) - drag.a;
      if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
      drag.a = angle(e);
      const step = (-da / TAU) * N;
      dialTo += step; drag.v = damp(drag.v, step / dt, 20, dt);
    } else if (it) {
      const dx = e.clientX - drag.lx;
      drag.lx = e.clientX;
      it.turnV = (dx / dt) * 0.007; it.turn += dx * 0.007;
      it.system?.spin(dx * 0.0035);
    }
  });
  const drop = () => {
    if (drag && dragged && route.view === 'home') dialTo = Math.round(dialTo + clamp(drag.v * 0.18, -1.5, 1.5)); // si ferma a scatti
    drag = null;
    document.body.classList.remove('dragging');
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  addEventListener('dragstart', (e) => e.preventDefault());
  $('#stage').addEventListener('click', () => { if (route.item || route.view === 'about') up(route); }); // clic fuori dalla scheda: si chiude

  let wheel = 0, wheelAt = 0;
  addEventListener('wheel', (e) => {
    if (route.view !== 'home' || e.ctrlKey) return;
    if (e.timeStamp - wheelAt > 260) wheel = 0;
    wheel += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(wheel) > 50 && e.timeStamp - wheelAt > 240) { dialTo = Math.round(dialTo) + Math.sign(wheel); wheel = 0; wheelAt = e.timeStamp; }
  }, { passive: true });

  // ---------- Camera ----------
  const goal = new THREE.Vector3(0, 0, D), look = new THREE.Vector3();
  function aim() {
    const it = itemOf(route.view), edge = clamp(W * 0.024, 16, 36);
    if (route.view === 'about') {
      const view = me.height / (portrait ? 0.25 : 0.56), v2 = view * camera.aspect;
      const free = portrait ? 0 : (Math.min(560, W * 0.46) + edge) / W;
      look.set(0, me.feet + me.height * 0.5, 0);
      goal.set(look.x + (free / 2) * v2, look.y - (portrait ? 0.3 * view : 0.02 * view), view / (2 * TAN));
    } else if (it) {
      const d = portrait ? 15 : 11.4, view = 2 * d * TAN, v2 = view * camera.aspect, open = !!route.item;
      const free = open && !portrait ? (Math.min(400, W * 0.38) + edge) / W : 0;
      look.copy(it.holder.position);
      goal.set(look.x + (free / 2) * v2, look.y + (portrait ? (open ? -0.27 : 0.07) : 0) * view, d);
      const w = v2 * (1 - free);
      it.want = portrait
        ? { a: (w / 2 - 0.62) / 1.16, b: view * (open ? 0.125 : 0.265), c: 0.9, roll: 0.4, size: open ? 0.6 : 0.85 }
        : { a: Math.min((w / 2 - 0.85) / 1.16, 4.1), b: view * 0.275, c: 1.7, roll: 1, size: 1 };
      it.wantScale = portrait ? (open ? 0.5 : 0.82) : clamp((w / 2) * 0.28, 0.72, 1.12);
    } else { look.set(0, 0, 0); goal.set(0, 0, D); }
  }

  const v = new THREE.Vector3();
  const toScreen = (p) => { v.copy(p).project(camera); return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, px: H / (2 * TAN * Math.max(1, camera.position.z - p.z)) }; };
  const setVar = (el, k, n) => { const r = Math.round(n); if (el[`_${k}`] !== r) { el[`_${k}`] = r; el.style.setProperty(k, `${r}px`); } };
  const pop = (x) => { x = clamp(x); const c = 1.5; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

  // ---------- Ciclo ----------
  let last = performance.now(), time = 0, slow = 0, frames = 0, shadowHalf = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const raw = (now - last) / 1000, dt = Math.min(raw, 0.05);
    last = now;
    const calm = still.matches, mdt = calm ? 0 : dt;
    time += mdt;
    const k = calm ? 1000 : 1; // con "riduci movimento" gli spostamenti sono immediati
    const home = route.view === 'home', base = home;

    // Ghiera
    if (base) ringT += mdt;
    dial = damp(dial, dialTo, (drag ? 18 : 6) * k, dt);
    out = damp(out, base ? 1 : 1.5, 2.6 * k, dt);
    ringAlpha = damp(ringAlpha, home ? 0.5 : 0, 5 * k, dt);
    ticks.visible = ringAlpha > 0.01;
    if (ticks.visible) {
      ticks.material.opacity = ringAlpha;
      const intro = ease(time / 1.6 + (calm ? 1 : 0)), p = {};
      for (let i = 0; i < TICKS; i++) {
        const u = i / TICKS + dial / N, big = i % (TICKS / N) === 0, mid = i % 6 === 0;
        const len = (big ? 0.34 : mid ? 0.2 : 0.1) * intro;
        onRing(u, p, -len / 2); tickPos.set([p.x, p.y, 0], i * 6);
        // Niente tacche sotto i modelli e le loro etichette
        const r = 1.15 * itemScale, near = items.some((it) => { const q = it.holder.position; return Math.abs(p.x - q.x) < r && p.y < q.y + r * 0.8 && p.y > q.y - it.half * itemScale - 0.62; });
        const under = Math.abs(p.x) < block.x * 0.8 && p.y < block.top && p.y > block.bottom;
        if (!near && !under) onRing(u, p, len / 2);
        tickPos.set([p.x, p.y, 0], i * 6 + 3);
      }
      ticks.geometry.attributes.position.needsUpdate = true;
    }

    const current = itemOf(route.view);
    const keep = out;
    for (const it of items) {
      const focus = it === current;
      if (focus) out = 1; // la categoria aperta resta al suo posto, le altre si allontanano
      onRing((it.i + dial) / N, it.holder.position);
      out = keep;
      clear(it);
    }
    aim();

    // Camera
    const speed = 3.1 * k;
    camera.position.set(damp(camera.position.x, goal.x, speed, dt), damp(camera.position.y, goal.y, speed, dt), damp(camera.position.z, goal.z, speed, dt));
    camera.updateMatrixWorld();

    // Luce e ombre seguono ciò che si guarda
    const half = damp(shadowHalf || 9, current ? 4.2 : route.view === 'about' ? 2 : Math.max(vw, vh) / 2 + 0.5, 4 * k, dt);
    if (Math.abs(half - shadowHalf) > 0.01) { shadowHalf = half; Object.assign(key.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 34 }); key.shadow.camera.updateProjectionMatrix(); }
    key.target.position.set(camera.position.x, camera.position.y, 0).lerp(look, clamp((D - camera.position.z) / 6));
    key.position.copy(key.target.position).add(v.set(-6, 9, 11));

    // Categorie
    for (const it of items) {
      if (!it.model) continue;
      const focus = it === current;
      it.age += dt;
      if (focus) it.focusT += dt;
      const h = (focus && it.focusT > 0.7) || (home && hoverId === it.cat.id) ? 1 : 0;
      it.hover = damp(it.hover, home && hoverId === it.cat.id ? 1 : 0, 8, dt);
      const intro = calm ? 1 : pop(it.age / 0.8);
      const to = focus ? it.wantScale : base ? itemScale * (1 + 0.1 * it.hover) : 0;
      it.scale = damp(it.scale, to, (focus ? 3.4 : base ? 4.5 : 7) * k, dt);
      it.holder.visible = it.scale > 0.01;
      it.holder.scale.setScalar(Math.max(0.001, it.scale * intro));
      if (it.holder.visible) {
        it.turnV *= Math.exp(-2.5 * dt);
        if (!drag) it.turn += it.turnV * mdt;
        if (!focus) it.turn = damp(it.turn - Math.round(it.turn / TAU) * TAU, 0, 4, dt);
        const { x, y } = it.model.view;
        it.tilt.rotation.set(
          x - pointer.y * 0.1 + 0.03 * Math.sin(time * 0.8 + it.i * 2),
          y + pointer.x * 0.16 + 0.07 * Math.sin(time * 0.55 + it.i * 1.3) + it.turn, 0);
        it.model.update(time + it.i * 3, dt, h);
      }
      if (home) {
        const s = toScreen(it.holder.position), d = 2.2 * itemScale * s.px;
        setVar(it.el, '--d', d);
        it.el.style.transform = `translate(${s.x.toFixed(1)}px, ${(s.y - d / 2).toFixed(1)}px) translateX(-50%)`;
        setVar(it.el.lastChild, 'margin-top', -(d / 2 - it.half * itemScale * s.px) + 8);
      }

      // Pianeti
      if (it.system && (focus || it.system.visible)) {
        const dim = it.dim, want = it.want || dim;
        for (const q of ['a', 'b', 'c', 'roll', 'size']) dim[q] = damp(dim[q], want[q], 4 * k, dt);
        it.system.group.position.copy(it.holder.position);
        it.system.update(time, dt, { on: focus && (calm || it.focusT > 0.35), dim, active: focus ? activePlanet : null, selected: focus ? route.item : null, still: calm });
        if (focus) {
          const c = toScreen(it.holder.position);
          it.system.planets.forEach((p, i) => {
            const s = toScreen(v.copy(p.pos).add(it.holder.position).clone()), el = it.links[i];
            const d = Math.max(48, 2 * p.r * dim.size * 1.2 * s.px);
            setVar(el, '--d', d);
            el.style.transform = `translate(${s.x.toFixed(1)}px, ${(s.y - d / 2).toFixed(1)}px) translateX(-50%)`;
            el.style.opacity = clamp((p.root.scale.x / dim.size) * 1.4 - 0.4).toFixed(2);
            el.style.zIndex = Math.round(p.pos.z * 10) + 50;
            const hid = p.pos.z < -0.2 && Math.hypot(s.x - c.x, (s.y + d / 2 - c.y)) < it.half * it.scale * c.px * 0.8;
            if (el._hid !== hid) { el._hid = hid; el.classList.toggle('behind', hid); }
          });
        }
      }
    }

    // Omino
    if (me.model) {
      me.age += dt;
      const about = route.view === 'about';
      me.hover = about ? (me.age % 7 < 2.4 ? 1 : 0) : home && hoverId === 'me' ? 1 : 0;
      me.scale = damp(me.scale, base || about ? 1 : 0, (base || about ? 4.5 : 7) * k, dt);
      me.holder.visible = me.scale > 0.01;
      me.holder.position.set(0, me.feet, 0);
      me.holder.scale.setScalar(Math.max(0.001, (me.scale * (calm ? 1 : pop(me.age / 0.8)) * me.height) / 2.02));
      const s = toScreen(v.set(0, me.feet + me.height * 0.8, 0).clone());
      me.model.update(time, dt, me.hover, { x: clamp((((pointer.x + 1) / 2) * W - s.x) / (W * 0.4), -1, 1), y: clamp((s.y - ((1 - pointer.y) / 2) * H) / (H * 0.5), -1, 1) });
    }

    bg.update(time + 20, dt, pointer);
    renderer.render(scene, camera);

    // Se il dispositivo fatica si abbassa la risoluzione
    if (raw < 0.2) { slow += raw; frames++; }
    if (frames === 60) { if (slow / 60 > 0.026 && ratio > 1 && me.age > 3) { cap = Math.max(1, ratio * 0.8); resize(); } slow = frames = 0; }
  }

  apply(route, true);
  listen((r) => apply(r));
  requestAnimationFrame(tick);
}
