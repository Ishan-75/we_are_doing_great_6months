export function TypographyLabel({ as = 'p', tone = 'dark', size = 'sm', className = '', children }) {
  const Tag = as;
  const sizeClass = size === 'lg' ? 'text-label-lg' : 'text-label-sm';
  const toneClass =
    tone === 'ivory'
      ? 'text-light-secondary'
      : tone === 'muted-ivory'
        ? 'text-light-on-surface-variant'
        : tone === 'gold'
          ? 'text-muted-gold'
          : 'text-dusty-neutral';

  return (
    <Tag className={`font-label uppercase ${sizeClass} ${toneClass} ${className}`}>
      {children}
    </Tag>
  );
}

export function TypographyDisplay({ as = 'h1', className = '', children }) {
  const Tag = as;
  return (
    <Tag
      className={`font-display text-display-lg-mobile md:text-display-lg text-warm-ivory ${className}`}
    >
      {children}
    </Tag>
  );
}
