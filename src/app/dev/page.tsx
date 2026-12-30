import { Suspense } from 'react';
import { Person } from '@/features/profile/Person';
import { Wait } from '@/features/shell/late';
import '@/styles/profile.css';

export const metadata = { title: 'Developer', robots: { index: false } };

/** Anyone whose page isn't built ahead, looked up when it opens. */
export default function Anyone() {
  return <Suspense fallback={<Wait />}><Person /></Suspense>;
}
