import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { chapters } from '@/lib/content';

export default function ChapterNav({ activeMonth }) {
  const activeRef = useRef(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: 'auto',
    });
  }, [activeMonth]);

  if (!chapters.length) return null;

  return (
    <nav
      aria-label="Chapters"
      data-surface="ivory"
      className="sticky top-16 z-30 border-b border-light-outline-variant bg-light-surface md:top-20"
    >
      <ul className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-page-margin md:gap-4 md:px-gutter-xl">
        {chapters.map((chapter) => {
          const isActive = chapter.month === activeMonth;
          return (
            <li key={chapter.month} className="shrink-0">
              <Link
                ref={isActive ? activeRef : undefined}
                to={`/memories/${chapter.month}`}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap px-3 font-label uppercase transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'text-label-lg text-light-on-surface'
                    : 'text-label-sm text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {chapter.name}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[2px] bg-light-primary"
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
