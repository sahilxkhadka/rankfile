'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { use, useEffect } from 'react';
import { Missing } from '@/features/shell/Missing';
import { Wait, useAwake, useTitle } from '@/features/shell/late';
import { loadProjects, loadShelf } from '@/lib/load';
import { projectPath, shelfOf } from '@/lib/site';
import { ProjectView } from './ProjectView';
import '@/styles/rankings.css';
import '@/styles/projects.css';

/** The project named after the "?", as "owner/name". */
export function Shelved() {
  const name = useSearchParams().get('of') ?? '';
  return useAwake() ? <Found name={name} /> : <Wait />;
}

export const Found = ({ name }: { name: string }) => (/^[a-z\d][\w-]*\/[\w.-]+$/i.test(name) ? <Lookup key={name} name={name} /> : <Missing />);

function Lookup({ name }: { name: string }) {
  const found = use(loadShelf(shelfOf(name)))[name.toLowerCase()];
  useTitle(found && `${found.name} | Rankfile`);
  return found ? <ProjectView {...found} /> : <Built name={name} />;
}

/** A project that has got a page of its own since this link was made. */
function Built({ name }: { name: string }) {
  const has = use(loadProjects()).find((p) => !p.late && p.name.toLowerCase() === name.toLowerCase());
  const router = useRouter();
  useEffect(() => { if (has) router.replace(projectPath(has.name)); }, [has, router]);
  return has ? <Wait /> : <Missing />;
}
