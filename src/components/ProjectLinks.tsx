import type { ReactNode } from 'react';
import { projectPath } from '@/lib/site';
import type { Work } from '@/lib/types';
import { Link } from './Link';
import { Mark } from './Mark';

/** Projects to open, each with something said about it at the end. */
export const ProjectLinks = ({ work, says }: { work: Work[]; says: (work: Work) => ReactNode }) => (
  <ul className="works">
    {work.map((project) => {
      const [name, , owner, late] = project;
      const [by, short] = name.split('/');
      return <li key={name}><Link href={projectPath(name, late)}><Mark owner={owner} name={name} size={42} /><span><b>{short}</b>{' '}<small>{by}</small></span>{' '}<em>{says(project)}</em></Link></li>;
    })}
  </ul>
);
