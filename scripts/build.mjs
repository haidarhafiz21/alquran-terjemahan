// Membangun situs statis dari dataset yang sudah diverifikasi.
//
//   node scripts/build.mjs [folder-data] [folder-keluaran]
//   SITE_URL=https://domain-anda.id node scripts/build.mjs   (opsional: canonical + sitemap)
//
// Masukan : data/quran.json, data/verifikasi.json (hasil scripts/verify.mjs), src/assets
// Keluaran: dist/ — HTML statis yang bisa diunggah ke hosting mana pun.

import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { escapeHtml as e, tokenizeTranslation, stripMarkers } from './lib/text.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.resolve(process.argv[2] ?? path.join(ROOT_DIR, 'data'));
const OUT = path.resolve(process.argv[3] ?? path.join(ROOT_DIR, 'dist'));
const SRC = path.join(ROOT_DIR, 'src');
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');
const SITE_NAME = 'Al-Qur’an Terjemahan';

const Q = JSON.parse(await readFile(path.join(DATA, 'quran.json'), 'utf8'));
const VER = JSON.parse(await readFile(path.join(DATA, 'verifikasi.json'), 'utf8'));
if (!VER.passed) {
  console.error('Verifikasi belum lulus — jalankan dan periksa scripts/verify.mjs dulu.');
  process.exit(1);
}

// ── Data bantu ───────────────────────────────────────────────────────────────
const surahs = Q.surahs;
const S = (n) => surahs[n - 1];
const bySurah = new Map();
const byJuz = new Map();
for (const v of Q.verses) {
  if (!bySurah.has(v.s)) bySurah.set(v.s, []);
  if (!byJuz.has(v.juz)) byJuz.set(v.juz, []);
  bySurah.get(v.s).push(v);
  byJuz.get(v.juz).push(v);
}
const themeByG = new Map(Q.themes.map((t) => [t.g, t]));
const themesBySurah = new Map();
for (const t of Q.themes) {
  if (!themesBySurah.has(t.s)) themesBySurah.set(t.s, []);
  themesBySurah.get(t.s).push(t);
}
const verseAt = new Map(Q.verses.map((v) => [`${v.s}:${v.a}`, v]));
const juzOfVerse = (s, a) => verseAt.get(`${s}:${a}`).juz;

