// charts.js — hand-drawn SVG charts, no library, no network.
// Donut per kategori dan batang pemasukan vs pengeluaran per bulan.

const PALETTE = [
  '#2f7d5b', '#e07a2f', '#3f6fb5', '#c9a227', '#7d4fa6',
  '#c0392b', '#1f9e8e', '#8d6e63', '#5d6d7e', '#b03a6b',
];

export function donut(segments, size = 220, centerMain = '', centerSub = '') {
  // segments: [{label, value, color}]
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r * 0.62;
  let a0 = -Math.PI / 2;
  const parts = segments.filter((s) => s.value > 0).map((s) => {
    const frac = s.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z`;
    a0 = a1;
    return `<path d="${d}" fill="${s.color}"><title>${s.label}: ${Math.round(frac * 1000) / 10}%</title></path>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram lingkaran pengeluaran per kategori">${parts.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="19" font-weight="800" fill="#1d2b23">${centerMain}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11" fill="#5d6d7e">${centerSub}</text></svg>`;
}

export function palette(i) { return PALETTE[i % PALETTE.length]; }

export function bars(months, width = 640, height = 260) {
  // months: [{label, income, spent}] — grouped bars, income vs spent.
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const padL = 74, padB = 30, padT = 14;
  const plotW = width - padL - 16, plotH = height - padT - padB;
  const gw = plotW / months.length, bw = Math.min(46, gw * 0.28);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const fmt = (v) => 'Rp ' + (v / 1000000).toFixed(1).replace('.', ',') + ' jt';
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = (max / 1.08 / 4) * i;
    const yy = y(v);
    g += `<line x1="${padL}" y1="${yy}" x2="${width - 16}" y2="${yy}" stroke="#e3e8e4" stroke-width="1"/>
      <text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#5d6d7e">${fmt(v)}</text>`;
  }
  months.forEach((m, i) => {
    const x0 = padL + i * gw + gw / 2;
    g += `<rect x="${(x0 - bw - 4).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${bw}" height="${(padT + plotH - y(m.income)).toFixed(1)}" rx="4" fill="#2f7d5b"><title>${m.label} pemasukan ${fmt(m.income)}</title></rect>
      <rect x="${(x0 + 4).toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${bw}" height="${(padT + plotH - y(m.spent)).toFixed(1)}" rx="4" fill="#e07a2f"><title>${m.label} pengeluaran ${fmt(m.spent)}</title></rect>
      <text x="${x0}" y="${height - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2b23">${m.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Batang pemasukan vs pengeluaran tiga bulan terakhir">${g}</svg>`;
}

export function hbars(rows, width = 640) {
  // rows: [{label, value, max}] — horizontal bars for category ranking.
  const rowH = 34, height = rows.length * rowH + 8;
  const max = Math.max(...rows.map((r) => r.max || r.value), 1);
  let g = '';
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(4, ((r.value / max) * (width - 260)).toFixed(1));
    g += `<text x="0" y="${y + 15}" font-size="12" font-weight="600" fill="#1d2b23">${r.label}</text>
      <rect x="150" y="${y}" width="${w}" height="20" rx="5" fill="${r.color}"/>
      <text x="${156 + Number(w)}" y="${y + 15}" font-size="12" fill="#33413a">${r.text}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Pengeluaran per kategori">${g}</svg>`;
}
