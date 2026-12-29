import { avatar } from '@/lib/format';

/** The picture of whoever owns a project, square like the ones of teams on GitHub. */
export const Mark = ({ owner, name, size = 40, eager = false }: { owner: number; name: string; size?: number; eager?: boolean }) => (
  <span className="mark" data-letter={name[0].toUpperCase()} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
    <img key={owner} src={avatar(owner, size * 2)} width={size} height={size} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" suppressHydrationWarning />
  </span>
);
