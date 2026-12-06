import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/**
 * Responsive/motion breakpoints shared by every chapter through gsap.matchMedia.
 * `cinematic` = pinned, scroll-scrubbed sequences (wide screens, motion allowed).
 * `gentle`    = small screens with motion allowed: simple reveals, no pinning.
 * `still`     = prefers-reduced-motion: final states, no scroll-linked motion.
 */
export const MQ = {
  cinematic: '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)',
  gentle: '(max-width: 899.98px) and (prefers-reduced-motion: no-preference), (max-height: 559.98px) and (prefers-reduced-motion: no-preference)',
  still: '(prefers-reduced-motion: reduce)',
} as const;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Rough capability check so low-powered devices get a lighter scene. */
export function deviceTier(): 'high' | 'low' {
  if (typeof navigator === 'undefined') return 'low';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const small = window.matchMedia('(max-width: 760px)').matches;
  if (cores <= 4 || mem <= 3 || small) return 'low';
  return 'high';
}

/** Scroll the window to an element or id without fighting ScrollTrigger pin spacing. */
export function scrollToId(id: string, opts: { instant?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const behavior: ScrollBehavior = opts.instant || prefersReducedMotion() ? 'auto' : 'smooth';
  window.scrollTo({ top, behavior });
}

/** Global journey progress (0-1) that the 3D universe reads every frame. */
export const journey = {
  progress: 0,
  chapter: 'arrival',
  velocity: 0,
};
