import { avatar } from '@/lib/format';

/** Someone's picture. Their first letter shows until it arrives, or instead if it never does. */
export const Face = ({ id, login, size = 40, eager = false }: { id: number; login: string; size?: number; eager?: boolean }) => (
  <span className="face" data-letter={login[0].toUpperCase()} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
    <img src={avatar(id, size * 2)} width={size} height={size} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
  </span>
);
