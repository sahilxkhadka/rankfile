'use client';
import { Crumbs } from '@/components/Crumbs';
import { StructuredData, breadcrumbs } from '@/lib/site';
import { avatar } from '@/lib/format';
import type { Profile } from '@/server/atlas';
import { Actions } from './Actions';
import { Beside } from './Beside';
import { Passport } from './Passport';
import { Ranks } from './Ranks';
import { Points, WithClaude } from './Score';

/**
 * A developer's page. It runs in the browser as a whole, on purpose: there are thousands of these pages,
 * and sending each one's numbers takes a third of the space that sending its finished parts would.
 */
export function ProfileView(profile: Profile) {
  const { user: u, country, updatedAt } = profile;
  return (
    <main className="profile">
      <StructuredData graph={[
        breadcrumbs([['/rankings/', 'World rankings'], [`/country/${country.slug}/`, country.name], [`/dev/${country.slug}/${u.login}/`, u.login]]),
        { '@type': 'ProfilePage', dateModified: updatedAt, mainEntity: { '@type': 'Person', name: u.name, alternateName: u.login, image: avatar(u.id, 400), sameAs: [`https://github.com/${u.login}`] } },
      ]} />
      <section className="desk">
        <Crumbs trail={[['/rankings', 'World'], [`/country/${country.slug}`, country.name]]} here={u.login} />
        <Passport {...profile} />
        <Actions profile={profile} />
      </section>
      <Ranks {...profile} />
      <section className="halves"><Points user={u} />{u.claude && <WithClaude user={u} />}</section>
      <Beside {...profile} />
    </main>
  );
}
