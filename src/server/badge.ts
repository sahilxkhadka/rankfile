import 'server-only';
import { claudeShare, type User } from '@pipeline/metrics.mjs';

/** The small picture people put in their README. */
export function badge(country: string, rank: number, user: User) {
  const left = `${country} #${rank}`;
  const share = claudeShare(user) ?? 0;
  const right = share >= 1 ? `score ${user.score} · Claude ${Math.round(share)}%` : `score ${user.score}`;
  const start = Math.round(left.length * 6.8 + 34);
  const width = start + Math.round(right.length * 6.6 + 18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24" role="img" aria-label="Wander GitRank: ${left}, ${right}"><clipPath id="r"><rect width="${width}" height="24" rx="5"/></clipPath><g clip-path="url(#r)" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><rect width="${start}" height="24" fill="#ffc61a"/><rect x="${start}" width="${width - start}" height="24" fill="#0f1c24"/><path d="M8 9l2.5 7L14 9l3.5 7L20 9" fill="none" stroke="#0f1c24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="27" y="16" font-weight="bold" fill="#0f1c24">${left}</text><text x="${start + 9}" y="16" fill="#fff">${right}</text></g></svg>`;
}
