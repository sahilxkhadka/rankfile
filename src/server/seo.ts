import 'server-only';
import type { Metadata } from 'next';
import { at } from '@/lib/site';

const PREVIEW = { url: at('/preview.jpg'), width: 1200, height: 630, alt: 'Wander GitRank: where do you rank on GitHub?' };

/** A page's title, description, canonical address and link preview. X reads the same tags, so it only needs the card's shape. */
export function describe({ title, description, path, face }: { title: string; description: string; path: string; face?: string }): Metadata {
  return {
    title, description,
    alternates: { canonical: at(path) },
    openGraph: { type: 'website', siteName: 'Wander GitRank', title, description, url: at(path), images: [face ? { url: face, width: 400, height: 400 } : PREVIEW] },
    twitter: { card: face ? 'summary' : 'summary_large_image' },
  };
}
