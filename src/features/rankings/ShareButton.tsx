'use client';
import { Share2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { copy } from '@/lib/share';

/** Sends the ranking as it is now, filters included: through the phone's own sheet, or as a copied link. */
export const ShareButton = () => (
  <Button variant="secondary" onClick={async () => {
    const url = location.href;
    if (!navigator.share || !matchMedia('(pointer: coarse)').matches) return copy(url, 'Link copied.');
    await navigator.share({ title: document.title, url }).catch((error: Error) => { if (error.name !== 'AbortError') void copy(url, 'Link copied.'); });
  }}><Share2Icon /><span>Share</span></Button>
);
