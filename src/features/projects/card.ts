import { avatar, plural } from '@/lib/format';
import { easel, picture } from '@/lib/pen';
import { tone } from '@/lib/theme';
import type { Project } from '@/server/projects';

/** How many people get their picture on the card. */
const MOST = 14;
const loaded = new Map<string, Promise<HTMLImageElement | null>>();
/** Pictures are kept, since the card is drawn again with every change of the name on it. */
const face = (id: number, size: number) => { const url = avatar(id, size); if (!loaded.has(url)) loaded.set(url, picture(url)); return loaded.get(url)!; };

/** Draws a thank-you card: the project, the people who wrote most of it this year, and who says thanks. */
export async function drawThanks(project: Project, from: string) {
  const [, short] = project.name.split('/');
  const { g, width, height, font, fit, fade, box, portrait, file } = await easel(`Thank you, ${short}. ${from}`);
  const people = project.people.slice(0, MOST);
  const [mark, ...faces] = await Promise.all([face(project.owner, 200), ...people.map(({ id }) => face(id, 200))]);

  g.fillStyle = fade([0, 0], [width, height], tone('visa'), tone('visa-end')); g.fillRect(0, 0, width, height);
  // Contribution squares, denser towards the corner, as on a GitHub profile. The same project always gets the same ones.
  let seed = project.owner % 2147483647 || 1;
  const chance = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  g.fillStyle = tone('week');
  for (let column = 0; column < 18; column++) for (let row = 0; row < 7; row++) {
    const near = column / 17;
    if (chance() > near * 0.85) continue;
    g.globalAlpha = 0.05 + chance() * 0.2 * near;
    box(width - 18 * 38 + column * 38, 34 + row * 38, 32, 32, 7); g.fill();
  }
  g.globalAlpha = 1;

  portrait(mark, project.name, 64, 60, 92, 92, 20);
  g.fillStyle = tone('on-visa');
  font(700, 27); g.fillText(project.name, 178, 116, 560);
  const title = `Thank you, ${short}`;
  fit(title, 900, 104, 1072); g.fillText(title, 60, 272);
  const said = project.commits ? `for ${plural(project.commits, 'commit')} in the past year alone` : 'for all the work you give away';
  fit(said, 600, 31, 1072); g.fillText(said, 64, 326);

  // The people, overlapping where they need to.
  const size = people.length > 9 ? 104 : 118, step = Math.min(size + 14, (width - 128 - size) / Math.max(people.length - 1, 1));
  people.forEach(({ login }, i) => {
    const x = 64 + i * step;
    box(x - 5, 369, size + 10, size + 10, 99); g.fillStyle = tone('visa'); g.fill();
    portrait(faces[i], login, x, 374, size, size, size / 2);
  });
  g.fillStyle = tone('on-visa');
  if (from) { const signed = `From ${from}`; fit(signed, 900, 40, 760); g.fillText(signed, 64, 572); }
  font(800, 23); g.textAlign = 'right'; g.fillText('Rankfile', width - 64, 572);
  return file(`thanks-${short}`);
}
