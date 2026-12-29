import { PROJECT_LISTS, inList } from '@pipeline/projects.mjs';
import { Info } from '@/components/Info';
import { Projects } from '@/features/projects/Projects';
import { num } from '@/lib/format';
import { StructuredData, at, projectPath } from '@/lib/site';
import { projectRows, projectsUpdatedAt } from '@/server/projects';
import { PUBLISHER, describe } from '@/server/seo';
import '@/styles/rankings.css';
import '@/styles/projects.css';

const PAGE = {
  title: 'Open source projects, and the developers behind them',
  description: `${num(projectRows().length)} open source projects that the world's top GitHub developers work on: which have the most of them, which want help, and which are kept going by one person.`,
  path: '/projects/',
};
export const metadata = describe(PAGE);

export default function ProjectsPage() {
  const updatedAt = projectsUpdatedAt();
  const rows = inList(projectRows(), PROJECT_LISTS[0], updatedAt);
  return (
    <main>
      <StructuredData graph={[{
        '@type': 'CollectionPage', name: PAGE.title, description: PAGE.description, url: at(PAGE.path), dateModified: updatedAt, inLanguage: 'en', publisher: PUBLISHER,
        mainEntity: { '@type': 'ItemList', numberOfItems: rows.length, itemListElement: rows.slice(0, 100).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: at(projectPath(p.name)) })) },
      }]} />
      <section className="arrival">
        <h1>Projects{'\u00a0'}<Info label="Which projects are here">Open source projects that ranked developers made commits to in the past year: {num(rows.length)} of them, each with an open source license, that at least two of them work on or that many people starred.</Info></h1>
      </section>
      <Projects rows={rows.slice(0, 25)} count={rows.length} updatedAt={updatedAt} />
    </main>
  );
}
