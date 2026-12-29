import 'server-only';
import type { Metadata } from 'next';
import type { Row } from '@pipeline/metrics.mjs';
import { who } from '@/lib/format';
import { at, devPath } from '@/lib/site';
import { totals } from './atlas';

type Page = {
  title: string; description: string; path: string;
  /** Someone's picture, for a small preview of their page. */
  face?: string;
  /** The name of a picture under /preview. */
  picture?: string;
  /** The same list as plain text, for assistants and scripts. */
  text?: string;
};

/** A page's title, description, canonical address and link preview. X reads the same tags, so it only needs the card's shape. */
export function describe({ title, description, path, face, picture, text }: Page): Metadata {
  const image = face ? { url: face, width: 400, height: 400 } : { url: at(picture ? `/preview/${picture}.png` : '/preview.jpg'), width: 1200, height: 630, alt: picture ? title : 'Rankfile: where do you rank on GitHub?' };
  return {
    title, description,
    alternates: { canonical: at(path), types: { 'application/rss+xml': at('/feed.xml'), ...(text && { 'text/markdown': at(text) }) } },
    openGraph: { type: 'website', siteName: 'Rankfile', title, description, url: at(path), images: [image] },
    twitter: { card: face ? 'summary' : 'summary_large_image' },
  };
}

export const PUBLISHER = { '@type': 'Organization', '@id': at('/#publisher'), name: 'Rankfile', url: at('/'), logo: { '@type': 'ImageObject', url: at('/icon-512.png'), width: 512, height: 512 } };

/** A page that is a ranking, in the form search engines read. */
export const rankingPage = ({ name, description, path, people }: { name: string; description: string; path: string; people: Row[] }) => ({
  '@type': 'CollectionPage', name, description, url: at(path), dateModified: totals().updatedAt, inLanguage: 'en', publisher: PUBLISHER,
  mainEntity: {
    '@type': 'ItemList', name, numberOfItems: people.length, itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: people.map((u, i) => ({ '@type': 'ListItem', position: i + 1, name: who(u), url: at(devPath(u.country!, u)) })),
  },
});
