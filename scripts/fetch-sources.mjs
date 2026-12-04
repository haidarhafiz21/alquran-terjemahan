// Mengunduh salinan mentah data dari sumber-sumber yang dipakai situs ini.
//
//   node scripts/fetch-sources.mjs [folder-tujuan]   (default: data/raw)
//
// Sumber:
//   1. equran.id API v2     — teks Arab, Latin, dan terjemahan Kemenag 2019 per surah
//   2. api.myquran.com v2   — teks yang sama per juz + catatan kaki + judul tema Kemenag
//   3. tanzil.net           — metadata struktur mushaf (jumlah ayat, batas juz) untuk cek silang
//   4. id.wikisource.org    — daftar isi tema dari pindaian edisi cetak Kemenag 2019
//
// Teks acuan utama (situs resmi quran.kemenag.go.id) diambil terpisah lewat
// scripts/snapshot-official.mjs karena situs itu harus dibuka dengan browser.
//
// Semua permintaan dijalankan berurutan dengan jeda agar tidak membebani server.

import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve(process.argv[2] ?? 'data/raw');
const DELAY_MS = 350;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function exists(p) {
  try { await stat(p); return true; } catch { return false; }
}

async function download(url, dest, { json = true } = {}) {
  if (await exists(dest)) return 'cached';
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'quran-terjemah-static-builder/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.text();
      if (json) JSON.parse(body); // pastikan respons utuh, bukan halaman error
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, body, 'utf8');
      await sleep(DELAY_MS);
      return 'ok';
    } catch (err) {
      lastErr = err;
      await sleep(1000 * attempt);
    }
  }
  throw new Error(`Gagal mengunduh ${url}: ${lastErr?.message}`);
}

const pad = (n, w) => String(n).padStart(w, '0');

const jobs = [];
for (let s = 1; s <= 114; s++) {
  jobs.push([`https://equran.id/api/v2/surat/${s}`, path.join(OUT, 'equran', `surat-${pad(s, 3)}.json`)]);
}
for (let j = 1; j <= 30; j++) {
  jobs.push([`https://api.myquran.com/v2/quran/ayat/juz/${j}`, path.join(OUT, 'myquran', `juz-${pad(j, 2)}.json`)]);
}
jobs.push(['https://api.myquran.com/v2/quran/tema/semua', path.join(OUT, 'myquran', 'tema.json')]);
jobs.push(['https://api.myquran.com/v2/quran/surat/semua', path.join(OUT, 'myquran', 'surat.json')]);
jobs.push(['https://tanzil.net/res/text/metadata/quran-data.js', path.join(OUT, 'tanzil', 'quran-data.js'), { json: false }]);

// 4. Wikisource — daftar isi tema dari pindaian buku cetak "Al-Qur'an dan Terjemahannya"
//    Edisi Penyempurnaan 2019 (hlm. 925–950), untuk mencocokkan judul-judul tema.
const tocTitles = [];
for (let p = 925; p <= 950; p++) tocTitles.push(`Halaman:Al-Qur'an dan Terjemahannya.djvu/${p}`);
const wsParams = new URLSearchParams({
  action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main',
  titles: tocTitles.join('|'), format: 'json', formatversion: '2',
});
jobs.push([`https://id.wikisource.org/w/api.php?${wsParams}`, path.join(OUT, 'wikisource', 'daftar-isi-tema.json')]);

let done = 0;
for (const [url, dest, opts] of jobs) {
  const status = await download(url, dest, opts);
  done++;
  process.stdout.write(`\r[${pad(done, 3)}/${jobs.length}] ${status.padEnd(6)} ${path.relative(OUT, dest).padEnd(40)}`);
}
process.stdout.write(`\nSelesai. Data mentah tersimpan di ${OUT}\n`);
