import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { InquiryForm } from '../components/InquiryForm';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

const HOTEL: { icon: IconName; text: string }[] = [
  { icon: 'heart', text: 'Improve the guest experience' },
  { icon: 'sparkle', text: 'Expand the amenities available to guests' },
  { icon: 'package', text: 'Offer convenient access to additional products' },
  { icon: 'essentials', text: 'Reduce the need to maintain unnecessary inventory' },
  { icon: 'loop', text: 'Create new partnership opportunities' },
];

const VENDOR: { icon: IconName; text: string }[] = [
  { icon: 'traveler', text: 'Reach travelers and hotel guests' },
  { icon: 'coins', text: 'Generate additional rental revenue' },
  { icon: 'calendar', text: 'Manage products and availability' },
  { icon: 'truck', text: 'Receive and fulfil rental orders' },
  { icon: 'chart', text: 'Manage earnings and payouts' },
  { icon: 'arrow', text: 'Expand into new customer segments' },
];

/** Chapter 08 — the path branches into hotels and vendors, still one network. */
export function Partners() {
  const root = useRef<HTMLElement>(null);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    const check = () => {
      if (location.hash === '#partner-inquiry') setFormOpen(true);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(`${MQ.cinematic}, ${MQ.gentle}`, () => {
        gsap.fromTo(
          '.partners__branch path',
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: '.partners__branch', start: 'top 85%', end: 'bottom 40%', scrub: true },
          },
        );
        gsap.from('.partners__col', {
          autoAlpha: 0,
          y: 50,
          stagger: 0.15,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.partners__cols', start: 'top 80%' },
        });
        gsap.from('.partners__list li', {
          autoAlpha: 0,
          x: -14,
          stagger: 0.05,
          duration: 0.5,
          scrollTrigger: { trigger: '.partners__cols', start: 'top 70%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="partners" ref={root} className="chapter partners" aria-labelledby="partners-title">
      <div className="partners__head">
        <p className="eyebrow">
          <span className="eyebrow__num">08</span> For hotels and vendors
        </p>
        <h2 id="partners-title" className="h2">
          Two branches. <span className="serif accent">One network.</span>
        </h2>
      </div>

      <svg className="partners__branch" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="cyan" d="M500 0 V40 C 500 100, 250 80, 250 160" pathLength={1} />
        <path className="amber" d="M500 0 V40 C 500 100, 750 80, 750 160" pathLength={1} />
        <path className="faint" d="M250 150 C 400 120, 600 120, 750 150" pathLength={1} />
      </svg>

      <div className="partners__cols">
        <article className="partners__col partners__col--hotel glass" aria-labelledby="hotels-title">
          <span className="partners__badge">
            <Icon name="hotel" /> Hotels & accommodation providers
          </span>
          <h3 id="hotels-title">Give every guest more, without stocking more.</h3>
          <ul className="partners__list">
            {HOTEL.map((b) => (
              <li key={b.text}>
                <Icon name={b.icon} size={18} /> {b.text}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn--primary"
            aria-expanded={formOpen}
            aria-controls="partner-inquiry"
            onClick={() => setFormOpen((o) => !o)}
          >
            {formOpen ? 'Hide inquiry form' : 'Start a partnership inquiry'}
            <Icon name={formOpen ? 'close' : 'plus'} size={16} />
          </button>
        </article>

        <article className="partners__col partners__col--vendor glass" aria-labelledby="vendors-title">
          <span className="partners__badge partners__badge--amber">
            <Icon name="vendor" /> Local vendors & rental businesses
          </span>
          <h3 id="vendors-title">Rent to the people staying around you.</h3>
          <ul className="partners__list">
            {VENDOR.map((b) => (
              <li key={b.text}>
                <Icon name={b.icon} size={18} /> {b.text}
              </li>
            ))}
          </ul>
          <a className="btn btn--amber" href={SITE.app.vendorSignup} rel="noopener">
            Become a vendor <Icon name="external" size={16} />
          </a>
          <p className="partners__note">Vendor registration and your vendor dashboard live inside the Roomsir app.</p>
        </article>
      </div>

      <div id="partner-inquiry" className={`partners__form ${formOpen ? 'is-open' : ''}`} hidden={!formOpen}>
        <div className="partners__form-inner glass">
          <h3>Hotel partnership inquiry</h3>
          <p className="muted">Tell us a little about your property and we’ll be in touch.</p>
          <InquiryForm variant="partner" />
        </div>
      </div>
    </section>
  );
}
