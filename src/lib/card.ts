import { avatar, num, type Country, type User } from './data';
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

/** Draws the share card, 1200 by 630, the size link previews use. */
export async function drawCard(u: User, rank: number, country: Country, marks: Stamp[]) {
  // A font that fails to load isn't worth losing the card over: the browser's own steps in.
  await document.fonts.load('900 40px "Overpass Variable"', `${u.name ?? ''}${u.login}`).catch(() => []);
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const g = canvas.getContext('2d')!;
  const font = (weight: number, size: number) => { g.font = `${weight} ${size}px "Overpass Variable", sans-serif`; };
  const fit = (text: string, weight: number, size: number, width: number) => { do font(weight, size--); while (g.measureText(text).width > width && size > 18); };
  g.fillStyle = YELLOW; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = INK; g.beginPath(); g.roundRect(760, 40, 400, 550, 28); g.fill();

  const img = await picture(avatar(u.id, 280));
  g.save(); g.beginPath(); g.arc(130, 130, 80, 0, 7); g.fillStyle = INK; g.fill(); g.clip();
  if (img) g.drawImage(img, 50, 50, 160, 160);
  g.restore();
  if (!img) { g.fillStyle = YELLOW; font(900, 90); g.textAlign = 'center'; g.fillText(u.login[0].toUpperCase(), 130, 162); g.textAlign = 'left'; }
  g.fillStyle = INK;
  fit(u.name, 900, 44, 480); g.fillText(u.name, 236, 126);
  fit(`@${u.login}`, 500, 28, 480); g.fillText(`@${u.login}`, 236, 168);
  font(900, 190); g.fillText(`#${rank}`, 40, 410);
  fit(`in ${country.name}`, 700, 46, 660); g.fillText(`in ${country.name}`, 50, 470);
  const line = [`Score ${u.score}`, marks[0]?.title, claudeShare(u) ? `${claudeShare(u)}% with Claude` : ''].filter(Boolean).join('   ');
  fit(line, 600, 28, 660); g.fillText(line, 50, 522);
  font(500, 22); g.fillText('Wander GitRank', 50, 582);

  g.translate(960, 300);
  const max = Math.max(...u.weeks, 1);
  g.lineWidth = 7; g.lineCap = 'round';
  u.weeks.forEach((n, i) => {
    g.save(); g.rotate(((i + 1) / u.weeks.length) * Math.PI * 2);
    g.strokeStyle = n === max ? YELLOW : '#dbe6ec';
    g.beginPath(); g.moveTo(0, -88); g.lineTo(0, -90 - 80 * Math.sqrt(n / max)); g.stroke(); g.restore();
  });
  g.textAlign = 'center'; g.fillStyle = '#fff'; font(900, 42); g.fillText(num(u.contributions), 0, 8);
  g.fillStyle = '#dbe6ec'; font(500, 20); g.fillText(u.private > 0 ? 'public this year' : 'this year', 0, 34);
  if (u.private > 0) { font(500, 17); g.fillText(`${num(u.private)} private`, 0, 58); }
  font(500, 24); g.fillText(`${u.activeDays} active days, ${streakDays(u.streak)}-day streak`, 0, 245);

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
