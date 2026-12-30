// Pure functions that turn GitHub's raw answers into ranking metrics.
// Everything here is deterministic, so it is all covered by tests/.

const clamp01 = (n) => Math.max(0, Math.min(1, n));
/** Log scale: the 10th commit matters far more than the 10,010th. */
const logScale = (value, ceiling) => clamp01(Math.log10(1 + Math.max(0, value)) / Math.log10(1 + ceiling));

/** Weights and ceilings of the overall score. Shown on the site, so keep it readable. */
export const SCORE_PARTS = [
  { key: 'consistency', weight: 300, ceiling: 260, label: 'Consistency', of: (u) => clamp01(u.activeDays / 260) },
  { key: 'volume', weight: 250, ceiling: 10000, label: 'Volume', of: (u) => logScale(u.contributions, 10000) },
  { key: 'collaboration', weight: 200, ceiling: 1500, label: 'Collaboration', of: (u) => logScale(u.prs + 2 * u.reviews + u.issues, 1500) },
  { key: 'reach', weight: 150, ceiling: 50000, label: 'Reach', of: (u) => logScale(u.followers, 50000) },
  { key: 'craft', weight: 100, ceiling: 50000, label: 'Craft', of: (u) => logScale(u.stars, 50000) },
];

export function overallScore(user) {
  return Math.round(SCORE_PARTS.reduce((sum, part) => sum + part.weight * part.of(user), 0));
}

/** @param {number[]} days contributions per day, oldest first; the last entry is today */
export function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const count of days) {
    run = count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Today isn't over yet, so an empty today doesn't break a streak.
  let i = days.length - 1;
  if (i >= 0 && days[i] === 0) i--;
  let current = 0;
  while (i >= 0 && days[i] > 0) {
    current++;
    i--;
  }
  return { current, longest };
}

const sum = (list) => list.reduce((a, b) => a + b, 0);

/**
 * Contributions in 13 full weeks, `back` quarters ago; the last entry is this unfinished week.
 * A week counts up to 100, so bulk commits by a script can't fake a surge.
 */
const quarter = (weeks, back) => sum(weeks.slice(0, -1).reverse().slice(13 * back, 13 * (back + 1)).map((n) => Math.min(n, 100)));

/** The last 13 weeks against the 13 before, in percent. The +50 keeps tiny counts from exploding. */
export function momentum(weeks) {
  const before = quarter(weeks, 1);
  return Math.round(((quarter(weeks, 0) - before) / (before + 50)) * 100);
}

/** Everything that follows from the stored numbers, so a better formula counts at once for everyone. */
export function derive(row) {
  const user = {
    ...row,
    // The calendar rounds up to whole weeks, so it can show a little over a year.
    activeDays: Math.min(row.activeDays, 365),
    streak: Math.min(row.streak, 365),
    longestStreak: Math.min(row.longestStreak, 365),
    momentum: momentum(row.weeks),
  };
  user.score = overallScore(user);
  return user;
}

/** GitHub's calendar ends after a year, and so does what we know about a streak. */
export const streakDays = (days) => (days >= 365 ? '365+' : String(days));
export const streakText = (days) => `${streakDays(days)} ${days === 1 ? 'day' : 'days'}`;

export function parseCalendar(calendar) {
  const flat = calendar.weeks.flatMap((week) => week.contributionDays);
  const days = flat.map((day) => day.contributionCount);
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const day of flat) weekdays[new Date(`${day.date}T00:00:00Z`).getUTCDay()] += day.contributionCount;
  const { current, longest } = streaks(days);
  return {
    weeks: calendar.weeks.map((week) => sum(week.contributionDays.map((day) => day.contributionCount))),
    weekdays,
    // The calendar rounds up to whole weeks, so count the last 365 days only.
    activeDays: days.slice(-365).filter((count) => count > 0).length,
    streak: current,
    longestStreak: longest,
  };
}

/** Some people put their email address in a field that isn't for it. It is theirs to publish, not ours to spread. */
const withoutMail = (text) => (text ?? '').replace(/\S*[\w.+-]+@[\w-]+(\.[\w-]+)+\S*/g, '').replace(/\s+/g, ' ').trim();

