import { everyone, profile } from '@/server/atlas';
import { badge } from '@/server/badge';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => everyone().map(({ country, user }) => ({ country, file: `${user.login}.svg` }));
export async function GET(_: Request, { params }: { params: Promise<{ country: string; file: string }> }) {
  const { country, file } = await params;
  const found = profile(country, file.replace('.svg', ''))!;
  return new Response(badge(found.country.name, found.rank, found.user), { headers: { 'Content-Type': 'image/svg+xml' } });
}
