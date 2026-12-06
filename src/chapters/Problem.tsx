import { useLayoutEffect, useRef } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { gsap, MQ } from '../lib/motion';

const ITEMS: { icon: IconName; label: string; x: number; y: number }[] = [
  { icon: 'console', label: 'Gaming console', x: 14, y: 22 },
  { icon: 'headphones', label: 'Headphones', x: 84, y: 18 },
  { icon: 'camera', label: 'Camera', x: 8, y: 58 },
  { icon: 'dumbbell', label: 'Fitness gear', x: 90, y: 56 },
  { icon: 'stroller', label: 'Baby stroller', x: 22, y: 88 },
  { icon: 'adapter', label: 'Travel adapters', x: 78, y: 90 },
  { icon: 'essentials', label: 'Everyday essentials', x: 50, y: 6 },
];

/** Chapter 02 — the overloaded suitcase. */
export function Problem() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        const stage = root.current!.querySelector<HTMLElement>('.problem__stage')!;
        const items = gsap.utils.toArray<HTMLElement>('.problem__item');
        // Vector from each item to the suitcase centre (recomputed on resize).
        const toCenter = (el: HTMLElement, axis: 'x' | 'y') => {
          const s = stage.getBoundingClientRect();
          const r = el.parentElement!.getBoundingClientRect();
          return axis === 'x'
            ? s.left + s.width / 2 - (r.left + r.width / 2)
            : s.top + s.height * 0.55 - (r.top + r.height / 2);
        };

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=260%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.from('.problem__intro', { autoAlpha: 0, y: 30, duration: 0.4 })
          .from('.problem__case', { scale: 0.7, autoAlpha: 0, rotateX: 30, duration: 0.6 }, 0)
          // items arrive one by one
          .from(
            items,
            {
              autoAlpha: 0,
              scale: 0.3,
              x: (i) => (i % 2 ? 220 : -220),
              y: (i) => (i < 3 ? -120 : 120),
              stagger: 0.18,
              duration: 0.5,
              ease: 'power2.out',
            },
            0.4,
          )
          // …and pile onto the suitcase
          .to(
            items,
            {
              x: (_, el) => toCenter(el, 'x') * 0.82,
              y: (_, el) => toCenter(el, 'y') * 0.82,
              scale: 0.62,
              rotate: (i) => (i % 2 ? 14 : -12),
              stagger: 0.05,
              duration: 0.7,
              ease: 'power2.in',
            },
            1.9,
          )
          .to('.problem__intro', { autoAlpha: 0, y: -30, duration: 0.3 }, 2.0)
          .to('.problem__case', { scaleX: 1.12, scaleY: 0.94, duration: 0.3, ease: 'power1.inOut' }, 2.45)
          .to('.problem__lid', { rotateX: -24, y: -10, duration: 0.3 }, 2.45)
          .to('.problem__strain', { autoAlpha: 1, duration: 0.2 }, 2.55)
          .to('.problem__case', { x: 6, duration: 0.05, repeat: 5, yoyo: true }, 2.6)
          .from('.problem__message', { autoAlpha: 0, y: 40, duration: 0.5 }, 2.9)
          // release: items leave along the glowing route to the next chapter
          .to(
            items,
            {
              x: (i) => window.innerWidth * (0.25 + i * 0.05),
              y: (i) => window.innerHeight * (0.42 + (i % 3) * 0.06),
              scale: 0.25,
              rotate: 0,
              autoAlpha: 0,
              stagger: 0.07,
              duration: 0.9,
              ease: 'power2.inOut',
            },
            3.8,
          )
          .to('.problem__case', { scaleX: 1, scaleY: 1, x: 0, duration: 0.4 }, 3.8)
          .to('.problem__lid', { rotateX: 0, y: 0, duration: 0.4 }, 3.8)
          .to('.problem__strain', { autoAlpha: 0, duration: 0.2 }, 3.8)
          .fromTo('.problem__route path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 3.7)
          .to({}, { duration: 0.3 });
      });

      mm.add(MQ.gentle, () => {
        gsap.from('.problem__item', {
          autoAlpha: 0,
          scale: 0.6,
          stagger: 0.08,
          duration: 0.6,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: '.problem__stage', start: 'top 80%' },
        });
        gsap.from('.problem__message', {
          autoAlpha: 0,
          y: 30,
          duration: 0.8,
          scrollTrigger: { trigger: '.problem__message', start: 'top 85%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="problem" ref={root} className="chapter problem" aria-labelledby="problem-title">
      <div className="problem__inner">
        <div className="problem__intro">
          <p className="eyebrow">
            <span className="eyebrow__num">02</span> The problem with traveling
          </p>
          <p className="problem__kicker">Every trip begins with the same question: what do we need to bring?</p>
        </div>

        <div className="problem__stage" aria-hidden="true">
          <div className="problem__case">
            <div className="problem__lid" />
            <div className="problem__body">
              <span className="problem__strap" />
              <span className="problem__strap" />
            </div>
            <div className="problem__handle" />
            <div className="problem__strain">
              <span />
              <span />
              <span />
            </div>
          </div>
          {ITEMS.map((it) => (
            <div key={it.label} className="problem__slot" style={{ left: `${it.x}%`, top: `${it.y}%` }}>
              <div className="problem__item">
                <Icon name={it.icon} size={30} />
                <span>{it.label}</span>
              </div>
            </div>
          ))}
          <svg className="problem__route" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M50 60 C 70 70, 85 80, 110 95" pathLength={1} />
          </svg>
        </div>

        <h2 id="problem-title" className="problem__message">
          Why bring everything, <span className="serif accent">when everything can meet you there?</span>
        </h2>
        <p className="sr-only">
          Consoles, headphones, cameras, fitness gear, baby equipment, adapters and everyday essentials don’t fit in
          one suitcase. With Roomsir you rent them at your destination instead.
        </p>
      </div>
    </section>
  );
}
