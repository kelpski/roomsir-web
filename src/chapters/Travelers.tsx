import { useLayoutEffect, useRef } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

const BENEFITS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'feather', title: 'Pack less', text: 'Arrive with a carry-on, not a checklist.' },
  { icon: 'heart', title: 'Travel more comfortably', text: 'Lighter bags, easier transfers, calmer arrivals.' },
  { icon: 'coins', title: 'Avoid unnecessary purchases', text: 'Don’t buy something you’ll use for three days.' },
  { icon: 'search', title: 'Only when you need it', text: 'Access products for the days you actually use them.' },
  { icon: 'calendar', title: 'Flexible rental periods', text: 'Rent for a single day or for your whole stay.' },
  { icon: 'hotel', title: 'Delivered to your stay', text: 'Straight to supported accommodations.' },
  { icon: 'sparkle', title: 'Discover something new', text: 'Try the camera, the console, the bike — on holiday.' },
];

const POSTCARDS = [
  { cls: 'dusk', title: 'Arrive with a carry-on', icon: 'suitcase' as IconName },
  { cls: 'night', title: 'Game night, in the room', icon: 'console' as IconName },
  { cls: 'dawn', title: 'A morning ride abroad', icon: 'dumbbell' as IconName },
];

/** Chapter 07 — For travelers. */
export function Travelers() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(`${MQ.cinematic}, ${MQ.gentle}`, () => {
        gsap.from('.travelers__benefit', {
          autoAlpha: 0,
          y: 30,
          stagger: 0.08,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.travelers__benefits', start: 'top 80%' },
        });
        gsap.utils.toArray<HTMLElement>('.postcard').forEach((p, i) => {
          gsap.fromTo(
            p,
            { y: 80 + i * 60, rotate: (i - 1) * 6 },
            {
              y: -40 - i * 30,
              rotate: (i - 1) * -3,
              ease: 'none',
              scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="travelers" ref={root} className="chapter travelers" aria-labelledby="travelers-title">
      <div className="travelers__inner">
        <div className="travelers__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">07</span> For travelers
          </p>
          <h2 id="travelers-title" className="h2">
            More experiences. <span className="serif accent">Less baggage.</span>
          </h2>
          <p className="lede">
            Roomsir gives you access to the things that make a trip better — without carrying them there and back.
          </p>
          <ul className="travelers__benefits">
            {BENEFITS.map((b) => (
              <li key={b.title} className="travelers__benefit">
                <span className="travelers__icon">
                  <Icon name={b.icon} size={20} />
                </span>
                <div>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <a className="btn btn--primary" href={SITE.app.home} rel="noopener">
            Find what you need for your trip <Icon name="arrow" size={18} />
          </a>
        </div>

        <div className="travelers__art" aria-hidden="true">
          {POSTCARDS.map((p) => (
            <figure key={p.cls} className={`postcard postcard--${p.cls}`}>
              <div className="postcard__scene">
                <span className="postcard__sun" />
                <span className="postcard__hills" />
                <span className="postcard__glyph">
                  <Icon name={p.icon} size={40} />
                </span>
              </div>
              <figcaption>{p.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
