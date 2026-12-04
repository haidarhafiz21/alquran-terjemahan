// Klien Chrome DevTools Protocol minimal (tanpa dependensi) untuk membuka
// halaman di Chrome/Edge headless dan membaca respons jaringan halaman tersebut.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

export function findBrowser() {
  const found = CANDIDATES.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome/Edge tidak ditemukan. Set variabel CHROME_PATH.');
  return found;
}

export async function launchBrowser({ headless = true, extraArgs = [] } = {}) {
  const profile = mkdtempSync(path.join(tmpdir(), 'cdp-profile-'));
  const args = [
    headless ? '--headless=new' : '',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    ...extraArgs,
    'about:blank',
  ].filter(Boolean);
  const proc = spawn(findBrowser(), args, { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('Browser tidak merespons')), 30000);
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => reject(new Error(`Browser keluar (kode ${code})`)));
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) {
      for (const fn of listeners) fn(msg);
    }
  };

  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  async function newPage() {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = {
      sessionId,
      send: (method, params) => send(method, params, sessionId),
      on: (fn) => {
        const wrapped = (msg) => { if (msg.sessionId === sessionId) fn(msg); };
        listeners.add(wrapped);
        return () => listeners.delete(wrapped);
      },
      async evaluate(expression) {
        const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
        return r.result.value;
      },
      close: () => send('Target.closeTarget', { targetId }),
    };
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    return page;
  }

  async function close() {
    try { await send('Browser.close'); } catch { /* sudah tertutup */ }
    ws.close();
    await new Promise((r) => setTimeout(r, 500));
    try { proc.kill(); } catch { /* abaikan */ }
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* abaikan */ }
  }

  return { newPage, close };
}
