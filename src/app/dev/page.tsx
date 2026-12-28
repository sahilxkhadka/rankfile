import { Suspense } from 'react';
import { Person, Wait } from '@/features/profile/Person';
import '@/styles/profile.css';

export const metadata = { title: 'Developer', robots: { index: false } };

/** Anyone whose page isn't built ahead, looked up when it opens. */
export default function Anyone() {
  return <Suspense fallback={<Wait />}><Person /></Suspense>;
}
