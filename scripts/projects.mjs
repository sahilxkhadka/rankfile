#!/usr/bin/env node
// Finds the open source projects that ranked developers worked on in the past year, and writes data/projects.json.
//   GITHUB_TOKEN=... node scripts/projects.mjs --minutes 110 [--most 200] [--quick]
// --quick keeps what was found last time about who works on what, and refreshes the rest. It takes minutes instead of an hour.
// With --waiting it only prints whether they are still from an earlier month.
// Asking people what they worked on takes GitHub two seconds each. Asking projects who worked on them is a hundred times faster.
import { GitHub, OutOfTime } from './lib/github.mjs';
import { SEARCHES, active, owned, popular, wanted, workers } from './lib/projects.mjs';
import { loadAll, loadProjects, saveProjects, settings, uniqueUsers } from './lib/store.mjs';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((a) => a.trim().split(/[ =]/)));
if ('waiting' in args) {
  const month = new Date().toISOString().slice(0, 7);
  console.log(loadProjects()?.updatedAt.startsWith(month) ? 'no' : 'yes');
  process.exit();
}
const start = Date.now();
const github = new GitHub(process.env.GITHUB_TOKEN, start + Number(args.minutes ?? 110) * 60_000);
const took = () => `after ${Math.round((Date.now() - start) / 60_000)} minutes`;
const outOfTime = (error) => { if (!(error instanceof OutOfTime)) throw error; console.log(`Time budget spent ${took()}.`); };

/** Runs a job for everything in a list, a few at a time. */
async function each(list, atOnce, job) {
  const left = [...list];
  const work = async () => { while (left.length) await job(left.shift()); };
  const failed = (await Promise.allSettled(Array.from({ length: atOnce }, work))).filter((r) => r.status === 'rejected').map((r) => r.reason);
  if (failed.length) throw failed.find((reason) => !(reason instanceof OutOfTime)) ?? failed[0];
}
const groups = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

// 1. Where to look: the best-known project of every ranked person, and what GitHub's search finds.
const people = uniqueUsers(loadAll());
const before = loadProjects();
const quick = 'quick' in args;
const names = new Map(owned(people, settings.projects.alone).map((name) => [name.toLowerCase(), name]));
for (const { name } of before?.projects ?? []) if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
for (const q of SEARCHES(new Date(start))) {
  for (let page = 1; page <= 10; page++) {
    const { data } = await github.rest(`/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=100&page=${page}`);
    for (const { full_name } of data?.items ?? []) if (!names.has(full_name.toLowerCase())) names.set(full_name.toLowerCase(), full_name);
    await github.pause(2200); // GitHub allows 30 searches a minute.
    if ((data?.items.length ?? 0) < 100) break;
  }
}
const candidates = [...names.values()].slice(0, Number(args.most ?? Infinity));
console.log(`${candidates.length} projects to look up ${took()}`);

// 2. What each of them is, and which are alive.
const ago = (days) => new Date(start - days * 86400_000).toISOString();
const since = ago(365);
const labels = (list) => `issues(states: OPEN, labels: ${JSON.stringify(list)}) { totalCount }`;
/** `counts` are the commits to count: of the past year and month, of the month only, or none. */
const ABOUT = (counts) => `nameWithOwner description homepageUrl stargazerCount forkCount pushedAt createdAt isArchived isFork
  licenseInfo { spdxId } primaryLanguage { name }
  owner { __typename ... on User { databaseId } ... on Organization { databaseId } }
  repositoryTopics(first: 6) { nodes { topic { name } } }
  starter: ${labels(['good first issue', 'good-first-issue', 'beginner friendly', 'E-easy'])}
  help: ${labels(['help wanted', 'help-wanted', 'PR welcome', 'contributions welcome'])}
  fundingLinks { platform url }
  ${counts ? `defaultBranchRef { target { ... on Commit { ${counts > 1 ? `history(since: "${since}") { totalCount }` : ''} lately: history(since: "${ago(30)}") { totalCount } } } }` : ''}`;
