import { MoonIcon, PaletteIcon, SunIcon } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { tint, wear, wearing, type Part } from '@/lib/theme';

const flip = (part: Part, one: string, other: string) => () => wear(part, wearing(part) === other ? one : other);
const LOOK = 'Switch between GitHub and airport colors';
const TIME = 'Switch between light and dark';

/** Two switches: whose colours, and light or dark. */
export function Theme() {
  useEffect(tint, []);
  return (
    <div className="flex">
      <Button variant="ghost" size="icon" onClick={flip('look', 'airport', 'github')} aria-label={LOOK} title={LOOK}><PaletteIcon /></Button>
      <Button variant="ghost" size="icon" onClick={flip('theme', 'day', 'night')} aria-label={TIME} title={TIME}><MoonIcon className="dark:hidden" /><SunIcon className="hidden dark:block" /></Button>
    </div>
  );
}
