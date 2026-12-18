const MONTHS_FULL = [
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

const MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export function parseISODate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return { year, month, day };
}

export function formatDayMonth(iso) {
  const d = parseISODate(iso);
  if (!d) return '';
  return `${String(d.day).padStart(2, '0')} . ${String(d.month).padStart(2, '0')}`;
}

export function formatLongDate(iso) {
  const d = parseISODate(iso);
  if (!d) return '';
  return `${String(d.day).padStart(2, '0')} ${MONTHS_FULL[d.month - 1].toUpperCase()} ${d.year}`;
}

export function formatMonthLabel(monthKey) {
  if (!monthKey) return '';
  const [year, monthStr] = monthKey.split('-');
  const idx = Number(monthStr) - 1;
  if (idx < 0 || idx > 11) return monthKey;
  return `${MONTHS_FULL[idx]} ${year}`;
}

export function formatMonthName(monthKey) {
  if (!monthKey) return '';
  const idx = Number(monthKey.split('-')[1]) - 1;
  if (idx < 0 || idx > 11) return monthKey;
  return MONTHS_FULL[idx];
}

export function formatMonthShort(monthKey) {
  if (!monthKey) return '';
  const [year, monthStr] = monthKey.split('-');
  const idx = Number(monthStr) - 1;
  if (idx < 0 || idx > 11) return monthKey;
  return `${MONTHS_SHORT[idx]} ${year}`;
}

export function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function daysSince(iso) {
  const d = parseISODate(iso);
  if (!d) return null;
  const start = Date.UTC(d.year, d.month - 1, d.day);
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diff = Math.floor((today - start) / 86400000);
  return diff >= 0 ? diff : null;
}
