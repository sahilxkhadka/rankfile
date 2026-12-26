import type { MetadataRoute } from 'next';
import { at } from '@/lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/data/' }, sitemap: at('/sitemap.xml') };
}
