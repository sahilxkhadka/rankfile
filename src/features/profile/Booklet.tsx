import { useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, type ReactNode } from 'react';
import { ribbon } from '@/lib/ribbon';
import { onChange, tone } from '@/lib/theme';

const SPRING = { stiffness: 160, damping: 22 };

/** The passport's cover. It leans towards the mouse and catches the light; the pages inside come from the server. */
export function Booklet({ children }: { children: ReactNode }) {
  const [rotateX, rotateY] = [useSpring(0, SPRING), useSpring(0, SPRING)];
  const [x, y] = [useMotionValue(30), useMotionValue(0)];
  const background = useMotionTemplate`radial-gradient(420px circle at ${x}% ${y}%, var(--shine), transparent 70%)`;
  return (
    <div className="booklet-room">
      <m.article className="booklet" style={{ rotateX, rotateY }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          const [across, down] = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
          rotateY.set((across - 0.5) * 5); rotateX.set((0.5 - down) * 5); x.set(across * 100); y.set(down * 100);
        }}
        onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}>
        {children}
        <m.i className="shine" style={{ background }} aria-hidden="true" />
      </m.article>
    </div>
  );
}

/** The faint woven print behind the details, drawn from the person's year. */
export function Print({ weeks }: { weeks: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const scale = Math.min(devicePixelRatio, 2);
      // On a phone the lines run closer together and right behind the words.
      const ink = width < 480 ? 0.5 : 1;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const g = canvas.getContext('2d')!;
      g.scale(scale, scale);
      g.lineWidth = 0.8;
      g.strokeStyle = tone('print');
      g.globalAlpha = 0.5 * ink;
      ribbon(g, weeks, { width, middle: height * 0.3, depth: height * 0.24 });
      g.strokeStyle = tone('print-back');
      g.globalAlpha = 0.16 * ink;
      ribbon(g, [...weeks].reverse(), { width, middle: height * 0.72, depth: height * 0.18, turns: 7 });
    };
    const watcher = new ResizeObserver(draw);
    watcher.observe(canvas);
    const stop = onChange(draw);
    return () => { watcher.disconnect(); stop(); };
  }, [weeks]);
  return <canvas className="print" ref={ref} aria-hidden="true" />;
}
