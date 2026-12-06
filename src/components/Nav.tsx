import { useEffect, useRef, useState } from 'react';
import { CHAPTERS, NAV_LINKS } from '../content/content';
import { pageHref, SITE } from '../config/site';
import { useActiveChapter } from '../lib/useActiveChapter';
import { scrollToId } from '../lib/motion';
import { Icon } from './Icon';
import { Logo } from './Logo';

/** Navigate to an in-page section, keeping the URL hash in history for back/forward. */
export function goToSection(id: string, e?: React.MouseEvent) {
  if (!document.getElementById(id)) return; // let the browser follow the link (e.g. from a legal page)
  e?.preventDefault();
  if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  scrollToId(id);
}

export function Nav({ onHome = true }: { onHome?: boolean }) {
  const { active } = useActiveChapter();
  const activeNav = onHome ? CHAPTERS.find((c) => c.id === active)?.nav : undefined;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile sheet: lock scroll, close on Escape, keep focus inside.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = sheet.current?.querySelector<HTMLElement>('a,button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && sheet.current) {
        const items = [...sheet.current.querySelectorAll<HTMLElement>('a,button')];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      menuBtn.current?.focus();
    };
  }, [open]);

  const href = (h: string) => (onHome ? h : pageHref('', h));

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="nav__inner">
        <a
          className="nav__brand"
          href={onHome ? '#arrival' : pageHref('')}
          aria-label="Roomsir home"
          onClick={(e) => onHome && goToSection('arrival', e)}
        >
          <Logo />
        </a>

        <nav className="nav__links" aria-label="Primary">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.key}>
                <a
                  href={href(l.href)}
                  className={activeNav === l.key ? 'is-active' : undefined}
                  aria-current={activeNav === l.key ? 'location' : undefined}
                  onClick={(e) => onHome && goToSection(l.href.slice(1), e)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <a className="btn btn--primary btn--sm" href={SITE.app.home} rel="noopener">
            Open Roomsir <Icon name="arrow" size={16} />
          </a>
          <button
            ref={menuBtn}
            className="nav__menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={sheet}
        className={`nav__sheet ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <nav aria-label="Mobile">
          <ul>
            {NAV_LINKS.map((l, i) => (
              <li key={l.key} style={{ ['--i' as string]: i }}>
                <a
                  href={href(l.href)}
                  className={activeNav === l.key ? 'is-active' : undefined}
                  aria-current={activeNav === l.key ? 'location' : undefined}
                  onClick={(e) => {
                    setOpen(false);
                    if (onHome) goToSection(l.href.slice(1), e);
                  }}
                >
                  <span className="nav__sheet-num">{String(i + 1).padStart(2, '0')}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav__sheet-cta">
          <a className="btn btn--primary" href={SITE.app.home} rel="noopener">
            Open Roomsir <Icon name="arrow" size={18} />
          </a>
          <a className="btn btn--ghost" href={SITE.app.vendorSignup} rel="noopener">
            Become a vendor
          </a>
        </div>
      </div>
    </header>
  );
}
