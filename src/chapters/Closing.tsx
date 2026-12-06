import { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { InquiryForm } from '../components/InquiryForm';
import { LogoMark } from '../components/Logo';
import { goToSection } from '../components/Nav';
import { FAQ } from '../content/content';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

/** Chapter 10 — About. Mission copy only: no invented figures. */
export function About() {
  return (
    <section id="about" className="chapter about" aria-labelledby="about-title">
      <div className="about__inner">
        <p className="eyebrow">
          <span className="eyebrow__num">10</span> About Roomsir
        </p>
        <h2 id="about-title" className="h2">
          Built around <span className="serif accent">the stay.</span>
        </h2>
        <div className="about__cols">
          <p className="lede">
            Roomsir started from a simple idea: the things that make a trip better shouldn’t have to travel with you.
            Local businesses already own them. Hotels want to offer them. Travelers need them for a few days.
          </p>
          <p>
            Roomsir is the marketplace that connects the three — so guests can rent what they need, vendors can reach
            the people staying around them, and accommodation providers can offer more without stocking more. The
            marketplace, your account and every rental live at{' '}
            <a href={SITE.app.home} rel="noopener">
              app.roomsir.com
            </a>
            .
          </p>
        </div>
        <ul className="about__pillars">
          <li>
            <Icon name="shield" /> <strong>Clear pricing</strong>
            <span>Rental period and fees are shown before you book.</span>
          </li>
          <li>
            <Icon name="loop" /> <strong>Reuse by design</strong>
            <span>Every product returns to the network for the next guest.</span>
          </li>
          <li>
            <Icon name="vendor" /> <strong>Local first</strong>
            <span>Orders are fulfilled by vendors near your stay.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** Chapter 11 — Questions. Native buttons + regions; all answers are in the DOM for SEO. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="chapter faq" aria-labelledby="faq-title">
      <div className="faq__inner">
        <p className="eyebrow">
          <span className="eyebrow__num">11</span> Questions
        </p>
        <h2 id="faq-title" className="h2">
          Frequently asked <span className="serif accent">questions.</span>
        </h2>
        <div className="faq__list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{f.q}</span>
                    <span className="faq__icon" aria-hidden="true">
                      <Icon name="plus" size={18} />
                    </span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="faq__a" hidden={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Chapter 12 — every pathway converges on the Roomsir mark. */
export function Destination() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(`${MQ.cinematic}, ${MQ.gentle}`, () => {
        gsap.fromTo(
          '.destination__paths path',
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            stagger: 0.04,
            scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center center', scrub: true },
          },
        );
        gsap.from('.destination__mark', {
          scale: 0.4,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 50%', end: 'center center', scrub: true },
        });
        gsap.from('.destination__copy > *', {
          autoAlpha: 0,
          y: 30,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.destination__copy', start: 'top 80%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Paths arriving from every direction (travel, network, delivery, return…)
  const paths = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r = 520;
    const x = 500 + Math.cos(a) * r;
    const y = 300 + Math.sin(a) * r * 0.62;
    const cx = 500 + Math.cos(a + 0.7) * 220;
    const cy = 300 + Math.sin(a + 0.7) * 140;
    const ex = 500 + Math.cos(a) * 96;
    const ey = 300 + Math.sin(a) * 96;
    return { d: `M${x.toFixed(0)} ${y.toFixed(0)} Q${cx.toFixed(0)} ${cy.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}`, amber: i % 4 === 1 };
  });

  return (
    <section id="destination" ref={root} className="chapter destination" aria-labelledby="destination-title">
      <div className="destination__art" aria-hidden="true">
        <svg className="destination__paths" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
          {paths.map((p, i) => (
            <path key={i} d={p.d} className={p.amber ? 'amber' : ''} pathLength={1} />
          ))}
          <circle cx="500" cy="300" r="96" pathLength={1} />
        </svg>
        <div className="destination__mark">
          <LogoMark size={110} />
        </div>
      </div>
      <div className="destination__copy">
        <p className="eyebrow">
          <span className="eyebrow__num">12</span> Final destination
        </p>
        <h2 id="destination-title" className="h1">
          Your destination <span className="serif accent">is waiting.</span>
        </h2>
        <p className="lede">Discover a better way to travel, stay and experience the world.</p>
        <div className="destination__ctas">
          <a className="btn btn--primary btn--lg" href={SITE.app.home} rel="noopener">
            Open Roomsir <Icon name="arrow" size={18} />
          </a>
          {SITE.stores.appStore || SITE.stores.googlePlay ? (
            <a className="btn btn--glass btn--lg" href={(SITE.stores.appStore || SITE.stores.googlePlay)!} rel="noopener">
              Download the app
            </a>
          ) : null}
          <a className="btn btn--ghost btn--lg" href="#partners" onClick={(e) => goToSection('partners', e)}>
            Become a partner
          </a>
        </div>
      </div>
    </section>
  );
}

/** Chapter 13 — Contact. */
export function Contact() {
  return (
    <section id="contact" className="chapter contact" aria-labelledby="contact-title">
      <div className="contact__inner">
        <div className="contact__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">13</span> Contact
          </p>
          <h2 id="contact-title" className="h2">
            Say <span className="serif accent">hello.</span>
          </h2>
          <p className="lede">Questions about Roomsir, press or anything else — we’d love to hear from you.</p>
          <ul className="contact__ways">
            <li>
              <Icon name="sparkle" size={18} />
              <span>
                General: <a href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a>
              </span>
            </li>
            <li>
              <Icon name="hotel" size={18} />
              <span>
                Partnerships: <a href={`mailto:${SITE.contact.partnersEmail}`}>{SITE.contact.partnersEmail}</a>
              </span>
            </li>
            <li>
              <Icon name="phone" size={18} />
              <span>
                Help with a rental:{' '}
                <a href={SITE.app.home} rel="noopener">
                  sign in at app.roomsir.com
                </a>
              </span>
            </li>
          </ul>
        </div>
        <div className="contact__form glass">
          <InquiryForm variant="contact" />
        </div>
      </div>
    </section>
  );
}
