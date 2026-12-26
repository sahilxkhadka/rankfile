import type { ReactNode } from 'react';

/** A whole page that says one thing: not found, or something went wrong. */
export const Notice = ({ title, children }: { title: string; children: ReactNode }) => <main className="page notice"><h1>{title}</h1>{children}</main>;
