'use client';
import NextLink, { useLinkStatus } from 'next/link';
import { useState, type ComponentProps } from 'react';
import { useWaiting } from '@/lib/leaving';
import { fetchAhead, isWhole } from '@/lib/whole';

type Props = ComponentProps<'a'> & { href: string };

/** A link to anywhere on the site. It fetches the next page once a visitor points at it or touches it, instead of for every link in sight. */
export function Link({ onPointerEnter, onFocus, children, ...props }: Props) {
  const [near, setNear] = useState(false);
  const whole = isWhole(props.href);
  const come = () => (whole ? fetchAhead(props.href) : setNear(true));
  return (
    <NextLink
      {...props}
      prefetch={near ? null : false}
      onPointerEnter={(event) => { come(); onPointerEnter?.(event); }}
      onFocus={(event) => { come(); onFocus?.(event); }}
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
