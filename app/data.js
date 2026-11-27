// The example household's data: Keluarga Santoso, a family of four in
// Yogyakarta — Andi (ayah), Sari (ibu), Rani (11) and Budi (7).
// Everything here is labelled as an example in the site; the user can edit,
// add or delete any of it, and a reset button restores this seed.
//
// A transaction is { id, date: "YYYY-MM-DD", desc, cat, kind: "in"|"out", amount }.
// Amounts are whole rupiah. November 2026 is the current month; June-October
// 2026 are built from the same recurring pattern so the yearly view has real
// history instead of invented totals.

export const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  members: 'Andi, Sari, Rani (11) dan Budi (7) — Yogyakarta',
  note: 'Data contoh — ubah sesukamu, semua tersimpan di peramban ini.',
};

export const CATEGORIES = [
  { id: 'rumah', name: 'Rumah', color: '#7c5a2e', budget: 2500000 },
  { id: 'makanan', name: 'Makanan', color: '#c2410c', budget: 3000000 },
  { id: 'transport', name: 'Transportasi', color: '#0369a1', budget: 1200000 },
  { id: 'utilitas', name: 'Utilitas', color: '#6d28d9', budget: 900000 },
  { id: 'pendidikan', name: 'Pendidikan', color: '#0f766e', budget: 1000000 },
  { id: 'kesehatan', name: 'Kesehatan', color: '#be185d', budget: 500000 },
  { id: 'hiburan', name: 'Hiburan', color: '#b45309', budget: 600000 },
  { id: 'tabungan', name: 'Tabungan', color: '#166534', budget: 1500000 },
  { id: 'lainnya', name: 'Lainnya', color: '#64748b', budget: 400000 },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[8];

/** Needs / wants / savings (50/30/20) grouping of the categories. */
export const GROUPS = [
  { id: 'needs', name: 'Kebutuhan', cats: ['rumah', 'makanan', 'transport', 'utilitas', 'pendidikan', 'kesehatan'], color: '#166534', target: 50 },
  { id: 'wants', name: 'Keinginan', cats: ['hiburan', 'lainnya'], color: '#b45309', target: 30 },
  { id: 'savings', name: 'Tabungan', cats: ['tabungan'], color: '#0369a1', target: 20 },
];

/** The months the seed covers, oldest first. */
export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';

// Recurring items every month. `vary` is a small fixed per-month delta so the
// months are not identical clones of each other.
const RECURRING = [
  { day: 1, desc: 'Gaji Andi (ayah)', cat: 'lainnya', kind: 'in', amount: 8500000 },
  { day: 1, desc: 'Gaji Sari (ibu)', cat: 'lainnya', kind: 'in', amount: 4000000 },
  { day: 2, desc: 'Cicilan rumah', cat: 'rumah', kind: 'out', amount: 2500000 },
  { day: 2, desc: 'Listrik PLN', cat: 'utilitas', kind: 'out', amount: 385000, vary: [0, -12000, 18000, 9000, -6000, 0] },
  { day: 3, desc: 'Belanja pasar minggu 1', cat: 'makanan', kind: 'out', amount: 420000, vary: [0, 15000, -20000, 10000, 5000, 0] },
  { day: 5, desc: 'SPP sekolah Rani', cat: 'pendidikan', kind: 'out', amount: 650000 },
  { day: 6, desc: 'Internet + TV kabel', cat: 'utilitas', kind: 'out', amount: 320000 },
  { day: 8, desc: 'Air PDAM', cat: 'utilitas', kind: 'out', amount: 145000, vary: [0, 8000, -5000, 12000, 0, 0] },
  { day: 9, desc: 'Belanja bulanan supermarket', cat: 'makanan', kind: 'out', amount: 780000, vary: [0, -30000, 45000, -15000, 20000, 0] },
  { day: 10, desc: 'Bensin motor', cat: 'transport', kind: 'out', amount: 60000, vary: [0, 0, 60000, 0, 60000, 0] },
  { day: 14, desc: 'Belanja pasar minggu 2', cat: 'makanan', kind: 'out', amount: 395000, vary: [0, 10000, -15000, 20000, -5000, 0] },
  { day: 16, desc: 'BPJS Kesehatan', cat: 'kesehatan', kind: 'out', amount: 150000 },
  { day: 17, desc: 'Tabungan dana darurat', cat: 'tabungan', kind: 'out', amount: 1000000 },
  { day: 20, desc: 'Belanja pasar minggu 3', cat: 'makanan', kind: 'out', amount: 410000, vary: [0, -10000, 15000, -8000, 12000, 0] },
  { day: 23, desc: 'Belanja pasar minggu 4', cat: 'makanan', kind: 'out', amount: 380000, vary: [0, 5000, -10000, 15000, 0, 0] },
  { day: 26, desc: 'Tabungan liburan', cat: 'tabungan', kind: 'out', amount: 500000 },
];

// One-off items that only happened in a single month (index into MONTHS).
const ONE_OFFS = [
  { month: 0, day: 4, desc: 'Bensin mobil', cat: 'transport', kind: 'out', amount: 250000 },
  { month: 0, day: 11, desc: 'Servis motor', cat: 'transport', kind: 'out', amount: 275000 },
  { month: 0, day: 13, desc: 'Les piano Rani', cat: 'pendidikan', kind: 'out', amount: 350000 },
  { month: 0, day: 21, desc: 'Langganan streaming', cat: 'hiburan', kind: 'out', amount: 65000 },
  { month: 1, day: 7, desc: 'Makan di luar (warteg)', cat: 'makanan', kind: 'out', amount: 85000 },
  { month: 1, day: 12, desc: 'Obat & vitamin', cat: 'kesehatan', kind: 'out', amount: 120000 },
  { month: 1, day: 15, desc: 'Bensin mobil', cat: 'transport', kind: 'out', amount: 250000 },
  { month: 1, day: 22, desc: 'Buku & alat tulis', cat: 'pendidikan', kind: 'out', amount: 95000 },
  { month: 2, day: 4, desc: 'Bensin mobil', cat: 'transport', kind: 'out', amount: 250000 },
  { month: 2, day: 12, desc: 'Les piano Rani', cat: 'pendidikan', kind: 'out', amount: 350000 },
  { month: 2, day: 18, desc: 'Jajan anak', cat: 'makanan', kind: 'out', amount: 75000 },
  { month: 2, day: 24, desc: 'Parkir & tol', cat: 'transport', kind: 'out', amount: 90000 },
  { month: 3, day: 6, desc: 'Nonton bioskop keluarga', cat: 'hiburan', kind: 'out', amount: 180000 },
  { month: 3, day: 11, desc: 'Obat & vitamin', cat: 'kesehatan', kind: 'out', amount: 120000 },
  { month: 3, day: 15, desc: 'Servis motor', cat: 'transport', kind: 'out', amount: 275000 },
  { month: 3, day: 19, desc: 'Pulsa & paket data', cat: 'utilitas', kind: 'out', amount: 110000 },
  { month: 3, day: 25, desc: 'Buku & alat tulis', cat: 'pendidikan', kind: 'out', amount: 95000 },
  { month: 4, day: 4, desc: 'Bensin mobil', cat: 'transport', kind: 'out', amount: 250000 },
  { month: 4, day: 7, desc: 'Makan di luar (warteg)', cat: 'makanan', kind: 'out', amount: 85000 },
  { month: 4, day: 13, desc: 'Nonton bioskop keluarga', cat: 'hiburan', kind: 'out', amount: 180000 },
  { month: 4, day: 21, desc: 'Langganan streaming', cat: 'hiburan', kind: 'out', amount: 65000 },
  { month: 4, day: 22, desc: 'Perbaikan keran bocor', cat: 'lainnya', kind: 'out', amount: 200000 },
  { month: 5, day: 4, desc: 'Bensin motor', cat: 'transport', kind: 'out', amount: 60000 },
  { month: 5, day: 7, desc: 'Makan di luar (warteg)', cat: 'makanan', kind: 'out', amount: 85000 },
  { month: 5, day: 10, desc: 'Bensin mobil', cat: 'transport', kind: 'out', amount: 250000 },
  { month: 5, day: 11, desc: 'Obat & vitamin', cat: 'kesehatan', kind: 'out', amount: 120000 },
  { month: 5, day: 12, desc: 'Les piano Rani', cat: 'pendidikan', kind: 'out', amount: 350000 },
  { month: 5, day: 13, desc: 'Nonton bioskop keluarga', cat: 'hiburan', kind: 'out', amount: 180000 },
  { month: 5, day: 15, desc: 'Servis motor', cat: 'transport', kind: 'out', amount: 275000 },
  { month: 5, day: 18, desc: 'Jajan anak', cat: 'makanan', kind: 'out', amount: 75000 },
  { month: 5, day: 19, desc: 'Pulsa & paket data', cat: 'utilitas', kind: 'out', amount: 110000 },
  { month: 5, day: 21, desc: 'Langganan streaming', cat: 'hiburan', kind: 'out', amount: 65000 },
  { month: 5, day: 22, desc: 'Perbaikan keran bocor', cat: 'lainnya', kind: 'out', amount: 200000 },
  { month: 5, day: 24, desc: 'Parkir & tol', cat: 'transport', kind: 'out', amount: 90000 },
  { month: 5, day: 25, desc: 'Buku & alat tulis', cat: 'pendidikan', kind: 'out', amount: 95000 },
];

/** Build the full seed transaction list (ids t1, t2, ... in date order). */
export function seedTransactions() {
  const out = [];
  let n = 0;
  MONTHS.forEach((ym, mi) => {
    for (const r of RECURRING) {
      const amount = r.amount + (r.vary ? r.vary[mi] : 0);
      out.push({ id: 't' + ++n, date: ym + '-' + String(r.day).padStart(2, '0'), desc: r.desc, cat: r.cat, kind: r.kind, amount });
    }
    for (const o of ONE_OFFS.filter((x) => x.month === mi)) {
      out.push({ id: 't' + ++n, date: ym + '-' + String(o.day).padStart(2, '0'), desc: o.desc, cat: o.cat, kind: o.kind, amount: o.amount });
    }
  });
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
  return out;
}

export function seedGoals() {
  return [
    { id: 'g1', name: 'Dana darurat', desc: 'Enam bulan biaya hidup, untuk keadaan tak terduga.', target: 15000000, saved: 9250000, color: '#166534' },
    { id: 'g2', name: 'Liburan keluarga ke Bali', desc: 'Tiket, penginapan dan jajan selama 4 hari di Bali.', target: 6000000, saved: 2400000, color: '#0369a1' },
    { id: 'g3', name: 'DP motor baru', desc: 'Ganti motor lama yang sudah sering mogok.', target: 4000000, saved: 1800000, color: '#b45309' },
    { id: 'g4', name: 'Les piano Rani semester ini', desc: 'Biaya les piano Rani sampai Desember.', target: 3000000, saved: 3000000, color: '#0f766e' },
  ];
}

export function seedBudgets() {
  const b = {};
  for (const c of CATEGORIES) b[c.id] = c.budget;
  return b;
}
