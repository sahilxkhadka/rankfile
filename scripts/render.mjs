#!/usr/bin/env node
// Writes the rankings as Markdown: README.md's generated part and everything in rankings/.
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { chip, cover, dot, place, smallCover, tab, THEMES } from './lib/drawing.mjs';
import { LENSES, cityBoards, claudeCommits, claudeShare, livesIn, rankBy, streakText, totalContributions } from './lib/metrics.mjs';
import { PROJECT_LISTS, SORTS, inList, leadOf } from './lib/projects.mjs';
import { ROOT, countries, loadAll, loadProjects, uniqueUsers, write, writeFolder } from './lib/store.mjs';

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
// Long words get places to break, or they would push a table off a phone's screen.
const safe = (string, most = 40) => bend(cut(String(string).replace(/\s+/g, ' ').trim(), most), 10).replace(/[&<>|[\]`*_~\\@:/#!$()]/g, (ch) => `&#${ch.charCodeAt(0)};`).replaceAll(BREAK, '<wbr>');
const BREAK = '\u200b';
const bend = (string, most) => string.replace(/[^\s-]+/g, (word) => (word.length > most ? word.match(new RegExp(`.{1,${Math.ceil(word.length / Math.ceil(word.length / most))}}`, 'gu')).join(BREAK) : word));

// ---- Pieces of a page. `up` is the way back to rankings/, since every page shares the pictures in rankings/art. ----

const link = (to, inside) => `<a href="${to}">${inside}</a>`;
const home = (u) => `https://github.com/${u.login}`;
const face = (u, size) => link(home(u), `<img src="https://avatars.githubusercontent.com/u/${u.id}?s=${size * 2}" width="${size}" height="${size}" alt="">`);
const flag = (c, up, size = 16) => `<img src="${posix.join(up, '../docs/flags', `${c.iso.toLowerCase()}.svg`)}" width="${size}" height="${size}" alt="">`;
const flagOf = (c) => readFileSync(join(ROOT, `docs/flags/${c.iso.toLowerCase()}.svg`), 'utf8');
/** A picture that follows the reader's light or dark theme. With `phone`, narrow screens get a drawing of their own. */
const picture = (path, alt, { size = '', phone = false } = {}) => `<picture>${phone ? `<source media="(max-width: 767px) and (prefers-color-scheme: dark)" srcset="${path}-small-dark.svg"><source media="(max-width: 767px)" srcset="${path}-small-light.svg">` : ''}<source media="(prefers-color-scheme: dark)" srcset="${path}-dark.svg"><img src="${path}-light.svg" alt="${alt}"${size}></picture>`;
/** Takes all the room that the other columns leave, so a table is as wide as the screen, whatever the screen. */
const fill = (up, width = 1000) => `<img align="right" src="${up}art/space.svg" width="${width}" height="1" alt="">`;
const hold = (times) => '&nbsp;'.repeat(times);
const login = (u, most = 9) => bend(u.login, most).replaceAll(BREAK, '<wbr>');
/** A face and a name that stay together: GitHub shows <kbd> as one small box, which is all it has against a line break. */
const named = (u, more = '') => `<kbd>${face(u, 20).replace('<img', '<img align="center"')}&nbsp;${link(home(u), login(u))}${more && `&nbsp;${more}`}</kbd>`;
const fullName = (u) => (u.name === u.login ? '' : safe(u.name, 24));
const employer = (u) => {
  const team = u.company.trim().replace(/^[^\p{L}\p{N}@(]+/u, '');
  if (/^(n\/?a|none|null|no|nil|)$/i.test(team)) return '';
  return /^@[\w-]+$/.test(team) ? link(`https://github.com/${team.slice(1)}`, bend(team.slice(1), 10).replaceAll(BREAK, '<wbr>')) : safe(team, 24);
};
/** The part of a location that the page doesn't say already. */
const town = (u, c) => { const first = u.location.split(/[,/|;(·•]/)[0].trim(); return livesIn(first, c.name) ? '' : safe(first, 24); };
const project = (u) => (u.topRepo ? `${link(`${home(u)}/${u.topRepo.name}`, safe(u.topRepo.name, 18))} ★&nbsp;${short(u.topRepo.stars)}` : '');
const move = (u, rank) => {
  if (u.before === undefined) return '';
  if (u.before === null) return 'new';
  const by = u.before - rank;
  return by ? `${by > 0 ? '▲' : '▼'}&nbsp;${Math.abs(by)}` : '';
};
const nation = (u, up) => { const at = byName.get(u.country); return `${flag(at, up, 14).replace('<img', '<img align="texttop"')}&nbsp;${link(`${up}countries/${at.slug}/README.md`, at.name)}`; };
const share = (u) => { const value = claudeShare(u); return value === null ? 'unclear' : `${value}%`; };

/** The number that helps to read each ranking's own. */
const BESIDE = {
  score: ['Contributions', (u) => n(u.contributions)],
  contributions: ['Private', (u) => n(u.private)],
  total: ['Public', (u) => n(u.contributions)],
  claude: ['Share of all', share],
  streak: ['Active days', (u) => n(u.activeDays)],
  momentum: ['Contributions', (u) => n(u.contributions)],
  reviews: ['Pull requests', (u) => n(u.prs)],
  followers: ['Score', (u) => n(u.score)],
};
const show = (lens, u) => (lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? streakText(u.streak) : n(lens.value(u)));
// Short, so a phone has room for the names.
const HEAD = { contributions: 'Public', total: 'Total', claude: 'Commits', momentum: 'Change' };
const UNIT = { score: 'points', contributions: 'public contributions', total: 'contributions', claude: 'commits with Claude', streak: 'in a row', momentum: 'against the 13 weeks before', reviews: 'reviews', followers: 'followers' };

/** The best three side by side, like the podium in the logo. */
function podium(ranked, lens, up, country) {
  const cells = ranked.slice(0, 3).map((u, i) => {
    const about = [!country && nation(u, up), employer(u), country && town(u, country)].filter(Boolean).join(' · ') || '&nbsp;';
    return `<td align="center" valign="top" width="33%"><img src="${up}art/place-${i + 1}.svg" width="40" height="38" alt="Number ${i + 1}"><br><img src="${up}art/space.svg" width="310" height="1" alt=""><br>${face(u, 104)}<br><b>${link(home(u), login(u, 8))}</b><br><sub>${fullName(u) || '&nbsp;'}</sub><br><br><b>${show(lens, u)}</b><br><sub>${UNIT[lens.key]}</sub><br><br><sub>${about}</sub><br><sub>${project(u) || '&nbsp;'}</sub><br><br></td>`;
  });
  return `<table><tr>\n${cells.join('\n')}\n</tr></table>\n`;
}

/** Everyone from `from` to `to`: one line for the name, one for what is known about them, which wraps on a phone. */
function rows(ranked, lens, up, country, from, to, moves) {
  const [beside, value] = BESIDE[lens.key];
  return `<table>
<tr><th align="left">#${hold(12)}</th><th align="left">Developer${fill(up)}</th><th align="right" nowrap>${HEAD[lens.key] ?? lens.column}<br><sub>${beside}</sub></th></tr>
${ranked.slice(from, to).map((u, i) => {
    const rank = from + i + 1;
    const about = [moves && move(u, rank), !country && nation(u, up), project(u), employer(u), country && town(u, country)].filter(Boolean).join(' · ');
    return `<tr><td align="right" nowrap>${rank}${hold(2)}${face(u, 36).replace('<img', '<img align="center"')}</td><td><b>${link(home(u), login(u))}</b>${about ? `<br><sub>${about}</sub>` : ''}</td><td align="right" nowrap><b>${show(lens, u)}</b><br><sub>${value(u)}</sub></td></tr>`;
  }).join('\n')}
</table>
`;
}

/** Languages or cities, two beside each other, each with the three people who lead it. They stand in a line, or below each other on a phone. */
function cards(entries, up) {
  const cells = entries.map(([title, size, users], i) => `<td width="50%" valign="top"><b>${title}</b>&nbsp;<sub>${size}</sub>${i < 2 ? fill(up, 470) : ''}<br>${users.slice(0, 3).map((u) => named(u)).join(' ')}</td>`);
  if (cells.length % 2) cells.push(`<td width="50%">${cells.length < 2 ? fill(up, 470) : ''}</td>`);
  return `<table>\n${Array.from({ length: cells.length / 2 }, (_, i) => `<tr>${cells[2 * i]}${cells[2 * i + 1]}</tr>`).join('\n')}\n</table>`;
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
  for (const theme of Object.keys(THEMES)) {
    files.set(`${folder}/cover-${theme}.svg`, cover(page, theme));
    files.set(`${folder}/cover-small-${theme}.svg`, smallCover(page, theme));
  }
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
for (const [key, label] of Object.entries({ website: 'Open Rankfile', world: 'World rankings', countries: 'Countries', projects: 'Projects', guides: 'Guides', method: 'How it works' })) {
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
    flag: flagOf(c), title: c.name, weeks: skyline(c.users),
    line: `The top ${n(c.users.length)} GitHub developers, ${month(c.updatedAt)}`,
    facts: [[n(c.developers), 'developers on GitHub'], [n(c.entryFollowers), 'followers to get in'], ...(languages[0] ? [[languages[0][0], 'most used language']] : []), ...claudeFact(c.users)],
  });
  const head = (lens) => `<p align="center">${picture('cover', `${c.name}: the top ${c.users.length} GitHub developers`, { size: ' width="100%"', phone: true })}</p>

${tabs(lens, TABS, up)}
<p align="center"><sub>${link(`${SITE}/country/${c.slug}/`, `${c.name} on the website`)} &nbsp;·&nbsp; ${link(`${up}world/README.md`, 'World rankings')} &nbsp;·&nbsp; ${link(`${up}../README.md#countries`, 'All countries')} &nbsp;·&nbsp; Updated ${day(c.updatedAt)}</sub></p>

${NOTES[lens.key](up)}${lens.key !== 'score' && c.users.length > 100 ? ' These are the first 100.' : ''}
`;
  const board = (title, entries) => (entries.length ? `## ${title}\n\n${cards(entries, up)}\n` : '');
  const extra = LENSES.filter((lens) => lens.listed).map((lens) => [lens, rankBy([...c.users], lens).slice(0, 3)]).filter(([, best]) => best.length);
  for (const lens of TABS) {
    const ranked = lens.key === 'score' ? c.users : rankBy([...c.users], lens).slice(0, 100);
    files.set(`${folder}/${fileOf(lens)}`, `${head(lens)}
${list(ranked, lens, up, { country: c, moves: lens.key === 'score' })}
${lens.key !== 'score' ? '' : `${board('Languages', languages.slice(0, 8).map(([name, users]) => [language(name, up), `${Math.round((users.length / spoken) * 100)}%`, users]))}
${board('Cities', cities.map((city) => { const users = c.users.filter((u) => livesIn(u.location, city.name)); return [safe(city.name), `${users.length} ${users.length === 1 ? 'person' : 'people'}`, users]; }))}
## Also leading

<table>
${extra.map(([other, best], i) => `<tr><td><b>${other.title === 'Streak' ? 'Longest streak' : other.title === 'Rising' ? 'Rising fastest' : 'Most reviews'}</b></td><td>${best.map((u) => `${named(u, show(other, u).replaceAll(' ', '&nbsp;'))}`).join(' ')}${i ? '' : fill(up, 840)}</td></tr>`).join('\n')}
</table>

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
  files.set(`world/${fileOf(lens)}`, `<p align="center">${picture('cover', 'The world: the top 100 GitHub developers', { size: ' width="100%"', phone: true })}</p>

${tabs(lens, LENSES, '../')}
<p align="center"><sub>${link(`${SITE}/rankings/`, 'World rankings on the website')} &nbsp;·&nbsp; ${link('../../README.md#countries', 'All countries')} &nbsp;·&nbsp; Updated ${day(newest)}</sub></p>

${NOTES[lens.key]('../')}

${list(rankBy([...people], lens).slice(0, 100), lens, '../')}`);
}

// ---- Projects ----

const { projects = [], updatedAt: gathered } = loadProjects() ?? {};
const byLogin = new Map(people.map((u) => [u.login, u]));
const shelf = projects.map((p) => ({ ...p, lead: leadOf(p), crew: p.people.flatMap(([name, commits]) => (byLogin.has(name) ? [{ ...byLogin.get(name), theirs: commits }] : [])) }));
const inGroup = (key, sort) => inList(shelf, PROJECT_LISTS.find((list) => list.key === key), gathered, SORTS.find((one) => one.key === sort));
const stars = (p) => `${short(p.stars)} stars`;
/** The project pages. `tells` gives the number at the end of a row, and what stands under it. */
const VIEWS = [
  { key: 'stars', title: 'Most starred', column: 'Stars', tells: (p) => [short(p.stars), `${short(p.forks)} forks`] },
  { key: 'forks', title: 'Most forked', column: 'Forks', tells: (p) => [short(p.forks), stars(p)] },
  { key: 'activity', title: 'Most active', column: 'Commits', tells: (p) => [n(p.lately), stars(p)] },
  { key: 'people', title: 'Most developers', column: 'Developers', tells: (p) => [n(p.hands), stars(p)] },
  { key: 'help', title: 'Wants help', column: 'Issues', group: 'help', sort: 'issues', tells: (p) => [n(p.starter + p.help), p.starter ? `${n(p.starter)} for<br>beginners` : 'help wanted'] },
  { key: 'one', title: 'Kept by one', column: 'By one', group: 'one', sort: 'stars', tells: (p) => [`${p.lead}%`, stars(p)] },
].map((view) => {
  const { group = 'all', sort = view.key } = view;
  const says = group === 'all' ? SORTS.find(({ key }) => key === sort).says : PROJECT_LISTS.find(({ key }) => key === group).says;
  return { ...view, says, rows: inGroup(group, sort) };
});
const projectFile = (view) => (view === VIEWS[0] ? 'README.md' : `${view.key}.md`);
if (shelf.length) {
  draw('projects', {
    title: 'Projects', line: `Open source, ${month(gathered)}`, weeks: skyline(shelf.flatMap((p) => p.crew)),
    facts: [[n(shelf.length), 'projects'], [n(new Set(shelf.flatMap((p) => p.crew.map((u) => u.login))).size), 'developers'], [n(inGroup('help', 'issues').length), 'want help'], [n(inGroup('one', 'stars').length), 'kept by one person']],
  });
  for (const one of VIEWS) for (const theme of Object.keys(THEMES)) {
    files.set(`art/tabs/projects-${one.key}-${theme}.svg`, tab(one.title, false, theme));
    files.set(`art/tabs/projects-${one.key}-on-${theme}.svg`, tab(one.title, true, theme));
  }
  for (const one of VIEWS) {
    const top = one.rows.slice(0, 100);
    files.set(`projects/${projectFile(one)}`, `<p align="center">${picture('cover', `${n(shelf.length)} open source projects`, { size: ' width="100%"', phone: true })}</p>

<p align="center">
${VIEWS.map((other) => { const image = picture(`../art/tabs/projects-${other.key}${other === one ? '-on' : ''}`, other.title); return other === one ? image : link(projectFile(other), image); }).join('\n')}
</p>

<p align="center"><sub>${link(`${SITE}/projects/`, 'Projects on the website')} &nbsp;·&nbsp; ${link('../world/README.md', 'World rankings')} &nbsp;·&nbsp; ${link('../../README.md#countries', 'All countries')} &nbsp;·&nbsp; Updated ${day(gathered)}</sub></p>

${one.says} These are the first ${n(top.length)}. [How it works](../../docs/method.md#projects)

<table>
<tr><th align="left">#${hold(12)}</th><th align="left">Project${fill('../')}</th><th align="right" nowrap>${one.column}</th></tr>
${top.map((p, i) => {
      const [value, note] = one.tells(p);
      const [owner, name] = p.name.split('/');
      const github = `https://github.com/${p.name}`;
      return `<tr><td align="right" nowrap>${i + 1}${hold(2)}${link(github, `<img align="center" src="https://avatars.githubusercontent.com/u/${p.owner}?s=72" width="36" height="36" alt="">`)}</td><td><b>${link(github, safe(name))}</b> <sub>${safe(owner)}</sub><br><sub>${safe(p.description, 90)}</sub>${p.crew.length ? '<br>' : ''}${p.crew.slice(0, one.key === 'one' ? 1 : 3).map((u) => named(u)).join(' ')}${p.hands > 3 && one.key !== 'one' ? ` <sub>${link(`${SITE}/project/${p.late ? `?of=${p.name}` : `${p.name}/`}`, `and ${n(p.hands - 3)} more`)}</sub>` : ''}</td><td align="right" nowrap><b>${value}</b><br><sub>${note}</sub></td></tr>`;
    }).join('\n')}
</table>
`);
  }
}

// ---- README.md ----

const up = 'rankings/';
/** Small drawn cards that fill each line and go on below, so the list suits any screen. */
const directory = (list_) => `<p>\n${list_.map((c) => {
  for (const theme of Object.keys(THEMES)) files.set(`art/countries/${c.slug}-${theme}.svg`, chip({ flag: flagOf(c), name: c.name, first: c.users[0].login }, theme));
  return link(`${up}countries/${c.slug}/README.md`, picture(`${up}art/countries/${c.slug}`, `${c.name}, number one: ${c.users[0].login}`));
}).join('\n')}\n</p>`;
const [score, claude] = ['score', 'claude'].map((key) => LENSES.find((lens) => lens.key === key));
const block = `
## The world's top ten

${tabs(score, LENSES, up, `${up}world/`)}
${list(rankBy([...people], score).slice(0, 10), score, up, { open: 10 })}
## Most commits with Claude

${podium(rankBy([...people], claude), claude, up)}
[See the top 100](${up}world/claude.md)

## Countries

**${n(people.length)} developers** in **${all.length} countries**, refreshed on ${day(newest)}. Under each country is its number one.

${Object.keys(regions).sort().map((region) => `### ${region}\n\n${directory(regions[region])}`).join('\n\n')}
`;
writeFolder('rankings', files);
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
write('README.md', readme.replace(/(<!-- rankings:start -->)[\s\S]*(<!-- rankings:end -->)/, (_, a, b) => `${a}\n${block}\n${b}`));
console.log(`Rendered ${all.length} countries, ${people.length} people, ${files.size} files`);
