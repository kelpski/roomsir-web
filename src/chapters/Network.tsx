import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { gsap, MQ } from '../lib/motion';

type Group = 'travelers' | 'vendors' | 'hotels' | 'products';

interface NetNode {
  id: string;
  group: Group;
  icon: IconName;
  x: number;
  y: number;
  title: string;
  text: string;
}

// Abstract, illustrative positions — not real partners or locations.
const NODES: NetNode[] = [
  { id: 't1', group: 'travelers', icon: 'traveler', x: 16, y: 24, title: 'Traveler', text: 'Books what they need for the dates of their stay.' },
  { id: 't2', group: 'travelers', icon: 'traveler', x: 80, y: 80, title: 'Hotel guest', text: 'Rents a console for a rainy evening, delivered to the room.' },
  { id: 't3', group: 'travelers', icon: 'traveler', x: 30, y: 86, title: 'Family', text: 'Finds a stroller and travel cot waiting on arrival.' },
  { id: 'v1', group: 'vendors', icon: 'vendor', x: 82, y: 22, title: 'Local vendor', text: 'Lists rental products and reaches guests staying nearby.' },
  { id: 'v2', group: 'vendors', icon: 'vendor', x: 10, y: 60, title: 'Rental business', text: 'Receives orders, manages availability and tracks payouts in the app.' },
  { id: 'v3', group: 'vendors', icon: 'vendor', x: 62, y: 92, title: 'Specialist shop', text: 'Rents cameras and outdoor gear to a new audience.' },
  { id: 'h1', group: 'hotels', icon: 'hotel', x: 44, y: 14, title: 'Hotel', text: 'Extends its amenities without holding extra inventory.' },
  { id: 'h2', group: 'hotels', icon: 'hotel', x: 90, y: 50, title: 'Apartment host', text: 'Gives guests access to more of what they need.' },
  { id: 'h3', group: 'hotels', icon: 'hotel', x: 22, y: 42, title: 'Boutique stay', text: 'Offers a better stay through a partner network.' },
  { id: 'p1', group: 'products', icon: 'camera', x: 64, y: 30, title: 'Available product', text: 'A camera, listed by a local vendor, near your stay.' },
  { id: 'p2', group: 'products', icon: 'console', x: 38, y: 66, title: 'Available product', text: 'A gaming console, ready for delivery.' },
  { id: 'p3', group: 'products', icon: 'dumbbell', x: 72, y: 62, title: 'Available product', text: 'Fitness gear for the length of your trip.' },
];

const LINKS: [string, string][] = [
  ['t1', 'h3'], ['h3', 'v2'], ['v1', 'p1'], ['p1', 'h1'], ['h2', 'p3'], ['p3', 't2'], ['p2', 't3'], ['v3', 't2'], ['v2', 'p2'], ['h1', 't1'], ['v1', 'h2'], ['p2', 'v3'],
];

const PARTICIPANTS: { group: Exclude<Group, 'products'>; icon: IconName; title: string; text: string }[] = [
  { group: 'travelers', icon: 'traveler', title: 'Travelers', text: 'Access the products they need during their stay.' },
  { group: 'vendors', icon: 'vendor', title: 'Vendors', text: 'Reach new customers and generate rental revenue.' },
  { group: 'hotels', icon: 'hotel', title: 'Hotels', text: 'Provide a better guest experience.' },
];

const byId = (id: string) => NODES.find((n) => n.id === id)!;

