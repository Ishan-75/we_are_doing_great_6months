import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { MusicProvider } from '@/context/MusicProvider';
import PlayerSheet from '@/components/music/PlayerSheet';
import CompactPlayerBar from '@/components/music/CompactPlayerBar';
import BackgroundAudio from '@/components/music/BackgroundAudio';
import AppRoutes from '@/routes';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <MusicProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <AppRoutes />
      <BackgroundAudio />
      <CompactPlayerBar />
      <PlayerSheet />
    </MusicProvider>
  );
}
