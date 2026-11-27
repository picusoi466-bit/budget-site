// The five views of the site. Each view renders from the store, so any
// add, edit or delete is visible everywhere the moment it happens.
// Views are plain functions: render(el) fills the element and binds its
// controls; the router in main.js calls the one for the current hash.

import { store } from './store.js';
import { CATEGORIES, GROUPS, HOUSEHOLD, MONTHS, categoryById } from './data.js';
import { money, moneyShort, monthLabel, monthShort, dateLabel, pct } from './format.js';
import { drawDonut, drawBars } from './charts.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Month stepper shared by every view: ‹ November 2026 › */
function monthNav() {
  const i = MONTHS.indexOf(store.state.month);
  const prev = MONTHS[i - 1];
  const next = MONTHS[i + 1];
  return `<div class="monthnav" role="group" aria-label="Pilih bulan">
    <button data-month="${prev || ''}" ${prev ? '' : 'disabled'} aria-label="Bulan sebelumnya">‹</button>
    <strong>${monthLabel(store.state.month)}</strong>
    <button data-month="${next || ''}" ${next ? '' : 'disabled'} aria-label="Bulan berikutnya">›</button>
  </div>`;
}

function statCard(label, value, sub, tone) {
  return `<div class="stat ${tone || ''}"><span class="stat-label">${label}</span>
    <strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

function txRow(t) {
  const c = categoryById(t.cat);
  return `<li class="tx" data-id="${t.id}">
    <span class="tx-dot" style="background:${c.color}"></span>
    <span class="tx-main"><span class="tx-desc">${esc(t.desc)}</span>
      <span class="tx-meta">${dateLabel(t.date)} · ${c.name}</span></span>
    <strong class="tx-amount ${t.kind === 'in' ? 'in' : 'out'}">${t.kind === 'in' ? '+' : '−'} ${money(t.amount)}</strong>
    <span class="tx-actions"><button data-edit-tx="${t.id}">Ubah</button>
    <button data-del-tx="${t.id}" class="danger">Hapus</button></span>
  </li>`;
}

/** The add / edit transaction form, used on the dashboard and the transactions page. */
export function txForm(edit) {
  const t = edit || { date: store.state.month + '-26', desc: '', cat: 'makanan', kind: 'out', amount: '' };
  const cats = CATEGORIES.map((c) => `<option value="${c.id}" ${t.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
  return `<form class="txform" data-txform data-edit-id="${edit ? edit.id : ''}">
    <h3>${edit ? 'Ubah transaksi' : 'Tambah transaksi'}</h3>
    <label>Tanggal <input type="date" name="date" value="${t.date}" min="2026-06-01" max="2026-11-30" required></label>
    <label>Uraian <input type="text" name="desc" value="${esc(t.desc)}" placeholder="cth. Belanja pasar" maxlength="60" required></label>
    <label>Kategori <select name="cat">${cats}</select></label>
    <label>Jenis <select name="kind">
      <option value="out" ${t.kind === 'out' ? 'selected' : ''}>Pengeluaran</option>
      <option value="in" ${t.kind === 'in' ? 'selected' : ''}>Pemasukan</option>
    </select></label>
    <label>Jumlah (Rp) <input type="number" name="amount" value="${t.amount}" min="1000" step="1000" placeholder="100000" required></label>
    <div class="form-actions"><button type="submit" class="btn-primary">${edit ? 'Simpan perubahan' : 'Simpan transaksi'}</button>
    <button type="button" data-close-form class="btn-ghost">Batal</button></div>
  </form>`;
}

export const views = {
  dashboard(el) {
    const ym = store.state.month;
    const { income, spent, byCat } = store.monthTotals(ym);
    const left = income - spent;
    const saved = byCat.tabungan;
    const groups = GROUPS.map((g) => ({
      ...g,
      value: g.cats.reduce((s, c) => s + byCat[c], 0),
    }));
    const top = [...CATEGORIES]
      .map((c) => ({ ...c, actual: byCat[c.id] }))
      .filter((c) => c.actual > 0)
      .sort((a, b) => b.actual - a.actual)
      .slice(0, 5);
    const maxTop = Math.max(1, ...top.map((c) => c.actual));
    const recent = store.monthTx(ym).slice(0, 6);
    const goals = store.state.goals.slice(0, 2);

    el.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Anggaran ${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.members)}</p>
        <h1>Uang keluarga, <em>terlihat jelas</em> setiap bulan.</h1>
        <p class="lede">Pemasukan, pengeluaran, anggaran dan tabungan dalam satu halaman — semua angka di sini
        dihitung dari transaksi sungguhan, bukan contoh mati. Tambah satu transaksi dan seluruh halaman ikut berubah.</p>
        <p class="hero-actions"><a class="btn-primary" href="#/transaksi">Lihat transaksi</a>
        <a class="btn-ghost" href="#/anggaran">Cek anggaran</a></p>
      </div>
      ${monthNav()}
    </section>
    <section class="stats">
      ${statCard('Pemasukan', money(income), 'Gaji Andi + Sari', 'good')}
      ${statCard('Pengeluaran', money(spent), pct(spent / Math.max(1, income)) + ' dari pemasukan', spent > income ? 'bad' : '')}
      ${statCard('Sisa bulan ini', money(left), left >= 0 ? 'Aman — masih tersisa' : 'Melebihi pemasukan!', left >= 0 ? 'good' : 'bad')}
      ${statCard('Ditabung', money(saved), 'Dana darurat + liburan', 'good')}
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>Aturan 50 / 30 / 20</h2>
        <p class="muted">Kebutuhan, keinginan dan tabungan bulan ini — bandingkan dengan patokan 50%, 30% dan 20% dari pemasukan.</p>
        <div class="donut-wrap"><canvas id="donut" width="220" height="220" aria-label="Diagram kebutuhan, keinginan dan tabungan"></canvas>
        <ul class="legend">${groups.map((g) => `<li><span class="swatch" style="background:${g.color}"></span>
          <strong>${g.name}</strong> ${pct(g.value / Math.max(1, income))} · ${money(g.value)}
          <span class="muted">· target ${g.target}%</span></li>`).join('')}</ul></div>
      </div>
      <div class="card">
        <h2>Pengeluaran terbesar</h2>
        <p class="muted">Lima kategori dengan pengeluaran tertinggi di ${monthLabel(ym)}.</p>
        <ul class="bars">${top.map((c) => `<li>
          <span class="bar-label">${c.name}</span>
          <span class="bar-track"><span class="bar-fill" style="width:${pct(c.actual / maxTop)};background:${c.color}"></span></span>
          <strong>${money(c.actual)}</strong></li>`).join('')}</ul>
        <p><a href="#/anggaran">Lihat semua kategori →</a></p>
      </div>
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>Transaksi terbaru</h2>
        <ul class="txlist">${recent.map(txRow).join('')}</ul>
        <p><a href="#/transaksi">Semua transaksi ${monthLabel(ym)} →</a></p>
      </div>
      <div class="card">
        <h2>Tujuan tabungan</h2>
        ${goals.map((g) => `<div class="goal-mini">
          <div class="goal-head"><strong>${esc(g.name)}</strong><span>${money(g.saved)} / ${money(g.target)}</span></div>
          <div class="progress"><span style="width:${pct(g.saved / g.target)};background:${g.color}"></span></div>
          <span class="muted">${pct(g.saved / g.target)} tercapai</span></div>`).join('')}
        <p><a href="#/tujuan">Kelola semua tujuan →</a></p>
      </div>
    </section>
    <div id="form-slot"></div>`;
    drawDonut(el.querySelector('#donut'), groups.map((g) => ({ label: g.name, value: g.value, color: g.color })), moneyShort(left) + '\nsisa');
  },

  transactions(el) {
    const ym = store.state.month;
    const q = (el.dataset.q || '').toLowerCase();
    const kind = el.dataset.kind || 'all';
    const cat = el.dataset.cat || 'all';
    let list = store.monthTx(ym);
    if (kind !== 'all') list = list.filter((t) => t.kind === kind);
    if (cat !== 'all') list = list.filter((t) => t.cat === cat);
    if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q) || categoryById(t.cat).name.toLowerCase().includes(q));
    const tin = list.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
    const tout = list.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
    const catOpts = ['<option value="all">Semua kategori</option>'].concat(
      CATEGORIES.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${c.name}</option>`)).join('');
    el.innerHTML = `
    <section class="pagehead"><div><h1>Transaksi</h1>
      <p class="lede">Setiap rupiah yang masuk dan keluar. Cari, saring, ubah atau hapus — total di bawah selalu mengikuti.</p></div>
      ${monthNav()}</section>
    <div class="card toolbar">
      <button class="btn-primary" data-show-form>＋ Tambah transaksi</button>
      <select data-filter-kind aria-label="Saring jenis">
        <option value="all" ${kind === 'all' ? 'selected' : ''}>Semua</option>
        <option value="in" ${kind === 'in' ? 'selected' : ''}>Pemasukan</option>
        <option value="out" ${kind === 'out' ? 'selected' : ''}>Pengeluaran</option>
      </select>
      <select data-filter-cat aria-label="Saring kategori">${catOpts}</select>
      <input type="search" data-filter-q placeholder="Cari uraian…" value="${esc(el.dataset.q || '')}" aria-label="Cari transaksi">
    </div>
    <div id="form-slot"></div>
    <div class="card">
      <p class="totals-line"><strong>${list.length} transaksi</strong> · masuk <strong class="in">${money(tin)}</strong> · keluar <strong class="out">${money(tout)}</strong> · selisih <strong>${money(tin - tout)}</strong></p>
      ${list.length ? `<ul class="txlist">${list.map(txRow).join('')}</ul>` : '<p class="muted">Tidak ada transaksi yang cocok dengan saringan ini.</p>'}
    </div>`;
  },

  budget(el) {
    const ym = store.state.month;
    const rows = store.budgetRows(ym);
    const { income, spent } = store.monthTotals(ym);
    const totalBudget = rows.reduce((s, r) => s + r.budget, 0);
    const over = rows.filter((r) => r.ratio > 1);
    el.innerHTML = `
    <section class="pagehead"><div><h1>Anggaran vs nyata</h1>
      <p class="lede">Anggaran tiap kategori untuk ${monthLabel(ym)} dan berapa yang benar-benar terpakai.
      Klik “Ubah” untuk menyesuaikan anggaran — bar langsung bergerak.</p></div>
      ${monthNav()}</section>
    <section class="stats">
      ${statCard('Total anggaran', money(totalBudget), 'Semua kategori', '')}
      ${statCard('Terpakai', money(spent), pct(spent / Math.max(1, totalBudget)) + ' dari anggaran', spent > totalBudget ? 'bad' : 'good')}
      ${statCard('Sisa anggaran', money(totalBudget - spent), totalBudget - spent >= 0 ? 'Masih dalam batas' : 'Anggaran terlampaui', totalBudget - spent >= 0 ? 'good' : 'bad')}
    </section>
    ${over.length ? `<p class="alert">⚠ ${over.map((r) => r.name).join(', ')} sudah melewati anggaran bulan ini. Lihat apa yang bisa dipangkas di bawah.</p>` : '<p class="ok-note">✓ Semua kategori masih dalam anggaran bulan ini.</p>'}
    <div class="card"><ul class="budget-list">
      ${rows.map((r) => `<li class="budget-row ${r.ratio > 1 ? 'over' : ''}">
        <span class="bar-label"><span class="swatch" style="background:${r.color}"></span>${r.name}</span>
        <span class="bar-track big"><span class="bar-fill ${r.ratio > 1 ? 'over' : ''}" style="width:${Math.min(100, r.ratio * 100)}%;background:${r.color}"></span></span>
        <span class="budget-nums"><strong>${money(r.actual)}</strong> / ${money(r.budget)}
          <span class="muted">${r.left >= 0 ? 'sisa ' + money(r.left) : 'lebih ' + money(-r.left)} · ${pct(r.ratio)}</span></span>
        <button data-edit-budget="${r.id}">Ubah</button>
        <span class="budget-edit" data-budget-edit="${r.id}" hidden>
          <input type="number" value="${r.budget}" min="0" step="50000" aria-label="Anggaran ${r.name}">
          <button data-save-budget="${r.id}">Simpan</button></span>
      </li>`).join('')}
    </ul></div>
    <div class="card tips"><h2>Cara membaca halaman ini</h2>
      <p>Anggaran yang baik bukan yang paling kecil, tapi yang paling jujur. Kalau satu kategori selalu jebol —
      misalnya Makanan di atas Rp 3 juta tiga bulan berturut-turut — naikkan anggarannya dan pangkas kategori lain,
      jangan pura-pura anggarannya cukup. Aturan 50/30/20 di <a href="#/">ringkasan</a> membantu menyeimbangkannya:
      kebutuhan 50%, keinginan 30%, tabungan 20% dari pemasukan ${money(income)} bulan ini.</p></div>`;
  },

  goals(el) {
    const goals = store.state.goals;
    const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
    const totalTarget = goals.reduce((s, g) => s + g.target, 0);
    el.innerHTML = `
    <section class="pagehead"><div><h1>Tujuan tabungan</h1>
      <p class="lede">Uang yang disisihkan untuk sesuatu yang jelas. Tambah dana kapan saja — progresnya langsung naik.</p></div></section>
    <section class="stats">
      ${statCard('Terkumpul', money(totalSaved), goals.length + ' tujuan aktif', 'good')}
      ${statCard('Target total', money(totalTarget), pct(totalSaved / Math.max(1, totalTarget)) + ' tercapai', '')}
      ${statCard('Kurang', money(totalTarget - totalSaved), 'menuju semua target', '')}
    </section>
    <div class="goal-grid">
      ${goals.map((g) => `<article class="card goal-card">
        <h2>${esc(g.name)}</h2><p class="muted">${esc(g.desc)}</p>
        <div class="goal-head"><strong>${money(g.saved)}</strong><span>dari ${money(g.target)}</span></div>
        <div class="progress big"><span style="width:${pct(g.saved / g.target)};background:${g.color}"></span></div>
        <p class="goal-pct">${pct(g.saved / g.target)} tercapai · kurang ${money(g.target - g.saved)}</p>
        <form class="goal-add" data-goal-add="${g.id}">
          <label>Tambah dana (Rp) <input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label>
          <button type="submit" class="btn-primary">Tambah</button>
        </form>
        <button data-del-goal="${g.id}" class="btn-ghost danger-text">Hapus tujuan</button>
      </article>`).join('')}
      <article class="card goal-card new-goal">
        <h2>Tujuan baru</h2>
        <form data-goal-new>
          <label>Nama tujuan <input type="text" name="name" maxlength="40" placeholder="cth. Dana pendidikan" required></label>
          <label>Uraian <input type="text" name="desc" maxlength="80" placeholder="Untuk apa tabungan ini?"></label>
          <label>Target (Rp) <input type="number" name="target" min="100000" step="100000" placeholder="5000000" required></label>
          <button type="submit" class="btn-primary">Buat tujuan</button>
        </form>
      </article>
    </div>`;
  },

  year(el) {
    const series = store.yearSeries();
    const { income, spent, saved } = store.yearTotals();
    const best = series.reduce((a, b) => (a.income - a.spent > b.income - b.spent ? a : b));
    const worst = series.reduce((a, b) => (a.income - a.spent < b.income - b.spent ? a : b));
    const catYear = CATEGORIES.map((c) => ({
      ...c,
      total: series.reduce((s, m) => s + m.byCat[c.id], 0),
    })).sort((a, b) => b.total - a.total);
    const maxCat = Math.max(1, ...catYear.map((c) => c.total));
    el.innerHTML = `
    <section class="pagehead"><div><h1>Tahun 2026 sejauh ini</h1>
      <p class="lede">Enam bulan pertama keluarga ini mencatat keuangan: Juni sampai ${monthLabel(store.state.month)}.
      Bulan terbaik ${monthLabel(best.ym)} (sisa ${money(best.income - best.spent)}), bulan tersulit ${monthLabel(worst.ym)} (sisa ${money(worst.income - worst.spent)}).</p></div></section>
    <section class="stats">
      ${statCard('Pemasukan 6 bulan', money(income), 'Rata-rata ' + money(income / 6) + ' / bulan', 'good')}
      ${statCard('Pengeluaran 6 bulan', money(spent), 'Rata-rata ' + money(spent / 6) + ' / bulan', '')}
      ${statCard('Terkumpul 6 bulan', money(saved), pct(saved / Math.max(1, income)) + ' dari pemasukan', 'good')}
    </section>
    <div class="card">
      <h2>Pemasukan vs pengeluaran per bulan</h2>
      <canvas id="trend" aria-label="Grafik pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
    </div>
    <div class="card">
      <h2>Pengeluaran per kategori, 6 bulan</h2>
      <ul class="bars">${catYear.filter((c) => c.total > 0).map((c) => `<li>
        <span class="bar-label">${c.name}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${pct(c.total / maxCat)};background:${c.color}"></span></span>
        <strong>${money(c.total)}</strong></li>`).join('')}</ul>
      <p class="muted">Kategori terbesar tetap Rumah dan Makanan — wajar untuk keluarga empat orang. Tabungan ${money(catYear.find((c) => c.id === 'tabungan').total)} dalam enam bulan adalah ${pct(catYear.find((c) => c.id === 'tabungan').total / Math.max(1, spent))} dari semua pengeluaran.</p>
    </div>`;
    drawBars(el.querySelector('#trend'), series.map((m) => ({ label: monthShort(m.ym), a: m.income, b: m.spent })), 'Pemasukan', 'Pengeluaran', moneyShort);
  },
};
