'use client';
import { ArrowUpRightIcon, CircleDotIcon, HandHelpingIcon, HeartIcon } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Crumbs } from '@/components/Crumbs';
import { Face, FlaggedFace } from '@/components/Face';
import { Facts } from '@/components/Facts';
import { Info } from '@/components/Info';
import { Link } from '@/components/Link';
import { Mark } from '@/components/Mark';
import { Seen } from '@/components/Seen';
import { buttonVariants } from '@/components/ui/button';
import { compact, num, plural } from '@/lib/format';
import { StructuredData, at, breadcrumbs, devPath, projectPath } from '@/lib/site';
import type { Project } from '@/server/projects';
import { Thanks } from './Thanks';

/** Where a project's open issues with any of these labels are. */
const issues = (name: string, labels: string[]) => `https://github.com/${name}/issues?q=${encodeURIComponent(`is:issue is:open label:${labels.map((label) => `"${label}"`).join(',')}`)}`;
const STARTER = ['good first issue', 'good-first-issue', 'beginner friendly', 'E-easy'];
const HELP = ['help wanted', 'help-wanted', 'PR welcome', 'contributions welcome'];
const PLATFORM: Record<string, string> = { GITHUB: 'GitHub Sponsors', OPEN_COLLECTIVE: 'Open Collective', KO_FI: 'Ko-fi', PATREON: 'Patreon', BUY_ME_A_COFFEE: 'Buy Me a Coffee', TIDELIFT: 'Tidelift', LIBERAPAY: 'Liberapay', POLAR: 'Polar', THANKS_DEV: 'thanks.dev', ISSUEHUNT: 'IssueHunt', COMMUNITY_BRIDGE: 'LFX Crowdfunding' };

/** A project's page: who writes it, and what anyone can do for them. */
export function ProjectView(project: Project) {
  const { name, description, language, color, stars, forks, lately, license, since, ranks } = project;
  const [owner, short] = name.split('/');
  return (
    <main className="project">
      <StructuredData graph={[
        breadcrumbs([['/projects/', 'Projects'], [projectPath(name, project.late), name]]),
        { '@type': 'SoftwareSourceCode', name, description, url: at(projectPath(name, project.late)), codeRepository: `https://github.com/${name}`, programmingLanguage: language ?? undefined, contributor: project.people.slice(0, 20).map((u) => ({ '@type': 'Person', name: u.login, url: at(devPath(u.place.slug, u)) })) },
      ]} />
      <section className="arrival titled">
        <Crumbs trail={[['/projects', 'Projects']]} here={name} />
        <div>
          <Mark owner={project.owner} name={name} size={112} eager />
          <div>
            <h1><small>{owner} /</small> {short}</h1>
            <p>{description}</p>
          </div>
          <a className={buttonVariants({ variant: 'secondary' })} href={`https://github.com/${name}`}>GitHub<ArrowUpRightIcon /></a>
        </div>
        <Facts className="gist" facts={[
          ['Stars', <Ranked key="stars" at={ranks.stars}>{compact(stars)}</Ranked>], ['Forks', <Ranked key="forks" at={ranks.forks}>{compact(forks)}</Ranked>],
          ['Monthly commits', lately ? <Ranked key="lately" at={ranks.activity}>{num(lately)}</Ranked> : null], ['Written in', language && <><i style={{ background: color }} />{language}</>],
          ['License', license === 'NOASSERTION' ? 'Custom' : license], ['Since', since],
        ]} />
      </section>
      {project.people.length > 0 && <Crew {...project} />}
      <Give {...project} />
      <Thanks project={project} />
    </main>
  );
}

