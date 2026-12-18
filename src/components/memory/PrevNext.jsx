import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PrevNext({ monthKey, prev, next }) {
  return (
    <nav
      aria-label="Adjacent memories"
      className="flex items-center justify-between gap-4 border-t border-dark-outline-variant pt-6"
    >
      {prev ? (
        <Link
          to={`/memories/${monthKey}/${prev.id}`}
          className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-dusty-neutral/40"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Previous</span>
        </span>
      )}

      {next ? (
        <Link
          to={`/memories/${monthKey}/${next.id}`}
          className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-warm-ivory transition-colors duration-state-change ease-state-change hover:text-muted-gold"
        >
          <span>Next</span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-11 items-center gap-2 font-label text-label-lg uppercase text-dusty-neutral/40"
        >
          <span>Next</span>
          <ChevronRight size={18} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
