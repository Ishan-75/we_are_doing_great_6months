import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useMusic } from '@/context/MusicProvider';
import { formatSeconds } from '@/lib/dates';

export default function AudioNote({ src, durationSec = 0, label = 'Voice note', transcript = '' }) {
  const audioRef = useRef(null);
  const { registerAudioPlay } = useMusic();
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationSec || 0);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return undefined;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };
    const onTime = () => setCurrentTime(el.currentTime);
    const onMeta = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) setDuration(el.duration);
    };
    const onError = () => setError(true);

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onEnded);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('error', onError);
    };
  }, []);

  if (!src) return null;

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      registerAudioPlay(el);
      el.play().catch(() => setError(true));
    }
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const value = Number(e.target.value);
    el.currentTime = value;
    setCurrentTime(value);
  };

  return (
    <section
      aria-label={label}
      className="border border-dark-outline bg-dark-surface-container p-6"
    >
      <audio ref={audioRef} src={src} preload="none" />
      <div className="flex items-center justify-between gap-4">
        <p className="font-label text-label-sm uppercase text-muted-gold">{label}</p>
        <p className="font-label text-label-sm text-dusty-neutral tabular-nums">
          {formatSeconds(currentTime)} / {formatSeconds(duration)}
        </p>
      </div>

      {error ? (
        <p className="mt-4 font-body text-body-md text-dusty-neutral">
          This recording could not be loaded right now.
        </p>
      ) : (
        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pause voice note' : 'Play voice note'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted-gold text-midnight transition-colors duration-state-change ease-state-change hover:bg-warm-ivory"
          >
            {playing ? (
              <Pause size={18} aria-hidden="true" />
            ) : (
              <Play size={18} fill="currentColor" aria-hidden="true" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek voice note"
            className="h-11 w-full cursor-pointer accent-[#B99A65]"
          />
        </div>
      )}

      {transcript ? (
        <details className="mt-4 border-t border-dark-outline-variant pt-4">
          <summary className="min-h-11 cursor-pointer font-label text-label-sm uppercase text-dusty-neutral hover:text-warm-ivory">
            Transcript
          </summary>
          <p className="mt-2 font-body text-body-md text-warm-ivory/85">{transcript}</p>
        </details>
      ) : null}
    </section>
  );
}
