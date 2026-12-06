import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { goToSection } from '../components/Nav';
import { SITE } from '../config/site';
import { STAGES } from '../content/content';
import { deviceTier, prefersReducedMotion } from '../lib/motion';

const ROOM_PRODUCTS: { icon: IconName; label: string; slug: string }[] = [
  { icon: 'console', label: 'Gaming', slug: 'gaming' },
  { icon: 'camera', label: 'Cameras', slug: 'photography' },
  { icon: 'dumbbell', label: 'Fitness', slug: 'fitness' },
  { icon: 'laptop', label: 'Electronics', slug: 'electronics' },
  { icon: 'stroller', label: 'Baby & family', slug: 'baby-family' },
  { icon: 'adapter', label: 'Travel essentials', slug: 'travel-essentials' },
];

/** Split a headline into words for the staggered reveal. */
function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(' ').map((w, i) => (
        <span key={i}>
          <span className="w" style={{ ['--i' as string]: i }}>
            <span>{w}</span>
          </span>{' '}
        </span>
      ))}
    </>
  );
}

const STAGE_ICON: Record<string, IconName> = {
  arrival: 'suitcase',
  unpack: 'suitcase',
  city: 'pin',
  discover: 'search',
  marketplace: 'phone',
  booking: 'calendar',
  delivery: 'truck',
  room: 'hotel',
  experience: 'heart',
  ready: 'sparkle',
};

