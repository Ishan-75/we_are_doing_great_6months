# US — 2026 · Complete Implementation Plan

**Version:** 1.0 · **Owner:** Ishan · **Recipient:** Suganthi
**Basis documents:** Project Brief & Technical Specification · 9 UI screens (Stitch exports) · React Bits component list (14)
**Working tagline:** *A private world of our memories.*

> **One-line goal:** Turn the 9 approved UI screens into a single, fast, responsive React site, add the 14 React Bits components only where they make a moment feel special, and protect smoothness with a hard performance governor.

---

## 0. How to read this document

| Part | What it covers |
|---|---|
| 1 | Executive summary and the key decisions this plan makes |
| 2 | What was reviewed, what to keep, and a **design audit** (things in the UI files that must change before production) |
| 3 | Design system: tokens, type, spacing, motion, icons, Tailwind theme |
| 4 | Screen-by-screen specification and routes |
| 5 | The 14 React Bits components: where each goes, props, tiers, fallbacks, governor |
| 6 | Content model and Decap CMS |
| 7 | Media pipeline (Sharp, WebP/AVIF, manifest) |
| 8 | Music architecture (Spotify rules, player behaviour) |
| 9 | Hidden QR architecture |
| 10 | Technical architecture, dependencies, folder structure, config files |
| 11 | Performance plan and budgets |
| 12 | SEO, privacy and link-sharing |
| 13 | Accessibility |
| 14 | Implementation phases, tasks, effort and timeline |
| 15 | QA matrix and acceptance checklist |
| 16 | Risks |
| 17 | Open decisions and what is needed from Ishan |

Conventions: **MUST** = required for v1. **SHOULD** = planned for v1, cut only if budget fails. **COULD** = only if everything else is green. Paths are relative to the project root `us-2026/`.

---

## 1. Executive summary

### 1.1 What we are building

A private, mobile-first, anniversary memory archive with:

