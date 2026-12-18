import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · US — 2026` : 'US — 2026';
  }, [title]);
}
