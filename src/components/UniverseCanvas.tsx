import { useEffect, useRef, useState } from 'react';
import { deviceTier, journey, prefersReducedMotion } from '../lib/motion';

/**
 * Fixed full-screen backdrop. The Three.js scene is code-split and loaded after
 * first paint; until then (and when WebGL is unavailable) a CSS starfield with
 * the same palette is shown, so content is never blocked on the 3D scene.
 */
export function UniverseCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'pending' | 'ready' | 'fallback'>('pending');

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const boot = async () => {
      const mod = await import('../three/Universe');
      if (disposed || !ref.current) return;
      if (!mod.webglAvailable()) {
        setState('fallback');
        return;
      }
      try {
        const reduced = prefersReducedMotion();
        const u = new mod.Universe(ref.current, { tier: deviceTier(), reducedMotion: reduced });
        if (reduced) {
          u.renderStill();
          const onChapter = () => u.renderStill();
          window.addEventListener('roomsir:chapter', onChapter);
          cleanup = () => {
            window.removeEventListener('roomsir:chapter', onChapter);
            u.dispose();
          };
        } else {
          u.start();
          cleanup = () => u.dispose();
        }
        setState('ready');
      } catch {
        setState('fallback');
      }
    };

    // Let the text paint first; the scene fades in right after.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    const id = idle ? idle(() => void boot(), { timeout: 600 }) : window.setTimeout(() => void boot(), 120);

    return () => {
      disposed = true;
      if (!idle) window.clearTimeout(id);
      cleanup?.();
    };
  }, []);

  // Keep journey.progress in sync with the real scroll position.
  useEffect(() => {
    let last = window.scrollY;
    let lastT = performance.now();
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      journey.progress = max > 0 ? window.scrollY / max : 0;
      const now = performance.now();
      journey.velocity = ((window.scrollY - last) / Math.max(now - lastT, 1)) * 16;
      last = window.scrollY;
      lastT = now;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, []);

  return (
    <div className={`universe universe--${state}`} aria-hidden="true">
      <div className="universe__fallback" />
      <canvas ref={ref} className="universe__canvas" />
      <div className="universe__vignette" />
    </div>
  );
}
