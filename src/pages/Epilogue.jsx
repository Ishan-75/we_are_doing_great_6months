import { Link } from 'react-router';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import Photo from '@/components/ui/Photo';
import SongStrip from '@/components/memory/SongStrip';
import LetterBlock from '@/components/surprises/LetterBlock';
import { KeepsakeCard, SectionTitle } from '@/components/fx/wrappers';
import { chapters, getMemoryById, getPhotoSrc, site, songs } from '@/lib/content';
import { useKeptIds } from '@/hooks/useKept';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function Epilogue() {
  useDocumentTitle('Epilogue');

  const keptIds = useKeptIds();
  const keptItems = keptIds
    .map((id) => getMemoryById(id))
    .filter((entry) => Boolean(entry?.memory?.photos?.[0]));

  const epilogue = site.epilogue ?? {};
  const lastChapter = chapters[chapters.length - 1] ?? null;
  const closingPhoto = lastChapter?.memories?.filter((m) => m.photos?.[0]).at(-1)?.photos?.[0] ?? null;
  const keepsakeSrc = closingPhoto ? getPhotoSrc(closingPhoto.id, '960', 'webp') : '';
  const featuredSong = songs[0] ?? null;

  return (
    <div className="min-h-svh bg-midnight text-warm-ivory">
      <SiteHeader surface="dark" />

      <main
        id="main-content"
        className="mx-auto max-w-5xl px-page-margin pb-section-lg pt-28 md:px-gutter-xl md:pt-36"
      >
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center md:gap-gutter-xl">
          <div className="space-y-6 md:col-span-6">
            <p className="font-label text-label-sm uppercase text-muted-gold">Epilogue</p>
            <SectionTitle
              text={epilogue.headline || 'US — 2026'}
              as="h1"
              trigger="load"
              className="font-display text-headline-lg-mobile text-warm-ivory md:text-headline-lg"
            />
            {site.anniversaryDate ? (
              <p className="font-label text-label-sm uppercase text-dusty-neutral tabular-nums">
                {site.anniversaryDate}
              </p>
            ) : null}
          </div>

          {closingPhoto ? (
            <div className="md:col-span-6">
              <Photo
                id={closingPhoto.id}
                alt={closingPhoto.alt}
                sizes="(min-width: 768px) 45vw, 100vw"
                ratio="3 / 4"
                focus={closingPhoto.focus}
                priority
              />
            </div>
          ) : null}
        </div>

        {/* Personal note revealed via PaperCrumple */}
        {epilogue.note?.trim() ? (
          <div className="mt-16">
            <LetterBlock
              body={epilogue.note}
              reveal="crumple"
              signature="Ishan"
              label="A note for you"
            />
          </div>
        ) : null}

        {featuredSong ? (
          <section className="mt-14">
            <p className="mb-3 font-label text-label-sm uppercase text-muted-gold">
              Our soundtrack · Spotify
            </p>
            <SongStrip
              song={featuredSong}
              photoId={closingPhoto?.id}
              photoAlt={closingPhoto?.alt}
              pairedLabel="US — 2026"
              surface="dark"
              className="rounded-xl"
            />
          </section>
        ) : null}

        {/* Keepsake HoloCard only once the anniversary date is confirmed */}
        {site.anniversaryDate && keepsakeSrc ? (
          <section className="mt-20 flex flex-col items-center gap-6 text-center">
            <p className="font-label text-label-sm uppercase text-muted-gold">Keepsake</p>
            <KeepsakeCard src={keepsakeSrc} alt="US — 2026 keepsake" width={300} />
          </section>
        ) : null}

        {/* Device-local kept moments (hidden if empty) */}
        {keptItems.length ? (
          <section className="mt-20 border-t border-dark-outline-variant pt-12">
            <p className="font-label text-label-sm uppercase text-muted-gold">Kept moments</p>
            <div className="mt-6 grid grid-cols-2 gap-gutter-md sm:grid-cols-3 md:grid-cols-4">
              {keptItems.map(({ memory, chapter }) => {
                const photo = memory.photos[0];
                return (
                  <Link
                    key={memory.id}
                    to={`/memories/${chapter.month}/${memory.id}`}
                    className="group block"
                  >
                    <Photo
                      id={photo.id}
                      alt={photo.alt}
                      sizes="(min-width: 768px) 22vw, 46vw"
                      ratio="3 / 4"
                      focus={photo.focus}
                      imgClassName="transition-transform duration-image-reveal ease-image-reveal group-hover:scale-[1.02]"
                    />
                    {memory.title ? (
                      <p className="mt-2 truncate font-title text-title-md text-warm-ivory">
                        {memory.title}
                      </p>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Closing line */}
        <section className="mt-24 space-y-5 border-t border-dark-outline-variant pt-16 text-center">
          <div className="mx-auto h-px w-16 bg-muted-gold" aria-hidden="true" />
          <p className="font-display text-headline-lg-mobile italic text-warm-ivory md:text-headline-md">
            {epilogue.closingLine || 'Our story continues.'}
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
