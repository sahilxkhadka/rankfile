import type { Metadata } from 'next';
import { ProjectView } from '@/features/projects/ProjectView';
import { avatar, list, num, plural } from '@/lib/format';
import { projectPath } from '@/lib/site';
import { project, projectPages } from '@/server/projects';
import { describe } from '@/server/seo';
import '@/styles/rankings.css';
import '@/styles/projects.css';

type Props = { params: Promise<{ owner: string; name: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projectPages().map((p) => { const [owner, name] = p.name.split('/'); return { owner, name }; });

const find = async (params: Props['params']) => { const { owner, name } = await params; return project(`${owner}/${name}`)!; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return describe({
    title: `Who writes ${p.name}: its top developers`,
    description: `${list(p.people.slice(0, 3).map((u) => u.login))} ${p.people.length > 1 ? 'lead' : 'leads'} the past year’s ${p.commits ? `${num(p.commits)} commits` : 'commits'} to ${p.name}.${p.starter ? ` It has ${plural(p.starter, 'open issue')} for a first contribution.` : ''} ${p.description}`.slice(0, 300),
    path: projectPath(p.name),
    face: avatar(p.owner, 400),
  });
}

export default async function ProjectPage({ params }: Props) {
  return <ProjectView {...await find(params)} />;
}
