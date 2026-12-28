'use client';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export type Tab = { key: string; label: ReactNode; clay?: boolean; onReach?: () => void };

/** A row of tabs with a line that slides to the current one. `last` can end the row with something else, such as a picker. */
export function Tabs({ label, value, tabs, onChange, last }: { label: string; value: string; tabs: Tab[]; onChange: (key: string) => void; last?: { on: boolean; children: ReactNode } }) {
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways, so bring the current tab into view.
  useEffect(() => {
    const box = row.current!, tab = box.querySelector('i')?.parentElement;
    if (tab) box.scrollTo({ left: tab.offsetLeft - box.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  }, [value]);
  const line = <m.i layoutId={id} transition={{ type: 'spring', stiffness: 460, damping: 38 }} />;
  return (
    <ToggleGroup className="line-tabs" aria-label={label} ref={row} value={[value]} onValueChange={([next]) => next && onChange(next as string)}>
      {tabs.map((tab) => (
        <span key={tab.key} className={tab.clay ? 'clay' : undefined}>
          <ToggleGroupItem value={tab.key} className="line-tab" onPointerEnter={tab.onReach}>{tab.label}</ToggleGroupItem>
          {tab.key === value && line}
        </span>
      ))}
      {last && <span>{last.children}{last.on && line}</span>}
    </ToggleGroup>
  );
}
