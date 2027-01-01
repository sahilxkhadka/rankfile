#!/usr/bin/env node
// Refreshes data/countries, stalest country first, until the time budget is spent.
//   GITHUB_TOKEN=... node scripts/collect.mjs --minutes 20 [--only japan,brazil] [--fresh 20 | --since 2027-01-01]
// Countries collected in the last `fresh` hours, or since a day, are left alone. With --waiting it only prints how many are older.
import { GitHub, OutOfTime } from './lib/github.mjs';
import { toRow } from './lib/metrics.mjs';
import { byScore, countries, guests, isListed, isOptedOut, loadCountry, places, saveCountry, settings } from './lib/store.mjs';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((a) => a.trim().split(/[ =]/)));
const minutes = Number(args.minutes ?? 20);
const only = args.only?.split(',');
const github = new GitHub(process.env.GITHUB_TOKEN, Date.now() + minutes * 60_000);
/** Countries collected before this moment are due. */
const due = () => (args.since ? Date.parse(args.since) : Date.now() - Number(args.fresh ?? 20) * 3600_000);

const PERSON = `fragment Person on User {
  login databaseId name location company createdAt
  followers { totalCount }
  repositories(first: 10, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: STARGAZERS, direction: DESC }) {
    nodes { name stargazerCount primaryLanguage { name } }
  }
  contributionsCollection {
    totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions
    totalIssueContributions restrictedContributionsCount
    contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
  }
}`;
const QUERY = `query($q: String!, $first: Int!, $after: String) {
  search(type: USER, query: $q, first: $first, after: $after) {
    userCount
    pageInfo { hasNextPage endCursor }
    nodes { ...Person }
  }
} ${PERSON}`;
const GUEST = `query($login: String!) { user(login: $login) { ...Person } } ${PERSON}`;
const SKIP = `query($q: String!, $first: Int!, $after: String) {
  search(type: USER, query: $q, first: $first, after: $after) { userCount pageInfo { hasNextPage endCursor } }
}`;

const quote = (term) => `"${term}"`;
const searchFor = (country) =>
  ['type:user', ...country.terms.map((t) => `location:${quote(t)}`), ...(country.exclude ?? []).map((t) => `-location:${quote(t)}`), 'sort:followers-desc'].join(' ');

/** Loads config/guests.json, grouped by the country each profile names. */
async function loadGuests() {
  const byCountry = new Map();
  for (const login of guests.filter((g) => !isOptedOut(g))) {
    try {
      const { user } = await github.graphql(GUEST, { login });
      const slug = places.homeOf(user.location ?? '');
      if (slug) byCountry.set(slug, [...(byCountry.get(slug) ?? []), { ...toRow(user), guest: true }]);
      else console.log(`Guest ${login}: their location ("${user.location ?? ''}") doesn't name exactly one country`);
    } catch (error) {
      if (error instanceof OutOfTime || /401/.test(error.message)) throw error;
      console.log(`Guest ${login}: ${error.message}`);
    }
  }
  return byCountry;
}

async function collectCountry(country, visitors = []) {
  const q = searchFor(country);
  const before = loadCountry(country.slug);
  const known = new Map(before?.users.map((user, i) => [user.login, { claude: user.claude, rank: i + 1 }]));
  const rows = [];
  let after = null;
  let seen = 0;
  let developers = 0;
  let size = settings.pageSize;
  let smallUntil = 0;
  let skipped = 0;
  const wanted = settings.candidatesPerCountry;
  // Some people get turned away because they live somewhere else, so look a little further.
  while (rows.length < wanted && seen < wanted * 2) {
    if (github.timeLeft < 5000) throw new OutOfTime();
    let page;
    try {
      page = (await github.graphql(QUERY, { q, first: size, after })).search;
    } catch (error) {
      if (error instanceof OutOfTime || /401/.test(error.message)) throw error;
      if (size > 1) {
        // One very busy account can time out a whole page. Go in small steps until past it.
        smallUntil = Math.max(smallUntil, seen + size);
        size = size > 3 ? 3 : 1;
        continue;
      }
      if (++skipped > 5) throw error;
      page = (await github.graphql(SKIP, { q, first: 1, after })).search;
    }
    developers = page.userCount;
    seen += size;
    for (const node of page.nodes ?? []) {
      // Followers change while we page through, so someone can turn up on two pages.
      if (!node?.login || rows.length >= wanted || rows.some((r) => r.login === node.login)) continue;
      const row = toRow(node);
      if (isListed(row, country.slug)) rows.push(row);
    }
    if (!page.pageInfo.hasNextPage) break;
    after = page.pageInfo.endCursor;
    if (seen >= smallUntil) size = settings.pageSize;
  }
  if (rows.length === 0) throw new Error('no one found');
  const entryFollowers = Math.min(...rows.map((r) => r.followers));
  rows.push(...visitors.filter((v) => !rows.some((r) => r.login === v.login)));
  rows.sort(byScore);
  // Places from a much shorter list say nothing about who moved.
  const comparable = before && rows.length < before.users.length * 1.2;
  for (const row of rows) {
    const old = known.get(row.login);
    if (old?.claude) row.claude = old.claude;
    if (comparable) row.before = old?.rank ?? null; // null: new on this board
  }
  saveCountry(country.slug, {
    slug: country.slug,
    updatedAt: new Date().toISOString(),
    developers,
    entryFollowers,
    users: rows,
  });
  console.log(`${country.name}: ${rows.length} ranked of ${developers}${skipped ? `, ${skipped} skipped` : ''}`);
}