const ask = (group, counts) => github.graphql(`query { ${group.map((name, i) => {
  const [owner, repo] = name.split('/');
  return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(repo)}) { ${ABOUT(counts)} }`;
}).join('\n')} }`, {}, { partial: true });
/** A group at once, then one by one if that is too much for GitHub. Counting a year of commits is too slow in a few giant ones, which go with a month or without. */
async function lookUp(group, counts = 2) {
  try { return await ask(group, counts); } catch (error) {
    if (error instanceof OutOfTime || /401/.test(error.message)) throw error;
    if (group.length === 1) {
      if (counts) return lookUp(group, counts - 1);
      console.log(`Skipped ${group[0]}: ${error.message.slice(0, 120)}`);
      return {};
    }
    const alone = [];
    for (const name of group) alone.push(Object.values(await lookUp([name]))[0]);
    return Object.fromEntries(alone.map((r, i) => [`r${i}`, r]));
  }
}
const found = new Map();
await each(groups(candidates, 10), 2, async (group) => { for (const r of Object.values(await lookUp(group))) if (r && active(r)) found.set(r.nameWithOwner, r); }).catch(outOfTime);
console.log(`${found.size} of them are open source and alive ${took()}`);

const about = (r, crew = []) => ({
  name: r.nameWithOwner, owner: r.owner.databaseId, by: r.owner.__typename === 'Organization' ? 'team' : 'person',
  description: r.description ?? '', homepage: r.homepageUrl || undefined,
  stars: r.stargazerCount, forks: r.forkCount, language: r.primaryLanguage?.name ?? null, license: r.licenseInfo.spdxId,
  topics: r.repositoryTopics.nodes.map((node) => node.topic.name), since: Number(r.createdAt.slice(0, 4)), pushedAt: r.pushedAt.slice(0, 10),
  starter: r.starter.totalCount, help: r.help.totalCount,
  commits: r.defaultBranchRef?.target?.history?.totalCount ?? null, lately: r.defaultBranchRef?.target?.lately?.totalCount ?? null,
  funding: r.fundingLinks.map(({ platform, url }) => [platform, url]),
  hands: crew.length, people: crew.slice(0, 100),
});

// 3. Who worked on them. GitHub counts this on the first request and has it ready some seconds later, so everyone is asked in rounds.
const ranked = new Map(people.map((u) => [u.login.toLowerCase(), u.login]));
const crews = new Map(quick ? before?.projects.map((p) => [p.name, p.people]) : []);
const tops = popular([...found.values()].map((r) => about(r))).map(({ name }) => name);
let waiting = [...new Set([...tops, ...(quick ? [] : [...found.values()].sort((a, b) => b.stargazerCount - a.stargazerCount).map((r) => r.nameWithOwner))])].filter((name) => !crews.has(name));
console.log(`${tops.length} of them are among the most starred, forked or active. ${waiting.length} to ask who works on them`);
try {
  for (let round = 1; round <= 6 && waiting.length; round++) {
    const next = [], began = Date.now();
    await each(waiting, 5, async (name) => {
      const { status, data } = await github.rest(`/repos/${name}/stats/contributors`);
      if (status === 202) next.push(name); else if (Array.isArray(data)) crews.set(name, workers(data, Date.parse(since), ranked));
    });
    console.log(`Round ${round}: ${next.length} of ${waiting.length} not ready ${took()}`);
    waiting = next;
    if (waiting.length) await github.pause(Math.max(0, 25_000 - (Date.now() - began)));
  }
} catch (error) { outOfTime(error); }

// 4. Those that ranked people work on get a page built ahead. The rest of the most starred, forked and active open in one page for all of them.
const all = [...found].map(([name, r]) => about(r, crews.get(name)));
const pages = wanted(all, settings.projects), built = new Set(pages);
const late = popular(all).filter((p) => !built.has(p)).sort((a, b) => b.stars - a.stars).map((p) => ({ ...p, late: true }));
saveProjects({ updatedAt: new Date().toISOString(), asked: quick ? before?.asked : crews.size, projects: [...pages, ...late] }, before);
console.log(`${pages.length} projects saved, and ${late.length} more for the rankings ${took()}`);
