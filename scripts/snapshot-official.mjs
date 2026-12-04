// Mengambil salinan teks dari situs resmi Qur'an Kemenag (quran.kemenag.go.id)
// untuk dipakai sebagai acuan verifikasi.
//
//   node scripts/snapshot-official.mjs [folder-tujuan] [surah-awal] [surah-akhir]
//
// Situs resmi tidak menyediakan API terbuka, jadi skrip ini membuka halaman
// per surah di Chrome/Edge headless dan menggulir halaman seperti pembaca biasa.
// Data ayat yang dimuat halaman (10 ayat per gulir) dicatat apa adanya.
// Satu permintaan per ±1,5 detik — sengaja pelan agar tidak membebani server.

import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { launchBrowser } from './lib/cdp.mjs';

const OUT = path.resolve(process.argv[2] ?? 'data/raw/kemenag');
const FROM = Number(process.argv[3] ?? 1);
const TO = Number(process.argv[4] ?? 114);
const SITE = 'https://quran.kemenag.go.id';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, '0');

async function readJson(p) {
  try { return JSON.parse(await readFile(p, 'utf8')); } catch { return null; }
}

await mkdir(OUT, { recursive: true });
const browser = await launchBrowser();

async function captureSurah(num, expected) {
  const page = await browser.newPage();
  await page.send('Network.enable');
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

  const verses = new Map();
  let surahList = null;
  const tracked = new Map();
  const off = page.on(async (msg) => {
    if (msg.method === 'Network.responseReceived') {
      const url = msg.params.response.url;
      if (/web-api\.qurankemenag\.net\/quran-(ayah|surah)/.test(url)) tracked.set(msg.params.requestId, url);
    } else if (msg.method === 'Network.loadingFinished' && tracked.has(msg.params.requestId)) {
      const url = tracked.get(msg.params.requestId);
      try {
        const { body } = await page.send('Network.getResponseBody', { requestId: msg.params.requestId });
        const json = JSON.parse(body);
        if (/quran-surah/.test(url)) surahList = json.data;
        else for (const v of json.data ?? []) if (v.surah_id === num) verses.set(v.ayah, v);
      } catch { /* respons tidak bisa dibaca — akan dicoba lagi lewat gulir berikutnya */ }
    }
  });

  await page.send('Page.navigate', { url: `${SITE}/quran/per-ayat/surah/${num}?from=1&to=${expected ?? 300}` });
  await sleep(6000);

  let stale = 0;
  let last = -1;
  while ((expected == null || verses.size < expected) && stale < 8) {
    await page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
    await sleep(1500);
    if (verses.size === last) stale++; else { stale = 0; last = verses.size; }
  }
  off();
  await page.close();
  return { verses: [...verses.values()].sort((a, b) => a.ayah - b.ayah), surahList };
}

// Daftar surah resmi (nama, arti, jumlah ayat) ikut termuat saat halaman pertama dibuka.
const listPath = path.join(OUT, 'quran-surah.json');
let surahList = await readJson(listPath);
const failures = [];

for (let s = FROM; s <= TO; s++) {
  const dest = path.join(OUT, `surah-${pad3(s)}.json`);
  const expected = surahList?.find((x) => x.id === s)?.num_ayah;
  const existing = await readJson(dest);
  if (existing && expected && existing.length === expected) {
    console.log(`surah ${pad3(s)}: sudah ada (${existing.length} ayat)`);
    continue;
  }
  let result;
  for (let attempt = 1; attempt <= 3; attempt++) {
    result = await captureSurah(s, expected);
    if (!surahList && result.surahList) {
      surahList = result.surahList;
      await writeFile(listPath, JSON.stringify(surahList, null, 1), 'utf8');
    }
    const want = expected ?? surahList?.find((x) => x.id === s)?.num_ayah;
    if (want && result.verses.length === want) break;
    console.log(`surah ${pad3(s)}: baru ${result.verses.length}/${want ?? '?'} ayat, mencoba lagi (${attempt})`);
    await sleep(5000);
  }
  const want = surahList?.find((x) => x.id === s)?.num_ayah;
  await writeFile(dest, JSON.stringify(result.verses, null, 1), 'utf8');
  const ok = want && result.verses.length === want;
  if (!ok) failures.push(s);
  console.log(`surah ${pad3(s)}: ${result.verses.length}/${want ?? '?'} ayat ${ok ? 'OK' : 'BELUM LENGKAP'}`);
  await sleep(1500);
}

await browser.close();
if (failures.length) {
  console.log(`Belum lengkap: ${failures.join(', ')} — jalankan ulang skrip untuk melanjutkan.`);
  process.exitCode = 1;
} else {
  console.log('Semua surah lengkap.');
}
