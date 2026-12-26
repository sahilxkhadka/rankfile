'use client';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';

export default function Broken({ error }: { error: Error }) {
  return <Notice title="This page didn't load"><p>{error.message}. Check your connection and try again.</p><Button onClick={() => location.reload()}>Reload</Button></Notice>;
}
