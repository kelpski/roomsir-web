import { NAV_LINKS } from '../content/content';
import { pageHref, SITE } from '../config/site';
import { openPrivacyPreferences } from './Consent';
import { Logo } from './Logo';
import { goToSection } from './Nav';

export function Footer({ onHome = true }: { onHome?: boolean }) {
  const year = new Date().getFullYear();
  const href = (h: string) => (onHome ? h : pageHref('', h));
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Logo tone="light" />
          <p>{SITE.tagline}</p>
          <a className="btn btn--primary btn--sm" href={SITE.app.home} rel="noopener">
            Open Roomsir
          </a>
        </div>

        <nav className="footer__col" aria-label="Site">
          <h2>Explore</h2>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.key}>
                <a href={href(l.href)} onClick={(e) => onHome && goToSection(l.href.slice(1), e)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer__col" aria-label="Partners">
          <h2>Partners</h2>
          <ul>
            <li>
              <a href={href('#partner-inquiry')}>
                Hotel partnerships
              </a>
            </li>
            <li>
              <a href={SITE.app.vendorSignup} rel="noopener">
                Become a vendor
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.contact.partnersEmail}`}>{SITE.contact.partnersEmail}</a>
            </li>
          </ul>
        </nav>

        <div className="footer__col">
          <h2>Contact</h2>
          <ul>
            <li>
              <a href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a>
            </li>
            <li>
              <a href={SITE.app.signIn} rel="noopener">
                Sign in to the app
              </a>
            </li>
            {SITE.social.map((s) => (
              <li key={s.href}>
                <a href={s.href} rel="noopener me">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer__legal">
        <p>© {year} Roomsir. All rights reserved.</p>
        <ul>
          <li>
            <a href={pageHref('privacy')}>Privacy policy</a>
          </li>
          <li>
            <a href={pageHref('terms')}>Terms of use</a>
          </li>
          <li>
            <a href={pageHref('cookies')}>Cookie policy</a>
          </li>
          <li>
            <button type="button" className="linklike" onClick={openPrivacyPreferences}>
              Privacy preferences
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
