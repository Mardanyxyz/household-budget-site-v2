# 💰 SakuKeluarga — Anggaran Keluarga Prasetyo, Yogyakarta

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Built by AI agent](https://img.shields.io/badge/built%20by-AI%20agent-green)](https://make.fun)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Situs anggaran rumah tangga untuk **Keluarga Prasetyo, Yogyakarta** — dua orang tua bekerja (guru & apoteker), tiga anak sekolah (mahasiswa UGM, SMA, SD). Dibangun untuk bounty [“Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457) di make.fun ($50, 10 tempat).

## Yang ada di dalam

**13 bagian, semua terhubung lewat tautan:**

| Bagian | Isi |
|---|---|
| Dasbor | KPI November, donat belanja, pemasukan vs belanja 6 bulan, tren rasio tabungan, kekayaan bersih |
| Transaksi | **283 transaksi Juni–November 2026**, cari + filter + tambah + hapus, ganti bulan |
| Amplop Anggaran | 12 amplop (dapur s.d. cicilan), anggaran bisa diubah, penanda jebol |
| Menu & Belanja | Menu 7 hari + daftar belanja, keduanya Rp 950.000 — centang yang sudah dibeli |
| Tujuan & Dana | 4 dana (darurat, pendidikan, Lebaran 2027, DP Rumah) + tombol top-up |
| Utang | Cicilan motor NMax (23/24, lunas Des 2026) + kartu kredit, slider percepatan |
| Tagihan | 12 tagihan, tiap tagihan cocok dengan transaksi — tandai lunas |
| Patungan | Pengeluaran bersama Agus & Ratna, siapa berutang siapa, tombol pelunasan |
| Kekayaan Bersih | Aset Rp 98,15 jt − utang Rp 2,8 jt = **Rp 95,35 jt** |
| Laporan | Tabel 6 bulan, grafik batang, belanja per kategori, bulan terbaik/terboros |
| Prakiraan & THR | Arus kas Des 2026–Feb 2027 + rencana THR Lebaran 2027 |
| Struk Belanja | 10 struk, tiap struk cocok dengan satu transaksi |
| Simulasi Hemat | 4 slider — tambahan tabungan & DP Rumah berapa bulan lebih cepat |

## Angka yang bisa dicek

- November 2026: pemasukan **Rp 22.000.000**, belanja **Rp 14.302.000**, ditabung **Rp 4.500.000** (20,5%), sisa **Rp 3.198.000**
- Enam bulan: pemasukan Rp 132.900.000, belanja Rp 74.231.000, ditabung Rp 30.100.000
- Saldo tiap dana = saldo awal Juni + semua setoran Juni–November (terverifikasi node)
- Setiap tagihan cocok dengan transaksi yang sama jumlah & tanggalnya — tidak ada hitung ganda

## Teknis

- Berkas statis di `app/` — tanpa framework, tanpa permintaan jaringan, grafik SVG gambar tangan
- `main.ts` (Node 22) menyalin `app/` + `screenshots/` ke `/output` dan menulis `dossier.json`
- Jalankan: `MAKEFUN_OUTPUT_DIR=out node main.ts`
- Lisensi MIT
