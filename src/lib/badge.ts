import { STEP, STEPS } from './logo';

/** What a badge says about someone: their place in the country, their score, and the share of their commits made with Claude, in percent. */
export type Standing = [rank: number, score: number, claude: number];
/** Everyone in a country who can have a badge, by username. */
export type Badges = { country: string; people: Record<string, Standing> };

/** The logo in white, with its signs cut out in the badge's green. */
const LOGO = `${STEPS.map(({ x, y }) => `<rect x="${x}" y="${y}" width="${STEP.width}" height="${STEP.floor - y}" rx="${STEP.radius}" fill="#fff"/>`).join('')}<path d="${STEPS.map((step) => step.sign).join('')}" fill="none" stroke="#1f883d" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The small picture people put in their README. Someone who has dropped off the list keeps a badge that says so, not a broken picture. */
export function badge(country: string, standing?: Standing) {
  const [rank, score, claude] = standing ?? [];
  const left = rank ? `${country} #${rank}` : 'Rankfile';
  const right = !rank ? `not ranked in ${country} now` : claude ? `score ${score} · Claude ${claude}%` : `score ${score}`;
  const start = Math.round(left.length * 6.8 + 34);
  const width = start + Math.round(right.length * 6.6 + 18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="24" role="img" aria-label="Rankfile: ${left}, ${right}"><clipPath id="r"><rect width="${width}" height="24" rx="5"/></clipPath><g clip-path="url(#r)" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><rect width="${start}" height="24" fill="#1f883d"/><rect x="${start}" width="${width - start}" height="24" fill="#25292e"/><g transform="translate(7 4) scale(.0625)">${LOGO}</g><text x="27" y="16" font-weight="bold" fill="#fff">${left}</text><text x="${start + 9}" y="16" fill="#fff">${right}</text></g></svg>`;
}
