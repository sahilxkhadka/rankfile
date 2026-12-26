import { store } from '@/lib/store';

/** Whether the site's search is open, and whether it ever was. */
export const searching = store({ now: false, ever: false });
export const openSearch = () => searching.set({ now: true, ever: true });
