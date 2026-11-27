// Formatting helpers for rupiah amounts, dates and numbers.
// No network, no dependencies: plain Intl formatting built into the browser.

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** 12500000 -> "Rp 12.500.000" */
export function money(n) {
  return rupiah.format(Math.round(n));
}

/** 12500000 -> "Rp 12,5 jt" (short form for chart labels and tight cards). */
export function moneyShort(n) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return 'Rp ' + (n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (abs >= 1_000) return 'Rp ' + Math.round(n / 1_000) + ' rb';
  return money(n);
}

/** "2026-11" -> "November 2026". */
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

/** "2026-11" -> "Nov 26" (short form for the trend chart). */
export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1].slice(0, 3) + ' ' + String(y).slice(2);
}

/** "2026-11-14" -> "14 Nov 2026". */
export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + MONTH_NAMES[m - 1].slice(0, 3) + ' ' + y;
}

/** 0.73 -> "73%". */
export function pct(x) {
  return Math.round(x * 100) + '%';
}
