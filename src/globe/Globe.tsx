import { Suspense, lazy, type RefObject } from 'react';
import type { Country } from '../lib/data';

export type View = { lat: number; lng: number; zoom: number; x: number; y: number; focus: string | null; spin: number };
export type GlobeProps = { view: RefObject<View>; countries: Country[]; route?: RefObject<{ from: Country; to: Country; progress: number } | null> };
export const startView = (over: Partial<View> = {}): View => ({ lat: 24, lng: 84, zoom: 1, x: 0, y: 0, focus: null, spin: 1, ...over });

// three.js is the heaviest part of the site, so the words on the page don't wait for it.
const Scene = lazy(() => import('./Scene'));
export const Globe = (props: GlobeProps) => <Suspense fallback={null}><Scene {...props} /></Suspense>;
