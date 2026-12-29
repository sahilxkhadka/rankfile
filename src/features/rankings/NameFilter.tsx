'use client';
import { XIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SearchGlass } from '@/components/SearchGlass';
import { useDebounced } from '@/lib/debounce';
import { still } from '@/lib/media';

type Props = { /** What is searched, for screen readers. */ label?: string; value: string; onChange: (value: string) => void; /** The list itself is still on its way. */ busy: boolean };

/** Narrows the ranking to a username or a name. The list follows once the typing pauses. */
export function NameFilter({ label = 'Search this ranking', value, onChange, busy }: Props) {
  const [text, setText] = useState(value);
  const { settled, waiting, settle } = useDebounced(text);
  const input = useRef<HTMLInputElement>(null);
  // The address holds the search. What it held last tells a change made here from one made elsewhere, such as the back button.
  const held = useRef(value);
  useEffect(() => { if (value !== held.current) { held.current = value; setText(value); } }, [value]);
  useEffect(() => { if (settled !== held.current) { held.current = settled; onChange(settled); } });
  // On a phone the keyboard takes half the screen, so the box moves up under the tabs to leave room for the names.
  const rise = () => { if (matchMedia('(max-width: 860px)').matches) input.current?.closest('.filters')?.scrollIntoView({ behavior: still() ? 'instant' : 'smooth' }); };
  return (
    <label className="sift">
      <SearchGlass busy={waiting || (busy && !!text)} />
      <input
        ref={input} type="search" value={text} placeholder="Search" aria-label={label}
        autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="search" onFocus={rise}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { settle(); e.currentTarget.blur(); } if (e.key === 'Escape') setText(''); }}
      />
      {text && <button type="button" aria-label="Clear" onClick={() => { setText(''); input.current?.focus(); }}><XIcon /></button>}
    </label>
  );
}
