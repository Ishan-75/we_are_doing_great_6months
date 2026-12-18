# Vendored Effects & Changes Log

Components in `src/components/*.jsx` were vendored from React Bits per `UI components.md` and `Implementation_Plan.md` Part 5. Pages never import vendored effects directly; every effect is wrapped behind `FxGate` and `useEffectsTier`.

## Active Components (13 of 14)

| Component | Wrapper | Where Used | Notes |
|---|---|---|---|
| `SplitText` | `SectionTitle` | Home, Chapters, Epilogue | Word-split (`splitType="words"`) with full accessible heading text |
| `CountUp` | `StatCounter` | Home Journey stats | Content-driven counts (months, moments, songs) |
| `FlipCard` | `ChapterFlipCard` | Home Chapters rail, `/memories` | Rounded `radius={12}`, back `<Link>` stops propagation |
| `HoldButton` | `HoldToOpen` | Home Hero ("Hold to explore memories"), `/memories` ("Hold to explore..."), `LetterBlock` | Rounded `radius={10}`, includes sr-only instant button |
| `FocusLens` | `MemoryLens` | Memory view (`lens: true`, incl. `15th-august`) | Rounded `radius={12}`, container measured via `ResizeObserver` |
| `PulseHeart` | `KeepButton` | Memory view | Gold (`#B99A65`), device-local `localStorage` |
| `TargetCursor` | `GalleryCursor` | Desktop Gallery + Memory view | Fine pointers only |
| `HoloCard` | `KeepsakeCard` | Epilogue keepsake, Surprise (`holo`) | Rounded `radius={12}`, tuned gold foil |
| `HalftoneReveal` | `HalftonePhoto` | Surprise (`halftone`) | Palette-tuned, 6 s auto-reveal fallback |
| `DriftWall` | `WallOfUs` | Home ("A year in quiet frames", last frame after Journey) | Rounded `radius={12}` tiles, max 18 `480px` WebP thumbs |
| `ParticleRays` | `HeroRays` | Home Hero (15th August) & `/memories` header | Capped at `particleCount={2400}`, idle-mounted |
| `Heatwave` | `AmbientHeatwave` | `/memories` header | Palette-tuned (`#160E12`, `#401B28`, `#B99A65`, `#A68B86`, `#EDE3D4`) |
| `PaperCrumple` | `CrumpledLetter` | Epilogue Acknowledgement letter & Surprise letters | Uses `/img/letter-paper.webp`, draggable 3D sheet |
| `SplashCursor` | — | Deferred | Omitted to keep GPU usage healthy while reading |

## Verification & Modifications

- Vendored component source files were preserved unmodified.
- All wrappers live in `src/components/fx/wrappers.jsx` and lazy-load through `FxGate`.
- `three` is isolated into its own manual chunk (`three-vendor`) loaded only when `PaperCrumple` mounts.
