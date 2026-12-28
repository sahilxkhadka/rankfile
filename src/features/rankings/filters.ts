import { lensOf } from '@/lib/lenses';
import { useQuery } from '@/lib/query';

/** The ranking and its filters live in the address, so a view can be shared and the back button returns to it. */
export function useFilters() {
  const [query, set] = useQuery();
  return { get: (key: string) => query.get(key) ?? '', set, lens: lensOf(query.get('by')) };
}
export type Filters = ReturnType<typeof useFilters>;

/** Choices for a picker, with a way back to all of them first. */
export const every = (label: string, choices: { name: string; count?: number }[]) => [{ value: '', label }, ...choices.map(({ name, count }) => ({ value: name, label: name, note: count === undefined ? undefined : String(count) }))];
