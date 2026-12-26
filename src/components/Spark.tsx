const [WIDTH, HEIGHT] = [120, 28];

/** A year of weekly activity as a compact line. */
export function Spark({ weeks }: { weeks: number[] }) {
  const max = Math.max(...weeks, 1);
  const line = weeks.map((n, i) => `${Math.round((i * WIDTH) / (weeks.length - 1 || 1))},${Math.round(HEIGHT - 2 - Math.sqrt(n / max) * (HEIGHT - 4))}`).join(' ');
  return (
    <svg className="spark" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} aria-hidden="true">
      <polygon points={`0,${HEIGHT} ${line} ${WIDTH},${HEIGHT}`} />
      <polyline points={line} />
    </svg>
  );
}
