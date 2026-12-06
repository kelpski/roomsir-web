import { useLayoutEffect, useRef } from 'react';
import { SITE } from '../config/site';
import { Icon } from '../components/Icon';
import { goToSection } from '../components/Nav';
import { gsap, MQ } from '../lib/motion';

/** Chapter 01 — Arrival. Text is real HTML and visible without JS animation. */
export function Arrival() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(`${MQ.cinematic}, ${MQ.gentle}`, () => {
        // Intro (time-based, short, never blocks interaction).
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.arrival__beam i', { scaleY: 0, duration: 1.4, ease: 'power2.inOut' })
          .from('.arrival__eyebrow', { autoAlpha: 0, y: 12, duration: 0.6 }, 0.5)
          .from('.arrival__word', { yPercent: 110, rotate: 4, duration: 1.0, stagger: 0.08 }, 0.7)
          .from('.arrival__lede', { autoAlpha: 0, y: 16, duration: 0.8 }, 1.2)
          .from('.arrival__ctas > *', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08 }, 1.35)
          .from('.arrival__cue', { autoAlpha: 0, duration: 0.8 }, 1.8);

        // Scroll: the hero recedes as the camera moves forward along the path.
        gsap.to('.arrival__content', {
          yPercent: -18,
          scale: 0.94,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.arrival__beam', {
          scaleY: 1.6,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '60% top', scrub: true },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="arrival" ref={root} className="chapter arrival" aria-labelledby="arrival-title">
      <span className="arrival__beam" aria-hidden="true">
        <i />
      </span>
      <div className="arrival__content">
        <p className="eyebrow arrival__eyebrow">
          <span className="eyebrow__dot" /> Hospitality rental marketplace
        </p>
        <h1 id="arrival-title" className="arrival__title">
          <span className="line">
            <span className="arrival__word">Travel</span> <span className="arrival__word">lighter.</span>
          </span>
          <span className="line">
            <span className="arrival__word">Stay</span> <span className="arrival__word serif accent">better.</span>
          </span>
        </h1>
        <p className="arrival__lede">Everything you need for your stay, delivered directly to where you are.</p>
        <div className="arrival__ctas">
          <a className="btn btn--primary" href="#problem" onClick={(e) => goToSection('problem', e)}>
            Explore Roomsir <Icon name="arrowDown" size={18} />
          </a>
          <a className="btn btn--glass" href={SITE.app.home} rel="noopener">
            Open the app <Icon name="external" size={16} />
          </a>
          <a className="btn btn--ghost" href="#how" onClick={(e) => goToSection('how', e)}>
            Discover how it works
          </a>
        </div>
      </div>
      <a className="arrival__cue" href="#problem" onClick={(e) => goToSection('problem', e)}>
        <span>Begin the journey</span>
        <Icon name="arrowDown" size={18} />
      </a>
    </section>
  );
}
