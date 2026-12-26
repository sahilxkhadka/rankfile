import { Fragment } from 'react';
import { Link } from './Link';

/** Shows where a page sits, with a way back up. The last entry is the page itself. */
export const Crumbs = ({ trail, here }: { trail: [to: string, label: string][]; here: string }) => (
  <nav className="crumbs" aria-label="Breadcrumb">
    {trail.map(([to, label]) => <Fragment key={to}><Link href={to}>{label}</Link><span aria-hidden="true">/</span></Fragment>)}
    <span aria-current="page">{here}</span>
  </nav>
);
