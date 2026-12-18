import { ArrowUpRight, Music } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';

export default function SongStrip({
  song,
  photoId,
  photoAlt,
  pairedLabel,
  surface = 'dark',
  className = '',
}) {
  const { openSong } = useMusic();
  if (!song) return null;

  const isIvory = surface === 'ivory';
  const spotifyType = song.spotifyType || 'track';
  const trackUrl = song.spotifyTrackId
    ? `https://open.spotify.com/${spotifyType}/${song.spotifyTrackId}`
    : '';

  const handleOpen = (e) => {
    openSong({ song, photoId, photoAlt, pairedLabel }, e.currentTarget);
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2 ${
        isIvory
          ? 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
          : 'border-dark-outline bg-dark-surface-container text-warm-ivory'
      } ${className}`}
    >
      <button
        type="button"
        onClick={handleOpen}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
      >
        <Music
          size={16}
          aria-hidden="true"
          className={isIvory ? 'shrink-0 text-light-secondary' : 'shrink-0 text-muted-gold'}
        />
        <span className="min-w-0">
          <span className="block truncate font-body text-body-md font-medium">{song.title}</span>
          <span
            className={`block truncate font-label text-label-sm uppercase ${
              isIvory ? 'text-light-on-surface-variant' : 'text-dusty-neutral'
            }`}
          >
            {song.artist}
          </span>
        </span>
      </button>

      {trackUrl ? (
        <a
          href={trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-11 shrink-0 items-center gap-1 px-2 font-label text-label-sm uppercase transition-colors duration-state-change ease-state-change ${
            isIvory
              ? 'text-light-secondary hover:text-light-primary'
              : 'text-muted-gold hover:text-warm-ivory'
          }`}
        >
          <span>Spotify</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
