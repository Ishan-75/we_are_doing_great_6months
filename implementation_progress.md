# Implementation Progress

## Status legend
- NOT STARTED
- IN PROGRESS
- COMPLETED
- BLOCKED

## Phase Summary

| Phase | Task | Status | Notes |
|---|---|---|---|
| 0 | Decisions & prerequisites | BLOCKED | Needs Ishan to confirm `anniversaryDate`, production domain (`VITE_SITE_URL`), Spotify primary action, final copy, surprise count/content, and book-hint vocabulary |
| 1 | Content discovery | IN PROGRESS | 61 real photos + 17 verbatim stories from `US.docx` and May/June snippets imported across 12 months (65 memories total); 1 real Spotify track (`Mazhai Kuruvi` by A.R. Rahman) wired; remaining stories, songs, and surprises editable via Decap CMS |
| 2 | Visual design finalisation | COMPLETED | Palette, typography, spacing, motion tokens, and missing screens (`Chapters`, `NotFound`, `PlayerSheet`, `Kept moments`) implemented from `Implementation_Plan.md` |
| 3 | Project setup & design system | COMPLETED | Vite 6 + React 19 + Tailwind v4 theme, self-hosted WOFF2 Latin fonts (61 KB preloaded), Lucide icons, `vercel.json` with `/fonts/` cache header and `noindex` headers, `index.html`, `og.jpg`, `favicon.svg`, `robots.txt` |
| 4 | Media pipeline | COMPLETED | Fixed `scripts/images.mjs` to rotate before reading dimensions/dominant/LQIP; generated 366 AVIF/WebP files (17.20 MB total) + `src/data/images.manifest.json` (61 entries, 0 missing, EXIF/IPTC/XMP stripped) |
| 5 | Core development | COMPLETED | `build-content.mjs` (surprises split into separate JSON chunk), `lint-content.mjs` (all checks verified with negative tests), `layout.js`, `content.js`, `dates.js`, `capabilities.js`, `useEffectsTier`, `useKept`, `useSwipe`, `MusicProvider`, all UI/layout/gallery/memory/music/surprise components, and all 7 pages + routes |
| 6 | Effects (Tier A & B) | COMPLETED | `FxGate` (IntersectionObserver + `document.hidden` + ErrorBoundary), `CalmToggle`, 13 of 14 React Bits components actively wrapped lazily in `src/components/fx/wrappers.jsx` (incl. `ParticleRays`, `Heatwave`, `HoldButton` on Memories tab, `DriftWall` closing Our Journey, and `PaperCrumple` for letters with `three-vendor` isolated); only `SplashCursor` deferred; documented in `src/components/fx/CHANGES.md` |
| 7 | CMS integration | COMPLETED | `public/admin/index.html` and `public/admin/config.yml` configured for `local_backend: true` across `site`, `months`, `memories`, `songs`, and `surprises` |
| 8 | Performance, accessibility & QA | IN PROGRESS | Build, bundle budgets, EXIF stripping, manifest completeness, lint negative tests, layout engine across all 12 months, QR empty check, and preview server HTTP checks all PASSED; real-device Lighthouse/PageSpeed, QR scanning, Spotify iOS/Android test, and screen-reader spot check remain pending |
| 9 | Deployment & gift rehearsal | NOT STARTED | Awaits private GitHub repo, Vercel deploy, production `VITE_SITE_URL`, and real-device rehearsal |

## Task Log

### Hardening media & content pipeline
- **Files created:** none (updated existing scripts)
- **Files modified:** `scripts/images.mjs`, `scripts/build-content.mjs`, `scripts/lint-content.mjs`, `vercel.json`, `vite.config.js`
- **Functionality implemented:** EXIF rotation before dimension/LQIP/dominant calculation; lowercase normalized output stems; split `surprises.generated.json` out of main content bundle; strengthened content lint (missing alt, missing manifest photo, missing song/surprise refs, placeholder brackets, sample copy, duplicate/guessable slugs, countdown with null `anniversaryDate`, secret-like tokens); added `/fonts/` immutable cache header to `vercel.json`; added manual vendor chunks in `vite.config.js`.
- **Tests performed:** `npm.cmd run images` (61/61 processed), EXIF/IPTC/XMP check (all false), manifest cross-check (0 missing), `lint-content.mjs` negative tests (sample copy, guessable slug, missing alt all rejected), `npm.cmd run qr` (exit 0).
- **Status:** COMPLETED
- **Remaining issues:** None in pipeline.

