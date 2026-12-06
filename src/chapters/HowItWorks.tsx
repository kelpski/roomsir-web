import { useLayoutEffect, useRef } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

const STAGES: { title: string; text: string; icon: IconName }[] = [
  {
    title: 'Choose your destination',
    text: 'Tell Roomsir where you are staying — your city, hotel or accommodation — and see what can be delivered there.',
    icon: 'pin',
  },
  {
    title: 'Discover products',
    text: 'Browse categories and discover products available from local vendors near your accommodation.',
    icon: 'search',
  },
  {
    title: 'Select rental dates',
    text: 'Pick the days you need. You only pay for your chosen rental period plus any applicable fees, shown before you book.',
    icon: 'calendar',
  },
  {
    title: 'Book securely',
    text: 'Add items to your cart and check out inside the Roomsir app. Your booking is confirmed straight away.',
    icon: 'lock',
  },
  {
    title: 'Receive your items',
    text: 'A local vendor prepares your order and it travels across the city to your accommodation.',
    icon: 'truck',
  },
  {
    title: 'Enjoy and return',
    text: 'Use everything for as long as you booked. When you are done, items go back through the network — ready for the next guest.',
    icon: 'loop',
  },
];

const DAYS = Array.from({ length: 35 }, (_, i) => i - 2); // a 5-week grid; values < 1 are padding
const SELECTED = [12, 13, 14, 15];

