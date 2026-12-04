// Menerbitkan situs ke GitHub Pages (branch gh-pages).
//
//   npm run deploy
//
// Langkah: build dengan alamat GitHub Pages sebagai SITE_URL → salin dist/ ke folder
// sementara → commit sebagai branch gh-pages → push ke remote origin.
// Bila GitHub CLI (gh) terpasang dan sudah login, kredensialnya dipakai untuk push.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args, cwd = ROOT) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

const remote = run('git', ['remote', 'get-url', 'origin']);
const m = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
if (!m) throw new Error(`Remote "origin" bukan repositori GitHub: ${remote}`);
const owner = m[1].toLowerCase();
const repo = m[2];
const siteUrl = process.env.SITE_URL
  ?? (repo.toLowerCase() === `${owner}.github.io` ? `https://${owner}.github.io` : `https://${owner}.github.io/${repo}`);

console.log(`Membangun situs untuk ${siteUrl} …`);
execFileSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs'), path.join(ROOT, 'data'), path.join(ROOT, 'dist')], {
  stdio: 'inherit',
  env: { ...process.env, SITE_URL: siteUrl },
});

let ghHelper = [];
try {
  run('gh', ['auth', 'status']);
  ghHelper = ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential'];
} catch { /* gh tidak ada / belum login — pakai kredensial git biasa */ }

const tmp = mkdtempSync(path.join(tmpdir(), 'gh-pages-'));
try {
  cpSync(path.join(ROOT, 'dist'), tmp, { recursive: true });
  writeFileSync(path.join(tmp, '.nojekyll'), ''); // sajikan apa adanya, tanpa Jekyll
  const source = run('git', ['rev-parse', '--short', 'HEAD']);
  run('git', ['init', '-q', '-b', 'gh-pages'], tmp);
  run('git', ['add', '-A'], tmp);
  run('git', ['commit', '-q', '-m', `Terbitkan situs dari ${source}`], tmp);
  run('git', [...ghHelper, 'push', '-q', '--force', remote, 'gh-pages'], tmp);
  console.log(`Selesai. Situs akan tersedia di ${siteUrl}/ (GitHub Pages butuh 1–2 menit untuk memperbarui).`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
