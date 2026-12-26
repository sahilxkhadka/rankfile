import { SCORE_PARTS, claudeCommits, claudeShare } from '@pipeline/metrics.mjs';
import type { CSSProperties } from 'react';
import { Link } from '@/components/Link';
import { Seen } from '@/components/Seen';
import { num } from '@/lib/format';
import type { User } from '@/lib/types';

/** Each part is as tall as the points it can give and as full as the points earned, so the filled area is the score. */
export const Points = ({ user: u }: { user: User }) => (
  <Seen className="points">
    <h2>Where the {num(u.score)} comes from</h2>
    <ul>
      {SCORE_PARTS.map((part, i) => {
        const full = part.of(u);
        return (
          <li key={part.key} style={{ flexGrow: part.weight }}>
            <span>{part.label}</span>
            <span className="tank" aria-hidden="true"><i style={{ '--full': full.toFixed(3), '--i': i } as CSSProperties} /></span>
            <b>{Math.round(full * part.weight)}<small> of {part.weight}</small></b>
          </li>
        );
      })}
    </ul>
    <Link href="/how">How the score works</Link>
  </Seen>
);

/** How much of their public work names Claude. A hundred squares, one for each percent. */
export function WithClaude({ user: u }: { user: User }) {
  const [count, share] = [claudeCommits(u), claudeShare(u)];
  const lit = share ? Math.max(1, Math.round(share)) : 0;
  const note = !count ? 'No public commits this year name Claude as co-author.'
    : share === null ? 'They ship public commits with Claude, but their work is copied into so many repositories that a count would mislead.'
      : `${num(count)} public commit${count === 1 ? '' : 's'} this year name${count === 1 ? 's' : ''} Claude as co-author. Each square is 1% of the commits GitHub search finds.`;
  return (
    <Seen className="with-claude">
      <h2>Written with Claude</h2>
      <div>
        <div><strong>{share === null ? 'Yes' : `${share}%`}</strong><p>{note}</p>
          {count > 0 && <a href={`https://github.com/search?type=commits&q=${encodeURIComponent(`author:${u.login} "noreply@anthropic.com"`)}`}>See them on GitHub</a>}</div>
        {share !== null && <span className="hundred" aria-hidden="true" style={{ '--share': lit } as CSSProperties} />}
      </div>
    </Seen>
  );
}
