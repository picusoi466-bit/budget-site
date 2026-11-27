// The store: the household's state, its persistence in localStorage, and
// every total the views need. Views never compute from raw transactions
// themselves; they ask the store, so an add, edit or delete updates every
// number, bar and chart on the page at once.

import { CATEGORIES, MONTHS, CURRENT_MONTH, seedTransactions, seedGoals, seedBudgets } from './data.js';

const KEY = 'dompet-keluarga-v1';

function freshState() {
  return {
    transactions: seedTransactions(),
    goals: seedGoals(),
    budgets: seedBudgets(),
    month: CURRENT_MONTH,
    nextId: 1000,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.goals) || !s.budgets) return freshState();
    if (!MONTHS.includes(s.month)) s.month = CURRENT_MONTH;
    return s;
  } catch {
    return freshState();
  }
}

export const store = {
  state: load(),

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch { /* private mode: keep working in memory */ }
  },

  reset() {
    this.state = freshState();
    this.save();
  },

  setMonth(ym) {
    if (MONTHS.includes(ym)) { this.state.month = ym; this.save(); }
  },

  /** All transactions of a month, newest first. */
  monthTx(ym) {
    return this.state.transactions
      .filter((t) => t.date.startsWith(ym))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
  },

  /** { income, spent, byCat } for a month. */
  monthTotals(ym) {
    const byCat = {};
    for (const c of CATEGORIES) byCat[c.id] = 0;
    let income = 0;
    let spent = 0;
    for (const t of this.state.transactions) {
      if (!t.date.startsWith(ym)) continue;
      if (t.kind === 'in') income += t.amount;
      else {
        spent += t.amount;
        if (byCat[t.cat] !== undefined) byCat[t.cat] += t.amount;
      }
    }
    return { income, spent, byCat };
  },

  /** Totals for the whole seeded year, per month, oldest first. */
  yearSeries() {
    return MONTHS.map((ym) => ({ ym, ...this.monthTotals(ym) }));
  },

  yearTotals() {
    let income = 0;
    let spent = 0;
    for (const ym of MONTHS) {
      const t = this.monthTotals(ym);
      income += t.income;
      spent += t.spent;
    }
    return { income, spent, saved: income - spent };
  },

  /** Budget vs actual rows for a month: one per category, sorted by actual desc. */
  budgetRows(ym) {
    const { byCat } = this.monthTotals(ym);
    return CATEGORIES.map((c) => {
      const budget = this.state.budgets[c.id] ?? c.budget;
      const actual = byCat[c.id];
      return { ...c, budget, actual, left: budget - actual, ratio: budget > 0 ? actual / budget : 0 };
    }).sort((a, b) => b.actual - a.actual);
  },

  addTx({ date, desc, cat, kind, amount }) {
    const id = 'u' + this.state.nextId++;
    this.state.transactions.push({ id, date, desc, cat, kind, amount: Math.round(amount) });
    this.save();
    return id;
  },

  updateTx(id, patch) {
    const t = this.state.transactions.find((x) => x.id === id);
    if (!t) return false;
    Object.assign(t, patch);
    if (patch.amount !== undefined) t.amount = Math.round(patch.amount);
    this.save();
    return true;
  },

  deleteTx(id) {
    const before = this.state.transactions.length;
    this.state.transactions = this.state.transactions.filter((x) => x.id !== id);
    if (this.state.transactions.length !== before) this.save();
    return this.state.transactions.length !== before;
  },

  setBudget(catId, amount) {
    this.state.budgets[catId] = Math.max(0, Math.round(amount));
    this.save();
  },

  addToGoal(id, amount) {
    const g = this.state.goals.find((x) => x.id === id);
    if (!g || amount <= 0) return false;
    g.saved = Math.min(g.target, g.saved + Math.round(amount));
    this.save();
    return true;
  },

  addGoal({ name, desc, target }) {
    const id = 'g' + this.state.nextId++;
    this.state.goals.push({ id, name, desc: desc || '', target: Math.round(target), saved: 0, color: '#166534' });
    this.save();
    return id;
  },

  deleteGoal(id) {
    this.state.goals = this.state.goals.filter((x) => x.id !== id);
    this.save();
  },
};
