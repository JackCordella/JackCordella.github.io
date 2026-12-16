// Indirizzi delle viste: #/  #/about  #/list  #/categoria  #/categoria/progetto
import { CATEGORIES, PROJECTS } from '../data/content.js';

export function parse(hash = location.hash) {
  const [view = '', item = ''] = decodeURIComponent(hash.replace(/^#\/?/, '')).split('/');
  if (view === 'about' || view === 'list') return { view, item: null };
  if (CATEGORIES.some((c) => c.id === view)) {
    const ok = PROJECTS.some((p) => p.id === item && p.in.includes(view));
    return { view, item: ok ? item : null };
  }
  return { view: 'home', item: null };
}

export const href = (view, item) => (view === 'home' ? '#/' : `#/${view}${item ? `/${item}` : ''}`);
export const go = (view, item) => { location.hash = href(view, item); };
// Livello superiore: dal progetto alla categoria, dalla categoria alla home
export const up = (r) => (r.item ? go(r.view) : go('home'));
export const listen = (fn) => addEventListener('hashchange', () => fn(parse()));
