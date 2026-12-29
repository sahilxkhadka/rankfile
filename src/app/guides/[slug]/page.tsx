import type { Metadata } from 'next';
import { Crumbs } from '@/components/Crumbs';
import { Article } from '@/features/guides/Article';
import { GuideList } from '@/features/guides/GuideList';
import { StructuredData, at, breadcrumbs } from '@/lib/site';
import { monthYear } from '@/lib/format';
import { totals } from '@/server/atlas';
import { asOf } from '@/server/brief';
import { KINDS, asHtml, guide, guides } from '@/server/guides';
import { PUBLISHER, describe } from '@/server/seo';
import '@/styles/guides.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, title, description } = guide((await params).slug);
  return describe({ title, description, path: `/guides/${slug}/`, picture: `guide-${slug}`, text: `/text/${slug}.md` });
}

export default async function GuidePage({ params }: Props) {
  const here = guide((await params).slug);
  const { slug, title, short, description, kind, published } = here;
  const path = `/guides/${slug}/`;
  // Guides about the data are as new as the data.
  const modified = kind === 'numbers' || slug === 'ai-coding-top-developers' ? totals().updatedAt : published;
  return (
    <main className="page guide">
      <StructuredData graph={[
        breadcrumbs([['/guides/', 'Guides'], [path, short]]),
        { '@type': 'Article', headline: title, description, url: at(path), image: at(`/preview/guide-${slug}.png`), datePublished: published, dateModified: modified, inLanguage: 'en', author: PUBLISHER, publisher: PUBLISHER, isAccessibleForFree: true },
      ]} />
      <Crumbs trail={[['/guides', 'Guides']]} here={KINDS[kind]} />
      <h1>{title}</h1>
      <p className="when">{modified === published ? `Checked in ${monthYear(new Date(published))}` : `Numbers from ${asOf()}`}</p>
      <Article html={asHtml(here)} />
      <aside><h2>More on this</h2><GuideList guides={guides().filter((other) => other.kind === kind && other.slug !== slug).slice(0, 4)} /></aside>
    </main>
  );
}
