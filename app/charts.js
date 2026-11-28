// Grafik SVG gambar tangan — tanpa pustaka, tanpa jaringan.
// Semua grafik digambar dari angka yang dihitung dari data.js.

export function donut(parts, size = 190) {
  // parts: [{label, value, color}] — nilai 0 dilewati.
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r - 26;
  if (!total) return '<p><small>Belum ada pengeluaran bulan ini.</small></p>';
  let a0 = -Math.PI / 2, arcs = '';
  for (const p of parts) {
    if (p.value <= 0) continue;
    const a1 = a0 + (p.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    arcs += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} `
      + `L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" `
      + `fill="${p.color}"><title>${p.label}: ${p.value.toLocaleString('id-ID')}</title></path>`;
    a0 = a1;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" `
    + `aria-label="Donat pembagian belanja">${arcs}`
    + `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#7a6f63">Total belanja</text>`
    + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="15" font-weight="700" fill="#2b2620">`
    + `Rp ${(total / 1e6).toFixed(1)} jt</text></svg>`;
}

export function bars(rows, height = 170) {
  // rows: [{label, a, b}] — dua batang per label (a = pemasukan, b = belanja).
  const max = Math.max(...rows.map((r) => Math.max(r.a, r.b)), 1);
  const w = 560, padL = 8, padB = 22, gap = 14;
  const bw = Math.min(34, (w - padL * 2 - gap * (rows.length - 1)) / rows.length / 2 - 4);
  const step = (w - padL * 2) / rows.length;
  let out = `<svg width="100%" viewBox="0 0 ${w} ${height}" role="img" aria-label="Batang pemasukan vs belanja">`;
  rows.forEach((r, i) => {
    const x = padL + i * step;
    const ha = (r.a / max) * (height - padB - 8), hb = (r.b / max) * (height - padB - 8);
    out += `<rect x="${(x + 2).toFixed(1)}" y="${(height - padB - ha).toFixed(1)}" width="${bw}" height="${ha.toFixed(1)}" rx="3" fill="#2f7d5b"><title>${r.label} pemasukan Rp ${r.a.toLocaleString('id-ID')}</title></rect>`;
    out += `<rect x="${(x + 4 + bw).toFixed(1)}" y="${(height - padB - hb).toFixed(1)}" width="${bw}" height="${hb.toFixed(1)}" rx="3" fill="#e07856"><title>${r.label} belanja Rp ${r.b.toLocaleString('id-ID')}</title></rect>`;
    out += `<text x="${(x + step / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="12" fill="#7a6f63">${r.label}</text>`;
  });
  return out + '</svg>';
}

export function lineChart(points, height = 150) {
  // points: [{label, value}] — garis tren (dipakai untuk rasio tabungan).
  const w = 560, padL = 34, padR = 10, padT = 14, padB = 22;
  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const span = hi - lo || 1;
  const X = (i) => padL + (i * (w - padL - padR)) / (points.length - 1);
  const Y = (v) => padT + (1 - (v - lo) / span) * (height - padT - padB);
  let d = '';
  points.forEach((p, i) => { d += (i ? ' L ' : 'M ') + X(i).toFixed(1) + ' ' + Y(p.value).toFixed(1); });
  let out = `<svg width="100%" viewBox="0 0 ${w} ${height}" role="img" aria-label="Garis tren">`;
  out += `<line x1="${padL}" y1="${Y(hi)}" x2="${w - padR}" y2="${Y(hi)}" stroke="#eee2cc"/>`;
  out += `<text x="4" y="${Y(hi) + 4}" font-size="11" fill="#7a6f63">${hi.toFixed(0)}%</text>`;
  out += `<text x="4" y="${Y(lo) + 4}" font-size="11" fill="#7a6f63">${lo.toFixed(0)}%</text>`;
  out += `<path d="${d}" fill="none" stroke="#2f7d5b" stroke-width="3" stroke-linejoin="round"/>`;
  points.forEach((p, i) => {
    out += `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.value).toFixed(1)}" r="4.5" fill="#fff" stroke="#2f7d5b" stroke-width="2.5"><title>${p.label}: ${p.value.toFixed(1)}%</title></circle>`;
    out += `<text x="${X(i).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="11" fill="#7a6f63">${p.label}</text>`;
  });
  return out + '</svg>';
}

export function hbar(label, pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:13px">`
    + `<span>${label}</span><b>${p.toFixed(0)}%</b></div>`
    + `<div class="bar-track"><div class="bar-fill" style="width:${p}%;background:${color}"></div></div></div>`;
}
