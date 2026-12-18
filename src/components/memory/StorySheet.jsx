import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import SongStrip from '@/components/memory/SongStrip';
import { formatLongDate } from '@/lib/dates';

function paragraphs(text) {
  return String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default function StorySheet({
  id = 'memory-story-sheet',
  open,
  onClose,
  memory,
  chapter,
  song,
  photoId,
  photoAlt,
}) {
  const hideRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    requestAnimationFrame(() => hideRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const paras = paragraphs(memory?.body);
  if (!paras.length) return null;

  return (
    <section
      id={id}
      data-surface="ivory"
      aria-label={memory.title ? `Story: ${memory.title}` : 'Memory story'}
      hidden={!open}
      className={`surface-ivory rounded-2xl border-t-2 border-muted-gold bg-warm-ivory text-light-on-surface shadow-lg transition-all duration-story-expand ease-story-expand ${
        open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-prose px-page-margin py-8 md:px-gutter-xl md:py-10">
        <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-5">
          <div>
            <p className="font-label text-label-sm uppercase text-light-secondary tabular-nums">
              {formatLongDate(memory.date)}
            </p>
            {memory.title ? (
              <h2 className="mt-2 font-headline text-headline-md text-light-on-surface">
                {memory.title}
              </h2>
            ) : null}
          </div>

          <button
            ref={hideRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 px-2 font-label text-label-sm uppercase text-light-secondary transition-colors duration-state-change ease-state-change hover:text-light-primary"
          >
            <span>Hide</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>

        <article className="mt-6 space-y-5 font-body text-body-lg text-light-on-surface">
          {paras.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </article>

        {song ? (
          <div className="mt-8 border-t border-light-outline-variant pt-6">
            <SongStrip
              song={song}
              photoId={photoId}
              photoAlt={photoAlt}
              pairedLabel={`Paired with ${chapter.title}`}
              surface="ivory"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
