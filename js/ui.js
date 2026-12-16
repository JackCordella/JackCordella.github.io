// Parte HTML: nome, etichette, schede, pagina About, elenco.
import { PROFILE, ABOUT, CATEGORIES, PROJECTS } from '../data/content.js';
import { href } from './router.js';

export const $ = (s, root = document) => root.querySelector(s);

// Crea un elemento: h('a.classe', { href }, figli...)
export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  el.append(...kids.flat(Infinity).filter((k) => k != null));
  return el;
}

const external = (url) => ({ href: url, target: '_blank', rel: 'noopener' });
const category = (id) => CATEGORIES.find((c) => c.id === id);
const facts = (rows) => h('dl.facts', {}, rows.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));

const arrow = (cls) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', `icon i-${cls}`);
  s.innerHTML = cls === 'close' ? '<path d="M5 5l10 10M15 5L5 15"/>' : cls === 'out' ? '<path d="M7 13L14 6M8 6h6v6"/>' : '<path d="M16 10H4M9 5l-5 5 5 5"/>';
  return s;
};

export function buildHome() {
  const letters = (word, from) => h('span.line', {}, [...word].map((c, i) => h('span', { style: `--i:${i + from}` }, c)));
  const me = h('a.me', { href: href('about'), 'aria-label': `${PROFILE.first} ${PROFILE.last}, about me` },
    h('span.stand'), h('span.name', { 'aria-hidden': 'true' }, letters(PROFILE.first, 0), letters(PROFILE.last, 3)), h('span.about-tag', { 'aria-hidden': 'true' }, 'About me'));
  $('#home h1').append(me);
  const cats = CATEGORIES.map((c) => {
    const a = h('a.cat', { href: href(c.id), draggable: 'false' }, h('span.hit'), h('span.label', {}, c.label));
    $('#home nav').append(a);
    return a;
  });
  $('#social').append(...PROFILE.links.map(([t, u]) => h('a', external(u), t)));
  $('#back').prepend(arrow('back'));
  return { me, cats };
}

// Sui telefoni le etichette lunghe vanno a capo vicino alla metà
function twoLines(text) {
  const cuts = [...text.matchAll(/ /g)].map((m) => m.index);
  if (text.length < 15 || !cuts.length) return text;
  const at = cuts.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return [text.slice(0, at), h('br'), text.slice(at)];
}

export function buildPlanets(cat, projects) {
  const nav = h('nav.planets', { 'aria-label': `${cat.label}: projects`, hidden: true });
  const links = projects.map((p) => {
    const a = h('a.planet', { href: href(cat.id, p.id), draggable: 'false' }, h('span.hit'), h('span.tag', {}, h('b', {}, twoLines(p.short)), h('small', {}, p.kind)));
    nav.append(a);
    return a;
  });
  $('#orbits').append(nav);
  return { nav, links };
}

export function showTitle(cat) {
  $('#title').hidden = !cat;
  if (cat) { $('#title h2').textContent = cat.label; $('#title p').textContent = cat.intro; }
}

export function showPanel(route) {
  const el = $('#panel');
  const key = route.view === 'about' ? 'about' : route.item ? `${route.view}/${route.item}` : '';
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  if (!key) { el.classList.remove('open'); el.inert = true; return; }
  const body = route.view === 'about' ? aboutBody() : projectBody(PROJECTS.find((p) => p.id === route.item), route.view);
  el.replaceChildren(
    h('a.close', { href: href(route.view === 'about' ? 'home' : route.view), 'aria-label': 'Close' }, arrow('close')),
    h('div.scroll', { tabindex: '-1' }, body),
  );
  el.classList.toggle('wide', route.view === 'about');
  el.inert = false;
  // Riparte l'animazione di entrata anche passando da una scheda all'altra
  el.classList.remove('open'); void el.offsetWidth; el.classList.add('open');
  el.setAttribute('aria-label', $('h2', el).textContent);
  $('.scroll', el).focus({ preventScroll: true });
}

function projectBody(p, view) {
  const others = p.in.filter((c) => c !== view).map((c) => category(c));
  return [
    p.image && h(p.image.chart ? 'img.chart' : 'img', { src: p.image.src, alt: p.image.alt, width: p.image.w, height: p.image.h }),
    h('h2', {}, p.title),
    h('p.kind', {}, [p.kind, p.year].filter(Boolean).join(', ')),
    p.text.map((t) => h('p', {}, t)),
    p.facts && facts(p.facts),
    h('p.links', {}, p.links.map(([t, u], i) => h(i ? 'a.button' : 'a.button.main', external(u), t, arrow('out')))),
    others.length ? h('p.also', {}, 'Also in ', others.flatMap((c, i) => [i ? ', ' : '', h('a', { href: href(c.id, p.id) }, c.label)])) : null,
  ];
}

function aboutBody() {
  return [
    h('h2', {}, 'About me'),
    h('p.lead', {}, ABOUT.lead),
    ABOUT.sections.map((s) => [h('h3', {}, s.title), (s.text || []).map((t) => h('p', {}, t)), s.facts && facts(s.facts)]),
    h('h3', {}, 'Find me'),
    h('p.links', {}, PROFILE.links.map(([t, u]) => h('a.button', external(u), t, arrow('out')))),
  ];
}

export function buildList() {
  $('#list .inner').append(
    h('h2', {}, `${PROFILE.first} ${PROFILE.last}`),
    h('p.lead', {}, ABOUT.lead, ' ', h('a', { href: href('about'), class: 'needs-3d' }, 'More about me')),
    ...CATEGORIES.map((c) => h('section', {}, h('h3', {}, c.label), h('ul', {}, PROJECTS.filter((p) => p.in.includes(c.id)).map((p) =>
      h('li', {}, h('h4', {}, p.title), h('p.kind', {}, [p.kind, p.year].filter(Boolean).join(', ')), h('p', {}, p.text[0]),
        h('p.inline', {}, p.links.map(([t, u]) => h('a', external(u), t)))))))),
    h('section', {}, h('h3', {}, 'Find me'), h('p.inline', {}, PROFILE.links.map(([t, u]) => h('a', external(u), t)))),
  );
}
