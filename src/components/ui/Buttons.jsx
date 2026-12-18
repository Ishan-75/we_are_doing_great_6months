import { forwardRef } from 'react';
import { Link } from 'react-router';

const primaryDarkClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-muted-gold px-7 py-3 font-label text-label-lg uppercase text-midnight transition-colors duration-state-change ease-state-change hover:bg-warm-ivory disabled:cursor-not-allowed disabled:opacity-40';

export function ButtonPrimaryDark({ to, href, className = '', children, ...props }) {
  if (to) {
    return (
      <Link to={to} className={`${primaryDarkClass} ${className}`} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={`${primaryDarkClass} ${className}`} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={`${primaryDarkClass} ${className}`} {...props}>
      {children}
    </button>
  );
}

export const ButtonIcon = forwardRef(function ButtonIcon(
  { surface = 'dark', label, className = '', children, ...props },
  ref,
) {
  const tone =
    surface === 'ivory'
      ? 'text-light-on-surface hover:text-light-primary border-transparent'
      : 'text-warm-ivory hover:text-muted-gold border-transparent';

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-state-change ease-state-change disabled:cursor-not-allowed disabled:opacity-35 ${tone} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export const ButtonWithIcon = forwardRef(function ButtonWithIcon(
  { surface = 'dark', icon, className = '', children, ...props },
  ref,
) {
  const tone =
    surface === 'ivory'
      ? 'border-light-outline text-light-on-surface hover:border-light-primary hover:text-light-primary'
      : 'border-dark-outline text-warm-ivory hover:border-muted-gold hover:text-muted-gold';

  return (
    <button
      ref={ref}
      type="button"
      className={`inline-flex min-h-11 items-center gap-3 border px-5 py-2.5 font-label text-label-lg uppercase transition-colors duration-state-change ease-state-change ${tone} ${className}`}
      {...props}
    >
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
});
