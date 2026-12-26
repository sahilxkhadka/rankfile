'use client';
import NextLink from 'next/link';
import { useState, type ComponentProps } from 'react';

type Props = ComponentProps<typeof NextLink>;

/** Fetches the next page once a visitor points at the link or touches it, instead of for every link in sight. */
export function Link({ onPointerEnter, onFocus, ...props }: Props) {
  const [near, setNear] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={near ? null : false}
      onPointerEnter={(event) => { setNear(true); onPointerEnter?.(event); }}
      onFocus={(event) => { setNear(true); onFocus?.(event); }}
    />
  );
}
