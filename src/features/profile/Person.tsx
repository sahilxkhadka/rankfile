'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { use, useEffect } from 'react';
import { Missing } from '@/features/shell/Missing';
import { Wait, useAwake, useTitle } from '@/features/shell/late';
import { headline } from '@/lib/format';
import { loadCountry, loadLatecomers } from '@/lib/load';
import { devPath } from '@/lib/site';
import { ProfileView } from './ProfileView';

/** The developer named after the "?", as "country/login". */
export function Person() {
  const [slug, login] = (useSearchParams().get('of') ?? '').split('/');
  return useAwake() ? <Found slug={slug} login={login} /> : <Wait />;
}

export const Found = ({ slug = '', login }: { slug?: string; login?: string }) => (login && /^[a-z-]+$/.test(slug) ? <Lookup key={login} slug={slug} login={login} /> : <Missing />);

function Lookup({ slug, login }: { slug: string; login: string }) {
  const found = new Map(Object.entries(use(loadLatecomers(slug)))).get(login);
  useTitle(found && `${headline(found)} | Rankfile`);
  return found ? <ProfileView {...found} /> : <Risen slug={slug} login={login} />;
}

/** Someone who has climbed since this link was made has a page of their own now. */
function Risen({ slug, login }: { slug: string; login: string }) {
  const has = use(loadCountry(slug)).some((u) => u.login === login);
  const router = useRouter();
  useEffect(() => { if (has) router.replace(devPath(slug, { login })); }, [has, slug, login, router]);
  return has ? <Wait /> : <Missing />;
}
