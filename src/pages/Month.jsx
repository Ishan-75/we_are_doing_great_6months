import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ChapterNav from '@/components/layout/ChapterNav';
import GalleryBlocks from '@/components/gallery/GalleryBlocks';
import { GalleryCursor } from '@/components/fx/wrappers';
import NotFound from '@/pages/NotFound';
import { chapters, getChapter, getChapterGalleryPhotos, getChapterTextMemories } from '@/lib/content';
import { formatLongDate } from '@/lib/dates';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function Month() {
  const { month } = useParams();
  const chapter = getChapter(month);
  useDocumentTitle(chapter ? chapter.title : '');

  if (!chapter) return <NotFound />;

  const photos = getChapterGalleryPhotos(chapter);
  const textMemories = getChapterTextMemories(chapter);
  const currentIndex = chapters.findIndex((c) => c.month === chapter.month);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  return (
    <div data-surface="ivory" className="surface-ivory min-h-svh bg-warm-ivory text-light-on-surface">
      <SiteHeader surface="ivory" />
      <GalleryCursor />

      <div className="pt-16 md:pt-20">
        <ChapterNav activeMonth={chapter.month} />

        <main
          id="main-content"
          className="mx-auto max-w-7xl px-page-margin pb-section-lg pt-10 md:px-gutter-xl md:pt-14"
        >
          <header className="mb-12 max-w-2xl space-y-3 border-b border-light-outline-variant pb-8 md:mb-16">
            <div className="flex flex-wrap items-center gap-4 font-label text-label-sm uppercase text-light-secondary tabular-nums">
              <span>Chapter {chapter.number}</span>
              <span aria-hidden="true">·</span>
              <span>
                {String(photos.length).padStart(2, '0')}{' '}
                {photos.length === 1 ? 'Photograph' : 'Photographs'}
              </span>
              {textMemories.length > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {String(textMemories.length).padStart(2, '0')}{' '}
                    {textMemories.length === 1 ? 'Moment' : 'Moments'}
                  </span>
                </>
              ) : null}
            </div>

            <h1 className="font-display text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
              {chapter.title}
            </h1>

            {chapter.intro ? (
              <p className="max-w-prose pt-2 font-body text-body-lg text-light-on-surface-variant">
                {chapter.intro}
              </p>
            ) : null}
          </header>

          {photos.length > 0 ? <GalleryBlocks photos={photos} monthKey={chapter.month} /> : null}

          {textMemories.length > 0 ? (
            <section
              aria-label="Remembered moments"
              className={`${photos.length > 0 ? 'mt-20 border-t border-light-outline-variant pt-14' : ''}`}
            >
              <p className="font-label text-label-sm uppercase text-light-secondary">
                Remembered moments
              </p>
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {textMemories.map((memory) => {
                  const preview =
                    memory.caption?.trim() ||
                    String(memory.body || '')
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .find(Boolean) ||
                    '';
                  return (
                    <article
                      key={memory.id}
                      className="flex flex-col justify-between rounded-2xl border-t-2 border-light-primary bg-light-surface-container-low p-6 shadow-sm md:p-8"
                    >
                      <div>
                        <p className="font-label text-label-sm uppercase text-light-secondary tabular-nums">
                          {formatLongDate(memory.date)}
                        </p>
                        {memory.title ? (
                          <h2 className="mt-2 font-headline text-headline-md text-light-on-surface">
                            {memory.title}
                          </h2>
                        ) : null}
                        {preview ? (
                          <p className="mt-4 font-body text-body-md text-light-on-surface-variant">
                            {preview}
                          </p>
                        ) : null}
                      </div>
                      <Link
                        to={`/memories/${chapter.month}/${memory.id}`}
                        className="mt-6 inline-flex min-h-11 items-center gap-2 self-start border-b border-light-primary font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:border-light-secondary hover:text-light-secondary"
                      >
                        <span>View moment</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}

          <nav
            aria-label="Adjacent chapters"
            className="mt-16 flex items-center justify-between gap-4 border-t border-light-outline-variant pt-8 md:mt-24"
          >
            {prevChapter ? (
              <Link
                to={`/memories/${prevChapter.month}`}
                className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:text-light-secondary"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{prevChapter.name}</span>
              </Link>
            ) : (
              <span />
            )}

            {nextChapter ? (
              <Link
                to={`/memories/${nextChapter.month}`}
                className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:text-light-secondary"
              >
                <span>{nextChapter.name}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to="/epilogue"
                className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-light-primary transition-colors duration-state-change ease-state-change hover:text-light-secondary"
              >
                <span>Epilogue</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </nav>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
