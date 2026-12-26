/**
 * The fine interlaced lines printed on passports and banknotes, shaped by a year of someone's weeks.
 * No two years match, so no two passports do.
 */

/** The year as a smooth height from 0 to 1, for any point from 0 (a year ago) to 1 (now). Wraps around. */
function shape(weeks: number[]) {
  const max = Math.max(...weeks, 1);
  const raw = weeks.map((n) => Math.sqrt(n / max));
  const n = raw.length;
  const soft = raw.map((v, i) => (raw[(i + n - 1) % n] + v * 2 + raw[(i + 1) % n]) / 4);
  return (t: number) => {
    const x = (((t % 1) + 1) % 1) * n;
    const i = Math.floor(x);
    const mix = (1 - Math.cos((x - i) * Math.PI)) / 2;
    return soft[i % n] * (1 - mix) + soft[(i + 1) % n] * mix;
  };
}

type Rosette = { inner: number; outer: number; lines?: number; lobes?: number; phase?: number; grow?: number };

/** Draws the year around a circle centred on the canvas origin, starting at the top. Busy weeks reach further out. */
export function rosette(g: CanvasRenderingContext2D, weeks: number[], { inner, outer, lines = 20, lobes = 53, phase = 0, grow = 1 }: Rosette) {
  const height = shape(weeks);
  const steps = lobes * 16;
  const ring = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const angle = t * Math.PI * 2;
    return { sin: Math.sin(angle), cos: -Math.cos(angle), wave: angle * lobes, reach: (outer - inner) * (0.1 + 0.9 * height(t)) * grow };
  });
  for (let line = 0; line < lines; line++) {
    const shift = phase + (line / lines) * Math.PI * 2;
    g.beginPath();
    for (const { sin, cos, wave, reach } of ring) {
      const r = inner + reach * (0.5 + 0.5 * Math.sin(wave * 0.5 + shift));
      g.lineTo(sin * r, cos * r);
    }
    g.stroke();
  }
}

/** Draws the year as a woven ribbon from the left edge to the right. */
export function ribbon(g: CanvasRenderingContext2D, weeks: number[], { width, middle, depth, lines = 22, turns = 5 }: { width: number; middle: number; depth: number; lines?: number; turns?: number }) {
  const height = shape(weeks);
  for (let line = 0; line < lines; line++) {
    const shift = (line / lines) * Math.PI * 2;
    g.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const t = x / width;
      g.lineTo(x, middle + depth * (0.25 + 0.75 * height(t)) * Math.sin(t * turns * Math.PI * 2 + shift) + depth * 0.35 * Math.sin(t * 4 + shift * 2));
    }
    g.stroke();
  }
}
