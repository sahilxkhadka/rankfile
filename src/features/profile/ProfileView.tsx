'use client';
import { Crumbs } from '@/components/Crumbs';
import { Info } from '@/components/Info';
import { ProjectLinks } from '@/components/ProjectLinks';
import { StructuredData, breadcrumbs, devPath } from '@/lib/site';
import { avatar, inside, num } from '@/lib/format';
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
  const { user: u, rank, country, updatedAt } = profile;
  return (
    <main className="profile">
      <StructuredData graph={[
        breadcrumbs([['/rankings/', 'World rankings'], [`/country/${country.slug}/`, country.name], [devPath(country.slug, u), u.login]]),
        { '@type': 'ProfilePage', dateModified: updatedAt, mainEntity: { '@type': 'Person', name: u.name || u.login, alternateName: u.login, identifier: String(u.id), description: `Ranked #${rank} on GitHub ${inside(country.name)}`, image: avatar(u.id, 400), sameAs: [`https://github.com/${u.login}`], interactionStatistic: { '@type': 'InteractionCounter', interactionType: 'https://schema.org/FollowAction', userInteractionCount: u.followers } } },
      ]} />
      <section className="desk">
        <Crumbs trail={[['/rankings', 'World'], [`/country/${country.slug}`, country.name]]} here={u.login} />
        <Passport {...profile} />
        <Actions profile={profile} />
      </section>
      <Ranks {...profile} />
      {profile.work.length > 0 && (
        <section className="band working">
          <h2>Works on{'\u00a0'}<Info label="Which projects these are">Open source projects with a page here, and commits to their main branch in the past year.</Info></h2>
          <ProjectLinks work={profile.work} says={([, commits]) => <><b>{num(commits)}</b> {commits === 1 ? 'commit' : 'commits'}</>} />
        </section>
      )}
      <div className="halves"><Points user={u} />{u.claude && <WithClaude user={u} />}<Beside {...profile} /></div>
    </main>
  );
}
