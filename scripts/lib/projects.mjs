// What the past year's commits of ranked developers say about open source projects.

/** Everyone's work, turned around: for each project, who worked on it and how much. */
export function gather(answers) {
  const projects = new Map();
  for (const [login, work] of answers) {
    for (const { repository: r, contributions } of work) {
      if (!r || r.isFork || r.isPrivate || r.isArchived || !r.licenseInfo || !contributions.totalCount) continue;
      const project = projects.get(r.nameWithOwner) ?? { name: r.nameWithOwner, stars: r.stargazerCount, license: r.licenseInfo.spdxId, people: [] };
      project.people.push([login, contributions.totalCount]);
      projects.set(project.name, project);
    }
  }
  for (const project of projects.values()) project.people.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return [...projects.values()];
}

// Repositories for practising a pull request, and lists of links. They collect names, not work on software.
const NOT_SOFTWARE = /first-contributions|hello-world|hacktoberfest|\/awesome(-|$)|(^|[-/])awesome$/i;

/** The projects worth a page: several ranked people work on them, or one does and many people use them. */
export const wanted = (projects, { together, alone, most }) => projects
  .filter(({ name, stars, people }) => !NOT_SOFTWARE.test(name) && (people.length > 1 ? stars >= together : stars >= alone))
  .sort((a, b) => b.people.length - a.people.length || b.stars - a.stars)
  .slice(0, most);
