import { ArrowUpRight, ChevronUp, Music } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';
import { getPhotoSrc } from '@/lib/content';

export default function CompactPlayerBar() {
  const { current, sheetOpen, expandSheet } = useMusic();

  // Audit A14: absent until the visitor chooses a song
  if (!current?.song || sheetOpen) return null;

  const { song, photoId, photoAlt } = current;
  const thumb = photoId ? getPhotoSrc(photoId, '480', 'webp') : '';
  const spotifyType = song.spotifyType || 'track';
  const trackUrl = song.spotifyTrackId
    ? `https://open.spotify.com/${spotifyType}/${song.spotifyTrackId}`
    : '';

  return (
    <aside
      aria-label="Selected song"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-dark-outline bg-dark-surface-container-low pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-page-margin md:px-gutter-xl">
        <button
          type="button"
          onClick={(e) => expandSheet(e.currentTarget)}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
          aria-label={`Open player for ${song.title}`}
        >
          {thumb ? (
            <img
              src={thumb}
              alt={photoAlt || song.title}
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dark-surface-container text-muted-gold">
              <Music size={16} aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-title text-title-md text-warm-ivory">
              {song.title}
            </span>
            <span className="block truncate font-label text-label-sm uppercase text-dusty-neutral">
              {song.artist}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {trackUrl ? (
            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${song.title} in Spotify`}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-gold transition-colors duration-state-change ease-state-change hover:text-warm-ivory"
            >
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={(e) => expandSheet(e.currentTarget)}
            aria-label="Expand soundtrack player"
            className="inline-flex h-11 w-11 items-center justify-center text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
          >
            <ChevronUp size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
