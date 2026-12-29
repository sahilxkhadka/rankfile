import { GuideList } from '@/features/guides/GuideList';
import { StructuredData, at } from '@/lib/site';
import { KINDS, guides, type Kind } from '@/server/guides';
import { PUBLISHER, describe } from '@/server/seo';
import '@/styles/guides.css';

const HOW = { slug: 'how', to: '/how/', short: 'How the rankings work', description: 'Where the data comes from, what the score is made of, and what it can\'t see.' };
const PAGE = { title: 'GitHub guides: badges, profiles, AI and what the numbers say', description: 'Short guides to GitHub profiles, badges and contributions, to working with AI coding tools, and to what the data of 37,000 developers shows.', path: '/guides/' };
export const metadata = describe({ ...PAGE, picture: 'guides' });

export default function Guides() {
  const all = guides();
  return (
    <main className="page guides">
      <StructuredData graph={[{ '@type': 'CollectionPage', name: PAGE.title, description: PAGE.description, url: at(PAGE.path), inLanguage: 'en', publisher: PUBLISHER, hasPart: all.map(({ slug, title }) => ({ '@type': 'Article', headline: title, url: at(`/guides/${slug}/`) })) }]} />
      <h1>Guides</h1>
      {(Object.keys(KINDS) as Kind[]).map((kind) => (
        <section key={kind} aria-labelledby={kind}>
          <h2 id={kind}>{KINDS[kind]}</h2>
          <GuideList guides={[...all.filter((guide) => guide.kind === kind), ...(kind === 'rankfile' ? [HOW] : [])]} />
        </section>
      ))}
    </main>
  );
}
