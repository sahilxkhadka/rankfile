/** The last few things opened from search. They stay in this browser. */
export type Recent = { key: string; to: string; title: string; note: string; id?: number; iso?: string };

export function recents(): Recent[] {
  try { return (JSON.parse(localStorage.getItem('recent') ?? '[]') as Recent[]).filter((r) => typeof r?.to === 'string' && typeof r.title === 'string'); } catch { return []; }
}

export function remember({ key, to, title, note, id, iso }: Recent) {
  try { localStorage.setItem('recent', JSON.stringify([{ key, to, title, note, id, iso }, ...recents().filter((r) => r.key !== key)].slice(0, 5))); } catch { /* private mode */ }
}
