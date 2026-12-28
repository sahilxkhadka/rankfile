import { claudeShare, streakDays } from '@pipeline/metrics.mjs';
import { avatar, inside, num } from '@/lib/format';
import { ribbon } from '@/lib/ribbon';
import { tone } from '@/lib/theme';
import type { Profile } from '@/server/atlas';
import { stampsOf } from './stamps';
import { yearTitle } from './weeks';

const [WIDTH, HEIGHT] = [1200, 630];
const PAGE = { top: 38, width: 562, height: 554 };

const picture = (url: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = url;
});

/** Drawing helpers that share one canvas. */
function pen(g: CanvasRenderingContext2D, family: string) {
  // Each typeface has its own idea of heavy, and of how tight that should sit.
  const weights: Record<number, string> = { 900: tone('heavy'), 800: tone('strong') };
  const font = (weight: number, size: number) => { g.font = `${weights[weight] ?? weight} ${size}px ${family}`; g.letterSpacing = weight === 900 ? `${size * -0.045 * Number(tone('tight'))}px` : '0px'; };
  const box = (x: number, y: number, width: number, height: number, radius: number | number[]) => { g.beginPath(); g.roundRect(x, y, width, height, radius); };
  return {
    font, box,
    /** Sets the biggest size, up to `size`, at which the text fits the width. */
    fit(text: string, weight: number, size: number, width: number) { do font(weight, size--); while (g.measureText(text).width > width && size > 14); },
    fade(from: [number, number], to: [number, number], ...stops: string[]) {
      const f = g.createLinearGradient(...from, ...to);
      stops.forEach((colour, i) => f.addColorStop(i / (stops.length - 1), colour));
      return f;
    },
    /** Paints one page of the passport, clipped to its corners. */
    page(x: number, corners: number[], paint: () => void) { g.save(); box(x, PAGE.top, PAGE.width, PAGE.height, corners); g.clip(); paint(); g.restore(); },
  };
}

/** The card's words. */
function wording({ user: u, rank, world, country, updatedAt }: Profile) {
  const share = claudeShare(u);
  const facts: [label: string, value: string | null | false][] = [
    ['Overall score', num(u.score)], ['In the world', `#${num(world)}`], ['Active days', num(u.activeDays)],
    ['Longest streak', `${streakDays(u.longestStreak)} days`], ['Mostly writes', u.language], ['With Claude', !!share && `${share}%`],
  ];
  return {
    login: u.login, id: u.id, name: u.name, weeks: u.weeks, rank: `#${rank}`, place: inside(country.name),
    facts: facts.filter((fact): fact is [string, string] => !!fact[1]), heading: yearTitle(u.weeks, updatedAt), stamps: stampsOf(u).slice(0, 3),
  };
}

