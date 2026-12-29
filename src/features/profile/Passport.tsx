import { streakDays } from '@pipeline/metrics.mjs';
import { Fragment, type CSSProperties } from 'react';
import { Face } from '@/components/Face';
import { Facts } from '@/components/Facts';
import { Flag } from '@/components/Flag';
import { inside, num, plural } from '@/lib/format';
import type { Profile } from '@/server/atlas';
import { Booklet, Print } from './Booklet';
import { Skyline } from './Skyline';
import { stampsOf } from './stamps';
import { yearTitle } from '@/lib/weeks';

/** An open passport: who they are on one page, their year on the other. */
export const Passport = (profile: Profile) => (
  <Booklet>
    <Person {...profile} />
    <Year {...profile} />
  </Booklet>
);

const Person = ({ user: u, rank, world, country }: Profile) => (
  <div className="leaf bio">
    <Print weeks={u.weeks} />
    <div className="holder">
      <span className="photo"><Face id={u.id} login={u.login} size={200} eager /></span>
      <div>
        <h1 className={u.name.length > 20 ? 'long' : undefined}>{u.name}</h1>
        <a href={`https://github.com/${u.login}`}>@{u.login}</a>
        <p className="place"><b>#{num(rank)}</b><span>{inside(country.name)}{'\u00a0'}<Flag iso={country.iso} /><small>#{num(world)} in the world</small></span></p>
      </div>
    </div>
    <Facts className="fields" facts={[
      ['Overall score', <>{num(u.score)}<small> of 1,000</small></>],
      ['Mostly writes', u.language],
      ['Stars', num(u.stars)],
      ['On GitHub since', u.since],
      ['Based in', u.location?.replace(/,(?=\S)/g, ', ')],
      ['Works at', u.company?.replace(/^https?:\/\/(www\.)?|\/$/g, '')],
      ['Known for', u.topRepo && <Repo login={u.login} name={u.topRepo.name} />],
    ]} />
  </div>
);

/** A repository's name, which may break after an underscore. */
const Repo = ({ login, name }: { login: string; name: string }) => (
  <a href={`https://github.com/${login}/${name}`}>{name.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{part}<wbr /></Fragment>)}</a>
);

const TURNS = [-3, 2, -1.5, 3, -2, 1.5];

function Year({ user: u, updatedAt }: Profile) {
  const quiet = !u.weeks.some(Boolean);
  const stamps = stampsOf(u);
  return (
    <div className="leaf visa">
      <h2>{yearTitle(u.weeks, updatedAt)}</h2>
      {!quiet && <p>{u.private > 0 ? `${num(u.contributions)} public, ${num(u.private)} private contributions` : plural(u.contributions, 'public contribution')}</p>}
      {quiet ? <p>GitHub shows no contributions from {u.login} in the last twelve months.</p> : <>
        <Skyline weeks={u.weeks} updatedAt={updatedAt} />
        <Facts className="figures" facts={[['active days', num(u.activeDays)], ['days in the longest streak', streakDays(u.longestStreak)], [u.prs === 1 ? 'pull request' : 'pull requests', num(u.prs)], [u.reviews === 1 ? 'code review' : 'code reviews', num(u.reviews)]]} />
      </>}
      {stamps.length > 0 && (
        <ul className="stamps" aria-label="Stamps">
          {stamps.slice(0, TURNS.length).map((s, i) => <li key={s.key} className={s.key === 'claude' ? 'clay' : undefined} style={{ '--i': i, rotate: `${TURNS[i]}deg` } as CSSProperties}><b>{s.title}</b><span>{s.note}</span></li>)}
        </ul>
      )}
    </div>
  );
}
