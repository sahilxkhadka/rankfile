'use client';
import NextLink, { useLinkStatus } from 'next/link';
import { useState, type ComponentProps } from 'react';
import { useWaiting } from '@/lib/leaving';

type Props = ComponentProps<typeof NextLink>;

/** Fetches the next page once a visitor points at the link or touches it, instead of for every link in sight. */
export function Link({ onPointerEnter, onFocus, children, ...props }: Props) {
  const [near, setNear] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={near ? null : false}
      onPointerEnter={(event) => { setNear(true); onPointerEnter?.(event); }}
      onFocus={(event) => { setNear(true); onFocus?.(event); }}
    >
      {children}<Follow />
    </NextLink>
  );
}

/** Inside a link, lets the page know while it is being followed. */
export function Follow() {
  useWaiting(useLinkStatus().pending);
  return null;
}
