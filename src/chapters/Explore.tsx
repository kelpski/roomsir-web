import { useLayoutEffect, useRef } from 'react';
import { Icon } from '../components/Icon';
import { CATEGORIES } from '../content/content';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

/** Chapter 06 — categories as destinations along a horizontal stretch of the path. */
export function Explore() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        const el = root.current!;
        el.classList.add('explore--cinematic');
        const track = el.querySelector<HTMLElement>('.explore__track')!;
        const cards = gsap.utils.toArray<HTMLElement>('.explore__card');
        const distance = () => track.scrollWidth - window.innerWidth + window.innerWidth * 0.1;

        const focus = () => {
          const mid = window.innerWidth / 2;
          for (const c of cards) {
            const r = c.getBoundingClientRect();
            const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (window.innerWidth * 0.55));
            c.style.setProperty('--focus', (1 - d).toFixed(3));
          }
        };

        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: focus,
            onRefresh: focus,
          },
        });
        gsap.fromTo('.explore__line path', { strokeDashoffset: 1 }, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${distance()}`, scrub: true },
        });
        focus();
        return () => {
          el.classList.remove('explore--cinematic');
          cards.forEach((c) => c.style.removeProperty('--focus'));
        };
      });
      mm.add(MQ.gentle, () => {
        gsap.from('.explore__link', {
          autoAlpha: 0,
          x: 40,
          stagger: 0.06,
          duration: 0.6,
          scrollTrigger: { trigger: '.explore__track', start: 'top 85%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="explore" ref={root} className="chapter explore" aria-labelledby="explore-title">
      <div className="explore__head">
        <p className="eyebrow">
          <span className="eyebrow__num">06</span> Explore the possibilities
        </p>
        <h2 id="explore-title" className="h2">
          Nine destinations. <span className="serif accent">One app.</span>
        </h2>
        <a className="link-arrow explore__skip" href={SITE.app.home} rel="noopener">
          Go straight to the marketplace <Icon name="arrow" size={14} />
        </a>
      </div>

      <div className="explore__viewport">
        <svg className="explore__line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20 C 150 0, 250 40, 400 20 S 650 0, 800 20 S 950 40, 1000 20" pathLength={1} />
        </svg>
        <ul className="explore__track">
          {CATEGORIES.map((c, i) => (
            <li key={c.slug} className={`explore__card explore__card--${c.hue}`}>
              <a href={SITE.app.category(c.slug)} rel="noopener" className="explore__link">
                <span className="explore__visual" aria-hidden="true">
                  <span className="explore__orbit" />
                  <span className="explore__orbit explore__orbit--2" />
                  <span className="explore__planet">
                    <Icon name={c.icon} size={54} />
                  </span>
                  <span className="explore__index">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <span className="explore__body">
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <span className="explore__tags">
                    {c.examples.map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </span>
                  <span className="explore__go">
                    Browse category <Icon name="arrow" size={14} />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
