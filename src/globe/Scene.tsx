import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { load, type Land } from '../lib/data';
import type { GlobeProps } from './Globe';


const RAD = Math.PI / 180;
const place = (lat: number, lng: number, r = 1) =>
  new THREE.Vector3(r * Math.cos(lat * RAD) * Math.sin(lng * RAD), r * Math.sin(lat * RAD), r * Math.cos(lat * RAD) * Math.cos(lng * RAD));

const dotVertex = `
  attribute float country; uniform float focus; uniform float size; varying float vOn; varying float vFace;
  void main() {
    vOn = abs(country - focus) < 0.5 ? 1.0 : 0.0;
    vec3 p = position * (1.0 + vOn * 0.012);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vFace = normalize(normalMatrix * position).z;
    gl_PointSize = size * (1.0 + vOn * 0.7) / -view.z;
    gl_Position = projectionMatrix * view;
  }`;
const dotFragment = `
  uniform vec3 land; uniform vec3 hot; varying float vOn; varying float vFace;
  void main() {
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(mix(land, hot, vOn), smoothstep(0.0, 0.35, vFace));
    #include <colorspace_fragment>
  }`;

/** A dotted globe. The parent steers it by changing `view`, so scroll and drag never re-render React. */
export default function Scene({ view, countries, route }: GlobeProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: the page works without the globe
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.append(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.z = 4.3;
    const globe = new THREE.Group();
    scene.add(globe);

    const ocean = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 48), new THREE.MeshBasicMaterial());
    globe.add(ocean);
    const uniforms = { focus: { value: -5 }, size: { value: 40 }, land: { value: new THREE.Color() }, hot: { value: new THREE.Color() } };
    const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.006, 1).translate(0, 0, 0.5), new THREE.MeshBasicMaterial(), countries.length);
    const most = Math.max(...countries.map((c) => c.developers), 1);
    const helper = new THREE.Object3D();
    countries.forEach((c, i) => {
      helper.position.copy(place(c.lat, c.lng));
      helper.lookAt(place(c.lat, c.lng, 2));
      helper.scale.set(1, 1, 0.015 + 0.22 * (c.developers / most) ** 0.45);
      helper.updateMatrix();
      pins.setMatrixAt(i, helper.matrix);
    });
    globe.add(pins);

    const arcMaterial = new THREE.MeshBasicMaterial();
    let arc: THREE.Mesh | null = null;
    let arcKey = '';
    const plane = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 10).rotateX(Math.PI / 2), arcMaterial);
    plane.visible = false;
    globe.add(plane);

    let slugs: string[] = [];
    let alive = true;
    load<Land>('land').then((data) => {
      if (!alive) return;
      slugs = data.slugs;
      const count = data.dots.length / 3;
      const position = new Float32Array(count * 3);
      const country = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        place(data.dots[i * 3] / 10, data.dots[i * 3 + 1] / 10).toArray(position, i * 3);
        country[i] = data.dots[i * 3 + 2];
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
      geometry.setAttribute('country', new THREE.BufferAttribute(country, 1));
      globe.add(new THREE.Points(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader: dotVertex, fragmentShader: dotFragment, transparent: true })));
    }).catch(() => {}); // without the land file, the pins still show the world

    const paint = () => {
      const css = getComputedStyle(document.documentElement);
      const color = (name: string) => new THREE.Color(css.getPropertyValue(name).trim());
      (ocean.material as THREE.MeshBasicMaterial).color = color('--ocean');
      uniforms.land.value = color('--land');
      uniforms.hot.value = color('--signal-ink');
      (pins.material as THREE.MeshBasicMaterial).color = color('--pin');
      arcMaterial.color = color('--clay');
    };
    paint();
    const themes = new MutationObserver(paint);
    themes.observe(document.documentElement, { attributeFilter: ['data-theme'] });

    let dotSize = 20;
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dotSize = h * renderer.getPixelRatio() * 0.0175;
    });
    resize.observe(el);

    // Drag to spin. Vertical swipes still scroll the page.
    let drift = 0;
    let dragging = false;
    let lastX = 0;
    let push = 0;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const move = (e: PointerEvent) => { if (dragging) { push = (lastX - e.clientX) * 0.25; drift += push; lastX = e.clientX; } };
    const up = () => { dragging = false; };
    el.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);

    let visible = true;
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    watcher.observe(el);

    const now = { ...view.current };
    let last = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(time - last, 60) / 1000;
      last = time;
      if (!visible) return;
      const goal = view.current;
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 7);
      if (!dragging) {
        push *= 0.94;
        drift += push + (reduced ? 0 : dt * 5 * goal.spin);
        if (goal.spin === 0) drift += (Math.round(drift / 360) * 360 - drift) * ease;
      }
      for (const key of ['lat', 'zoom', 'x', 'y'] as const) now[key] += (goal[key] - now[key]) * ease;
      now.lng += (((goal.lng - now.lng + 540) % 360) - 180) * ease;
      globe.rotation.set(now.lat * RAD, -(now.lng + drift) * RAD, 0);
      globe.scale.setScalar(now.zoom);
      const span = 2 * Math.tan((camera.fov * RAD) / 2) * camera.position.z;
      globe.position.set(now.x * span * camera.aspect, now.y * span, 0);
      uniforms.size.value = dotSize * now.zoom;
      uniforms.focus.value = goal.focus ? slugs.indexOf(goal.focus) : -5;

      const leg = route?.current;
      if (leg) {
        const key = `${leg.from.slug}-${leg.to.slug}`;
        if (key !== arcKey) {
          arcKey = key;
          if (arc) { globe.remove(arc); arc.geometry.dispose(); }
          const a = place(leg.from.lat, leg.from.lng);
          const b = place(leg.to.lat, leg.to.lng);
          const angle = a.angleTo(b);
          const points = Array.from({ length: 41 }, (_, i) => {
            const t = i / 40;
            const p = a.clone().multiplyScalar(Math.sin((1 - t) * angle)).add(b.clone().multiplyScalar(Math.sin(t * angle)));
            return p.normalize().multiplyScalar(1.004 + Math.sin(Math.PI * t) * angle * 0.13);
          });
          const curve = new THREE.CatmullRomCurve3(points);
          arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.0045, 6), arcMaterial);
          arc.userData.curve = curve;
          globe.add(arc);
        }
        const steps = Math.floor(leg.progress * 120);
        arc!.geometry.setDrawRange(0, steps * 36);
        plane.visible = leg.progress > 0.01 && leg.progress < 0.99;
        const curve = arc!.userData.curve as THREE.CatmullRomCurve3;
        const t = Math.min(leg.progress, 0.99);
        plane.position.copy(curve.getPointAt(t));
        plane.lookAt(globe.localToWorld(curve.getPointAt(Math.min(t + 0.01, 1))));
      } else if (arc) {
        arc.geometry.setDrawRange(0, 0);
        plane.visible = false;
      }
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      themes.disconnect(); resize.disconnect(); watcher.disconnect();
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); o.material.dispose(); } });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [countries]);

  return <div ref={host} className="globe" aria-hidden="true" />;
}