/** Chapter 04 — six connected stages along one pinned, scroll-controlled sequence. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const route = el.querySelector<SVGPathElement>('#how-route')!;
    const pkg = el.querySelector<SVGGElement>('.scene-route__pkg')!;
    const loop = el.querySelector<SVGPathElement>('#how-loop')!;
    const loopPkgs = el.querySelectorAll<SVGGElement>('.scene-room__return');

    const place = (g: SVGGElement, path: SVGPathElement, p: number) => {
      const L = path.getTotalLength();
      const pt = path.getPointAtLength(Math.min(Math.max(p, 0), 1) * L);
      g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    };
    const setRoute = (p: number) => place(pkg, route, p);
    const setLoop = (p: number) => loopPkgs.forEach((g, i) => place(g, loop, (p + i * 0.33) % 1));
    setRoute(1);
    setLoop(0.15);

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        el.classList.add('how--cinematic');
        const stages = gsap.utils.toArray<HTMLElement>('.how__stage');
        const proxy = { route: 0, loop: 0 };
        setRoute(0);
        setLoop(0);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${window.innerHeight * 6.5}`,
            scrub: 0.7,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        const enter = (i: number, at: number) => {
          tl.fromTo(stages[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, at);
          tl.from(stages[i].querySelector('.how__text'), { y: 40, duration: 0.3 }, at);
          tl.from(stages[i].querySelector('.how__scene'), { y: 60, rotateX: 12, scale: 0.94, duration: 0.35 }, at);
          tl.to(`.how__step:nth-child(${i + 1})`, { '--on': 1, duration: 0.2 }, at);
          tl.to('.how__progress-fill', { scaleX: (i + 1) / STAGES.length, duration: 0.3 }, at);
        };
        const leave = (i: number, at: number) => {
          tl.to(stages[i], { autoAlpha: 0, duration: 0.2 }, at);
          tl.to(stages[i].querySelector('.how__scene'), { y: -40, scale: 0.97, duration: 0.25 }, at);
        };

        // Stage 1 — destination search + marker
        enter(0, 0);
        tl.from('.scene-search__typed', { clipPath: 'inset(0 100% 0 0)', duration: 0.3 }, 0.2)
          .from('.scene-search__result', { autoAlpha: 0, y: 10, stagger: 0.08, duration: 0.15 }, 0.45)
          .from('.scene-map__marker', { y: -60, autoAlpha: 0, duration: 0.25, ease: 'bounce.out' }, 0.6)
          .from('.scene-map__ripple', { scale: 0, autoAlpha: 0, duration: 0.3 }, 0.8);
        leave(0, 1.1);

        // Stage 2 — products emerge with depth
        enter(1, 1.2);
        tl.from('.scene-products__chip', { autoAlpha: 0, y: 10, stagger: 0.05, duration: 0.15 }, 1.35)
          .from('.scene-products__card', { autoAlpha: 0, z: -400, rotateY: (i) => (i % 2 ? -25 : 25), y: 40, stagger: 0.1, duration: 0.35 }, 1.45);
        leave(1, 2.3);

        // Stage 3 — calendar + price
        enter(2, 2.4);
        tl.from('.scene-cal__day.is-sel', { backgroundColor: 'rgba(88,232,255,0)', color: '#93a1bd', stagger: 0.08, duration: 0.1 }, 2.6)
          .from('.scene-cal__range', { scaleX: 0, transformOrigin: 'left center', duration: 0.35 }, 2.6)
          .from('.scene-cal__line', { autoAlpha: 0, x: -10, stagger: 0.1, duration: 0.15 }, 2.9)
          .from('.scene-cal__total-num', { textContent: 0, snap: { textContent: 1 }, duration: 0.3 }, 3.1);
        leave(2, 3.5);

        // Stage 4 — cart + checkout
        enter(3, 3.6);
        tl.from('.scene-cart__fly', { x: -160, y: -80, autoAlpha: 0, scale: 0.4, stagger: 0.1, duration: 0.3 }, 3.75)
          .from('.scene-cart__badge', { scale: 0, duration: 0.12 }, 4.05)
          .from('.scene-checkout', { autoAlpha: 0, x: 60, duration: 0.25 }, 4.1)
          .from('.scene-checkout__ok', { autoAlpha: 0, scale: 0.6, duration: 0.2 }, 4.45);
        leave(3, 4.75);

        // Stage 5 — delivery route through the city
        enter(4, 4.85);
        tl.fromTo('#how-route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35 }, 4.95)
          .fromTo(proxy, { route: 0 }, { route: 1, duration: 0.7, onUpdate: () => setRoute(proxy.route) }, 5.1)
          .to('.scene-route__hotel', { scale: 1.35, duration: 0.25, transformOrigin: '50% 50%' }, 5.7);
        leave(4, 6.0);

        // Stage 6 — the room, then the return loop
        enter(5, 6.1);
        tl.from('.scene-room__item', { autoAlpha: 0, y: -20, scale: 0.6, stagger: 0.08, duration: 0.2 }, 6.25)
          .fromTo('#how-loop', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 6.7)
          .fromTo(proxy, { loop: 0 }, { loop: 1, duration: 0.8, onUpdate: () => setLoop(proxy.loop) }, 6.8)
          .to({}, { duration: 0.2 });

        return () => {
          el.classList.remove('how--cinematic');
          setRoute(1);
          setLoop(0.15);
        };
      });

      mm.add(MQ.gentle, () => {
        gsap.utils.toArray<HTMLElement>('.how__stage').forEach((s) => {
          gsap.from(s, { autoAlpha: 0, y: 40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 85%' } });
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="how" ref={root} className="chapter how" aria-labelledby="how-title">
      <div className="how__inner">
        <header className="how__head">
          <p className="eyebrow">
            <span className="eyebrow__num">04</span> How Roomsir works
          </p>
          <h2 id="how-title" className="h2">
            From search to <span className="serif accent">your room.</span>
          </h2>
          <ol className="how__steps" aria-label="Rental steps">
            {STAGES.map((s, i) => (
              <li key={s.title} className="how__step">
                <span className="how__step-dot">{i + 1}</span>
                <span className="how__step-label">{s.title}</span>
              </li>
            ))}
          </ol>
          <div className="how__progress" aria-hidden="true">
            <div className="how__progress-fill" />
          </div>
        </header>

        <div className="how__stages">
          {/* Stage 1 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 01</span>
              <h3>{STAGES[0].title}</h3>
              <p>{STAGES[0].text}</p>
            </div>
            <div className="how__scene scene scene-dest" aria-hidden="true">
              <svg className="scene-map" viewBox="0 0 320 220">
                <g className="scene-map__grid">
                  {Array.from({ length: 9 }, (_, i) => (
                    <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40 + 30} y2={220} />
                  ))}
                  {Array.from({ length: 6 }, (_, i) => (
                    <line key={`h${i}`} x1={0} y1={i * 40 + 10} x2={320} y2={i * 40 - 10} />
                  ))}
                </g>
                <path className="scene-map__river" d="M0 160 C 80 130, 140 190, 320 120" />
                <circle className="scene-map__ripple" cx="196" cy="98" r="26" />
                <g className="scene-map__marker" transform="translate(184 62)">
                  <path d="M12 36s-12-11-12-21a12 12 0 0 1 24 0c0 10-12 21-12 21Z" />
                  <circle cx="12" cy="15" r="4.5" />
                </g>
              </svg>
              <div className="scene-search glass">
                <div className="scene-search__field">
                  <Icon name="search" size={16} />
                  <span className="scene-search__typed">Where are you staying?</span>
                </div>
                <ul>
                  <li className="scene-search__result">
                    <Icon name="hotel" size={14} /> City-centre hotel
                  </li>
                  <li className="scene-search__result">
                    <Icon name="door" size={14} /> Apartment near the old town
                  </li>
                  <li className="scene-search__result">
                    <Icon name="pin" size={14} /> Use my current location
                  </li>
                </ul>
              </div>
            </div>
          </article>

          {/* Stage 2 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 02</span>
              <h3>{STAGES[1].title}</h3>
              <p>{STAGES[1].text}</p>
            </div>
            <div className="how__scene scene scene-products" aria-hidden="true">
              <div className="scene-products__chips">
                {['All', 'Gaming', 'Cameras', 'Family', 'Fitness'].map((c, i) => (
                  <span key={c} className={`scene-products__chip ${i === 0 ? 'is-on' : ''}`}>
                    {c}
                  </span>
                ))}
              </div>
              <div className="scene-products__grid">
                {(
                  [
                    ['console', 'Gaming console', 'Gaming'],
                    ['camera', 'Mirrorless camera', 'Cameras'],
                    ['stroller', 'City stroller', 'Family'],
                    ['speaker', 'Bluetooth speaker', 'Entertainment'],
                  ] as [IconName, string, string][]
                ).map(([icon, name, cat]) => (
                  <div key={name} className="scene-products__card glass">
                    <span className="scene-products__img">
                      <Icon name={icon} size={34} />
                    </span>
                    <strong>{name}</strong>
                    <span className="muted">{cat} · nearby</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* Stage 3 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 03</span>
              <h3>{STAGES[2].title}</h3>
              <p>{STAGES[2].text}</p>
            </div>
            <div className="how__scene scene scene-cal" aria-hidden="true">
              <div className="scene-cal__card glass">
                <div className="scene-cal__head">
                  <Icon name="calendar" size={16} /> Rental dates
                </div>
                <div className="scene-cal__grid">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                    <span key={`d${i}`} className="scene-cal__dow">
                      {d}
                    </span>
                  ))}
                  {DAYS.map((d) => (
                    <span
                      key={d}
                      className={`scene-cal__day ${d < 1 || d > 30 ? 'is-pad' : ''} ${SELECTED.includes(d) ? 'is-sel' : ''}`}
                    >
                      {d >= 1 && d <= 30 ? d : ''}
                    </span>
                  ))}
                  <span className="scene-cal__range" />
                </div>
              </div>
              <div className="scene-cal__summary glass">
                <span className="scene-cal__tag">Example</span>
                <div className="scene-cal__line">
                  <span>4 days × €9</span>
                  <span>€36</span>
                </div>
                <div className="scene-cal__line">
                  <span>Delivery & collection fee</span>
                  <span>€5</span>
                </div>
                <div className="scene-cal__line scene-cal__total">
                  <span>Total for your dates</span>
                  <span>
                    €<span className="scene-cal__total-num">41</span>
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Stage 4 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 04</span>
              <h3>{STAGES[3].title}</h3>
              <p>{STAGES[3].text}</p>
            </div>
            <div className="how__scene scene scene-cart" aria-hidden="true">
              <div className="scene-cart__bag glass">
                <Icon name="cart" size={46} />
                <span className="scene-cart__badge">2</span>
                <span className="scene-cart__fly">
                  <Icon name="console" size={22} />
                </span>
                <span className="scene-cart__fly">
                  <Icon name="camera" size={22} />
                </span>
              </div>
              <div className="scene-checkout glass">
                <div className="scene-checkout__row">
                  <Icon name="lock" size={16} /> Secure checkout
                </div>
                <div className="scene-checkout__field" />
                <div className="scene-checkout__field scene-checkout__field--short" />
                <div className="scene-checkout__btn">Confirm booking</div>
                <div className="scene-checkout__ok">
                  <Icon name="check" size={18} /> Booking confirmed
                </div>
              </div>
            </div>
          </article>

          {/* Stage 5 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 05</span>
              <h3>{STAGES[4].title}</h3>
              <p>{STAGES[4].text}</p>
            </div>
            <div className="how__scene scene scene-route" aria-hidden="true">
              <svg viewBox="0 0 340 220">
                <g className="scene-route__blocks">
                  {[
                    [20, 20, 60, 40], [100, 10, 50, 60], [170, 30, 70, 40], [260, 14, 60, 50],
                    [30, 90, 50, 60], [110, 100, 70, 40], [210, 90, 40, 70], [270, 100, 50, 40],
                    [20, 170, 80, 36], [130, 160, 60, 46], [220, 176, 90, 30],
                  ].map(([x, y, w, h], i) => (
                    <rect key={i} x={x} y={y} width={w} height={h} rx={4} />
                  ))}
                </g>
                <path id="how-route" d="M40 70 C 90 84, 92 150, 150 150 S 230 80, 250 82 S 300 150, 300 160" pathLength={1} />
                <g className="scene-route__vendor" transform="translate(28 58)">
                  <circle r="16" cx="12" cy="12" />
                  <g transform="translate(0 0)">
                    <path d="M4 10v10h16V10M3 10l1.6-5.5h14.8L21 10" />
                  </g>
                </g>
                <g className="scene-route__hotel" transform="translate(300 160)">
                  <circle r="18" />
                  <path d="M-7 9V-7h10V9M3 -2h5v11M-10 9h20" />
                </g>
                <g className="scene-route__pkg">
                  <rect x="-9" y="-9" width="18" height="18" rx="3" />
                  <path d="M-9 -2h18M0 -9v18" />
                </g>
              </svg>
              <div className="scene-route__labels">
                <span>
                  <Icon name="vendor" size={14} /> Local vendor
                </span>
                <span>
                  <Icon name="hotel" size={14} /> Your accommodation
                </span>
              </div>
            </div>
          </article>

          {/* Stage 6 */}
          <article className="how__stage">
            <div className="how__text">
              <span className="how__num">Stage 06</span>
              <h3>{STAGES[5].title}</h3>
              <p>{STAGES[5].text}</p>
              <a className="btn btn--primary btn--sm how__cta" href={SITE.app.home} rel="noopener">
                Start renting <Icon name="arrow" size={16} />
              </a>
            </div>
            <div className="how__scene scene scene-room" aria-hidden="true">
              <svg viewBox="0 0 340 230">
                <path id="how-loop" d="M170 30 a 140 95 0 1 1 -0.1 0" pathLength={1} />
                <g className="scene-room__outline">
                  <path d="M80 170 L170 120 L260 170 L170 215 Z" />
                  <path d="M80 170 V95 L170 45 V120 M260 170 V95 L170 45" />
                  <path d="M110 165 L150 143 L190 163 L150 186 Z M110 165 v8 l40 22 v-9" />
                  <path d="M215 105 v28 l22 -12 v-28 Z" />
                </g>
                <g className="scene-room__item" transform="translate(205 140)">
                  <rect x="-12" y="-7" width="24" height="14" rx="5" />
                </g>
                <g className="scene-room__item" transform="translate(128 120)">
                  <rect x="-9" y="-6" width="18" height="13" rx="2" />
                  <circle r="4" cy="1" />
                </g>
                <g className="scene-room__item" transform="translate(232 175)">
                  <path d="M-12 0h24M-14 -5v10M14 -5v10" />
                </g>
                {[0, 1, 2].map((i) => (
                  <g key={i} className="scene-room__return">
                    <rect x="-6" y="-6" width="12" height="12" rx="2.5" />
                  </g>
                ))}
              </svg>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