/** A number, and its place among all projects if it is in the ranking. */
const Ranked = ({ at: place, children }: { at?: number; children: ReactNode }) => <>{children}{place && <small> #{place}</small>}</>;

const FIRST = 8;

/** Who wrote the past year's commits: a bar with a part for each person, then the people themselves. */
function Crew({ commits, people, hands }: Project) {
  const [on, setOn] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const theirs = people.reduce((sum, u) => sum + u.commits, 0);
  // Someone can be named as an author of the same commit as someone else, so people's numbers can pass the project's own.
  const total = Math.max(commits ?? 0, theirs);
  const rest = commits ? total - theirs : 0;
  const share = (n: number) => { const percent = (n / total) * 100; return percent >= 1 ? `${Math.round(percent)}%` : 'under 1%'; };
  const lead = people[0];
  const parts = people.filter((u) => u.commits / total > 0.004);
  // Below a twentieth, the bar would be one long "everyone else", and a share in the title would belittle the work.
  const telling = theirs / total >= 0.05;
  return (
    <section className="crew-band band">
      <h2>{commits && telling && (hands === 1 || lead.commits / total >= 0.5) ? <>{lead.login} wrote {share(lead.commits)} of this year’s commits</> : <>{plural(hands, 'ranked developer')} worked on it this year</>}{'\u00a0'}<Info label="What is counted">Commits to its main branch in the past year{commits ? `: ${num(commits)} in all` : ''}. {telling ? 'Everyone who isn’t in a ranking here, bots included, is under “everyone else”.' : 'Only people who are in a ranking here are named.'}</Info></h2>
      {telling && <Seen className="commits" onPointerLeave={() => setOn(null)}>
        {parts.map((u, i) => (
          <Link key={u.login} href={devPath(u.place.slug, u)} aria-label={`${u.login}, ${plural(u.commits, 'commit')}`} title={`${u.login}: ${share(u.commits)}`} data-on={on === u.login || undefined} style={{ flexGrow: u.commits, '--i': i } as CSSProperties} onPointerEnter={() => setOn(u.login)}>
            {u.commits / total > 0.02 && <Face id={u.id} login={u.login} size={44} eager />}
          </Link>
        ))}
        {rest / total > 0.004 && <span className="others" title={`Everyone else: ${share(rest)}`} style={{ flexGrow: rest, '--i': parts.length } as CSSProperties}>{rest / total > 0.16 && <>{share(rest)}<em> everyone else</em></>}</span>}
      </Seen>}
      <ul className="crew-list">
        {(all ? people : people.slice(0, FIRST)).map((u) => (
          <li key={u.login} data-on={on === u.login || undefined} onPointerEnter={() => setOn(u.login)} onPointerLeave={() => setOn(null)}>
            <Link href={devPath(u.place.slug, u)}><FlaggedFace id={u.id} login={u.login} size={48} from={u.place} /><span><b>{u.login}</b>{' '}<small>{plural(u.commits, 'commit')}</small></span>{' '}<em>{share(u.commits)}</em></Link>
          </li>
        ))}
      </ul>
      {!all && people.length > FIRST && <button type="button" className={`${buttonVariants({ variant: 'secondary' })} wide-more`} onClick={() => setAll(true)}>Show all {people.length}</button>}
    </section>
  );
}

/** The things anyone can do for a project, where it asks for them. */
function Give({ name, starter, help, funding }: Project) {
  const places = new Map(funding.map(([platform, url]) => [PLATFORM[platform] ?? hostOf(url), url]).reverse() as [string, string][]);
  const sponsor = [...places].reverse().slice(0, 3);
  if (!starter && !help && !sponsor.length) return null;
  return (
    <section className="give band">
      <h2>Give something back</h2>
      <ul>
        {starter > 0 && <li><a href={issues(name, STARTER)}><CircleDotIcon /><b>{num(starter)}</b><span>{starter === 1 ? 'issue' : 'issues'} for a first contribution</span><ArrowUpRightIcon /></a></li>}
        {help > 0 && <li><a href={issues(name, HELP)}><HandHelpingIcon /><b>{num(help)}</b><span>{help === 1 ? 'issue where' : 'issues where'} help is wanted</span><ArrowUpRightIcon /></a></li>}
        {sponsor.length > 0 && <li className="fund"><HeartIcon /><span>Sponsor it through</span><p>{sponsor.map(([place, url]) => <a key={url} href={url}>{place}<ArrowUpRightIcon /></a>)}</p></li>}
      </ul>
    </section>
  );
}
const hostOf = (url: string) => { try { return new URL(url).hostname.replace('www.', ''); } catch { return 'its own page'; } };
