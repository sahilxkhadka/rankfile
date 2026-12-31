'use client';
import NextLink, { useLinkStatus } from 'next/link';
import { useEffect, useState, type ComponentProps } from 'react';
import { useWaiting } from '@/lib/leaving';
import { fetchAhead, isWhole } from '@/lib/whole';

type Props = ComponentProps<'a'> & { href: string; /** Fetches the page shortly after this one has opened, for the few places most visitors go next. */ soon?: boolean };

/** Whether the visitor asked their browser to use little data. */
const sparing = () => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** A link to anywhere on the site. It fetches the next page once a visitor points at it or touches it, instead of for every link in sight. */
export function Link({ onPointerEnter, onFocus, soon, children, ...props }: Props) {
  const [near, setNear] = useState(false);
  const whole = isWhole(props.href);
  const come = () => (whole ? fetchAhead(props.href) : setNear(true));
  useEffect(() => {
    if (!soon || sparing()) return;
    const timer = setTimeout(() => setNear(true), 1500);
    return () => clearTimeout(timer);
  }, [soon]);
  return (
    <NextLink
      {...props}
      prefetch={near ? null : false}
      onPointerEnter={(event) => { come(); onPointerEnter?.(event); }}
      onFocus={(event) => { come(); onFocus?.(event); }}
    >
      {children}<Follow to={props.href} />
    </NextLink>
  );
}

/** Inside a link, lets the page know while it is being followed. */
function Follow({ to }: { to: string }) {
  useWaiting(useLinkStatus().pending, to);
  return null;
}
