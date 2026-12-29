'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, use, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { Loader } from '@/components/Loader';
import { Missing } from '@/features/shell/Missing';
import { usePath } from '@/features/shell/travel';
import { headline } from '@/lib/format';
import { loadCountry, loadLatecomers } from '@/lib/load';
import { devPath } from '@/lib/site';
import { addressOf } from '@/lib/whole';
import { ProfileView } from './ProfileView';

const never = () => () => {};
/** Pages are built without an address or a network, so only a browser can look someone up. */
const useAwake = () => useSyncExternalStore(never, () => true, () => false);
export const Wait = () => <Loader size={96} className="person-wait" />;

/** The developer named after the "?", as "country/login". */
export function Person() {
  const [slug, login] = (useSearchParams().get('of') ?? '').split('/');
  return useAwake() ? <Found slug={slug} login={login} /> : <Wait />;
}

/** What unknown addresses get. A developer who slipped down their list has no page of their own any more, but is still known. */
export function Lost() {
  const [, kind, slug, login] = usePath().split('/');
  return useAwake() && kind === 'dev' ? <Suspense fallback={<Wait />}><Found slug={slug} login={login} /></Suspense> : <Missing />;
}

const Found = ({ slug = '', login }: { slug?: string; login?: string }) => (login && /^[a-z-]+$/.test(slug) ? <Lookup key={login} slug={slug} login={login} /> : <Missing />);

function Lookup({ slug, login }: { slug: string; login: string }) {
  const found = new Map(Object.entries(use(loadLatecomers(slug)))).get(login);
  useTitle(found && `${headline(found)} | Rankfile`);
  return found ? <ProfileView {...found} /> : <Risen slug={slug} login={login} />;
}

/** Names the browser tab, and again if Next puts the shared page's own title back. */
function useTitle(title: string | undefined) {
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

/** Someone who has climbed since this link was made has a page of their own now. */
function Risen({ slug, login }: { slug: string; login: string }) {
  const has = use(loadCountry(slug)).some((u) => u.login === login);
  useEffect(() => { if (has) location.replace(addressOf(devPath(slug, { login }))); }, [has, slug, login]);
  return has ? <Wait /> : <Missing />;
}
