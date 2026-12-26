export type Part = 'look' | 'theme';

const root = () => document.documentElement;
/** One of the colours in themes.css, as it is right now. For canvases, which can't use the names. */
export const tone = (name: string) => getComputedStyle(root()).getPropertyValue(`--${name}`);
export const wearing = (part: Part) => root().dataset[part];

/** Colours the browser's own bar like the page. */
export const tint = () => document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', tone('sky')));

/** Changes the look or the time of day, for this visit and the next. */
export function wear(part: Part, value: string) {
  const apply = () => { root().dataset[part] = value; tint(); };
  try { localStorage.setItem(part, value); } catch { /* private mode */ }
  if (document.startViewTransition) document.startViewTransition(apply); else apply();
}

/** Calls back after either changes. */
export function onChange(run: () => void) {
  const watcher = new MutationObserver(run);
  watcher.observe(root(), { attributes: true, attributeFilter: ['data-look', 'data-theme'] });
  return () => watcher.disconnect();
}

/** Runs in the page's head, before the first paint, so nobody sees a flash of the wrong colours. */
export const DRESS = `try{const d=document.documentElement.dataset,s=localStorage;d.look=s.getItem('look')||'airport';d.theme=s.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'day')}catch{}`;
