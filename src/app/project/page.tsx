import { Suspense } from 'react';
import { Shelved } from '@/features/projects/Shelved';
import { Wait } from '@/features/shell/late';

export const metadata = { title: 'Project', robots: { index: false } };

/** Any project whose page isn't built ahead, looked up when it opens. */
export default function AnyProject() {
  return <Suspense fallback={<Wait />}><Shelved /></Suspense>;
}
