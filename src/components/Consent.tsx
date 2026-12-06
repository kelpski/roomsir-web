import { useEffect, useRef, useState } from 'react';
import { pageHref } from '../config/site';

/**
 * Privacy preferences. The marketing site itself only uses essential storage
 * (this choice). Optional categories are recorded so any future analytics or
 * marketing integration can read `getConsent()` and stay off until allowed.
 */
const KEY = 'roomsir.consent.v1';
export interface Consent {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updated: string;
}

export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}
function saveConsent(c: Omit<Consent, 'necessary' | 'updated'>) {
  const value: Consent = { necessary: true, ...c, updated: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep the in-memory choice */
  }
  window.dispatchEvent(new CustomEvent('roomsir:consent', { detail: value }));
}

export function openPrivacyPreferences() {
  window.dispatchEvent(new Event('roomsir:open-preferences'));
}

export function ConsentManager() {
  const [banner, setBanner] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const c = getConsent();
    if (!c) setBanner(true);
    else {
      setAnalytics(c.analytics);
      setMarketing(c.marketing);
    }
    const open = () => {
      const cur = getConsent();
      setAnalytics(cur?.analytics ?? false);
      setMarketing(cur?.marketing ?? false);
      setDialog(true);
    };
    window.addEventListener('roomsir:open-preferences', open);
    return () => window.removeEventListener('roomsir:open-preferences', open);
  }, []);

  // While the banner is up, expose its height so bottom-anchored UI can sit above it.
  const bannerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = bannerRef.current;
    if (!banner || !el) {
      root.style.removeProperty('--consent-h');
      return;
    }
    const ro = new ResizeObserver(() => root.style.setProperty('--consent-h', `${el.offsetHeight + 12}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--consent-h');
    };
  }, [banner]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (dialog && !d.open) d.showModal?.();
    if (!dialog && d.open) d.close();
  }, [dialog]);

  const decide = (a: boolean, m: boolean) => {
    saveConsent({ analytics: a, marketing: m });
    setAnalytics(a);
    setMarketing(m);
    setBanner(false);
    setDialog(false);
  };

  return (
    <>
      {banner ? (
        <div ref={bannerRef} className="consent glass" role="region" aria-label="Privacy preferences">
          <p>
            We use essential storage to run this site. Optional analytics and marketing stay off unless you allow them.{' '}
            <a href={pageHref('cookies')}>Cookie policy</a>
          </p>
          <div className="consent__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDialog(true)}>
              Preferences
            </button>
            <button type="button" className="btn btn--glass btn--sm" onClick={() => decide(false, false)}>
              Essential only
            </button>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => decide(true, true)}>
              Accept all
            </button>
          </div>
        </div>
      ) : null}

      <dialog ref={dlg} className="prefs glass" aria-labelledby="prefs-title" onClose={() => setDialog(false)}>
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            decide(analytics, marketing);
          }}
        >
          <h2 id="prefs-title">Privacy preferences</h2>
          <p className="muted">Choose which optional categories Roomsir may use on this website. You can change this at any time.</p>
          <ul className="prefs__list">
            <li>
              <label>
                <input type="checkbox" checked disabled /> <strong>Essential</strong>
              </label>
              <span>Required to run the site and remember this choice.</span>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />{' '}
                <strong>Analytics</strong>
              </label>
              <span>Helps us understand how the site is used. No analytics tools are active at present.</span>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />{' '}
                <strong>Marketing</strong>
              </label>
              <span>Lets us measure campaigns. No marketing tools are active at present.</span>
            </li>
          </ul>
          <div className="prefs__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDialog(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary btn--sm">
              Save preferences
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
