/** Roomsir mark: a closed journey loop with a door-shaped opening and an arriving amber point. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rs-mark-g" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7ff6ff" />
          <stop offset="1" stopColor="#2fb7e6" />
        </linearGradient>
      </defs>
      <path
        d="M30.5 9.5A15 15 0 1 0 35 20"
        stroke="url(#rs-mark-g)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M15 27V16.5a5 5 0 0 1 10 0V27"
        stroke="url(#rs-mark-g)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="33.2" cy="13.6" r="2.6" fill="#ffb547" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`logo ${className ?? ''}`}>
      <LogoMark size={30} />
      <span className="logo__word">roomsir</span>
    </span>
  );
}
