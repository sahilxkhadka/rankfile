import { useState } from 'react';
import { avatar } from '../lib/data';

export function Face({ id, login, size = 40 }: { id: number; login: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="face" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {broken ? login[0].toUpperCase() : <img src={avatar(id, size * 2)} width={size} height={size} alt="" loading="lazy" onError={() => setBroken(true)} />}
    </span>
  );
}
