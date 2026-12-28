import type { Metadata } from 'next';
import { ProfileView } from '@/features/profile/ProfileView';
import { avatar, headline, inside, num } from '@/lib/format';
import { everyone, profile } from '@/server/atlas';
import { describe } from '@/server/seo';
import '@/styles/profile.css';

type Props = { params: Promise<{ country: string; login: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => everyone().filter(({ user }) => !user.late).map(({ country, user }) => ({ country, login: user.login }));

const find = async (params: Props['params']) => { const { country, login } = await params; return profile(country, login)!; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = await find(params);
  const { user: u, world, country, rank } = person;
  return describe({
    title: headline(person),
    description: `${u.name} ranks #${rank} ${inside(country.name)} and #${num(world)} in the world on GitHub, with ${num(u.contributions)} public contributions and ${u.activeDays} active days this year${u.language ? `, mostly in ${u.language}` : ''}.`,
    path: `/dev/${country.slug}/${u.login}/`,
    face: avatar(u.id, 400),
  });
}

export default async function Developer({ params }: Props) {
  return <ProfileView {...await find(params)} />;
}