/** Turns one GraphQL user node into the row stored in data/countries. */
export function toRow(node) {
  const c = node.contributionsCollection;
  const repos = node.repositories?.nodes ?? [];
  const best = repos[0];
  const languages = {};
  for (const repo of repos) {
    if (repo.primaryLanguage) languages[repo.primaryLanguage.name] = (languages[repo.primaryLanguage.name] ?? 0) + 1;
  }
  const language = Object.entries(languages).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const total = c.contributionCalendar.totalContributions;
  return derive({
    login: node.login,
    id: node.databaseId,
    name: withoutMail(node.name) || node.login,
    location: withoutMail(node.location),
    company: withoutMail(node.company),
    since: Number(node.createdAt.slice(0, 4)),
    followers: node.followers.totalCount,
    contributions: Math.max(0, total - c.restrictedContributionsCount),
    private: c.restrictedContributionsCount,
    commits: c.totalCommitContributions,
    prs: c.totalPullRequestContributions,
    reviews: c.totalPullRequestReviewContributions,
    issues: c.totalIssueContributions,
    stars: sum(repos.map((repo) => repo.stargazerCount)),
    topRepo: best && best.stargazerCount > 0 ? { name: best.name, stars: best.stargazerCount } : null,
    language,
    ...parseCalendar(c.contributionCalendar),
  });
}

/**
 * Public commits this year that name Claude as co-author. GitHub's commit search also finds
 * copies of a commit in other people's repositories, so the count stops at the person's own total.
 */
export function claudeCommits(user) {
  return user.claude ? Math.min(user.claude.commits, user.commits) : 0;
}

/**
 * Share of a person's public commits that name Claude, in percent. Null when unchecked, or when
 * copies drown out the original commits and neither count nor share can be trusted.
 */
export function claudeShare(user) {
  const { claude, commits } = user;
  if (!claude) return null;
  if (!claudeCommits(user)) return 0;
  if (claude.total > 5 * Math.max(commits, 20)) return null;
  return Math.min(100, Math.round((claude.commits / claude.total) * 1000) / 10);
}

/** Everything GitHub counts for someone. The private part is there only if they chose to share it. */
export const totalContributions = (user) => user.contributions + user.private;

/**
 * The rankings: a title for the tab and a heading for the number. `keep` drops people the board says nothing about.
 * One that is `within` another is a second way to count it, so it shares that one's tab.
 */
export const LENSES = [
  { key: 'score', title: 'Overall', column: 'Score', value: (u) => u.score },
  { key: 'contributions', title: 'Contributions', column: 'Contributions', value: (u) => u.contributions },
  { key: 'total', within: 'contributions', title: 'Total contributions', column: 'Total', value: totalContributions },
  { key: 'claude', title: 'With Claude', column: 'Commits with Claude', value: claudeCommits, keep: (u) => (claudeShare(u) ?? 0) > 0 },
  { key: 'streak', listed: true, title: 'Streak', column: 'Streak', value: (u) => u.streak, keep: (u) => u.streak > 0 },
  { key: 'momentum', listed: true, title: 'Rising', column: 'Change', value: (u) => u.momentum, keep: (u) => u.momentum > 0 && u.contributions >= 100 && quarter(u.weeks, 1) >= 100 },
  { key: 'reviews', listed: true, title: 'Reviews', column: 'Reviews', value: (u) => u.reviews, keep: (u) => u.reviews > 0 },
  { key: 'followers', title: 'Followers', column: 'Followers', value: (u) => u.followers },
];

export function rankBy(users, lens) {
  return users
    .filter(lens.keep ?? (() => true))
    .sort((a, b) => lens.value(b) - lens.value(a) || b.score - a.score || a.login.localeCompare(b.login));
}

const BLOCKS = '▁▂▃▄▅▆▇█';
/** Twelve-bar text sparkline of the year, for the Markdown pages. */
export function sparkline(weeks, bars = 12) {
  const size = weeks.length / bars;
  const buckets = Array.from({ length: bars }, (_, i) => sum(weeks.slice(Math.round(i * size), Math.round((i + 1) * size))));
  const max = Math.max(...buckets, 1);
  return buckets.map((n) => BLOCKS[Math.round((n / max) * (BLOCKS.length - 1))]).join('');
}

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Whether a free-text location names a city, as whole words ("Pokhara, Nepal" yes, "Romeo" no for Rome). */
export function livesIn(location, city) {
  const words = ` ${plain(location).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  return words.includes(` ${plain(city).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `);
}

/** Cities with at least `least` ranked people, biggest first. */
export function cityBoards(users, cities, least = 3) {
  return cities
    .map((name) => ({ name, count: users.filter((u) => livesIn(u.location, name)).length }))
    .filter((city) => city.count >= least)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
