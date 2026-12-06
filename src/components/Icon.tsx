import type { SVGProps } from 'react';

/**
 * Fine-line product and UI glyphs drawn for Roomsir (24×24 grid, 1.5 stroke).
 * They inherit `currentColor`, so the glow comes from CSS.
 */
const PATHS = {
  console: (
    <>
      <path d="M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.7 3.4a2.2 2.2 0 0 1-3.8 1L15 16H9l-1.9 1.8a2.2 2.2 0 0 1-3.8-1l-.7-3.4A4.5 4.5 0 0 1 7 8Z" />
      <path d="M7.5 11v3M6 12.5h3" />
      <circle cx="15.5" cy="11.5" r=".6" fill="currentColor" />
      <circle cx="17" cy="13.2" r=".6" fill="currentColor" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3.5" y="14" width="4" height="6" rx="1.6" />
      <rect x="16.5" y="14" width="4" height="6" rx="1.6" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.4" />
      <path d="M18 11h.01" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M8 12h8" />
      <rect x="4.5" y="7.5" width="3.5" height="9" rx="1" />
      <rect x="16" y="7.5" width="3.5" height="9" rx="1" />
      <path d="M2.5 10v4M21.5 10v4" />
    </>
  ),
  stroller: (
    <>
      <path d="M4 5h2l2.2 9h9.3a3 3 0 0 0 2.5-4.6L17 5h-5v5" />
      <path d="M8.2 14 7 17" />
      <circle cx="8" cy="19" r="1.6" />
      <circle cx="17" cy="19" r="1.6" />
    </>
  ),
  adapter: (
    <>
      <rect x="6" y="8" width="12" height="11" rx="2.5" />
      <path d="M9.5 8V4.5M14.5 8V4.5M12 19v2.5" />
      <path d="M10 13h4" />
    </>
  ),
  essentials: (
    <>
      <rect x="4" y="7" width="16" height="12" rx="2" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
      <path d="M12 10.5v5M9.5 13h5" />
    </>
  ),
  laptop: (
    <>
      <rect x="5" y="5" width="14" height="10" rx="1.2" />
      <path d="M2.5 18.5h19l-1.5-3.5H4Z" />
    </>
  ),
  speaker: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2.5" />
      <circle cx="12" cy="14" r="3.2" />
      <circle cx="12" cy="7.3" r="1" />
    </>
  ),
  tent: (
    <>
      <path d="M12 4 3 19h18Z" />
      <path d="M12 4v15M9 19l3-5 3 5" />
    </>
  ),
  sunglasses: (
    <>
      <path d="M2.5 10h19" />
      <path d="M4 10l.6 4.2A2.5 2.5 0 0 0 7.1 16.4h1.4a2.5 2.5 0 0 0 2.4-1.9L11.5 10M12.5 10l.6 4.5a2.5 2.5 0 0 0 2.4 1.9h1.4a2.5 2.5 0 0 0 2.5-2.2L20 10" />
    </>
  ),
  suitcase: (
    <>
      <rect x="5" y="6.5" width="14" height="14" rx="2.2" />
      <path d="M9.5 6.5V4.2a.8.8 0 0 1 .8-.7h3.4a.8.8 0 0 1 .8.7v2.3M9 6.5v14M15 6.5v14" />
    </>
  ),
  hotel: (
    <>
      <path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5V21" />
      <path d="M16 10h3.5a.5.5 0 0 1 .5.5V21M2.5 21h19" />
      <path d="M7.5 8h1.5M11 8h1.5M7.5 11.5h1.5M11 11.5h1.5M7.5 15h1.5M11 15h1.5M8.5 21v-3h3v3" />
    </>
  ),
  vendor: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10l1.6-5.5h14.8L21 10a2.7 2.7 0 0 1-4.5 1.6A2.7 2.7 0 0 1 12 11.6a2.7 2.7 0 0 1-4.5 0A2.7 2.7 0 0 1 3 10Z" />
      <path d="M9.5 20v-5h5v5" />
    </>
  ),
  traveler: (
    <>
      <circle cx="10" cy="5" r="2" />
      <path d="M10 8.5v6l-2 6M10 14.5l2.5 6M7 10.5l3-2 3 2" />
      <rect x="14" y="11" width="5.5" height="7.5" rx="1" />
      <path d="M15.8 11V9.5h2V11" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2.2l2.3 10.5h10.2L20 7.5H6.3" />
      <circle cx="9" cy="18.5" r="1.4" />
      <circle cx="16.5" cy="18.5" r="1.4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" />
    </>
  ),
  package: (
    <>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9M8 5.3l8 4.5" />
    </>
  ),
  loop: (
    <>
      <path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6" />
      <path d="M18 2.8v4h-4M6 21.2v-4h4" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowDown: <path d="M12 5v14M6 13l6 6 6-6" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.4" />
      <path d="M11 18.5h2" />
    </>
  ),
  sparkle: <path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7Z" />,
  feather: (
    <>
      <path d="M20 4c-8 0-14 5-14 13v3" />
      <path d="M20 4c0 8-5 12-11 12M6 17l5-5" />
    </>
  ),
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="5.5" ry="2.5" />
      <path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7" />
      <path d="M9.5 15.4c.8 1 3 1.6 5 1.6 3 0 5.5-1.1 5.5-2.5v-4c0-1.2-1.7-2.2-4-2.4" />
    </>
  ),
  chart: <path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-6" />,
  door: (
    <>
      <path d="M6 21V4.5a1 1 0 0 1 .8-1l9-1.5a1 1 0 0 1 1.2 1V21" />
      <path d="M3 21h18M13.5 12h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5.5c0 4.5 3 8 7 9.5 4-1.5 7-5 7-9.5V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h11v10h-11ZM13.5 10h4l3 3.5v3h-7" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 24,
  title,
  ...rest
}: { name: IconName; size?: number; title?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}
