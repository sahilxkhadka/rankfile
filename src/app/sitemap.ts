import type { MetadataRoute } from 'next';
import { at } from '@/lib/site';
import { countries, everyone, topicsOf, totals, worldLanguages } from '@/server/atlas';

import { guides } from '@/server/guides';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = totals().updatedAt;
  const paths = [
    '/', '/rankings/', '/compare/', '/how/', '/guides/',
    ...guides().map(({ slug }) => `/guides/${slug}/`),
    ...countries().map(({ slug }) => `/country/${slug}/`),
    ...worldLanguages().map(({ slug }) => `/language/${slug}/`),
    ...countries().flatMap((country) => topicsOf(country.slug).map((topic) => `/country/${country.slug}/${topic.slug}/`)),
    ...everyone().filter(({ user }) => !user.late).map(({ country, user }) => `/dev/${country}/${user.login}/`),
  ];
  return paths.map((path) => ({ url: at(path), lastModified }));
}
