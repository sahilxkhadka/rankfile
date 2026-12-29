'use client';
import { InfoIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { hovers } from '@/lib/media';
import type InfoCard from './InfoCard';

export type InfoProps = { /** What a screen reader calls the icon. */ label: string; children: ReactNode };

const card = () => import('./InfoCard').then((module) => module.default);

/** An "i" that holds an explanation, so the page doesn't have to. It opens on pointing, on tapping and from the keyboard. */
export function Info({ label, children }: InfoProps) {
  const [Card, setCard] = useState<typeof InfoCard>();
  const [wanted, setWanted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const load = () => card().then((ready) => {
    // A mouse that got here first and is resting on the icon won't send another event, so the card starts open.
    if (hovers() && button.current?.matches(':hover')) setWanted(true);
    setCard(() => ready);
  }, () => {});
  // The card's code comes after the page. With a mouse it is ready before anyone points; without one, a touch asks for it.
  useEffect(() => {
    if (!hovers()) return;
    const timer = setTimeout(load, 600);
    return () => clearTimeout(timer);
  }, []);
  if (Card) return <Card label={label} open={wanted}>{children}</Card>;
  return (
    <button
      ref={button} type="button" className="info" aria-label={label} aria-haspopup="dialog" aria-expanded={false}
      onPointerEnter={card} onFocus={card} onClick={() => { setWanted(true); load(); }}
    >
      <InfoIcon />
    </button>
  );
}
