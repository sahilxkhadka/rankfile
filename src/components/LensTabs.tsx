import { motion } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { LENSES } from '../lib/metrics';

/** The ranking `step` places along from this one, or undefined at either end. */
export const nextLens = (key: string, step: number) => LENSES[LENSES.findIndex((lens) => lens.key === key) + step]?.key;

export function LensTabs({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways, so bring the chosen tab into view.
  useEffect(() => {
    const [box, tab] = [row.current!, row.current!.querySelector<HTMLElement>('[aria-pressed="true"]')];
    if (tab) box.scrollTo({ left: tab.offsetLeft - box.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  return (
    <ToggleGroup className="lenses" aria-label="Rank by" ref={row} value={[value]} onValueChange={([next]) => next && onChange(next as string)}>
      {LENSES.map((lens) => (
        <ToggleGroupItem key={lens.key} value={lens.key} className={lens.key === 'claude' ? 'clay' : ''}>
          {lens.key === value && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
          <span>{lens.title}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
