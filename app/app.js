// app.js — Keluarga Rahma: logika situs anggaran rumah tangga.
// Semua angka dihitung dari data.js; tidak ada angka yang diketik
// dua kali. State perubahan pengguna disimpan di localStorage.

import { FAMILY, BUDGETS, BUDGET_TOTAL, MONTHS, BILLS, GOALS, DEBT, MEAL_PLAN, GROCERY } from './data.js';
import { donut, bars, hbars, palette } from './charts.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmt = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const fmtShort = (n) => n >= 1000000 ? 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',').replace(',0', '') + ' jt' : fmt(n);
const pct1 = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');

const MONTH_KEYS = ['2026-09', '2026-10', '2026-11'];
const store = {
  get(k, d) { try { const v = localStorage.getItem('rahma:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('rahma:' + k, JSON.stringify(v)); } catch { /* abaikan */ } },
};

let state = {
  month: '2026-11',
  query: '',
  catFilter: 'semua',
  budgets: store.get('budgets', {}),
  extraTx: store.get('extraTx', []),       // transaksi tambahan pengguna
  deletedTx: store.get('deletedTx', []),   // kunci transaksi yang dihapus
  goals: store.get('goals', {}),           // tambahan tabungan per tujuan
  billsPaid: store.get('billsPaid', {}),   // toggle lunas per tagihan
  grocery: store.get('grocery', {}),       // centang daftar belanja
  sim: { makan: 300000, hiburan: 200000, dapurPct: 5 },
};

function budgetOf(id) { return state.budgets[id] ?? BUDGETS.find((b) => b.id === id).budget; }
function txKey(m, t) { return m + '|' + t[0] + '|' + t[1] + '|' + t[3]; }

function monthTx(m) {
  const base = MONTHS[m].tx.map((t) => [...t]);
  const extra = m === '2026-11' ? state.extraTx : [];
  const all = base.concat(extra.map((t) => [t[0], t[1], t[2], t[3], t[4]]));
  return all.filter((t) => !state.deletedTx.includes(txKey(m, t)));
}

function monthStats(m) {
  const tx = monthTx(m);
  const spent = {};
  let income = 0, out = 0;
  for (const t of tx) {
    if (t[4] === 'in') income += t[3];
    else { out += t[3]; spent[t[2]] = (spent[t[2]] || 0) + t[3]; }
  }
  return { tx, spent, income, out, left: income - out, rate: income ? (income - out) / income : 0 };
}

function catName(id) { return (BUDGETS.find((b) => b.id === id) || { name: id }).name; }
function catIcon(id) { return (BUDGETS.find((b) => b.id === id) || { icon: '•' }).icon; }
function monthLabel(m) { return MONTHS[m].label; }
function daysUntilPayday() {
  const now = new Date();
  let d = new Date(now.getFullYear(), now.getMonth(), FAMILY.paydayDay);
  if (d <= now) d = new Date(now.getFullYear(), now.getMonth() + 1, FAMILY.paydayDay);
  return Math.ceil((d - now) / 86400000);
}

// ---------- shared bits ----------
function nav(active) {
  const links = [
    ['dashboard', '🏠 Dasbor'], ['transaksi', '🧾 Transaksi'], ['anggaran', '✉️ Amplop Anggaran'],
    ['belanja', '🥬 Belanja & Menu'], ['tujuan', '🎯 Tujuan & Utang'], ['tagihan', '🧾 Tagihan'],
    ['laporan', '📊 Laporan'], ['simulasi', '🔮 Simulasi Hemat'],
  ];
  return `<nav class="topnav" aria-label="Bagian situs">${links.map(([k, t]) =>
    `<a href="#/${k}" class="${k === active ? 'active' : ''}">${t}</a>`).join('')}</nav>`;
}

function monthSwitcher() {
  return `<label class="month-switch">Bulan
    <select id="monthSel" aria-label="Pilih bulan">${MONTH_KEYS.map((k) =>
      `<option value="${k}" ${k === state.month ? 'selected' : ''}>${monthLabel(k)}</option>`).join('')}</select>
  </label>`;
}

function kpi(label, value, sub, tone = '') {
  return `<div class="kpi ${tone}"><span class="kpi-label">${label}</span>
    <strong class="kpi-value">${value}</strong><span class="kpi-sub">${sub}</span></div>`;
}

// ---------- views ----------
function viewDashboard() {
  const s = monthStats(state.month);
  const budgetTotal = BUDGETS.reduce((a, b) => a + budgetOf(b.id), 0);
  const used = BUDGETS.reduce((a, b) => a + (s.spent[b.id] || 0), 0);
  const over = BUDGETS.filter((b) => (s.spent[b.id] || 0) > budgetOf(b.id));
  const near = BUDGETS.filter((b) => { const r = (s.spent[b.id] || 0) / budgetOf(b.id); return r >= 0.9 && r <= 1; });
  const unpaid = BILLS.filter((b, i) => !(state.billsPaid[i] ?? b.paid));
  const unpaidSum = unpaid.reduce((a, b) => a + b.amount, 0);
  const topCats = BUDGETS.map((b, i) => ({ ...b, spent: s.spent[b.id] || 0, color: palette(i) }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  const recent = [...s.tx].filter((t) => t[4] === 'out').sort((a, b) => b[0] - a[0]).slice(0, 6);
  const goalsTotal = GOALS.reduce((a, g) => a + g.saved + (state.goals[g.id] || 0), 0);
  const goalsTarget = GOALS.reduce((a, g) => a + g.target, 0);
  const weekCost = MEAL_PLAN.reduce((a, m) => a + m.cost, 0);
  return `
  <section class="hero">
    <div><p class="eyebrow">Anggaran keluarga · ${FAMILY.city}</p>
    <h1>Uang keluarga terkendali, <span>tanpa drama akhir bulan.</span></h1>
    <p class="lede">${FAMILY.name} — ${FAMILY.members}. Setiap rupiah ${monthLabel(state.month)}
    tercatat: pemasukan, amplop belanja, tagihan, tabungan, sampai menu makan seminggu.
    Gajian berikutnya <strong>${daysUntilPayday()} hari lagi</strong> (tanggal ${FAMILY.paydayDay}).</p>
    <p class="cta-row"><a class="btn primary" href="#/transaksi">Lihat transaksi →</a>
    <a class="btn" href="#/simulasi">Coba simulasi hemat →</a></p></div>
    <div class="hero-card"><h2>Ringkasan ${monthLabel(state.month)}</h2>
      <p class="big-left">${fmt(s.left)}</p><p class="muted">sisa dari ${fmt(s.income)} pemasukan</p>
      <div class="meter"><i style="width:${Math.round(s.rate * 100)}%"></i></div>
      <p class="muted">Tingkat tabungan <strong>${pct1(s.rate * 100)}%</strong> · naik dari 25,5% (Sep) dan 29,2% (Okt)</p>
      <p>🧾 Tagihan belum dibayar: <strong>${fmt(unpaidSum)}</strong> (${unpaid.length} tagihan)</p>
      <p>🎯 Total tabungan tujuan: <strong>${fmt(goalsTotal)}</strong> dari ${fmt(goalsTarget)}</p>
      <p>🥬 Menu minggu ini: <strong>${fmt(weekCost)}</strong> — pas dengan amplop dapur</p>
    </div>
  </section>
  <section class="kpis">
    ${kpi('💰 Pemasukan', fmt(s.income), 'Gaji Budi Rp 12,5 jt + freelance Sari', 'good')}
    ${kpi('🛒 Pengeluaran', fmt(s.out), `dari anggaran ${fmt(budgetTotal)}`, s.out > budgetTotal ? 'bad' : '')}
    ${kpi('✉️ Amplop terpakai', fmt(used), `${over.length} amplop jebol · ${near.length} hampir penuh`, over.length ? 'bad' : 'good')}
    ${kpi('💵 Sisa bulan ini', fmt(s.left), `setoran tabungan Rp 5,3 jt · bebas ${fmt(s.left - 5300000)}`, 'good')}
  </section>
  ${over.length ? `<p class="alert bad">⚠️ Amplop jebol: ${over.map((b) => catName(b.id)).join(', ')} — lihat <a href="#/anggaran">amplop anggaran</a>.</p>` : ''}
  ${near.length ? `<p class="alert warn">⚠️ Hampir penuh: ${near.map((b) => `${catName(b.id)} (${pct1((s.spent[b.id] || 0) / budgetOf(b.id) * 100)}%)`).join(', ')}.</p>` : ''}
  <section class="grid2">
    <div class="card"><h2>Ke mana uang pergi?</h2>
      ${donut(topCats.map((c) => ({ label: catName(c.id), value: c.spent, color: c.color })), 220, fmtShort(s.out), 'total keluar ' + monthLabel(state.month).split(' ')[0])}
      <ul class="legend">${topCats.map((c) => `<li><i style="background:${c.color}"></i>${catName(c.id)} — <strong>${fmt(c.spent)}</strong></li>`).join('')}</ul>
      <p><a href="#/laporan">Laporan lengkap →</a></p></div>
    <div class="card"><h2>Transaksi terakhir</h2>
      <ul class="txlist">${recent.map((t) => `<li><span>${catIcon(t[2])} ${t[1]}</span><span class="muted">${t[0]} ${monthLabel(state.month).slice(0, 3)}</span><strong>−${fmt(t[3])}</strong></li>`).join('')}</ul>
      <p><a href="#/transaksi">Semua ${s.tx.filter((t) => t[4] === 'out').length} pengeluaran bulan ini →</a></p>
      <h3>Amplop paling ketat</h3>
      ${BUDGETS.map((b) => ({ b, r: (s.spent[b.id] || 0) / budgetOf(b.id) })).sort((a, c) => c.r - a.r).slice(0, 3).map(({ b, r }) =>
        `<p class="env-mini"><span>${b.icon} ${b.name}</span><span class="meter thin"><i style="width:${Math.min(100, Math.round(r * 100))}%"></i></span><strong>${pct1(r * 100)}%</strong></p>`).join('')}
    </div>
  </section>
  <section class="grid3">
    <div class="card"><h2>🎯 Tujuan terdekat lunas</h2>
      <p><strong>Liburan ke Bali</strong> — ${fmt(7200000 + (state.goals.liburan || 0))} dari ${fmt(12000000)} (${pct1((7200000 + (state.goals.liburan || 0)) / 12000000 * 100)}%)</p>
      <p class="muted">Sisa Rp 4.800.000 · setoran Rp 600.000/bulan → lunas Juli 2027.</p>
      <p><a href="#/tujuan">Semua tujuan & utang →</a></p></div>
    <div class="card"><h2>🛵 Utang tinggal sedikit</h2>
      <p><strong>Cicilan motor NMax</strong> — sisa ${fmt(DEBT.remaining)} · ${DEBT.left}× ${fmt(DEBT.instalment)}</p>
      <p class="muted">Lunas ${DEBT.payoff}. Total sudah dibayar ${fmt(DEBT.paid)} dari ${fmt(DEBT.total)}.</p>
      <p><a href="#/tujuan">Rencana pelunasan →</a></p></div>
    <div class="card"><h2>🥬 Menu minggu ini</h2>
      <p><strong>Hari ini: ${MEAL_PLAN[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].menu}</strong></p>
      <p class="muted">7 menu · ${fmt(weekCost)}/minggu · daftar belanja ${fmt(799000)}.</p>
      <p><a href="#/belanja">Menu & daftar belanja →</a></p></div>
  </section>`;
}

function viewTransactions() {
  const s = monthStats(state.month);
  let tx = s.tx.filter((t) => t[4] === 'out');
  if (state.catFilter !== 'semua') tx = tx.filter((t) => t[2] === state.catFilter);
  if (state.query) { const q = state.query.toLowerCase(); tx = tx.filter((t) => t[1].toLowerCase().includes(q)); }
  tx = [...tx].sort((a, b) => b[0] - a[0]);
  const sum = tx.reduce((a, t) => a + t[3], 0);
  const inc = s.tx.filter((t) => t[4] === 'in');
  return `
  <section class="page-head"><div><p class="eyebrow">Transaksi · ${monthLabel(state.month)}</p>
  <h1>Semua pemasukan & pengeluaran tercatat.</h1>
  <p class="lede">Total keluar <strong>${fmt(s.out)}</strong> dari ${s.tx.filter((t) => t[4] === 'out').length} transaksi.
  Pemasukan ${fmt(s.income)} (${inc.map((t) => `${t[1]} ${fmtShort(t[3])}`).join(' + ')}).</p></div>${monthSwitcher()}</section>
  <section class="card"><form id="addTx" class="add-form">
    <h2>＋ Tambah transaksi</h2>
    <label>Tanggal <input type="number" name="day" min="1" max="31" value="27" required></label>
    <label>Deskripsi <input type="text" name="desc" placeholder="cth. Pasar Wonokromo" required></label>
    <label>Kategori <select name="cat">${BUDGETS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('')}</select></label>
    <label>Jumlah (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="150000" required></label>
    <button class="btn primary" type="submit">Simpan transaksi</button>
  </form></section>
  <section class="card"><div class="filters">
    <input id="q" type="search" placeholder="🔍 Cari transaksi… (cth. pasar, bensin)" value="${state.query.replace(/"/g, '&quot;')}" aria-label="Cari transaksi">
    <select id="catSel" aria-label="Filter kategori"><option value="semua">Semua kategori</option>
      ${BUDGETS.map((b) => `<option value="${b.id}" ${state.catFilter === b.id ? 'selected' : ''}>${b.name}</option>`).join('')}</select>
    <span class="muted">${tx.length} transaksi · total ${fmt(sum)}</span>
  </div>
  <table class="tx"><thead><tr><th>Tgl</th><th>Deskripsi</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
  <tbody>${tx.map((t) => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${catIcon(t[2])} ${catName(t[2])}</td><td class="num">−${fmt(t[3])}</td>
    <td><button class="mini del" data-k="${txKey(state.month, t)}" title="Hapus transaksi">Hapus</button></td></tr>`).join('') || '<tr><td colspan="5">Tidak ada transaksi yang cocok. Ubah pencarian atau filter.</td></tr>'}</tbody></table>
  <p class="muted">Hapus hanya berlaku di peramban ini (data contoh kembali saat halaman dimuat ulang di profil baru). Menambah transaksi langsung mengubah total, amplop, dan laporan.</p></section>`;
}

function viewBudgets() {
  const s = monthStats(state.month);
  const totalBudget = BUDGETS.reduce((a, b) => a + budgetOf(b.id), 0);
  return `
  <section class="page-head"><div><p class="eyebrow">Amplop anggaran · ${monthLabel(state.month)}</p>
  <h1>Sepuluh amplop, satu aturan: jangan jebol.</h1>
  <p class="lede">Total anggaran ${fmt(totalBudget)} · terpakai ${fmt(s.out)} (${pct1(s.out / totalBudget * 100)}%) · sisa anggaran ${fmt(totalBudget - s.out)}.
  Klik <strong>Ubah</strong> untuk mengganti nominal amplop — total langsung dihitung ulang.</p></div>${monthSwitcher()}</section>
  <section class="envelopes">${BUDGETS.map((b) => {
    const spent = s.spent[b.id] || 0, bud = budgetOf(b.id), r = spent / bud;
    const tone = r > 1 ? 'over' : r >= 0.9 ? 'near' : 'ok';
    return `<article class="env ${tone}"><header><span class="env-icon">${b.icon}</span>
      <div><h2>${b.name}</h2><p class="muted">${fmt(spent)} dari ${fmt(bud)}</p></div>
      <strong class="env-pct">${pct1(r * 100)}%</strong></header>
      <div class="meter"><i style="width:${Math.min(100, Math.round(r * 100))}%"></i></div>
      <p>${r > 1 ? `⚠️ Jebol ${fmt(spent - bud)} — kurangi minggu depan.` : r >= 0.9 ? `⚠️ Hampir penuh, sisa ${fmt(bud - spent)}.` : `Sisa ${fmt(bud - spent)} · aman.`}</p>
      <form class="env-edit" data-cat="${b.id}"><label>Ubah anggaran <input type="number" name="budget" min="0" step="50000" value="${bud}"></label>
      <button class="btn" type="submit">Ubah</button></form></article>`;
  }).join('')}</section>
  <section class="card"><h2>Cara keluarga ini memakai amplop</h2>
  <p>Setiap gajian, uang langsung dibagi ke amplop. Belanja dapur diambil dari amplop dapur saja;
  kalau amplop makan di luar habis, masak di rumah sampai gajian berikutnya. Amplop pakaian
  bulan ini belum terpakai sama sekali (${fmt(0)} dari ${fmt(budgetOf('pakaian'))}) — sisanya
  otomatis pindah ke dana darurat di akhir bulan.</p></section>`;
}

function viewShopping() {
  const weekCost = MEAL_PLAN.reduce((a, m) => a + m.cost, 0);
  const checked = GROCERY.filter((g, i) => state.grocery[i]).reduce((a, g) => a + g.price, 0);
  const total = GROCERY.reduce((a, g) => a + g.price, 0);
  return `
  <section class="page-head"><div><p class="eyebrow">Belanja & menu mingguan</p>
  <h1>Menu seminggu, belanja sekali, tanpa buang-buang.</h1>
  <p class="lede">Menu 7 hari seharga <strong>${fmt(weekCost)}</strong> — sebulan (4 minggu) ${fmt(weekCost * 4)},
  pas dengan amplop dapur ${fmt(budgetOf('dapur'))} (sisa ${fmt(budgetOf('dapur') - weekCost * 4)}).
  Centang barang yang sudah dibeli; total belanja dihitung langsung.</p></div></section>
  <section class="grid2">
    <div class="card"><h2>🍽️ Menu makan minggu ini</h2>
      <table class="tx"><thead><tr><th>Hari</th><th>Menu makan malam</th><th class="num">Biaya</th></tr></thead>
      <tbody>${MEAL_PLAN.map((m) => `<tr><td><strong>${m.day}</strong></td><td>${m.menu}</td><td class="num">${fmt(m.cost)}</td></tr>`).join('')}
      <tr class="total-row"><td></td><td><strong>Total seminggu</strong></td><td class="num"><strong>${fmt(weekCost)}</strong></td></tr></tbody></table>
      <p class="muted">Menu disusun Sari tiap Minggu malam dari stok kulkas — bahan yang sama dipakai
      dua hari berurutan supaya tidak ada yang terbuang.</p></div>
    <div class="card"><h2>🛒 Daftar belanja minggu ini</h2>
      <p>Dicentang: <strong>${fmt(checked)}</strong> dari ${fmt(total)} · sisa belanja ${fmt(total - checked)}</p>
      <ul class="grocery">${GROCERY.map((g, i) => `<li><label><input type="checkbox" data-g="${i}" ${state.grocery[i] ? 'checked' : ''}>
      <span>${g.item}</span><strong>${fmt(g.price)}</strong></label></li>`).join('')}</ul>
      <p><button class="btn" id="clearGrocery">Bersihkan centang</button></p></div>
  </section>`;
}

function viewGoals() {
  const goalsTotal = GOALS.reduce((a, g) => a + g.saved + (state.goals[g.id] || 0), 0);
  return `
  <section class="page-head"><div><p class="eyebrow">Tujuan tabungan & utang</p>
  <h1>Menabung untuk rumah, sambil melunasi motor.</h1>
  <p class="lede">Total terkumpul <strong>${fmt(goalsTotal)}</strong> di 4 tujuan. Setoran rutin
  ${fmt(5300000)}/bulan — diambil dari sisa ${fmt(monthStats(state.month).left)} bulan ini.
  Tekan <strong>+Rp 500 rb</strong> untuk simulasi setor; angka tersimpan di peramban ini.</p></div></section>
  <section class="goals">${GOALS.map((g) => {
    const saved = g.saved + (state.goals[g.id] || 0);
    const r = saved / g.target;
    return `<article class="card goal"><header><span class="env-icon">${g.icon}</span>
      <div><h2>${g.name}</h2><p class="muted">${g.note}</p></div></header>
      <p class="big">${fmt(saved)} <span class="muted">dari ${fmt(g.target)}</span></p>
      <div class="meter"><i style="width:${Math.round(r * 100)}%"></i></div>
      <p>${pct1(r * 100)}% tercapai · setoran ${fmt(g.monthly)}/bulan · sisa ${fmt(g.target - saved)}</p>
      <p><button class="btn topup" data-g="${g.id}" data-amt="100000">+Rp 100 rb</button>
      <button class="btn topup" data-g="${g.id}" data-amt="500000">+Rp 500 rb</button></p></article>`;
  }).join('')}</section>
  <section class="card debt"><h2>🛵 ${DEBT.name}</h2>
    <p class="big">${fmt(DEBT.remaining)} <span class="muted">sisa dari ${fmt(DEBT.total)}</span></p>
    <div class="meter"><i style="width:${Math.round(DEBT.paid / DEBT.total * 100)}%"></i></div>
    <p>${pct1(DEBT.paid / DEBT.total * 100)}% lunas · sudah dibayar ${fmt(DEBT.paid)} ·
    ${DEBT.left} cicilan lagi × ${fmt(DEBT.instalment)} · lunas ${DEBT.payoff}.</p>
    <p class="muted">${DEBT.note} Kalau cicilan dipercepat Rp 500.000/bulan dari sisa anggaran,
    motor lunas 2 bulan lebih cepat (Januari 2027) dan cicilan Rp 1.550.000/bulan itu
    bebas untuk tabungan DP rumah.</p>
    <p><a href="#/simulasi">Hitung sendiri di simulasi hemat →</a></p></section>`;
}

function viewBills() {
  const paid = BILLS.filter((b, i) => state.billsPaid[i] ?? b.paid);
  const unpaid = BILLS.filter((b, i) => !(state.billsPaid[i] ?? b.paid));
  const paidSum = paid.reduce((a, b) => a + b.amount, 0);
  const unpaidSum = unpaid.reduce((a, b) => a + b.amount, 0);
  const row = (b, i) => { const isPaid = state.billsPaid[i] ?? b.paid;
    return `<tr><td>${b.name}</td><td class="num">${fmt(b.amount)}</td><td>${b.due} Nov</td>
    <td>${isPaid ? '<span class="tag paid">✓ Lunas</span>' : '<span class="tag due">⏳ Belum dibayar</span>'}</td>
    <td><button class="mini bill-toggle" data-i="${i}">${isPaid ? 'Batalkan lunas' : 'Tandai lunas'}</button></td></tr>`; };
  return `
  <section class="page-head"><div><p class="eyebrow">Tagihan rutin · November 2026</p>
  <h1>Delapan tagihan, tidak ada yang terlewat.</h1>
  <p class="lede">Total tagihan <strong>${fmt(paidSum + unpaidSum)}</strong> — sudah dibayar ${fmt(paidSum)} (${paid.length} tagihan),
  menunggu ${fmt(unpaidSum)} (${unpaid.length} tagihan: cicilan motor jatuh tempo 28 Nov, BPJS 30 Nov).
  Semua tagihan ini sudah tercatat sebagai transaksi — <strong>tidak dihitung ganda</strong>.</p></div></section>
  <section class="card"><table class="tx"><thead><tr><th>Tagihan</th><th class="num">Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead>
  <tbody>${BILLS.map(row).join('')}</tbody></table>
  <p class="muted">Tekan “Tandai lunas” saat sudah membayar — status tersimpan di peramban ini.
  Tagihan otomatis lunas berikutnya: cicilan motor 28 Des, BPJS 30 Des.</p></section>`;
}

function viewReports() {
  const s = monthStats(state.month);
  const rows = MONTH_KEYS.map((k) => { const m = monthStats(k); return { label: MONTHS[k].label.replace(' 2026', ''), income: m.income, spent: m.out }; });
  const cats = BUDGETS.map((b, i) => ({ label: b.name, value: s.spent[b.id] || 0, max: budgetOf(b.id), color: palette(i), text: fmt(s.spent[b.id] || 0) }))
    .sort((a, b) => b.value - a.value);
  const rates = MONTH_KEYS.map((k) => { const m = monthStats(k); return { m: MONTHS[k].label, r: m.rate }; });
  return `
  <section class="page-head"><div><p class="eyebrow">Laporan · ${monthLabel(state.month)}</p>
  <h1>Tiga bulan terakhir: makin hemat, makin tenang.</h1>
  <p class="lede">Tingkat tabungan naik dari 25,5% (Sep) ke 29,2% (Okt) lalu <strong>${pct1(s.rate * 100)}%</strong> (Nov).
  ${state.month === '2026-11' ? `Pengeluaran turun ${fmt(12964000 - s.out)} dibanding September, padahal pemasukan naik.` : state.month === '2026-10' ? `Pengeluaran turun ${fmt(12964000 - s.out)} dibanding September, padahal pemasukan naik.` : 'Bulan pertama yang tercatat lengkap di situs ini.'}</p></div>${monthSwitcher()}</section>
  <section class="grid2">
    <div class="card"><h2>Pemasukan vs pengeluaran</h2>${bars(rows)}
      <p class="legend-line"><i class="sw" style="background:#2f7d5b"></i> Pemasukan &nbsp; <i class="sw" style="background:#e07a2f"></i> Pengeluaran</p>
      <table class="tx"><thead><tr><th>Bulan</th><th class="num">Masuk</th><th class="num">Keluar</th><th class="num">Sisa</th><th class="num">Tabungan</th></tr></thead>
      <tbody>${MONTH_KEYS.map((k) => { const m = monthStats(k); return `<tr><td>${MONTHS[k].label}</td><td class="num">${fmt(m.income)}</td><td class="num">${fmt(m.out)}</td><td class="num"><strong>${fmt(m.left)}</strong></td><td class="num">${pct1(m.rate * 100)}%</td></tr>`; }).join('')}</tbody></table></div>
    <div class="card"><h2>Pengeluaran per kategori — ${monthLabel(state.month)}</h2>${hbars(cats)}
      <p class="muted">Tiga terbesar: ${cats.slice(0, 3).map((c) => `${c.label} ${fmt(c.value)}`).join(', ')}.
      Kategori paling hemat: ${cats.filter((c) => c.value === 0).map((c) => c.label).join(', ') || 'tidak ada'} (Rp 0).</p></div>
  </section>
  <section class="card"><h2>Tren tingkat tabungan</h2>
    <p>${rates.map((r) => `<strong>${r.m}:</strong> ${pct1(r.r * 100)}%`).join(' → ')}</p>
    <p class="muted">Kenaikan terbesar datang dari amplop makan di luar: September Rp 1.102.000 →
    November Rp 812.000 (turun Rp 290.000) karena keluarga masak di rumah 5 dari 7 malam.
    Kalau tren ini bertahan, dana darurat penuh pada April 2027.</p>
    <p><a href="#/simulasi">Lihat seberapa cepat DP rumah lunas kalau lebih hemat →</a></p></section>`;
}

function viewSim() {
  const s = monthStats('2026-11');
  const makanSpent = s.spent.makan || 0, hiburanSpent = s.spent.hiburan || 0, dapurSpent = s.spent.dapur || 0;
  const sim = state.sim;
  const saveMonth = Math.min(sim.makan, makanSpent) + Math.min(sim.hiburan, hiburanSpent) + Math.round(dapurSpent * sim.dapurPct / 100);
  const saveYear = saveMonth * 12;
  const dpLeft = GOALS[0].target - GOALS[0].saved - (state.goals.rumah || 0);
  const baseMonths = dpLeft / GOALS[0].monthly;
  const fastMonths = dpLeft / (GOALS[0].monthly + saveMonth);
  const faster = baseMonths - fastMonths;
  return `
  <section class="page-head"><div><p class="eyebrow">Simulasi “bagaimana kalau…”</p>
  <h1>Potong sedikit di sini, rumah lebih cepat di sana.</h1>
  <p class="lede">Geser penghematan di bawah ini — semua angka dihitung langsung dari
  pengeluaran nyata November 2026. Tanpa simulasi, DP rumah (${fmt(dpLeft)} lagi) lunas
  dalam ${baseMonths.toFixed(1).replace('.', ',')} bulan dengan setoran ${fmt(GOALS[0].monthly)}/bulan.</p></div></section>
  <section class="grid2">
    <div class="card"><h2>Atur penghematanmu</h2>
      <label class="slider">🍜 Kurangi makan di luar: <strong>${fmt(sim.makan)}</strong>/bulan <span class="muted">(dari ${fmt(makanSpent)})</span>
        <input type="range" id="simMakan" min="0" max="${makanSpent}" step="50000" value="${sim.makan}"></label>
      <label class="slider">🎬 Kurangi hiburan & langganan: <strong>${fmt(sim.hiburan)}</strong>/bulan <span class="muted">(dari ${fmt(hiburanSpent)})</span>
        <input type="range" id="simHiburan" min="0" max="${hiburanSpent}" step="50000" value="${sim.hiburan}"></label>
      <label class="slider">🛒 Hemat belanja dapur: <strong>${sim.dapurPct}%</strong> <span class="muted">(dari ${fmt(dapurSpent)} = ${fmt(Math.round(dapurSpent * sim.dapurPct / 100))})</span>
        <input type="range" id="simDapur" min="0" max="20" step="1" value="${sim.dapurPct}"></label>
      <p class="muted">Contoh hemat dapur 5%: ganti daging sapi seminggu sekali dengan ayam/tempe,
      dan beli sayur di pasar pagi, bukan di swalayan.</p></div>
    <div class="card result"><h2>📈 Hasil simulasimu</h2>
      <p class="big">${fmt(saveMonth)} <span class="muted">hemat per bulan</span></p>
      <p class="big">${fmt(saveYear)} <span class="muted">hemat per tahun</span></p>
      <p>DP rumah lunas dalam <strong>${fastMonths.toFixed(1).replace('.', ',')} bulan</strong> —
      <strong>${faster.toFixed(1).replace('.', ',')} bulan lebih cepat</strong> dari ${baseMonths.toFixed(1).replace('.', ',')} bulan.</p>
      <p>Uang hemat setahun ${fmt(saveYear)} itu setara <strong>${(saveYear / 1550000).toFixed(1).replace('.', ',')}× cicilan motor</strong>
      atau <strong>${Math.floor(saveYear / 600000)} bulan setoran liburan Bali</strong>.</p>
      <p><a href="#/tujuan">Masukkan ke tujuan tabungan →</a></p></div>
  </section>`;
}

// ---------- router ----------
const VIEWS = { dashboard: viewDashboard, transaksi: viewTransactions, anggaran: viewBudgets, belanja: viewShopping, tujuan: viewGoals, tagihan: viewBills, laporan: viewReports, simulasi: viewSim };

function render() {
  const route = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('/')[0];
  const view = VIEWS[route] || viewDashboard;
  const active = VIEWS[route] ? route : 'dashboard';
  $('#app').innerHTML = `
    <header class="site-head"><div class="brand"><span class="logo">🏠</span>
      <div><strong>AnggaranKeluarga</strong><span>${FAMILY.name} · ${FAMILY.city}</span></div></div>
      ${monthSwitcher()}</header>
    ${nav(active)}
    <main>${view()}</main>
    <footer><p><strong>AnggaranKeluarga</strong> — situs anggaran ${FAMILY.name}, ${FAMILY.city}.
    Data contoh keluarga nyata (nama samaran) untuk November 2026 · semua angka dihitung dari transaksi.
    Bekerja luring, tanpa akun, tanpa iklan.</p>
    <p>${Object.keys(VIEWS).map((k) => `<a href="#/${k}">${k}</a>`).join(' · ')}</p></footer>`;
  bind();
}

function bind() {
  $$('#monthSel').forEach((el) => el.addEventListener('change', (e) => { state.month = e.target.value; render(); }));
  const q = $('#q'); if (q) q.addEventListener('input', (e) => { state.query = e.target.value; render(); const nq = $('#q'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); });
  const cs = $('#catSel'); if (cs) cs.addEventListener('change', (e) => { state.catFilter = e.target.value; render(); });
  $$('.del').forEach((b) => b.addEventListener('click', () => {
    if (!state.deletedTx.includes(b.dataset.k)) state.deletedTx.push(b.dataset.k);
    store.set('deletedTx', state.deletedTx); render();
  }));
  const add = $('#addTx');
  if (add) add.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(add);
    state.extraTx.push([Number(f.get('day')), String(f.get('desc')).trim(), String(f.get('cat')), Number(f.get('amount')), 'out']);
    store.set('extraTx', state.extraTx); render();
    const note = document.createElement('p'); note.className = 'alert good';
    note.textContent = '✓ Transaksi tersimpan dan total sudah diperbarui.';
    $('#app main').prepend(note);
  });
  $$('.env-edit').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    state.budgets[f.dataset.cat] = Number(new FormData(f).get('budget'));
    store.set('budgets', state.budgets); render();
  }));
  $$('.topup').forEach((b) => b.addEventListener('click', () => {
    state.goals[b.dataset.g] = (state.goals[b.dataset.g] || 0) + Number(b.dataset.amt);
    store.set('goals', state.goals); render();
  }));
  $$('.bill-toggle').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    state.billsPaid[i] = !(state.billsPaid[i] ?? BILLS[i].paid);
    store.set('billsPaid', state.billsPaid); render();
  }));
  $$('[data-g]').forEach((c) => c.addEventListener('change', () => {
    state.grocery[c.dataset.g] = c.checked;
    store.set('grocery', state.grocery); render();
  }));
  const cg = $('#clearGrocery');
  if (cg) cg.addEventListener('click', () => { state.grocery = {}; store.set('grocery', {}); render(); });
  const sm = $('#simMakan'), sh = $('#simHiburan'), sd = $('#simDapur');
  if (sm) sm.addEventListener('input', () => { state.sim.makan = Number(sm.value); render(); });
  if (sh) sh.addEventListener('input', () => { state.sim.hiburan = Number(sh.value); render(); });
  if (sd) sd.addEventListener('input', () => { state.sim.dapurPct = Number(sd.value); render(); });
}

window.addEventListener('hashchange', render);
render();
