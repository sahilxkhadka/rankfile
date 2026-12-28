'use client';
import { useState, type CSSProperties } from 'react';
import type { Language } from '@/lib/types';
import { useFilters } from './filters';

const NAMED = 6;

/** What people mostly write, as one bar like the one on a GitHub repository. Picking a language narrows the ranking to it. */
export function Languages({ languages }: { languages: Language[] }) {
  const { get, set } = useFilters();
  const picked = get('language');
  const [pointed, point] = useState('');
  const lit = pointed || picked;
  const all = languages.reduce((sum, { count }) => sum + count, 0);
  const named = languages.slice(0, NAMED);
  const rest = all - named.reduce((sum, { count }) => sum + count, 0);
  const share = (count: number) => `${Math.round((count / all) * 100) || '<1'}%`;
  const style = ({ color, count }: Pick<Language, 'color' | 'count'>) => ({ '--color': color, flexGrow: count }) as CSSProperties;
  return (
    <div className="mix" data-lit={named.some(({ name }) => name === lit) || undefined} onPointerLeave={() => point('')}>
      <h2>Languages</h2>
      <div className="bar" aria-hidden="true">
        {named.map((language) => <i key={language.name} data-on={language.name === lit || undefined} style={style(language)} onPointerEnter={() => point(language.name)} />)}
        {rest > 0 && <i style={style({ color: 'var(--line)', count: rest })} />}
      </div>
      <ul>
        {named.map((language) => (
          <li key={language.name}>
            <button type="button" aria-pressed={language.name === picked} style={style(language)} onPointerEnter={(e) => e.pointerType === 'mouse' && point(language.name)} onClick={() => set({ language: language.name === picked ? '' : language.name })}><i /><b>{language.name}</b> {share(language.count)}</button>
          </li>
        ))}
        {rest > 0 && <li><span style={style({ color: 'var(--line)', count: rest })}><i />Other {share(rest)}</span></li>}
      </ul>
    </div>
  );
}
