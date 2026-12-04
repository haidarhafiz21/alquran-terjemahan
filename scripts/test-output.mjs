// Uji integritas hasil build: teks yang TAMPIL di HTML harus sama persis dengan
// dataset terverifikasi (data/quran.json) — untuk setiap ayat, di halaman surah
// maupun halaman juz. Menangkap kesalahan escaping, pemecahan catatan kaki, dsb.
//
//   node scripts/test-output.mjs [folder-data] [folder-dist]

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { stripMarkers, ws } from './lib/text.mjs';

const DATA = path.resolve(process.argv[2] ?? 'data');
const DIST = path.resolve(process.argv[3] ?? 'dist');
const Q = JSON.parse(await readFile(path.join(DATA, 'quran.json'), 'utf8'));

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x06DD;/g, '۝').replace(/&amp;/g, '&');
const text = (html) => ws(decode(html.replace(/<[^>]+>/g, '')));

function extract(html) {
  const out = new Map();
  const re = /<article class="ayah" id="(\d+:\d+)"[^>]*>([\s\S]*?)<\/article>/g;
  let m;
  while ((m = re.exec(html))) {
    const body = m[2];
    const ar = /<p class="ayah__ar[^"]*"[^>]*>([\s\S]*?)<span class="ayah__end"/.exec(body)?.[1] ?? '';
    const tr = /<p class="ayah__tr">([\s\S]*?)<\/p>/.exec(body)?.[1] ?? '';
    const lt = /<p class="ayah__lt"[^>]*>([\s\S]*?)<\/p>/.exec(body)?.[1] ?? '';
    const notes = [...body.matchAll(/<li id="fn-(\d+)">[\s\S]*?<span>([\s\S]*?)<\/span><\/li>/g)].map((x) => [Number(x[1]), text(x[2])]);
    const marks = [...tr.matchAll(/id="fnref-(\d+)"/g)].map((x) => Number(x[1]));
    if (out.has(m[1])) throw new Error(`Ayat ${m[1]} muncul dua kali di satu halaman`);
    out.set(m[1], {
      ar: text(ar),
      tr: text(tr.replace(/<sup class="fnref">[\s\S]*?<\/sup>/g, '')),
      lt: text(lt),
      notes,
      marks,
    });
  }
  return out;
}

const pages = { surah: new Map(), juz: new Map() };
for (let s = 1; s <= 114; s++) for (const [k, v] of extract(await readFile(path.join(DIST, 'surah', `${s}.html`), 'utf8'))) pages.surah.set(k, v);
for (let j = 1; j <= 30; j++) for (const [k, v] of extract(await readFile(path.join(DIST, 'juz', `${j}.html`), 'utf8'))) {
  if (pages.juz.has(k)) throw new Error(`Ayat ${k} muncul di dua halaman juz`);
  pages.juz.set(k, v);
}

const errors = [];
for (const v of Q.verses) {
  const k = `${v.s}:${v.a}`;
  const expect = {
    ar: ws(v.ar),
    tr: stripMarkers(v.tr),
    lt: ws(v.lt),
    notes: v.notes.map((n) => [n.n, ws(n.text)]),
  };
  for (const [kind, map] of Object.entries(pages)) {
    const got = map.get(k);
    if (!got) { errors.push(`${k}: tidak ada di halaman ${kind}`); continue; }
    for (const f of ['ar', 'tr', 'lt']) if (got[f] !== expect[f]) errors.push(`${k} (${kind}) ${f} berbeda:\n   data: ${expect[f].slice(0, 120)}\n   html: ${got[f].slice(0, 120)}`);
    if (JSON.stringify(got.notes) !== JSON.stringify(expect.notes)) errors.push(`${k} (${kind}) catatan kaki berbeda`);
    if (got.marks.join() !== expect.notes.map((n) => n[0]).join()) errors.push(`${k} (${kind}) penanda catatan kaki [${got.marks}] ≠ [${expect.notes.map((n) => n[0])}]`);
  }
}
for (const map of Object.values(pages)) if (map.size !== Q.verses.length) errors.push(`Jumlah ayat di halaman: ${map.size}, seharusnya ${Q.verses.length}`);

if (errors.length) {
  console.log(`${errors.length} ketidakcocokan:\n${errors.slice(0, 30).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Semua ${Q.verses.length} ayat cocok: teks Arab, transliterasi, terjemahan, dan ${Q.verses.reduce((n, v) => n + v.notes.length, 0)} catatan kaki — di 114 halaman surah dan 30 halaman juz.`);
}
