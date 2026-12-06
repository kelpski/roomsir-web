import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/sora';
import '@fontsource-variable/inter';
import '@fontsource/instrument-serif/400-italic.css';
import '../styles/base.css';
import { ConsentManager, openPrivacyPreferences } from '../components/Consent';
import { Footer } from '../components/Footer';
import { Nav } from '../components/Nav';
import { pageHref, SITE } from '../config/site';

const UPDATED = '6 December 2026';

function Layout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="universe universe--fallback" aria-hidden="true">
        <div className="universe__fallback" />
        <div className="universe__vignette" />
      </div>
      <Nav onHome={false} />
      <main id="main" tabIndex={-1} className="legal">
        <article className="legal__doc">
          <p className="eyebrow">Legal</p>
          <h1 className="h2">{title}</h1>
          <p className="muted">Last updated: {UPDATED}</p>
          {children}
          <p className="legal__back">
            <a href={pageHref('')}>← Back to roomsir.com</a>
          </p>
        </article>
      </main>
      <Footer onHome={false} />
      <ConsentManager />
    </>
  );
}

const Mail = ({ to }: { to: string }) => <a href={`mailto:${to}`}>{to}</a>;

const PAGES: Record<string, { title: string; body: ReactNode }> = {
  privacy: {
    title: 'Privacy policy',
    body: (
      <>
        <p>
          This policy explains how Roomsir handles personal data on this marketing website, roomsir.com. The Roomsir
          marketplace at <a href={SITE.app.home}>app.roomsir.com</a> — including accounts, bookings and payments — has its
          own privacy information, available inside the app.
        </p>
        <h2>What we collect on this website</h2>
        <ul>
          <li>
            <strong>Messages you send us.</strong> When you use the contact or partnership inquiry forms we receive the
            details you enter (such as your name, email address, property name, city and message).
          </li>
          <li>
            <strong>Your privacy preferences.</strong> Stored in your browser’s local storage so we can respect your
            choice on future visits.
          </li>
        </ul>
        <p>This website does not ask for or store payment details and does not create user accounts.</p>
        <h2>How we use it</h2>
        <p>
          We use the details you send only to respond to your message or inquiry and to manage any resulting
          partnership discussion. The legal basis is your consent, which you give when submitting a form, and our
          legitimate interest in responding to business inquiries.
        </p>
        <h2>Retention</h2>
        <p>We keep correspondence only for as long as needed to handle your request and any follow-up relationship.</p>
        <h2>Your rights</h2>
        <p>
          Depending on where you live, you may have the right to access, correct, delete or restrict the use of your
          personal data, to object to its processing and to withdraw consent. To exercise these rights, contact{' '}
          <Mail to={SITE.contact.email} />. You may also complain to your local data protection authority.
        </p>
        <h2>Changes</h2>
        <p>We will update this page if the way this website handles personal data changes.</p>
      </>
    ),
  },
  terms: {
    title: 'Terms of use',
    body: (
      <>
        <p>
          These terms apply to your use of the Roomsir marketing website, roomsir.com. Renting products, creating an
          account and becoming a vendor take place in the Roomsir app at <a href={SITE.app.home}>app.roomsir.com</a> and
          are governed by the terms presented there.
        </p>
        <h2>Information on this website</h2>
        <p>
          This website describes the Roomsir service. Illustrations, interface previews and example prices are shown to
          explain how Roomsir works and are not offers. Product availability, prices and fees are shown in the app for
          your destination and dates before you book.
        </p>
        <h2>Acceptable use</h2>
        <p>Please don’t misuse the website, attempt to disrupt it, or send unlawful or abusive content through its forms.</p>
        <h2>Intellectual property</h2>
        <p>The Roomsir name, logo, design and content of this website belong to Roomsir and may not be reused without permission.</p>
        <h2>Links</h2>
        <p>Links to other services are provided for convenience; we are not responsible for third-party content.</p>
        <h2>Contact</h2>
        <p>
          Questions about these terms: <Mail to={SITE.contact.email} />.
        </p>
      </>
    ),
  },
  cookies: {
    title: 'Cookie policy',
    body: (
      <>
        <p>This page explains how roomsir.com uses cookies and similar browser storage.</p>
        <h2>Essential storage</h2>
        <p>
          We store your privacy preference (key <code>roomsir.consent.v1</code>) in your browser’s local storage so we
          don’t ask again on every visit. This is necessary for the site to respect your choice.
        </p>
        <h2>Optional categories</h2>
        <p>
          The preferences panel lets you allow or refuse <strong>analytics</strong> and <strong>marketing</strong>{' '}
          storage. No analytics or marketing tools are currently active on this website; if any are added, they will
          only run with your permission and will be listed here.
        </p>
        <h2>Fonts and media</h2>
        <p>All fonts and graphics are served from roomsir.com itself; no third-party tracking is loaded.</p>
        <h2>Change your choice</h2>
        <p>
          <button type="button" className="btn btn--glass btn--sm" onClick={openPrivacyPreferences}>
            Open privacy preferences
          </button>
        </p>
      </>
    ),
  },
};

export function mountLegal(page: keyof typeof PAGES) {
  const p = PAGES[page];
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Layout title={p.title}>{p.body}</Layout>
    </StrictMode>,
  );
}
