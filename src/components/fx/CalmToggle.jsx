import { useState } from 'react';
import { isCalmMode, setCalm, useEffectsTier } from '@/hooks/useEffectsTier';

export default function CalmToggle({ surface = 'dark', className = '' }) {
  const tier = useEffectsTier();
  const [calm, setCalmState] = useState(() => isCalmMode());

  const handleToggle = () => {
    const next = !calm;
    setCalm(next);
    setCalmState(next);
  };

  const label = calm ? 'Calm mode: On' : 'Calm mode: Off';
  const colorClasses =
    surface === 'ivory'
      ? 'text-light-on-surface-variant hover:text-light-primary border-light-outline-variant'
      : 'text-dusty-neutral hover:text-warm-ivory border-dark-outline';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={calm}
      title={`Current effects tier: ${tier}`}
      className={`inline-flex min-h-11 items-center gap-2 border px-3 font-label text-label-sm uppercase transition-colors duration-state-change ease-state-change ${colorClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${calm ? 'bg-dusty-neutral' : 'bg-muted-gold'}`}
      />
      <span>{label}</span>
    </button>
  );
}
