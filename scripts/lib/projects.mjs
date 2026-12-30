// Which open source projects get a page, and who works on them.

// Lists of links, books and exercises, and repositories for practising a pull request. They are not software that people keep going.
const NOT_SOFTWARE = /first-contributions|hello-world|hacktoberfest|(^|[-/_])awesome([-_]|$)|interview|roadmap|cheat-?sheet|tutorial|\/(free-|public-apis|build-your-own)|dotfiles/i;

/** Every ranked person's own best-known project, if enough people starred it. */
export const owned = (people, stars) => people
  .filter((u) => u.topRepo && u.topRepo.stars >= stars)
  .sort((a, b) => b.topRepo.stars - a.topRepo.stars)
  .map((u) => `${u.login}/${u.topRepo.name}`);

/** What to ask GitHub's search, which shows a thousand results at most: the most starred in bands, and those that ask for help. */
export function SEARCHES(now) {
  const lately = new Date(now - 60 * 86400_000).toISOString().slice(0, 10);
  const alive = `archived:false pushed:>${lately}`;
  return [
    ...['>40000', '22000..40000', '15000..21999', '11000..14999', '8500..10999', '7000..8499'].map((stars) => `stars:${stars} ${alive}`),
    `stars:1000..6999 good-first-issues:>4 ${alive}`,
    `stars:1000..6999 help-wanted-issues:>9 ${alive}`,
    `stars:1000..6999 forks:>2000 ${alive}`,
  ];
}

/** Open source, still worked on, and software. */
export const active = (r) => !r.isArchived && !r.isFork && !!r.licenseInfo && !NOT_SOFTWARE.test(r.nameWithOwner) && !!r.primaryLanguage
  && (r.defaultBranchRef?.target?.history?.totalCount ?? Infinity) >= 12;

/** The ranked people among a project's contributors, with their commits since a moment, most first. */
export const workers = (contributors, since, ranked) => contributors
  .flatMap(({ author, weeks }) => {
    const login = ranked.get(author?.login?.toLowerCase());
    const commits = weeks.reduce((sum, week) => (week.w * 1000 >= since ? sum + week.c : sum), 0);
    return login && commits ? [[login, commits]] : [];
  })
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

/** One commit can be a typo in passing. This many mean that someone works on it. */
const REGULAR = 3;
/** This many regulars make a project worth a page, whatever its stars. */
const CROWD = 4;
/** The projects that get a page: those with the most regulars among the ranked, then the ones with fewer and more stars. A single regular counts only where they do a real part of the work. */
export const wanted = (projects, { together, alone, most }) => projects
  .map((p) => ({ p, crew: p.people.filter(([, commits]) => commits >= REGULAR).length }))
  .filter(({ p, crew }) => (crew > 1 ? p.stars >= together : crew === 1 && p.stars >= alone && (leadOf(p) ?? 100) >= 5))
  .sort((a, b) => Number(b.crew >= CROWD) - Number(a.crew >= CROWD) || b.p.stars * b.crew ** 2 - a.p.stars * a.crew ** 2)
  .slice(0, most)
  .map(({ p }) => p)
  .sort((a, b) => b.hands - a.hands || b.stars - a.stars);

/** How far down the rankings by stars, forks and activity go. Each project up to here is in the data, whoever works on it, so the ranks are right. */
export const TOP = 1000;
/** What a ranking of every project goes by. */
export const MEASURES = { stars: (p) => p.stars, forks: (p) => p.forks, activity: (p) => p.lately ?? 0 };
const first = (projects, of) => projects.filter((p) => of(p) > 0).sort((a, b) => of(b) - of(a) || b.stars - a.stars).slice(0, TOP);
/** Every project that is in one of those rankings. */
export const popular = (projects) => [...new Set(Object.values(MEASURES).flatMap((of) => first(projects, of)))];

/** The share of the past year's commits by the person who made most. Unknown where GitHub couldn't count them all. */
export const leadOf = ({ commits, people }) => (commits && people.length ? Math.min(100, Math.round((people[0][1] / commits) * 100)) : undefined);

/** Without a change in this long, nobody may be there to take a contribution. */
const QUIET = 60 * 86400_000;
/** The ways to look at the projects, on the website and in the repository. `keep` gets the day they were collected. */
export const PROJECT_LISTS = [
  { key: 'people', title: 'Most developers', column: 'Developers', says: 'How many ranked developers made commits to it in the past year.', keep: () => true, of: (p) => p.hands },
  {
    key: 'help', title: 'Wants help', column: 'Issues', says: 'Open issues that the project marked for newcomers or for helpers. Only projects that changed in the past two months.',
    keep: (p, now) => p.starter + p.help > 0 && Date.parse(p.pushedAt) > Date.parse(now) - QUIET, of: (p) => p.starter + p.help,
  },
  {
    key: 'one', title: 'Kept by one', column: 'By one', says: 'Projects that many people use, where one person wrote at least 70% of the past year’s commits. A thank-you goes a long way here.',
    keep: (p) => p.lead >= 70, of: (p) => p.stars,
  },
];
export const inList = (projects, list, now) => projects.filter((p) => list.keep(p, now)).sort((a, b) => list.of(b) - list.of(a) || b.stars - a.stars);
