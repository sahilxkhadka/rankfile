import { toast } from 'sonner';

/** Copies text and says so. */
export async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch { toast('Your browser blocked copying.'); }
}

/** Hands the visitor a file to keep. */
export function save(file: File) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
