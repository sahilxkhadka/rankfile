import { useEffect, useRef, useState } from 'react';
import { Loader } from '@/components/Loader';
import { PictureButton } from '@/components/PictureButton';
import { useDebounced } from '@/lib/debounce';
import { onChange } from '@/lib/theme';
import type { Project } from '@/server/projects';

const draw = async (project: Project, from: string) => (await import('./card')).drawThanks(project, from);

/** A thank-you card for the people behind a project. What is on the page is the very picture that gets sent. */
export function Thanks({ project }: { project: Project }) {
  const [name, setName] = useState('');
  const { settled } = useDebounced(name.trim());
  const [picture, setPicture] = useState('');
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  // The card needs everyone's picture, so it is drawn only once someone scrolls towards it.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: '300px' });
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let current = true;
    const paint = () => void draw(project, settled).then((file) => { if (current) setPicture((old) => { URL.revokeObjectURL(old); return URL.createObjectURL(file); }); }, () => {});
    paint();
    const stop = onChange(paint);
    return () => { current = false; stop(); };
  }, [near, project, settled]);
  const [, short] = project.name.split('/');
  return (
    <section ref={box} className="thanks band">
      <div>
        <h2>Say thanks</h2>
        <p>A card for the people behind {short}, to post or to send them.</p>
        <label><span className="sr">Your name, for the card</span><input value={name} maxLength={30} placeholder="Your name" autoComplete="off" spellCheck={false} onChange={(e) => setName(e.target.value)} /></label>
        <PictureButton what="card" text={`Thank you, ${short}! https://github.com/${project.name}`} draw={() => draw(project, name.trim())} />
      </div>
      <div className="card-room">{picture ? <img src={picture} width={1200} height={630} alt={`Thank you, ${short}. Signed by ${settled || 'you'}.`} /> : <Loader size={72} />}</div>
    </section>
  );
}
