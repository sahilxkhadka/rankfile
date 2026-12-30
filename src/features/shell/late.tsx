'use client';
import { useLayoutEffect, useSyncExternalStore } from 'react';
import { Loader } from '@/components/Loader';

// For pages that aren't built ahead: they are filled in from a data file when they open.

const never = () => () => {};
/** Pages are built without an address or a network, so only a browser can look something up. */
export const useAwake = () => useSyncExternalStore(never, () => true, () => false);
export const Wait = () => <Loader size={96} className="wait" />;

/** Names the browser tab, and again if Next puts the shared page's own title back. */
export function useTitle(title: string | undefined) {
  useLayoutEffect(() => {
    if (!title) return;
    // The browser tidies the spaces in a title, so this compares with what it kept, never with what was asked for.
    let kept: string | undefined;
    const name = () => { if (document.title !== kept) { document.title = title; kept = document.title; } };
    name();
    const watcher = new MutationObserver(name);
    watcher.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, [title]);
}