const fmt = (n) => Number(n).toLocaleString('id-ID');
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arDigits = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const ref = (s, a1, a2) => (a2 && a2 !== a1 ? `${s}:${a1}–${a2}` : `${s}:${a1}`);
const juzMeta = (j) => Q.juz[j - 1];
const juzLabel = (j) => {
  const { start, end } = juzMeta(j);
  if (start[0] === end[0]) return `${S(start[0]).name} ${start[1]}–${end[1]}`;
  return `${S(start[0]).name} ${start[1]} – ${S(end[0]).name} ${end[1]}`;
};
const pagesOf = (list) => [Math.min(...list.map((v) => v.page)), Math.max(...list.map((v) => v.page))];
const basmalah = verseAt.get('1:1');
const fold = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[‘’ʻ'`]/g, '').replace(/[^a-z0-9]+/g, '');

/** Segmen surah di dalam satu juz: [{ s, from, to }]. */
function segmentsOf(list) {
  const segs = [];
  for (const v of list) {
    const last = segs[segs.length - 1];
    if (last && last.s === v.s) last.to = v.a; else segs.push({ s: v.s, from: v.a, to: v.a });
  }
  return segs;
}

// ── Ikon (SVG garis, mewarisi warna teks) ───────────────────────────────────
const svg = (d) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  sliders: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  chevron: svg('<path d="m6 9 6 6 6-6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};
// Ikon yang diulang di setiap ayat memakai sprite agar HTML tetap ringan.
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-copy" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></g></symbol><symbol id="i-link" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></g></symbol><symbol id="i-play" viewBox="0 0 24 24"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z" fill="currentColor"/></symbol><symbol id="i-pause" viewBox="0 0 24 24"><rect x="7" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/></symbol><symbol id="i-prev" viewBox="0 0 24 24"><rect x="5.5" y="6" width="2.4" height="12" rx="1" fill="currentColor"/><path d="M18.5 6.9v10.2a.8.8 0 0 1-1.2.7L9.9 12.7a.8.8 0 0 1 0-1.4l7.4-5.1a.8.8 0 0 1 1.2.7z" fill="currentColor"/></symbol><symbol id="i-next" viewBox="0 0 24 24"><rect x="16.1" y="6" width="2.4" height="12" rx="1" fill="currentColor"/><path d="M5.5 6.9v10.2a.8.8 0 0 0 1.2.7l7.4-5.1a.8.8 0 0 0 0-1.4L6.7 6.2a.8.8 0 0 0-1.2.7z" fill="currentColor"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol></svg>`;
const USE = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const RECITERS = [
  ['alafasy', 'Misyari Rasyid Al-Afasi'],
  ['sudais', 'Abdurrahman As-Sudais'],
  ['husary', 'Mahmud Khalil Al-Husari'],
  ['minshawi', 'Muhammad Siddiq Al-Minsyawi'],
  ['maher', 'Maher Al-Mu’aiqly'],
];
const STAR = (cls) => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="5.5" y="5.5" width="13" height="13"/><rect x="5.5" y="5.5" width="13" height="13" transform="rotate(45 12 12)"/></g><circle cx="12" cy="12" r="2.1" fill="currentColor"/></svg>`;

// ── Aset (dengan versi untuk cache) ─────────────────────────────────────────
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(path.join(SRC, 'assets'), path.join(OUT, 'assets'), { recursive: true });

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const H = {
  css: hash(await readFile(path.join(SRC, 'assets/css/site.css'))),
  js: hash(await readFile(path.join(SRC, 'assets/js/site.js'))),
  search: hash(await readFile(path.join(SRC, 'assets/js/search.js'))),
};

// Indeks pencarian (dimuat sebagai <script> agar juga jalan dari file://).
const index = {
  surahs: surahs.map((s) => [s.n, s.name, s.translit, s.meaning, s.verses, s.place]),
  themes: Q.themes.map((t) => [t.g, t.name, t.s, t.from, t.to, juzOfVerse(t.s, t.from)]),
  verses: Q.verses.map((v) => [v.s, v.a, v.juz, stripMarkers(v.tr), v.lt.trim()]),
};
const indexJs = `window.QT_INDEX=${JSON.stringify(index).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')};\n`;
H.index = hash(indexJs);
await mkdir(path.join(OUT, 'assets/data'), { recursive: true });
await writeFile(path.join(OUT, 'assets/data/search-index.js'), indexJs, 'utf8');

await writeFile(path.join(OUT, 'assets/favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#1c5a4b"/><g fill="none" stroke="#faf8f3" stroke-width="1.4" stroke-linejoin="round"><rect x="6.5" y="6.5" width="11" height="11"/><rect x="6.5" y="6.5" width="11" height="11" transform="rotate(45 12 12)"/></g><circle cx="12" cy="12" r="1.8" fill="#faf8f3"/></svg>\n`, 'utf8');

// Manifest agar situs bisa ditambahkan ke layar utama ponsel (Android & iOS).
await writeFile(path.join(OUT, 'manifest.webmanifest'), `${JSON.stringify({
  name: SITE_NAME,
  short_name: 'Al-Qur’an',
  description: 'Al-Qur’an dan Terjemahannya Kemenag RI (Edisi Penyempurnaan 2019) dengan audio murattal.',
  lang: 'id',
  dir: 'ltr',
  start_url: './index.html',
  scope: './',
  display: 'minimal-ui',
  background_color: '#faf8f3',
  theme_color: '#1c5a4b',
  icons: [
    { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2)}\n`, 'utf8');

// ── Kerangka halaman ─────────────────────────────────────────────────────────
// Dijalankan di <head> sebelum render agar tema & ukuran huruf tidak "berkedip".
const HEAD_SCRIPT = `(function(d){d.className=d.className.replace('no-js','js');try{var p=JSON.parse(localStorage.getItem('qt:prefs')||'{}');if(p.theme==='light'||p.theme==='dark')d.setAttribute('data-theme',p.theme);if(p.ar)d.style.setProperty('--ar-scale',p.ar);if(p.tr)d.style.setProperty('--tr-scale',p.tr);d.setAttribute('data-lt',p.lt?'on':'off');if(p.arOn===false)d.setAttribute('data-ar','off');if(p.trOn===false)d.setAttribute('data-tr','off');if(p.fn===false)d.setAttribute('data-fn','off');}catch(e){}})(document.documentElement);`;

function header(root, current) {
  const nav = [
    ['juz', `${root}index.html#juz`, 'Juz'],
    ['surah', `${root}index.html#surah`, 'Surah'],
    ['cari', `${root}cari.html`, 'Cari'],
    ['tentang', `${root}tentang.html`, 'Sumber &amp; Metode'],
  ].map(([k, href, label]) => `<a href="${href}"${k === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<header class="topbar">
  <div class="wrap topbar__inner">
    <a class="brand" href="${root}index.html">${STAR('brand__mark')}<span class="brand__name">Al-Qur’an <span>Terjemahan</span></span></a>
    <nav class="topnav" aria-label="Navigasi utama">${nav}</nav>
    <div class="topbar__tools">
      <form class="topsearch" action="${root}cari.html" role="search">${I.search}<input type="search" name="q" placeholder="Cari ayat atau tema" aria-label="Cari ayat atau tema" autocomplete="off"><kbd>/</kbd></form>
      <a class="iconbtn mobile-search" href="${root}cari.html" aria-label="Cari">${I.search}</a>
      <button class="iconbtn" type="button" data-action="settings" aria-controls="settings" aria-expanded="false" aria-label="Pengaturan tampilan">${I.sliders}</button>
    </div>
  </div>
</header>`;
}

const SETTINGS = `<div class="settings-backdrop" data-settings-backdrop hidden></div>
<div class="settings" id="settings" role="dialog" aria-label="Pengaturan tampilan" hidden>
  <h2>Tampilan <button class="iconbtn" type="button" data-close aria-label="Tutup pengaturan">${I.close}</button></h2>
  <div class="settings__group">
    <p class="settings__label">Tema</p>
    <div class="segmented" role="group" aria-label="Tema warna">
      <button type="button" data-theme-choice="light" aria-pressed="false">Terang</button><button type="button" data-theme-choice="dark" aria-pressed="false">Gelap</button><button type="button" data-theme-choice="auto" aria-pressed="true">Ikuti sistem</button>
    </div>
  </div>
  <div class="settings__group">
    <p class="settings__label">Ukuran huruf</p>
    <div class="stepper"><span>Teks Arab</span><span class="stepper__ctl"><button type="button" data-step="ar:-1" aria-label="Perkecil teks Arab">−</button><output data-out="ar">100%</output><button type="button" data-step="ar:1" aria-label="Perbesar teks Arab">+</button></span></div>
    <div class="stepper"><span>Terjemahan</span><span class="stepper__ctl"><button type="button" data-step="tr:-1" aria-label="Perkecil terjemahan">−</button><output data-out="tr">100%</output><button type="button" data-step="tr:1" aria-label="Perbesar terjemahan">+</button></span></div>
  </div>
  <div class="settings__group">
    <p class="settings__label">Tampilkan</p>
    <label class="check">Teks Arab <input type="checkbox" data-pref="arOn" checked></label>
    <label class="check">Transliterasi Latin <input type="checkbox" data-pref="lt"></label>
    <label class="check">Terjemahan <input type="checkbox" data-pref="trOn" checked></label>
    <label class="check">Catatan kaki <input type="checkbox" data-pref="fn" checked></label>
  </div>
  <div class="settings__group">
    <p class="settings__label">Audio murattal</p>
    <label class="selectrow"><span>Qari</span><select data-pref-select="rec">${RECITERS.map(([k, n]) => `<option value="${k}">${e(n)}</option>`).join('')}</select></label>
    <label class="check">Lanjut ke ayat berikutnya <input type="checkbox" data-pref="cont" checked></label>
    <label class="check">Gulir mengikuti bacaan <input type="checkbox" data-pref="follow" checked></label>
  </div>
</div>`;

// Pemutar audio (halaman juz & surah). Jumlah ayat per surah dipakai untuk
// menghitung nomor ayat global (sumber audio cadangan memakai penomoran itu).
const PLAYER = `<div class="player" id="player" role="region" aria-label="Pemutar audio" data-counts="${surahs.map((s) => s.verses).join(',')}" hidden>
  <div class="player__progress" aria-hidden="true"><span data-audio-progress></span></div>
  <div class="player__inner wrap-narrow">
    <button class="player__btn" type="button" data-audio="prev" aria-label="Ayat sebelumnya">${USE('prev')}</button>
    <button class="player__btn player__btn--main" type="button" data-audio="toggle" aria-label="Jeda">${USE('play', 'icon icon-play')}${USE('pause', 'icon icon-pause')}<span class="player__spinner" aria-hidden="true"></span></button>
    <button class="player__btn" type="button" data-audio="next" aria-label="Ayat berikutnya">${USE('next')}</button>
    <div class="player__info" aria-live="polite"><strong data-audio-title></strong><span data-audio-sub></span></div>
    <button class="player__btn" type="button" data-audio="close" aria-label="Tutup pemutar">${USE('x')}</button>
  </div>
</div>`;

function footer(root) {
  return `<footer class="footer">
  <div class="wrap footer__grid">
    <div>
      <p>Teks Arab, transliterasi, terjemahan, catatan kaki, dan judul tema bersumber dari <em>Al-Qur’an dan Terjemahannya</em> Kementerian Agama RI, Edisi Penyempurnaan 2019 (<a href="https://quran.kemenag.go.id" rel="noopener">quran.kemenag.go.id</a>). Font Arab: LPMQ Isep Misbah © Lajnah Pentashihan Mushaf Al-Qur’an.</p>
      <p>Situs ini bukan situs resmi Kementerian Agama. Terjemahan membantu memahami makna, tetapi tidak menggantikan teks Al-Qur’an. Untuk memahami kandungan ayat secara mendalam, rujuklah tafsir dan para ulama.</p>
    </div>
    <nav class="footer__links" aria-label="Tautan bawah">
      <a href="${root}index.html#juz">Daftar juz</a><a href="${root}index.html#surah">Daftar surah</a><a href="${root}cari.html">Pencarian</a><a href="${root}tentang.html">Sumber &amp; metode verifikasi</a>
    </nav>
  </div>
</footer>`;
}

function layout({ root, file, title, description, nav, main, body = {}, scripts = '', arabic = false, base = '', player = false }) {
  const bodyAttrs = Object.entries(body).map(([k, v]) => ` data-${k}="${e(v)}"`).join('');
  const canonical = SITE_URL && file !== '404.html' ? `\n<link rel="canonical" href="${SITE_URL}/${file === 'index.html' ? '' : file}">` : '';
  return `<!doctype html>
<html lang="id" class="no-js" data-root="${root}">
<head>
<meta charset="utf-8">${base ? `\n<base href="${e(base)}">` : ''}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="format-detection" content="telephone=no">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta name="theme-color" content="#faf8f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121311" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:locale" content="id_ID">${canonical}
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}assets/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
<link rel="manifest" href="${root}manifest.webmanifest">
<link rel="preload" href="${root}assets/fonts/literata-latin.woff2" as="font" type="font/woff2" crossorigin>${arabic ? `\n<link rel="preload" href="${root}assets/fonts/lpmq-isep-misbah.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="stylesheet" href="${root}assets/css/site.css?v=${H.css}">
<script>${HEAD_SCRIPT}</script>
</head>
<body data-page="${e(file)}"${bodyAttrs}>
${SPRITE}
<a class="skip" href="#main">Langsung ke isi</a>
${header(root, nav)}
${main}
${footer(root)}
${SETTINGS}${player ? `\n${PLAYER}` : ''}
<script src="${root}assets/js/site.js?v=${H.js}" defer></script>${scripts}
</body>
</html>
`;
}

// ── Komponen baca ────────────────────────────────────────────────────────────
function renderAyah(v) {
  const s = S(v.s);
  const id = `${v.s}:${v.a}`;
  const cite = `QS ${s.name}/${v.s}: ${v.a}`;
  const tr = tokenizeTranslation(v.tr, v.notes.map((n) => n.n))
    .map((t) => (t.fn != null
      ? `<sup class="fnref"><a href="#fn-${t.fn}" id="fnref-${t.fn}" aria-label="Catatan kaki ${t.fn}">${t.fn}</a></sup>`
      : e(t.t)))
    .join('');
  const notes = v.notes.length
    ? `\n      <ol class="ayah__notes" aria-label="Catatan kaki">${v.notes.map((n) => `<li id="fn-${n.n}"><a class="fnback" href="#fnref-${n.n}" aria-label="Kembali ke penanda catatan ${n.n}">${n.n})</a><span>${e(n.text)}</span></li>`).join('')}</ol>`
    : '';
  return `<article class="ayah" id="${id}" data-cite="${e(cite)}">
    <div class="ayah__side">
      <a class="ayah__num" href="#${id}">${id}</a>
      <div class="ayah__tools"><button class="textbtn textbtn--play" type="button" data-play title="Putar audio">${USE('play', 'icon icon-play')}${USE('pause', 'icon icon-pause')}<span class="visually-hidden">Putar audio ayat ${id}</span></button><button class="textbtn" type="button" data-copy title="Salin ayat">${USE('copy')}<span class="visually-hidden">Salin ayat ${id}</span></button><button class="textbtn" type="button" data-link title="Salin tautan">${USE('link')}<span class="visually-hidden">Salin tautan ayat ${id}</span></button></div>
    </div>
    <div class="ayah__body">
      <p class="ayah__ar ar" lang="ar" dir="rtl">${e(v.ar)} <span class="ayah__end" aria-hidden="true">&#x06DD;${arDigits(v.a)}</span></p>
      <p class="ayah__lt" lang="id">${e(v.lt)}</p>
      <p class="ayah__tr">${tr}</p>${notes}
    </div>
  </article>`;
}

function renderTheme(t, { cont = false, level = 3 } = {}) {
  return `<header class="theme${cont ? ' theme--cont' : ''}" id="tema-${t.g}">
    <div class="theme__label"><span class="eyebrow">${cont ? 'Lanjutan tema' : 'Tema'}</span><span class="muted num">${ref(t.s, t.from, t.to)}</span></div>
    <h${level}>${e(t.name)}</h${level}>
  </header>`;
}

function renderBasmalah(s) {
  if (s === 1) return '';
  if (s === 9) return `<p class="surah-note">Surah ini tidak diawali basmalah.</p>`;
  return `<div class="basmalah"><p class="ar" lang="ar" dir="rtl">${e(basmalah.ar)}</p><p>${e(stripMarkers(basmalah.tr))}</p></div>`;
}

function renderSurahHead(s, { cont }) {
  const m = S(s);
  if (cont) {
    return `<header class="surah-head surah-head--cont"><h2 class="surah-head__name">${e(m.name)} <span class="muted">(lanjutan)</span></h2><p class="surah-head__meta">${e(m.meaning)} · ${e(m.place)} · ${m.verses} ayat</p></header>`;
  }
  return `<header class="surah-head">
      <p class="surah-head__ar ar" lang="ar" dir="rtl">${e(m.arabic)}</p>
      <h2 class="surah-head__name">${m.n}. ${e(m.name)}</h2>
      <p class="surah-head__meta">${e(m.meaning)} · ${e(m.place)} · ${m.verses} ayat</p>
      <div class="surah-head__rule" aria-hidden="true">${STAR('')}</div>
    </header>`;
}

/** Daftar isi tema untuk sekumpulan ayat (satu juz). base = '' untuk tautan di halaman yang sama. */
function tocFor(list, base) {
  return segmentsOf(list).map(({ s, from, to }) => {
    const m = S(s);
    const ths = (themesBySurah.get(s) ?? []).filter((t) => t.from <= to && t.to >= from);
    const head = `<h4 class="toc__surah"><a href="${base}#s${s}">${m.n}. ${e(m.name)}</a><small>${e(m.meaning)} · ayat ${from}–${to}</small><span class="ar" lang="ar" dir="rtl">${e(m.arabic)}</span></h4>`;
    if (!ths.length) return `<section>${head}</section>`;
    const rows = ths.map((t) => {
      const a1 = Math.max(t.from, from);
      const a2 = Math.min(t.to, to);
      const cont = t.from < from ? ' <span class="muted">(lanjutan)</span>' : '';
      return `<li><a href="${base}#tema-${t.g}"><span class="toc__title">${e(t.name)}${cont}</span><span class="toc__dots" aria-hidden="true"></span><span class="toc__ref">${ref(s, a1, a2)}</span></a></li>`;
    }).join('');
    return `<section>${head}<ol class="toc__list">${rows}</ol></section>`;
  }).join('');
}

function countThemes(list) {
  const set = new Set(list.map((v) => v.theme).filter(Boolean));
  return set.size;
}

function jumpSelect(list) {
  const segs = segmentsOf(list);
  const opts = segs.map(({ s, from, to }) => {
    let o = '';
    for (let a = from; a <= to; a++) o += `<option value="${s}:${a}">${s}:${a}</option>`;
    return segs.length > 1 ? `<optgroup label="${e(S(s).name)}">${o}</optgroup>` : o;
  }).join('');
  return `<label><span class="visually-hidden">Lompat ke ayat</span><select data-jump>${opts}</select></label>`;
}

function readerBar(list) {
  const v = list[0];
  return `<div class="reader-bar"><div class="wrap-narrow reader-bar__inner">
    <span class="reader-bar__where" data-where><strong>${e(S(v.s).name)}</strong> · ayat ${v.a}</span>
    <button class="readbtn" type="button" data-play-here>${USE('play', 'icon icon-play')}${USE('pause', 'icon icon-pause')}<span data-play-label>Putar</span></button>
    ${jumpSelect(list)}
  </div></div>`;
}

// ── Halaman juz ──────────────────────────────────────────────────────────────
async function buildJuz(j) {
  const list = byJuz.get(j);
  const meta = juzMeta(j);
  const [p1, p2] = pagesOf(list);
  const segs = segmentsOf(list);
  const nThemes = countThemes(list);
  let body = '';
  let currentTheme = null;
  for (const seg of segs) {
    const cont = seg.from > 1;
    body += `<section class="surah-block" id="s${seg.s}" aria-label="${e(S(seg.s).name)}">\n    ${renderSurahHead(seg.s, { cont })}`;
    if (!cont) body += `\n    ${renderBasmalah(seg.s)}`;
    for (let a = seg.from; a <= seg.to; a++) {
      const v = verseAt.get(`${seg.s}:${a}`);
      if (v.theme && v.theme !== currentTheme) {
        const t = themeByG.get(v.theme);
        body += `\n    ${renderTheme(t, { cont: t.from < a, level: 3 })}`;
      }
      currentTheme = v.theme;
      body += `\n    ${renderAyah(v)}`;
    }
    body += '\n  </section>';
  }
  const prev = j > 1 ? `<a rel="prev" href="${j - 1}.html"><small>Sebelumnya</small><strong>Juz ${j - 1}</strong><span>${e(juzLabel(j - 1))}</span></a>` : '<span></span>';
  const next = j < 30 ? `<a rel="next" href="${j + 1}.html"><small>Berikutnya</small><strong>Juz ${j + 1}</strong><span>${e(juzLabel(j + 1))}</span></a>` : '';
  const main = `<main id="main">
  <header class="reader-head wrap-narrow">
    <nav class="crumbs" aria-label="Lokasi"><a href="../index.html">Beranda</a><span aria-hidden="true">/</span><a href="../index.html#juz-${j}">Juz</a><span aria-hidden="true">/</span><span>Juz ${j}</span></nav>
    <p class="eyebrow">Juz ${j} dari 30</p>
    <h1>${e(juzLabel(j))}</h1>
    <p class="reader-head__meta">${fmt(meta.count)} ayat · ${segs.length} surah${nThemes ? ` · ${nThemes} tema` : ''} · halaman mushaf ${p1}–${p2}</p>
    <details class="reader-toc"><summary><span>Isi juz ini<small>${nThemes ? `${nThemes} tema` : `${segs.length} surah`}</small></span>${I.chevron}</summary><div class="toc">${tocFor(list, '')}</div></details>
  </header>
  ${readerBar(list)}
  <div class="wrap-narrow">
  ${body}
  </div>
  <nav class="pager wrap-narrow" aria-label="Juz lain">${prev}${next}</nav>
</main>`;
  const first = list[0];
  const desc = `Juz ${j} Al-Qur’an (${juzLabel(j)}): teks Arab, terjemahan, dan catatan kaki Kemenag RI edisi 2019, lengkap dengan judul tema setiap kelompok ayat.`;
  await writeFile(path.join(OUT, 'juz', `${j}.html`), layout({
    root: '../', file: `juz/${j}.html`, title: `Juz ${j} · ${juzLabel(j)} — ${SITE_NAME}`, description: desc, nav: 'juz', main,
    body: { 'juz-label': `Juz ${j}`, ...(j < 30 ? { 'next-href': `${j + 1}.html`, 'next-label': `Juz ${j + 1}` } : {}) },
    arabic: true, player: true,
  }), 'utf8');
  return first;
}

// ── Halaman surah ────────────────────────────────────────────────────────────
async function buildSurah(n) {
  const m = S(n);
  const list = bySurah.get(n);
  const [p1, p2] = pagesOf(list);
  const juzs = [...new Set(list.map((v) => v.juz))];
  const ths = themesBySurah.get(n) ?? [];
  let body = renderBasmalah(n);
  let currentTheme = null;
  let currentJuz = list[0].juz;
  for (const v of list) {
    if (v.juz !== currentJuz) {
      body += `\n    <p class="juz-divider" id="juz-${v.juz}">Juz ${v.juz}</p>`;
      currentJuz = v.juz;
    }
    if (v.theme && v.theme !== currentTheme) body += `\n    ${renderTheme(themeByG.get(v.theme), { level: 2 })}`;
    currentTheme = v.theme;
    body += `\n    ${renderAyah(v)}`;
  }
  const toc = ths.length
    ? `<details class="reader-toc"><summary><span>Tema dalam surah ini<small>${ths.length} tema</small></span>${I.chevron}</summary><div class="toc"><ol class="toc__list">${ths.map((t) => `<li><a href="#tema-${t.g}"><span class="toc__title">${e(t.name)}</span><span class="toc__dots" aria-hidden="true"></span><span class="toc__ref">${ref(n, t.from, t.to)}</span></a></li>`).join('')}</ol></div></details>`
    : '';
  const juzText = juzs.length > 1 ? `Juz ${juzs[0]}–${juzs[juzs.length - 1]}` : `Juz ${juzs[0]}`;
  const prev = n > 1 ? `<a rel="prev" href="${n - 1}.html"><small>Surah sebelumnya</small><strong>${n - 1}. ${e(S(n - 1).name)}</strong><span>${e(S(n - 1).meaning)}</span></a>` : '<span></span>';
  const next = n < 114 ? `<a rel="next" href="${n + 1}.html"><small>Surah berikutnya</small><strong>${n + 1}. ${e(S(n + 1).name)}</strong><span>${e(S(n + 1).meaning)}</span></a>` : '';
  const main = `<main id="main">
  <header class="reader-head wrap-narrow">
    <nav class="crumbs" aria-label="Lokasi"><a href="../index.html">Beranda</a><span aria-hidden="true">/</span><a href="../index.html#surah">Surah</a><span aria-hidden="true">/</span><span>${e(m.name)}</span></nav>
    <div class="surah-title">
      <div>
        <p class="eyebrow">Surah ke-${n} · ${e(m.place)}</p>
        <h1>${e(m.name)}</h1>
        <p class="reader-head__meta">${e(m.meaning)} · ${m.verses} ayat · ${juzText} · halaman mushaf ${p1}${p2 > p1 ? `–${p2}` : ''}</p>
      </div>
      <p class="surah-title__ar ar" lang="ar" dir="rtl">${e(m.arabic)}</p>
    </div>
    ${toc}
  </header>
  ${readerBar(list)}
  <div class="wrap-narrow">
    ${body}
  </div>
  <nav class="pager wrap-narrow" aria-label="Surah lain">${prev}${next}</nav>
</main>`;
  const desc = `Surah ${m.name} (${m.meaning}), ${m.verses} ayat, ${m.place}: teks Arab, terjemahan, dan catatan kaki Kemenag RI edisi 2019.`;
  await writeFile(path.join(OUT, 'surah', `${n}.html`), layout({
    root: '../', file: `surah/${n}.html`, title: `Surah ${m.name} (${m.meaning}) — ${SITE_NAME}`, description: desc, nav: 'surah', main,
    body: { 'juz-label': juzText, ...(n < 114 ? { 'next-href': `${n + 1}.html`, 'next-label': `Surah ${S(n + 1).name}` } : {}) },
    arabic: true, player: true,
  }), 'utf8');
}

// ── Beranda ──────────────────────────────────────────────────────────────────
async function buildHome() {
  const juzNav = Q.juz.map((jz) => `<li><a href="#juz-${jz.n}" data-juz-link="${jz.n}"${jz.n === 1 ? ' aria-current="true"' : ''}><span class="num">${jz.n}</span><span class="range">${e(juzLabel(jz.n))}</span></a></li>`).join('');
  const panels = Q.juz.map((jz) => {
    const list = byJuz.get(jz.n);
    const segs = segmentsOf(list);
    const nThemes = countThemes(list);
    const [p1, p2] = pagesOf(list);
    const untitled = segs.filter(({ s, from, to }) => !(themesBySurah.get(s) ?? []).some((t) => t.from <= to && t.to >= from)).length;
    return `<article class="juzpanel${jz.n === 1 ? ' is-active' : ''}" id="juz-${jz.n}" data-juz-panel="${jz.n}" aria-labelledby="juz-${jz.n}-title">
        <header class="juzpanel__head">
          <span class="juzpanel__no num" aria-hidden="true">${jz.n}</span>
          <h3 id="juz-${jz.n}-title"><span class="visually-hidden">Juz ${jz.n}: </span>${e(juzLabel(jz.n))}</h3>
          <p class="juzpanel__meta">${fmt(jz.count)} ayat · ${segs.length} surah${nThemes ? ` · ${nThemes} tema` : ''} · halaman ${p1}–${p2}</p>
        </header>
        <div class="toc">${tocFor(list, `juz/${jz.n}.html`)}</div>
        ${untitled ? `<p class="toc__note">${untitled === segs.length ? 'Surah-surah' : 'Sebagian surah'} di juz ini tidak dibagi ke dalam judul tema dalam terjemahan Kemenag, sehingga ditampilkan per surah.</p>` : ''}
        <div class="juzpanel__foot"><a class="button" href="juz/${jz.n}.html">Baca Juz ${jz.n} ${I.arrow}</a></div>
      </article>`;
  }).join('\n      ');
  const surahList = surahs.map((m) => {
    const keys = [m.name, m.translit, m.meaning, String(m.n)].map(fold).join('|');
    return `<li data-surah-item="${e(keys)}"><a href="surah/${m.n}.html"><span class="num">${m.n}</span><span><span class="surahlist__name">${e(m.name)}</span><span class="surahlist__meta">${e(m.meaning)} · ${e(m.place)} · ${m.verses} ayat</span></span><span class="ar" lang="ar" dir="rtl">${e(m.arabic)}</span></a></li>`;
  }).join('');
  const noteCount = Q.verses.reduce((n, v) => n + v.notes.length, 0);
  const main = `<main id="main">
  <section class="intro wrap">
    <p class="eyebrow">Terjemahan Kementerian Agama RI · Edisi Penyempurnaan 2019</p>
    <div class="intro__grid">
      <div>
        <h1 class="intro__title">Al-Qur’an dan Terjemahannya</h1>
        <p class="intro__lead">Tiga puluh juz lengkap dengan teks Arab, terjemahan, dan catatan kaki resmi Kemenag. Setiap ayat telah dicocokkan dengan situs resmi quran.kemenag.go.id.</p>
      </div>
      <p class="intro__ar ar" lang="ar" dir="rtl">${e(basmalah.ar)}</p>
    </div>
    <form class="bigsearch" action="cari.html" role="search">
      ${I.search}
      <label class="visually-hidden" for="q-home">Kata kunci pencarian</label>
      <input id="q-home" type="search" name="q" placeholder="Cari ayat, tema, atau surah" autocomplete="off" enterkeyhint="search">
      <button type="submit">Cari</button>
    </form>
    <p class="shortcuts"><span>Bisa juga mengetik rujukan, mis. <a href="cari.html?q=2%3A255">2:255</a> atau <a href="cari.html?q=yasin%201">yasin 1</a>.</span></p>
    <p class="shortcuts"><span>Sering dibuka:</span><a href="surah/36.html">Yāsīn</a><a href="surah/18.html">Al-Kahf</a><a href="surah/67.html">Al-Mulk</a><a href="surah/56.html">Al-Wāqi‘ah</a><a href="surah/2.html#2:255">Ayat Kursi (2:255)</a><a href="juz/30.html">Juz 30</a></p>
    <div class="resume" data-resume hidden>
      <div class="resume__text"><span>Terakhir dibaca</span><strong data-resume-label></strong></div>
      <a class="button button--ghost" data-resume-link href="#">Lanjutkan ${I.arrow}</a>
    </div>
    <p class="facts"><span><strong>${fmt(Q.verses.length)}</strong> ayat</span><span><strong>114</strong> surah</span><span><strong>30</strong> juz</span><span><strong>${fmt(Q.themes.length)}</strong> judul tema</span><span><strong>${fmt(noteCount)}</strong> catatan kaki</span></p>
  </section>

  <section class="section wrap" id="juz" aria-labelledby="juz-heading">
    <div class="section-head">
      <div>
        <p class="eyebrow">Daftar isi</p>
        <h2 id="juz-heading">Pokok bahasan setiap juz</h2>
        <p>Judul tema di bawah ini berasal dari terjemahan Kemenag. Pilih juz, lalu klik salah satu tema untuk langsung membaca ayat-ayat yang membahasnya.</p>
      </div>
    </div>
    <div class="juzbrowser">
      <nav class="juzlist" aria-label="Pilih juz"><ol>${juzNav}</ol></nav>
      <div class="juzpanels">
      ${panels}
      </div>
    </div>
  </section>

  <section class="section wrap" id="surah" aria-labelledby="surah-heading">
    <div class="section-head">
      <div>
        <p class="eyebrow">114 surah</p>
        <h2 id="surah-heading">Daftar surah</h2>
      </div>
      <div class="surahfilter">${I.search}<label class="visually-hidden" for="surah-filter">Saring surah</label><input id="surah-filter" type="search" placeholder="Saring nama atau nomor surah" data-surah-filter autocomplete="off"></div>
    </div>
    <ol class="surahlist">${surahList}</ol>
    <p class="surahlist__empty" data-surah-empty hidden>Tidak ada surah yang cocok. Coba ejaan lain, atau gunakan <a href="cari.html">pencarian</a>.</p>
  </section>
</main>`;
  await writeFile(path.join(OUT, 'index.html'), layout({
    root: '', file: 'index.html', title: `${SITE_NAME} — Al-Qur’an dan Terjemahannya Kemenag RI`,
    description: 'Baca Al-Qur’an 30 juz dengan terjemahan dan catatan kaki resmi Kemenag RI (Edisi Penyempurnaan 2019). Lengkap dengan pokok bahasan tiap juz dan pencarian ayat.',
    nav: 'home', main, arabic: true,
  }), 'utf8');
}

// ── Pencarian ────────────────────────────────────────────────────────────────
async function buildSearch() {
  const examples = ['sabar', 'orang tua', 'riba', 'anak yatim', '2:255', 'al kahfi', 'ar rahman 13'];
  const main = `<main id="main" class="search-page wrap-narrow">
  <p class="eyebrow">Pencarian</p>
  <h1>Cari ayat, tema, atau surah</h1>
  <form class="bigsearch" action="cari.html" role="search" data-search-form>
    ${I.search}
    <label class="visually-hidden" for="q">Kata kunci</label>
    <input id="q" type="search" name="q" placeholder="mis. sabar, riba, Yāsīn, 2:255" autocomplete="off" enterkeyhint="search">
    <button type="submit">Cari</button>
  </form>
  <p class="search-tips">Contoh: ${examples.map((x) => `<a href="cari.html?q=${encodeURIComponent(x)}" data-example>${e(x)}</a>`).join(' · ')}</p>
  <p class="search-status" id="search-status" role="status"></p>
  <div id="results"></div>
  <noscript><p class="empty">Pencarian memerlukan JavaScript. Anda tetap bisa membaca lewat <a href="index.html#juz">daftar juz</a> dan <a href="index.html#surah">daftar surah</a>.</p></noscript>
</main>`;
  await writeFile(path.join(OUT, 'cari.html'), layout({
    root: '', file: 'cari.html', title: `Cari — ${SITE_NAME}`,
    description: 'Cari kata dalam terjemahan Kemenag, judul tema, nama surah, atau rujukan ayat (mis. 2:255).',
    nav: 'cari', main,
    scripts: `\n<script src="assets/js/search.js?v=${H.search}" data-index="assets/data/search-index.js?v=${H.index}" defer></script>`,
  }), 'utf8');
}

// ── Sumber & metode ──────────────────────────────────────────────────────────
async function buildAbout() {
  const tr = VER.compare.find((c) => c.field === 'Terjemahan');
  const ar = VER.compare.find((c) => c.field === 'Teks Arab');
  const lt = VER.compare.find((c) => c.field === 'Transliterasi Latin');
  const diffCount = (c) => c.mirrorsAgreeOfficialDiff.length + c.allDiff.length + c.onlyEquranDiff.length + c.onlyMyquranDiff.length;
  const table = (rows, cols) => (rows.length
    ? `<div class="difftable"><table><thead><tr><th>Ayat</th>${cols.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><td class="num"><a href="surah/${r.k.split(':')[0]}.html#${r.k}">${r.k}</a></td>${cols.map(([key]) => `<td${key === 'official' ? ' class="is-official"' : ''}>${e(r[key]).replace(/⟦/g, '<mark class="diff">').replace(/⟧/g, '</mark>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    : '<p>Tidak ada.</p>');
  const detail = (c, isArabic) => {
    const parts = [
      ['Situs resmi berbeda dari kedua mirror', c.mirrorsAgreeOfficialDiff, [['official', 'Situs resmi'], ['other', 'equran = myquran']]],
      ['Ketiga sumber berbeda', c.allDiff, [['official', 'Situs resmi'], ['equran', 'equran'], ['myquran', 'myquran']]],
      ['Hanya equran.id yang berbeda', c.onlyEquranDiff, [['official', 'Situs resmi'], ['other', 'equran']]],
      ['Hanya api.myquran.com yang berbeda', c.onlyMyquranDiff, [['official', 'Situs resmi'], ['other', 'myquran']]],
    ].filter(([, rows]) => rows.length);
    if (!parts.length) return '';
    return `<details class="reader-toc diffs${isArabic ? ' diffs--ar' : ''}"><summary><span>Rincian perbedaan: ${c.field}<small>${fmt(diffCount(c))} ayat</small></span>${I.chevron}</summary><div class="toc">${parts.map(([title, rows, cols]) => `<h3>${title} <span class="muted">(${fmt(rows.length)})</span></h3>${table(rows, cols)}`).join('')}</div></details>`;
  };
  const date = new Date(VER.generatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
  const juzDiff = VER.juzBoundaries?.length
    ? `<p>Batas juz mengikuti Mushaf Standar Indonesia dari situs resmi. Ada ${VER.juzBoundaries.length} juz yang awalnya berbeda dari metadata Tanzil (mushaf Madinah), dengan total ${VER.juzDifferences.length} ayat yang bergeser: ${VER.juzBoundaries.map((x) => `Juz ${x.juz} dimulai di ${x.official} (Tanzil: ${x.tanzil})`).join(' · ')}.</p>`
    : '';
  const main = `<main id="main" class="prose wrap-narrow">
  <p class="eyebrow">Sumber &amp; metode</p>
  <h1>Dari mana teks ini berasal, dan bagaimana ia diperiksa</h1>
  <p class="lead">Karena ini kitab suci, tidak ada satu kata pun terjemahan yang ditulis atau diubah oleh pembuat situs. Semua teks diambil dari sumber resmi Kementerian Agama RI, lalu diperiksa silang ayat per ayat.</p>

  <h2>Sumber teks</h2>
  <ul>
    <li><strong>Terjemahan, catatan kaki, transliterasi, dan teks Arab</strong>: <em>Al-Qur’an dan Terjemahannya</em>, Kementerian Agama RI, Edisi Penyempurnaan 2019, sebagaimana diterbitkan di situs resmi <a href="https://quran.kemenag.go.id" rel="noopener">quran.kemenag.go.id</a> (Lajnah Pentashihan Mushaf Al-Qur’an). Teks Arab mengikuti Mushaf Al-Qur’an Standar Indonesia.</li>
    <li><strong>Judul tema</strong> (mis. “Tiga Golongan Manusia dalam Menyikapi Kebenaran Al-Qur’an”): judul tema terjemahan Kemenag 2019, diambil dari data <a href="https://api.myquran.com" rel="noopener">api.myquran.com</a>. Judul-judul ini dicocokkan dengan daftar isi edisi cetak yang ditranskripsi di <a href="https://id.wikisource.org/wiki/Al-Qur%27an_dan_Terjemahannya" rel="noopener">Wikisource</a>: ${VER.toc ? `${fmt(VER.toc.identical)} dari ${fmt(VER.toc.digital)} judul sama persis` : 'tidak tersedia'}. Sisanya hanya berbeda redaksi atau ejaan revisi digital, misalnya “Agama Ibrahim” menjadi “Agama Nabi Ibrahim”.</li>
    <li><strong>Font Arab</strong>: LPMQ Isep Misbah, font resmi Mushaf Standar Indonesia © 2018 Lajnah Pentashihan Mushaf Al-Qur’an, karya kaligrafer H. Isep Misbah.</li>
  </ul>

  <h2>Cara pemeriksaan</h2>
  <ol>
    <li>Seluruh ${fmt(VER.counts.verses)} ayat diambil dari situs resmi quran.kemenag.go.id dengan membuka halaman setiap surah seperti pembaca biasa.</li>
    <li>Teks yang sama diunduh dari dua mirror independen data Kemenag, <a href="https://equran.id" rel="noopener">equran.id</a> dan <a href="https://api.myquran.com" rel="noopener">api.myquran.com</a>, lalu ketiganya dibandingkan ayat per ayat: teks Arab, transliterasi, terjemahan, dan catatan kaki.</li>
    <li>Jumlah ayat setiap surah dan pembagian juz dicek terhadap metadata <a href="https://tanzil.net" rel="noopener">Tanzil</a>.</li>
    <li>Setiap penanda catatan kaki di terjemahan dicocokkan dengan isi catatannya, dan penomorannya diperiksa berurutan dari awal sampai akhir.</li>
    <li>Bila sumber berbeda, <strong>teks situs resmi yang dipakai</strong>. Satu-satunya pengecualian adalah koreksi tipografi (tanda baca dan spasi) yang tercantum di bawah. Skrip pemeriksa memastikan koreksi itu tidak mengubah satu huruf pun.</li>
  </ol>

  <h2>Hasil pemeriksaan</h2>
  <p>Pemeriksaan terakhir: ${date}.</p>
  <div class="stats">
    <div><strong>${fmt(VER.counts.verses)}</strong><span>ayat dari 114 surah, lengkap</span></div>
    <div><strong>${fmt(tr.same + tr.onlyMyquranDiff.length)}</strong><span>ayat: terjemahan resmi identik dengan salinan equran.id</span></div>
    <div><strong>${fmt(VER.footnotes.total)}</strong><span>catatan kaki; ${VER.footnotes.markerMismatch === 0 ? 'semua penanda cocok' : `${VER.footnotes.markerMismatch} penanda tidak cocok`}</span></div>
    <div><strong>${fmt(VER.counts.themeGroups)}</strong><span>kelompok ayat bertema</span></div>
  </div>
  <p>Terjemahan di situs resmi identik dengan salinan equran.id di seluruh ayat. Salinan api.myquran.com lebih lama dan berbeda di ${fmt(tr.onlyMyquranDiff.length)} ayat. Umumnya perbedaan itu berupa cara penulisan (<em>Maha Kuasa</em> / <em>Mahakuasa</em>), sisa pemenggalan kata dari PDF (<em>Tu-hannya</em>), dan kata yang hilang. Contohnya QS 2:44: di myquran tertulis “membaca suci (Taurat)”, padahal teks resminya “membaca kitab suci (Taurat)”.</p>
  <p>Untuk teks Arab dan transliterasi, situs resmi sudah memuat perbaikan yang belum ada di kedua mirror. Contohnya, transliterasi QS 4:92 di kedua mirror kehilangan satu klausa utuh. Karena itu situs resmi dijadikan acuan.</p>
  ${detail(tr)}
  ${detail(ar, true)}
  ${detail(lt)}
  ${juzDiff}

  <h2>Koreksi tipografi</h2>
  <p>Teks resmi memuat beberapa cacat ketik, misalnya nomor ayat yang ikut tertulis di awal terjemahan dan tanda kurung yang hilang. Bagian itu dirapikan hanya jika ada salinan pembanding yang menunjukkan bentuk benarnya, atau jika menyangkut ejaan baku yang tidak mengubah makna. <strong>Tidak ada kata yang diubah.</strong></p>
  <div class="difftable"><table><thead><tr><th>Ayat</th><th>Teks resmi</th><th>Ditampilkan</th><th>Alasan</th></tr></thead><tbody>${VER.corrections.translation.map((c) => `<tr><td class="num"><a href="surah/${c.ayat.split(':')[0]}.html#${c.ayat}">${c.ayat}</a>${c.catatan ? `<br><span class="muted">catatan ${c.catatan}</span>` : ''}</td><td>${e(stripMarkers(c.sebelum))}</td><td class="is-official">${e(stripMarkers(c.sesudah))}</td><td>${e(c.alasan)}${c.bukti.some((b) => b !== 'ejaan') ? ` Pembanding: ${e(c.bukti.filter((b) => b !== 'ejaan').map((b) => (b === 'myquran' ? 'api.myquran.com' : b)).join(', '))}.` : ''}</td></tr>`).join('')}</tbody></table></div>
  <p>Di ${fmt(VER.corrections.spaces.length)} tempat lain, spasi antarkata hilang di teks resmi (mis. “beriman,sedangkan”, “wajibmemerdekakan”), sedangkan salinan Kemenag yang lebih lama di api.myquran.com masih menulisnya terpisah. Spasi itu dipulihkan dengan cara menyisipkan saja, tanpa menghapus apa pun. Bentuk rapat yang memang dipakai Kemenag di banyak ayat, seperti “berbuatbaiklah”, tidak diubah.</p>
  <details class="reader-toc diffs"><summary><span>Daftar spasi yang dipulihkan<small>${fmt(VER.corrections.spaces.length)} tempat</small></span>${I.chevron}</summary><div class="toc"><div class="difftable"><table><thead><tr><th>Ayat</th><th>Bagian</th><th>Teks resmi</th><th>Ditampilkan</th></tr></thead><tbody>${VER.corrections.spaces.map((x) => `<tr><td class="num"><a href="surah/${x.k.split(':')[0]}.html#${x.k}">${x.k}</a></td><td>${e(x.field)}</td><td>${e(x.before).replace(/⟦/g, '<mark class="diff">').replace(/⟧/g, '</mark>')}</td><td class="is-official">${e(x.after).replace(/⟦/g, '<mark class="diff">').replace(/⟧/g, '</mark>')}</td></tr>`).join('')}</tbody></table></div></div></details>
  <p>Pada transliterasi Latin, ${fmt(VER.corrections.latin.length)} ayat dirapikan secara mekanis: karakter ‘ yang rusak karena salah encoding, tanda pemenggal tersembunyi, dan spasi di sekitar tanda hubung (mis. “bil- kāfirīn” menjadi “bil-kāfirīn”). Di data resmi, catatan kaki 672 (QS 41:42) ditulis “(672” alih-alih “672)”. Nomornya dibaca apa adanya, dan isinya tidak diubah.</p>
  <p>Dua ayat <strong>sengaja dibiarkan apa adanya</strong> karena bentuk benarnya tidak bisa dipastikan tanpa edisi cetak:</p>
  <ul>${VER.corrections.review.map((x) => `<li><a href="surah/${x.ayat.split(':')[0]}.html#${x.ayat}">QS ${x.ayat}</a>: ${e(x.catatan)}</li>`).join('')}</ul>

  <h2>Batasan yang perlu diketahui</h2>
  <ul>
    <li>Terjemahan adalah upaya manusia memahami makna Al-Qur’an. Terjemahan tidak sama dengan Al-Qur’an itu sendiri dan tidak menggantikan tafsir.</li>
    <li>Judul tema adalah alat bantu navigasi dari terjemahan Kemenag. Beberapa surah, terutama di Juz 30, tidak dibagi ke dalam tema.</li>
    <li>Situs ini bukan produk resmi Kementerian Agama. Untuk penerbitan Al-Qur’an digital secara luas di Indonesia, Lajnah Pentashihan Mushaf Al-Qur’an menyediakan layanan tashih melalui <a href="https://tashih.kemenag.go.id" rel="noopener">tashih.kemenag.go.id</a>.</li>
  </ul>

  <h2>Lisensi font</h2>
  <p>Literata dan Plus Jakarta Sans dipakai di bawah SIL Open Font License 1.1. Plus Jakarta Sans adalah rancangan Tokotype, Jakarta. LPMQ Isep Misbah adalah font resmi dari Lajnah Pentashihan Mushaf Al-Qur’an.</p>
</main>`;
  await writeFile(path.join(OUT, 'tentang.html'), layout({
    root: '', file: 'tentang.html', title: `Sumber & metode verifikasi — ${SITE_NAME}`,
    description: 'Sumber teks Al-Qur’an dan terjemahan Kemenag RI yang dipakai situs ini, serta cara setiap ayat diverifikasi silang.',
    nav: 'tentang', main,
  }), 'utf8');
}

async function build404() {
  const main = `<main id="main" class="prose wrap-narrow">
  <p class="eyebrow">404</p>
  <h1>Halaman tidak ditemukan</h1>
  <p class="lead">Alamat yang Anda buka tidak ada. Mungkin tautannya keliru atau halamannya sudah dipindahkan.</p>
  <p><a href="index.html">Kembali ke beranda</a> · <a href="cari.html">Cari ayat</a></p>
</main>`;
  await writeFile(path.join(OUT, '404.html'), layout({
    root: '', file: '404.html', title: `Halaman tidak ditemukan — ${SITE_NAME}`, description: 'Halaman tidak ditemukan.', nav: '', main,
    // GitHub Pages menyajikan 404.html di alamat mana pun; <base> menjaga tautan relatifnya.
    base: SITE_URL ? `${SITE_URL}/` : '',
  }), 'utf8');
}

// ── Jalankan ─────────────────────────────────────────────────────────────────
await mkdir(path.join(OUT, 'juz'), { recursive: true });
await mkdir(path.join(OUT, 'surah'), { recursive: true });
for (let j = 1; j <= 30; j++) await buildJuz(j);
for (let n = 1; n <= 114; n++) await buildSurah(n);
await buildHome();
await buildSearch();
await buildAbout();
await build404();

if (SITE_URL) {
  const urls = ['', 'cari.html', 'tentang.html', ...Q.juz.map((j) => `juz/${j.n}.html`), ...surahs.map((s) => `surah/${s.n}.html`)];
  await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}/${u}</loc></url>`).join('\n')}\n</urlset>\n`, 'utf8');
  await writeFile(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
}

console.log(`Situs selesai dibangun di ${OUT}`);
console.log(`  30 halaman juz, 114 halaman surah, beranda, pencarian, sumber & metode, 404`);
