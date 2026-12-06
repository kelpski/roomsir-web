/**
 * Roomsir mark: a suitcase handle over a smile, the same drawing as the
 * browser-tab icon (public/favicon.svg). Drawn in deep teal on light
 * backgrounds and ivory on dark ones (`tone="light"`).
 */
export function LogoMark({ size = 32, tone = 'dark', className }: { size?: number; tone?: 'dark' | 'light'; className?: string }) {
  const stroke = tone === 'dark' ? 'var(--teal)' : 'var(--ivory)';
  return (
    <svg className={className} width={size} height={size} viewBox="18 18 64 64" fill="none" aria-hidden="true" focusable="false">
      <g stroke={stroke} strokeWidth="7">
        <path d="M32 41V30.3a4.4 4.4 0 0 1 4.4-4.4h27.5a4.4 4.4 0 0 1 4.4 4.4V41" />
        <path d="M25.6 53.2A28.8 28.8 0 0 0 75 52.9" />
      </g>
    </svg>
  );
}

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={`logo logo--${tone} ${className ?? ''}`}>
      <LogoMark size={32} tone={tone} />
      <span className="logo__word">roomsir</span>
    </span>
  );
}
