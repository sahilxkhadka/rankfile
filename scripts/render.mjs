#!/usr/bin/env node
// Writes the rankings as Markdown: README.md's generated part and everything in rankings/.
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { cover, dot, place, tab, THEMES, widthOf } from './lib/drawing.mjs';
import { LENSES, cityBoards, claudeCommits, claudeShare, livesIn, rankBy, streakText, totalContributions } from './lib/metrics.mjs';
import { ROOT, countries, loadAll, uniqueUsers, write, writeFolder } from './lib/store.mjs';

const SITE = 'https://rankfile.wanderpx.com';
const all = loadAll();
const people = uniqueUsers(all);
const byName = new Map(countries.map((c) => [c.slug, c]));
const colours = JSON.parse(readFileSync(join(ROOT, 'config/language-colors.json'), 'utf8'));
const files = new Map();

const n = (value) => value.toLocaleString('en-US');
const short = (value) => (value < 1000 ? String(value) : `${(value / 1000).toFixed(value < 9950 ? 1 : 0).replace(/\.0$/, '')}k`);
const signed = (value) => `${value > 0 ? '+' : ''}${n(value)}%`;
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const month = (iso) => new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const cut = (string, most) => ([...string].length > most ? `${[...string].slice(0, most - 1).join('').trimEnd()}…` : string);
// Names are free text: neutralise anything that Markdown, HTML or a mention would act on.
const safe = (string, most = 40) => cut(String(string).replace(/\s+/g, ' ').trim(), most).replace(/[&<>|[\]`*_~\\@:/#!$()]/g, (ch) => `&#${ch.charCodeAt(0)};`);

// ---- Pieces of a page. `up` is the way back to rankings/, since every page shares the pictures in rankings/art. ----

const link = (to, inside) => `<a href="${to}">${inside}</a>`;
const home = (u) => `https://github.com/${u.login}`;
const face = (u, size) => link(home(u), `<img src="https://avatars.githubusercontent.com/u/${u.id}?s=${size * 2}" width="${size}" height="${size}" alt="">`);
const flag = (c, up, size = 16) => `<img src="${posix.join(up, '../docs/flags', `${c.iso.toLowerCase()}.svg`)}" width="${size}" height="${size}" alt="">`;
/** What the last column needs for a table to reach the page's edge (1012 px, or 838 on the front page), from the longest text in each of the others. */
const rest = (columns, page = 1012) => Math.max(120, Math.round(page - 67 - columns.reduce((sum, texts) => sum + 27 + Math.max(...texts.map((t) => widthOf(t, 16))), 0)));
/** Rows of facts and the three people who lead them. HTML, because only HTML can keep a face and its name on one line. */
const firstThree = (columns, rows, width, up) => `<table>
<tr>${columns.map((name) => `<th align="${name === 'People' ? 'right' : 'left'}">${name}</th>`).join('')}<th align="left">First</th><th align="left">Second</th><th align="left">Third${fill(up, width)}</th></tr>
${rows.map(([facts, best]) => `<tr>${facts.map((fact, i) => `<td nowrap${i ? ' align="right"' : ''}>${fact}</td>`).join('')}${[0, 1, 2].map((i) => `<td nowrap>${best[i] ?? ''}</td>`).join('')}</tr>`).join('\n')}
</table>`;
/** The first two places' columns: a face and its margin take the room of a few letters. */
const pair = (lists) => [0, 1].map((i) => ['Second', ...lists.map((users) => (users[i] ? `mmm${users[i].login}` : ''))]);
/** A picture that follows the reader's light or dark theme. */
const picture = (path, alt, size = '') => `<picture><source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img src="${path}-light.svg" alt="${alt}"${size}></picture>`;
/** Stretches a table to the full width of the page where there is room, and takes none where there isn't. */
const fill = (up, width) => `<img align="right" src="${up}art/space.svg" width="${width}" height="1" alt="">`;
const small = (u, size) => face(u, size).replace('<img', '<img align="center"');
const under = (top, below) => `${top}${below ? `<br><sub>${below}</sub>` : ''}`;
const fullName = (u) => (u.name === u.login ? '' : safe(u.name, 24).replaceAll(' ', '&nbsp;'));
const who = (u) => under(`<b>${link(home(u), u.login)}</b>`, fullName(u));
const employer = (u) => {
  const team = u.company.trim().replace(/^[^\p{L}\p{N}@(]+/u, '');
  if (/^(n\/?a|none|null|no|nil|)$/i.test(team)) return '';
  return /^@[\w-]+$/.test(team) ? link(`https://github.com/${team.slice(1)}`, team.slice(1)) : safe(team, 24);
};
/** The part of a location that the page doesn't say already. */
const town = (u, c) => { const first = u.location.split(/[,/|;(·•]/)[0].trim(); return livesIn(first, c.name) ? '' : safe(first, 24); };
const based = (u, c) => (employer(u) ? under(employer(u), town(u, c)) : town(u, c) && `<sub>${town(u, c)}</sub>`);
const project = (u) => (u.topRepo ? under(link(`${home(u)}/${u.topRepo.name}`, safe(u.topRepo.name, 18)), `★ ${short(u.topRepo.stars)}`) : '');
const move = (u, rank) => {
  if (u.before === undefined) return '';
  if (u.before === null) return '<br><sub>new</sub>';
  const by = u.before - rank;
  return by ? `<br><sub>${by > 0 ? '▲' : '▼'}&nbsp;${Math.abs(by)}</sub>` : '';
};
const share = (u) => { const value = claudeShare(u); return value === null ? 'unclear' : `${value}%`; };

/** The number that helps to read each ranking's own. */
const BESIDE = {
  score: ['Contributions', (u) => n(u.contributions)],
  contributions: ['Private', (u) => n(u.private)],
  total: ['Public', (u) => n(u.contributions)],
  claude: ['Of all commits', share],
  streak: ['Active days', (u) => n(u.activeDays)],
  momentum: ['Contributions', (u) => n(u.contributions)],
  reviews: ['Pull requests', (u) => n(u.prs)],
  followers: ['Score', (u) => n(u.score)],
};
const show = (lens, u) => (lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? streakText(u.streak) : n(lens.value(u)));
const HEAD = { claude: 'With Claude', momentum: 'Change' };
const UNIT = { score: 'points', contributions: 'public contributions', total: 'contributions', claude: 'commits with Claude', streak: 'in a row', momentum: 'against the 13 weeks before', reviews: 'reviews', followers: 'followers' };

/** The best three side by side, like the podium in the logo. */
function podium(ranked, lens, up, country) {
  const cells = ranked.slice(0, 3).map((u, i) => {
    const about = [!country ? `${flag(byName.get(u.country), up, 14).replace('<img', '<img align="texttop"')} ${byName.get(u.country).name}` : '', employer(u), country && town(u, country)].filter(Boolean).join(' · ') || '&nbsp;';
    return `<td align="center" valign="top" width="33%"><img src="${up}art/place-${i + 1}.svg" width="40" height="38" alt="Number ${i + 1}"><br><img src="${up}art/space.svg" width="310" height="1" alt=""><br>${face(u, 104)}<br><b>${link(home(u), u.login)}</b><br><sub>${fullName(u) || '&nbsp;'}</sub><br><br><b>${show(lens, u)}</b><br><sub>${UNIT[lens.key]}</sub><br><br><sub>${about}</sub><br><sub>${u.topRepo ? `${link(`${home(u)}/${u.topRepo.name}`, safe(u.topRepo.name, 18))} ★ ${short(u.topRepo.stars)}` : '&nbsp;'}</sub><br><br></td>`;
  });
  return `<table><tr>\n${cells.join('\n')}\n</tr></table>\n`;
}

/** Everyone from `from` to `to`. */
function rows(ranked, lens, up, country, from, to, moves) {
  const [beside, value] = BESIDE[lens.key];
  const shown = ranked.slice(from, to), title = HEAD[lens.key] ?? lens.column;
  const taken = [['mm'], ['mmm'], ['Developer', ...shown.map((u) => `${u.login}m`)], [title, ...shown.map((u) => show(lens, u))], [beside, 'm'], ['Known for', ...shown.map((u) => cut(u.topRepo?.name ?? '', 18))]];
  return [
    `| # | ${'&nbsp;'.repeat(9)} | Developer | ${title} | ${beside} | Known for | ${country ? 'Works at' : 'Country'}${fill(up, rest(taken, up === 'rankings/' ? 820 : 1000))} |`,
    '|:-:|:-:|:--|--:|--:|:--|:--|',
    ...shown.map((u, i) => {
      const at = byName.get(u.country);
      return `| ${from + i + 1}${moves ? move(u, from + i + 1) : ''} | ${face(u, 36)} | ${who(u)} | **${show(lens, u)}** | ${value(u)} | ${project(u)} | ${country ? based(u, country) : `${flag(at, up).replace('<img', '<img align="texttop"')} [${at.name.replace(/^(\S+) (\S+)$/, '$1&nbsp;$2')}](${up}countries/${at.slug}/README.md)`} |`;
    }),
  ].join('\n') + '\n';
}

/** A whole ranking: three on the podium, the next in the open, the rest folded away. */
function list(ranked, lens, up, { country, open = 50, moves = false } = {}) {
  if (!ranked.length) return '_Nobody in this ranking yet._\n';
  const steps = [3, open, 100, 250].filter((step, i, all_) => i < 2 || step > all_[i - 1]);
  const folds = steps.slice(1).flatMap((from, i) => {
    const to = Math.min(steps[i + 2] ?? from, ranked.length);
    return to > from ? [`<details><summary><b>${from + 1} to ${to}</b></summary>\n\n${rows(ranked, lens, up, country, from, to, moves)}\n</details>\n`] : [];
  });
  return [podium(ranked, lens, up, country), ...(ranked.length > 3 ? [rows(ranked, lens, up, country, 3, open, moves)] : []), ...folds].join('\n');
}

const TABS = LENSES.filter((lens) => !lens.listed);
const tabs = (current, lenses, up, folder = '') => `<p align="center">\n${lenses.map((lens) => {
  const image = picture(`${up}art/tabs/${lens.key}${lens === current ? '-on' : ''}`, lens.title);
  return lens === current ? image : link(`${folder}${fileOf(lens)}`, image);
}).join('\n')}\n</p>\n`;
const fileOf = (lens) => (lens.key === 'score' ? 'README.md' : `${lens.key}.md`);
// GitHub leaves pictures out when it narrows a column, so spaces after the name hold their room.
const named = (u) => `${small(u, 24)}&nbsp;${link(home(u), u.login)}${'&nbsp;'.repeat(5)}`;

const NOTES = {
  score: (up) => `The score is out of 1,000: steady days, volume, teamwork, followers and stars. [How it works](${up}../docs/method.md)`,
  contributions: () => 'Public contributions in the past year: commits, pull requests, issues and reviews.',
  total: () => 'Public and private contributions in the past year. The private ones show only for people who share them on GitHub.',
  claude: (up) => `Public commits in the past year that name Claude as co-author. We check the highest-ranked people first, so not everyone is counted yet. [How it works](${up}../docs/method.md#commits-with-claude)`,
  streak: () => 'Days in a row with a contribution. GitHub shows one year, so 365+ is the most we can see.',
  momentum: () => 'The last 13 weeks compared with the 13 before. A week counts up to 100 contributions, so a script can\'t fake a surge.',
  reviews: () => 'Pull requests reviewed in the past year.',
  followers: () => 'Followers on GitHub today.',
};

/** Weeks of a group as one skyline. A person counts up to 100 a week, or a few scripts would draw it. The first and last week are cut short, so they are left out. */
const skyline = (users) => users[0].weeks.map((_, i) => users.reduce((sum, u) => sum + Math.min(u.weeks[i] ?? 0, 100), 0)).slice(1, -1);
const languagesOf = (users) => Object.entries(Object.groupBy(users.filter((u) => u.language), (u) => u.language)).sort((a, b) => b[1].length - a[1].length);
const claudeFact = (users) => {
  const checked = users.filter((u) => u.claude);
  return checked.length ? [[`${n(checked.filter((u) => claudeCommits(u) > 0).length)} of ${n(checked.length)}`, 'checked use Claude', true]] : [];
};
function draw(folder, page) {
  for (const theme of Object.keys(THEMES)) files.set(`${folder}/cover-${theme}.svg`, cover(page, theme));
}

// ---- Shared pictures ----

for (const i of [1, 2, 3]) files.set(`art/place-${i}.svg`, place(i));
files.set('art/space.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>\n');
for (const theme of Object.keys(THEMES)) {
  for (const lens of LENSES) {
    const label = lens.key === 'total' ? 'With private' : lens.title;
    files.set(`art/tabs/${lens.key}-${theme}.svg`, tab(label, false, theme));
    files.set(`art/tabs/${lens.key}-on-${theme}.svg`, tab(label, true, theme));
  }
}
for (const [key, label] of Object.entries({ website: 'Open Rankfile', world: 'World rankings', countries: 'Countries', guides: 'Guides', method: 'How it works' })) {
  for (const theme of Object.keys(THEMES)) files.set(`art/links/${key}-${theme}.svg`, tab(label, key === 'website', theme));
}
const slugOf = (language) => language.toLowerCase().replace(/\+/g, 'p').replace(/#/g, 'sharp').replace(/[^a-z0-9]+/g, '-');
const language = (name, up) => {
  const file = `art/languages/${slugOf(name)}.svg`;
  files.set(file, dot(colours[name] ?? '#8b949e'));
  return `<img src="${up}${file}" width="12" height="12" alt="">&nbsp;${safe(name)}`;
};

// ---- Country pages ----

const regions = Object.groupBy(all, (c) => c.region);
for (const c of all) {
  const up = '../../', folder = `countries/${c.slug}`;
  const languages = languagesOf(c.users);
  const cities = cityBoards(c.users, c.cities).slice(0, 10);
  const spoken = languages.reduce((sum, [, users]) => sum + users.length, 0);
  draw(folder, {
    flag: readFileSync(join(ROOT, `docs/flags/${c.iso.toLowerCase()}.svg`), 'utf8'), title: c.name, weeks: skyline(c.users),
    line: `The top ${n(c.users.length)} GitHub developers, ${month(c.updatedAt)}`,
    facts: [[n(c.developers), 'developers on GitHub'], [n(c.entryFollowers), 'followers to get in'], ...(languages[0] ? [[languages[0][0], 'most used language']] : []), ...claudeFact(c.users)],
  });
  const head = (lens) => `<p align="center">${picture('cover', `${c.name}: the top ${c.users.length} GitHub developers`, ' width="100%"')}</p>

${tabs(lens, TABS, up)}
<p align="center"><sub>${link(`${SITE}/country/${c.slug}/`, `${c.name} on the website`)} &nbsp;·&nbsp; ${link(`${up}world/README.md`, 'World rankings')} &nbsp;·&nbsp; ${link(`${up}../README.md#countries`, 'All countries')} &nbsp;·&nbsp; Updated ${day(c.updatedAt)}</sub></p>

${NOTES[lens.key](up)}${lens.key !== 'score' && c.users.length > 100 ? ' These are the first 100.' : ''}
`;
  const board = (title, column, entries) => (entries.length ? `## ${title}\n\n${firstThree([column, 'People'], entries.map(([name, users]) => [[name, users.length], users.slice(0, 3).map(named)]), rest([[column, ...entries.map(([, , plain]) => plain)], ['People'], ...pair(entries.map(([, users]) => users))]), up)}\n` : '');
  const extra = LENSES.filter((lens) => lens.listed).map((lens) => [lens, rankBy([...c.users], lens).slice(0, 3)]).filter(([, best]) => best.length);
  for (const lens of TABS) {
    const ranked = lens.key === 'score' ? c.users : rankBy([...c.users], lens).slice(0, 100);
    files.set(`${folder}/${fileOf(lens)}`, `${head(lens)}
${list(ranked, lens, up, { country: c, moves: lens.key === 'score' })}
${lens.key !== 'score' ? '' : `${board('Languages', 'Language', languages.slice(0, 8).map(([name, users]) => [`${language(name, up)}&nbsp;<sub>${Math.round((users.length / spoken) * 100)}%</sub>&nbsp;&nbsp;`, users, `mm${name}25`]))}
${board('Cities', 'City', cities.map((city) => [safe(city.name).replaceAll(' ', '&nbsp;'), c.users.filter((u) => livesIn(u.location, city.name)), city.name]))}
## Also leading

${firstThree([''], extra.map(([other, best]) => [[`<b>${other.title === 'Streak' ? 'Longest streak' : other.title === 'Rising' ? 'Rising fastest' : 'Most reviews'}</b>`], best.map((u) => `${named(u)}<br><sub>${show(other, u)}</sub>`)]), rest([['Longest streak'], ...pair(extra.map(([, best]) => best))]), up)}

## On this list?

Put your place on your profile. The badge follows the ranking by itself. [Get yours](${SITE}/guides/github-rank-badge/)

[![${c.users[0].login} is number one in ${c.name}](${SITE}/badge/${c.slug}/${c.users[0].login}.svg)](${SITE}/dev/${c.slug}/${c.users[0].login}/)

Not on it? [Add yourself](${up}../docs/method.md#not-on-the-list), no following needed.

## More of ${c.region === 'Americas' ? 'the Americas' : c.region}

${regions[c.region].filter((other) => other !== c).map((other) => `[${other.name}](../${other.slug}/README.md)`).join(' · ')}
`}`);
  }
}

// ---- World pages ----

const newest = all.map((c) => c.updatedAt).sort().at(-1);
draw('world', { title: 'The world', line: `The top 100 of ${n(people.length)} GitHub developers, ${month(newest)}`, facts: [[n(all.length), 'countries'], [n(people.length), 'people ranked'], [languagesOf(people)[0][0], 'most used language'], ...claudeFact(people)], weeks: skyline(people) });
for (const lens of LENSES) {
  files.set(`world/${fileOf(lens)}`, `<p align="center">${picture('cover', 'The world: the top 100 GitHub developers', ' width="100%"')}</p>

${tabs(lens, LENSES, '../')}
<p align="center"><sub>${link(`${SITE}/rankings/`, 'World rankings on the website')} &nbsp;·&nbsp; ${link('../../README.md#countries', 'All countries')} &nbsp;·&nbsp; Updated ${day(newest)}</sub></p>

${NOTES[lens.key]('../')}

${list(rankBy([...people], lens).slice(0, 100), lens, '../')}`);
}
writeFolder('rankings', files);

// ---- README.md ----

const up = 'rankings/';
const grid = (list_) => {
  const cells = list_.map((c, i) => `<td width="33%">${flag(c, up, 20).replace('<img', '<img align="texttop"')} <b>${link(`${up}countries/${c.slug}/README.md`, c.name)}</b><br><sub>${face(c.users[0], 16).replace('<img', '<img align="texttop"')} ${c.users[0].login}</sub>${i < 3 ? fill(up, 250) : ''}</td>`);
  while (cells.length % 3) cells.push(`<td width="33%">${cells.length < 3 ? fill(up, 250) : ''}</td>`);
  return `<table>\n${Array.from({ length: cells.length / 3 }, (_, i) => `<tr>${cells.slice(3 * i, 3 * i + 3).join('')}</tr>`).join('\n')}\n</table>`;
};
const [score, claude] = ['score', 'claude'].map((key) => LENSES.find((lens) => lens.key === key));
const block = `
## The world's top ten

${tabs(score, LENSES, up, `${up}world/`)}
${list(rankBy([...people], score).slice(0, 10), score, up, { open: 10 })}
## Most commits with Claude

${podium(rankBy([...people], claude), claude, up)}
[See the top 100](${up}world/claude.md)

## Countries

**${n(people.length)} developers** in **${all.length} countries**, refreshed on ${day(newest)}. The face beside each country is its number one.

${Object.keys(regions).sort().map((region) => `### ${region}\n\n${grid(regions[region])}`).join('\n\n')}
`;
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
write('README.md', readme.replace(/(<!-- rankings:start -->)[\s\S]*(<!-- rankings:end -->)/, (_, a, b) => `${a}\n${block}\n${b}`));
console.log(`Rendered ${all.length} countries, ${people.length} people, ${files.size} files`);
