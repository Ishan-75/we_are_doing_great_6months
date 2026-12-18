import { useCallback, useState } from 'react';
import manifest from '@/data/images.manifest.json';

function buildSrcSet(files, format) {
  return Object.entries(files)
    .map(([width, entry]) => `${entry[format]} ${width}w`)
    .join(', ');
}

export default function Photo({
  id,
  alt,
  sizes = '100vw',
  ratio,
  focus,
  priority = false,
  rounded = true,
  className = '',
  imgClassName = '',
  viewTransitionName,
}) {
  const img = id ? manifest[id] : null;
  const [loaded, setLoaded] = useState(false);

  const imgRef = useCallback((node) => {
    if (node?.complete && node.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  const radiusClass = rounded ? 'rounded-xl' : 'rounded-none';

  if (!img) {
    return (
      <div
        className={`relative overflow-hidden bg-dark-surface-container ${radiusClass} ${className}`}
        style={{ aspectRatio: ratio ?? '3 / 4' }}
        role="img"
        aria-label={alt || 'Photograph unavailable'}
      />
    );
  }

  const objectPosition = focus ? `${focus.x}% ${focus.y}%` : '50% 40%';
  const fallbackSrc =
    img.files['960']?.webp ?? img.files['480']?.webp ?? img.files['1600']?.webp;

  return (
    <div
      className={`relative overflow-hidden bg-light-surface-container ${radiusClass} ${className}`}
      style={{
        aspectRatio: ratio ?? `${img.width} / ${img.height}`,
        backgroundColor: img.dominant,
        backgroundImage: img.lqip ? `url(${img.lqip})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <picture className="block h-full w-full">
        <source type="image/avif" srcSet={buildSrcSet(img.files, 'avif')} sizes={sizes} />
        <source type="image/webp" srcSet={buildSrcSet(img.files, 'webp')} sizes={sizes} />
        <img
          ref={imgRef}
          src={fallbackSrc}
          alt={alt}
          width={img.width}
          height={img.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          style={{
            objectPosition,
            viewTransitionName: viewTransitionName || undefined,
          }}
          className={`h-full w-full object-cover transition-opacity duration-image-reveal ease-image-reveal ${
            loaded || priority ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      </picture>
    </div>
  );
}
