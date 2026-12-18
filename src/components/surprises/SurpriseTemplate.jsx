import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import Photo from '@/components/ui/Photo';
import AudioNote from '@/components/music/AudioNote';
import SongStrip from '@/components/memory/SongStrip';
import LetterBlock from '@/components/surprises/LetterBlock';
import { HalftonePhoto, KeepsakeCard } from '@/components/fx/wrappers';
import { getPhotoSrc } from '@/lib/content';

export default function SurpriseTemplate({ surprise, song }) {
  const photo = surprise.photo?.id ? surprise.photo : null;
  const presentation = photo?.presentation || 'plain';
  const photoSrc = photo ? getPhotoSrc(photo.id, '960', 'webp') : '';

  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col gap-12 px-page-margin pb-20 pt-24 md:px-gutter-xl md:pt-32">
      <header className="space-y-4">
        <p className="font-label text-label-sm uppercase text-muted-gold">Hidden chapter</p>
        {surprise.heading ? (
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-warm-ivory">
            {surprise.heading}
          </h1>
        ) : (
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-warm-ivory">
            US — 2026
          </h1>
        )}
      </header>

      {photo ? (
        <figure className="space-y-4">
          {presentation === 'halftone' && photoSrc ? (
            <HalftonePhoto
              src={photoSrc}
              alt={photo.alt || 'Unseen photograph'}
              photoId={photo.id}
              sizes="(min-width: 768px) 680px, 100vw"
            />
          ) : presentation === 'holo' && photoSrc ? (
            <div className="flex justify-center py-4">
              <KeepsakeCard src={photoSrc} alt={photo.alt || 'Unseen photograph'} width={320} />
            </div>
          ) : (
            <Photo
              id={photo.id}
              alt={photo.alt || 'Unseen photograph'}
              sizes="(min-width: 768px) 680px, 100vw"
              priority
              className="w-full"
            />
          )}
        </figure>
      ) : null}

      {surprise.audio?.src ? (
        <AudioNote
          src={surprise.audio.src}
          durationSec={surprise.audio.durationSec}
          transcript={surprise.audio.transcript}
        />
      ) : null}

      {song ? (
        <SongStrip
          song={song}
          photoId={photo?.id}
          photoAlt={photo?.alt}
          pairedLabel="Paired with this moment"
          surface="dark"
        />
      ) : null}

      {surprise.body?.trim() ? (
        <LetterBlock
          body={surprise.body}
          reveal={surprise.letter?.reveal || 'hold'}
          signature="Ishan"
        />
      ) : null}

      <div className="border-t border-dark-outline-variant pt-8">
        <Link
          to="/memories"
          className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-dusty-neutral transition-colors duration-state-change ease-state-change hover:text-warm-ivory"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Return to archive</span>
        </Link>
      </div>
    </div>
  );
}
