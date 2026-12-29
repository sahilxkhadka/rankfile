'use client';
import { InfoIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { InfoProps } from './Info';

/** The icon with its card. A popover and not a tooltip, because a tooltip never opens on a phone and can't hold a link. */
export default function InfoCard({ label, open, children }: InfoProps & { /** Whether it starts open. */ open: boolean }) {
  return (
    <Popover defaultOpen={open}>
      <PopoverTrigger openOnHover delay={120} closeDelay={150} className="info" aria-label={label}><InfoIcon /></PopoverTrigger>
      <PopoverContent aria-label={label}>{children}</PopoverContent>
    </Popover>
  );
}
