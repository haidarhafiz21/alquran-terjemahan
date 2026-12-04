// Verifikasi silang semua sumber, lalu tulis dataset final + laporan.
//
//   node scripts/verify.mjs [folder-data-mentah] [folder-keluaran]
//
// Acuan utama: situs resmi quran.kemenag.go.id. Teks yang masuk ke situs ini
// adalah teks resmi APA ADANYA. equran.id dan api.myquran.com (keduanya mirror
// data Kemenag) dipakai untuk mendeteksi data resmi yang terpotong/rusak saat
// diambil, dan metadata Tanzil untuk memastikan struktur surah/ayat/juz.

import { writeFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { loadOfficial, loadEquran, loadMyquran, loadTanzil, loadPrintToc, key } from './lib/sources.mjs';
import { ws, stripMarkers, markerNumbers, diffSnippet, notesLeftover } from './lib/text.mjs';

const RAW = path.resolve(process.argv[2] ?? 'data/raw');
const OUT = path.resolve(process.argv[3] ?? 'data');
const ALLOW_PARTIAL = process.argv.includes('--allow-partial');

const [official, equran, myquran, tanzil, printToc] = await Promise.all([
  loadOfficial(RAW), loadEquran(RAW), loadMyquran(RAW), loadTanzil(RAW), loadPrintToc(RAW),
]);

const fmt = (n) => n.toLocaleString('id-ID');
const problems = []; // masalah yang menggagalkan verifikasi
const notes = [];    // temuan informatif

// ── 1. Struktur & kelengkapan ───────────────────────────────────────────────
const order = [];
tanzil.suraAyas.forEach((n, i) => { for (let a = 1; a <= n; a++) order.push([i + 1, a]); });
if (tanzil.suraAyas.length !== 114 || order.length !== 6236) {
  problems.push(`Metadata Tanzil tidak standar: ${tanzil.suraAyas.length} surah, ${order.length} ayat.`);
}

const countCheck = (label, getCount) => {
  const bad = [];
  for (let s = 1; s <= 114; s++) if (getCount(s) !== tanzil.suraAyas[s - 1]) bad.push(s);
  return { label, bad };
};
const perSurah = (map) => (s) => { let c = 0; for (let a = 1; map.has(key(s, a)); a++) c++; return c; };
const structure = [
  countCheck('Situs resmi Kemenag (data ayat)', perSurah(official.verses)),
  countCheck('Situs resmi Kemenag (daftar surah)', (s) => official.surahs.find((x) => x.n === s)?.verses),
  countCheck('equran.id', perSurah(equran.verses)),
  countCheck('api.myquran.com', perSurah(myquran.verses)),
];
for (const c of structure) if (c.bad.length) {
  (c.label.startsWith('Situs resmi') && ALLOW_PARTIAL ? notes : problems)
    .push(`${c.label}: jumlah ayat tidak cocok dengan Tanzil pada surah ${c.bad.join(', ')}.`);
}

// ── 2. Pembagian juz ─────────────────────────────────────────────────────────
const juzStartIdx = tanzil.juzStarts.map(([s, a]) => order.findIndex(([x, y]) => x === s && y === a));
const tanzilJuz = (idx) => { let j = 0; while (j + 1 < juzStartIdx.length && juzStartIdx[j + 1] <= idx) j++; return j + 1; };
const juzMismatch = { official: [], myquran: [] };
order.forEach(([s, a], idx) => {
  const t = tanzilJuz(idx);
  const o = official.verses.get(key(s, a))?.juz;
  const m = myquran.verses.get(key(s, a))?.juz;
  if (o != null && o !== t) juzMismatch.official.push(`${s}:${a} (resmi ${o}, Tanzil ${t})`);
  if (m != null && m !== t) juzMismatch.myquran.push(`${s}:${a} (myquran ${m}, Tanzil ${t})`);
});
// Ringkas per batas juz: awal juz versi resmi vs Tanzil.
const officialJuzStart = new Map();
order.forEach(([s, a]) => {
  const j = official.verses.get(key(s, a))?.juz;
  if (j != null && !officialJuzStart.has(j)) officialJuzStart.set(j, `${s}:${a}`);
});
const juzBoundaries = tanzil.juzStarts
  .map(([s, a], i) => ({ juz: i + 1, official: officialJuzStart.get(i + 1), tanzil: `${s}:${a}` }))
  .filter((x) => x.official && x.official !== x.tanzil);
if (juzMismatch.official.length) notes.push(`Pembagian juz resmi berbeda dari Tanzil pada ${juzMismatch.official.length} ayat: ${juzMismatch.official.slice(0, 10).join('; ')}`);

// ── 3. Perbandingan teks tiga sumber ─────────────────────────────────────────
function compare(field, prep) {
  const res = { same: 0, onlyEquranDiff: [], onlyMyquranDiff: [], mirrorsAgreeOfficialDiff: [], allDiff: [], missing: 0 };
  for (const [s, a] of order) {
    const k = key(s, a);
    const o = official.verses.get(k);
    if (!o) { res.missing++; continue; }
    const O = prep.official(o), E = prep.equran(equran.verses.get(k)), M = prep.myquran(myquran.verses.get(k));
    if (O === E && O === M) res.same++;
    else if (O === M) res.onlyEquranDiff.push({ k, O, X: E });
    else if (O === E) res.onlyMyquranDiff.push({ k, O, X: M });
    else if (E === M) res.mirrorsAgreeOfficialDiff.push({ k, O, X: E });
    else res.allDiff.push({ k, O, E, M });
  }
  res.field = field;
  return res;
}
const translation = compare('Terjemahan', {
  official: (v) => stripMarkers(v.tr), equran: (v) => ws(v?.tr), myquran: (v) => stripMarkers(v?.tr),
});
const arabic = compare('Teks Arab', {
  official: (v) => ws(v.ar), equran: (v) => ws(v?.ar), myquran: (v) => ws(v?.ar),
});
const latin = compare('Transliterasi Latin', {
  official: (v) => ws(v.lt), equran: (v) => ws(v?.lt), myquran: (v) => ws(v?.lt),
});

// ── 4. Catatan kaki ──────────────────────────────────────────────────────────
const fn = { total: 0, markerMismatch: [], numbering: [], vsMyquran: [], leftover: [], loose: [] };
let expectNext = 1;
for (const [s, a] of order) {
  const k = key(s, a);
  const o = official.verses.get(k);
  if (!o) continue;
  // Tidak boleh ada teks catatan kaki yang tidak terbaca (terbuang diam-diam).
  const rest = notesLeftover(o.notesRaw);
  if (rest) fn.leftover.push(`${k}: "${rest.slice(0, 80)}…"`);
  for (const x of o.notes) if (x.loose) fn.loose.push(`${k}: catatan ${x.n} ditulis "(${x.n} …" di data resmi (seharusnya "${x.n}) …")`);
  const nums = o.notes.map((x) => x.n);
  const marks = markerNumbers(o.tr);
  fn.total += nums.length;
  if (nums.join(',') !== marks.join(',')) fn.markerMismatch.push(`${k}: penanda [${marks}] vs catatan [${nums}]`);
  for (const n of nums) {
    if (n !== expectNext) fn.numbering.push(`${k}: nomor ${n}, seharusnya ${expectNext}`);
    expectNext = n + 1;
  }
  const m = myquran.verses.get(k);
  const a1 = o.notes.map((x) => `${x.n}) ${x.text}`).join(' | ');
  const a2 = (m?.notes ?? []).map((x) => `${x.n}) ${x.text}`).join(' | ');
  if (a1 !== a2) fn.vsMyquran.push({ k, O: a1, X: a2 });
}
if (fn.markerMismatch.length) problems.push(`Penanda catatan kaki tidak cocok dengan isinya pada ${fn.markerMismatch.length} ayat.`);
if (fn.numbering.length) problems.push(`Penomoran catatan kaki tidak berurutan pada ${fn.numbering.length} tempat.`);
if (fn.leftover.length) problems.push(`Ada teks catatan kaki yang tidak terbaca pada ${fn.leftover.length} ayat: ${fn.leftover.join('; ')}`);
for (const x of fn.loose) notes.push(`Format nomor catatan kaki tidak baku — ${x}. Nomor dibaca apa adanya; isi catatan tidak diubah.`);

// ── 5. Judul tema ────────────────────────────────────────────────────────────
// myquran memberi tiap ayat ID *nama* tema. Satu kelompok tema = rangkaian ayat
// berurutan dengan ID yang sama di dalam satu surah. Nama yang sama boleh
// muncul lagi di tempat lain (mis. "Kisah Nabi Nuh" di dua surah).
const themeName = new Map(myquran.themes.map((t) => [t.id, ws(t.name)]));
const themes = [];
const themeIssues = [];
{
  let current = null;
  order.forEach(([s, a]) => {
    const id = myquran.verses.get(key(s, a))?.theme ?? null;
    if (current && id === current.nameId && s === current.s) { current.to = a; return; }
    if (id == null) { current = null; return; }
    if (!themeName.has(id)) themeIssues.push(`Tema #${id} di ${s}:${a} tidak ada di daftar nama.`);
    current = { g: themes.length + 1, nameId: id, name: themeName.get(id) ?? '', s, from: a, to: a };
    themes.push(current);
  });
}
const usedNameIds = new Set(themes.map((t) => t.nameId));
const unusedThemes = myquran.themes.filter((t) => !usedNameIds.has(t.id)).map((t) => t.id);
const reusedNames = themes.length - usedNameIds.size;
if (themeIssues.length) problems.push(...themeIssues);

let tocResult = null;
if (printToc) {
  const norm = (s) => ws(s).normalize('NFC').replace(/[’‘ʻ`]/g, "'").toLowerCase();
  const A = printToc.map(norm), B = themes.map((t) => norm(t.name));
  const dp = Array.from({ length: A.length + 1 }, () => new Int32Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) {
    dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  tocResult = { print: A.length, digital: B.length, identical: dp[0][0] };
}

// ── 5b. Koreksi tipografi (tanda baca/spasi saja — tidak ada kata yang diubah) ──
const KOREKSI = JSON.parse(await readFile(path.join(OUT, 'koreksi-tipografi.json'), 'utf8'));
const lettersOnly = (s) => (s ?? '').normalize('NFC').replace(/[^\p{L}]/gu, '');
const fixedTr = new Map();
const appliedTr = [];

// (1) Kata yang menempel karena spasi hilang di teks resmi ("beriman,sedangkan",
// "wajibmemerdekakan", "yangmenyimpan"), sementara salinan Kemenag yang lebih lama
// (myquran) menulisnya terpisah. Per kata: sebuah kata resmi dipecah HANYA bila sama
// persis dengan gabungan beberapa kata berurutan di salinan pembanding. Spasi hanya
// disisipkan, tidak pernah dihapus. Dua pengaman agar keputusan ejaan resmi tetap utuh:
//   - pola "ber…lah" (mis. "berbuatbaiklah") adalah ejaan yang dipakai Kemenag sendiri;
//   - kata yang muncul lebih dari sekali di teks resmi dianggap ejaan yang mapan.
const officialWordCount = new Map();
for (const o of official.verses.values()) {
  for (const t of [o.tr, ...o.notes.map((n) => n.text)].join(' ').split(/\s+/)) {
    const w = lettersOnly(t).toLowerCase();
    if (w) officialWordCount.set(w, (officialWordCount.get(w) ?? 0) + 1);
  }
}
function restoreSpaces(off, ref) {
  if (!off || !ref) return null;
  const refTokens = ref.split(/\s+/).filter(Boolean);
  const refSet = new Set(refTokens);
  const parts = off.split(/(\s+)/);
  let changed = false;
  for (let i = 0; i < parts.length; i += 2) {
    const t = parts[i];
    if (!t || refSet.has(t)) continue;
    const letters = lettersOnly(t).toLowerCase();
    if (/^ber\p{L}+lah$/u.test(letters)) continue;
    const junctionHasPunct = /[^\p{L}]/u.test(t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''));
    if (!junctionHasPunct && (officialWordCount.get(letters) ?? 0) > 1) continue;
    for (let a = 0; a < refTokens.length; a++) {
      if (!t.startsWith(refTokens[a])) continue;
      let acc = refTokens[a];
      let b = a;
      while (acc.length < t.length && b + 1 < refTokens.length && t.startsWith(acc + refTokens[b + 1])) acc += refTokens[++b];
      if (acc === t && b > a) { parts[i] = refTokens.slice(a, b + 1).join(' '); changed = true; break; }
    }
  }
  return changed ? parts.join('') : null;
}
const spaceFixes = [];
const fixedNotes = new Map();
for (const [s, a] of order) {
  const k = key(s, a);
  const o = official.verses.get(k);
  const m = myquran.verses.get(k);
  if (!o || !m) continue;
  const tr = restoreSpaces(o.tr, m.tr);
  if (tr && stripMarkers(tr) !== stripMarkers(o.tr)) {
    if (lettersOnly(tr) !== lettersOnly(o.tr)) problems.push(`Pemulihan spasi ${k} mengubah huruf — tidak diizinkan.`);
    fixedTr.set(k, tr);
    const [before, after] = diffSnippet(stripMarkers(o.tr), stripMarkers(tr));
    spaceFixes.push({ k, field: 'terjemahan', before, after });
  }
  const refNotes = new Map(m.notes.map((x) => [x.n, x.text]));
  const notesOut = o.notes.map((x) => {
    const fixed = restoreSpaces(x.text, refNotes.get(x.n));
    if (!fixed || ws(fixed) === ws(x.text)) return x;
    if (lettersOnly(fixed) !== lettersOnly(x.text)) problems.push(`Pemulihan spasi catatan ${x.n} mengubah huruf — tidak diizinkan.`);
    const [before, after] = diffSnippet(x.text, fixed);
    spaceFixes.push({ k, field: `catatan ${x.n}`, before, after });
    return { ...x, text: fixed };
  });
  if (notesOut.some((x, i) => x !== o.notes[i])) fixedNotes.set(k, notesOut);
}

// (2) Koreksi eksplisit yang ditinjau manual (data/koreksi-tipografi.json).
//     Entri dengan "catatan": N berlaku untuk isi catatan kaki N pada ayat itu.
for (const c of KOREKSI.terjemahan) {
  const o = official.verses.get(c.ayat);
  if (!o) { problems.push(`Koreksi ${c.ayat}: ayat tidak ada di data resmi.`); continue; }
  if (c.catatan != null) {
    const list = fixedNotes.get(c.ayat) ?? o.notes;
    const idx = list.findIndex((x) => x.n === c.catatan);
    const base = idx === -1 ? '' : list[idx].text;
    const count = base.split(c.sebelum).length - 1;
    const next = base.replace(c.sebelum, c.sesudah);
    if (count !== 1) problems.push(`Koreksi ${c.ayat} catatan ${c.catatan}: teks “${c.sebelum}” ditemukan ${count}× (harus tepat 1×).`);
    else if (lettersOnly(next) !== lettersOnly(base)) problems.push(`Koreksi ${c.ayat} catatan ${c.catatan} mengubah huruf — tidak diizinkan.`);
    else {
      fixedNotes.set(c.ayat, list.map((x, i) => (i === idx ? { ...x, text: next } : x)));
      appliedTr.push(c);
    }
    continue;
  }
  const base = fixedTr.get(c.ayat) ?? o.tr;
  const count = base.split(c.sebelum).length - 1;
  if (count !== 1) {
    problems.push(`Koreksi ${c.ayat}: teks “${c.sebelum}” ditemukan ${count}× di data resmi (harus tepat 1×). Mungkin sudah diperbaiki Kemenag — tinjau ulang data/koreksi-tipografi.json.`);
    continue;
  }
  if (c.bukti.includes('myquran') && !stripMarkers(myquran.verses.get(c.ayat)?.tr).includes(stripMarkers(c.sesudah))) {
    problems.push(`Koreksi ${c.ayat}: bentuk “${c.sesudah}” tidak ditemukan di api.myquran.com, padahal dijadikan bukti.`);
    continue;
  }
  const next = base.replace(c.sebelum, c.sesudah);
  if (lettersOnly(next) !== lettersOnly(base)) {
    problems.push(`Koreksi ${c.ayat} mengubah huruf/kata — tidak diizinkan.`);
    continue;
  }
  fixedTr.set(c.ayat, next);
  appliedTr.push(c);
}

// Transliterasi: karakter rusak & spasi di sekitar tanda hubung. Aturan mekanis, huruf tetap.
function normalizeLatin(s) {
  return s
    .replace(/\u0091/g, '‘').replace(/\u0092/g, '’').replace(/‘‘/g, '‘')
    .replace(/­/g, '')
    .replace(/([\p{L})])- (?=\p{L})/gu, '$1-')
    .replace(/(\p{L}) -(?=\p{L})/gu, '$1-')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
const latinFixes = [];
for (const [s, a] of order) {
  const o = official.verses.get(key(s, a));
  if (!o) continue;
  const fixed = normalizeLatin(o.lt);
  if (fixed !== ws(o.lt)) {
    const lettersSame = lettersOnly(fixed.replace(/‘/g, '')) === lettersOnly(o.lt);
    if (!lettersSame) problems.push(`Normalisasi Latin ${s}:${a} mengubah huruf — tidak diizinkan.`);
    latinFixes.push({ k: key(s, a), before: ws(o.lt), after: fixed });
  }
}

// Pindai sisa anomali tipografi pada terjemahan final; yang belum tercatat dilaporkan.
const knownReview = new Set(KOREKSI.perluDitinjau.map((x) => x.ayat));
const typoScan = [];
for (const [s, a] of order) {
  const k = key(s, a);
  const o = official.verses.get(k);
  if (!o) continue;
  const t = stripMarkers(fixedTr.get(k) ?? o.tr);
  const issues = [];
  if ((t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length) issues.push('kurung tidak seimbang');
  if (/^\d+\.\s/.test(t)) issues.push('diawali nomor');
  if (/\S- \S/.test(t)) issues.push('tanda hubung berspasi');
  const noteText = (fixedNotes.get(k) ?? o.notes).map((n) => n.text).join(' ');
  if (/[\u0080-\u009F�]/.test(t + noteText)) issues.push('karakter rusak');
  // Spasi hilang setelah koma/titik dua/titik koma, atau setelah titik di akhir kalimat.
  if (/\p{Ll}[,;:!?]\p{L}|\p{Ll}{3,}\.\p{Lu}\p{Ll}/u.test(t)) issues.push('spasi hilang setelah tanda baca (terjemahan)');
  if (/\p{Ll}[,;:!?]\p{L}|\p{Ll}{3,}\.\p{Lu}\p{Ll}/u.test(noteText)) issues.push('spasi hilang setelah tanda baca (catatan kaki)');
  if (issues.length) typoScan.push({ k, issues, known: knownReview.has(k) });
}
for (const x of typoScan.filter((x) => !x.known)) notes.push(`Perlu ditinjau: ${x.k} — ${x.issues.join(', ')} (belum tercatat di data/koreksi-tipografi.json).`);

// ── 6. Tulis dataset final (teks resmi + koreksi tipografi terdokumentasi) ─────
const officialComplete = official.missing.length === 0 && structure.slice(0, 2).every((c) => c.bad.length === 0);
if (!officialComplete && !ALLOW_PARTIAL) {
  problems.push(`Snapshot situs resmi belum lengkap (surah hilang: ${official.missing.join(', ') || '-'}). Jalankan scripts/snapshot-official.mjs.`);
}

await mkdir(OUT, { recursive: true });
const themeOf = new Map();
for (const t of themes) for (let a = t.from; a <= t.to; a++) themeOf.set(key(t.s, a), t.g);

if (officialComplete) {
  const verses = order.map(([s, a]) => {
    const o = official.verses.get(key(s, a));
    return {
      s, a, juz: o.juz, page: o.page, ar: o.ar.trim(), lt: normalizeLatin(o.lt), tr: (fixedTr.get(key(s, a)) ?? o.tr).trim(),
      notes: (fixedNotes.get(key(s, a)) ?? o.notes).map(({ n, text }) => ({ n, text })),
      theme: themeOf.get(key(s, a)) ?? null,
    };
  });
  const juz = [];
  for (const v of verses) {
    const j = juz[v.juz - 1] ?? (juz[v.juz - 1] = { n: v.juz, start: [v.s, v.a], end: null, count: 0 });
    j.end = [v.s, v.a];
    j.count++;
  }
  const dataset = {
    generatedAt: new Date().toISOString(),
    sources: {
      text: 'Al-Qur\'an dan Terjemahannya, Kementerian Agama RI, Edisi Penyempurnaan 2019 — quran.kemenag.go.id',
      themes: 'Judul tema terjemahan Kemenag 2019 — api.myquran.com, dicocokkan dengan daftar isi edisi cetak (Wikisource)',
      crossCheck: ['equran.id', 'api.myquran.com', 'tanzil.net (struktur)'],
    },
    surahs: official.surahs,
    juz,
    themes: themes.map(({ g, name, s, from, to }) => ({ g, name, s, from, to })),
    verses,
  };
  await writeFile(path.join(OUT, 'quran.json'), JSON.stringify(dataset), 'utf8');
}

// ── 7. Laporan ───────────────────────────────────────────────────────────────
const md = [];
const row = (...c) => md.push(`| ${c.join(' | ')} |`);
const esc = (s) => String(s).replace(/\|/g, '\\|');
md.push('# Laporan Verifikasi Data', '');
md.push(`Dibuat otomatis oleh \`scripts/verify.mjs\` pada ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB.`, '');
md.push('**Acuan utama:** situs resmi [quran.kemenag.go.id](https://quran.kemenag.go.id) — *Al-Qur\'an dan Terjemahannya*, Kementerian Agama RI, Edisi Penyempurnaan 2019. ',
  'Teks Arab, transliterasi, terjemahan, dan catatan kaki di situs ini diambil **apa adanya** dari acuan tersebut. ',
  'Dua mirror independen ([equran.id](https://equran.id) dan [api.myquran.com](https://api.myquran.com)) dipakai sebagai pembanding untuk menemukan data yang rusak atau terpotong, dan metadata [Tanzil](https://tanzil.net) untuk memastikan struktur surah, ayat, dan juz.', '');
md.push(`**Status:** ${problems.length ? `❌ ${problems.length} masalah perlu ditangani` : '✅ Lulus — tidak ada masalah yang menghalangi'}`, '');
if (problems.length) { md.push('## Masalah', ''); for (const p of problems) md.push(`- ${p}`); md.push(''); }

md.push('## Ringkasan', '');
row('Pemeriksaan', 'Hasil'); row('---', '---');
row('Ayat dari situs resmi', `${fmt(official.verses.size)} dari ${fmt(order.length)} ayat, ${114 - official.missing.length} dari 114 surah`);
for (const c of structure) row(`Jumlah ayat per surah — ${c.label}`, c.bad.length ? `berbeda di surah ${c.bad.join(', ')}` : '114/114 surah cocok dengan Tanzil');
row('Pembagian juz (resmi vs Tanzil)', juzMismatch.official.length ? `${fmt(juzMismatch.official.length)} ayat berbeda` : 'semua ayat cocok');
for (const r of [translation, arabic, latin]) {
  const diff = r.onlyEquranDiff.length + r.onlyMyquranDiff.length + r.mirrorsAgreeOfficialDiff.length + r.allDiff.length;
  row(`${r.field}: sama persis di ketiga sumber`, `${fmt(r.same)} ayat`);
  row(`${r.field}: ada perbedaan`, `${fmt(diff)} ayat — resmi=myquran (equran beda): ${r.onlyEquranDiff.length}; resmi=equran (myquran beda): ${r.onlyMyquranDiff.length}; kedua mirror sama tapi resmi beda: ${r.mirrorsAgreeOfficialDiff.length}; ketiganya beda: ${r.allDiff.length}`);
}
row('Catatan kaki (resmi)', `${fmt(fn.total)} catatan; penanda↔isi tidak cocok: ${fn.markerMismatch.length}; penomoran tidak berurutan: ${fn.numbering.length}; teks tak terbaca: ${fn.leftover.length}; format nomor tidak baku: ${fn.loose.length}`);
row('Catatan kaki resmi vs myquran', `${fmt(fn.vsMyquran.length)} ayat berbeda`);
row('Judul tema (Kemenag 2019, via myquran)', `${fmt(themes.length)} kelompok ayat, ${fmt(usedNameIds.size)} judul unik (${reusedNames} judul dipakai di lebih dari satu tempat); ${themeIssues.length} masalah struktur; judul tak terpakai: ${unusedThemes.length}`);
if (tocResult) row('Judul tema vs daftar isi edisi cetak', `${fmt(tocResult.identical)} dari ${fmt(tocResult.digital)} judul identik (edisi cetak memuat ${fmt(tocResult.print)} judul; sisanya beda redaksi/ejaan revisi digital)`);
md.push('');
if (notes.length) { md.push('## Catatan', ''); for (const n of notes) md.push(`- ${n}`); md.push(''); }

md.push('## Koreksi tipografi', '',
  'Teks resmi dipakai apa adanya, kecuali koreksi tanda baca/spasi berikut (daftar di `data/koreksi-tipografi.json`). Skrip memastikan setiap koreksi tidak mengubah satu huruf pun.', '');
row('Ayat', 'Sebelum', 'Sesudah', 'Alasan', 'Bukti'); row('---', '---', '---', '---', '---');
for (const c of appliedTr) row(c.ayat, esc(c.sebelum), esc(c.sesudah), esc(c.alasan), esc(c.bukti.join(', ')));
md.push('', `Spasi yang hilang di teks resmi dan ada di salinan api.myquran.com dipulihkan di ${spaceFixes.length} tempat (hanya penyisipan spasi):`, '');
row('Ayat', 'Bagian', 'Teks resmi', 'Ditampilkan'); row('---', '---', '---', '---');
for (const x of spaceFixes) row(x.k, x.field, esc(x.before), esc(x.after));
md.push('', `Transliterasi Latin: ${latinFixes.length} ayat dirapikan secara mekanis (karakter ‘ yang rusak, tanda pemenggal tersembunyi, spasi di sekitar tanda hubung, spasi ganda).`, '');
md.push('### Dibiarkan apa adanya (perlu ditinjau dengan edisi cetak)', '');
for (const x of KOREKSI.perluDitinjau) md.push(`- **${x.ayat}** — ${x.catatan}`);
md.push('');

md.push('## Cara membaca rincian', '',
  'Bagian yang berbeda ditandai dengan ⟦…⟧. Kolom "Resmi" adalah teks situs resmi sebelum koreksi tipografi. Perbedaan yang umum: cara penulisan (mis. *Maha Kuasa* / *Mahakuasa*), sisa pemenggalan kata dari PDF (*Tu-hannya*), kata yang hilang, serta perbaikan transliterasi yang sudah ada di situs resmi tetapi belum di mirror.', '');

function section(title, list, cols) {
  md.push(`### ${title} (${list.length})`, '');
  if (!list.length) { md.push('_Tidak ada._', ''); return; }
  row('Ayat', ...cols); row('---', ...cols.map(() => '---'));
  for (const d of list) {
    if (d.E !== undefined) {
      const [o, e] = diffSnippet(d.O, d.E); const [, m] = diffSnippet(d.O, d.M);
      row(d.k, esc(o), esc(e), esc(m));
    } else {
      const [o, x] = diffSnippet(d.O, d.X);
      row(d.k, esc(o), esc(x));
    }
  }
  md.push('');
}
for (const r of [translation, arabic, latin]) {
  md.push(`## ${r.field}`, '');
  section('Kedua mirror sama, situs resmi berbeda', r.mirrorsAgreeOfficialDiff, ['Resmi (dipakai)', 'equran = myquran']);
  section('Ketiga sumber berbeda', r.allDiff, ['Resmi (dipakai)', 'equran', 'myquran']);
  section('equran berbeda dari resmi', r.onlyEquranDiff, ['Resmi (dipakai)', 'equran']);
  section('myquran berbeda dari resmi', r.onlyMyquranDiff, ['Resmi (dipakai)', 'myquran']);
}
md.push('## Catatan kaki: resmi vs myquran', '');
section('Berbeda', fn.vsMyquran, ['Resmi (dipakai)', 'myquran']);
if (fn.markerMismatch.length || fn.numbering.length) {
  md.push('### Anomali penanda/penomoran', '');
  for (const x of [...fn.markerMismatch, ...fn.numbering]) md.push(`- ${x}`);
  md.push('');
}

await writeFile(path.join(OUT, 'laporan-verifikasi.md'), md.join('\n'), 'utf8');

// Ringkasan terstruktur untuk halaman "Sumber & Metode" di situs.
const snip = (list) => list.map((d) => (d.E !== undefined
  ? { k: d.k, official: diffSnippet(d.O, d.E)[0], equran: diffSnippet(d.O, d.E)[1], myquran: diffSnippet(d.O, d.M)[1] }
  : { k: d.k, official: diffSnippet(d.O, d.X)[0], other: diffSnippet(d.O, d.X)[1] }));
const summary = {
  generatedAt: new Date().toISOString(),
  passed: problems.length === 0,
  problems,
  notes,
  counts: {
    verses: official.verses.size,
    surahs: 114 - official.missing.length,
    footnotes: fn.total,
    themeGroups: themes.length,
    themeNames: usedNameIds.size,
  },
  structure: structure.map((c) => ({ label: c.label, bad: c.bad })),
  juzDifferences: juzMismatch.official,
  juzBoundaries,
  compare: [translation, arabic, latin].map((r) => ({
    field: r.field,
    same: r.same,
    mirrorsAgreeOfficialDiff: snip(r.mirrorsAgreeOfficialDiff),
    allDiff: snip(r.allDiff),
    onlyEquranDiff: snip(r.onlyEquranDiff),
    onlyMyquranDiff: snip(r.onlyMyquranDiff),
  })),
  footnotes: {
    total: fn.total, markerMismatch: fn.markerMismatch.length, numbering: fn.numbering.length,
    leftover: fn.leftover.length, loose: fn.loose, vsMyquran: fn.vsMyquran.length,
  },
  toc: tocResult,
  corrections: {
    translation: appliedTr,
    spaces: spaceFixes,
    latin: latinFixes,
    review: KOREKSI.perluDitinjau,
    unrecorded: typoScan.filter((x) => !x.known),
  },
};
await writeFile(path.join(OUT, 'verifikasi.json'), JSON.stringify(summary, null, 1), 'utf8');

console.log(`Ayat resmi: ${official.verses.size}/${order.length}  (surah belum diambil: ${official.missing.length})`);
for (const r of [translation, arabic, latin]) {
  console.log(`${r.field.padEnd(20)} sama: ${r.same}  equran≠: ${r.onlyEquranDiff.length}  myquran≠: ${r.onlyMyquranDiff.length}  resmi≠(mirror sama): ${r.mirrorsAgreeOfficialDiff.length}  semua≠: ${r.allDiff.length}`);
}
console.log(`Catatan kaki: ${fn.total}  penanda≠: ${fn.markerMismatch.length}  nomor≠: ${fn.numbering.length}  vs myquran≠: ${fn.vsMyquran.length}`);
console.log(`Tema: ${themes.length} kelompok (${usedNameIds.size} judul unik), masalah: ${themeIssues.length}, tidak terpakai: ${unusedThemes.length}${tocResult ? `, identik dgn cetak: ${tocResult.identical}/${tocResult.digital}` : ''}`);
console.log(`Juz resmi≠Tanzil: ${juzMismatch.official.length}  myquran≠Tanzil: ${juzMismatch.myquran.length}`);
console.log(`Koreksi tipografi: terjemahan ${appliedTr.length}/${KOREKSI.terjemahan.length}, spasi ${spaceFixes.length} tempat, Latin ${latinFixes.length} ayat; perlu ditinjau: ${KOREKSI.perluDitinjau.length} tercatat, ${typoScan.filter((x) => !x.known).length} baru`);
console.log(problems.length ? `\n${problems.length} MASALAH:\n- ${problems.join('\n- ')}` : '\nLULUS.');
if (problems.length) process.exitCode = 1;
