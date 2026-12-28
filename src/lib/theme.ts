const root = () => document.documentElement;
/** One of the colours in themes.css, as it is right now. For canvases, which can't use the names. */
export const tone = (name: string) => getComputedStyle(root()).getPropertyValue(`--${name}`);

/** Colours the browser's own bar like the page. */
export const tint = () => document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', tone('sky')));

/** Switches between day and night, for this visit and the next. */
export function flip() {
  const next = root().dataset.theme === 'night' ? 'day' : 'night';
  const apply = () => { root().dataset.theme = next; tint(); };
  try { localStorage.setItem('theme', next); } catch { /* private mode */ }
  if (document.startViewTransition) document.startViewTransition(apply); else apply();
}

/** Calls back after a switch. */
export function onChange(run: () => void) {
  const watcher = new MutationObserver(run);
  watcher.observe(root(), { attributes: true, attributeFilter: ['data-theme'] });
  return () => watcher.disconnect();
}

/** Runs in the page's head, before the first paint, so nobody sees a flash of the wrong colours. */
export const DRESS = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'day')}catch{}`;
