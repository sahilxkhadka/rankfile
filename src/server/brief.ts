import 'server-only';
import { claudeCommits, rankBy, type Row } from '@pipeline/metrics.mjs';
import { list, monthYear, num, who } from '@/lib/format';
import { lensOf } from '@/lib/lenses';
import { languagesOf } from '@/lib/tally';
import { totals } from './atlas';

/** When the numbers are from, as titles and sentences say it. */
export const asOf = () => monthYear(new Date(totals().updatedAt));

/**
 * The facts of a ranking in a few sentences, for readers who came with a question and for the assistants that answer one.
 * `people` are in order, and `whom` names them: "GitHub developers in Japan".
 */
export function brief(people: Row[], whom: string, { languages = true } = {}) {
  const [first, ...next] = people;
  const [busiest] = rankBy(people, lensOf('contributions'));
  const checked = people.filter((u) => u.claude);
  const write = languagesOf(people).slice(0, 3);
  return [
    `As of ${asOf()}, the top-ranked of ${num(people.length)} ${whom} is ${who(first)}, with a score of ${num(first.score)} out of 1,000.`,
    next.length > 1 && `${list(next.slice(0, 2).map(who))} come next.`,
    busiest && `${busiest === first ? 'They also' : who(busiest)} made the most public contributions in the past year: ${num(busiest.contributions)}.`,
    languages && write.length > 2 && `The most common main languages are ${list(write.map(([name, count]) => `${name} (${num(count)} people)`))}.`,
    checked.length >= 20 && `Of the ${num(checked.length)} checked so far, starting from the top, ${num(checked.filter(claudeCommits).length)} have made commits with Claude this year.`,
  ].filter(Boolean).join(' ');
}
