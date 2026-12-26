import { avatar, inside, num, type Country, type User } from './data';
import { ribbon, rosette } from './guilloche';
import { claudeShare, streakDays, type Stamp } from './metrics';

const INK = '#0f1c24';
const YELLOW = '#ffc61a';

const picture = (url: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = url;
});

/** Draws the share card, 1200 by 630, the size link previews use: the same open passport as the page. */
export async function drawCard(u: User, rank: number, country: Country, marks: Stamp[]) {
  // A font that fails to load isn't worth losing the card over: the browser's own steps in.
  await document.fonts.load('900 40px "Overpass Variable"', `${u.name ?? ''}${u.login}`).catch(() => []);
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const g = canvas.getContext('2d')!;
  const font = (weight: number, size: number) => { g.font = `${weight} ${size}px "Overpass Variable", sans-serif`; g.letterSpacing = weight === 900 ? `${size * -0.045}px` : '0px'; };
  const fit = (text: string, weight: number, size: number, width: number) => { do font(weight, size--); while (g.measureText(text).width > width && size > 18); };
  const fade = (x0: number, y0: number, x1: number, y1: number, ...stops: string[]) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
  const page = (x: number, corners: number[], paint: () => void) => { g.save(); g.beginPath(); g.roundRect(x, 38, 562, 554, corners); g.clip(); paint(); g.restore(); };

  g.fillStyle = fade(0, 0, 900, 630, '#29495a', INK); g.fillRect(0, 0, 1200, 630);
  g.save(); g.shadowColor = 'rgb(0 0 0 / 0.6)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#1f3b49'; g.beginPath(); g.roundRect(28, 28, 1144, 574, 28); g.fill(); g.restore();

  page(38, [20, 0, 0, 20], () => {
    g.fillStyle = fade(38, 38, 600, 592, '#ffffff', '#fff6d8'); g.fillRect(38, 38, 562, 554);
    g.save(); g.translate(38, 38); g.lineWidth = 0.9; g.strokeStyle = YELLOW; g.globalAlpha = 0.5;
    ribbon(g, u.weeks, { width: 562, middle: 180, depth: 130 }); g.restore();
    g.fillStyle = fade(530, 0, 600, 0, 'rgb(60 40 0 / 0)', 'rgb(60 40 0 / 0.2)'); g.fillRect(530, 38, 70, 554);
  });
  page(600, [0, 20, 20, 0], () => {
    g.fillStyle = fade(600, 38, 1162, 592, '#ffb800', '#ffcb33', '#ffd75c'); g.fillRect(600, 38, 562, 554);
    g.fillStyle = fade(600, 0, 670, 0, 'rgb(90 50 0 / 0.3)', 'rgb(90 50 0 / 0)'); g.fillRect(600, 38, 70, 554);
  });

  const img = await picture(avatar(u.id, 400));
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(66, 70, 172, 212, 14); g.fill();
  g.save(); g.beginPath(); g.roundRect(73, 77, 158, 198, 9); g.fillStyle = YELLOW; g.fill(); g.clip();
  if (img) { const side = 198; g.drawImage(img, 152 - side / 2, 77, side, side); }
  g.restore();
  g.fillStyle = INK;
  if (!img) { font(900, 100); g.textAlign = 'center'; g.fillText(u.login[0].toUpperCase(), 152, 212); g.textAlign = 'left'; }
  fit(u.name, 900, 46, 310); g.fillText(u.name, 262, 122);
  fit(`@${u.login}`, 600, 24, 310); g.fillText(`@${u.login}`, 262, 156);
  fit(`#${rank}`, 900, 130, 310); g.fillText(`#${rank}`, 256, 268);
  fit(inside(country.name), 700, 34, 500); g.fillText(inside(country.name), 68, 338);
  g.fillRect(68, 362, 504, 2);
  const facts: [string, string][] = [['Overall score', num(u.score)], ['In the world', u.world ? `#${num(u.world)}` : ''], ['Active days', num(u.activeDays)], ['Longest streak', `${streakDays(u.longestStreak)} days`], ['Mostly writes', u.language ?? ''], ['With Claude', claudeShare(u) ? `${claudeShare(u)}%` : '']];
  facts.filter(([, value]) => value).forEach(([label, value], i) => {
    const [x, y] = [68 + (i % 3) * 172, 398 + Math.floor(i / 3) * 70];
    g.fillStyle = '#55616a'; font(500, 17); g.fillText(label, x, y);
    g.fillStyle = INK; fit(value, 800, 25, 160); g.fillText(value, x, y + 29);
  });
  g.fillStyle = INK; font(800, 21); g.fillText('Wander GitRank', 68, 560);

  g.save(); g.translate(881, 315); g.strokeStyle = INK; g.lineWidth = 0.9; g.globalAlpha = 0.75;
  rosette(g, u.weeks, { inner: 112, outer: 262 });
  g.globalAlpha = 1; g.textAlign = 'center'; g.fillStyle = INK;
  fit(num(u.contributions), 900, 58, 190); g.fillText(num(u.contributions), 0, 6);
  font(600, 20); g.fillText('public contributions', 0, 38);
  if (u.private > 0) g.fillText(`and ${num(u.private)} private`, 0, 63);
  g.restore();

  marks.slice(0, 3).forEach((mark, i) => {
    const [x, y, turn] = [[1048, 96, 0.14], [722, 540, -0.1], [1040, 540, 0.08]][i];
    g.save(); g.translate(x, y); g.rotate(turn); g.textAlign = 'center';
    font(900, 21); const wide = g.measureText(mark.title).width; font(600, 15);
    const width = Math.max(wide, g.measureText(mark.note).width) + 34;
    g.beginPath(); g.roundRect(-width / 2, -30, width, 62, i === 1 ? 31 : 10);
    g.fillStyle = 'rgb(255 203 51 / 0.92)'; g.fill();
    g.strokeStyle = g.fillStyle = mark.key === 'claude' ? '#96350f' : '#23323c'; g.lineWidth = 3; g.stroke();
    font(900, 21); g.fillText(mark.title, 0, -1); font(600, 15); g.fillText(mark.note, 0, 20);
    g.restore();
  });

  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
  return new File([blob], `${u.login}-wander-gitrank.png`, { type: 'image/png' });
}

export function save(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file); link.download = file.name; link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** True on phones and tablets that can hand a picture to other apps. */
export const canShare = () => matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [new File([''], 'card.png', { type: 'image/png' })] });
