import { ChevronRightIcon } from 'lucide-react';
import { Link } from '@/components/Link';

/** Guides to open, each with what it answers. */
export const GuideList = ({ guides }: { guides: { slug: string; /** Where it is, if not with the others. */ to?: string; short: string; description: string }[] }) => (
  <ul className="guide-list">{guides.map(({ slug, to = `/guides/${slug}/`, short, description }) => (
    <li key={slug}><Link href={to}><span><b>{short}</b><small>{description}</small></span><ChevronRightIcon aria-hidden="true" /></Link></li>
  ))}</ul>
);
