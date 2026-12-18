import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, BookOpen, X } from 'lucide-react';
import Photo from '@/components/ui/Photo';
import { ButtonIcon, ButtonWithIcon } from '@/components/ui/Buttons';
import SongStrip from '@/components/memory/SongStrip';
import StorySheet from '@/components/memory/StorySheet';
import PrevNext from '@/components/memory/PrevNext';
import { GalleryCursor, KeepButton, MemoryLens } from '@/components/fx/wrappers';
import NotFound from '@/pages/NotFound';
import { getMemory, getPhotoSrc } from '@/lib/content';
import { formatLongDate } from '@/lib/dates';
import { useSwipe } from '@/hooks/useSwipe';
import { useKept } from '@/hooks/useKept';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function Memory() {
  const { month, id } = useParams();
  const navigate = useNavigate();
  const data = getMemory(month, id);
  const [storyOpen, setStoryOpen] = useState(false);
  const storyTriggerRef = useRef(null);
  const [kept, setKept] = useKept(id || '');

  useDocumentTitle(
    data ? data.memory.title || formatLongDate(data.memory.date) : '',
  );

  // Close story when switching memory
  useEffect(() => {
    setStoryOpen(false);
  }, [id, month]);

  // Preload adjacent memory photos for snappy prev/next navigation
  useEffect(() => {
    if (!data) return;
    [data.prev, data.next].forEach((neighbor) => {
      const photoId = neighbor?.photos?.[0]?.id;
      const src = photoId ? getPhotoSrc(photoId, '960', 'webp') : '';
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }, [data]);

  // Keyboard navigation (← / →)
  useEffect(() => {
    if (!data) return undefined;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' && data.prev) {
        navigate(`/memories/${data.chapter.month}/${data.prev.id}`);
      } else if (e.key === 'ArrowRight' && data.next) {
        navigate(`/memories/${data.chapter.month}/${data.next.id}`);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [data, navigate]);

  const swipe = useSwipe({
    onSwipeLeft: () => {
      if (data?.next) navigate(`/memories/${data.chapter.month}/${data.next.id}`);
    },
    onSwipeRight: () => {
      if (data?.prev) navigate(`/memories/${data.chapter.month}/${data.prev.id}`);
    },
  });

  if (!data) return <NotFound />;

  const { memory, chapter, index, total, prev, next, song } = data;
  const primaryPhoto = memory.photos?.[0] ?? null;
  const hasStory = Boolean(memory.body?.trim());
  const counter = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const lensSrc = primaryPhoto ? getPhotoSrc(primaryPhoto.id, '1600', 'webp') : '';

  const handleClose = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate(`/memories/${chapter.month}`);
  };

  return (
    <div className="min-h-svh bg-midnight text-warm-ivory" {...swipe}>
      <GalleryCursor />

      <header className="sticky top-0 z-30 h-16 border-b border-dark-outline-variant bg-midnight/90 md:h-20">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-page-margin md:px-gutter-xl">
          <Link
            to={`/memories/${chapter.month}`}
            className="inline-flex min-h-11 items-center gap-2 font-label text-label-sm uppercase text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{chapter.name}</span>
          </Link>

          <p className="font-label text-label-sm uppercase text-dusty-neutral tabular-nums">
            {counter}
          </p>

          <ButtonIcon surface="dark" label="Close memory view" onClick={handleClose}>
            <X size={20} aria-hidden="true" />
          </ButtonIcon>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-page-margin py-8 md:px-gutter-xl md:py-12">
        {!primaryPhoto ? (
          <div className="mx-auto max-w-prose">
            <div className="flex items-start justify-between gap-4 border-b border-dark-outline-variant pb-6">
              <div className="space-y-2">
                <p className="font-label text-label-sm uppercase text-muted-gold tabular-nums">
                  {formatLongDate(memory.date)}
                </p>
                {memory.title ? (
                  <h1 className="font-headline text-headline-lg-mobile text-warm-ivory md:text-headline-md">
                    {memory.title}
                  </h1>
                ) : (
                  <h1 className="sr-only">Memory from {formatLongDate(memory.date)}</h1>
                )}
              </div>
              <KeepButton kept={kept} onToggle={setKept} />
            </div>

            {memory.caption ? (
              <p className="mt-6 font-body text-body-lg text-warm-ivory/85">{memory.caption}</p>
            ) : null}

            {song ? (
              <div className="mt-6">
                <SongStrip
                  song={song}
                  pairedLabel={`Paired with ${chapter.title}`}
                  surface="dark"
                />
              </div>
            ) : null}

            {hasStory ? (
              <article
                data-surface="ivory"
                className="surface-ivory mt-8 border-t-2 border-muted-gold bg-warm-ivory p-7 text-light-on-surface md:p-10"
              >
                <div className="space-y-5 font-body text-body-lg text-light-on-surface">
                  {String(memory.body)
                    .split(/\n{2,}/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                </div>
              </article>
            ) : null}
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start md:gap-gutter-xl">
          <div className={storyOpen ? 'md:col-span-6' : 'md:col-span-7'}>
            {primaryPhoto.lens && !storyOpen ? (
              <MemoryLens
                src={lensSrc}
                alt={primaryPhoto.alt}
                photoId={primaryPhoto.id}
                sizes="(min-width: 768px) 58vw, 100vw"
                aspectRatio="3 / 4"
                focus={primaryPhoto.focus}
              />
            ) : (
              <Photo
                id={primaryPhoto.id}
                alt={primaryPhoto.alt}
                sizes="(min-width: 768px) 58vw, 100vw"
                ratio={storyOpen ? '16 / 9' : '3 / 4'}
                focus={primaryPhoto.focus}
                priority
                className="w-full"
              />
            )}

            {/* Additional photos if this memory contains more than one */}
            {(memory.photos?.length ?? 0) > 1 ? (
              <div className="mt-4 grid grid-cols-2 gap-4">
                {memory.photos.slice(1).map((photo) => (
                  <Photo
                    key={photo.id}
                    id={photo.id}
                    alt={photo.alt}
                    sizes="(min-width: 768px) 28vw, 48vw"
                    focus={photo.focus}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className={storyOpen ? 'space-y-6 md:col-span-6' : 'space-y-6 md:col-span-5 md:pt-4'}>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="font-label text-label-sm uppercase text-muted-gold tabular-nums">
                  {formatLongDate(memory.date)}
                </p>
                {memory.title ? (
                  <h1 className="font-headline text-headline-md text-warm-ivory">{memory.title}</h1>
                ) : (
                  <h1 className="sr-only">Memory from {formatLongDate(memory.date)}</h1>
                )}
              </div>

              <KeepButton kept={kept} onToggle={setKept} />
            </div>

            {memory.caption ? (
              <p className="font-body text-body-lg text-warm-ivory/85">{memory.caption}</p>
            ) : null}

            {song ? (
              <SongStrip
                song={song}
                photoId={primaryPhoto?.id}
                photoAlt={primaryPhoto?.alt}
                pairedLabel={`Paired with ${chapter.title}`}
                surface="dark"
              />
            ) : null}

            {hasStory ? (
              <div>
                <ButtonWithIcon
                  ref={storyTriggerRef}
                  surface="dark"
                  icon={<BookOpen size={16} aria-hidden="true" />}
                  aria-expanded={storyOpen}
                  aria-controls="memory-story-sheet"
                  onClick={() => setStoryOpen((v) => !v)}
                >
                  {storyOpen ? 'Hide the memory' : 'Read the memory'}
                </ButtonWithIcon>
              </div>
            ) : null}
          </div>
        </div>
        )}

        {primaryPhoto && hasStory ? (
          <div className="mt-10">
            <StorySheet
              id="memory-story-sheet"
              open={storyOpen}
              onClose={() => {
                setStoryOpen(false);
                requestAnimationFrame(() => storyTriggerRef.current?.focus());
              }}
              memory={memory}
              chapter={chapter}
              song={song}
              photoId={primaryPhoto?.id}
              photoAlt={primaryPhoto?.alt}
            />
          </div>
        ) : null}

        <div className="mt-12">
          <PrevNext monthKey={chapter.month} prev={prev} next={next} />
        </div>
      </main>
    </div>
  );
}
