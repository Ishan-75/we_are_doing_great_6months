import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const MusicContext = createContext(null);

export function MusicProvider({ children }) {
  const [current, setCurrent] = useState(null); // { song, photoId, photoAlt, pairedLabel, memoryHref }
  const [sheetOpen, setSheetOpen] = useState(false);
  const triggerRef = useRef(null);
  const activeAudioRef = useRef(null);

  const registerAudioPlay = useCallback((audioEl) => {
    if (activeAudioRef.current && activeAudioRef.current !== audioEl) {
      activeAudioRef.current.pause();
    }
    activeAudioRef.current = audioEl;
  }, []);

  const openSong = useCallback((payload, triggerElement = null) => {
    if (!payload?.song) return;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
    }
    triggerRef.current = triggerElement;
    setCurrent(payload);
    setSheetOpen(true);
  }, []);

  const expandSheet = useCallback((triggerElement = null) => {
    if (!current) return;
    if (triggerElement) triggerRef.current = triggerElement;
    setSheetOpen(true);
  }, [current]);

  const collapseSheet = useCallback(() => {
    setSheetOpen(false);
    const trigger = triggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const dismissPlayer = useCallback(() => {
    setSheetOpen(false);
    setCurrent(null);
  }, []);

  useEffect(() => {
    const height = current && !sheetOpen ? '68px' : '0px';
    document.documentElement.style.setProperty('--player-h', height);
    return () => {
      document.documentElement.style.setProperty('--player-h', '0px');
    };
  }, [current, sheetOpen]);

  const value = useMemo(
    () => ({
      current,
      sheetOpen,
      openSong,
      expandSheet,
      collapseSheet,
      dismissPlayer,
      registerAudioPlay,
    }),
    [current, sheetOpen, openSong, expandSheet, collapseSheet, dismissPlayer, registerAudioPlay],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside MusicProvider');
  return ctx;
}
