import type { ComponentProps } from 'react';
import { roundFlag } from '@/lib/flags';
import { avatar } from '@/lib/format';
import type { Place } from '@/lib/types';

/** Someone's picture. Their first letter shows until it arrives, or instead if it never does. */
export const Face = ({ id, login, size = 40, eager = false }: { id: number; login: string; size?: number; eager?: boolean }) => (
  <span className="face" data-letter={login[0].toUpperCase()} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
    <img key={id} src={avatar(id, size * 2)} width={size} height={size} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" suppressHydrationWarning />
  </span>
);

/** Someone's picture with their country's flag set into its edge. */
export const FlaggedFace = ({ from, ...face }: ComponentProps<typeof Face> & { from?: Place }) => (
  <span className="flagged"><Face {...face} />{from && <img src={roundFlag(from.iso)} alt={from.name} title={from.name} width={24} height={24} />}</span>
);

/** Runs in the page's head, because a picture can fail before React starts. Hiding it leaves the letter, not the browser's broken-picture sign. */
export const HIDE_BROKEN = `addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true)`;
