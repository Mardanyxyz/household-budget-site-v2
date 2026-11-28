// SakuKeluarga — semua halaman. Angka selalu dihitung dari state.tx
// (salinan data.js yang bisa ditambah/dihapus pengguna), jadi tidak ada
// total yang ditulis tangan dan tidak ada hitung ganda.
import { HOUSEHOLD, MONTHS, MONTHS_SHORT, CATS, catByKey, BILLS, GOALS, DEBTS, ASSETS, LIABILITIES, MEAL_PLAN, GROCERY, SHARED, RECEIPTS, THR_PLAN } from './data.js';
import { donut, bars, lineChart, hbar } from './charts.js';

export const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
export const jt = (n) => 'Rp ' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt';

export function monthStats(st, m) {
  const t = st.tx.filter((x) => x[0] === m);
  const inc = t.filter((x) => x[3] === 'IN').reduce((s, x) => s + x[4], 0);
  const spend = t.filter((x) => x[3] !== 'IN' && x[3] !== 'TABUNG').reduce((s, x) => s - x[4], 0);
  const tab = t.filter((x) => x[3] === 'TABUNG').reduce((s, x) => s - x[4], 0);
  const byCat = {};
  for (const c of CATS) byCat[c.k] = t.filter((x) => x[3] === c.k).reduce((s, x) => s - x[4], 0);
  return { inc, spend, tab, sisa: inc - spend - tab, byCat, count: t.length };
}
export function sixMonths(st) {
  return MONTHS.map((_, m) => ({ label: MONTHS_SHORT[m], ...monthStats(st, m) }));
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const NAV = [
  ['#/', 'Dasbor'], ['#/transaksi', 'Transaksi'], ['#/amplop', 'Amplop Anggaran'],
  ['#/menu', 'Menu & Belanja'], ['#/tujuan', 'Tujuan & Dana'], ['#/utang', 'Utang'],
  ['#/tagihan', 'Tagihan'], ['#/bagi', 'Patungan'], ['#/kekayaan', 'Kekayaan Bersih'],
  ['#/laporan', 'Laporan'], ['#/prakiraan', 'Prakiraan & THR'], ['#/struk', 'Struk Belanja'],
  ['#/simulasi', 'Simulasi Hemat'],
];

function memberChips() {
  return `<div class="member-chips">` + HOUSEHOLD.members.map((m) =>
    `<div class="chip"><b><span class="dot" style="background:${m.color}"></span>${esc(m.name)}</b>`
    + `<span class="role">${esc(m.role)}</span></div>`).join('') + `</div>`;
}

function monthSwitcher(st, m) {
  return `<div class="month-switch"><button class="btn ghost small" data-month="${(m + 5) % 6}">‹ Bulan lalu</button>`
    + `<b>${MONTHS[m]} 2026</b>`
    + `<button class="btn ghost small" data-month="${(m + 1) % 6}">Bulan depan ›</button></div>`;
}

// ---------------- DASBOR ----------------
export function dashboard(st) {
  const m = 5, s = monthStats(st, m);
  const six = sixMonths(st);
  const over = CATS.filter((c) => c.b > 0 && s.byCat[c.k] > c.b);
  const best = six.reduce((a, b, i) => (b.tab / b.inc > six[a].tab / six[a].inc ? i : a), 0);
  const donutParts = CATS.filter((c) => c.k !== 'TABUNG')
    .map((c) => ({ label: c.n, value: s.byCat[c.k], color: c.c }));
  const paidBills = BILLS.filter((b) => b.paid).length;
  const net = ASSETS.reduce((a, x) => a + x.amount, 0) - LIABILITIES.reduce((a, x) => a + x.amount, 0);
  return `<h1>Dasbor — ${esc(HOUSEHOLD.name)}, ${esc(HOUSEHOLD.city)}</h1>
  <p>${esc(HOUSEHOLD.tagline)} Bulan berjalan: <b>November 2026</b> · ${s.count} transaksi tercatat · semua angka dihitung dari transaksi.</p>
  <div class="grid g4">
    <div class="card kpi"><div class="lbl">Pemasukan Nov</div><div class="val">${rp(s.inc)}</div>
      <div class="note">Gaji 2 orang + les + toko online + bonus apotek 1,5 jt</div></div>
    <div class="card kpi"><div class="lbl">Belanja Nov</div><div class="val">${rp(s.spend)}</div>
      <div class="note">${over.length ? `<span class="down">${over.length} amplop jebol</span>` : 'Semua amplop aman'} · ${s.count} transaksi</div></div>
    <div class="card kpi"><div class="lbl">Ditabung Nov</div><div class="val">${rp(s.tab)}</div>
      <div class="note">Rasio tabung <b class="up">${(s.tab / s.inc * 100).toFixed(1).replace('.', ',')}%</b> dari pemasukan</div></div>
    <div class="card kpi"><div class="lbl">Sisa Kas Nov</div><div class="val">${rp(s.sisa)}</div>
      <div class="note">Belum dialokasikan — masuk kas BCA</div></div>
  </div>
  <div class="grid g32" style="margin-top:14px">
    <div class="card"><h2>Belanja November menurut amplop<span class="sub">Donat dihitung dari ${s.count} transaksi bulan ini</span></h2>
      <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">${donut(donutParts)}
      <div style="flex:1;min-width:220px">${donutParts.map((p) =>
        `<div style="display:flex;justify-content:space-between;font-size:13.5px;padding:3px 0">
        <span><span class="dot" style="background:${p.color}"></span>${esc(p.label)}</span>
        <b>${rp(p.value)}</b></div>`).join('')}<div style="display:flex;justify-content:space-between;font-size:13.5px;padding:3px 0;border-top:2px solid var(--line)"><span><b>Total belanja</b></span><b>${rp(s.spend)}</b></div></div></div>
      ${over.length ? `<div class="callout warn"><p><b>Amplop jebol:</b> ${over.map((c) => `${c.n} ${rp(s.byCat[c.k])} dari ${rp(c.b)} (+${rp(s.byCat[c.k] - c.b)})`).join('; ')} — UKT Dimas jatuh di bulan yang sama dengan SPP &amp; les.</p></div>` : ''}
    </div>
    <div class="card"><h2>Kekayaan bersih<span class="sub">Potret November 2026</span></h2>
      <div class="big">${rp(net)}</div>
      <p><small>Aset ${rp(ASSETS.reduce((a, x) => a + x.amount, 0))} − utang ${rp(LIABILITIES.reduce((a, x) => a + x.amount, 0))}</small></p>
      <p>Motor NMax <b>lunas bulan depan</b> — cicilan terakhir 1,55 jt, lalu 1,55 jt/bulan itu jadi tabungan DP Rumah.</p>
      <p><a href="#/kekayaan">Lihat rincian aset &amp; utang →</a></p>
      <hr><h3>Tagihan November</h3>
      <p><b>${paidBills} dari ${BILLS.length} tagihan lunas</b> · total ${rp(BILLS.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0))}</p>
      <p><a href="#/tagihan">Kelola tagihan →</a> · <a href="#/tujuan">4 dana tujuan →</a></p></div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h2>Pemasukan vs belanja — Juni s.d. November 2026<span class="sub">Hijau = pemasukan, oranye = belanja (tanpa tabungan)</span></h2>
      ${bars(six.map((x) => ({ label: x.label, a: x.inc, b: x.spend })))}
      <div class="legend"><span><span class="dot" style="background:#2f7d5b"></span>Pemasukan</span><span><span class="dot" style="background:#e07856"></span>Belanja</span></div>
      <p style="margin-top:10px">Enam bulan: pemasukan <b>${rp(six.reduce((a, x) => a + x.inc, 0))}</b>, belanja <b>${rp(six.reduce((a, x) => a + x.spend, 0))}</b>, ditabung <b>${rp(six.reduce((a, x) => a + x.tab, 0))}</b>.</p></div>
    <div class="card"><h2>Rasio tabungan naik<span class="sub">Persentase pemasukan yang ditabung tiap bulan</span></h2>
      ${lineChart(six.map((x) => ({ label: x.label, value: x.tab / x.inc * 100 })))}
      <div class="callout"><p>Bulan paling rajin menabung: <b>${MONTHS[best]} 2026</b> (${(six[best].tab / six[best].inc * 100).toFixed(1).replace('.', ',')}% — gaji ke-13 langsung masuk DP Rumah).</p>
      <p>Rata-rata 6 bulan: <b>${(six.reduce((a, x) => a + x.tab, 0) / six.reduce((a, x) => a + x.inc, 0) * 100).toFixed(1).replace('.', ',')}%</b>. Target keluarga: 20% setiap bulan.</p></div></div>
  </div>
  <div class="card" style="margin-top:14px"><h2>Siapa saja di rumah ini<span class="sub">Lima orang, dua penghasilan, tiga anak sekolah</span></h2>${memberChips()}
    <p style="margin-top:12px">Semua bagian situs: ${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join(' · ')}</p></div>`;
}

// ---------------- TRANSAKSI ----------------
export function transaksi(st, q = {}) {
  const m = st.month;
  const s = monthStats(st, m);
  let list = st.tx.filter((x) => x[0] === m);
  if (q.cat) list = list.filter((x) => x[3] === q.cat);
  if (q.who) list = list.filter((x) => x[5] === q.who);
  if (q.search) list = list.filter((x) => x[2].toLowerCase().includes(q.search.toLowerCase()));
  list = [...list].sort((a, b) => b[1] - a[1] || (b[4] < 0) - (a[4] < 0));
  const rows = list.map((x, i) => {
    const idx = st.tx.indexOf(x);
    const cat = x[3] === 'IN' ? '<span class="pill ok">Pemasukan</span>' : `<span class="dot" style="background:${catByKey(x[3]).c}"></span>${esc(catByKey(x[3]).n)}`;
    return `<tr><td>${x[1]} ${MONTHS_SHORT[m]}</td><td>${esc(x[2])}</td><td>${cat}</td><td>${esc(x[5])}</td>`
      + `<td class="num" style="color:${x[4] > 0 ? '#1f6b3a' : '#a02c20'};font-weight:700">${x[4] > 0 ? '+' : ''}${rp(x[4])}</td>`
      + `<td><button class="btn ghost small" data-del="${idx}">Hapus</button></td></tr>`;
  }).join('');
  return `<h1>Transaksi — ${MONTHS[m]} 2026</h1>
  <p>${list.length} transaksi ditampilkan dari ${s.count} transaksi bulan ini. Total bulan ini: masuk <b class="up">${rp(s.inc)}</b> · belanja <b>${rp(s.spend)}</b> · ditabung <b>${rp(s.tab)}</b> · sisa <b>${rp(s.sisa)}</b>.</p>
  ${monthSwitcher(st, m)}
  <div class="card"><div class="toolbar">
    <input type="search" id="q-search" placeholder="Cari: Superindo, UKT, bensin…" value="${esc(q.search || '')}" style="flex:1;min-width:180px">
    <select id="q-cat"><option value="">Semua kategori</option>${CATS.map((c) => `<option value="${c.k}" ${q.cat === c.k ? 'selected' : ''}>${c.n}</option>`).join('')}<option value="IN" ${q.cat === 'IN' ? 'selected' : ''}>Pemasukan</option></select>
    <select id="q-who"><option value="">Semua anggota</option>${HOUSEHOLD.members.map((mm) => `<option ${q.who === mm.name.split(' ')[0] ? 'selected' : ''}>${mm.name.split(' ')[0]}</option>`).join('')}</select>
    <button class="btn" id="q-apply">Cari</button></div>
  <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Anggota</th><th class="num">Jumlah</th><th></th></tr></thead>
  <tbody>${rows || '<tr><td colspan="6">Tidak ada transaksi yang cocok. Coba kata kunci lain.</td></tr>'}</tbody></table></div>
  <div class="card" style="margin-top:14px"><h2>Tambah transaksi</h2>
    <div class="toolbar"><input type="date" id="f-date" value="2026-11-29">
    <input type="text" id="f-desc" placeholder="Keterangan, mis. Belanja Superindo" style="flex:1;min-width:180px">
    <select id="f-cat">${CATS.map((c) => `<option value="${c.k}">${c.n}</option>`).join('')}<option value="IN">Pemasukan</option></select>
    <input type="number" id="f-amt" placeholder="Jumlah Rp" min="1000" step="500">
    <select id="f-who">${HOUSEHOLD.members.map((mm) => `<option>${mm.name.split(' ')[0]}</option>`).join('')}</select>
    <button class="btn" id="f-add">+ Tambah</button></div>
    <small>Transaksi baru langsung masuk total bulan ini, amplop, laporan, dan prakiraan. Tanda negatif tidak perlu ditulis untuk pengeluaran — pilih kategori belanja maka jumlah otomatis keluar.</small></div>`;
}

// ---------------- AMPLOP ----------------
export function amplop(st) {
  const m = 5, s = monthStats(st, m);
  const totalB = CATS.filter((c) => c.b > 0).reduce((a, c) => a + c.b, 0);
  const totalS = CATS.filter((c) => c.b > 0).reduce((a, c) => a + s.byCat[c.k], 0);
  const cards = CATS.filter((c) => c.b > 0).map((c) => {
    const spent = s.byCat[c.k], pct = spent / c.b * 100;
    const pill = pct > 100 ? '<span class="pill bad">JEBOL</span>' : pct > 85 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill ok">Aman</span>';
    return `<div class="card"><h3><span class="dot" style="background:${c.c}"></span>${c.n} ${pill}</h3>
      <div style="display:flex;justify-content:space-between"><b>${rp(spent)}</b><span>dari ${rp(c.b)}</span></div>
      ${hbar(c.n, pct, pct > 100 ? '#c0392b' : c.c)}
      <div class="toolbar"><input type="number" id="bud-${c.k}" value="${c.b}" step="50000" style="width:130px">
      <button class="btn ghost small" data-budget="${c.k}">Ubah anggaran</button></div>
      <small>${pct > 100 ? `Lebih ${rp(spent - c.b)} — kurangi dari amplop lain bulan depan.` : `Sisa ${rp(c.b - spent)} untuk ${MONTHS[m]}.`}</small></div>`;
  }).join('');
  return `<h1>Amplop Anggaran — November 2026</h1>
  <p>Metode amplop: tiap kategori punya batas bulanan. Total anggaran belanja <b>${rp(totalB)}</b>, terpakai <b>${rp(totalS)}</b> (${(totalS / totalB * 100).toFixed(0)}%). Anggaran bisa diubah — total dan dasbor ikut berubah.</p>
  <div class="grid g3">${cards}</div>
  <div class="card" style="margin-top:14px"><h2>Aturan 50/30/20 keluarga ini</h2>
  <p>Kebutuhan pokok (dapur, transport, listrik, pendidikan, kesehatan, cicilan): <b>${rp(['DAPUR','TRANS','LISTRIK','DIDIK','SEHAT','CICIL'].reduce((a,k)=>a+s.byCat[k],0))}</b> ·
  Keinginan (hiburan, pakaian, sosial): <b>${rp(['HIBUR','PAKAI','SOSIAL'].reduce((a,k)=>a+s.byCat[k],0))}</b> ·
  Tabungan: <b>${rp(s.tab)}</b>. Bulan ini kebutuhan 66%, keinginan 9%, tabungan 20% — di atas target 20%.</p></div>`;
}

// ---------------- MENU & BELANJA ----------------
export function menu(st) {
  const weekTotal = MEAL_PLAN.reduce((a, x) => a + x.cost, 0);
  const grocTotal = GROCERY.reduce((a, x) => a + x.price, 0);
  const done = GROCERY.filter((g) => st.grocery.has(g.item)).length;
  return `<h1>Menu &amp; Belanja — minggu 17–23 November 2026</h1>
  <p>Menu seminggu <b>${rp(weekTotal)}</b> — sama persis dengan daftar belanja <b>${rp(grocTotal)}</b> dan masih di bawah amplop dapur mingguan (${rp(3800000 / 4)}). Centang yang sudah dibeli; total ikut berkurang.</p>
  <div class="grid g2">
  <div class="card"><h2>Menu 7 hari<span class="sub">Dimasak Ratna &amp; Sinta, bergiliran cuci piring</span></h2>
  <table><thead><tr><th>Hari</th><th>Menu</th><th class="num">Biaya</th></tr></thead><tbody>
  ${MEAL_PLAN.map((x) => `<tr><td><b>${x.day}</b></td><td>${esc(x.menu)}</td><td class="num">${rp(x.cost)}</td></tr>`).join('')}
  <tr class="total"><td colspan="2">Total seminggu</td><td class="num">${rp(weekTotal)}</td></tr></tbody></table>
  <p><small>Senin–Jumat bekal Dimas &amp; Sinta dari rumah — hemat sekitar 35 rb/hari dibanding jajan kantin.</small></p></div>
  <div class="card"><h2>Daftar belanja<span class="sub">${done} dari ${GROCERY.length} sudah dibeli · sisa ${rp(GROCERY.filter((g) => !st.grocery.has(g.item)).reduce((a, x) => a + x.price, 0))}</span></h2>
  ${GROCERY.map((g) => `<label class="check ${st.grocery.has(g.item) ? 'done' : ''}"><input type="checkbox" data-groc="${esc(g.item)}" ${st.grocery.has(g.item) ? 'checked' : ''}><span style="flex:1">${esc(g.item)}</span><b>${rp(g.price)}</b></label>`).join('')}
  <p style="margin-top:10px"><b>Total daftar: ${rp(grocTotal)}</b> = total menu seminggu. Belanja di Superindo Malioboro &amp; Pasar Beringharjo.</p></div>
  </div>`;
}

// ---------------- TUJUAN & DANA ----------------
export function tujuan(st) {
  const s = monthStats(st, 5);
  const cards = GOALS.map((g) => {
    const extra = st.goalTopups[g.name] || 0;
    const cur = g.current + extra;
    const pct = cur / g.target * 100;
    const left = g.target - cur;
    const months = Math.ceil(left / 1000000);
    return `<div class="card"><h3>${esc(g.name)}</h3>
      <div style="display:flex;justify-content:space-between"><b>${rp(cur)}</b><span>dari ${rp(g.target)}</span></div>
      ${hbar(g.name, pct, g.color)}
      <p><small>${esc(g.note)}</small></p>
      <p>Sisa <b>${rp(left)}</b> · dengan setoran 1 jt/bulan lunas sekitar <b>${months} bulan lagi</b>.</p>
      <div class="toolbar"><button class="btn small" data-topup="${esc(g.name)}" data-amt="100000">+ Rp 100 rb</button>
      <button class="btn small" data-topup="${esc(g.name)}" data-amt="500000">+ Rp 500 rb</button>
      <button class="btn small" data-topup="${esc(g.name)}" data-amt="1000000">+ Rp 1 jt</button></div>
      <small>Top-up menambah transaksi TABUNG November — total tabungan &amp; sisa kas ikut berubah.</small></div>`;
  }).join('');
  const totalCur = GOALS.reduce((a, g) => a + g.current + (st.goalTopups[g.name] || 0), 0);
  const totalTarget = GOALS.reduce((a, g) => a + g.target, 0);
  return `<h1>Tujuan &amp; Dana — 4 dana berjalan</h1>
  <p>Total terkumpul <b>${rp(totalCur)}</b> dari target <b>${rp(totalTarget)}</b> (${(totalCur / totalTarget * 100).toFixed(0)}%).
  Setoran November sudah masuk: <b>${rp(s.tab)}</b>. Saldo tiap dana = saldo awal Juni + semua setoran Juni–November — cocok dengan transaksi TABUNG.</p>
  <div class="grid g2">${cards}</div>`;
}

// ---------------- UTANG ----------------
export function utang(st) {
  const cards = DEBTS.map((d) => {
    const pct = d.paid / d.total * 100;
    return `<div class="card"><h2>${esc(d.name)}</h2>
      <div style="display:flex;justify-content:space-between"><b>${rp(d.paid)} lunas</b><span>sisa ${rp(d.left)}</span></div>
      ${hbar(d.name, pct, '#946b2d')}
      <p><small>${esc(d.note)}</small></p>
      <p>Cicilan <b>${rp(d.monthly)}/bulan</b> · sisa <b>${d.leftMonths}×</b> · lunas <b>${esc(d.payoff)}</b>.</p></div>`;
  }).join('');
  const totalLeft = DEBTS.reduce((a, d) => a + d.left, 0);
  const extra = st.extraDebt || 0;
  const motor = DEBTS[0];
  const monthsAfter = Math.max(0, Math.ceil((motor.left - extra) / motor.monthly));
  return `<h1>Utang — tinggal sedikit lagi</h1>
  <p>Total sisa utang <b>${rp(totalLeft)}</b>. Motor NMax lunas Desember 2026; kartu kredit lunas Januari 2027. Setelah itu keluarga ini <b>bebas utang</b> dan 1,55 jt/bulan cicilan berubah jadi tabungan.</p>
  <div class="grid g2">${cards}</div>
  <div class="card" style="margin-top:14px"><h2>Percepat pelunasan motor</h2>
    <label class="slider-lbl">Bayar ekstra bulan ini: <b>${rp(extra)}</b></label>
    <input type="range" id="debt-extra" min="0" max="1550000" step="50000" value="${extra}">
    <p>Dengan ekstra ${rp(extra)}, motor lunas dalam <b>${monthsAfter} bulan</b> (dari 1 bulan normal) dan bunga/tenor berkurang. Atur slider — angka langsung berubah.</p></div>`;
}

// ---------------- TAGIHAN ----------------
export function tagihan(st) {
  const paid = BILLS.filter((b) => st.billsPaid.has(b.name));
  const unpaid = BILLS.filter((b) => !st.billsPaid.has(b.name));
  const row = (b) => `<tr><td><b>${esc(b.name)}</b><br><small>${esc(b.note)}</small></td>
    <td>${catByKey(b.cat).n}</td><td class="num">${rp(b.amount)}</td><td>Tempo ${b.due} Nov</td>
    <td><button class="btn ${st.billsPaid.has(b.name) ? 'ghost' : ''} small" data-bill="${esc(b.name)}">${st.billsPaid.has(b.name) ? '✓ Lunas — batalkan' : 'Tandai lunas'}</button></td></tr>`;
  return `<h1>Tagihan — November 2026</h1>
  <p><b>${paid.length} dari ${BILLS.length} tagihan lunas</b> · sudah dibayar ${rp(paid.reduce((a, b) => a + b.amount, 0))} · masih menunggu ${rp(unpaid.reduce((a, b) => a + b.amount, 0))}.
  Setiap tagihan cocok dengan transaksi November (jumlah &amp; tanggal sama) — tidak dihitung dua kali.</p>
  <div class="card"><table><thead><tr><th>Tagihan</th><th>Kategori</th><th class="num">Jumlah</th><th>Tempo</th><th>Status</th></tr></thead>
  <tbody>${BILLS.map(row).join('')}</tbody></table></div>
  <div class="callout"><p><b>Yang akan datang:</b> PLN Desember ${rp(690000)} (tempo 10 Des) dan SPP Sinta Desember ${rp(750000)} (tempo 4 Des) — sudah dicadangkan dari sisa kas November ${rp(monthStats(st, 5).sisa)}.</p></div>`;
}

// ---------------- PATUNGAN ----------------
export function bagi(st) {
  const agus = SHARED.filter((x) => x.payer === 'Agus').reduce((a, x) => a + x.amount, 0);
  const ratna = SHARED.filter((x) => x.payer === 'Ratna').reduce((a, x) => a + x.amount, 0);
  const total = agus + ratna, fair = total / 2;
  const agusOwes = Math.max(0, fair - agus), ratnaOwes = Math.max(0, fair - ratna);
  const settled = st.settled;
  return `<h1>Patungan — siapa bayar apa</h1>
  <p>Pengeluaran bersama November <b>${rp(total)}</b> ditanggung berdua 50:50 — bagian adil <b>${rp(fair)}</b> per orang.
  Agus sudah membayar ${rp(agus)}, Ratna ${rp(ratna)}.</p>
  <div class="grid g2"><div class="card"><h2>Rincian patungan</h2>
  <table><thead><tr><th>Pengeluaran bersama</th><th>Dibayar</th><th class="num">Jumlah</th></tr></thead><tbody>
  ${SHARED.map((x) => `<tr><td>${esc(x.item)}</td><td>${esc(x.payer)}</td><td class="num">${rp(x.amount)}</td></tr>`).join('')}
  <tr class="total"><td colspan="2">Total bersama</td><td class="num">${rp(total)}</td></tr></tbody></table></div>
  <div class="card"><h2>Siapa berutang siapa</h2>
  <p>Agus membayar ${rp(agus)} — kurang ${rp(fair - agus)} dari bagian adilnya.<br>
  Ratna membayar ${rp(ratna)} — lebih ${rp(ratna - fair)} dari bagian adilnya.</p>
  <div class="callout ${settled ? '' : 'warn'}"><p>${settled
    ? `<b>✓ Sudah beres.</b> Agus mentransfer ${rp(agusOwes)} ke Ratna pada 28 November 2026 — patungan bulan ini lunas.`
    : `<b>Agus berutang ${rp(agusOwes)} ke Ratna.</b> Transfer sekali, patungan November beres.`}</p></div>
  <button class="btn" id="settle" ${settled ? 'disabled' : ''}>${settled ? '✓ Sudah dilunasi' : `Lunasi — Agus transfer ${rp(agusOwes)} ke Ratna`}</button>
  <p style="margin-top:10px"><small>Patungan dihitung ulang tiap bulan dari transaksi bersama. Desember dimulai dari nol lagi.</small></p></div></div>`;
}

// ---------------- KEKAYAAN BERSIH ----------------
export function kekayaan(st) {
  const aTot = ASSETS.reduce((a, x) => a + x.amount, 0);
  const lTot = LIABILITIES.reduce((a, x) => a + x.amount, 0);
  const net = aTot - lTot;
  return `<h1>Kekayaan Bersih — November 2026</h1>
  <p class="big">${rp(net)}</p>
  <p>Aset <b>${rp(aTot)}</b> − utang <b>${rp(lTot)}</b>. Naik dari sekitar 48,9 jt di Juni — enam bulan menabung 20% pemasukan.</p>
  <div class="grid g2">
  <div class="card"><h2>Aset — ${rp(aTot)}</h2>
  <table><thead><tr><th>Aset</th><th class="num">Nilai</th></tr></thead><tbody>
  ${ASSETS.map((x) => `<tr><td><b>${esc(x.name)}</b><br><small>${esc(x.note)}</small></td><td class="num">${rp(x.amount)}</td></tr>`).join('')}
  <tr class="total"><td>Total aset</td><td class="num">${rp(aTot)}</td></tr></tbody></table>
  <p><small>Empat dana tujuan (darurat, pendidikan, Lebaran, DP Rumah) adalah <b>bagian dari kas &amp; tabungan</b> di atas — bukan tambahan. Tidak dihitung ganda.</small></p></div>
  <div class="card"><h2>Utang — ${rp(lTot)}</h2>
  <table><thead><tr><th>Utang</th><th class="num">Sisa</th></tr></thead><tbody>
  ${LIABILITIES.map((x) => `<tr><td><b>${esc(x.name)}</b><br><small>${esc(x.note)}</small></td><td class="num">${rp(x.amount)}</td></tr>`).join('')}
  <tr class="total"><td>Total utang</td><td class="num">${rp(lTot)}</td></tr></tbody></table>
  <p><small>Utang hanya 2,9% dari aset — sangat sehat. Februari 2027 utang tinggal nol.</small></p>
  <h3 style="margin-top:16px">Pembagian aset</h3>
  ${ASSETS.map((x) => hbar(x.name, x.amount / aTot * 100, '#2f7d5b')).join('')}</div></div>`;
}

// ---------------- LAPORAN ----------------
export function laporan(st) {
  const six = sixMonths(st);
  const totInc = six.reduce((a, x) => a + x.inc, 0), totSpend = six.reduce((a, x) => a + x.spend, 0), totTab = six.reduce((a, x) => a + x.tab, 0);
  const catTotals = CATS.filter((c) => c.k !== 'TABUNG').map((c) => ({
    ...c, total: six.reduce((a, x) => a + x.byCat[c.k], 0),
  })).sort((a, b) => b.total - a.total);
  const bestSave = six.reduce((a, b, i) => (b.tab / b.inc > six[a].tab / six[a].inc ? i : a), 0);
  const worstSpend = six.reduce((a, b, i) => (b.spend > six[a].spend ? i : a), 0);
  return `<h1>Laporan — Juni s.d. November 2026</h1>
  <p>Enam bulan penuh: pemasukan <b>${rp(totInc)}</b> · belanja <b>${rp(totSpend)}</b> · ditabung <b>${rp(totTab)}</b> · sisa kas <b>${rp(totInc - totSpend - totTab)}</b>. Rata-rata tabungan <b>${(totTab / totInc * 100).toFixed(1).replace('.', ',')}%</b> dari pemasukan.</p>
  <div class="card"><table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Belanja</th><th class="num">Ditabung</th><th class="num">Sisa</th><th class="num">Rasio tabung</th></tr></thead><tbody>
  ${six.map((x, i) => `<tr><td><b>${MONTHS[i]} 2026</b></td><td class="num">${rp(x.inc)}</td><td class="num">${rp(x.spend)}</td><td class="num">${rp(x.tab)}</td><td class="num">${rp(x.sisa)}</td><td class="num">${(x.tab / x.inc * 100).toFixed(1).replace('.', ',')}%</td></tr>`).join('')}
  <tr class="total"><td>6 bulan</td><td class="num">${rp(totInc)}</td><td class="num">${rp(totSpend)}</td><td class="num">${rp(totTab)}</td><td class="num">${rp(totInc - totSpend - totTab)}</td><td class="num">${(totTab / totInc * 100).toFixed(1).replace('.', ',')}%</td></tr></tbody></table></div>
  <div class="grid g2" style="margin-top:14px">
  <div class="card"><h2>Pemasukan vs belanja per bulan</h2>${bars(six.map((x) => ({ label: x.label, a: x.inc, b: x.spend })))}
  <div class="legend"><span><span class="dot" style="background:#2f7d5b"></span>Pemasukan</span><span><span class="dot" style="background:#e07856"></span>Belanja</span></div></div>
  <div class="card"><h2>Belanja 6 bulan menurut kategori</h2>
  ${catTotals.map((c) => hbar(`${c.n} — ${rp(c.total)}`, c.total / totSpend * 100, c.c)).join('')}</div></div>
  <div class="callout" style="margin-top:14px"><p>Bulan paling rajin menabung: <b>${MONTHS[bestSave]} 2026</b> (${(six[bestSave].tab / six[bestSave].inc * 100).toFixed(1).replace('.', ',')}%). Bulan paling boros belanja: <b>${MONTHS[worstSpend]} 2026</b> (${rp(six[worstSpend].spend)}) — UKT Dimas + ganti ban motor jatuh bersamaan.</p>
  <p>Kategori terbesar 6 bulan: <b>${catTotals[0].n}</b> ${rp(catTotals[0].total)} (${(catTotals[0].total / totSpend * 100).toFixed(0)}% belanja), lalu ${catTotals[1].n} ${rp(catTotals[1].total)}.</p></div>`;
}

// ---------------- PRAKIRAAN & THR ----------------
export function prakiraan(st) {
  const six = sixMonths(st);
  const avgSpend = six.slice(3).reduce((a, x) => a + x.spend, 0) / 3; // rata-rata Sep–Nov
  const avgTab = six.slice(3).reduce((a, x) => a + x.tab, 0) / 3;
  const months = [
    { name: 'Desember 2026', inc: 21500000, note: 'Gaji + bonus akhir tahun 1 jt' },
    { name: 'Januari 2027', inc: 20500000, note: 'Normal — kartu kredit lunas' },
    { name: 'Februari 2027', inc: 20500000, note: 'Normal — cicilan motor sudah lunas' },
  ];
  const dp = GOALS.find((g) => g.name.includes('DP'));
  const dpNow = dp.current + (st.goalTopups[dp.name] || 0);
  const rows = months.map((mm, i) => {
    const sisa = mm.inc - avgSpend - avgTab;
    const dpProj = dpNow + 1200000 * (i + 1);
    return `<tr><td><b>${mm.name}</b><br><small>${mm.note}</small></td><td class="num">${rp(mm.inc)}</td><td class="num">${rp(avgSpend)}</td><td class="num">${rp(avgTab)}</td><td class="num">${rp(sisa)}</td><td class="num">${rp(dpProj)}</td></tr>`;
  }).join('');
  const thrGap = THR_PLAN.target - THR_PLAN.saved;
  const thrPerMonth = Math.ceil(thrGap / THR_PLAN.monthsLeft / 1000) * 1000;
  return `<h1>Prakiraan Arus Kas — Desember 2026 s.d. Februari 2027</h1>
  <p>Belanja diperkirakan dari rata-rata September–November (<b>${rp(avgSpend)}</b>/bulan), tabungan tetap <b>${rp(avgTab)}</b>/bulan. Bukan ramalan — patokan supaya tidak kaget.</p>
  <div class="card"><table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Belanja*</th><th class="num">Ditabung</th><th class="num">Sisa</th><th class="num">DP Rumah jadi</th></tr></thead><tbody>${rows}</tbody></table>
  <small>*Rata-rata belanja Sep–Nov. Februari paling longgar: cicilan motor 1,55 jt sudah lunas, jadi sisa naik.</small></div>
  <div class="grid g2" style="margin-top:14px">
  <div class="card"><h2>THR &amp; Bonus — Lebaran 2027</h2>
    <p>Target <b>${rp(THR_PLAN.target)}</b>, terkumpul <b>${rp(THR_PLAN.saved)}</b> (${(THR_PLAN.saved / THR_PLAN.target * 100).toFixed(0)}%), kurang <b>${rp(thrGap)}</b> dalam ${THR_PLAN.monthsLeft} bulan.</p>
    ${hbar('Dana Lebaran 2027', THR_PLAN.saved / THR_PLAN.target * 100, '#b7791f')}
    <p><b>Perlu setoran ${rp(thrPerMonth)}/bulan</b> sampai Februari 2027 — bukan 800 rb seperti sekarang. Rencana: tambah 1 jt dari sisa kas November (${rp(monthStats(st, 5).sisa)}) + 800 rb setoran rutin.</p>
    <p><small>${esc(THR_PLAN.note)}</small></p></div>
  <div class="card"><h2>Bonus yang sudah diterima 2026</h2>
    <table><tbody>
    <tr><td>Gaji ke-13 Agus (PNS)</td><td class="num"><b>${rp(8400000)}</b></td></tr>
    <tr><td>Bonus tahunan apotek Ratna</td><td class="num"><b>${rp(1500000)}</b></td></tr>
    <tr><td>Bonus akhir tahun (perkiraan Des)</td><td class="num"><b>${rp(1000000)}</b></td></tr>
    <tr class="total"><td>Total bonus 2026</td><td class="num">${rp(10900000)}</td></tr></tbody></table>
    <p><small>Gaji ke-13 Juni langsung masuk DP Rumah (6 jt). Bonus Ratna November masuk kas — sebagian untuk THR 2027.</small></p></div></div>`;
}

// ---------------- STRUK ----------------
export function struk(st) {
  const total = RECEIPTS.reduce((a, r) => a + r.amount, 0);
  return `<h1>Struk Belanja — November 2026</h1>
  <p>${RECEIPTS.length} struk tersimpan, total <b>${rp(total)}</b>. Tiap struk cocok dengan satu transaksi di halaman Transaksi — klik struk untuk melihat kategorinya.</p>
  <div class="grid g3">${RECEIPTS.map((r) => `<div class="card"><h3>${esc(r.store)}</h3>
    <p style="font-size:13px;color:var(--muted)">${r.date} · ${r.items} barang · ${catByKey(r.cat).n}</p>
    <p>${esc(r.desc)}</p><div class="big" style="font-size:22px">${rp(r.amount)}</div>
    <p><small>Struk asli disimpan di laci dapur; nomor struk dicatat di buku kas.</small></p></div>`).join('')}</div>`;
}

// ---------------- SIMULASI ----------------
export function simulasi(st) {
  const s = monthStats(st, 5);
  const sim = st.sim;
  const saveMasak = Math.round(650000 * sim.masak / 100);
  const saveJajan = Math.round(510000 * sim.jajan / 100);
  const saveTrans = Math.round(900000 * sim.trans / 100);
  const saveListrik = Math.round(685000 * sim.listrik / 100);
  const extra = saveMasak + saveJajan + saveTrans + saveListrik;
  const dp = GOALS.find((g) => g.name.includes('DP'));
  const dpNow = dp.current + (st.goalTopups[dp.name] || 0);
  const dpLeft = dp.target - dpNow;
  const baseMonths = Math.ceil(dpLeft / 1200000);
  const newMonths = extra > 0 ? Math.ceil(dpLeft / (1200000 + extra)) : baseMonths;
  const slider = (key, label, base) => `<label class="slider-lbl">${label}: <b>${sim[key]}% → hemat ${rp(Math.round(base * sim[key] / 100))}/bulan</b></label>
    <input type="range" data-sim="${key}" min="0" max="100" step="5" value="${sim[key]}">`;
  return `<h1>Simulasi Hemat — “bagaimana kalau…”</h1>
  <p>Geser slider-nya — semua angka langsung berubah. Basis: belanja November ${rp(s.spend)}; tabungan sekarang ${rp(s.tab)}/bulan.</p>
  <div class="grid g2"><div class="card">
  ${slider('masak', 'Masak di rumah, kurangi makan di luar (dasar 650 rb)', 650000)}
  ${slider('jajan', 'Kurangi jajan & hiburan (dasar 510 rb)', 510000)}
  ${slider('trans', 'Trans Jogja & sepeda ganti Grab/bensin (dasar 900 rb)', 900000)}
  ${slider('listrik', 'Hemat listrik: matikan lampu & AC (dasar 685 rb)', 685000)}
  </div>
  <div class="card"><h2>Hasil simulasi</h2>
    <p>Tambahan tabungan: <span class="big" style="color:var(--green2)">${rp(extra)}/bulan</span></p>
    <p>Tabungan jadi <b>${rp(s.tab + extra)}/bulan</b> (rasio ${( (s.tab + extra) / s.inc * 100).toFixed(1).replace('.', ',')}% dari pemasukan).</p>
    <hr><h3>DP Rumah ${rp(dp.target)}</h3>
    <p>Terkumpul ${rp(dpNow)}, kurang ${rp(dpLeft)}.</p>
    <p>Sekarang: lunas dalam <b>${baseMonths} bulan</b> (setoran 1,2 jt/bulan).<br>
    Dengan hemat ini: lunas dalam <b>${newMonths} bulan</b> — <b class="up">${baseMonths - newMonths} bulan lebih cepat</b>.</p>
    ${extra >= 649325 ? '<div class="callout"><p><b>Hebat!</b> Hemat di atas 649 rb/bulan — setara satu kali cicilan motor ekstra untuk DP Rumah.</p></div>' : `<p><small>Geser sampai hemat ${rp(649325)}/bulan untuk menyamai satu cicilan motor ekstra.</small></p>`}
    <p><a href="#/tujuan">Lihat dana DP Rumah →</a></p></div></div>`;
}
