import { MoonIcon, SunIcon } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { flip, tint } from '@/lib/theme';

const LABEL = 'Switch between light and dark';

export function Theme() {
  useEffect(tint, []);
  return <Button variant="secondary" size="round" onClick={flip} aria-label={LABEL} title={LABEL}><MoonIcon className="dark:hidden" /><SunIcon className="hidden dark:block" /></Button>;
}
