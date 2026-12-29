import { ArrowLeftRightIcon, CopyIcon } from 'lucide-react';
import { Link } from '@/components/Link';
import { PictureButton } from '@/components/PictureButton';
import { Button, buttonVariants } from '@/components/ui/button';
import { inside } from '@/lib/format';
import { copy } from '@/lib/share';
import { at, devPath } from '@/lib/site';
import type { Profile } from '@/server/atlas';

export function Actions({ profile }: { profile: Profile }) {
  const { user, rank, country } = profile;
  const id = `${country.slug}/${user.login}`;
  const copyBadge = () => {
    // Always the main address, because a README keeps it long after this visit.
    void copy(`[![Rankfile](${at(`/badge/${id}.svg`)})](${at(devPath(country.slug, user))})`, 'Badge copied. Paste it in your README.');
  };
  return (
    <div className="actions">
      <PictureButton what="passport" text={`${user.name} is #${rank} ${inside(country.name)} on Rankfile`} draw={async () => (await import('./card')).drawCard(profile)} />
      <Link className={buttonVariants({ variant: 'secondary' })} href={`/compare?a=${id}`}><ArrowLeftRightIcon />Compare</Link>
      <Button variant="secondary" onClick={copyBadge}><CopyIcon />Copy badge</Button>
    </div>
  );
}
