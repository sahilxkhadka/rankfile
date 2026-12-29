import { SCORE_PARTS, claudeCommits, claudeShare } from '@pipeline/metrics.mjs';
import type { CSSProperties } from 'react';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';
import { Seen } from '@/components/Seen';
import { claudeHidden, num, plural } from '@/lib/format';
import type { User } from '@/lib/types';

/** What each part of the score counts, in this person's own numbers. */
const BEHIND: Record<string, (u: User) => string> = {
  consistency: (u) => plural(u.activeDays, 'active day'),
  volume: (u) => plural(u.contributions, 'public contribution'),
  collaboration: (u) => [plural(u.prs, 'PR'), plural(u.reviews, 'review'), plural(u.issues, 'issue')].join(', '),
  reach: (u) => plural(u.followers, 'follower'),
  craft: (u) => (u.stars ? `${plural(u.stars, 'star')} on their top repositories` : 'No stars on their own repositories'),
};

/** The score as squares of ten points, a row for each part. The last one is as solid as the points that are left for it. */
export const Points = ({ user: u }: { user: User }) => (
  <Seen className="points">
    <h2>Where the {num(u.score)} comes from{'\u00a0'}<Info label="How the score works">Five parts add up to 1,000. Each square is 10 points. <Link href="/how">How the score works</Link></Info></h2>
    <ul>
      {SCORE_PARTS.map((part, i) => {
        const points = part.of(u) * part.weight;
        return (
          <li key={part.key}>
            <span className="counted">{part.label}<small>{BEHIND[part.key](u)}</small></span>
            <b>{Math.round(points)}<small> of {part.weight}</small></b>
            <span className="tens" aria-hidden="true" style={{ '--of': part.weight / 10, '--tens': +(points / 10).toFixed(2), '--i': i } as CSSProperties} />
          </li>
        );
      })}
    </ul>
  </Seen>
);

/** How much of their public work names Claude. A hundred squares, one for each percent. */
export function WithClaude({ user: u }: { user: User }) {
  const [count, share] = [claudeCommits(u), claudeShare(u)];
  const lit = share ? Math.max(1, Math.round(share)) : 0;
  const [unclear, hidden] = [share === null, claudeHidden(u)];
  return (
    <Seen className="with-claude">
      <h2>Written with Claude{'\u00a0'}<Info label="How this is counted">{unclear
        ? 'They ship public commits with Claude, but their work is copied into so many repositories that a count would mislead.'
        : 'Public commits this year that name Claude as co-author. Each square is 1% of the commits GitHub search finds.'} <Link href="/how#claude">How we count</Link></Info></h2>
      <div>
        <div><strong>{hidden ? '?' : unclear ? 'Yes' : `${share}%`}</strong><p>{hidden ? 'GitHub’s search leaves out their commits' : unclear ? 'Count unclear' : count ? `${plural(count, 'public commit')} this year` : 'None of their public commits this year'}</p>
          {count > 0 && <a href={`https://github.com/search?type=commits&q=${encodeURIComponent(`author:${u.login} "noreply@anthropic.com"`)}`}>See them on GitHub</a>}</div>
        {!unclear && <span className="hundred" aria-hidden="true" style={{ '--share': lit } as CSSProperties} />}
      </div>
    </Seen>
  );
}
