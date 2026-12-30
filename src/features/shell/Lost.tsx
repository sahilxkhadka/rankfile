'use client';
import { Suspense, lazy } from 'react';
import { Missing } from './Missing';
import { Wait, useAwake } from './late';
import { usePath } from './travel';

const Person = lazy(() => import('@/features/profile/Person').then((m) => ({ default: m.Found })));
const Shelved = lazy(() => import('@/features/projects/Shelved').then((m) => ({ default: m.Found })));

/** What unknown addresses get. A developer or a project that slipped down its list has no page of its own any more, but is still known. */
export function Lost() {
  const [, kind, first, second] = usePath().split('/');
  if (!useAwake() || (kind !== 'dev' && kind !== 'project')) return <Missing />;
  return <Suspense fallback={<Wait />}>{kind === 'dev' ? <Person slug={first} login={second} /> : <Shelved name={`${first}/${second}`} />}</Suspense>;
}
