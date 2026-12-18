import { memo } from 'react';
import { Link } from 'react-router';
import { BookOpen, Music } from 'lucide-react';
import Photo from '@/components/ui/Photo';
import HiddenQR from '@/components/surprises/HiddenQR';
import { buildBlocks } from '@/lib/layout';
import { formatDayMonth } from '@/lib/dates';

const PhotoFigure = memo(function PhotoFigure({
  photo,
  monthKey,
  sizes,
  ratio,
  priority = false,
  plateIndex = '',
}) {
  const href = `/memories/${monthKey}/${photo.memoryId}`;
  const dateLabel = formatDayMonth(photo.date);
  const label = photo.title || photo.alt || dateLabel;
  const hasPlate = photo.surprise?.slug && photo.surprise?.placement === 'plate';

  return (
    <figure className="group flex h-full flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl border border-light-outline-variant/80 bg-light-surface-container shadow-sm transition-shadow duration-state-change ease-state-change group-hover:shadow-md">
        <Link
          to={href}
          viewTransition
          data-cursor-label="View"
          aria-label={`View memory from ${dateLabel}${photo.title ? `: ${photo.title}` : ''}`}
          className="cursor-target block overflow-hidden rounded-xl"
        >
          <Photo
            id={photo.id}
            alt={photo.alt}
            sizes={sizes}
            ratio={ratio}
            focus={photo.focus}
            priority={priority}
            rounded={false}
            imgClassName="transition-transform duration-image-reveal ease-image-reveal group-hover:scale-[1.03]"
          />
        </Link>

        {hasPlate ? (
          <div className="mt-3 md:mt-0 md:absolute md:bottom-4 md:right-4">
            <HiddenQR
              slug={photo.surprise.slug}
              size={112}
              plateLabel={plateIndex ? `ARCHIVE PLATE ${plateIndex}` : ''}
            />
          </div>
        ) : null}
      </div>

      <figcaption className="flex items-baseline justify-between gap-4 px-1">
        <div className="min-w-0">
          {photo.title ? (
            <p className="truncate font-title text-title-lg text-light-on-surface">{photo.title}</p>
          ) : (
            <span className="sr-only">{label}</span>
          )}
          {photo.caption ? (
            <p className="mt-0.5 line-clamp-2 font-body text-body-md text-light-on-surface-variant">
              {photo.caption}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-light-secondary">
          {photo.hasStory ? <BookOpen size={13} aria-label="Has story" /> : null}
          {photo.hasSong ? <Music size={13} aria-label="Has song" /> : null}
          <span className="font-label text-label-sm uppercase tabular-nums">{dateLabel}</span>
        </div>
      </figcaption>
    </figure>
  );
});

export default function GalleryBlocks({ photos, monthKey }) {
  const blocks = buildBlocks(photos);
  let counter = 0;

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {blocks.map((block, idx) => {
        const isFirst = idx === 0;

        if (block.kind === 'landscape-pair') {
          const [first, second] = block.items;
          counter += 1;
          const plateA = String(counter).padStart(2, '0');
          counter += 1;
          const plateB = String(counter).padStart(2, '0');
          return (
            <div
              key={`${first.key}-${second.key}`}
              className="gallery-block grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-gutter-xl"
            >
              <PhotoFigure
                photo={first}
                monthKey={monthKey}
                sizes="(min-width: 768px) 48vw, 100vw"
                ratio="16 / 10"
                priority={isFirst}
                plateIndex={plateA}
              />
              <PhotoFigure
                photo={second}
                monthKey={monthKey}
                sizes="(min-width: 768px) 48vw, 100vw"
                ratio="16 / 10"
                priority={isFirst}
                plateIndex={plateB}
              />
            </div>
          );
        }

        if (block.kind === 'portrait-pair') {
          const [first, second] = block.items;
          counter += 1;
          const plateA = String(counter).padStart(2, '0');
          counter += 1;
          const plateB = String(counter).padStart(2, '0');
          return (
            <div
              key={`${first.key}-${second.key}`}
              className="gallery-block mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 md:gap-gutter-xl"
            >
              <PhotoFigure
                photo={first}
                monthKey={monthKey}
                sizes="(min-width: 768px) 42vw, 100vw"
                ratio="3 / 4"
                priority={isFirst}
                plateIndex={plateA}
              />
              <PhotoFigure
                photo={second}
                monthKey={monthKey}
                sizes="(min-width: 768px) 42vw, 100vw"
                ratio="3 / 4"
                priority={isFirst}
                plateIndex={plateB}
              />
            </div>
          );
        }

        if (block.kind === 'wide') {
          counter += 1;
          const plate = String(counter).padStart(2, '0');
          return (
            <div key={block.items[0].key} className="gallery-block mx-auto w-full max-w-5xl">
              <PhotoFigure
                photo={block.items[0]}
                monthKey={monthKey}
                sizes="(min-width: 768px) 84vw, 100vw"
                ratio="16 / 9"
                priority={isFirst}
                plateIndex={plate}
              />
            </div>
          );
        }

        // 'full' portrait block (cleanly centered)
        counter += 1;
        const plate = String(counter).padStart(2, '0');
        return (
          <div key={block.items[0].key} className="gallery-block mx-auto w-full max-w-xl">
            <PhotoFigure
              photo={block.items[0]}
              monthKey={monthKey}
              sizes="(min-width: 768px) 520px, 100vw"
              ratio="3 / 4"
              priority={isFirst}
              plateIndex={plate}
            />
          </div>
        );
      })}
    </div>
  );
}
