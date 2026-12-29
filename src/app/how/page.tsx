import type { CSSProperties } from 'react';
import { SCORE_PARTS } from '@pipeline/metrics.mjs';
import { REPO } from '@/lib/site';
import settings from '../../../config/settings.json';
import { describe } from '@/server/seo';
import '@/styles/how.css';

export const metadata = describe({ title: 'How are GitHub developers ranked?', description: 'Where the data comes from, what the overall score is made of, how commits with Claude are counted, and how to join or leave the rankings.', path: '/how/' });

const HOW: Record<string, string> = {
  consistency: 'Days with at least one contribution, shared private ones included. Full marks at 260, about every working day.',
  volume: 'Public contributions on a log scale. Full marks at 10,000, so automated commits stop paying off.',
  collaboration: 'Pull requests, issues, and reviews counted twice, on a log scale.',
  reach: 'Followers, on a log scale.',
  craft: 'Stars on their ten most-starred repositories, on a log scale.',
};

export default function How() {
  return (
    <main className="page prose">
      <h1>How it works</h1>
      <h2 className="opens">Who is ranked?</h2>
      <p>Everything comes from GitHub's public API. For each country, we take the {settings.candidatesPerCountry} most-followed people who name it, or one of its cities, on their profile. Then we rank them by what they did in the past year. The rankings refresh once a month.</p>
      <h2 id="score">How is the overall score made?</h2>
      <p>The Overall ranking uses a score out of 1,000, made of five parts. Counting contributions alone would put accounts that post hundreds of automated commits a day on top, so no single part can carry someone there.</p>
      <ul className="weights">{SCORE_PARTS.map((p) => <li key={p.key} style={{ '--weight': p.weight } as CSSProperties}><b>{p.weight}</b><span>{p.label}</span></li>)}</ul>
      <dl>{SCORE_PARTS.map((p) => <div key={p.key}><dt>{p.label}</dt><dd>{HOW[p.key]}</dd></div>)}</dl>
      <h2 id="claude">How are commits with Claude counted?</h2>
      <p>Claude Code signs the commits it helps write with a co-author line. We count a person's public commits from the past year that carry it, and divide by all their public commits in the same search. It's a fact about how someone works, so it never adds to or takes away from the score.</p>
      <p>GitHub's commit search also finds copies of a commit in other people's repositories. So the count never goes above the person's own commits, and we mark it unclear and leave it off the Claude ranking when copies outnumber them five to one.</p>
      <p>The count misses private work, commits where the line was removed, and code from Claude that was committed by hand.</p>
      <h2>What do Rising and streaks count?</h2>
      <p>Rising compares the last 13 full weeks with the 13 before. Each week counts up to 100 contributions, so a script can't fake a surge. A current streak survives an empty today, because today isn't over yet.</p>
      <h2>Who is missing?</h2>
      <p>Location is free text, so some people are missed and some land in the wrong country. GitHub can't list people by contributions, so someone with few followers is missing until they add themselves.</p>
      <h2 id="private">Do private contributions count?</h2>
      <p>GitHub shows how many private contributions someone made only if they chose to share that. For those who did, private days count towards active days, streaks, Rising and the yearly charts, because GitHub's calendar mixes them in. The Contributions ranking and the Volume score count public work only. On that ranking, Total adds the private work people share. Nobody else can check private work, so that list is easier to inflate, and it never touches the score.</p>
      <h2 id="projects">Which projects are listed?</h2>
      <p>Open source projects that ranked developers made commits to in the past year. We look at everyone's best-known project, at the most starred ones on GitHub, and at those with issues for beginners. A project gets a page when several ranked people work on it, or when one does and many people starred it. GitHub names the hundred biggest contributors of each, so someone new to a very large project can be missing.</p>
      <h2 id="join">How do I get on the list?</h2>
      <p>You don't need a following. Add your username to <code>config/guests.json</code> in <a href={REPO}>the repository</a>, make sure your GitHub location names one country, and the next monthly refresh ranks you with everyone else.</p>
      <h2 id="opt-out">How do I leave the rankings?</h2>
      <p>Open an issue from your account on <a href={`${REPO}/issues`}>the repository</a>. The opt-out list stores a hash, so it doesn't name you.</p>
    </main>
  );
}
