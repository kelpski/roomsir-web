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

## Brand system

| Token | Hex | Role (≈ share) |
| --- | --- | --- |
| `--ivory` | `#F7F5EF` | Primary background (55%) |
| `--teal` | `#123F3C` | Brand colour: buttons, nav, immersive sections (25%) |
| `--sand` | `#D7C5AC` | Architecture, warm surfaces, secondary bands (10%) |
| `--mint` | `#91C9BC` | Interactive highlights, active states, routes (5%) |
| `--charcoal` | `#151B1C` | Text, footer (5%) |

- CSS tokens live in `src/styles/tokens.css`. The same palette for JavaScript (3D materials, canvas drawing) is in `src/config/brand.ts`. Keep them in sync.
- Type: **Fraunces** (display, with italic accents) and **Manrope** (body), self-hosted via `@fontsource-variable`.
- Motifs: the arched doorway (logo, cards, icons, the scrubber thumb), stone and sand materials, deep-teal accents, mint for anything interactive.
- Teal sections use the `.on-teal` class, which switches text, links, buttons and frosted surfaces to their on-dark variants.

## Structure

```
src/
  App.tsx                  page composition, hash deep links, scroll restoration
  config/site.ts           URLs, emails, store links, form endpoints, pageHref()
  config/brand.ts          palette for JS (mirrors tokens.css)
  content/content.ts       journey stages, chapters, nav, categories, FAQ
  lib/motion.ts            GSAP + ScrollTrigger setup, breakpoints
  lib/useActiveChapter.ts  active-section detection from DOM layout (nav + scrubber)
  three/SuiteScene.ts      "From Suitcase to Suite" 3D scene (Three.js)
  chapters/Journey.tsx     sticky journey section: scene + editorial captions
  chapters/               app, network, explore, travelers, partners, about/FAQ/finale/contact
  components/             Nav, JourneyScrubber, InquiryForm, Consent, Footer, Icon, Logo
  pages/legal.tsx          privacy / terms / cookie pages
  styles/                  tokens.css, base.css (shared UI), chapters.css (sections)
tests/smoke.mjs            desktop / mobile / reduced-motion / legal checks
```

## The signature sequence: From Suitcase to Suite

`#journey` is a tall section (11 viewport heights; 9.5 on phones) with a sticky stage. Its scroll progress `p` (0–1) drives `SuiteScene`, and every object is a pure function of `p`. Scrolling backwards replays the sequence in reverse, and the scrubber and anchor links jump straight to the matching frame.

| p | Stage (anchor) | What happens |
| --- | --- | --- |
| 0 | `#arrival` | Teal suitcase on a stone plinth in an ivory arcade (the hero) |
| .15 | `#unpack` | Lid opens, products rise out |
| .27 | `#city` | Arcade sinks, a miniature city rises, a pin drops on the hotel |
| .37 | `#discover` | Products float in a calm arc |
| .47 | `#marketplace` | A phone emerges and products fly into its screen |
| .565 | `#booking` | Dates are selected on the phone; booking confirmed |
| .69 | `#delivery` | A mint route links a local vendor to the hotel; a parcel travels it |
| .82 | `#room` | The city recedes, a hotel room assembles, products take their places |
| .90 | `#experience` | Warm lamp light; slow camera drift |
| .975 | `#ready` | The scene dissolves into deep teal, leading into the app section |

- **Captions** are real HTML: one `h1` for the hero and an `h2` per stage, with a word-by-word reveal. Tabbing into a caption scrolls to its stage.
- **Performance:** Three.js loads lazily after first paint, and the scene renders only while the section is on screen. Pixel ratio and shadow resolution are lower on low-power devices and drop further if frames run slow.
- **Fallbacks:**
  - Without WebGL, an arch illustration replaces the scene and the captions still advance as you scroll.
  - With reduced motion, each stage is shown as a single composed still with no camera movement.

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
