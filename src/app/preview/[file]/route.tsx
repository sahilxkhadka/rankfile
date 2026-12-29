import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { INK, STEP, STEPS } from '@/lib/logo';
import { SITE } from '@/lib/site';
import { inside, num } from '@/lib/format';
import { countries, rowsOf, worldBoard } from '@/server/atlas';
import { asOf } from '@/server/brief';
import { KINDS, guides } from '@/server/guides';

// The picture shown when a ranking's link is shared. Only what is drawn here goes in, so a build downloads nothing.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => ['world', 'guides', ...guides().map(({ slug }) => `guide-${slug}`), ...countries().map(({ slug }) => slug)].map((name) => ({ file: `${name}.png` }));

const file = (...path: string[]) => readFileSync(join(process.cwd(), ...path));
const TYPE = ([500, 800] as const).map((weight) => ({ name: 'Mona Sans', weight, style: 'normal' as const, data: file('src', 'assets', 'type', `mona-sans-${weight}.ttf`) }));
const flag = (iso: string) => `data:image/svg+xml;base64,${file('node_modules', 'circle-flags', 'flags', `${iso.toLowerCase()}.svg`).toString('base64')}`;

const Podium = ({ size }: { size: number }) => (
  <svg viewBox="8 8 240 240" width={size} height={size}>
    <defs>{STEPS.map(({ x, from, to }) => <linearGradient key={x} id={`s${x}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>)}</defs>
    {STEPS.map(({ x, y, top }) => <rect key={x} x={x} y={y} width={STEP.width} height={60} rx={STEP.radius} fill={top} />)}
    {STEPS.map(({ x, y }) => <rect key={x} x={x} y={y + STEP.depth} width={STEP.width} height={STEP.floor - y - STEP.depth} rx={STEP.radius} fill={`url(#s${x})`} />)}
    <path d={STEPS.map((step) => step.sign).join('')} fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A guide's picture is its title. */
const cover = (title: string, about: string) => new ImageResponse(
  <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#0d1117', color: '#f0f6fc', fontFamily: 'Mona Sans', fontWeight: 500 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, fontWeight: 800 }}><Podium size={52} />Rankfile</div>
    <div style={{ display: 'flex', maxWidth: 980, fontSize: title.length > 60 ? 62 : 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.035em' }}>{title}</div>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 25, color: '#9198a1' }}><span>{about}</span><span>{SITE.replace('https://', '')}</span></div>
  </div>,
  { width: 1200, height: 630, fonts: TYPE },
);

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace('.png', '');
  if (slug === 'guides') return cover('GitHub profiles, badges, AI tools and what the numbers say', 'Guides');
  const guide = slug.startsWith('guide-') && guides().find((entry) => `guide-${entry.slug}` === slug);
  if (guide) return cover(guide.title, KINDS[guide.kind]);
  const country = countries().find((entry) => entry.slug === slug);
  const name = country?.name ?? 'the world';
  const top = (country ? rowsOf(slug) : worldBoard('score', 5)).slice(0, 5);
  const soft = { color: '#9198a1' };
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', padding: 64, gap: 48, background: '#0d1117', color: '#f0f6fc', fontFamily: 'Mona Sans', fontWeight: 500 }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, fontWeight: 800 }}><Podium size={52} />Rankfile</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {country && <img src={flag(country.iso)} width={92} height={92} style={{ marginBottom: 26 }} />}
          <div style={{ fontSize: 34, ...soft }}>Top GitHub developers</div>
          <div style={{ marginTop: 8, fontSize: name.length > 22 ? 50 : name.length > 12 ? 62 : 80, fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.035em' }}>{country ? inside(name) : 'in the world'}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 25, ...soft }}>{SITE.replace('https://', '')}</div>
      </div>
      <div style={{ width: 500, display: 'flex', flexDirection: 'column', border: '1px solid #3d444d', borderRadius: 18, background: '#151b23', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 28px', fontSize: 22, ...soft }}><span>Developer</span><span>{asOf()}</span></div>
        {top.map((u, i) => (
          <div key={u.login} style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 28px', borderTop: '1px solid #3d444d', fontSize: u.login.length > 20 ? 24 : 30, fontWeight: 800 }}>
            <span style={{ width: 50, fontWeight: 500, ...soft }}>{i + 1}</span><span style={{ flex: 1 }}>{u.login}</span><span style={{ fontSize: 30 }}>{num(u.score)}</span>
          </div>
        ))}
      </div>
    </div>,
    { width: 1200, height: 630, fonts: TYPE },
  );
}
