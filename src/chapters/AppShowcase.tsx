import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

const FEATURES: { key: string; icon: IconName; title: string; text: string }[] = [
  { key: 'search', icon: 'pin', title: 'Destination search', text: 'Find what’s available where you’re staying.' },
  { key: 'discover', icon: 'search', title: 'Product discovery', text: 'Browse categories from local vendors.' },
  { key: 'dates', icon: 'calendar', title: 'Rental dates', text: 'Choose your period; see the price before you book.' },
  { key: 'cart', icon: 'cart', title: 'Shopping cart', text: 'Collect everything for your stay in one order.' },
  { key: 'checkout', icon: 'lock', title: 'Checkout', text: 'Pay securely inside the app.' },
  { key: 'track', icon: 'truck', title: 'Delivery tracking', text: 'Follow your order to your accommodation.' },
  { key: 'rentals', icon: 'loop', title: 'Rental management', text: 'See active rentals and returns.' },
  { key: 'vendor', icon: 'vendor', title: 'Integrated vendor tools', text: 'Listings, orders and payouts for vendors.' },
];

function Screen({ k }: { k: string }) {
  switch (k) {
    case 'search':
      return (
        <>
          <div className="ui-search">
            <Icon name="search" size={12} /> Where are you staying?
          </div>
          <div className="ui-map">
            <span className="ui-pin" />
          </div>
          <div className="ui-row" />
          <div className="ui-row ui-row--short" />
        </>
      );
    case 'discover':
      return (
        <div className="ui-grid">
          {(['console', 'camera', 'stroller', 'speaker'] as IconName[]).map((i) => (
            <span key={i} className="ui-tile">
              <Icon name={i} size={20} />
            </span>
          ))}
        </div>
      );
    case 'dates':
      return (
        <div className="ui-cal">
          {Array.from({ length: 28 }, (_, i) => (
            <span key={i} className={i >= 10 && i <= 13 ? 'on' : ''} />
          ))}
        </div>
      );
    case 'cart':
      return (
        <>
          {(['console', 'camera'] as IconName[]).map((i) => (
            <div key={i} className="ui-line">
              <Icon name={i} size={16} />
              <span className="ui-row" />
            </div>
          ))}
          <div className="ui-btn">Checkout</div>
        </>
      );
    case 'checkout':
      return (
        <>
          <div className="ui-secure">
            <Icon name="lock" size={14} /> Secure payment
          </div>
          <div className="ui-row" />
          <div className="ui-row ui-row--short" />
          <div className="ui-btn ui-btn--ok">
            <Icon name="check" size={14} /> Confirmed
          </div>
        </>
      );
    case 'track':
      return (
        <div className="ui-track">
          {['Order confirmed', 'Preparing', 'On the way', 'Delivered'].map((s, i) => (
            <span key={s} className={i < 3 ? 'done' : ''}>
              {s}
            </span>
          ))}
        </div>
      );
    case 'rentals':
      return (
        <>
          {(['console', 'camera', 'dumbbell'] as IconName[]).map((i, n) => (
            <div key={i} className="ui-line">
              <Icon name={i} size={16} />
              <span className="ui-row" />
              <span className={`ui-chip ${n === 2 ? 'amber' : ''}`}>{n === 2 ? 'Return' : 'Active'}</span>
            </div>
          ))}
        </>
      );
    default:
      return (
        <div className="ui-vendor">
          <div className="ui-bars">
            {[40, 65, 50, 80, 70, 95].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="ui-row" />
          <div className="ui-row ui-row--short" />
        </div>
      );
  }
}

/** Chapter 09 — Experience the app (conceptual interface previews). */
export function AppShowcase() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=300%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            onUpdate: (st) => setActive(Math.min(FEATURES.length - 1, Math.floor(Math.max(0, st.progress - 0.08) / 0.115))),
          },
        });
        tl.from('.device--desktop', { z: -400, rotateY: 25, rotateX: 10, autoAlpha: 0, duration: 1 })
          .from('.device--phone', { z: -300, x: 120, rotateY: -30, autoAlpha: 0, duration: 1 }, 0.2)
          .to('.devices', { rotateY: -8, duration: 6 }, 1)
          .to({}, { duration: 1 });
      });
      mm.add(MQ.gentle, () => {
        gsap.from('.device', {
          autoAlpha: 0,
          y: 60,
          stagger: 0.15,
          duration: 0.9,
          scrollTrigger: { trigger: '.devices', start: 'top 85%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const k = FEATURES[active].key;

  return (
    <section id="app" ref={root} className="chapter appshow" aria-labelledby="app-title">
      <div className="appshow__inner">
        <div className="appshow__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">09</span> Experience the app
          </p>
          <h2 id="app-title" className="h2">
            Your stay, <span className="serif accent">in your pocket.</span>
          </h2>
          <ol className="appshow__features">
            {FEATURES.map((f, i) => (
              <li key={f.key}>
                <button
                  type="button"
                  className={i === active ? 'is-active' : ''}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                >
                  <Icon name={f.icon} size={18} />
                  <span>
                    <strong>{f.title}</strong>
                    <small>{f.text}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="appshow__ctas">
            <a className="btn btn--primary" href={SITE.app.home} rel="noopener">
              Open Roomsir <Icon name="arrow" size={18} />
            </a>
            <div className="stores" aria-label="Native apps">
              {SITE.stores.appStore ? (
                <a className="store" href={SITE.stores.appStore} rel="noopener">
                  App Store
                </a>
              ) : (
                <span className="store store--soon">App Store · coming soon</span>
              )}
              {SITE.stores.googlePlay ? (
                <a className="store" href={SITE.stores.googlePlay} rel="noopener">
                  Google Play
                </a>
              ) : (
                <span className="store store--soon">Google Play · coming soon</span>
              )}
            </div>
            <p className="appshow__mobile-note">On your phone? Roomsir runs in your mobile browser — no download needed.</p>
          </div>
        </div>

        <div className="appshow__stage" aria-hidden="true">
          <div className="devices">
            <div className="device device--desktop">
              <div className="device__bar">
                <span />
                <span />
                <span />
                <em>app.roomsir.com</em>
              </div>
              <div className="device__screen device__screen--wide">
                <aside className="ui-side">
                  {FEATURES.map((f, i) => (
                    <span key={f.key} className={i === active ? 'on' : ''}>
                      <Icon name={f.icon} size={12} />
                    </span>
                  ))}
                </aside>
                <div className="ui-main" key={k}>
                  <div className="ui-title">{FEATURES[active].title}</div>
                  <Screen k={k} />
                </div>
              </div>
            </div>
            <div className="device device--phone">
              <div className="device__notch" />
              <div className="device__screen" key={k}>
                <div className="ui-title">{FEATURES[active].title}</div>
                <Screen k={k} />
              </div>
            </div>
          </div>
          <p className="appshow__label">Conceptual interface preview — not actual app screenshots.</p>
        </div>
      </div>
    </section>
  );
}
