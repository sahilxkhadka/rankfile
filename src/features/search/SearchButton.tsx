'use client';
import type { ComponentProps } from 'react';
import { openSearch } from './open';

/** Any button that opens the site's search. */
export const SearchButton = (props: ComponentProps<'button'>) => <button type="button" {...props} onClick={() => openSearch()} />;
