import type { Metadata } from 'next';
import { ProfileView } from '@/features/profile/ProfileView';
import { avatar, inside, num } from '@/lib/format';
import { everyone, profile } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/profile.css';

type Props = { params: Promise<{ country: string; login: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => everyone().map(({ country, user }) => ({ country, login: user.login }));

const find = async (params: Props['params']) => { const { country, login } = await params; return profile(country, login)!; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { user: u, rank, world, country } = await find(params);
  return describe({
    title: `${u.name === u.login ? u.login : `${u.name} (${u.login})`}: #${rank} on GitHub ${inside(country.name)}`,
    description: `${u.name} ranks #${rank} ${inside(country.name)} and #${num(world)} in the world on GitHub, with ${num(u.contributions)} public contributions and ${u.activeDays} active days this year${u.language ? `, mostly in ${u.language}` : ''}.`,
    path: `/dev/${country.slug}/${u.login}/`,
    face: avatar(u.id, 400),
  });
}

export default async function Developer({ params }: Props) {
  return <ProfileView {...await find(params)} />;
}
