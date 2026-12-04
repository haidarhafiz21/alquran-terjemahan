// Uji ujung-ke-ujung halaman pencarian hasil build di Chrome/Edge headless.
//   node scripts/test-search.mjs [folder-dist]
// Setiap kasus memastikan hasil yang diharapkan benar-benar muncul.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchBrowser } from './lib/cdp.mjs';

const DIST = path.resolve(process.argv[2] ?? 'dist');
const base = pathToFileURL(path.join(DIST, 'cari.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CASES = [
  { q: '2:255', expect: { linkTo: 'surah/2.html#2:255' } },
  { q: 'QS 36:1', expect: { linkTo: 'surah/36.html#36:1' } },
  { q: 'al baqarah 183', expect: { linkTo: 'surah/2.html#2:183' } },
  { q: 'ar rahman 13', expect: { linkTo: 'surah/55.html#55:13' } },
  { q: 'juz 30', expect: { linkTo: 'juz/30.html' } },
  { q: 'yasin', expect: { linkTo: 'surah/36.html' } },
  { q: 'al kahfi', expect: { linkTo: 'surah/18.html' } },
  { q: 'kautsar', expect: { linkTo: 'surah/108.html' } },
  { q: 'ayat kursi', expect: { themeText: 'Ayat Kursi' } },
  { q: 'riba', expect: { themeText: 'Riba', minVerses: 5 } },
  { q: 'sabar', expect: { minVerses: 40, firstHitHas: 'sabar', noLinkTo: 'surah/34.html' } },
  { q: 'orang tua', expect: { minVerses: 5 } },
  { q: 'xqzv', expect: { empty: true } },
];

const browser = await launchBrowser();
const page = await browser.newPage();
let failed = 0;

for (const c of CASES) {
  await page.send('Page.navigate', { url: `${base}?q=${encodeURIComponent(c.q)}` });
  let r = null;
  for (let i = 0; i < 40; i++) {
    await sleep(150);
    r = await page.evaluate(`(() => {
      const out = document.getElementById('results');
      if (!out || !window.QT_INDEX) return null;
      const links = [...out.querySelectorAll('a')].map(a => a.getAttribute('href'));
      const groups = [...out.querySelectorAll('.results-group__head h2')].map(h => h.textContent);
      const verseGroup = [...out.querySelectorAll('.results-group')].find(g => /^Ayat/.test(g.querySelector('h2')?.textContent || ''));
      const verseCount = verseGroup ? Number((verseGroup.querySelector('h2 span')?.textContent || '0').match(/\\d+/)?.[0] || 0) : 0;
      const firstHit = verseGroup?.querySelector('.hit__text')?.textContent || '';
      return { links, groups, verseCount, firstHit, text: out.textContent, empty: !!out.querySelector('.empty') };
    })()`);
    if (r && (r.links.length || r.empty)) break;
  }
  const problems = [];
  if (!r) problems.push('hasil tidak muncul');
  else {
    const ex = c.expect;
    if (ex.linkTo && !r.links.some((h) => h && h.endsWith(ex.linkTo))) problems.push(`tidak ada tautan ke ${ex.linkTo}`);
    if (ex.noLinkTo && r.links.some((h) => h && h.endsWith(ex.noLinkTo))) problems.push(`tidak seharusnya menautkan ${ex.noLinkTo}`);
    if (ex.themeText && !r.text.includes(ex.themeText)) problems.push(`tema "${ex.themeText}" tidak muncul`);
    if (ex.minVerses && r.verseCount < ex.minVerses) problems.push(`hanya ${r.verseCount} ayat (min. ${ex.minVerses})`);
    if (ex.firstHitHas && !r.firstHit.toLowerCase().includes(ex.firstHitHas)) problems.push('hasil pertama tidak memuat kata kunci');
    if (ex.empty && !r.empty) problems.push('seharusnya kosong');
  }
  if (problems.length) failed++;
  console.log(`${problems.length ? 'GAGAL' : 'OK   '}  ${c.q.padEnd(16)} ${problems.join('; ') || `${r.groups.join(' | ')}`}`);
}

await browser.close();
console.log(failed ? `\n${failed} kasus gagal.` : '\nSemua kasus lulus.');
process.exitCode = failed ? 1 : 0;
