// Utilitas teks yang dipakai bersama oleh skrip verifikasi dan build.
// Prinsip: teks Al-Qur'an dan terjemahan TIDAK pernah diubah isinya —
// fungsi di sini hanya merapikan spasi dan memisahkan penanda catatan kaki.

/** Rapikan spasi (termasuk NBSP) tanpa mengubah karakter lain. */
export const ws = (s) => (s ?? '').replace(/[\s ]+/g, ' ').trim();

// Kepala catatan kaki di awal baris: "672) …" (baku) atau "(672 …" (salah ketik yang
// ditemukan di data resmi QS 41:42). Bentuk kedua ditandai `loose` agar dilaporkan.
const NOTE_HEAD = /(?:^|\n)[ \t]*(?:(\d+)\)|\((\d+)(?=\s))[ \t]*/g;

/**
 * Pecah string catatan kaki resmi ("4) Teks…\n5) Teks…") menjadi daftar.
 * @returns {{n:number, text:string, loose?:true}[]}
 */
export function parseNotes(str) {
  if (!str) return [];
  const heads = [];
  for (const m of str.matchAll(NOTE_HEAD)) {
    heads.push({ n: Number(m[1] ?? m[2]), at: m.index, from: m.index + m[0].length, loose: m[2] != null });
  }
  return heads.map((h, i) => ({
    n: h.n,
    text: ws(str.slice(h.from, i + 1 < heads.length ? heads[i + 1].at : str.length)),
    ...(h.loose ? { loose: true } : {}),
  }));
}

/** Teks catatan kaki yang TIDAK terbaca oleh parseNotes (harus selalu kosong). */
export function notesLeftover(str) {
  if (!str) return '';
  const first = str.search(/(?:^|\n)[ \t]*(?:\d+\)|\(\d+\s)/);
  return ws(first === -1 ? str : str.slice(0, first));
}

const MARKER = /(\d+)\)/g;

/** Nomor-nomor penanda catatan kaki ("…Tuhan1) semesta…") di dalam terjemahan. */
export const markerNumbers = (text) => [...(text ?? '').matchAll(MARKER)].map((m) => Number(m[1]));

/** Terjemahan tanpa penanda catatan kaki — untuk perbandingan dan indeks pencarian. */
export const stripMarkers = (text) => ws((text ?? '').replace(/\s?(\d+)\)/g, ''));

/**
 * Pecah terjemahan menjadi potongan teks dan penanda catatan kaki.
 * Hanya angka yang benar-benar punya catatan kaki yang dianggap penanda.
 * @returns {({t:string}|{fn:number})[]}
 */
export function tokenizeTranslation(text, noteNumbers) {
  const valid = new Set(noteNumbers);
  const out = [];
  let last = 0;
  for (const m of (text ?? '').matchAll(MARKER)) {
    const n = Number(m[1]);
    if (!valid.has(n)) continue;
    let end = m.index;
    if (text[end - 1] === ' ') end -= 1; // "Mīm. 4)" → penanda menempel ke kata sebelumnya
    out.push({ t: text.slice(last, end) });
    out.push({ fn: n });
    last = m.index + m[0].length;
  }
  out.push({ t: text.slice(last) });
  return out.filter((x) => x.fn != null || x.t.length > 0);
}

/**
 * Normalisasi untuk pencarian: huruf kecil, tanpa diakritik transliterasi
 * (ā→a, ḥ→h, ṣ→s), tanpa tanda baca. Dipakai juga di sisi browser.
 */
export function foldForSearch(s) {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[‘’ʻʼ`'"“”]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Potongan teks di sekitar perbedaan pertama–terakhir antara a dan b. */
export function diffSnippet(a, b, context = 28) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const cut = (s) => {
    const from = Math.max(0, i - context);
    const to = Math.min(s.length, s.length - j + context);
    return `${from > 0 ? '…' : ''}${s.slice(from, i)}⟦${s.slice(i, s.length - j)}⟧${s.slice(s.length - j, to)}${to < s.length ? '…' : ''}`;
  };
  return [cut(a), cut(b)];
}

export const escapeHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
