// Server statis sederhana untuk pratinjau lokal (tanpa dependensi).
//   node scripts/serve.mjs [folder] [port]   →  http://localhost:8080

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(process.argv[2] ?? 'dist');
const PORT = Number(process.argv[3] ?? 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    const info = await stat(file).catch(() => null);
    if (info?.isDirectory()) file = path.join(file, 'index.html');
    const body = await readFile(file).catch(() => null);
    if (!body) {
      // Seperti GitHub Pages: 404.html disajikan di alamat mana pun. <base> menjaga
      // tautan relatifnya tetap mengarah ke akar situs saat dipratinjau lokal.
      let page = await readFile(path.join(ROOT, '404.html'), 'utf8').catch(() => 'Tidak ditemukan');
      if (!/<base\s/i.test(page)) page = page.replace(/<head>/i, '<head>\n<base href="/">');
      res.writeHead(404, { 'Content-Type': TYPES['.html'] });
      res.end(page);
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(500).end();
  }
}).listen(PORT, () => console.log(`Pratinjau: http://localhost:${PORT}  (folder: ${ROOT})`));
