const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
const usdCompact = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const usdWhole = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const isNumber = (n) => typeof n === 'number' && Number.isFinite(n);

/** 124500000 → "124.5M" */
export const formatCompact = (n) => (isNumber(n) ? compact.format(n) : '—');

/** 377975 → "377,975 km²" */
export const formatArea = (km2) => (isNumber(km2) ? `${whole.format(km2)} km²` : '—');

/** A World Bank value, formatted by its unit. */
export function formatIndicator(value, unit) {
  if (!isNumber(value)) return 'No data';
  switch (unit) {
    case 'usd':
      return value >= 1e6 ? usdCompact.format(value) : usdWhole.format(value);
    case 'percent':
      return `${value.toFixed(1)}%`;
    case 'years':
      return value.toFixed(1);
    default:
      return compact.format(value);
  }
}

/** 150.2034 → "150.20", 0.00123 → "0.00123" */
export function formatRate(n) {
  if (!isNumber(n)) return '—';
  return n.toLocaleString('en', n < 1 ? { maximumSignificantDigits: 3 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "6 min ago", "3 days ago" */
export function timeAgo(iso, now = Date.now()) {
  if (!iso) return '';
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return 'just now';
  const units = [
    ['day', 86400],
    ['hour', 3600],
    ['min', 60],
  ];
  for (const [unit, size] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${unit}${n === 1 || unit === 'min' ? '' : 's'} ago`;
    }
  }
  return '';
}

export const listNames = (items, key = 'name') =>
  items?.length ? items.map((item) => item[key]).filter(Boolean).join(', ') : '—';
