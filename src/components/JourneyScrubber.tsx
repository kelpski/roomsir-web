import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../content/content';
import { useActiveChapter } from '../lib/useActiveChapter';
import { goToSection } from './Nav';

/**
 * Right-side journey scrubber.
 *  - Chapter markers sit at their real position in the document, so the rail is
 *    a true map of the page and dragging is linear with scroll.
 *  - Click/tap a marker to jump; press-and-drag anywhere on the rail to scrub.
 *  - Keyboard: the rail is a slider (↑/↓ chapter, PgUp/PgDn, Home/End).
 * It only ever drives the native scroll position, so every animation and the
 * 3D camera follow automatically - and it keeps working without animations.
 */
export function JourneyScrubber() {
  const { active, progress } = useActiveChapter();
  const track = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<number[]>(() => CHAPTERS.map((_, i) => i / (CHAPTERS.length - 1)));
  const [dragging, setDragging] = useState(false);

  const measure = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    setMarks(
      CHAPTERS.map((c) => {
        const el = document.getElementById(c.id);
        if (!el) return 0;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return Math.min(1, Math.max(0, top / max));
      }),
    );
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, [measure]);

  const scrollToRatio = (ratio: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(Math.min(1, Math.max(0, ratio)) * max), behavior: 'auto' });
  };

  const ratioFromEvent = (e: React.PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    return (e.clientY - r.top) / r.height;
  };

  // Press anywhere on the rail (dots included). Moving more than a few pixels
  // turns the press into a drag; a still press on a dot jumps to that chapter,
  // a still press elsewhere jumps to that point of the journey.
  const press = useRef<{ id: number; y: number; mark: string | null; moved: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const mark = (e.target as HTMLElement).closest<HTMLElement>('.scrubber__mark');
    press.current = { id: e.pointerId, y: e.clientY, mark: mark?.dataset.id ?? null, moved: false };
    track.current!.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved && Math.abs(e.clientY - p.y) < 4) return;
    if (!p.moved) {
      p.moved = true;
      setDragging(true);
      document.documentElement.classList.add('is-scrubbing');
    }
    scrollToRatio(ratioFromEvent(e));
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    track.current?.releasePointerCapture(e.pointerId);
    if (p.moved) {
      setDragging(false);
      document.documentElement.classList.remove('is-scrubbing');
    } else if (e.type === 'pointerup') {
      if (p.mark) goToSection(p.mark);
      else scrollToRatio(ratioFromEvent(e));
    }
  };

  const activeIndex = Math.max(0, CHAPTERS.findIndex((c) => c.id === active));

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = activeIndex + 1;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = activeIndex - 1;
    if (e.key === 'PageDown') next = activeIndex + 3;
    if (e.key === 'PageUp') next = activeIndex - 3;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = CHAPTERS.length - 1;
    if (next === null) return;
    e.preventDefault();
    const c = CHAPTERS[Math.min(CHAPTERS.length - 1, Math.max(0, next))];
    goToSection(c.id);
  };

  const current = CHAPTERS[activeIndex];

  return (
    <aside className={`scrubber ${dragging ? 'is-dragging' : ''}`} aria-label="Journey navigation">
      <div
        ref={track}
        className="scrubber__track"
        role="slider"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Journey position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={`Chapter ${current.num}: ${current.label}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className="scrubber__rail" />
        <div className="scrubber__fill" style={{ transform: `scaleY(${progress})` }} />
        <div className="scrubber__thumb" style={{ top: `${progress * 100}%` }}>
          <span className="scrubber__thumb-label" aria-hidden="true">
            <b>{current.num}</b> {current.label}
          </span>
        </div>
        {CHAPTERS.map((c, i) => (
          <button
            key={c.id}
            data-id={c.id}
            type="button"
            tabIndex={-1}
            className={`scrubber__mark ${i === activeIndex ? 'is-active' : ''} ${i < activeIndex ? 'is-past' : ''}`}
            style={{ top: `${marks[i] * 100}%` }}
            aria-label={`Go to chapter ${c.num}: ${c.label}`}
            aria-current={i === activeIndex ? 'step' : undefined}
            onClick={() => goToSection(c.id)}
          >
            <span className="scrubber__dot" />
            <span className="scrubber__label">
              <b>{c.num}</b> {c.label}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
