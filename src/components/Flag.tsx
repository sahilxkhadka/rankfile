import { flag } from '@/lib/format';

export const Flag = ({ iso, className = '' }: { iso: string; className?: string }) => <span className={`flag ${className}`} aria-hidden="true">{flag(iso)}</span>;
