import { store } from '@/lib/store';

/** Whether the site's search is open, whether it ever was, and what its box starts with. */
export const searching = store({ now: false, ever: false, text: '' });
export const openSearch = (text = '') => searching.set({ now: true, ever: true, text });
export const closeSearch = () => searching.set({ ...searching.get(), now: false });
