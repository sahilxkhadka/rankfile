'use client';
import NextLink, { useLinkStatus } from 'next/link';
import { useState, type ComponentProps } from 'react';
import { leave, useWaiting } from '@/lib/leaving';
import { addressOf, isWhole } from '@/lib/whole';

type Props = ComponentProps<'a'> & { href: string };

/** A link to anywhere on the site. */
export const Link = (props: Props) => (isWhole(props.href) ? <Whole {...props} /> : <Within {...props} />);

/** Loads the page it leads to as a whole. Browsers that can fetch it from the first touch are told to in the layout. */
const Whole = ({ href, onClick, ...props }: Props) => (
  <a
    {...props} href={addressOf(href)}
    onClick={(event) => {
      onClick?.(event);
      const elsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (!event.defaultPrevented && !elsewhere) leave();
    }}
  />
);

/** Fetches the next page once a visitor points at the link or touches it, instead of for every link in sight. */
function Within({ onPointerEnter, onFocus, children, ...props }: Props) {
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
