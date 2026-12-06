import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { SITE } from '../config/site';
import { gsap, MQ } from '../lib/motion';

/** Isometric projection for the 800×520 room drawing. u → right wall, v → left wall, h → up. */
const iso = (u: number, v: number, h = 0): [number, number] => [400 + u - v, 170 + (u + v) * 0.47 - h];
const pts = (...p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function Box({ u, v, du, dv, h, className }: { u: number; v: number; du: number; dv: number; h: number; className?: string }) {
  const top = pts(iso(u, v, h), iso(u + du, v, h), iso(u + du, v + dv, h), iso(u, v + dv, h));
  const right = pts(iso(u + du, v, h), iso(u + du, v + dv, h), iso(u + du, v + dv, 0), iso(u + du, v, 0));
  const left = pts(iso(u, v + dv, h), iso(u + du, v + dv, h), iso(u + du, v + dv, 0), iso(u, v + dv, 0));
  return (
    <g className={className}>
      <polygon className="room__face room__face--r" points={right} />
      <polygon className="room__face room__face--l" points={left} />
      <polygon className="room__face room__face--t" points={top} />
    </g>
  );
}

interface Product {
  icon: IconName;
  name: string;
  category: string;
  slug: string;
  text: string;
  at: [number, number, number]; // iso u, v, h
}

const PRODUCTS: Product[] = [
  { icon: 'console', name: 'Gaming console', category: 'Gaming & entertainment', slug: 'gaming', text: 'Beside the TV, ready for a night in — no need to pack your own.', at: [16, 120, 44] },
  { icon: 'dumbbell', name: 'Fitness equipment', category: 'Sports & fitness', slug: 'fitness', text: 'By the window, so your routine travels with you without the weight.', at: [90, 50, 8] },
  { icon: 'camera', name: 'Camera', category: 'Photography & cameras', slug: 'photography', text: 'On the desk, charged and ready to capture tomorrow’s day out.', at: [24, 240, 62] },
  { icon: 'stroller', name: 'Baby stroller', category: 'Baby & family', slug: 'baby-family', text: 'Waiting by the entrance when the family arrives.', at: [40, 305, 10] },
  { icon: 'speaker', name: 'Entertainment', category: 'Gaming & entertainment', slug: 'gaming', text: 'A speaker in the living area turns the room into the evening’s venue.', at: [290, 250, 50] },
  { icon: 'adapter', name: 'Travel essentials', category: 'Travel essentials', slug: 'travel-essentials', text: 'Adapters and the small things you forgot, right where you need them.', at: [250, 175, 34] },
];

const pct = ([u, v, h]: [number, number, number]) => {
  const [x, y] = iso(u, v, h);
  return { left: `${(x / 800) * 100}%`, top: `${(y / 520) * 100}%` };
};

/** Chapter 05 — Your room, upgraded. */
export function Room() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(PRODUCTS.length - 1);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        setActive(-1);
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=320%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            onUpdate: (st) => {
              const i = Math.floor((st.progress - 0.14) / 0.13);
              setActive(Math.min(PRODUCTS.length - 1, Math.max(-1, i)));
            },
          },
        });
        tl.from('.room__art', { rotateX: 25, rotateZ: -4, scale: 0.85, autoAlpha: 0, duration: 0.6 })
          .from('.room__title, .room__lede', { autoAlpha: 0, y: 30, stagger: 0.1, duration: 0.4 }, 0.1);
        PRODUCTS.forEach((_, i) => {
          const at = 0.7 + i * 0.65;
          tl.fromTo(`[data-beam="${i}"]`, { scaleY: 0, autoAlpha: 0 }, { scaleY: 1, autoAlpha: 1, duration: 0.2 }, at)
            .from(`[data-spot="${i}"]`, { scale: 0, autoAlpha: 0, duration: 0.25, ease: 'back.out(2)' }, at + 0.15)
            .to(`[data-beam="${i}"]`, { autoAlpha: 0, duration: 0.25 }, at + 0.35);
        });
        tl.from('.room__cta', { autoAlpha: 0, y: 20, duration: 0.3 }, '-=0.2').to({}, { duration: 0.4 });
        return () => setActive(PRODUCTS.length - 1);
      });
      mm.add(MQ.gentle, () => {
        gsap.from('.room__spot', {
          scale: 0,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 0.5,
          ease: 'back.out(2)',
          scrollTrigger: { trigger: '.room__art', start: 'top 75%' },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const current = active >= 0 ? PRODUCTS[active] : null;

  return (
    <section id="room" ref={root} className="chapter room" aria-labelledby="room-title">
      <div className="room__inner">
        <div className="room__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">05</span> Your room, upgraded
          </p>
          <h2 id="room-title" className="h2 room__title">
            Everything your room <span className="serif accent">is missing.</span>
          </h2>
          <p className="lede room__lede">
            A standard room has a bed, a desk and a TV. Roomsir brings the rest — only for as long as you need it.
          </p>

          <div className="room__panel glass" aria-live="polite">
            {current ? (
              <>
                <span className="room__panel-cat">
                  <Icon name={current.icon} size={16} /> {current.category}
                </span>
                <strong>{current.name}</strong>
                <p>{current.text}</p>
                <a href={SITE.app.category(current.slug)} rel="noopener" className="link-arrow">
                  Browse {current.category.toLowerCase()} <Icon name="arrow" size={14} />
                </a>
              </>
            ) : (
              <p className="muted">Keep scrolling — your room is about to fill up.</p>
            )}
          </div>

          <div className="room__cta">
            <a className="btn btn--primary" href={SITE.app.home} rel="noopener">
              Upgrade your room <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>

        <div className="room__art">
          <svg className="room__svg" viewBox="0 0 800 520" role="img" aria-label="Illustration of a hotel room with rented products placed around it">
            <defs>
              <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0d1630" />
                <stop offset="1" stopColor="#0a1124" />
              </linearGradient>
              <linearGradient id="room-window" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffb547" stopOpacity=".55" />
                <stop offset="1" stopColor="#58e8ff" stopOpacity=".15" />
              </linearGradient>
            </defs>
            {/* walls & floor */}
            <polygon className="room__wall" points={pts(iso(0, 340), iso(0, 0), iso(0, 0, 175), iso(0, 340, 175))} />
            <polygon className="room__wall room__wall--r" points={pts(iso(0, 0), iso(340, 0), iso(340, 0, 175), iso(0, 0, 175))} />
            <polygon className="room__floor" points={pts(iso(0, 0), iso(340, 0), iso(340, 340), iso(0, 340))} />
            {/* floor grid */}
            {[68, 136, 204, 272].map((k) => (
              <g key={k} className="room__grid">
                <line x1={iso(k, 0)[0]} y1={iso(k, 0)[1]} x2={iso(k, 340)[0]} y2={iso(k, 340)[1]} />
                <line x1={iso(0, k)[0]} y1={iso(0, k)[1]} x2={iso(340, k)[0]} y2={iso(340, k)[1]} />
              </g>
            ))}
            {/* window (right wall) with warm city light */}
            <polygon className="room__window" points={pts(iso(40, 0, 60), iso(150, 0, 60), iso(150, 0, 150), iso(40, 0, 150))} />
            <line className="room__mullion" x1={iso(95, 0, 60)[0]} y1={iso(95, 0, 60)[1]} x2={iso(95, 0, 150)[0]} y2={iso(95, 0, 150)[1]} />
            {/* TV (left wall) */}
            <polygon className="room__tv" points={pts(iso(0, 70, 75), iso(0, 180, 75), iso(0, 180, 135), iso(0, 70, 135))} />
            {/* door (left wall, near entrance) */}
            <polygon className="room__door" points={pts(iso(0, 285, 0), iso(0, 335, 0), iso(0, 335, 120), iso(0, 285, 120))} />
            {/* lamp glow */}
            <ellipse className="room__glow" cx={iso(160, 20, 120)[0]} cy={iso(160, 20, 120)[1]} rx="80" ry="40" />
            {/* furniture */}
            <Box u={0} v={60} du={34} dv={130} h={30} className="room__furn" />
            <Box u={170} v={0} du={140} dv={12} h={85} className="room__furn room__furn--head" />
            <Box u={170} v={12} du={140} dv={150} h={36} className="room__furn room__furn--bed" />
            <Box u={200} v={40} du={80} dv={30} h={46} className="room__furn room__furn--pillow" />
            <Box u={0} v={200} du={55} dv={85} h={58} className="room__furn" />
            <Box u={250} v={230} du={80} dv={90} h={30} className="room__furn room__furn--sofa" />
            <Box u={310} v={230} du={20} dv={90} h={58} className="room__furn room__furn--sofa" />
            <Box u={230} v={175} du={50} dv={30} h={24} className="room__furn" />
          </svg>

          {PRODUCTS.map((p, i) => (
            <span key={`beam-${i}`} data-beam={i} className="room__beam" style={pct([p.at[0], p.at[1], p.at[2] + 0])} aria-hidden="true" />
          ))}
          {PRODUCTS.map((p, i) => (
            <span key={`spot-${i}`} data-spot={i} className={`room__spot ${i === active ? 'is-active' : ''}`} style={pct(p.at)}>
              <a
                className="room__spot-btn"
                href={SITE.app.category(p.slug)}
                rel="noopener"
                aria-label={`${p.name} — browse ${p.category}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <Icon name={p.icon} size={20} />
              </a>
              <span className="room__spot-label" aria-hidden="true">
                {p.name}
              </span>
            </span>
          ))}
        </div>
      </div>

      <ul className="room__list">
        {PRODUCTS.map((p) => (
          <li key={p.name}>
            <a href={SITE.app.category(p.slug)} rel="noopener" className="glass">
              <Icon name={p.icon} size={22} />
              <span>
                <strong>{p.name}</strong>
                <small>{p.category}</small>
                <em>{p.text}</em>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
