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

type Ribbon = { width: number; middle: number; depth: number; lines?: number; turns?: number };

/** The fine woven lines printed on passports and banknotes, shaped by someone's year and drawn from edge to edge. */
export function ribbon(g: CanvasRenderingContext2D, weeks: number[], { width, middle, depth, lines = 22, turns = 5 }: Ribbon) {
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
