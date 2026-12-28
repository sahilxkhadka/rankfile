import type { MetadataRoute } from 'next';
import { countries, everyone, totals } from '@/server/atlas';
import { at } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = totals().updatedAt;
  const paths = ['/', '/rankings/', '/compare/', '/how/', ...countries().map((c) => `/country/${c.slug}/`), ...everyone().filter(({ user }) => !user.late).map(({ country, user }) => `/dev/${country}/${user.login}/`)];
  return paths.map((path) => ({ url: at(path), lastModified }));
}
