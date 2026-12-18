import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, VolumeX } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';
import { site } from '@/lib/content';

export default function BackgroundAudio() {
  const cfg = site.backgroundMusic ?? {};
  const enabled = Boolean(cfg.enabled && cfg.src);
  const { current, sheetOpen, openSong, registerAudioPlay } = useMusic();

  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const [waitingForGesture, setWaitingForGesture] = useState(false);

  const volume =
    typeof cfg.volume === 'number' && Number.isFinite(cfg.volume)
      ? Math.min(1, Math.max(0, cfg.volume))
      : 0.45;

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Pause background score when the Spotify player sheet opens
  useEffect(() => {
    if (!sheetOpen) return;
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [sheetOpen]);

  // Attempt immediate playback on load; if browser blocks autoplay, start on first user interaction
  useEffect(() => {
    if (!enabled || missing) return undefined;
    const el = audioRef.current;
    if (!el) return undefined;

    let disposed = false;

    const onPlay = () => {
      if (disposed) return;
      setPlaying(true);
      setWaitingForGesture(false);
    };
    const onPause = () => {
      if (disposed) return;
      setPlaying(false);
    };
    const onError = () => {
      if (disposed) return;
      setMissing(true);
      setPlaying(false);
      setWaitingForGesture(false);
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('error', onError);

    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('touchstart', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };

    const tryStart = async () => {
      if (disposed || userPausedRef.current || sheetOpen) return false;
      try {
        registerAudioPlay(el);
        await el.play();
        removeGestureListeners();
        return true;
      } catch {
        setWaitingForGesture(true);
        return false;
      }
    };

    const onFirstGesture = (e) => {
      if (disposed || userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      // If user clicked the toggle button itself, let its own handler manage state
      if (e.target?.closest?.('[data-bg-audio-toggle]')) {
        removeGestureListeners();
        return;
      }
      tryStart();
    };

    el.volume = volume;
    tryStart().then((started) => {
      if (!started && !disposed) {
        window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
        window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
        window.addEventListener('keydown', onFirstGesture, { capture: true });
      }
    });

    return () => {
      disposed = true;
      removeGestureListeners();
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('error', onError);
    };
  }, [enabled, missing, registerAudioPlay, sheetOpen, volume]);

  if (!enabled) return null;

  const bottomOffset =
    current && !sheetOpen
      ? 'bottom-[calc(84px+env(safe-area-inset-bottom,0px))]'
      : 'bottom-[calc(18px+env(safe-area-inset-bottom,0px))]';

  const handleToggle = () => {
    // If local file isn't placed yet, open Spotify track instead so the button always works
    if (missing) {
      if (cfg.spotifyTrackId) {
        openSong({
          song: {
            id: 'lover',
            title: cfg.title || 'Lover',
            artist: cfg.artist || 'Taylor Swift',
            spotifyType: 'track',
            spotifyTrackId: cfg.spotifyTrackId,
          },
          pairedLabel: 'Background Score · Spotify',
        });
      }
      return;
    }

    const el = audioRef.current;
    if (!el) return;

    if (!el.paused) {
      userPausedRef.current = true;
      el.pause();
    } else {
      userPausedRef.current = false;
      registerAudioPlay(el);
      el.play().catch(() => setWaitingForGesture(true));
    }
  };

  return (
    <>
      {!missing ? (
        <audio ref={audioRef} src={cfg.src} loop preload="auto" playsInline />
      ) : null}

      <button
        type="button"
        data-bg-audio-toggle
        onClick={handleToggle}
        aria-pressed={playing}
        aria-label={
          missing
            ? `Play ${cfg.title || 'background score'} on Spotify`
            : playing
              ? `Mute ${cfg.title || 'background score'}`
              : `Play ${cfg.title || 'background score'}`
        }
        title={
          missing
            ? `Add ${cfg.src} locally or listen on Spotify`
            : `${cfg.title || 'Lover'} — ${cfg.artist || 'Taylor Swift'}`
        }
        className={`fixed right-4 z-40 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-dark-outline bg-midnight/90 px-4 py-2 font-label text-label-sm uppercase text-warm-ivory shadow-lg transition-colors duration-state-change ease-state-change hover:border-muted-gold hover:text-muted-gold md:right-6 ${bottomOffset}`}
      >
        {missing ? (
          <Music size={15} className="text-muted-gold" aria-hidden="true" />
        ) : playing ? (
          <Pause size={15} className="text-muted-gold" aria-hidden="true" />
        ) : waitingForGesture ? (
          <Play size={15} fill="currentColor" className="text-muted-gold" aria-hidden="true" />
        ) : (
          <VolumeX size={15} className="text-dusty-neutral" aria-hidden="true" />
        )}
        <span className="max-w-[120px] truncate">{cfg.title || 'Lover'}</span>
      </button>
    </>
  );
}
