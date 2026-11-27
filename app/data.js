// Data Keluarga Rahma — Surabaya, November 2026.
// Semua angka pengeluaran dihitung dari daftar transaksi di bawah ini
// (app.js menjumlahkan per kategori), jadi total di layar selalu cocok
// dengan rincian transaksi. Rupiah, tanpa sen.

export const FAMILY = {
  name: 'Keluarga Rahma',
  city: 'Surabaya',
  members: 'Budi (ayah) · Sari (ibu) · Raka (13) · Nara (9)',
  paydayDay: 25,
  currency: 'Rp',
};

// Anggaran bulanan per kategori (sama untuk Sep–Nov 2026).
export const BUDGETS = [
  { id: 'dapur',     name: 'Belanja Dapur & Pasar', icon: '🛒', budget: 3200000 },
  { id: 'makan',     name: 'Makan di Luar',        icon: '🍜', budget: 900000 },
  { id: 'transport', name: 'Transport & Cicilan',   icon: '🛵', budget: 2950000 },
  { id: 'listrik',   name: 'Listrik & Air',        icon: '💡', budget: 850000 },
  { id: 'sekolah',   name: 'Sekolah Anak',         icon: '🎒', budget: 2600000 },
  { id: 'kesehatan', name: 'Kesehatan & BPJS',     icon: '💊', budget: 800000 },
  { id: 'hiburan',   name: 'Hiburan & Langganan',  icon: '🎬', budget: 700000 },
  { id: 'rumah',     name: 'Rumah Tangga',         icon: '🏠', budget: 800000 },
  { id: 'pakaian',   name: 'Pakaian',              icon: '👕', budget: 500000 },
  { id: 'lain',      name: 'Lain-lain',            icon: '✂️', budget: 750000 },
];
export const BUDGET_TOTAL = BUDGETS.reduce((s, b) => s + b.budget, 0); // 14.050.000

