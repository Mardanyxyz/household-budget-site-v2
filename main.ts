// SakuKeluarga — entry program/v1 (Node 22, pustaka standar saja).
// Situsnya adalah folder app/ di samping file ini: berkas statis yang dibuka
// browser di app/index.html (modul ES, CSS, tanpa build step), isinya di
// file-file app/ sendiri — tidak ada yang dimuat lewat jaringan.
// Program ini menyerahkan situsnya: menyalin app/ dan screenshots/ dari
// samping file ini ke /output, lalu menulis /output/dossier.json, ringkasan
// yang dibaca juri (tangkapan layar, berkas & byte saat muat pertama, dan
// sumbernya), dengan pustaka make.fun yang divendor. Biarkan
// vendor/makefun-frontend.ts apa adanya: penilai mengharuskan dossier.json
// sama persis byte demi byte dengan yang ditulis salinannya sendiri.
//
// Jalankan di luar wadah penilai dengan MAKEFUN_OUTPUT_DIR sebagai /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas penilai (reference/gate.json): hanya text_max_bytes yang membentuk
// byte; yang lain menolak entri yang memang akan ditolak penilai (lebih dari
// 4 tangkapan layar atau satu di atas 256 KiB; lebih dari 993 berkas dan
// direktori di app/ atau 16 MiB berkas app/).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
