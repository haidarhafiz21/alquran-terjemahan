// Pemuat data mentah dari tiap sumber ke bentuk yang seragam:
//   Map<"surah:ayat", { ar, lt, tr, notes?, juz?, page?, theme? }>
// File unduhan hanya DIBACA sebagai data (JSON.parse / regex), tidak pernah dieksekusi.

import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { parseNotes } from './text.mjs';

const pad = (n, w) => String(n).padStart(w, '0');
const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'));
const exists = async (p) => { try { await stat(p); return true; } catch { return false; } };
export const key = (s, a) => `${s}:${a}`;

/** Situs resmi quran.kemenag.go.id (hasil scripts/snapshot-official.mjs). */
export async function loadOfficial(raw) {
  const dir = path.join(raw, 'kemenag');
  const surahs = (await readJson(path.join(dir, 'quran-surah.json'))).map((s) => ({
    n: s.id,
    name: s.latin.trim(),
    translit: s.transliteration.trim(),
    arabic: s.arabic.trim(),
    meaning: s.translation.trim(),
    place: s.location.trim(),
    verses: s.num_ayah,
    page: s.page,
  }));
  const verses = new Map();
  const missing = [];
  for (let s = 1; s <= 114; s++) {
    const p = path.join(dir, `surah-${pad(s, 3)}.json`);
    if (!(await exists(p))) { missing.push(s); continue; }
    for (const v of await readJson(p)) {
      verses.set(key(v.surah_id, v.ayah), {
        ar: v.arabic,
        lt: v.latin,
        tr: v.translation,
        notes: parseNotes(v.footnotes),
        notesRaw: v.footnotes ?? '',
        juz: v.juz,
        page: v.page,
        updatedAt: v.updated_at,
      });
    }
  }
  return { surahs, verses, missing };
}

/** equran.id API v2 (per surah). */
export async function loadEquran(raw) {
  const verses = new Map();
  const surahs = [];
  for (let s = 1; s <= 114; s++) {
    const d = (await readJson(path.join(raw, 'equran', `surat-${pad(s, 3)}.json`))).data;
    surahs.push({ n: d.nomor, name: d.namaLatin, verses: d.jumlahAyat });
    for (const a of d.ayat) verses.set(key(s, a.nomorAyat), { ar: a.teksArab, lt: a.teksLatin, tr: a.teksIndonesia });
  }
  return { surahs, verses };
}

/** api.myquran.com v2 (per juz) + daftar tema. */
export async function loadMyquran(raw) {
  const verses = new Map();
  for (let j = 1; j <= 30; j++) {
    const d = await readJson(path.join(raw, 'myquran', `juz-${pad(j, 2)}.json`));
    for (const a of d.data) {
      verses.set(key(+a.surah, +a.ayah), {
        ar: a.arab,
        lt: a.latin,
        tr: a.text,
        notes: parseNotes(a.notes),
        juz: +a.juz,
        page: +a.page,
        theme: a.theme ? +a.theme : null,
      });
    }
  }
  const themes = (await readJson(path.join(raw, 'myquran', 'tema.json'))).data.map((t) => ({ id: +t.id, name: t.name }));
  return { verses, themes };
}

/** Metadata Tanzil: jumlah ayat per surah dan awal tiap juz. Diparse dengan regex. */
export async function loadTanzil(raw) {
  const js = await readFile(path.join(raw, 'tanzil', 'quran-data.js'), 'utf8');
  const block = (name) => {
    const m = js.match(new RegExp(`QuranData\\.${name} = \\[([\\s\\S]*?)\\];`));
    if (!m) throw new Error(`Blok QuranData.${name} tidak ditemukan`);
    return m[1];
  };
  const suraAyas = [...block('Sura').matchAll(/\[\s*(\d+),\s*(\d+),/g)].map((m) => Number(m[2]));
  // Array Juz Tanzil diakhiri penanda [115, 1] (akhir mushaf) — bukan awal juz, jadi dibuang.
  const juzStarts = [...block('Juz').matchAll(/\[\s*(\d+),\s*(\d+)\s*\]/g)]
    .map((m) => [Number(m[1]), Number(m[2])])
    .filter(([s]) => s >= 1 && s <= 114);
  return { suraAyas, juzStarts };
}

/** Judul tema dari daftar isi edisi cetak (Wikisource), berurutan. */
export async function loadPrintToc(raw) {
  const p = path.join(raw, 'wikisource', 'daftar-isi-tema.json');
  if (!(await exists(p))) return null;
  const j = await readJson(p);
  const pages = j.query.pages
    .filter((pg) => pg.revisions)
    .sort((a, b) => Number(a.title.split('/').pop()) - Number(b.title.split('/').pop()));
  const text = pages.map((pg) => pg.revisions[0].slots.main.content).join('\n');
  const rows = [];
  const re = /\{\{TOC row 1-dot-1\|([^|{}]*)\|((?:[^|{}]|\[\[[^\]]*\]\])*)\|([^{}]*?)\}\}/g;
  let m;
  while ((m = re.exec(text))) {
    const [, num, title] = m;
    if (num.trim() === '' && title.trim() && !/\[\[|JUZ/.test(title)) rows.push(title.replace(/'''/g, '').trim());
  }
  return rows;
}