// Transaksi: [tanggal, deskripsi, kategori, jumlah, jenis]
// jenis 'out' = pengeluaran, 'in' = pemasukan. Jumlah dalam rupiah.
// November 2026 — 38 transaksi, total keluar Rp 12.472.150.
export const MONTHS = {
  '2026-11': {
    label: 'November 2026',
    tx: [
      [1, 'Netflix', 'hiburan', 186000, 'out'],
      [1, 'Pasar Wonokromo — sayur & buah', 'dapur', 412500, 'out'],
      [1, 'Spotify Family', 'hiburan', 55000, 'out'],
      [2, 'Warung Bu Tini — makan siang', 'makan', 86000, 'out'],
      [3, 'Bensin Pertalite — Vario', 'transport', 250000, 'out'],
      [4, 'SPP Raka — SMPN 12', 'sekolah', 1450000, 'out'],
      [4, 'SPP Nara — SDN Wonokromo', 'sekolah', 1150000, 'out'],
      [5, 'Super Indo — belanja mingguan', 'dapur', 685000, 'out'],
      [6, 'Tol & parkir — kantor', 'transport', 96400, 'out'],
      [6, 'Sabun, deterjen & tisu', 'rumah', 214300, 'out'],
      [7, 'KFC — makan malam keluarga', 'makan', 214000, 'out'],
      [8, 'PLN — listrik November', 'listrik', 512000, 'out'],
      [8, 'Potong rambut Raka & Nara', 'lain', 75000, 'out'],
      [9, 'Pasar Wonokromo — lauk & bumbu', 'dapur', 398000, 'out'],
      [9, 'Gas LPG 12 kg', 'rumah', 125000, 'out'],
      [10, 'PDAM — air November', 'listrik', 281200, 'out'],
      [11, 'Bensin Pertalite — Vario', 'transport', 250000, 'out'],
      [12, 'Bakso Pakde — makan siang', 'makan', 128000, 'out'],
      [13, 'Apotek — vitamin & obat flu', 'kesehatan', 187000, 'out'],
      [14, 'Super Indo — belanja mingguan', 'dapur', 742000, 'out'],
      [14, 'Kado ulang tahun Bu RT', 'lain', 143750, 'out'],
      [15, 'Servis motor — ganti oli', 'transport', 320000, 'out'],
      [15, 'Internet IndiHome', 'lain', 350000, 'out'],
      [16, 'Bioskop — nonton bareng', 'hiburan', 213000, 'out'],
      [17, 'Perabot — rak piring', 'rumah', 248000, 'out'],
      [18, 'Pizza Hut — makan malam', 'makan', 245000, 'out'],
      [19, 'Pasar Wonokromo — sayur & buah', 'dapur', 389000, 'out'],
      [20, 'Bensin Pertalite — Vario', 'transport', 250000, 'out'],
      [20, 'Gaji Budi — PT Semen Indonesia', 'gaji', 12500000, 'in'],
      [20, 'Freelance Sari — desain katalog', 'gaji', 5750000, 'in'],
      [21, 'Dokter gigi Nara', 'kesehatan', 155000, 'out'],
      [22, 'Soto Lamongan — makan siang', 'makan', 139000, 'out'],
      [23, 'Mainan edukasi Nara', 'hiburan', 200000, 'out'],
      [24, 'Super Indo — belanja mingguan', 'dapur', 360000, 'out'],
      [25, 'Gojek — antar jemput Nara', 'transport', 102000, 'out'],
      [25, 'BPJS Kesehatan — 4 jiwa', 'kesehatan', 210000, 'out'],
      [26, 'Cuci motor & steam', 'lain', 100000, 'out'],
      [28, 'Cicilan motor NMax — ke-19 dari 24', 'transport', 1550000, 'out'],
    ],
  },
  // Oktober 2026 — total keluar Rp 12.678.400, masuk Rp 17.900.000.
  '2026-10': {
    label: 'Oktober 2026',
    tx: [
      [1, 'Netflix & Spotify', 'hiburan', 241000, 'out'],
      [4, 'SPP Raka — SMPN 12', 'sekolah', 1450000, 'out'],
      [4, 'SPP Nara — SDN Wonokromo', 'sekolah', 1150000, 'out'],
      [4, 'Pasar Wonokromo — belanja besar', 'dapur', 1612000, 'out'],
      [6, 'Bensin Pertalite — Vario', 'transport', 700000, 'out'],
      [7, 'Deterjen & sabun', 'rumah', 312400, 'out'],
      [8, 'PLN — listrik Oktober', 'listrik', 530000, 'out'],
      [9, 'Ayam Geprek — makan siang', 'makan', 520000, 'out'],
      [10, 'Potong rambut keluarga', 'lain', 141500, 'out'],
      [11, 'PDAM — air Oktober', 'listrik', 282500, 'out'],
      [13, 'Apotek — obat & vitamin', 'kesehatan', 310000, 'out'],
      [17, 'Bioskop — nonton bareng', 'hiburan', 480000, 'out'],
      [18, 'Super Indo — belanja mingguan', 'dapur', 1512000, 'out'],
      [19, 'Freelance Sari — desain katalog', 'gaji', 5400000, 'in'],
      [20, 'Gas LPG & perabot dapur', 'rumah', 300000, 'out'],
      [21, 'Servis & bensin motor', 'transport', 652000, 'out'],
      [24, 'Bakso Pakde — makan siang', 'makan', 425000, 'out'],
      [25, 'Gaji Budi — PT Semen Indonesia', 'gaji', 12500000, 'in'],
      [25, 'Cuci motor & steam', 'lain', 100000, 'out'],
      [25, 'BPJS Kesehatan — 4 jiwa', 'kesehatan', 210000, 'out'],
      [27, 'Dokter anak — Nara demam', 'kesehatan', 200000, 'out'],
      [28, 'Cicilan motor NMax — ke-18 dari 24', 'transport', 1550000, 'out'],
    ],
  },
  // September 2026 — total keluar Rp 12.964.000, masuk Rp 17.400.000.
  '2026-09': {
    label: 'September 2026',
    tx: [
      [1, 'Netflix & Spotify', 'hiburan', 241000, 'out'],
      [4, 'SPP Raka — SMPN 12', 'sekolah', 1450000, 'out'],
      [4, 'SPP Nara — SDN Wonokromo', 'sekolah', 1150000, 'out'],
      [5, 'Pasar Wonokromo — belanja besar', 'dapur', 1608000, 'out'],
      [6, 'Belanja rumah tangga', 'rumah', 405000, 'out'],
      [7, 'Bensin Pertalite — Vario', 'transport', 698000, 'out'],
      [8, 'Warung Bu Tini — makan siang', 'makan', 602000, 'out'],
      [9, 'PLN — listrik September', 'listrik', 545000, 'out'],
      [12, 'PDAM — air September', 'listrik', 300000, 'out'],
      [14, 'Apotek — obat & vitamin', 'kesehatan', 228000, 'out'],
      [15, 'Seragam baru Nara', 'pakaian', 320000, 'out'],
      [18, 'Bioskop — nonton bareng', 'hiburan', 457000, 'out'],
      [19, 'Super Indo — belanja mingguan', 'dapur', 1600000, 'out'],
      [20, 'Freelance Sari — desain katalog', 'gaji', 4900000, 'in'],
      [21, 'Gas LPG 12 kg', 'rumah', 300000, 'out'],
      [22, 'Resto — makan malam keluarga', 'makan', 500000, 'out'],
      [23, 'Servis motor — ganti ban', 'transport', 600000, 'out'],
      [25, 'Gaji Budi — PT Semen Indonesia', 'gaji', 12500000, 'in'],
      [25, 'BPJS Kesehatan — 4 jiwa', 'kesehatan', 210000, 'out'],
      [28, 'Dokter anak — kontrol Nara', 'kesehatan', 200000, 'out'],
      [28, 'Cicilan motor NMax — ke-17 dari 24', 'transport', 1550000, 'out'],
    ],
  },
};

