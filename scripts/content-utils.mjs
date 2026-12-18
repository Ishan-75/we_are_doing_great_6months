import path from 'node:path';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function inferPhotoDate(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  const compact = base.match(/(?:IMG)?(\d{4})(\d{2})(\d{2})/i);
  if (compact) {
    return `${compact[1]}-${compact[2]}-${compact[3]}`;
  }

  const iso = base.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }

  const monthFolder = path.basename(path.dirname(filePath));
  const monthIndex = MONTH_NAMES.findIndex(
    (name) => name.toLowerCase() === monthFolder.toLowerCase(),
  );
  const day = base.match(/(?:^|[^0-9])(\d{1,2})(?:st|nd|rd|th)?(?:[^0-9]|$)/i);

  if (monthIndex >= 0 && day) {
    return `2026-${String(monthIndex + 1).padStart(2, '0')}-${String(
      Number(day[1]),
    ).padStart(2, '0')}`;
  }

  throw new Error(`Could not infer date from ${filePath}`);
}

export function inferPhotoId(filePath) {
  const date = inferPhotoDate(filePath);
  const month = date.slice(0, 7);
  const stem = slugify(path.basename(filePath, path.extname(filePath)));
  return `${month}/${stem}`;
}

export function inferMemoryId(filePath) {
  return slugify(path.basename(filePath, path.extname(filePath)));
}
