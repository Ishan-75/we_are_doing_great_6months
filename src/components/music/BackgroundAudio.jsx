import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Music, Pause, Play, VolumeX } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';
import { site } from '@/lib/content';

const SESSION_KEY = 'us:entered';

function hasEnteredSession() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markEnteredSession() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // ignore storage errors (private mode)
  }
}

export default function BackgroundAudio() {
  const cfg = site.backgroundMusic ?? {};
  const enabled = Boolean(cfg.enabled && cfg.src);
  const { pathname } = useLocation();
  const { current, sheetOpen, openSong, registerAudioPlay } = useMusic();

  const audioRef = useRef(null);
  const fadeRafRef = useRef(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const [waitingForGesture, setWaitingForGesture] = useState(false);
  const [showCurtain, setShowCurtain] = useState(false);

  const targetVolume =
    typeof cfg.volume === 'number' && Number.isFinite(cfg.volume)
      ? Math.min(1, Math.max(0, cfg.volume))
      : 0.45;

  const stopFade = useCallback(() => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (el, goal, durationMs = 1100) => {
      stopFade();
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduce || durationMs <= 0) {
        el.volume = goal;
        return;
      }
      const startVol = el.volume;
      const startTime = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-out curve
        const eased = 1 - Math.pow(1 - t, 3);
        el.volume = Math.min(1, Math.max(0, startVol + (goal - startVol) * eased));
        if (t < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
        }
      };
      fadeRafRef.current = requestAnimationFrame(step);
    },
    [stopFade],
  );

  // Sync volume when not fading
  useEffect(() => {
    if (audioRef.current && !fadeRafRef.current) {
      audioRef.current.volume = targetVolume;
    }
  }, [targetVolume]);

  // Pause background score when the Spotify player sheet opens
  useEffect(() => {
    if (!sheetOpen) return;
    stopFade();
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [sheetOpen, stopFade]);

  // Clean up animation frame on unmount
  useEffect(() => () => stopFade(), [stopFade]);

  // Attempt immediate playback on load; attach synchronous gesture fallback + show Entry Curtain on '/' if blocked
  useEffect(() => {
    if (!enabled || missing) return undefined;
    const el = audioRef.current;
    if (!el) return undefined;

    let disposed = false;

    const onPlay = () => {
      if (disposed) return;
      setPlaying(true);
      setWaitingForGesture(false);
      setShowCurtain(false);
      markEnteredSession();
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
      setShowCurtain(false);
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('error', onError);

    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('click', onFirstGesture, true);
      window.removeEventListener('touchstart', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };

    const startSync = () => {
      if (disposed || userPausedRef.current || sheetOpen) return;
      registerAudioPlay(el);
      el.volume = 0;
      const promise = el.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            if (disposed) return;
            removeGestureListeners();
            fadeVolumeTo(el, targetVolume, 1100);
          })
          .catch(() => {
            if (disposed) return;
            setWaitingForGesture(true);
            // Show the quiet Entry Curtain on the home page until she taps Enter
            if (pathname === '/' && !hasEnteredSession()) {
              setShowCurtain(true);
            }
          });
      } else {
        fadeVolumeTo(el, targetVolume, 1100);
        removeGestureListeners();
      }
    };

    const onFirstGesture = (e) => {
      if (disposed || userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      if (e.target?.closest?.('[data-bg-audio-toggle]') || e.target?.closest?.('[data-enter-btn]')) {
        removeGestureListeners();
        return;
      }
      startSync();
    };

    // Attach gesture listeners synchronously so no early tap is ever missed
    if (el.paused && !userPausedRef.current && !sheetOpen) {
      window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('click', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('keydown', onFirstGesture, { capture: true });
      startSync();
    }

    return () => {
      disposed = true;
      removeGestureListeners();
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('error', onError);
    };
  }, [enabled, fadeVolumeTo, missing, pathname, registerAudioPlay, sheetOpen, targetVolume]);

  if (!enabled) return null;

  const bottomOffset =
    current && !sheetOpen
      ? 'bottom-[calc(84px+env(safe-area-inset-bottom,0px))]'
      : 'bottom-[calc(18px+env(safe-area-inset-bottom,0px))]';

  // Synchronous user-gesture handler: guaranteed to unlock audio on Chrome, Safari & iOS
  const handleEnter = () => {
    markEnteredSession();
    setShowCurtain(false);
    userPausedRef.current = false;

    const el = audioRef.current;
    if (!el || missing) return;
    registerAudioPlay(el);
    el.volume = 0;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => fadeVolumeTo(el, targetVolume, 1200)).catch(() => {
        setWaitingForGesture(true);
      });
    } else {
      fadeVolumeTo(el, targetVolume, 1200);
    }
  };

  const handleToggle = () => {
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
      stopFade();
      el.pause();
    } else {
      userPausedRef.current = false;
      registerAudioPlay(el);
      el.volume = 0;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => fadeVolumeTo(el, targetVolume, 800)).catch(() => setWaitingForGesture(true));
      } else {
        el.volume = targetVolume;
      }
    }
  };

  return (
    <>
      {!missing ? (
        <audio ref={audioRef} src={cfg.src} loop preload="auto" playsInline />
      ) : null}

      {/* Minimal one-tap entry curtain so Lover starts immediately on entering (including iOS Safari) */}
      {showCurtain && !missing ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enter US — 2026"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-midnight px-page-margin text-center text-warm-ivory"
        >
          <p className="font-label text-label-sm uppercase text-muted-gold">A private collection</p>
          <h1 className="mt-4 font-display text-display-lg-mobile text-warm-ivory md:text-display-lg">
            US <span className="mx-2 text-muted-gold">—</span> 2026
          </h1>
          <div className="my-6 h-px w-14 bg-muted-gold/70" aria-hidden="true" />
          <p className="max-w-sm font-body text-body-md text-dusty-neutral">
            A private world of our memories.
          </p>
          <button
            type="button"
            data-enter-btn
            autoFocus
            onClick={handleEnter}
            className="mt-9 inline-flex min-h-12 items-center gap-3 rounded-full border border-muted-gold bg-muted-gold px-8 py-3 font-label text-label-lg uppercase text-midnight transition-colors duration-state-change ease-state-change hover:border-warm-ivory hover:bg-warm-ivory"
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />
            <span>Enter</span>
          </button>
          <button
            type="button"
            onClick={() => {
              userPausedRef.current = true;
              markEnteredSession();
              setShowCurtain(false);
            }}
            className="mt-4 inline-flex min-h-11 items-center px-3 font-label text-label-sm uppercase text-dusty-neutral transition-colors duration-state-change ease-state-change hover:text-warm-ivory"
          >
            Enter quietly
          </button>
        </div>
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
