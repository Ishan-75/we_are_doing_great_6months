import { useCallback, useSyncExternalStore } from 'react';
import { safeStorageGet, safeStorageSet } from '@/lib/capabilities';

const KEY = 'us:kept';
const listeners = new Set();

function readSet() {
  const raw = safeStorageGet(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let cache = readSet();

function emit() {
  listeners.forEach((cb) => cb());
}

export function toggleKeptMemory(id, forceValue) {
  const current = new Set(cache);
  const nextValue = typeof forceValue === 'boolean' ? forceValue : !current.has(id);
  if (nextValue) current.add(id);
  else current.delete(id);
  cache = Array.from(current);
  safeStorageSet(KEY, JSON.stringify(cache));
  emit();
  return nextValue;
}

export function useKeptIds() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cache,
    () => [],
  );
}

export function useKept(id) {
  const ids = useKeptIds();
  const kept = ids.includes(id);
  const setKept = useCallback((next) => toggleKeptMemory(id, next), [id]);
  return [kept, setKept];
}
