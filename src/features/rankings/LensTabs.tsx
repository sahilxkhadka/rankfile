'use client';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef } from 'react';
import { LENSES } from '@pipeline/metrics.mjs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export function LensTabs({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways, so bring the chosen tab into view.
  useEffect(() => {
    const [box, tab] = [row.current!, row.current!.querySelector<HTMLElement>('[aria-pressed="true"]')];
    if (tab) box.scrollTo({ left: tab.offsetLeft - box.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  return (
    <ToggleGroup className="lenses rail" aria-label="Rank by" ref={row} value={[value]} onValueChange={([next]) => next && onChange(next as string)}>
      {LENSES.map((lens) => (
        <ToggleGroupItem key={lens.key} value={lens.key} className={lens.key === 'claude' ? 'clay' : ''}>
          {lens.key === value && <m.i layoutId={id} transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
          <span>{lens.title}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
