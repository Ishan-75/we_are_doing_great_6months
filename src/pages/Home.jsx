import { Link, useNavigate } from 'react-router';
import { ArrowDown, ArrowRight } from 'lucide-react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import Photo from '@/components/ui/Photo';
import SongStrip from '@/components/memory/SongStrip';
import { ButtonPrimaryDark } from '@/components/ui/Buttons';
import {
  ChapterFlipCard,
  HeroRays,
  HoldToOpen,
  SectionTitle,
  StatCounter,
  WallOfUs,
} from '@/components/fx/wrappers';
import { chapters, getImageMeta, getWallTiles, site, songs, stats } from '@/lib/content';
import { daysSince } from '@/lib/dates';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const HERO_PHOTO_ID = '2026-08/15th-august';

export default function Home() {
  useDocumentTitle('');
  const navigate = useNavigate();

  const featuredChapter = chapters.find((c) => c.month === '2026-02') ?? chapters[0] ?? null;
  const fallbackHeroPhoto =
    featuredChapter?.memories?.find((m) => m.photos?.[0])?.photos?.[0] ??
    chapters[0]?.memories?.find((m) => m.photos?.[0])?.photos?.[0] ??
    null;

  const hasCustomHero = Boolean(getImageMeta(HERO_PHOTO_ID));
  const heroPhoto = hasCustomHero
    ? { id: HERO_PHOTO_ID, alt: 'Photograph from 15th August 2026', focus: { x: 50, y: 38 } }
    : fallbackHeroPhoto;

  const preludeChapter = chapters[0] ?? null;
  const preludePhoto = preludeChapter?.memories?.find((m) => m.photos?.[0])?.photos?.[0] ?? null;
  const previewMemories = featuredChapter
    ? featuredChapter.memories.filter((m) => m.photos?.[0]).slice(0, 4)
    : [];
  const wallTiles = getWallTiles(18);
  const confirmedDays = site.anniversaryDate ? daysSince(site.anniversaryDate) : null;
  const featuredSong = songs[0] ?? null;

  const hero = site.hero ?? {};
  const journey = site.journey ?? {};
  const epilogue = site.epilogue ?? {};

  return (
    <div className="min-h-svh bg-midnight text-warm-ivory">
      <SiteHeader surface="dark" />

      <main id="main-content">
        {/* 1. Opening / Hero (dark, full-bleed, 15th August front photo) */}
        <section className="relative flex min-h-svh items-end overflow-hidden bg-midnight">
          {heroPhoto ? (
            <div className="absolute inset-0">
              <Photo
                id={heroPhoto.id}
                alt={heroPhoto.alt}
                sizes="100vw"
                focus={heroPhoto.focus}
                priority
                rounded={false}
                className="h-full w-full"
                imgClassName="opacity-70"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/60 to-midnight/25"
              />
            </div>
          ) : null}

          <HeroRays intensity={0.48} originX={0.78} />

          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-page-margin pb-16 pt-28 md:px-gutter-xl md:pb-24">
            {hero.label ? (
              <p className="font-label text-label-sm uppercase text-muted-gold">{hero.label}</p>
            ) : null}

            <h1 className="max-w-3xl font-display text-display-lg-mobile text-warm-ivory md:text-display-lg">
              {hero.headline || 'Our memories'}{' '}
              {hero.emphasis ? (
                <em className="italic text-muted-gold">{hero.emphasis}</em>
              ) : null}
            </h1>

            {hero.support ? (
              <p className="max-w-xl font-body text-body-lg text-warm-ivory/85">{hero.support}</p>
            ) : null}

            <div className="mt-2 flex flex-wrap items-center gap-6">
              <HoldToOpen
                label="Hold to explore memories"
                doneLabel="Opening..."
                holdTime={900}
                onOpen={() => navigate('/memories')}
              />
              <a
                href="#journey"
                className="inline-flex min-h-11 items-center gap-2 font-label text-label-sm uppercase text-warm-ivory/85 transition-colors duration-state-change ease-state-change hover:text-muted-gold"
              >
                <span>Scroll</span>
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 2. Our Journey (ivory reading surface) */}
        <section
          id="journey"
          data-surface="ivory"
          className="surface-ivory bg-warm-ivory px-page-margin py-section text-light-on-surface md:px-gutter-xl md:py-section-lg"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-12 md:items-center md:gap-gutter-xl">
            <div className="space-y-6 md:col-span-6">
              <p className="font-label text-label-sm uppercase text-light-secondary">
                {chapters.length} {chapters.length === 1 ? 'Chapter' : 'Chapters'} — 2026
              </p>

              <SectionTitle
                text="Our Journey"
                as="h2"
                className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg"
              />

              {journey.intro ? (
                <p className="max-w-prose font-body text-body-lg text-light-on-surface-variant">
                  {journey.intro}
                </p>
              ) : null}

              {/* Stats row from actual content */}
              <dl className="grid grid-cols-2 gap-6 border-y border-light-outline-variant py-6 sm:grid-cols-3">
                <div>
                  <dt className="font-label text-label-sm uppercase text-light-secondary">Months</dt>
                  <dd className="mt-1 font-display text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                    <StatCounter value={stats.months} />
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm uppercase text-light-secondary">Moments</dt>
                  <dd className="mt-1 font-display text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                    <StatCounter value={stats.moments} />
                  </dd>
                </div>
                {stats.songs > 0 ? (
                  <div>
                    <dt className="font-label text-label-sm uppercase text-light-secondary">Songs</dt>
                    <dd className="mt-1 font-display text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                      <StatCounter value={stats.songs} />
                    </dd>
                  </div>
                ) : confirmedDays !== null ? (
                  <div>
                    <dt className="font-label text-label-sm uppercase text-light-secondary">Days</dt>
                    <dd className="mt-1 font-display text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                      <StatCounter value={confirmedDays} />
                    </dd>
                  </div>
                ) : null}
              </dl>

              {featuredSong ? (
                <SongStrip
                  song={featuredSong}
                  photoId={heroPhoto?.id}
                  photoAlt={heroPhoto?.alt}
                  pairedLabel="Our Soundtrack · Spotify"
                  surface="ivory"
                  className="rounded-xl"
                />
              ) : null}

              {preludeChapter ? (
                <Link
                  to={`/memories/${preludeChapter.month}`}
                  className="inline-flex min-h-11 items-center gap-2 border-b border-light-primary font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:border-light-secondary hover:text-light-secondary"
                >
                  <span>Begin with {preludeChapter.name}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : null}
            </div>

            {preludePhoto ? (
              <div className="md:col-span-5 md:col-start-8">
                <figure className="rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-3 shadow-sm">
                  <Photo
                    id={preludePhoto.id}
                    alt={preludePhoto.alt}
                    sizes="(min-width: 768px) 38vw, 100vw"
                    ratio="3 / 4"
                    focus={preludePhoto.focus}
                  />
                  <figcaption className="mt-3 flex items-center justify-between gap-2 px-1">
                    <span className="font-label text-label-sm uppercase text-light-secondary">
                      Prelude
                    </span>
                    {journey.note ? (
                      <span className="truncate font-body text-body-md text-light-on-surface-variant">
                        {journey.note}
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              </div>
            ) : null}
          </div>
        </section>

        {/* 3. Chapters rail (dark with FlipCards) */}
        {chapters.length ? (
          <section className="bg-midnight py-section md:py-section-lg">
            <div className="mx-auto max-w-7xl px-page-margin md:px-gutter-xl">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-label text-label-sm uppercase text-muted-gold">Edition I</p>
                  <SectionTitle
                    text="Chapters"
                    as="h2"
                    className="mt-2 font-headline text-headline-lg-mobile text-warm-ivory md:text-headline-lg"
                  />
                </div>
                <Link
                  to="/memories"
                  className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-muted-gold transition-colors duration-state-change ease-state-change hover:text-warm-ivory"
                >
                  <span>View all</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <div className="no-scrollbar flex snap-x snap-mandatory gap-gutter-lg overflow-x-auto pb-4">
                {chapters.map((chapter) => (
                  <div key={chapter.month} className="snap-start">
                    <ChapterFlipCard chapter={chapter} width={248} height={330} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* 4. Featured chapter preview (ivory, cleanly aligned rounded grid) */}
        {featuredChapter && previewMemories.length ? (
          <section
            data-surface="ivory"
            className="surface-ivory bg-light-surface-container-low px-page-margin py-section text-light-on-surface md:px-gutter-xl md:py-section-lg"
          >
            <div className="mx-auto max-w-7xl">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-label text-label-sm uppercase text-light-secondary tabular-nums">
                    Chapter {featuredChapter.number} · {String(featuredChapter.count).padStart(2, '0')}{' '}
                    {featuredChapter.count === 1 ? 'Memory' : 'Memories'}
                  </p>
                  <h2 className="mt-2 font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                    {featuredChapter.title}
                  </h2>
                </div>

                <Link
                  to={`/memories/${featuredChapter.month}`}
                  className="inline-flex min-h-11 items-center gap-2 border-b border-light-primary font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:border-light-secondary hover:text-light-secondary"
                >
                  <span>See the whole chapter</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md md:grid-cols-4 md:gap-gutter-lg">
                {previewMemories.map((memory, idx) => {
                  const photo = memory.photos?.[0];
                  if (!photo) return null;
                  return (
                    <Link
                      key={memory.id}
                      to={`/memories/${featuredChapter.month}/${memory.id}`}
                      className={`group flex flex-col ${idx >= 2 ? 'hidden md:flex' : ''}`}
                    >
                      <div className="overflow-hidden rounded-xl border border-light-outline-variant/80 shadow-sm">
                        <Photo
                          id={photo.id}
                          alt={photo.alt}
                          sizes="(min-width: 768px) 23vw, 46vw"
                          ratio="3 / 4"
                          focus={photo.focus}
                          rounded={false}
                          imgClassName="transition-transform duration-image-reveal ease-image-reveal group-hover:scale-[1.03]"
                        />
                      </div>
                      {memory.title ? (
                        <p className="mt-3 truncate px-1 font-title text-title-lg text-light-on-surface">
                          {memory.title}
                        </p>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {/* 5. Wall of Us (last frame of Our Journey — kept as DriftWall) */}
        {wallTiles.length ? (
          <section className="relative bg-midnight py-section md:py-section-lg">
            <div className="mb-8 px-page-margin text-center md:px-gutter-xl">
              <p className="font-label text-label-sm uppercase text-muted-gold">All of us</p>
              <h2 className="mt-2 font-headline text-headline-lg-mobile text-warm-ivory md:text-headline-lg">
                A year in quiet frames
              </h2>
            </div>
            <WallOfUs tiles={wallTiles} />
          </section>
        ) : null}

        {/* 6. Epilogue teaser (dark) */}
        <section className="border-t border-dark-outline-variant bg-dark-surface-container-low px-page-margin py-section text-center md:px-gutter-xl md:py-section-lg">
          <div className="mx-auto max-w-2xl space-y-6">
            <p className="font-label text-label-sm uppercase text-muted-gold">Epilogue</p>
            <p className="font-display text-headline-md italic text-warm-ivory">
              {epilogue.closingLine || 'Our story continues.'}
            </p>
            <div className="mx-auto h-px w-16 bg-muted-gold" aria-hidden="true" />
            <div>
              <ButtonPrimaryDark to="/epilogue" className="rounded-lg">
                Read the epilogue
              </ButtonPrimaryDark>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
