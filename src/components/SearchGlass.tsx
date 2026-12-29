import { SearchIcon } from 'lucide-react';
import { Loader } from './Loader';

/** The magnifying glass in a search box. While the box waits for typing to pause, the logo takes its place. */
export const SearchGlass = ({ busy }: { busy: boolean }) => (
  <span className="glass" data-busy={busy || undefined} aria-hidden="true"><SearchIcon />{busy && <Loader size={24} />}</span>
);
