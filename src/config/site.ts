/**
 * Single source of truth for every outbound destination on the marketing site.
 *
 * roomsir.com        → this site (marketing only)
 * app.roomsir.com    → marketplace, customer accounts, rentals, vendor app
 * admin.roomsir.com  → private administration (never linked from here)
 *
 * Anything set to `null` is "not available yet": the UI hides the link or shows
 * a clearly labelled "coming soon" state instead of a fake destination.
 */
export const APP_URL = 'https://app.roomsir.com';

export const SITE = {
  name: 'Roomsir',
  url: 'https://roomsir.com',
  tagline: 'Travel lighter. Stay better.',
  description:
    'Roomsir is a hospitality rental marketplace. Rent electronics, entertainment, fitness, baby and travel essentials and have them delivered to your hotel or accommodation.',

  app: {
    home: APP_URL,
    /** Marketplace category deep link. Adjust if the app's routing changes. */
    category: (slug: string) => `${APP_URL}/?category=${encodeURIComponent(slug)}`,
    /** Integrated vendor onboarding inside the marketplace app. */
    vendorSignup: `${APP_URL}/?vendor=register`,
    signIn: APP_URL,
  },

  /** Official native app store listings — fill in when published. */
  stores: {
    appStore: null as string | null,
    googlePlay: null as string | null,
  },

  contact: {
    email: 'hello@roomsir.com',
    partnersEmail: 'partners@roomsir.com',
  },

  /** Official social profiles — only configured entries are rendered. */
  social: [] as { label: string; href: string }[],

  forms: {
    partnerEndpoint: (import.meta.env.VITE_PARTNER_FORM_ENDPOINT as string | undefined) || '',
    contactEndpoint: (import.meta.env.VITE_CONTACT_FORM_ENDPOINT as string | undefined) || '',
  },
} as const;

/**
 * Link to one of this site's own pages ('' = homepage). Production uses clean
 * root paths; a relative "portable" build (VITE_PORTABLE=1, used for hosted
 * previews under a sub-path) links to the HTML files directly.
 */
export function pageHref(page: '' | 'privacy' | 'terms' | 'cookies', hash = '') {
  if (import.meta.env.VITE_PORTABLE) {
    const nested = /\/(privacy|terms|cookies)\/(index\.html)?$/.test(location.pathname);
    return `${nested ? '../' : './'}${page ? `${page}/` : ''}index.html${hash}`;
  }
  return `/${page ? `${page}/` : ''}${hash}`;
}
