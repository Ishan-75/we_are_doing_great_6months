import { lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import FxGate from '@/components/fx/FxGate';
import Photo from '@/components/ui/Photo';
import { isDesktopWidth, isFinePointer } from '@/lib/capabilities';

// Lazy vendor imports at module scope so every effect splits into its own chunk.
const LazySplitText = lazy(() => import('@/components/SplitText'));
const LazyCountUp = lazy(() => import('@/components/CountUp'));
const LazyFlipCard = lazy(() => import('@/components/FlipCard'));
const LazyHoldButton = lazy(() => import('@/components/HoldButton'));
const LazyFocusLens = lazy(() => import('@/components/FocusLens'));
const LazyPulseHeart = lazy(() => import('@/components/PulseHeart'));
const LazyTargetCursor = lazy(() => import('@/components/TargetCursor'));
const LazyHoloCard = lazy(() => import('@/components/HoloCard'));
const LazyHalftoneReveal = lazy(() => import('@/components/HalftoneReveal'));
const LazyDriftWall = lazy(() => import('@/components/DriftWall'));
const LazyParticleRays = lazy(() => import('@/components/ParticleRays'));
const LazyHeatwave = lazy(() => import('@/components/Heatwave'));
const LazyPaperCrumple = lazy(() => import('@/components/PaperCrumple'));

export function SectionTitle({ text, as = 'h2', className = '', trigger = 'view' }) {
  const Tag = as;
  const fallback = <Tag className={className}>{text}</Tag>;
  return (
    <FxGate minTier="lite" fallback={fallback}>
      <Tag className={className}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className="block">
          <LazySplitText
            text={text}
            tag="span"
            effect="rise"
            splitType="words"
            delay={55}
            duration={0.85}
            trigger={trigger}
            threshold={0.2}
            textAlign="left"
            className="inline-block"
          />
        </span>
      </Tag>
    </FxGate>
  );
}

export function StatCounter({ value, className = '' }) {
  const fallback = <span className={`tabular-nums ${className}`}>{value}</span>;
  return (
    <FxGate minTier="lite" fallback={fallback} className="inline-block">
      <LazyCountUp
        from={0}
        to={value}
        duration={1.1}
        trigger="view"
        easing="easeOut"
        className={`tabular-nums ${className}`}
      />
    </FxGate>
  );
}

export function ChapterFlipCard({ chapter, width = 248, height = 330 }) {
  const fine = isFinePointer();
  const front = (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-dark-surface-container">
      {chapter.cover ? (
        <Photo
          id={chapter.cover}
          alt={chapter.title}
          sizes={`${width}px`}
          ratio="3 / 4"
          rounded={false}
          className="h-full w-full"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/25 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-5 text-left">
        <p className="font-label text-label-sm uppercase text-muted-gold tabular-nums">
          Chapter {chapter.number}
        </p>
        <p className="mt-1 font-title text-title-lg text-warm-ivory">{chapter.name}</p>
      </div>
    </div>
  );

  const stopBubble = (e) => {
    e.stopPropagation();
  };

  const countLabel =
    chapter.photoCount > 0
      ? `${chapter.photoCount} ${chapter.photoCount === 1 ? 'photograph' : 'photographs'}`
      : `${chapter.count} ${chapter.count === 1 ? 'memory' : 'memories'}`;

  const back = (
    <div className="flex h-full w-full flex-col justify-between rounded-xl border border-dark-outline bg-dark-surface-container p-6 text-left">
      <div>
        <p className="font-label text-label-sm uppercase text-muted-gold tabular-nums">
          Chapter {chapter.number}
        </p>
        <h3 className="mt-2 font-headline text-headline-md text-warm-ivory">{chapter.title}</h3>
        <p className="mt-3 font-label text-label-sm uppercase text-dusty-neutral tabular-nums">
          {countLabel}
        </p>
        {chapter.storyCount > 0 ? (
          <p className="mt-1 font-label text-label-sm uppercase text-muted-gold tabular-nums">
            {chapter.storyCount} {chapter.storyCount === 1 ? 'story' : 'stories'}
          </p>
        ) : null}
        {chapter.intro ? (
          <p className="mt-4 line-clamp-3 font-body text-body-md text-warm-ivory/80">
            {chapter.intro}
          </p>
        ) : null}
      </div>
      <Link
        to={`/memories/${chapter.month}`}
        onPointerDown={stopBubble}
        onPointerUp={stopBubble}
        onClick={stopBubble}
        onKeyDown={stopBubble}
        className="inline-flex min-h-11 items-center gap-2 self-start border-b border-muted-gold font-label text-label-lg uppercase text-muted-gold transition-colors duration-state-change ease-state-change hover:border-warm-ivory hover:text-warm-ivory"
      >
        Open chapter
      </Link>
    </div>
  );

  const fallback = (
    <Link
      to={`/memories/${chapter.month}`}
      className="group relative block overflow-hidden rounded-xl border border-dark-outline-variant bg-dark-surface-container"
      style={{ width, height }}
    >
      {front}
    </Link>
  );

  return (
    <FxGate minTier="lite" fallback={fallback} className="shrink-0">
      <LazyFlipCard
        width={width}
        height={height}
        radius={12}
        axis="y"
        flipOnClick
        draggable={false}
        tilt={fine}
        tiltMax={6}
        glare={fine}
        glareOpacity={0.14}
        hoverScale={1.02}
        perspective={1100}
        background="#2A1820"
        color="#EDE3D4"
        shadow
        shadowOpacity={0.35}
        ariaLabel={`${chapter.title} chapter card`}
        front={front}
        back={back}
      />
    </FxGate>
  );
}

export function HoldToOpen({
  label = 'Hold to open',
  doneLabel = 'Opened',
  onOpen,
  holdTime = 1200,
}) {
  const fallback = (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-muted-gold px-7 py-3 font-label text-label-lg uppercase text-midnight transition-colors duration-state-change ease-state-change hover:bg-warm-ivory"
    >
      {label}
    </button>
  );

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <FxGate minTier="lite" fallback={fallback} eager>
        <LazyHoldButton
          onHold={onOpen}
          doneLabel={doneLabel}
          backgroundColor="#2A1820"
          fillColor="#B99A65"
          textColor="#EDE3D4"
          fillTextColor="#160E12"
          size="md"
          radius={10}
          fillDirection="right"
          holdTime={holdTime}
          releaseTime={200}
          pressScale={0.98}
          wave
          waveAmplitude={4}
          glow={false}
          resetAfter={1200}
        >
          {label}
        </LazyHoldButton>
      </FxGate>
      <button type="button" onClick={onOpen} className="sr-only">
        {label} immediately
      </button>
    </div>
  );
}

export function MemoryLens({ src, alt, aspectRatio = '3 / 4', photoId, sizes, focus }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fallback = (
    <Photo
      id={photoId}
      alt={alt}
      sizes={sizes}
      ratio={aspectRatio}
      focus={focus}
      priority
      className="w-full"
    />
  );

  return (
    <div ref={containerRef} className="w-full overflow-hidden rounded-xl">
      <FxGate minTier="lite" fallback={fallback} eager>
        {width > 0 ? (
          <LazyFocusLens
            src={src}
            alt={alt}
            zoom={2.2}
            diameter={132}
            refraction={0.6}
            dispersion={0.2}
            softness={0.2}
            width={width}
            aspectRatio={aspectRatio}
            radius={12}
            showBadge={false}
          />
        ) : (
          fallback
        )}
      </FxGate>
    </div>
  );
}

export function KeepButton({ kept, onToggle }) {
  const fallback = (
    <button
      type="button"
      onClick={() => onToggle(!kept)}
      aria-pressed={kept}
      aria-label={kept ? 'Remove from kept moments' : 'Keep this memory'}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-state-change ease-state-change ${
        kept
          ? 'border-muted-gold bg-dark-surface-container text-muted-gold'
          : 'border-dark-outline text-dusty-neutral hover:text-warm-ivory'
      }`}
    >
      <span aria-hidden="true">{kept ? '♥' : '♡'}</span>
    </button>
  );

  return (
    <FxGate minTier="lite" fallback={fallback} eager>
      <LazyPulseHeart
        showCount={false}
        defaultLiked={kept}
        onChange={(liked) => onToggle(liked)}
        size={40}
        idleOutline
        likedColor="#B99A65"
        idleColor="#A68B86"
        pillColor="#2A1820"
        textColor="#EDE3D4"
        duration={480}
        label={kept ? 'Remove from kept moments' : 'Keep this memory'}
      />
    </FxGate>
  );
}

export function GalleryCursor() {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(isFinePointer());
  }, []);

  if (!fine) return null;

  return (
    <FxGate minTier="lite" fallback={null} eager>
      <LazyTargetCursor
        hideDefaultCursor
        parallaxOn
        spinDuration={2.4}
        size={34}
        cornerSize={10}
        thickness={2}
        padding={8}
        cursorColor="#EDE3D4"
        cursorColorOnTarget="#B99A65"
        blendMode="difference"
        matchRadius
        showLabel
        clickEffect
      />
    </FxGate>
  );
}

export function KeepsakeCard({ src, alt, width = 300 }) {
  const fallback = (
    <div
      className="mx-auto overflow-hidden rounded-xl border border-muted-gold/40 bg-dark-surface-container p-2"
      style={{ maxWidth: width }}
    >
      <img
        src={src}
        alt={alt}
        className="block h-auto w-full rounded-lg object-cover"
        loading="lazy"
      />
    </div>
  );

  return (
    <FxGate minTier="full" fallback={fallback}>
      <LazyHoloCard
        image={src}
        alt={alt}
        preset="bursts"
        foilColor="#B99A65"
        intensity={0.55}
        glare={0.35}
        edgeSparkle={0.5}
        tiltMax={10}
        hoverScale={1.02}
        radius={12}
        width={width}
        idle
        shadow
      />
    </FxGate>
  );
}

export function HalftonePhoto({ src, alt, photoId, sizes }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setRevealed(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  const fallback = (
    <Photo id={photoId} alt={alt} sizes={sizes} className="w-full" />
  );

  if (revealed) return fallback;

  return (
    <div
      className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-midnight"
      onClick={() => setRevealed(true)}
    >
      <FxGate minTier="full" fallback={fallback} eager>
        <LazyHalftoneReveal
          src={src}
          mode="mono"
          shape="dot"
          cellSize={7}
          angle={45}
          inkColor="#EDE3D4"
          paperColor="#160E12"
          accentColor="#B99A65"
          revealRadius={150}
          softness={0.6}
          linger={1.4}
          contrast={1.1}
          clickBurst
          intro
        />
      </FxGate>
      <button type="button" onClick={() => setRevealed(true)} className="sr-only">
        Show full photograph
      </button>
    </div>
  );
}

export function WallOfUs({ tiles }) {
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const update = () => setDesktop(isDesktopWidth());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const staticWall = (
    <div className="mx-auto grid max-w-6xl grid-cols-3 gap-gutter-sm px-page-margin md:grid-cols-6 md:gap-gutter-md md:px-gutter-xl">
      {tiles.slice(0, 12).map((tile) => (
        <Link
          key={tile.id}
          to={tile.href}
          className="group relative aspect-[3/2] overflow-hidden rounded-lg bg-dark-surface-container"
          aria-label={tile.title}
        >
          <img
            src={tile.image}
            alt={tile.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-80 transition-opacity duration-state-change ease-state-change group-hover:opacity-100"
          />
        </Link>
      ))}
    </div>
  );

  if (!tiles.length) return null;

  return (
    <FxGate minTier="full" fallback={staticWall} rootMargin="250px">
      <div className="relative overflow-hidden" style={{ height: 'min(72svh, 640px)' }}>
        <LazyDriftWall
          items={tiles.map(({ image, title, href }) => ({ image, title, href }))}
          columns={desktop ? 5 : 3}
          tileWidth={desktop ? 200 : 120}
          tileHeight={desktop ? 132 : 84}
          gap={16}
          tilt={12}
          turn={-10}
          perspective={1200}
          depth={80}
          speed={28}
          direction="up"
          variance={0.4}
          parallax={0.4}
          lift={40}
          fade={0.55}
          dim={0.5}
          overlayColor="#160E12"
          radius={12}
          pauseOnHover
          grayscale={false}
        />
      </div>
    </FxGate>
  );
}

export function HeroRays({ intensity = 0.5, originX = 0.8, className = '' }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const schedule = window.requestIdleCallback
      ? window.requestIdleCallback(() => setReady(true), { timeout: 1200 })
      : window.setTimeout(() => setReady(true), 450);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(schedule);
      else window.clearTimeout(schedule);
    };
  }, []);

  if (!ready) return null;

  return (
    <FxGate
      minTier="full"
      fallback={null}
      eager
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <LazyParticleRays
        color="#B99A65"
        particleColor="#EDE3D4"
        angle={0}
        spread={1}
        particleCount={2400}
        sparkle={0.6}
        rippleStrength={0.6}
        intro
        introDuration={1.8}
        intensity={intensity}
        length={1}
        originX={originX}
        rayCount={8}
        particleSize={1}
        speed={0.6}
        hoverRadius={0.16}
        lightMode={false}
      />
    </FxGate>
  );
}

export function AmbientHeatwave({ opacity = 0.42, className = '' }) {
  return (
    <FxGate
      minTier="full"
      fallback={null}
      eager
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <LazyHeatwave
        colors={['#160E12', '#401B28', '#B99A65', '#A68B86', '#EDE3D4']}
        source="bottom"
        heat={0.55}
        speed={0.65}
        fill={0.28}
        haze={0.22}
        grain={0.18}
        opacity={opacity}
        mouseInteraction={false}
        clickWave={false}
        intro
      />
    </FxGate>
  );
}

export function CrumpledLetter({
  src = '/img/letter-paper.webp',
  alt = 'Folded letter from Ishan',
  width = 300,
  height = 375,
}) {
  const fallback = (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="mx-auto block h-auto w-full max-w-[300px] rounded-xl border border-muted-gold/40 shadow-lg"
    />
  );

  return (
    <FxGate minTier="full" fallback={fallback} className="w-full">
      <LazyPaperCrumple
        src={src}
        alt={alt}
        width={width}
        height={height}
        sceneHeight={340}
        releaseBehavior="restore"
        crumpleAmount={0.78}
        crumpleDuration={0.55}
        releaseDuration={0.45}
        foldCount={6}
        foldSharpness={0.55}
        wrinkleDepth={0.6}
        creaseStrength={0.18}
        paperColor="#EDE3D4"
        paperTexture={0.22}
        draggable
        returnToOrigin
        imageFit="contain"
        roughness={0.9}
        lightIntensity={1.6}
        lightAngle={-35}
        shadow
        shadowOpacity={0.22}
        dragRotation={8}
        dragRadius={160}
        rotation={-2}
        seed={7}
        detail={56}
      />
    </FxGate>
  );
}
