#!/usr/bin/env node
// Finds the open source projects that ranked developers worked on in the past year, and writes data/projects.json.
//   GITHUB_TOKEN=... node scripts/projects.mjs --minutes 80 [--people 200]
import { GitHub, OutOfTime } from './lib/github.mjs';
import { gather, wanted } from './lib/projects.mjs';
import { loadAll, loadProjects, saveProjects, settings, uniqueUsers } from './lib/store.mjs';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((a) => a.trim().split(/[ =]/)));
const start = Date.now();
const minutes = Number(args.minutes ?? 80);
const github = new GitHub(process.env.GITHUB_TOKEN, start + minutes * 60_000);
// Asking about people stops here, so that there is always time left to look the projects up.
const enough = start + minutes * 60_000 * 0.7;

const WORK = `contributionsCollection { commitContributionsByRepository(maxRepositories: 10) {
  contributions { totalCount }
  repository { nameWithOwner stargazerCount isFork isPrivate isArchived licenseInfo { spdxId } }
} }`;

/** Splits a list into groups, answers two groups at a time, and goes in single steps where a group is too much for GitHub. */
async function each(list, size, ask, done, goOn = () => true) {
  const groups = Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
  let failures = 0;
  const work = async () => {
    for (let group = groups.shift(); group && goOn(); group = groups.shift()) {
      try {
        done(group, await ask(group));
        failures = 0;
      } catch (error) {
        if (error instanceof OutOfTime || /401/.test(error.message)) throw error;
        if (group.length > 1) groups.unshift(...group.map((one) => [one]));
        else if (++failures > 25) throw new Error(`Too many failures in a row, stopping: ${error.message}`);
        else console.log(`Skipped ${JSON.stringify(group[0])}: ${error.message.slice(0, 160)}`);
      }
    }
  };
  const failed = (await Promise.allSettled([work(), work()])).filter((r) => r.status === 'rejected').map((r) => r.reason);
  if (failed.length) throw failed.find((reason) => !(reason instanceof OutOfTime)) ?? failed[0];
}

/** The best of every country first, then everyone else by score, so that no part of the world waits for another. */
function inOrder() {
  const all = loadAll();
  const people = uniqueUsers(all).sort((a, b) => b.score - a.score);
  const first = new Set(all.flatMap((c) => c.users.slice(0, 40).map((u) => u.login)));
  return [...people.filter((u) => first.has(u.login)), ...people.filter((u) => !first.has(u.login))].slice(0, Number(args.people ?? settings.projectPeople)).map((u) => u.login);
}

const people = inOrder();
const answers = new Map();
await each(people, 10,
  (logins) => github.graphql(`{ ${logins.map((login, i) => `u${i}: user(login: ${JSON.stringify(login)}) { ${WORK} }`).join('\n')} }`, {}, { partial: true }),
  (logins, data) => logins.forEach((login, i) => { const found = data[`u${i}`]; if (found) answers.set(login, found.contributionsCollection.commitContributionsByRepository); }),
  () => Date.now() < enough,
).catch((error) => { if (!(error instanceof OutOfTime)) throw error; });
console.log(`Asked about ${answers.size} of ${people.length} people in ${Math.round((Date.now() - start) / 60_000)} minutes`);

const found = wanted(gather(answers), settings.projects);
console.log(`${found.length} projects to look up`);

const since = new Date(start - 365 * 86400_000).toISOString();
const labels = (list) => `issues(states: OPEN, labels: ${JSON.stringify(list)}) { totalCount }`;
const ABOUT = (history) => `nameWithOwner description homepageUrl stargazerCount forkCount pushedAt createdAt isArchived
  licenseInfo { spdxId name } primaryLanguage { name color }
  owner { __typename login avatarUrl ... on User { databaseId } ... on Organization { databaseId } }
  repositoryTopics(first: 6) { nodes { topic { name } } }
  starter: ${labels(['good first issue', 'good-first-issue', 'Good First Issue', 'Good first issue', 'beginner friendly', 'E-easy'])}
  help: ${labels(['help wanted', 'help-wanted', 'Help Wanted', 'Help wanted', 'PR welcome', 'contributions welcome'])}
  fundingLinks { platform url }
  ${history ? 'defaultBranchRef { target { ... on Commit { history(since: $since) { totalCount } } } }' : ''}`;
const projects = [];
const lookUp = async (names, history) => github.graphql(`query${history ? '($since: GitTimestamp!)' : ''} { ${names.map(({ name }, i) => {
  const [owner, repo] = name.split('/');
  return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(repo)}) { ${ABOUT(history)} }`;
}).join('\n')} }`, history ? { since } : {}, { partial: true });
await each(found, 10,
  // Counting a year of commits is too slow in a few giant repositories. Those go without.
  async (group) => { try { return await lookUp(group, true); } catch (error) { if (group.length > 1 || error instanceof OutOfTime) throw error; return lookUp(group, false); } },
  (group, data) => group.forEach((project, i) => {
    const r = data[`r${i}`];
    if (!r || r.isArchived) return;
    projects.push({
      name: r.nameWithOwner, owner: r.owner.databaseId, by: r.owner.__typename === 'Organization' ? 'team' : 'person',
      description: r.description ?? '', homepage: r.homepageUrl || undefined,
      stars: r.stargazerCount, forks: r.forkCount, language: r.primaryLanguage?.name ?? null, license: r.licenseInfo?.spdxId ?? project.license,
      topics: r.repositoryTopics.nodes.map((node) => node.topic.name), since: Number(r.createdAt.slice(0, 4)), pushedAt: r.pushedAt.slice(0, 10),
      starter: r.starter.totalCount, help: r.help.totalCount, commits: r.defaultBranchRef?.target?.history?.totalCount ?? null,
      funding: r.fundingLinks.map(({ platform, url }) => [platform, url]),
      hands: project.people.length, people: project.people.slice(0, 60),
    });
  }),
).catch((error) => { if (!(error instanceof OutOfTime)) throw error; console.log('Time budget spent.'); });

saveProjects({ updatedAt: new Date().toISOString(), asked: answers.size, projects }, loadProjects());
console.log(`${projects.length} projects saved in ${Math.round((Date.now() - start) / 60_000)} minutes`);
