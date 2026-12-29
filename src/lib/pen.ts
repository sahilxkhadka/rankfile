import { tone } from './theme';

/** A picture for a canvas, or null if it doesn't arrive. */
export const picture = (url: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = url;
});

/** A canvas at the size link previews use, with the site's typeface ready, and helpers that draw on it. */
export async function easel(words: string) {
  const [width, height] = [1200, 630];
  const family = getComputedStyle(document.body).fontFamily;
  // A font that fails to load isn't worth losing the picture over: the browser's own steps in.
  await document.fonts.load(`900 40px ${family}`, words).catch(() => []);
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const g = canvas.getContext('2d')!;
  // Each typeface has its own idea of heavy, and of how tight that should sit.
  const weights: Record<number, string> = { 900: tone('heavy'), 800: tone('strong') };
  const font = (weight: number, size: number) => { g.font = `${weights[weight] ?? weight} ${size}px ${family}`; g.letterSpacing = weight === 900 ? `${size * -0.045 * Number(tone('tight'))}px` : '0px'; };
  const box = (x: number, y: number, w: number, h: number, radius: number | number[]) => { g.beginPath(); g.roundRect(x, y, w, h, radius); };
  return {
    g, width, height, font, box,
    /** Sets the biggest size, up to `size`, at which the text fits the width. */
    fit(text: string, weight: number, size: number, room: number) { do font(weight, size--); while (g.measureText(text).width > room && size > 14); },
    /** Breaks text into lines that fit the width. What doesn't fit the last one ends in dots. */
    wrap(text: string, room: number, most: number) {
      const lines = [''];
      for (const word of text.split(/\s+/)) {
        const next = `${lines.at(-1)} ${word}`.trim();
        if (g.measureText(next).width <= room || !lines.at(-1)) lines[lines.length - 1] = next;
        else if (lines.length < most) lines.push(word);
        else { while (g.measureText(`${lines.at(-1)}…`).width > room) lines[lines.length - 1] = lines.at(-1)!.slice(0, -1).trimEnd(); lines[lines.length - 1] += '…'; break; }
      }
      return lines;
    },
    fade(from: [number, number], to: [number, number], ...stops: string[]) {
      const f = g.createLinearGradient(...from, ...to);
      stops.forEach((colour, i) => f.addColorStop(i / (stops.length - 1), colour));
      return f;
    },
    /** A picture cut to a rounded box. The first letter of the name stands in for one that didn't arrive. */
    portrait(img: HTMLImageElement | null, name: string, x: number, y: number, w: number, h: number, radius: number) {
      g.save(); box(x, y, w, h, radius); g.fillStyle = tone('card'); g.fill(); g.clip();
      const side = Math.max(w, h);
      if (img) g.drawImage(img, x + (w - side) / 2, y + (h - side) / 2, side, side);
      else { g.fillStyle = tone('soft'); g.textAlign = 'center'; font(900, h * 0.5); g.fillText(name[0].toUpperCase(), x + w / 2, y + h * 0.68); }
      g.restore();
    },
    async file(name: string) {
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
      return new File([blob], `${name}.png`, { type: 'image/png' });
    },
  };
}
