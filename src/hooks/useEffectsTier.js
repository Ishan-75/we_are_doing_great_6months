import { useSyncExternalStore } from 'react';
import { safeStorageGet, safeStorageSet } from '@/lib/capabilities';

const KEY = 'us:calm';
const listeners = new Set();

function computeTier() {
  if (typeof window === 'undefined') return 'lite';
  if (safeStorageGet(KEY) === '1') return 'off';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'off';
  if (navigator.connection?.saveData) return 'off';
  const mem = navigator.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return mem <= 3 || cores <= 4 ? 'lite' : 'full';
}

let snapshot = computeTier();
let listenersBound = false;

function notify() {
  snapshot = computeTier();
  listeners.forEach((listener) => listener());
}

function bindMediaListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (mq?.addEventListener) mq.addEventListener('change', notify);
  else if (mq?.addListener) mq.addListener(notify);
}

export function isCalmMode() {
  return safeStorageGet(KEY) === '1';
}

export function setCalm(on) {
  safeStorageSet(KEY, on ? '1' : '0');
  notify();
}

export function useEffectsTier() {
  bindMediaListeners();
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => snapshot,
    () => 'lite',
  );
}
