import 'server-only';
import { claudeShare, type User } from '@pipeline/metrics.mjs';
import { STEP, STEPS } from '@/lib/logo';

/** The logo in white, with its signs cut out in the badge's green. */
const LOGO = `${STEPS.map(({ x, y }) => `<rect x="${x}" y="${y}" width="${STEP.width}" height="${STEP.floor - y}" rx="${STEP.radius}" fill="#fff"/>`).join('')}<path d="${STEPS.map((step) => step.sign).join('')}" fill="none" stroke="#1f883d" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The small picture people put in their README. */
export function badge(country: string, rank: number, user: User) {
  const left = `${country} #${rank}`;
  const share = claudeShare(user) ?? 0;
  const right = share >= 1 ? `score ${user.score} · Claude ${Math.round(share)}%` : `score ${user.score}`;
  const start = Math.round(left.length * 6.8 + 34);
  const width = start + Math.round(right.length * 6.6 + 18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24" role="img" aria-label="Rankfile: ${left}, ${right}"><clipPath id="r"><rect width="${width}" height="24" rx="5"/></clipPath><g clip-path="url(#r)" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><rect width="${start}" height="24" fill="#1f883d"/><rect x="${start}" width="${width - start}" height="24" fill="#25292e"/><g transform="translate(7 4) scale(.0625)">${LOGO}</g><text x="27" y="16" font-weight="bold" fill="#fff">${left}</text><text x="${start + 9}" y="16" fill="#fff">${right}</text></g></svg>`;
}
