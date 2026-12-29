import { day } from '@/lib/format';

const WEEK = 7 * 86400000;

/** The Sunday each week began on. The last week is the one the data was collected in. */
export function weekStarts(count: number, updatedAt: string) {
  const now = new Date(updatedAt);
  const sunday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - now.getUTCDay());
  return Array.from({ length: count }, (_, i) => new Date(sunday - (count - 1 - i) * WEEK));
}
export const weekName = (start: Date) => `week of ${day(start)}`;
export const busiest = (weeks: number[]) => weeks.indexOf(Math.max(...weeks));

export const yearTitle = (weeks: number[], updatedAt: string) => (weeks.some(Boolean) ? `Busiest in the ${weekName(weekStarts(weeks.length, updatedAt)[busiest(weeks)])}` : 'A quiet year');
