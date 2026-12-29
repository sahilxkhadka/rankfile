'use client';
import { DownloadIcon, Share2Icon } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { save } from '@/lib/share';
import { BusyIcon } from './Loader';

const never = () => () => {};
const canShare = () => matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [new File([''], 'card.png', { type: 'image/png' })] });

async function share(file: File, text: string, url: string, again = false) {
  try {
    await navigator.share({ files: [file], text, url });
  } catch (error) {
    // Drawing can outlast the tap that phones ask for, so offer a second one.
    if ((error as Error).name === 'NotAllowedError' && !again) toast('Your picture is ready.', { action: { label: 'Share', onClick: () => void share(file, text, url, true) } });
    else if ((error as Error).name !== 'AbortError') save(file);
  }
}

type Props = { /** What the picture is of, for the button: "Share passport". */ what: string; /** What goes with it when it is shared. */ text: string; draw: () => Promise<File> };

/** Draws a picture of the page, then opens the phone's share sheet with it. Elsewhere it is downloaded. */
export function PictureButton({ what, text, draw }: Props) {
  const [drawing, setDrawing] = useState(false);
  const shares = useSyncExternalStore(never, canShare, () => false);
  const send = async () => {
    setDrawing(true);
    try {
      const file = await draw();
      if (shares) await share(file, text, location.href); else save(file);
    } catch { toast("The picture couldn't be made in this browser."); } finally { setDrawing(false); }
  };
  return <Button onClick={send} disabled={drawing}>{drawing ? <BusyIcon /> : shares ? <Share2Icon /> : <DownloadIcon />}{shares ? 'Share' : 'Download'} {what}</Button>;
}
