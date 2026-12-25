import { motion } from 'motion/react';
import { useId } from 'react';
import { LENSES } from '../lib/metrics';

export function LensTabs({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  const id = useId();
  return (
    <div className="lenses" role="group" aria-label="Rank by">
      {LENSES.map((lens) => (
        <button key={lens.key} aria-pressed={lens.key === value} className={lens.key === 'claude' ? 'clay' : ''} onClick={() => onChange(lens.key)}>
          {lens.key === value && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
          <span>{lens.title}</span>
        </button>
      ))}
    </div>
  );
}
