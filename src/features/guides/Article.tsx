'use client';
import type { MouseEvent } from 'react';
import { copy } from '@/lib/share';
import { useGo } from '@/lib/leaving';

/** A guide's text, which arrives ready-made. This gives its Copy buttons and its links to the rest of the site something to do. */
export function Article({ html }: { html: string }) {
  const go = useGo();
  const press = (event: MouseEvent) => {
    const target = event.target as Element;
    const button = target.closest('[data-copy]');
    if (button) return void copy(button.previousElementSibling!.textContent!, 'Copied.');
    const link = target.closest('a');
    if (!link || link.origin !== location.origin || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || /\.\w+$/.test(link.pathname)) return;
    event.preventDefault();
    go(link.pathname.replace(process.env.BASE_PATH!, '') + link.search + link.hash);
  };
  return <div className="article" onClick={press} dangerouslySetInnerHTML={{ __html: html }} />;
}
