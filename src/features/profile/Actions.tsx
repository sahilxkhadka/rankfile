import { ArrowLeftRightIcon, CopyIcon, DownloadIcon, Share2Icon } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { Link } from '@/components/Link';
import { Button, buttonVariants } from '@/components/ui/button';
import { inside } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Profile } from '@/server/atlas';

const never = () => () => {};
const canShare = () => matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [new File([''], 'card.png', { type: 'image/png' })] });

function save(file: File) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function share(file: File, text: string, url: string, again = false) {
  try {
    await navigator.share({ files: [file], text, url });
  } catch (error) {
    // Drawing can outlast the tap that phones ask for, so offer a second one.
    if ((error as Error).name === 'NotAllowedError' && !again) toast('Your card is ready.', { action: { label: 'Share', onClick: () => void share(file, text, url, true) } });
    else if ((error as Error).name !== 'AbortError') save(file);
  }
}

export function Actions({ profile }: { profile: Profile }) {
  const { user, rank, country } = profile;
  const id = `${country.slug}/${user.login}`;
  const [drawing, setDrawing] = useState(false);
  const shares = useSyncExternalStore(never, canShare, () => false);
  const send = async () => {
    setDrawing(true);
    try {
      const { drawCard } = await import('./card');
      const file = await drawCard(profile);
      if (shares) await share(file, `${user.name} is #${rank} ${inside(country.name)} on Wander GitRank`, location.href); else save(file);
    } catch { toast("The picture couldn't be made in this browser."); } finally { setDrawing(false); }
  };
  const copyBadge = async () => {
    const base = `${location.origin}${process.env.BASE_PATH}`;
    try {
      await navigator.clipboard.writeText(`[![Wander GitRank](${base}/badge/${id}.svg)](${base}/dev/${id}/)`);
      toast('Badge copied. Paste it in your README.');
    } catch { toast('Your browser blocked copying.'); }
  };
  return (
    <div className="actions">
      <Button onClick={send} disabled={drawing}>{shares ? <Share2Icon /> : <DownloadIcon />}{shares ? 'Share passport' : 'Download passport'}</Button>
      <Link className={cn(buttonVariants({ variant: 'outline' }), 'justify-center')} href={`/compare?a=${id}`}><ArrowLeftRightIcon />Compare</Link>
      <Button variant="outline" className="justify-center" onClick={copyBadge}><CopyIcon />Copy badge</Button>
    </div>
  );
}
