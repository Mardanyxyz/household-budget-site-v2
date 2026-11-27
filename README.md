# household-budget-site-v2

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**AnggaranKeluarga** — situs anggaran rumah tangga Keluarga Rahma (Surabaya, keluarga empat orang)
dengan amplop anggaran, menu & belanja mingguan, tujuan tabungan, tagihan, laporan, dan simulasi hemat.
Semua angka nyata dan dihitung dari transaksi: pemasukan November 2026 Rp 18.250.000, pengeluaran
Rp 12.472.150, sisa Rp 5.777.850, tingkat tabungan 31,7% (naik dari 25,5% pada September).

Delapan bagian, semua bisa dibuka lewat tautan dan semua kontrolnya bekerja: Dasbor, Transaksi
(tambah/hapus, cari, filter kategori, ganti bulan Sep–Nov 2026), Amplop Anggaran (10 amplop,
nominal bisa diubah), Belanja & Menu (menu 7 hari Rp 799.000/minggu + daftar belanja yang bisa
dicentang), Tujuan & Utang (4 tujuan tabungan + pelunasan cicilan motor), Tagihan (8 tagihan,
tandai lunas), Laporan (grafik SVG buatan tangan), dan Simulasi Hemat (geser penghematan,
lihat DP rumah lunas berapa bulan lebih cepat).

## Run it

```sh
cd app && python3 -m http.server 8137
# buka http://localhost:8137/
```

Atau jalankan dossier builder:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Situs ini statis, luring, tanpa framework dan tanpa permintaan jaringan.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
