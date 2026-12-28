import { claudeCommits, type Row } from '@pipeline/metrics.mjs';
import { claudeUnclear } from '@/lib/format';

const COLUMNS: [string, (u: Row, rank: number) => string | number | null | undefined][] = [
  ['rank', (_, rank) => rank], ['username', (u) => u.login], ['name', (u) => u.name], ['country', (u) => u.country], ['language', (u) => u.language],
  ['score', (u) => u.score], ['public_contributions', (u) => u.contributions], ['private_contributions', (u) => u.private], ['active_days', (u) => u.activeDays],
  ['streak_days', (u) => u.streak], ['change_percent', (u) => u.momentum], ['reviews', (u) => u.reviews], ['stars', (u) => u.stars], ['followers', (u) => u.followers],
  ['commits_with_claude', (u) => (u.claude && !claudeUnclear(u) ? claudeCommits(u) : '')], ['profile', (u) => `https://github.com/${u.login}`],
];

// Names are free text, and a spreadsheet would run one that starts like a formula.
const cell = (value: string | number | null | undefined) => {
  const text = typeof value === 'string' ? value.replace(/^(?=[=+\-@\t\r])/, "'") : String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** A ranking as a spreadsheet. The mark in front tells Excel that it is UTF-8. */
export const csv = (users: Row[], places: Map<string, number>) =>
  `\ufeff${[COLUMNS.map(([name]) => name), ...users.map((u) => COLUMNS.map(([, of]) => cell(of(u, places.get(u.login)!))))].map((row) => row.join(',')).join('\r\n')}\r\n`;
