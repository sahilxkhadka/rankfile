import { avatar, inside, num } from '@/lib/format';
import { easel, picture } from '@/lib/pen';
import { ribbon } from '@/lib/ribbon';
import { tone } from '@/lib/theme';
import type { Player } from './Match';
import { ROUNDS, tally } from './rounds';

/** Which rounds go on the picture. */
const SHOWN = ['Overall score', 'Public contributions', 'Pull requests', 'Stars'];

/** Draws the comparison at the size link previews use, in the colours the page has. */
export async function drawMatch(a: Player, b: Player) {
  const { g, width, height, font, fit, fade, box, portrait, file } = await easel(a.user.login + b.user.login);
  g.fillStyle = fade([0, 0], [0, height], tone('stage'), tone('sky')); g.fillRect(0, 0, width, height);
  const faces = await Promise.all([a, b].map(({ user }) => picture(avatar(user.id, 400))));
  ([['side-a', a], ['side-b', b]] as const).forEach(([colour, { user }], i) => {
    g.save();
    if (i) { g.translate(width, 0); g.scale(-1, 1); }
    g.strokeStyle = fade([0, 0], [820, 0], tone(colour), tone(colour), `${tone(colour).trim()}00`); g.globalAlpha = 0.34; g.lineWidth = 1;
    g.beginPath(); g.rect(0, 0, 820, height); g.clip();
    ribbon(g, user.weeks, { width, middle: 200, depth: 150, turns: 4 });
    g.restore();
  });
  const score = tally(a.user, b.user);
  [a, b].forEach(({ user, place, rank }, i) => {
    const x = i ? width - 64 : 64;
    g.fillStyle = tone(i ? 'side-b' : 'side-a'); box(i ? x - 200 : x, 60, 200, 200, 26); g.fill();
    portrait(faces[i], user.login, (i ? x - 200 : x) + 7, 67, 186, 186, 20);
    g.textAlign = i ? 'right' : 'left'; g.fillStyle = tone('text');
    fit(user.login, 900, 50, 430); g.fillText(user.login, x, 318);
    g.fillStyle = tone('soft'); fit(`#${num(rank)} ${inside(place.name)}`, 600, 25, 430); g.fillText(`#${num(rank)} ${inside(place.name)}`, x, 354);
    font(900, 170); g.fillStyle = tone(score[i] >= score[1 - i] ? 'text' : 'soft');
    g.textAlign = i ? 'left' : 'right'; g.fillText(String(score[i]), width / 2 + (i ? 36 : -36), 226);
  });
  g.textAlign = 'center'; font(900, 110); g.fillStyle = tone('soft'); g.fillText(':', width / 2, 206);
  SHOWN.forEach((title, i) => {
    const { of, format = num } = ROUNDS.find((round) => round.title === title)!;
    const [x, y] = [of(a.user), of(b.user)], most = Math.max(x, y, 1), top = 420 + i * 40;
    g.textAlign = 'center'; font(600, 20); g.fillStyle = tone('soft'); g.fillText(title, width / 2, top);
    ([[x, y], [y, x]] as const).forEach(([value, other], j) => {
      const long = (value / most) * 250, edge = width / 2 + (j ? 140 : -140);
      g.fillStyle = tone(j ? 'side-b' : 'side-a'); g.globalAlpha = value >= other ? 1 : 0.4;
      box(j ? edge : edge - long, top - 15, Math.max(long, 2), 16, j ? [0, 6, 6, 0] : [6, 0, 0, 6]); g.fill(); g.globalAlpha = 1;
      g.textAlign = j ? 'right' : 'left'; font(value > other ? 900 : 600, 24); g.fillStyle = tone(value > other ? 'text' : 'soft'); g.fillText(format(value), j ? width - 64 : 64, top + 1);
    });
  });
  g.textAlign = 'center'; font(800, 22); g.fillStyle = tone('text'); g.fillText('Rankfile', width / 2, 600);
  return file(`${a.user.login}-${b.user.login}-rankfile`);
}
