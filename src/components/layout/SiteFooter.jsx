import CalmToggle from '@/components/fx/CalmToggle';

export default function SiteFooter() {
  return (
    <footer className="border-t border-dark-outline-variant bg-midnight px-page-margin py-section md:px-gutter-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="font-label text-label-lg uppercase text-warm-ivory">
            US — 2026 <span className="mx-2 text-muted-gold">·</span> ISHAN &amp; SUGANTHI
          </p>
          <p className="mt-2 font-label text-label-sm uppercase text-dusty-neutral">
            A private archive
          </p>
        </div>
        <CalmToggle surface="dark" />
      </div>
    </footer>
  );
}
