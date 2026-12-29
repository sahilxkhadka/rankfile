'use client';
import { Link } from '@/components/Link';
import { day } from '@/lib/format';
import { REPO } from '@/lib/site';

export function Footer({ updatedAt }: { updatedAt: string }) {
  const refreshed = new Date(updatedAt);
  return (
    <footer className="footer">
      <p>Rankfile is open source and built on GitHub's public data. Last refreshed {day(refreshed)} {refreshed.getUTCFullYear()}.</p>
      <p><Link href="/rankings#browse">Every country</Link> <Link href="/guides">Guides</Link> <Link href="/how">How it works</Link> <Link href="/how#join">Add yourself</Link> <Link href="/how#opt-out">Remove yourself</Link> <a href={REPO}>GitHub repository</a></p>
    </footer>
  );
}