### Fonts, static assets & Decap CMS
- **Files created:** `public/fonts/cormorant-garamond-400.woff2`, `public/fonts/cormorant-garamond-500.woff2`, `public/fonts/cormorant-garamond-400-italic.woff2`, `public/fonts/manrope-var.woff2`, `public/favicon.svg`, `public/og.jpg`, `public/robots.txt`, `public/admin/index.html`, `public/admin/config.yml`
- **Files modified:** `index.html`
- **Functionality implemented:** Self-hosted Latin WOFF2 fonts (preloaded pair = 61 KB), neutral 1200×630 Open Graph card (22 KB), blanket `Disallow: /` `robots.txt` without advertising `/surprise/`, Decap CMS with all 5 collections and `local_backend: true`.
- **Tests performed:** Preview server returned 200 OK with exact byte sizes and MIME types for all static assets.
- **Status:** COMPLETED
- **Remaining issues:** `%VITE_SITE_URL%` is unset in local builds until Ishan confirms the final domain and sets `.env` / Vercel env var.

### Design system, core libs, hooks, context & FX wrappers
- **Files created:** `src/styles/fonts.css`, `src/styles/theme.css`, `src/styles/base.css`, `src/lib/layout.js`, `src/lib/content.js`, `src/lib/dates.js`, `src/lib/capabilities.js`, `src/hooks/useEffectsTier.js`, `src/hooks/useKept.js`, `src/hooks/useSwipe.js`, `src/hooks/useInView.js`, `src/hooks/useDocumentTitle.js`, `src/context/MusicProvider.jsx`, `src/components/fx/FxGate.jsx`, `src/components/fx/CalmToggle.jsx`, `src/components/fx/wrappers.jsx`, `src/components/fx/CHANGES.md`
- **Files modified:** none
- **Functionality implemented:** Full Tailwind v4 token port with serif fallback; `buildBlocks` layout engine; external store effects governor with Calm mode & `prefers-reduced-motion`; device-local kept memories store; music context enforcing one embed at a time and absent compact bar until selection; lazy FX wrappers isolating vendored components.
- **Tests performed:** `buildBlocks` verified across all 12 months (`2026-01`–`2026-12`, including 1-photo July and 9-photo August). Fixed `SectionTitle` `display: contents` layout edge case.
- **Status:** COMPLETED
- **Remaining issues:** Visual/FPS verification on a real mid-range Android phone pending.

### UI, layout, gallery, memory, music, surprise components & all routes/pages
- **Files created:** `src/components/ui/{Typography,Buttons,Photo}.jsx`, `src/components/layout/{SiteHeader,NavOverlay,SiteFooter,ChapterNav}.jsx`, `src/components/gallery/GalleryBlocks.jsx`, `src/components/memory/{SongStrip,StorySheet,PrevNext}.jsx`, `src/components/music/{AudioNote,PlayerSheet,CompactPlayerBar}.jsx`, `src/components/surprises/{HiddenQR,LetterBlock,SurpriseTemplate}.jsx`, `src/pages/{Home,Chapters,Month,Memory,Epilogue,Surprise,NotFound}.jsx`, `src/routes.jsx`, `src/App.jsx`, `src/main.jsx`
- **Files modified:** none
- **Functionality implemented:** All 7 routes (`/` eager, rest lazy, `/surprise/:slug` isolated with `surprises.generated.json`); `GalleryBlocks` with mobile/desktop asymmetric editorial grid and `content-visibility: auto`; `StorySheet` with focus return and Esc handling; `PlayerSheet` with on-demand official Spotify embed and deep link (no fake controls); `AudioNote` with real `<audio preload="none">`; `HiddenQR` with ≥112 px `#160E12` on `#EDE3D4` and double-tap Plan B fallback; `NavOverlay` with focus trap and Calm toggle.
- **Tests performed:** `npm.cmd run build` succeeded in 7.12 s; preview server served all routes with HTTP 200.
- **Status:** COMPLETED
- **Remaining issues:** Browser console / visual / Lighthouse / real-device QA still needs to be run interactively.