- an elegant cinematic **opening**,
- **monthly chapters** of photographs in editorial layouts,
- an **individual memory view** with optional story and paired song,
- a **music experience** (Spotify embed/link, plus real audio for Ishan's own recordings),
- **hidden QR surprises** (photo, voice note, song, letter),
- a closing **epilogue** with a personal note,
- no database, no backend of its own, no password at entry.

### 1.2 Decisions this plan makes (and why)

| # | Decision | Reason |
|---|---|---|
| D1 | **One responsive codebase.** The Stitch mobile and desktop files become the same React components with `md:` / `lg:` breakpoints. | Two codebases double the work and drift apart. |
| D2 | **Tailwind via the build (Vite), not the CDN script.** Tokens from the Stitch config are ported 1:1. | The CDN script compiles in the browser: slow, blocks render, violates the brief's performance rule. |
| D3 | **Self-host fonts (WOFF2) and replace Material Symbols with Lucide.** | Material Symbols is a large icon font; the brief already selects Lucide + self-hosted WOFF2. |
| D4 | **Decap manages words; Sharp manages pixels.** Photos never travel through the CMS upload widget. | Keeps big images out of Git history and the CMS; matches the brief's "avoid committing large originals". |
| D5 | **Effects live behind a governor** (capability tiers, lazy-loading, viewport mounting, one heavy effect at a time, a visible "Calm mode" toggle). | "Performance before effects" is a core principle of the brief. |
| D6 | **Spotify: official embed + deep link; custom UI only for audio Ishan owns.** The real progress bar, timestamps and prev/next in the music mock are removed or made real. | A custom skin does not grant Spotify playback rights (brief §3.4 / §7). |
| D7 | **Real, scannable QR "plates"** (≥ 112 CSS px, quiet zone, dark-on-light) with **unguessable slugs**. The 32 px decorative QR in the gallery mock is replaced. | The mock cannot be scanned; sequential slugs (`memory-01`, `memory-02`) let anyone guess every surprise. |
| D8 | **Nothing placeholder ever ships.** Optional blocks render only when content exists. Sample copy from the mocks is treated as dummy data and blocked by a lint step. | Brief: "Do not invent stories"; the mocks contain bracketed placeholders and invented captions. |

### 1.3 Scope at a glance

| Item | Count |
|---|---|
| Routes | 8 (`/`, `/memories`, `/memories/:month`, `/memories/:month/:id`, `/epilogue`, `/surprise/:slug`, `/admin` (static), `*`) |
| Designed screens reused | 9 (+ 2 new: Chapters index, Not found) |
| React Bits effects mapped | 14 of 14 (3 tiers, see Part 5) |
| Estimated effort | ≈ 24–28 focused days (≈ 5–6 calendar weeks part-time) |
| Runtime dependencies | 6 (react, react-dom, react-router, motion, lucide-react, qrcode.react) + the vendored effect components |

---

## 2. Inputs reviewed and design audit

### 2.1 Input → screen → route map

| Input file | Screen | Route / state | Notes |
|---|---|---|---|
| `us_2026_mobile_homepage.html` | Home (mobile): hero, Our Journey, nav overlay, compact player | `/` | Fixed header, full-screen menu overlay, persistent bottom player |
| `us_2026_desktop_homepage.html` | Home (desktop): hero, Our Journey, February preview, epilogue teaser | `/` (`md:`+) | 12-column grid, inline nav, `max-w-7xl` |
| `monthly_memory_gallery_feb_2026.html` | Month gallery | `/memories/:month` | Sticky header + month selector; asymmetric editorial layout; QR plate on photo 6 |
| `individual_memory_view.html` | Memory view | `/memories/:month/:id` | Photo, date, title, song strip, "Read the memory" |
| `expanded_memory_story.html` | Memory view with story open | same route, `story` open state | Ivory sheet with gold top rule, song footer |
| `music_experience.html` | Expanded player + compact bar | Global overlay | "Our Soundtrack" |
| `hidden_surprise.html` | Surprise page | `/surprise/:slug` | Photo + voice note + song + private note |
| `closing_anniversary.html` | Epilogue | `/epilogue` | "Six months", anniversary note, "Our story continues." |
| `UI_components_.txt` | 14 React Bits components | n/a | Mapped in Part 5 |

### 2.2 What to keep (strengths of the UI)

1. **Palette and rhythm.** Dark cinematic screens (hero, music, surprise, epilogue) alternate with warm ivory reading screens (journey, gallery, story). Keep this rule: **ivory = reading and browsing, midnight = atmosphere, music and discovery.**
2. **Typography pairing.** Cormorant Garamond (display/headline/title) with Manrope (body/labels) in tracked uppercase labels. Distinctive, editorial, not childish.
3. **Book-like vocabulary** ("Prelude", "Edition I", "Chapter 02", "Archive Plate", "Epilogue"). This is also a *subtle, on-brand way* to hint at the physical book without revealing it. Needs Ishan's approval (brief §3.6).
4. **Sharp corners, hairline borders, gold accents used sparingly.** Matches "luxury and elegant".
5. **Design tokens are already named** (`display-lg`, `label-sm`, `gutter-md`, `state-change`...). We keep every name so the code stays traceable to the design.
6. **Motion tokens** (180 ms state change, 450 ms image reveal, 320 ms story expand) are subtle and performance friendly.

### 2.3 Design audit: what must change before production

| ID | Finding | Impact | Fix in this plan |
|---|---|---|---|
| A1 | All photos point to temporary `lh3.googleusercontent.com` Stitch URLs. | Will break; not Ishan's photos. | Replace with the Sharp pipeline output (Part 7). |
| A2 | Tailwind **CDN script**, 2 Google Fonts requests and a **Material Symbols** font on every screen. | 4 render-blocking external requests; hundreds of KB. | Tailwind build, self-hosted WOFF2 subset, Lucide icons (D2, D3). |
| A3 | The QR "stamp" on photo 6 is a **32 px random grid** (`aria-hidden`). | Cannot be scanned. | Real `<HiddenQR>` component with proper size and quiet zone (Part 9). |
| A4 | Month selector lists **Jan–Dec** with empty months hidden by a "With memories" toggle. | Conflicts with brief: *do not force empty months*. | Selector is generated from content; only months with memories exist; toggle removed. |
| A5 | Month selector uses `role="tablist"` but each month is a **route**. | Wrong ARIA pattern; no arrow-key behaviour. | Use `<nav aria-label="Chapters">` with links and `aria-current="page"`. |
| A6 | Tap targets are tiny (12 px labels with no padding: month labels, "Spotify ↗", "Hide"). | Hard to tap on phones (< 44 px). | Every interactive element gets a ≥ 44 × 44 px hit area (padding or `::after`). |
| A7 | Music screen has a **fake** progress bar, fixed `01:08 / 03:24` times and prev/next track buttons. | Misleading; Spotify audio can't be played through a custom `<audio>` element. | See Part 8: official embed + link; real controls only for owned audio. |
| A8 | **Bracketed placeholders** (`[ Space reserved… ]`, `[ Optional memory note… ]`) and **invented sample copy** (captions, month intro, the story paragraph, song picks). | Violates "do not invent stories". | Optional blocks render only if content exists; a content-lint script blocks any sample string from shipping. |
| A9 | Hard-coded heights `min-h-[884px]` / `min-h-[1024px]`. | Wrong on real phones (browser chrome). | `min-h-svh` (small viewport height). |
| A10 | Unicode arrows ("↗", "→") used as icons. | Depends on font glyph support; inconsistent weight. | Lucide `ArrowUpRight` / `ArrowRight`. |
| A11 | Tailwind font fallback is `sans-serif` for serif fonts. | Flash of wrong style while loading. | `Georgia, "Times New Roman", serif` fallback for display/headline/title. |
| A12 | Memory view header has **both** "← February" and a "×" close. | Redundant. | Left = back to chapter (`February`), right = close returns to where the visitor came from (history back, fallback to chapter). |
| A13 | Separate mobile and desktop HTML files. | Drift and duplicate code. | One responsive component tree (D1). |
| A14 | The compact player is shown in its **active** state on first load of the home page. | Suggests music is playing / autoplay. | The bar appears only after the visitor chooses a song. |
| A15 | Brief example slugs `/surprise/memory-01`, `-02`, `song-01` are sequential. | A visitor can guess all surprises, ruining discovery. | Slugs get a random token: `candle-7k3q9x` (Part 9). Still not security. |
| A16 | Nav label **"Discover"** points to the closing section, and the closing screen is titled "Epilogue". | Inconsistent; "Discover" hints at hidden things. | Rename nav item to **Epilogue**. |
| A17 | Gallery mock numbers photos oddly (`memory-05` appears before `memory-04`). | Order bugs in data. | Display order comes from an explicit `order` field. |
| A18 | `darkMode: 'class'` is configured but both light and dark surfaces are explicit tokens. | Dead config. | Remove; surfaces are chosen per section. |
| A19 | Desktop "February preview" month list is plain `<span>`s (not interactive). | Looks clickable, isn't. | Becomes the real chapter navigation. |
| A20 | Hero copy ("Some moments deserve to stay forever.") differs from the brief tagline ("A private world of our memories."). | Copy decision, not a bug. | Keep both: headline = hero, tagline = link preview/meta. Ishan confirms (Part 17). |

### 2.4 Contrast check (computed from the palette; re-verify with a tool in QA)

| Foreground on background | Approx. ratio | Verdict |
|---|---|---|
| Warm ivory `#EDE3D4` on midnight `#160E12` | ≈ 15:1 | Excellent |
| Muted gold `#B99A65` on midnight | ≈ 7:1 | Good for labels and links on dark |
| Dusty neutral `#A68B86` on midnight | ≈ 6:1 | Good for secondary text on dark |
| `light-secondary` `#745A2C` on ivory | ≈ 5:1 | OK for 12 px uppercase labels on ivory |
| `light-on-surface-variant` `#57423E` on ivory | ≈ 7:1 | Good body-secondary on ivory |
| **Muted gold `#B99A65` on ivory** | ≈ 2:1 | **Never use as text on ivory** (the design correctly switches to `light-secondary`) |

Rule: text on ivory uses `light-primary`, `light-secondary`, `light-on-surface(-variant)` only. Gold is for lines, fills and text on dark.

---

## 3. Design system

### 3.1 Colour tokens

| Token | Hex | Role | Usage rule |
|---|---|---|---|
| `midnight` | `#160E12` | Base dark background | Hero, music, surprise, epilogue, footer |
| `deep-burgundy` | `#401B28` | Wine accent / elevated dark | Raised dark containers, light-primary |
| `muted-gold` | `#B99A65` | Accent | Rules, active states, primary button on dark, progress fills |
| `warm-ivory` | `#EDE3D4` | Light surface / light text | Reading surfaces, text on dark |
| `dusty-neutral` | `#A68B86` | Secondary neutral | Secondary text on dark, light-outline |
| `dark-surface-container-low/-/high` | `#21141A` / `#2A1820` / `#401B28` | Dark elevation steps | Cards, player, strips |
| `light-surface-container-low/-/high` | `#F4EDE2` / `#E4D7C5` / `#DACBB6` | Light elevation steps | Photo mats, gallery section |
| `dark-outline` / `-variant` | `#504447` / `#392D30` | Hairlines on dark | 1 px borders |
| `light-outline` / `-variant` | `#A68B86` / `#D4C2C6` | Hairlines on ivory | 1 px borders |

The palette stays "initial proposal" per the brief; tokens are CSS variables, so a later change is a one-file edit.

### 3.2 Typography

| Token | Family | Size / line | Weight | Use |
|---|---|---|---|---|
| `display-lg` | Cormorant Garamond | 64 / 68 (mobile 32 / 38) | 400 | Hero headline |
| `headline-lg` | Cormorant Garamond | 44 / 50 (mobile 30 / 36) | 400 | Section titles, epilogue |
| `headline-md` | Cormorant Garamond | 32 / 38 | 500 | Memory title, player title |
| `title-lg` | Cormorant Garamond | 24 / 30 | 500 | Photo captions, logo wordmark |
| `title-md` | Manrope | 16 / 24 | 500 | Small caption titles |
| `body-lg` | Manrope | 16 / 28 | 400 | Story text |
| `body-md` | Manrope | 14 / 23 | 400 | Support text |
| `label-lg` | Manrope | 12 / 16, tracking 1.8 px | 600 | Buttons, nav |
| `label-sm` | Manrope | 12 / 14, tracking 1.6 px | 500 | Metadata, captions |

Font files (self-hosted WOFF2, Latin subset including `é É — · “ ” ‘ ’`): Cormorant Garamond 400, 500, 400 italic; Manrope variable 400–600 (or three static weights). Preload only the two used above the fold (Cormorant 400, Manrope 400). `font-display: swap`. Use `tabular-nums` on dates and counters (already in the design).

### 3.3 Layout

| Token | Value |
|---|---|
| Page margin | 24 px mobile; `gutter-xl` (32 px) desktop |
| Gutters | xs 4, sm 8, md 16, lg 24, xl 32 |
| Section rhythm | `section` 48 px mobile, `section-lg` 72 px desktop |
| Breakpoints | default (mobile), `md` 768 px (tablet/desktop layout switch), `lg` 1024 px |
| Max widths | `max-w-7xl` home and gallery, `max-w-5xl` epilogue, `max-w-prose` for stories |
| Corners | `rounded-none` everywhere except round icon buttons and audio thumbs (`rounded-full`) |
| Safe areas | `viewport-fit=cover`; fixed bars add `env(safe-area-inset-bottom)` |

### 3.4 Motion

| Token | Duration | Easing | Use |
|---|---|---|---|
| `state-change` | 180 ms | `cubic-bezier(.25,.1,.25,1)` | Hover, focus, colour |
| `image-reveal` | 450 ms | `cubic-bezier(.22,1,.36,1)` | Image fade/scale-in after load |
| `story-expand` | 320 ms | `cubic-bezier(.2,0,0,1)` | Story sheet, menu overlay |

Rules (from the brief): animate **transform and opacity only**; never width/height/top/left; no blur/backdrop-filter on fixed bars; respect `prefers-reduced-motion` (durations drop to 0, effects off); route change = 180 ms opacity fade; gallery → memory uses the **View Transitions API** as progressive enhancement (React Router's `viewTransition` option; `view-transition-name` set only on the clicked photo) and falls back to a plain fade.

### 3.5 Icon mapping (Material Symbols → Lucide)

| Material | Lucide | | Material | Lucide |
|---|---|---|---|---|
| `menu` | `Menu` | | `music_note` | `Music` |
| `close` | `X` | | `auto_stories` | `BookOpen` |
| `arrow_back` | `ArrowLeft` | | `open_in_new` / "↗" | `ArrowUpRight` |
| `arrow_forward` / "→" | `ArrowRight` | | `play_arrow` | `Play` (`fill="currentColor"`) |
| `south` | `ArrowDown` | | `pause` | `Pause` |
| `expand_more` / `expand_less` | `ChevronDown` / `ChevronUp` | | `skip_previous` / `skip_next` | `SkipBack` / `SkipForward` (only if real) |
| `chevron_left` / `chevron_right` | `ChevronLeft` / `ChevronRight` | | (new) keep/favourite | `Heart` (via PulseHeart) |

Import icons individually (`import { Menu } from 'lucide-react'`) so the bundler tree-shakes the rest. Icon-only buttons always carry `aria-label`.

### 3.6 Tailwind theme (recommended: Tailwind v4 with the Vite plugin)

Port the Stitch config 1:1. `src/styles/theme.css`:

```css
@import "tailwindcss";

@theme {
  /* palette */
  --color-midnight: #160E12;
  --color-deep-burgundy: #401B28;
  --color-muted-gold: #B99A65;
  --color-warm-ivory: #EDE3D4;
  --color-dusty-neutral: #A68B86;

  --color-light-primary: #401B28;
  --color-light-on-primary: #EDE3D4;
  --color-light-secondary: #745A2C;
  --color-light-on-secondary: #FFFFFF;
  --color-light-surface: #EDE3D4;
  --color-light-surface-container-low: #F4EDE2;
  --color-light-surface-container: #E4D7C5;
  --color-light-surface-container-high: #DACBB6;
  --color-light-on-surface: #160E12;
  --color-light-on-surface-variant: #57423E;
  --color-light-outline: #A68B86;
  --color-light-outline-variant: #D4C2C6;

  --color-dark-primary: #B99A65;
  --color-dark-on-primary: #160E12;
  --color-dark-secondary: #A68B86;
  --color-dark-on-secondary: #160E12;
  --color-dark-surface: #160E12;
  --color-dark-surface-container-low: #21141A;
  --color-dark-surface-container: #2A1820;
  --color-dark-surface-container-high: #401B28;
  --color-dark-on-surface: #EDE3D4;
  --color-dark-on-surface-variant: #A68B86;
  --color-dark-outline: #504447;
  --color-dark-outline-variant: #392D30;

  /* fonts (serif fallback fixes audit A11) */
  --font-display: "Cormorant Garamond", Georgia, "Times New Roman", serif;
  --font-headline: var(--font-display);
  --font-title: var(--font-display);
  --font-body: "Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-label: var(--font-body);

  /* type scale */
  --text-display-lg: 64px;        --text-display-lg--line-height: 68px;  --text-display-lg--letter-spacing: -0.5px;  --text-display-lg--font-weight: 400;
  --text-display-lg-mobile: 32px; --text-display-lg-mobile--line-height: 38px; --text-display-lg-mobile--letter-spacing: -0.25px; --text-display-lg-mobile--font-weight: 400;
  --text-headline-lg: 44px;       --text-headline-lg--line-height: 50px; --text-headline-lg--letter-spacing: -0.25px; --text-headline-lg--font-weight: 400;
  --text-headline-lg-mobile: 30px;--text-headline-lg-mobile--line-height: 36px; --text-headline-lg-mobile--font-weight: 400;
  --text-headline-md: 32px;       --text-headline-md--line-height: 38px; --text-headline-md--font-weight: 500;
  --text-title-lg: 24px;          --text-title-lg--line-height: 30px;    --text-title-lg--font-weight: 500;
  --text-title-md: 16px;          --text-title-md--line-height: 24px;    --text-title-md--letter-spacing: 0.1px; --text-title-md--font-weight: 500;
  --text-body-lg: 16px;           --text-body-lg--line-height: 28px;     --text-body-lg--letter-spacing: 0.15px; --text-body-lg--font-weight: 400;
  --text-body-md: 14px;           --text-body-md--line-height: 23px;     --text-body-md--letter-spacing: 0.15px; --text-body-md--font-weight: 400;
  --text-label-lg: 12px;          --text-label-lg--line-height: 16px;    --text-label-lg--letter-spacing: 1.8px; --text-label-lg--font-weight: 600;
  --text-label-sm: 12px;          --text-label-sm--line-height: 14px;    --text-label-sm--letter-spacing: 1.6px; --text-label-sm--font-weight: 500;

  /* spacing */
  --spacing-gutter-xs: 4px;  --spacing-gutter-sm: 8px;  --spacing-gutter-md: 16px;
  --spacing-gutter-lg: 24px; --spacing-gutter-xl: 32px;
  --spacing-section: 48px;   --spacing-section-lg: 72px; --spacing-page-margin: 24px;

  /* radii */
  --radius-xs: 2px; --radius-sm: 4px; --radius-md: 8px; --radius-lg: 12px;

  /* easing */
  --ease-state-change: cubic-bezier(0.25, 0.1, 0.25, 1);
  --ease-image-reveal: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-story-expand: cubic-bezier(0.2, 0, 0, 1);
}

@utility duration-state-change { transition-duration: 180ms; }
@utility duration-image-reveal { transition-duration: 450ms; }
@utility duration-story-expand { transition-duration: 320ms; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

If Ishan prefers Tailwind v3, paste the Stitch `tailwind.config` into `tailwind.config.js` unchanged (and fix the font fallbacks). Either way the **utility class names in the Stitch HTML keep working**, so markup can be ported almost verbatim.

### 3.7 Core UI component inventory

From the Stitch `data-component-id` markers plus components the plan adds.

| Component | Source | Notes |
|---|---|---|
| `TypographyLabel`, `TypographyDisplay` | Stitch (`typography-label`, `typography-display`) | Thin wrappers over the type tokens |
| `ButtonPrimaryDark` | Stitch (`button-primary-dark`) | Gold fill, ivory on hover, sharp corners, `min-h-11` |
| `ButtonIcon` / `ButtonIconDark` | Stitch (`button-icon`, `-dark`) | 40 px visual, **44 px hit area** |
| `ButtonWithIcon` | Stitch (`button-with-icon`) | "Read the memory" trigger (`aria-expanded`, `aria-controls`) |
| `SiteHeader`, `NavOverlay`, `SiteFooter` | Home mocks | Overlay: focus trap, `Esc` closes, scroll lock |
| `ChapterNav` | Gallery mock (rewritten) | Link list from content; horizontal scroll with active centring |
| `Photo` (`<Picture>` wrapper) | New | `srcset`, AVIF/WebP, LQIP, aspect box, focal point, fade-in |
| `GalleryBlocks` | Gallery mock | Layout engine (Part 4, S3) |
| `MemoryHeader`, `MemoryMeta`, `SongStrip`, `StorySheet`, `PrevNext` | Memory mocks | |
| `SongStrip` / `PlayerSheet` / `CompactPlayerBar` | Music mock | Part 8 |
| `AudioNote` | Surprise mock | Real `<audio>` (own recordings only) |
| `HiddenQR` | New | Part 9 |
| `LetterBlock`, `SurpriseTemplate` | Surprise mock | Block-based composition |
| `FxGate`, `useEffectsTier`, `CalmToggle` | New | Part 5 |
| `NotFound`, `ChaptersIndex` | New | Part 4 |

---

## 4. Screens, routes and behaviour

### 4.1 Route table

| Route | Screen | Loaded | Notes |
|---|---|---|---|
| `/` | Home | Eager | Hero, Journey, Chapters rail, Featured chapter, Wall of Us, Epilogue teaser |
| `/memories` | Chapters index | Lazy | Grid/rail of chapters (new) |
| `/memories/:month` | Month gallery | Lazy | `:month` = `2026-02` (display "February 2026") |
| `/memories/:month/:id` | Memory view | Lazy | `:id` = stable memory slug |
| `/epilogue` | Epilogue | Lazy | |
| `/surprise/:slug` | Hidden surprise | Lazy, separate chunk | Unlisted, `noindex`, not linked from any nav |
| `/admin/` | Decap CMS | Static HTML | Not part of the React bundle |
| `*` | Not found | Eager (tiny) | Themed, reveals nothing about hidden routes |

Global behaviours: scroll restoration per route; route change = 180 ms fade; `scroll-margin-top` on anchored sections to clear the fixed header (64 px mobile / 80 px desktop); smooth anchor scrolling only when motion is allowed; `document.title` set per route (e.g. `February 2026 · US — 2026`).

### 4.2 S1 · Home `/`

**Sources:** `us_2026_mobile_homepage.html`, `us_2026_desktop_homepage.html`.

Section order (top to bottom):

1. **Opening / Invitation (hero).** Full-bleed photo (`min-h-svh`), gradient to midnight, label "A PRIVATE COLLECTION", display headline with italic gold emphasis, support line, primary button "Explore Our Memories" (scrolls to Journey, or goes to `/memories`), "Scroll" cue.
   - LCP rule: hero photo is **not** lazy, `fetchpriority="high"`, preloaded AVIF at the right width; headline animation must not delay the image.
   - Effects: **SplitText** (headline), **ParticleRays** (desktop `full` tier only).
2. **Our Journey** (ivory). Label "SIX MONTHS — 2026", headline, intro paragraph (Ishan's words; mock text is placeholder), **stats row** (CountUp: months · moments · songs), "Prelude" framed photo, "Next chapter" link.
   - Effects: **CountUp**.
3. **Chapters rail.** One **FlipCard** per month that has memories; front = month cover + "FEBRUARY"; back = chapter title, count, "Open chapter →". Horizontal scroll-snap on mobile, grid on desktop.
   - Effects: **FlipCard**.
4. **Featured chapter preview.** The desktop mock's February grid (4 photos). On mobile show 2 photos plus "See the whole chapter".
5. **Wall of Us** (dark). Slow-drifting tilted photo wall linking to memories.
   - Effects: **DriftWall** (`full` tier; static 3-column grid fallback).
6. **Epilogue teaser** (dark). Short closing line and link to `/epilogue`.
7. **Footer.** "US — 2026 · ISHAN & SUGANTHI" / "A PRIVATE ARCHIVE".

Header: wordmark left; nav right. Desktop: inline `Memories · Our Journey · Epilogue`. Mobile: menu button opens the full-screen overlay (`story-expand` timing, focus trap, `aria-expanded`). A small **Effects** toggle (Calm mode) lives in the overlay footer and in the desktop footer.

Compact player bar: absent until a song is chosen (audit A14). When present, `main` gets bottom padding equal to the bar height plus safe-area inset (CSS variable `--player-h`).

Acceptance: hero LCP ≤ 2.5 s on Slow 4G emulation; no horizontal scroll at 320 px; chapters rail keyboard-reachable; Calm mode removes every effect on this page.

### 4.3 S2 · Chapters index `/memories` (new)

Purpose: the "Memories" nav target. Reuses the Chapters rail as a full grid (2 columns mobile, 3 desktop). Chapter numbers are derived from the sorted list of published months (`CHAPTER 01`, `02`...). A month with zero published memories never appears.

### 4.4 S3 · Month gallery `/memories/:month`

**Source:** `monthly_memory_gallery_feb_2026.html` (light theme).

- Sticky header: wordmark + menu. Below it, `ChapterNav` (links, active month in `label-lg` with a 2 px underline, `aria-current="page"`, horizontal scroll, active item auto-centred).
- Month editorial header: `CHAPTER 02`, `06 PHOTOGRAPHS`, month title, month intro (Ishan's words; hidden if empty).
- Gallery: **layout engine** assigns an editorial pattern per photo from its aspect ratio so Ishan never hand-places 55 photos.

Mobile patterns (from the mock):

| Block | Aspect | Layout |
|---|---|---|
| `full` | 3:4 | Full width, caption row (title left, `DD . MM` right) |
| `offset` | 4:3 | Full width with left or right inset (`pl-gutter-lg` / `pr-gutter-lg`), alternates each time |
| `pair` | 2:3 + 3:4 | `grid-cols-12`, spans 7 + 5, bottom-aligned, small caption |
| `wide` | 16:9 | Full width cinematic |

```js
// src/lib/layout.js — photos are already sorted by `order`
export function buildBlocks(photos) {
  const blocks = [];
  let side = 'left';
  for (let i = 0; i < photos.length; ) {
    const p = photos[i];
    const r = p.width / p.height;
    const next = photos[i + 1];
    const prev = blocks.at(-1)?.kind;

    if (p.layoutHint && p.layoutHint !== 'auto') {
      blocks.push({ kind: p.layoutHint, side, items: [p] }); i += 1;
    } else if (r >= 1.6) {
      blocks.push({ kind: 'wide', items: [p] }); i += 1;
    } else if (r >= 1.15) {
      blocks.push({ kind: 'offset', side, items: [p] });
      side = side === 'left' ? 'right' : 'left'; i += 1;
    } else if (next && next.width / next.height < 1.15 && prev !== 'pair') {
      blocks.push({ kind: 'pair', items: [p, next] }); i += 2;
    } else {
      blocks.push({ kind: 'full', items: [p] }); i += 1;
    }
  }
  return blocks;
}
```

Desktop (`md:`+): same sequence rendered in a 12-column grid with repeating spans `5/7` then `4/8` and vertical stagger (`md:pt-12`, `md:pt-8`) exactly as in the desktop mock; `wide` blocks span 8 or 12.

- **Cropping:** the aspect box uses `object-cover`; `object-position` comes from each photo's `focus` (x, y %) so faces are never cut. Default `50% 40%`.
- **Captions:** shown only if a `title` or `caption` exists; otherwise just the date/number (never invented text).
- **Loading:** first 2 photos eager (`decoding="async"`), the rest lazy; each block uses `content-visibility: auto` with `contain-intrinsic-size` from the aspect ratio to cut layout work on long months.
- **Desktop cursor:** TargetCursor labels photos "View" (fine pointers only).
- **Hidden QR:** a photo with `surprise.placement = "plate"` gets a real `<HiddenQR>` (Part 9).

Acceptance: 55-photo month performs at ≥ 55 fps while scrolling on the test Android phone; CLS ≤ 0.05; a month with 1 photo or 7 photos both look finished.

### 4.5 S4 · Memory view `/memories/:month/:id`

**Source:** `individual_memory_view.html`.

- Header: left "← February" (to chapter), centre `01 / 06` (position within the month, tabular numbers), right close (history back, fallback chapter).
- Photo (3:4 on mobile; on desktop a two-column layout: photo left, meta/story right, `max-w-6xl`).
- Meta: date label (`08 FEBRUARY 2026`), optional title.
- **Song strip** (only if a song is attached): title, artist, "Spotify" link (`ArrowUpRight`); tapping the strip opens the Player sheet (Part 8).
- **"Read the memory"** button (only if a story exists), opens S5.
- Footer: Previous / Next. Swipe left/right (pointer events, 60 px threshold), `←` `→` keys; the next and previous photos are preloaded as soon as the current one is shown.
- Effects: **FocusLens** on photos flagged `lens: true`; **PulseHeart** to "keep" a memory (stored in `localStorage`, no count shown); **TargetCursor** (desktop).
- Shared-element transition from the gallery (View Transitions API, progressive enhancement).

### 4.6 S5 · Story sheet (state of S4)

**Source:** `expanded_memory_story.html`.

- The photo compresses to a 16:9 strip; an ivory sheet with a 2 px gold top border slides up (`story-expand`, transform only). Header row: date label + title left, "Hide" right. Article uses `body-lg` in `max-w-prose`. Song footer on ivory (title · artist, "Spotify" link).
- Story text is Markdown from the CMS, rendered as paragraphs, **original wording preserved**. If there is no story, the "Read the memory" button and the sheet do not exist.
- A11y: sheet is a labelled region; the trigger has `aria-expanded`/`aria-controls`; `Esc` or "Hide" closes and returns focus to the trigger.

### 4.7 S6 · Music experience (global)

**Source:** `music_experience.html`. Full behaviour in Part 8. UI states: **Song strip** (in memory view) → **Player sheet** ("OUR SOUNDTRACK", artwork = the paired memory photo, title, artist, "PAIRED WITH FEBRUARY 2026", official Spotify embed + "Open in Spotify") → **Compact bar** (bottom, only after a song is chosen).

### 4.8 S7 · Hidden surprise `/surprise/:slug`

**Source:** `hidden_surprise.html` (dark).

Composed from **blocks**, so each QR can open a different experience:

| Block | Mock element | Present when |
|---|---|---|
| `Found` header | "FOUND MOMENT" + "Just for the two of us." | Always (copy from the surprise file, mock copy is a placeholder) |
| `Photo` | "UNSEEN FRAME" figure | `photo` set. Presentation: `plain`, `halftone` (**HalftoneReveal**), or `holo` (**HoloCard**) |
| `Voice` | VOICE NOTE player | `audio` set (real `<audio>`, `preload="none"`) |
| `Song` | Song association | `song` set |
| `Letter` | "A PRIVATE NOTE" ivory card, "— Ishan" | `letter` set. Opens via **HoldButton** ("Hold to open") or **PaperCrumple** (COULD) |

- Optional 2.5 s ambient intro with **Heatwave** (COULD, then unmounted).
- "Return to archive" link goes to `/memories` (never to a page that lists the other surprises).
- `noindex`; no analytics; unknown slug → Not found.

### 4.9 S8 · Epilogue `/epilogue`

**Source:** `closing_anniversary.html`.

- Header: wordmark + `EPILOGUE`. Label `SIX MONTHS`, headline ("To all the moments we've lived, and all the ones still waiting." is the mock's copy; Ishan confirms), large closing photo (3:4 mobile, side-by-side desktop).
- **Anniversary note:** shown only if written; reveals with **HoldButton** ("Hold to open") so reading it is a small ritual.
- Keepsake: a **HoloCard** with both names and the confirmed date (only once the date is supplied).
- "Kept moments": a small grid of the memories Suganthi hearted (device-local; hidden if none).
- Closing line "Our story continues." in display italic with a short gold rule.
- COULD: **SplashCursor** (desktop only, contained to this section).
- Book hint: none by default. Any hint is a content decision for Ishan (Part 17).

### 4.10 S9 · Not found `*` (new)

Dark screen, wordmark, "This page isn't part of the archive." (neutral wording), button back to home. Must not hint that hidden routes exist.

---

## 5. React Bits effects: where, how, and under what limits

### 5.1 Philosophy

The site has **three moments** that earn real spectacle: **Arrival** (hero), **Discovery** (surprises) and **Farewell** (epilogue). Everywhere else the design stays calm and the effects are small, tactile touches. Rules:

1. At most **one canvas/WebGL effect mounted at a time** (WebGL contexts are limited and expensive on phones).
2. Effects **mount only while near the viewport** and unmount when scrolled away (stops their render loops).
3. Every effect has a **fallback** (static image or plain markup) and respects Calm mode and `prefers-reduced-motion`.
4. Everything is **lazy-loaded** (`React.lazy`) so none of it is in the initial bundle.
5. If an effect fails the performance gate (5.7) it is **demoted a tier**, no debate.

### 5.2 Assignment matrix

| # | Component | Where it is used | Role | Tier | Cost | Fallback |
|---|---|---|---|---|---|---|
| 13 | **SplitText** | Hero headline, chapter titles, epilogue headline | Elegant text arrival | A (SHOULD) | Low | Static text |
| 14 | **CountUp** | Journey stats row | "6 months · N moments · N songs" | A | Low | Final number |
| 7 | **FlipCard** | Chapters rail / index | Chapter cards: cover ↔ details + link | A | Low–Med | Plain linked card |
| 5 | **HoldButton** | Epilogue note; surprise letter | "Hold to open" ritual | A | Low | Normal button |
| 2 | **FocusLens** | Memory view (flagged photos); lens-style QR reveal | Magnify details | A | Med | Plain image |
| 12 | **TargetCursor** | Desktop gallery + memory view | Editorial cursor with labels ("View") | A (desktop only) | Low | Native cursor |
| 8 | **PulseHeart** | Memory view | "Keep this memory" (local favourites) | A | Low | Static heart button |
| 10 | **HalftoneReveal** | Surprise photo (`presentation: halftone`) | Rub/drag to reveal the unseen photo | B (COULD) | Med–High | Plain figure |
| 4 | **HoloCard** | Epilogue keepsake; surprise photo (`presentation: holo`) | Foil collectible card | B | Med | Plain framed card |
| 9 | **DriftWall** | Home "Wall of Us" | Cinematic drifting wall of thumbnails | B | Med–High | Static grid |
| 1 | **ParticleRays** | Home hero, desktop only | Light rays through the window | B | **High** | Nothing (photo only) |
| 3 | **Heatwave** | Surprise intro (≤ 2.5 s) | Warm shimmer on discovery | C (LATER) | High | Fade-in |
| 6 | **PaperCrumple** | Surprise letter (alternative to HoldButton) | Crumpled paper you smooth open | C | High (3D) | HoldButton |
| 11 | **SplashCursor** | Epilogue, desktop only | Fluid ink trail | C | **High** (fullscreen GPU) | Nothing |

Recommended v1 cut: ship **Tier A**, add **Tier B** one by one, in the order HoloCard → HalftoneReveal → DriftWall → ParticleRays, only while the budget stays green. Tier C is documented so nothing is forgotten, but SplashCursor is the first thing to drop.

### 5.3 Per-component specification (palette-adjusted props)

Props below start from the supplied examples and are re-coloured to the palette. Prop names come from the supplied snippets; verify against the vendored source after install.

**SplitText**
```jsx
<SplitText text="Some moments deserve to" effect="rise" splitType="words"
  delay={60} duration={0.9} trigger="view" threshold={0.2}
  className="font-display text-display-lg-mobile md:text-display-lg text-warm-ivory" />
<SplitText text="stay forever." effect="rise" splitType="words" delay={60}
  className="font-display italic text-display-lg-mobile md:text-display-lg text-muted-gold" />
```
Split by **words** (not chars) to keep DOM small. The design's italic gold emphasis needs two segments (above) or a small change to the vendored component to accept rich segments. The full sentence stays in an `aria-label`/visually hidden text so screen readers read it once. Never delay the LCP image; if the headline would be the LCP element, skip the animation on first paint.

**CountUp**
```jsx
<CountUp from={0} to={stats.months} duration={1.2} trigger="view" easing="easeOut"
  className="font-display text-headline-lg text-light-on-surface" />
```
Three stats come from content (months with memories, published photos, attached songs). A "days together" stat only appears once `site.anniversaryDate` is confirmed.

**FlipCard** (chapter card)
```jsx
<FlipCard width={232} height={310} radius={2} axis="y" flipOnClick draggable={false}
  tilt={fine} tiltMax={6} glare glareOpacity={0.12} hoverScale={1.02} perspective={1100}
  background="#2A1820" color="#EDE3D4" shadow={false}
  front={<ChapterFront month cover />} back={<ChapterBack title count to={`/memories/${key}`} />} />
```
The back always contains a real `<Link>` ("Open chapter"). The card must be keyboard operable (Enter/Space flips). On touch, tilt is off.

**HoldButton** (letter / note)
```jsx
<HoldButton onHold={reveal} doneLabel="Opened"
  backgroundColor="#2A1820" fillColor="#B99A65" textColor="#EDE3D4" fillTextColor="#160E12"
  size="md" radius={0} fillDirection="right" holdTime={1600} releaseTime={200}
  pressScale={0.98} wave={false} glow={false} resetAfter={1200}>
  Hold to open
</HoldButton>
```
Accessibility: hold gestures are hard for some people. Provide an alternative path (pressing **Enter/Space** for the full hold duration works; additionally a visually-hidden "Open the letter" button that reveals immediately). With reduced motion the fill animation becomes a plain progress bar.

**FocusLens**
```jsx
<FocusLens src={photo.display} alt={photo.alt} zoom={2.2} diameter={132}
  refraction={0.6} dispersion={0.2} softness={0.2}
  width={containerWidth} aspectRatio="3 / 4" radius={0} showBadge={false} />
```
`width` is numeric in the sample: measure the container (ResizeObserver) and pass it. Use the **display** variant (≈ 1600 px wide), not the thumbnail, so the zoom stays crisp. Only on photos flagged `lens: true`. The lens is also the mechanism for the **lens-revealed QR** placement (Part 9).

**TargetCursor**
```jsx
{finePointer && <TargetCursor hideDefaultCursor parallaxOn spinDuration={2.4} size={34}
  cornerSize={10} thickness={2} padding={8} cursorColor="#EDE3D4"
  cursorColorOnTarget="#B99A65" blendMode="difference" matchRadius showLabel clickEffect />}
// targets: className="cursor-target" data-cursor-label="View"
```
Render only when `(hover: hover) and (pointer: fine)`. Test `blendMode`: if "difference" makes foil/lens colours look wrong, use normal blending. Keyboard focus styles must remain visible (the custom cursor never replaces `:focus-visible`).

**PulseHeart**
```jsx
<PulseHeart showCount={false} defaultLiked={kept} onChange={(liked) => toggleKept(id, liked)}
  size={40} idleOutline likedColor="#B99A65" idleColor="#A68B86"
  pillColor="#2A1820" textColor="#EDE3D4" duration={480} />
```
Gold instead of red keeps the "not overloaded with hearts" rule. Kept memories are stored in `localStorage` (this device only; Ishan cannot see them), listed in "Kept moments" on the epilogue. Wrap storage access in `try/catch`.

**HalftoneReveal** (surprise photo)
```jsx
<HalftoneReveal src={photo.display} mode="mono" shape="dot" cellSize={7} angle={45}
  inkColor="#EDE3D4" paperColor="#160E12" accentColor="#B99A65"
  revealRadius={150} softness={0.6} linger={1.4} contrast={1.1} clickBurst intro />
```
Touch: dragging reveals; tapping triggers the burst. If the visitor hasn't interacted after ~6 s, trigger a full reveal so nobody is stuck. Reduced motion / Calm mode: show the plain photo.

**HoloCard** (keepsake / unseen frame)
```jsx
<HoloCard image={keepsake} alt="Our six-month keepsake" preset="bursts"
  foilColor="#B99A65" intensity={0.55} glare={0.35} edgeSparkle={0.5}
  tiltMax={10} hoverScale={1.02} radius={4} width={300} idle shadow />
```
The keepsake image is a designed card (photo + thin gold frame + "US — 2026" + date), exported once as AVIF/WebP. Tone intensity down so it feels like gold foil on a print, not a trading card.

**DriftWall** (Wall of Us)
```jsx
<div style={{ height: 'min(70svh, 640px)' }}>
  <DriftWall items={thumbs /* ≤ 18, each {image, title, href} */}
    columns={isDesktop ? 5 : 3} tileWidth={isDesktop ? 200 : 120} tileHeight={isDesktop ? 132 : 84}
    gap={14} tilt={12} turn={-10} perspective={1200} depth={80} speed={28}
    direction="up" variance={0.4} parallax={0.4} lift={40} fade={0.6} dim={0.6}
    overlayColor="#160E12" radius={2} pauseOnHover grayscale={false} />
</div>
```
Use **thumbnails only** (≈ 20 KB each) and at most 18 unique tiles (the wall repeats them). Mount in view only; pause when the tab is hidden. Overlay a centred "All of us" title.

**ParticleRays** (hero ambience, desktop `full` tier)
```jsx
<ParticleRays color="#B99A65" particleColor="#EDE3D4" angle={0} spread={1}
  particleCount={2800} sparkle={0.6} rippleStrength={0.6} intro introDuration={2}
  intensity={0.5} length={1} originX={0.8} rayCount={8} particleSize={1} speed={0.6}
  hoverRadius={0.16} lightMode={false} />
```
The supplied sample uses 16,500 particles; **cap at ~2,500–3,000**. Mount after the hero image has painted (`requestIdleCallback`), sit above the photo gradient, behind the text, `pointer-events: none`. Off on mobile and on `lite`/`off` tiers.

**Heatwave** (surprise intro, LATER)
```jsx
<Heatwave colors={["#160E12","#401B28","#B99A65","#A68B86","#EDE3D4"]} source="bottom"
  heat={0.6} speed={0.7} fill={0.2} haze={0.2} grain={0.2} opacity={0.5}
  mouseInteraction={false} clickWave={false} intro />
```
Shown for ~2.5 s behind "FOUND MOMENT", then cross-fade out and unmount. The default sample colours (purples/greens) don't match the palette, so always override.

**PaperCrumple** (letter alternative, LATER)
```jsx
<PaperCrumple src="/img/letter-paper.webp" alt="Folded letter" width={360} height={360}
  sceneHeight={340} releaseBehavior="restore" crumpleAmount={0.8} paperColor="#EDE3D4"
  paperTexture={0.2} draggable returnToOrigin imageFit="contain" lightIntensity={1.6} shadow />
```
Likely 3D (heavy): its own lazy chunk on one route; never on the same page as another canvas effect.

**SplashCursor** (epilogue, desktop, LATER)
```jsx
<SplashCursor rainbow={false} size={0.8} force={0.8} swirl={2} trail={0.8}
  intensity={0.5} glow={0} quality="low" contained />
```
Colours: if `rainbow={false}` doesn't give a gold/wine tint, edit the vendored shader constants to the palette. Disabled unless Lighthouse and INP remain green with it mounted. This is the **first effect to cut**.

### 5.4 Installing and vendoring (all are copy-in, you own the code)

```bash
npx shadcn@latest init            # creates components.json; pick JavaScript + plain CSS
# add the React Bits registry to components.json per the React Bits docs:
#   "registries": { "@react-bits": "https://reactbits.dev/r/{name}.json" }
npx shadcn@latest add @react-bits/SplitText-JS-CSS
# repeat one component at a time, commit after each
```
Rules: (1) install **one at a time** and check the bundle report after each; (2) move/alias each into `src/components/fx/<Name>/`; (3) wrap it in a project component (`HeroHeadline`, `WallOfUs`...) so pages never import vendor code directly; (4) record any edits in `src/components/fx/CHANGES.md`; (5) **dependency audit**: some effects pull extra packages (animation or WebGL libraries). Each such package must be approved before it stays, and the effect that needs it must stay in its own lazy chunk. If an effect needs a heavy library only for itself, that is a reason to demote it.

### 5.5 The effects governor

Tiers: **full** (everything enabled), **lite** (Tier A only, no canvas/WebGL), **off** (no effects).

| Signal | Result |
|---|---|
| `prefers-reduced-motion: reduce` | `off` |
| `navigator.connection.saveData === true` | `off` |
| Visitor toggled **Calm mode** (persisted) | `off` |
| `deviceMemory ≤ 3` or `hardwareConcurrency ≤ 4` (Chromium only) | `lite` |
| No usable WebGL (caught on mount error) | that effect falls back |
| Otherwise | `full` |

`deviceMemory` is not available on iOS Safari/Firefox, so those default to `full`; Calm mode is the safety valve and is visible to the visitor (in the menu) so a laggy phone can always be fixed in one tap.

```js
// src/hooks/useEffectsTier.js
import { useSyncExternalStore } from 'react';

const KEY = 'us:calm';
const listeners = new Set();
const read = () => {
  try { if (localStorage.getItem(KEY) === '1') return 'off'; } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
  if (navigator.connection?.saveData) return 'off';
  const mem = navigator.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return mem <= 3 || cores <= 4 ? 'lite' : 'full';
};
let snapshot = read();
export const setCalm = (on) => {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
  snapshot = read(); listeners.forEach((l) => l());
};
export const useEffectsTier = () =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => snapshot);
```

```jsx
// src/components/fx/FxGate.jsx — mounts children only when allowed AND near the viewport
import { Suspense, useEffect, useRef, useState } from 'react';
import { useEffectsTier } from '@/hooks/useEffectsTier';

const RANK = { off: 0, lite: 1, full: 2 };

export default function FxGate({ minTier = 'lite', fallback = null, rootMargin = '200px', className, children }) {
  const tier = useEffectsTier();
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [rootMargin]);

  const allowed = RANK[tier] >= RANK[minTier];
  return (
    <div ref={ref} className={className}>
      {allowed && near ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}

// usage (lazy component created at module scope):
// const DriftWall = lazy(() => import('@/components/fx/DriftWall'));
// <FxGate minTier="full" fallback={<StaticWall />}><DriftWall {...props} /></FxGate>
```

Additional rules: pause or unmount effects when `document.hidden`; wrap each effect in an error boundary that renders its fallback; never mount two canvas effects in the same viewport.

### 5.6 Effect-to-page budget

| Page | Allowed simultaneously |
|---|---|
| Home | SplitText + CountUp + FlipCards always; **one** of ParticleRays (hero) / DriftWall (wall), since they are never in view together |
| Gallery | TargetCursor (desktop) only |
| Memory view | FocusLens, PulseHeart, TargetCursor |
| Surprise | One of Heatwave (intro) → then HalftoneReveal **or** HoloCard **or** PaperCrumple; HoldButton |
| Epilogue | HoloCard, HoldButton, SplitText; SplashCursor (LATER, desktop) |

### 5.7 Performance gate per effect

Before an effect is accepted into `main`:

1. Lighthouse mobile run with the effect mounted: Performance ≥ 90, TBT not worse than +100 ms vs. without it.
2. INP ≤ 200 ms during interaction (DevTools Performance panel, 4× CPU slowdown).
3. ≥ 50 fps sustained for 10 s on the mid-range Android test phone.
4. Its chunk is separate and ≤ the budget in Part 11.
5. Calm mode and reduced-motion produce the fallback with no layout shift.

Fail any item → demote one tier (B → C, C → removed) and note it in `CHANGES.md`.

---

## 6. Content model and Decap CMS

### 6.1 Principle

**Decap manages words; Sharp manages pixels.** Stories, titles, captions, dates, song links and surprise copy are edited as small text files (via Decap or any editor). Photos are prepared by a script and referenced by id. No large binaries flow through the CMS.

### 6.2 Content folders

```
content/
├── site.md                  # global copy and settings
├── months/2026-02.md        # one per chapter that has memories
├── memories/corner-table.md # one per memory (a memory = 1+ photos)
├── songs/la-vie-en-rose.md  # one per song
└── surprises/candle-7k3q9x.md
```

A generation script (`npm run content`) validates these and writes **one** file, `src/data/content.generated.json`, that the app imports. No Markdown parsing happens in the browser.

### 6.3 Schemas

**`content/site.md`**
```yaml
---
anniversaryDate: null          # ISO date once confirmed (e.g. 2026-07-01). null → no date/countdown/days stat anywhere
hero: { label: "", headline: "", emphasis: "", support: "" }
journey: { intro: "", note: "" }
epilogue: { headline: "", note: "", closingLine: "" }
nav: { memories: "Memories", journey: "Our Journey", epilogue: "Epilogue" }
---
```

**`content/months/2026-02.md`**
```yaml
---
month: "2026-02"
published: true
title: ""            # optional override; default "February 2026"
intro: ""            # Ishan's words; hidden if empty
cover: "2026-02/01-corner-table"   # photo id used on chapter cards
---
```

**`content/memories/corner-table.md`**
```yaml
---
id: corner-table              # permanent slug; never rename once linked
published: true
date: 2026-02-08
order: 1                      # order inside the month
title: ""                     # optional
caption: ""                   # optional one-liner under the thumbnail
photos:
  - id: "2026-02/01-corner-table"
    alt: ""                   # REQUIRED, describes the photo
    focus: { x: 50, y: 35 }   # optional object-position, percent
    lens: false               # enable FocusLens on this photo
    layoutHint: auto          # auto | full | offset | pair | wide
song: la-vie-en-rose          # optional (id of songs/*.md)
surprise:                     # optional hidden QR (Part 9)
  slug: "candle-7k3q9x"
  placement: plate            # plate | lens | baked
  corner: bottom-right
---
Optional story in Markdown. Ishan's original wording. Leave the body empty if there is no story yet.
```

**`content/songs/la-vie-en-rose.md`**
```yaml
---
id: la-vie-en-rose
title: ""
artist: ""
spotifyTrackId: ""      # the id after /track/ in the Spotify URL
---
```

**`content/surprises/candle-7k3q9x.md`**
```yaml
---
slug: "candle-7k3q9x"
published: true
heading: ""             # "FOUND MOMENT" title line
photo: { id: "surprises/candle", alt: "", presentation: plain }   # plain | halftone | holo
audio: { src: "/audio/candle-note.m4a", durationSec: 48 }          # optional, owned recording
song: ""                # optional song id
letter: { reveal: hold }  # hold | crumple | open ; body below
---
Letter body in Markdown. Signature rendered by the template ("— Ishan").
```

### 6.4 Rendering rules (audit A8)

- Every optional block renders **only if its field has content**. No placeholders, no "coming soon".
- Stories are never auto-generated or auto-attached.
- Sample text from the Stitch mocks lives in `content/_samples/` for development only and is excluded from the build.

### 6.5 Content lint (`npm run content:lint`, runs in `prebuild`)

Fails the build if:

1. any photo lacks `alt`; 2. a memory references a missing photo id, song id, or surprise; 3. a published month has no published memories; 4. any text contains `[ ` placeholder brackets, `Lorem`, or a string from the samples list; 5. two surprises share a slug; 6. a surprise slug matches `/^(memory|song|photo|letter)-\d+$/` (guessable); 7. `anniversaryDate` is `null` but copy references a countdown; 8. any `.md` file contains a secret-looking token.

### 6.6 Decap configuration (`public/admin/config.yml`)

```yaml
backend:
  name: github
  repo: <your-user>/us-2026
  branch: main
local_backend: true            # use `npx decap-server` while editing locally (no OAuth needed)
publish_mode: simple
media_folder: public/uploads   # only small files (audio notes, keepsake art); photos use the Sharp pipeline
public_folder: /uploads

collections:
  - name: memories
    label: Memories
    folder: content/memories
    extension: md
    create: true
    slug: "{{slug}}"
    sortable_fields: ["date", "order"]
    fields:
      - { name: id,        label: ID (permanent), widget: string }
      - { name: published, label: Published, widget: boolean, default: true }
      - { name: date,      label: Date, widget: datetime, time_format: false, date_format: "YYYY-MM-DD", format: "YYYY-MM-DD" }
      - { name: order,     label: Order in month, widget: number, value_type: int }
      - { name: title,     label: Title, widget: string, required: false }
      - { name: caption,   label: Caption, widget: string, required: false }
      - name: photos
        label: Photos
        widget: list
        fields:
          - { name: id,  label: Photo ID (from media-src filename), widget: string }
          - { name: alt, label: Alt text, widget: string }
          - { name: lens, label: Magnifier lens, widget: boolean, default: false }
          - { name: layoutHint, label: Layout, widget: select, options: [auto, full, offset, pair, wide], default: auto }
      - { name: song, label: Song, widget: relation, collection: songs, search_fields: [title, artist], value_field: id, display_fields: [title], required: false }
      - { name: body, label: Story (Markdown, original wording), widget: markdown, required: false }
  # + collections for months, songs, surprises, site (same pattern)
```

`public/admin/index.html` loads Decap from its CDN script tag (not bundled into the site). **Authentication decision (Part 17):** for v1 use **local backend only** (Ishan edits on his own machine, commits and pushes; Vercel redeploys). A hosted login on Vercel requires a small OAuth helper function for GitHub, which adds a tiny serverless piece the brief wanted to avoid; defer to Phase 7 and only if Ishan wants to edit from other devices. (Sveltia CMS is a Decap-compatible alternative with simpler GitHub sign-in; evaluate only if hosted editing is required.)

---

## 7. Media pipeline (Sharp)

### 7.1 Folders and naming

```
media-src/                 # gitignored, masters live here (and in a cloud backup)
└── 2026-02/
    ├── 01-corner-table.jpg
    └── 02-golden-hour.jpg
public/img/                # generated, committed (small), content-hashed filenames
src/data/images.manifest.json   # generated, committed
```

- Masters: export from the phone/camera at **≤ 2400 px long edge**, JPEG quality ~85. Photo id = `<month>/<file-stem>` (e.g. `2026-02/01-corner-table`).
- Use stable, descriptive, **non-sensitive** filenames (no names, places, phone numbers).

### 7.2 Script (`scripts/images.mjs`, run with `npm run images`)

For each master:

1. `sharp(file).rotate()` to apply EXIF orientation. **Strip all metadata** (default behaviour; never call `withMetadata`) so GPS location and device info never reach the public site.
2. Read width/height, compute a dominant colour and a **16 px-wide blurred WebP data URI** (LQIP, ≈ 300–500 bytes).
3. Produce variants (never upscale):

| Variant | Width | Formats | Target size | Used for |
|---|---|---|---|---|
| `thumb` | 480 | AVIF + WebP | 30–70 KB | Gallery blocks, wall tiles, chapter covers |
| `display` | 960 | AVIF + WebP | 150–350 KB | Featured blocks, memory view (mobile) |
| `large` | 1600 | AVIF + WebP | ≤ 450 KB | Memory view (desktop / retina), FocusLens, hero |

4. Name files with a content hash: `corner-table.3fa9c1d2-960.avif` so they can be cached forever.
5. Skip unchanged masters (compare master hash against the manifest) so re-runs take seconds.
6. Write `images.manifest.json`:

```json
{
  "2026-02/01-corner-table": {
    "width": 3024, "height": 4032, "dominant": "#3a2a24",
    "lqip": "data:image/webp;base64,...",
    "files": {
      "480":  { "avif": "/img/corner-table.3fa9c1d2-480.avif",  "webp": "/img/corner-table.3fa9c1d2-480.webp"  },
      "960":  { "avif": "/img/corner-table.3fa9c1d2-960.avif",  "webp": "/img/corner-table.3fa9c1d2-960.webp"  },
      "1600": { "avif": "/img/corner-table.3fa9c1d2-1600.avif", "webp": "/img/corner-table.3fa9c1d2-1600.webp" }
    }
  }
}
```

Suggested encoder settings (tune against real photos): AVIF `quality 55–60, effort 4`; WebP `quality 78`. Budgets are **targets**; important photos may go larger (brief §6.1).

### 7.3 The `<Photo>` component

```jsx
// src/components/Photo.jsx
export default function Photo({ id, alt, sizes, ratio, focus, priority = false, className }) {
  const img = manifest[id];
  const set = (fmt) => Object.entries(img.files).map(([w, f]) => `${f[fmt]} ${w}w`).join(', ');
  return (
    <div className={`relative overflow-hidden bg-light-surface-container ${className ?? ''}`}
         style={{ aspectRatio: ratio ?? `${img.width} / ${img.height}`, backgroundColor: img.dominant,
                  backgroundImage: `url(${img.lqip})`, backgroundSize: 'cover' }}>
      <picture>
        <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
        <img src={img.files['960'].webp} alt={alt} width={img.width} height={img.height}
             loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
             decoding="async"
             style={{ objectPosition: focus ? `${focus.x}% ${focus.y}%` : '50% 40%' }}
             className="h-full w-full object-cover opacity-0 transition-opacity duration-image-reveal ease-image-reveal"
             onLoad={(e) => e.currentTarget.classList.remove('opacity-0')} />
      </picture>
    </div>
  );
}
```
(Images that are already cached call `onLoad` late or never in some browsers: also check `img.complete` in a ref callback.) The aspect box prevents layout shift; `sizes` strings are defined per block (e.g. `full`: `(min-width:768px) 40vw, 100vw`).

### 7.4 Delivery and caching

Vercel CDN serves `/img/*` and `/fonts/*` with `Cache-Control: public, max-age=31536000, immutable` (safe because filenames are hashed). Full-size images load only when a visitor opens a memory; galleries use `thumb`. No preloading of other months.

### 7.5 When to revisit

Add Cloudinary/ImageKit only if uploads must go live without a rebuild, the library grows well beyond ~150 photos, or on-demand transforms are needed (brief §6.3). Not needed for 55+ photos.

---

## 8. Music architecture

### 8.1 What is and is not possible

- A Spotify link or a custom-designed player **does not** give permission to stream Spotify audio through your own `<audio>` element. Do not try.
- Supported paths: (a) **Open in Spotify** (deep link `https://open.spotify.com/track/<id>`, which opens the Spotify app on phones), (b) the **official Spotify embed** loaded on demand.
- Embeds generally play a **short preview unless the visitor is logged in to Spotify** in that browser (full tracks for logged-in users). Test this on Suganthi's actual phone and decide whether "Open in Spotify" should be the primary action (Part 17).
- Real custom controls (progress, seek) are legitimate for **audio Ishan owns**: voice notes and any recordings he has permission to use.

### 8.2 UI states (from `music_experience.html`)

| State | Content | Behaviour |
|---|---|---|
| **Song strip** | Note icon, title, artist, "Spotify" link | Lives in memory view and story sheet; tapping opens the Player sheet |
| **Player sheet** ("OUR SOUNDTRACK") | Artwork, "PAIRED WITH FEBRUARY 2026", title, artist, **Spotify embed (compact)**, "Open in Spotify" button, collapse | Embed iframe created **only when the sheet opens**; no autoplay |
| **Compact bar** | Thumb, title, artist, expand, open-in-Spotify | Appears after the first song is opened; never before |

Changes from the mock (audit A7):

- **Artwork = the paired memory photo** (square crop of the thumbnail). No third-party album art, no extra requests, and it reinforces "this song belongs to this moment".
- **Remove** the fake progress bar, `01:08 / 03:24` times and prev/next track buttons from the Spotify player. A visible "Paired with" label replaces them.
- The **play control** is the embed's own play button inside the sheet (honest and compliant). Optional Phase-2 enhancement: use Spotify's iFrame API to drive play/pause from our own button and update the compact bar; only if testing shows a single tap can start playback.
- **One embed at a time** (`MusicProvider` holds `currentSongId`; opening another song unmounts the previous iframe).

```jsx
// embed (created only when the sheet is open)
<iframe
  title={`${song.title} by ${song.artist} on Spotify`}
  src={`https://open.spotify.com/embed/track/${song.spotifyTrackId}?utm_source=generator&theme=0`}
  width="100%" height="152" loading="lazy" style={{ border: 0 }}
  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
```
Confirm the current embed snippet and usage terms on Spotify's developer pages before release.

### 8.3 Owned audio (voice notes)

`AudioNote` uses a real `<audio preload="none">`: play/pause, real progress and elapsed/total time from `timeupdate`, scrub by pointer/keyboard. Files are `.m4a` (AAC, ≈ 64–96 kbps mono, 48 s ≈ 400–600 KB) in `public/audio/`. Playback starts only on tap; pause automatically if another audio source starts. Provide a text transcript option if Ishan wants one (accessibility).

### 8.4 Song data flow

`songs/*.md` holds `title`, `artist`, `spotifyTrackId`. Titles are typed by Ishan (no API calls at build or runtime). Test every link on iOS and Android before release.

---

## 9. Hidden QR architecture

### 9.1 Experience rules

- There is **no main QR code** and **no on-screen instruction**. Codes are discovered, not announced.
- A QR on a phone screen cannot be scanned by the *same* phone's camera. Realistic scanning paths: (1) open the site on a **laptop/tablet** and scan with the phone, (2) **screenshot, then scan from the photo library** or with Google Lens/iOS Live Text, (3) Ishan's phone scans hers. Plan the **gift moment** around one of these (Phase 9 rehearsal).
- **Plan B (decision for Ishan):** also make the discovered detail **tappable** (long-press or double-tap on the plate opens the same route). It keeps the "find it yourself" magic but guarantees she is never locked out on a single phone. Recommended.

### 9.2 Surprise types

| Type | Blocks | Suggested effect |
|---|---|---|
| Unseen photo | Photo (+ song) | HalftoneReveal or HoloCard |
| Voice note | Voice + photo | none |
| Song | Song + a line of text | none |
| Hidden letter | Letter | HoldButton (PaperCrumple LATER) |
| Composite | All of the above | as in the mock |

Recommendation: **5 surprises**, spread across the chapters (not all in one month) and **one inside the epilogue**. Final count and content are Ishan's (brief §13).

### 9.3 Placement styles

| Style | How it looks | Notes |
|---|---|---|
| **Plate** | A small ivory "archive plate" in a photo corner: `ARCHIVE PLATE 06 · FEB 2026` with the QR beside it | Real DOM element via `<HiddenQR>`. Replaces the 32 px mock. |
| **Lens** | The QR is a tiny detail you only notice when using the magnifier | Needs a hi-res baked image + FocusLens on that photo |
| **Baked** | Ishan edits a QR into a real object in the photo (menu, receipt, postcard) | Generated with `npm run qr`, placed in the photo before the Sharp step |

### 9.4 Technical spec

| Property | Value | Why |
|---|---|---|
| Encoded URL | `https://<final-domain>/surprise/<slug>` | Absolute, short, one route |
| Slug | `<word>-<6 random base36 chars>`, e.g. `candle-7k3q9x` | Not guessable (audit A15). **Not security.** |
| Library | `qrcode.react` (`QRCodeSVG`) | SVG, tiny, no scanner needed |
| Error correction | `M` (use `H` only if a logo/overlay is added) | Fewer modules = easier scan |
| Colours | Dark modules `#160E12` on light `#EDE3D4` | Inverted (light-on-dark) codes fail on some scanners |
| Quiet zone | ≥ 4 modules | Standard; do not crop it with the photo frame |
| On-screen size | **≥ 112 CSS px** (128 recommended), never below | The 32 px mock is unscannable |
| Domain | Fixed **before** any QR is baked into a photo | A domain change invalidates baked codes |

```jsx
// src/components/surprises/HiddenQR.jsx
import { QRCodeSVG } from 'qrcode.react';
const SITE = import.meta.env.VITE_SITE_URL; // e.g. https://us2026.example.com

export default function HiddenQR({ slug, size = 128, className }) {
  return (
    <div className={className} style={{ background: '#EDE3D4', padding: 8 }}>
      <QRCodeSVG value={`${SITE}/surprise/${slug}`} size={size} level="M"
                 bgColor="#EDE3D4" fgColor="#160E12" marginSize={0} />
    </div>
  );
}
```
(Props follow the current `qrcode.react` API; verify names against the installed version. The 8 px padding provides the quiet zone.)

### 9.5 Surprise route behaviour

`/surprise/:slug` looks the slug up in generated content; unknown or unpublished → Not found. Surprises are code-split into their own chunk. Nothing in the main app lists or links to them (the generated content only includes them in the surprise chunk). Sensitive content: do not place anything on these routes that would hurt if a stranger found the URL (privacy note in Part 12).

### 9.6 QR test protocol

For every code: scan from a second phone **and** from a laptop screen at 30 / 60 / 100 % brightness, from 20–40 cm, in dim and bright rooms, with iOS Camera, Google Lens and a Samsung/Android camera; confirm the correct route opens in < 2 s on mobile data; confirm the plate is still scannable after the page's dark/light sections and after screenshot-and-scan.

---

## 10. Technical architecture

### 10.1 Approved dependencies

| Package | Type | Purpose |
|---|---|---|
| `react`, `react-dom` | runtime | UI |
| `react-router` | runtime | Routing, view transitions |
| `motion` | runtime | Sheet/overlay gestures where CSS isn't enough |
| `lucide-react` | runtime | Icons (import individually) |
| `qrcode.react` | runtime | QR SVGs |
| `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite` | dev | Build and styling |
| `sharp` | dev | Image pipeline |
| `gray-matter` (or `js-yaml`) | dev | Parse content files at build time |
| Vendored React Bits components | source | Part 5; any extra package they require must be re-approved |

Everything else (state libraries, UI kits, animation suites, analytics) is **not** approved. Content state is plain React context.

### 10.2 Folder structure

```
us-2026/
├── content/                     # Part 6
├── media-src/                   # gitignored masters
├── public/
│   ├── img/                     # generated variants (hashed)
│   ├── fonts/                   # self-hosted WOFF2
│   ├── audio/                   # owned recordings only
│   ├── admin/                   # Decap (index.html, config.yml)
│   ├── favicon.svg, og.jpg
├── scripts/
│   ├── images.mjs               # Sharp pipeline
│   ├── build-content.mjs        # validate + generate content JSON
│   ├── lint-content.mjs
│   └── make-qr.mjs              # export QR SVG/PNG for baking into photos
├── src/
│   ├── main.jsx, App.jsx, routes.jsx
│   ├── styles/ (theme.css, fonts.css, base.css)
│   ├── data/ (content.generated.json, images.manifest.json)
│   ├── lib/ (layout.js, content.js, dates.js, capabilities.js)
│   ├── hooks/ (useEffectsTier.js, useKept.js, useSwipe.js, useInView.js)
│   ├── context/ (MusicProvider.jsx)
│   ├── components/
│   │   ├── ui/ (Buttons, Typography, Photo)
│   │   ├── layout/ (SiteHeader, NavOverlay, SiteFooter, ChapterNav)
│   │   ├── gallery/ (GalleryBlocks, Block*)
│   │   ├── memory/ (MemoryView, StorySheet, SongStrip, PrevNext)
│   │   ├── music/ (PlayerSheet, CompactPlayerBar, AudioNote)
│   │   ├── surprises/ (SurpriseTemplate, HiddenQR, LetterBlock)
│   │   └── fx/ (FxGate, vendored effects, CHANGES.md)
│   └── pages/ (Home, Chapters, Month, Memory, Epilogue, Surprise, NotFound)
├── index.html, vercel.json, vite.config.js, package.json, .env.example
```

### 10.3 Routing and code splitting

```jsx
// src/routes.jsx
import { lazy } from 'react';
const Chapters = lazy(() => import('./pages/Chapters'));
const Month    = lazy(() => import('./pages/Month'));
const Memory   = lazy(() => import('./pages/Memory'));
const Epilogue = lazy(() => import('./pages/Epilogue'));
const Surprise = lazy(() => import('./pages/Surprise')); // own chunk, includes surprise content
```
Home and NotFound are eager. Effect components are lazy inside `FxGate`. Surprise content is excluded from the main generated JSON (loaded with the Surprise chunk) so hidden routes aren't discoverable by reading the main bundle.

### 10.4 State

| State | Where |
|---|---|
| Content, manifest | Imported JSON (immutable) |
| Current song / sheet open | `MusicProvider` (context) |
| Effects tier / Calm mode | `useEffectsTier` (external store + `localStorage`) |
| Kept memories | `useKept` (`localStorage`, try/catch) |
| Story open, menu open | Local component state |

Re-render control: memoise block components, keep context values stable, no global state for scroll position.

### 10.5 `index.html` head

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#160E12" />
<meta name="robots" content="noindex, nofollow, noarchive, noimageindex" />
<title>US — 2026</title>
<meta name="description" content="A private world of our memories." />
<meta property="og:type" content="website" />
<meta property="og:title" content="US — 2026" />
<meta property="og:description" content="A private world of our memories." />
<meta property="og:image" content="%VITE_SITE_URL%/og.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="preload" as="font" type="font/woff2" href="/fonts/cormorant-garamond-400.woff2" crossorigin />
<link rel="preload" as="font" type="font/woff2" href="/fonts/manrope-var.woff2" crossorigin />
```
Link-preview crawlers (WhatsApp, iMessage) do not run JavaScript, so these tags must be in the static HTML. Because every route shares them, a shared surprise URL shows the same neutral preview, which is a feature (no spoilers).

### 10.6 `vercel.json`

```json
{
  "rewrites": [{ "source": "/((?!admin).*)", "destination": "/index.html" }],
  "headers": [
    { "source": "/(.*)", "headers": [
      { "key": "X-Robots-Tag", "value": "noindex, nofollow, noarchive, noimageindex" },
      { "key": "Referrer-Policy", "value": "same-origin" },
      { "key": "X-Content-Type-Options", "value": "nosniff" }
    ]},
    { "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/img/(.*)",    "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/fonts/(.*)",  "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }
  ]
}
```
The SPA rewrite is essential: without it, scanning `/surprise/<slug>` loads a **404** because the file does not exist on the server. Static files are served before the rewrite applies; test a direct hit on every route after the first deploy.

### 10.7 Scripts

```json
"scripts": {
  "dev": "npm run content && vite",
  "content": "node scripts/build-content.mjs",
  "content:lint": "node scripts/lint-content.mjs",
  "images": "node scripts/images.mjs",
  "qr": "node scripts/make-qr.mjs",
  "prebuild": "npm run content:lint && npm run content",
  "build": "vite build",
  "preview": "vite preview"
}
```
Environment: `VITE_SITE_URL` (production origin, no trailing slash). `.env.example` committed; `.env` ignored. No secrets exist in this project; never add tokens to content or code.

---

## 11. Performance plan

### 11.1 Budgets (targets, measured not guessed)

| Metric / asset | Target |
|---|---|
| Lighthouse Performance (mobile) | ≥ 90 |
| LCP | ≤ 2.5 s (Slow 4G emulation, mid-range device profile) |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 (aim ≤ 0.05) |
| Initial JS (gzip) | ≈ ≤ 170 KB, measured after build (adjust with evidence, don't game it) |
| Initial CSS (gzip) | ≈ ≤ 20 KB |
| Hero image | ≈ ≤ 150 KB AVIF at the served width |
| Fonts (above the fold) | 2 preloaded WOFF2 files, ≈ ≤ 60 KB total |
| Each lazy effect chunk | Recorded in `CHANGES.md`; any single chunk that exceeds ~100 KB gzip needs justification or demotion |
| Scroll frame rate | ≥ 55 fps on the test Android phone |

### 11.2 Rules (from the brief, made concrete)

1. Never load all 55+ photos: galleries use `thumb`; full images load on open; only the neighbouring memory is preloaded.
2. Lazy-load below the fold; do **not** lazy-load the hero (LCP).
3. Width/height or aspect ratio on every image (no CLS); LQIP/dominant colour behind each image.
4. Animations: transform/opacity only. No `backdrop-filter`/large blurs on fixed bars (the mock's `bg-midnight/85` header is fine).
5. Native scrolling only (no smooth-scroll libraries); `content-visibility: auto` on long galleries.
6. Route-level code splitting; effects and surprises in their own chunks.
7. Only the font weights actually used; subset to Latin.
8. Fixed elements: the player bar and header use `transform`/`position: fixed` without animating layout.
9. Spotify embeds and audio created only on a user action.
10. Respect `prefers-reduced-motion`; provide Calm mode.

### 11.3 Measurement workflow

| When | Tool | Pass condition |
|---|---|---|
| Every feature branch | Local Lighthouse (mobile) + bundle analyser | No budget regression |
| Every effect | Part 5.7 gate | All five checks |
| Before release | PageSpeed Insights on the deployed URL | Meets 11.1 |
| Release candidate | Real device (see 15.1), Slow 4G + 4× CPU throttle in DevTools | Smooth, no jank |
| Optional | `web-vitals` logged to the **console in dev only** | No analytics endpoint (privacy, Part 12) |

---

## 12. SEO, privacy and link sharing

This is a private gift, so "SEO" here means **keeping it out of search results and controlling the link preview**.

| Item | Action |
|---|---|
| Indexing | `<meta name="robots" content="noindex, nofollow, noarchive, noimageindex">` **and** the `X-Robots-Tag` header (Part 10.6). No sitemap. |
| robots.txt | Skip it or use a blanket `Disallow: /`. **Never** list `/surprise/` in it (that would advertise the routes). |
| Link preview | Static Open Graph + Twitter tags (Part 10.5). `og.jpg` 1200 × 630, ideally < 300 KB, absolute URL. Neutral title and tagline, no spoilers. |
| Titles | Set `document.title` per route; surprise routes use the neutral site title. |
| Image metadata | Sharp strips EXIF/GPS (Part 7). Verify with an EXIF viewer on two output files. |
| Analytics | None. No third-party scripts, no trackers. |
| Hidden routes | Not security. Anyone with a surprise URL can open it; keep truly sensitive material out, or add real access control later (brief §3.5, §12). |
| Public assets | Everything in `public/` (including `/img`, `/audio`) is reachable by anyone who learns the URL; hashed filenames help only with guessing, not secrecy. |
| Domain | Choose the final domain early (QR codes depend on it). A custom domain is nicer to hand over than a long `*.vercel.app` URL. |
| Repository | Keep the GitHub repo **private**; masters are not in it. |

---

## 13. Accessibility

| Area | Requirement |
|---|---|
| Structure | One `h1` per page, `h2` per section, landmarks (`header`, `nav`, `main`, `footer`), skip link |
| Images | Meaningful `alt` required by lint; decorative images `alt=""` |
| Focus | Visible `:focus-visible` ring (ivory on dark, `light-primary` on ivory); logical order; focus trap + `Esc` in the nav overlay, player sheet and story sheet; focus returns to the trigger |
| Targets | ≥ 44 × 44 px for all controls (audit A6) |
| Navigation | `ChapterNav` uses links + `aria-current`; photos are links with a descriptive accessible name |
| Motion | `prefers-reduced-motion` and Calm mode disable effects and parallax; no content depends on animation |
| Hold / drag / hover | HoldButton has a non-hold path; swipe has button + keyboard alternatives; hover-only info is also available on focus |
| Audio | No autoplay; controls labelled; `AudioNote` keyboard operable; optional transcript |
| Contrast | Part 2.4; verify labels at 12 px |
| Language | `<html lang="en">`; wrap non-English titles (e.g. French song names) in `lang` attributes |
| Zoom/text size | Layout holds at 200 % text size; no horizontal scroll at 320 px |

---

## 14. Implementation phases

Effort is in **focused working days** for one developer; adjust to Ishan's real availability.

| Phase | Name | Days |
|---|---|---|
| 0 | Decisions and prerequisites | 1 |
| 1 | Content discovery | 2–3 (mostly Ishan) |
| 2 | Visual design finalisation | 2 |
| 3 | Project setup and design system | 2 |
| 4 | Media pipeline | 1.5 |
| 5 | Core development | 8–10 |
| 6 | Effects (Tier A, then B) | 3–4 |
| 7 | CMS integration | 1.5 |
| 8 | Performance, accessibility and QA | 3 |
| 9 | Deployment and gift rehearsal | 1 |
| | **Total** | **≈ 24–28** |

### Phase 0 · Decisions and prerequisites
- Resolve the Part 17 decisions that block work: **anniversary date, final domain, Spotify approach, QR count and Plan B, Tailwind version, effects tiers**.
- Create the private GitHub repo and Vercel project; confirm the production URL.
- **Done when:** a written decision list exists and the domain is fixed.

### Phase 1 · Content discovery (Ishan-led)
- Review stories and month-wise photos; list each month's photos in order with dates.
- Choose the **cover photo** per month, hero and epilogue photos, and decide the keepsake card content.
- For each photo: alt text (one line), optional title, focal point if faces are near the edge, whether it has a story, a song.
- Draft (in his own words): hero copy, journey intro, month intros, anniversary note, epilogue line. Preserve wording.
- Plan surprises: type, content, where the QR hides.
- **Done when:** a content inventory spreadsheet/markdown is complete for at least the first two months and the full structure is known.

### Phase 2 · Visual design finalisation
- Confirm palette and type (Part 3); decide which Stitch copy is kept versus rewritten.
- Resolve audit items A4, A7, A12, A16, A20; design the missing screens (Chapters index, Not found, Player sheet with embed, Kept moments).
- Design the keepsake card and the QR plate (final look and size).
- Decide per-effect placement (Part 5.2) and mark Tier A/B/C.
- **Done when:** every screen has a mobile and desktop reference and a state list (empty, loading, error, reduced motion).

### Phase 3 · Project setup and design system
1. `npm create vite@latest us-2026 -- --template react`; add Tailwind (Vite plugin), `react-router`, `motion`, `lucide-react`, `qrcode.react`; dev: `sharp`, `gray-matter`.
2. Add `theme.css` (Part 3.6), self-hosted fonts + `@font-face`, base styles (focus ring, reduced motion, `scroll-margin`).
3. Build `ui/` components: Typography, Buttons, `Photo`, icon wrappers; `SiteHeader`, `NavOverlay`, `SiteFooter`.
4. Set up routing skeleton, `vercel.json`, `index.html` head, `.env.example`.
5. Deploy an empty shell to Vercel; verify direct hits on `/memories` and `/surprise/test` work (rewrite).
- **Done when:** a themed shell deploys, passes Lighthouse ≥ 95, and every token matches the Stitch design.

### Phase 4 · Media pipeline
- Implement `scripts/images.mjs` (Part 7): variants, hashing, LQIP, manifest, skip-unchanged.
- Process the first month's photos; wire `Photo`; check EXIF is stripped.
- Test AVIF/WebP delivery from Vercel and the cache headers.
- **Done when:** one command regenerates everything, outputs match size targets, and the manifest is correct.

### Phase 5 · Core development
1. Content loader + generation + lint (Part 6).
2. **Home:** hero, Journey, Chapters rail (plain cards first), featured preview, footer.
3. **Month gallery:** `ChapterNav`, month header, `buildBlocks` mobile + desktop layouts, captions, lazy loading.
4. **Memory view:** photo, meta, prev/next, swipe/keys, preloading, view transition.
5. **Story sheet:** expand/collapse with focus management.
6. **Music:** `MusicProvider`, song strip, player sheet with embed, compact bar.
7. **Surprise route:** template + blocks, `AudioNote`, `HiddenQR`, plate placement in gallery; unknown slug handling.
8. **Epilogue** and **Not found**.
- **Done when:** the full journey works end-to-end with real content for at least two months, with **no effects yet**, and meets the 11.1 budgets.

### Phase 6 · Effects
- Build `useEffectsTier`, `FxGate`, `CalmToggle`.
- **Tier A (one at a time, gate each):** SplitText → CountUp → FlipCard → HoldButton → FocusLens → PulseHeart → TargetCursor.
- **Tier B (only while green):** HoloCard → HalftoneReveal → DriftWall → ParticleRays.
- **Tier C:** schedule after QA only if time and budget remain.
- Log each effect's chunk size and test results in `CHANGES.md`.
- **Done when:** all accepted effects pass the 5.7 gate and Calm mode cleanly removes them.

### Phase 7 · CMS integration
- Write `config.yml` collections; run local backend; edit a memory and a story end-to-end.
- Confirm that editing text in Decap, committing and pushing triggers a Vercel deploy.
- Decide hosted authentication (probably skip for v1).
- **Done when:** Ishan can add a story to an existing memory without touching code or layout.

### Phase 8 · Performance, accessibility and QA
- Full test matrix (Part 15), Lighthouse + PageSpeed, throttled runs, QR protocol, music link checks, keyboard-only pass, screen-reader spot check, 320 px and 200 % zoom.
- Fix layout shifts, oversized assets, unneeded scripts; demote any failing effect.
- **Done when:** the acceptance checklist (15.3) is fully ticked.

### Phase 9 · Deployment and gift rehearsal
- Final content freeze, production build, verify every route directly, verify all QR codes against the **production** domain.
- Test on Suganthi's actual phone model (or the closest equivalent) and the scan path you will use at the gift moment (Part 9.1).
- Prepare the presentation: how she opens the site, what device scans what, and when the physical book appears (outside the site).
- **Done when:** a full rehearsal passes without surprises being spoiled.

### 14.1 Timeline (work backwards from the confirmed anniversary date)

| When | Milestone |
|---|---|
| T − 6 weeks | Phase 0–1 start; decisions locked |
| T − 5 weeks | Phase 2–3 complete (shell deployed) |
| T − 4 weeks | Phase 4 done; Phase 5 begins with real content |
| T − 2.5 weeks | Core journey working (no effects) |
| T − 2 weeks | **Content freeze** (all text, photos, songs, surprises) and Phase 6 effects |
| T − 1 week | Phase 7–8: CMS check, QA, fixes |
| T − 3 days | Production deploy; QR verification on the final domain |
| T − 2 days | Gift rehearsal on the real phone |
| T | Anniversary |

The anniversary date is still unconfirmed (brief §2), so the plan keeps all date-dependent copy behind `site.anniversaryDate` and renders nothing date-specific until it is set.

---

## 15. QA matrix and acceptance

### 15.1 Devices and conditions

| Area | Cases |
|---|---|
| Devices | Suganthi's phone model (or equivalent), Ishan's phone, a **mid-range Android** (the performance reference), iPhone Safari, desktop Chrome / Edge / Firefox / Safari |
| Viewports | 320, 375, 390, 414, 768, 1024, 1440 px; portrait and landscape |
| Network/CPU | Fast, Slow 4G, offline-then-online; 4× CPU slowdown |
| Preferences | Light/dark OS setting, reduced motion, large text, Calm mode on/off, data saver |
| Browsers' quirks | iOS `100vh`/`svh`, safe-area insets, audio/embeds needing a gesture, pull-to-refresh vs. sheets |

### 15.2 Functional test list

- Every route by direct URL and by in-app navigation; back/forward restores scroll.
- Month with 1 photo, with 7 photos, with 20 photos; month with no stories; memory with no song; memory with a story and a song.
- Prev/next at the first/last memory (disabled state), swipe and keyboard.
- Story sheet open/close, focus returns correctly.
- Player sheet: embed loads on open only; second song replaces the first; "Open in Spotify" opens the track; compact bar appears only after choosing a song.
- Voice note: play/pause/scrub, stops when another audio starts.
- Each surprise: opens from its QR, shows only its blocks, unknown slug shows Not found, no links to other surprises.
- Kept memories persist after reload; storage disabled (private mode) fails silently.
- Calm mode removes every effect immediately and persists.
- Content lint blocks a sample string, a missing alt, and a guessable slug.

### 15.3 Acceptance checklist (extends brief §15)

- [ ] Works well on mobile and desktop; no horizontal scroll at 320 px
- [ ] Monthly photos organised, easy to explore; only months with memories appear
- [ ] Images load progressively; no full-resolution flood
- [ ] Stories optional and addable later via the CMS without layout changes
- [ ] Songs attach correctly; Spotify links and embeds work on iOS and Android
- [ ] Every QR scans on the real devices and opens its intended surprise on the **production** domain
- [ ] No on-screen "scan me" text anywhere
- [ ] No placeholder or sample text shipped (lint green)
- [ ] The physical book is not revealed (only Ishan-approved hints)
- [ ] No database/backend added; no trackers
- [ ] `noindex` in meta and header; EXIF stripped; repo private
- [ ] Lighthouse ≥ 90, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on tested devices
- [ ] Reduced motion and Calm mode verified; keyboard-only journey verified
- [ ] Anniversary date and all personal content are accurate (Ishan proofreads every string)

---

## 16. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Effects hurt smoothness on her phone | Medium | High | Governor, tiers, Calm toggle, per-effect gate, demotion rule (Part 5) |
| Extra dependencies sneak in with React Bits | Medium | Medium | Install one by one, audit packages, keep effects in lazy chunks |
| QR can't be scanned on a single phone | High | High | Plan the gift moment around a second device; Plan B tap fallback; test early |
| QR domain changes after baking into photos | Medium | High | Fix the domain in Phase 0; `VITE_SITE_URL`; regenerate with `npm run qr` |
| Direct `/surprise/...` hit returns 404 | Medium | High | `vercel.json` rewrite; test every route after first deploy |
| Spotify embed only plays previews for her | Medium | Medium | Test on her phone; make "Open in Spotify" the primary action if needed |
| Content arrives late | High | Medium | Content freeze date; build with real data for two months first; lint prevents half-finished text |
| Placeholder/sample text slips through | Medium | High | Lint step, `_samples` folder excluded from build |
| Faces cropped in editorial layouts | Medium | Medium | `focus` field; review every block on mobile |
| Decap auth on Vercel is fiddly | Medium | Low | v1 uses local backend only; hosted auth is optional later |
| Large images bloat the repo | Low | Medium | Masters outside Git; only hashed variants committed (~25–40 MB for 55 photos) |
| Sensitive content behind a "hidden" URL | Low | High | Keep private material off public routes or add real access control |

---

## 17. Open decisions and what is needed from Ishan

### 17.1 Decisions (with recommendations)

| # | Decision | Recommendation |
|---|---|---|
| 1 | Exact anniversary date | Supply it; all date copy stays hidden until then |
| 2 | Final domain | Pick before QR work; custom domain preferred |
| 3 | Tailwind version | v4 + Vite plugin (Part 3.6); v3 also works with the Stitch config |
| 4 | Spotify behaviour | Embed in the player sheet + "Open in Spotify" button; test on her phone to decide which is primary |
| 5 | Number and types of surprises | 5 (photo, voice, song, letter, one composite), one in the epilogue |
| 6 | QR Plan B (tap fallback) | Yes, keep a discreet long-press/double-tap fallback |
| 7 | Effects tiers | Approve Tier A for v1; Tier B one by one; Tier C later; SplashCursor first to cut |
| 8 | Decap authentication | Local backend for v1; hosted login only if needed |
| 9 | Hero/epilogue copy | Mock copy is placeholder; decide final wording and voice (third person vs "we") |
| 10 | Book hints | Existing vocabulary (Prelude, Edition I, Epilogue) is a subtle hint; approve or remove; add nothing more without approval |
| 11 | Nav labels | Memories · Our Journey · **Epilogue** |
| 12 | "Kept moments" (hearts) | Keep as a small, device-local feature, or drop if it feels like too many hearts |

### 17.2 Content needed (Phase 1 checklist)

- [ ] Anniversary date and first-meeting month (defines chapters; do not show empty months)
- [ ] Photos per month (masters ≤ 2400 px), in order, with dates
- [ ] Alt text and optional titles/captions per photo
- [ ] Focal points for photos where faces sit near an edge
- [ ] Which memories have stories; the stories in Ishan's original wording
- [ ] Song list with Spotify track links, and which memory each belongs to
- [ ] Hero, journey, month intros, epilogue note and closing line
- [ ] Surprise plan: type, content, and where each QR hides; voice note recordings (owned)
- [ ] Keepsake card content (photo, wording)
- [ ] Hero photo, epilogue photo, `og.jpg` (neutral link-preview image)

### 17.3 Immediate next steps

1. Answer decisions 1–3 and 5 (they unblock everything).
2. Export the first month's photos and write the first month's alt texts.
3. Start Phase 3 (project shell) in parallel while content is gathered.

---

## Appendix A · Component → source file traceability

| Production component | Derived from |
|---|---|
| `SiteHeader`, `NavOverlay`, hero, Journey, `CompactPlayerBar` (initial) | `us_2026_mobile_homepage.html` |
| Desktop header/grid, featured chapter preview, closing section | `us_2026_desktop_homepage.html` |
| `ChapterNav`, `GalleryBlocks`, caption rows, QR plate position | `monthly_memory_gallery_feb_2026.html` |
| `MemoryView`, `SongStrip`, `PrevNext`, "Read the memory" button | `individual_memory_view.html` |
| `StorySheet` | `expanded_memory_story.html` |
| `PlayerSheet`, `CompactPlayerBar` | `music_experience.html` |
| `SurpriseTemplate`, `AudioNote`, `LetterBlock` | `hidden_surprise.html` |
| `Epilogue` page | `closing_anniversary.html` |
| `fx/*` | `UI_components_.txt` (React Bits, 14) |

## Appendix B · Sample copy in the mocks that is placeholder (must be replaced or removed)

Hero and journey lines, "Quiet mornings, unhurried walks…", the month intros, photo titles ("Morning light at the corner table", "Golden hour walk", "Between the shelves", "Rain on the glass", "A Lovely Shopping"), the story paragraph about the sun through the tall glass, song picks (La Vie En Rose, Clair de Lune), dates, all alt texts, "FOUND MOMENT / Just for the two of us.", "A PRIVATE NOTE", "00:48" voice length, and every bracketed `[ … ]` block. Treat all as dummy data until Ishan supplies the real text.

## Appendix C · Definition of "done" for the whole project

The site feels like **a carefully designed memory experience, not a technology showcase**: every effect earns its place, every photo loads efficiently, every hidden discovery feels intentional, and Suganthi can simply open it, explore it, and find small pieces of a year that belongs to both of you.
