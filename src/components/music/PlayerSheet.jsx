import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown, Music } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';
import Photo from '@/components/ui/Photo';
import { ButtonIcon } from '@/components/ui/Buttons';

export default function PlayerSheet() {
  const { current, sheetOpen, collapseSheet } = useMusic();
  const closeRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        collapseSheet();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sheetOpen, collapseSheet]);

  if (!sheetOpen || !current?.song) return null;

  const { song, photoId, photoAlt, pairedLabel } = current;
  const spotifyType = song.spotifyType || 'track';
  const trackUrl = song.spotifyTrackId
    ? `https://open.spotify.com/${spotifyType}/${song.spotifyTrackId}`
    : '';

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Our Soundtrack"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-midnight px-page-margin pb-8 pt-6 duration-story-expand ease-story-expand md:px-gutter-xl"
    >
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <p className="font-label text-label-sm uppercase text-muted-gold">Our soundtrack</p>
        <ButtonIcon ref={closeRef} surface="dark" label="Collapse player" onClick={collapseSheet}>
          <ChevronDown size={22} aria-hidden="true" />
        </ButtonIcon>
      </div>

      <div className="mx-auto my-auto flex w-full max-w-lg flex-col items-center gap-8 py-6 text-center">
        <div className="w-48 overflow-hidden border border-dark-outline bg-dark-surface-container md:w-56">
          {photoId ? (
            <Photo
              id={photoId}
              alt={photoAlt || song.title}
              sizes="224px"
              ratio="1 / 1"
              priority
              className="w-full"
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center text-muted-gold">
              <Music size={40} aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          {pairedLabel ? (
            <p className="font-label text-label-sm uppercase text-dusty-neutral">{pairedLabel}</p>
          ) : null}
          <h2 className="font-headline text-headline-md text-warm-ivory">{song.title}</h2>
          <p className="font-body text-body-md text-dusty-neutral">{song.artist}</p>
        </div>

        {song.spotifyTrackId ? (
          <div className="w-full space-y-5">
            <iframe
              key={`${spotifyType}-${song.spotifyTrackId}`}
              title={`${song.title} by ${song.artist} on Spotify`}
              src={`https://open.spotify.com/embed/${spotifyType}/${song.spotifyTrackId}?utm_source=generator&theme=0`}
              width="100%"
              height={spotifyType === 'track' ? '152' : '352'}
              loading="lazy"
              style={{ border: 0, borderRadius: 12 }}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />

            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-muted-gold px-7 py-3 font-label text-label-lg uppercase text-midnight transition-colors duration-state-change ease-state-change hover:bg-warm-ivory"
            >
              <span>Open in Spotify</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>

      <div className="mx-auto w-full max-w-2xl border-t border-dark-outline-variant pt-4 text-center">
        <button
          type="button"
          onClick={collapseSheet}
          className="inline-flex min-h-11 items-center px-4 font-label text-label-sm uppercase text-dusty-neutral transition-colors duration-state-change ease-state-change hover:text-warm-ivory"
        >
          Continue exploring
        </button>
      </div>
    </div>
  );
}
