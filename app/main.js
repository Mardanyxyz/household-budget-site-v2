// SakuKeluarga — router hash + semua kontrol interaktif.
// State tinggal di memori sesi ini (tidak ada jaringan, tidak ada server).
import { TX, MONTHS, CATS, GOALS, BILLS, GROCERY } from './data.js';
import * as V from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

const state = {
  month: 5,
  tx: TX.map((t) => [...t]),
  billsPaid: new Set(BILLS.filter((b) => b.paid).map((b) => b.name)),
  grocery: new Set(GROCERY.filter((g) => g.done).map((g) => g.item)),
  goalTopups: {},
  settled: false,
  extraDebt: 0,
  sim: { masak: 40, jajan: 30, trans: 20, listrik: 10 },
};

const ROUTES = {
  '/': V.dashboard, '/transaksi': V.transaksi, '/amplop': V.amplop,
  '/menu': V.menu, '/tujuan': V.tujuan, '/utang': V.utang,
  '/tagihan': V.tagihan, '/bagi': V.bagi, '/kekayaan': V.kekayaan,
  '/laporan': V.laporan, '/prakiraan': V.prakiraan, '/struk': V.struk,
  '/simulasi': V.simulasi,
};

nav.innerHTML = V.NAV.map(([h, n]) => `<a href="${h}" data-nav="${h}">${n}</a>`).join('');

let query = {};
function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  const view = ROUTES[path] || V.dashboard;
  document.querySelectorAll('[data-nav]').forEach((a) =>
    a.classList.toggle('active', a.dataset.nav === '#' + path));
  app.innerHTML = view(state, query);
  document.title = `SakuKeluarga — ${V.NAV.find(([h]) => h === '#' + path)?.[1] || 'Dasbor'}`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener('click', (e) => {
  const del = e.target.closest('[data-del]');
  if (del) {
    const idx = +del.dataset.del;
    if (confirm(`Hapus transaksi "${state.tx[idx][2]}" (${V.rp(Math.abs(state.tx[idx][4]))})?`)) {
      state.tx.splice(idx, 1); render();
    }
    return;
  }
  const bud = e.target.closest('[data-budget]');
  if (bud) {
    const k = bud.dataset.budget;
    const input = document.getElementById('bud-' + k);
    const val = Math.max(0, Math.round(+input.value || 0));
    const cat = CATS.find((c) => c.k === k);
    if (cat) { cat.b = val; render(); }
    return;
  }
  const top = e.target.closest('[data-topup]');
  if (top) {
    const name = top.dataset.topup, amt = +top.dataset.amt;
    state.goalTopups[name] = (state.goalTopups[name] || 0) + amt;
    state.tx.push([5, 29, `Top-up ${name}`, 'TABUNG', -amt, 'Agus']);
    render();
    return;
  }
  const bill = e.target.closest('[data-bill]');
  if (bill) {
    const name = bill.dataset.bill;
    if (state.billsPaid.has(name)) state.billsPaid.delete(name); else state.billsPaid.add(name);
    render();
    return;
  }
  const monthBtn = e.target.closest('[data-month]');
  if (monthBtn) { state.month = +monthBtn.dataset.month; query = {}; render(); return; }
  if (e.target.id === 'q-apply') {
    query = {
      search: document.getElementById('q-search').value.trim(),
      cat: document.getElementById('q-cat').value,
      who: document.getElementById('q-who').value,
    };
    render(); return;
  }
  if (e.target.id === 'f-add') {
    const desc = document.getElementById('f-desc').value.trim();
    const amt = Math.round(+document.getElementById('f-amt').value || 0);
    const cat = document.getElementById('f-cat').value;
    const who = document.getElementById('f-who').value;
    const date = document.getElementById('f-date').value || '2026-11-29';
    const d = new Date(date + 'T00:00:00');
    if (!desc || !amt) { alert('Isi keterangan dan jumlah dulu.'); return; }
    state.tx.push([d.getMonth(), d.getDate(), desc, cat, cat === 'IN' ? amt : -amt, who]);
    state.month = d.getMonth(); query = {}; render(); return;
  }
  if (e.target.id === 'settle') { state.settled = true; render(); }
});

app.addEventListener('change', (e) => {
  if (e.target.matches('[data-groc]')) {
    const item = e.target.dataset.groc;
    if (e.target.checked) state.grocery.add(item); else state.grocery.delete(item);
    render();
  }
  if (e.target.id === 'debt-extra') { state.extraDebt = +e.target.value; render(); }
});

app.addEventListener('input', (e) => {
  if (e.target.matches('[data-sim]')) {
    state.sim[e.target.dataset.sim] = +e.target.value;
    render();
  }
});

window.addEventListener('hashchange', () => { query = {}; render(); });
render();
