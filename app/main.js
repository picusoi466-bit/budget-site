// Router and event wiring. The site is one page with hash routes:
// #/ (ringkasan), #/transaksi, #/anggaran, #/tujuan, #/tahun.
// Every control is wired here by delegation on the view container, so a
// re-render never leaves a dead button behind.

import { store } from './store.js';
import { views, txForm } from './views.js';

const mount = document.getElementById('view');
const navLinks = [...document.querySelectorAll('[data-route]')];

const ROUTES = {
  '': 'dashboard',
  'transaksi': 'transactions',
  'anggaran': 'budget',
  'tujuan': 'goals',
  'tahun': 'year',
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] || 'dashboard';
}

function render() {
  const route = currentRoute();
  const name = route === 'dashboard' ? '' : route;
  for (const a of navLinks) a.classList.toggle('active', a.dataset.route === name);
  mount.dataset.q = '';
  mount.dataset.kind = 'all';
  mount.dataset.cat = 'all';
  views[route](mount);
  window.scrollTo(0, 0);
}

function rerender() {
  views[currentRoute()](mount);
}

function openForm(editTx) {
  const slot = mount.querySelector('#form-slot');
  if (!slot) return;
  slot.innerHTML = txForm(editTx);
  slot.querySelector('input[name="desc"]').focus();
}

mount.addEventListener('click', (e) => {
  const monthBtn = e.target.closest('[data-month]');
  if (monthBtn && monthBtn.dataset.month) {
    store.setMonth(monthBtn.dataset.month);
    rerender();
    return;
  }
  const showForm = e.target.closest('[data-show-form]');
  if (showForm) { openForm(null); return; }
  const closeForm = e.target.closest('[data-close-form]');
  if (closeForm) {
    const slot = mount.querySelector('#form-slot');
    if (slot) slot.innerHTML = '';
    return;
  }
  const editBtn = e.target.closest('[data-edit-tx]');
  if (editBtn) {
    const t = store.state.transactions.find((x) => x.id === editBtn.dataset.editTx);
    if (t) openForm(t);
    return;
  }
  const delBtn = e.target.closest('[data-del-tx]');
  if (delBtn) {
    const t = store.state.transactions.find((x) => x.id === delBtn.dataset.delTx);
    if (t && confirm(`Hapus transaksi “${t.desc}” (${t.amount.toLocaleString('id-ID')} rupiah)?`)) {
      store.deleteTx(t.id);
      rerender();
    }
    return;
  }
  const editBudget = e.target.closest('[data-edit-budget]');
  if (editBudget) {
    const span = mount.querySelector(`[data-budget-edit="${editBudget.dataset.editBudget}"]`);
    if (span) { span.hidden = !span.hidden; span.querySelector('input').focus(); }
    return;
  }
  const saveBudget = e.target.closest('[data-save-budget]');
  if (saveBudget) {
    const span = mount.querySelector(`[data-budget-edit="${saveBudget.dataset.saveBudget}"]`);
    const v = Number(span.querySelector('input').value);
    if (Number.isFinite(v) && v >= 0) store.setBudget(saveBudget.dataset.saveBudget, v);
    rerender();
    return;
  }
  const delGoal = e.target.closest('[data-del-goal]');
  if (delGoal) {
    const g = store.state.goals.find((x) => x.id === delGoal.dataset.delGoal);
    if (g && confirm(`Hapus tujuan “${g.name}”?`)) {
      store.deleteGoal(g.id);
      rerender();
    }
  }
});

mount.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.matches('[data-txform]')) {
    const d = new FormData(form);
    const payload = {
      date: String(d.get('date')),
      desc: String(d.get('desc')).trim(),
      cat: String(d.get('cat')),
      kind: String(d.get('kind')),
      amount: Number(d.get('amount')),
    };
    if (!payload.desc || !Number.isFinite(payload.amount) || payload.amount <= 0) return;
    const editId = form.dataset.editId;
    if (editId) store.updateTx(editId, payload);
    else store.addTx(payload);
    if (payload.date.slice(0, 7) !== store.state.month) store.setMonth(payload.date.slice(0, 7));
    rerender();
    return;
  }
  if (form.matches('[data-goal-add]')) {
    const amount = Number(new FormData(form).get('amount'));
    if (Number.isFinite(amount) && amount > 0) {
      store.addToGoal(form.dataset.goalAdd, amount);
      rerender();
    }
    return;
  }
  if (form.matches('[data-goal-new]')) {
    const d = new FormData(form);
    const name = String(d.get('name')).trim();
    const target = Number(d.get('target'));
    if (name && Number.isFinite(target) && target > 0) {
      store.addGoal({ name, desc: String(d.get('desc')).trim(), target });
      rerender();
    }
  }
});

mount.addEventListener('input', (e) => {
  if (e.target.matches('[data-filter-q]')) {
    mount.dataset.q = e.target.value;
    const pos = e.target.selectionStart;
    rerender();
    const again = mount.querySelector('[data-filter-q]');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});

mount.addEventListener('change', (e) => {
  if (e.target.matches('[data-filter-kind]')) { mount.dataset.kind = e.target.value; rerender(); }
  if (e.target.matches('[data-filter-cat]')) { mount.dataset.cat = e.target.value; rerender(); }
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (confirm('Kembalikan semua data ke contoh awal Keluarga Santoso? Perubahanmu akan hilang.')) {
    store.reset();
    render();
  }
});

window.addEventListener('hashchange', render);
render();
