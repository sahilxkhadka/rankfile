import type { Metadata } from 'next';
import { Link } from '@/components/Link';
import { buttonVariants } from '@/components/ui/button';
import { Arrival } from '@/features/rankings/Arrival';
import { Browse } from '@/features/rankings/Browse';
import { ShortRanking } from '@/features/rankings/ShortRanking';
import { inside, list } from '@/lib/format';
import { StructuredData, breadcrumbs } from '@/lib/site';
import { countries, topicPage, topicsOf } from '@/server/atlas';
import { asOf, brief } from '@/server/brief';
import { describe, rankingPage } from '@/server/seo';
import { aroundHere } from '@/server/shelves';
import '@/styles/rankings.css';

type Props = { params: Promise<{ slug: string; topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => countries().flatMap(({ slug }) => topicsOf(slug).map((topic) => ({ slug, topic: topic.slug })));

function about(slug: string, name: string) {
  const { topic, country, people } = topicPage(slug, name)!;
  const city = topic.kind === 'city';
  /** Who they are, in the words people search with. */
  const whom = city ? `GitHub developers in ${topic.name}, ${country.name}` : `${topic.name} developers ${inside(country.name)}`;
  return {
    topic, country, people, city, whom,
    page: {
      title: `Top ${whom}${city ? '' : ' on GitHub'} (${asOf()})`,
      description: `The ${people.length} top-ranked ${whom}, led by ${list(people.slice(0, 3).map((u) => u.name || u.login))}. Scored on steady work, contributions, collaboration, stars and followers.`,
      path: `/country/${slug}/${name}/`,
    },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, topic } = await params;
  return describe({ ...about(slug, topic).page, picture: slug });
}

export default async function TopicPage({ params }: Props) {
  const { slug, topic: name } = await params;
  const { topic, country, people, city, whom, page } = about(slug, name);
  return (
    <main>
      <StructuredData graph={[
        breadcrumbs([['/rankings/', 'World rankings'], [`/country/${slug}/`, country.name], [page.path, topic.name]]),
        rankingPage({ ...page, name: page.title, people: people.slice(0, 50) }),
      ]} />
      <Arrival title={city ? topic.name : `${topic.name} ${inside(country.name)}`} about={city ? `top GitHub developers in ${country.name}` : 'top developers on GitHub'} country={country} way={<Link className={buttonVariants({ variant: 'secondary' })} href={`/country/${slug}/`}>See all</Link>}>
        {city ? `Everyone ranked ${inside(country.name)} whose profile names ${topic.name}.` : `Everyone ranked ${inside(country.name)} who writes more ${topic.name} than anything else on GitHub.`}
      </Arrival>
      <ShortRanking people={people} home={country} />
      <Browse title={`${whom[0].toUpperCase()}${whom.slice(1)}`} shelves={aroundHere(slug)}>{brief(people, whom, { languages: city })}</Browse>
    </main>
  );
}
