import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import { site } from '@/lib/content';
import CalmToggle from '@/components/fx/CalmToggle';
import { ButtonIcon } from '@/components/ui/Buttons';

export default function NavOverlay({ open, onClose }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  const navLabels = site.nav ?? {};

  return (
    <div
      id="site-nav-overlay"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-midnight px-page-margin pb-10 pt-3 duration-story-expand ease-story-expand"
    >
      <div className="flex h-16 items-center justify-between">
        <span className="font-title text-title-lg tracking-[0.06em] text-warm-ivory">
          US <span className="mx-2 text-muted-gold">—</span> 2026
        </span>
        <ButtonIcon ref={closeRef} surface="dark" label="Close navigation menu" onClick={onClose}>
          <X size={24} aria-hidden="true" />
        </ButtonIcon>
      </div>

      <nav aria-label="Mobile menu" className="my-auto flex flex-col gap-6">
        <Link
          to="/"
          onClick={onClose}
          className="font-display text-headline-lg text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          Prelude
        </Link>
        <Link
          to="/memories"
          onClick={onClose}
          className="font-display text-headline-lg text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          {navLabels.memories || 'Memories'}
        </Link>
        <Link
          to="/#journey"
          onClick={onClose}
          className="font-display text-headline-lg text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          {navLabels.journey || 'Our Journey'}
        </Link>
        <Link
          to="/epilogue"
          onClick={onClose}
          className="font-display text-headline-lg text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          {navLabels.epilogue || 'Epilogue'}
        </Link>
      </nav>

      <div className="flex flex-col gap-4 border-t border-dark-outline-variant pt-6">
        <div className="flex items-center justify-between gap-4">
          <CalmToggle surface="dark" />
          <span className="font-label text-label-sm uppercase text-dusty-neutral">
            Private archive
          </span>
        </div>
      </div>
    </div>
  );
}