// Tagihan rutin November 2026. Semuanya sudah tercatat sebagai transaksi
// di atas — tagihan di sini TIDAK dihitung ganda.
export const BILLS = [
  { name: 'Netflix', amount: 186000, due: 1, paid: true, cat: 'hiburan' },
  { name: 'SPP Raka — SMPN 12', amount: 1450000, due: 5, paid: true, cat: 'sekolah' },
  { name: 'SPP Nara — SDN Wonokromo', amount: 1150000, due: 5, paid: true, cat: 'sekolah' },
  { name: 'PLN — listrik', amount: 512000, due: 10, paid: true, cat: 'listrik' },
  { name: 'PDAM — air', amount: 281200, due: 12, paid: true, cat: 'listrik' },
  { name: 'Internet IndiHome', amount: 350000, due: 15, paid: true, cat: 'lain' },
  { name: 'Cicilan motor NMax', amount: 1550000, due: 28, paid: false, cat: 'transport' },
  { name: 'BPJS Kesehatan — 4 jiwa', amount: 210000, due: 30, paid: false, cat: 'kesehatan' },
];

// Tujuan tabungan. Setoran/bulan: DP rumah 2,5 jt, darurat 1,2 jt,
// liburan 600 rb, pendidikan 1 jt = Rp 5.300.000 (di bawah sisa Nov).
export const GOALS = [
  { id: 'rumah', name: 'DP Rumah Pertama', icon: '🏡', target: 150000000, saved: 86400000, monthly: 2500000, note: 'Target beli 2028 · sisa Rp 63.600.000' },
  { id: 'darurat', name: 'Dana Darurat', icon: '🛟', target: 36000000, saved: 24750000, monthly: 1200000, note: '6× pengeluaran pokok · sisa Rp 11.250.000' },
  { id: 'liburan', name: 'Liburan ke Bali', icon: '🏖️', target: 12000000, saved: 7200000, monthly: 600000, note: 'Berangkat Juni 2027 · sisa Rp 4.800.000' },
  { id: 'pendidikan', name: 'Dana Pendidikan Raka', icon: '🎓', target: 25000000, saved: 9850000, monthly: 1000000, note: 'Masuk SMA 2028 · sisa Rp 15.150.000' },
];

// Satu-satunya utang keluarga: cicilan motor. Lunas Maret 2027.
export const DEBT = {
  name: 'Cicilan Motor Yamaha NMax',
  total: 28500000, paid: 19200000, remaining: 9300000,
  instalment: 1550000, left: 6, payoff: 'Maret 2027',
  note: '6 cicilan lagi × Rp 1.550.000 · bunga 0% (promo dealer)',
};

// Menu makan seminggu + daftar belanja. Biaya menu seminggu
// Rp 799.000 → sebulan (4 minggu) Rp 3.196.000, pas dengan anggaran
// dapur Rp 3.200.000 — sisa Rp 4.000.
export const MEAL_PLAN = [
  { day: 'Senin',  menu: 'Nasi goreng kampung + telur dadar', cost: 98000 },
  { day: 'Selasa', menu: 'Soto ayam + tempe goreng',         cost: 112000 },
  { day: 'Rabu',   menu: 'Sayur lodeh + ikan lele goreng',   cost: 105000 },
  { day: 'Kamis',  menu: 'Rawon + telur asin + kerupuk',     cost: 128000 },
  { day: 'Jumat',  menu: 'Pecel lele + lalapan + sambal',    cost: 96000 },
  { day: 'Sabtu',  menu: 'Ayam bakar + sambal + lalapan',    cost: 142000 },
  { day: 'Minggu', menu: 'Sayur asem + ayam goreng + tahu',  cost: 118000 },
];
export const GROCERY = [
  { item: 'Beras 5 kg', price: 64000 },
  { item: 'Ayam 2 kg', price: 72000 },
  { item: 'Telur 1 kg', price: 28000 },
  { item: 'Sayur & buah', price: 85000 },
  { item: 'Ikan lele 1 kg', price: 32000 },
  { item: 'Tahu & tempe', price: 24000 },
  { item: 'Bumbu dapur', price: 38000 },
  { item: 'Minyak goreng 2 L', price: 76000 },
  { item: 'Susu anak 2 kotak', price: 118000 },
  { item: 'Buah-buahan', price: 65000 },
  { item: 'Daging sapi 500 g', price: 98000 },
  { item: 'Kopi & teh', price: 42000 },
  { item: 'Sabun cuci', price: 57000 },
];
// Jumlah daftar belanja = Rp 799.000 (cek di app.js saat render).
