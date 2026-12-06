import { createContext, useContext, useEffect, useState } from 'react';
import { CHAPTERS } from '../content/content';
import { journey } from './motion';

/**
 * Determines the active chapter from the real DOM layout (not from animation
 * state), so nav underlines and the scrubber stay correct even if animations
 * are disabled or still loading. A chapter is active once its top passes 40%
 * of the viewport height.
 */
export function useActiveChapterSource() {
  const [active, setActive] = useState(CHAPTERS[0].id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = CHAPTERS[0].id;
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= line) current = c.id;
      }
      // At the very bottom, the last chapter is active even if it is short.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY >= max - 2) current = CHAPTERS[CHAPTERS.length - 1].id;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      setActive((prev) => {
        if (prev !== current) {
          journey.chapter = current;
          window.dispatchEvent(new CustomEvent('roomsir:chapter', { detail: current }));
        }
        return current;
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, []);

  return { active, progress };
}

export const ActiveChapterContext = createContext<{ active: string; progress: number }>({
  active: CHAPTERS[0].id,
  progress: 0,
});

export const useActiveChapter = () => useContext(ActiveChapterContext);