/**
 * Chapters 01–10 — "From Suitcase to Suite".
 * A tall section with a sticky stage: the 3D scene behind, editorial captions
 * in front. Progress = how far the section has scrolled, so every input
 * (wheel, touch, keys, scrollbar, scrubber, anchors) drives the same frame.
 */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [scene, setScene] = useState<'pending' | 'ready' | 'fallback'>('pending');

  // progress + active caption
  useEffect(() => {
    let raf = 0;
    let sceneApi: { setProgress(p: number): void } | null = null;
    const onScene = (e: Event) => {
      sceneApi = (e as CustomEvent).detail;
      measure();
    };
    const measure = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const len = el.offsetHeight - window.innerHeight;
      const p = len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0;
      sceneApi?.setProgress(p);
      let i = 0;
      for (let k = 1; k < STAGES.length; k++) if (p >= (STAGES[k - 1].at + STAGES[k].at) / 2) i = k;
      setActive(i);
      el.style.setProperty('--p', p.toFixed(4));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('roomsir:scene', onScene);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('roomsir:scene', onScene);
    };
  }, []);

  // lazy-load the 3D scene after first paint; run it only while on screen
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const boot = async () => {
      const mod = await import('../three/SuiteScene');
      if (disposed || !canvas.current) return;
      if (!mod.webglAvailable()) return setScene('fallback');
      try {
        const reduced = prefersReducedMotion();
        const wide = () => window.matchMedia('(min-width: 900px)').matches;
        const s = new mod.SuiteScene(canvas.current, {
          tier: deviceTier(),
          reducedMotion: reduced,
          portrait: () => !wide(),
          textSide: () => (wide() ? 0.36 : 0),
        });
        // Reduced motion: show each stage as a still composed frame.
        const api = reduced
          ? {
              setProgress(p: number) {
                let i = 0;
                for (let k = 1; k < STAGES.length; k++) if (p >= (STAGES[k - 1].at + STAGES[k].at) / 2) i = k;
                s.setProgress(STAGES[i].at);
              },
            }
          : s;
        window.dispatchEvent(new CustomEvent('roomsir:scene', { detail: api }));
        let io: IntersectionObserver | undefined;
        if (!reduced) {
          io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? s.start() : s.stop()));
          io.observe(root.current!);
        }
        const onVis = () => (document.hidden ? s.stop() : !reduced && s.start());
        document.addEventListener('visibilitychange', onVis);
        cleanup = () => {
          io?.disconnect();
          document.removeEventListener('visibilitychange', onVis);
          s.dispose();
        };
        setScene('ready');
      } catch {
        setScene('fallback');
      }
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(() => void boot(), { timeout: 500 });
    else window.setTimeout(() => void boot(), 100);
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  // keyboard users tabbing into a caption are taken to its stage
  const onFocus = (i: number) => () => {
    if (i !== active) goToSection(STAGES[i].id);
  };

  const cap = (i: number, children: ReactNode, extra = '') => (
    <div
      key={STAGES[i].id}
      className={`cap ${extra} ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}
      onFocusCapture={onFocus(i)}
    >
      {children}
    </div>
  );

  return (
    <section ref={root} id="journey" className={`journey journey--${scene} ${active === STAGES.length - 1 ? "is-dark" : ""}`} aria-label="From suitcase to suite: how Roomsir works">
      {STAGES.map((s) => (
        <span key={s.id} id={s.id} className="journey__anchor" style={{ top: `calc(${s.at} * (100% - 100svh))` }} />
      ))}
      <div className="journey__sticky">
        <div className="journey__backdrop" aria-hidden="true">
          <span className="journey__arch" />
          <span className="journey__arch journey__arch--sm" />
          <span className="journey__glyph">
            <Icon name={STAGE_ICON[STAGES[active].id]} size={88} />
          </span>
        </div>
        <canvas ref={canvas} className="journey__canvas" aria-hidden="true" />

        <div className="journey__captions">
          {cap(
            0,
            <>
              <p className="eyebrow">Hospitality rental marketplace</p>
              <h1 className="display">
                <Words>Travel lighter.</Words>
                <em>
                  <Words>Stay better.</Words>
                </em>
              </h1>
              <p className="lede">Everything you need for your stay, delivered directly to where you are.</p>
              <div className="cap__ctas">
                <a className="btn btn--primary" href="#unpack" onClick={(e) => goToSection('unpack', e)}>
                  Explore Roomsir <Icon name="arrowDown" size={18} />
                </a>
                <a className="btn btn--outline" href={SITE.app.home} rel="noopener">
                  Open the app <Icon name="external" size={16} />
                </a>
                <a className="btn btn--text" href="#city" onClick={(e) => goToSection('city', e)}>
                  Discover how it works
                </a>
              </div>
            </>,
            'cap--hero',
          )}
          {cap(
            1,
            <>
              <p className="eyebrow">The problem with packing</p>
              <h2 className="h2">
                <Words>Why bring everything,</Words>
                <em>
                  <Words>when everything can meet you there?</Words>
                </em>
              </h2>
              <p className="lede">Consoles, cameras, fitness gear, baby equipment and travel essentials don’t fit in one suitcase — and they don’t need to.</p>
            </>,
          )}
          {cap(
            2,
            <>
              <p className="eyebrow">
                <b>01</b> Destination
              </p>
              <h2 className="h2">
                <Words>Choose where</Words> <em><Words>you’re staying.</Words></em>
              </h2>
              <p className="lede">Tell Roomsir your city, hotel or accommodation and see what can be delivered there.</p>
            </>,
          )}
          {cap(
            3,
            <>
              <p className="eyebrow">
                <b>02</b> Discovery
              </p>
              <h2 className="h2">
                <Words>Discover what’s</Words> <em><Words>available nearby.</Words></em>
              </h2>
              <p className="lede">Browse categories and products offered by local vendors close to your accommodation.</p>
            </>,
          )}
          {cap(
            4,
            <>
              <p className="eyebrow">
                <b>03</b> Marketplace
              </p>
              <h2 className="h2">
                <Words>One app for</Words> <em><Words>your whole stay.</Words></em>
              </h2>
              <p className="lede">The Roomsir marketplace runs at app.roomsir.com — browse, compare and book from your phone or laptop.</p>
              <a className="link-arrow" href={SITE.app.home} rel="noopener">
                Open the marketplace <Icon name="arrow" size={14} />
              </a>
            </>,
          )}
          {cap(
            5,
            <>
              <p className="eyebrow">
                <b>04</b> Booking
              </p>
              <h2 className="h2">
                <Words>Pick your dates.</Words> <em><Words>Book securely.</Words></em>
              </h2>
              <p className="lede">You pay only for your chosen rental period plus any applicable fees, shown before you confirm. Checkout happens securely inside the app.</p>
              <p className="cap__note">Prices on the phone are an example.</p>
            </>,
          )}
          {cap(
            6,
            <>
              <p className="eyebrow">
                <b>05</b> Delivery
              </p>
              <h2 className="h2">
                <Words>From a local vendor</Words> <em><Words>to your door.</Words></em>
              </h2>
              <p className="lede">A vendor near you prepares your order and it travels across the city to your accommodation.</p>
            </>,
          )}
          {cap(
            7,
            <>
              <p className="eyebrow">
                <b>06</b> Your room, upgraded
              </p>
              <h2 className="h2">
                <Words>Everything your room</Words> <em><Words>is missing.</Words></em>
              </h2>
              <p className="lede">A standard room has a bed, a desk and a TV. Roomsir brings the rest — only for as long as you need it.</p>
              <ul className="cap__chips" aria-label="Browse categories">
                {ROOM_PRODUCTS.map((r) => (
                  <li key={r.slug}>
                    <a href={SITE.app.category(r.slug)} rel="noopener">
                      <Icon name={r.icon} size={16} /> {r.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>,
          )}
          {cap(
            8,
            <>
              <p className="eyebrow">
                <b>07</b> Enjoy & return
              </p>
              <h2 className="h2">
                <Words>Enjoy your stay.</Words> <em><Words>We’ll take it back.</Words></em>
              </h2>
              <p className="lede">Use everything for as long as you booked. When you’re done, items return through the network — ready for the next guest.</p>
            </>,
          )}
          {cap(
            9,
            <>
              <p className="eyebrow">Ready when you are</p>
              <h2 className="h2">
                <Words>Your stay,</Words> <em><Words>better equipped.</Words></em>
              </h2>
              <div className="cap__ctas">
                <a className="btn btn--mint btn--lg" href={SITE.app.home} rel="noopener">
                  Open Roomsir <Icon name="arrow" size={18} />
                </a>
                <a className="btn btn--outline-light" href={SITE.app.vendorSignup} rel="noopener">
                  Become a vendor
                </a>
              </div>
            </>,
            'cap--ready',
          )}
        </div>

        <ol className="journey__progress" aria-hidden="true">
          {STAGES.slice(1, -1).map((s, i) => (
            <li key={s.id} className={i + 1 <= active ? 'on' : ''}>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
