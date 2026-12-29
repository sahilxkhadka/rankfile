import 'server-only';
import { SCORE_PARTS, claudeCommits, claudeShare, type User } from '@pipeline/metrics.mjs';
import settings from '../../config/settings.json';
import { badge } from '@/lib/badge';
import { list, num } from '@/lib/format';
import { at } from '@/lib/site';
import { languagesOf } from '@/lib/tally';
import { WORLD, badges, countryFacts, everybody, rowsOf, totals } from './atlas';
import { asOf } from './brief';

// The numbers in the guides. A guide names one as {{like this}}, so its text stays true after every refresh.

const middle = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) / 2)] ?? 0;
const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

type Bar = [label: string, size: number, shown: string];
/** A bar chart, which the guides draw as one and the plain-text version lists as a table (see guides.ts). */
const bars = (title: string, rows: Bar[], tone = '') => ['```bars ' + tone, title, ...rows.map((row) => row.join(' | ')), '```'].join('\n');
const table = (head: string[], rows: (string | number)[][]) => [head, head.map((_, i) => (i ? '---:' : '---')), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n');

const BANDS: [string, number, number][] = [['Top 100', 0, 100], ['Top 1,000', 0, 1000], ['1,001 to 5,000', 1000, 5000], ['5,001 to 15,000', 5000, 15000], ['Everyone after', 15000, Infinity]];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function gather(): Record<string, string> {
  const all = everybody();
  const top = all.slice(0, 1000);
  const checkedOf = (people: User[]) => people.filter((u) => u.claude);
  const withClaude = (people: User[]) => people.filter((u) => claudeCommits(u) > 0);
  const checked = checkedOf(top), users = withClaude(checked);
  const shares = users.map(claudeShare).filter((value) => value !== null);
  const clear = checked.length - (users.length - shares.length);

  const byLanguage = languagesOf(checkedOf(all)).filter(([, count]) => count >= 100)
    .map(([name, count]) => ({ name, part: withClaude(checkedOf(all).filter((u) => u.language === name)).length / count })).sort((a, b) => b.part - a.part);
  const claudeBands: [string, number, number][] = [['Top 100', 0, 100], ['101 to 500', 100, 500], ['501 to 1,000', 500, 1000], ['1,001 to 2,000', 1000, 2000], ['2,001 to 4,000', 2000, 4000]];

  const places = countryFacts();
  const entry = [...places].sort((a, b) => b.entryFollowers - a.entryFollowers);
  const leaders = [...places.reduce((count, { language = '' }) => count.set(language, (count.get(language) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const [first, second] = leaders;
  const languageBars = (people: User[], title: string) => { const known = people.filter((u) => u.language).length; return bars(title, languagesOf(people).slice(0, 10).map(([name, count]): Bar => [name, count / known, share(count, known)])); };

  /** Each person's own split, so that nobody with a hundred thousand contributions decides it for everyone. */
  const week = (people: User[]) => { const busy = people.filter((u) => u.weekdays.reduce((sum, n) => sum + n, 0) > 100); return DAYS.map((_, i) => middle(busy.map((u) => u.weekdays[i] / u.weekdays.reduce((sum, n) => sum + n, 0)))); };
  const [topWeek, wideWeek] = [week(top), week(all.slice(0, 5000))];
  const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

  const japan = badges('japan'), [example] = rowsOf('japan');
  const points = (key: string) => String(SCORE_PARTS.find((part) => part.key === key)!.weight);
  return {
    asOf: asOf(), people: num(totals().people), countries: String(totals().countries), perCountry: String(settings.candidatesPerCountry), world: String(WORLD),
    reach: points('reach'), consistency: points('consistency'),
    badge: `![An example: ${example.login}'s badge](data:image/svg+xml;base64,${Buffer.from(badge(japan.country, japan.people[example.login])).toString('base64')} "${at(`/badge/japan/${example.login}.svg`)}")`,

    topContributions: num(middle(top.map((u) => u.contributions))), topDays: num(middle(top.map((u) => u.activeDays))), topReviews: num(middle(top.map((u) => u.reviews))),
    top5000Contributions: num(Math.round(middle(all.slice(0, 5000).map((u) => u.contributions)) / 100) * 100),
    medianContributions: num(middle(all.map((u) => u.contributions))), medianDays: num(middle(all.map((u) => u.activeDays))),
    idle: num(all.filter((u) => !u.contributions).length), sharePrivate: share(all.filter((u) => u.private > 0).length, all.length),
    bands: table(['Place in the world', 'Contributions', 'Active days', 'Reviews', 'Followers'], BANDS.map(([label, from, to]) => { const some = all.slice(from, to); return [label, ...(['contributions', 'activeDays', 'reviews', 'followers'] as const).map((key) => num(middle(some.map((u) => u[key]))))]; })),
    streaks: bars('Longest streak of the past year, in days', BANDS.map(([label, from, to]): Bar => { const days = middle(all.slice(from, to).map((u) => u.longestStreak)); return [label, days, `${days} days`]; })),

    claudeChecked: num(checked.length), claudeWith: num(users.length), claudeWithShare: share(users.length, checked.length), claudeMedian: `${Math.round(middle(shares))}%`,
    claudeSplit: bars("Share of public commits that name Claude, among the checked part of the world's top 1,000", ([['None', checked.length - users.length], ['Less than 10%', shares.filter((s) => s < 10).length], ['10% to 50%', shares.filter((s) => s >= 10 && s < 50).length], ['Half or more', shares.filter((s) => s >= 50).length]] as const)
      .map(([label, count]): Bar => [label, count / clear, `${share(count, clear)} of people`]), 'clay'),
    claudeBands: bars('With at least one commit naming Claude', claudeBands.map(([label, from, to]): Bar => { const some = checkedOf(all.slice(from, to)); const part = withClaude(some).length / some.length; return [label, part, percentRound(part)]; }), 'clay'),
    claudeLanguages: bars('With at least one commit naming Claude, for languages with 100 checked people or more', byLanguage.map(({ name, part }): Bar => [name, part, percentRound(part)]), 'clay'),

    hardest: entry[0].name.replace(/^United/, 'the United'), hardestFollowers: num(entry[0].entryFollowers), easyCount: String(entry.filter((place) => place.entryFollowers <= 10).length),
    entry: bars(`Followers of the ${settings.candidatesPerCountry}th most-followed developer`, entry.slice(0, 30).map(({ name, entryFollowers }): Bar => [name, entryFollowers, num(entryFollowers)])),

    firstLanguage: first[0], firstCount: String(first[1]), secondLanguage: second[0], secondCount: String(second[1]),
    languages: languageBars(all, 'Main language of everyone ranked'), topLanguages: languageBars(top, "Main language of the world's top 1,000"),
    otherLanguages: leaders.slice(2).map(([name]) => `- **${name}** in ${list(places.filter((place) => place.language === name).map((place) => place.name))}`).join('\n'),

    weekendTop: percent(topWeek[0] + topWeek[6]),
    weekdays: bars("Share of a person's contributions", [1, 2, 3, 4, 5, 6, 0].map((day): Bar => [DAYS[day], wideWeek[day], percent(wideWeek[day])])),
  };
}
const percentRound = (part: number) => `${Math.round(part * 100)}%`;

let gathered: Record<string, string> | undefined;
export const facts = () => (gathered ??= gather());