/** Counts commits that carry Claude's co-author trailer, for the least recently checked people first. */
async function collectClaude() {
  const since = new Date(Date.now() - 365 * 86400_000).toISOString().slice(0, 10);
  const done = new Set();
  let count = 0;
  while (github.timeLeft > 15_000) {
    const queue = countries
      .filter((c) => !only || only.includes(c.slug))
      .flatMap((c) => (loadCountry(c.slug)?.users ?? []).map((user, i) => ({ slug: c.slug, login: user.login, rank: user.guest ? -1 : i, at: user.claude?.at ?? '' })))
      .filter((entry) => !done.has(entry.login))
      // Everyone gets a first check: guests, then top ranks. After that, the oldest check goes first.
      .sort((a, b) => a.at.localeCompare(b.at) || a.rank - b.rank);
    const batch = queue.slice(0, 20);
    if (batch.length === 0) {
      if (collecting) {
        await github.pause(5000);
        continue;
      }
      break;
    }
    const results = new Map();
    try {
      for (const { login } of batch) {
        done.add(login);
        const base = `author:${login} author-date:>${since}`;
        const commits = await github.countCommits(`${base} ${settings.claudeQuery}`);
        await github.pause(settings.searchIntervalMs);
        if (commits === null) continue;
        let total = 0;
        if (commits > 0) {
          total = (await github.countCommits(base)) ?? 0;
          await github.pause(settings.searchIntervalMs);
        }
        results.set(login, { commits, total: Math.max(total, commits), at: new Date().toISOString().slice(0, 10) });
      }
    } finally {
      // Read again just before writing: the ranking loop may have refreshed the file.
      for (const slug of new Set(batch.map((entry) => entry.slug))) {
        const data = loadCountry(slug);
        for (const user of data.users) if (results.has(user.login)) user.claude = results.get(user.login);
        saveCountry(slug, data);
      }
      count += results.size;
    }
  }
  console.log(`Claude check: ${count} people`);
}

let collecting = true;
const age = (c) => Date.parse(loadCountry(c.slug)?.updatedAt ?? 0);
const waiting = () => countries.filter((c) => (only ? only.includes(c.slug) : age(c) < due()));
async function collectRankings() {
  const order = (c) => (settings.first.indexOf(c.slug) + 1 || 999);
  const queue = waiting().sort((a, b) => age(a) - age(b) || order(a) - order(b));
  console.log(`${queue.length} countries to refresh, ${minutes} minutes`);
  let failures = 0;
  try {
    const visitors = await loadGuests();
    // A guest's country goes first, so that joining shows up on the next run.
    const joining = (c) => (visitors.get(c.slug) ?? []).some((v) => !loadCountry(c.slug)?.users.some((u) => u.login === v.login));
    if (!only) queue.unshift(...countries.filter((c) => joining(c) && !queue.includes(c)));
    const worker = async () => {
      for (let country = queue.shift(); country; country = queue.shift()) {
        try {
          await collectCountry(country, visitors.get(country.slug));
          failures = 0;
        } catch (error) {
          if (error instanceof OutOfTime || /401/.test(error.message)) throw error;
          console.log(`${country.name}: failed, keeping the last version (${error.message})`);
          if (++failures >= 5) throw new Error('Five countries failed in a row, stopping.');
        }
      }
    };
    // Two at a time gets the most out of GitHub's limit on query time per minute.
    const results = await Promise.allSettled([worker(), worker()]);
    const failed = results.filter((r) => r.status === 'rejected').map((r) => r.reason);
    if (failed.length) throw failed.find((reason) => !(reason instanceof OutOfTime)) ?? failed[0];
  } finally {
    collecting = false;
  }
}

const ignoreTimeout = (error) => {
  if (!(error instanceof OutOfTime)) throw error;
  console.log('Time budget spent. The next run continues from here.');
};
if ('waiting' in args) console.log(waiting().length);
else await Promise.all([collectRankings().catch(ignoreTimeout), collectClaude().catch(ignoreTimeout)]);
