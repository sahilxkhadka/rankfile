import { ProjectLinks } from '@/components/ProjectLinks';
import { inside, list, num } from '@/lib/format';
import type { Player } from './Match';

/** What the two share: a language, a country, and above all the projects that both of them work on. */
export function Common({ a, b }: { a: Player; b: Player }) {
  const both = a.work.filter(([name]) => b.work.some(([other]) => other === name));
  const facts = [
    a.user.language && a.user.language === b.user.language && `both mostly write ${a.user.language}`,
    a.place.slug === b.place.slug && `both are ranked ${inside(a.place.name)}`,
  ].filter((fact): fact is string => !!fact);
  if (!both.length && !facts.length) return null;
  const said = list(facts);
  return (
    <section className="common">
      <h2>In common</h2>
      {said && <p>They {said}.</p>}
      {both.length > 0 && <ProjectLinks work={both} says={([name, commits]) => <><i className="a">{num(commits)}</i><i className="b">{num(b.work.find(([other]) => other === name)![1])}</i> commits</>} />}
    </section>
  );
}
