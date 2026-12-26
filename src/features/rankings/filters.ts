import { lensOf } from '@/lib/lenses';
import { useQuery } from '@/lib/query';

/** The ranking and its filters live in the address, so a view can be shared and the back button returns to it. */
export function useFilters() {
  const [query, set] = useQuery();
  return { get: (key: string) => query.get(key) ?? '', set, lens: lensOf(query.get('by')) };
}
export type Filters = ReturnType<typeof useFilters>;

export const every = (label: string, values: string[]) => [{ value: '', label }, ...values.map((value) => ({ value, label: value }))];
