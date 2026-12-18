import { useNavigate } from 'react-router';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import SongStrip from '@/components/memory/SongStrip';
import {
  AmbientHeatwave,
  ChapterFlipCard,
  HeroRays,
  HoldToOpen,
  SectionTitle,
} from '@/components/fx/wrappers';
import { chapters, songs } from '@/lib/content';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function Chapters() {
  useDocumentTitle('Memories');
  const navigate = useNavigate();
  const firstChapter = chapters[0] ?? null;
  const featuredSong = songs[0] ?? null;

  return (
    <div className="min-h-svh bg-midnight text-warm-ivory">
      <SiteHeader surface="dark" />

      <main id="main-content">
        {/* Atmospheric header with ParticleRays + Heatwave + HoldButton */}
        <section className="relative overflow-hidden border-b border-dark-outline-variant bg-midnight pb-14 pt-28 md:pb-20 md:pt-36">
          <AmbientHeatwave opacity={0.42} />
          <HeroRays intensity={0.44} originX={0.72} />

          <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-page-margin md:px-gutter-xl">
            <p className="font-label text-label-sm uppercase text-muted-gold tabular-nums">
              {String(chapters.length).padStart(2, '0')}{' '}
              {chapters.length === 1 ? 'Chapter' : 'Chapters'}
            </p>
            <SectionTitle
              text="Memories"
              as="h1"
              trigger="load"
              className="font-display text-display-lg-mobile text-warm-ivory md:text-display-lg"
            />
            <p className="max-w-xl font-body text-body-lg text-warm-ivory/80">
              Every month we walked through together, gathered in order.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-6">
              {firstChapter ? (
                <HoldToOpen
                  label={`Hold to explore ${firstChapter.name}`}
                  doneLabel="Opening..."
                  holdTime={900}
                  onOpen={() => navigate(`/memories/${firstChapter.month}`)}
                />
              ) : null}

              {featuredSong ? (
                <SongStrip
                  song={featuredSong}
                  photoId={firstChapter?.cover}
                  photoAlt={firstChapter?.title}
                  pairedLabel="Our Soundtrack · Spotify"
                  surface="dark"
                  className="max-w-sm rounded-xl"
                />
              ) : null}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-page-margin py-section-lg md:px-gutter-xl">
          <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((chapter) => (
              <ChapterFlipCard key={chapter.month} chapter={chapter} width={280} height={372} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
