'use client';
import { Link } from '@/components/Link';
import { Notice } from '@/components/Notice';
import { buttonVariants } from '@/components/ui/button';
import { SearchButton } from '@/features/search/SearchButton';

export function Missing() {
  return (
    <Notice title="Page not found">
      <p>Rankings start from each country's most-followed developers and change with every refresh, so someone who was here may have dropped off the list. Is it you? <Link href="/how#join">Ask to be added</Link>.</p>
      <p className="actions"><SearchButton className={buttonVariants()}>Search for someone</SearchButton><Link className={buttonVariants({ variant: 'secondary' })} href="/rankings">See the rankings</Link></p>
    </Notice>
  );
}
