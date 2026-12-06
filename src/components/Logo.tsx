/**
 * Roomsir mark: an arched doorway — the room you arrive at — with a mint
 * point marking the arrival. Works in teal on ivory and ivory on teal
 * (`tone="light"`).
 */
export function LogoMark({ size = 32, tone = 'dark', className }: { size?: number; tone?: 'dark' | 'light'; className?: string }) {
  const main = tone === 'dark' ? 'var(--teal)' : 'var(--ivory)';
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d="M7 36V17.5C7 10.6 12.8 5 20 5s13 5.6 13 12.5V36" stroke={main} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M14.5 36V20.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5V36" stroke={main} strokeWidth="3.2" strokeLinecap="round" opacity=".38" />
      <circle cx="20" cy="27.5" r="3.2" fill="var(--mint)" />
      <path d="M4 36h32" stroke={main} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={`logo logo--${tone} ${className ?? ''}`}>
      <LogoMark size={30} tone={tone} />
      <span className="logo__word">roomsir</span>
    </span>
  );
}