/** Draws the share card at the size link previews use: the same open passport as the page, in the colours it has there. */
export async function drawCard(profile: Profile) {
  const card = wording(profile);
  const family = getComputedStyle(document.body).fontFamily;
  // A font that fails to load isn't worth losing the card over: the browser's own steps in.
  await document.fonts.load(`900 40px ${family}`, card.name + card.login).catch(() => []);
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const g = canvas.getContext('2d')!;
  const { font, fit, fade, box, page } = pen(g, family);

  // The desk and the cover.
  g.fillStyle = fade([0, 0], [900, HEIGHT], tone('desk-glow'), tone('desk')); g.fillRect(0, 0, WIDTH, HEIGHT);
  g.save(); g.shadowColor = 'rgb(0 0 0 / 0.5)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = fade([28, 28], [1172, 602], tone('cover'), tone('cover-end')); box(28, 28, 1144, 574, 28); g.fill(); g.restore();

  page(38, [20, 0, 0, 20], () => {
    g.fillStyle = fade([38, 38], [600, 592], tone('leaf'), tone('leaf-end')); g.fillRect(38, PAGE.top, PAGE.width, PAGE.height);
    g.save(); g.translate(38, PAGE.top); g.lineWidth = 0.9; g.strokeStyle = tone('print'); g.globalAlpha = 0.5;
    ribbon(g, card.weeks, { width: PAGE.width, middle: 180, depth: 130 }); g.restore();
    g.fillStyle = fade([530, 0], [600, 0], 'transparent', tone('fold')); g.fillRect(530, PAGE.top, 70, PAGE.height);
  });
  page(600, [0, 20, 20, 0], () => {
    g.fillStyle = fade([600, 38], [1162, 592], tone('visa'), tone('visa-end')); g.fillRect(600, PAGE.top, PAGE.width, PAGE.height);
    g.fillStyle = fade([600, 0], [670, 0], tone('fold'), 'transparent'); g.fillRect(600, PAGE.top, 70, PAGE.height);
  });

  // Who they are.
  const img = await picture(avatar(card.id, 400));
  g.fillStyle = tone('leaf'); box(66, 70, 172, 212, 14); g.fill();
  g.save(); box(73, 77, 158, 198, 9); g.fillStyle = tone('signal'); g.fill(); g.clip();
  if (img) g.drawImage(img, 53, 77, 198, 198);
  g.restore();
  g.fillStyle = tone('on-leaf');
  if (!img) { font(900, 100); g.textAlign = 'center'; g.fillText(card.login[0].toUpperCase(), 152, 212); g.textAlign = 'left'; }
  fit(card.name, 900, 46, 310); g.fillText(card.name, 262, 122);
  fit(`@${card.login}`, 600, 24, 310); g.fillText(`@${card.login}`, 262, 156);
  fit(card.rank, 900, 130, 310); g.fillText(card.rank, 256, 268);
  fit(card.place, 700, 34, 500); g.fillText(card.place, 68, 338);
  g.fillRect(68, 362, 504, 2);
  card.facts.forEach(([label, value], i) => {
    const [x, y] = [68 + (i % 3) * 172, 398 + Math.floor(i / 3) * 70];
    g.fillStyle = tone('leaf-soft'); font(500, 17); g.fillText(label, x, y);
    g.fillStyle = tone('on-leaf'); fit(value, 800, 25, 160); g.fillText(value, x, y + 29);
  });
  font(800, 21); g.fillText('Wander GitRank', 68, 560);

  // Their year.
  const [left, right, floor] = [652, 1122, card.stamps.length ? 430 : 530];
  g.fillStyle = tone('on-visa');
  fit(card.heading, 900, 34, right - left); g.fillText(card.heading, left, 112);
  const [max, step] = [Math.max(...card.weeks, 1), (right - left) / card.weeks.length];
  card.weeks.forEach((n, i) => {
    const height = n ? Math.max((n / max) * (floor - 150), 4) : 0;
    g.fillStyle = tone('week'); g.globalAlpha = n === max ? 1 : 0.38;
    box(left + i * step, floor - height, step - 2.5, height, [2.5, 2.5, 0, 0]); g.fill();
  });
  g.globalAlpha = 1; g.fillStyle = tone('on-visa'); g.fillRect(left, floor, right - left, 3);

  let x = left;
  card.stamps.forEach((stamp, i) => {
    font(900, 20); const title = g.measureText(stamp.title).width;
    font(600, 14); const width = Math.max(title, g.measureText(stamp.note).width) + 30;
    if (x + width > right + 14) return;
    g.save(); g.translate(x + width / 2, 506); g.rotate([-0.05, 0.035, -0.025][i]); g.textAlign = 'center';
    g.strokeStyle = g.fillStyle = tone(stamp.key === 'claude' ? 'stamp-clay' : 'stamp'); g.lineWidth = 3;
    box(-width / 2, -30, width, 60, i === 1 ? 30 : 10); g.stroke();
    font(900, 20); g.fillText(stamp.title, 0, -2); font(600, 14); g.fillText(stamp.note, 0, 18);
    g.restore();
    x += width + 16;
  });

  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
  return new File([blob], `${card.login}-wander-gitrank.png`, { type: 'image/png' });
}
