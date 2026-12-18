import { useState } from 'react';
import { CrumpledLetter, HoldToOpen } from '@/components/fx/wrappers';

function renderParagraphs(text) {
  return String(text || '')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export default function LetterBlock({
  body,
  reveal = 'crumple',
  signature = 'Ishan',
  label = 'Private note',
}) {
  const paragraphs = renderParagraphs(body);
  const [opened, setOpened] = useState(reveal === 'open');

  if (!paragraphs.length) return null;

  return (
    <section aria-label={label} className="w-full">
      {!opened ? (
        <div className="flex flex-col items-center gap-6 rounded-2xl border border-dark-outline bg-dark-surface-container p-6 text-center md:p-10">
          <p className="font-label text-label-sm uppercase text-muted-gold">{label}</p>
          <div className="w-full max-w-sm">
            <CrumpledLetter
              src="/img/letter-paper.webp"
              alt={label}
              width={260}
              height={325}
            />
          </div>
          <p className="font-body text-body-md text-dusty-neutral">
            Hold and drag the paper, or open to read.
          </p>
          <HoldToOpen
            label="Hold to open letter"
            doneLabel="Opened"
            holdTime={1000}
            onOpen={() => setOpened(true)}
          />
        </div>
      ) : (
        <article
          data-surface="ivory"
          className="surface-ivory rounded-2xl border-t-2 border-muted-gold bg-warm-ivory p-8 text-light-on-surface shadow-lg md:p-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
            <p className="font-label text-label-sm uppercase text-light-secondary">{label}</p>
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex min-h-11 items-center px-2 font-label text-label-sm uppercase text-light-secondary transition-colors duration-state-change ease-state-change hover:text-light-primary"
            >
              Fold letter
            </button>
          </div>
          <div className="mt-6 max-w-prose space-y-5 font-body text-body-lg text-light-on-surface">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          {signature ? (
            <p className="mt-8 font-title text-title-lg italic text-light-primary">— {signature}</p>
          ) : null}
        </article>
      )}
    </section>
  );
}
