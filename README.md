# Roomsir — marketing website (Platform 01)

`roomsir.com` is the public marketing site only. It has no accounts, payments or data storage.

| Platform | Purpose |
| --- | --- |
| `roomsir.com` (this repo) | Marketing website |
| `app.roomsir.com` | Marketplace, customer accounts, rentals, integrated vendor app |
| `admin.roomsir.com` | Private administration (never linked from this site) |

## Run

```bash
npm install
npm run dev          # local development
npm run build        # typecheck + production build → dist/
npm run preview      # serve dist/ on :4173
npm run test:e2e     # end-to-end smoke tests against the preview (needs `playwright` installed)
```

`dist/` is a static site: index plus `/privacy/`, `/terms/` and `/cookies/` as real HTML pages. No SPA rewrites are needed.

## Configuration

- **`src/config/site.ts`** holds every outbound URL: marketplace, category deep links, vendor signup, store listings, contact emails and social profiles. An entry set to `null` or left empty is hidden or shown as "coming soon"; the site never renders a placeholder link.
- **`.env`** (see `.env.example`) holds optional public form endpoints. `VITE_PARTNER_FORM_ENDPOINT` and `VITE_CONTACT_FORM_ENDPOINT` receive JSON POSTs. Without them, the forms open a pre-filled email to the configured inbox. Never put secrets here: everything with the `VITE_` prefix is shipped to browsers.

## Structure

```
src/
  App.tsx                 page composition, hash deep links, scroll restoration
  config/site.ts          URLs, emails, store links, form endpoints
  content/content.ts      chapters, nav, categories, FAQ (single source of copy)
  lib/motion.ts           GSAP + ScrollTrigger setup, breakpoints, journey state
  lib/useActiveChapter.ts active-section detection from DOM layout (drives nav + scrubber)
  three/Universe.ts       persistent WebGL scene: glowing pathway, particles, network, return loop
  components/             Nav, JourneyScrubber, UniverseCanvas, InquiryForm, Consent, Footer, Icon, Logo
  chapters/               01 Arrival … 13 Contact
  pages/legal.tsx         privacy / terms / cookie pages
  styles/                 base.css (tokens + shared UI), chapters.css
tests/smoke.mjs           desktop / mobile / reduced-motion / legal checks
```

## How the motion system works

- **One source of truth: the native scroll position.** The 3D camera reads `scrollY / maxScroll` every frame. Chapter timelines use GSAP ScrollTrigger with `scrub`, so forward, backward, keyboard, scrollbar and scrubber input all give the same visual state. Nothing hijacks wheel or touch scrolling.
- **Three modes** through `gsap.matchMedia` (`MQ` in `lib/motion.ts`):
  - `cinematic`: wide screens with motion allowed. Pinned, scroll-scrubbed sequences.
  - `gentle`: small screens. Simple reveals, no pinning.
  - `still`: `prefers-reduced-motion`. Final states only, and the 3D scene renders a single static frame.
- **CSS describes the final state.** Animations only set *starting* states. With JS animation off or failing, every piece of content is still visible.
- **Avoid CSS transitions on properties GSAP animates** on the same element. When ScrollTrigger refreshes, it can re-record a half-finished transition as the end value. Hover effects use `translate` or a child element instead.
- **The Three.js scene is code-split** and loads after first paint. A CSS starfield shows until it is ready and acts as the fallback without WebGL. The scene caps pixel ratio and particle counts on low-power or small devices, lowers resolution when frames run slow, drops to about 30 fps when idle, and pauses in background tabs.

## Before launch, confirm

- `SITE.app.category()` and `SITE.app.vendorSignup` match the marketplace's real routes. They are currently `?category=<slug>` and `?vendor=register`.
- `hello@roomsir.com` and `partners@roomsir.com` are real, monitored inboxes, or set form endpoints instead.
- Add store links and social profiles to `site.ts` when they exist.
- Have the legal pages reviewed. They describe only this website's actual behaviour.
- Example prices in "How it works" are labelled "Example". App screens are labelled "Conceptual interface preview". Replace them with real screenshots when available.

## GitHub Pages preview

Every push to `main` builds the portable version (`npm run build:pages`, relative paths) and deploys it to
**https://kelpski.github.io/roomsir-web/** via `.github/workflows/pages.yml`.
One-time setup: repository **Settings → Pages → Source: GitHub Actions**.
