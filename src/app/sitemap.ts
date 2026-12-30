import type { MetadataRoute } from 'next';
import { at, projectPath } from '@/lib/site';
import { countries, everyone, topicsOf, totals, worldLanguages } from '@/server/atlas';
import { guides } from '@/server/guides';
import { projectPages } from '@/server/projects';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = totals().updatedAt;
  const paths = [
    '/', '/rankings/', '/projects/', '/compare/', '/how/', '/guides/',
    ...guides().map(({ slug }) => `/guides/${slug}/`),
    ...countries().map(({ slug }) => `/country/${slug}/`),
    ...worldLanguages().map(({ slug }) => `/language/${slug}/`),
    ...countries().flatMap((country) => topicsOf(country.slug).map((topic) => `/country/${country.slug}/${topic.slug}/`)),
    ...everyone().filter(({ user }) => !user.late).map(({ country, user }) => `/dev/${country}/${user.login}/`),
    ...projectPages().map(({ name }) => projectPath(name)),
  ];
  return paths.map((path) => ({ url: at(path), lastModified }));
}
