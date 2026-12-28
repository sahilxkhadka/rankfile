#!/usr/bin/env node
// Writes the rankings as Markdown: README.md's generated part and rankings/.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LENSES, totalContributions, cityBoards, claudeCommits, claudeShare, livesIn, rankBy, sparkline, streakDays, streakText } from './lib/metrics.mjs';
import { ROOT, countries, loadAll, uniqueUsers, write } from './lib/store.mjs';

const all = loadAll();
const people = uniqueUsers(all);
const byName = new Map(countries.map((c) => [c.slug, c]));
const n = (value) => value.toLocaleString('en-US');
const flag = (iso) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
// Names are free text: neutralise anything that Markdown, HTML or a mention would act on.
const safe = (text) =>
  String(text).replace(/[\r\n]+/g, ' ').replace(/[&<>|[\]`*_~\\@:/#!$()]/g, (ch) => `&#${ch.charCodeAt(0)};`).slice(0, 400);
const person = (u) =>
  `<a href="https://github.com/${u.login}"><img src="https://avatars.githubusercontent.com/u/${u.id}?s=48" width="24" height="24" alt=""></a> [${u.login}](https://github.com/${u.login})${u.name !== u.login ? `<br><sub>${safe(u.name)}</sub>` : ''}`;
const claudeCell = (u) => {
  if (!u.claude) return '·';
  const share = claudeShare(u);
  if (share === null) return 'unclear';
  return `${n(claudeCommits(u))}${share ? ` <sub>${share}%</sub>` : ''}`;
};
const moveCell = (u, rank) => {
  if (u.before === undefined) return '';
  if (u.before === null) return ' <sub>new</sub>';
  const move = u.before - rank;
  return move > 0 ? ` <sub>▲${move}</sub>` : move < 0 ? ` <sub>▼${-move}</sub>` : '';
};
const signed = (value) => `${value > 0 ? '+' : ''}${n(value)}%`;
const show = (lens, u) => (lens.key === 'claude' ? claudeCell(u) : lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? streakText(u.streak) : n(lens.value(u)));
const day = (iso) => iso.slice(0, 10);

function lensTable(users, lens, limit, withCountry) {
  const rows = rankBy([...users], lens).slice(0, limit);
  if (!rows.length) return '_Nobody in this ranking yet._\n';
  const counts = (lens.within ?? lens.key) === 'contributions';
  return [
    `| # | Developer |${withCountry ? ' Country |' : ''} ${lens.column} |${counts ? ` ${lens.within ? 'Public | ' : ''}Private |` : ''} Year |`,
    `|--:|:--|${withCountry ? ':--|' : ''}--:|${counts ? (lens.within ? '--:|--:|' : '--:|') : ''}:--|`,
    ...rows.map((u, i) => {
      const c = byName.get(u.country);
      return `| ${i + 1} | ${person(u)} |${withCountry ? ` ${flag(c.iso)} [${c.name}](${withCountry}${c.slug}.md) |` : ''} **${show(lens, u)}** |${counts ? ` ${lens.within ? `${n(u.contributions)} | ` : ''}${n(u.private)} |` : ''} ${sparkline(u.weeks)} |`;
    }),
  ].join('\n') + '\n';
}

for (const c of all) {
  const scanned = c.users.filter((u) => u.claude);
  const using = scanned.filter((u) => claudeCommits(u) > 0).length;
  const cities = cityBoards(c.users, c.cities).slice(0, 12);
  const rest = LENSES.filter((lens) => lens.key !== 'score');
  write(`rankings/countries/${c.slug}.md`, `# ${flag(c.iso)} GitHub rankings: ${c.name}

${n(c.users.length)} ranked out of ${n(c.developers)} developers who list ${c.name} on GitHub. Entry needs about ${n(c.entryFollowers)} followers. Updated ${day(c.updatedAt)}.
${scanned.length ? `\n${using} of the ${scanned.length} people checked so far published commits co-authored with Claude in the past year.\n` : ''}
[All countries](../../README.md#countries) · [World rankings](../world/score.md) · [How the score works](../../docs/method.md)

| # | Developer | Score | Public contributions | Total | Streak (days) | Change | Reviews | Followers | With Claude | Year |
|--:|:--|--:|--:|--:|--:|--:|--:|--:|--:|:--|
${c.users.map((u, i) => `| ${i + 1}${moveCell(u, i + 1)} | ${person(u)} | **${u.score}** | ${n(u.contributions)} | ${n(totalContributions(u))} | ${streakDays(u.streak)} | ${signed(u.momentum)} | ${n(u.reviews)} | ${n(u.followers)} | ${claudeCell(u)} | ${sparkline(u.weeks)} |`).join('\n')}

"Total" adds the private contributions that people choose to share on GitHub. "Change" compares the last 13 weeks with the 13 before. "With Claude" counts public commits from the past year that carry Claude's co-author trailer. A dot means not checked yet, and "unclear" means other people's copies of the commits drown out the real number.

## Other rankings

${rest.map((lens) => `<details><summary>${lens.title}</summary>\n\n${lensTable(c.users, lens, 25)}\n</details>`).join('\n\n')}
${cities.length ? `
## By city

${cities.map((city) => `<details><summary>${city.name} (${city.count})</summary>\n\n${lensTable(c.users.filter((u) => livesIn(u.location, city.name)), LENSES[0], 25)}\n</details>`).join('\n\n')}
` : ''}`);
}

for (const lens of LENSES) {
  write(`rankings/world/${lens.key}.md`, `# 🌍 World rankings: ${lens.title}

${LENSES.map((l) => (l === lens ? `**${l.title}**` : `[${l.title}](${l.key}.md)`)).join(' · ')}

Top 100 of ${n(people.length)} ranked developers in ${all.length} countries.

${lensTable(people, lens, 100, '../countries/')}`);
}

const score = LENSES[0];
const claude = LENSES.find((l) => l.key === 'claude');
const regions = Object.groupBy(all, (c) => c.region);
const block = `
**${n(people.length)} developers** ranked across **${all.length} countries**. Last refresh: ${all.length ? day(all.map((c) => c.updatedAt).sort().at(-1)) : 'not yet'}.

### World rankings

${LENSES.map((l) => `[${l.title}](rankings/world/${l.key}.md)`).join(' · ')}

### Top 10 in the world

${lensTable(people, score, 10, 'rankings/countries/')}
### Top 10 with Claude

${lensTable(people, claude, 10, 'rankings/countries/')}
### Countries

${Object.keys(regions).sort().map((region) => `<details${region === 'Asia' ? ' open' : ''}><summary><b>${region}</b> (${regions[region].length})</summary>

| Country | Developers | Number one | Score | Using Claude |
|:--|--:|:--|--:|--:|
${regions[region].map((c) => {
  const top = c.users[0];
  const scanned = c.users.filter((u) => u.claude);
  const using = scanned.filter((u) => claudeCommits(u) > 0).length;
  return `| ${flag(c.iso)} [${c.name}](rankings/countries/${c.slug}.md) | ${n(c.developers)} | [${top.login}](https://github.com/${top.login}) | ${top.score} | ${scanned.length ? `${using} of ${scanned.length}` : '·'} |`;
}).join('\n')}

</details>`).join('\n\n')}
`;
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
write('README.md', readme.replace(/(<!-- rankings:start -->)[\s\S]*(<!-- rankings:end -->)/, (_, a, b) => `${a}\n${block}\n${b}`));
console.log(`Rendered ${all.length} countries, ${people.length} people`);
