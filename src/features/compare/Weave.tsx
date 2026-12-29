import { useEffect, useRef } from 'react';
import { still } from '@/lib/media';
import { ribbon } from '@/lib/ribbon';
import { onChange, tone } from '@/lib/theme';

/** The two years as woven lines behind the players. They come in from both sides and cross in the middle. */
export function Weave({ a, b }: { a: number[]; b: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let frame = 0, reach = still() ? 1 : 0;
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const g = canvas.getContext('2d')!;
      g.scale(scale, scale);
      g.lineWidth = 0.9;
      const phone = width < 620;
      const eased = 1 - (1 - reach) ** 3;
      ([['side-a', a, false], ['side-b', b, true]] as const).forEach(([colour, weeks, mirrored]) => {
        g.save();
        if (mirrored) { g.translate(width, 0); g.scale(-1, 1); }
        g.beginPath(); g.rect(0, 0, width * 0.68 * eased, height); g.clip();
        // Strong at its own edge, gone a little past the middle.
        const ink = g.createLinearGradient(0, 0, width * 0.68, 0);
        ink.addColorStop(0, tone(colour)); ink.addColorStop(0.5, tone(colour)); ink.addColorStop(1, `${tone(colour).trim()}00`);
        g.strokeStyle = ink;
        g.globalAlpha = phone ? 0.3 : 0.42;
        ribbon(g, weeks, { width, middle: height * 0.5, depth: height * (phone ? 0.3 : 0.4), turns: phone ? 2 : 4, lines: phone ? 18 : 26 });
        g.restore();
      });
    };
    const start = performance.now();
    const step = (now: number) => { reach = Math.min(1, (now - start) / 1100); draw(); if (reach < 1) frame = requestAnimationFrame(step); };
    if (reach < 1) frame = requestAnimationFrame(step);
    const watcher = new ResizeObserver(draw);
    watcher.observe(canvas);
    const stop = onChange(draw);
    return () => { cancelAnimationFrame(frame); watcher.disconnect(); stop(); };
  }, [a, b]);
  return <canvas ref={ref} aria-hidden="true" />;
}
