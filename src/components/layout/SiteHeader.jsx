import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Menu } from 'lucide-react';
import { site } from '@/lib/content';
import NavOverlay from '@/components/layout/NavOverlay';
import { ButtonIcon } from '@/components/ui/Buttons';

export default function SiteHeader({ surface = 'dark', rightSlot = null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLabels = site.nav ?? {};
  const isIvory = surface === 'ivory';

  const bgClass = isIvory
    ? 'bg-light-surface border-b border-light-outline-variant'
    : scrolled
      ? 'bg-midnight/90 border-b border-dark-outline-variant'
      : 'bg-midnight/60 border-b border-transparent';

  const linkClass = isIvory
    ? 'text-light-on-surface hover:text-light-primary'
    : 'text-warm-ivory hover:text-muted-gold';

  return (
    <>
      <header
        data-surface={isIvory ? 'ivory' : 'dark'}
        className={`fixed inset-x-0 top-0 z-40 h-16 transition-colors duration-state-change ease-state-change md:h-20 ${bgClass}`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-page-margin md:px-gutter-xl">
          <Link
            to="/"
            className={`inline-flex min-h-11 items-center font-title text-title-lg tracking-[0.06em] ${linkClass}`}
          >
            US <span className={isIvory ? 'mx-2 text-light-secondary' : 'mx-2 text-muted-gold'}>—</span> 2026
          </Link>

          {rightSlot ? (
            <div className="flex items-center gap-2">{rightSlot}</div>
          ) : (
            <>
              <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
                <Link
                  to="/memories"
                  className={`inline-flex min-h-11 items-center font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change ${linkClass}`}
                >
                  {navLabels.memories || 'Memories'}
                </Link>
                <Link
                  to="/#journey"
                  className={`inline-flex min-h-11 items-center font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change ${linkClass}`}
                >
                  {navLabels.journey || 'Our Journey'}
                </Link>
                <Link
                  to="/epilogue"
                  className={`inline-flex min-h-11 items-center font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change ${linkClass}`}
                >
                  {navLabels.epilogue || 'Epilogue'}
                </Link>
              </nav>

              <ButtonIcon
                ref={triggerRef}
                surface={isIvory ? 'ivory' : 'dark'}
                label="Open navigation menu"
                aria-expanded={menuOpen}
                aria-controls="site-nav-overlay"
                onClick={() => setMenuOpen(true)}
                className="md:hidden"
              >
                <Menu size={22} aria-hidden="true" />
              </ButtonIcon>
            </>
          )}
        </div>
      </header>

      <NavOverlay
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          requestAnimationFrame(() => triggerRef.current?.focus());
        }}
      />
    </>
  );
}
