import { Link } from 'react-router';
import { ButtonPrimaryDark } from '@/components/ui/Buttons';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('');

  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-midnight px-page-margin text-center text-warm-ivory"
    >
      <Link to="/" className="font-title text-title-lg tracking-[0.06em] text-warm-ivory">
        US <span className="mx-2 text-muted-gold">—</span> 2026
      </Link>
      <div className="my-6 h-px w-12 bg-muted-gold" aria-hidden="true" />
      <h1 className="font-display text-headline-md text-warm-ivory">
        This page isn&apos;t part of the archive.
      </h1>
      <div className="mt-8">
        <ButtonPrimaryDark to="/">Return home</ButtonPrimaryDark>
      </div>
    </main>
  );
}
