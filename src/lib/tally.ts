import type { Row } from './types';

/** How many people mostly write each language, most common first. */
export function languagesOf(users: Row[]) {
  const count = new Map<string, number>();
  for (const { language } of users) if (language) count.set(language, (count.get(language) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]);
}