/** Chapter 03 — the Roomsir network. */
export function Network() {
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<Group | null>(null);
  const [selected, setSelected] = useState<NetNode | null>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(MQ.cinematic, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=220%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            onUpdate: (st) => {
              const p = st.progress;
              setFocus(p < 0.38 ? null : p < 0.58 ? 'travelers' : p < 0.78 ? 'vendors' : 'hotels');
            },
            onLeave: () => setFocus(null),
            onLeaveBack: () => setFocus(null),
          },
        });
        tl.fromTo('.network__plane', { '--tilt': '68deg', scale: 0.7, z: -300 }, { '--tilt': '48deg', scale: 1, z: 0, duration: 1 })
          .from('.network__node', { autoAlpha: 0, scale: 0, stagger: 0.04, duration: 0.3 }, 0.1)
          .fromTo('.network__link', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.05, duration: 0.5 }, 0.4)
          .fromTo('.network__spoke', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.03, duration: 0.4 }, 0.6)
          .from('.network__hub', { autoAlpha: 0, scale: 0.4, duration: 0.4 }, 0.6)
          .from('.network__card', { autoAlpha: 0, x: -30, stagger: 0.4, duration: 0.3 }, 1.2)
          .to('.network__plane', { '--tilt': '34deg', rotateZ: -8, scale: 1.08, duration: 2.2 }, 1.1);
      });
      mm.add(MQ.gentle, () => {
        gsap.from('.network__node', {
          autoAlpha: 0,
          scale: 0,
          stagger: 0.04,
          duration: 0.5,
          scrollTrigger: { trigger: '.network__plane', start: 'top 80%' },
        });
        gsap.fromTo(
          '.network__link, .network__spoke',
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.2, stagger: 0.03, scrollTrigger: { trigger: '.network__plane', start: 'top 75%' } },
        );
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const shown = selected;

  return (
    <section id="network" ref={root} className="chapter network" aria-labelledby="network-title">
      <div className="network__inner">
        <div className="network__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">03</span> The Roomsir network
          </p>
          <h2 id="network-title" className="h2">
            One network, <span className="serif accent">connecting every stay.</span>
          </h2>
          <p className="lede">
            Roomsir connects local businesses that rent great products with the travelers and hotels that need them.
          </p>
          <ul className="network__cards">
            {PARTICIPANTS.map((p) => (
              <li
                key={p.group}
                className={`network__card glass ${focus === p.group ? 'is-active' : ''}`}
                onMouseEnter={() => setFocus(p.group)}
                onMouseLeave={() => setFocus(null)}
              >
                <span className={`network__card-icon network__card-icon--${p.group}`}>
                  <Icon name={p.icon} />
                </span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="network__viz">
          <div className="network__scene">
            <div className="network__plane" data-focus={focus ?? ''}>
              <svg className="network__lines" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <radialGradient id="net-floor" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#58e8ff" stopOpacity=".16" />
                    <stop offset="1" stopColor="#58e8ff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="50" fill="url(#net-floor)" />
                {[14, 28, 42].map((r) => (
                  <circle key={r} cx="50" cy="50" r={r} className="network__ring" />
                ))}
                {NODES.map((n) => (
                  <line
                    key={`s-${n.id}`}
                    className={`network__spoke network__spoke--${n.group}`}
                    x1={50}
                    y1={50}
                    x2={n.x}
                    y2={n.y}
                    pathLength={1}
                  />
                ))}
                {LINKS.map(([a, b]) => {
                  const A = byId(a);
                  const B = byId(b);
                  const mx = (A.x + B.x) / 2 + (A.y - B.y) * 0.15;
                  const my = (A.y + B.y) / 2 + (B.x - A.x) * 0.15;
                  return (
                    <path
                      key={a + b}
                      className={`network__link ${(a + b).includes('v') ? 'network__link--amber' : ''}`}
                      d={`M${A.x} ${A.y} Q${mx} ${my} ${B.x} ${B.y}`}
                      pathLength={1}
                    />
                  );
                })}
              </svg>
              <div className="network__hub" style={{ left: '50%', top: '50%' }}>
                <span className="network__billboard">
                  <span className="network__hub-core">R</span>
                </span>
              </div>
              {NODES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`network__node network__node--${n.group} ${selected?.id === n.id ? 'is-selected' : ''}`}
                  style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  aria-label={`${n.title}: ${n.text}`}
                  aria-pressed={selected?.id === n.id}
                  onMouseEnter={() => setSelected(n)}
                  onFocus={() => setSelected(n)}
                  onClick={() => setSelected((s) => (s?.id === n.id ? null : n))}
                >
                  <span className="network__billboard">
                    <Icon name={n.icon} size={18} />
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="network__info glass" aria-live="polite">
            {shown ? (
              <>
                <span className={`network__info-tag network__info-tag--${shown.group}`}>{shown.group}</span>
                <strong>{shown.title}</strong>
                <span>{shown.text}</span>
              </>
            ) : (
              <span className="muted">Hover or tap a point in the network to explore it.</span>
            )}
          </div>
          <p className="network__note">Illustrative visualization — not actual partner locations.</p>
        </div>
      </div>
    </section>
  );
}
