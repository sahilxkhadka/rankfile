import { motion } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import { LENSES } from '../lib/metrics';

export function LensTabs({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways, so bring the chosen tab into view.
  useEffect(() => {
    const [box, tab] = [row.current!, row.current!.querySelector<HTMLElement>('[aria-pressed="true"]')];
    if (tab) box.scrollTo({ left: tab.offsetLeft - box.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  return (
    <div className="lenses" role="group" aria-label="Rank by" ref={row}>
      {LENSES.map((lens) => (
        <button key={lens.key} aria-pressed={lens.key === value} className={lens.key === 'claude' ? 'clay' : ''} onClick={() => onChange(lens.key)}>
          {lens.key === value && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
          <span>{lens.title}</span>
        </button>
      ))}
    </div>
  );
}
